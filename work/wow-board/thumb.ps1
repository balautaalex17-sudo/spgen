param([string[]]$Paths, [string]$Dir, [string]$OutDir, [int]$Width = 900, [int]$Quality = 70)
# Small JPEG check copies (the Read hook blocks big images).
# -Paths a,b (also works through powershell -File, where the list arrives as one "a,b" string) or -Dir <folder of jpgs>.
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $OutDir | Out-Null
$list = @()
if ($Paths) { $list += $Paths | ForEach-Object { $_ -split ',' } | Where-Object { $_.Trim() } }
if ($Dir) { $list += Get-ChildItem -Path $Dir -Filter *.jpg | ForEach-Object { $_.FullName } }
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)
foreach ($p in $list) {
  $p = $p.Trim()
  if (-not (Test-Path $p)) { "missing $p"; continue }
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $p))
  $w = [Math]::Min($Width, $img.Width)
  $h = [int]($img.Height * $w / $img.Width)
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = 'HighQualityBicubic'
  $g.DrawImage($img, 0, 0, $w, $h)
  $out = Join-Path $OutDir ([IO.Path]::GetFileName($p))
  $bmp.Save($out, $codec, $ep)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  $out
}
