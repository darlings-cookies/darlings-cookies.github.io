/* =====================================================================
   DARLINGS – mini game «Choc Noir – Auf frischer Tat»

   The same night in the museum, seen from Choc Noir's side. Dough Vinci
   is somewhere in the building, painting over a famous picture. Choc Noir
   follows him through five halls, each with its own little puzzle:

     1. Bunte Fussspuren numbered prints flash up one by one; remember the colours in order
     2. Der Irrgarten    see the maze once, then find the way out by torchlight
     3. Der Türcode      three notes give the three numbers of a door code
     4. Wohin geht er?   combine the clues: which of six paintings is he at?
     5. Anschleichen     hold the space bar to sneak, let go when he spins round

   All the while Dough Vinci's masterpiece gets closer to being finished
   (that is the clock). Every mistake costs a few seconds. Catch him
   before it reaches 100 %.

   Things you can safely change are at the top.
   ===================================================================== */
(function () {
  "use strict";

  var SECONDS = 300;                 // how long Dough Vinci needs for his masterpiece
  var PENALTY = 6;                   // seconds lost with every mistake
  /* For trying things out: choc-noir.html?zeit=60 plays with 60 seconds (20 to 900),
     and choc-noir.html?saal=4 starts in hall 4 (1 to 5). */
  var wish = Number((/[?&]zeit=(\d+)/.exec(window.location.search) || [])[1]);
  if (wish >= 20 && wish <= 900) SECONDS = wish;
  var firstRoom = Number((/[?&]saal=(\d+)/.exec(window.location.search) || [])[1]);
  firstRoom = firstRoom >= 1 && firstRoom <= 5 ? firstRoom - 1 : 0;

  /* The colours of the footprints (keys 1 to 4). */
  var PRINTS = [
    { name: "Rot", hex: "#E53B2E" },
    { name: "Gelb", hex: "#F7C52B" },
    { name: "Blau", hex: "#2F6FDE" },
    { name: "Grün", hex: "#3FA64B" }
  ];
  /* Hall 1, round by round: n = how many footprints, mixed = they show up in a jumbled
     order and have to be sorted by their numbers in the head. */
  var ROUNDS = [
    { n: 3, mixed: false }, { n: 4, mixed: false },
    { n: 3, mixed: true }, { n: 4, mixed: true }, { n: 5, mixed: true }
  ];
  var PRINT_TIME = 950;              // hall 1: milliseconds each footprint is visible
  var PEEK_TIME = 3000;              // hall 2: how long the plan is shown when asked for again

  /* The paintings. Six of them hang in hall 4 every game. face = a face can clearly be seen
     (used for clues), gogh = painted by Vincent van Gogh. */
  var PAINTINGS = [
    { title: "Mona Lisa", artist: "Leonardo da Vinci", file: "mona-lisa.webp", face: true },
    { title: "Sternennacht", artist: "Vincent van Gogh", file: "sternennacht.webp", face: false, gogh: true },
    { title: "Der Schrei", artist: "Edvard Munch", file: "der-schrei.webp", face: true },
    { title: "Die grosse Welle", artist: "Katsushika Hokusai", file: "die-welle.webp", face: false },
    { title: "Mädchen mit dem Perlenohrring", artist: "Jan Vermeer", file: "perle.webp", face: true },
    { title: "Sonnenblumen", artist: "Vincent van Gogh", file: "sonnenblumen.webp", face: false, gogh: true },
    { title: "American Gothic", artist: "Grant Wood", file: "gothic.webp", face: true },
    { title: "Das Schlafzimmer", artist: "Vincent van Gogh", file: "zimmer.webp", face: false, gogh: true },
    { title: "Der Turmbau zu Babel", artist: "Pieter Bruegel", file: "babel.webp", face: false },
    { title: "Die Nachtwache", artist: "Rembrandt", file: "nachtwache.webp", face: true },
    { title: "Der Wanderer über dem Nebelmeer", artist: "Caspar David Friedrich", file: "wanderer.webp", face: false },
    { title: "Seerosen", artist: "Claude Monet", file: "seerosen.webp", face: false }
  ];

  /* What is shown before each hall: the title and how it is played. */
  var ROOMS = [
    { name: "prints", title: "Saal 1: Bunte Fussspuren",
      lines: ["Die Abdrücke blitzen einzeln auf, jeder mit einer", "Zahl: Das ist die Reihenfolge! Später kommen", "die Zahlen durcheinander. Danach gibst du die", "Farben der Reihe nach an: mit ← → den Farbtopf", "wählen, dann Leertaste (oder antippen)."],
      tip: "Farben merken und nach den Zahlen ordnen. Dann der Reihe nach: mit <kbd>←</kbd> <kbd>→</kbd> den Farbtopf wählen und die <kbd>Leertaste</kbd> drücken (oder antippen)." },
    { name: "maze", title: "Saal 2: Der Irrgarten",
      lines: ["Zuerst siehst du den ganzen Weg, vom Ausgang", "oben bis zu Choc Noir unten. Merk ihn dir gut!", "Dann geht das Licht aus und nur die Taschenlampe", "leuchtet. Laufen: Pfeiltasten ← ↑ → ↓ halten", "(oder in die Richtung tippen und halten)."],
      tip: "Laufen mit den Pfeiltasten <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> (oder dorthin tippen und halten). Die <kbd>Leertaste</kbd> zeigt den Plan nochmal, kostet aber " + PENALTY + " Sekunden." },
    { name: "code", title: "Saal 3: Der Türcode",
      lines: ["Die Tür ist verschlossen!", "Drei Zettel verraten dir die drei Zahlen.", "Mit den Pfeiltasten zu einer Zahl gehen und die", "Leertaste drücken (oder die Zahl antippen)."],
      tip: "Drei Zettel, drei Zahlen. Mit den Pfeiltasten <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> zu einer Zahl gehen, <kbd>Leertaste</kbd> drückt sie (oder antippen). <kbd>⌫</kbd> löscht." },
    { name: "guess", title: "Saal 4: Wohin geht er?",
      lines: ["Sechs Bilder, aber nur bei einem ist er.", "Kein Hinweis reicht allein: Du musst sie", "alle zusammen betrachten und kombinieren.", "Mit ← → zum richtigen Bild gehen und die", "Leertaste drücken (oder das Bild antippen)."],
      tip: "Kombiniere alle Hinweise: Nur ein Bild passt zu allen. Mit <kbd>←</kbd> <kbd>→</kbd> hingehen und die <kbd>Leertaste</kbd> drücken (oder antippen). Raten kostet Zeit!" },
    { name: "sneak", title: "Saal 5: Anschleichen!",
      lines: ["Leertaste GEDRÜCKT HALTEN: Choc Noir schleicht.", "Dough Vinci zappelt beim Malen herum.", "Das ist noch harmlos, aber Achtung: Danach", "dreht er sich manchmal blitzschnell um!", "Dann sofort LOSLASSEN."],
      tip: "<kbd>Leertaste</kbd> <strong>gedrückt halten</strong> zum Schleichen (oder auf das Bild drücken und halten). Zappelt er, wird es gefährlich: Dreht er sich um, sofort <strong>loslassen</strong>!" }
  ];

  /* ---------- fixed sizes (drawn 800 x 600, shown at any size) ---------- */
  var W = 800, H = 600;
  function $(id) { return document.getElementById(id); }
  var canvas = $("wand");
  var ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;

  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  var noirFront = picture("../images/spiel/choc-noir-vorn.webp");
  var noirSide = picture("../images/spiel/choc-noir-seite.webp");
  var vinciSide = picture("../images/spiel/dough-vinci-seite.webp");
  var vinciBack = picture("../images/run/dough-vinci-turn-3.svg");
  var vinciHalf = picture("../images/run/dough-vinci-turn-2.svg");
  var lineup = [0, 1, 2, 3, 4, 5];   // the six paintings of this game (places in PAINTINGS)

  /* ---------- state ---------- */
  var phase = "start";               // start | card | play | cut | won | lost
  var room = 0;                      // which hall (0 to 4)
  var used = 0;                      // milliseconds of Dough Vinci's painting time that are gone
  var mistakes = 0;
  var lastTime = 0, lastShown = -1;
  var cut = null;                    // a little film scene: { name, t0, dur, next }
  var flash = 0;                     // when the last mistake happened (the picture shakes)
  var target = 0;                    // the painting Dough Vinci is at (hall 4 and 5)
  var holding = false;               // space bar or finger held down (hall 5)
  var st = {};                       // everything the current hall needs

  function say(text) { $("meldung").textContent = text; $("glas-text").textContent = text; }
  function progress() { return Math.min(1, used / (SECONDS * 1000)); }
  function rand(n) { return Math.floor(Math.random() * n); }
  function shuffle(list) {
    for (var i = list.length - 1; i > 0; i--) { var j = rand(i + 1), t = list[i]; list[i] = list[j]; list[j] = t; }
    return list;
  }

  /* ---------- drawing helpers ---------- */

  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function part(p, from, to) { return Math.max(0, Math.min(1, (p - from) / (to - from))); }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawSplat(c, x, y, r, hex, seed) {
    var i, a, rr;
    c.fillStyle = hex; c.strokeStyle = "rgba(58,29,18,0.6)"; c.lineWidth = 2;
    c.beginPath();
    for (i = 0; i <= 14; i++) {
      a = (i % 14) / 14 * Math.PI * 2;
      rr = r * (0.84 + 0.3 * rnd(seed + (i % 14) * 3.3));
      if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fill(); c.stroke();
    for (i = 0; i < 5; i++) {
      a = rnd(seed + i * 7.7) * Math.PI * 2;
      rr = r * (1.15 + 0.5 * rnd(seed + i * 1.9));
      c.beginPath(); c.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (0.07 + 0.1 * rnd(seed + i)), 0, Math.PI * 2);
      c.fill(); c.stroke();
    }
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); c.fill();
  }

  /* The wall: red like the picture gallery, or teal like the side halls. */
  function drawWall(floorY, teal) {
    var g = ctx.createLinearGradient(0, 0, 0, floorY);
    if (teal) { g.addColorStop(0, "#12363F"); g.addColorStop(1, "#2B6672"); }
    else { g.addColorStop(0, "#5E1F2B"); g.addColorStop(1, "#8A3340"); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, floorY);
    ctx.strokeStyle = teal ? "rgba(255,255,255,0.05)" : "rgba(255,220,160,0.07)"; ctx.lineWidth = 14;
    for (var x = 30; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floorY); ctx.stroke(); }
  }

  function drawFloor(floorY) {
    var g = ctx.createLinearGradient(0, floorY, 0, H);
    g.addColorStop(0, "#A8743F"); g.addColorStop(1, "#C99257");
    ctx.fillStyle = g; ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = "rgba(58,29,18,0.22)"; ctx.lineWidth = 2;
    for (var y = floorY + 26; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (var i = -2; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 110, floorY); ctx.lineTo(i * 110 - 40, H); ctx.stroke(); }
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, floorY - 10, W, 10);
    ctx.fillStyle = "#E7C98A"; ctx.fillRect(0, floorY - 8, W, 3);
  }

  function drawFrame(x, y, w, h, t) {
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - t - 3, y - t - 3, w + 2 * t + 6, h + 2 * t + 6, 6); ctx.fill();
    var g = ctx.createLinearGradient(x - t, y - t, x + w + t, y + h + t);
    g.addColorStop(0, "#F6D774"); g.addColorStop(0.5, "#D9A22B"); g.addColorStop(1, "#F2C24A");
    ctx.fillStyle = g; roundRect(ctx, x - t, y - t, w + 2 * t, h + 2 * t, 4); ctx.fill();
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  }

  function label(text, x, y, size, colour, display, align) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = colour; ctx.fillText(text, x, y);
  }

  /* Text that breaks into lines by itself. Returns the y after the last line. */
  function wrap(text, x, y, maxWidth, lineHeight, size, colour) {
    ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = colour;
    var words = text.split(" "), line = "", i;
    for (i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y); y += lineHeight; line = words[i]; }
      else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lineHeight; }
    return y;
  }

  function bubble(text, x, y, size, fill) {
    ctx.font = "400 " + (size || 18) + "px 'Bagel Fat One', sans-serif";
    var w = ctx.measureText(text).width + 30, h = (size || 18) + 22;
    x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, h / 2 + 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 12, y + h / 2); ctx.lineTo(x, y + h / 2 + 16); ctx.lineTo(x + 12, y + h / 2); ctx.fill();
    ctx.fillStyle = fill || "#FFFFFF"; roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 8, y + h / 2 - 2); ctx.lineTo(x, y + h / 2 + 10); ctx.lineTo(x + 8, y + h / 2 - 2); ctx.fill();
    ctx.fillStyle = "#3A1D12"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 1);
  }

  function shadow(x, y, r) {
    ctx.fillStyle = "rgba(20,8,10,0.3)";
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  /* A character from the side. The pictures look to the right; dir = -1 turns them round.
     step = walking position (any number makes him bob), 0 stands still. */
  function drawSide(img, x, y, size, dir, step) {
    if (!ready(img)) return;
    var w = size * img.naturalWidth / img.naturalHeight;
    shadow(x, y, size * 0.26);
    ctx.save();
    ctx.translate(x, y - (step ? Math.abs(Math.sin(step)) * size * 0.07 : 0));
    ctx.rotate(step ? Math.sin(step) * 0.06 * dir : 0);
    ctx.scale(dir, 1);
    ctx.drawImage(img, -w * 0.5, -size, w, size);
    ctx.restore();
  }
  /* A character seen from the front or from behind, standing on y. */
  function drawStanding(img, x, y, size, hop, tilt) {
    if (!ready(img)) return;
    var w = size * img.naturalWidth / img.naturalHeight;
    shadow(x, y, size * 0.3);
    ctx.save(); ctx.translate(x, y - (hop || 0)); ctx.rotate(tilt || 0);
    ctx.drawImage(img, -w / 2, -size, w, size); ctx.restore();
  }

  /* A shoe print: sole and heel. */
  function drawPrint(x, y, size, hex, left, ghost) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(left ? -0.25 : 0.25);
    ctx.fillStyle = hex; ctx.strokeStyle = "rgba(58,29,18,0.75)"; ctx.lineWidth = 2.5;
    if (ghost) { ctx.fillStyle = "rgba(255,246,225,0.25)"; ctx.setLineDash([5, 5]); }
    ctx.beginPath(); ctx.ellipse(0, -size * 0.28, size * 0.42, size * 0.62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, size * 0.62, size * 0.3, size * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    if (!ghost) {
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
      for (var i = -2; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-size * 0.25, -size * 0.3 + i * size * 0.2); ctx.lineTo(size * 0.25, -size * 0.3 + i * size * 0.2); ctx.stroke(); }
    }
    ctx.restore();
  }

  /* A paper note pinned to the wall. */
  function drawNote(x, y, w, h, head, text, tilt) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt || 0);
    ctx.fillStyle = "rgba(20,8,10,0.35)"; roundRect(ctx, -w / 2 + 4, -h / 2 + 5, w, h, 6); ctx.fill();
    ctx.fillStyle = "#FFF6D8"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
    roundRect(ctx, -w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#C8392D"; ctx.beginPath(); ctx.arc(0, -h / 2 + 3, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    label(head, -w / 2 + 14, -h / 2 + 24, 15, "#C8392D", true, "left");
    wrap(text, -w / 2 + 14, -h / 2 + 48, w - 26, 20, 15, "#3A1D12");
    ctx.restore();
  }

  /* A painting with Dough Vinci's blobs on it. amount = 0 to 1. */
  function drawMasterpiece(x, y, w, h, amount) {
    var p = PAINTINGS[target], n = Math.round(amount * 14), i;
    if (ready(p.img)) ctx.drawImage(p.img, x, y, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    var colours = ["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B", "#F59AB5", "#F28A1E", "#8A4BC9", "#8CC4F2"];
    for (i = 0; i < n; i++) {
      drawSplat(ctx, x + (0.1 + 0.8 * rnd(i * 3.7 + 1)) * w, y + (0.12 + 0.76 * rnd(i * 5.3 + 2)) * h, h * (0.07 + 0.06 * rnd(i + 9)), colours[i % colours.length], i * 11.3);
    }
    ctx.restore();
  }

  /* ---------- music: the same sneaking tune, louder and faster as the masterpiece grows ---------- */
  var music = (function () {
    var ac = null, master = null, playing = false, next = 0, step = 0;
    var BASS = [110, 0, 110, 0, 130.81, 0, 123.47, 0, 110, 0, 110, 0, 164.81, 0, 155.56, 0];
    function note(freq, at, length, type, loud) {
      var osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(loud, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain); gain.connect(master);
      osc.start(at); osc.stop(at + length + 0.05);
    }
    return {
      unlock: function () {
        try {
          if (!ac) {
            var Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return;
            ac = new Ctor();
            master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
          }
          if (ac.state !== "running" && ac.resume) ac.resume();
        } catch (err) { ac = null; }
      },
      start: function () { if (ac && !playing) { playing = true; step = 0; next = ac.currentTime + 0.1; } },
      stop: function () { playing = false; if (ac) master.gain.setTargetAtTime(0, ac.currentTime, 0.08); },
      tick: function (near) {
        if (!ac || !playing) return;
        near = near > 0 ? Math.min(1, near) : 0;
        master.gain.setTargetAtTime(0.14 + 0.36 * Math.pow(near, 1.4), ac.currentTime, 0.2);
        var beat = 60 / (96 + 60 * near) / 2;
        if (next < ac.currentTime - 1) next = ac.currentTime + 0.05;
        while (next < ac.currentTime + 0.15) {
          var f = BASS[step % 16];
          if (f) note(f, next, beat * 1.6, "triangle", 0.9);
          if (step % 2 === 1) note(1800, next, 0.03, "square", 0.12);
          if (near > 0.45 && step % 4 === 2) note(f ? f * 4 : 440, next, beat * 0.9, "sine", 0.25);
          if (near > 0.75) note(step % 2 ? 659.25 : 698.46, next, beat * 0.95, "sawtooth", 0.1);
          next += beat; step++;
        }
      },
      /* Short sounds: "good" (right), "bad" (wrong), "win", "lose". */
      sound: function (kind) {
        if (!ac) return;
        var t = ac.currentTime + 0.02, was = master.gain.value;
        if (kind === "good") { master.gain.setTargetAtTime(Math.max(was, 0.2), t, 0.01); note(880, t, 0.12, "triangle", 0.5); note(1318.5, t + 0.09, 0.2, "triangle", 0.5); }
        else if (kind === "bad") { master.gain.setTargetAtTime(Math.max(was, 0.2), t, 0.01); note(196, t, 0.3, "sawtooth", 0.4); note(185, t + 0.05, 0.3, "sawtooth", 0.3); }
        else {
          var happy = kind === "win";
          master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.28, t, 0.02);
          (happy ? [523.25, 659.25, 783.99, 1046.5] : [392, 311.13, 261.63, 196]).forEach(function (f, i) {
            note(f, t + 0.1 + i * (happy ? 0.13 : 0.2), happy ? 0.35 : 0.5, happy ? "triangle" : "sawtooth", happy ? 0.8 : 0.4);
          });
          master.gain.setTargetAtTime(0, t + 1.7, 0.2);
        }
      }
    };
  })();
  /* Wake the sound with the very first click, tap or key press on the page. */
  ["pointerdown", "touchend", "keydown"].forEach(function (name) {
    document.addEventListener(name, function () { music.unlock(); }, true);
  });

  function sound(kind) { try { music.sound(kind); } catch (err) {} }

  /* ---------- running the game ---------- */

  function showSide(what) {
    $("spur").hidden = what !== "play";
    $("schluss").hidden = what !== "over";
    if (what === "over") setFull(false);              // so the buttons beside the picture can be reached
    showFullButton();
  }
  function showHud() {
    $("saal").textContent = (room + 1) + " / " + ROOMS.length;
    var pct = Math.floor(progress() * 100);
    if (pct !== lastShown) {
      lastShown = pct;
      $("fertig").textContent = pct + " %";
      $("balken").style.width = pct + "%";
      $("werk").classList.toggle("is-knapp", pct >= 80);
    }
    // the same numbers for the glass strip of the full-screen view
    var html = "Saal <b>" + (room + 1) + " / " + ROOMS.length + "</b> · Meisterwerk <b" + (pct >= 80 ? ' class="is-knapp"' : "") + ">" + pct + " %</b><i><u style=\"width:" + pct + "%\"></u></i>";
    if (html !== standShown) { standShown = html; $("glas-stand").innerHTML = html; }
  }

  /* ---------- touch screens: the picture fills the screen, glass buttons lie on top ---------- */

  var T = window.DarlingsTasten || null;
  var stage = document.querySelector(".spiel__stage");
  var full = false;                                   // the stage fills the screen right now
  var fullWanted = !!(T && T.touch);                  // switched off with the ✕, on again with the button
  var standShown = "";

  function showFullButton() {
    $("vollbild-an").hidden = !(T && T.touch) || full || phase === "start" || phase === "won" || phase === "lost";
  }
  function setFull(on) {
    full = !!on && !!T && T.touch;
    if (!T) return;
    T.voll(stage, full);
    if (!full) T.aus();
    fitFull();
    showFullButton();
  }
  /* The picture as big as the screen allows, minus the glass strip when it lies above the picture. */
  function fitFull() {
    if (!full) return;
    var strip = stage.querySelector(".spiel__glas");
    var above = strip && window.getComputedStyle(strip).position !== "absolute" ? strip.offsetHeight : 0;
    var width = Math.floor(Math.min(window.innerWidth, (window.innerHeight - above) * W / H));
    canvas.style.setProperty("width", width + "px", "important");
    canvas.style.setProperty("height", Math.floor(width * H / W) + "px", "important");
  }
  window.addEventListener("resize", fitFull);
  window.addEventListener("orientationchange", function () { window.setTimeout(fitFull, 350); });
  /* Which glass buttons the scene needs. */
  function showKeys() {
    if (!T || !full) return;
    if (phase === "cut") T.zeige({ leer: "Weiter" });
    else if (phase === "card") T.zeige({ leer: "Los!" });
    else if (phase !== "play" || st.doneAt) T.aus();
    else if (st.name === "prints") T.zeige({ pfeile: "lr", leer: "Diese Farbe" });
    else if (st.name === "maze") { if (st.mode === "dark") T.zeige({ pfeile: "alle", leer: "Plan (−" + PENALTY + " s)" }); else T.aus(); }
    else if (st.name === "code") T.zeige({ pfeile: "alle", leer: "Drücken" });
    else if (st.name === "guess") T.zeige({ pfeile: "lr", leer: "Dieses Bild" });
    else if (st.name === "sneak") T.zeige({ leer: "Schleichen" });
  }

  function mistake(text) {
    mistakes++;
    used += PENALTY * 1000;
    flash = performance.now();
    sound("bad");
    say(text + " Das kostet " + PENALTY + " Sekunden.");
  }

  function play(name, dur, next) {
    phase = "cut";
    cut = { name: name, t0: performance.now(), dur: dur, next: next };
    holding = false;
  }
  function endCut(skipped) {
    if (phase !== "cut" || !cut) return;
    if (skipped && performance.now() - cut.t0 < 400) return;
    var scene = cut; cut = null; scene.next();
  }

  function begin() {
    music.unlock(); music.stop();
    $("start").hidden = true;
    setFull(fullWanted);
    used = 0; mistakes = 0; lastShown = -1; room = firstRoom;
    var all = [];
    PAINTINGS.forEach(function (p, i) { all.push(i); });
    lineup = shuffle(all).slice(0, 6);
    lineup.forEach(function (i) { if (!PAINTINGS[i].img) PAINTINGS[i].img = picture("../images/spiel/" + PAINTINGS[i].file); });
    target = lineup[rand(lineup.length)];
    showSide("play");
    showHud();
    canvas.focus({ preventScroll: true });
    say("Mitten in der Nacht im Museum …");
    $("tipp").innerHTML = "<kbd>Leertaste</kbd> (oder antippen): weiter.";
    if (firstRoom) { openRoom(room); return; }
    play("intro", 8500, function () { openRoom(0); });
  }

  /* Show the card with the rules of a hall. The clock waits until the player starts it. */
  function openRoom(n) {
    room = n;
    setupRoom(ROOMS[n].name);
    phase = "card";
    st.cardAt = performance.now();
    $("tipp").innerHTML = ROOMS[n].tip;
    showHud();
    say(ROOMS[n].title + ". Lies, wie es geht, dann drück die Leertaste.");
  }
  function startRoom() {
    if (phase !== "card" || performance.now() - st.cardAt < 400) return;
    phase = "play";
    st.t0 = performance.now();
    if (st.name === "sneak") { st.since = st.t0; st.until = st.t0 + 2000; }      // he paints calmly for the first moments
    music.start();
    var name = ROOMS[room].name;
    say(name === "prints" ? "Schau genau hin: Welche Farbe hat welche Zahl?" :
        name === "maze" ? "Merk dir den Weg! Gleich geht das Licht aus." :
        name === "code" ? "Lies die drei Zettel und gib den Code ein." :
        name === "guess" ? "Welches der sechs Bilder passt zu allen Hinweisen?" :
        "Leertaste halten zum Schleichen. Zappelt er, pass auf: Gleich dreht er sich vielleicht um!");
  }
  function roomDone(text) {
    sound("good");
    say(text);
    st.doneAt = performance.now();
  }
  function nextRoom() {
    if (room + 1 < ROOMS.length) {
      var n = room + 1;
      play("run", 1900, function () { openRoom(n); });
    }
  }

  function setupRoom(name) {
    var i;
    st = { name: name };
    holding = false; moveKeys = {}; pointDir = null;
    st.sel = 0;                                // where the highlight is (pots, keypad, paintings)
    if (name === "prints") {
      st.round = 0;
      newSequence();
    } else if (name === "maze") {
      buildMaze();
    } else if (name === "code") {
      // 1st number: count the footprints of one colour
      var colour = rand(PRINTS.length), a = 2 + rand(5);
      st.prints = [];
      for (i = 0; i < a; i++) st.prints.push(colour);
      var others = 4 + rand(4);
      for (i = 0; i < others; i++) st.prints.push((colour + 1 + rand(PRINTS.length - 1)) % PRINTS.length);
      shuffle(st.prints);
      st.spots = [];
      for (i = 0; i < st.prints.length; i++) {
        st.spots.push({ x: 40 + (i + 0.5) * (500 / st.prints.length) + (Math.random() - 0.5) * 14, y: 482 + (i % 2) * 58 + Math.random() * 22, left: i % 2 === 0 });
      }
      // 2nd number: carry on a row of numbers
      var d = 1 + rand(3), s0 = rand(10 - 3 * d), b = s0 + 3 * d;
      var row = s0 + ", " + (s0 + d) + ", " + (s0 + 2 * d) + ", ?";
      // 3rd number: a little sum
      var c, sum, kind = rand(4), m;
      if (kind === 0) { m = 1 + rand(4); c = m * 2; sum = "Das Doppelte von " + m + "."; }
      else if (kind === 1) { c = 1 + rand(9); sum = "Die Hälfte von " + (c * 2) + "."; }
      else if (kind === 2) { c = 2 + rand(8); m = 1 + rand(c - 1); sum = m + " + " + (c - m) + " = ?"; }
      else { c = rand(8); m = 1 + rand(9 - c); sum = (c + m) + " − " + m + " = ?"; }
      st.code = [a, b, c];
      st.notes = [
        "Wie viele Fussspuren am Boden sind " + ["rot", "gelb", "blau", "grün"][colour] + "?",
        "Wie geht die Reihe weiter? " + row,
        sum
      ];
      st.digits = [null, null, null];
      st.locked = [false, false, false];
      st.wrongAt = 0;
      st.sel = 4;                              // the highlight starts on the 5 in the middle
    } else if (name === "guess") {
      st.order = shuffle(lineup.slice());
      st.crossed = [false, false, false, false, false, false];
      st.clues = makeClues(st.order, st.order.indexOf(target));
    } else if (name === "sneak") {
      st.x = 70; st.moving = false;
      st.look = "paint";             // paint | fidget | snap | look
      st.until = performance.now() + 2600;
      st.backAt = 0; st.move = 0; st.lookAt = 0;
    }
  }

  /* ----- hall 1: footprints -----
     The prints flash up one at a time, all over the floor. Each carries a number: the order
     in which its colour has to be typed afterwards. In the "mixed" rounds they flash up in a
     jumbled order, so the colours have to be sorted in the head. */

  function newSequence() {
    var r = ROUNDS[st.round], i, j, p, ok, tries;
    st.seq = [];                               // in the order they have to be typed
    for (i = 0; i < r.n; i++) {
      tries = 0;
      do {
        p = { c: rand(PRINTS.length), x: 200 + Math.random() * 550, y: 368 + Math.random() * 100, left: Math.random() < 0.5 };
        for (ok = true, j = 0; j < st.seq.length; j++) if (Math.hypot(p.x - st.seq[j].x, p.y - st.seq[j].y) < 90) ok = false;
      } while (!ok && tries++ < 300);
      st.seq.push(p);
    }
    st.show = [];                              // the order in which they flash up
    for (i = 0; i < r.n; i++) st.show.push(i);
    if (r.mixed) {
      do { shuffle(st.show); ok = false; for (i = 0; i < r.n; i++) if (st.show[i] !== i) ok = true; } while (!ok);
    }
    st.typed = 0;
    st.showAt = performance.now();
  }
  /* Which print is flashing right now (its place in st.show), -2 = not yet, -1 = the player's turn. */
  function printsShowing(now) {
    var t = now - Math.max(st.showAt, st.t0 || 0) - 800;
    if (t < 0) return -2;
    var k = Math.floor(t / PRINT_TIME);
    return k >= st.seq.length ? -1 : k;
  }
  function typePrint(n) {
    var now = performance.now();
    if (phase !== "play" || st.name !== "prints" || st.doneAt || st.pauseUntil > now) return;
    if (printsShowing(now) !== -1) { say("Erst gut zuschauen. Gleich bist du dran."); return; }
    if (st.seq[st.typed].c === n) {
      st.typed++;
      if (st.typed === st.seq.length) {
        if (st.round + 1 < ROUNDS.length) {
          sound("good");
          st.round++;
          st.pauseUntil = now + 1300;
          var next = ROUNDS[st.round];
          say("Richtig! Runde " + (st.round + 1) + ": " + next.n + " Abdrücke" + (next.mixed ? ", und die Zahlen kommen durcheinander!" : "."));
          window.setTimeout(function () { if (st.name === "prints" && phase === "play") newSequence(); }, 1200);
        } else roomDone("Stark! Die Spur führt in den nächsten Saal.");
      } else say("Richtig! Jetzt Abdruck " + (st.typed + 1) + " von " + st.seq.length + ".");
    } else {
      mistake("Falsche Farbe für Abdruck " + (st.typed + 1) + "! Schau nochmal genau hin.");
      st.typed = 0;
      st.showAt = now + 600;
    }
  }
  /* The highlight that the arrow keys move: a bright ring … */
  function ring(x, y, r, now) {
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, r + Math.sin(now / 180) * 1.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r + Math.sin(now / 180) * 1.5, 0, Math.PI * 2); ctx.stroke();
  }
  /* … or a bright frame. */
  function frameMark(x, y, w, h, r) {
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 9; roundRect(ctx, x, y, w, h, r); ctx.stroke();
    ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5; roundRect(ctx, x, y, w, h, r); ctx.stroke();
  }
  var POTS_Y = 548;
  function potX(i) { return 190 + i * 140; }

  function numberedPrint(p, number, alpha, size) {
    ctx.globalAlpha = alpha;
    drawPrint(p.x, p.y, size, PRINTS[p.c].hex, p.left);
    ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(p.x + 26, p.y - 26, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(p.x + 26, p.y - 26, 14, 0, Math.PI * 2); ctx.fill();
    label(String(number), p.x + 26, p.y - 25, 19, "#3A1D12", true);
    ctx.globalAlpha = 1;
  }

  function drawPrints(now) {
    var i, r = ROUNDS[st.round], showing = phase === "play" ? printsShowing(now) : -2;
    var deco = PAINTINGS[lineup[0] === target ? lineup[1] : lineup[0]];
    drawWall(330, true);
    drawFrame(40, 70, 240, 160, 10);
    if (ready(deco.img)) ctx.drawImage(deco.img, 40, 70, 240, 160);
    drawSplat(ctx, 200, 130, 26, "#F59AB5", 3); drawSplat(ctx, 100, 180, 18, "#3FA64B", 8);
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 648, 60, 132, 272, 66); ctx.fill();
    ctx.fillStyle = "#140A12"; roundRect(ctx, 658, 70, 112, 262, 56); ctx.fill();
    drawFloor(330);

    label("Runde " + (st.round + 1) + " von " + ROUNDS.length, 468, 118, 24, "#FBE79A", true);
    label(showing === -1 ? "Du bist dran: Farbe von Abdruck " + Math.min(st.typed + 1, st.seq.length) + "?" : "Gut zuschauen …", 468, 156, 18, "#FFF6E1");
    label(r.mixed ? "Achtung, durcheinander! Die Zahl" : "Die Zahl zeigt die Reihenfolge.", 468, 196, 15, r.mixed ? "#FFB7A8" : "#CFE6EA");
    if (r.mixed) label("auf dem Abdruck zeigt die Reihenfolge.", 468, 216, 15, "#FFB7A8");

    if (showing >= 0) {                          // one print at a time, fading in and out
      var local = ((now - Math.max(st.showAt, st.t0 || 0) - 800) % PRINT_TIME) / PRINT_TIME;
      var which = st.show[showing];
      numberedPrint(st.seq[which], which + 1, Math.max(0, Math.min(1, local * 7, (1 - local) * 7)), 32);
    } else if (showing === -1) {
      for (i = 0; i < st.typed; i++) numberedPrint(st.seq[i], i + 1, 1, 30);
    }
    // Choc Noir walks to the prints the player got right
    var at = showing === -1 && st.typed > 0 ? st.seq[st.typed - 1].x - 60 : 92;
    st.nx = st.nx === undefined ? at : st.nx + (at - st.nx) * 0.12;
    drawSide(noirSide, st.nx, 392, 150, 1, Math.abs(at - st.nx) > 3 ? now / 60 : 0);

    // the four paint pots to answer with
    for (i = 0; i < PRINTS.length; i++) {
      var px = potX(i);
      ctx.globalAlpha = showing === -1 ? 1 : 0.45;
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(px, POTS_Y + 3, 41, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PRINTS[i].hex; ctx.beginPath(); ctx.arc(px, POTS_Y, 37, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.stroke();
      ctx.globalAlpha = 1;
      if (i === st.sel && showing === -1 && !st.doneAt) ring(px, POTS_Y, 47, now);
    }
  }

  /* ----- hall 2: the maze -----
     A maze of partition walls, taller than the screen. First the camera shows it all, from the
     exit at the top down to Choc Noir at the bottom. Then the light goes out and only his torch
     is left: the way has to come from memory. */

  var MAZE = { cols: 9, rows: 13, cell: 84, x0: 22, y0: 128 };
  MAZE.worldH = MAZE.y0 + MAZE.rows * MAZE.cell + 24;
  var STEP_TIME = 135;               // milliseconds for one step
  var moveKeys = {}, pointDir = null;
  var DIRS = { up: [0, -1, "n", "s"], down: [0, 1, "s", "n"], left: [-1, 0, "w", "e"], right: [1, 0, "e", "w"] };

  function buildMaze() {
    var C = MAZE.cols, R = MAZE.rows, i, cells = [], seen = [], stack, cur, opts, k, d, nx, ny;
    for (i = 0; i < C * R; i++) { cells.push({ n: true, e: true, s: true, w: true }); seen.push(false); }
    st.sx = rand(C); st.ex = rand(C);
    stack = [[st.sx, R - 1]]; seen[(R - 1) * C + st.sx] = true;
    while (stack.length) {
      cur = stack[stack.length - 1];
      opts = [];
      for (k in DIRS) {
        d = DIRS[k]; nx = cur[0] + d[0]; ny = cur[1] + d[1];
        if (nx >= 0 && nx < C && ny >= 0 && ny < R && !seen[ny * C + nx]) opts.push(d);
      }
      if (!opts.length) { stack.pop(); continue; }
      d = opts[rand(opts.length)]; nx = cur[0] + d[0]; ny = cur[1] + d[1];
      cells[cur[1] * C + cur[0]][d[2]] = false; cells[ny * C + nx][d[3]] = false;
      seen[ny * C + nx] = true; stack.push([nx, ny]);
    }
    cells[st.ex].n = false;                    // the way out
    st.cells = cells;
    st.cx = st.sx; st.cy = R - 1; st.fx = st.cx; st.fy = st.cy; st.moveAt = 0; st.face = 1;
    st.marks = [];                             // paint blobs on the floor: handy landmarks
    var colours = ["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B", "#F59AB5", "#F28A1E", "#8A4BC9"];
    for (i = 0; i < 12; i++) st.marks.push({ x: rand(C), y: rand(R), hex: colours[i % colours.length], seed: i * 7.3 });
    st.mode = "pan";                           // pan | dark | peek
  }
  function mazeXY(cx, cy) { return { x: MAZE.x0 + (cx + 0.5) * MAZE.cell, y: MAZE.y0 + (cy + 0.5) * MAZE.cell }; }
  function noirInMaze(now) {
    var k = Math.min(1, (now - st.moveAt) / STEP_TIME);
    return mazeXY(st.fx + (st.cx - st.fx) * k, st.fy + (st.cy - st.fy) * k);
  }
  function mazeCam(now) {
    var max = MAZE.worldH - H;
    if (st.mode === "pan") {
      var t = now - st.t0;
      return max * ease(part(t, 1500, 8000));
    }
    return Math.max(0, Math.min(max, noirInMaze(now).y - 330));
  }

  function stepMaze(now) {
    if (st.doneAt) return;
    if (st.mode === "pan") { if (now - st.t0 > 8900) { st.mode = "dark"; st.darkAt = now; say("Licht aus! Jetzt aus dem Kopf: Finde den Weg zum Ausgang ganz oben."); } return; }
    if (st.mode === "peek") { if (now - st.peekAt > PEEK_TIME) { st.mode = "dark"; st.darkAt = now; } return; }
    if (now - st.moveAt < STEP_TIME) return;
    var name = moveKeys.up ? "up" : moveKeys.down ? "down" : moveKeys.left ? "left" : moveKeys.right ? "right" : pointDir;
    if (!name) return;
    var d = DIRS[name], cell = st.cells[st.cy * MAZE.cols + st.cx];
    if (d[0]) st.face = d[0];
    if (cell[d[2]]) { st.bumpAt = now; st.bumpDir = d; return; }
    if (st.cy === 0 && name === "up") { roomDone("Geschafft! Du hast den Weg durch den Irrgarten gefunden."); return; }
    st.fx = st.cx; st.fy = st.cy; st.cx += d[0]; st.cy += d[1]; st.moveAt = now;
  }
  function peekMaze() {
    if (!playing("maze") || st.mode !== "dark" || st.doneAt) return;
    st.mode = "peek"; st.peekAt = performance.now();
    used += PENALTY * 1000;
    say("Der Plan, ganz kurz! Das kostet " + PENALTY + " Sekunden.");
  }
  var PEEK_BTN = { x: 560, y: 12, w: 228, h: 36 };

  function drawMaze(now) {
    var C = MAZE.cols, R = MAZE.rows, S = MAZE.cell, x0 = MAZE.x0, y0 = MAZE.y0, i, x, y;
    var peek = st.mode === "peek", scale = peek ? H / MAZE.worldH : 1, cam = peek || phase !== "play" ? 0 : mazeCam(now);
    ctx.fillStyle = "#1B0E14"; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (peek) { ctx.translate((W - W * scale) / 2, 0); ctx.scale(scale, scale); }
    ctx.translate(0, -cam);

    // the floor
    var g = ctx.createLinearGradient(0, 0, 0, MAZE.worldH);
    g.addColorStop(0, "#B98450"); g.addColorStop(1, "#C99257");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, MAZE.worldH);
    ctx.strokeStyle = "rgba(58,29,18,0.16)"; ctx.lineWidth = 2;
    for (y = 20; y < MAZE.worldH; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (i = 0; i < st.marks.length; i++) {
      var m = mazeXY(st.marks[i].x, st.marks[i].y);
      drawSplat(ctx, m.x + (rnd(i) - 0.5) * 30, m.y + (rnd(i + 3) - 0.5) * 30, 13, st.marks[i].hex, st.marks[i].seed);
    }
    // start and exit
    var s = mazeXY(st.sx, R - 1), e = mazeXY(st.ex, 0);
    ctx.fillStyle = "rgba(255,246,225,0.5)"; roundRect(ctx, s.x - 30, s.y - 30, 60, 60, 10); ctx.fill();
    label("START", s.x, s.y + 22, 11, "#3A1D12");
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, e.x - 42, y0 - 92, 84, 96, 8); ctx.fill();
    ctx.fillStyle = "#140A12"; roundRect(ctx, e.x - 34, y0 - 84, 68, 88, 5); ctx.fill();
    ctx.fillStyle = "#2E8B4F"; roundRect(ctx, e.x - 46, y0 - 104, 92, 24, 6); ctx.fill();
    label("AUSGANG", e.x, y0 - 91, 14, "#FFFFFF");
    ctx.fillStyle = "#5BE08A";
    ctx.beginPath(); ctx.moveTo(e.x, y0 - 62); ctx.lineTo(e.x + 16, y0 - 38); ctx.lineTo(e.x + 6, y0 - 38); ctx.lineTo(e.x + 6, y0 - 16); ctx.lineTo(e.x - 6, y0 - 16); ctx.lineTo(e.x - 6, y0 - 38); ctx.lineTo(e.x - 16, y0 - 38); ctx.closePath(); ctx.fill();

    // the walls
    function walls() {
      ctx.beginPath();
      for (y = 0; y < R; y++) for (x = 0; x < C; x++) {
        var cell = st.cells[y * C + x], px = x0 + x * S, py = y0 + y * S;
        if (cell.n) { ctx.moveTo(px, py); ctx.lineTo(px + S, py); }
        if (cell.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + S); }
        if (x === C - 1 && cell.e) { ctx.moveTo(px + S, py); ctx.lineTo(px + S, py + S); }
        if (y === R - 1 && cell.s) { ctx.moveTo(px, py + S); ctx.lineTo(px + S, py + S); }
      }
      ctx.stroke();
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 16; walls();
    ctx.strokeStyle = "#8A3340"; ctx.lineWidth = 9; walls();
    ctx.strokeStyle = "#E3B341"; ctx.lineWidth = 2.5; walls();

    // Choc Noir
    var n = phase === "play" || st.doneAt ? noirInMaze(now) : s;
    var bump = st.bumpAt && now - st.bumpAt < 120 ? Math.sin((now - st.bumpAt) / 120 * Math.PI) * 7 : 0;
    var bx = bump && st.bumpDir ? st.bumpDir[0] * bump : 0, by = bump && st.bumpDir ? st.bumpDir[1] * bump : 0;
    var walking = now - st.moveAt < STEP_TIME + 60;
    if (ready(noirFront)) {
      var hgt = 70, wid = hgt * noirFront.naturalWidth / noirFront.naturalHeight;
      ctx.fillStyle = "rgba(20,8,10,0.3)"; ctx.beginPath(); ctx.ellipse(n.x + bx, n.y + 30 + by, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(n.x + bx, n.y + 32 + by - (walking ? Math.abs(Math.sin(now / 55)) * 5 : 0)); ctx.scale(st.face, 1);
      ctx.drawImage(noirFront, -wid / 2, -hgt, wid, hgt); ctx.restore();
    }
    ctx.restore();

    // darkness with the light of his torch
    if (phase === "play" && st.mode === "dark" && !st.doneAt) {
      var a = Math.min(1, (now - st.darkAt) / 700), nyS = n.y - cam;
      var dark = ctx.createRadialGradient(n.x, nyS, 62, n.x, nyS, 138);
      dark.addColorStop(0, "rgba(10,5,12,0)"); dark.addColorStop(1, "rgba(10,5,12," + (0.985 * a) + ")");
      ctx.fillStyle = dark; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, PEEK_BTN.x, PEEK_BTN.y, PEEK_BTN.w, PEEK_BTN.h, 12); ctx.fill();
      ctx.fillStyle = "#FBE6AE"; roundRect(ctx, PEEK_BTN.x + 3, PEEK_BTN.y + 3, PEEK_BTN.w - 6, PEEK_BTN.h - 6, 9); ctx.fill();
      label("Plan ansehen (Leertaste): −" + PENALTY + " s", PEEK_BTN.x + PEEK_BTN.w / 2, PEEK_BTN.y + PEEK_BTN.h / 2 + 1, 13.5, "#3A1D12");
      label("← ↑ → ↓  Der Ausgang ist ganz oben.", 180, 30, 14, "#FFF6E1");
    } else if (phase === "play" && st.mode === "pan") {
      ctx.fillStyle = "rgba(20,8,10,0.8)"; roundRect(ctx, 150, 538, 500, 44, 14); ctx.fill();
      label("Merk dir den Weg vom Ausgang bis zu Choc Noir!", 400, 561, 19, "#FBE79A", true);
      var left = Math.max(0, Math.ceil((8900 - (now - st.t0)) / 1000));
      ctx.fillStyle = "rgba(20,8,10,0.8)"; ctx.beginPath(); ctx.arc(760, 560, 28, 0, Math.PI * 2); ctx.fill();
      label(String(left), 760, 561, 26, "#FBE79A", true);
    } else if (peek) {
      ctx.fillStyle = "rgba(20,8,10,0.8)"; roundRect(ctx, 8, 250, 150, 44, 12); ctx.fill();
      label("Schnell merken!", 83, 272, 16, "#FBE79A", true);
    }
  }

  /* ----- hall 3: the door code ----- */

  var PAD = { x: 356, y: 150, key: 54, gap: 8 };
  var KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", ""];
  function keyBox(i) { return { x: PAD.x + (i % 3) * (PAD.key + PAD.gap), y: PAD.y + Math.floor(i / 3) * (PAD.key - 4 + PAD.gap), w: PAD.key, h: PAD.key - 4 }; }

  function drawCode(now) {
    var i, open = !!st.doneAt;
    drawWall(440, true);
    for (i = 0; i < 3; i++) drawNote(20, 26 + i * 132, 310, 118, (i + 1) + ". Zahl", st.notes[i], [-0.02, 0.015, -0.01][i]);

    // the door
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 588, 96, 192, 346, 10); ctx.fill();
    ctx.fillStyle = open ? "#140A12" : "#6B4A2E"; roundRect(ctx, 598, 106, 172, 336, 6); ctx.fill();
    if (!open) {
      ctx.strokeStyle = "rgba(58,29,18,0.5)"; ctx.lineWidth = 3;
      ctx.strokeRect(614, 124, 140, 130); ctx.strokeRect(614, 274, 140, 150);
      ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(748, 300, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = open ? "#2E8B4F" : "#C8392D"; roundRect(ctx, 634, 56, 100, 30, 6); ctx.fill();
    label(open ? "OFFEN" : "ZU", 684, 72, 16, "#FFFFFF");

    // the display and the keys
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, PAD.x - 16, 30, 3 * PAD.key + 2 * PAD.gap + 32, 372, 14); ctx.fill();
    ctx.fillStyle = "#5B6B73"; roundRect(ctx, PAD.x - 12, 34, 3 * PAD.key + 2 * PAD.gap + 24, 364, 11); ctx.fill();
    var wrong = now - st.wrongAt < 1100;
    for (i = 0; i < 3; i++) {
      var dx = PAD.x + i * (PAD.key + PAD.gap);
      ctx.fillStyle = "#14232A"; roundRect(ctx, dx, 50, PAD.key, 76, 8); ctx.fill();
      ctx.strokeStyle = st.locked[i] ? "#5BE08A" : wrong && st.bad && st.bad[i] ? "#FF6B5E" : "#2B4450"; ctx.lineWidth = 4; ctx.stroke();
      var shown = st.digits[i] !== null ? st.digits[i] : wrong && st.bad && st.bad[i] ? st.badDigits[i] : null;
      if (shown !== null) label(String(shown), dx + PAD.key / 2, 90, 44, st.locked[i] ? "#5BE08A" : wrong ? "#FF6B5E" : "#FBE79A", true);
      else if (Math.floor(now / 450) % 2 && st.digits.indexOf(null) === i && !wrong) { ctx.fillStyle = "#FBE79A"; ctx.fillRect(dx + 14, 112, PAD.key - 28, 4); }
    }
    for (i = 0; i < KEYS.length; i++) {
      if (!KEYS[i]) continue;
      var b = keyBox(i);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, b.x, b.y + 3, b.w, b.h, 9); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(ctx, b.x, b.y, b.w, b.h - 3, 9); ctx.fill();
      label(KEYS[i], b.x + b.w / 2, b.y + b.h / 2 - 1, 24, "#3A1D12", true);
    }
    if (!open && phase === "play") { var kb = keyBox(st.sel); frameMark(kb.x - 3, kb.y - 3, kb.w + 6, kb.h + 3, 11); }

    drawFloor(440);
    for (i = 0; i < st.prints.length; i++) drawPrint(st.spots[i].x, st.spots[i].y, 22, PRINTS[st.prints[i]].hex, st.spots[i].left);
    drawSide(noirSide, open ? 640 + Math.min(1, (now - st.doneAt) / 900) * 60 : 640, 592, 150, 1, open ? now / 60 : 0);
  }

  function typeDigit(d) {
    var now = performance.now();
    if (phase !== "play" || st.name !== "code" || st.doneAt || now - st.wrongAt < 1100) return;
    var i = st.digits.indexOf(null);
    if (i === -1) return;
    st.digits[i] = d;
    if (st.digits.indexOf(null) !== -1) return;
    var right = 0;
    st.bad = []; st.badDigits = st.digits.slice();
    for (i = 0; i < 3; i++) {
      if (st.digits[i] === st.code[i]) { st.locked[i] = true; right++; st.bad.push(false); }
      else { st.bad.push(true); st.digits[i] = null; }
    }
    if (right === 3) roomDone("Klick! Die Tür ist offen. Weiter!");
    else {
      st.wrongAt = now;
      mistake(right === 0 ? "Der Code stimmt nicht." : "Fast! Die grünen Zahlen stimmen schon, die roten nicht.");
    }
  }
  function eraseDigit() {
    if (phase !== "play" || st.name !== "code" || st.doneAt) return;
    for (var i = 2; i >= 0; i--) if (st.digits[i] !== null && !st.locked[i]) { st.digits[i] = null; return; }
  }

  /* ----- hall 4: which painting? -----
     Six paintings in a row and up to four clues. The clues are made fresh every game so that
     no single clue gives the answer away, but all of them together fit exactly one painting. */

  var GUESS = { y: 214, w: 118, h: 79 };
  function guessX(i) { return 9 + i * 131; }

  /* order = the six paintings from left to right, t = where the right one hangs. */
  function makeClues(order, t) {
    var n = order.length, pool = [], i, target0 = PAINTINGS[order[t]];
    function add(text, test) { pool.push({ text: text, test: test }); }
    if (t === 0 || t === n - 1) add("Das Bild hängt ganz aussen in der Reihe.", function (k) { return k === 0 || k === n - 1; });
    else add("Das Bild hängt nicht ganz aussen in der Reihe.", function (k) { return k > 0 && k < n - 1; });
    add(target0.face ? "Auf dem Bild ist mindestens ein Gesicht zu sehen." : "Auf dem Bild ist kein Gesicht zu sehen.",
      function (k) { return !!PAINTINGS[order[k]].face === !!target0.face; });
    if (order.some(function (p) { return PAINTINGS[p].gogh; })) {
      add(target0.gogh ? "Vincent van Gogh hat es gemalt." : "Es ist nicht von Vincent van Gogh.",
        function (k) { return !!PAINTINGS[order[k]].gogh === !!target0.gogh; });
    }
    for (i = 0; i < n; i++) {
      if (i === t) continue;
      (function (x) {
        var name = "«" + PAINTINGS[order[x]].title + "»", gap = Math.abs(t - x) - 1;
        if (gap === 0) add("Es hängt direkt neben " + name + ".", function (k) { return Math.abs(k - x) === 1; });
        else add("Es hängt nicht direkt neben " + name + ".", function (k) { return Math.abs(k - x) !== 1; });
        if (t < x) add("Es hängt irgendwo links von " + name + ".", function (k) { return k < x; });
        else add("Es hängt irgendwo rechts von " + name + ".", function (k) { return k > x; });
        if (gap >= 1) add("Zwischen ihm und " + name + (gap === 1 ? " hängt genau 1 Bild." : " hängen genau " + gap + " Bilder."), function (k) { return Math.abs(k - x) - 1 === gap; });
      })(i);
    }
    function fits(clue) { var c = 0; for (var k = 0; k < n; k++) if (clue.test(k)) c++; return c; }
    var best = null, attempt, left, chosen, k;
    for (attempt = 0; attempt < 400; attempt++) {
      shuffle(pool);
      left = []; for (k = 0; k < n; k++) left.push(k);
      chosen = [];
      for (i = 0; i < pool.length && left.length > 1 && chosen.length < 4; i++) {
        if (fits(pool[i]) < 3) continue;                       // a clue must never be (nearly) the answer on its own
        var after = left.filter(pool[i].test);
        if (after.length < left.length) { left = after; chosen.push(pool[i]); }
      }
      if (left.length === 1 && chosen.length >= (attempt < 300 ? 4 : 3)) { best = chosen; break; }
      if (left.length === 1 && !best) best = chosen;
    }
    if (!best) best = [{ text: "Er ist bei «" + target0.title + "».", test: function () { return true; } }];
    return best.map(function (c) { return c.text; });
  }

  /* Centred text on up to two lines. */
  function twoLines(text, x, y, maxWidth, size, colour, display) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colour;
    if (ctx.measureText(text).width <= maxWidth) { ctx.fillText(text, x, y + size * 0.55); return; }
    var words = text.split(" "), a = "", i = 0;
    while (i < words.length && ctx.measureText(a + (a ? " " : "") + words[i]).width <= maxWidth) { a += (a ? " " : "") + words[i]; i++; }
    ctx.fillText(a, x, y); ctx.fillText(words.slice(i).join(" "), x, y + size * 1.15);
  }

  function drawGuess(now) {
    var i, count = st.clues.length, nw = count === 4 ? 190 : 248, gap = count === 4 ? 8 : 14;
    drawWall(470, false);
    for (i = 0; i < count; i++) drawNote((W - count * nw - (count - 1) * gap) / 2 + i * (nw + gap), 16, nw, 150, "Hinweis " + (i + 1), st.clues[i], [-0.012, 0.01, -0.008, 0.012][i]);
    for (i = 0; i < st.order.length; i++) {
      var p = PAINTINGS[st.order[i]], x = guessX(i);
      drawFrame(x, GUESS.y, GUESS.w, GUESS.h, 6);
      if (ready(p.img)) ctx.drawImage(p.img, x, GUESS.y, GUESS.w, GUESS.h);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 6, GUESS.y + GUESS.h + 16, GUESS.w + 12, 76, 8); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(ctx, x - 3, GUESS.y + GUESS.h + 19, GUESS.w + 6, 70, 6); ctx.fill();
      twoLines(p.title, x + GUESS.w / 2, GUESS.y + GUESS.h + 32, GUESS.w, 12.5, "#3A1D12", true);
      twoLines(p.artist, x + GUESS.w / 2, GUESS.y + GUESS.h + 63, GUESS.w, 10.5, "#6A4435");
      if (st.crossed[i]) {
        ctx.fillStyle = "rgba(20,8,10,0.6)"; ctx.fillRect(x, GUESS.y, GUESS.w, GUESS.h);
        ctx.strokeStyle = "#C8392D"; ctx.lineWidth = 8; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + 24, GUESS.y + 16); ctx.lineTo(x + GUESS.w - 24, GUESS.y + GUESS.h - 16);
        ctx.moveTo(x + GUESS.w - 24, GUESS.y + 16); ctx.lineTo(x + 24, GUESS.y + GUESS.h - 16); ctx.stroke();
      }
      if (st.doneAt && st.order[i] === target) {
        ctx.strokeStyle = "#5BE08A"; ctx.lineWidth = 7; ctx.strokeRect(x - 9, GUESS.y - 9, GUESS.w + 18, GUESS.h + 18);
      } else if (!st.doneAt && phase === "play" && i === st.sel) {
        frameMark(x - 10, GUESS.y - 10, GUESS.w + 20, GUESS.h + 108, 10);
      }
    }
    drawFloor(470);
    drawStanding(noirFront, 400, 598, 118, Math.abs(Math.sin(now / 400)) * 3);
    bubble(st.doneAt ? "Hab ich's doch gewusst!" : "Hmm … gut kombinieren!", 590, 520, 17);
  }

  /* Move the highlight to the next painting that is not crossed out yet. */
  function moveGuess(dir) {
    for (var k = 1; k <= st.order.length; k++) {
      var j = (st.sel + dir * k + st.order.length * k) % st.order.length;
      if (!st.crossed[j]) { st.sel = j; return; }
    }
  }
  function pickPainting(i) {
    if (phase !== "play" || st.name !== "guess" || st.doneAt || i >= st.order.length || st.crossed[i]) return;
    if (st.order[i] === target) roomDone("Genau! Er ist bei «" + PAINTINGS[target].title + "». Nichts wie hin!");
    else { st.crossed[i] = true; if (st.sel === i) moveGuess(1); mistake("Nein, bei «" + PAINTINGS[st.order[i]].title + "» ist niemand. Lies die Hinweise nochmal."); }
  }

  /* ----- hall 5: sneaking up -----
     Dough Vinci paints, and every now and then he fidgets: a step to the side, a stretch, a dip
     into the paint pot. That alone is harmless. But after fidgeting he sometimes spins round in
     a flash, and whoever is moving then gets seen. */

  var GOAL = 560, VINCI_X = 668;

  function drawSneakRoom(amount) {
    drawWall(440, false);
    // light on his masterpiece
    var g = ctx.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, "rgba(255,236,170,0.4)"); g.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(618, 0); ctx.lineTo(650, 0); ctx.lineTo(844, 330); ctx.lineTo(424, 330); ctx.closePath(); ctx.fill();
    drawFrame(494, 76, 280, 187, 12);
    drawMasterpiece(494, 76, 280, 187, amount);
    // a window with the night outside
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 48, 96, 124, 190, 60); ctx.fill();
    ctx.fillStyle = "#1D2A5C"; roundRect(ctx, 56, 104, 108, 174, 54); ctx.fill();
    ctx.fillStyle = "#FBE79A"; ctx.beginPath(); ctx.arc(124, 150, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1D2A5C"; ctx.beginPath(); ctx.arc(133, 144, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(110, 104); ctx.lineTo(110, 278); ctx.moveTo(56, 200); ctx.lineTo(164, 200); ctx.stroke();
    // paint pots at his feet
    drawFloor(440);
    [["#E53B2E", 742], ["#2F6FDE", 772], ["#F7C52B", 726]].forEach(function (pot, n) {
      var py = 560 + n * 14;
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, pot[1] - 16, py - 26, 32, 30, 5); ctx.fill();
      ctx.fillStyle = "#D8D8D8"; roundRect(ctx, pot[1] - 13, py - 23, 26, 24, 3); ctx.fill();
      ctx.fillStyle = pot[0]; ctx.beginPath(); ctx.ellipse(pot[1], py - 23, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  function drawSneak(now) {
    drawSneakRoom(progress());
    // how far he still has to go
    ctx.fillStyle = "rgba(20,8,10,0.7)"; roundRect(ctx, 16, 14, 444, 34, 12); ctx.fill();
    label("Anschleichen", 30, 32, 15, "#FFF6E1", false, "left");
    ctx.fillStyle = "rgba(255,246,225,0.25)"; roundRect(ctx, 150, 21, 300, 20, 8); ctx.fill();
    ctx.fillStyle = "#FBE79A"; roundRect(ctx, 150, 21, Math.max(10, 300 * (st.x - 70) / (GOAL - 70)), 20, 8); ctx.fill();

    // Dough Vinci: painting, fidgeting about, spinning round
    var t = (now - st.since) / 1000, dx = 0, hop = 0, tilt = Math.sin(now / 160) * 0.03;
    if (st.look === "fidget") {
      if (st.move === 0) dx = Math.sin(t * 9) * 16;                        // steps from side to side
      else if (st.move === 1) hop = Math.abs(Math.sin(t * 7)) * 16;        // stretches up to the top of the picture
      else { tilt = 0.22 * Math.sin(Math.min(1, t * 2.2) * Math.PI); dx = 10 * Math.sin(Math.min(1, t * 2.2) * Math.PI); }   // dips his brush into a pot
    }
    if (st.look === "paint" || st.look === "fidget") {
      drawStanding(vinciBack, VINCI_X + dx, 594, 172, hop, tilt);
    } else if (st.look === "snap") {
      drawStanding(vinciHalf, VINCI_X, 594, 172, 6, 0);
    } else {
      drawSide(vinciSide, VINCI_X, 582, 162, -1, 0);
      bubble(st.backAt && now - st.backAt < 1200 ? "Ha! Wer schleicht denn da?" : "War da was?", VINCI_X, 372, 20, "#FDE3DF");
      ctx.fillStyle = "rgba(255,240,170,0.16)";       // his gaze
      ctx.beginPath(); ctx.moveTo(VINCI_X - 40, 470); ctx.lineTo(0, 400); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();
    }

    // Choc Noir
    if (st.look === "look" && !st.moving) {
      drawStanding(noirFront, st.x, 590, 160, 0, 0);
      bubble("(Ich bin nur eine Statue …)", st.x, 404, 15);
    } else {
      drawSide(noirSide, st.x, 592, 168, 1, st.moving ? now / 90 : 0);
      if (!st.moving && st.look === "paint" && !st.doneAt) bubble("Leertaste halten!", st.x, 396 + Math.sin(now / 300) * 3, 16);
    }
  }

  function sneakState(now, name, ms) { st.look = name; st.since = now; st.until = now + ms; }

  function stepSneak(now, dt) {
    if (st.doneAt) return;
    if (st.since === undefined) st.since = now;
    if (now >= st.until) {
      if (st.look === "paint") { st.move = rand(3); sneakState(now, "fidget", 550 + Math.random() * 850); }
      else if (st.look === "fidget") {
        // after fidgeting he either just paints on, fidgets again, or spins round
        var dice = Math.random();
        if (dice < 0.5) sneakState(now, "snap", 190);
        else if (dice < 0.7) { st.move = rand(3); sneakState(now, "fidget", 450 + Math.random() * 700); }
        else sneakState(now, "paint", 700 + Math.random() * 1500);
      }
      else if (st.look === "snap") sneakState(now, "look", 900 + Math.random() * 800);
      else { st.backAt = 0; sneakState(now, "paint", 900 + Math.random() * 1700); }
    }
    st.moving = holding && !(st.backAt && now - st.backAt < 900);
    if (st.moving) {
      if (st.look === "look") {                        // seen!
        st.backAt = now;
        st.x = Math.max(70, st.x - 130);
        st.until = now + 1300;
        st.moving = false; holding = false;
        mistake("Er hat dich gesehen! Ein Stück zurück.");
        return;
      }
      st.x += 78 * dt;
      if (st.x >= GOAL) { st.x = GOAL; st.moving = false; win(); }
    }
  }

  /* ---------- endings and film scenes ---------- */

  function win() {
    if (phase !== "play") return;
    music.stop(); sound("win");
    st.doneAt = performance.now();
    st.final = progress();
    say("Erwischt! Auf frischer Tat!");
    play("caught", 2600, function () {
      play("talk", 9000, function () {
        phase = "won";
        showSide("over");
        melde("gewonnen");
        var pct = Math.floor(st.final * 100);
        say("Geschafft! Du hast Dough Vinci erwischt, als sein Meisterwerk erst zu " + pct + " % fertig war. " +
          (mistakes === 0 ? "Und das ganz ohne Fehler!" : mistakes === 1 ? "Nur 1 Fehler." : mistakes + " Fehler.") +
          " Böse sind sich die zwei aber nie lange.");
        $("nochmal").focus({ preventScroll: true });
      });
    });
  }

  function lose() {
    if (phase !== "play" && phase !== "card") return;
    music.stop(); sound("lose");
    var reached = room + 1;
    say("Oh nein, das Meisterwerk ist fertig!");
    play("gone", 9000, function () {
      phase = "lost";
      showSide("over");
      melde("verloren");
      say("Zu spät! Dough Vinci hat sein Meisterwerk fertig gemalt und ist entwischt. Du bist bis Saal " + reached + " von " + ROOMS.length + " gekommen. Nächstes Mal kriegst du ihn!");
      $("nochmal").focus({ preventScroll: true });
    });
  }

  function burst(now, p, text, colour) {
    var grow = Math.min(1, p * 6) * (p > 0.85 ? Math.max(0, 1 - (p - 0.85) / 0.12) : 1);
    if (grow <= 0) return;
    ctx.save(); ctx.translate(400, 250); ctx.rotate(-0.08); ctx.scale(Math.max(0.01, grow), Math.max(0.01, grow));
    ctx.fillStyle = "#F2B632"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 6; ctx.beginPath();
    for (var q = 0; q < 28; q++) { var rr = q % 2 ? 150 : 215, aa = q / 28 * Math.PI * 2; ctx.lineTo(Math.cos(aa) * rr * 1.35, Math.sin(aa) * rr * 0.62); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = "400 " + (78 + Math.sin(now / 100) * 2) + "px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 10; ctx.strokeText(text, 0, 4);
    ctx.fillStyle = colour; ctx.fillText(text, 0, 4);
    ctx.restore();
  }

  /* The last picture of the happy ending: the two of them in front of the painting. */
  function drawTalk(now, p) {
    drawSneakRoom(st.final || 0.6);
    drawSide(vinciSide, VINCI_X, 582, 162, -1, 0);
    drawSide(noirSide, 520, 592, 168, 1, 0);
    if (p < 0.34) bubble("Oh, hallo Choc Noir!", VINCI_X, 372, 20, "#FBE6AE");
    else if (p < 0.67) bubble("Sag ehrlich: Wie findest du mein Bild?", VINCI_X - 40, 372, 19, "#FBE6AE");
    else {
      bubble("Wie findest du mein Bild?", VINCI_X + 10, 318, 16, "#FBE6AE");
      bubble("Hm … ganz hübsch. Aber du putzt das weg!", 470, 384, 18);
    }
  }

  function drawCut(now) {
    var p = Math.max(0, Math.min(1, (now - cut.t0) / cut.dur)), name = cut.name, i;

    if (name === "intro") {                             // Choc Noir on his round hears something
      drawWall(440, true);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, 648, 120, 132, 322, 66); ctx.fill();
      ctx.fillStyle = "#140A12"; roundRect(ctx, 658, 130, 112, 312, 56); ctx.fill();
      ctx.fillStyle = "#E7C98A"; roundRect(ctx, 630, 20, 168, 30, 6); ctx.fill();
      label("GEMÄLDE →", 714, 36, 15, "#3A1D12");
      drawFloor(440);
      // colourful footprints lead to the door
      for (i = 0; i < 6; i++) if (p > 0.5) drawPrint(330 + i * 62, 520 + (i % 2 ? 26 : 0), 20, PRINTS[i % 4].hex, i % 2 === 0);
      var running = part(p, 0.84, 1), x = 250 + ease(running) * 560;
      if (p < 0.3) { drawSide(noirSide, x, 582, 176, p < 0.15 ? -1 : 1, 0); bubble("Alles ruhig im Museum …", x, 372, 18); }
      else if (p < 0.84) {
        drawStanding(noirFront, x, 580, 170, Math.abs(Math.sin(now / 380)) * 3);
        if (p < 0.5) {
          label("PLATSCH!", 610, 250 + Math.sin(now / 90) * 3, 22, "#FBE79A", true);
          bubble("Hm? Was war das?", x, 372, 20);
        } else if (p < 0.68) bubble("Bunte Fussspuren?!", x, 372, 20);
        else bubble("Dough Vinci! Na warte …", x, 372, 20, "#FDE3DF");
      } else drawSide(noirSide, x, 582, 176, 1, now / 55);
      ctx.fillStyle = "rgba(20,8,10,0.75)"; roundRect(ctx, 16, 14, 330, 40, 12); ctx.fill();
      label("Mitten in der Nacht im Museum …", 181, 35, 17, "#FFF6E1");
    } else if (name === "run") {                        // on to the next hall
      drawWall(440, true);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, 628, 120, 132, 322, 66); ctx.fill();
      ctx.fillStyle = "#140A12"; roundRect(ctx, 638, 130, 112, 312, 56); ctx.fill();
      drawFloor(440);
      for (i = 0; i < 9; i++) drawPrint(60 + i * 80, 520 + (i % 2 ? 26 : 0), 20, PRINTS[(i + room) % 4].hex, i % 2 === 0);
      drawSide(noirSide, -60 + p * 820, 582, 176, 1, now / 55);
      label("Weiter in Saal " + (room + 2) + "!", 400, 200, 34, "#FBE79A", true);
    } else if (name === "caught") {
      var shake = p > 0.2 && p < 0.45 ? Math.sin(now / 18) * 5 : 0;
      ctx.save(); ctx.translate(shake, 0);
      drawSneakRoom(st.final);
      if (p < 0.5) drawStanding(vinciBack, VINCI_X, 594, 172, 0, 0);
      else drawSide(vinciSide, VINCI_X, 582, 162, -1, 0);
      var jump = part(p, 0, 0.25);
      drawSide(noirSide, GOAL - 40 * (1 - ease(jump)), 592 - Math.sin(jump * Math.PI) * 60, 168, 1, 0);
      ctx.restore();
      burst(now, part(p, 0.15, 1), "ERWISCHT!", "#A8231B");
    } else if (name === "talk") {
      drawTalk(now, p);
    } else if (name === "gone") {                       // too late: he is finished and off
      drawSneakRoom(1);
      var away = part(p, 0.22, 0.5);
      if (p < 0.22) {
        drawStanding(vinciBack, VINCI_X, 594, 172, Math.abs(Math.sin(now / 120)) * 8, 0);
        bubble("Fertig! Ein Meisterwerk!", VINCI_X, 360, 20, "#FBE6AE");
      } else if (away < 1) {
        var vx = VINCI_X + ease(away) * 240;
        drawSide(vinciSide, vx, 582, 162, 1, now / 55);
        bubble("Bis morgen, Choc Noir!", vx - 30, 372, 18, "#FBE6AE");
      }
      var come = part(p, 0.4, 0.62);
      if (come > 0) {
        var nx = -80 + ease(come) * 500;
        if (come < 1) drawSide(noirSide, nx, 592, 168, 1, now / 55);
        else if (p < 0.8) { drawStanding(noirFront, nx, 590, 160, 0, 0.08); bubble("Mist! Schon wieder zu spät …", nx, 392, 18); }
        else { drawSide(noirSide, nx, 592, 168, 1, 0); bubble("Hm. Eigentlich ganz hübsch geworden.", nx + 20, 392, 18, "#FBE6AE"); }
      }
      if (p < 0.3) burst(now, part(p, 0, 0.3), "FERTIG!", "#2E7D4F");
    }

    ctx.fillStyle = "rgba(20,8,10,0.6)"; roundRect(ctx, W - 214, 60, 204, 26, 13); ctx.fill();
    label("Leertaste oder Tippen: weiter", W - 112, 74, 13, "#FFF6E1");
  }

  function drawRoom(now) {
    var name = st.name;
    if (name === "prints") drawPrints(now);
    else if (name === "maze") drawMaze(now);
    else if (name === "code") drawCode(now);
    else if (name === "guess") drawGuess(now);
    else if (name === "sneak") drawSneak(now);
  }

  /* The card with the rules, on top of the darkened hall. */
  function drawCard(now) {
    var r = ROOMS[room], i;
    ctx.fillStyle = "rgba(20,8,10,0.72)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 96, 106, 608, 388, 26); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; roundRect(ctx, 102, 112, 596, 376, 21); ctx.fill();
    label(r.title, 400, 162, 34, "#C8392D", true);
    for (i = 0; i < r.lines.length; i++) label(r.lines[i], 400, 222 + i * 38, 21, "#3A1D12");
    var pulse = 1 + 0.03 * Math.sin(now / 220);
    ctx.save(); ctx.translate(400, 432); ctx.scale(pulse, pulse);
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, -170, -24, 340, 54, 27); ctx.fill();
    ctx.fillStyle = "#F2B632"; roundRect(ctx, -167, -24, 334, 48, 24); ctx.fill();
    label("Leertaste (oder antippen): Los!", 0, 1, 20, "#3A1D12", true);
    ctx.restore();
  }

  function tick() {
    window.requestAnimationFrame(tick);
    var now = performance.now();
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;

    if (phase === "play") {
      if (!st.doneAt && !(st.name === "maze" && st.mode !== "dark")) used += dt * 1000;   // the clock waits while the plan is shown
      if (st.name === "sneak") stepSneak(now, dt);
      if (st.name === "maze") stepMaze(now);
      try { music.tick(progress()); } catch (err) {}
      showHud();
      if (phase === "play" && st.doneAt && st.name !== "sneak" && now - st.doneAt > 1500) nextRoom();
      else if (phase === "play" && !st.doneAt && progress() >= 1) lose();
    }
    if (phase === "cut" && cut && now - cut.t0 >= cut.dur) endCut(false);
    showKeys();

    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (phase === "cut" && cut) drawCut(now);
    else if (phase === "won") drawTalk(now, 1);
    else if (phase === "lost") {
      drawSneakRoom(1);
      drawSide(noirSide, 420, 592, 168, 1, 0);
      bubble("Hm. Eigentlich ganz hübsch geworden.", 440, 392, 18, "#FBE6AE");
    } else if (phase === "start") {
      drawWall(440, true); drawFloor(440);
      drawStanding(noirFront, 400, 580, 200, 0, 0);
    } else {
      var shake = now - flash < 350 ? Math.sin(now / 16) * 5 : 0;
      ctx.save(); ctx.translate(shake, 0);
      drawRoom(now);
      ctx.restore();
      if (now - flash < 350) { ctx.fillStyle = "rgba(200,57,45,0.22)"; ctx.fillRect(0, 0, W, H); }
      if (phase === "card") drawCard(now);
    }
  }

  /* ---------- controls ---------- */

  function point(event) {
    var box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
  }
  function playing(name) { return phase === "play" && st.name === name; }

  canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    if (canvas.setPointerCapture) { try { canvas.setPointerCapture(event.pointerId); } catch (err) {} }
    var p = point(event), i;
    if (phase === "cut") { endCut(true); return; }
    if (phase === "card") { startRoom(); return; }
    if (playing("prints")) {
      for (i = 0; i < PRINTS.length; i++) if (Math.hypot(p.x - potX(i), p.y - POTS_Y) <= 46) { st.sel = i; typePrint(i); return; }
    } else if (playing("maze")) {
      if (st.mode === "dark" && p.x >= PEEK_BTN.x && p.y >= PEEK_BTN.y && p.y <= PEEK_BTN.y + PEEK_BTN.h) { peekMaze(); return; }
      aimMaze(p);
    } else if (playing("code")) {
      for (i = 0; i < KEYS.length; i++) {
        var b = keyBox(i);
        if (KEYS[i] && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          st.sel = i;
          if (KEYS[i] === "⌫") eraseDigit(); else typeDigit(Number(KEYS[i]));
          return;
        }
      }
    } else if (playing("guess")) {
      for (i = 0; i < 6; i++) if (p.x >= guessX(i) - 6 && p.x <= guessX(i) + GUESS.w + 6 && p.y >= GUESS.y - 8 && p.y <= GUESS.y + GUESS.h + 94) { pickPainting(i); return; }
    } else if (playing("sneak")) holding = true;
  });
  /* Maze with a finger or the mouse: press and hold in the direction he should walk. */
  function aimMaze(p) {
    var n = noirInMaze(performance.now()), dx = p.x - n.x, dy = p.y - (n.y - mazeCam(performance.now()));
    if (Math.hypot(dx, dy) < 24) { pointDir = null; return; }
    pointDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  }
  canvas.addEventListener("pointermove", function (event) { if (pointDir && playing("maze")) aimMaze(point(event)); });
  function letGo() { holding = false; pointDir = null; }
  canvas.addEventListener("pointerup", letGo);
  canvas.addEventListener("pointercancel", letGo);

  function isSpace(event) { return event.key === " " || event.key === "Spacebar" || event.code === "Space"; }

  /* Keyboard: the arrow keys and the space bar, nothing else. */
  var ARROWS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

  /* The arrow keys move the highlight over the keypad of the door (3 keys wide, 4 rows). */
  function moveCode(arrow) {
    var d = DIRS[arrow], col = st.sel % 3 + d[0], row = Math.floor(st.sel / 3) + d[1];
    if (col < 0 || col > 2 || row < 0 || row > 3 || !KEYS[row * 3 + col]) return;
    st.sel = row * 3 + col;
  }

  document.addEventListener("keydown", function (event) {
    if (phase !== "card" && phase !== "play" && phase !== "cut") return;
    if (isSpace(event)) {
      event.preventDefault();
      if (event.repeat) return;
      if (phase === "cut") endCut(true);
      else if (phase === "card") startRoom();
      else if (playing("sneak")) holding = true;
      else if (playing("prints")) typePrint(st.sel);
      else if (playing("maze")) peekMaze();
      else if (playing("code")) { if (KEYS[st.sel] === "⌫") eraseDigit(); else typeDigit(Number(KEYS[st.sel])); }
      else if (playing("guess")) pickPainting(st.sel);
      return;
    }
    var arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    if (playing("maze")) { moveKeys[arrow] = true; return; }
    if (event.repeat || phase !== "play" || st.doneAt) return;
    if (st.name === "prints") { if (arrow === "left") st.sel = (st.sel + PRINTS.length - 1) % PRINTS.length; else if (arrow === "right") st.sel = (st.sel + 1) % PRINTS.length; }
    else if (st.name === "code") moveCode(arrow);
    else if (st.name === "guess") { if (arrow === "left") moveGuess(-1); else if (arrow === "right") moveGuess(1); }
  });
  document.addEventListener("keyup", function (event) {
    var arrow = ARROWS[event.key];
    if (arrow) moveKeys[arrow] = false;
    if (isSpace(event)) {
      if (phase === "play" || phase === "card" || phase === "cut") event.preventDefault();
      holding = false;
    }
  });
  window.addEventListener("blur", function () { letGo(); moveKeys = {}; });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { music.stop(); holding = false; } });

  document.addEventListener("click", function (event) {
    var t = event.target;
    if (t.closest("#vollbild-aus")) { fullWanted = false; setFull(false); return; }
    if (t.closest("#vollbild-an")) { fullWanted = true; setFull(true); canvas.focus({ preventScroll: true }); return; }
    if (t.closest("#los") || t.closest("#nochmal")) begin();
    if (t.closest("#ins-buero") || t.closest("#start-buero")) { music.stop(); setFull(false); phase = "start"; melde("", "buero"); }
  });

  /* ---------- Choc Noir's office (js/spiel-choc-noir-kern.js) opens this chase ---------- */
  function melde(ergebnis, was) {
    try { window.dispatchEvent(new CustomEvent("noir:museum", { detail: { ergebnis: ergebnis, was: was || "ende", mistakes: mistakes } })); } catch (err) {}
  }
  window.NoirMuseum = {
    zeigeStart: function (was) {
      music.stop(); setFull(false);
      phase = "start"; cut = null;
      $("start").hidden = false;
      showSide("none");
      var akte = was === "akte";
      $("start-titel").textContent = akte ? "Akte 001: Nachts im Museum" : "Auf frischer Tat";
      $("start-text").innerHTML = akte
        ? "Der erste Fall von <strong>Choc Noir</strong>. Mitten in der Nacht übermalt <strong>Dough Vinci</strong> im Museum ein berühmtes Bild. Erwischst du ihn, bevor sein Meisterwerk fertig ist?"
        : "Dieselbe Nacht im Museum, aber diesmal bist du <strong>Choc Noir</strong>. Irgendwo übermalt <strong>Dough Vinci</strong> gerade ein berühmtes Bild. Erwischst du ihn, bevor sein Meisterwerk fertig ist?";
      say(akte ? "Akte 001: Hilf Choc Noir im Museum!" : "Hilf Choc Noir im Museum!");
      window.setTimeout(function () { try { $("los").focus({ preventScroll: true }); } catch (err) {} }, 30);
    }
  };

  /* For automatic tests only: choc-noir.html?probe=1 lets a test script look inside. */
  if (/[?&]probe=1/.test(window.location.search)) {
    window.__spiel = function () { return { phase: phase, room: room, st: st, target: target, used: used, mistakes: mistakes, full: full, showing: st.name === "prints" ? printsShowing(performance.now()) : null }; };
  }

  showSide("none");
  window.requestAnimationFrame(tick);
})();
