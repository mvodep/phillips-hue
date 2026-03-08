@echo off
cd /d "%~dp0"

echo Killing all node.exe processes...
taskkill /F /IM node.exe /T >nul 2>&1
timeout /t 2 /nobreak >nul

echo Building Electron App (updating dist_electron)...
call npm run electron:build

echo Starting app...
start cmd /k "npm run electron:dev"
