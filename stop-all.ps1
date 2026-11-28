$root = $PSScriptRoot
$pidFile = Join-Path $root "logs\pids.json"
if (Test-Path $pidFile) {
    $entries = Get-Content $pidFile | ConvertFrom-Json
    foreach ($entry in $entries) {
        try {
            Stop-Process -Id $entry.pid -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped $($entry.name) (PID $($entry.pid))"
        } catch {}
    }
    Remove-Item $pidFile -Force -ErrorAction SilentlyContinue
} else {
    Write-Host "No pids.json found."
}
