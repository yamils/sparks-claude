set -e
CROP="crop=770:481:246:97"
# id start-offset duration text
SEGS="g1:5.5:5:t1 g6:0.3:4.6:t2 g5:0.3:4.6:t3 g9:-0.2:4.6:t4 g10:5.5:5:t5"
ENC="-c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -r 30 -an"
for fmt in wide tall; do
  rm -f seg-$fmt-*.mp4 list-$fmt.txt
  if [ $fmt = wide ]; then W=1280; H=720; else W=720; H=1280; fi
  ffmpeg -v error -y -loop 1 -t 2.6 -i $fmt-intro.png -vf "scale=$W:$H,fade=in:0:8,fade=out:st=2.25:d=0.35" $ENC seg-$fmt-0.mp4
  echo "file 'seg-$fmt-0.mp4'" >> list-$fmt.txt
  i=1
  for s in $SEGS; do
    IFS=: read id off dur txt <<< "$s"
    st=$(python3 -c "import json;print(json.load(open('raw-$id.json'))['start']+$off)")
    fo=$(python3 -c "print($dur-0.3)")
    if [ $fmt = wide ]; then
      VF="[0:v]$CROP,scale=1152:720,pad=1280:720:64:0:0x2d2347[b];[b][1:v]overlay=0:0,fade=in:0:6,fade=out:st=$fo:d=0.3"
      ffmpeg -v error -y -ss $st -t $dur -i raw-$id.webm -loop 1 -t $dur -i wide-$txt.png -filter_complex "$VF" $ENC seg-$fmt-$i.mp4
    else
      VF="[2:v]scale=720:1280[bg];[0:v]$CROP,scale=720:450[b];[bg][b]overlay=0:470[x];[x][3:v]overlay=0:0[y];[y][1:v]overlay=0:0,fade=in:0:6,fade=out:st=$fo:d=0.3"
      ffmpeg -v error -y -ss $st -t $dur -i raw-$id.webm -loop 1 -t $dur -i tall-$txt.png -loop 1 -t $dur -i tall-bg.png -loop 1 -t $dur -i tall-top.png -filter_complex "$VF" $ENC seg-$fmt-$i.mp4
    fi
    echo "file 'seg-$fmt-$i.mp4'" >> list-$fmt.txt
    i=$((i+1))
  done
  ffmpeg -v error -y -loop 1 -t 4 -i $fmt-end.png -vf "scale=$W:$H,fade=in:0:9" $ENC seg-$fmt-9.mp4
  echo "file 'seg-$fmt-9.mp4'" >> list-$fmt.txt
  ffmpeg -v error -y -f concat -safe 0 -i list-$fmt.txt -c copy -movflags +faststart trailer-$fmt.mp4
  ffprobe -v error -show_entries format=duration:stream=width,height -of csv=p=0 trailer-$fmt.mp4
done
