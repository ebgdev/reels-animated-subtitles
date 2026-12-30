import numpy as np,wave
from scipy.signal import butter,sosfiltfilt
SR=48000; U=8
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(float)/32768
def sv(f,y): v=wave.open(f,'wb'); v.setnchannels(2); v.setsampwidth(2); v.setframerate(SR); v.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); v.close()
bp=lambda x,lo,hi:sosfiltfilt(butter(4,[lo,hi],btype='band',fs=SR,output='sos'),x,axis=0)
r=rd('b_kalan.wav'); o=rd('b.wav'); hb=bp(r,1200,12000)
T=[3.103,3.203,3.303,5.67,6.036,6.336,6.57,6.97,7.27,8.503,9.236,9.603,9.803,38.036,38.37,38.87,39.336,45.336,45.436,47.136,47.303,47.503,55.97,56.07,56.17,56.27,57.703,57.803,59.203,59.403]
A,N=2400,12000 # 50 ms once, 250 ms toplam
def kay(x,d): n=len(x); f=np.fft.rfftfreq(n); return np.fft.irfft(np.fft.rfft(x,axis=0)*np.exp(2j*np.pi*f*d)[:,None],n,axis=0)
def al(ref,x): # alt ornek hassasiyetli kayma
    n=16384; c=np.fft.irfft((np.fft.rfft(x,n,axis=0)*np.conj(np.fft.rfft(ref,n,axis=0))).sum(1),n*U); k=int(np.argmax(c)); return (k if k<n*U//2 else k-n*U)/U
def topla(T,src,filt,it=4,A=A,N=N,win=(1900,3900)):
    pos=[t*SR-A for t in T]; ref=None
    seg=lambda y,p:kay(y[int(p)-64:int(p)+N+64],p-int(p))[64:64+N]
    ref=seg(filt,pos[1 if len(T)>1 else 0])
    for _ in range(it):
        S=[]; 
        for i,p in enumerate(pos):
            s=seg(filt,p); d=al(ref[win[0]:win[1]],s[win[0]:win[1]]); d=np.clip(d,-400,400); pos[i]=p+d; S.append(seg(filt,pos[i]))
        S=np.array(S); g=(S[:,win[0]:win[1]]*ref[win[0]:win[1]]).sum((1,2))/(ref[win[0]:win[1]]**2).sum(); var=((S-g[:,None,None]*ref)**2)[:,win[0]:win[1]].mean((1,2)); var=np.maximum(var,np.median(var)*.5); w=g/var; ref=(S*w[:,None,None]).sum(0)/(w*g).sum()
    B=np.array([seg(src,p) for p in pos]); q=B/g[:,None,None]
    vs=((q-np.median(q,0))**2)[:, :].mean((1,2)); w=1/np.maximum(vs,np.median(vs)*.5); w/=w.sum(); mean=(q*w[:,None,None]).sum(0)
    c=[np.corrcoef(S[i,win[0]:win[1]].ravel(),ref[win[0]:win[1]].ravel())[0,1] for i in range(len(T))]
    return mean,np.median(q,0),pos,g,c
m,md,pos,g,c=topla(T,r,hb); print('benzerlik',np.round(c,2)); print('ses dB',np.round(20*np.log10(g),1)); print('kareye gore an',np.round(np.array(pos)/SR*30+A/SR*30,2)[:14])
mo,_,_,_,_=topla(T,o,hb)
e=lambda x:np.round(10*np.log10((x[:N//240*240].reshape(-1,240,2)**2).mean((1,2))+1e-12)).astype(int)
print('5ms zarf ort',e(m)); print('ham ort',e(mo))
f=np.fft.rfftfreq(4096,1/SR)
for n,y in (('kalan',m),('ham',mo)):
    s=(np.abs(np.fft.rfft(y[A-240:A+2160]*np.hanning(2400)[:,None],4096,axis=0))**2).sum(1); print(n,[(k,round(10*np.log10(s[(f>=k)&(f<k*2)].sum()/s.sum()))) for k in (62,125,250,500,1000,2000,4000,8000)])
np.save('tus_ort.npy',m); np.save('tus_ham.npy',mo)
# iki yari birbirini tutuyor mu
m1=topla(T[::2],r,hb)[0]; m2=topla(T[1::2],r,hb)[0]; k=slice(A-100,A+2400); print('iki yari benzerlik',np.corrcoef(m1[k].ravel(),m2[k].ravel())[0,1])
# a videosundaki tiklar ayni ses mi
ra=bp(rd('a_kalan.wav'),1200,12000); R=bp(m,1200,12000)[A-200:A+1400]
for t in (.22,.807,1.846,2.099,2.931,5.113,16.541): i=int(t*SR); x=ra[i-1500:i+3000]; n=8192; cc=np.fft.irfft((np.fft.rfft(x,n,axis=0)*np.conj(np.fft.rfft(R,n,axis=0))).sum(1),n); j=int(np.argmax(cc[:2900])); s=x[j:j+1600]; print('a',t,round(cc[j]/np.sqrt((s**2).sum()*(R**2).sum()),2),end=' ')
