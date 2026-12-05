# Captures the Help mocks at the 1920 x 900 stage with headless Edge, then writes .jpg + -check.jpg.
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$d = $PSScriptRoot
$ud = Join-Path $env:TEMP "help-ideas-edge"
foreach ($n in 1101, 1102, 1103) {
  & $edge --headless=new --disable-gpu --hide-scrollbars --user-data-dir=$ud --window-size=1920,900 --virtual-time-budget=4000 "--screenshot=$d\$n.png" "file:///$($d -replace '\\','/')/$n.html" 2>$null | Out-Null
}
Start-Sleep 2
python -c "from PIL import Image`nfor n in (1101,1102,1103):`n im=Image.open(f'$($d -replace '\\','/')/{n}.png').convert('RGB'); im.save(f'$($d -replace '\\','/')/{n}.jpg', quality=88); im.resize((1280,600)).save(f'$($d -replace '\\','/')/{n}-check.jpg', quality=70)"
