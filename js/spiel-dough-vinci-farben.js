/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: colours

   Paint is mixed like paint, not like light: blue and yellow give green,
   red and blue give violet, all three give brown, white makes things
   lighter and a little black makes them much darker. (The painters' colour
   wheel red-yellow-blue as a cube, as in Gossett and Chen's paint model.)

   DV.FARBEN: the colour book, every colour with its recipe in parts of
   Rot, Gelb, Blau, Weiss and Schwarz. A colour is discovered when the
   pot holds exactly that recipe (or the same recipe doubled).
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV;

  /* The five paints in the lab. */
  var PIG = [
    { k: "R", name: "Rot", hex: "#E3211F" },
    { k: "Y", name: "Gelb", hex: "#FFDB21" },
    { k: "B", name: "Blau", hex: "#2161BF" },
    { k: "W", name: "Weiss", hex: "#FBF8F1" },
    { k: "K", name: "Schwarz", hex: "#1C1A1E" }
  ];
  DV.PIG = PIG;

  function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  DV.hexRGB = hexRGB;
  function toHex(rgb) { return "#" + rgb.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); var s = v.toString(16); return s.length < 2 ? "0" + s : s; }).join(""); }
  DV.toHex = toHex;
  /* The colour wheel of painters (red, yellow, blue) as a cube: every corner is what
     those paints give together. Mixing moves inside the cube. */
  var CUBE = [
    [0, 0, 0, [1, 1, 1]], [1, 0, 0, [0.89, 0.13, 0.12]], [0, 1, 0, [1, 0.86, 0.13]], [0, 0, 1, [0.13, 0.38, 0.75]],
    [1, 1, 0, [1, 0.52, 0.05]], [1, 0, 1, [0.5, 0.1, 0.55]], [0, 1, 1, [0.1, 0.62, 0.25]], [1, 1, 1, [0.42, 0.26, 0.13]]
  ];
  function ryb(r, y, b) {
    var out = [0, 0, 0];
    CUBE.forEach(function (k) {
      var w = (k[0] ? r : 1 - r) * (k[1] ? y : 1 - y) * (k[2] ? b : 1 - b);
      for (var t = 0; t < 3; t++) out[t] += w * k[3][t];
    });
    return out;
  }
  var WEISS = [0.98, 0.97, 0.94], SCHWARZ = [0.1, 0.09, 0.11], SCHWARZ_STARK = 2.2;   // a little black goes a long way

  /* parts = [R, Y, B, W, K] -> "#rrggbb" (null when empty) */
  DV.mix = function (parts) {
    var r = parts[0], y = parts[1], b = parts[2], w = parts[3], k = parts[4], c = r + y + b, T = c + w + k * SCHWARZ_STARK;
    if (!T) return null;
    var ch = [0, 0, 0];
    if (c) { var m = Math.max(r, y, b); ch = ryb(r / m, y / m, b / m); }
    return toHex([0, 1, 2].map(function (t) { return (ch[t] * c + WEISS[t] * w + SCHWARZ[t] * k * SCHWARZ_STARK) / T * 255; }));
  };
  /* How alike two colours look, 0 (equal) to about 100. */
  DV.diff = function (a, b) {
    var x = hexRGB(a), y = hexRGB(b), rm = (x[0] + y[0]) / 2;
    var dr = x[0] - y[0], dg = x[1] - y[1], db = x[2] - y[2];
    return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db) / 7.65;
  };
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  DV.norm = function (parts) {
    var g = parts.reduce(function (a, b) { return gcd(a, b); }, 0) || 1;
    return parts.map(function (n) { return n / g; }).join("");
  };

  /* The colour book: name, recipe [R, Y, B, W, K]. */
  var LIST = [
    ["Rot", [1, 0, 0, 0, 0]], ["Gelb", [0, 1, 0, 0, 0]], ["Blau", [0, 0, 1, 0, 0]], ["Weiss", [0, 0, 0, 1, 0]], ["Schwarz", [0, 0, 0, 0, 1]],
    ["Orange", [1, 1, 0, 0, 0]], ["Sonnenorange", [1, 2, 0, 0, 0]], ["Mandarine", [2, 1, 0, 0, 0]], ["Zitronengelb", [0, 3, 0, 1, 0]], ["Kürbis", [2, 2, 0, 0, 1]],
    ["Grün", [0, 1, 1, 0, 0]], ["Grasgrün", [0, 2, 1, 0, 0]], ["Limette", [0, 3, 1, 0, 0]], ["Tannengrün", [0, 1, 2, 0, 0]], ["Mint", [0, 1, 1, 2, 0]],
    ["Waldgrün", [0, 1, 1, 0, 1]], ["Olivgrün", [1, 3, 1, 0, 0]], ["Salbei", [0, 2, 1, 2, 0]], ["Smaragd", [0, 2, 3, 0, 0]], ["Meeresgrün", [0, 1, 2, 2, 0]],
    ["Violett", [1, 0, 1, 0, 0]], ["Pflaume", [1, 0, 1, 0, 1]], ["Lavendel", [1, 0, 1, 3, 0]], ["Purpur", [2, 0, 1, 0, 0]], ["Indigo", [1, 0, 2, 0, 0]],
    ["Flieder", [1, 0, 2, 3, 0]], ["Rosa", [1, 0, 0, 2, 0]], ["Babyrosa", [1, 0, 0, 4, 0]], ["Himbeere", [3, 0, 1, 2, 0]], ["Lachs", [2, 1, 0, 3, 0]],
    ["Pfirsich", [1, 1, 0, 3, 0]], ["Hellblau", [0, 0, 1, 2, 0]], ["Himmelblau", [0, 0, 1, 3, 0]], ["Eisblau", [0, 0, 1, 5, 0]], ["Jeansblau", [0, 0, 2, 1, 0]],
    ["Nachtblau", [0, 0, 2, 0, 1]], ["Türkis", [0, 1, 3, 1, 0]], ["Petrol", [0, 1, 3, 0, 1]], ["Hellgelb", [0, 1, 0, 2, 0]], ["Vanille", [0, 1, 0, 4, 0]],
    ["Grau", [0, 0, 0, 1, 1]], ["Hellgrau", [0, 0, 0, 3, 1]], ["Dunkelgrau", [0, 0, 0, 1, 2]], ["Braun", [1, 1, 1, 0, 0]], ["Schokolade", [1, 1, 1, 0, 1]],
    ["Karamell", [2, 3, 1, 0, 0]], ["Kakao", [1, 1, 1, 1, 0]], ["Sand", [1, 2, 1, 4, 0]], ["Keksbraun", [2, 3, 1, 1, 0]], ["Rostrot", [3, 1, 1, 0, 0]],
    ["Weinrot", [2, 0, 0, 0, 1]], ["Tomatenrot", [4, 1, 0, 0, 1]], ["Kirschrot", [3, 0, 1, 0, 0]], ["Korallenrot", [2, 1, 0, 1, 0]], ["Schiefer", [0, 0, 1, 1, 1]],
    ["Moosgrün", [0, 2, 1, 0, 1]], ["Senfgelb", [1, 6, 1, 1, 0]]
  ];
  DV.FARBEN = LIST.map(function (f, i) { return { id: i, name: f[0], parts: f[1], key: DV.norm(f[1]), hex: DV.mix(f[1]) }; });
  var BYKEY = {};
  DV.FARBEN.forEach(function (f) { BYKEY[f.key] = f; });
  DV.farbeVon = function (parts) { return BYKEY[DV.norm(parts)] || null; };
  /* Colours that are not mixed in the lab (only used for stencils and sculptures). */
  var EXTRA = { Gold: { name: "Gold", hex: "#E2AE2C", parts: [0, 0, 0, 0, 0], key: "gold" } };
  DV.farbe = function (name) { for (var i = 0; i < DV.FARBEN.length; i++) if (DV.FARBEN[i].name === name) return DV.FARBEN[i]; return EXTRA[name] || null; };
  /* Record a discovered colour; returns true if it is new. */
  DV.entdecke = function (f) { if (!f || DV.save.farben[f.key]) return false; DV.save.farben[f.key] = 1; DV.store(); return true; };
  ["Rot", "Gelb", "Blau", "Weiss"].forEach(function (n) { DV.save.farben[DV.farbe(n).key] = 1; });
  DV.entdeckt = function () { return DV.FARBEN.filter(function (f) { return DV.save.farben[f.key]; }); };
  /* The catalogue colour closest to a hex colour. */
  DV.naechste = function (hex, pool) {
    var best = null, bd = 1e9;
    (pool || DV.FARBEN).forEach(function (f) { var d = DV.diff(hex, f.hex); if (d < bd) { bd = d; best = f; } });
    return best;
  };

  /* A paint pot drawn in code (used where the painted pots would be too big). */
  DV.topf = function (c, x, y, r, hex, on, label) {
    if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r + 8, 0, Math.PI * 2); c.stroke(); }
    c.fillStyle = DV.C.choc; c.beginPath(); c.arc(x, y + 3, r + 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = hex || "#FFF6E1"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.lineWidth = 3; c.strokeStyle = DV.C.choc; c.stroke();
    c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.2, -0.5, 0, Math.PI * 2); c.fill();
    if (label) DV.text(c, label, x, y + r + 16, 13, "#FFF6E1", true);
  };

  /* ---------- the mixing pot, shared by the lab and the colour challenges ---------- */
  function Mixer(opts) {
    this.parts = [0, 0, 0, 0, 0];
    this.sel = 0;
    this.pigs = opts && opts.ohneSchwarz ? 4 : 5;
    this.max = 6;
  }
  Mixer.prototype.hex = function () { return DV.mix(this.parts); };
  Mixer.prototype.key = function (k) {
    if (k === "l") this.sel = (this.sel + this.pigs - 1) % this.pigs;
    else if (k === "r") this.sel = (this.sel + 1) % this.pigs;
    else if (k === "u") { if (this.parts[this.sel] < this.max) { this.parts[this.sel]++; DV.sfx("plopp"); } else DV.say("Mehr passt nicht in den Topf."); }
    else if (k === "d") { if (this.parts[this.sel] > 0) { this.parts[this.sel]--; DV.sfx("klick"); } }
  };
  Mixer.prototype.where = function (i) { return { x: 190 + i * 105, y: 470 }; };
  Mixer.prototype.hit = function (p) {
    for (var i = 0; i < this.pigs; i++) {
      var w = this.where(i);
      if (Math.abs(p.x - w.x) < 44) {
        if (p.y > w.y - 82 && p.y < w.y - 38) return { i: i, k: "u" };
        if (p.y > w.y - 38 && p.y < w.y + 40) return { i: i, k: "pick" };
        if (p.y > w.y + 40 && p.y < w.y + 86) return { i: i, k: "d" };
      }
    }
    return null;
  };
  Mixer.prototype.draw = function (c, now) {
    for (var i = 0; i < this.pigs; i++) {
      var w = this.where(i), p = PIG[i], on = i === this.sel;
      c.fillStyle = on ? "rgba(255,225,74,0.25)" : "rgba(20,8,10,0.35)"; DV.rr(c, w.x - 46, w.y - 84, 92, 176, 18); c.fill();
      DV.text(c, "▲", w.x, w.y - 62, 22, on ? "#FFE14A" : "#FFF6E1");
      var bild = DV.img("topf-" + ["rot", "gelb", "blau", "weiss", "schwarz"][i]);
      if (DV.ready(bild)) { if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; c.beginPath(); c.arc(w.x, w.y, 40, 0, Math.PI * 2); c.stroke(); } DV.fit(c, bild, w.x - 36, w.y - 34, 72, 72); }
      else DV.topf(c, w.x, w.y, 30, p.hex, on);
      DV.text(c, "▼", w.x, w.y + 62, 22, on ? "#FFE14A" : "#FFF6E1");
      DV.outline(c, String(this.parts[i]), w.x + 30, w.y - 26, 22, "#FFFFFF");
      DV.text(c, p.name, w.x, w.y + 82, 14, "#FFF6E1", true);
    }
  };

  /* ---------- the bucket in the middle: shows the mix ---------- */
  DV.eimer = function (c, x, y, hex, label) {
    c.fillStyle = "rgba(20,8,10,0.25)"; c.beginPath(); c.ellipse(x, y + 92, 96, 16, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#C9C2BA"; c.beginPath(); c.moveTo(x - 86, y - 60); c.lineTo(x - 70, y + 88); c.quadraticCurveTo(x, y + 104, x + 70, y + 88); c.lineTo(x + 86, y - 60); c.closePath(); c.fill();
    c.lineWidth = 5; c.strokeStyle = DV.C.choc; c.stroke();
    c.fillStyle = hex || "#E9E2D6"; c.beginPath(); c.ellipse(x, y - 60, 86, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    if (hex) { c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(x - 30, y - 66, 26, 7, -0.2, 0, Math.PI * 2); c.fill(); }
    if (label) DV.text(c, label, x, y + 20, 19, DV.C.choc, true);
  };

  /* ---------- Dough Vincis Farblabor (free mixing, discovering colours) ---------- */
  DV.Farblabor = function (opts) {
    opts = opts || {};
    var self = {
      name: "farblabor", title: "Dough Vincis Farblabor",
      mixer: new Mixer(),
      ziel: opts.ziel || null,              // a colour to find (challenge), or null in the free lab
      done: opts.done, schritte: 0, fertig: false, neu: null, neuT: 0,
      tasten: { pfeile: "alle", leer: opts.ziel ? "Vergleichen" : "Ausleeren" },
      enter: function () {
        DV.say(self.ziel ? "Misch «" + self.ziel.name + "»! ← → wählt eine Farbe, ↑ gibt einen Teil dazu, ↓ nimmt einen weg, Leertaste vergleicht."
          : "Misch, was du willst! ← → wählt eine Farbe, ↑ gibt einen Teil dazu, ↓ nimmt einen weg. Leertaste leert den Eimer.");
      },
      check: function () {
        var hex = self.mixer.hex(), f = DV.farbeVon(self.mixer.parts);
        if (f && DV.entdecke(f)) { self.neu = f; self.neuT = performance.now(); DV.sfx("pling"); DV.say("Neue Farbe entdeckt: «" + f.name + "»! Sie steht jetzt in deinem Farbbuch."); }
        else if (f && !self.ziel) DV.say("«" + f.name + "». Die kennst du schon.");
        return hex;
      },
      key: function (k, down, rep) {
        if (!down || self.fertig) return;
        if (k === "s") {
          if (rep) return;
          if (self.ziel) self.vergleich();
          else { self.mixer.parts = [0, 0, 0, 0, 0]; DV.sfx("klick"); DV.say("Der Eimer ist leer."); }
          return;
        }
        if (k === "u" || k === "d") self.schritte++;
        self.mixer.key(k); self.check();
      },
      vergleich: function () {
        var hex = self.mixer.hex();
        if (!hex) { DV.say("Der Eimer ist noch leer. Mit ↑ kommt Farbe hinein."); return; }
        var d = DV.diff(hex, self.ziel.hex), same = DV.norm(self.mixer.parts) === self.ziel.key;
        if (same || d < 3.5) {
          self.fertig = true; DV.entdecke(self.ziel);
          var stars = self.schritte <= self.ziel.parts.reduce(function (a, b) { return a + b; }, 0) + 3 ? 3 : self.schritte < 20 ? 2 : 1;
          if (self.done) self.done(stars);
          return;
        }
        var t = DV.hexRGB(self.ziel.hex), m = DV.hexRGB(hex), tip;
        var lt = t[0] + t[1] + t[2], lm = m[0] + m[1] + m[2];
        if (lm < lt - 60) tip = "Noch zu dunkel. Vielleicht mehr Weiss?";
        else if (lm > lt + 60) tip = "Zu hell. Weniger Weiss oder mehr Farbe?";
        else if (m[2] > t[2] + 30) tip = "Zu blau.";
        else if (m[0] > t[0] + 30) tip = "Zu rot.";
        else if (m[1] > t[1] + 30) tip = "Zu viel Gelb.";
        else tip = "Schon nah dran!";
        DV.say(tip + " (" + Math.max(0, Math.round(100 - d)) + " % gleich)");
        DV.sfx("falsch");
      },
      pointer: function (type, p) {
        if (type !== "down" || self.fertig) return;
        var h = self.mixer.hit(p);
        if (h) { self.mixer.sel = h.i; if (h.k !== "pick") self.key(h.k, true); return; }
        if (Math.hypot(p.x - 400, p.y - 200) < 110) self.key("s", true);
      },
      tick: function () {},
      draw: function (c, now) {
        DV.room(c, "ort-restaurierung");
        c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
        var hex = self.mixer.hex(), f = DV.farbeVon(self.mixer.parts);
        DV.eimer(c, 400, 190, hex, hex ? (f && DV.save.farben[f.key] ? f.name : "?") : "leer");
        if (self.ziel) {
          c.fillStyle = DV.C.paper; DV.rr(c, 586, 70, 190, 190, 20); c.fill();
          c.fillStyle = self.ziel.hex; DV.rr(c, 606, 90, 150, 110, 14); c.fill(); c.lineWidth = 3; c.strokeStyle = DV.C.choc; c.stroke();
          DV.text(c, "Ziel:", 681, 218, 14, "#6B4A3A");
          DV.text(c, self.ziel.name, 681, 240, 18, DV.C.choc, true);
          var d = hex ? Math.max(0, Math.round(100 - DV.diff(hex, self.ziel.hex))) : 0;
          c.fillStyle = "rgba(20,8,10,0.6)"; DV.rr(c, 586, 272, 190, 28, 14); c.fill();
          c.fillStyle = d > 90 ? "#7BD66B" : "#F2B632"; DV.rr(c, 589, 275, 184 * d / 100, 22, 11); c.fill();
          DV.text(c, d + " %", 681, 286, 14, "#FFFFFF", true);
        } else {
          var n = DV.entdeckt().length;
          c.fillStyle = "rgba(20,8,10,0.6)"; DV.rr(c, 590, 70, 190, 60, 16); c.fill();
          DV.text(c, "Farbbuch", 685, 90, 15, "#FFF6E1", true);
          DV.text(c, n + " von " + DV.FARBEN.length + " Farben", 685, 113, 15, "#FFE14A");
        }
        DV.figure(c, DV.img("dv-mischt"), 110, 330, 230, 1);
        self.mixer.draw(c, now);
        if (self.neu && now - self.neuT < 2600) {
          var k = Math.min(1, (now - self.neuT) / 300);
          c.save(); c.translate(400, 300); c.scale(k, k);
          c.fillStyle = DV.C.choc; DV.rr(c, -190, -50, 380, 100, 24); c.fill();
          c.fillStyle = self.neu.hex; DV.rr(c, -184, -44, 92, 88, 20); c.fill();
          DV.text(c, "Neue Farbe!", 50, -16, 20, "#FFE14A", true);
          DV.text(c, self.neu.name, 50, 16, 24, "#FFFFFF", true);
          c.restore();
        }
      },
      /* test runs: mix the recipe straight away */
      auto: function () {
        if (self.fertig) return;
        if (!self.ziel) return;
        var want = self.ziel.parts;
        for (var i = 0; i < 5; i++) {
          if (self.mixer.parts[i] !== want[i]) { self.mixer.sel = i; self.key(self.mixer.parts[i] < want[i] ? "u" : "d", true); return; }
        }
        self.key("s", true);
      },
      probe: function () { return { parts: self.mixer.parts, ziel: self.ziel && self.ziel.name }; }
    };
    return self;
  };

  /* ---------- the colour book ---------- */
  DV.Farbbuch = function (back) {
    var self = {
      name: "farbbuch", title: "Dough Vincis Farbbuch", sel: 0,
      tasten: { pfeile: "alle", leer: "Zurück" },
      enter: function () { DV.say(DV.entdeckt().length + " von " + DV.FARBEN.length + " Farben entdeckt. Neue Farben findest du im Farblabor. Leertaste: zurück."); },
      key: function (k, down) {
        if (!down) return;
        var n = DV.FARBEN.length;
        if (k === "s") { back(); return; }
        if (k === "l") self.sel = (self.sel + n - 1) % n;
        if (k === "r") self.sel = (self.sel + 1) % n;
        if (k === "u") self.sel = (self.sel + n - 10) % n;
        if (k === "d") self.sel = (self.sel + 10) % n;
        var f = DV.FARBEN[self.sel];
        DV.say(DV.save.farben[f.key] ? "«" + f.name + "»: " + rezept(f) : "Diese Farbe hast du noch nicht entdeckt.");
      },
      pointer: function (type, p) {
        if (type !== "down") return;
        if (p.y < 60) { back(); return; }
        var i = Math.floor((p.x - 20) / 76) + Math.floor((p.y - 70) / 76) * 10;
        if (i >= 0 && i < DV.FARBEN.length && p.x > 20) { self.sel = i; self.key("x", true); }
      },
      draw: function (c, now) {
        DV.room(c, "ort-bibliothek"); c.fillStyle = "rgba(20,8,10,0.6)"; c.fillRect(0, 0, 800, 600);
        DV.outline(c, "Farbbuch · " + DV.entdeckt().length + " / " + DV.FARBEN.length, 400, 34, 28, "#FFE14A");
        DV.FARBEN.forEach(function (f, i) {
          var x = 20 + (i % 10) * 76, y = 70 + Math.floor(i / 10) * 76, have = DV.save.farben[f.key];
          if (i === self.sel) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; DV.rr(c, x - 3, y - 3, 70, 70, 14); c.stroke(); }
          c.fillStyle = have ? f.hex : "rgba(255,246,225,0.15)"; DV.rr(c, x + 2, y + 2, 62, 62, 12); c.fill();
          c.lineWidth = 2.5; c.strokeStyle = DV.C.choc; c.stroke();
          if (!have) DV.text(c, "?", x + 33, y + 34, 26, "rgba(255,246,225,0.6)", true);
        });
      },
      auto: function () { back(); }
    };
    return self;
  };
  function rezept(f) {
    var out = [];
    f.parts.forEach(function (n, i) { if (n) out.push(n + " × " + PIG[i].name); });
    return out.join(" + ");
  }
  DV.rezept = rezept;
})();
