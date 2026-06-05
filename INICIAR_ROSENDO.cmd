@echo off
title Rosendo - Instalacion y arranque
cd /d "%~dp0"
echo Instalando dependencias...
npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo Error instalando dependencias.
  pause
  exit /b 1
)
echo.
echo Arrancando Rosendo en http://localhost:3000 ...
npm run dev
pause
