import json,subprocess,sys,numpy as np; from PIL import Image
a,b=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]; IN,BAS=(sys.argv[4],int(sys.argv[5])) if len(sys.argv)>4 else ('/path/to/scratch/tam/base.mov',260); on=min(10,a-BAS); ALF=len(sys.argv)>4
S='/path/to/scratch/'; K=json.load(open(S+'yf.json')); M='/path/to/project/remotion/public/maske/'
seg=[('02',260,494),('03',494,647),('04',647,803),('05',803,1189),('06',1189,1713),('07',1713,1964),('08',1964,2372),('09',2372,2544),('10',2544,3815),('11',3815,4118),('12',4118,4494)]
A="atadenoise=0a=0.04:0b=0.08:1a=0.04:1b=0.08:2a=0.04:2b=0.08:s=9,nlmeans=s=1.8:p=5:r=7"
g=f"""[1:v]settb=1/60000,setpts=N*1001,scale=1080:1920,format=gray,gblur=sigma=2[p];
[0:v]settb=1/60000,setpts=N*1001,format=yuv444p10le,split=3[a][b][c];[a]{A}[d];[b]hqdn3d=1.5:3:2:4[k];
[c]format=yuv444p,gblur=sigma=5,split[c1][c2];[c1]extractplanes=y,lut=y='clip((val-84)*8,0,255)'[ly];[c2]extractplanes=v,lut=y='clip((val-129)*50,0,255)'[lv];
[ly][lv]blend=all_mode=lighten,gblur=sigma=4[q];[p][q]blend=all_mode=multiply,format=gray10le,split=3[m1][m2][m3];[m1][m2][m3]mergeplanes=0x001020:yuv444p10le[m];
[d][k][m]maskedmerge,trim=start_frame={on},setpts=PTS-STARTPTS,format=yuv422p10le,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv[o]"""
if ALF: g=g.replace('0a=0.04:0b=0.08:1a=0.04:1b=0.08:2a=0.04:2b=0.08','0a=0.06:0b=0.12:1a=0.06:1b=0.12:2a=0.06:2b=0.12').replace('s=1.8','s=2.4')
p=subprocess.Popen(['ffmpeg','-v','error','-y','-ss',str((a-on-BAS)*1001/60000),'-i',IN,'-f','rawvideo','-pix_fmt','gray','-s','540x960','-r','60000/1001','-i','-','-filter_complex',g,'-map','[o]','-r','60000/1001','-frames:v',str(b-a),'-c:v','prores_ks','-profile:v','hq','-vendor','apl0',out],stdin=subprocess.PIPE)
try:
    for f in range(a-on,min(4494 if not ALF else b,b+6)):
        n,s,_=next(q for q in seg if q[1]<=f<q[2]); X,Y,z,x,y=K[str(f)]; tx,ty=X-x*z,Y-y*z
        i=Image.open(M+f'{n}/{f-s+1:04d}.png').getchannel('A'); r=i.width/1080
        p.stdin.write(i.transform((540,960),Image.AFFINE,(2*r/z,0,-tx*r/z,0,2*r/z,-ty*r/z),Image.BILINEAR).tobytes())
    p.stdin.close()
except BrokenPipeError: pass
sys.exit(p.wait())
