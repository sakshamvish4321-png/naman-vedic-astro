#!/usr/bin/env bash
set -e

if [ ! -f .env ]; then
  echo "Missing .env file. Copy .env.example to .env and fill in ADMIN_PASSWORD first."
  exit 1
fi

if [ -f server.pid ] && kill -0 "$(cat server.pid)" 2>/dev/null; then
  echo "Server is already running (PID $(cat server.pid))."
  exit 0
fi

export NODE_ENV=production
nohup npm start > server.log 2>&1 &
echo $! > server.pid
sleep 2
echo "Naman Vedic Astro started in background (PID $(cat server.pid))."
echo "Local URL: http://localhost:3000"
echo "Logs: tail -f server.log"
