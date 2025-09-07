# 简单测试DeepSeek原生API

Write-Host "Testing DeepSeek Native API..." -ForegroundColor Yellow

# Test 1: Basic Chat
Write-Host "`n1. Testing DeepSeek Chat..." -ForegroundColor Cyan
$body1 = '{"message":"Hello, please introduce yourself","model":"deepseek-chat","provider":"deepseek","maxTokens":2000,"timeout":3000}'

try {
    $start = Get-Date
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body1 -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    Write-Host "✓ Success! Response time: $([math]::Round($time))ms" -ForegroundColor Green
    Write-Host "✓ Content length: $($response.content.Length) chars" -ForegroundColor Green
    Write-Host "✓ Model: $($response.model)" -ForegroundColor Green
    Write-Host "✓ Provider: $($response.provider)" -ForegroundColor Green
    
    if ($time -lt 3000) {
        Write-Host "🎯 Response time under 3 seconds!" -ForegroundColor Green
    } else {
        Write-Host "⚠ Response time over 3 seconds" -ForegroundColor Yellow
    }
    
    # Show preview
    $preview = if ($response.content.Length -gt 100) { $response.content.Substring(0, 100) + "..." } else { $response.content }
    Write-Host "Preview: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Writing API
Write-Host "`n2. Testing DeepSeek Writing..." -ForegroundColor Cyan
$body2 = '{"prompt":"Write a short paragraph about AI","type":"creative","length":"short","model":"deepseek-chat","provider":"deepseek"}'

try {
    $start = Get-Date
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/writing' -Method Post -Body $body2 -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    Write-Host "✓ Success! Response time: $([math]::Round($time))ms" -ForegroundColor Green
    Write-Host "✓ Word count: $($response.metadata.wordCount)" -ForegroundColor Green
    Write-Host "✓ Model: $($response.model)" -ForegroundColor Green
    
    # Show preview
    $preview = if ($response.content.Length -gt 100) { $response.content.Substring(0, 100) + "..." } else { $response.content }
    Write-Host "Preview: $preview" -ForegroundColor Cyan
    
} catch {
    Write-Host "✗ Failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nDeepSeek Native API Test Complete!" -ForegroundColor Green
