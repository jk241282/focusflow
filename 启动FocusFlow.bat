@echo off
echo ================================
echo   FocusFlow 启动中...
echo ================================
echo.
echo [清理] 关闭旧进程...
powershell -ExecutionPolicy Bypass -Command "$ports=@(5001,5174);foreach($p in $ports){Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue|ForEach-Object{Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue}}"
echo.

:: 启动后端
echo [启动] 后端服务 (端口 5001)...
start "FocusFlow-后端" cmd /k "cd /d C:\Users\Dp333\Desktop\xmm\focusflow\backend && npm run dev"

:: 等后端启动
echo 等待后端启动...
timeout /t 5 /nobreak >nul

:: 启动前端
echo [启动] 前端服务 (端口 5174)...
start "FocusFlow-前端" cmd /k "cd /d C:\Users\Dp333\Desktop\xmm\focusflow\frontend && npm run dev"

:: 等前端启动
echo 等待前端启动...
timeout /t 5 /nobreak >nul

:: 打开桌面窗口
start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:5174 --window-size=1280,800

echo.
echo FocusFlow 已启动！
echo 如果没看到窗口，手动打开浏览器访问 http://localhost:5174
echo 测试账号: demo@focusflow.com / demo123
pause
