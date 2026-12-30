A_=open('muzik.py').read(); exec(A_[:A_.index("m=rd(P+'muzik")]); L_=A_.splitlines()
exec([l for l in L_ if l.startswith('def wav')][0]); i=A_.index('def lufs'); exec(A_[i:A_.index('LV,LM=')])
from scipy.signal import butter,sosfilt,sosfiltfilt
fr=lambda f:int(round(f*1001/60000*sr)); LV=lufs(v); E=fr(4484); m=rd(P+'muzik/prettyjohn1_591301.mp3')
D=int(5.2542083*sr); bar=int(round(60/92*4*sr)); a2,a1=D-bar,D-2*bar; print('olcu sn',bar/sr,'giris basi',a1/sr)
dl=int(.015*sr); pre=m[a2-dl:D-dl].copy(); q4=int(.004*sr); pre[-q4:]*=np.linspace(1,0,q4)[:,None]; ana=m[a1-dl:].copy(); ana[:48]*=np.linspace(0,1,48)[:,None]
d=np.vstack([pre,ana]); B=E-(3*bar+dl); d=d[:N-B].copy(); c=E-B; print('kapanis sarkisi basi kare',B/sr*60000/1001,'yukselis',(B+len(pre)+D-(a1-dl))/sr*60000/1001)
k=np.zeros((N,2),np.float32); g1=10**((LV-24-lufs(d[:c]))/20); g2=10**((LV-18-lufs(d[c:]))/20); G=np.full(len(d),g1); t=int(.03*sr); G[c-t:c]=np.linspace(g1,g2,t); G[c:]=g2
s=int(1.6*sr); G[-s:]*=np.cos(np.linspace(0,np.pi/2,s))**1.5
X0,X1=B,fr(4112); n=X1-X0; G[:n]*=np.sin(np.linspace(.12,np.pi/2,n))
b=int(.02*sr); G[:b]*=np.linspace(0,1,b); k=d*G[:,None]
o=rd(P+'muzik/muzik_moodmode_803_4154_ara.wav'); o0=fr(803); e=X1-o0; o=np.vstack([rd(P+'muzik/muzik_moodmode_803_son.wav')[:e]]); 
ar=rd(P+'muzik/muzik_moodmode_803_4154_ara.wav'); q=min(len(ar)-fr(20),e); o[:fr(3900)-o0]=ar[:fr(3900)-o0]
z=X0-o0; r=np.linspace(0,1,n)[:,None]; seg=o[z-sr:z+n]; lp=sosfilt(butter(2,700,'lowpass',fs=sr,output='sos'),seg,axis=0)[sr:]
mixr=np.clip(r*1.6,0,1); o[z:]=(o[z:]*(1-mixr)+lp*mixr)*np.cos(r*np.pi/2)
wav(P+'muzik/muzik_moodmode_803_4112.wav',o); wav(P+'muzik/muzik_kapanis_4015_son.wav',k)
print('kare: dongu',len(o)/sr*60000/1001,'kapanis',len(k)/sr*60000/1001,'tepe',float(np.abs(k).max()))
T=np.zeros((N,2),np.float32); T+=rd(P+'muzik/muzik_persian_v3_dinleme.wav')[:N]; T[o0:o0+len(o)]+=o; T[B:B+len(k)]+=k; wav(P+'muzik/muzik_uc_sarki_v2_dinleme.wav',T)
print('0.25 sn muzik dB, 3990 sonrasi',[int(20*np.log10((T[j:j+sr//4]**2).mean()**.5+1e-9)) for j in range(fr(3980),fr(4500),sr//4)])
