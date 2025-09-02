@echo off
echo 🚀 云夕AI平台 - IDE自动监控启动
echo ===============================

echo.
echo 📋 检测IDE并启动自动备份监控...

REM 切换到项目目录
cd /d "%~dp0"

REM 启动IDE监控
npm run ide:start

if %errorlevel% equ 0 (
    echo.
    echo ✅ IDE监控启动成功！
    echo.
    echo 💡 监控功能：
    echo   - 自动检测文件变化
    echo   - 10秒内自动备份到GitHub
    echo   - 支持版本回滚
    echo.
    echo 🔧 管理命令：
    echo   npm run ide:status   # 查看监控状态
    echo   npm run ide:stop     # 停止监控
    echo.
) else (
    echo.
    echo ❌ IDE监控启动失败
    echo 💡 请确保：
    echo   1. IntelliJ IDEA 已启动
    echo   2. Node.js 已安装
    echo   3. 项目依赖已安装 (npm install)
    echo.
)

pause
