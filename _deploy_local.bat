@echo off
:: ERP 本地开发快速部署 v2
:: 流程: 构建 -> 本地HTTP -> SSH隧道 -> 浏览器访问
setlocal enabledelayedexpansion

set APP_DIR=%~dp0app
set DIST_DIR=%APP_DIR%\dist
set PEM=%~dp0ERP.pem
set SERVER=ubuntu@122.51.105.243
set LOCAL_PORT=3000
set PROXY_PORT=3001

:: 杀掉旧进程
echo [0] 清理旧进程...
taskkill /F /IM node.exe > nul 2>&1
ssh -o StrictHostKeyChecking=no -i "%PEM%" %SERVER% "sudo fuser -k %LOCAL_PORT%/tcp 2>/dev/null; echo cleaned" > nul 2>&1

:: 1. 构建
echo [1/3] 构建...
cd /d "%APP_DIR%"
call npm run build > nul 2>&1
if errorlevel 1 (
    echo   失败！按任意键退出
    pause > nul
    exit /b 1
)
echo   OK

:: 2. 启动本地HTTP + 隧道
echo [2/3] 启动本地服务器 + 隧道...
:: Python HTTP server（后台）
start /B cmd /c "cd /d "%DIST_DIR%" && python -m http.server %LOCAL_PORT% > nul 2>&1"
timeout /t 2 /nobreak > nul

:: SSH反向隧道（后台）
start /B cmd /c "ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -i "%PEM%" -R %LOCAL_PORT%:localhost:%LOCAL_PORT% %SERVER%"
timeout /t 2 /nobreak > nul

:: 验证
for /f %%i in ('ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -i "%PEM%" %SERVER% "curl -s http://127.0.0.1:%PROXY_PORT%/index.html -o /dev/null -w '%%{http_code}'"') do set HTTP_CODE=%%i

if "%HTTP_CODE%"=="200" (
    echo   OK
    echo.
    echo ===============================================
    echo   完成！浏览器访问:
    echo   http://122.51.105.243:%PROXY_PORT%/
    echo ===============================================
    echo.
    echo 按任意键停止服务器并退出...
    pause > nul
    taskkill /F /IM python.exe > nul 2>&1
    ssh -o StrictHostKeyChecking=no -i "%PEM%" %SERVER% "sudo fuser -k %LOCAL_PORT%/tcp 2>/dev/null" > nul 2>&1
) else (
    echo   代理返回 %HTTP_CODE%，请检查
    echo   提示: 先手动清理: ssh %SERVER% "sudo fuser -k %LOCAL_PORT%/tcp"
    pause > nul
)
