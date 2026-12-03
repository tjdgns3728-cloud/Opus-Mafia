$ErrorActionPreference = 'Stop'
$gameRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$enginePath = Join-Path $gameRoot 'game\webengine'
$pythonPath = 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe'
if (-not (Test-Path -LiteralPath $pythonPath)) { throw 'Codex의 Python을 찾지 못했습니다. Codex 설치 상태를 확인해 주세요.' }
$port = 2445
$url = "http://127.0.0.1:$port/"
try {
  $running = Invoke-RestMethod -Uri ($url + 'project/project.json') -TimeoutSec 2
  if ($running.name -ne '블랙 리지 · 마지막 증언') { throw '이 게임이 아닌 다른 프로그램이 같은 포트를 사용 중입니다.' }
  Start-Process $url
  exit
} catch {
  if ($_.Exception.Message -like '*다른 프로그램*') { throw }
}
$env:PYTHONUTF8 = '1'
Start-Process -FilePath $pythonPath -ArgumentList @('tool.py','play','ridge-witness','--port',"$port",'--ai','on','--open') -WorkingDirectory $enginePath -WindowStyle Hidden
