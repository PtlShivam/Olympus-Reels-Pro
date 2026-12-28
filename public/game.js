(() => {
  const icons = { zeus:"⚡", poseidon:"🔱", athena:"🦉", pegasus:"🪽", helmet:"🏛️", lyre:"🎼", grape:"🍇", wild:"🔥", scatter:"✨" };
  const labels = { zeus:"Zeus", poseidon:"Poseidon", athena:"Athena", pegasus:"Pegasus", helmet:"Golden Helmet", lyre:"Lyre", grape:"Ambrosia", wild:"Phoenix Wild", scatter:"Temple Scatter" };
  const $ = id => document.getElementById(id);
  let socket, connected = false, bet = 100, credits = 10000, rounds = 0, spinning = false;
  function status(message) { $("status").textContent = message; }
  function update() {
    $("balance").textContent = credits.toLocaleString();
    $("bet").textContent = bet.toLocaleString();
    $("rounds").textContent = rounds;
  }
  function connect() {
    if (!window.eio) { status("Unable to load the Engine.IO client. Refresh to retry."); return; }
    socket = new eio.Socket(location.origin, { path: "/engine.io/", transports: ["websocket", "polling"] });
    socket.on("open", () => { connected = true; $("spin").disabled = false; socket.send(JSON.stringify({ type: "hello" })); status("The gates of Olympus are open. Good luck!"); });
    socket.on("message", raw => {
      let data; try { data = JSON.parse(raw); } catch { return; }
      if (data.type === "welcome") { credits = data.credits; $("freeSpins").textContent = data.freeSpins; update(); }
      if (data.type === "spinResult") renderResult(data);
      if (data.type === "error") { status(data.message); spinning = false; $("spin").disabled = !connected; }
    });
    socket.on("close", () => { connected = false; $("spin").disabled = true; status("Connection lost. Reconnecting to Olympus…"); setTimeout(connect, 1800); });
    socket.on("error", () => status("Connection issue. Reconnecting…"));
  }
  function renderResult(data) {
    const reels = $("reels"); reels.innerHTML = "";
    data.grid.forEach((row, r) => row.forEach((id, c) => {
      let column = reels.children[c];
      if (!column) { column = document.createElement("div"); column.className = "reel-column"; reels.appendChild(column); }
      const cell = document.createElement("div"); cell.className = "symbol"; cell.textContent = icons[id] || "✦"; cell.title = labels[id] || id;
      column.appendChild(cell);
    }));
    const winningLines = new Set(data.wins.map(w => w.line));
    if (winningLines.size) {
      const cells = [...reels.querySelectorAll(".symbol")];
      cells.forEach((cell, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        if (data.wins.some(w => w.count > col && [row].includes(PAYLINE_ROWS[w.line - 1][col]))) cell.classList.add("win");
      });
    }
    credits = data.credits; rounds = data.spins; $("freeSpins").textContent = data.freeSpins; update();
    let message = data.payout > 0 ? "✦ YOU WON " + data.payout.toLocaleString() + " VIRTUAL CREDITS! ✦" : "The gods are silent this time. Try again!";
    if (data.freeSpinsAwarded) message += " " + data.freeSpinsAwarded + " FREE SPINS AWARDED!";
    if (data.usedFreeSpin) message = "FREE SPIN · " + message;
    status(message); spinning = false; $("spin").disabled = !connected;
  }
  const PAYLINE_ROWS = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[0,2,2,2,0],[2,0,0,0,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,1,0,2]];
  function spin() {
    if (!connected || spinning) return;
    spinning = true; $("spin").disabled = true; status("The reels are turning…");
    socket.send(JSON.stringify({ type: "spin", bet }));
  }
  $("spin").addEventListener("click", spin);
  document.addEventListener("keydown", e => { if (e.code === "Space" && !["INPUT","BUTTON"].includes(document.activeElement.tagName)) { e.preventDefault(); spin(); } });
  $("betDown").addEventListener("click", () => { bet = Math.max(10, bet - 10); update(); });
  $("betUp").addEventListener("click", () => { bet = Math.min(500, bet + 10); update(); });
  $("reset").addEventListener("click", () => { status("Demo balance resets when you reconnect. Refresh the page to start a new demo session."); });
  update(); connect();
})();