#!/usr/bin/env bash
# Launch the UI dev server (Vite + React).
#
# Usage:
#   ./run.sh            # dev server (default)
#   ./run.sh dev        # dev server
#   ./run.sh build      # production build into dist/
#   ./run.sh preview    # serve the production build
#
# Environment:
#   PORT   port to bind (default 8443)

set -euo pipefail

cd "$(dirname "$0")"

PORT="${PORT:-8443}"
CMD="${1:-dev}"

if command -v pnpm >/dev/null 2>&1; then
  PM=pnpm
elif command -v npm >/dev/null 2>&1; then
  PM=npm
else
  echo "error: neither pnpm nor npm found on PATH" >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "==> installing dependencies with $PM"
  "$PM" install
fi

case "$CMD" in
  dev)
    echo "==> starting UI dev server on http://localhost:$PORT"
    "$PM" run dev -- --port "$PORT"
    ;;
  build)
    echo "==> building UI into dist/"
    "$PM" run build
    ;;
  preview)
    echo "==> serving production build on http://localhost:$PORT"
    "$PM" run preview -- --port "$PORT"
    ;;
  *)
    echo "usage: $0 [dev|build|preview]" >&2
    exit 1
    ;;
esac
