#!/usr/bin/env bash
# loop.sh <in> <out> <start> <length> [fade=3]  -> seamless mono AAC loop
set -e
in=$1; out=$2; S=$3; L=$4; F=${5:-3}; E=$((L+F))
ffmpeg -v error -y -ss "$S" -t "$E" -i "$in" -ac ${CH:-1} -ar 44100 -filter_complex "
[0:a]asplit=3[a][b][c];
[a]atrim=0:$F,asetpts=PTS-STARTPTS,afade=t=in:d=$F[head];
[b]atrim=$L:$E,asetpts=PTS-STARTPTS,afade=t=out:d=$F[tail];
[c]atrim=$F:$L,asetpts=PTS-STARTPTS[body];
[head][tail]amix=inputs=2:normalize=0[x];
[x][body]concat=n=2:v=0:a=1,highpass=f=40,loudnorm=I=-22:TP=-3:LRA=7,alimiter=limit=0.5:level=false[o]" -map "[o]" -c:a aac -b:a ${BR:-80k} -movflags +faststart "$out"
