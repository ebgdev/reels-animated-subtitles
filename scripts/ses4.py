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
AT=3268
# iki ayri kisim: muzik ve geri kalani (9. secenek icin)
M=rd(P+'muzik/muzik_uc_sarki_dinleme.wav')[:N]
# 9: calan sarkinin kendisi DJ freni gibi yavaslayip durur, konusma tekrar baslayinca (3348) geri gelir
src=rd(P+'muzik/moodmode_201745.mp3'); off=fr(AT)-fr(803); GI,A0,A1=[int(round(q*sr)) for q in(8.02,6.02,22.02)]
pos=GI+off
while pos>=A1: pos-=A1-A0
T=int(.85*sr); n=np.arange(T); p=pos+n-n**2/(2*T); br=np.stack([np.interp(p,np.arange(len(src)),src[:,c]) for c in(0,1)],1).astype(np.float32)
br*=(np.linspace(0,1,T)*0+np.clip((T-n)/(.12*sr),0,1))[:,None]; br[:240]*=np.linspace(0,1,240)[:,None]; br*=.36/np.abs(br).max()
Y=[]
for ad,f,t,k_,g,c in(('4_dj_pause','326418',0,48,.003,.08),('5_dj_geri_sarma','162493',1.33,78,.02,.05),('6_plak_surtme','74385',0,46,.003,.12),('7_scratch_durma','377775',1.17,60,.004,.25),('8_kisa_scratch','647583',.05,30,.003,.04)):
    s,h=kes(R+f'pause/{f}.mp3',t,k_,tepe=.36,gir=g,cik=c); wav(P+f'ses/pause_{ad}.wav',s); Y.append((ad,s))
wav(P+'ses/pause_9_sarki_duruyor.wav',br); Y.append(('9_sarki_duruyor',br))
out=[];t=0
for ad,s in Y:
    y=mix.copy()
    if ad[0]=='9':
        a,b=fr(AT),fr(3348); f_=int(.05*sr); k=np.zeros(b-a); k[:240]=np.linspace(1,0,240); k[-f_:]=np.linspace(0,1,f_); y[a:b]-=M[a:b]*(1-k)[:,None]
    y[fr(AT):fr(AT)+len(s)]+=s; q=y[fr(3196):fr(3440)].copy(); n=900; q[:n]*=np.linspace(0,1,n)[:,None]; q[-n:]*=np.linspace(1,0,n)[:,None]
    r=lambda z:round(20*np.log10((z**2).mean()**.5),1)
    print(ad,'basl',round(t,1),'tepe',round(float(np.abs(y[fr(AT):fr(AT)+len(s)]).max()),2),'ses dB',r(s)); out+=[s,K0,q,S0]; t+=(len(s)+len(K0)+len(q)+len(S0))/sr
subprocess.run(['/opt/homebrew/bin/ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','aac','-b:a','192k','/path/to/project/pause_dj_6_secenek.m4a'],input=np.vstack(out).astype('<f4').tobytes(),check=True)
