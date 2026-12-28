@echo off
setlocal
cd /d "%~dp0"
node -e "const [m,n] = process.versions.node.split('.').map(Number); process.exit(m > 18 || (m === 18 && n >= 18) ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 18.18 or newer from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
if not exist "node_modules\ws\package.json" (
  call npm ci --ignore-scripts --no-audit --no-fund
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
call npm start
if errorlevel 1 pause
