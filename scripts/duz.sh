f=$1; o=/path/to/project/parcalar/yuz_sabit/$(basename $f); cd /path/to/project/remotion
case $f in *maske*) PF=yuva444p10le; RF=gbrap12le; E="-profile:v 4444 -alpha_bits 16";; *) PF=yuv422p10le; RF=gbrp12le; E="-profile:v hq";; esac
ffmpeg -nostdin -v error -y -i $f -vf "scale=in_color_matrix=bt709:in_range=tv,format=$RF,lut3d=file=kisi_renk.cube,scale=out_color_matrix=bt709:out_range=tv,format=$PF,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv" -c:v prores_ks $E -vendor apl0 $o
echo $(basename $f) $(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $f) $(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $o)
