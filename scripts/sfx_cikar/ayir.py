import wave,numpy as np
SR=48000
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(float)/32768
def sv(f,y): v=wave.open(f,'wb'); v.setnchannels(2); v.setsampwidth(2); v.setframerate(SR); v.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); v.close()
a,b,h=rd('a.wav'),rd('b.wav'),rd('insan.wav'); print(len(a)/SR,len(b)/SR,len(h)/SR)
def lag(x,y):
    n=1<<int(np.ceil(np.log2(len(x)+len(y)))); c=np.fft.irfft(np.fft.rfft(y.mean(1),n)*np.conj(np.fft.rfft(x.mean(1),n)),n); k=int(np.argmax(np.abs(c))); return k if k<n//2 else k-n
db=lambda v: round(float(10*np.log10((v**2).mean()+1e-12)),1)
for ad,x,o in (('a',a,0),('b',b,int(1450*1001/60000*SR))):
    seg=h[max(0,o-4800):o+len(x)+4800]; k=lag(x,seg)
    v=np.zeros_like(x); s=seg[max(0,k):][:len(x)]; v[:len(s)]=s
    g=(x*v).sum()/(v*v).sum(); r=x-v; r2=x-g*v
    print(ad,'kayma',k,'kazanc',round(g,3),'ham',db(x),'insan',db(v),'kalan',db(r),db(r2)); sv(ad+'_insan.wav',v); sv(ad+'_kalan.wav',r2 if abs(g-1)>.01 else r)
    for t in range(0,int(len(x)/SR),2): i=slice(t*SR,(t+2)*SR); print(t,db(x[i]),db(v[i]),db((x-v)[i]),end=' | ')
    print()
