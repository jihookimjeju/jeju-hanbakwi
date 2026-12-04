# start.ps1 로 켠 서버(8000)와 웹(3000)을 끕니다.
# start.ps1 이 기록해 둔 프로세스만 끄고, 그 기록이 없을 때는 8000 · 3000 을 쓰는 프로세스를 끕니다.

$pidFile = Join-Path $env:TEMP "jeju-hanbakwi.pids"

function Stop-Tree($id) {
  # 웹은 npm → node 로 이어져 있어서 자식까지 함께 끕니다
  taskkill /PID $id /T /F 2>$null | Out-Null
}

if (Test-Path $pidFile) {
  foreach ($id in Get-Content $pidFile) { Stop-Tree $id }
  Remove-Item $pidFile -Force
}
foreach ($port in 8000, 3000) {
  $owners = Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($id in $owners) { Stop-Tree $id }
}

foreach ($port in 8000, 3000) {
  $still = [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
  Write-Host ("{0}: {1}" -f $port, $(if ($still) { "아직 켜져 있어요" } else { "꺼짐" }))
}
