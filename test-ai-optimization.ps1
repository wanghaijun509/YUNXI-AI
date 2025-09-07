# 云夕AI平台 - AI服务优化验证脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AI服务优化验证测试" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"
$testResults = @()

# 测试1: 快速响应测试
Write-Host "`n1. 测试AI响应速度优化..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "你好"
        model = "deepseek-chat"
        maxTokens = 800
        timeout = 2500
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $chatBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "快速响应测试"
        Status = if ($responseTime -lt 3000) { "PASS" } else { "SLOW" }
        Details = "响应时间: $([math]::Round($responseTime))ms, 内容长度: $($response.content.Length)字符"
        ResponseTime = $responseTime
    }
    
    if ($responseTime -lt 3000) {
        Write-Host "   ✓ 响应速度优化成功" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ 响应时间仍需优化" -ForegroundColor Yellow
    }
    Write-Host "     实际响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "快速响应测试"
        Status = "FAIL"
        Details = $_.Exception.Message
        ResponseTime = 0
    }
    Write-Host "   ✗ 快速响应测试失败" -ForegroundColor Red
}

# 测试2: 创作功能响应速度
Write-Host "`n2. 测试创作功能响应速度..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "写一个关于春天的短句"
        type = "creative"
        length = "short"
        model = "deepseek-chat"
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/writing" -Method Post -Body $writingBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "创作功能响应"
        Status = if ($responseTime -lt 3000) { "PASS" } else { "SLOW" }
        Details = "响应时间: $([math]::Round($responseTime))ms, 字数: $($response.metadata.wordCount)"
        ResponseTime = $responseTime
    }
    
    if ($responseTime -lt 3000) {
        Write-Host "   ✓ 创作功能响应速度优化成功" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ 创作功能响应时间仍需优化" -ForegroundColor Yellow
    }
    Write-Host "     实际响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "创作功能响应"
        Status = "FAIL"
        Details = $_.Exception.Message
        ResponseTime = 0
    }
    Write-Host "   ✗ 创作功能测试失败" -ForegroundColor Red
}

# 测试3: 连续请求性能测试
Write-Host "`n3. 测试连续请求性能..." -ForegroundColor Yellow
try {
    $continuousTests = @()
    
    for ($i = 1; $i -le 3; $i++) {
        $testBody = @{
            message = "测试 $i"
            maxTokens = 300
        } | ConvertTo-Json
        
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $testBody -ContentType 'application/json'
        $endTime = Get-Date
        $responseTime = ($endTime - $startTime).TotalMilliseconds
        
        $continuousTests += $responseTime
        Write-Host "     第 $i 次请求: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    }
    
    $avgResponseTime = ($continuousTests | Measure-Object -Average).Average
    $maxResponseTime = ($continuousTests | Measure-Object -Maximum).Maximum
    $minResponseTime = ($continuousTests | Measure-Object -Minimum).Minimum
    
    $testResults += @{
        Test = "连续请求性能"
        Status = if ($avgResponseTime -lt 3000) { "PASS" } else { "SLOW" }
        Details = "平均: $([math]::Round($avgResponseTime))ms, 最大: $([math]::Round($maxResponseTime))ms, 最小: $([math]::Round($minResponseTime))ms"
        ResponseTime = $avgResponseTime
    }
    
    Write-Host "   ✓ 连续请求测试完成" -ForegroundColor Green
    Write-Host "     平均响应时间: $([math]::Round($avgResponseTime))ms" -ForegroundColor Gray
    
    if ($avgResponseTime -lt 2000) {
        Write-Host "     🎯 性能优秀 (< 2秒)" -ForegroundColor Green
    } elseif ($avgResponseTime -lt 3000) {
        Write-Host "     ✅ 性能达标 (< 3秒)" -ForegroundColor Green
    } else {
        Write-Host "     ⚠️ 性能需要进一步优化" -ForegroundColor Yellow
    }
} catch {
    $testResults += @{
        Test = "连续请求性能"
        Status = "FAIL"
        Details = $_.Exception.Message
        ResponseTime = 0
    }
    Write-Host "   ✗ 连续请求测试失败" -ForegroundColor Red
}

# 测试4: 模拟响应质量验证
Write-Host "`n4. 验证模拟响应质量..." -ForegroundColor Yellow
try {
    $qualityTests = @(
        "你好，请介绍一下你自己",
        "帮我写一个科幻小说的开头",
        "如何提高写作技巧？",
        "分析一下这个角色的性格特点"
    )
    
    $qualityResults = @()
    
    foreach ($testPrompt in $qualityTests) {
        $testBody = @{
            message = $testPrompt
            maxTokens = 500
        } | ConvertTo-Json
        
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $testBody -ContentType 'application/json'
        $endTime = Get-Date
        $responseTime = ($endTime - $startTime).TotalMilliseconds
        
        $qualityResults += @{
            Prompt = $testPrompt
            ResponseLength = $response.content.Length
            ResponseTime = $responseTime
            HasContent = $response.content.Length -gt 50
        }
    }
    
    $avgQualityTime = ($qualityResults | Measure-Object -Property ResponseTime -Average).Average
    $allHaveContent = ($qualityResults | Where-Object { $_.HasContent }).Count -eq $qualityResults.Count
    
    $testResults += @{
        Test = "模拟响应质量"
        Status = if ($allHaveContent -and $avgQualityTime -lt 3000) { "PASS" } else { "PARTIAL" }
        Details = "平均响应时间: $([math]::Round($avgQualityTime))ms, 内容完整性: $($allHaveContent)"
        ResponseTime = $avgQualityTime
    }
    
    Write-Host "   ✓ 模拟响应质量验证完成" -ForegroundColor Green
    Write-Host "     平均响应时间: $([math]::Round($avgQualityTime))ms" -ForegroundColor Gray
    Write-Host "     内容完整性: $($allHaveContent)" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "模拟响应质量"
        Status = "FAIL"
        Details = $_.Exception.Message
        ResponseTime = 0
    }
    Write-Host "   ✗ 模拟响应质量验证失败" -ForegroundColor Red
}

# 生成优化报告
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "           优化效果报告" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$passedTests = ($testResults | Where-Object { $_.Status -eq "PASS" }).Count
$totalTests = $testResults.Count
$successRate = [math]::Round(($passedTests / $totalTests) * 100, 1)

# 计算平均响应时间
$avgOverallTime = ($testResults | Where-Object { $_.ResponseTime -gt 0 } | Measure-Object -Property ResponseTime -Average).Average

Write-Host "`n总体结果:" -ForegroundColor White
Write-Host "  通过测试: $passedTests/$totalTests ($successRate%)" -ForegroundColor $(if ($successRate -ge 80) { "Green" } else { "Yellow" })
Write-Host "  平均响应时间: $([math]::Round($avgOverallTime))ms" -ForegroundColor $(if ($avgOverallTime -lt 3000) { "Green" } else { "Yellow" })

Write-Host "`n详细结果:" -ForegroundColor White
foreach ($result in $testResults) {
    $statusColor = switch ($result.Status) {
        "PASS" { "Green" }
        "SLOW" { "Yellow" }
        "PARTIAL" { "Yellow" }
        "FAIL" { "Red" }
        default { "Gray" }
    }
    Write-Host "  [$($result.Status)] $($result.Test)" -ForegroundColor $statusColor
    Write-Host "    $($result.Details)" -ForegroundColor Gray
}

# 优化建议
Write-Host "`n优化建议:" -ForegroundColor White
if ($avgOverallTime -lt 2000) {
    Write-Host "  🎯 响应速度优秀，已达到最佳性能" -ForegroundColor Green
} elseif ($avgOverallTime -lt 3000) {
    Write-Host "  ✅ 响应速度达标，符合3秒内要求" -ForegroundColor Green
} else {
    Write-Host "  ⚠️ 建议进一步优化：" -ForegroundColor Yellow
    Write-Host "    - 减少token数量" -ForegroundColor Gray
    Write-Host "    - 优化模拟响应逻辑" -ForegroundColor Gray
    Write-Host "    - 考虑缓存机制" -ForegroundColor Gray
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "访问地址: http://localhost:3000" -ForegroundColor Cyan
Write-Host "AI助手位置: 右侧中段悬浮按钮" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
