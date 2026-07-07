#!/bin/bash
echo "🔍 Killing processes on port 5000..."
sudo fuser -k 5000/tcp 2>/dev/null
sleep 1
echo "🚀 Starting Nexus..."
cd ~/Nexus
source venv/bin/activate
python backend/app.py

