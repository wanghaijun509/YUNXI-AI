# 测试AI聊天API

$body = @{
    message = "你好"
    maxTokens = 50
} | ConvertTo-Json

Write-Host "发送请求: $body"

try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/chat' -Method Post -Body $body -ContentType 'application/json'
    Write-Host "成功响应:"
    Write-Host "内容: $($response.content)"
    Write-Host "时间: $($response.responseTime)ms"
} catch {
    Write-Host "错误: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "响应体: $responseBody"
    }
}
