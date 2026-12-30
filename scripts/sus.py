A_=open('muzik.py').read(); exec(A_[:A_.index("m=rd(P+'muzik")]); exec([l for l in A_.splitlines() if l.startswith('def wav')][0])
fr=lambda f:int(round(f*1001/60000*sr)); o=rd(P+'muzik/muzik_moodmode_803_4154.wav'); a,b=fr(3268)-fr(803),fr(3348)-fr(803); f=int(.05*sr)
k=np.ones(len(o)); k[a:b]=0; k[a:a+240]=np.linspace(1,0,240); k[b-f:b]=np.linspace(0,1,f); wav(P+'muzik/muzik_moodmode_803_4154_ara.wav',o*k[:,None])
print(len(o)/sr*60000/1001, len(rd(P+'ses/pause_9_sarki_duruyor.wav'))/sr*60000/1001)
