# Captura una página con Google Chrome en modo headless (DevTools Protocol) y la guarda en WebP o PNG. No necesita instalar nada más.
# Uso: .\capturar.ps1 -Url <url> -Out <archivo> -W 1600 -H 1000 [-Mobile] [-Wait 8] [-Format webp|png] [-Quality 80] [-Eval "<js antes de capturar>"]
param([string]$Url,[string]$Out,[int]$W=1600,[int]$H=1000,[switch]$Mobile,[int]$Wait=8,[string]$Format='webp',[int]$Quality=80,[int]$Scroll=0,[int]$Port=9334,[string]$Eval='')
$ErrorActionPreference='Stop'
$Out=$ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Out)   # rutas relativas = carpeta actual
$edge=@("$env:ProgramFiles\Google\Chrome\Application\chrome.exe","${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if(-not $edge){ throw 'No se encontró Google Chrome' }
function Get-Targets { try { Invoke-RestMethod "http://127.0.0.1:$Port/json" -TimeoutSec 2 } catch { $null } }
$t=Get-Targets
if(-not $t){
  $prof=Join-Path $env:TEMP 'capturar-chrome-perfil'
  Start-Process $edge -ArgumentList "--headless=new","--remote-debugging-port=$Port","--user-data-dir=$prof","--hide-scrollbars","--no-first-run","about:blank" | Out-Null
  for($i=0;$i -lt 40 -and -not $t;$i++){ Start-Sleep -Milliseconds 250; $t=Get-Targets }
}
$page=@($t | Where-Object { $_.type -eq 'page' })[0]
$ws=New-Object System.Net.WebSockets.ClientWebSocket
$ws.Options.KeepAliveInterval=[TimeSpan]::FromSeconds(30)
$ws.ConnectAsync([Uri]$page.webSocketDebuggerUrl,[Threading.CancellationToken]::None).Wait()
$script:id=0
function Send-Cdp($method,$params){
  $script:id++; $myId=$script:id
  $msg=@{id=$myId;method=$method;params=$(if($params){$params}else{@{}})} | ConvertTo-Json -Depth 8 -Compress
  $b=[Text.Encoding]::UTF8.GetBytes($msg)
  $ws.SendAsync([ArraySegment[byte]]$b,[Net.WebSockets.WebSocketMessageType]::Text,$true,[Threading.CancellationToken]::None).Wait()
  $buf=New-Object byte[] 1048576
  while($true){
    $ms=New-Object IO.MemoryStream
    do{ $r=$ws.ReceiveAsync([ArraySegment[byte]]$buf,[Threading.CancellationToken]::None).Result; $ms.Write($buf,0,$r.Count) } while(-not $r.EndOfMessage)
    $txt=[Text.Encoding]::UTF8.GetString($ms.ToArray())
    if($txt -match ('^\{"id":'+$myId+'[,}]')){ return ($txt | ConvertFrom-Json) }
  }
}
$ua= if($Mobile){'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'} else {$null}
Send-Cdp 'Page.enable' $null | Out-Null
Send-Cdp 'Emulation.setDeviceMetricsOverride' @{width=$W;height=$H;deviceScaleFactor=1;mobile=[bool]$Mobile} | Out-Null
if($Mobile){ Send-Cdp 'Emulation.setUserAgentOverride' @{userAgent=$ua} | Out-Null; Send-Cdp 'Emulation.setTouchEmulationEnabled' @{enabled=$true;maxTouchPoints=5} | Out-Null }
else { Send-Cdp 'Emulation.setUserAgentOverride' @{userAgent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'} | Out-Null; Send-Cdp 'Emulation.setTouchEmulationEnabled' @{enabled=$false} | Out-Null }
Send-Cdp 'Emulation.setEmulatedMedia' @{features=@(@{name='prefers-reduced-motion';value='reduce'})} | Out-Null
Send-Cdp 'Page.navigate' @{url=$Url} | Out-Null
Start-Sleep -Seconds $Wait
if($Scroll -gt 0){ Send-Cdp 'Runtime.evaluate' @{expression="window.scrollTo(0,$Scroll)"} | Out-Null; Start-Sleep -Seconds 3 }
if($Eval){ $ev=Send-Cdp 'Runtime.evaluate' @{expression=$Eval;returnByValue=$true;awaitPromise=$true}; "eval: " + ($ev.result.result.value | ConvertTo-Json -Compress -Depth 5); Start-Sleep -Milliseconds 400 }
$p=@{format=$Format;captureBeyondViewport=$false}
if($Format -ne 'png'){ $p.quality=$Quality }
$res=Send-Cdp 'Page.captureScreenshot' $p
[IO.File]::WriteAllBytes($Out,[Convert]::FromBase64String($res.result.data))
$ws.Dispose()
"{0}  {1:N0} bytes" -f $Out,(Get-Item $Out).Length
