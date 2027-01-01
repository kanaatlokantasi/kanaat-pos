# Kanaat QR menü derleyici: items.txt + template.html -> kanaat-pos/menu/
# (15.11.2026'da yeniden yazıldı; çıktısı v103 ile birebir doğrulandı)
import json, zlib, hashlib, os, re, sys

VERSION = "361 · 01.01.2027"
REMOTE = "https://public.takeaseat.io/restaurants/7abc0ee3-bfdc-497b-91a6-ef20a58bacec/"
B = os.path.dirname(os.path.abspath(__file__))
ITEMS = os.environ.get("ITEMS", os.path.join(B, "items.txt"))
TEMPLATE = os.environ.get("TEMPLATE", os.path.join(B, "template.html"))
OUT = os.environ.get("OUT", os.path.join(B, "..", "kanaat-pos", "menu"))
IMGDIR = os.path.join(B, "..", "kanaat-pos", "menu", "img")
CATS = ["soup", "kofte", "rice", "veg", "meat", "grill", "olive", "salad", "compote",
        "dessert", "drink", "togo", "yog", "jam"]
CAT_TR = {"soup": "Çorbalar", "kofte": "Köfteler", "rice": "Pilavlar", "veg": "Sebze yemekleri",
          "meat": "Et yemekleri", "grill": "Izgaralar", "olive": "Zeytinyağlılar", "salad": "Salatalar",
          "compote": "Kompostolar", "dessert": "Tatlılar", "drink": "İçecekler", "togo": "Kiloluk tatlılar",
          "yog": "Yoğurt", "jam": "Reçeller"}

def b36(n):
    s = ""
    while n:
        n, r = divmod(n, 36); s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
    return s or "0"

def code(cat, tr):
    return b36(zlib.crc32(f"{cat}|{tr}".encode()) % 36**4).rjust(4, "0")

FOLD = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
def slug(img):
    return img.translate(FOLD).lower().replace(" ", "-")

def trlower(s):
    return s.replace("I", "ı").replace("İ", "i").lower()

ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]
def num2tr(n):
    n = int(n)
    if n == 0: return "sıfır"
    out = []
    if n >= 1000:
        k = n // 1000; out.append("bin" if k == 1 else num2tr(k) + " bin"); n %= 1000
    if n >= 100:
        h = n // 100; out.append("yüz" if h == 1 else ONES[h] + " yüz"); n %= 100
    if n >= 10: out.append(TENS[n // 10]); n %= 10
    if n: out.append(ONES[n])
    return " ".join(out)

# Elle seçilmiş okunuşlar: ad -> (metin, model; boş = varsayılan)
SAY_OVR = {
    "Kazandibi (4'lü)": ("Dörtlü kazandibi.", ""),
    "Ayva Tatlısı (1 kg)": ("Bir kiloluk ayva tatlısı.", "eleven_multilingual_v2"),
    "Rulo Kaymak (250 gr)": ("İki yüz elli gram rulo kaymak.", ""),
    "Reçel - Kaymak": ("Reçel ve Kaymak", ""),
    "Vişneli Ekmek Kadayıfı (Kaymaklı)": ("Kaymaklı vişneli ekmek kadayıfı.", ""),
}

def spoken(name):
    if name in SAY_OVR: return SAY_OVR[name]
    m = re.match(r"^(.*?) \((.*)\)$", name)
    if not m: return (name, "")
    base, q = m.group(1), m.group(2)
    qs = [x.strip() for x in q.split(",")]
    if "1 kg" in qs:
        pre = [trlower(x) for x in qs if x != "1 kg"]
        return ("Bir kiloluk " + " ".join(pre + [trlower(base)]) + ".", "")
    q = re.sub(r"\d+", lambda d: num2tr(d.group(0)), q)
    return (base + ", " + q, "")

def say_hash(name, text, model):
    key = name if text == name and not model else text + "|" + model
    return hashlib.sha1(key.encode()).hexdigest()[:10]

THUMB = 320
def make_thumb(loc):
    """Liste için küçük kopya: img/k/<loc> (320 px). Kaynak yoksa False."""
    src = os.path.join(IMGDIR, loc); dst = os.path.join(IMGDIR, "k", loc)
    if not os.path.exists(src): return False
    from PIL import Image
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src) and Image.open(dst).size[0] == THUMB: return True
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src).convert("RGB"); w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((THUMB, THUMB), Image.LANCZOS)
    im.save(dst, "JPEG", quality=80, optimize=True, progressive=True)
    return True

MID = 720
def make_mid(loc):
    """Bölüm kapakları için orta boy kopya: img/m/<loc> (720 px)."""
    src = os.path.join(IMGDIR, loc); dst = os.path.join(IMGDIR, "m", loc)
    if not os.path.exists(src): return False
    from PIL import Image
    if min(Image.open(src).size) < 1000: return False
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): return True
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src).convert("RGB"); w, h = im.size
    if min(w, h) > MID: im = im.resize((MID, round(h * MID / w)) if w <= h else (round(w * MID / h), MID), Image.LANCZOS)
    im.save(dst, "JPEG", quality=80, optimize=True, progressive=True)
    return True

EXT_LANGS = {"EXT4": ["lv", "fi", "pt", "it"], "EXT5": ["el", "ca"], "EXT6": ["fa", "nl"], "EXT7": ["ro"],
             "EXT8": ["pl", "he", "bg", "sq", "hi"], "EXT10": ["prs", "zh-TW", "th", "vi", "id", "fil"],
             "EXT11": ["uk", "hu", "cs", "sk", "hr", "lt", "sv", "da", "uz", "tk", "mn", "kk"], "EXT12": ["bs"]}
LAZY_EXT = ["EXT4", "EXT5", "EXT6", "EXT7", "EXT8", "EXT10", "EXT11", "EXT12"]
def split_langs(html, codes, items, full_t):
    """43 dilin metinlerini sayfadan çıkarıp menu/l/<dil>.js dosyalarına ayırır.
    Sayfa açılırken sadece misafirin dili (ve garson ekranında misafirin dili) indirilir."""
    per = {c: {"x": {}, "t": []} for c in codes[2:]}
    for it in items:
        for i, c in enumerate(codes[2:], start=1): per[c]["t"].append(full_t[it["c"]][i])
    # EXT blokları: hangi dil hangi blokta, sıra LI'deki sırayla aynı
    for name in LAZY_EXT:
        k = html.index("const " + name + "=") + len("const " + name + "=")
        obj, end = json.JSONDecoder().raw_decode(html[k:])
        n = {len(v) for v in obj.values()}; assert len(n) == 1, name; n = n.pop()
        langs = EXT_LANGS[name]; assert len(langs) == n, (name, langs, n)
        keys = list(obj.keys())
        for i, c in enumerate(langs):
            per[c]["x"].update({kk: obj[kk][i] for kk in keys})
        html = html[:k] + "LXE(" + json.dumps(keys, ensure_ascii=False, separators=(",", ":")) + "," + json.dumps(langs) + ")" + html[k + end:]
    ldir = os.path.join(OUT, "l"); os.makedirs(ldir, exist_ok=True)
    for f in os.listdir(ldir): os.remove(os.path.join(ldir, f))
    for c, d in per.items():
        open(os.path.join(ldir, c + ".js"), "w", encoding="utf-8").write(
            "LX[" + json.dumps(c) + "]=" + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")
    boot = ("<script>/* dil paketi yükleyici */\n(function(){var C=" + json.dumps(codes) + ",ok=function(c){return C.indexOf(c)>=0},l=null,n={};"
      "try{var u=new URLSearchParams(location.search).get('lang');if(u&&ok(u))l=u}catch(e){}"
      "if(!l)try{var s=localStorage.getItem('kanaat-menu-lang');if(s&&ok(s))l=s}catch(e){}"
      "if(!l){var a=navigator.languages||[navigator.language||'en'];for(var i=0;i<a.length;i++){var p=String(a[i]).toLowerCase().slice(0,2);if(ok(p)){l=p;break}}}"
      "n[l||'en']=1;var h=location.hash;if(/^#[go]=/.test(h)){try{n[decodeURIComponent(h.slice(3)).split('.')[0]]=1}catch(e){}}"
      "window.LX={};window.LXE=function(K,G){var o={};K.forEach(function(k){o[k]=G.map(function(c){var x=LX[c];return x&&x.x[k]!=null?x.x[k]:''})});return o};"
      "for(var c in n)if(c!=='tr'&&c!=='en'&&ok(c))document.write('<script src=\"l/'+c+'.js?v=" + VERSION.split(" ")[0] + "\"><\\/script>')})();</script>\n")
    a = "<script>\nconst REMOTE="
    assert html.count(a) == 1
    html = html.replace(a, boot + a)
    a = "const LI={"
    i = html.index(a); j = html.index("};", i) + 2
    html = html[:j] + "\nfor(const c in LX){const i=LI[c]-1,T=LX[c].t;if(i>0&&T){let k=0;for(const g of MENU)for(const it of g.items){if(T[k]!=null)it.t[i]=T[k];k++}}}" + html[j:]
    return html

def ing_langs(items):
    """İçindekiler çevirileri: menu/ing/<dil>.json (her misafir yalnız kendi dilini indirir)."""
    cp = os.path.join(B, "icerik-ceviri.json")
    if not os.path.exists(cp): return
    AL = json.load(open(cp, encoding="utf-8"))
    NORM = {"tereyağ": "tereyağı", "zeytinyağ": "zeytinyağı", "eski kaşar peyniri": "eski kaşar"}
    DR = ["Kola", "Kola Zero Sugar", "Fanta", "Maden Suyu", "Ayran"]
    d = os.path.join(OUT, "ing"); os.makedirs(d, exist_ok=True)
    miss = set()
    for lg, L in AL.items():
        T = L["t"]; sep = "、" if lg in ("zh", "zh-TW", "ja") else ("، " if lg in ("ar", "fa", "prs") else ", ")
        end = "。" if lg in ("zh", "zh-TW", "ja") else ("।" if lg == "hi" else ("" if lg == "th" else "."))
        cap = lambda x: x[:1].upper() + x[1:] if lg not in ("de",) else x[:1].upper() + x[1:]
        def tok(t):
            b = "**" in t; t = t.replace("**", "").strip(); k = trlower(t)
            m = re.match(r"%(\d+) (.*)", k); pre = ""
            if m: pre, k = m.group(1) + "% ", m.group(2)
            k = NORM.get(k, k)
            if k not in T: miss.add(k); return None
            v = pre + T[k]
            return f"**{v}**" if b else v
        out = {}
        for it in items:
            if not it.get("ing"): continue
            tr = it["tr"]
            if tr in DR: out[it["id"]] = L["d"][DR.index(tr)]; continue
            if tr == "Karışık Izgara":
                g = lambda k: T[k]
                s2 = (f"{cap(g('kuzu şiş'))} 100 g{sep}{g('kuzu pirzola')} 80 g{sep}{g('köfte')} 80 g{end} "
                      f"{cap(g('köfte'))}: 80% {g('dana kıyma')}{sep}20% {g('kuzu kıyma')}{sep}**{g('yumurta')}**{sep}{g('tuz')}{sep}{g('karabiber')}{end}")
                out[it["id"]] = s2; continue
            ts = [tok(x) for x in it["ing"].rstrip(".").split(", ")]
            if None in ts: continue
            first = ts[0]
            if first.startswith("**"): ts[0] = "**" + cap(first[2:])
            else: ts[0] = cap(first)
            out[it["id"]] = sep.join(ts) + end
        json.dump({"ui": L["ui"], "s": out}, open(os.path.join(d, lg + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    if miss: print("ÇEVİRİSİ EKSİK:", sorted(miss))

def main():
    az = json.load(open(os.path.join(B, "azrules.json"), encoding="utf-8"))
    cats = {c: [] for c in CATS}
    ING = {}
    ip = os.path.join(B, "icerik.txt")
    if os.path.exists(ip):
        for l in open(ip, encoding="utf-8").read().split("\n"):
            if l.strip() and not l.startswith("#"):
                nm, vol, ing = l.split("|", 2); ING[nm.strip()] = (vol.strip(), ing.strip())
    for n, line in enumerate(open(ITEMS, encoding="utf-8").read().split("\n")):
        if not line.strip() or line.startswith("#"): continue
        f = line.split("|")
        cat, tr, price, img, kcal, meat, alg, diet, notes, trn = f[:10]
        for _a in (alg.split(",") if alg else []):
            assert _a in ("G","M","E","N","C","F","S"), f"Geçersiz alerjen kodu {_a!r}: {tr}"
        for _m in meat:
            assert _m in ("b","l","c","t","f"), f"Geçersiz et kodu {_m!r}: {tr}"
        diet_l = diet.split(",") if diet else []
        if "V" in diet_l and "v" not in diet_l:  # vegan ise vejetaryen de
            diet_l.insert(diet_l.index("V") + 1, "v")
        it = {"id": f"i{n}", "c": code(cat, tr), "tr": tr, "p": int(price), "img": img}
        if img: it["loc"] = slug(img)
        if img and make_thumb(it["loc"]): it["th"] = 1
        if img and make_mid(it["loc"]): it["md"] = 1
        it.update({"kcal": int(kcal) if kcal else None, "meat": list(meat),
                   "alg": alg.split(",") if alg else [], "diet": diet_l,
                   "notes": notes.split(",") if notes else [], "trn": trn, "t": f[10:52]})
        assert len(it["t"]) == 42, (tr, len(it["t"]))
        for k, v in az.get(tr, {}).items(): it[k] = v
        if tr in ING: it["vol"], it["ing"] = ING[tr]
        _af = it.pop("after", None)
        _ix = next((k for k, x in enumerate(cats[cat]) if x["tr"] == _af), None) if _af else None
        if _ix is None: cats[cat].append(it)
        else: cats[cat].insert(_ix + 1, it)
    # Elle belirlenen sıra (sira.json, QR menü sıralama sayfasından): listede olmayanlar sonda, kendi sıralarıyla
    _sp = os.path.join(B, "sira.json")
    if os.path.exists(_sp):
        for c, names in json.load(open(_sp, encoding="utf-8")).items():
            if c in cats:
                pos = {n: i for i, n in enumerate(names)}
                cats[c].sort(key=lambda x: pos.get(x["tr"], len(pos)))
    # Fotoğrafı olmayan ürünler kendi kategorisinin sonunda (fotoğraf gelince eski yerine döner)
    for c in cats: cats[c].sort(key=lambda x: 0 if x["img"] else 1)
    menu = [{"id": c, "items": cats[c]} for c in CATS if cats[c]]
    items = [it for c in menu for it in c["items"]]

    sayh, rows = {}, {}
    for it in items:
        text, model = spoken(it["tr"])
        h = say_hash(it["tr"], text, model); sayh[it["tr"]] = h; rows[h] = (text, model)

    t = open(TEMPLATE, encoding="utf-8").read()
    # Dil paketleri: her misafir sadece kendi dilini indirir (Türkçe ve İngilizce sayfanın içinde)
    codes = [k.strip().strip('"') for k, _ in (x.split(":") for x in re.search(r"const LI=\{(.*?)\};", t).group(1).split(","))]
    full_t = {it["c"]: it["t"] for it in items}
    for it in items: it["t"] = [it["t"][0]]
    html = (t.replace("__DATA__", json.dumps(menu, ensure_ascii=False, separators=(",", ":")))
             .replace("__SAYH__", json.dumps(sayh, ensure_ascii=False, separators=(",", ":")))
             .replace("__REMOTE__", REMOTE).replace("__VER__", VERSION))
    html = split_langs(html, codes, items, full_t)
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(html)
    ing_langs(items)

    with open(os.path.join(OUT, "ses.txt"), "w", encoding="utf-8") as fo:
        for h in sorted(rows):
            text, model = rows[h]
            fo.write(h + "\t" + text + ("\t" + model if model else "") + "\n")

    names = {it["c"]: it["tr"] for it in items}
    nophoto = [[CAT_TR[c["id"]], it["tr"]] for c in menu for it in c["items"]
               if not it["img"] or not os.path.exists(os.path.join(IMGDIR, it["loc"]))]
    st = open(os.path.join(B, "stats.html"), encoding="utf-8").read()
    st = (st.replace("__NAMES__", json.dumps(names, ensure_ascii=False, separators=(",", ":")))
            .replace("__NOPHOTO__", json.dumps(nophoto, ensure_ascii=False)).replace("__VER__", VERSION))
    os.makedirs(os.path.join(OUT, "istatistik"), exist_ok=True)
    open(os.path.join(OUT, "istatistik", "index.html"), "w", encoding="utf-8").write(st)

    sw = open(os.path.join(B, "sw.js"), encoding="utf-8").read().replace("__VER__", VERSION)
    open(os.path.join(OUT, "sw.js"), "w", encoding="utf-8").write(sw)

    nimg = len({it["loc"] for it in items if it["img"]})
    print(f"{len(menu)} cats {len(items)} items {nimg} images {len(html.encode())//1024} KB")

if __name__ == "__main__":
    main()
