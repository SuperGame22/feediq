#!/bin/bash
# FeedIQ — Start both servers
echo "Starting FeedIQ..."

# Kill any existing instances
pkill -f "node.*server.ts" 2>/dev/null
pkill -f "vite" 2>/dev/null
sleep 1

# Start backend
cd "$(dirname "$0")/backend"
node --import tsx/esm src/server.ts &
BACKEND_PID=$!
echo "✅ Backend started (pid $BACKEND_PID)"

# Start frontend
cd "$(dirname "$0")/frontend"
npx vite --port 3000 &
FRONTEND_PID=$!
echo "✅ Frontend started (pid $FRONTEND_PID)"

sleep 3
echo ""
echo "🚀 FeedIQ running at http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait and cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
