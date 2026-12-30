import sys,numpy as np,subprocess,tara as q
from scipy.ndimage import uniform_filter as U, minimum_filter as Mn, median_filter as Md
F='/path/to/project/final/my_reel_FINAL_v2.mp4'; par,top=int(sys.argv[1]),int(sys.argv[2]); a0=260+par*4234//top; a1=260+(par+1)*4234//top; n=a1-a0
p=q.ac(q.T+'tum_temiz.mov',a0-260,n); z=q.ac(F,a0,n); S=1080*900*3; R=[]
for i in range(n):
    A,C=p.stdout.read(S),z.stdout.read(S)
    if len(C)<S or len(A)<S: print('EKSIK',a0+i); break
    x,y=[np.frombuffer(w,np.uint8).reshape(900,1080,3).astype(np.float32) for w in(A,C)]
    xs=np.stack([U(x[...,c],9) for c in range(3)],-1); g=xs[...,1]; lf=Mn(((g-xs[...,2])/np.maximum(g,1)>.18)&(g>.78*xs[...,0])&(g>18),7)
    X,Y=x[...,1],y[...,1]; hx=np.abs(X-U(X,7)); hy=np.abs(Y-U(Y,7)); w=lf&(hx>2.5)
    if w.sum()>800: R.append((a0+i,hy[w].sum()/hx[w].sum(),Y[lf].mean()/X[lf].mean(),y[...,0][lf].mean()/Y[lf].mean()))
R=np.array(R); np.save(f'son_{par}.npy',R)
