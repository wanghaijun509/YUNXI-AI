# 测试AI写作API

$body = @{
    prompt = "写一个关于春天的短句"
    type = "creative"
    length = "short"
    model = "deepseek-chat"
} | ConvertTo-Json

Write-Host "发送写作请求: $body"

try {
    $response = Invoke-RestMethod -Uri 'http://localhost:3000/api/ai/writing' -Method Post -Body $body -ContentType 'application/json'
    Write-Host "成功响应:"
    Write-Host "创作内容: $($response.content)"
    Write-Host "字数: $($response.metadata.wordCount)"
    Write-Host "响应时间: $($response.metadata.responseTime)ms"
} catch {
    Write-Host "错误: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "响应体: $responseBody"
    }
}
