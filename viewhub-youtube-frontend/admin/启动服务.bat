@echo off
echo ======================================
echo   ViewHub 管理后台 - 启动服务
echo ======================================
echo.
cd /d C:\Users\wzlca\Desktop\viewhub-youtube-frontend
echo 服务地址：http://localhost:8080/admin/index.html
echo 打开浏览器访问上面的地址
echo 按 Ctrl+C 停止服务
echo ======================================
echo.
python -m http.server 8080
pause