#!/bin/zsh
set -eu
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  printf '%s\n' 'Node.js 22.13 or later is required on this Mac.'
  exit 1
fi
local_url=http://127.0.0.1:8788
if curl -fsS --max-time 1 "$local_url/api/order" >/dev/null; then
  open "$local_url/"
  exit 0
fi
node midterm/server.mjs &
desk_pid=$!
trap 'kill "$desk_pid" 2>/dev/null || true' EXIT
for attempt in {1..30}; do
  if curl -fsS --max-time 1 "$local_url/api/order" >/dev/null 2>&1; then
    open "$local_url/"
    break
  fi
  if ! kill -0 "$desk_pid" 2>/dev/null; then break; fi
  sleep .2
done
wait "$desk_pid"
