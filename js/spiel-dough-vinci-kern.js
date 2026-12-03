/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: the shared engine

   The adventure around the museum game: Dough Vinci's atelier, the story
   chapters, the art techniques, the colour lab, free painting and the art
   book. Everything is drawn on the canvas #kunst. The classic museum night
   (js/spiel-dough-vinci.js, canvas #wand) is started through DVKlassik.

   Controls everywhere: the arrow keys and the space bar, nothing else.
   On phones and tablets: tapping, dragging with a finger, and the glass
   buttons (js/spiel-tasten.js) that send the same keys.

   window.DV holds the pieces the other scripts use:
     DV.go(scene)         show a scene: { enter, tick(dt, now), draw(c, now),
                          key(k, down, repeat), pointer(type, p), tasten, leave }
     DV.talk(lines, done) a conversation: [who, pose, text] per line
     DV.choose(q, opts, cb) a question with answers (arrows + space)
     DV.result(info, done)  the stars after a challenge
     DV.save / DV.store() what is kept in this browser
   ===================================================================== */
(function () {
  "use strict";

  var DV = window.DV = window.DV || {};
  var Q = window.location.search;
  DV.AUTO = /[?&]auto=1/.test(Q);                 // test runs: everything plays itself
  DV.ALLE = /[?&]alle=1/.test(Q);                 // test runs: every chapter is open
  DV.PROBE = /[?&]probe=1/.test(Q) || DV.AUTO;

  /* ---------- what is kept in this browser ---------- */
  var KEY = "darlings-dough-vinci-kunst-v1";
  function fresh() {
    return { done: {}, tools: ["farbtopf", "pinsel"], farben: {}, werke: [], buch: {}, auftraege: {}, gesehen: {}, chaos: 0, nacht: 0 };
  }
  DV.save = fresh();
  try {
    var raw = window.localStorage.getItem(KEY);
    if (raw) {
      var got = JSON.parse(raw), base = fresh();
      Object.keys(base).forEach(function (k) { if (got[k] !== undefined) base[k] = got[k]; });
      DV.save = base;
    }
  } catch (err) { /* private window: play without saving */ }
  DV.store = function () {
    try { window.localStorage.setItem(KEY, JSON.stringify(DV.save)); return true; }
    catch (err) {
      // too full: drop the oldest saved paintings and try again
      if (DV.save.werke.length > 4) { DV.save.werke.splice(0, 2); return DV.store(); }
      return false;
    }
  };
  DV.hat = function (tool) { return DV.save.tools.indexOf(tool) !== -1; };
  DV.gibWerkzeug = function (tool) { if (!DV.hat(tool)) { DV.save.tools.push(tool); DV.store(); return true; } return false; };

  /* The classic game hands over the painted picture for the art book. */
  window.DVHooks = { gemalt: function (file, url) { DV.save.buch[file] = url; DV.store(); } };

  /* ---------- pictures ---------- */
  var cache = {};
  DV.pic = function (path) {
    if (!cache[path]) { var p = new Image(); p.src = path; cache[path] = p; }
    return cache[path];
  };
  DV.img = function (name) { return DV.pic("../images/spiel/dv/" + name + ".webp"); };
  DV.ready = function (img) { return !!img && img.complete && img.naturalWidth > 0; };

  /* ---------- the canvas and its layout ----------
     Drawn 800 wide. On a computer or a phone held sideways the scene is 800 x 600.
     On a phone held upright the canvas gets taller: a title strip on top, the scene
     (still 800 x 600) below it, and under that a big panel with the message and help,
     so the screen is used instead of showing a small strip. */
  var canvas = document.getElementById("kunst");
  var ctx = canvas.getContext("2d");
  var stage = canvas.parentNode;
  var T = window.DarlingsTasten || null;
  DV.touch = !!(T && T.touch);
  var L = DV.L = { W: 800, H: 600, port: false, top: 0, dockY: 600, dockH: 0 };
  var SCALE = 2;
  DV.BOARD = { w: 800, h: 600 };

  function layout() {
    var full = stage.classList.contains("tasten-voll");
    var iw = window.innerWidth, ih = window.innerHeight;
    var port = full && ih > iw * 1.15;
    var H = port ? Math.round(Math.min(1800, Math.max(900, 800 * ih / iw))) : 600;
    L.port = port; L.H = H; L.top = port ? Math.round(Math.min(220, Math.max(86, (H - 600) * 0.18))) : 0; L.dockY = L.top + 600; L.dockH = H - L.dockY;
    SCALE = Math.min(2, Math.max(1.25, (window.devicePixelRatio || 1) * (full ? iw : canvas.clientWidth || 800) / 800));
    var w = Math.round(800 * SCALE), h = Math.round(H * SCALE);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (full) {
      var cw = Math.min(iw, ih * 800 / H);
      canvas.style.setProperty("width", Math.floor(cw) + "px", "important");
      canvas.style.setProperty("height", Math.floor(cw * H / 800) + "px", "important");
    } else { canvas.style.removeProperty("width"); canvas.style.removeProperty("height"); }
  }
  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", function () { window.setTimeout(layout, 300); });

  /* Full screen on touch screens (the ✕ in the corner switches it off). */
  DV.full = DV.touch;
  DV.setFull = function (on) {
    DV.full = !!on && DV.touch;
    if (T) T.voll(stage, DV.full);
    if (!DV.full && T) T.aus();
    layout();
    var btn = document.getElementById("vollbild-an");
    if (btn) btn.hidden = !DV.touch || DV.full || !aktiv;
  };

  /* ---------- the two games share the stage ---------- */
  var aktiv = true;                                 // true: #kunst is shown, false: the classic #wand
  DV.zeigeKlassik = function (an) {
    aktiv = !an;
    document.body.classList.toggle("dv-klassik", !!an);
    document.body.classList.toggle("dv-kunst", !an);
    if (!an) { DV.setFull(DV.full); canvas.focus({ preventScroll: true }); }
  };

  /* ---------- drawing helpers ---------- */
  var C = DV.C = {
    choc: "#3A1D12", paper: "#FFF6E1", cream: "#F6EAD2", gold: "#F2B632", pink: "#EE5C8F",
    mint: "#45D6DC", red: "#E5262B", green: "#3FA64B", dark: "rgba(20,8,10,0.78)"
  };
  DV.rr = function (c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  DV.font = function (size, display) { return (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif"); };
  DV.text = function (c, s, x, y, size, colour, display, align) {
    c.font = DV.font(size, display); c.fillStyle = colour || C.choc;
    c.textAlign = align || "center"; c.textBaseline = "middle"; c.fillText(s, x, y);
  };
  /* Text with a dark outline, readable on any painting. */
  DV.outline = function (c, s, x, y, size, colour, align) {
    c.font = DV.font(size, true); c.textAlign = align || "center"; c.textBaseline = "middle";
    c.lineJoin = "round"; c.strokeStyle = C.choc; c.lineWidth = Math.max(4, size / 4); c.strokeText(s, x, y);
    c.fillStyle = colour || "#FFFFFF"; c.fillText(s, x, y);
  };
  /* Wrapped text; returns the height used. */
  DV.wrap = function (c, s, x, y, maxW, size, colour, align, lineH) {
    c.font = DV.font(size); c.fillStyle = colour || C.choc; c.textAlign = align || "left"; c.textBaseline = "top";
    var words = String(s).split(" "), line = "", lines = [];
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    lineH = lineH || size * 1.3;
    lines.forEach(function (l, i) { c.fillText(l, x, y + i * lineH); });
    return lines.length * lineH;
  };
  /* A picture standing on (x, y) with the given height; dir -1 mirrors it. */
  DV.figure = function (c, img, x, y, h, dir, alpha) {
    if (!DV.ready(img)) return;
    var w = h * img.naturalWidth / img.naturalHeight;
    c.save(); if (alpha !== undefined) c.globalAlpha = alpha;
    c.translate(x, y); if (dir < 0) c.scale(-1, 1);
    c.drawImage(img, -w / 2, -h, w, h); c.restore();
  };
  /* A picture fitted into a box, centred, keeping its shape. */
  DV.fit = function (c, img, x, y, w, h, cover) {
    if (!DV.ready(img)) return false;
    var k = cover ? Math.max(w / img.naturalWidth, h / img.naturalHeight) : Math.min(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    if (cover) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); }
    c.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    if (cover) c.restore();
    return true;
  };
  /* A painted room filling the scene, with optional evening or night light (colour layers,
     no filters: those are not reliable in Safari). */
  DV.room = function (c, name, light) {
    var img = name.indexOf("/") === -1 ? DV.img(name) : DV.pic(name);
    if (!DV.fit(c, img, 0, 0, 800, 600, true)) { c.fillStyle = "#6B3A2A"; c.fillRect(0, 0, 800, 600); }
    if (light === "abend") {
      c.fillStyle = "rgba(255,140,60,0.16)"; c.fillRect(0, 0, 800, 600);
      var g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, "rgba(40,20,60,0.35)"); g.addColorStop(1, "rgba(40,20,60,0.1)");
      c.fillStyle = g; c.fillRect(0, 0, 800, 600);
    } else if (light === "nacht") {
      c.fillStyle = "rgba(14,16,48,0.7)"; c.fillRect(0, 0, 800, 600);
      var v = c.createRadialGradient(400, 330, 120, 400, 330, 520); v.addColorStop(0, "rgba(10,8,30,0)"); v.addColorStop(1, "rgba(10,8,30,0.5)");
      c.fillStyle = v; c.fillRect(0, 0, 800, 600);
    }
  };
  /* A soft glow, e.g. for lamps at night. */
  DV.glow = function (c, x, y, r, colour) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour || "rgba(255,214,140,0.55)"); g.addColorStop(1, "rgba(255,214,140,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  };
  DV.star = function (c, x, y, r, on) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = on ? C.gold : "rgba(255,246,225,0.35)"; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = C.choc; c.stroke();
  };
  /* A paint splat (the same wobbly blob as in the museum game). */
  DV.rnd = function (seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  DV.splat = function (c, x, y, r, hex, seed) {
    c.fillStyle = hex; c.beginPath();
    for (var i = 0; i <= 18; i++) {
      var a = i / 18 * Math.PI * 2, rr = r * (0.78 + 0.4 * DV.rnd(seed + i * 1.7));
      if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
    for (var d = 0; d < 5; d++) {
      var aa = DV.rnd(seed + d * 9.3) * Math.PI * 2, dd = r * (1.15 + 0.5 * DV.rnd(seed + d * 4.1));
      c.beginPath(); c.arc(x + Math.cos(aa) * dd, y + Math.sin(aa) * dd, r * (0.08 + 0.1 * DV.rnd(seed + d)), 0, Math.PI * 2); c.fill();
    }
  };

  /* ---------- buttons drawn on the canvas ----------
     A scene lists its buttons in this.buttons = [{ x, y, w, h, text, act, on }]. The arrow
     keys walk through them (DV.nav), the space bar presses, a tap presses directly. */
  DV.drawButtons = function (c, list, sel, now) {
    list.forEach(function (b, i) {
      if (b.hidden) return;
      var on = i === sel, lift = on ? 2 : 0;
      if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; DV.rr(c, b.x - 7, b.y - 7 - lift, b.w + 14, b.h + 14, 16); c.stroke(); }
      c.fillStyle = C.choc; DV.rr(c, b.x - 3, b.y - 3 - lift, b.w + 6, b.h + 9 + lift, 14); c.fill();
      c.fillStyle = b.off ? "#CDBFAE" : b.fill || (on ? C.gold : "#FFFFFF"); DV.rr(c, b.x, b.y - lift, b.w, b.h, 12); c.fill();
      var iw = Math.min(b.h - 10, 46);
      if (b.icon && DV.ready(b.icon)) DV.fit(c, b.icon, b.x + 5, b.y + (b.h - iw) / 2 - lift, iw, iw);
      var tx = b.icon ? b.x + iw + 8 + (b.w - iw - 8) / 2 : b.x + b.w / 2, avail = (b.icon ? b.w - iw - 8 : b.w) - 10, size = b.size || 18;
      c.font = DV.font(size, true); while (size > 10 && c.measureText(b.text).width > avail) { size -= 1; c.font = DV.font(size, true); }
      DV.text(c, b.text, tx, b.y + (b.sub ? b.h / 2 - 8 : b.h / 2) - lift + 1, size, C.choc, true);
      if (b.sub) DV.text(c, b.sub, tx, b.y + b.h - 11 - lift, 11, "#6B4A3A");
    });
  };
  DV.hitButton = function (list, p) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.hidden && p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) return i;
    }
    return -1;
  };
  /* Arrow keys move to the nearest button in that direction. */
  DV.nav = function (list, sel, k) {
    var cur = list[sel] || list[0], best = sel, bestD = Infinity;
    if (!cur) return sel;
    var cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2;
    list.forEach(function (b, i) {
      if (i === sel || b.hidden) return;
      var dx = b.x + b.w / 2 - cx, dy = b.y + b.h / 2 - cy;
      var ok = k === "l" ? dx < -4 : k === "r" ? dx > 4 : k === "u" ? dy < -4 : dy > 4;
      if (!ok) return;
      var d = k === "l" || k === "r" ? Math.abs(dx) + 2.5 * Math.abs(dy) : Math.abs(dy) + 2.5 * Math.abs(dx);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };
  /* A ready-made menu scene part: buttons, arrows, space, taps. */
  DV.menuKeys = function (self, k, down) {
    if (!down) return;
    if (k === "s") { var b = self.buttons[self.sel]; if (b && !b.off && b.act) { DV.sfx("klick"); b.act(); } return; }
    self.sel = DV.nav(self.buttons, self.sel, k);
  };
  DV.menuPointer = function (self, type, p) {
    if (type !== "down") return;
    var i = DV.hitButton(self.buttons, p);
    if (i !== -1) { self.sel = i; var b = self.buttons[i]; if (!b.off && b.act) { DV.sfx("klick"); b.act(); } }
  };

  /* ---------- sound (made by the browser, no files) ---------- */
  var ac = null, master = null, muted = false;
  function unlock() {
    try {
      if (!ac) { var Ctor = window.AudioContext || window.webkitAudioContext; if (!Ctor) return; ac = new Ctor(); master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination); }
      if (ac.state !== "running" && ac.resume) ac.resume();
    } catch (err) { ac = null; }
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (n) { document.addEventListener(n, unlock, true); });
  function tone(f, t, len, type, loud) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud || 0.3, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
  }
  function noise(t, len, loud) {
    var n = ac.createBufferSource(), b = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2500;
    g.gain.value = loud || 0.15; n.buffer = b; n.connect(f); f.connect(g); g.connect(master); n.start(t);
  }
  DV.sfx = function (kind) {
    if (!ac || muted) return;
    try {
      var t = ac.currentTime + 0.01;
      if (kind === "klick") tone(880, t, 0.06, "triangle", 0.18);
      else if (kind === "plopp") { tone(420, t, 0.09, "sine", 0.35); tone(300, t + 0.05, 0.08, "sine", 0.25); }
      else if (kind === "pling") { tone(1046.5, t, 0.18, "sine", 0.35); tone(1568, t + 0.07, 0.25, "sine", 0.28); }
      else if (kind === "falsch") { tone(220, t, 0.16, "sawtooth", 0.12); tone(196, t + 0.12, 0.2, "sawtooth", 0.1); }
      else if (kind === "spray") noise(t, 0.08, 0.06);
      else if (kind === "dreh") tone(660, t, 0.07, "square", 0.08);
      else if (kind === "schritt") { tone(90, t, 0.09, "sine", 0.4); }
      else if (kind === "alarm") { tone(740, t, 0.12, "square", 0.12); tone(554, t + 0.14, 0.12, "square", 0.12); }
      else if (kind === "fertig") [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, t + i * 0.11, 0.3, "triangle", 0.3); });
      else if (kind === "stern") tone(1318.5, t, 0.2, "sine", 0.3);
    } catch (err) { /* sound must never stop the game */ }
  };

  /* ---------- messages ---------- */
  DV.msg = "";
  DV.say = function (s) {
    DV.msg = s;
    var m = document.getElementById("meldung"); if (m) m.textContent = s;
    var g = document.getElementById("glas-text"); if (g) g.textContent = s;
  };

  /* ---------- scenes ---------- */
  var scene = null, overlay = null;
  DV.held = {};
  DV.go = function (s) {
    if (scene && scene.leave) scene.leave();
    scene = s; overlay = null; DV.held = {};
    if (s.enter) s.enter();
    DV.zeigeKlassik(false);
  };
  DV.scene = function () { return scene; };
  DV.overlay = function () { return overlay; };

  /* A conversation. lines: [who, pose, text]. who: "dv", "cn", "gs", "bb", "sh", "cc", "erz" (narrator). */
  var WHO = {
    dv: { name: "Dough Vinci", pic: function (pose) { return DV.img("dv-" + (pose || "steht")); } },
    cn: { name: "Choc Noir", pic: function (pose) { return DV.img("cn-" + (pose || "arme")); } },
    // the friends: their card picture, or with pose "pinsel" holding a brush (chapter 8)
    gs: { name: "Gold Standard", pic: function (pose) { return pose === "pinsel" ? DV.img("gs-pinsel") : DV.pic("../images/golden-standard.webp"); } },
    bb: { name: "Biscoff Break", pic: function (pose) { return pose === "pinsel" ? DV.img("bb-pinsel") : DV.pic("../images/biscoff-break.webp"); } },
    cc: { name: "Charming Churro", pic: function (pose) { return pose === "pinsel" ? DV.img("cc-pinsel") : DV.pic("../images/charming-churro.webp"); } },
    sh: { name: "Sweetheart", pic: function (pose) { return pose === "pinsel" ? DV.img("sh-pinsel") : DV.pic("../images/the-sweetheart.webp"); } },
    erz: { name: "", pic: function () { return null; } }
  };
  DV.WHO = WHO;
  DV.talk = function (lines, done) {
    if (!lines || !lines.length) { if (done) done(); return; }
    overlay = { kind: "talk", lines: lines, i: 0, t0: performance.now(), done: done };
    say(lines[0]);
  };
  function say(line) { DV.say((WHO[line[0]] && WHO[line[0]].name ? WHO[line[0]].name + ": " : "") + line[2]); }
  DV.choose = function (question, options, cb, who) {
    overlay = { kind: "choose", q: question, opts: options, sel: 0, cb: cb, who: who || "dv", t0: performance.now() };
    DV.say(question);
  };
  DV.result = function (info, done) {
    overlay = { kind: "result", info: info, done: done, t0: performance.now() };
    DV.sfx(info.stars ? "fertig" : "falsch");
    DV.say(info.text || (info.stars ? "Geschafft!" : "Nochmal?"));
  };

  function overlayKey(k, down, rep) {
    if (!down || rep) return;
    var o = overlay, now = performance.now();
    if (now - o.t0 < 250) return;
    if (o.kind === "talk") {
      if (k !== "s") return;
      o.i++; o.t0 = now;
      if (o.i >= o.lines.length) { overlay = null; if (o.done) o.done(); }
      else say(o.lines[o.i]);
    } else if (o.kind === "choose") {
      if (k === "u" || k === "l") o.sel = (o.sel + o.opts.length - 1) % o.opts.length;
      else if (k === "d" || k === "r") o.sel = (o.sel + 1) % o.opts.length;
      else if (k === "s") { overlay = null; o.cb(o.sel); }
    } else if (o.kind === "result") {
      if (k === "s") { overlay = null; if (o.done) o.done(); }
    }
  }
  function overlayPointer(type, p) {
    if (type !== "down") return;
    var o = overlay;
    if (o.kind === "choose") {
      var i = chooseHit(o, p);
      if (i !== -1) { o.sel = i; overlay = null; o.cb(i); }
      return;
    }
    overlayKey("s", true, false);
  }
  function chooseBox(o, i) { var h = 52, top = 600 - 26 - o.opts.length * (h + 10); return { x: 110, y: top + i * (h + 10), w: 580, h: h }; }
  function chooseHit(o, p) {
    for (var i = 0; i < o.opts.length; i++) { var b = chooseBox(o, i); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) return i; }
    return -1;
  }

  function drawOverlay(c, now) {
    var o = overlay;
    c.fillStyle = "rgba(20,8,10,0.45)"; c.fillRect(0, 0, 800, 600);
    if (o.kind === "talk") {
      var line = o.lines[o.i], who = WHO[line[0]] || WHO.erz, img = who.pic(line[1]);
      var right = line[0] !== "dv";
      if (img) {
        var bob = Math.sin(now / 400) * 2;
        DV.figure(c, img, right ? 640 : 160, 470 + bob, 300, right ? -1 : 1);
      }
      c.fillStyle = C.choc; DV.rr(c, 30, 430, 740, 150, 22); c.fill();
      c.fillStyle = C.paper; DV.rr(c, 35, 435, 730, 140, 18); c.fill();
      if (who.name) {
        c.fillStyle = line[0] === "cn" ? "#4A2A1E" : line[0] === "dv" ? "#E85D9A" : "#2F6FDE";
        DV.rr(c, right ? 560 : 60, 412, 200, 36, 18); c.fill();
        DV.text(c, who.name, right ? 660 : 160, 430, 17, "#FFFFFF", true);
      }
      DV.wrap(c, line[2], 60, 460, 680, line[2].length > 120 ? 19 : 22, C.choc);
      DV.text(c, DV.touch ? "Tippen: weiter" : "Leertaste: weiter", 742, 560, 13, "#8A6A55", false, "right");
    } else if (o.kind === "choose") {
      var wp = WHO[o.who].pic("idee");
      if (wp) DV.figure(c, wp, 120, 300, 230, 1);
      c.fillStyle = C.paper; DV.rr(c, 200, 50 + 0, 560, 100, 20); c.fill();
      DV.wrap(c, o.q, 222, 66, 520, 21, C.choc);
      o.opts.forEach(function (t, i) {
        var b = chooseBox(o, i), on = i === o.sel;
        if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; DV.rr(c, b.x - 6, b.y - 6, b.w + 12, b.h + 12, 18); c.stroke(); }
        c.fillStyle = C.choc; DV.rr(c, b.x - 3, b.y - 3, b.w + 6, b.h + 8, 15); c.fill();
        c.fillStyle = on ? C.gold : "#FFFFFF"; DV.rr(c, b.x, b.y, b.w, b.h, 13); c.fill();
        DV.text(c, t, b.x + b.w / 2, b.y + b.h / 2 + 1, t.length > 44 ? 16 : 18, C.choc);
      });
    } else if (o.kind === "result") {
      var info = o.info, t = Math.min(1, (now - o.t0) / 500);
      c.fillStyle = C.choc; DV.rr(c, 150, 70, 500, 440, 30); c.fill();
      c.fillStyle = C.paper; DV.rr(c, 156, 76, 488, 428, 26); c.fill();
      DV.outline(c, info.title || (info.stars ? "Geschafft!" : "Fast!"), 400, 122, 40, info.stars ? C.gold : "#F59AB5");
      for (var s = 0; s < 3; s++) {
        var on2 = s < (info.stars || 0) && t > (s + 1) / 4;
        c.save(); c.translate(320 + s * 80, 192); var k = on2 ? 1 + 0.15 * Math.sin(now / 200 + s) : 0.85; c.scale(k, k); DV.star(c, 0, 0, 30, on2); c.restore();
      }
      var y = 240;
      if (info.pose) DV.figure(c, DV.img(info.pose), 230, 480, 190, 1);
      y += DV.wrap(c, info.text || "", info.pose ? 320 : 190, y, info.pose ? 300 : 420, 19, C.choc) + 10;
      (info.extra || []).forEach(function (e) {
        c.fillStyle = "#FBE6AE"; DV.rr(c, info.pose ? 316 : 186, y, info.pose ? 312 : 428, 36, 12); c.fill();
        DV.text(c, e, info.pose ? 472 : 400, y + 18, 15, C.choc);
        y += 44;
      });
      DV.text(c, DV.touch ? "Tippen: weiter" : "Leertaste: weiter", 400, 486, 15, "#8A6A55");
    }
  }

  /* ---------- the main loop ---------- */
  var last = 0;
  function frame(now) {
    window.requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (!aktiv) return;
    try {
      if (scene && scene.tick && !overlay) scene.tick(dt, now);
      if (DV.AUTO) autoStep(dt, now);
      paint(now);
      tasten();
    } catch (err) {
      if (window.console) console.error(err);
      DV.lastError = String(err && err.stack || err);
    }
  }
  function paint(now) {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.fillStyle = "#2A1420"; ctx.fillRect(0, 0, 800, L.H);
    ctx.save(); ctx.translate(0, L.top);
    ctx.beginPath(); ctx.rect(0, 0, 800, 600); ctx.clip();
    if (scene && scene.draw) scene.draw(ctx, now);
    if (overlay) drawOverlay(ctx, now);
    else if (!L.port && DV.msg && !(scene && scene.noBar)) drawBar(ctx);
    ctx.restore();
    if (L.port) drawPortrait(ctx, now);
  }
  /* The message at the bottom of the scene (computer and phone held sideways). */
  function drawBar(c) {
    var s = DV.msg; if (!s) return;
    c.font = DV.font(15); var w = Math.min(760, c.measureText(s).width + 36);
    if (w >= 760) {
      c.fillStyle = "rgba(20,8,10,0.72)"; DV.rr(c, 20, 548, 760, 46, 14); c.fill();
      DV.wrap(c, s, 34, 553, 732, 14, C.paper, "left", 17);
    } else {
      c.fillStyle = "rgba(20,8,10,0.72)"; DV.rr(c, 400 - w / 2, 560, w, 32, 14); c.fill();
      DV.text(c, s, 400, 576, 15, C.paper);
    }
  }
  function frageAtelier() {
    DV.choose("Zurück ins Atelier? (Was du gerade machst, ist dann weg.)", ["Weitermachen", "Ins Atelier"], function (i) { if (i === 1 && DV.zuAtelier) DV.zuAtelier(); });
  }
  DV.frageAtelier = frageAtelier;
  /* Phone held upright: title strip above, big message panel below. */
  function drawPortrait(c, now) {
    c.fillStyle = "#3A1D12"; c.fillRect(0, 0, 800, L.top);
    var home = scene && scene.name !== "atelier";
    if (home) { c.fillStyle = "#FFF6E1"; DV.rr(c, 110, 16, 160, L.top - 32, 16); c.fill(); DV.text(c, "◀ Atelier", 190, L.top / 2, 20, C.choc, true); }
    DV.outline(c, (scene && scene.title) || "Dough Vinci – The Art of Chaos", home ? 530 : 440, L.top / 2 + 2, home ? 26 : 32, C.gold);
    var y = L.dockY + 18, h = Math.max(120, Math.min(330, L.dockH - 400));
    c.fillStyle = C.paper; DV.rr(c, 24, y, 752, h, 26); c.fill();
    if (overlay) c.fillStyle = "rgba(20,8,10,0)";
    var s = overlay && overlay.kind === "talk" ? "" : DV.msg;
    if (s) DV.wrap(c, s, 50, y + 22, 700, 30, C.choc, "left", 38);
    if (scene && scene.dock) scene.dock(c, { x: 24, y: y + h + 16, w: 752, h: L.dockH - h - 60 }, now);
  }

  /* The glass buttons a scene needs (touch screens). */
  var lastT = "";
  function tasten() {
    if (!T || !DV.full) return;
    var want = overlay ? (overlay.kind === "choose" ? { pfeile: "ud", leer: "Wählen" } : { leer: "Weiter" })
      : scene && scene.tasten ? (typeof scene.tasten === "function" ? scene.tasten() : scene.tasten) : { pfeile: "alle", leer: "Leertaste" };
    var sig = JSON.stringify(want);
    if (want.aus) { if (lastT !== "aus") { T.aus(); lastT = "aus"; } return; }
    if (sig !== lastT) { lastT = sig; }
    T.zeige(want);
  }

  /* ---------- input: arrows and space only ---------- */
  var KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d" };
  function keyName(e) { if (KEYMAP[e.key]) return KEYMAP[e.key]; if (e.key === " " || e.key === "Spacebar" || e.code === "Space") return "s"; return null; }
  document.addEventListener("keydown", function (e) {
    if (!aktiv) return;
    var k = keyName(e); if (!k) return;
    e.preventDefault();
    DV.held[k] = true;
    DV.lastInput = performance.now();
    if (overlay) overlayKey(k, true, e.repeat);
    else if (scene && scene.key) scene.key(k, true, e.repeat);
  });
  document.addEventListener("keyup", function (e) {
    if (!aktiv) return;
    var k = keyName(e); if (!k) return;
    e.preventDefault();
    DV.held[k] = false;
    if (!overlay && scene && scene.key) scene.key(k, false, false);
  });
  window.addEventListener("blur", function () { DV.held = {}; });

  function point(e) {
    var b = canvas.getBoundingClientRect();
    return { x: (e.clientX - b.left) / b.width * 800, y: (e.clientY - b.top) / b.height * L.H - L.top };
  }
  var down = false;
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    down = true; DV.lastInput = performance.now();
    var p = point(e);
    if (overlay) { overlayPointer("down", p); return; }
    if (L.port && p.y < 0 && p.x > 100 && p.x < 280 && scene && scene.name !== "atelier") { frageAtelier(); return; }
    if (L.port && p.y > 600 && scene && scene.dockPointer) { scene.dockPointer("down", { x: p.x, y: p.y + L.top }); return; }
    if (scene && scene.pointer) scene.pointer("down", p);
  });
  canvas.addEventListener("pointermove", function (e) {
    var p = point(e);
    if (!overlay && scene && scene.pointer) scene.pointer(down ? "move" : "hover", p);
  });
  function up(e) { if (!down) return; down = false; if (!overlay && scene && scene.pointer) scene.pointer("up", point(e)); }
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!aktiv) return;
    if (t.closest && t.closest("#vollbild-aus")) { DV.setFull(false); }
    if (t.closest && t.closest("#vollbild-an")) { DV.setFull(true); }
  });

  /* ---------- held keys repeat (for cursors on grids) ----------
     DV.repeat(dt) returns the arrow that should move now, or null. */
  var rep = { k: null, t: 0 };
  DV.repeat = function (dt) {
    var k = DV.held.l ? "l" : DV.held.r ? "r" : DV.held.u ? "u" : DV.held.d ? "d" : null;
    if (!k) { rep.k = null; return null; }
    if (k !== rep.k) { rep.k = k; rep.t = 0.32; return null; }   // the first step comes from keydown
    rep.t -= dt;
    if (rep.t <= 0) { rep.t = 0.09; return k; }
    return null;
  };

  /* ---------- test runs (?auto=1): a helper presses for the player ---------- */
  var autoWait = 0;
  function autoStep(dt) {
    autoWait -= dt;
    if (autoWait > 0) return;
    if (overlay) {
      autoWait = 0.05;
      if (overlay.kind === "choose") { var o = overlay; overlay = null; o.cb(o.auto !== undefined ? o.auto : (o.opts.richtig || 0)); }
      else { overlay.t0 = 0; overlayKey("s", true, false); }
      return;
    }
    if (scene && scene.auto) scene.auto(dt);
  }
  DV.autoChoice = function (i) { if (overlay && overlay.kind === "choose") overlay.auto = i; };

  layout();
  DV.zeigeKlassik(false);
  window.requestAnimationFrame(frame);
  window.__dv = function () { return { scene: scene && scene.name, overlay: overlay && overlay.kind, err: DV.lastError, save: DV.save, msg: DV.msg, extra: scene && scene.probe ? scene.probe() : null }; };
})();
