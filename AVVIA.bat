@echo off
title Macro Terminal
cd /d "%~dp0"
echo.
echo  ====================================================
echo    MACRO TERMINAL  -  avvio
echo  ====================================================
echo.

rem --- Prima volta: installa le dipendenze se mancano ---
if not exist "node_modules" (
  echo  Prima installazione delle dipendenze... attendi 1-2 minuti.
  echo.
  call npm run install:all
  echo.
)

echo  Avvio in corso. Quando vedi  "Local: http://localhost:5173"
echo  apri quel link nel browser.
echo.
echo  Per FERMARE: premi  Ctrl + C   (oppure chiudi questa finestra)
echo  ====================================================
echo.

call npm run dev

echo.
echo  Il server si e' fermato. Premi un tasto per chiudere.
pause >nul
