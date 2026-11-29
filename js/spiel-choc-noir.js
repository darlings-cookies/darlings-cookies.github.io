/* =====================================================================
   DARLINGS – mini game «Choc Noir – Auf frischer Tat»

   The same night in the museum, seen from Choc Noir's side. Dough Vinci
   is somewhere in the building, painting over a famous picture. Choc Noir
   follows him through five halls, each with its own little puzzle:

     1. Spuren merken    remember the order of the coloured footprints
     2. Was ist anders?  find what Dough Vinci changed on a painting
     3. Der Türcode      three notes give the three numbers of a door code
     4. Wohin geht er?   three clues say which painting he is at
     5. Anschleichen     hold the space bar to sneak, let go when he turns

   All the while Dough Vinci's masterpiece gets closer to being finished
   (that is the clock). Every mistake costs a few seconds. Catch him
   before it reaches 100 %.

   Things you can safely change are at the top.
   ===================================================================== */
(function () {
  "use strict";

  var SECONDS = 210;                 // how long Dough Vinci needs for his masterpiece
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
  var ROUNDS = [3, 4, 5];            // hall 1: how many footprints to remember in each round
  var CHANGES = 5;                   // hall 2: how many things Dough Vinci changed

  /* The paintings, and for hall 4 three clues that together fit only this one. */
  var PAINTINGS = [
    { title: "Mona Lisa", file: "mona-lisa.webp",
      clues: ["Auf dem Bild ist ein Mensch zu sehen.", "Der Himmel ist nicht orange.", "Jemand lächelt ganz leicht."] },
    { title: "Sternennacht", file: "sternennacht.webp",
      clues: ["Auf dem Bild ist kein Gesicht zu sehen.", "Es ist Nacht.", "Am Himmel leuchten Sterne."] },
    { title: "Der Schrei", file: "der-schrei.webp",
      clues: ["Auf dem Bild ist ein Mensch zu sehen.", "Hier lächelt niemand.", "Der Himmel leuchtet orange."] },
    { title: "Die grosse Welle", file: "die-welle.webp",
      clues: ["Auf dem Bild ist kein Gesicht zu sehen.", "Es ist Tag.", "Man sieht sehr viel Wasser."] }
  ];

  /* What is shown before each hall: the title and how it is played. */
  var ROOMS = [
    { name: "prints", title: "Saal 1: Bunte Fussspuren",
      lines: ["Dough Vinci hat Farbe an den Schuhen!", "Merk dir die Reihenfolge der Farben.", "Dann tippst du sie nach: auf die Farbtöpfe", "klicken oder die Tasten 1, 2, 3, 4 drücken."],
      tip: "Reihenfolge merken, dann nachtippen: auf die Farbtöpfe klicken oder <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> drücken." },
    { name: "diff", title: "Saal 2: Was ist anders?",
      lines: ["Links hängt das Original.", "Rechts: das Bild nach Dough Vincis Besuch.", "Klicke oder tippe rechts auf alle " + CHANGES + " Stellen,", "die er verändert hat."],
      tip: "Vergleiche die zwei Bilder. Klicke oder tippe auf jede Stelle, die anders ist." },
    { name: "code", title: "Saal 3: Der Türcode",
      lines: ["Die Tür ist verschlossen!", "Drei Zettel verraten dir die drei Zahlen.", "Tippe den Code mit den Zahlentasten", "oder klicke auf die Tasten an der Wand."],
      tip: "Drei Zettel, drei Zahlen. Code eingeben: Zahlentasten <kbd>0</kbd> bis <kbd>9</kbd> oder auf die Tasten klicken. <kbd>⌫</kbd> löscht." },
    { name: "guess", title: "Saal 4: Wohin geht er?",
      lines: ["Vier Bilder, aber nur bei einem ist er.", "Lies die drei Hinweise genau.", "Klicke auf das richtige Bild", "oder drücke die Taste 1, 2, 3 oder 4."],
      tip: "Welches Bild passt zu allen drei Hinweisen? Klicke darauf oder drücke <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd>." },
    { name: "sneak", title: "Saal 5: Anschleichen!",
      lines: ["Da ist er! Jetzt ganz leise …", "Leertaste GEDRÜCKT HALTEN: Choc Noir schleicht.", "LOSLASSEN, sobald Dough Vinci sich umdreht!", "Sieht er dich, musst du ein Stück zurück."],
      tip: "<kbd>Leertaste</kbd> <strong>gedrückt halten</strong> zum Schleichen (oder auf das Bild drücken und halten). <strong>Loslassen</strong>, wenn er sich umdreht!" }
  ];

  /* ---------- fixed sizes (drawn 800 x 600, shown at any size) ---------- */
  var W = 800, H = 600;
  function $(id) { return document.getElementById(id); }
  var canvas = $("wand");
  var ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;

  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return img.complete && img.naturalWidth > 0; }
  var noirFront = picture("../images/spiel/choc-noir-vorn.webp");
  var noirSide = picture("../images/spiel/choc-noir-seite.webp");
  var vinciSide = picture("../images/spiel/dough-vinci-seite.webp");
  var vinciBack = picture("../images/run/dough-vinci-turn-3.svg");
  var vinciHalf = picture("../images/run/dough-vinci-turn-2.svg");
  PAINTINGS.forEach(function (p) { p.img = picture("../images/spiel/" + p.file); });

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

  function say(text) { $("meldung").textContent = text; }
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
          if (ac.state === "suspended") ac.resume();
        } catch (err) { ac = null; }
      },
      start: function () { if (ac && !playing) { playing = true; step = 0; next = ac.currentTime + 0.1; } },
      stop: function () { playing = false; if (ac) master.gain.setTargetAtTime(0, ac.currentTime, 0.08); },
      tick: function (near) {
        if (!ac || !playing) return;
        near = near > 0 ? Math.min(1, near) : 0;
        master.gain.setTargetAtTime(0.05 + 0.3 * Math.pow(near, 1.4), ac.currentTime, 0.2);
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
  function sound(kind) { try { music.sound(kind); } catch (err) {} }

  /* ---------- running the game ---------- */

  function showSide(what) {
    $("spur").hidden = what !== "play";
    $("schluss").hidden = what !== "over";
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
    used = 0; mistakes = 0; lastShown = -1; room = firstRoom; target = rand(PAINTINGS.length);
    showSide("play");
    showHud();
    canvas.focus({ preventScroll: true });
    say("Mitten in der Nacht im Museum …");
    $("tipp").innerHTML = "<kbd>Leertaste</kbd> oder Tippen: weiter.";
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
    if (st.name === "sneak") st.until = st.t0 + 2200;      // he paints calmly for the first moments
    music.start();
    var name = ROOMS[room].name;
    say(name === "prints" ? "Schau genau hin: Welche Farben in welcher Reihenfolge?" :
        name === "diff" ? "Was hat Dough Vinci verändert? Finde " + CHANGES + " Stellen im rechten Bild." :
        name === "code" ? "Lies die drei Zettel und gib den Code ein." :
        name === "guess" ? "Welches Bild passt zu allen drei Hinweisen?" :
        "Leertaste halten zum Schleichen. Loslassen, wenn er sich umdreht!");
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
    holding = false;
    if (name === "prints") {
      st.round = 0;
      newSequence();
    } else if (name === "diff") {
      st.pic = rand(PAINTINGS.length);
      st.items = [];
      var kinds = shuffle(["splat", "star", "heart", "smiley", "splat", "star", "heart"]);
      var colours = shuffle(["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B", "#F59AB5", "#F28A1E", "#8A4BC9"]);
      var tries = 0;
      while (st.items.length < CHANGES && tries++ < 2000) {
        var it = { x: 0.1 + Math.random() * 0.8, y: 0.12 + Math.random() * 0.76, kind: kinds[st.items.length], hex: colours[st.items.length], found: false, seed: Math.random() * 50 };
        var ok = true;
        for (i = 0; i < st.items.length; i++) if (Math.hypot((it.x - st.items[i].x) * 1.5, it.y - st.items[i].y) < 0.26) ok = false;
        if (ok) st.items.push(it);
      }
      st.miss = null;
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
    } else if (name === "guess") {
      st.order = shuffle([0, 1, 2, 3]);
      st.crossed = [false, false, false, false];
      st.clues = shuffle(PAINTINGS[target].clues.slice());
    } else if (name === "sneak") {
      st.x = 70; st.moving = false;
      st.look = "paint";             // paint | warn | look
      st.until = performance.now() + 2600;
      st.backAt = 0;
    }
  }

  /* ----- hall 1: footprints ----- */

  function newSequence() {
    var n = ROUNDS[st.round], i;
    st.seq = [];
    for (i = 0; i < n; i++) st.seq.push(rand(PRINTS.length));
    st.typed = 0;
    st.showAt = performance.now();
  }
  function printsShowing(now) {              // how many prints are visible, or -1 when it is the player's turn
    var t = now - Math.max(st.showAt, st.t0 || 0) - 600;
    if (t > st.seq.length * 700 + 900) return -1;
    return Math.max(0, Math.min(st.seq.length, Math.floor(t / 700) + 1));
  }
  function typePrint(n) {
    var now = performance.now();
    if (phase !== "play" || st.name !== "prints" || st.doneAt || st.pauseUntil > now) return;
    if (printsShowing(now) !== -1) { say("Erst gut zuschauen. Gleich bist du dran."); return; }
    if (st.seq[st.typed] === n) {
      st.typed++;
      if (st.typed === st.seq.length) {
        if (st.round + 1 < ROUNDS.length) {
          sound("good");
          st.round++;
          st.pauseUntil = now + 1100;
          say("Richtig! Die Spur geht weiter, jetzt mit " + ROUNDS[st.round] + " Abdrücken.");
          window.setTimeout(function () { if (st.name === "prints" && phase === "play") newSequence(); }, 1000);
        } else roomDone("Stark! Die Spur führt in den nächsten Saal.");
      } else say("Richtig! Weiter: Abdruck " + (st.typed + 1) + " von " + st.seq.length + ".");
    } else {
      mistake("Falsche Farbe! Schau dir die Spur nochmal an.");
      st.typed = 0;
      st.showAt = now + 500;
    }
  }
  var POTS_Y = 548;
  function potX(i) { return 190 + i * 140; }

  function drawPrints(now) {
    var i, n = st.seq.length, showing = phase === "play" ? printsShowing(now) : 0;
    drawWall(330, true);
    // a painting with fresh paint on it, and the way on
    drawFrame(90, 70, 240, 160, 10);
    if (ready(PAINTINGS[(target + 1) % 4].img)) ctx.drawImage(PAINTINGS[(target + 1) % 4].img, 90, 70, 240, 160);
    drawSplat(ctx, 250, 130, 26, "#F59AB5", 3); drawSplat(ctx, 150, 180, 18, "#3FA64B", 8);
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 628, 60, 132, 272, 66); ctx.fill();
    ctx.fillStyle = "#140A12"; roundRect(ctx, 638, 70, 112, 262, 56); ctx.fill();
    drawFloor(330);

    label("Runde " + (st.round + 1) + " von " + ROUNDS.length, 480, 150, 22, "#FBE79A", true);
    label(showing === -1 ? "Du bist dran!" : "Gut zuschauen …", 480, 184, 19, "#FFF6E1");

    for (i = 0; i < n; i++) {
      var x = n === 1 ? 400 : 150 + i * (540 / (n - 1)), y = 428 + (i % 2 ? 22 : -8);
      var visible = showing === -1 ? i < st.typed : i < showing;
      if (visible) {
        var fresh = showing !== -1 && i === showing - 1 ? 1 + 0.12 * Math.sin(now / 70) : 1;
        drawPrint(x, y, 30 * fresh, PRINTS[st.seq[i]].hex, i % 2 === 0);
      } else drawPrint(x, y, 30, "", i % 2 === 0, true);
    }
    // Choc Noir follows the prints the player got right
    var at = showing === -1 && st.typed > 0 ? 150 + (st.typed - 1) * (540 / Math.max(1, n - 1)) - 20 : 62;
    st.nx = st.nx === undefined ? at : st.nx + (at - st.nx) * 0.12;
    drawSide(noirSide, st.nx, 392, 150, 1, Math.abs(at - st.nx) > 3 ? now / 60 : 0);

    // the four paint pots to answer with
    for (i = 0; i < PRINTS.length; i++) {
      var px = potX(i), on = showing === -1;
      ctx.globalAlpha = on ? 1 : 0.45;
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(px, POTS_Y + 3, 41, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PRINTS[i].hex; ctx.beginPath(); ctx.arc(px, POTS_Y, 37, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(px, POTS_Y, 15, 0, Math.PI * 2); ctx.fill();
      label(String(i + 1), px, POTS_Y + 1, 19, "#3A1D12", true);
      ctx.globalAlpha = 1;
    }
  }

  /* ----- hall 2: spot the difference ----- */

  var DIFF = { y: 150, w: 364, h: 243, left: 24, right: 412 };

  function drawItem(it, x, y, w, h) {
    var cx = x + it.x * w, cy = y + it.y * h, r = 17, i;
    ctx.save();
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2.5; ctx.fillStyle = it.hex; ctx.lineJoin = "round";
    if (it.kind === "splat") drawSplat(ctx, cx, cy, r * 0.95, it.hex, it.seed);
    else if (it.kind === "star") {
      ctx.beginPath();
      for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r * 1.15; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (it.kind === "heart") {
      ctx.beginPath(); ctx.moveTo(cx, cy + r);
      ctx.bezierCurveTo(cx - r * 1.7, cy - r * 0.1, cx - r * 0.8, cy - r * 1.3, cx, cy - r * 0.45);
      ctx.bezierCurveTo(cx + r * 0.8, cy - r * 1.3, cx + r * 1.7, cy - r * 0.1, cx, cy + r);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#3A1D12";
      ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.2, 2.6, 0, Math.PI * 2); ctx.arc(cx + r * 0.35, cy - r * 0.2, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.1, r * 0.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.restore();
  }

  function drawDiff(now) {
    var i, p = PAINTINGS[st.pic], found = 0;
    drawWall(470, false);
    drawFloor(470);
    [DIFF.left, DIFF.right].forEach(function (x, side) {
      drawFrame(x, DIFF.y, DIFF.w, DIFF.h, 10);
      if (ready(p.img)) ctx.drawImage(p.img, x, DIFF.y, DIFF.w, DIFF.h);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, x + DIFF.w / 2 - 150, 92, 300, 36, 9); ctx.fill();
      ctx.fillStyle = side ? "#FBE6AE" : "#FFF6E1"; roundRect(ctx, x + DIFF.w / 2 - 147, 95, 294, 30, 7); ctx.fill();
      label(side ? "Nach Dough Vincis Besuch" : "Das Original", x + DIFF.w / 2, 111, 16, "#3A1D12", true);
    });
    ctx.save(); ctx.beginPath(); ctx.rect(DIFF.right, DIFF.y, DIFF.w, DIFF.h); ctx.clip();
    for (i = 0; i < st.items.length; i++) drawItem(st.items[i], DIFF.right, DIFF.y, DIFF.w, DIFF.h);
    ctx.restore();
    for (i = 0; i < st.items.length; i++) {
      if (!st.items[i].found) continue;
      found++;
      [DIFF.left, DIFF.right].forEach(function (x) {
        ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x + st.items[i].x * DIFF.w, DIFF.y + st.items[i].y * DIFF.h, 30, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#2E9E4F"; ctx.lineWidth = 4; ctx.stroke();
      });
    }
    if (st.miss && now - st.miss.t < 600) {
      ctx.strokeStyle = "#C8392D"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(st.miss.x - 14, st.miss.y - 14); ctx.lineTo(st.miss.x + 14, st.miss.y + 14);
      ctx.moveTo(st.miss.x + 14, st.miss.y - 14); ctx.lineTo(st.miss.x - 14, st.miss.y + 14); ctx.stroke();
    }
    label("«" + p.title + "»", 400, 44, 26, "#FBE79A", true);
    drawStanding(noirFront, 400, 596, 128, Math.abs(Math.sin(now / 400)) * 3);
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 520, 500, 240, 56, 14); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; roundRect(ctx, 523, 503, 234, 50, 11); ctx.fill();
    label("Gefunden: " + found + " von " + st.items.length, 640, 529, 20, "#3A1D12", true);
  }

  function clickDiff(p) {
    var side = p.x >= DIFF.right ? DIFF.right : DIFF.left, i, best = null, dist = 1e9;
    if (p.y < DIFF.y || p.y > DIFF.y + DIFF.h || p.x < side || p.x > side + DIFF.w || st.doneAt) return;
    for (i = 0; i < st.items.length; i++) {
      var d = Math.hypot(side + st.items[i].x * DIFF.w - p.x, DIFF.y + st.items[i].y * DIFF.h - p.y);
      if (d < dist) { dist = d; best = st.items[i]; }
    }
    if (best && dist <= 34) {
      if (best.found) return;
      best.found = true;
      var left = st.items.filter(function (it) { return !it.found; }).length;
      if (left === 0) roomDone("Alles gefunden! Das war Dough Vinci, ganz klar. Weiter!");
      else { sound("good"); say("Gefunden! Noch " + left + (left === 1 ? " Stelle." : " Stellen.")); }
    } else {
      st.miss = { x: p.x, y: p.y, t: performance.now() };
      mistake("Da ist nichts anders.");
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

  /* ----- hall 4: which painting? ----- */

  var GUESS = { y: 196, w: 172, h: 115 };
  function guessX(i) { return 20 + i * 196; }

  function drawGuess(now) {
    var i;
    drawWall(470, false);
    for (i = 0; i < 3; i++) drawNote(14 + i * 262, 18, 248, 112, "Hinweis " + (i + 1), st.clues[i], [-0.015, 0.012, -0.01][i]);
    for (i = 0; i < 4; i++) {
      var p = PAINTINGS[st.order[i]], x = guessX(i);
      drawFrame(x, GUESS.y, GUESS.w, GUESS.h, 8);
      if (ready(p.img)) ctx.drawImage(p.img, x, GUESS.y, GUESS.w, GUESS.h);
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 4, GUESS.y + GUESS.h + 22, GUESS.w + 8, 44, 8); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(ctx, x - 1, GUESS.y + GUESS.h + 25, GUESS.w + 2, 38, 6); ctx.fill();
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(x + 18, GUESS.y + GUESS.h + 44, 13, 0, Math.PI * 2); ctx.fill();
      label(String(i + 1), x + 18, GUESS.y + GUESS.h + 45, 16, "#FFFFFF", true);
      label(p.title, x + 34, GUESS.y + GUESS.h + 45, Math.min(15, 190 / p.title.length), "#3A1D12", true, "left");
      if (st.crossed[i]) {
        ctx.fillStyle = "rgba(20,8,10,0.55)"; ctx.fillRect(x, GUESS.y, GUESS.w, GUESS.h);
        ctx.strokeStyle = "#C8392D"; ctx.lineWidth = 9; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + 30, GUESS.y + 20); ctx.lineTo(x + GUESS.w - 30, GUESS.y + GUESS.h - 20);
        ctx.moveTo(x + GUESS.w - 30, GUESS.y + 20); ctx.lineTo(x + 30, GUESS.y + GUESS.h - 20); ctx.stroke();
      }
      if (st.doneAt && st.order[i] === target) {
        ctx.strokeStyle = "#5BE08A"; ctx.lineWidth = 8; ctx.strokeRect(x - 10, GUESS.y - 10, GUESS.w + 20, GUESS.h + 20);
      }
    }
    drawFloor(470);
    drawStanding(noirFront, 400, 596, 136, Math.abs(Math.sin(now / 400)) * 3);
    bubble(st.doneAt ? "Hab ich's doch gewusst!" : "Hmm … wo steckt er?", 400, 428, 18);
  }

  function pickPainting(i) {
    if (phase !== "play" || st.name !== "guess" || st.doneAt || st.crossed[i]) return;
    if (st.order[i] === target) roomDone("Genau! Er ist bei «" + PAINTINGS[target].title + "». Nichts wie hin!");
    else { st.crossed[i] = true; mistake("Nein, bei «" + PAINTINGS[st.order[i]].title + "» ist niemand."); }
  }

  /* ----- hall 5: sneaking up ----- */

  var GOAL = 560, VINCI_X = 668;

  function drawSneakRoom(amount) {
    drawWall(440, false);
    // light on his masterpiece
    var g = ctx.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, "rgba(255,236,170,0.4)"); g.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(634, 0); ctx.lineTo(666, 0); ctx.lineTo(860, 330); ctx.lineTo(440, 330); ctx.closePath(); ctx.fill();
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

    // Dough Vinci: painting, getting suspicious, looking round
    if (st.look === "paint") {
      drawStanding(vinciBack, VINCI_X, 594, 172, 0, Math.sin(now / 160) * 0.03);
    } else if (st.look === "warn") {
      drawStanding(vinciHalf, VINCI_X, 594, 172, 0, 0);
      bubble("Hm?", VINCI_X, 372, 22, "#FBE6AE");
    } else {
      drawSide(vinciSide, VINCI_X, 582, 162, -1, 0);
      bubble(st.backAt && now - st.backAt < 1200 ? "Ha! Wer schleicht denn da?" : "War da was?", VINCI_X, 372, 20, "#FDE3DF");
      // his gaze
      ctx.fillStyle = "rgba(255,240,170,0.16)";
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

  function stepSneak(now, dt) {
    if (st.doneAt) return;
    if (now >= st.until) {
      if (st.look === "paint") { st.look = "warn"; st.until = now + 620; }
      else if (st.look === "warn") { st.look = "look"; st.until = now + 1100 + Math.random() * 900; }
      else { st.look = "paint"; st.until = now + 1500 + Math.random() * 2000; st.backAt = 0; }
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
    else if (name === "diff") drawDiff(now);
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
    label("Leertaste oder Tippen: Los!", 0, 1, 21, "#3A1D12", true);
    ctx.restore();
  }

  function tick() {
    window.requestAnimationFrame(tick);
    var now = performance.now();
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;

    if (phase === "play") {
      if (!st.doneAt) used += dt * 1000;
      if (st.name === "sneak") stepSneak(now, dt);
      try { music.tick(progress()); } catch (err) {}
      showHud();
      if (phase === "play" && st.doneAt && st.name !== "sneak" && now - st.doneAt > 1500) nextRoom();
      else if (phase === "play" && !st.doneAt && progress() >= 1) lose();
    }
    if (phase === "cut" && cut && now - cut.t0 >= cut.dur) endCut(false);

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
      for (i = 0; i < PRINTS.length; i++) if (Math.hypot(p.x - potX(i), p.y - POTS_Y) <= 46) { typePrint(i); return; }
    } else if (playing("diff")) clickDiff(p);
    else if (playing("code")) {
      for (i = 0; i < KEYS.length; i++) {
        var b = keyBox(i);
        if (KEYS[i] && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          if (KEYS[i] === "⌫") eraseDigit(); else typeDigit(Number(KEYS[i]));
          return;
        }
      }
    } else if (playing("guess")) {
      for (i = 0; i < 4; i++) if (p.x >= guessX(i) - 8 && p.x <= guessX(i) + GUESS.w + 8 && p.y >= GUESS.y - 8 && p.y <= GUESS.y + GUESS.h + 70) { pickPainting(i); return; }
    } else if (playing("sneak")) holding = true;
  });
  function letGo() { holding = false; }
  canvas.addEventListener("pointerup", letGo);
  canvas.addEventListener("pointercancel", letGo);

  function isSpace(event) { return event.key === " " || event.key === "Spacebar" || event.code === "Space"; }

  document.addEventListener("keydown", function (event) {
    if (phase !== "card" && phase !== "play" && phase !== "cut") return;
    var onButton = event.target.closest && event.target.closest("button, a");
    if (isSpace(event) || (event.key === "Enter" && !onButton)) {
      event.preventDefault();
      if (event.repeat) return;
      if (phase === "cut") endCut(true);
      else if (phase === "card") startRoom();
      else if (playing("sneak")) holding = true;
      return;
    }
    if (event.repeat) return;
    if (event.key === "Backspace" && playing("code")) { event.preventDefault(); eraseDigit(); return; }
    if (/^[0-9]$/.test(event.key)) {
      var d = Number(event.key);
      if (playing("code")) typeDigit(d);
      else if (playing("prints") && d >= 1 && d <= 4) typePrint(d - 1);
      else if (playing("guess") && d >= 1 && d <= 4) pickPainting(d - 1);
    }
  });
  document.addEventListener("keyup", function (event) {
    if (isSpace(event) || event.key === "Enter") {
      if (phase === "play" || phase === "card" || phase === "cut") event.preventDefault();
      holding = false;
    }
  });
  window.addEventListener("blur", letGo);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { music.stop(); holding = false; } });

  document.addEventListener("click", function (event) {
    var t = event.target;
    if (t.closest("#los") || t.closest("#nochmal")) begin();
  });

  showSide("none");
  window.requestAnimationFrame(tick);
})();
