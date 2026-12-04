# 제주바당풍덩을 내 PC 에서 한 번에 켭니다. (서버 8000 + 웹 3000)
#   켜기:  .\start.ps1        끄기:  .\stop.ps1
# 처음이라 설치가 안 되어 있으면(.venv · node_modules · .env) 먼저 채워 줍니다.
# 서버 · 웹은 창 없이 뒤에서 돌고, 기록은 %TEMP%\jeju-api.log · jeju-web.log 에 남습니다.

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$pidFile = Join-Path $env:TEMP "jeju-hanbakwi.pids"

function Test-Port($port) {
  [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

# --- 처음 한 번: 설치 ---
$python = Join-Path $root "api\.venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
  Write-Host "서버 설치 중 (처음 한 번)..."
  Push-Location "$root\api"
  python -m venv .venv
  & $python -m pip install -r requirements-dev.txt
  Pop-Location
}
if (-not (Test-Path "$root\api\.env")) {
  Copy-Item "$root\api\.env.example" "$root\api\.env"
  Write-Host "api\.env 를 만들었어요. 비밀 키는 비어 있어도 켜지지만, 풍덩이 AI 답은 GEMINI_API_KEY 를 채워야 해요."
}
if (-not (Test-Path "$root\web\node_modules")) {
  Write-Host "웹 설치 중 (처음 한 번)..."
  Push-Location "$root\web"
  npm install
  Pop-Location
}
if (-not (Test-Path "$root\web\.env.local")) {
  Copy-Item "$root\web\.env.local.example" "$root\web\.env.local"
  (Get-Content "$root\web\.env.local") -replace "^NEXT_PUBLIC_API_URL=.*", "NEXT_PUBLIC_API_URL=http://localhost:8000" | Set-Content "$root\web\.env.local"
}

# --- 켜기 (이미 켜져 있으면 건너뜀) ---
$pids = @()
if (Test-Port 8000) {
  Write-Host "서버(8000)는 이미 켜져 있어요."
} else {
  $p = Start-Process -FilePath $python -ArgumentList "-m", "uvicorn", "main:app", "--port", "8000" `
    -WorkingDirectory "$root\api" -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput (Join-Path $env:TEMP "jeju-api.log") -RedirectStandardError (Join-Path $env:TEMP "jeju-api.err.log")
  $pids += $p.Id
}
if (Test-Port 3000) {
  Write-Host "웹(3000)은 이미 켜져 있어요."
} else {
  $p = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory "$root\web" -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput (Join-Path $env:TEMP "jeju-web.log") -RedirectStandardError (Join-Path $env:TEMP "jeju-web.err.log")
  $pids += $p.Id
}
if ($pids.Count -gt 0) { $pids | Set-Content $pidFile }

# --- 켜질 때까지 기다리기 ---
Write-Host "켜는 중..."
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
  if ((Test-Port 8000) -and (Test-Port 3000)) { $ready = $true; break }
  Start-Sleep -Seconds 1
}
if (-not $ready) {
  Write-Host "아직 다 안 켜졌어요. 기록을 보세요: $env:TEMP\jeju-api.err.log · jeju-web.log"
  exit 1
}
Write-Host ""
Write-Host "웹   http://localhost:3000"
Write-Host "서버 http://localhost:8000/docs"
Write-Host "끄려면 .\stop.ps1"
Start-Process "http://localhost:3000"
