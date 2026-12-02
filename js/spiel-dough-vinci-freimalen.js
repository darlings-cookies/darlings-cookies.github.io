/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: free painting

   A blank canvas (rectangle, upright, square, round, oval, heart or
   hexagon), all unlocked tools and all discovered colours. No points, no
   clock, no right or wrong. Undo, keep it in the atelier, or download it.

   Keyboard: the arrows move the brush, the space bar paints (hold it to
   draw a line). Moving the brush over the buttons around the canvas and
   pressing the space bar presses them. Touch: paint with the finger,
   tap the buttons.
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, C = DV.C;

  var FORMEN = [
    { id: "quer", name: "Quer", w: 520, h: 340 }, { id: "hoch", name: "Hoch", w: 300, h: 400 },
    { id: "quadrat", name: "Quadrat", w: 380, h: 380 }, { id: "rund", name: "Rund", w: 390, h: 390 },
    { id: "oval", name: "Oval", w: 300, h: 400 }, { id: "herz", name: "Herz", w: 420, h: 380 },
    { id: "sechseck", name: "Sechseck", w: 420, h: 380 }
  ];
  DV.LEINWAENDE = FORMEN;
  function shapePath(c, f, x, y, w, h) {
    c.beginPath();
    if (f === "rund" || f === "oval") c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (f === "herz") {
      c.moveTo(x + w / 2, y + h * 0.98);
      c.bezierCurveTo(x - w * 0.05, y + h * 0.62, x - w * 0.02, y + h * 0.05, x + w * 0.27, y + h * 0.04);
      c.bezierCurveTo(x + w * 0.42, y + h * 0.03, x + w * 0.5, y + h * 0.18, x + w / 2, y + h * 0.24);
      c.bezierCurveTo(x + w * 0.5, y + h * 0.18, x + w * 0.58, y + h * 0.03, x + w * 0.73, y + h * 0.04);
      c.bezierCurveTo(x + w * 1.02, y + h * 0.05, x + w * 1.05, y + h * 0.62, x + w / 2, y + h * 0.98);
    } else if (f === "sechseck") {
      for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; c.lineTo(x + w / 2 + Math.cos(a) * w / 2, y + h / 2 + Math.sin(a) * h / 2); }
    } else c.rect(x, y, w, h);
    c.closePath();
  }
  DV.shapePath = shapePath;

  /* Daily ideas: the same idea for everybody on the same day. */
  var IDEEN = ["Mal ein Gefühl, ohne ein Gesicht zu malen.", "Ein Bild mit nur drei Farben.", "Erfinde einen neuen Planeten.", "Zürich in hundert Jahren.",
    "Ein Bild für deinen Lieblings-DARLING.", "Mach aus einem Klecks etwas Wunderbares.", "Mal das Geräusch von Regen.", "Ein Tier, das es noch nicht gibt.",
    "Dein Lieblingsessen als Kunstwerk.", "Ein Bild nur aus Punkten.", "Mal einen Traum.", "Ein Haus für einen Keks.", "Die Limmat bei Nacht.",
    "Ein Bild, das lacht.", "Mal Musik.", "Ein Monster, das Angst vor Mäusen hat.", "Ein Garten auf dem Mond.", "Mal mit geschlossenen Augen (fast).",
    "Ein Bild nur in Blautönen.", "Der schönste Sonnenuntergang.", "Eine Krone für jemanden, den du magst.", "Mal den Wind.", "Ein Fest auf dem Festplatz.",
    "Dein Zimmer, aber verrückt.", "Ein Superheld aus Farbe.", "Mal etwas Rundes, das nicht rund ist.", "Ein Schiff aus Keksen.", "Die Welt von oben.",
    "Ein Bild mit einem Geheimnis.", "Der Lieblingsplatz deiner Familie."];
  DV.tagesIdee = function () { var d = Math.floor(Date.now() / 86400000); return IDEEN[d % IDEEN.length]; };
  var SPRUECHE = ["Interessant. Gewagt. Ein bisschen chaotisch. Gefällt mir.", "Mehr Farbe! Immer mehr Farbe!", "Oh, das erinnert mich an meine blaue Phase. Letzten Dienstag.",
    "Ein Klecks ist kein Fehler. Ein Klecks ist eine Idee.", "Choc Noir würde jetzt die Stirn runzeln. Perfekt!", "Das hängen wir ins Museum. Heimlich.", "Van Gogh wäre neidisch."];

  /* opts: { thema, form, min (strokes before «Fertig»), alle (all tools), titel, auftrag, done(stars) } */
  DV.Freimalen = function (opts) {
    opts = opts || {};
    var RES = 2;                                       // the paint layer has twice the pixels
    var form = null, box = null, layer = null, lx = null, undo = [], striche = 0, cursor = { x: 400, y: 300 }, painting = false, last = null;
    var tool = "pinsel", farbe = (DV.farbe("Himbeere") || DV.FARBEN[0]), seite = 0, schabl = 0, sel = -1, saved = false, spruch = "", spruchT = 0, hue = 0;
    var SCHABLONEN = ["stern", "herz", "krone", "pfote", "smiley", "blitz", "schmetterling", "funkeln", "blume", "sternschnuppe"];
    var self = { name: "freimalen", title: opts.titel || "Freies Malen", buttons: [], sel: 0 };

    function tools() { return DV.WERKZEUGE.filter(function (w) { return (opts.alle || DV.hat(w.id)) && w.id !== "projektor"; }); }
    function farben() { var f = DV.entdeckt(); return f.length ? f : DV.FARBEN.slice(0, 4); }
    function setForm(f) {
      form = f; box = { x: 400 - f.w / 2, y: 290 - f.h / 2 - 10, w: f.w, h: f.h };
      layer = document.createElement("canvas"); layer.width = f.w * RES; layer.height = f.h * RES; lx = layer.getContext("2d");
      lx.fillStyle = "#FFFDF7"; lx.fillRect(0, 0, layer.width, layer.height);
      cursor = { x: 400, y: 290 };
      DV.say((opts.thema ? opts.thema + " " : "Tagesidee: «" + DV.tagesIdee() + "» ") + (DV.touch ? "Mal mit dem Finger. Werkzeuge links, Farben unten." : "Pfeile bewegen den Pinsel, Leertaste halten malt. Fahr auf ein Werkzeug oder eine Farbe und drück die Leertaste."));
      layoutButtons();
    }
    /* ---------- buttons around the canvas ---------- */
    function layoutButtons() {
      var b = [];
      tools().forEach(function (w, i) {
        b.push({ x: 8, y: 8 + i * 49, w: 46, h: 44, kind: "tool", id: w.id, icon: DV.img(w.bild), text: "" });
      });
      var fs = farben(), per = 14, pages = Math.ceil(fs.length / per);
      if (seite >= pages) seite = 0;
      fs.slice(seite * per, seite * per + per).forEach(function (f, i) { b.push({ x: 66 + i * 46, y: 548, w: 40, h: 40, kind: "farbe", f: f, text: "" }); });
      if (pages > 1) b.push({ x: 66 + per * 46, y: 548, w: 40, h: 40, kind: "seite", text: "▶" });
      [["zurueck", "↶"], ["speichern", "♥"], ["laden", "⬇"], ["fertig", opts.done ? "✓" : "✕"]].forEach(function (a, i) {
        b.push({ x: 746, y: 8 + i * 58, w: 46, h: 50, kind: a[0], text: a[1] });
      });
      self.buttons = b;
    }
    function hitBtn(p) { for (var i = 0; i < self.buttons.length; i++) { var q = self.buttons[i]; if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) return i; } return -1; }
    function press(i) {
      var q = self.buttons[i]; if (!q) return;
      DV.sfx("klick");
      if (q.kind === "tool") {
        if (tool === "schablonen" && q.id === "schablonen") { schabl = (schabl + 1) % SCHABLONEN.length; DV.say("Schablone: " + SCHABLONEN[schabl] + "."); return; }
        tool = q.id; DV.say(DV.werkzeug(q.id).name + ": " + DV.werkzeug(q.id).text);
      } else if (q.kind === "farbe") { farbe = q.f; DV.say("Farbe: " + q.f.name + "."); }
      else if (q.kind === "seite") { seite++; layoutButtons(); }
      else if (q.kind === "zurueck") { if (undo.length) { lx.putImageData(undo.pop(), 0, 0); DV.say("Rückgängig gemacht."); } else DV.say("Da ist nichts mehr zum Rückgängigmachen."); }
      else if (q.kind === "speichern") speichern();
      else if (q.kind === "laden") herunterladen();
      else if (q.kind === "fertig") fertig();
    }
    /* ---------- painting ---------- */
    function inside(p) {
      if (!box) return false;
      lx.save(); shapePath(lx, form.id, 0, 0, layer.width, layer.height); var ok = lx.isPointInPath((p.x - box.x) * RES, (p.y - box.y) * RES); lx.restore();
      return ok;
    }
    function snapshot() { try { undo.push(lx.getImageData(0, 0, layer.width, layer.height)); if (undo.length > 8) undo.shift(); } catch (err) {} }
    function col() { if (tool === "meisterpinsel") { hue = (hue + 4) % 360; return "hsl(" + hue + ",90%,55%)"; } return farbe.hex; }
    function dab(p, first) {
      var x = (p.x - box.x) * RES, y = (p.y - box.y) * RES, c = lx;
      c.save(); shapePath(c, form.id, 0, 0, layer.width, layer.height); c.clip();
      var colour = col();
      if (tool === "pinsel" || tool === "meisterpinsel") {
        c.strokeStyle = colour; c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = (tool === "meisterpinsel" ? 22 : 12) * RES / 2 * 1.4;
        c.beginPath(); c.moveTo(last && !first ? last.x : x, last && !first ? last.y : y); c.lineTo(x + 0.1, y); c.stroke();
      } else if (tool === "farbroller") {
        c.fillStyle = colour; c.globalAlpha = 0.85; var w = 44 * RES;
        var lx0 = last && !first ? last.x : x, ly0 = last && !first ? last.y : y, n = Math.max(1, Math.ceil(Math.hypot(x - lx0, y - ly0) / 4));
        for (var i = 0; i <= n; i++) c.fillRect(lx0 + (x - lx0) * i / n - w / 2, ly0 + (y - ly0) * i / n - 6 * RES, w, 12 * RES);
      } else if (tool === "spraydose") {
        c.fillStyle = colour; for (var s = 0; s < 40; s++) { var a = Math.random() * Math.PI * 2, d = Math.pow(Math.random(), 0.6) * 26 * RES; c.globalAlpha = 0.45; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6 * RES, 0, Math.PI * 2); c.fill(); }
      } else if (tool === "spritzpinsel") {
        c.fillStyle = colour; for (var t = 0; t < 6; t++) { var a2 = Math.random() * Math.PI * 2, d2 = Math.random() * 46 * RES; c.beginPath(); c.arc(x + Math.cos(a2) * d2, y + Math.sin(a2) * d2, (1 + Math.random() * 4) * RES, 0, Math.PI * 2); c.fill(); }
      } else if (tool === "schwamm") {
        c.fillStyle = "#FFFDF7"; c.globalAlpha = 0.5; c.beginPath(); c.arc(x, y, 24 * RES, 0, Math.PI * 2); c.fill();
      } else if (tool === "spachtel") {
        c.fillStyle = colour; c.globalAlpha = 0.9;
        for (var k = 0; k < 4; k++) c.fillRect(x - 18 * RES + (Math.random() - 0.5) * 6, y - 4 * RES + k * 2.5 * RES + (Math.random() - 0.5) * 4, 36 * RES, 3 * RES);
      } else if (tool === "mosaikset") {
        if (first || !last || Math.hypot(x - last.x, y - last.y) > 26 * RES) {
          var g = 24 * RES, gx = Math.floor(x / g) * g, gy = Math.floor(y / g) * g;
          c.fillStyle = colour; c.fillRect(gx + 2, gy + 2, g - 4, g - 4); c.strokeStyle = "rgba(58,29,18,0.4)"; c.lineWidth = 2; c.strokeRect(gx + 2, gy + 2, g - 4, g - 4);
        } else { c.restore(); return; }
      } else if (tool === "farbtopf" || tool === "farbkanone") {
        if (!first) { c.restore(); return; }
        DV.splat(c, x, y, (tool === "farbkanone" ? 70 : 36) * RES, colour, Math.random() * 100);
        DV.sfx("plopp");
      } else if (tool === "schablonen") {
        if (!first) { c.restore(); return; }
        var loch = DV.img("schablone-" + SCHABLONEN[schabl] + "-loch");
        if (DV.ready(loch)) {
          var sz = 120 * RES, k2 = sz / Math.max(loch.naturalWidth, loch.naturalHeight), tw = loch.naturalWidth * k2, th = loch.naturalHeight * k2;
          var tc = document.createElement("canvas"); tc.width = tw; tc.height = th; var tx = tc.getContext("2d");
          tx.drawImage(loch, 0, 0, tw, th); tx.globalCompositeOperation = "source-in"; tx.fillStyle = colour; tx.fillRect(0, 0, tw, th);
          c.drawImage(tc, x - tw / 2, y - th / 2);
        }
        DV.sfx("spray");
      }
      c.restore();
      last = { x: x, y: y };
    }
    function startStroke(p) {
      if (!inside(p)) return false;
      snapshot(); painting = true; last = null; dab(p, true); striche++;
      if (striche % 12 === 0 || striche === 3) { spruch = SPRUECHE[Math.floor(Math.random() * SPRUECHE.length)]; spruchT = performance.now(); }
      return true;
    }
    function endStroke() { painting = false; last = null; }
    /* ---------- keep, download, finish ---------- */
    function bildURL(maxW, type) {
      var w = Math.min(maxW, layer.width), h = Math.round(w * layer.height / layer.width);
      var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d");
      if (type === "image/jpeg") { x.fillStyle = "#3A1D12"; x.fillRect(0, 0, w, h); }
      x.save(); shapePath(x, form.id, 0, 0, w, h); x.clip(); x.drawImage(layer, 0, 0, w, h); x.restore();
      return c.toDataURL(type || "image/png");
    }
    function speichern() {
      var werk = { id: Date.now(), titel: opts.titel || "Freies Bild", thema: opts.thema || DV.tagesIdee(), form: form.id, bild: bildURL(360, "image/png"), datum: new Date().toISOString().slice(0, 10), auftrag: opts.auftrag || null };
      DV.save.werke.push(werk);
      if (DV.save.werke.length > 24) DV.save.werke.shift();
      var ok = DV.store(); saved = true;
      DV.sfx("pling"); DV.say(ok ? "Dein Bild hängt jetzt im Atelier!" : "Der Speicher ist voll. Lösch ein paar alte Bilder in der Galerie.");
      return werk;
    }
    function herunterladen() {
      try {
        var a = document.createElement("a"); a.href = bildURL(1040, "image/png"); a.download = "dough-vinci-kunstwerk.png";
        document.body.appendChild(a); a.click(); a.remove(); DV.say("Dein Bild wird heruntergeladen.");
      } catch (err) { DV.say("Herunterladen geht in diesem Browser leider nicht."); }
    }
    function fertig() {
      if (opts.done) {
        if (striche < (opts.min || 20) && !DV.AUTO) { DV.say("Noch ein bisschen mehr! Male weiter, dann ist es fertig."); return; }
        if (!saved) speichern();
        opts.done(3);
      } else {
        DV.choose(saved ? "Zurück ins Atelier?" : "Willst du dein Bild vorher im Atelier aufhängen?", saved ? ["Ja, zurück ins Atelier", "Weitermalen"] : ["Aufhängen und zurück", "Ohne Aufhängen zurück", "Weitermalen"], function (i) {
          if (saved ? i === 0 : i < 2) { if (!saved && i === 0) speichern(); DV.zuAtelier(); }
        });
      }
    }

    /* ---------- the canvas picker ---------- */
    var picker = !opts.form;
    var pickSel = 0;
    function pickerButtons() {
      return FORMEN.map(function (f, i) { return { x: 70 + (i % 4) * 172, y: 150 + Math.floor(i / 4) * 190, w: 150, h: 160, f: f }; });
    }

    self.tasten = function () { return picker ? { pfeile: "alle", leer: "Wählen" } : { pfeile: "alle", leer: "Malen" }; };
    self.enter = function () {
      if (opts.form) setForm(FORMEN.filter(function (f) { return f.id === opts.form; })[0] || FORMEN[0]);
      else DV.say("Such dir eine Leinwand aus! Pfeile und Leertaste.");
    };
    self.key = function (k, down, rep) {
      if (picker) {
        if (!down) return;
        if (k === "l") pickSel = Math.max(0, pickSel - 1); if (k === "r") pickSel = Math.min(FORMEN.length - 1, pickSel + 1);
        if (k === "u") pickSel = Math.max(0, pickSel - 4); if (k === "d") pickSel = Math.min(FORMEN.length - 1, pickSel + 4);
        if (k === "s") { picker = false; setForm(FORMEN[pickSel]); }
        return;
      }
      if (k !== "s") return;
      if (down && !rep) {
        var i = hitBtn(cursor);
        if (i !== -1) { press(i); return; }
        startStroke(cursor);
      } else if (!down) endStroke();
    };
    self.tick = function (dt) {
      if (picker || !box) return;
      var vx = (DV.held.r ? 1 : 0) - (DV.held.l ? 1 : 0), vy = (DV.held.d ? 1 : 0) - (DV.held.u ? 1 : 0);
      if (vx || vy) {
        var sp = 240 * dt / (vx && vy ? Math.SQRT2 : 1);
        cursor.x = Math.max(4, Math.min(796, cursor.x + vx * sp)); cursor.y = Math.max(4, Math.min(596, cursor.y + vy * sp));
        if (painting && DV.held.s) { if (inside(cursor)) dab(cursor, false); else last = null; }
      }
      if (painting && DV.held.s && (tool === "spraydose" || tool === "spritzpinsel") && inside(cursor)) dab(cursor, false);
    };
    self.pointer = function (type, p) {
      if (picker) {
        if (type !== "down") return;
        pickerButtons().forEach(function (b, i) { if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { picker = false; setForm(FORMEN[i]); } });
        return;
      }
      cursor = { x: p.x, y: p.y };
      if (type === "down") { var i = hitBtn(p); if (i !== -1) { press(i); return; } startStroke(p); }
      else if (type === "move" && painting) { if (inside(p)) dab(p, false); else last = null; }
      else if (type === "up") endStroke();
    };
    self.draw = function (c, now) {
      DV.room(c, "../images/spiel/cn/ort-atelier.webp");
      c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
      if (picker) {
        DV.outline(c, "Welche Leinwand?", 400, 70, 34, "#FFE14A");
        var icons = { quer: "leinwand-quer", hoch: "leinwand-hoch", quadrat: "leinwand-quer", rund: "leinwand-rund", oval: "leinwand-oval", herz: "leinwand-herz", sechseck: "leinwand-sechseck" };
        pickerButtons().forEach(function (b, i) {
          var on = i === pickSel;
          c.fillStyle = on ? "rgba(255,225,74,0.3)" : "rgba(255,246,225,0.12)"; DV.rr(c, b.x, b.y, b.w, b.h, 18); c.fill();
          if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; c.stroke(); }
          DV.fit(c, DV.img(icons[b.f.id]), b.x + 20, b.y + 14, b.w - 40, b.h - 56);
          DV.text(c, b.f.name, b.x + b.w / 2, b.y + b.h - 22, 18, "#FFFFFF", true);
        });
        DV.figure(c, DV.img("dv-palette"), 720, 590, 200, -1);
        return;
      }
      // the canvas
      c.save(); c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 18; c.shadowOffsetY = 8;
      shapePath(c, form.id, box.x, box.y, box.w, box.h); c.fillStyle = "#FFFDF7"; c.fill(); c.restore();
      c.save(); shapePath(c, form.id, box.x, box.y, box.w, box.h); c.clip(); c.drawImage(layer, box.x, box.y, box.w, box.h); c.restore();
      shapePath(c, form.id, box.x, box.y, box.w, box.h); c.lineWidth = 6; c.strokeStyle = "#B88A3A"; c.stroke();
      if (opts.thema) { c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 70, 6, 660, 34, 14); c.fill(); DV.text(c, opts.thema, 400, 23, 15, "#FFE14A"); }
      // the buttons
      var hover = hitBtn(cursor);
      self.buttons.forEach(function (q, i) {
        var on = (q.kind === "tool" && q.id === tool) || (q.kind === "farbe" && q.f === farbe) || i === hover;
        c.fillStyle = C.choc; DV.rr(c, q.x - 2, q.y - 2, q.w + 4, q.h + 6, 10); c.fill();
        c.fillStyle = q.kind === "farbe" ? q.f.hex : on ? C.gold : "#FFF6E1"; DV.rr(c, q.x, q.y, q.w, q.h, 9); c.fill();
        if (on) { c.strokeStyle = i === hover ? "#FFFFFF" : "#FFE14A"; c.lineWidth = 4; DV.rr(c, q.x - 4, q.y - 4, q.w + 8, q.h + 8, 12); c.stroke(); }
        if (q.icon) DV.fit(c, q.icon, q.x + 4, q.y + 4, q.w - 8, q.h - 8);
        if (q.text) DV.text(c, q.text, q.x + q.w / 2, q.y + q.h / 2 + 1, 22, C.choc, true);
      });
      if (tool === "schablonen") { var sl = DV.img("schablone-" + SCHABLONEN[schabl]); DV.fit(c, sl, 690, 300, 50, 50); }
      // the brush
      c.strokeStyle = C.choc; c.lineWidth = 4; c.beginPath(); c.arc(cursor.x, cursor.y, 11, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = tool === "meisterpinsel" ? "hsl(" + hue + ",90%,60%)" : farbe.hex; c.lineWidth = 3; c.stroke();
      if (spruch && now - spruchT < 4000) {
        DV.figure(c, DV.img("dv-idee"), 742, 590, 130, -1);
        c.fillStyle = "#FFF6E1"; DV.rr(c, 470, 470, 210, 66, 14); c.fill(); c.strokeStyle = C.choc; c.lineWidth = 3; c.stroke();
        DV.wrap(c, spruch, 480, 476, 192, 13, C.choc, "left", 15);
      }
    };
    self.noBar = true;
    self.auto = function () {
      if (picker) { picker = false; setForm(FORMEN[0]); return; }
      if (striche < (opts.min || 20)) {
        self.autoN = (self.autoN || 0) + 1;
        var a = self.autoN * 0.7; var p = { x: box.x + box.w / 2 + Math.cos(a) * box.w * 0.18, y: box.y + box.h * 0.45 + Math.sin(a * 1.3) * box.h * 0.15 };
        startStroke(p); dab({ x: p.x + 20, y: p.y + 10 }, false); endStroke(); return;
      }
      if (opts.done) fertig();
    };
    self.probe = function () { return { striche: striche, form: form && form.id }; };
    return self;
  };
})();
