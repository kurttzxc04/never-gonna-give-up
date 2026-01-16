Write-Host "========================================"
Write-Host "2026 Countdown Timer - Local Web Server"
Write-Host "========================================"
Write-Host ""
Write-Host "Starting server on http://localhost:8000"
Write-Host ""
Write-Host "Press Ctrl+C to stop the server"
Write-Host "Your browser will open automatically..."
Write-Host ""

# Change to script directory
Set-Location $PSScriptRoot

# Open browser after a short delay
Start-Sleep -Seconds 2
Start-Process "http://localhost:8000"

# Start Python web server
python -m http.server 8000
