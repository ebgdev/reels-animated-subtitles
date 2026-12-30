# kişiyi hesaba katmadan arka planı yumuşatır: kenarda koyu hale kalmaz
import sys, numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
def bir(i, seg='10', r=5):
    im = Image.open(f'public/kare/{seg}/{i:04d}.jpg').convert('RGB'); a = Image.open(f'public/maske/{seg}/{i:04d}.png').convert('RGBA').getchannel('A').filter(ImageFilter.MaxFilter(9))
    w = 1 - np.asarray(a, np.float32) / 255; x = np.asarray(im, np.float32)
    def bl(z, q): # 8 bit, 3 kanal
        t = Image.fromarray(np.clip(np.repeat(z, 3, 2) if z.shape[2] == 1 else z, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(q))
        return np.asarray(t, np.float32)
    out = None
    for q in (r, 40):
        n = bl(x * w[..., None], q); d = bl(w[..., None] * 255, q) / 255; y = n / np.maximum(d, 1e-2)
        out = y if out is None else np.where(d0 > .15, out, y)
        d0 = d
    Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(f'public/arkaplan/{seg}/{i:04d}.jpg', quality=94)
if __name__ == '__main__':
    L = [j for a in sys.argv[1:] for j in (range(int(a.split('-')[0]), int(a.split('-')[-1]) + 1))]
    with ProcessPoolExecutor(6) as p: list(p.map(bir, L))
