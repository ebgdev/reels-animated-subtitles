import numpy as np,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter as G, minimum_filter as Mn, distance_transform_edt as Ed
W,H=1080,1920; rng=np.random.default_rng(4); FD='/Library/Fonts/'; FO=os.path.expanduser('/path/to/project/remotion/public/foto/')
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)
yy,xx=np.mgrid[:H,:W].astype(np.float32)
A0=np.asarray(Image.open('temiz5_b.png').convert('RGB')).astype(np.float32); M0=np.asarray(Image.open('mt5.png').convert('L').resize((W,H),3)).astype(np.float32)/255
def kenar(a,m):
    ic=(Mn(m,5)>.97).astype(np.float32); w=G(ic,3)+1e-4; f=np.stack([G(a[...,c]*ic,3)/w for c in range(3)],-1); k=np.clip((.99-Mn(m,5))*3,0,1)[...,None]*(w[...,None]>.02)*.85; return a*(1-k)+f*k
K0=kenar(A0,M0)
def tasi(v,o,dy,cx=540):      # basin ustu 475 -> dy; o olcek
    i=Image.fromarray(np.clip(v if v.ndim==3 else v*255,0,255).astype(np.uint8)); return np.asarray(i.transform((W,H),Image.AFFINE,(1/o,0,540-cx/o,0,1/o,475-dy/o),3)).astype(np.float32)/(1 if v.ndim==3 else 255)
def yazi(t,f,gen,ust,x=None,cx=540,ls=0,yuk=None):   # ust: buyuk harf tepesi; doner: maske, alt
    F=ImageFont.truetype(FD+f+'.ttf',500); w=[F.getlength(t[:i+1])-F.getlength(t[:i])+ls*500 for i in range(len(t))]; L=Image.new('L',(int(sum(w))+400,1100)); d=ImageDraw.Draw(L); q=200
    for c,k in zip(t,w): d.text((q,800),c,font=F,fill=255,anchor='ls'); q+=k
    b=L.getbbox(); cap=-F.getbbox('H',anchor='ls')[1]; s=yuk/cap if yuk else gen/(b[2]-b[0]); gen=round((b[2]-b[0])*s); L=L.crop((b[0],0,b[2],1100)).resize((gen,round(1100*s)),3); o=Image.new('L',(W,H)); o.paste(L,(round(x if x is not None else cx-gen/2),round(ust-(800-cap)*s))); m=np.asarray(o).astype(np.float32)/255; r=np.where(m.max(1)>.4)[0]; print('  ',t,'y',r.min(),r.max(),'gen',gen); return m,round(ust+cap*s)
def bas(im,m,c,op=1): return im*(1-m[...,None]*op)+(h(c) if isinstance(c,str) else c)*m[...,None]*op
def koy(im,k,m): return im*(1-m[...,None])+k*m[...,None]
def gren(im,s=3): return im+G(rng.normal(0,s*1.7,(H,W)),.7)[...,None]
def kaydet(im,ad): Image.fromarray(np.clip(im+.5,0,255).astype(np.uint8)).save(f'e_{ad}.png')
def oda(dy):
    a=np.concatenate([A0[:dy-475][::-1],A0[:475-dy]]) if dy>475 else A0; m=np.concatenate([np.zeros((dy-475,W),np.float32),M0[:475-dy]]) if dy>475 else M0; w=(1-m>.98).astype(np.float32); g=G(w,45)+1e-3; f=np.stack([G(a[...,c]*w,45)/g for c in range(3)],-1); return np.where((m<.02)[...,None],a,f)
def siyah(v,k=1): l=(v*np.array([.4,.45,.15])).sum(-1,keepdims=True); return v*(1-k)+l*k
def isikli(k,m,g=.9): return k*g
def urun(im,ad,cx,cy,gen,aci=0,bl=0,gol=.4,ton=(1,1,1)):
    q=Image.open(FO+ad+'.png').convert('RGBA'); q=q.resize((gen,round(gen*q.height/q.width)),3).rotate(aci,3,expand=True); l=Image.new('RGBA',(W,H)); l.paste(q,(round(cx-q.width/2),round(cy-q.height/2))); 
    if bl: l=l.filter(ImageFilter.GaussianBlur(bl))
    v=np.asarray(l).astype(np.float32); a=v[...,3]/255; im=im*(1-gol*G(np.roll(a,(16,10),(0,1)),14)[...,None]); return koy(im,v[...,:3]*np.array(ton),a)
def d1():
    dy=568; bg=siyah(oda(dy),.55)*np.array([.36,.40,.42]); bg*=1-.55*np.clip(((xx-540)/760)**2+((yy-900)/1250)**2,0,1)[...,None]
    for x in range(90,W,150): bg[:,x:x+1]+=13
    for y in range(60,H,150): bg[y:y+1]+=13
    k,b=yazi('KADİM','Anton-Regular',930,372); im=bas(bg,k,'#f3ece0',.97)
    kk=tasi(K0,1,dy); m=tasi(M0,1,dy); kk=siyah(kk,.12)*np.array([.93,.91,.88]); im=koy(im*(1-.35*G(m,24)[...,None]),kk,m)
    im*=1-.72*np.clip((yy-1080)/420,0,1)[...,None]
    s,b=yazi('HEKİMLERİN','Anton-Regular',0,1312,x=75,yuk=120); im=bas(im,s,'#f3ece0'); s,b=yazi('ZİHİN FORMÜLÜ','Anton-Regular',930,1488,x=75); im=bas(im,s,'#ffb21a')
    kaydet(gren(im),'1')
def d2():
    im=np.ones((H,W,3),np.float32)*h('#f4a915'); im+=(G(rng.normal(0,1,(H,W)),18)*130)[...,None]+(G(rng.normal(0,1,(H,W)),1.2)*9)[...,None]; im+=60*np.exp(-(((xx-540)/420)**2+((yy-900)/520)**2))[...,None]*np.array([1,.9,.5])
    s,_=yazi('KADİM HEKİMLERİN','Anton-Regular',900,318); im=bas(im,s,'#1c1410'); s,_=yazi('ZİHİN FORMÜLÜ','Anton-Regular',930,482); im=bas(im,s,'#a3121f')
    o,dy=1.02,668; m=tasi(M0,o,dy); k=siyah(tasi(K0,o,dy),1); k=np.clip((k/255-.5)*1.18+.53,0,1)*255*np.array([1,.985,.96])
    d=Ed(m<.5); dis=np.clip((17-d)/1.5,0,1); dis[:400]=0; im=im*(1-.45*G(np.pad(dis,((14,0),(12,0)))[:H,:W],16)[...,None])
    for u in(('safran',178,850,270,12),('sinameki',902,850,270,-8),('ak_gunluk',150,1130,200,0),('beyaz_biber',928,1105,220,0)): im=urun(im,*u)
    im=bas(im,dis,'#fffaf0'); im=koy(im,k,m)
    im=urun(im,'topalak',210,1530,300,0); im=urun(im,'od_agaci',560,1580,270,0); im=urun(im,'bal',885,1500,270,0); kaydet(gren(im,2.5),'2')
def d3():
    dy=655; bg=oda(dy)*np.array([.40,.34,.29]); bg*=(1-.6*np.clip(((xx-520)/800)**2+((yy-800)/1100)**2,0,1))[...,None]; bg+=(70*np.exp(-(((xx-760)/330)**2+((yy-760)/420)**2)))[...,None]*np.array([1,.68,.36])
    s,_=yazi('KADİM HEKİMLERİN','Anton-Regular',900,318); im=bas(bg,s,'#efe3cf',.96); s,_=yazi('ZİHİN FORMÜLÜ','Anton-Regular',930,482); im=bas(im,s,'#ffb52e',.97)
    k=tasi(K0,1,dy)*np.array([.90,.85,.79]); m=tasi(M0,1,dy); im=koy(im*(1-.3*G(m,20)[...,None]),k,m)
    p=Image.open('bg/masa.jpg').convert('RGB'); o=W/p.width*1.12; T=1398; f=np.asarray(p.transform((W,H),Image.AFFINE,(1/o,0,p.width/2-540/o,0,1/o,p.height*828/1344-T/o),3)).astype(np.float32); on=np.asarray(p.transform((W,H),Image.AFFINE,(1/o,0,p.width/2-540/o,0,1/o,p.height*828/1344-T/o),0)).astype(np.float32)
    ys=f[...,1]-np.maximum(f[...,0],f[...,2]); al=1-np.clip((ys-18)/110,0,1); al[yy<700]=0; f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])*1.02)
    son=int(T+(1140-828)*(p.height/1344)*o); son=min(son,H-1); al[son:]=1; f[son:]=f[son-6:son-5]; f*=(1-.8*np.clip((yy-son+190)/260,0,1))[...,None]; f=f*np.array([.98,.93,.86])
    im=im*(1-.6*np.exp(-np.clip(T-yy,0,None)/45)*(yy<T+2))[...,None]; im=koy(im,f,al); im=urun(im,'topalak',795,1628,170,0,0,.55,(.92,.76,.62)); kaydet(gren(im),'3')
def d4():
    o,dy=1.5,400; m=tasi(M0,o,dy,560); k=siyah(tasi(K0,o,dy,560),1); k=np.clip((k/255-.5)*1.15+.47,0,1)*255; bg=np.ones((H,W,3),np.float32)*h('#8f1420'); bg*=(1-.5*np.clip(((xx-540)/800)**2+((yy-700)/1100)**2,0,1))[...,None]; im=koy(bg*(1-.4*G(m,30)[...,None]),k,m); im*=1-.85*np.clip((yy-1080)/330,0,1)[...,None]
    s,_=yazi('KADİM HEKİMLERİN','Anton-Regular',900,1290); im=bas(im,s,'#fff6e8'); s,_=yazi('ZİHİN FORMÜLÜ','Anton-Regular',930,1456); im=bas(im,s,'#ffb21a'); kaydet(gren(im),'4')
for i in sys.argv[1:]: print(i); globals()['d'+i]()
