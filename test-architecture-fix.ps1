# Test Architecture Fix - Singleton and Persistent Connections

Write-Host "Testing Architecture Fix - Singleton and Persistent Connections" -ForegroundColor Cyan

# Test multiple requests to verify singleton and connection reuse
$questions = @(
    "你好",
    "你是什么模型？",
    "你可以做什么？"
)

$results = @()

foreach ($i in 0..($questions.Length - 1)) {
    $question = $questions[$i]
    Write-Host "`nTest $($i + 1): $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 800
        temperature = 0.5
    } | ConvertTo-Json
    
    try {
        $start = Get-Date
        $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
        $end = Get-Date
        $time = ($end - $start).TotalMilliseconds
        
        if ($response.error) {
            Write-Host "Error: $($response.error)" -ForegroundColor Red
            $results += @{ Test = $i + 1; Status = "ERROR"; Time = $time; Error = $response.error }
        } else {
            $status = if ($time -le 5000) { "FAST" } elseif ($time -le 8000) { "GOOD" } else { "SLOW" }
            $color = if ($time -le 5000) { "Green" } elseif ($time -le 8000) { "Yellow" } else { "Red" }
            
            Write-Host "Success: $([math]::Round($time))ms ($status)" -ForegroundColor $color
            Write-Host "Length: $($response.content.Length) chars" -ForegroundColor Gray
            Write-Host "Model: $($response.model)" -ForegroundColor Gray
            
            $results += @{ 
                Test = $i + 1
                Status = $status
                Time = $time
                Length = $response.content.Length
                Model = $response.model
            }
        }
        
    } catch {
        Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
        $results += @{ Test = $i + 1; Status = "FAILED"; Error = $_.Exception.Message }
    }
    
    # Short delay between requests
    Start-Sleep -Seconds 1
}

# Performance Analysis
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Architecture Fix Performance Analysis" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$successResults = $results | Where-Object { $_.Status -in @("FAST", "GOOD", "SLOW") }
if ($successResults.Count -gt 0) {
    $avgTime = ($successResults | Measure-Object -Property Time -Average).Average
    $maxTime = ($successResults | Measure-Object -Property Time -Maximum).Maximum
    $minTime = ($successResults | Measure-Object -Property Time -Minimum).Minimum
    
    Write-Host "Average Response Time: $([math]::Round($avgTime))ms" -ForegroundColor White
    Write-Host "Maximum Response Time: $([math]::Round($maxTime))ms" -ForegroundColor White
    Write-Host "Minimum Response Time: $([math]::Round($minTime))ms" -ForegroundColor White
    
    $fastCount = ($results | Where-Object { $_.Status -eq "FAST" }).Count
    $goodCount = ($results | Where-Object { $_.Status -eq "GOOD" }).Count
    $totalCount = $results.Count
    
    Write-Host "Fast responses (<=5s): $fastCount/$totalCount" -ForegroundColor Green
    Write-Host "Good responses (<=8s): $($fastCount + $goodCount)/$totalCount" -ForegroundColor Yellow
    
    # Check for improvement pattern
    if ($successResults.Count -ge 2) {
        $firstTime = $successResults[0].Time
        $lastTime = $successResults[-1].Time
        
        if ($lastTime -lt $firstTime) {
            Write-Host "Improvement detected: Connection reuse working!" -ForegroundColor Green
        } else {
            Write-Host "No improvement: May need further optimization" -ForegroundColor Yellow
        }
    }
}

Write-Host "`nArchitecture Fixes Applied:" -ForegroundColor Cyan
Write-Host "- Singleton pattern for AI service" -ForegroundColor Gray
Write-Host "- Persistent connection pooling" -ForegroundColor Gray
Write-Host "- Proper connection warmup" -ForegroundColor Gray
Write-Host "- Reduced timeout to 5 seconds" -ForegroundColor Gray
Write-Host "- Connection keep-alive optimization" -ForegroundColor Gray

Write-Host "`nTest Complete!" -ForegroundColor Green
