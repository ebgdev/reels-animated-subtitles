import numpy as np,wave,os
from PIL import Image,ImageDraw,ImageFont
SR=48000; P=os.path.expanduser('/path/to/project/'); O=P+'parcalar/ornek_sfx/'
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(float)/32768
def sv(f,y): v=wave.open(f,'wb'); v.setnchannels(2); v.setsampwidth(2); v.setframerate(SR); v.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); v.close()
def mx(y,ms): n=int(ms*SR/1000); m=len(y)//n; return 10*np.log10((y[:m*n].reshape(m,-1)**2).mean(1).max()+1e-12)
def konus(y): n=2400; e=(y[:len(y)//n*n].reshape(-1,n*2)**2).mean(1); d=10*np.log10(e+1e-12); return 10*np.log10(e[d>d.max()-25].mean())
k=konus(rd('konus.wav')); print('konusma',round(k,1),'ornekte',round(konus(rd('b_insan.wav')),1),'vurus tepe',round(20*np.log10(np.abs(rd('vur.wav')).max()),1),mx(rd('vur.wav'),50))
# hedef: konusmaya gore dB (ornekteki oran civari)
H={'1_tus':(3,5),'2_tus_ev':(3,5),'3_derin_vurus':(-2,50),'4_whoosh':(-5,50),'5_yukselis_vurus':(-3,50),'6_yukselis':(-9,50),'7_kapanis':(-3,50)}
for n,(d,ms) in H.items():
    y=rd(O+n+'.wav'); g=10**((k+d-mx(y,ms))/20); y=y*g; pk=np.abs(y).max(); 
    if pk>.7: y*=.7/pk
    sv(O+n+'_mix.wav',y); print(n,'tepe',round(20*np.log10(np.abs(y).max()),1),'kazanc',round(20*np.log10(g),1))
AD=[('1_tus','Tuş sesi','31 kez kullanılmış',(.4,.75,.95,1.15,1.6)),('2_tus_ev','Ev turu tuşu','',(.4,.75,.95,1.15,1.6)),('3_derin_vurus','Derin vuruş','',(.2,)),('4_whoosh','Geçiş sesi','',(.4,)),('5_yukselis_vurus','Yükseliş ve vuruş','',(.1,)),('6_yukselis','Yükseliş','',(.2,)),('7_kapanis','Kapanış','',(.4,))]
F=ImageFont.truetype(P+'remotion/public/Poppins-SemiBold.ttf',240); G=F.font_variant(size=60); L=[]
for i,(f,ad,_,T) in enumerate(AD):
    D=3.4 if i==2 else 2.3; y=np.zeros((int(D*SR),2)); z=rd(O+f+'.wav'); z=z*.6/np.abs(z).max()
    for t in T: a=int(t*SR); y[a:a+len(z)]+=z[:len(y)-a]
    y[-480:]*=np.linspace(1,0,480)[:,None]; sv(f'p{i}.wav',y); im=Image.new('RGB',(720,1280),'#14110f'); d=ImageDraw.Draw(im); d.text((360,560),str(i+1),font=F,fill='white',anchor='mm'); d.text((360,790),ad,font=G,fill='#c9b8a4',anchor='mm'); im.save(f'p{i}.png'); L.append(D)
a=rd('acilis.wav'); 
for fr in (2,66,187,229,267): z=rd(O+'1_tus_mix.wav'); i=int(fr*1001/60000*SR); a[i:i+len(z)]+=z[:len(a)-i]
print('acilis tepe',np.abs(a).max()); sv('p7.wav',a)
open('sure.txt','w').write(' '.join(map(str,L)))
