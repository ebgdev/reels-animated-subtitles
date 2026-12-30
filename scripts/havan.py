import glob,sys
a=open('/path/to/scratch/muzik.py').read(); exec(a[:a.index("m=rd(P+'muzik")])
def wav(f,x): subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','pcm_s24le',f],input=x.astype('<f4').tobytes(),check=True)
H='/path/to/scratch/havan/'
fr=lambda f:int(round(f*1001/60000*sr))
k=rd(glob.glob(P+'**/1_tus_mix.wav',recursive=True)[0]); print('tus tepe dB',20*np.log10(np.abs(k).max()))
yer=[1829,1843,1857]
sec={'1_havan_agir':('746521.mp3',[2.28,2.99,3.66,4.34]),'2_tas_havan':('749884.mp3',[7.38,7.75,8.11,9.76]),'3_porselen':('272229.mp3',[4.09,5.08,6.83,7.84])}
for ad,(f,T) in sec.items():
    x=rd(H+f); o=np.zeros((fr(1910)-fr(1829)+sr,2),np.float32)
    for n,(y,t) in enumerate(zip(yer,T)):
        c=x[int((t-.06)*sr):int((t+.06)*sr)]; e=np.abs(c).max(1); p=int((t-.06)*sr)+int((e>.25*e.max()).argmax())-int(.006*sr)
        s=x[p:p+int(.30*sr)].copy(); s[:96]*=np.linspace(0,1,96)[:,None]; d=int(.14*sr); s[-d:]*=np.cos(np.linspace(0,np.pi/2,d))[:,None]**2
        s*=10**(-7/20)/np.abs(s).max()*[1,.86,.95,.8][n]; i=fr(y)-fr(1829); o[i:i+len(s)]+=s
    o=o[:fr(1877)-fr(1829)]; wav(P+f'ses/havan_{ad}.wav',o); print(ad,'sure kare',len(o)/sr*60000/1001,'tepe',np.abs(o).max())