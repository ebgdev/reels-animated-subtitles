import subprocess,numpy as np
from scipy.signal import find_peaks
f='/path/to/project/parcalar/muzik/moodmode_201745.mp3'; sr=22050
x=np.frombuffer(subprocess.run(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,'<f4')
h=256; W=np.lib.stride_tricks.sliding_window_view(x,2048)[::h]*np.hanning(2048); S=np.log1p(20*np.abs(np.fft.rfft(W,axis=1))).astype('f4'); fr=sr/h
on=np.maximum(np.diff(S,axis=0),0).sum(1); on-=np.convolve(on,np.ones(87)/87,'same'); on=np.maximum(on,0)
F=np.fft.rfft(on,1<<18); a=np.fft.irfft(np.abs(F)**2)
# hassas tempo: vuruş taragi
best=[]
for b in np.arange(60,180,.02):
    T=60*fr/b; best.append((np.mean([np.interp(k*T,np.arange(6000),a[:6000]) for k in range(1,17)])/a[0],b))
best.sort(reverse=True); seen=[]
for v,b in best:
    if all(abs(b-q)>2 for _,q in seen): seen.append((v,b))
    if len(seen)==5: break
print('tempo adaylari',[(round(b,2),round(float(v),3)) for v,b in seen])
# spektral ozbenzerlik: her gecikme icin en benzer 4 sn
Z=S[:, :400]; Z=Z-Z.mean(0); Z/=np.linalg.norm(Z,axis=1,keepdims=True)+1e-9; win=int(4*fr); r=[]
for L in range(int(4*fr),int(45*fr)):
    c=(Z[:-L]*Z[L:]).sum(1); r.append((c.mean(),L/fr))
v=np.array([q[0] for q in r]); pk,_=find_peaks(v,distance=int(.8*fr)); pk=pk[np.argsort(-v[pk])[:14]]
print('tekrar suresi sn: benzerlik',[(round(r[i][1],2),round(float(v[i]),3)) for i in pk])
low=S[:,:12].mean(1); print('bas 3sn',[round(float(low[int(i*3*fr):int((i+1)*3*fr)].mean()),2) for i in range(int(len(low)/fr/3))])
hi=S[:,300:].mean(1); print('tiz 3sn',[round(float(hi[int(i*3*fr):int((i+1)*3*fr)].mean()),2) for i in range(int(len(hi)/fr/3))])
