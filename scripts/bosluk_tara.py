# 1-6 karelik ani kayip/fazlalik: her kare icin alfa, 1..6 kare geri/ileri komsularin ikisinden de belirgin sapiyor mu. bolgesel (8x8 blok) bakar.
import subprocess,sys,numpy as np,glob,os
from concurrent.futures import ThreadPoolExecutor
R='/path/to/project/'
L=[f for f in glob.glob(R+'**/*.mov',recursive=True) if '/bulanik/' not in f and '/temiz/' not in f]
def bir(f):
    b=subprocess.run(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error','-threads','2','-i',f,'-vf','alphaextract,scale=128:240','-pix_fmt','gray','-fps_mode','passthrough','-f','rawvideo','-'],capture_output=True).stdout
    if len(b)<128*240*5: return f,0,[]
    x=np.frombuffer(b,np.uint8).reshape(-1,240,128).astype(np.float32); m=x.reshape(len(x),15,16,8,16).mean((2,4)); t=x.mean((1,2)); H=set()
    for k in range(1,7):
        for i in range(1,len(m)-k):
            a,z=m[i-1],m[i+k]; o=m[i:i+k]
            if np.abs(a-z).max()<12 and (np.abs(o-(a+z)/2).max((1,2))>30).all() : H.update(range(i,i+k))
    return f,len(x),[(i,round(float(t[i]),1)) for i in sorted(H)]
with ThreadPoolExecutor(3) as e:
    for f,n,b in e.map(bir,L):
        if b: print(f.replace(R,''),n,b[:30],len(b))
print(len(L),'dosya')
