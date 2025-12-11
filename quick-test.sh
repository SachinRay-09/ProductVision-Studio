#!/bin/bash

# ProductVision Studio - Quick Test Script
# This script verifies all services are running correctly

echo "🧪 ProductVision Studio - System Check"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test Ollama
echo "1️⃣ Testing Ollama..."
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Ollama is running${NC}"
else
    echo -e "${RED}❌ Ollama is not running${NC}"
    echo -e "${YELLOW}   Start with: ollama serve${NC}"
fi
echo ""

# Test ComfyUI
echo "2️⃣ Testing ComfyUI..."
if curl -s http://localhost:8188/system_stats > /dev/null 2>&1; then
    echo -e "${GREEN}✅ ComfyUI is running${NC}"
else
    echo -e "${RED}❌ ComfyUI is not running${NC}"
    echo -e "${YELLOW}   Start with: cd ComfyUI && python main.py${NC}"
fi
echo ""

# Test Next.js App
echo "3️⃣ Testing Next.js App..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Next.js app is running${NC}"
else
    echo -e "${RED}❌ Next.js app is not running${NC}"
    echo -e "${YELLOW}   Start with: npm run dev${NC}"
fi
echo ""

# Test FIBO Integration
echo "4️⃣ Testing FIBO Integration..."
echo "   Running Node.js test script..."
node test-fibo.js

echo ""
echo "======================================"
echo "🎉 System check complete!"
echo ""
echo "📖 For detailed FIBO setup, see: FIBO_SETUP.md"
echo "🚀 To start generating, visit: http://localhost:3000/generate"
