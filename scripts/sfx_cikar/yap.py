import io,contextlib,os
with contextlib.redirect_stdout(io.StringIO()): exec(open('cikar2.py').read())
O=os.path.expanduser('/path/to/project/parcalar/ornek_sfx/')
hp=lambda x,c,n=2:sosfiltfilt(butter(n,c,btype='high',fs=SR,output='sos'),x,axis=0)
def fade(y,a,b): y=y.copy(); a=int(a*SR/1000);b=int(b*SR/1000); y[:a]*=(.5-.5*np.cos(np.pi*np.arange(a)/a))[:,None]; y[-b:]*=(.5+.5*np.cos(np.pi*np.arange(b)/b))[:,None]; return y
def yaz(ad,y,pk,mn=.3):
    y=y/np.abs(y).max()*10**(pk/20)
    if len(y)<mn*SR: y=np.r_[y,np.zeros((int(mn*SR)-len(y),2))]
    sv(O+ad,y); d=y.reshape(-1,2); z=np.round(10*np.log10((d[:len(d)//2400*2400].reshape(-1,4800)**2).mean(1)+1e-9)).astype(int); print(ad,round(len(y)/SR,2),'sn',z[:60].tolist())
# 1 tus: 30 kopyanin tamami, tepeden 8 ms once, 70 ms
i0=int(np.argmax(np.abs(m[1900:3900]).max(1)))+1900
tus=fade(hp(m,280)[i0-int(.008*SR):i0+int(.062*SR)],3,30); yaz('1_tus.wav',tus,-6)
# 2 ev turu tusu: 5 kopya
q=topla([.22,.807,1.846,2.099,2.931],ra,fa,win=(1900,3300))[0]; j=int(np.argmax(np.abs(bp(q,1200,12000)[1900:3300]).max(1)))+1900; yaz('2_tus_ev.wav',fade(hp(q,350)[j-int(.008*SR):j+int(.05*SR)],3,25),-6)
# cift kopyali buyukler
def cift(t1,t2,d,lo=30,on=.03):
    x=r[int((t1-on)*SR):int((t1+d)*SR)]; n=1<<int(np.ceil(np.log2(len(x)*2))); y=r[int((t2-on-.05)*SR):int((t2+d+.05)*SR)]
    f1=bp(x,60,4000);f2=bp(y,60,4000); c=np.fft.irfft((np.fft.rfft(f2,n,axis=0)*np.conj(np.fft.rfft(f1,n,axis=0))).sum(1),n); k=int(np.argmax(c[:int(.1*SR)])); y=y[k:k+len(x)]; g=(x*y).sum()/(x*x).sum(); print('cift',t1,t2,'benzerlik',round(np.corrcoef(x.ravel(),y.ravel())[0,1],3),'kazanc',round(g,2)); return hp((x+y/g)/2,lo)
yaz('3_derin_vurus.wav',fade(cift(4.1,36.79,3.2),8,1400),-3)
yaz('4_whoosh.wav',fade(cift(20.45,40.87,1.15),200,350),-6)
yaz('5_yukselis_vurus.wav',fade(hp(r[int(16.45*SR):int(18.6*SR)],35),150,800),-4)
yaz('6_yukselis.wav',fade(hp(r[int(60.6*SR):int(62.35*SR)],1200),200,60),-8)
yaz('7_kapanis.wav',fade(hp(r[int(65.74*SR):int(67.1*SR)],30),5,300),-4)
