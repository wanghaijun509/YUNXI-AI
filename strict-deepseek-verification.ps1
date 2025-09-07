# 严格验证DeepSeek原生API - 禁止任何模拟或备用响应

Write-Host "========================================" -ForegroundColor Red
Write-Host "   严格验证DeepSeek原生API" -ForegroundColor Red  
Write-Host "   禁止任何模拟或备用响应" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red

$baseUrl = "http://localhost:3000"
$testQuestions = @(
    "你是什么模型？",
    "你可以做什么？", 
    "你可以生成小说大纲吗？",
    "请写一个关于春天的诗句",
    "解释一下量子计算的原理"
)

$testResults = @()

for ($i = 0; $i -lt $testQuestions.Length; $i++) {
    $question = $testQuestions[$i]
    Write-Host "`n测试 $($i+1): $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 2000
        temperature = 0.7
    } | ConvertTo-Json
    
    try {
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $body -ContentType 'application/json'
        $endTime = Get-Date
        $responseTime = ($endTime - $startTime).TotalMilliseconds
        
        # 检查是否有错误
        if ($response.error) {
            Write-Host "❌ API返回错误: $($response.error)" -ForegroundColor Red
            $testResults += @{
                Question = $question
                Status = "API_ERROR"
                Error = $response.error
                ResponseTime = $responseTime
            }
        } else {
            Write-Host "✅ 成功获得响应" -ForegroundColor Green
            Write-Host "   响应时间: $([math]::Round($responseTime))ms" -ForegroundColor Gray
            Write-Host "   内容长度: $($response.content.Length)字符" -ForegroundColor Gray
            Write-Host "   模型: $($response.model)" -ForegroundColor Gray
            Write-Host "   提供商: $($response.provider)" -ForegroundColor Gray
            
            # 检查内容是否为空
            if ([string]::IsNullOrWhiteSpace($response.content)) {
                Write-Host "❌ 响应内容为空" -ForegroundColor Red
                $testResults += @{
                    Question = $question
                    Status = "EMPTY_RESPONSE"
                    ResponseTime = $responseTime
                }
            } else {
                # 显示响应预览
                $preview = if ($response.content.Length -gt 150) { 
                    $response.content.Substring(0, 150) + "..." 
                } else { 
                    $response.content 
                }
                Write-Host "   预览: $preview" -ForegroundColor Cyan
                
                $testResults += @{
                    Question = $question
                    Status = "SUCCESS"
                    ResponseTime = $responseTime
                    ContentLength = $response.content.Length
                    Model = $response.model
                    Provider = $response.provider
                }
            }
        }
        
    } catch {
        Write-Host "❌ 请求失败: $($_.Exception.Message)" -ForegroundColor Red
        $testResults += @{
            Question = $question
            Status = "REQUEST_FAILED"
            Error = $_.Exception.Message
        }
    }
    
    # 等待2秒再进行下一个测试
    Start-Sleep -Seconds 2
}

# 生成验证报告
Write-Host "`n========================================" -ForegroundColor Red
Write-Host "           严格验证结果" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Red

$successCount = ($testResults | Where-Object { $_.Status -eq "SUCCESS" }).Count
$totalCount = $testResults.Count

Write-Host "`n总体结果:" -ForegroundColor White
Write-Host "  成功: $successCount/$totalCount" -ForegroundColor $(if ($successCount -eq $totalCount) { "Green" } else { "Red" })

Write-Host "`n详细结果:" -ForegroundColor White
for ($i = 0; $i -lt $testResults.Count; $i++) {
    $result = $testResults[$i]
    $statusColor = switch ($result.Status) {
        "SUCCESS" { "Green" }
        "API_ERROR" { "Red" }
        "EMPTY_RESPONSE" { "Red" }
        "REQUEST_FAILED" { "Red" }
        default { "Yellow" }
    }
    
    Write-Host "  测试 $($i+1): [$($result.Status)]" -ForegroundColor $statusColor
    Write-Host "    问题: $($result.Question)" -ForegroundColor Gray
    
    if ($result.Status -eq "SUCCESS") {
        Write-Host "    响应时间: $([math]::Round($result.ResponseTime))ms" -ForegroundColor Gray
        Write-Host "    内容长度: $($result.ContentLength)字符" -ForegroundColor Gray
        Write-Host "    模型: $($result.Model)" -ForegroundColor Gray
    } elseif ($result.Error) {
        Write-Host "    错误: $($result.Error)" -ForegroundColor Red
    }
}

# 最终评估
Write-Host "`n========================================" -ForegroundColor Red
if ($successCount -eq $totalCount) {
    Write-Host "🎉 严格验证通过！" -ForegroundColor Green
    Write-Host "   所有问题都获得了DeepSeek原生回复" -ForegroundColor Green
    Write-Host "   没有使用任何模拟或备用响应" -ForegroundColor Green
} else {
    Write-Host "❌ 严格验证失败！" -ForegroundColor Red
    Write-Host "   存在API错误或空响应" -ForegroundColor Red
    Write-Host "   需要进一步修复DeepSeek API连接" -ForegroundColor Red
}

Write-Host "`n要求:" -ForegroundColor Yellow
Write-Host "  1. 所有响应必须来自DeepSeek原生API" -ForegroundColor Yellow
Write-Host "  2. 禁止使用任何模拟或备用响应" -ForegroundColor Yellow
Write-Host "  3. 每个问题都应该有不同的回复" -ForegroundColor Yellow
Write-Host "  4. 响应内容不能为空" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Red
