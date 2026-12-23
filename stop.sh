#!/usr/bin/env bash
set -e

if [ -f server.pid ]; then
  PID="$(cat server.pid)"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID"
    echo "Stopped Naman Vedic Astro (PID $PID)."
  else
    echo "Process $PID is not running."
  fi
  rm -f server.pid
else
  echo "No server.pid found."
fi
