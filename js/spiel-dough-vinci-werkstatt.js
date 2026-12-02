/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: painting techniques (2)

     perspektive   things far away look smaller: give each the right size,
                   or put them in the right order from front to back
     skulptur      build a sculpture piece by piece like the sketch
     restaurierung find the damage in a painting and repair it
     aktion        the classic museum game: throw paint (js/spiel-dough-vinci.js)
     ausstellung   hang the pictures so every visitor finds a favourite
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, C = DV.C, T = DV.T;

  /* ===================================================================
     PERSPEKTIVE
     p: { modus: "groesse" | "reihe", dinge: [img names], raum }
     groesse: every thing stands at its place on the floor; ↑ ↓ make it
       bigger or smaller until it fits the perspective lines.
     reihe: the things have fixed sizes; swap them so the biggest stands
       in front and the smallest far back.
     =================================================================== */
  var HORIZONT = 210, VP = { x: 400, y: 210 }, BODEN = 560;
  function tiefe(y) { return (y - HORIZONT) / (BODEN - HORIZONT); }      // 0 at the horizon, 1 in front
  T.perspektive = function (p, done) {
    var dinge = p.dinge || ["sockel", "saeule2", "verhuellt", "staffelei", "kapitell"];
    var reihe = p.modus === "reihe";
    var n = dinge.length, sel = 0, fehler = 0, fertig = false, zuege = 0, held = -1;
    var slots = [];
    for (var i = 0; i < n; i++) {
      var t = 0.18 + 0.82 * Math.pow((n - i) / n, 1.25), side = i % 2 ? 1 : -1;
      var y = HORIZONT + t * (BODEN - HORIZONT), x = VP.x + side * (60 + 230 * t);
      slots.push({ x: x, y: y, soll: 210 * t });
    }
    // groesse: wrong sizes to start with; reihe: fixed sizes shuffled
    var items = dinge.map(function (d, i2) {
      var s = slots[i2].soll, f = [0.45, 1.7, 0.6, 1.5, 0.5, 1.8][i2 % 6];
      return { img: d, h: reihe ? 0 : Math.round(s * f), soll: s };
    });
    var order = [];
    if (reihe) {
      var sizes = slots.map(function (s) { return s.soll; });
      for (var q = 0; q < n; q++) order.push(q);
      for (var k = n - 1; k > 0; k--) { var r = Math.floor(DV.rnd(k * 3.7 + 9) * (k + 1)), tt = order[k]; order[k] = order[r]; order[r] = tt; }
      if (order.every(function (v, j) { return v === j; })) { order[0] = 1; order[1] = 0; }
      items.forEach(function (it, j) { it.h = sizes[j]; });
    }
    function ok(i3) { return reihe ? order[i3] === i3 : Math.abs(items[i3].h - slots[i3].soll) <= slots[i3].soll * 0.09; }
    function check() {
      for (var i4 = 0; i4 < n; i4++) if (!ok(i4)) return;
      fertig = true; DV.sfx("fertig"); DV.say("Jetzt stimmt die Perspektive: vorne gross, hinten klein!");
      window.setTimeout(function () { done(reihe ? (zuege <= n ? 3 : zuege <= n * 2 ? 2 : 1) : (zuege <= n * 9 ? 3 : zuege <= n * 16 ? 2 : 1)); }, 1200);
    }
    function grow(dir) {
      if (fertig || reihe) return;
      var it = items[sel]; it.h = Math.max(20, Math.min(300, it.h + dir * Math.max(4, it.soll * 0.06))); zuege++;
      if (ok(sel)) { DV.sfx("pling"); DV.say("Passt!"); } else DV.sfx("klick");
      check();
    }
    function pick(i5) {
      if (fertig || !reihe) return;
      if (held === -1) { held = i5; DV.sfx("klick"); DV.say("Mit wem tauschen? Geh hin und drück die Leertaste."); return; }
      if (held !== i5) { var t2 = order[held]; order[held] = order[i5]; order[i5] = t2; zuege++; DV.sfx("plopp"); }
      held = -1; check();
    }
    function drawThing(c, it, sl, on, now) {
      var img = DV.img(it.img);
      c.fillStyle = "rgba(20,8,10,0.3)"; c.beginPath(); c.ellipse(sl.x, sl.y, Math.max(8, it.h * 0.28), Math.max(3, it.h * 0.06), 0, 0, Math.PI * 2); c.fill();
      DV.figure(c, img, sl.x, sl.y, it.h, 1);
      if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 4; c.setLineDash([6, 5]); c.beginPath(); c.ellipse(sl.x, sl.y, Math.max(20, it.h * 0.35), Math.max(8, it.h * 0.1), 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
    }
    return {
      name: "perspektive", title: "Perspektive",
      tasten: reihe ? { pfeile: "lr", leer: "Nehmen / Tauschen" } : { pfeile: "alle", leer: "Prüfen" },
      enter: function () {
        DV.say(reihe ? "Was weit weg ist, sieht klein aus. Stell das Grösste nach vorne und das Kleinste nach hinten! ← → wählen, Leertaste nimmt und tauscht."
          : "Was weit weg ist, sieht kleiner aus. ← → wählt ein Ding, ↑ macht es grösser, ↓ kleiner. Die gestrichelte Höhe zeigt, wie gross es dort sein darf.");
      },
      key: function (k, down) {
        if (!down || fertig) return;
        var list = slots.map(function (s, i6) { return { i: i6, x: s.x }; }).sort(function (a, b) { return a.x - b.x; });
        var pos = 0; list.forEach(function (o, j) { if (o.i === sel) pos = j; });
        if (k === "l") sel = list[Math.max(0, pos - 1)].i;
        if (k === "r") sel = list[Math.min(n - 1, pos + 1)].i;
        if (k === "u") grow(1);
        if (k === "d") grow(-1);
        if (k === "s") { if (reihe) pick(sel); else DV.say(ok(sel) ? "Das passt genau." : items[sel].h > slots[sel].soll ? "Zu gross für so weit hinten." : "Zu klein für so weit vorne."); }
      },
      tick: function (dt) { if (!reihe && !fertig) { var k = DV.repeat(dt); if (k === "u") grow(1); if (k === "d") grow(-1); } },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        var best = -1, bd = 1e9;
        slots.forEach(function (s, i7) { var d = Math.hypot(pt.x - s.x, pt.y - (s.y - 40)); if (d < bd) { bd = d; best = i7; } });
        if (best === -1 || bd > 140) return;
        if (reihe) { sel = best; pick(best); return; }
        if (best === sel) grow(pt.y < slots[sel].y - items[sel].h / 2 ? 1 : -1); else sel = best;
      },
      draw: function (c, now) {
        DV.room(c, p.raum || "ort-gang2"); c.fillStyle = "rgba(20,8,10,0.35)"; c.fillRect(0, 0, 800, 600);
        // perspective lines to the vanishing point
        c.strokeStyle = "rgba(255,225,74,0.55)"; c.lineWidth = 2;
        [-420, -200, 0, 200, 420, 700, -700].forEach(function (dx) { c.beginPath(); c.moveTo(VP.x, VP.y); c.lineTo(VP.x + dx * 1.6, 620); c.stroke(); });
        c.beginPath(); c.moveTo(0, HORIZONT); c.lineTo(800, HORIZONT); c.stroke();
        c.fillStyle = "#FFE14A"; c.beginPath(); c.arc(VP.x, VP.y, 6, 0, Math.PI * 2); c.fill();
        var idx = slots.map(function (s, i8) { return i8; }).sort(function (a, b) { return slots[a].y - slots[b].y; });
        idx.forEach(function (i9) {
          var sl = slots[i9], it = reihe ? items[order[i9]] : items[i9];
          if (!reihe) {   // how tall it may be here
            c.strokeStyle = ok(i9) ? "rgba(123,214,107,0.9)" : "rgba(255,255,255,0.6)"; c.lineWidth = 2; c.setLineDash([4, 4]);
            c.beginPath(); c.moveTo(sl.x - 26, sl.y - sl.soll); c.lineTo(sl.x + 26, sl.y - sl.soll); c.stroke(); c.setLineDash([]);
          }
          drawThing(c, it, sl, i9 === sel || i9 === held, now);
          if (ok(i9) && !fertig) DV.text(c, "✓", sl.x + 26, sl.y - 12, 20, "#7BD66B", true);
        });
      },
      auto: function () {
        if (fertig) return;
        for (var i0 = 0; i0 < n; i0++) {
          if (!ok(i0)) {
            sel = i0;
            if (reihe) { if (held === -1) pick(i0); else { var w = order.indexOf(held); pick(order.indexOf(i0) === -1 ? w : order.indexOf(i0)); } return; }
            grow(items[i0].h < slots[i0].soll ? 1 : -1); return;
          }
        }
      },
      probe: function () { return { ok: slots.map(function (s, i1) { return ok(i1) ? 1 : 0; }).join("") }; }
    };
  };

  /* ===================================================================
     SKULPTUR – build the sculpture of the sketch from bottom to top.
     ← → choose a piece on the shelf, ↑ turns it round, space puts it on
     top, ↓ takes the top piece off again.
     p: { ziel: [piece...], extra: [piece...], schatten: true }
     A piece: picture name, or a shape "wuerfel:Rot", "kugel:Gelb",
     "kegel:Blau", "zylinder:Grün", "ring:Gold"; "^" after a name = turned.
     =================================================================== */
  var HOCH = { sockel: 46, saeule2: 120, kapitell: 46, bueste: 110, verhuellt: 118, hand: 96, fuss: 60, auge: 64, steine: 56, wuerfel: 64, kugel: 64, kegel: 70, zylinder: 70, ring: 66, brocken: 52 };
  var BREIT = { sockel: 140, saeule2: 92, kapitell: 120, bueste: 92, verhuellt: 96, hand: 70, fuss: 90, auge: 90, steine: 100, wuerfel: 64, kugel: 64, kegel: 70, zylinder: 62, ring: 66, brocken: 80 };
  function teil(code) {
    var turned = code.slice(-1) === "^", c2 = turned ? code.slice(0, -1) : code, parts = c2.split(":");
    return { name: parts[0], farbe: parts[1] ? (DV.farbe(parts[1]) || DV.farbe("Gold")).hex : null, turned: turned, code: code };
  }
  function drawTeil(c, t, x, yBottom, k, shadow) {
    var h = (HOCH[t.name] || 60) * k, w = (BREIT[t.name] || 60) * k;
    c.save(); c.translate(x, yBottom - h / 2);
    if (t.turned) c.rotate(Math.PI);
    if (shadow) c.globalAlpha = 0.85;
    if (t.farbe || shadow) {
      var col = shadow ? "#2A1A14" : t.farbe;
      c.fillStyle = col; c.strokeStyle = C.choc; c.lineWidth = 3;
      if (t.name === "wuerfel") { c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.fill(); c.stroke(); if (!shadow) { c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(-w / 2 + 4, -h / 2 + 4, w - 8, 10); } }
      else if (t.name === "kugel") { c.beginPath(); c.arc(0, 0, w / 2, 0, Math.PI * 2); c.fill(); c.stroke(); if (!shadow) { c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.arc(-w * 0.15, -h * 0.18, w * 0.13, 0, Math.PI * 2); c.fill(); } }
      else if (t.name === "kegel") { c.beginPath(); c.moveTo(0, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fill(); c.stroke(); }
      else if (t.name === "zylinder") { c.beginPath(); c.rect(-w / 2, -h / 2 + 8, w, h - 16); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, -h / 2 + 8, w / 2, 8, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, h / 2 - 8, w / 2, 8, 0, 0, Math.PI); c.stroke(); }
      else if (t.name === "ring") { c.lineWidth = 16 * k; c.strokeStyle = C.choc; c.beginPath(); c.arc(0, 0, w / 2 - 8 * k, 0, Math.PI * 2); c.stroke(); c.lineWidth = 10 * k; c.strokeStyle = col; c.stroke(); }
      else { var im = DV.img(t.name); if (DV.ready(im)) { if (shadow) { c.drawImage(silhouette(im), -w / 2, -h / 2, w, h); } else c.drawImage(im, -w / 2, -h / 2, w, h); } }
    } else { var im2 = DV.img(t.name); if (DV.ready(im2)) c.drawImage(im2, -w / 2, -h / 2, w, h); }
    c.restore();
    return h;
  }
  var silCache = {};
  function silhouette(img) {
    if (silCache[img.src]) return silCache[img.src];
    var c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#2A1A14"; x.fillRect(0, 0, c.width, c.height);
    silCache[img.src] = c; return c;
  }
  T.skulptur = function (p, done) {
    var ziel = p.ziel.map(teil), regal = p.ziel.concat(p.extra || []).map(function (s) { return s.replace("^", ""); });
    regal = regal.filter(function (v, i) { return regal.indexOf(v) === i; });
    regal.sort(function (a, b) { return DV.rnd(a.length * 7 + a.charCodeAt(0)) - DV.rnd(b.length * 7 + b.charCodeAt(0)); });
    var stapel = [], sel = 0, turned = false, fehler = 0, fertig = false, wobble = null;
    function put() {
      if (fertig) return;
      var t = teil(regal[sel] + (turned ? "^" : "")), want = ziel[stapel.length];
      if (!want) return;
      if (t.code !== want.code) {
        fehler++; wobble = { t: t, t0: performance.now() }; DV.sfx("falsch");
        DV.say(t.name === want.name && t.farbe === want.farbe ? "Richtiges Teil, aber verkehrt herum! ↑ dreht es." : "Plumps! Das gehört nicht dahin. Schau auf die Skizze: Was kommt als Nächstes?");
        return;
      }
      stapel.push(t); DV.sfx("plopp");
      if (stapel.length === ziel.length) {
        fertig = true; DV.sfx("fertig"); DV.say(p.schatten ? "Genau wie der Schatten!" : "Die Skulptur steht!");
        window.setTimeout(function () { done(fehler === 0 ? 3 : fehler <= 2 ? 2 : 1); }, 1300);
      } else DV.say("Gut! Noch " + (ziel.length - stapel.length) + " Teile.");
    }
    function drawStack(c, list, x, base, k, shadow) {
      var y = base;
      list.forEach(function (t) { y -= drawTeil(c, t, x, y, k, shadow) - 2 * k; });
      return y;
    }
    function slotX(i) { var w = Math.min(110, 680 / regal.length); return 400 - (regal.length - 1) * w / 2 + i * w; }
    return {
      name: "skulptur", title: "Skulpturen bauen",
      tasten: { pfeile: "alle", leer: "Aufsetzen" },
      enter: function () { DV.say(p.schatten ? "Nur der Schatten ist noch da! Bau die Skulptur nach: ← → Teil wählen, ↑ drehen, Leertaste aufsetzen, ↓ oberstes Teil weg." : "Bau die Skulptur wie auf der Skizze, von unten nach oben: ← → Teil wählen, ↑ drehen, Leertaste aufsetzen, ↓ oberstes Teil weg."); },
      key: function (k, down) {
        if (!down || fertig) return;
        if (k === "l") { sel = (sel + regal.length - 1) % regal.length; turned = false; }
        if (k === "r") { sel = (sel + 1) % regal.length; turned = false; }
        if (k === "u") { turned = !turned; DV.sfx("dreh"); }
        if (k === "d" && stapel.length) { stapel.pop(); DV.sfx("klick"); }
        if (k === "s") put();
      },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        if (pt.y > 430) { for (var i = 0; i < regal.length; i++) if (Math.abs(pt.x - slotX(i)) < 46) { if (sel === i) put(); else { sel = i; turned = false; } return; } }
        if (pt.x > 430 && pt.x < 700 && pt.y < 420) put();
        if (pt.x > 700 && pt.y < 120) { turned = !turned; DV.sfx("dreh"); }
      },
      draw: function (c, now) {
        DV.room(c, p.raum || "ort-skulptur"); c.fillStyle = "rgba(20,8,10,0.45)"; c.fillRect(0, 0, 800, 600);
        // the sketch on paper
        c.fillStyle = "#F7EFD9"; DV.rr(c, 40, 30, 260, 380, 10); c.fill(); c.strokeStyle = "#C9B48A"; c.lineWidth = 2; c.stroke();
        DV.text(c, p.schatten ? "Schatten" : "Skizze", 170, 54, 17, C.choc, true);
        drawStack(c, ziel, 170, 392, 0.85, !!p.schatten);
        // the plinth where it is built
        c.fillStyle = "#D9CDBA"; DV.rr(c, 470, 396, 200, 24, 6); c.fill(); c.strokeStyle = C.choc; c.lineWidth = 3; c.stroke();
        drawStack(c, stapel, 570, 398, 0.95, false);
        if (wobble && now - wobble.t0 < 700) {
          var a = (now - wobble.t0) / 700; c.save(); c.globalAlpha = 1 - a; c.translate(570 + a * 120, -40 + a * a * 300); c.rotate(a * 3);
          drawTeil(c, wobble.t, 0, 0, 0.95, false); c.restore();
        }
        // the shelf
        c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 30, 440, 740, 100, 18); c.fill();
        regal.forEach(function (code, i) {
          var t = teil(code + (i === sel && turned ? "^" : "")), x = slotX(i), k = 0.62;
          if (i === sel) { c.fillStyle = "rgba(255,225,74,0.25)"; DV.rr(c, x - 48, 446, 96, 88, 14); c.fill(); c.strokeStyle = "#FFE14A"; c.lineWidth = 4; c.stroke(); }
          var h = (HOCH[t.name] || 60) * k; drawTeil(c, t, x, 490 + Math.min(40, h / 2), k, false);
        });
        if (!fertig) { DV.text(c, "↑ drehen", 740, 70, 14, "#FFF6E1", true); }
        DV.figure(c, DV.img(fertig ? "dv-jubelt" : "dv-idee"), 735, 420, 150, -1);
      },
      auto: function () {
        if (fertig) return;
        var want = ziel[stapel.length]; if (!want) return;
        sel = regal.indexOf(want.code.replace("^", "")); turned = want.turned; put();
      },
      probe: function () { return { gebaut: stapel.length, ziel: ziel.length }; }
    };
  };

  /* ===================================================================
     RESTAURIERUNG – an old painting is damaged. Move the magnifying glass
     (arrows), find the damage, choose the right thing below (colour,
     sponge for dirt, palette knife for cracks) and press the space bar.
     Some damage only shows under the magnifying glass.
     p: { bild, schaeden: n, noir: true (Choc Noir points to hidden damage) }
     =================================================================== */
  T.restaurierung = function (p, done) {
    var img = DV.bild(p.bild), PX = 110, PY = 24, PW = 580, PH = 386;
    var lupe = { x: 400, y: 220 }, sel = 0, fehler = 0, fertig = false, schaeden = null, werkzeuge = null, hinweis = null, hinweisT = 0;
    var cursorRow = false;                                   // true: the cursor is down in the tool row
    function build() {
      var px = DV.pixels(img, 60, 40); if (!px) return;
      var n = p.schaeden || 6, list = [], types = ["loch", "fleck", "riss"], tries = 0;
      while (list.length < n && tries++ < 400) {
        var x = 0.1 + DV.rnd(tries * 3.1 + n) * 0.8, y = 0.12 + DV.rnd(tries * 5.7 + n) * 0.76;
        if (list.some(function (d) { return Math.hypot((d.x - x) * 1.5, d.y - y) < 0.2; })) continue;
        var art = types[list.length % 3];
        if (art === "riss" && !DV.hat("spachtel") && !p.immer) art = "loch";
        if (art === "fleck" && !DV.hat("schwamm") && !p.immer) art = "loch";
        var ix = Math.floor(x * 60), iy = Math.floor(y * 40), o = (iy * 60 + ix) * 4;
        var hex = DV.toHex([px[o], px[o + 1], px[o + 2]]);
        list.push({ x: x, y: y, r: 0.05 + DV.rnd(tries) * 0.03, art: art, hex: hex, versteckt: list.length >= Math.ceil(n * 0.6), done: false, seed: tries * 11 });
      }
      schaeden = list;
      // the tool row: the colours the holes need (named after the nearest book colour) + a decoy, sponge, knife
      var pool = [];
      list.forEach(function (d) { if (d.art === "loch") { var f = DV.naechste(d.hex); d.farbe = f.name; if (pool.indexOf(f.name) === -1) pool.push(f.name); } });
      var decoy = ["Pink", "Limette", "Türkis", "Violett"].filter(function (nm) { return DV.farbe(nm) && pool.indexOf(nm) === -1; })[0];
      if (decoy) pool.splice(Math.floor(pool.length / 2), 0, decoy);
      werkzeuge = pool.map(function (nm) { return { kind: "farbe", name: nm, hex: DV.farbe(nm).hex }; });
      if (list.some(function (d) { return d.art === "fleck"; })) werkzeuge.push({ kind: "schwamm", name: "Schwamm" });
      if (list.some(function (d) { return d.art === "riss"; })) werkzeuge.push({ kind: "spachtel", name: "Spachtel" });
    }
    function abs(d) { return { x: PX + d.x * PW, y: PY + d.y * PH, r: d.r * PW }; }
    function sichtbar(d) { if (!d.versteckt) return true; var a = abs(d); return Math.hypot(a.x - lupe.x, a.y - lupe.y) < 70 + (DV.hat("projektor") ? 30 : 0); }
    function unter() {
      var best = null, bd = 1e9;
      schaeden.forEach(function (d) { if (d.done) return; var a = abs(d), dd = Math.hypot(a.x - lupe.x, a.y - lupe.y); if (dd < a.r + 22 && dd < bd && sichtbar(d)) { bd = dd; best = d; } });
      return best;
    }
    function apply() {
      if (fertig || !schaeden) return;
      var d = unter(), w = werkzeuge[sel];
      if (!d) { DV.say("Hier ist nichts kaputt. Such mit der Lupe weiter!"); return; }
      var right = d.art === "loch" ? w.kind === "farbe" && w.name === d.farbe : d.art === "fleck" ? w.kind === "schwamm" : w.kind === "spachtel";
      if (!right) {
        fehler++; DV.sfx("falsch");
        DV.say(d.art === "loch" ? (w.kind === "farbe" ? "Die Farbe passt nicht ganz. Schau genau, welche Farbe rundherum ist." : "Hier fehlt Farbe. Nimm einen Farbtopf.") : d.art === "fleck" ? "Das ist Schmutz. Den wischt man mit dem Schwamm weg." : "Ein Riss! Der wird mit dem Spachtel gefüllt.");
        return;
      }
      d.done = true; d.t = performance.now(); DV.sfx("pling");
      var left = schaeden.filter(function (x) { return !x.done; }).length;
      if (!left) { fertig = true; DV.sfx("fertig"); DV.say("Wie neu! Das Bild ist gerettet."); window.setTimeout(function () { done(DV.sterne(fehler, schaeden.length * 0.6)); }, 1300); }
      else DV.say("Repariert! Noch " + left + " Schäden" + (schaeden.some(function (x) { return !x.done && x.versteckt; }) ? ", manche sieht man nur unter der Lupe." : "."));
    }
    function toolX(i) { var g = Math.min(96, 660 / werkzeuge.length); return 400 - (werkzeuge.length - 1) * g / 2 + i * g; }
    var self = {
      name: "restaurierung", title: "Restaurierung",
      tasten: { pfeile: "alle", leer: "Reparieren" },
      enter: function () { DV.say("Ein Bild ist kaputt! Mit den Pfeilen fährst du mit der Lupe darüber. Ganz unten wählst du Farbe, Schwamm oder Spachtel (↓ bis in die Reihe, Leertaste). Dann Lupe auf den Schaden und Leertaste."); },
      tick: function (dt, now) {
        if (!schaeden) { build(); return; }
        if (fertig) return;
        if (!cursorRow) {
          var vx = (DV.held.r ? 1 : 0) - (DV.held.l ? 1 : 0), vy = (DV.held.d ? 1 : 0) - (DV.held.u ? 1 : 0);
          if (vx || vy) {
            lupe.x = Math.max(PX, Math.min(PX + PW, lupe.x + vx * 260 * dt));
            var ny = lupe.y + vy * 260 * dt;
            if (ny > PY + PH + 10) { cursorRow = true; DV.held.d = false; } else lupe.y = Math.max(PY, ny);
          }
        } else {
          var k = DV.repeat(dt);
          if (k === "l") sel = Math.max(0, sel - 1);
          if (k === "r") sel = Math.min(werkzeuge.length - 1, sel + 1);
        }
        if (p.noir && now - hinweisT > 14000) {
          var h = schaeden.filter(function (d) { return !d.done && d.versteckt; })[0];
          if (h) { hinweis = h; hinweisT = now; DV.say("Choc Noir: «Da, bei meiner Lupe. Da stimmt etwas nicht.»"); }
        }
      },
      key: function (k, down, rep) {
        if (!down || fertig || !schaeden) return;
        if (cursorRow) {
          if (k === "l") sel = Math.max(0, sel - 1);
          if (k === "r") sel = Math.min(werkzeuge.length - 1, sel + 1);
          if (k === "u") { cursorRow = false; lupe.y = PY + PH - 20; }
          if (k === "s" && !rep) { cursorRow = false; DV.sfx("klick"); DV.say(werkzeuge[sel].name + " in der Hand. Jetzt die Lupe auf einen Schaden."); }
          return;
        }
        if (k === "s" && !rep) apply();
      },
      pointer: function (type, pt) {
        if (fertig || !schaeden) return;
        if (type === "down" && pt.y > PY + PH + 20) { for (var i = 0; i < werkzeuge.length; i++) if (Math.abs(pt.x - toolX(i)) < 40) { sel = i; DV.sfx("klick"); } return; }
        if (type === "down" || type === "move") { lupe.x = Math.max(PX, Math.min(PX + PW, pt.x)); lupe.y = Math.max(PY, Math.min(PY + PH, pt.y - (DV.touch ? 50 : 0))); }
        if (type === "up" && DV.touch) apply();
        if (type === "down" && !DV.touch) apply();
      },
      draw: function (c, now) {
        DV.room(c, p.raum || "ort-restaurierung"); c.fillStyle = "rgba(20,8,10,0.5)"; c.fillRect(0, 0, 800, 600);
        c.fillStyle = "#B88A3A"; DV.rr(c, PX - 14, PY - 14, PW + 28, PH + 28, 8); c.fill(); c.strokeStyle = C.choc; c.lineWidth = 4; c.stroke();
        if (!DV.ready(img) || !schaeden) return;
        c.drawImage(img, PX, PY, PW, PH);
        // a yellowed old varnish over the whole picture until it is done
        if (!fertig) { c.fillStyle = "rgba(150,110,40,0.16)"; c.fillRect(PX, PY, PW, PH); }
        schaeden.forEach(function (d) {
          var a = abs(d);
          if (d.done) { var f = Math.min(1, (now - d.t) / 600); if (f < 1) { c.strokeStyle = "rgba(255,255,255," + (1 - f) + ")"; c.lineWidth = 4; c.beginPath(); c.arc(a.x, a.y, a.r + 10 * f, 0, Math.PI * 2); c.stroke(); } return; }
          var vis = sichtbar(d), alpha = d.versteckt ? (vis ? 0.9 : 0.12) : 1;
          c.save(); c.globalAlpha = alpha;
          if (d.art === "loch") {
            c.fillStyle = "#EFE6D2"; c.beginPath();
            for (var i = 0; i <= 12; i++) { var an = i / 12 * Math.PI * 2, rr = a.r * (0.7 + 0.45 * DV.rnd(d.seed + i)); c.lineTo(a.x + Math.cos(an) * rr, a.y + Math.sin(an) * rr); }
            c.closePath(); c.fill(); c.strokeStyle = "rgba(90,60,30,0.7)"; c.lineWidth = 2; c.stroke();
          } else if (d.art === "fleck") {
            c.fillStyle = "rgba(92,64,30,0.65)"; DV.splat(c, a.x, a.y, a.r * 0.8, "rgba(92,64,30,0.65)", d.seed);
          } else {
            c.strokeStyle = "rgba(30,18,10,0.9)"; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x - a.r, a.y - a.r * 0.5);
            for (var j = 1; j <= 6; j++) c.lineTo(a.x - a.r + j * a.r / 3, a.y - a.r * 0.5 + (DV.rnd(d.seed + j) - 0.3) * a.r);
            c.stroke();
          }
          c.restore();
        });
        if (hinweis && !hinweis.done && now - hinweisT < 5000) {
          var h = abs(hinweis); c.strokeStyle = "#45D6DC"; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.arc(h.x, h.y, h.r + 26 + Math.sin(now / 150) * 4, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
        // the magnifying glass
        if (!fertig) {
          c.strokeStyle = C.choc; c.lineWidth = 9; c.beginPath(); c.arc(lupe.x, lupe.y, 34, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = cursorRow ? "#B8A584" : "#F2B632"; c.lineWidth = 5; c.stroke();
          c.strokeStyle = C.choc; c.lineWidth = 10; c.beginPath(); c.moveTo(lupe.x + 25, lupe.y + 25); c.lineTo(lupe.x + 50, lupe.y + 50); c.stroke();
          c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.arc(lupe.x, lupe.y, 31, 0, Math.PI * 2); c.fill();
        }
        // the tools
        c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 40, PY + PH + 24, 720, 90, 18); c.fill();
        werkzeuge.forEach(function (w, i) {
          var x = toolX(i), y = PY + PH + 66, on = i === sel;
          if (w.kind === "farbe") DV.topf(c, x, y, 24, w.hex, on);
          else {
            if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.stroke(); }
            DV.fit(c, DV.img(w.kind === "schwamm" ? "schwamm" : "spachtel2"), x - 30, y - 30, 60, 60);
          }
          if (cursorRow && on) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.arc(x, y, 40, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
        });
        if (p.noir) DV.figure(c, DV.img("cn-lupe"), 748, 300, 150, -1);
        var left = schaeden.filter(function (x) { return !x.done; }).length;
        c.fillStyle = C.dark; DV.rr(c, 14, 14, 92, 34, 14); c.fill(); DV.text(c, left + " ✗", 60, 31, 18, left ? "#FFB0A0" : "#7BD66B", true);
      },
      auto: function () {
        if (!schaeden || fertig) return;
        var d = schaeden.filter(function (x) { return !x.done; })[0]; if (!d) return;
        var a = abs(d); lupe.x = a.x; lupe.y = a.y;
        for (var i = 0; i < werkzeuge.length; i++) {
          var w = werkzeuge[i];
          if ((d.art === "loch" && w.name === d.farbe) || (d.art === "fleck" && w.kind === "schwamm") || (d.art === "riss" && w.kind === "spachtel")) sel = i;
        }
        apply();
      },
      probe: function () { return schaeden ? { left: schaeden.filter(function (x) { return !x.done; }).length } : null; }
    };
    return self;
  };

  /* ===================================================================
     AKTION – the classic museum game on one painting.
     p: { bild (number in the museum list), sekunden, saal, noir }
     =================================================================== */
  T.aktion = function (p, done) {
    return {
      name: "aktion", title: "Action Painting", tasten: { aus: true },
      enter: function () {
        var self = this;
        window.setTimeout(function () {
          DV.zeigeKlassik(true);
          window.DVKlassik.malen({
            bild: p.bild || 0, sekunden: p.sekunden || 90, saal: p.saal || 0, noir: p.noir !== false, kanone: DV.hat("farbkanone"),
            onEnde: function (r) {
              DV.zeigeKlassik(false);
              if (r.chaos) DV.save.chaos = (DV.save.chaos || 0) + r.chaos;
              if (r.gewonnen) done(r.fehl <= 2 ? 3 : r.fehl <= 6 ? 2 : 1);
              else done(0);
            }
          });
        }, 30);
      },
      draw: function (c) { DV.room(c, "ort-klassik", "nacht"); },
      auto: function () {
        var K = window.DVKlassik; if (!K) return;
        var ph = K.phase();
        if (ph === "cut") K.weiter(); else if (ph === "paint") K.autoGewinn();
      }
    };
  };
  /* While the classic game runs, the test helper keeps pressing for it too. */
  if (DV.AUTO) window.setInterval(function () {
    var K = window.DVKlassik; if (!K || !document.body.classList.contains("dv-klassik")) return;
    var ph = K.phase();
    if (ph === "cut") K.weiter(); else if (ph === "paint") K.autoGewinn(); else if (ph === "putzen") K.autoPutzen(); else if (ph === "over") K.autoAusgang(1);
  }, 120);

  /* ===================================================================
     AUSSTELLUNG – the opening of Dough Vinci's exhibition. Every visitor
     tells what they like; hang a picture on each wall place so that the
     visitor standing in front of it is happy.
     p: { gaeste: [{ who, wunsch, tag }], bilder: [{ file, titel, tags }] }
     =================================================================== */
  T.ausstellung = function (p, done) {
    var gaeste = p.gaeste, bilder = p.bilder, n = gaeste.length;
    var haengt = gaeste.map(function () { return -1; }), sel = 0, pick = 0, fehler = 0, fertig = false, mode = "platz";
    function slot(i) { var w = 640 / n; return { x: 80 + w * i + w / 2, y: 150 }; }
    function passt(i) { return haengt[i] !== -1 && bilder[haengt[i]].tags.indexOf(gaeste[i].tag) !== -1; }
    function haenge(bi) {
      if (fertig) return;
      var used = haengt.indexOf(bi); if (used !== -1 && used !== sel) haengt[used] = -1;
      haengt[sel] = bi; DV.sfx("plopp");
      if (!passt(sel)) { fehler++; DV.say(DV.WHO[gaeste[sel].who].name + " runzelt die Stirn: «" + gaeste[sel].wunsch + "»"); }
      else DV.say(DV.WHO[gaeste[sel].who].name + " strahlt!");
      mode = "platz";
      if (gaeste.every(function (g, i) { return passt(i); })) {
        fertig = true; DV.sfx("fertig"); DV.say("Alle Gäste haben ihr Lieblingsbild gefunden. Die Vernissage ist ein Erfolg!");
        window.setTimeout(function () { done(fehler === 0 ? 3 : fehler <= 2 ? 2 : 1); }, 1400);
      } else if (passt(sel)) { for (var i = 0; i < n; i++) if (!passt(i)) { sel = i; break; } }
    }
    return {
      name: "ausstellung", title: "Die grosse Vernissage",
      tasten: { pfeile: "alle", leer: "Wählen" },
      enter: function () { DV.say("Jeder Gast sagt, was er mag. ← → wählt einen Platz an der Wand, Leertaste öffnet die Bilderkiste, ← → und Leertaste hängt ein Bild auf."); },
      key: function (k, down) {
        if (!down || fertig) return;
        if (mode === "platz") {
          if (k === "l") sel = (sel + n - 1) % n; if (k === "r") sel = (sel + 1) % n;
          if (k === "s" || k === "d") { mode = "kiste"; pick = Math.max(0, haengt[sel]); DV.say("«" + gaeste[sel].wunsch + "» Welches Bild passt?"); }
        } else {
          if (k === "l") pick = (pick + bilder.length - 1) % bilder.length; if (k === "r") pick = (pick + 1) % bilder.length;
          if (k === "u") mode = "platz";
          if (k === "s") haenge(pick);
        }
      },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        if (pt.y > 430) { var w = 700 / bilder.length; var i = Math.floor((pt.x - 50) / w); if (i >= 0 && i < bilder.length) { pick = i; haenge(i); } return; }
        for (var j = 0; j < n; j++) { var s = slot(j); if (Math.abs(pt.x - s.x) < 640 / n / 2 && pt.y < 420) { sel = j; mode = "kiste"; DV.say("«" + gaeste[j].wunsch + "» Tipp unten auf ein Bild."); } }
      },
      draw: function (c, now) {
        DV.room(c, p.raum || "ort-modern", p.licht || "abend");
        gaeste.forEach(function (g, i) {
          var s = slot(i), on = i === sel;
          c.fillStyle = C.choc; DV.rr(c, s.x - 62, s.y - 70, 124, 100, 6); c.fill();
          c.fillStyle = "#EFE4D0"; DV.rr(c, s.x - 56, s.y - 64, 112, 88, 4); c.fill();
          if (haengt[i] !== -1) DV.fit(c, DV.bild(bilder[haengt[i]].file), s.x - 56, s.y - 64, 112, 88, true);
          else DV.text(c, "?", s.x, s.y - 20, 30, "#B8A584", true);
          if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; DV.rr(c, s.x - 68, s.y - 76, 136, 112, 10); c.stroke(); }
          var pic = DV.WHO[g.who].pic(); DV.figure(c, pic, s.x, 420, Math.min(140, 560 / n), 1);
          c.fillStyle = passt(i) ? "#7BD66B" : on ? "#FFFFFF" : "rgba(255,246,225,0.88)"; DV.rr(c, s.x - 74, 200, 148, 60, 12); c.fill();
          DV.wrap(c, passt(i) ? "♥ Wunderbar!" : g.wunsch, s.x, 206, 136, 12.5, C.choc, "center", 15);
        });
        // the box of pictures
        c.fillStyle = mode === "kiste" ? "rgba(20,8,10,0.85)" : "rgba(20,8,10,0.6)"; DV.rr(c, 40, 432, 720, 110, 16); c.fill();
        var w = 700 / bilder.length;
        bilder.forEach(function (b, i) {
          var x = 50 + i * w, used = haengt.indexOf(i) !== -1;
          c.globalAlpha = used ? 0.45 : 1;
          DV.fit(c, DV.bild(b.file), x + 6, 442, w - 12, 66, true);
          c.globalAlpha = 1;
          DV.text(c, b.titel, x + w / 2, 524, 11, "#FFF6E1");
          if (mode === "kiste" && i === pick) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; c.strokeRect(x + 3, 439, w - 6, 72); }
        });
      },
      auto: function () {
        if (fertig) return;
        for (var i = 0; i < n; i++) if (!passt(i)) {
          sel = i; var want = gaeste[i].tag;
          for (var j = 0; j < bilder.length; j++) if (bilder[j].tags.indexOf(want) !== -1 && (haengt.indexOf(j) === -1 || !passt(haengt.indexOf(j)))) { haenge(j); return; }
          for (j = 0; j < bilder.length; j++) if (bilder[j].tags.indexOf(want) !== -1) { haenge(j); return; }
          return;
        }
      },
      probe: function () { return { haengt: haengt.join(",") }; }
    };
  };
})();
