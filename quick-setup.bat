@echo off
chcp 65001 >nul
title 云夕AI平台 - 快速开发环境安装

echo.
echo ========================================
echo 🚀 云夕AI平台 - 快速开发环境安装
echo ========================================
echo.

:: 检查管理员权限
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ❌ 需要管理员权限运行此脚本
    echo 请右键点击此文件并选择"以管理员身份运行"
    pause
    exit /b 1
)

echo ✅ 管理员权限确认
echo.

:: 检查PowerShell版本
powershell -Command "if ($PSVersionTable.PSVersion.Major -lt 5) { exit 1 }"
if %errorLevel% neq 0 (
    echo ❌ 需要PowerShell 5.0或更高版本
    echo 请更新PowerShell后重试
    pause
    exit /b 1
)

echo ✅ PowerShell版本检查通过
echo.

:: 设置PowerShell执行策略
echo 🔧 设置PowerShell执行策略...
powershell -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force"

:: 运行主安装脚本
echo 🚀 启动主安装脚本...
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0setup-development-environment.ps1"

if %errorLevel% equ 0 (
    echo.
    echo ========================================
    echo 🎉 安装完成！
    echo ========================================
    echo.
    echo 📝 接下来的步骤:
    echo   1. 重启命令提示符或PowerShell
    echo   2. 进入项目目录: cd /d E:\YUNXI_AI
    echo   3. 验证依赖: npm install
    echo   4. 启动开发服务器: npm run dev
    echo.
) else (
    echo.
    echo ========================================
    echo ❌ 安装过程中出现问题
    echo ========================================
    echo.
    echo 请检查上面的错误信息，或尝试手动安装：
    echo   1. Node.js: https://nodejs.org/
    echo   2. Git: https://git-scm.com/
    echo.
)

echo 按任意键退出...
pause >nul
