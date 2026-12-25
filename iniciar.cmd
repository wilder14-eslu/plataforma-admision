@echo off
rem Arranca la web en http://localhost:3000. Cierra esta ventana para apagarla.
cd /d "%~dp0"
title Cumbre en localhost:3000
where node >nul 2>nul
if errorlevel 1 (
  echo Falta Node.js. Instala la version LTS desde https://nodejs.org y vuelve a abrir este archivo.
  pause
  exit /b 1
)
node --version
if not exist "node_modules\next\package.json" (
  echo Instalando dependencias. Solo ocurre la primera vez y tarda unos minutos...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo La instalacion fallo. Copia el mensaje de arriba y pegalo en el chat.
    pause
    exit /b 1
  )
)
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 90;$i++){try{Invoke-WebRequest -UseBasicParsing http://localhost:3000 -TimeoutSec 20 | Out-Null; Start-Process http://localhost:3000; break}catch{Start-Sleep 1}}"
call npm.cmd run dev
echo.
echo La web se detuvo.
pause
