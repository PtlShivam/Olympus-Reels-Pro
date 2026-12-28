# Copper Riot — Olympus Reels Pro

**Copper Riot** is the game provider brand. **Olympus Reels Pro** is the Greek mythology slot-game demonstration. This browser-based Node.js and Engine.IO project is strictly a **virtual-credit prototype**.

## Requirements
- Node.js 20 or newer
- npm

## Run on Windows
1. Download or clone this repository.
2. Open the project folder in File Explorer.
3. Click the address bar, type `cmd`, and press Enter.
4. Run:

```bat
npm install
npm start
```

5. Open http://localhost:3000

## Publish with GitHub and Render
1. Push this repository to GitHub.
2. In Render, create a new **Web Service** and connect this repository.
3. Runtime: Node.
4. Build command: `npm install`
5. Start command: `npm start`
6. Health check path: `/healthz`
7. Choose a region appropriate for the intended demo audience.
8. Deploy. Render supplies the `PORT` environment variable automatically.

The app binds to `0.0.0.0` and reads `process.env.PORT`.

## Routes
- `/` — player game
- `/admin.html` — Copper Riot supplier demo console
- `/healthz` — health check
- `/api/demo/metrics` — aggregate demo telemetry
- `/engine.io/` — Engine.IO transport

## Game notes
- 5 reels × 3 rows, 20 paylines.
- Virtual balance is created per connection and has no cash value.
- Spin outcomes are generated server-side.
- Node.js `crypto.randomInt` is used for this demo only.
- This is not an independently tested or certified gambling product. The RNG, math model, RTP and game rules require independent review before any regulated deployment.
- The supplier console is demonstration telemetry, not a production operator back office.

## Compliance boundary
No deposits, withdrawals, payment processing, real-money wallet, cash prizes, or real-money wagering are implemented. Do not connect this prototype to real-money gambling. Any future regulated product requires the applicable supplier permissions, independent testing, operator approvals and jurisdiction-specific legal review.
