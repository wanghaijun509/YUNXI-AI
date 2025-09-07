# Quick AI Response Test

Write-Host "Testing AI Response Speed..." -ForegroundColor Yellow

$body = @{
    message = "Hello"
    maxTokens = 300
} | ConvertTo-Json

$startTime = Get-Date
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    Write-Host "✓ Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Green
    Write-Host "✓ Content Length: $($response.content.Length) characters" -ForegroundColor Green
    
    if ($responseTime -lt 3000) {
        Write-Host "🎯 Target Achieved: Response under 3 seconds!" -ForegroundColor Green
    } else {
        Write-Host "⚠ Still needs optimization" -ForegroundColor Yellow
    }
} catch {
    Write-Host "✗ Test failed: $($_.Exception.Message)" -ForegroundColor Red
}
