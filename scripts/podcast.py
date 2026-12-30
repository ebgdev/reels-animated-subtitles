"""/pod: konusma sesini tok, yakin, dengeli yapar. Hiza ornek ornek korunur.
Kullanim: python3 podcast.py <video/ses> <baslangic_kare> <sure_kare> <cikti.wav> [hedef_LUFS=-15] [fps=59.94]
Tum dosya islenir, sonra kesilir: kesit basinda filtre izi kalmaz. Gereken: ffmpeg, numpy."""
import re, subprocess, sys
import numpy as np
SR = 48000
Z = ("highpass=f=70:p=2,afftdn=nr=9:nf=-52:tn=1,agate=threshold=0.02:ratio=2:range=0.25:attack=8:release=180:knee=4,"
     "equalizer=f=135:t=q:w=0.9:g=3.5,equalizer=f=370:t=q:w=0.9:g=-3.5,equalizer=f=750:t=q:w=1.2:g=-1.5,"
     "equalizer=f=3400:t=q:w=0.8:g=4.5,equalizer=f=6600:t=q:w=1.3:g=-4.5,treble=f=9500:g=2.5:t=s:w=0.7,"
     "acompressor=threshold=-19dB:ratio=2.5:attack=12:release=140:knee=6:makeup=1,"
     "acompressor=threshold=-12dB:ratio=2:attack=3:release=60:knee=4:makeup=1,deesser=i=0.25:m=0.5:f=0.5")
def oku(p, af="anull", girdi=None):
    a = ["ffmpeg", "-v", "error"] + (["-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-"] if girdi is not None else ["-i", p])
    r = subprocess.run(a + ["-vn", "-af", af, "-f", "f32le", "-ar", "48000", "-ac", "2", "-"], input=None if girdi is None else girdi.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2)
def yaz(p, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", p], input=x.astype(np.float32).tobytes(), check=True)
def lufs(x):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    e = e[e.rindex("Summary"):]; return float(re.search(r"I:\s+(-?[\d.]+)", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", e)[1])
def kayma(x, y):
    n = 2 * len(x); c = np.fft.irfft(np.fft.rfft(y[:, 0], n) * np.conj(np.fft.rfft(x[:, 0], n))); k = int(c.argmax()); return k if k < len(x) else k - n
def podcast(src, bas, sure, cikti, hedef=-15.0, fps=60000 / 1001):
    ham = oku(src); s, L = round(bas / fps * SR), round(sure / fps * SR); x = ham[s:s + L]; h = lufs(x)[0]
    on = float(np.clip(hedef - h, -6, 6)); y = oku(None, f"volume={on}dB,{Z}", ham)
    y = np.concatenate([y, np.zeros((4000, 2), np.float32)]); d = max(range(-200, 3001), key=lambda q: float(np.dot(x[::3, 0], y[max(0, s + q):][:L][::3, 0])) if s + q >= 0 else -1e9)
    y = y[s + d:s + d + L].copy(); y *= 10 ** ((hedef - lufs(y)[0]) / 20); f = 240; r = np.linspace(0, 1, f)[:, None]; y[:f] *= r; y[-f:] *= r[::-1]
    yaz(cikti, oku(None, "aresample=192000,alimiter=limit=0.79:attack=2:release=50:level=0:latency=1,aresample=48000", y)[:L])
    z = oku(cikti); v = lufs(z); print(f"{cikti.split('/')[-1]}: ham {h} -> {v[0]} LUFS, tepe {v[1]}, kayma {kayma(x, z)}, ornek {len(z)}/{L}, kirpilma {int((abs(z) > .999).sum())}", flush=True)
if __name__ == "__main__":
    a = sys.argv; podcast(a[1], int(a[2]), int(a[3]), a[4], float(a[5]) if len(a) > 5 else -15.0, float(a[6]) if len(a) > 6 else 60000 / 1001)
