# 测试DeepSeek原生API调用

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   DeepSeek原生API测试" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"

# 测试1: DeepSeek原生聊天API
Write-Host "`n1. 测试DeepSeek原生聊天API..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "你好，请简单介绍一下你自己"
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 2000
        temperature = 0.7
        timeout = 3000
    } | ConvertTo-Json
    
    Write-Host "   发送请求到DeepSeek API..." -ForegroundColor Gray
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $chatBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    Write-Host "   ✓ DeepSeek API响应成功" -ForegroundColor Green
    Write-Host "     响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    Write-Host "     内容长度: $($response.content.Length)字符" -ForegroundColor Gray
    Write-Host "     使用模型: $($response.model)" -ForegroundColor Gray
    Write-Host "     提供商: $($response.provider)" -ForegroundColor Gray
    
    if ($response.usage) {
        Write-Host "     Token使用: $($response.usage.totalTokens)" -ForegroundColor Gray
    }
    
    # 显示部分回复内容
    $preview = if ($response.content.Length -gt 100) { 
        $response.content.Substring(0, 100) + "..." 
    } else { 
        $response.content 
    }
    Write-Host "     回复预览: $preview" -ForegroundColor Cyan
    
    if ($responseTime -lt 3000) {
        Write-Host "     🎯 响应时间达标 (< 3秒)" -ForegroundColor Green
    } else {
        Write-Host "     ⚠️ 响应时间超标 (> 3秒)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "   ✗ DeepSeek API测试失败" -ForegroundColor Red
    Write-Host "     错误: $($_.Exception.Message)" -ForegroundColor Red
}

# 测试2: DeepSeek R1推理模型
Write-Host "`n2. 测试DeepSeek R1推理模型..." -ForegroundColor Yellow
try {
    $reasoningBody = @{
        message = "请分析1+1=2的数学原理"
        model = "deepseek-reasoner"
        provider = "deepseek"
        maxTokens = 2000
        temperature = 0.3
        timeout = 3000
    } | ConvertTo-Json
    
    Write-Host "   发送推理请求到DeepSeek R1..." -ForegroundColor Gray
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $reasoningBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    Write-Host "   ✓ DeepSeek R1响应成功" -ForegroundColor Green
    Write-Host "     响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    Write-Host "     内容长度: $($response.content.Length)字符" -ForegroundColor Gray
    Write-Host "     使用模型: $($response.model)" -ForegroundColor Gray
    
    # 显示部分回复内容
    $preview = if ($response.content.Length -gt 100) { 
        $response.content.Substring(0, 100) + "..." 
    } else { 
        $response.content 
    }
    Write-Host "     推理预览: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "   ✗ DeepSeek R1测试失败" -ForegroundColor Red
    Write-Host "     错误: $($_.Exception.Message)" -ForegroundColor Red
}

# 测试3: DeepSeek写作API
Write-Host "`n3. 测试DeepSeek写作API..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "写一个关于人工智能的短段落"
        type = "creative"
        length = "medium"
        model = "deepseek-chat"
        provider = "deepseek"
    } | ConvertTo-Json
    
    Write-Host "   发送写作请求到DeepSeek..." -ForegroundColor Gray
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/writing" -Method Post -Body $writingBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    Write-Host "   ✓ DeepSeek写作API响应成功" -ForegroundColor Green
    Write-Host "     响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    Write-Host "     字数统计: $($response.metadata.wordCount)" -ForegroundColor Gray
    Write-Host "     使用模型: $($response.model)" -ForegroundColor Gray
    
    # 显示部分创作内容
    $preview = if ($response.content.Length -gt 150) { 
        $response.content.Substring(0, 150) + "..." 
    } else { 
        $response.content 
    }
    Write-Host "     创作预览: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "   ✗ DeepSeek写作API测试失败" -ForegroundColor Red
    Write-Host "     错误: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "DeepSeek原生API测试完成！" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
