import glob
A_=open('muzik.py').read(); exec(A_[:A_.index("m=rd(P+'muzik")]); exec([l for l in A_.splitlines() if l.startswith('def wav')][0])
fr=lambda f:int(round(f*1001/60000*sr)); R='/path/to/scratch/'
from scipy.signal import butter,sosfiltfilt
hp=butter(2,110,'highpass',fs=sr,output='sos')
def lim(s,C):
    T=.6*C; a=np.abs(s); return np.where(a>T,np.sign(s)*(T+(C-T)*np.tanh((a-T)/(C-T))),s)
def kes(f,t,kare,rms=None,tepe=None,gir=.06,cik=.25,C=.5):
    x=sosfiltfilt(hp,rd(f),axis=0); L=fr(kare); s=np.zeros((L,2)); q=x[int(t*sr):int(t*sr)+L]; s[:len(q)]=q
    i=int(gir*sr); s[:i]*=np.linspace(0,1,i)[:,None]; o=int(cik*sr); s[-o:]*=np.cos(np.linspace(0,np.pi/2,o))[:,None]
    if rms:
        g=1
        for _ in range(12): g*=10**(rms/20)/np.sqrt((lim(s*g,C)**2).mean())
        ham=np.abs(s*g).max(); s=lim(s*g,C)
    else: ham=0; s=s*tepe/np.abs(s).max()
    return s.astype(np.float32),ham
mix=v+rd(P+'muzik/muzik_uc_sarki_dinleme.wav')[:N]; k=lambda n:glob.glob(P+'**/'+n,recursive=True)[0]
E={'0012_vurus.wav':[205,839,2262,3713],'1_tus_mix_v2.wav':[2,66,187,229,266,326,1123,1189,1276,1341,1433,1506,1626,2635,2700,3124,3386,3540,3863,4146,4411,4440],'4_whoosh_mix.wav':[763,1673,2504,4078],'3_derin_vurus_mix.wav':[300],'7_kapanis_mix.wav':[4484],'havan_1_havan_agir.wav':[1829]}
DD={1123:-2.25,1626:-.5,3124:-1.25,4411:-1.75}
for n,L in E.items():
    w=rd(k(n))[:fr(16) if 'tus' in n else None]
    for f in L: i=fr(f); q=w[:N-i]*10**((DD.get(f,0) if 'tus' in n else 0)/20); mix[i:i+len(q)]+=q
print('tum karisim tepe',np.abs(mix).max(),'kare',np.abs(mix).max(1).argmax()/sr*60000/1001)
S0=np.zeros((int(.6*sr),2),np.float32); K0=S0[:int(.35*sr)]
def dosya(ad,parca,at,A,B):
    out=[];t=0
    for s in parca:
        y=mix.copy(); y[fr(at):fr(at)+len(s)]+=s; q=y[fr(A):fr(B)].copy(); n=900; q[:n]*=np.linspace(0,1,n)[:,None]; q[-n:]*=np.linspace(1,0,n)[:,None]
        print('  basl',round(t,1),'tepe',round(float(np.abs(y[fr(at):fr(at)+len(s)]).max()),2)); out+=[s,K0,q,S0]; t+=(len(s)+len(K0)+len(q)+len(S0))/sr
    subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','aac','-b:a','192k',f'/path/to/project/{ad}.m4a'],input=np.vstack(out).astype('<f4').tobytes(),check=True)
pk=[]
for ad,f,t,rr in(('1_cay_bardagi','181256',2.9,-22),('2_tahta_kasik_kase','77251',4.7,-26),('3_koyu_kivam','336697',25.4,-28),('4_cirpma','813450',2.05,-34),('5_kavanoz_taneli','428070',1.4,-25)):
    s,h=kes(R+f'kar2/{f}.mp3',t,80,rms=rr); wav(P+f'ses/kar_{ad}.wav',s); pk.append(s); print(ad,'sinirlama oncesi tepe',round(float(h),2))
dosya('karistirma_5_secenek',pk,2532,2484,2650)
pp=[]
for ad,f,t,g,c in(('1_plak_durma','881747',0,.004,.05),('2_teyp_durdurma','812371',2.78,.01,.12),('3_makara_tus','627831',.83,.01,.12)):
    s,h=kes(R+f'pause/{f}.mp3',t,40,tepe=.36,gir=g,cik=c); wav(P+f'ses/pause_{ad}.wav',s); pp.append(s)
dosya('pause_3_secenek',pp,3268,3196,3350)
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','aac','-b:a','192k','/path/to/project/kapanis_sarkisi_dinleme.m4a'],input=mix[fr(3960):].astype('<f4').tobytes(),check=True)
