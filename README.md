# You Are the Ref ⚽ — MVP v0.1

A 60-second web playable where you're not the striker — you're the referee.
Watch one attacking sequence, make the call, get scored.

## Run it

```bash
cd ~/.openclaw/workspace/ref-sim
python3 -m http.server 8080
```

Then open http://localhost:8080

No build step. Phaser 3 loaded from CDN.

## The play (MVP scope)

- Blue #10 dribbles forward with the ball
- Blue #9 makes an overlapping run
- Red #4 slides in from behind — studs up — near the penalty area
- You freeze and choose: `PLAY ON` / `NO FOUL` / `FOUL` / `YELLOW CARD`
- Correct call: **YELLOW CARD** (studs-up, from behind, in dangerous area)

## Scoring

| Call         | Score | Verdict |
|--------------|-------|---------|
| YELLOW CARD  | 100   | ✅ Perfect — saw the whole play |
| FOUL         | 60    | 🟡 Right on foul, missed the card |
| NO FOUL      | 0     | ❌ Missed it |
| PLAY ON      | 0     | ❌ Missed it |

## Next iterations (not in MVP)

- v0.2: 5 different scenarios (offside, handball, penalty vs dive, DOGSO red, subtle shirt-pull)
- v0.3: Referee positioning matters — your angle affects available info
- v0.4: VAR mini-game (draw offside line, review replay)
- v0.5: Career mode — local league → SPL → international
- v1.0: Sponsorship pitch to SAFF / AFC

## Idea log

See `PROJECT-IDEAS.md` in the workspace root for the full concept.
