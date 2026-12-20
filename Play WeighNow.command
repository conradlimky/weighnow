#!/bin/zsh -l
# Double-click to play. Keep the window that opens; closing it stops the game.
cd "$(dirname "$0")" || exit 1
(for i in {1..40}; do curl -s -o /dev/null http://localhost:5191/ && open http://localhost:5191/ && break; sleep 0.25; done) &
curl -s -o /dev/null http://localhost:5191/ || exec npm run preview
wait
