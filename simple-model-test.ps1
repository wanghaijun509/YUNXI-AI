# Simple Model Test

Write-Host "Testing V3 and R1 Models" -ForegroundColor Cyan

# Test V3
Write-Host "`nTesting V3..." -ForegroundColor Yellow
$bodyV3 = '{"message":"你好","model":"deepseek-chat","provider":"deepseek"}'

try {
    $responseV3 = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $bodyV3 -ContentType 'application/json'
    if ($responseV3.error) {
        Write-Host "V3 Error: $($responseV3.error)" -ForegroundColor Red
    } else {
        Write-Host "V3 Success: $($responseV3.model)" -ForegroundColor Green
        Write-Host "V3 Length: $($responseV3.content.Length)" -ForegroundColor Gray
    }
} catch {
    Write-Host "V3 Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Start-Sleep -Seconds 3

# Test R1
Write-Host "`nTesting R1..." -ForegroundColor Yellow
$bodyR1 = '{"message":"解释AI","model":"deepseek-reasoner","provider":"deepseek"}'

try {
    $responseR1 = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $bodyR1 -ContentType 'application/json'
    if ($responseR1.error) {
        Write-Host "R1 Error: $($responseR1.error)" -ForegroundColor Red
    } else {
        Write-Host "R1 Success: $($responseR1.model)" -ForegroundColor Green
        Write-Host "R1 Length: $($responseR1.content.Length)" -ForegroundColor Gray
    }
} catch {
    Write-Host "R1 Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nTest Complete!" -ForegroundColor Green
