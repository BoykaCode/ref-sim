# You Are the Ref ⚽ — MVP v0.3

A web playable where you're not the striker — you're the referee.
Watch one attacking sequence, make the call, get scored.

Live: **https://boykacode.github.io/ref-sim/**

## What's new in v0.3

- **🎥 VAR button** — before you commit to a call, hit "GO TO VAR" to trigger a
  slow-mo zoom into the point of contact. Real-ref logic: costs you 10 points
  off a correct call (elite refs read it live), but wrong calls stay wrong.
  One review per play. Verdict screen shows a `VAR` badge if you used it.
- Blinking `🔴 REC` indicator, ring highlight on the tackler's studs
- Reaction timer credits the pre-VAR thinking time so you're not double-punished

## v0.2 features

- **Broadcast-style pitch:** mowed grass, ad boards (STC / SAFF / Aramco / Riyadh Air / boyka.co / Almarai / HUMAIN / Al Rajhi), stadium crowd behind both goals
- **Real player sprites:** shirt + shorts + boots + head + hair + shadow (pseudo-depth)
- **Proper referee model:** black kit with yellow trim + whistle glint
- **Ball with height:** parabola on impact, shadow scales with fake altitude, motion trail
- **Cinematic tackle:** camera pan + zoom, slow-mo hitstop, impact particle burst, whistle ring
- **Full i18n:** English + Arabic (العربية) with RTL button layout and Arabic font (Cairo)
- **Language toggle** in the top corner (persisted in `localStorage`)

## Run locally

```bash
cd ~/.openclaw/workspace/ref-sim
python3 -m http.server 8080
open http://localhost:8080
```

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

## Roadmap

**v0.3 — Replay value**
- 5 different scenarios (offside, handball, penalty vs dive, DOGSO red, subtle shirt-pull)
- Random pick per round, cumulative score

**v0.4 — Positioning matters**
- Ref's angle affects information you can see
- WASD or auto-position for the ref

**v0.5 — VAR mini-game**
- Draw the offside line
- Review replays

**v1.0 — Career mode**
- Local league → SPL → international
- Sponsorship pitch to SAFF / AFC

## Note on "3D"

This is Phaser 3, which is a 2D engine. What you're seeing is polished 2D
with depth cues (shadows, cinematic camera, ball height, particles) — not
real 3D. A true 3D rebuild would mean Babylon.js, Three.js, or Unity WebGL,
which is a 1–2 week rewrite. Happy to spike that separately if the concept
proves out with the 2D version first.

## Idea log

See `PROJECT-IDEAS.md` in the workspace root for the full concept.
