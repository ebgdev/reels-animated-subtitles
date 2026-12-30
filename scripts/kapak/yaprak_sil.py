# Durgun karede kisinin arkasindaki yapraklari duvarla doldurur. sil(goruntu, maske, kutular, pencere, oran)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, binary_dilation as D, binary_opening as Op
def sil(a,M,kut,pen,oran=.64,buy=32):
    Y0,Y1,X0,X1=pen; a=a.copy(); A=a[Y0:Y1,X0:X1].copy(); m0=M[Y0:Y1,X0:X1]; yy,xx=np.mgrid[Y0:Y1,X0:X1]; s=G(A,(1.2,1.2,0))
    box=np.zeros(m0.shape,bool)
    for x0,x1,y0,y1 in kut: box|=(xx>=x0)&(xx<x1)&(yy>=y0)&(yy<y1)
    per=m0>.5; leaf=Op(box&~D(per,iterations=2)&(s[...,2]<oran*s[...,0]),iterations=1)
    H=(D(leaf,iterations=buy)&~per&box)|(D(leaf,iterations=8)&box&(m0<.98)); W=~D(H,iterations=1)&(m0<.02)
    h,w=m0.shape; dn=lambda v:v.reshape(h//4,4,w//4,4,*v.shape[2:]).mean((1,3))
    q=dn(W.astype(float)); f=dn(A*W[...,None])/np.maximum(q,1e-6)[...,None]; kn=q>.5; un=(dn(H.astype(float))>0)&~kn; act=(kn|un).astype(float); gw=G(kn.astype(float),12)+1e-9
    for c in range(3): f[...,c]=np.where(kn,f[...,c],G(f[...,c]*kn,12)/gw)
    act=np.pad(act,1); f=np.pad(f,((1,1),(1,1),(0,0))); un=np.pad(un,1); sh=((1,0),(-1,0),(1,1),(-1,1)); n=np.maximum(sum(np.roll(act,*z) for z in sh),1)[...,None]
    for _ in range(5000): f[un]=(sum(np.roll(f*act[...,None],*z) for z in sh)/n)[un]
    act=act[1:-1,1:-1]; f=f[1:-1,1:-1]; gw=G(act,2)+1e-6
    F=np.stack([np.asarray(Image.fromarray(np.where(act>0,f[...,c],G(f[...,c]*act,2)/gw).astype(np.float32)).resize((w,h),3)) for c in range(3)],-1)+G(np.random.default_rng(1).normal(0,1.,m0.shape),.7)[...,None]
    al=np.clip(G(D(leaf,iterations=buy-6).astype(np.float32),3),0,1)*(1-np.clip((m0-.6)/.4,0,1))
    E=A.copy(); near=(m0>0)&D(H,iterations=5); lim=np.maximum(E[...,0],E[...,2])*.97; E[...,1]=np.where(near&(E[...,1]>lim),lim,E[...,1])
    a[Y0:Y1,X0:X1]=E*(1-al[...,None])+F*al[...,None]; print('dolan',int(H.sum())); return a
if __name__=='__main__':
    a=np.asarray(Image.open('temiz2.png').convert('RGB')).astype(np.float32); M=np.asarray(Image.open('m2.png').convert('L').resize((1080,1920),3)).astype(np.float32)/255
    o=sil(a,M,[(640,860,660,990),(370,440,820,960)],(560,1160,200,1000))
    o=sil(o,M,[(0,140,1090,1400)],(1000,1480,0,320),.70)
    o=np.clip(o+.5,0,255).astype(np.uint8); Image.fromarray(o).save('temiz2_b.png')
    v=Image.new('RGB',(1500,960)); i=Image.fromarray(o); v.paste(i.resize((540,960)),(0,0)); v.paste(i.crop((340,560,820,1040)).resize((960,960),3),(540,0)); v.save('v2.png')
