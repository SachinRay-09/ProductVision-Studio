@echo off
REM ProductVision Studio - Quick Test Script (Windows)
REM This script verifies all services are running correctly

echo.
echo ============================================
echo ProductVision Studio - System Check
echo ============================================
echo.

REM Test Ollama
echo 1. Testing Ollama...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo [32m[OK] Ollama is running[0m
) else (
    echo [31m[X] Ollama is not running[0m
    echo    Start with: ollama serve
)
echo.

REM Test ComfyUI
echo 2. Testing ComfyUI...
curl -s http://localhost:8188/system_stats >nul 2>&1
if %errorlevel% equ 0 (
    echo [32m[OK] ComfyUI is running[0m
) else (
    echo [31m[X] ComfyUI is not running[0m
    echo    Start with: cd ComfyUI ^&^& python main.py
)
echo.

REM Test Next.js App
echo 3. Testing Next.js App...
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo [32m[OK] Next.js app is running[0m
) else (
    echo [31m[X] Next.js app is not running[0m
    echo    Start with: npm run dev
)
echo.

REM Test FIBO Integration
echo 4. Testing FIBO Integration...
echo    Running Node.js test script...
node test-fibo.js

echo.
echo ============================================
echo System check complete!
echo ============================================
echo.
echo For detailed FIBO setup, see: FIBO_SETUP.md
echo To start generating, visit: http://localhost:3000/generate
echo.
pause
