param([string]$Round, [string]$Protos = "501,502,503")
# Capture each health prototype at Alex's window (1528x716 @1.25), keep the full shot in the repo's review folder,
# and make small check copies (whole screen + right panel crop) for the critic, who can only Read small files.
$s = "C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad"
$rev = "C:\Users\cycla\Documents\Bussines\projects\spgen-lobby\docs\reviews\health-protos-2026-12-05\$Round"
$chk = "$s\proto\$Round"
New-Item -ItemType Directory -Force $rev, $chk | Out-Null
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]72)
foreach ($n in $Protos -split ',') {
  $out = "$chk\$n"
  node "$s\pw\measure.mjs" $out "" "?proto=$n" | Select-Object -First 1
  Copy-Item "$out\full.jpg" "$rev\$n.jpg" -Force
  Copy-Item "$out\check.jpg" "$chk\$n-screen.jpg" -Force
  # Right panel crop at device px (stage x 700-1900, y 86-894 at 0.7958 css/stage and 1.25 device/css).
  $img = [System.Drawing.Image]::FromFile("$out\full.jpg")
  $k = 0.7958333 * 1.25
  $rect = New-Object System.Drawing.Rectangle ([int](700 * $k)), ([int](86 * $k)), ([int](1200 * $k)), ([int](808 * $k))
  $bmp = New-Object System.Drawing.Bitmap $rect.Width, $rect.Height
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $rect.Width, $rect.Height), $rect, [System.Drawing.GraphicsUnit]::Pixel)
  $bmp.Save("$chk\$n-panel.jpg", $codec, $ep)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  "$n done"
}
