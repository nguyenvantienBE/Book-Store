@echo off
cd /d "%~dp0"
echo Starting BookStore Backend on port 8080...
echo.
call mvnw.cmd spring-boot:run
pause
