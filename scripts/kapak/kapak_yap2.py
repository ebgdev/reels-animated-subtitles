import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G, minimum_filter as Mn
from kapak_yap import kat,h,W,H
KAY=95
def yuk(f):
    i=Image.open(f).convert('RGB')
    if 'bg/' in f: q=round(i.height*.02); p=round(i.width*.02); i=i.crop((p,q,i.width-p,i.height-q))
    return np.asarray(i.resize((W,H),3)).astype(np.float32)
def kis():
    a=yuk('temiz5_b.png'); m=np.asarray(Image.open('mt5.png').convert('L').resize((W,H),3)).astype(np.float32)/255
    for x,y,r in((396,1170,22),(684,1202,20),(484,1221,22)):          # yazinin altinda kalan yaka dugmeleri harf isareti gibi duruyordu
        Y,X=np.mgrid[:H,:W]; d=((X-x)**2+(Y-y)**2)**.5; k=(d<r).astype(np.float32); hal=((d>r+2)&(d<r+16)&(a[...,2]>a[...,0]*1.2)).astype(np.float32); w=G(hal,14)+1e-6; f=np.stack([G(a[...,c]*hal,14)/w for c in range(3)],-1); k=G(k,2)[...,None]; a=a*(1-k)+f*k
    a=np.concatenate([a[:KAY][::-1],a[:-KAY]]); m=np.concatenate([np.zeros((KAY,W),np.float32),m[:-KAY]]); return a,m
def temizkenar(a,m):
    ic=(Mn(m,5)>.97).astype(np.float32); w=G(ic,3)+1e-4; f=np.stack([G(a[...,c]*ic,3)/w for c in range(3)],-1); k=np.clip((.99-Mn(m,5))*3,0,1)[...,None]*(w[...,None]>.02)
    return a*(1-k*.85)+f*k*.85
yy,xx=np.mgrid[:H,:W].astype(np.float32)
def grad(al,dur,egim=.25):
    ys,xs=np.where(al>.5); t=np.clip((xx-xs.min()+egim*(yy-ys.min()))/(np.ptp(xs)+egim*np.ptp(ys)),0,1); p=[d[0] for d in dur]; return np.stack([np.interp(t,p,[h(d[1])[c] for d in dur]) for c in range(3)],-1)
def yaz(im,al,dur,op,golge=.35,sr=12,dy=6,cam=0,faset=None):
    im=im*(1-golge*np.roll(G(al,sr),dy,0)[...,None]); r=grad(al,dur)
    if faset:                                    # keskin isik yuzeyi, videodaki gibi
        ys,xs=np.where(al>.5); x0=xs.min(); g=np.ptp(xs)
        for p,q,s in faset:
            z=(xx-x0-.35*(ys.max()-yy))/g; b=((z>p)&(z<q))[...,None]; r=np.where(b,r+(255-r)*s,r)
    lum=im.mean(-1,keepdims=True); r=r*(1-cam)+r*(.55+lum/170)*cam
    return im*(1-al[...,None]*op)+np.clip(r,0,255)*al[...,None]*op
KD=[(0,'#7a3a58'),(.3,'#5e3e4a'),(.5,'#8e0a22'),(.72,'#96281a'),(1,'#b05200')]
KP=[(0,'#c2356b'),(.35,'#d3203c'),(.65,'#f0502a'),(1,'#ffab3d')]
KA=[(0,'#fff0c2'),(.45,'#ffc55c'),(1,'#f08a24')]
AL=[(0,'#ffd23c'),(.5,'#ffab1c'),(1,'#ffc93c')]
def yap(ad,bg,kad,isik=None,kop=.95,cam=.35,ton=None):
    a,m=kis(); M=m[...,None]
    if bg is None: im=a.copy(); kisi=a
    else:
        im=yuk(bg); kisi=temizkenar(a,m)
        if ton: kisi=kisi*np.array(ton)
        im=im*(1-.45*np.clip(G(m,40),0,1)[...,None]) if isik=='koyu' else im*(1-.22*np.clip(G(m,30),0,1)[...,None])
    arka=im.copy()
    k,c=kat('KADİM','ExtraBold',940,540,398,ls=-.045); im=yaz(im,k,kad,kop,.3,cam=cam)
    im=im*(1-M)+kisi*M
    s,_=kat('hekimlerin','Medium',460,540,1272,ls=-.045); im=yaz(im,s,[(0,'#ffffff'),(1,'#ffffff')],1,.6)
    z,c=kat('zihin formülü','ExtraBold',900,540,1358,ls=-.045); print(ad,'formul',c); im=yaz(im,z,AL,.96,.55,faset=[(-.2,.07,.45),(.44,.66,.42)])
    o=Image.fromarray(np.clip(im+.5,0,255).astype(np.uint8)); o.save(f'y_{ad}.png'); return o
if __name__=='__main__':
    L=[yap('1',None,KD),yap('2','bg/eczane.jpg',KA,'koyu',cam=.1,ton=(.97,.95,.92)),yap('3','bg/parsomen.jpg',KD),yap('4','bg/duman.jpg',KP,'koyu',cam=.1,ton=(.98,.95,.94))]
    v=Image.new('RGB',(1960,860),'white')
    for i,q in enumerate(L): v.paste(q.resize((480,853),3),(i*490,0))
    v.save('v4.png')
