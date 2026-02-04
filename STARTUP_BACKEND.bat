@echo off
echo ============================================
echo Starting BookStore Backend on Port 8080
echo ============================================
echo.
start /b java -jar "e:\NguyenVanTien_2280603200\Backend\demo\target\demo-0.0.1-SNAPSHOT.jar"
echo Backend started in background (PID will be shown)
echo Navigate to: http://localhost:8080/api/books
echo.
timeout /t 5
