# 云夕AI平台 - 开发环境验证脚本
# 验证所有开发工具和项目配置是否正确

param(
    [switch]$Detailed,
    [switch]$TestBuild
)

Write-Host "🚀 云夕AI平台 - 开发环境验证" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

# 设置路径
$nodePath = "C:\Program Files\nodejs"
$gitPath = "C:\Program Files\Git\cmd"
$env:Path += ";$nodePath;$gitPath"

$results = @{
    passed = 0
    failed = 0
    warnings = 0
    issues = @()
}

function Test-Tool {
    param($name, $command, $expectedPattern = $null)
    
    Write-Host "检查 $name..." -ForegroundColor Yellow
    
    try {
        $output = & $command 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ $name 可用: $output" -ForegroundColor Green
            $script:results.passed++
            return $true
        } else {
            Write-Host "❌ $name 不可用" -ForegroundColor Red
            $script:results.failed++
            $script:results.issues += "$name 不可用"
            return $false
        }
    } catch {
        Write-Host "❌ $name 测试失败: $($_.Exception.Message)" -ForegroundColor Red
        $script:results.failed++
        $script:results.issues += "$name 测试失败"
        return $false
    }
}

function Test-File {
    param($name, $path)
    
    Write-Host "检查 $name..." -ForegroundColor Yellow
    
    if (Test-Path $path) {
        Write-Host "✅ $name 存在" -ForegroundColor Green
        $script:results.passed++
        return $true
    } else {
        Write-Host "❌ $name 不存在: $path" -ForegroundColor Red
        $script:results.failed++
        $script:results.issues += "$name 不存在"
        return $false
    }
}

# 测试基础工具
Write-Host "`n🔧 基础开发工具检查" -ForegroundColor Cyan
Write-Host "-" * 30

$nodeAvailable = Test-Tool "Node.js" "$nodePath\node.exe" "--version"
$npmAvailable = Test-Tool "npm" "$nodePath\npm.cmd" "--version"
$gitAvailable = Test-Tool "Git" "$gitPath\git.exe" "--version"

# 测试配置文件
Write-Host "`n📄 配置文件检查" -ForegroundColor Cyan
Write-Host "-" * 30

Test-File "package.json" "package.json"
Test-File "tsconfig.json" "tsconfig.json"
Test-File "next.config.js" "next.config.js"
Test-File "tailwind.config.js" "tailwind.config.js"
Test-File "postcss.config.js" "postcss.config.js"
Test-File ".eslintrc.json" ".eslintrc.json"
Test-File "jest.config.js" "jest.config.js"
Test-File "jest.setup.js" "jest.setup.js"

# 测试项目结构
Write-Host "`n📁 项目结构检查" -ForegroundColor Cyan
Write-Host "-" * 30

Test-File "src目录" "src"
Test-File "public目录" "public"
Test-File "node_modules目录" "node_modules"
Test-File ".env.local" ".env.local"

# 测试关键源文件
Write-Host "`n🎯 关键源文件检查" -ForegroundColor Cyan
Write-Host "-" * 30

Test-File "src/app/layout.tsx" "src/app/layout.tsx"
Test-File "src/app/page.tsx" "src/app/page.tsx"
Test-File "src/app/globals.css" "src/app/globals.css"

# 如果基础工具可用，进行高级测试
if ($nodeAvailable -and $npmAvailable) {
    Write-Host "`n⚙️ 高级功能测试" -ForegroundColor Cyan
    Write-Host "-" * 30
    
    # 测试npm脚本
    Write-Host "测试npm脚本..." -ForegroundColor Yellow
    try {
        $packageJson = Get-Content "package.json" | ConvertFrom-Json
        $scripts = $packageJson.scripts
        
        $criticalScripts = @("dev", "build", "start", "lint", "type-check", "test")
        foreach ($script in $criticalScripts) {
            if ($scripts.$script) {
                Write-Host "✅ npm脚本 '$script' 已配置" -ForegroundColor Green
                $results.passed++
            } else {
                Write-Host "❌ npm脚本 '$script' 缺失" -ForegroundColor Red
                $results.failed++
                $results.issues += "npm脚本 '$script' 缺失"
            }
        }
    } catch {
        Write-Host "❌ 无法解析package.json" -ForegroundColor Red
        $results.failed++
        $results.issues += "无法解析package.json"
    }
    
    # 测试TypeScript编译
    if ($TestBuild) {
        Write-Host "测试TypeScript编译..." -ForegroundColor Yellow
        try {
            $tscOutput = & "$nodePath\npm.cmd" run type-check 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ TypeScript编译通过" -ForegroundColor Green
                $results.passed++
            } else {
                Write-Host "⚠️ TypeScript编译有警告或错误" -ForegroundColor Yellow
                $results.warnings++
                $results.issues += "TypeScript编译有问题"
                if ($Detailed) {
                    Write-Host "详细信息: $tscOutput" -ForegroundColor Gray
                }
            }
        } catch {
            Write-Host "❌ TypeScript编译测试失败" -ForegroundColor Red
            $results.failed++
            $results.issues += "TypeScript编译测试失败"
        }
    }
}

# 生成报告
Write-Host "`n📊 验证结果报告" -ForegroundColor Cyan
Write-Host "=" * 50

Write-Host "✅ 通过: $($results.passed)" -ForegroundColor Green
Write-Host "❌ 失败: $($results.failed)" -ForegroundColor Red
Write-Host "⚠️ 警告: $($results.warnings)" -ForegroundColor Yellow

if ($results.issues.Count -gt 0) {
    Write-Host "`n🔍 发现的问题:" -ForegroundColor Yellow
    for ($i = 0; $i -lt $results.issues.Count; $i++) {
        Write-Host "  $($i + 1). $($results.issues[$i])" -ForegroundColor White
    }
}

# 计算总分
$totalTests = $results.passed + $results.failed + $results.warnings
$score = if ($totalTests -gt 0) { 
    [math]::Round((($results.passed + $results.warnings * 0.5) / $totalTests) * 100, 1) 
} else { 0 }

Write-Host "`n🎯 环境健康度: $score%" -ForegroundColor $(
    if ($score -ge 90) { "Green" }
    elseif ($score -ge 70) { "Yellow" }
    else { "Red" }
)

# 提供建议
Write-Host "`n💡 建议:" -ForegroundColor Cyan
if ($results.failed -eq 0 -and $results.warnings -eq 0) {
    Write-Host "🎉 开发环境配置完美！可以开始开发了。" -ForegroundColor Green
    Write-Host "运行以下命令启动开发服务器:" -ForegroundColor White
    Write-Host "  npm run dev" -ForegroundColor Gray
} elseif ($results.failed -eq 0) {
    Write-Host "✅ 开发环境基本配置正确，有少量警告。" -ForegroundColor Yellow
    Write-Host "建议修复警告项以获得最佳体验。" -ForegroundColor White
} else {
    Write-Host "⚠️ 开发环境存在问题，需要修复后才能正常使用。" -ForegroundColor Red
    Write-Host "请根据上述问题列表进行修复。" -ForegroundColor White
}

Write-Host "`n" + "=" * 50
Write-Host "验证完成！" -ForegroundColor Cyan

# 返回适当的退出代码
if ($results.failed -eq 0) {
    exit 0
} else {
    exit 1
}
