#!/bin/bash

# Mera Audio - Installation Helper for Linux/Mac

echo ""
echo "============================================"
echo "🎙️  Mera Audio - Installation Helper"
echo "============================================"
echo ""

# Check Node.js
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Install with: brew install node (Mac) or apt-get install nodejs (Linux)"
    exit 1
else
    echo "✅ Node.js found"
    node --version
fi

echo ""

# Check espeak-ng
echo "Checking espeak-ng installation..."
if ! command -v espeak-ng &> /dev/null; then
    echo "❌ espeak-ng is not installed!"
    echo "Install with: brew install espeak-ng (Mac) or apt-get install espeak-ng (Linux)"
    exit 1
else
    echo "✅ espeak-ng found"
    espeak-ng --version
fi

echo ""

# Check FFmpeg
echo "Checking FFmpeg installation..."
if ! command -v ffmpeg &> /dev/null; then
    echo "❌ FFmpeg is not installed!"
    echo "Install with: brew install ffmpeg (Mac) or apt-get install ffmpeg (Linux)"
    exit 1
else
    echo "✅ FFmpeg found"
    ffmpeg -version | head -n 1
fi

echo ""
echo "============================================"
echo "Installing dependencies..."
echo "============================================"
echo ""

# Backend
echo "Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi
cd ..
echo "✅ Backend dependencies installed"

echo ""

# Frontend
echo "Installing frontend dependencies..."
cd frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi
cd ..
echo "✅ Frontend dependencies installed"

echo ""
echo "============================================"
echo "✅ Installation Complete!"
echo "============================================"
echo ""
echo "Next steps:"
echo "1. Open terminal in 'backend' folder and run: npm start"
echo "2. Open another terminal in 'frontend' folder and run: npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "See QUICK_START.md for detailed instructions."
echo ""
