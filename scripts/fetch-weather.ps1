# Downloads daily weather for Münster from the Open-Meteo Historical Weather API
# and writes src/data/weather.json in the format the app expects.
param(
  [string]$Start = "2025-11-10",
  [string]$End = "2025-12-17",
  [string]$Out = "$PSScriptRoot\..\src\data\weather.json"
)
$u = "https://archive-api.open-meteo.com/v1/archive?latitude=51.9607&longitude=7.6261&start_date=$Start&end_date=$End" +
     "&daily=temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration,weather_code&timezone=Europe%2FBerlin"
$r = Invoke-RestMethod $u
$d = $r.daily
$days = for ($i = 0; $i -lt $d.time.Count; $i++) {
  [ordered]@{
    date = $d.time[$i]; tMean = [double]$d.temperature_2m_mean[$i]; tMax = [double]$d.temperature_2m_max[$i]; tMin = [double]$d.temperature_2m_min[$i]
    precip = [double]$d.precipitation_sum[$i]; sunshine = [math]::Round($d.sunshine_duration[$i] / 3600, 1); code = [int]$d.weather_code[$i]
  }
}
$out = [ordered]@{
  source = "Open-Meteo Historical Weather API (archive-api.open-meteo.com), ERA5-based reanalysis"
  location = "Münster (51.9607 N, 7.6261 E)"; retrieved = (Get-Date -Format "yyyy-MM-dd"); days = $days
}
[IO.File]::WriteAllText((Resolve-Path -LiteralPath (Split-Path $Out)).Path + "\" + (Split-Path $Out -Leaf), ($out | ConvertTo-Json -Depth 5 -Compress), (New-Object Text.UTF8Encoding($false)))
"Wrote $($days.Count) days to $Out"
