# Final Fix Test - No Promise.race Issues

Write-Host "Testing Final Fix - Removed Promise.race Issues" -ForegroundColor Green

$questions = @(
    "你好",
    "你是什么模型？",
    "你可以做什么？"
)

foreach ($i in 0..($questions.Length - 1)) {
    $question = $questions[$i]
    Write-Host "`nTest $($i + 1): $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 1200
        temperature = 0.7
    } | ConvertTo-Json
    
    try {
        $start = Get-Date
        $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
        $end = Get-Date
        $time = ($end - $start).TotalMilliseconds
        
        if ($response.error) {
            Write-Host "Error: $($response.error)" -ForegroundColor Red
        } else {
            $status = if ($time -le 8000) { "SUCCESS" } else { "SLOW" }
            $color = if ($time -le 8000) { "Green" } else { "Yellow" }
            
            Write-Host "Success: $([math]::Round($time))ms ($status)" -ForegroundColor $color
            Write-Host "Length: $($response.content.Length) chars" -ForegroundColor Gray
            Write-Host "Model: $($response.model)" -ForegroundColor Gray
            
            # Show preview
            $preview = if ($response.content.Length -gt 100) { 
                $response.content.Substring(0, 100) + "..." 
            } else { 
                $response.content 
            }
            Write-Host "Preview: $preview" -ForegroundColor Cyan
        }
        
    } catch {
        Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 2
}

Write-Host "`nFinal Fix Applied:" -ForegroundColor Green
Write-Host "- Removed Promise.race竞态条件" -ForegroundColor Gray
Write-Host "- 使用客户端8秒超时" -ForegroundColor Gray
Write-Host "- 简化错误处理逻辑" -ForegroundColor Gray
Write-Host "- 优化请求参数平衡" -ForegroundColor Gray
Write-Host "- 单例模式确保连接复用" -ForegroundColor Gray

Write-Host "`nTest Complete!" -ForegroundColor Green
