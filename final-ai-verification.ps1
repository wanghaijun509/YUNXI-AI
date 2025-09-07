# 云夕AI平台 - 最终AI服务验证脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   云夕AI平台 - DeepSeek集成验证" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"
$testResults = @()

# 测试1: AI服务状态
Write-Host "`n1. 验证AI服务状态..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/status" -Method Get
    $testResults += @{
        Test = "AI服务状态"
        Status = "通过"
        Details = "状态: $($response.status), 提供商: $($response.configuration.provider)"
    }
    Write-Host "   ✓ AI服务状态正常" -ForegroundColor Green
} catch {
    $testResults += @{
        Test = "AI服务状态"
        Status = "失败"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ AI服务状态检查失败" -ForegroundColor Red
}

# 测试2: DeepSeek V3聊天
Write-Host "`n2. 验证DeepSeek V3聊天功能..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "你好，请简单介绍一下你自己"
        model = "deepseek-chat"
        maxTokens = 100
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $chatBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "DeepSeek V3聊天"
        Status = "通过"
        Details = "响应时间: $([math]::Round($responseTime))ms, 内容长度: $($response.content.Length)字符"
    }
    Write-Host "   ✓ DeepSeek V3聊天功能正常" -ForegroundColor Green
    Write-Host "     响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "DeepSeek V3聊天"
        Status = "失败"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ DeepSeek V3聊天功能失败" -ForegroundColor Red
}

# 测试3: DeepSeek R1推理
Write-Host "`n3. 验证DeepSeek R1推理功能..." -ForegroundColor Yellow
try {
    $reasoningBody = @{
        message = "分析1+1=2的数学原理"
        model = "deepseek-reasoner"
        maxTokens = 150
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $reasoningBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "DeepSeek R1推理"
        Status = "通过"
        Details = "响应时间: $([math]::Round($responseTime))ms, 模型: $($response.model)"
    }
    Write-Host "   ✓ DeepSeek R1推理功能正常" -ForegroundColor Green
    Write-Host "     响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "DeepSeek R1推理"
        Status = "失败"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ DeepSeek R1推理功能失败" -ForegroundColor Red
}

# 测试4: AI写作功能
Write-Host "`n4. 验证AI写作功能..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "写一个关于科技改变生活的短段落"
        type = "creative"
        length = "medium"
        model = "deepseek-chat"
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/writing" -Method Post -Body $writingBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "AI写作功能"
        Status = "通过"
        Details = "响应时间: $([math]::Round($responseTime))ms, 字数: $($response.metadata.wordCount)"
    }
    Write-Host "   ✓ AI写作功能正常" -ForegroundColor Green
    Write-Host "     字数: $($response.metadata.wordCount), 响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "AI写作功能"
        Status = "失败"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ AI写作功能失败" -ForegroundColor Red
}

# 测试5: 性能基准测试
Write-Host "`n5. 执行性能基准测试..." -ForegroundColor Yellow
try {
    $performanceTests = @()
    
    for ($i = 1; $i -le 3; $i++) {
        $testBody = @{
            message = "性能测试 $i"
            maxTokens = 30
        } | ConvertTo-Json
        
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $testBody -ContentType 'application/json'
        $endTime = Get-Date
        $responseTime = ($endTime - $startTime).TotalMilliseconds
        
        $performanceTests += $responseTime
    }
    
    $avgResponseTime = ($performanceTests | Measure-Object -Average).Average
    $maxResponseTime = ($performanceTests | Measure-Object -Maximum).Maximum
    $minResponseTime = ($performanceTests | Measure-Object -Minimum).Minimum
    
    $testResults += @{
        Test = "性能基准测试"
        Status = if ($avgResponseTime -lt 5000) { "通过" } else { "警告" }
        Details = "平均: $([math]::Round($avgResponseTime))ms, 最大: $([math]::Round($maxResponseTime))ms, 最小: $([math]::Round($minResponseTime))ms"
    }
    
    Write-Host "   ✓ 性能基准测试完成" -ForegroundColor Green
    Write-Host "     平均响应时间: $([math]::Round($avgResponseTime))ms" -ForegroundColor Gray
    Write-Host "     最大响应时间: $([math]::Round($maxResponseTime))ms" -ForegroundColor Gray
    Write-Host "     最小响应时间: $([math]::Round($minResponseTime))ms" -ForegroundColor Gray
    
    if ($avgResponseTime -lt 3000) {
        Write-Host "     🎯 性能优秀 (< 3秒)" -ForegroundColor Green
    } elseif ($avgResponseTime -lt 5000) {
        Write-Host "     ⚠️  性能良好 (< 5秒)" -ForegroundColor Yellow
    } else {
        Write-Host "     ❌ 性能需要优化 (> 5秒)" -ForegroundColor Red
    }
} catch {
    $testResults += @{
        Test = "性能基准测试"
        Status = "失败"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ 性能基准测试失败" -ForegroundColor Red
}

# 生成测试报告
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "           验证结果汇总" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$passedTests = ($testResults | Where-Object { $_.Status -eq "通过" }).Count
$totalTests = $testResults.Count
$successRate = [math]::Round(($passedTests / $totalTests) * 100, 1)

Write-Host "`n总体结果:" -ForegroundColor White
Write-Host "  通过测试: $passedTests/$totalTests ($successRate%)" -ForegroundColor $(if ($successRate -ge 80) { "Green" } else { "Yellow" })

Write-Host "`n详细结果:" -ForegroundColor White
foreach ($result in $testResults) {
    $statusColor = switch ($result.Status) {
        "通过" { "Green" }
        "警告" { "Yellow" }
        "失败" { "Red" }
        default { "Gray" }
    }
    Write-Host "  [$($result.Status)] $($result.Test)" -ForegroundColor $statusColor
    Write-Host "    $($result.Details)" -ForegroundColor Gray
}

# 最终评估
Write-Host "`n========================================" -ForegroundColor Cyan
if ($successRate -ge 80) {
    Write-Host "🎉 DeepSeek AI集成验证成功！" -ForegroundColor Green
    Write-Host "   云夕AI平台已准备就绪，可以为用户提供服务。" -ForegroundColor Green
} elseif ($successRate -ge 60) {
    Write-Host "⚠️  DeepSeek AI集成基本成功，但需要优化。" -ForegroundColor Yellow
    Write-Host "   建议检查失败的测试项目并进行修复。" -ForegroundColor Yellow
} else {
    Write-Host "❌ DeepSeek AI集成存在问题。" -ForegroundColor Red
    Write-Host "   请检查配置和网络连接，修复失败的测试项目。" -ForegroundColor Red
}

Write-Host "`n访问地址: http://localhost:3000" -ForegroundColor Cyan
Write-Host "AI助手: 右下角悬浮按钮" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
