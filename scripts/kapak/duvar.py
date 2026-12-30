import numpy as np,sys
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as E, minimum_filter as Mn, shift as Sh
W,H=1080,1920; KAY=256; Z=2
FP={l.split('\t')[1].split('/')[-1][:-4]:l.split('\t')[1] for l in open('fontlar.txt') if '.ttf' in l}
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)
def satir(txt,fn,gen,ust,ls=0,cx=540):
    ust+=26
    F=ImageFont.truetype(FP[fn],600); w=[F.getlength(txt[:i+1])-F.getlength(txt[:i])+ls*600 for i in range(len(txt))]
    L=Image.new('L',(int(sum(w))+600,1500)); d=ImageDraw.Draw(L); x=300
    for c,q in zip(txt,w): d.text((x,1000),c,font=F,fill=255,anchor='ls'); x+=q
    b=L.getbbox(); s=gen*Z/(b[2]-b[0]); cap=-F.getbbox('H' if txt.isupper() else 'x',anchor='ls')[1]
    L=L.crop((b[0],0,b[2],1500)).resize((gen*Z,round(1500*s)),3); o=Image.new('L',(W*Z,H*Z)); o.paste(L,(round((cx-gen/2)*Z),round(ust*Z-(1000-cap)*s))); print('  ',txt,'ust',np.where(np.asarray(o).max(1)>90)[0].min()//Z,'alt',round(ust+cap*s/Z),'x',round(cx-gen/2)); return np.asarray(o).astype(np.float32)/255
def kucult(v): return v.reshape(H,Z,W,Z,*v.shape[2:]).mean((1,3))
def sahne():
    a=np.asarray(Image.open('temiz5_b.png').convert('RGB')).astype(np.float32); m=np.asarray(Image.open('mt5.png').convert('L').resize((W,H),3)).astype(np.float32)/255
    return np.concatenate([a[:KAY][::-1],a[:-KAY]]),np.concatenate([np.zeros((KAY,W),np.float32),m[:-KAY]])
def golge(al,dx,dy,s): return G(Sh(al,(dy,dx),order=1),s)
def isik(al,bev):                       # egimli kenar: normal ve isik (sol ustten)
    d=E(al>.5); t=np.clip(d/(bev*Z),0,1); z=G(np.sqrt(1-(1-t)**2)*bev*Z,1.2); gy,gx=np.gradient(z); n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    l=np.array([-.55,-.6,.58]); l/=np.linalg.norm(l); return n,(n*l).sum(-1)
rng=np.random.default_rng(3)
def pirinc(im,al,bev,kal):
    a1=kucult(al); im=im*(1-.42*golge(a1,kal*1.6,kal*1.8,kal*1.3)[...,None])*(1-.5*golge(a1,kal*.5,kal*.6,kal*.35)[...,None])
    n,d=isik(al,bev); yy=np.linspace(0,1,H*Z)[:,None]; fir=G(rng.normal(0,1,al.shape).astype(np.float32),(.6,14))*5
    ref=.5+.5*np.sin(n[...,0]*3.2+n[...,1]*4.4+1.1); c=h('#6b4316')*(1-ref[...,None])+h('#e9bd6c')*ref[...,None]; c=c*(.52+.80*np.clip(d,0,1))[...,None]+(np.clip(d,0,1)**26*170)[...,None]*np.array([1,.9,.66])+fir[...,None]*1.6
    return im,kucult(np.clip(c,0,255)*al[...,None]),a1
def boya(im,al,renk,op=.9):
    a1=kucult(al); a1=G(a1,.8); lum=im/np.maximum(G(im,(60,60,0)),1); doku=1-.10*np.clip(G(rng.normal(0,1,(H,W)).astype(np.float32),2.2)*3,0,1); c=h(renk)*(G(im,(25,25,0)).mean(-1,keepdims=True)/150)*lum; return im,c*(a1*op*doku)[...,None],a1*op*doku
def siva(im,al,bev,kal,renk):
    a1=kucult(al); im=im*(1-.62*golge(a1,kal*1.7,kal*1.9,kal*1.4)[...,None])*(1-.45*golge(a1,kal*.5,kal*.6,kal*.4)[...,None]); n,d=isik(al,bev)
    amb=G(im,(40,40,0)).mean(-1,keepdims=True)/165; c=h(renk)*(.66+.58*np.clip(d,0,1))[...,None]; return im,kucult(np.clip(c,0,255)*al[...,None])*np.clip(amb,.95,1.08),a1
def halo(im,al,bev,kal):
    a1=kucult(al); im=im*.70; g=G(a1,10)*1.0+G(a1,28)*1.1+G(a1,80)*.9; im=im+g[...,None]*np.array([150,98,42]); n,d=isik(al,bev); c=h('#3a2415')*(.35+.9*np.clip(d,0,1))[...,None]+(np.clip(d,0,1)**22*70)[...,None]*np.array([1,.8,.5]); return im,kucult(np.clip(c,0,255)*al[...,None]),a1
def yap(ad,sat,mal):
    a,m=sahne(); im=a.copy(); print(ad)
    for s,(f,k) in zip(sat,mal):
        al=satir(*s); im,c,a1=f(im,al,*k); im=im*(1-a1[...,None])+c
    bl=G(im,(.9,.9,0)); im=bl+G(rng.normal(0,1.6,(H,W)),.6)[...,None]
    if ad=='4': a=a*np.array([.93,.90,.87])
    ic=(Mn(m,5)>.97).astype(np.float32); w=G(ic,3)+1e-4; f=np.stack([G(a[...,c]*ic,3)/w for c in range(3)],-1); k=np.clip((.99-Mn(m,5))*3,0,1)[...,None]*(w[...,None]>.02)*.8; a=a*(1-k)+f*k
    im=im*(1-m[...,None])+a*m[...,None]; o=Image.fromarray(np.clip(im+.5,0,255).astype(np.uint8)); o.save(f'd_{ad}.png')
T={'1':([('KADİM','Cinzel-Bold',820,318,.01),('HEKİMLERİN','Cinzel-Bold',600,514,.1),('ZİHİN FORMÜLÜ','Cinzel-Bold',920,622,0)],[(pirinc,(5,9)),(pirinc,(2.5,5)),(pirinc,(3.5,7))]),
'2':([('Kadim','PlayfairDisplay-Black',760,352,-.01),('hekimlerin','PlayfairDisplay-BoldItalic',480,532,0),('Zihin Formülü','PlayfairDisplay-Black',920,650,-.01)],[(boya,('#7a1626',)),(boya,('#3b2a22',)),(boya,('#7a1626',))]),
'3':([('Kadim','DMSerifDisplay-Regular',780,352,0),('hekimlerin','DMSerifDisplay-Italic',480,532,.02),('Zihin Formülü','DMSerifDisplay-Regular',920,650,0)],[(siva,(8,9,'#fff6e6')),(siva,(4,5,'#fff6e6')),(siva,(6,7,'#fff6e6'))]),
'4':([('KADİM','Cinzel-Bold',820,318,.01),('HEKİMLERİN','Cinzel-Bold',600,514,.1),('ZİHİN FORMÜLÜ','Cinzel-Bold',920,622,0)],[(halo,(7,8)),(lambda im,al,b,k:halo(im/.70,al,b,k),(3,4)),(lambda im,al,b,k:halo(im/.70,al,b,k),(5,6))])}
if __name__=='__main__':
    for k in sys.argv[1:] or T: yap(k,*T[k])
