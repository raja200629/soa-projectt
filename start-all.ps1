$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$mvn = "C:\Program Files\apache-maven-3.9.13\bin\mvn.cmd"
$logsDir = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logsDir | Out-Null

$services = @(
    @{ Name = "eureka"; Path = "recurringflex-eureka\recurringflex-eureka"; Port = 8761 },
    @{ Name = "user-service"; Path = "recurringflex-user-service\recurringflex-user-service"; Port = 8081 },
    @{ Name = "payment-service"; Path = "recurringflex-payment-service\recurringflex-payment-service"; Port = 8083 },
    @{ Name = "subscription-service"; Path = "recurringflex-subscription-service\recurringflex-subscription-service"; Port = 8082 },
    @{ Name = "api-gateway"; Path = "recurringflex-gateway\recurringflex-gateway"; Port = 8080 }
)

Write-Host "Packaging backend microservices..."
foreach ($svc in $services) {
    $pom = Join-Path $root "$($svc.Path)\pom.xml"
    & $mvn -f $pom package -DskipTests -q
}

Write-Host "Starting backend microservices..."
$pids = @()
foreach ($svc in $services) {
    $svcDir = Join-Path $root $svc.Path
    $jar = Get-ChildItem (Join-Path $svcDir "target") -Filter "*.jar" | Where-Object { $_.Name -notlike "*original*" } | Select-Object -First 1
    $outLog = Join-Path $logsDir "$($svc.Name).out.log"
    $errLog = Join-Path $logsDir "$($svc.Name).err.log"
    $jarRel = "target\$($jar.Name)"
    $proc = Start-Process -FilePath "$env:JAVA_HOME\bin\java.exe" -ArgumentList "-jar", "`"$jarRel`"" -WorkingDirectory $svcDir -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru -WindowStyle Hidden
    $pids += @{ name = $svc.Name; pid = $proc.Id; port = $svc.Port }
    Write-Host "Started $($svc.Name) (PID $($proc.Id)) on port $($svc.Port)"
    if ($svc.Name -eq "eureka") { Start-Sleep -Seconds 8 }
}

$feDir = Join-Path $root "frontend"
$feOut = Join-Path $logsDir "frontend.out.log"
$feErr = Join-Path $logsDir "frontend.err.log"
$feProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "npm run dev -- --port 5173" -WorkingDirectory $feDir -RedirectStandardOutput $feOut -RedirectStandardError $feErr -PassThru -WindowStyle Hidden
$pids += @{ name = "frontend"; pid = $feProc.Id; port = 5173 }
Write-Host "Started frontend (PID $($feProc.Id)) on port 5173"

$pids | ConvertTo-Json | Set-Content (Join-Path $logsDir "pids.json")
Write-Host "All services launched. Frontend: http://localhost:5173 | Gateway: http://localhost:8080 | Eureka: http://localhost:8761"
