import subprocess,numpy as np
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
P='/path/to/project/parcalar/'; sr=48000; N=int(round(4684*1001/60000*sr))
rd=lambda f,ss=0:np.frombuffer(subprocess.run(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error','-ss',str(ss),'-i',f,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,'<f4').reshape(-1,2).copy()
C=[('0012',0,260),('0016a',260,494),('0016b',494,647),('0016c',647,803),('0018',803,1189),('0020',1189,1713),('0024',1713,1964),('0028',1964,2372),('0030',2372,2544),('0033',2544,3815),('0035',3815,4118),('0043',4118,4494)]
v=np.zeros((N,2),np.float32)
for n,a,b in C:
    w=rd(P+f'ses/{n}_podcast.wav'); i=int(a*1001/60000*sr); L=min(len(w),int((b-a)*1001/60000*sr),N-i); v[i:i+L]=w[:L]
m=rd(P+'muzik/moodmode_201745.mp3')
B=int(round(803*1001/60000*sr)); L0=N-B
A0,A1,GI=[int(round(q*sr)) for q in(6.02,22.02,8.02)]; cf=int(.02*sr)
kaynak=m.copy(); p=[kaynak[GI:A1].copy()]
while sum(map(len,p))<L0:
    b=kaynak[A0:A1].copy(); w=np.linspace(0,1,cf)[:,None]; b[:cf]=b[:cf]*w+kaynak[A1:A1+cf]*(1-w); p.append(b)
ek=np.cumsum([len(q) for q in p])[:-1]; d=np.vstack(p)[:L0]
print('ek yerleri sn',[round(e/sr,2) for e in ek if e<L0],'ek sicrama / normal',[ (round(float(np.abs(np.diff(d[e-50:e+50,0])).max()),3)) for e in ek if e<L0],round(float(np.percentile(np.abs(np.diff(d[:,0])),99.9)),3))
m=np.vstack([np.zeros((B,2),np.float32),d]).astype(np.float32)
def wav(f,x): subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=x.astype('<f4').tobytes(),check=True)
def lufs(x):
    e=subprocess.run(['/opt/homebrew/bin/ffmpeg','-nostdin','-hide_banner','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode(); return float(e.split('Integrated loudness')[1].split('I:')[1].split('LUFS')[0])
LV,LM=lufs(v),lufs(m); print('konusma',LV,'muzik',LM)
h=480; e=np.sqrt(np.add.reduceat((v**2).mean(1),np.arange(0,N,h))/h); k=(20*np.log10(e+1e-9)>-42).astype(float)
k=maximum_filter1d(k,61)  # 0.3 sn onceden kis, kisa nefeslerde acma
k=gaussian_filter1d(k,14)
alt,ust=LV-24-LM,LV-18-LM
g=ust+(alt-ust)*k; g[:]=np.where(np.arange(len(g))*h/sr<4478*1001/60000,np.minimum(g,alt+2),g)  # konusma arasinda en cok 4 dB acil
g=gaussian_filter1d(g,12); G=10**(np.interp(np.arange(N),np.arange(len(g))*h,g)/20)
f=int(.25*sr); f=int(.06*sr); G[:B]=0; G[B:B+f]*=np.linspace(0,1,f); s=int(1.6*sr); G[-s:]*=np.cos(np.linspace(0,np.pi/2,s))**1.5
o=m*G[:,None]; one=rd(P+'muzik/muzik_persian_v3_dinleme.wav')[:N]
wav(P+'muzik/muzik_iki_sarki_dinleme.wav',o+one); wav(P+'muzik/muzik_moodmode_803_son.wav',o[B:])
E1=int(4470*1001/60000*sr); print('kare',(N-B)/sr*60000/1001,'konusma altinda',lufs(o[B:E1]),'ilk sarki',lufs(one[int(260*1001/60000*sr):B]),'kapanis',lufs(o[int(4500*1001/60000*sr):]),'tepe',float(np.abs(o).max()))
from scipy.signal import butter,sosfilt
S=butter(4,[300,3400],'bandpass',fs=sr,output='sos'); x,y=[sosfilt(S,q.mean(1)) for q in(v,o)]; r=[20*np.log10((x[i:i+sr]**2).mean()**.5/((y[i:i+sr]**2).mean()**.5+1e-9)) for i in range(B,int(74*sr),sr) if (x[i:i+sr]**2).mean()**.5>.02]; print('konusma-muzik dB en dusuk/ort',round(min(r),1),round(float(np.mean(r)),1))
