import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as G
W,H=1080,1920
def ft(n,s): return ImageFont.truetype(f'/Library/Fonts/Poppins-{n}.ttf',s)
def kat(txt,font,gen,cx,ust,ls=-.03):
    # harfleri tek tek dizer, istenen genislige olcekler; ust = H harfinin ust siniri (nokta haric)
    F=ft(font,400); w=[F.getlength(c)+ls*400 for c in txt]; L=Image.new('L',(int(sum(w))+200,900)); d=ImageDraw.Draw(L); x=100
    for c,q in zip(txt,w): d.text((x,600),c,font=F,fill=255,anchor='ls'); x+=q
    b=L.getbbox(); s=gen/(b[2]-b[0]); cap=-F.getbbox('H',anchor='ls')[1]
    L=L.crop((b[0],0,b[2],900)).resize((gen,round(900*s)),3); o=Image.new('L',(W,H)); o.paste(L,(round(cx-gen/2),round(ust-(600-cap)*s))); return np.asarray(o).astype(np.float32)/255,round(cap*s)
def boya(im,a,c1,c2,op=1,golge=0,dik=False,sr=14,dy=8):
    ys,xs=np.where(a>.5); t=((np.arange(H)[:,None]-ys.min())/(np.ptp(ys)) if dik else (np.arange(W)[None]-xs.min())/np.ptp(xs)); t=np.clip(np.broadcast_to(t,(H,W)),0,1)[...,None]
    r=np.array(c1)*(1-t)+np.array(c2)*t
    if golge: im=im*(1-golge*np.roll(G(a,sr),dy,0)[...,None])
    return im*(1-a[...,None]*op)+r*a[...,None]*op
def h(s): return [int(s[i:i+2],16) for i in(1,3,5)]
def yap(k,kay,ust1,z,f,alt):
    a=np.asarray(Image.open(f'temiz{k}_b.png').convert('RGB')).astype(np.float32); m=np.asarray(Image.open(f'mt{k}.png').convert('L').resize((W,H),3)).astype(np.float32)/255
    if kay: a=np.concatenate([a[:kay][::-1],a[:-kay]]); m=np.concatenate([np.zeros((kay,W),np.float32),m[:-kay]])
    im=a.copy(); s,c=kat('KADİM HEKİMLERİN','Bold',*ust1,ls=.02); im=boya(im,s,h('#2a1550'),h('#2a1550'),.96)
    s,c=kat('ZİHİN','ExtraBold',*z); print(k,'ZIHIN',z[2],z[2]+c); im=boya(im,s,h('#3d1c86'),h('#8a3fd6'),.95,.22)
    im=im*(1-m[...,None])+a*m[...,None]
    s,c=kat('FORMÜLÜ','ExtraBold',*f); print('FORMULU',f[2],f[2]+c); im=boya(im,s,h('#ffe07a'),h('#ff9d1e'),.97,.55,True)
    o=Image.fromarray(np.clip(im+.5,0,255).astype(np.uint8)); o.save(f'tasarim_{k}.png'); return o
A=yap(5,150,(680,540,272),(860,540,430),(900,540,1352),0)
B=yap(2,95,(680,540,262),(780,520,408),(800,540,1536),0)
v=Image.new('RGB',(1500,960),'white'); v.paste(B.resize((540,960),3),(0,0)); v.paste(A.resize((540,960),3),(560,0))
for i,q in enumerate((B,A)): v.paste(q.crop((0,240,1080,1680)).resize((270,360),3),(1130,60+i*420))
v.save('v3.png')
