#!/usr/bin/env bash
#
# Starts both the Laravel backend and the React frontend together.
# Place this file at the root of project-management-app/ (alongside
# the backend/ and frontend/ folders) and run: ./dev.sh
#
# Press Ctrl+C once to stop both servers.

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

if [ ! -d "$BACKEND_DIR" ]; then
  echo "Error: backend/ folder not found at $BACKEND_DIR"
  exit 1
fi

if [ ! -d "$FRONTEND_DIR" ]; then
  echo "Error: frontend/ folder not found at $FRONTEND_DIR"
  exit 1
fi

# --- Install dependencies if missing -----------------------------------

if [ ! -d "$BACKEND_DIR/vendor" ]; then
  echo "Backend dependencies not found — running composer install…"
  (cd "$BACKEND_DIR" && composer install)
fi

if [ ! -f "$BACKEND_DIR/.env" ]; then
  echo "No backend/.env found — copying from .env.example…"
  cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
  (cd "$BACKEND_DIR" && php artisan key:generate)
fi

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo "Frontend dependencies not found — running npm install…"
  (cd "$FRONTEND_DIR" && npm install)
fi

echo ""

# Track child PIDs so we can clean them up together on exit.
PIDS=()

cleanup() {
  echo ""
  echo "Stopping servers…"
  for pid in "${PIDS[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null
    fi
  done
  wait 2>/dev/null
  echo "Stopped."
  exit 0
}

trap cleanup SIGINT SIGTERM

echo "Starting Laravel backend on http://127.0.0.1:8000 …"
(cd "$BACKEND_DIR" && php artisan serve) &
PIDS+=($!)

# Give the backend a moment's head start before the frontend boots.
sleep 2

echo "Starting React frontend on http://localhost:5173 …"
(cd "$FRONTEND_DIR" && npm run dev) &
PIDS+=($!)

echo ""
echo "Both servers are running. Press Ctrl+C to stop them."
echo ""

wait