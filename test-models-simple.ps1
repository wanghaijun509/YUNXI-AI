# Simple DeepSeek Models Test

Write-Host "Testing DeepSeek V3 and R1 Models" -ForegroundColor Cyan

# Test V3 Model
Write-Host "`nTesting DeepSeek V3 (deepseek-chat)..." -ForegroundColor Yellow

$bodyV3 = @{
    message = "你好，请简单介绍一下你自己"
    model = "deepseek-chat"
    provider = "deepseek"
    maxTokens = 1200
    temperature = 0.7
} | ConvertTo-Json

try {
    $start = Get-Date
    $responseV3 = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $bodyV3 -ContentType 'application/json'
    $end = Get-Date
    $timeV3 = ($end - $start).TotalMilliseconds
    
    if ($responseV3.error) {
        Write-Host "V3 Error: $($responseV3.error)" -ForegroundColor Red
    } else {
        Write-Host "V3 Success: $([math]::Round($timeV3))ms" -ForegroundColor Green
        Write-Host "V3 Length: $($responseV3.content.Length) chars" -ForegroundColor Gray
        Write-Host "V3 Model: $($responseV3.model)" -ForegroundColor Gray
        
        $previewV3 = if ($responseV3.content.Length -gt 100) { 
            $responseV3.content.Substring(0, 100) + "..." 
        } else { 
            $responseV3.content 
        }
        Write-Host "V3 Preview: $previewV3" -ForegroundColor Cyan
    }
} catch {
    Write-Host "V3 Request failed: $($_.Exception.Message)" -ForegroundColor Red
}

Start-Sleep -Seconds 3

# Test R1 Model
Write-Host "`nTesting DeepSeek R1 (deepseek-reasoner)..." -ForegroundColor Yellow

$bodyR1 = @{
    message = "解释一下什么是人工智能"
    model = "deepseek-reasoner"
    provider = "deepseek"
    maxTokens = 1200
    temperature = 0.7
} | ConvertTo-Json

try {
    $start = Get-Date
    $responseR1 = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $bodyR1 -ContentType 'application/json'
    $end = Get-Date
    $timeR1 = ($end - $start).TotalMilliseconds
    
    if ($responseR1.error) {
        Write-Host "R1 Error: $($responseR1.error)" -ForegroundColor Red
    } else {
        Write-Host "R1 Success: $([math]::Round($timeR1))ms" -ForegroundColor Green
        Write-Host "R1 Length: $($responseR1.content.Length) chars" -ForegroundColor Gray
        Write-Host "R1 Model: $($responseR1.model)" -ForegroundColor Gray
        
        $previewR1 = if ($responseR1.content.Length -gt 100) { 
            $responseR1.content.Substring(0, 100) + "..." 
        } else { 
            $responseR1.content 
        }
        Write-Host "R1 Preview: $previewR1" -ForegroundColor Cyan
    }
} catch {
    Write-Host "R1 Request failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nModel Test Complete!" -ForegroundColor Green
