@echo off
echo 🚀 云夕AI平台 - 完整开发环境启动
echo ===================================

echo.
echo 📋 启动完整开发环境...
echo   1. 前端服务器 (端口3000)
echo   2. 自动备份监控
echo   3. GitHub远程同步
echo.

REM 切换到项目目录
cd /d "%~dp0"

echo 🔧 检查项目依赖...
if not exist "node_modules" (
    echo 📦 安装项目依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

echo.
echo 🖥️  启动前端服务器...
start /B npm run server:start

echo.
echo 💾 启动备份监控...
start /B npm run backup:watch-simple

echo.
echo ⏳ 等待服务启动...
timeout /t 5 /nobreak >nul

echo.
echo 📊 检查服务状态...
npm run server:status

echo.
echo ✅ 开发环境启动完成！
echo.
echo 🌐 访问地址: http://localhost:3000
echo 💾 备份监控: 已启动
echo 🔄 GitHub同步: 自动
echo.
echo 🔧 管理命令：
echo   npm run server:status    # 查看服务器状态
echo   npm run server:restart   # 重启服务器
echo   npm run server:stop      # 停止服务器
echo   npm run backup:verify    # 验证备份系统
echo.

pause
