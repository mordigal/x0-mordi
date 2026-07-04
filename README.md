# Tic-Tac-Toe

Real-time multiplayer tic-tac-toe in the browser — no account, no setup, just share the URL.

## How to Play

1. Open the app and click **Find Game** — you'll be matched with the next available player.
2. Players alternate turns. Click any empty cell to place your mark.
3. First to get three in a row (across, down, or diagonal) wins. If all nine cells fill with no winner, it's a draw.
4. Hit **Play Again** after a game ends to jump into a new match.

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| HTTP server | Express |
| Real-time comms | Socket.io (WebSockets) |
| Frontend | Vanilla HTML, CSS, JavaScript |

## Run Locally

```bash
git clone <repo-url>
cd tic-tac-toe
npm install
node server.js
```

Open [http://localhost:3000](http://localhost:3000) in two browser tabs to play against yourself, or share the URL on your local network.

## How It Works

The server owns all game state. The browser never trusts itself.

```
Browser A                  Server                  Browser B
   |                          |                          |
   |── find-game ────────────>|                          |
   |                          |<──────────── find-game ──|
   |<── game-start (X) ───────|──── game-start (O) ─────>|
   |                          |                          |
   |── make-move {index:4} ──>|                          |
   |<── move-made ────────────|──── move-made ──────────>|
   |<── game-over (winner:X) ─|──── game-over ──────────>|
```

- **Matchmaking** — players who click Find Game are queued server-side and paired in FIFO order.
- **Moves** — the server validates every move (correct turn, empty cell, integer index) before broadcasting the result. Invalid moves are silently dropped.
- **Cleanup** — if a player disconnects mid-game, the opponent is notified and returned to the lobby.
