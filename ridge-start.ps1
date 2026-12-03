$ErrorActionPreference = 'Stop'
$gameRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$enginePath = Join-Path $gameRoot 'game\webengine'
$pythonPath = 'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe'
if (-not (Test-Path -LiteralPath $pythonPath)) { throw 'Codex의 Python을 찾지 못했습니다. Codex 설치 상태를 확인해 주세요.' }
$port = 2445
$url = "http://127.0.0.1:$port/"
$client = [System.Net.Sockets.TcpClient]::new()
$inUse = $false
try { $client.Connect('127.0.0.1', $port); $inUse = $true } catch { } finally { $client.Dispose() }
if ($inUse) {
  try { $running = Invoke-RestMethod -Uri ($url + 'project/project.json') -TimeoutSec 2 }
  catch { throw '다른 프로그램이 게임 포트 2445를 사용하고 있습니다.' }
  if ($running.name -ne '블랙 리지 · 마지막 증언') { throw '다른 게임이 포트 2445를 사용하고 있습니다.' }
  Start-Process $url
  exit
}
$env:PYTHONUTF8 = '1'
Start-Process -FilePath $pythonPath -ArgumentList @('tool.py','play','ridge-witness','--port',"$port",'--ai','on','--open') -WorkingDirectory $enginePath -WindowStyle Hidden
