src=open('dongu.py').read(); exec(src[:src.index("# hassas tempo")])
i0=np.argmax(np.abs(x)>.05)/sr; print('ilk ses',round(float(i0),3))
def fold(P,o):  # P periyotta en guclu vurus fazi
    n=int(round(P*fr)); t=np.arange(len(o))/fr; b=((t%P)/P*n).astype(int)%n; m=np.bincount(b,o,n)/np.bincount(b,minlength=n); return m,n
lowon=np.maximum(np.diff(S[:,:14],axis=0),0).sum(1)
for P in(.5,2.,8.,16.):
    m,n=fold(P,lowon); k=np.argsort(-m)[:5]; print('periyot',P,'bas vurus fazlari',[(round(i/n*P,3),round(float(m[i]),2)) for i in k])
Z=S[:,:400]-S[:,:400].mean(0); Z=Z/(np.linalg.norm(Z,axis=1,keepdims=True)+1e-9)
ph=float(i0); L=16
out=[]
for k in range(0,int((len(x)/sr-L-2-ph)/2)):
    s=ph+2*k; a=int((s-1)*fr); b=int((s+1)*fr); d=int(round(L*fr))
    if a<0: continue
    seam=float((Z[a:b]*Z[a+d:b+d]).sum(1).mean()); seg=x[int(s*sr):int((s+L)*sr)]
    # dalga olarak ne kadar ayni, sapma
    q=x[int((s-.5)*sr):int((s+.5)*sr)]; w=x[int((s+L-.5)*sr)-600:int((s+L+.5)*sr)+600]
    if len(w)<len(q)+1200: continue
    c=np.correlate(w,q,'valid')[:1201]; j=int(np.argmax(c)); nc=float(c[j]/(np.linalg.norm(q)*np.linalg.norm(w[j:j+len(q)])+1e-9))
    out.append((round(seam,3),round(s,2),round(nc,2),round((j-600)/sr*1000,2),round(20*np.log10((seg**2).mean()**.5),1)))
out.sort(reverse=True); print('dikis benzerligi, baslangic sn, dalga benzerligi, kayma ms, dB'); [print(o) for o in out[:12]]
