# Quick 8-Second Timeout Test

Write-Host "Testing 8-Second Timeout Mechanism" -ForegroundColor Cyan

$body = @{
    message = "What is artificial intelligence?"
    model = "deepseek-chat"
    provider = "deepseek"
    maxTokens = 1500
    temperature = 0.7
} | ConvertTo-Json

Write-Host "Sending request..." -ForegroundColor Yellow

try {
    $start = Get-Date
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    Write-Host "Response Time: $([math]::Round($time))ms" -ForegroundColor $(if ($time -le 8000) { "Green" } else { "Red" })
    Write-Host "Content Length: $($response.content.Length) chars" -ForegroundColor Gray
    Write-Host "Model: $($response.model)" -ForegroundColor Gray
    
    if ($time -le 8000) {
        Write-Host "SUCCESS: Response within 8 seconds!" -ForegroundColor Green
    } else {
        Write-Host "TIMEOUT: Response took longer than 8 seconds" -ForegroundColor Red
    }
    
    # Show preview
    $preview = if ($response.content.Length -gt 200) { 
        $response.content.Substring(0, 200) + "..." 
    } else { 
        $response.content 
    }
    Write-Host "Preview: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nTest Complete!" -ForegroundColor Green
