param([string]$Dir)
# Four frames per mp4 (15/40/65/90 % of its length), 800 px wide: <name>-f1..f4.jpg
$ff = 'C:\Users\cycla\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1.1-full_build\bin\ffmpeg.exe'
$fp = $ff -replace 'ffmpeg.exe', 'ffprobe.exe'
foreach ($v in Get-ChildItem $Dir -Filter *.mp4) {
  $dur = [double](& $fp -v error -show_entries format=duration -of csv=p=0 $v.FullName)
  $i = 0
  foreach ($p in 0.15, 0.4, 0.65, 0.9) {
    $i++
    $t = [math]::Round($dur * $p, 2)
    & $ff -v error -y -ss $t -i $v.FullName -frames:v 1 -vf 'scale=800:-2' -q:v 4 (Join-Path $Dir ("{0}-f{1}.jpg" -f $v.BaseName, $i))
  }
  Write-Output "$($v.Name) done"
}
