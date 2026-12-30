import sys,time,numpy as np,tara as q
from scipy.ndimage import uniform_filter as U, minimum_filter as Mn, median_filter as Md
k,par,top=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
J=[(n,q.T+'tum_temiz.mov',a-260,b-a,a) for n,a,b in q.P]+[('0033_gun_sahne',q.T+'kisi/0033_gun_sahne.mov',0,158,2936),('0012',q.T+'0012_temiz.mov',0,260,0)]
J.sort(key=lambda j:-j[3]); yuk=[0]*top; bol=[[] for _ in yuk]
for j in J: i=yuk.index(min(yuk)); yuk[i]+=j[3]; bol[i].append(j)
S=1080*900*3; t=time.time(); N=0; kotu=[]
for ad,src,a,n,t0 in bol[par]:
    p,z=q.ac(src,a,n),q.ac(q.B+f'{k}/{ad}_bulanik.mov',0,n); R=[];F=[]
    for i in range(n):
        A,C=p.stdout.read(S),z.stdout.read(S)
        if len(A)<S or len(C)<S: print('EKSIK',ad,i); break
        x,y=[np.frombuffer(w,np.uint8).reshape(900,1080,3)[::1].astype(np.float32) for w in(A,C)]
        xs=np.stack([U(x[...,c],9) for c in range(3)],-1); g=xs[...,1]; lf=Mn(((g-xs[...,2])/np.maximum(g,1)>.18)&(g>.78*xs[...,0])&(g>18),7)
        X,Y=x[...,1],y[...,1]; hx=np.abs(X-U(X,7)); hy=np.abs(Y-U(Y,7)); w=lf&(hx>2.5)
        if w.sum()>800: F.append(t0+i); R.append((hy[w].sum()/hx[w].sum(),Y[lf].mean()/X[lf].mean()))
    N+=len(R)
    if len(R)<12: continue
    R=np.array(R); d=np.abs(R[:,0]-Md(R[:,0],21,mode='nearest')); l=np.abs(R[:,1]-Md(R[:,1],21,mode='nearest'))
    b=[(f,round(float(r),2),round(float(e),2)) for f,r,e in zip(F,R[:,0],d) if e>.07]; kotu+=[q_[0] for q_ in b]
    print(ad,'olculen',len(R),'oran min/ort/max',*[round(float(v),2) for v in(R[:,0].min(),R[:,0].mean(),R[:,0].max())],'isik sicrama max',round(float(l.max()),3),'ani',b[:12],flush=True)
print('TOPLAM',k,'olculen',N,'ani degisen',len(kotu),'sn',round(time.time()-t))
