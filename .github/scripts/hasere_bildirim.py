"""Kanaat Haşere Kontrol Dosyası: sayfa giriş yapılmadan açılınca (QR / link) yöneticinin telefonuna bildirim gönderir.

GitHub Actions her 5 dakikada bir çalıştırır. Bildirim, Kanaat Ödemeler'de bildirimi açık olan
yönetici telefonlarına gider (aynı Firebase projesi ve "tokens" koleksiyonu).
Depo herkese açık olduğu için loglara yalnızca sayılar yazılır.
"""
import json
import os
import sys
import datetime
from zoneinfo import ZoneInfo

import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

APP_URL = "https://kanaatlokantasi.github.io/kanaat-pos/hasere/#kayit"
TZ = ZoneInfo("Europe/Istanbul")


def val(v):
    if "stringValue" in v: return v["stringValue"]
    if "integerValue" in v: return int(v["integerValue"])
    if "booleanValue" in v: return v["booleanValue"]
    if "timestampValue" in v: return v["timestampValue"]
    if "nullValue" in v: return None
    return None


def parse_ts(x):
    if not isinstance(x, str):
        return None
    try:
        return datetime.datetime.fromisoformat(x.replace("Z", "+00:00"))
    except ValueError:
        head, frac = x.rstrip("Z").split(".", 1)
        return datetime.datetime.fromisoformat(head + "." + frac[:6].ljust(6, "0") + "+00:00")


def iso(t):
    return t.strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def main():
    raw = os.environ.get("FIREBASE_SA", "").strip()
    if not raw:
        print("FIREBASE_SA yok; atlandı.")
        return 0
    sa = json.loads(raw)
    pid = sa["project_id"]
    cred = service_account.Credentials.from_service_account_info(
        sa, scopes=["https://www.googleapis.com/auth/datastore", "https://www.googleapis.com/auth/firebase.messaging"])
    cred.refresh(Request())
    s = requests.Session()
    s.headers["Authorization"] = "Bearer " + cred.token
    root = f"projects/{pid}/databases/(default)/documents"
    base = f"https://firestore.googleapis.com/v1/{root}"
    now = datetime.datetime.now(datetime.timezone.utc)

    st_url = f"{base}/hk_state/bildirim"
    r = s.get(st_url, timeout=30)
    last = None
    if r.ok:
        last = parse_ts(val(r.json().get("fields", {}).get("last", {"nullValue": None})))
    elif r.status_code != 404:
        r.raise_for_status()

    def save_last():
        s.patch(st_url, params={"updateMask.fieldPaths": "last"}, timeout=30,
                json={"fields": {"last": {"timestampValue": iso(now)}}}).raise_for_status()

    if last is None:
        save_last()
        print("İlk çalıştırma: başlangıç zamanı kaydedildi.")
        return 0
    last = max(last, now - datetime.timedelta(hours=6))

    q = {"structuredQuery": {
        "from": [{"collectionId": "hk_log"}],
        "where": {"compositeFilter": {"op": "AND", "filters": [
            {"fieldFilter": {"field": {"fieldPath": "at"}, "op": "GREATER_THAN", "value": {"timestampValue": iso(last)}}},
            {"fieldFilter": {"field": {"fieldPath": "at"}, "op": "LESS_THAN_OR_EQUAL", "value": {"timestampValue": iso(now)}}}]}},
        "orderBy": [{"field": {"fieldPath": "at"}, "direction": "ASCENDING"}],
        "limit": 50}}
    r = s.post(f"{base}:runQuery", json=q, timeout=30)
    r.raise_for_status()
    opens = []
    for row in r.json():
        d = row.get("document")
        if d:
            opens.append({k: val(x) for k, x in d.get("fields", {}).items()})
    save_last()  # önce kaydet: hata olursa aynı bildirim ikinci kez gitmesin
    print(f"Yeni açılma: {len(opens)}")
    if not opens:
        return 0

    def line(o):
        t = parse_ts(o.get("at"))
        hm = t.astimezone(TZ).strftime("%H:%M") if t else "--:--"
        return f"{hm} · {o.get('dev') or 'cihaz?'} · {'QR etiketi' if o.get('src') == 'qr' else 'link'}"

    if len(opens) == 1:
        title, body = "Haşere dosyası açıldı", line(opens[0])
    else:
        title = f"Haşere dosyası {len(opens)} kez açıldı"
        body = "; ".join(line(o) for o in opens)
    if len(body) > 230:
        body = body[:227] + "…"
    tag = "hasere-" + now.strftime("%Y%m%d%H%M")

    def docs(col):
        out, tok = [], None
        while True:
            r = s.get(f"{base}/{col}", params={"pageSize": 300, **({"pageToken": tok} if tok else {})}, timeout=30)
            r.raise_for_status()
            j = r.json()
            for d in j.get("documents", []):
                out.append((d["name"].rsplit("/", 1)[1], {k: val(x) for k, x in d.get("fields", {}).items()}))
            tok = j.get("nextPageToken")
            if not tok:
                return out

    admins = {uid for uid, u in docs("users") if u.get("role") == "admin"}
    sent = failed = 0
    for tok, d in docs("tokens"):
        if d.get("uid") not in admins:
            continue
        msg = {"message": {"token": tok, "data": {"title": title, "body": body, "url": APP_URL, "tag": tag},
                           "webpush": {"headers": {"Urgency": "high", "TTL": "43200"}}}}
        r = s.post(f"https://fcm.googleapis.com/v1/projects/{pid}/messages:send", json=msg, timeout=30)
        if r.ok:
            sent += 1
        else:
            failed += 1
            print(f"Gönderilemedi: HTTP {r.status_code}")
    print(f"Gönderilen: {sent} · hata: {failed} · yönetici: {len(admins)}")
    return 1 if failed and not sent else 0


if __name__ == "__main__":
    sys.exit(main())
