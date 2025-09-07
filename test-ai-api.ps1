# 云夕AI平台 - AI API测试脚本

Write-Host "🤖 测试云夕AI平台 DeepSeek API..." -ForegroundColor Cyan

# 测试1: AI服务状态
Write-Host "`n1. 测试AI服务状态..." -ForegroundColor Yellow
try {
    $statusResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/status' -Method Get -ContentType 'application/json'
    Write-Host "✅ AI服务状态: $($statusResponse.status)" -ForegroundColor Green
    Write-Host "   提供商: $($statusResponse.configuration.provider)" -ForegroundColor Gray
    Write-Host "   模型: $($statusResponse.configuration.model)" -ForegroundColor Gray
    Write-Host "   API已配置: $($statusResponse.configuration.apiConfigured)" -ForegroundColor Gray
} catch {
    Write-Host "❌ AI服务状态检查失败: $($_.Exception.Message)" -ForegroundColor Red
}

# 测试2: AI聊天API
Write-Host "`n2. 测试AI聊天API..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "你好"
        model = "deepseek-chat"
        maxTokens = 50
    } | ConvertTo-Json
    
    Write-Host "   发送消息: 你好" -ForegroundColor Gray
    $chatResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $chatBody -ContentType 'application/json'
    
    Write-Host "✅ AI聊天响应成功" -ForegroundColor Green
    Write-Host "   响应内容: $($chatResponse.content)" -ForegroundColor Gray
    Write-Host "   响应时间: $($chatResponse.responseTime)ms" -ForegroundColor Gray
    Write-Host "   使用模型: $($chatResponse.model)" -ForegroundColor Gray
} catch {
    Write-Host "❌ AI聊天API测试失败: $($_.Exception.Message)" -ForegroundColor Red
}

# 测试3: AI写作API
Write-Host "`n3. 测试AI写作API..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "写一个关于春天的短句"
        type = "creative"
        length = "short"
        model = "deepseek-chat"
    } | ConvertTo-Json
    
    Write-Host "   写作要求: 写一个关于春天的短句" -ForegroundColor Gray
    $writingResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/writing' -Method Post -Body $writingBody -ContentType 'application/json'
    
    Write-Host "✅ AI写作响应成功" -ForegroundColor Green
    Write-Host "   创作内容: $($writingResponse.content)" -ForegroundColor Gray
    Write-Host "   字数统计: $($writingResponse.metadata.wordCount)" -ForegroundColor Gray
    Write-Host "   响应时间: $($writingResponse.metadata.responseTime)ms" -ForegroundColor Gray
} catch {
    Write-Host "❌ AI写作API测试失败: $($_.Exception.Message)" -ForegroundColor Red
}

# 测试4: 性能测试
Write-Host "`n4. 性能测试..." -ForegroundColor Yellow
try {
    $performanceTests = @()
    
    for ($i = 1; $i -le 3; $i++) {
        Write-Host "   执行第 $i 次性能测试..." -ForegroundColor Gray
        
        $startTime = Get-Date
        $testBody = @{
            message = "测试 $i"
            maxTokens = 20
        } | ConvertTo-Json
        
        $testResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $testBody -ContentType 'application/json'
        $endTime = Get-Date
        $totalTime = ($endTime - $startTime).TotalMilliseconds
        
        $performanceTests += @{
            Test = $i
            ResponseTime = $testResponse.responseTime
            TotalTime = $totalTime
            Success = $true
        }
    }
    
    $avgResponseTime = ($performanceTests | Measure-Object -Property ResponseTime -Average).Average
    $avgTotalTime = ($performanceTests | Measure-Object -Property TotalTime -Average).Average
    
    Write-Host "✅ 性能测试完成" -ForegroundColor Green
    Write-Host "   平均AI响应时间: $([math]::Round($avgResponseTime, 2))ms" -ForegroundColor Gray
    Write-Host "   平均总响应时间: $([math]::Round($avgTotalTime, 2))ms" -ForegroundColor Gray
    
    if ($avgResponseTime -lt 3000) {
        Write-Host "   🎯 响应时间达标 (< 3秒)" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  响应时间超标 (> 3秒)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "❌ 性能测试失败: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 AI API测试完成！" -ForegroundColor Cyan
