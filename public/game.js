(() => {
  const icons = { zeus:"⚡", poseidon:"🔱", athena:"🦉", pegasus:"🪽", helmet:"🏛️", lyre:"🎼", grape:"🍇", wild:"🔥", scatter:"✨" };
  const labels = { zeus:"Zeus", poseidon:"Poseidon", athena:"Athena", pegasus:"Pegasus", helmet:"Golden Helmet", lyre:"Lyre", grape:"Ambrosia", wild:"Phoenix Wild", scatter:"Temple Scatter" };
  const $ = id => document.getElementById(id);
  let socket, connected = false, bet = 100, credits = 10000, rounds = 0, spinning = false, reconnectTimer, spinInterval, audioContext, soundEnabled = false;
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
        const cell = document.createElement("div");
        const winning = data.wins.some(w => w.count > col && PAYLINE_ROWS[w.line - 1][col] === row);
        cell.className = "symbol symbol-" + id + (winning ? " win" : "");
        cell.style.setProperty("--reel-delay", (col * 115 + row * 35) + "ms");
        cell.title = labels[id] || id;
        cell.innerHTML = '<span class="symbol-aura"></span><span class="symbol-glyph">' + (icons[id] || "✦") + '</span><span class="symbol-name">' + (labels[id] || id) + '</span>';
        column.appendChild(cell);
      }
      reels.appendChild(column);
    }
    clearInterval(spinInterval); $("reels").classList.remove("spinning");
    credits = data.credits; rounds = data.spins; $("freeSpins").textContent = data.freeSpins; update();
    let message = data.payout > 0 ? "✦ YOU WON " + data.payout.toLocaleString() + " VIRTUAL CREDITS! ✦" : "The gods are silent this time. Try again!";
    if (data.freeSpinsAwarded) message += " " + data.freeSpinsAwarded + " FREE SPINS AWARDED!";
    if (data.usedFreeSpin) message = "FREE SPIN · " + message;
    status(message);
    if (data.payout > 0) celebrate(data.payout);
    spinning = false; $("spin").disabled = !connected;
  }
  function celebrate(amount) {
    const frame = $("reels").closest(".reel-frame");
    frame.classList.remove("celebrate"); void frame.offsetWidth; frame.classList.add("celebrate");
    const layer = document.createElement("div"); layer.className = "spark-burst";
    for (let i = 0; i < 26; i++) {
      const spark = document.createElement("i");
      spark.style.setProperty("--angle", (i * 13.846) + "deg");
      spark.style.setProperty("--distance", (55 + (i % 5) * 19) + "px");
      spark.style.setProperty("--spark-delay", (i % 6) * 28 + "ms");
      layer.appendChild(spark);
    }
    frame.appendChild(layer); setTimeout(() => layer.remove(), 1250);
  }
  const PAYLINE_ROWS = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[0,2,2,2,0],[2,0,0,0,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,1,0,2]];
  function spin() {
    if (!connected || spinning) return;
    spinning = true; $("spin").disabled = true; status("The reels are turning…");
    $("reels").classList.add("spinning"); spinInterval = setInterval(() => playTone(150 + Math.random() * 90, .035, "triangle"), 130);
    send({ type: "spin", bet });
  }
  function playTone(frequency,duration,type="sine"){if(!soundEnabled)return;try{audioContext=audioContext||new(window.AudioContext||window.webkitAudioContext)();const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type=type;osc.frequency.value=frequency;gain.gain.setValueAtTime(.025,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+duration)}catch{}}
  function playWin(){[523,659,784].forEach((n,i)=>setTimeout(()=>playTone(n,.2),i*110))}
  function celebrate(){const frame=$("reelFrame");if(!frame)return;frame.classList.remove("celebrate");void frame.offsetWidth;frame.classList.add("celebrate");const layer=document.createElement("div");layer.className="spark-burst";for(let i=0;i<38;i++){const s=document.createElement("i");s.style.setProperty("--angle",i*9.47+"deg");s.style.setProperty("--distance",55+(i%6)*20+"px");s.style.setProperty("--spark-delay",i%7*25+"ms");layer.appendChild(s)}frame.appendChild(layer);setTimeout(()=>layer.remove(),1300)}
  $("soundToggle").addEventListener("click",()=>{soundEnabled=!soundEnabled;$("soundToggle").textContent=soundEnabled?"♫ SOUND ON":"♫ SOUND OFF";$("soundToggle").setAttribute("aria-pressed",String(soundEnabled));playTone(520,.12)});
  $("spin").addEventListener("click", spin);
  document.addEventListener("keydown", e => { if (e.code === "Space" && !["INPUT","BUTTON"].includes(document.activeElement.tagName)) { e.preventDefault(); spin(); } });
  $("betDown").addEventListener("click", () => { bet = Math.max(10, bet - 10); update(); });
  $("betUp").addEventListener("click", () => { bet = Math.min(500, bet + 10); update(); });
  $("reset").addEventListener("click", () => { send({ type: "reset" }); status("Your virtual demo balance has been reset."); });
  update(); connect();
})();