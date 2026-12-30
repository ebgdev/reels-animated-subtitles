import numpy as np, sys
L='/Library/Application Support/Blackmagic Design/DaVinci Resolve/LUT/Film Looks/'; O='/path/to/project/renk_lut/'
N=33; g=np.linspace(0,1,N); B,G,R=np.meshgrid(g,g,g,indexing='ij'); I=np.stack([R,G,B],-1).reshape(-1,3)
W=np.array([.2126,.7152,.0722]); Y=lambda x:(x@W)[:,None]
def film(name,x):
    t=np.array([list(map(float,l.split())) for l in open(L+name) if l[:1] in '0123456789-' and len(l.split())==3]).reshape(33,33,33,3)
    def ap(v):
        lin=np.clip(v,0,1)**2.4; b=10**((95-685)/300); c=(685+300*np.log10(np.clip(lin*(1-b)+b,1e-6,None)))/1023
        p=np.clip(c,0,1)*32; i=np.minimum(p.astype(int),31); f=p-i; o=0
        for a in range(8):
            d=np.array([a&1,a>>1&1,a>>2&1]); w=np.prod(np.where(d,f,1-f),-1); j=i+d; o=o+w[:,None]*t[j[:,2],j[:,1],j[:,0]]
        return o
    # siyah ve orta ton hizasi: parlaklik ayni kalsin, yalniz filmin rengi ve egrisi gelsin
    k=ap(np.zeros((1,3)))[0].mean(); w=ap(np.ones((1,3)))[0].mean(); f=lambda v:np.clip((ap(v)-k)/(w-k),0,1)
    m=(f(np.full((1,3),.5))@W)[0]; return f(x)**(np.log(.5)/np.log(m))
def sat(x,s): y=Y(x); return y+(x-y)*s
def con(x,c,p=.45): return np.where(x<p,p*(np.clip(x,0,1)/p)**c,1-(1-p)*((1-np.clip(x,0,1))/(1-p))**c)
def split(x,sh,hi): y=np.clip(Y(x),0,1); return x+np.array(sh)*(1-y)**2*np.minimum(1,y*6)+np.array(hi)*y**1.2*(1-y)*2
def skin(x,o,k=.5):  # sicak ten tonlarini asiri kaymadan koru
    r,g_,b=I.T; m=np.clip((r-g_)*6,0,1)*np.clip((g_-b)*8,0,1)*np.clip((r-.2)*4,0,1); m=(m*k)[:,None]; return o*(1-m)+x*m
K=film('Rec709 Kodak 2383 D65.cube',I); F=film('Rec709 Fujifilm 3513DI D65.cube',I)
looks=[('Kodak 2383',I*.25+K*.75),('Fuji 3513',I*.25+F*.75),
('Teal & Orange',skin(con(sat(I,1.1),1.12),split(con(sat(I,1.15),1.15),(-.07,.02,.07),(.05,.012,-.05)),.35)),
('Kodachrome 64',split(con(sat(I,1.22),1.25),(.0,-.012,.012),(.03,.015,-.03))),
('Portra 400',split(sat(I*.95+.035,.94),(.012,.012,.0),(.05,.03,-.012))),
('Altın Saat',split(con(sat(I,1.12),1.08),(.015,.0,-.02),(.09,.04,-.075))),
('Canlı Reels',con(sat(I,1.3),1.2,.42)+.008),
('Derin Teal',skin(I,split(con(sat(I,.96),1.22),(-.05,.022,.035),(.0,.02,-.02)),.45))]
for i,(n,o) in enumerate(looks,1):
    o=np.clip(o,0,1); open(O+f'{i}.cube','w').write(f'TITLE "{i} {n}"\nLUT_3D_SIZE {N}\n'+'\n'.join('%.6f %.6f %.6f'%tuple(v) for v in o)+'\n')
