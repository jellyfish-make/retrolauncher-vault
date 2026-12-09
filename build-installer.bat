@echo off
setlocal enabledelayedexpansion
title RetroVault - Creazione installer

echo ============================================
echo   RetroVault: creazione installer .msi
echo ============================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERRORE] Node.js non trovato. Installalo da https://nodejs.org e rilancia questo file.
  pause
  exit /b 1
)

where cargo >nul 2>nul
if errorlevel 1 (
  echo [ERRORE] Rust non trovato. Installalo da https://rustup.rs e rilancia questo file.
  pause
  exit /b 1
)

set VSPATH=
for /f "usebackq tokens=*" %%i in (`"C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath 2^>nul`) do set VSPATH=%%i

if defined VSPATH (
  echo Ambiente di compilazione C++: !VSPATH!
  call "!VSPATH!\VC\Auxiliary\Build\vcvars64.bat" >nul 2>nul
) else (
  echo [AVVISO] Strumenti C++ di Visual Studio non rilevati: la build potrebbe fallire.
)

cd /d "%~dp0"
echo.
echo [1/3] Installazione dipendenze...
call npm install
if errorlevel 1 (
  echo [ERRORE] npm install fallito.
  pause
  exit /b 1
)

echo.
echo [2/3] Compilazione e creazione pacchetto (puo' richiedere diversi minuti)...
call npm run tauri build
if errorlevel 1 (
  echo [ERRORE] build fallita. Controlla i messaggi sopra.
  pause
  exit /b 1
)

echo.
echo [3/3] Fatto!
set MSIFOLDER=%~dp0src-tauri\target\release\bundle\msi
echo Installer creato in: %MSIFOLDER%
start "" explorer "%MSIFOLDER%"
echo.
echo Ora puoi: installarlo con doppio clic e/o caricarlo su GitHub in Releases.
pause
