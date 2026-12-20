@echo off
setlocal
chcp 65001 >nul
title Dijital Obezite - Yerel Sunucu
cd /d "%~dp0"

echo.
echo  Dijital Obezite Analizi - yerel calistirma
echo  ------------------------------------------

where node >nul 2>nul
if errorlevel 1 (
  echo  [HATA] Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kurun.
  pause
  exit /b 1
)

if not exist "node_modules\.bin\vite.cmd" (
  echo  Bagimliliklar kuruluyor, ilk seferde birkac dakika surebilir...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo  [HATA] npm install basarisiz oldu.
    pause
    exit /b 1
  )
)

rem 8888 portu doluysa onceki oturumu kapatin
netstat -ano | findstr /r /c:":8888 .*LISTENING" >nul
if not errorlevel 1 (
  echo  [UYARI] 8888 portu kullanimda. Acik kalan eski bir pencereyi kapatip tekrar deneyin.
  pause
  exit /b 1
)

echo  Site + API aciliyor: http://localhost:8888
echo  Kapatmak icin bu pencerede Ctrl+C
echo.

rem Sunucu hazir olunca tarayiciyi ac
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 60;$i++){try{Invoke-WebRequest -UseBasicParsing http://localhost:8888 -TimeoutSec 2 | Out-Null; Start-Process http://localhost:8888; break}catch{Start-Sleep 1}}"

rem Vite hem siteyi hem de netlify/functions altindaki API fonksiyonlarini calistirir
call "node_modules\.bin\vite.cmd" --port 8888 --strictPort

echo.
echo  Sunucu durdu.
pause
