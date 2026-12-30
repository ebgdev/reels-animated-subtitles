# her karede: yaprak bolgesinde ince doku orani (cikti/kaynak). ~0 bulanik, ~1 net kalmis
import subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.ndimage import uniform_filter as U, minimum_filter as Mn
from hepsi_liste import P,T
B='/path/to/project/parcalar/'
def ac(f,a,n):
    ss=['-ss',f'{(a-.4)*1001/60000:.6f}'] if a else []
    return subprocess.Popen(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error',*ss,'-i',f,'-frames:v',str(n),'-vf','crop=1080:900:0:380,format=rgb24','-fps_mode','passthrough','-f','rawvideo','-'],stdout=subprocess.PIPE)
def bir(j):
    k,ad,src,a,n,t0=j; S=1080*900*3; p,q=ac(src,a,n),ac(B+f'{k}/{ad}_bulanik.mov',0,n); r=[]
    for i in range(n):
        A,C=p.stdout.read(S),q.stdout.read(S)
        if len(A)<S or len(C)<S: r.append((t0+i,-1,0)); continue
        x,y=[np.frombuffer(z,np.uint8).reshape(900,1080,3)[:, :].astype(np.float32) for z in(A,C)]
        xs=U(x,(5,5,1)); lf=((xs[...,1]-xs[...,2])/np.maximum(xs[...,1],1)>.27)&(xs[...,1]>.82*xs[...,0]); lf=Mn(lf,5)
        if lf.sum()<400: continue
        g,h=x[...,1],y[...,1]; hx=np.abs(g-U(g,7)); hy=np.abs(h-U(h,7)); w=lf&(hx>4)
        if w.sum()<60: continue
        net=(hy[w]>.6*hx[w]); r.append((t0+i,float(net.mean()),int(net.sum())))
    return ad,r
k=sys.argv[1]; J=[(k,n,T+'tum_temiz.mov',a-260,b-a,a) for n,a,b in P if b-a<1000]+[(k,'0033_gun_sahne',T+'kisi/0033_gun_sahne.mov',0,158,2936)]
if __name__=='__main__':
    from multiprocessing import Pool
    J=[j for j in J if len(sys.argv)<3 or any(z in j[1] for z in sys.argv[2:])]
    def U3(): pass
    with Pool(1) as p:
        # uzun parca tek dosyada; ayri islenir
        L=p.map(bir,J+([(k,'0033_kafa_takibi',T+'tum_temiz.mov',2320,1195,2580)] if len(sys.argv)<3 else []),chunksize=1)
    A=[(f,o,c) for _,r in L for f,o,c in r]; bad=sorted((f,round(o,2),c) for f,o,c in A if o<0 or (o>.25 and c>150)); print(k,'olculen kare',len(A),'net kalan kare',len(bad)); print(bad[:80])
