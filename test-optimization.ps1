# AI Service Optimization Test

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AI Service Optimization Test" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"

# Test 1: Quick Response Test
Write-Host "`n1. Testing AI Response Speed..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "Hello"
        model = "deepseek-chat"
        maxTokens = 800
        timeout = 2500
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $chatBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    if ($responseTime -lt 3000) {
        Write-Host "   ✓ Response Speed Optimized Successfully" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Response Time Still Needs Optimization" -ForegroundColor Yellow
    }
    Write-Host "     Actual Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    Write-Host "     Content Length: $($response.content.Length) characters" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Quick Response Test Failed" -ForegroundColor Red
    Write-Host "     Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Writing Function Speed
Write-Host "`n2. Testing Writing Function Speed..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "Write a short sentence about spring"
        type = "creative"
        length = "short"
        model = "deepseek-chat"
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/writing" -Method Post -Body $writingBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    if ($responseTime -lt 3000) {
        Write-Host "   ✓ Writing Function Speed Optimized" -ForegroundColor Green
    } else {
        Write-Host "   ⚠ Writing Function Still Needs Optimization" -ForegroundColor Yellow
    }
    Write-Host "     Actual Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Gray
    Write-Host "     Word Count: $($response.metadata.wordCount)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Writing Function Test Failed" -ForegroundColor Red
    Write-Host "     Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Continuous Performance Test
Write-Host "`n3. Testing Continuous Performance..." -ForegroundColor Yellow
try {
    $times = @()
    
    for ($i = 1; $i -le 3; $i++) {
        $testBody = @{
            message = "Test $i"
            maxTokens = 300
        } | ConvertTo-Json
        
        $startTime = Get-Date
        $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $testBody -ContentType 'application/json'
        $endTime = Get-Date
        $responseTime = ($endTime - $startTime).TotalMilliseconds
        
        $times += $responseTime
        Write-Host "     Request $i : $([math]::Round($responseTime))ms" -ForegroundColor Gray
    }
    
    $avgTime = ($times | Measure-Object -Average).Average
    
    Write-Host "   ✓ Continuous Test Completed" -ForegroundColor Green
    Write-Host "     Average Response Time: $([math]::Round($avgTime))ms" -ForegroundColor Gray
    
    if ($avgTime -lt 2000) {
        Write-Host "     🎯 Excellent Performance (< 2s)" -ForegroundColor Green
    } elseif ($avgTime -lt 3000) {
        Write-Host "     ✅ Performance Target Met (< 3s)" -ForegroundColor Green
    } else {
        Write-Host "     ⚠️ Performance Needs Further Optimization" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ✗ Continuous Performance Test Failed" -ForegroundColor Red
    Write-Host "     Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Optimization Test Completed!" -ForegroundColor Cyan
Write-Host "Access URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host "AI Assistant: Right-side middle floating button" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
