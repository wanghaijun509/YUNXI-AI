@echo off
REM 自动启动前端服务器脚本 - Windows批处理版本
REM 当IntelliJ IDEA启动时自动执行

setlocal enabledelayedexpansion

echo.
echo ========================================
echo   云夕AI平台 - 前端服务器自动启动
echo ========================================
echo.

REM 设置项目根目录
set PROJECT_ROOT=%~dp0
cd /d "%PROJECT_ROOT%"

REM 检查Node.js是否安装
echo [INFO] 检查Node.js环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js 未安装或未添加到PATH环境变量
    echo [INFO] 请先安装Node.js: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查npm是否可用
echo [INFO] 检查npm环境...
npm --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm 不可用
    pause
    exit /b 1
)

REM 检查package.json是否存在
if not exist "package.json" (
    echo [ERROR] 未找到package.json文件
    echo [INFO] 请确保在项目根目录运行此脚本
    pause
    exit /b 1
)

REM 检查端口3000是否被占用
echo [INFO] 检查端口3000占用情况...
netstat -ano | findstr :3000 >nul 2>&1
if not errorlevel 1 (
    echo [WARN] 端口3000已被占用，尝试清理...
    
    REM 获取占用端口的进程ID
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
        set PID=%%a
        if defined PID (
            echo [INFO] 终止进程 !PID!...
            taskkill /PID !PID! /F >nul 2>&1
        )
    )
    
    REM 等待进程完全终止
    timeout /t 2 /nobreak >nul
)

REM 创建日志目录
if not exist "logs" mkdir logs

REM 启动前端服务器
echo [INFO] 启动前端开发服务器...
echo [INFO] 执行命令: npm run dev
echo.

REM 使用start命令在新窗口中启动服务器
start "云夕AI前端服务器" /min cmd /c "npm run dev & pause"

REM 等待服务器启动
echo [INFO] 等待服务器启动...
timeout /t 5 /nobreak >nul

REM 检查服务器是否成功启动
netstat -ano | findstr :3000 >nul 2>&1
if not errorlevel 1 (
    echo.
    echo ========================================
    echo   ✅ 前端服务器启动成功！
    echo ========================================
    echo.
    echo 🌐 访问地址: http://localhost:3000
    echo 📝 日志文件: logs/frontend-auto-start.log
    echo 🔧 管理命令: node scripts/auto-start-frontend.js
    echo.
    echo 💡 提示: 服务器已在后台运行，可以开始开发了！
    echo.
) else (
    echo.
    echo ========================================
    echo   ❌ 前端服务器启动失败
    echo ========================================
    echo.
    echo 请检查以下问题:
    echo 1. Node.js和npm是否正确安装
    echo 2. 项目依赖是否已安装 (运行 npm install)
    echo 3. 端口3000是否被其他程序占用
    echo 4. 查看错误日志获取详细信息
    echo.
)

REM 记录启动日志
echo [%date% %time%] 自动启动脚本执行完成 >> logs/auto-start.log

echo 按任意键退出...
pause >nul
