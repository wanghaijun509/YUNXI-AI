# Simple Environment Verification Script
# UTF-8 encoding test

Write-Host "Environment Verification for YUNXI AI Platform" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Set paths
$nodePath = "C:\Program Files\nodejs"
$gitPath = "C:\Program Files\Git\cmd"
$env:Path += ";$nodePath;$gitPath"

$passed = 0
$failed = 0

# Test Node.js
Write-Host "Testing Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = & "$nodePath\node.exe" --version
    Write-Host "SUCCESS: Node.js $nodeVersion" -ForegroundColor Green
    $passed++
} catch {
    Write-Host "FAILED: Node.js not available" -ForegroundColor Red
    $failed++
}

# Test npm
Write-Host "Testing npm..." -ForegroundColor Yellow
try {
    $npmVersion = & "$nodePath\npm.cmd" --version
    Write-Host "SUCCESS: npm $npmVersion" -ForegroundColor Green
    $passed++
} catch {
    Write-Host "FAILED: npm not available" -ForegroundColor Red
    $failed++
}

# Test Git
Write-Host "Testing Git..." -ForegroundColor Yellow
try {
    $gitVersion = & "$gitPath\git.exe" --version
    Write-Host "SUCCESS: $gitVersion" -ForegroundColor Green
    $passed++
} catch {
    Write-Host "FAILED: Git not available" -ForegroundColor Red
    $failed++
}

# Test project files
Write-Host "Testing project files..." -ForegroundColor Yellow

$files = @(
    "package.json",
    "tsconfig.json", 
    "next.config.js",
    "tailwind.config.js",
    "src/app/layout.tsx",
    "src/app/page.tsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "SUCCESS: $file exists" -ForegroundColor Green
        $passed++
    } else {
        Write-Host "FAILED: $file missing" -ForegroundColor Red
        $failed++
    }
}

# Test npm install
if ($passed -ge 3) {
    Write-Host "Testing npm dependencies..." -ForegroundColor Yellow
    try {
        $npmList = & "$nodePath\npm.cmd" list --depth=0 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "SUCCESS: Dependencies are installed" -ForegroundColor Green
            $passed++
        } else {
            Write-Host "WARNING: Some dependency issues detected" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "FAILED: Cannot check dependencies" -ForegroundColor Red
        $failed++
    }
}

# Summary
Write-Host "`nSUMMARY:" -ForegroundColor Cyan
Write-Host "Passed: $passed" -ForegroundColor Green
Write-Host "Failed: $failed" -ForegroundColor Red

$score = [math]::Round(($passed / ($passed + $failed)) * 100, 1)
Write-Host "Score: $score%" -ForegroundColor $(if ($score -ge 80) { "Green" } else { "Yellow" })

if ($failed -eq 0) {
    Write-Host "`nEnvironment is ready! You can run:" -ForegroundColor Green
    Write-Host "npm run dev" -ForegroundColor White
} else {
    Write-Host "`nSome issues found. Please fix them first." -ForegroundColor Yellow
}

Write-Host "================================================" -ForegroundColor Cyan
