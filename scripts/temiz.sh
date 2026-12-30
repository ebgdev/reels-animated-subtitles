#!/bin/bash
# grain temizligi, uc bolge: duvar guclu, gomlek guclu, yuz-sac-el hafif. temiz2.sh <cikti> <kare> <maske filtresi> <gomlek nlmeans s> <girdiler>
export PATH=$PATH:/opt/homebrew/bin; o=$1; n=$2; mf=$3; g=$4; shift 4
T="settb=1/60000,setpts=N*1001"
A="atadenoise=0a=0.04:0b=0.08:1a=0.04:1b=0.08:2a=0.04:2b=0.08:s=9"; Y="hqdn3d=1.5:3:2:4"
# koru = kisi * (sicak ten ya da acik ton): koyu lacivert kumas korumadan cikar
ffmpeg -nostdin -v error -y "$@" -filter_complex "
[1:v]${T},${mf},scale=1080:1920:out_range=pc,format=gray,gblur=sigma=2[p];
[0:v]${T},scale=1080:1920:flags=lanczos,format=yuv444p10le,split=3[a][b][c];
[a]${A},nlmeans=s=${g}:p=5:r=7[d];[b]${Y}[k];
[c]format=yuv444p,gblur=sigma=5,split[c1][c2];[c1]extractplanes=y,lut=y='clip((val-84)*8,0,255)'[ly];[c2]extractplanes=v,lut=y='clip((val-129)*50,0,255)'[lv];
[ly][lv]blend=all_mode=lighten,gblur=sigma=4[q];[p][q]blend=all_mode=multiply,format=gray10le,split=3[m1][m2][m3];[m1][m2][m3]mergeplanes=0x001020:yuv444p10le[m];
[d][k][m]maskedmerge,trim=start_frame=${ATLA:-0},setpts=PTS-STARTPTS,format=yuv422p10le,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv[o]" -map "[o]" -r 60000/1001 -frames:v $n -c:v prores_ks -profile:v hq -vendor apl0 "$o"
