# python3 uret.py [ad ...]  -> OpenRouter ile malzeme fotoğrafları. Anahtar macOS Anahtar Zinciri'nden okunur, hiçbir yere yazılmaz.
import base64, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
MODEL = "google/gemini-nano-banana-3"
STYLE = ("Vertical 9:16 photorealistic background plate for a cover image. Absolutely no people, no faces, no hands, no letters, no writing, no logos, no watermark. The centre of the frame stays calm and uncluttered because a portrait will be placed there; the upper third is smooth enough for a big title. Soft shallow depth of field, cinematic warm light coming from the front left. Scene: ")
P = {
 "eczane": "the dim study of an old herbal physician: dark walnut shelves with ceramic apothecary jars, glass bottles and bundles of dried herbs, a brass mortar at the lower edge, warm amber candle glow, deep brown and burgundy shadows, strongly out of focus",
 "parsomen": "aged ivory parchment wall filling the frame, delicate faded sepia ink botanical drawings of medicinal plants and roots only around the outer edges, warm golden stains, clean empty centre, soft vignette",
 "duman": "deep dark burgundy to black studio backdrop with a soft warm orange glow behind the centre, thin golden smoke curling upward, a few crimson saffron threads and tiny golden dust particles floating near the edges, premium editorial look",
}
key = subprocess.run(["security", "find-generic-password", "-s", "openrouter", "-w"], capture_output=True, text=True).stdout.strip()
if not key: sys.exit("ANAHTAR YOK")
here = os.path.dirname(os.path.abspath(__file__))
def one(n):
    body = {"model": MODEL, "modalities": ["image", "text"], "max_tokens": 3000, "image_config": {"aspect_ratio": "9:16"}, "messages": [{"role": "user", "content": STYLE + P[n]}]}
    q = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(), {"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try: d = json.load(urllib.request.urlopen(q, timeout=150))
    except urllib.error.HTTPError as e: return n, "HATA", e.code, e.read()[:200].decode(errors="replace")
    im = (d["choices"][0]["message"].get("images") or [None])[0]
    if not im: return n, "GORSEL YOK"
    h, b = im["image_url"]["url"].split(",", 1); f = os.path.join(here, f"{n}.{'jpg' if 'jpeg' in h else 'png'}")
    open(f, "wb").write(base64.b64decode(b)); return n, "ok", f, d.get("usage", {}).get("cost")
with ThreadPoolExecutor(1) as ex:
    for r in ex.map(one, sys.argv[1:] or P): print(*r)
