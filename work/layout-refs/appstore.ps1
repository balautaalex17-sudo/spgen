param([string]$Out = "$PSScriptRoot\appstore")
# Real app screens from the App Store gallery (iTunes Search API), iPhone and iPad.
$apps = @(
  @{ k='bevel'; t='Bevel health' }, @{ k='oura'; t='Oura' }, @{ k='ultrahuman'; t='Ultrahuman' },
  @{ k='athlytic'; t='Athlytic' }, @{ k='gentler'; t='Gentler Streak' }, @{ k='hinge'; t='Hinge Health' },
  @{ k='sword'; t='Sword Health' }, @{ k='kaia'; t='Kaia Health' }, @{ k='physiapp'; t='PhysiApp' },
  @{ k='recover'; t='Recover Athletics' }, @{ k='welltory'; t='Welltory' }, @{ k='withings'; t='Withings Health Mate' },
  @{ k='visible'; t='Visible pacing' }, @{ k='bearable'; t='Bearable' }, @{ k='runna'; t='Runna' },
  @{ k='fitbod'; t='Fitbod' }, @{ k='future'; t='Future fitness coaching' }, @{ k='training-today'; t='Training Today' },
  @{ k='eightsleep'; t='Eight Sleep' }, @{ k='whoop'; t='WHOOP' }, @{ k='strava'; t='Strava' }, @{ k='ladder'; t='Ladder strength' },
  @{ k='exer'; t='Exer physio' }, @{ k='bodi'; t='Garmin Connect' }
)
New-Item -ItemType Directory -Force $Out | Out-Null
$all = @()
foreach ($a in $apps) {
  try {
    $r = Invoke-RestMethod "https://itunes.apple.com/search?term=$([uri]::EscapeDataString($a.t))&entity=software&country=us&limit=3"
  } catch { Write-Output "$($a.k): request failed"; continue }
  $hit = $r.results | Select-Object -First 1
  if (-not $hit) { Write-Output "$($a.k): no result"; continue }
  $rec = [ordered]@{ key = $a.k; name = $hit.trackName; seller = $hit.sellerName; url = $hit.trackViewUrl; phone = @($hit.screenshotUrls); ipad = @($hit.ipadScreenshotUrls) }
  $all += $rec
  $i = 0
  foreach ($u in $rec.phone) { $i++; Invoke-WebRequest $u -OutFile "$Out\$($a.k)-p$i.jpg" -UseBasicParsing }
  $i = 0
  foreach ($u in $rec.ipad) { $i++; Invoke-WebRequest $u -OutFile "$Out\$($a.k)-t$i.jpg" -UseBasicParsing }
  Write-Output ("{0}: {1} ({2}) phone {3} ipad {4}" -f $a.k, $hit.trackName, $hit.sellerName, $rec.phone.Count, $rec.ipad.Count)
  Start-Sleep -Milliseconds 400
}
$all | ConvertTo-Json -Depth 4 | Out-File "$Out\apps.json" -Encoding utf8
