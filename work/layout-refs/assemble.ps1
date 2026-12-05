param([string]$Board)
# Collect the board's images: main image + motion frames per Dribbble shot, App Store screens, 12-04 board cards.
$s = $PSScriptRoot
$ff = 'C:\Users\cycla\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-8.1.1-full_build\bin\ffmpeg.exe'
$fp = $ff -replace 'ffmpeg.exe', 'ffprobe.exe'
$raw = Join-Path $Board 'raw'
New-Item -ItemType Directory -Force $raw | Out-Null
$full = Join-Path $s 'full'
# Shots whose page image was another shot: take the main image from their own video at this fraction.
$fromVideo = @{ 5 = 0.4; 50 = 0.9; 73 = 0.4; 131 = 0.9; 167 = 0.9; 217 = 0.65; 237 = 0.4; 265 = 0.4; 283 = 0.65 }
# Videos that are the shot itself (others were studio ads or another shot).
$goodVideo = 5, 50, 73, 131, 162, 167, 205, 217, 232, 237, 264, 265, 271, 283
$keep = 5, 50, 53, 73, 74, 86, 90, 128, 131, 147, 162, 167, 180, 181, 193, 205, 207, 217, 232, 237, 264, 265, 271, 283, 287
foreach ($n in $keep) {
  $mp4 = Join-Path $full "d$n.mp4"
  if ($fromVideo.ContainsKey($n)) {
    $dur = [double](& $fp -v error -show_entries format=duration -of csv=p=0 $mp4)
    & $ff -v error -y -ss ([math]::Round($dur * $fromVideo[$n], 2)) -i $mp4 -frames:v 1 -vf 'scale=1600:-2' -q:v 3 (Join-Path $raw "d$n.jpg")
  } else {
    Copy-Item (Join-Path $full "d$n.jpg") (Join-Path $raw "d$n.jpg") -Force
  }
  if ($goodVideo -contains $n) {
    1..4 | ForEach-Object { Copy-Item (Join-Path $full "d$n-f$_.jpg") (Join-Path $raw "d$n-f$_.jpg") -Force }
    Copy-Item $mp4 (Join-Path $raw "d$n.mp4") -Force
  }
}
foreach ($a in 'bevel-p6', 'oura-p1', 'gentler-t6', 'ultrahuman-p4', 'athlytic-t3') { Copy-Item (Join-Path $s "appstore\$a.jpg") (Join-Path $raw "$a.jpg") -Force }
$old = 'C:\Users\cycla\Documents\Bussines\projects\spgen\docs\reviews\lobby-refs-2026-12-04\raw'
Copy-Item "$old\77-drb-q1-2.jpg" (Join-Path $raw 'old-77.jpg') -Force
Copy-Item "$old\53-t17.png" (Join-Path $raw 'old-53.png') -Force
Copy-Item "$old\67-p23.jpg" (Join-Path $raw 'old-67.jpg') -Force
Get-ChildItem $raw | Measure-Object | ForEach-Object { "files $($_.Count)" }
