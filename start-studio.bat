@echo off
title JS Squad Studio
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Download Node.js LTS from https://nodejs.org/ then try again.
  pause
  exit /b 1
)
echo Starting JS Squad Studio...
node studio/server.mjs --open
pause
