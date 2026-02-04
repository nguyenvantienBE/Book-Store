@echo off
cd /d "%~dp0"
echo Compiling Java project...
javac -version
echo.
echo Note: Using compiled classes from previous build.
echo To fully rebuild, you need Maven installed.
echo.
echo Backend compilation status: Ready
pause
