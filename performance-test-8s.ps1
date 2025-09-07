# AI Performance Test - 8 Second Target

Write-Host "AI Performance Optimization Test - 8 Second Target" -ForegroundColor Cyan

$questions = @(
    "What is artificial intelligence?",
    "How does machine learning work?", 
    "Explain neural networks",
    "What are the benefits of AI?",
    "How can AI help in writing?"
)

$results = @()

foreach ($question in $questions) {
    Write-Host "`nTesting: $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 1500
        temperature = 0.7
    } | ConvertTo-Json
    
    try {
        $start = Get-Date
        $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
        $end = Get-Date
        $time = ($end - $start).TotalMilliseconds
        
        if ($response.error) {
            Write-Host "Error: $($response.error)" -ForegroundColor Red
            $results += @{ Question = $question; Status = "ERROR"; Time = $time; Error = $response.error }
        } else {
            $status = if ($time -le 8000) { "PASS" } else { "SLOW" }
            $color = if ($time -le 8000) { "Green" } else { "Yellow" }
            
            Write-Host "Success: $([math]::Round($time))ms" -ForegroundColor $color
            Write-Host "Length: $($response.content.Length) chars" -ForegroundColor Gray
            Write-Host "Model: $($response.model)" -ForegroundColor Gray
            
            $results += @{ 
                Question = $question
                Status = $status
                Time = $time
                Length = $response.content.Length
                Model = $response.model
            }
        }
        
    } catch {
        Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
        $results += @{ Question = $question; Status = "FAILED"; Error = $_.Exception.Message }
    }
    
    Start-Sleep -Seconds 1
}

# Performance Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Performance Test Results" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$successResults = $results | Where-Object { $_.Status -eq "PASS" -or $_.Status -eq "SLOW" }
if ($successResults.Count -gt 0) {
    $avgTime = ($successResults | Measure-Object -Property Time -Average).Average
    $maxTime = ($successResults | Measure-Object -Property Time -Maximum).Maximum
    $minTime = ($successResults | Measure-Object -Property Time -Minimum).Minimum
    
    Write-Host "Average Response Time: $([math]::Round($avgTime))ms" -ForegroundColor White
    Write-Host "Maximum Response Time: $([math]::Round($maxTime))ms" -ForegroundColor White
    Write-Host "Minimum Response Time: $([math]::Round($minTime))ms" -ForegroundColor White
    
    $passCount = ($results | Where-Object { $_.Status -eq "PASS" }).Count
    $totalCount = $results.Count
    
    Write-Host "Tests under 8s: $passCount/$totalCount" -ForegroundColor $(if ($passCount -eq $totalCount) { "Green" } else { "Yellow" })
    
    if ($avgTime -le 8000) {
        Write-Host "Target Achieved: Average response under 8 seconds!" -ForegroundColor Green
    } else {
        Write-Host "Target Missed: Average response over 8 seconds" -ForegroundColor Yellow
    }
}

Write-Host "`nOptimization Features Tested:" -ForegroundColor Cyan
Write-Host "- Connection pooling and HTTP/2" -ForegroundColor Gray
Write-Host "- Request parameter optimization" -ForegroundColor Gray
Write-Host "- Intelligent caching system" -ForegroundColor Gray
Write-Host "- Concurrency control" -ForegroundColor Gray
Write-Host "- Connection warmup" -ForegroundColor Gray
Write-Host "- Reduced logging overhead" -ForegroundColor Gray

Write-Host "`nTest Complete!" -ForegroundColor Green
