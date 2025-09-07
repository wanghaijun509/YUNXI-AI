# 简单AI API测试

Write-Host "测试AI服务状态..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/status' -Method Get
    Write-Host "状态: $($response.status)" -ForegroundColor Green
    Write-Host "提供商: $($response.configuration.provider)" -ForegroundColor Green
    Write-Host "模型: $($response.configuration.model)" -ForegroundColor Green
} catch {
    Write-Host "错误: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n测试AI聊天..." -ForegroundColor Yellow

try {
    $body = '{"message":"你好","maxTokens":50}'
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
    Write-Host "响应: $($response.content)" -ForegroundColor Green
    Write-Host "时间: $($response.responseTime)ms" -ForegroundColor Green
} catch {
    Write-Host "错误: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n测试完成" -ForegroundColor Cyan
