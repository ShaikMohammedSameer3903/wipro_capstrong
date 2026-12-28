# Starts Eureka discovery-server (8761) and all 8 EstateHub Spring Boot microservices (9000-9007)
$ErrorActionPreference = 'Stop'

$backendDir = 'd:\wipro-cp\backend'
$services = @(
    @{ Name = 'discovery-server';     Port = 8761 },
    @{ Name = 'auth-service';         Port = 9001 },
    @{ Name = 'user-service';         Port = 9002 },
    @{ Name = 'property-service';     Port = 9003 },
    @{ Name = 'search-service';       Port = 9004 },
    @{ Name = 'enquiry-service';      Port = 9005 },
    @{ Name = 'visit-service';        Port = 9006 },
    @{ Name = 'notification-service'; Port = 9007 },
    @{ Name = 'api-gateway';          Port = 9000 }
)

Write-Host 'Starting EstateHub backend microservices...' -ForegroundColor Cyan

foreach ($svc in $services) {
    $running = Get-NetTCPConnection -LocalPort $svc.Port -State Listen -ErrorAction SilentlyContinue
    if ($running) {
        Write-Host "  [ALREADY RUNNING] $($svc.Name) on port $($svc.Port)" -ForegroundColor Yellow
        continue
    }

    $jar = "$backendDir\$($svc.Name)\target\$($svc.Name)-1.0.0-SNAPSHOT.jar"
    if (-not (Test-Path $jar)) {
        Write-Host "  [ERROR] Missing JAR: $jar. Run 'cd backend; .\mvnw.cmd package -DskipTests' first." -ForegroundColor Red
        exit 1
    }

    Start-Process -FilePath 'java' -ArgumentList '-jar', $jar -WorkingDirectory $backendDir -WindowStyle Hidden
    Write-Host "  [STARTED] $($svc.Name) on port $($svc.Port)" -ForegroundColor Green
}

Write-Host ''
Write-Host 'Waiting for services to become healthy (about 30-60 seconds)...' -ForegroundColor Cyan
$deadline = (Get-Date).AddSeconds(120)
foreach ($svc in $services) {
    $ok = $false
    while ((Get-Date) -lt $deadline) {
        try {
            $res = Invoke-RestMethod -Uri "http://127.0.0.1:$($svc.Port)/actuator/health" -TimeoutSec 2
            if ($res.status -eq 'UP') {
                $ok = $true
                break
            }
        } catch {
            Start-Sleep -Milliseconds 700
        }
    }
    if ($ok) {
        Write-Host "  [UP] $($svc.Name) -> http://localhost:$($svc.Port)" -ForegroundColor Green
    } else {
        Write-Host "  [TIMEOUT] $($svc.Name) on port $($svc.Port)" -ForegroundColor Red
    }
}

Write-Host ''
Write-Host 'Backend ready! Now open http://localhost:5174' -ForegroundColor Cyan
