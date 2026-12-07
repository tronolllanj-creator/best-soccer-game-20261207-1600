# Ember Cup

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/tronolllanj-creator/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/tronolllanj-creator/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/reward?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**EMBER CUP** is an original 2D canvas top-down arcade soccer game built with plain ES modules, no build steps, no external libraries, and zero network dependencies. Featuring smooth physics, procedural retro sound effects, vibrant striped pitches, intelligent AI teammates, and intense 5v5: Ember Rovers vs Tide Gulls matches.

---

## How it Plays

- **5v5 Arcade Action**: Each side features 1 Goalkeeper, 2 Defenders, and 2 Attackers. Control your selected player (highlighted with an amber ring) while AI teammates press, support, and make attacking runs.
- **Passing & Shooting**: Deliver lead passes to teammates using space or mouse clicks, or unleash powerful shots toward the opponent's goal with elevation, spin, and goal trails.
- **Stamina & Sprinting**: Hold Shift to sprint past defenders. Sprinting drains stamina; pace yourself or slow down to regenerate stamina and maintain top speed.
- **Pressing & Tackling**: Use tackle/press controls to lunge for interceptions and steal the ball back from opponents.
- **Goalkeeper Dives**: Opponent and home goalkeepers dynamically react to incoming shots, diving and punching high-velocity balls clear.
- **Set Pieces**: Fully modeled throw-ins, corner kicks, and goal kicks when the ball crosses touchlines and goal lines.
- **Full 2-Minute Match**: Matches tick from `00:00` to `02:00` in real time. At full-time, view detailed match statistics (shots, passes, possession) and goalscorer breakdowns.

---

## Controls

- **Move**: Arrow Keys or `WASD`
- **Sprint**: Hold `Shift`
- **Pass**: `Space` (or Click a teammate / open space with Mouse)
- **Shoot**: `X`
- **Tackle / Press**: `C` or `Z`
- **Pause**: `P` or `Esc`
- **Restart / Rematch**: `R`
- **Confirm / Kickoff**: `Enter`
- **Mute Audio**: `M`

---

## Scoring & Rules

- **Goals**: Cross the ball completely over the goal line inside the goal mouth to score. Triggers goal celebrations, screen shake, crowd cheers, confetti, and updates the scoreboard.
- **Out of Bounds**: Ball crossing touchlines results in a throw-in. Ball crossing goal lines outside the mouth results in corner kicks or goal kicks.
- **High Scores**: The game records your biggest winning margin in `localStorage`.

---

## Running the Project

1. Clone the repository:
   ```bash
   git clone https://github.com/tronolllanj-creator/best-soccer-game-20261207-1600.git
   cd best-soccer-game-20261207-1600
   ```
2. Serve the directory using any static file server (e.g. `npx serve` or Python's HTTP server):
   ```bash
   npx serve
   ```
3. Open `http://localhost:3000` in your browser to play.