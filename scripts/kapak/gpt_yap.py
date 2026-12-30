import sys; A_=sys.argv; sys.argv=['x']
from yeni import *
from scipy.ndimage import binary_dilation as Dl
def kat_(f):
    q=np.asarray(Image.open(f).convert('RGBA').resize((W,H),3)).astype(np.float32); a=np.clip((q[...,3]/255-.04)/.9,0,1); return q[...,:3].copy(),a
def satir(im,y,x0,x1,L=('6 MALZEME','120 GÜN','KADİM TIP'),s=25):
    m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); F=ImageFont.truetype(FD+'Poppins-Medium.ttf',s); g=[sum(F.getlength(c)+7 for c in t)-7 for t in L]; X=[x0,(x0+x1-g[1])/2,x1-g[2]]
    for t,x in zip(L,X):
        for c in t: d.text((x,y),c,font=F,fill=255,anchor='ls'); x+=F.getlength(c)+7
    return bas(im,np.asarray(m).astype(np.float32)/255,'#ffffff',.95)
def izgara(im,k=.055):
    g=np.zeros((H,W),np.float32)
    for x in range(0,W,72): g[:,x:x+1]=1
    for y in range(24,H,72): g[y:y+1]=1
    return im+(255-im)*(g*k*(1-np.clip((yy-1100)/500,0,1)))[...,None]
def zemin(ayna=False,g=1.0):
    b=np.asarray(Image.open('gpt/zemin.png').convert('RGB').resize((W,H),3)).astype(np.float32); return (b[:,::-1] if ayna else b)*g
def kisi(o,dy,cx,ton,tuy=0):
    k=tasi(K0,o,dy,cx); m=tasi(M0,o,dy,cx)
    if tuy: r=cx+520*o; m=m*np.clip((r-xx)/tuy,0,1)
    n=k/255; n=np.clip((n-.5)*1.07+.485,0,1); return n*255*np.array(ton)*(1.04-.16*np.clip((xx-cx+200)/600,0,1))[...,None],m
def e1():
    c,a=kat_('gpt/yazi1.png'); bg=izgara(zemin()); o,dy,cx=1.05,585,450; k,m=kisi(o,dy,cx,(1.0,.94,.87),150)
    ark=a*(yy<712); im=koy(bg*(1-.3*G(ark,20)[...,None]),c,ark); im=koy(im*(1-.4*G(m,26)[...,None]),k,m); im*=(1-.86*np.clip((yy-1090)/420,0,1))[...,None]
    # HEKIMLERIN: basin sagina sigdir
    r=(yy>=712)&(yy<830)&(a>.5); ys,xs=np.where(r); L=Image.open('gpt/yazi1.png').convert('RGBA').resize((W,H),3).crop((xs.min()-3,ys.min()-3,xs.max()+4,ys.max()+4)); g=312; L=L.resize((g,round(L.height*g/L.width)),3); t=Image.new('RGBA',(W,H)); t.paste(L,(1020-g,738)); v=np.asarray(t).astype(np.float32); im=koy(im,v[...,:3],v[...,3]/255)
    on=a*(yy>=1080)*(yy<1597); im=koy(im,c,on); b=a*(yy>=880)*(yy<1040)*(xx<330); im=koy(im,np.roll(c,165,0),np.roll(b,165,0)); im=satir(im,1628,65,1018); kaydet(gren(im,2.5),'g1')
def e2():
    c,a=kat_('gpt/yazi2.png'); bg=zemin(True,.95); k,m=kisi(1.0,612,540,(1.0,.94,.87)); ark=np.roll(a*(yy<760),8,0); cu=np.roll(c,8,0)
    im=koy(bg*(1-.3*G(ark,20)[...,None]),cu,ark); im=koy(im*(1-.4*G(m,26)[...,None]),k,m); im*=(1-.8*np.clip((yy-1130)/420,0,1))[...,None]
    sat=(yy>1606)&(yy<1660)&(xx>70)&(xx<1005); on=np.roll(a*(yy>=760)*(~sat),-54,0); c=np.roll(c,-54,0); im=koy(im*(1-.35*G(on*(yy>1276),14)[...,None]),c,on); im=satir(im,1591,78,1000); kaydet(gren(im,2.5),'g2')
for i in A_[1:]: globals()['e'+i]()
