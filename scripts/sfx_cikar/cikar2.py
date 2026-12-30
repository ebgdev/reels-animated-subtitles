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

k1=[t for t in T if not any(.02<u-t<.13 for u in T)]; print('yalniz tuslar',len(k1))
M=topla(k1,r,hb); H=topla(k1,o,hb); m=M[0]; mo=H[0]
print('zarf',e(m)[:40]); print('zarf ham',e(mo)[:40])
i=int(np.argmax(np.abs(m[1900:3900]).max(1)))+1900; print('tepe ornek',i)
def bant(y,a,n=960):
    s=(np.abs(np.fft.rfft(y[a:a+n]*np.r_[np.hanning(96)[:48],np.ones(n-96),np.hanning(96)[48:]][:,None],4096,axis=0))**2).sum(1); return np.array([10*np.log10(s[(f>=k)&(f<k*1.5)].sum()+1e-12) for k in B])
B=[60,90,135,200,300,450,675,1000,1500,2250,3400,5000,7600,11000]
print('bant Hz',B); print('kalan tus',np.round(bant(m,i-120)).astype(int)); print('kalan once',np.round(bant(m,i-1300)).astype(int)); print('ham tus ',np.round(bant(mo,i-120)).astype(int)); print('ham once',np.round(bant(mo,i-1300)).astype(int))
h1=topla(k1[::2],r,hb)[0]; h2=topla(k1[1::2],r,hb)[0]; w=slice(1500,4500); n=16384; a,b=h1[w],h2[w]
c=np.fft.irfft((np.fft.rfft(a,n,axis=0)*np.conj(np.fft.rfft(b,n,axis=0))).sum(1),n*8); print('iki bagimsiz yari benzerlik',round(c.max()*8/np.sqrt((a**2).sum()*(b**2).sum()),3))
print('sag sol fark dB',round(10*np.log10((m[i-100:i+800,0]**2).sum()/(m[i-100:i+800,1]**2).sum()),2))
np.save('tus_ort.npy',m); np.save('tus_ham.npy',mo)
# a videosu
ra=rd('a_kalan.wav'); fa=bp(ra,1500,12000)
for G in ([1.846,2.099,2.931],[.22,.807,1.846,2.099,2.931]):
    q=topla(G,ra,fa,win=(1900,3300)); print('a grubu',len(G),'benzerlik',np.round(q[4],2),'zarf',e(q[0])[5:22])
