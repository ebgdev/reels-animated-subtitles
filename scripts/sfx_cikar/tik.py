import numpy as np,wave
from scipy.signal import butter,sosfiltfilt
SR=48000
def rd(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(float)/32768
for ad in 'ab':
    r=rd(ad+'_kalan.wav'); x=sosfiltfilt(butter(4,[1500,12000],btype='band',fs=SR,output='sos'),r.mean(1)); h=48
    e=np.sqrt(np.convolve(x**2,np.ones(96)/96,'same'))[::h]; E=20*np.log10(e+1e-6); T=[]
    for i in range(60,len(E)-80):
        if E[i]==E[i-25:i+26].max() and E[i]-np.median(E[i-40:i-6])>14 and E[i]-np.median(E[i+35:i+75])>12 and E[i]>-52: T.append(i)
    P=[]
    for i in T: s=x[i*h-960:i*h+1920]; P.append(s)
    P=np.array(P); n=8192; F=np.fft.rfft(P,n); nr=np.sqrt((P**2).sum(1)); 
    C=np.array([[np.abs(np.fft.irfft(F[i]*np.conj(F[j]),n)).max()/(nr[i]*nr[j]) for j in range(len(T))] for i in range(len(T))])
    print(ad,len(T)); g=[-1]*len(T); k=0
    for i in range(len(T)):
        if g[i]<0:
            m=[j for j in range(len(T)) if g[j]<0 and C[i,j]>.7]
            for j in m: g[j]=k
            k+=1
    for q in range(k):
        m=[j for j in range(len(T)) if g[j]==q]
        if len(m)>1 or ad=='b': print('grup',q,len(m),[(round(T[j]*h/SR,3),int(E[T[j]]),round(C[m[0],j],2)) for j in m][:30])
