# Bos (alfasi 0) kalan tek kareleri bir onceki saglam kareyle doldurur: bos_kare.py giris cikis kare kare ...
import sys,subprocess
g,c,*L=sys.argv[1:]; L=[int(i) for i in L]; n=len(L)+1
f=f'[0:v]split={n}'+''.join(f'[s{i}]' for i in range(n))+';'; p='s0'
for i,k in enumerate(L,1): f+=f'[{p}][s{i}]freezeframes=first={k}:last={k}:replace={next(j for j in range(k-1,-1,-1) if j not in L)}[o{i}];'; p=f'o{i}'
f+=f'[{p}]setparams=color_primaries=bt709:color_trc=bt709[o]'
subprocess.run(['/opt/homebrew/bin/ffmpeg','-nostdin','-v','error','-y','-i',g,'-filter_complex',f,'-map','[o]','-c:v','prores_ks','-threads','3','-profile:v','4444','-pix_fmt','yuva444p12le','-alpha_bits','16','-fps_mode','passthrough','-video_track_timescale','60000',c],check=True)
