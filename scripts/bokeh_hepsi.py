import subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
T='/path/to/project/parcalar/temiz/'; O='/path/to/project/parcalar/bulanik/'; FF='/opt/homebrew/bin/ffmpeg'
P=[('0016_gecis',260,300),('0300_duz',300,454),('gecis_0016a_0016b',454,530),('0530_duz',530,607),('gecis_0016b_0016c',607,683),('0683_duz',683,763),('gecis_0016c_0018',763,839),('0018_kafa_takibi',839,1149),('gecis_0018_0020',1149,1225),('0020_kafa_takibi',1225,1673),('gecis_0020_0024',1673,1749),('0024_kafa_takibi',1749,1924),('gecis_0024_0028',1924,2000),('0028_kafa_takibi',2000,2332),('gecis_0028_0030',2332,2408),('0030_kafa_takibi',2408,2504),('gecis_0030_0033',2504,2580),('0033_kafa_takibi',2580,3775),('gecis_0033_0035',3775,3851),('0035_kafa_takibi',3851,4078),('gecis_0035_0043',4078,4154),('4154_duz',4154,4494)]
J=[(T+'tum_temiz.mov',O+n+'_bulanik.mov',a-260,b-a,0) for n,a,b in P]+[(T+'0012_temiz.mov',O+'0012_bulanik.mov',0,260,0),(T+'kisi/0033_gun_sahne.mov',O+'0033_gun_sahne_bulanik.mov',0,158,1)]
def bir(j):
    g,c,a,n,al=j; ss=['-ss',f'{(a-.4)*1001/60000:.6f}'] if a else []
    d=subprocess.Popen([FF,'-nostdin','-v','error',*ss,'-i',g,'-frames:v',str(n),'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=gbrp16le,format=rgba64le' if not al else 'format=yuva444p12le,scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=gbrp16le,format=rgba64le','-fps_mode','passthrough','-f','rawvideo','-'],stdout=subprocess.PIPE)
    b=subprocess.Popen(['./bokeh','1080','1920','9'],stdin=d.stdout,stdout=subprocess.PIPE,stderr=subprocess.PIPE); d.stdout.close()
    R=['-f','rawvideo','-pix_fmt','rgba64le','-s','1080x1920','-r','60000/1001','-i','-']; S='scale=out_color_matrix=bt709:in_range=pc:out_range=tv:flags=accurate_rnd+full_chroma_int,format='; C='setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv'
    if al: v=['-i',g,'-filter_complex',f'[0:v]{S}yuv444p12le[x];[1:v]setpts=N/(60000/1001)/TB,alphaextract,format=gray12le[y];[x][y]alphamerge,{C}[o]','-map','[o]','-c:v','prores_ks','-profile:v','4444','-pix_fmt','yuva444p12le','-alpha_bits','16']
    else: v=['-vf',f'{S}yuv422p10le,{C}','-c:v','prores_ks','-profile:v','hq']
    r=subprocess.run([FF,'-v','error','-y',*R,*v,'-vendor','apl0','-frames:v',str(n),'-video_track_timescale','60000',c],stdin=b.stdout,capture_output=True); k=b.stderr.read().decode().strip(); print(c.split('/')[-1],n,k,r.returncode,r.stderr.decode()[:200],round(time.time()-t0),flush=True)
t0=time.time(); sel=[j for j in J if len(sys.argv)<2 or any(q in j[1] for q in sys.argv[1:])]
sel.sort(key=lambda j:-j[3])
with ThreadPoolExecutor(1) as p: list(p.map(bir,sel))
print('BITTI')
