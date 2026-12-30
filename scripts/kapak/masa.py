# python3 uret.py [ad ...]  -> OpenRouter ile malzeme fotoğrafları. Anahtar macOS Anahtar Zinciri'nden okunur, hiçbir yere yazılmaz.
import base64, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
MODEL = "google/gemini-nano-banana-3"
STYLE = "Photorealistic, real camera photograph, natural materials, realistic scale and shadows. Absolutely no people, no hands, no letters, no labels, no writing, no logos. "
P = {
 "masa": "Front view at seated eye level of the front edge of a dark aged walnut table spanning the full width of the picture, table occupying only the bottom quarter. Standing on it from left to right, low arrangement: a worn brass mortar with pestle, a small pile of crimson saffron threads, a small clay bowl of white peppercorns, white frankincense resin tears, dark agarwood chips, dried senna leaves, a small glass jar of golden honey with a wooden dipper. Objects are lower in the middle and taller at both sides. Warm soft light from the front left. EVERYTHING above and behind the table and objects is one perfectly uniform flat pure chroma key green (#00FF00) with no shadow and no gradient. Vertical 9:16.",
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
