# python3 uret.py [ad ...]  -> OpenRouter ile malzeme fotoğrafları. Anahtar macOS Anahtar Zinciri'nden okunur, hiçbir yere yazılmaz.
import base64, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
MODEL = "openai/gpt-image-2.6-sunburst"
STYLE = ""
KAT = ("You are an award-winning graphic designer making the TYPOGRAPHY AND GRAPHICS LAYER of a premium vertical 9:16 Instagram Reel cover. Output ONLY the graphics on a perfectly pure black #000000 background: it will be laid over a photo with screen blending, so no photo, no person, no silhouette, no grey background, no glow haze. "
 "Style: contemporary editorial / streetwear poster, ultra heavy tightly-kerned condensed grotesque capitals, strong scale contrast, precise alignment to a grid, plenty of empty black space in the centre where a man's face will be (keep x 30%-70%, y 33%-60% completely empty). "
 "All elements inside the vertical band from 16% to 84% of the height and 6% margins left and right. Spell the Turkish exactly, with dotted capital I (İ) and Ü. ")
P = {
 "zemin": "Vertical 9:16 photorealistic out-of-focus background plate, absolutely no people, no text, no objects in focus. A dim interior plaster wall in deep warm brown and plum tones, dramatic late afternoon window light throwing soft leaf and branch shadows across it, a blurred glowing amber glass apothecary bottle shape at the far left edge, blurred dried herb branches at the far right edge, cinematic film look, strong bokeh, dark bottom third falling to near black, subtle film grain.",
 "yazi1": KAT + "Texts and placement: 1) 'KADİM' gigantic, white, spanning almost the full width, cap tops at 19% height and baseline at 33%. 2) 'HEKİMLERİN' in vivid acid lime #B6FF00, about 40% width, right aligned at the right margin, directly under KADİM at 35%-40% height. 3) 'ZİHİN' and below it 'FORMÜLÜ' large, white, left aligned, two tight lines between 65% and 79% height. 4) one thin row at 82% height of tiny white widely spaced sans text: '6 MALZEME' '40 GÜN' 'KADİM TIP'. Add a very faint thin square grid over the whole canvas in dark grey, one small rectangular film-style sticker at the left margin at 47% height with a tiny mortar icon and the text '6 MALZEME', and one small barcode-like colour strip at the right margin at 77%.",
 "yazi2": KAT + "Texts and placement: 1) 'ZİHİN' gigantic, white, spanning almost the full width, cap tops at 20% and baseline at 34%. 2) small caps line 'KADİM HEKİMLERİN' in saffron orange #FFB000 above it, left aligned with it, at 17%-19%. 3) 'FORMÜLÜ' very large in saffron orange #FFB000, spanning the full width, between 68% and 79% height. 4) one thin row at 82% of tiny white widely spaced sans text: '6 MALZEME' '40 GÜN' 'KADİM TIP'. Add fine white crop marks in the corners of the band, one thin hand-drawn style white botanical line illustration of a saffron flower at the right margin around 58%-66% height, and one small round stamp at the left margin at 60% height with a mortar icon.",
}
key = subprocess.run(["security", "find-generic-password", "-s", "openrouter", "-w"], capture_output=True, text=True).stdout.strip()
if not key: sys.exit("ANAHTAR YOK")
here = os.path.dirname(os.path.abspath(__file__))
def one(n):
    y=n.startswith("yazi"); p=P[n]
    if y: p=p.replace("on a perfectly pure black #000000 background: it will be laid over a photo with screen blending, so no photo","on a fully transparent background: it will be laid over a dark photo, so no photo, no background colour").replace("empty black space","empty transparent space").replace("in dark grey","in white at about 12% opacity")
    body={"model":MODEL,"prompt":p,"aspect_ratio":"9:16","quality":"high" if y else "medium","output_format":"png","background":"transparent" if y else "opaque"}
    q=urllib.request.Request("https://openrouter.ai/api/v1/images",json.dumps(body).encode(),{"Authorization":"Bearer "+key,"Content-Type":"application/json"})
    try: d=json.load(urllib.request.urlopen(q,timeout=290))
    except urllib.error.HTTPError as e: return n,"HATA",e.code,e.read()[:200].decode(errors="replace")
    f=os.path.join(here,n+".png"); open(f,"wb").write(base64.b64decode(d["data"][0]["b64_json"])); return n,"ok",d.get("usage",{}).get("cost")
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(one, sys.argv[1:] or P): print(*r,flush=True)
