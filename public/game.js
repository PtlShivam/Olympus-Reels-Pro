(() => {
  const icons = { zeus:"⚡", poseidon:"🔱", athena:"🦉", pegasus:"🪽", helmet:"🏛️", lyre:"🎼", grape:"🍇", wild:"🔥", scatter:"✨" };
  const labels = { zeus:"Zeus", poseidon:"Poseidon", athena:"Athena", pegasus:"Pegasus", helmet:"Golden Helmet", lyre:"Lyre", grape:"Ambrosia", wild:"Phoenix Wild", scatter:"Temple Scatter" };
  const $ = id => document.getElementById(id);
  let socket, connected = false, bet = 100, credits = 10000, rounds = 0, spinning = false, reconnectTimer;
  function status(message) { $("status").textContent = message; }
  function update() {
    $("balance").textContent = credits.toLocaleString();
    $("bet").textContent = bet.toLocaleString();
    $("rounds").textContent = rounds;
  }
  function send(payload) {
    if (socket && socket.readyState === WebSocket.OPEN && connected) socket.send("4" + JSON.stringify(payload));
  }
  function connect() {
    clearTimeout(reconnectTimer);
    const scheme = location.protocol === "https:" ? "wss:" : "ws:";
    socket = new WebSocket(scheme + "//" + location.host + "/engine.io/?EIO=4&transport=websocket");
    socket.addEventListener("message", event => {
      const packet = String(event.data);
      if (packet.startsWith("0")) {
        connected = true;
        send({ type: "hello" });
        $("spin").disabled = false;
        status("The gates of Olympus are open. Good luck!");
      } else if (packet === "2") {
        if (socket.readyState === WebSocket.OPEN) socket.send("3");
      } else if (packet.startsWith("4")) {
        let data; try { data = JSON.parse(packet.slice(1)); } catch { return; }
        if (data.type === "welcome") {
          credits = data.credits; $("freeSpins").textContent = data.freeSpins; rounds = 0; update();
        }
        if (data.type === "spinResult") renderResult(data);
        if (data.type === "error") { status(data.message); spinning = false; $("spin").disabled = !connected; }
      }
    });
    socket.addEventListener("close", () => {
      connected = false; spinning = false; $("spin").disabled = true;
      status("Connection lost. Reconnecting to Olympus…");
      reconnectTimer = setTimeout(connect, 1800);
    });
    socket.addEventListener("error", () => status("Connection issue. Reconnecting…"));
  }
  function renderResult(data) {
    const reels = $("reels"); reels.innerHTML = "";
    for (let col = 0; col < 5; col++) {
      const column = document.createElement("div"); column.className = "reel-column";
      for (let row = 0; row < 3; row++) {
        const id = data.grid[row][col];
        const cell = document.createElement("div"); cell.className = "symbol";
        cell.textContent = icons[id] || "✦"; cell.title = labels[id] || id;
        if (data.wins.some(w => w.count > col && PAYLINE_ROWS[w.line - 1][col] === row)) cell.classList.add("win");
        column.appendChild(cell);
      }
      reels.appendChild(column);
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
    send({ type: "spin", bet });
  }
  $("spin").addEventListener("click", spin);
  document.addEventListener("keydown", e => { if (e.code === "Space" && !["INPUT","BUTTON"].includes(document.activeElement.tagName)) { e.preventDefault(); spin(); } });
  $("betDown").addEventListener("click", () => { bet = Math.max(10, bet - 10); update(); });
  $("betUp").addEventListener("click", () => { bet = Math.min(500, bet + 10); update(); });
  $("reset").addEventListener("click", () => { send({ type: "reset" }); status("Your virtual demo balance has been reset."); });
  update(); connect();
})();