# Khinkali Storm | ხინკლის ქარიშხალი

A browser arcade game for the DevOps microservices assignment. Catch falling khinkali with a plate, avoid peppers and beat your personal record.

## Run the standalone game (main)

```bash
docker build -t khinkali-game ./game
docker run -d --name khinkali-game -p 8080:80 khinkali-game
```

Open <http://localhost:8080>. Stop and remove it with `docker rm -f khinkali-game`. Rebuild after edits. Alternative for local development: `cd game && python3 -m http.server 5500` and open <http://localhost:5500>. Do not use `file://` because the JS uses ES modules.

## Rules

- Arrow Left/Right or A/D: move. Start with 3 lives; catch a pepper to lose one.
- Regular khinkali +10; rare, faster gold khinkali +50 (before combo multiplier).
- Every 200 points adds a level and increases falling speed. The personal record is stored in localStorage.
- Bonus: P/Esc pauses; tarragon slows falling objects for five seconds of active play; every three consecutive food catches increases combo up to x3 (missed food or a pepper resets it).

## Structure

`game/index.html` and `style.css` render the UI; `js/player.js` handles movement and plate collision, `items.js` defines falling objects, `main.js` controls the game loop, and `ui.js` handles screens and personal record.

The standalone `main` branch intentionally contains no leaderboard service or Compose file.
