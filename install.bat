@echo off
REM Mera Audio - Installation Helper for Windows

cls
echo.
echo ============================================
echo 🎙️  Mera Audio - Installation Helper
echo ============================================
echo.

REM Check if Node.js is installed
echo Checking Node.js installation...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please download from: https://nodejs.org/
    pause
    exit /b 1
) else (
    echo ✅ Node.js found
    node --version
)

echo.

REM Check if espeak-ng is installed
echo Checking espeak-ng installation...
where espeak-ng >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ espeak-ng is not installed!
    echo Run: choco install espeak-ng
    echo Or download from: https://github.com/espeak-ng/espeak-ng/releases
    pause
    exit /b 1
) else (
    echo ✅ espeak-ng found
    espeak-ng --version
)

echo.

REM Check if FFmpeg is installed
echo Checking FFmpeg installation...
where ffmpeg >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ FFmpeg is not installed!
    echo Run: choco install ffmpeg
    echo Or download from: https://ffmpeg.org/download.html
    pause
    exit /b 1
) else (
    echo ✅ FFmpeg found
    ffmpeg -version | head -n 1
)

echo.
echo ============================================
echo Installing dependencies...
echo ============================================
echo.

REM Install backend dependencies
echo Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..

echo ✅ Backend dependencies installed

echo.

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
cd ..

echo ✅ Frontend dependencies installed

echo.
echo ============================================
echo ✅ Installation Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Open terminal in 'backend' folder and run: npm start
echo 2. Open another terminal in 'frontend' folder and run: npm run dev
echo 3. Open http://localhost:3000 in your browser
echo.
echo See QUICK_START.md for detailed instructions.
echo.
pause
