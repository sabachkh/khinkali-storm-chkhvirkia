# Khinkali Storm | ხინკლის ქარიშხალი

A browser arcade game built with HTML, CSS and vanilla JavaScript (ES modules). The feature branch adds a separate Node.js/Express leaderboard microservice. All four optional features are implemented: combo, pause, tarragon slow effect and Compose healthchecks.

## Run this branch

Requires Docker Desktop / Docker Engine with Compose v2. If the standalone container from `main` is still running, remove it first: `docker rm -f khinkali-game`.

```bash
docker compose up -d --build
docker compose ps
```

Open <http://localhost:8080>. Stop both services with `docker compose down`. Scores persist in the named volume `leaderboard-data`; **do not use `down -v`** unless you intend to delete them.

## Game rules

- Move with Left/Right or A/D. Three lives; catching a pepper costs one. Game Over at zero.
- Normal khinkali +10, rare and faster gold khinkali +50 (base points). Every 200 points increases the level and falling speed.
- Personal record is saved in browser localStorage. Name is required; the restart button starts a fresh round.
- P/Esc pauses and resumes; every three consecutive food catches raises combo (up to x3, reset by a pepper or missed food); tarragon slows falling objects for five seconds of active game time.
- Global top ten appears on the menu and Game Over. Results are submitted once per round. A failed submission is reported and not automatically retried (avoids duplicate results); the personal record and gameplay still work. Service status is checked at load, Game Over and every five seconds for automatic recovery.

## Architecture

```text
Browser :8080 -> khinkali-game (nginx :80)
                     | /api/* reverse proxy
                     v
                 leaderboard (Express :3000)
                     | /data/scores.json
                     v
                 leaderboard-data volume
Both services share khinkali-net; only the game publishes a host port.
```

| API | Result |
| --- | --- |
| GET /api/health | 200, `{ "status": "ok" }` |
| GET /api/scores | 200, descending top 10 `[{"name":"Nino","score":1240}]` |
| POST /api/scores | 201 for valid JSON `{"name":"Nino","score":1240}`; 400 for blank name / nonnumeric score |

The API listens on 0.0.0.0:3000 and creates `/data/scores.json` as `[]` on first start. The single-process store writes atomically. The public API trusts client scores for this educational demo; it does not implement authentication or anti-cheat.

## Verify

```bash
curl -i http://localhost:8080/api/health
docker compose exec game wget -qO- http://leaderboard:3000/api/health
curl -i -H 'Content-Type: application/json' -d '{"name":"Nino","score":1240}' http://localhost:8080/api/scores
curl -i -H 'Content-Type: application/json' -d '{"name":"","score":"abc"}' http://localhost:8080/api/scores
curl http://localhost:8080/api/scores
docker compose exec leaderboard npm test
docker compose stop leaderboard  # game must remain playable; wait for status to turn offline
docker compose start leaderboard # status returns online automatically
docker compose down && docker compose up -d # scores must survive
```

## Source layout

- `game/index.html`, `style.css`: UI; `js/player.js`: plate; `items.js`: objects; `main.js`: game loop; `ui.js`: screens, local record and leaderboard UI; `api.js`: relative API calls.
- `game/Dockerfile`, `nginx.conf`: static game and reverse proxy.
- `leaderboard/server.js`: Express API; `scores.js`: validation and file store; `scores.test.js`: unit tests; Dockerfile and .dockerignore.
- `docker-compose.yml`: services, shared network, persistent volume, healthchecks.
- `PROMPTS.md`: AI assistance record.

The `main` branch contains only the standalone game and its Dockerfile. Submit an **open, unmerged** Pull Request from `feature/leaderboard-service` to `main`.
