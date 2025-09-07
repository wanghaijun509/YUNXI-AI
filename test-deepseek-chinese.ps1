# 测试DeepSeek中文原生回复

Write-Host "Testing DeepSeek Chinese Native Response..." -ForegroundColor Yellow

# Test 1: Chinese greeting
Write-Host "`n1. Testing Chinese greeting..." -ForegroundColor Cyan
$body1 = '{"message":"你好，请介绍一下你自己","model":"deepseek-chat","provider":"deepseek","maxTokens":2000,"timeout":10000}'

try {
    $start = Get-Date
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body1 -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    Write-Host "✓ Success! Response time: $([math]::Round($time))ms" -ForegroundColor Green
    Write-Host "✓ Content length: $($response.content.Length) chars" -ForegroundColor Green
    Write-Host "✓ Model: $($response.model)" -ForegroundColor Green
    Write-Host "✓ Provider: $($response.provider)" -ForegroundColor Green
    
    # Check if response is in Chinese
    if ($response.content -match "[\u4e00-\u9fff]") {
        Write-Host "✓ Response is in Chinese!" -ForegroundColor Green
    } else {
        Write-Host "✗ Response is NOT in Chinese" -ForegroundColor Red
    }
    
    # Show preview
    $preview = if ($response.content.Length -gt 200) { $response.content.Substring(0, 200) + "..." } else { $response.content }
    Write-Host "Preview: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Simple question
Write-Host "`n2. Testing simple question..." -ForegroundColor Cyan
$body2 = '{"message":"你是什么模型？","model":"deepseek-chat","provider":"deepseek","maxTokens":1000,"timeout":10000}'

try {
    $start = Get-Date
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body2 -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    Write-Host "✓ Success! Response time: $([math]::Round($time))ms" -ForegroundColor Green
    Write-Host "✓ Content length: $($response.content.Length) chars" -ForegroundColor Green
    
    # Check if response mentions DeepSeek
    if ($response.content -match "DeepSeek|深度求索") {
        Write-Host "✓ Response mentions DeepSeek!" -ForegroundColor Green
    } else {
        Write-Host "✗ Response does NOT mention DeepSeek" -ForegroundColor Red
    }
    
    # Show preview
    $preview = if ($response.content.Length -gt 200) { $response.content.Substring(0, 200) + "..." } else { $response.content }
    Write-Host "Preview: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nDeepSeek Chinese Test Complete!" -ForegroundColor Green
