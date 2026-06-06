     
      
      
      @echo off
echo ========================================
echo FIREBASE NUCLEAR RESET
echo ========================================
echo.
echo This script will:
echo 1. Kill ALL Node.js processes
echo 2. Clear build cache
echo 3. Restart dev server fresh
echo.
echo WARNING: This will terminate ALL running Node processes!
echo Press Ctrl+C now to cancel, or
pause

echo.
echo [1/4] Killing all Node.js processes...
taskkill /F /IM node.exe /T 2>nul
if %ERRORLEVEL% ==0 (
    echo ✓ Node processes terminated
) else (
    echo ℹ No Node processes found
)

echo.
echo [2/4] Clearing Next.js cache...
if exist .next (
    rmdir /s /q .next
    echo ✓ .next directory deleted
) else (
    echo ℹ .next directory not found
)

if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo ✓ node_modules\.cache deleted
) else (
    echo ℹ node_modules\.cache not found
)

echo.
echo [3/4] Waiting 3 seconds for processes to fully terminate...
timeout /t 3 /nobreak >nul

echo.
echo [4/4] Starting fresh dev server...
echo.
start cmd /k "npm run dev"

echo.
echo ========================================
echo RESET COMPLETE!
echo ========================================
echo.
echo A new terminal window has opened with the dev server.
echo.
echo NEXT STEPS:
echo 1. Wait for "Ready in X ms" message in the new window
echo 2. Open browser in INCOGNITO mode
echo 3. Press F12, go to Console
echo 4. Navigate to http://localhost:3000/admin
echo 5. Check for: "Firebase initialized (HMR-safe)"
echo.
pause
