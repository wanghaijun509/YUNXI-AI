# Test DeepSeek V3 and R1 Models

Write-Host "Testing DeepSeek V3 and R1 Models" -ForegroundColor Cyan

$models = @(
    @{ Name = "DeepSeek V3"; Model = "deepseek-chat"; Description = "通用对话模型" },
    @{ Name = "DeepSeek R1"; Model = "deepseek-reasoner"; Description = "推理专用模型" }
)

$testQuestions = @(
    "你好，请简单介绍一下你自己",
    "解释一下什么是人工智能",
    "写一首关于春天的短诗"
)

foreach ($modelInfo in $models) {
    Write-Host "`n========================================" -ForegroundColor Yellow
    Write-Host "Testing $($modelInfo.Name) ($($modelInfo.Model))" -ForegroundColor Yellow
    Write-Host "$($modelInfo.Description)" -ForegroundColor Gray
    Write-Host "========================================" -ForegroundColor Yellow
    
    foreach ($i in 0..($testQuestions.Length - 1)) {
        $question = $testQuestions[$i]
        Write-Host "`nTest $($i + 1): $question" -ForegroundColor White
        
        $body = @{
            message = $question
            model = $modelInfo.Model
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
                $status = if ($time -le 8000) { "FAST" } elseif ($time -le 15000) { "GOOD" } else { "SLOW" }
                $color = if ($time -le 8000) { "Green" } elseif ($time -le 15000) { "Yellow" } else { "Red" }
                
                Write-Host "Success: $([math]::Round($time))ms ($status)" -ForegroundColor $color
                Write-Host "Length: $($response.content.Length) chars" -ForegroundColor Gray
                Write-Host "Model: $($response.model)" -ForegroundColor Gray
                
                # Check if response is in Chinese
                if ($response.content -match "[\u4e00-\u9fff]") {
                    Write-Host "Language: Chinese ✓" -ForegroundColor Green
                } else {
                    Write-Host "Language: English/Other" -ForegroundColor Yellow
                }
                
                # Show preview
                $preview = if ($response.content.Length -gt 150) { 
                    $response.content.Substring(0, 150) + "..." 
                } else { 
                    $response.content 
                }
                Write-Host "Preview: $preview" -ForegroundColor Cyan
            }
            
        } catch {
            Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Start-Sleep -Seconds 1
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Model Comparison Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "DeepSeek V3 (deepseek-chat):" -ForegroundColor White
Write-Host "- 通用对话模型" -ForegroundColor Gray
Write-Host "- 适合日常对话、创作、问答" -ForegroundColor Gray
Write-Host "- 响应速度较快" -ForegroundColor Gray

Write-Host "`nDeepSeek R1 (deepseek-reasoner):" -ForegroundColor White
Write-Host "- 推理专用模型" -ForegroundColor Gray
Write-Host "- 适合复杂推理、逻辑分析" -ForegroundColor Gray
Write-Host "- 可能响应时间较长但质量更高" -ForegroundColor Gray

Write-Host "`nBoth models support:" -ForegroundColor Green
Write-Host "- Chinese language responses" -ForegroundColor Gray
Write-Host "- Seamless switching in UI" -ForegroundColor Gray
Write-Host "- Same API interface" -ForegroundColor Gray

Write-Host "`nTest Complete!" -ForegroundColor Green
