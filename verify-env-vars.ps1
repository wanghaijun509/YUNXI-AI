# 云夕AI平台 - 环境变量验证脚本

Write-Host "🔍 环境变量配置验证" -ForegroundColor Cyan
Write-Host ("=" * 40) -ForegroundColor Cyan

# 检查.env.local文件
if (Test-Path ".env.local") {
    Write-Host "✅ .env.local 文件存在" -ForegroundColor Green
    $envContent = Get-Content ".env.local"
    $envVars = @{}

    foreach ($line in $envContent) {
        if ($line -match "^([^#][^=]+)=(.*)$") {
            $envVars[$matches[1]] = $matches[2]
        }
    }

    Write-Host "📋 已配置的环境变量:" -ForegroundColor Yellow
    $envVars.Keys | Sort-Object | ForEach-Object {
        $value = $envVars[$_]
        if ($_ -like "*KEY*" -or $_ -like "*SECRET*") {
            $maskedValue = $value.Substring(0, [Math]::Min(10, $value.Length)) + "***"
            Write-Host "  $_=$maskedValue" -ForegroundColor White
        } else {
            Write-Host "  $_=$value" -ForegroundColor White
        }
    }

    # 检查关键环境变量
    $criticalVars = @(
        "DEEPSEEK_API_KEY",
        "DEEPSEEK_BASE_URL",
        "DEFAULT_AI_PROVIDER",
        "DEFAULT_AI_MODEL",
        "NODE_ENV",
        "NEXT_PUBLIC_APP_NAME"
    )

    Write-Host "🎯 关键环境变量检查:" -ForegroundColor Yellow
    $missing = @()
    foreach ($var in $criticalVars) {
        if ($envVars.ContainsKey($var) -and $envVars[$var] -ne "") {
            Write-Host "  ✅ $var" -ForegroundColor Green
        } else {
            Write-Host "  ❌ $var (缺失或为空)" -ForegroundColor Red
            $missing += $var
        }
    }

    if ($missing.Count -eq 0) {
        Write-Host "🎉 所有关键环境变量都已正确配置!" -ForegroundColor Green
    } else {
        Write-Host "⚠️ 发现 $($missing.Count) 个缺失的关键环境变量" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ .env.local 文件不存在" -ForegroundColor Red
}

# 检查.env.example文件
if (Test-Path ".env.example") {
    Write-Host "✅ .env.example 示例文件存在" -ForegroundColor Green
} else {
    Write-Host "❌ .env.example 示例文件不存在" -ForegroundColor Red
}

Write-Host "`n✨ 环境变量验证完成" -ForegroundColor Cyan
