@echo off
title knowB4 Installer
color 0B

echo.
echo  ==========================================
echo    knowB4 - Know Before You Click
echo    Link Safety Checker - Installer v1.0
echo  ==========================================
echo.
echo  This installer will:
echo   [1] Copy knowB4 extension to C:\knowB4
echo   [2] Open Chrome/Edge so you can add it
echo   [3] That's it!
echo.
pause

:: Create install directory
echo  Creating C:\knowB4 folder...
if not exist "C:\knowB4" mkdir "C:\knowB4"

:: Copy extension files
echo  Copying extension files...
xcopy /E /I /Y "%~dp0extension" "C:\knowB4\extension" >nul 2>&1

echo  Files copied to C:\knowB4
echo.

:: Ask which browser
echo  Which browser do you use?
echo  [1] Google Chrome
echo  [2] Microsoft Edge
echo  [3] Both
echo.
set /p BROWSER="Enter 1, 2, or 3: "

echo.
echo  ==========================================
echo   FINAL STEP — Add the Extension Manually
echo  ==========================================
echo.
echo  We will open your browser now.
echo  Follow these steps:
echo.
echo  1. The browser will open to "Extensions" page
echo  2. Turn ON "Developer mode" (top right corner)
echo  3. Click "Load unpacked"  
echo  4. Browse to:  C:\knowB4\extension
echo  5. Click "Select Folder"
echo  6. Done! knowB4 is now active!
echo.
echo  After installing, hover over ANY link on
echo  any website — you will see the safety badge!
echo.
pause

if "%BROWSER%"=="1" (
  start chrome "chrome://extensions/"
) else if "%BROWSER%"=="2" (
  start msedge "edge://extensions/"
) else (
  start chrome "chrome://extensions/"
  timeout /t 2 >nul
  start msedge "edge://extensions/"
)

echo.
echo  Browser opened! Follow the steps above.
echo.
echo  Need help? Visit: https://github.com/YOUR_USERNAME/knowB4
echo.
pause
