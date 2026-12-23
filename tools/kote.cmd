@echo off
chcp 65001 >nul
node "%~dp0kote\server.js"
if errorlevel 1 pause
