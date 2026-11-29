/* =====================================================================
   DARLINGS – mini game «Dough Vincis Meisterwerk»
   Mix a colour, aim like a slingshot, throw paint at the wall.
   Every circle wants exactly its own colour. After 60 seconds the
   picture is revealed, finished or not.

   Things you can safely change are at the top: the time, the colours
   and the pictures.
   ===================================================================== */
(function () {
  "use strict";

  var SECONDS = 60;

  /* Paint pots. Two pots mixed give a new colour (see MIXES). */
  var POTS = {
    R: { name: "Rot", hex: "#E53B2E" },
    Y: { name: "Gelb", hex: "#F7C52B" },
    B: { name: "Blau", hex: "#2F6FDE" },
    W: { name: "Weiss", hex: "#FFFFFF" }
  };
  /* The key is the two pot letters in the order B, R, W, Y (alphabetical). */
  var MIXES = {
    RY: { name: "Orange", hex: "#F28A1E" },
    BY: { name: "Grün", hex: "#3FA64B" },
    BR: { name: "Violett", hex: "#8A4BC9" },
    RW: { name: "Rosa", hex: "#F59AB5" },
    BW: { name: "Hellblau", hex: "#8CC4F2" },
    WY: { name: "Hellgelb", hex: "#FBE79A" }
  };

  /* The pictures. Each spot: x, y (middle), r (size), c (colour it wants).
     The wall is 800 wide and 430 high. One picture is picked by chance. */
  var PICTURES = [
    { title: "«Blume im Sonnenschein»", spots: [
      { x: 400, y: 200, r: 42, c: "RY" },
      { x: 400, y: 112, r: 40, c: "RW" },
      { x: 488, y: 200, r: 40, c: "BR" },
      { x: 400, y: 288, r: 40, c: "RW" },
      { x: 312, y: 200, r: 40, c: "BR" },
      { x: 400, y: 378, r: 42, c: "BY" },
      { x: 690, y: 78, r: 50, c: "Y" },
      { x: 140, y: 345, r: 52, c: "B" },
      { x: 650, y: 330, r: 42, c: "R" }
    ] },
    { title: "«Fisch im Teich»", spots: [
      { x: 390, y: 215, r: 72, c: "RY" },
      { x: 262, y: 215, r: 44, c: "R" },
      { x: 545, y: 110, r: 38, c: "BW" },
      { x: 625, y: 60, r: 36, c: "BW" },
      { x: 140, y: 350, r: 52, c: "B" },
      { x: 660, y: 355, r: 48, c: "BY" },
      { x: 130, y: 88, r: 46, c: "Y" },
      { x: 510, y: 372, r: 42, c: "RW" },
      { x: 300, y: 372, r: 40, c: "BR" }
    ] },
    { title: "«Regenbogen über Zürich»", spots: [
      { x: 170, y: 300, r: 42, c: "R" },
      { x: 235, y: 185, r: 42, c: "RY" },
      { x: 345, y: 115, r: 42, c: "Y" },
      { x: 465, y: 115, r: 42, c: "BY" },
      { x: 570, y: 185, r: 42, c: "B" },
      { x: 635, y: 300, r: 42, c: "BR" },
      { x: 90, y: 90, r: 46, c: "BW" },
      { x: 715, y: 85, r: 46, c: "BW" },
      { x: 400, y: 320, r: 50, c: "RW" }
    ] }
  ];

  /* ---------- fixed sizes (the canvas is drawn 800 x 600, shown at any size) ---------- */
  var W = 800, H = 600, WALL = 430;
  var HAND = { x: 400, y: 478 };      // where the paint leaves Dough Vinci's hand
  var REACH = 640;                    // how far the hardest throw flies
  var PULL = 230;                     // how far you drag for the hardest throw
  var PREVIEW = 0.42;                 // how much of the flight the dotted line shows
  var FLIGHT = 430;                   // milliseconds in the air

  function $(id) { return document.getElementById(id); }

  var canvas = $("wand");
  var ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;

  var vinci = new Image();
  vinci.src = "../images/run/dough-vinci-turn-3.svg";   // seen from behind, facing the wall

  var phase = "start";                // start | play | reveal
  var picture = null;
  var spots = [];                     // the picture's spots, plus "done"
  var splats = [];                    // every blob that landed: { x, y, r, hex, seed }
  var pot = [];                       // letters in the mixing pot, at most two
  var aim = { angle: -Math.PI / 2, power: 0.55 };
  var drag = null;                    // { x, y } where the pull started
  var blob = null;                    // paint in the air: { from, to, hex, key, t0 }
  var endsAt = 0, misses = 0, lastShown = -1;

  /* ---------- colours ---------- */

  function potKey() { return pot.slice().sort().join(""); }
  function colourOf(key) { return POTS[key] || MIXES[key] || null; }

  function showPot() {
    var colour = colourOf(potKey());
    var swatch = $("topf-farbe");
    swatch.style.backgroundColor = colour ? colour.hex : "";
    swatch.classList.toggle("is-voll", !!colour);
    $("topf-name").textContent = colour ? colour.name : "leer";
    Array.prototype.forEach.call(document.querySelectorAll(".eimer"), function (b) {
      var inside = pot.indexOf(b.getAttribute("data-farbe")) !== -1;
      b.classList.toggle("is-drin", inside);
      b.setAttribute("aria-pressed", inside ? "true" : "false");
    });
  }

  function addToPot(letter) {
    if (pot.indexOf(letter) !== -1) return;          // already in
    if (pot.length >= 2) pot = [];                   // a full pot starts fresh
    pot.push(letter);
    showPot();
    var colour = colourOf(potKey());
    say(pot.length === 2 ? "Gemischt: " + colour.name + "!" : colour.name + " ist im Topf.");
  }

  function say(text) { $("meldung").textContent = text; }

  /* ---------- drawing helpers ---------- */

  /* A number between 0 and 1 that is always the same for the same seed. */
  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  /* A wobbly paint blob with a few drops around it. */
  function drawSplat(c, x, y, r, hex, seed) {
    var i, a, rr;
    c.fillStyle = hex;
    c.strokeStyle = "rgba(58,29,18,0.55)";
    c.lineWidth = 2;
    c.beginPath();
    for (i = 0; i <= 14; i++) {
      a = (i % 14) / 14 * Math.PI * 2;
      rr = r * (0.82 + 0.3 * rnd(seed + (i % 14) * 3.3));
      if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fill(); c.stroke();
    for (i = 0; i < 6; i++) {
      a = rnd(seed + i * 7.7) * Math.PI * 2;
      rr = r * (1.15 + 0.5 * rnd(seed + i * 1.9));
      c.beginPath();
      c.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (0.07 + 0.1 * rnd(seed + i)), 0, Math.PI * 2);
      c.fill(); c.stroke();
    }
    // a drip running down
    var dx = x + (rnd(seed + 5) - 0.5) * r;
    c.beginPath();
    c.moveTo(dx - r * 0.09, y + r * 0.5);
    c.lineTo(dx - r * 0.07, y + r * (1.2 + 0.5 * rnd(seed + 9)));
    c.arc(dx, y + r * (1.2 + 0.5 * rnd(seed + 9)), r * 0.08, Math.PI, 0, true);
    c.lineTo(dx + r * 0.09, y + r * 0.5);
    c.fill();
  }

  function drawWall(c, final) {
    var i, s;
    // plaster and a few brick lines
    c.fillStyle = "#F4EBDD"; c.fillRect(0, 0, W, WALL);
    c.strokeStyle = "rgba(58,29,18,0.07)"; c.lineWidth = 2;
    for (i = 1; i < 7; i++) {
      c.beginPath(); c.moveTo(0, i * 62); c.lineTo(W, i * 62); c.stroke();
    }
    for (i = 0; i < 40; i++) {
      var bx = (i % 8) * 100 + (Math.floor(i / 8) % 2 ? 50 : 0), by = Math.floor(i / 8) * 62;
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by + 62); c.stroke();
    }

    // blobs that missed, or had the wrong colour
    for (i = 0; i < splats.length; i++) {
      s = splats[i];
      if (s.y < WALL + 30) drawSplat(c, s.x, s.y, s.r, s.hex, s.seed);
    }

    // the picture's spots
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      var hex = colourOf(s.c).hex;
      if (s.done) {
        drawSplat(c, s.x, s.y, s.r * 1.02, hex, i * 13.7 + 2);
      } else {
        c.save();
        c.setLineDash(final ? [3, 7] : [9, 7]);
        c.lineWidth = final ? 2 : 3.5;
        c.strokeStyle = final ? "rgba(58,29,18,0.35)" : "#3A1D12";
        c.fillStyle = final ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.55)";
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
        if (!final) {                                 // the little dot shows the colour this spot wants
          c.fillStyle = hex; c.strokeStyle = "#3A1D12"; c.lineWidth = 2.5;
          c.beginPath(); c.arc(s.x, s.y, 13, 0, Math.PI * 2); c.fill(); c.stroke();
        }
      }
    }
  }

  function landing() {
    var d = aim.power * REACH;
    return { x: HAND.x + Math.cos(aim.angle) * d, y: HAND.y + Math.sin(aim.angle) * d };
  }

  function draw(now) {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawWall(ctx, false);

    // floor
    ctx.fillStyle = "#C9B79C"; ctx.fillRect(0, WALL, W, H - WALL);
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, WALL - 2, W, 4);
    for (var i = 0; i < splats.length; i++) {
      if (splats[i].y >= WALL + 30) drawSplat(ctx, splats[i].x, splats[i].y, splats[i].r * 0.8, splats[i].hex, splats[i].seed);
    }

    var colour = colourOf(potKey());

    // aim line: only the first part of the flight, the rest is up to you
    if (phase === "play") {
      var to = landing();
      ctx.save();
      ctx.setLineDash([4, 12]); ctx.lineCap = "round"; ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(58,29,18,0.75)";
      ctx.beginPath(); ctx.moveTo(HAND.x, HAND.y);
      ctx.lineTo(HAND.x + (to.x - HAND.x) * PREVIEW, HAND.y + (to.y - HAND.y) * PREVIEW);
      ctx.stroke();
      ctx.restore();

      // strength bar
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.rect(30, 470, 26, 110); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F2B632"; ctx.fillRect(32, 578 - 106 * aim.power, 22, 106 * aim.power);
      ctx.fillStyle = "#3A1D12"; ctx.font = "700 15px Andika, Verdana, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Kraft", 43, 462);
    }

    // Dough Vinci, seen from behind
    if (vinci.complete && vinci.naturalWidth) ctx.drawImage(vinci, HAND.x - 62, 468, 124, 124 * vinci.naturalHeight / vinci.naturalWidth);

    // the blob in his hand
    if (phase === "play" && !blob) {
      ctx.fillStyle = colour ? colour.hex : "#FFF6E1";
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      if (!colour) ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(HAND.x, HAND.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
    }

    // the blob in the air
    if (blob) {
      var t = Math.min(1, (now - blob.t0) / FLIGHT);
      var x = blob.from.x + (blob.to.x - blob.from.x) * t;
      var y = blob.from.y + (blob.to.y - blob.from.y) * t - Math.sin(t * Math.PI) * 46;
      ctx.fillStyle = blob.hex; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 15 - 5 * t, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (t >= 1) land();
    }
  }

  /* ---------- the game ---------- */

  function hits() { return spots.filter(function (s) { return s.done; }).length; }

  function showScore() { $("treffer").textContent = hits() + " / " + spots.length; }

  function throwBlob(now) {
    if (phase !== "play" || blob) return;
    var colour = colourOf(potKey());
    if (!colour) { say("Dein Topf ist leer. Tippe zuerst auf eine Farbe!"); return; }
    if (aim.power < 0.06) return;
    blob = { from: { x: HAND.x, y: HAND.y }, to: landing(), hex: colour.hex, key: potKey(), t0: now };
  }

  function land() {
    var b = blob, i, s, target = null;
    blob = null;
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      if (!s.done && Math.hypot(b.to.x - s.x, b.to.y - s.y) <= s.r) { target = s; break; }
    }
    if (target && target.c === b.key) {
      target.done = true;
      showScore();
      say(hits() === spots.length ? "Alle getroffen!" : "Treffer! Weiter so.");
      if (hits() === spots.length) window.setTimeout(reveal, 700);
      return;
    }
    misses++;
    if (b.to.x > -20 && b.to.x < W + 20 && b.to.y > -20) {
      splats.push({ x: b.to.x, y: b.to.y, r: 24, hex: b.hex, seed: splats.length * 9.1 + 4 });
    }
    if (target) say("Fast! Dieser Kreis will " + colourOf(target.c).name + ".");
    else say("Daneben! Ziel nochmal.");
  }

  function start() {
    picture = PICTURES[Math.floor(Math.random() * PICTURES.length)];
    spots = picture.spots.map(function (s) { return { x: s.x, y: s.y, r: s.r, c: s.c, done: false }; });
    splats = []; pot = []; blob = null; drag = null; misses = 0; lastShown = -1;
    aim = { angle: -Math.PI / 2, power: 0.55 };
    showPot(); showScore();
    $("start").hidden = true;
    $("ende").hidden = true;
    $("zeit").parentNode.classList.remove("is-knapp");
    say("Misch eine Farbe und wirf!");
    phase = "play";
    endsAt = performance.now() + SECONDS * 1000;
    canvas.focus({ preventScroll: true });
  }

  function reveal() {
    if (phase !== "play") return;
    phase = "reveal";
    blob = null; drag = null;
    var done = hits(), all = spots.length;

    var out = $("bild").getContext("2d");
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.clearRect(0, 0, W, WALL);
    drawWall(out, true);

    $("ende-titel").textContent = done === all ? "Tadaa! Fertig!" : "Tadaa! Die Zeit ist um!";
    $("ende-name").textContent = picture.title + " von Dough Vinci";
    $("ende-text").textContent = done === all
      ? "Ein echtes Meisterwerk! Dough Vinci ruft: «Alle anderen Bilder hängen am falschen Ort!»"
      : done >= all / 2
        ? "Nicht ganz fertig, aber Dough Vinci sagt: «Das ist Kunst. Das muss so!»"
        : "Sehr moderne Kunst! Dough Vinci findet: «Genau so habe ich es geplant.»";
    $("ende-punkte").textContent = done + " von " + all + " Kreisen getroffen, " +
      misses + " " + (misses === 1 ? "Klecks" : "Kleckse") + " daneben.";
    $("ende").hidden = false;
    $("ende-titel").focus({ preventScroll: true });
    say("Das Bild ist enthüllt.");
  }

  function tick(now) {
    if (phase === "play") {
      var left = Math.max(0, Math.ceil((endsAt - now) / 1000));
      if (left !== lastShown) {
        lastShown = left;
        $("zeit").textContent = String(left);
        $("zeit").parentNode.classList.toggle("is-knapp", left <= 10);
      }
      if (now >= endsAt) reveal();
    }
    draw(now);
    window.requestAnimationFrame(tick);
  }

  /* ---------- controls ---------- */

  function point(event) {
    var box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
  }

  /* Pulling back like a slingshot: the paint flies the opposite way. */
  function pull(event) {
    var p = point(event);
    var dx = drag.x - p.x, dy = drag.y - p.y;
    var length = Math.hypot(dx, dy);
    if (length < 4) return;
    var angle = Math.atan2(dy, dx);
    if (angle > 0) angle = dx >= 0 ? -0.08 : -Math.PI + 0.08;   // never downwards
    aim.angle = Math.max(-Math.PI + 0.08, Math.min(-0.08, angle));
    aim.power = Math.min(1, length / PULL);
  }

  canvas.addEventListener("pointerdown", function (event) {
    if (phase !== "play") return;
    event.preventDefault();
    drag = point(event);
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", function (event) {
    if (drag && phase === "play") pull(event);
  });
  function release(event) {
    if (!drag) return;
    var moved = Math.hypot(drag.x - point(event).x, drag.y - point(event).y);
    drag = null;
    if (moved >= 12) throwBlob(performance.now());
    else if (phase === "play") say("Ziehe nach hinten wie bei einer Schleuder und lass dann los.");
  }
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", function () { drag = null; });

  canvas.addEventListener("keydown", function (event) {
    if (phase !== "play") return;
    var key = event.key;
    if (key === "ArrowLeft") aim.angle = Math.max(-Math.PI + 0.08, aim.angle - 0.03);
    else if (key === "ArrowRight") aim.angle = Math.min(-0.08, aim.angle + 0.03);
    else if (key === "ArrowUp") aim.power = Math.min(1, aim.power + 0.02);
    else if (key === "ArrowDown") aim.power = Math.max(0.08, aim.power - 0.02);
    else if (key === " " || key === "Enter") throwBlob(performance.now());
    else return;
    event.preventDefault();
  });

  document.addEventListener("click", function (event) {
    var bucket = event.target.closest(".eimer");
    if (bucket) { addToPot(bucket.getAttribute("data-farbe")); return; }
    if (event.target.closest("#topf-leeren")) { pot = []; showPot(); say("Der Topf ist leer."); return; }
    if (event.target.closest("#los") || event.target.closest("#nochmal")) start();
  });

  // number keys 1-4 pick the pots, for players on a keyboard
  document.addEventListener("keydown", function (event) {
    var letter = { "1": "R", "2": "Y", "3": "B", "4": "W" }[event.key];
    if (letter && phase === "play") addToPot(letter);
  });

  // a first picture behind the start panel, so the wall is not empty
  picture = PICTURES[0];
  spots = picture.spots.map(function (s) { return { x: s.x, y: s.y, r: s.r, c: s.c, done: false }; });
  showPot(); showScore();
  window.requestAnimationFrame(tick);
})();
