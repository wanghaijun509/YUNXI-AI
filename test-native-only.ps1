# Test Native DeepSeek Only - No Backup Responses

Write-Host "Testing Native DeepSeek Only (No Backup Responses)" -ForegroundColor Red

$questions = @(
    "你好，我要写一个AI助手，基于DeepSeek V3模型，我可以用你来写作吗？",
    "你可以做什么？",
    "请写一个关于春天的短诗"
)

foreach ($question in $questions) {
    Write-Host "`nTesting: $question" -ForegroundColor Yellow
    
    $body = @{
        message = $question
        model = "deepseek-chat"
        provider = "deepseek"
        maxTokens = 800
        temperature = 0.5
    } | ConvertTo-Json
    
    try {
        $start = Get-Date
        $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
        $end = Get-Date
        $time = ($end - $start).TotalMilliseconds
        
        if ($response.error) {
            Write-Host "API Error: $($response.error)" -ForegroundColor Red
        } else {
            Write-Host "Success: $([math]::Round($time))ms" -ForegroundColor Green
            Write-Host "Length: $($response.content.Length) chars" -ForegroundColor Gray
            Write-Host "Model: $($response.model)" -ForegroundColor Gray
            
            # Check if response is in Chinese
            if ($response.content -match "[\u4e00-\u9fff]") {
                Write-Host "Language: Chinese (Native DeepSeek)" -ForegroundColor Green
            } else {
                Write-Host "Language: English (Backup Response - ERROR!)" -ForegroundColor Red
            }
            
            # Show preview
            $preview = if ($response.content.Length -gt 150) { 
                $response.content.Substring(0, 150) + "..." 
            } else { 
                $response.content 
            }
            Write-Host "Preview: $preview" -ForegroundColor Cyan
        }
        
    } catch {
        Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 2
}

Write-Host "`nTest Requirements:" -ForegroundColor Yellow
Write-Host "1. All responses must be from native DeepSeek API" -ForegroundColor Gray
Write-Host "2. All responses must be in Chinese" -ForegroundColor Gray
Write-Host "3. No backup/fallback responses allowed" -ForegroundColor Gray
Write-Host "4. Response time should be under 8 seconds" -ForegroundColor Gray

Write-Host "`nTest Complete!" -ForegroundColor Green
