# Test UI Optimizations

Write-Host "Testing UI Optimizations" -ForegroundColor Cyan

# Test 1: Check if server is running
Write-Host "`n1. Checking server status..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri 'http://localhost:3000' -Method Get -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "Server is running successfully!" -ForegroundColor Green
    } else {
        Write-Host "Server returned status: $($response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Server is not accessible: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Test models API
Write-Host "`n2. Testing models API..." -ForegroundColor Yellow

try {
    $modelsResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/models' -Method Get
    
    if ($modelsResponse.success) {
        Write-Host "Models API working!" -ForegroundColor Green
        Write-Host "Available models: $($modelsResponse.models.Count)" -ForegroundColor Gray
        
        foreach ($model in $modelsResponse.models) {
            Write-Host "  - $($model.name): $($model.description)" -ForegroundColor Cyan
        }
    } else {
        Write-Host "Models API error: $($modelsResponse.error)" -ForegroundColor Red
    }
} catch {
    Write-Host "Models API failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Test chat API with V3
Write-Host "`n3. Testing V3 model..." -ForegroundColor Yellow

$testBody = @{
    message = "测试消息"
    model = "deepseek-chat"
    provider = "deepseek"
} | ConvertTo-Json

try {
    $start = Get-Date
    $chatResponse = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $testBody -ContentType 'application/json'
    $end = Get-Date
    $time = ($end - $start).TotalMilliseconds
    
    if ($chatResponse.error) {
        Write-Host "V3 Chat error: $($chatResponse.error)" -ForegroundColor Red
    } else {
        Write-Host "V3 Chat success: $([math]::Round($time))ms" -ForegroundColor Green
        Write-Host "Response length: $($chatResponse.content.Length) chars" -ForegroundColor Gray
        Write-Host "Model used: $($chatResponse.model)" -ForegroundColor Gray
    }
} catch {
    Write-Host "V3 Chat failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "UI Optimizations Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "Completed Optimizations:" -ForegroundColor Green
Write-Host "✓ Dropdown selection box - removed transparency" -ForegroundColor Gray
Write-Host "✓ Initial AI greeting - removed model reference" -ForegroundColor Gray
Write-Host "✓ Hover behavior - auto popup on mouse enter" -ForegroundColor Gray
Write-Host "✓ Auto close - 1.2 second delay on mouse leave" -ForegroundColor Gray
Write-Host "✓ Improved visual design - solid background" -ForegroundColor Gray

Write-Host "`nUI Features to Test in Browser:" -ForegroundColor Yellow
Write-Host "1. Hover over AI button - should auto open dialog" -ForegroundColor Gray
Write-Host "2. Move mouse away - should close after 1.2 seconds" -ForegroundColor Gray
Write-Host "3. Click model dropdown - should show solid background" -ForegroundColor Gray
Write-Host "4. Check initial greeting - no model reference" -ForegroundColor Gray
Write-Host "5. Test model switching - should work seamlessly" -ForegroundColor Gray

Write-Host "`nBrowser URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host "AI Assistant: Right side floating button" -ForegroundColor Cyan

Write-Host "`nTest Complete!" -ForegroundColor Green
