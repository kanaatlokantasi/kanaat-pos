"""Kanaat Haşere Kontrol Dosyası bildirimleri.

MODE yok (her 5 dakikada bir): sayfa giriş yapılmadan açılınca (QR / link) yöneticiye bildirir.
MODE=gunluk (her sabah 10:00 TR):
  - rutin ziyaret gecikmişse yöneticiye, her sabah;
  - süresi 30 gün içinde dolacak belge için yöneticiye, bir kez;
  - ziyareti olup faturası girilmemiş ay için personele (yönetici dışındakiler):
    her ayın 5, 12, 19 ve 26'sında (fatura girilene kadar haftada bir).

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
    if "doubleValue" in v: return float(v["doubleValue"])
    if "arrayValue" in v: return [val(x) for x in v["arrayValue"].get("values", [])]
    if "mapValue" in v: return {k: val(x) for k, x in v["mapValue"].get("fields", {}).items()}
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
    if os.environ.get("MODE") == "gunluk":
        return daily(s, base, pid, now)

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


AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]


def ay(m):
    y, a = m.split("-")
    return f"{AYLAR[int(a) - 1]} {y}"


def gg(d):
    y, m, g = d.split("-")
    return f"{g}.{m}.{y}"


def daily(s, base, pid, now):
    def docs(col):
        out, tok = [], None
        while True:
            r = s.get(f"{base}/{col}", params={"pageSize": 300, **({"pageToken": tok} if tok else {})}, timeout=30)
            if r.status_code == 404:
                return out
            r.raise_for_status()
            j = r.json()
            for d in j.get("documents", []):
                out.append((d["name"].rsplit("/", 1)[1], {k: val(x) for k, x in d.get("fields", {}).items()}))
            tok = j.get("nextPageToken")
            if not tok:
                return out

    today = now.astimezone(TZ).date()
    st_url = f"{base}/hk_state/gunluk"
    r = s.get(st_url, timeout=30)
    st = {k: val(x) for k, x in r.json().get("fields", {}).items()} if r.ok else {}
    if not r.ok and r.status_code != 404:
        r.raise_for_status()
    if st.get("gun") == today.isoformat():
        print("Bugünün kontrolü zaten yapıldı.")
        return 0
    first = not st
    inv_from = st.get("invFrom") or today.strftime("%Y-%m")  # kurulumdan önceki aylar için bildirim yok
    docs_sent = set(st.get("docsSent") or [])

    users = dict(docs("users"))
    admins = {u for u, d in users.items() if d.get("role") == "admin"}
    staff = set(users) - admins
    visits = [d for _, d in docs("hk_visits") if d.get("date")]
    hdocs = docs("hk_docs")
    invs = [d for _, d in docs("hk_invoices")]
    notes = []  # (alıcılar, başlık, metin, adres, etiket)
    APP = "https://kanaatlokantasi.github.io/kanaat-pos/hasere/"

    # 1) gecikmiş rutin ziyaret → yönetici, her sabah
    routine = sorted((v["date"] for v in visits if "Rutin" in (v.get("reasons") or [])), reverse=True)
    if routine:
        due = datetime.date.fromisoformat(routine[0]) + datetime.timedelta(days=30)
        late = (today - due).days
        if late > 0:
            notes.append((admins, f"Haşere ziyareti gecikti · {late} gün",
                          f"Son rutin ziyaret {gg(routine[0])}; bir sonraki {gg(due.isoformat())} olmalıydı. Kılavuz IPM: 444 68 19",
                          APP + "#ziyaretler", f"hk-gecik-{today}"))

    # 2) süresi 30 gün içinde dolacak belge → yönetici, bir kez
    soon = []
    for i, d in hdocs:
        v = d.get("valid")
        if not v or d.get("status") == "arsiv":
            continue
        left = (datetime.date.fromisoformat(v) - today).days
        key = f"{i}:{v}"
        if 0 <= left <= 30 and key not in docs_sent:
            soon.append((d.get("title") or "Belge", v, left))
            docs_sent.add(key)
    if soon:
        if len(soon) == 1:
            t, v, left = soon[0]
            notes.append((admins, "Belgenin süresi doluyor", f"{t} · {gg(v)} ({left} gün kaldı). Kılavuz'dan güncelini isteyin.",
                          APP + "#belgeler", f"hk-belge-{today}"))
        else:
            notes.append((admins, f"{len(soon)} belgenin süresi doluyor", "; ".join(f"{t} ({gg(v)})" for t, v, _ in soon),
                          APP + "#belgeler", f"hk-belge-{today}"))

    # 3) faturası girilmemiş ay → personel, ayın 5/12/19/26'sı
    this_m = today.strftime("%Y-%m")
    have = {x.get("period") or (x.get("date") or "")[:7] for x in invs}
    missing = sorted({v["date"][:7] for v in visits if inv_from <= v["date"][:7] < this_m} - have)
    if missing and today.day in (5, 12, 19, 26) and not first:
        t = f"Kılavuz IPM faturası girilmedi: {ay(missing[0])}" if len(missing) == 1 else f"{len(missing)} ayın Kılavuz IPM faturası girilmedi"
        b = ("Haşere dosyasına faturayı ekleyin." if len(missing) == 1
             else ", ".join(ay(m) for m in missing) + ". Haşere dosyasına faturaları ekleyin.")
        notes.append((staff, t, b, APP + "#faturalar", f"hk-fatura-{today}"))

    s.patch(st_url, timeout=30, json={"fields": {
        "gun": {"stringValue": today.isoformat()}, "invFrom": {"stringValue": inv_from},
        "docsSent": {"arrayValue": {"values": [{"stringValue": k} for k in sorted(docs_sent)]}}}}).raise_for_status()
    print(f"Gecikme: {sum(1 for n in notes if n[4].startswith('hk-gecik'))} · belge: {len(soon)} · faturasız ay: {len(missing)} · gönderilecek bildirim: {len(notes)}")
    if not notes:
        return 0
    tokens = docs("tokens")
    sent = failed = 0
    for rcpt, title, body, url, tag in notes:
        if len(body) > 230:
            body = body[:227] + "…"
        for tok, d in tokens:
            if d.get("uid") not in rcpt:
                continue
            msg = {"message": {"token": tok, "data": {"title": title, "body": body, "url": url, "tag": tag},
                               "webpush": {"headers": {"Urgency": "high", "TTL": "43200"}}}}
            r = s.post(f"https://fcm.googleapis.com/v1/projects/{pid}/messages:send", json=msg, timeout=30)
            if r.ok:
                sent += 1
            else:
                failed += 1
                print(f"Gönderilemedi: HTTP {r.status_code}")
    print(f"Gönderilen: {sent} · hata: {failed}")
    return 1 if failed and not sent else 0


if __name__ == "__main__":
    sys.exit(main())
