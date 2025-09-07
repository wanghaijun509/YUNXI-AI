# Test Writing API Speed

Write-Host "Testing AI Writing Speed..." -ForegroundColor Yellow

$body = @{
    prompt = "Write a short paragraph about technology"
    type = "creative"
    length = "short"
    model = "deepseek-chat"
} | ConvertTo-Json

$startTime = Get-Date
try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/writing' -Method Post -Body $body -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    Write-Host "✓ Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Green
    Write-Host "✓ Word Count: $($response.metadata.wordCount)" -ForegroundColor Green
    
    if ($responseTime -lt 3000) {
        Write-Host "🎯 Writing API: Response under 3 seconds!" -ForegroundColor Green
    } else {
        Write-Host "⚠ Writing API still needs optimization" -ForegroundColor Yellow
    }
} catch {
    Write-Host "✗ Writing test failed: $($_.Exception.Message)" -ForegroundColor Red
}
