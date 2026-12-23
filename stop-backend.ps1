# Stops all running EstateHub Java backend services
Get-Process java -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host 'All Java backend services stopped.' -ForegroundColor Yellow
