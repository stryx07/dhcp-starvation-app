#!/bin/bash

# DHCP Starvation Attack Simulator - Quick Start Script
# This script helps you quickly start the application

echo "============================================================"
echo "DHCP Starvation Attack Simulator - Quick Start"
echo "============================================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "✅ Virtual environment created"
    echo ""
fi

# Activate virtual environment and install dependencies
echo "📦 Installing dependencies..."
source venv/bin/activate
pip install -q -r requirements.txt
echo "✅ Dependencies installed"
echo ""

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo "⚠️  WARNING: This application requires ROOT privileges!"
    echo ""
    echo "Please run with sudo:"
    echo "  sudo ./start.sh"
    echo ""
    echo "Or manually:"
    echo "  sudo venv/bin/python run.py"
    exit 1
fi

# Start the application
echo "🚀 Starting DHCP Starvation Attack Simulator..."
echo ""
echo "============================================================"
echo "⚠️  IMPORTANT SECURITY NOTICE"
echo "============================================================"
echo "This tool is for EDUCATIONAL and AUTHORIZED testing ONLY!"
echo "Unauthorized use is ILLEGAL and may result in prosecution."
echo "============================================================"
echo ""

# Run the application
venv/bin/python run.py
