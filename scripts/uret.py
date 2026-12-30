# python3 uret.py [ad ...]  -> OpenRouter ile malzeme fotoğrafları. Anahtar macOS Anahtar Zinciri'nden okunur, hiçbir yere yazılmaz.
import base64, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
MODEL = "google/gemini-nano-banana-3"
STYLE = ("Photorealistic studio product photograph, single subject centred and fully inside the frame with margin on all sides, "
         "floating on a plain flat light grey background, soft natural side light, rich real texture, sharp focus, no text, no hands, no bowl, no packaging, square image. Subject: ")
P = {
  "sinameki": "a small loose bunch of dried senna leaves (Senna alexandrina), pale olive green, narrow pointed leaflets, with two flat dried senna pods",
  "topalak": "a small pile of dried Cyperus rotundus tubers (nut grass rhizomes), dark brown, knobbly, oval, with fine root fibres",
  "beyaz_biber": "a small heap of whole white peppercorns, creamy ivory, smooth round, a few loose ones",
  "ak_gunluk": "a small cluster of white frankincense resin tears (Boswellia), milky white translucent droplets with powdery surface",
  "safran": "a small tangle of saffron threads, deep crimson red stigmas with slightly orange tips",
  "od_agaci": "a few rough chips of agarwood (oud), dark brown wood with black resin veins",
  "bal": "one complete wooden honey dipper held diagonally, the whole short handle and its rounded end fully visible well inside the frame, thick golden yellow honey dripping from the head, glossy and translucent",
}
key = subprocess.run(["security", "find-generic-password", "-s", "openrouter", "-w"], capture_output=True, text=True).stdout.strip()
if not key: sys.exit("ANAHTAR YOK")
here = os.path.dirname(os.path.abspath(__file__))
def one(n):
    body = {"model": MODEL, "modalities": ["image", "text"], "max_tokens": 3000, "messages": [{"role": "user", "content": STYLE + P[n]}]}
    q = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(), {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try: d = json.load(urllib.request.urlopen(q, timeout=150))
    except urllib.error.HTTPError as e: return n, "HATA", e.code, e.read()[:200].decode(errors="replace")
    im = (d["choices"][0]["message"].get("images") or [None])[0]
    if not im: return n, "GORSEL YOK"
    h, b = im["image_url"]["url"].split(",", 1); f = os.path.join(here, f"{n}.{'jpg' if 'jpeg' in h else 'png'}")
    open(f, "wb").write(base64.b64decode(b)); return n, "ok", f, d.get("usage", {}).get("cost")
with ThreadPoolExecutor(1) as ex:
    for r in ex.map(one, sys.argv[1:] or P): print(*r)
