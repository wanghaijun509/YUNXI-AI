# Yunxi AI Platform - DeepSeek Integration Verification

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Yunxi AI Platform - DeepSeek Test" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan

$baseUrl = "http://localhost:3000"
$testResults = @()

# Test 1: AI Service Status
Write-Host "`n1. Testing AI Service Status..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/status" -Method Get
    $testResults += @{
        Test = "AI Service Status"
        Status = "PASS"
        Details = "Status: $($response.status), Provider: $($response.configuration.provider)"
    }
    Write-Host "   ✓ AI Service Status OK" -ForegroundColor Green
} catch {
    $testResults += @{
        Test = "AI Service Status"
        Status = "FAIL"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ AI Service Status Failed" -ForegroundColor Red
}

# Test 2: DeepSeek V3 Chat
Write-Host "`n2. Testing DeepSeek V3 Chat..." -ForegroundColor Yellow
try {
    $chatBody = @{
        message = "Hello, please introduce yourself briefly"
        model = "deepseek-chat"
        maxTokens = 100
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/chat" -Method Post -Body $chatBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "DeepSeek V3 Chat"
        Status = "PASS"
        Details = "Response Time: $([math]::Round($responseTime))ms, Content Length: $($response.content.Length) chars"
    }
    Write-Host "   ✓ DeepSeek V3 Chat OK" -ForegroundColor Green
    Write-Host "     Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "DeepSeek V3 Chat"
        Status = "FAIL"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ DeepSeek V3 Chat Failed" -ForegroundColor Red
}

# Test 3: AI Writing
Write-Host "`n3. Testing AI Writing..." -ForegroundColor Yellow
try {
    $writingBody = @{
        prompt = "Write a short paragraph about technology changing life"
        type = "creative"
        length = "medium"
        model = "deepseek-chat"
    } | ConvertTo-Json
    
    $startTime = Get-Date
    $response = Invoke-RestMethod -Uri "$baseUrl/api/ai/writing" -Method Post -Body $writingBody -ContentType 'application/json'
    $endTime = Get-Date
    $responseTime = ($endTime - $startTime).TotalMilliseconds
    
    $testResults += @{
        Test = "AI Writing"
        Status = "PASS"
        Details = "Response Time: $([math]::Round($responseTime))ms, Word Count: $($response.metadata.wordCount)"
    }
    Write-Host "   ✓ AI Writing OK" -ForegroundColor Green
    Write-Host "     Word Count: $($response.metadata.wordCount), Response Time: $([math]::Round($responseTime))ms" -ForegroundColor Gray
} catch {
    $testResults += @{
        Test = "AI Writing"
        Status = "FAIL"
        Details = $_.Exception.Message
    }
    Write-Host "   ✗ AI Writing Failed" -ForegroundColor Red
}

# Generate Test Report
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "           Test Results Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$passedTests = ($testResults | Where-Object { $_.Status -eq "PASS" }).Count
$totalTests = $testResults.Count
$successRate = [math]::Round(($passedTests / $totalTests) * 100, 1)

Write-Host "`nOverall Results:" -ForegroundColor White
Write-Host "  Passed Tests: $passedTests/$totalTests ($successRate%)" -ForegroundColor $(if ($successRate -ge 80) { "Green" } else { "Yellow" })

Write-Host "`nDetailed Results:" -ForegroundColor White
foreach ($result in $testResults) {
    $statusColor = switch ($result.Status) {
        "PASS" { "Green" }
        "FAIL" { "Red" }
        default { "Gray" }
    }
    Write-Host "  [$($result.Status)] $($result.Test)" -ForegroundColor $statusColor
    Write-Host "    $($result.Details)" -ForegroundColor Gray
}

# Final Assessment
Write-Host "`n========================================" -ForegroundColor Cyan
if ($successRate -ge 80) {
    Write-Host "🎉 DeepSeek AI Integration SUCCESS!" -ForegroundColor Green
    Write-Host "   Yunxi AI Platform is ready to serve users." -ForegroundColor Green
} elseif ($successRate -ge 60) {
    Write-Host "⚠️  DeepSeek AI Integration partially successful." -ForegroundColor Yellow
    Write-Host "   Please check failed tests and optimize." -ForegroundColor Yellow
} else {
    Write-Host "❌ DeepSeek AI Integration has issues." -ForegroundColor Red
    Write-Host "   Please check configuration and fix failed tests." -ForegroundColor Red
}

Write-Host "`nAccess URL: http://localhost:3000" -ForegroundColor Cyan
Write-Host "AI Assistant: Bottom-right floating button" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
