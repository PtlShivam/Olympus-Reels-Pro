const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { Server } = require("engine.io");
const crypto = require("node:crypto");

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const PUBLIC_DIR = path.join(__dirname, "public");
const sessions = new Map();
let roundsPlayed = 0;
let totalVirtualPayout = 0;

const SYMBOLS = [
  { id: "zeus", weight: 12, name: "Zeus", payout: [0, 0, 0, 12, 40, 150] },
  { id: "poseidon", weight: 14, name: "Poseidon", payout: [0, 0, 0, 10, 30, 100] },
  { id: "athena", weight: 15, name: "Athena", payout: [0, 0, 0, 8, 24, 80] },
  { id: "pegasus", weight: 18, name: "Pegasus", payout: [0, 0, 0, 6, 18, 60] },
  { id: "helmet", weight: 22, name: "Golden Helmet", payout: [0, 0, 0, 5, 12, 40] },
  { id: "lyre", weight: 24, name: "Lyre", payout: [0, 0, 0, 4, 10, 30] },
  { id: "grape", weight: 26, name: "Ambrosia", payout: [0, 0, 0, 3, 8, 20] },
  { id: "wild", weight: 5, name: "Phoenix Wild", payout: [0, 0, 0, 15, 50, 200] },
  { id: "scatter", weight: 4, name: "Temple Scatter", payout: [0, 0, 0, 0, 0, 0] }
];
const PAYLINES = [
  [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
  [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
  [2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],
  [0,2,2,2,0],[2,0,0,0,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,1,0,2]
];
const symbolById = Object.fromEntries(SYMBOLS.map(s => [s.id, s]));

function weightedSymbol() {
  const total = SYMBOLS.reduce((n, s) => n + s.weight, 0);
  let roll = crypto.randomInt(total);
  for (const symbol of SYMBOLS) {
    roll -= symbol.weight;
    if (roll < 0) return symbol.id;
  }
  return "grape";
}
function makeGrid() {
  return Array.from({ length: 3 }, () => Array.from({ length: 5 }, weightedSymbol));
}
function evaluate(grid, bet) {
  const wins = [];
  let payout = 0;
  for (let lineIndex = 0; lineIndex < PAYLINES.length; lineIndex++) {
    const positions = PAYLINES[lineIndex].map((row, col) => grid[row][col]);
    let base = positions.find(id => id !== "wild");
    if (!base || base === "scatter") base = "zeus";
    let count = 0;
    for (const id of positions) {
      if (id === base || id === "wild") count++;
      else break;
    }
    if (count >= 3 && base !== "scatter") {
      const amount = Math.round((symbolById[base].payout[count] || 0) * bet / 10);
      if (amount > 0) {
        payout += amount;
        wins.push({ line: lineIndex + 1, symbol: base, count, amount });
      }
    }
  }
  const scatterCount = grid.flat().filter(id => id === "scatter").length;
  const scatterBonus = scatterCount >= 3 ? 10 : 0;
  return { wins, payout, scatterCount, scatterBonus };
}
function send(socket, payload) {
  socket.send(JSON.stringify(payload));
}
function getSession(socket) {
  let session = sessions.get(socket.id);
  if (!session) {
    session = { credits: 10000, spins: 0, wins: 0, freeSpins: 0, connectedAt: Date.now() };
    sessions.set(socket.id, session);
  }
  return session;
}
function handleMessage(socket, raw) {
  let msg;
  try { msg = JSON.parse(String(raw)); } catch { return send(socket, { type: "error", message: "Invalid message format." }); }
  const session = getSession(socket);
  if (msg.type === "hello") {
    return send(socket, { type: "welcome", sessionId: socket.id, credits: session.credits, freeSpins: session.freeSpins, mode: "VIRTUAL_CREDITS_ONLY" });
  }
  if (msg.type === "reset") { Object.assign(session, { credits: 10000, spins: 0, wins: 0, freeSpins: 0 }); return send(socket, { type: "welcome", sessionId: socket.id, credits: session.credits, freeSpins: session.freeSpins, mode: "VIRTUAL_CREDITS_ONLY" }); }
  if (msg.type !== "spin") return send(socket, { type: "error", message: "Unknown game action." });
  const bet = Math.max(10, Math.min(500, Math.floor(Number(msg.bet) || 10)));
  if (session.freeSpins <= 0 && session.credits < bet) return send(socket, { type: "error", message: "Not enough demo credits. Reset your demo balance to continue." });
  const usedFreeSpin = session.freeSpins > 0;
  if (usedFreeSpin) session.freeSpins--;
  else session.credits -= bet;
  const grid = makeGrid();
  const result = evaluate(grid, bet);
  session.credits += result.payout;
  if (result.scatterBonus) session.freeSpins += result.scatterBonus;
  session.spins++;
  if (result.payout > 0) session.wins++;
  roundsPlayed++;
  totalVirtualPayout += result.payout;
  send(socket, {
    type: "spinResult",
    grid,
    bet: usedFreeSpin ? 0 : bet,
    payout: result.payout,
    credits: session.credits,
    wins: result.wins,
    scatterCount: result.scatterCount,
    freeSpinsAwarded: result.scatterBonus,
    freeSpins: session.freeSpins,
    usedFreeSpin,
    spins: session.spins
  });
}
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, service: "olympus-reels-pro", mode: "virtual-credit-demo" }));
  }
  if (url.pathname === "/api/demo/metrics") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    return res.end(JSON.stringify({ activeSessions: sessions.size, roundsPlayed, totalVirtualPayout, mode: "VIRTUAL_CREDITS_ONLY" }));
  }
  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.resolve(PUBLIC_DIR, "." + requested);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    const ext = path.extname(filePath);
    const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml" };
    res.writeHead(200, { "content-type": types[ext] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(data);
  });
});
const engine = new Server({ pingInterval: 25000, pingTimeout: 20000, path: "/engine.io/" });
engine.attach(server);
engine.on("connection", socket => {
  getSession(socket);
  socket.on("message", raw => handleMessage(socket, raw));
  socket.on("close", () => sessions.delete(socket.id));
});
server.listen(PORT, HOST, () => console.log("Olympus Reels Pro listening on " + HOST + ":" + PORT));
