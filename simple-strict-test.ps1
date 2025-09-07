# 简化的严格验证测试

Write-Host "严格验证DeepSeek原生API" -ForegroundColor Red

$questions = @(
    "你是什么模型？",
    "你可以做什么？", 
    "你可以生成小说大纲吗？"
)

foreach ($question in $questions) {
    Write-Host "`n测试问题: $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 2000
        temperature = 0.7
    } | ConvertTo-Json
    
    try {
        $start = Get-Date
        $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
        $end = Get-Date
        $time = ($end - $start).TotalMilliseconds
        
        if ($response.error) {
            Write-Host "❌ API错误: $($response.error)" -ForegroundColor Red
        } elseif ([string]::IsNullOrWhiteSpace($response.content)) {
            Write-Host "❌ 响应内容为空" -ForegroundColor Red
        } else {
            Write-Host "✅ 成功: $([math]::Round($time))ms" -ForegroundColor Green
            Write-Host "   长度: $($response.content.Length)字符" -ForegroundColor Gray
            Write-Host "   模型: $($response.model)" -ForegroundColor Gray
            
            $preview = if ($response.content.Length -gt 100) { 
                $response.content.Substring(0, 100) + "..." 
            } else { 
                $response.content 
            }
            Write-Host "   预览: $preview" -ForegroundColor Cyan
        }
        
    } catch {
        Write-Host "❌ 请求失败: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 3
}

Write-Host "`n验证完成" -ForegroundColor Green
