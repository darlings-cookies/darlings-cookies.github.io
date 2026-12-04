/* =====================================================================
   Sweethearts Abenteuer – Kapitel 15: «Ich habe es versprochen»
   Reliability · own wishes · honesty. In ten parts, from Thursday to
   Saturday evening: Sweetheart promises Gold Standard to help bake a
   hundred cookies for the children's reading morning in the library.
   Then Charming Churro has two tickets for the circus with the flying
   trapeze, the same morning, only this once. The format of this file
   (teile, stadt, folgen …) is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.versprochen = "halten"     kept the promise, said no to the circus
                   | "fragen"     told Gold Standard honestly and found a way together
                   | "ausrede"    said he was ill, went to the circus, owned up afterwards
                   | "schwaenzen" just went to the circus, owned up afterwards
   Refers to: g.gerecht (Kapitel 4) and g.peinlich (Kapitel 14), always
   with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", KUECHE = "spiel/gs/ort-kueche.webp", PROMENADE = "spiel/sh/ort-promenade.webp",
    ZIRKUS = "spiel/sh/ab/ort-zirkus.webp", BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp",
    ZIMMER = "spiel/sh/ort-zimmer.webp";
  function zirkus(m) { return m.weg === "ausrede" || m.weg === "schwaenzen"; }
  function zeilen(api, txt, x, y, breite, size, align, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "center"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "center");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Gold Standards Einkaufszettel (a memory game at the market) ---------- */
  var WAREN = [
    { id: "mehl", name: "Mehl", soll: true }, { id: "gurke", name: "Gurke" }, { id: "butter", name: "Butter", soll: true }, { id: "senf", name: "Senf" },
    { id: "zimt", name: "Zimt", soll: true }, { id: "sardinen", name: "Sardinen" }, { id: "zucker", name: "Zucker", soll: true }, { id: "schoko", name: "Schokolade", soll: true }
  ];
  var NEIN = {
    gurke: "Eine Gurke? In Keksen? Mutig. Aber nein.",
    senf: "Senf-Kekse probiert vielleicht Biscoff. Die Kinder nicht.",
    sardinen: "Sardinen! Die Kinder würden schreien. Und nicht vor Freude."
  };
  function ware(c, id, x, y, ink) {
    c.strokeStyle = ink; c.lineWidth = 3; c.lineJoin = "round";
    if (id === "mehl") { c.fillStyle = "#F4EBD6"; c.beginPath(); c.moveTo(x - 26, y - 22); c.lineTo(x + 26, y - 22); c.lineTo(x + 30, y + 30); c.lineTo(x - 30, y + 30); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 20, y - 22); c.lineTo(x - 10, y - 34); c.lineTo(x + 10, y - 34); c.lineTo(x + 20, y - 22); c.stroke(); }
    if (id === "butter") { c.fillStyle = "#F7DC6F"; c.fillRect(x - 32, y - 14, 64, 34); c.strokeRect(x - 32, y - 14, 64, 34); c.fillStyle = "#FFF6C9"; c.fillRect(x - 32, y - 14, 64, 10); c.strokeRect(x - 32, y - 14, 64, 10); }
    if (id === "zucker") { c.fillStyle = "#FFFFFF"; [[-22, 4], [0, 4], [22, 4], [-11, -18], [11, -18]].forEach(function (p) { c.fillRect(x + p[0] - 10, y + p[1] - 10, 20, 20); c.strokeRect(x + p[0] - 10, y + p[1] - 10, 20, 20); }); }
    if (id === "zimt") { c.fillStyle = "#A0522D"; [-12, 10].forEach(function (d) { c.save(); c.translate(x + d, y); c.rotate(0.3); c.fillRect(-7, -30, 14, 60); c.strokeRect(-7, -30, 14, 60); c.restore(); }); }
    if (id === "schoko") { c.fillStyle = "#5A3A2E"; c.fillRect(x - 32, y - 20, 64, 40); c.strokeRect(x - 32, y - 20, 64, 40); c.strokeStyle = "#8C6A55"; c.lineWidth = 2; for (var i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - 32 + i * 16, y - 20); c.lineTo(x - 32 + i * 16, y + 20); c.stroke(); } c.beginPath(); c.moveTo(x - 32, y); c.lineTo(x + 32, y); c.stroke(); }
    if (id === "gurke") { c.fillStyle = "#6FAE4B"; c.beginPath(); c.ellipse(x, y, 34, 14, -0.3, 0, Math.PI * 2); c.fill(); c.stroke(); }
    if (id === "senf") { c.fillStyle = "#E7C12F"; c.fillRect(x - 18, y - 16, 36, 44); c.strokeRect(x - 18, y - 16, 36, 44); c.fillStyle = "#C5604F"; c.fillRect(x - 20, y - 28, 40, 12); c.strokeRect(x - 20, y - 28, 40, 12); }
    if (id === "sardinen") { c.fillStyle = "#9CB3C2"; [-10, 10].forEach(function (d) { c.beginPath(); c.ellipse(x, y + d, 26, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 24, y + d); c.lineTo(x + 36, y + d - 8); c.lineTo(x + 36, y + d + 8); c.closePath(); c.fill(); c.stroke(); }); }
  }
  var einkauf = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team, now = performance.now();
      t.phase = "lesen"; t.zeigBis = now + 6500; t.sel = 0; t.korb = {}; t.falsch = 0; t.sagt = null; t.fertig = false;
      api.hinweis("Merk dir den Zettel! Dann: Pfeile wählen, Leertaste in den Korb.");
    },
    taste: function (api, k) {
      var t = api.team, now = performance.now();
      if (t.fertig) return;
      if (t.phase === "lesen") { if (k === "space") { t.phase = "suchen"; t.zeigBis = 0; } return; }
      if (k === "left") t.sel = t.sel % 4 === 0 ? t.sel + 3 : t.sel - 1;
      if (k === "right") t.sel = t.sel % 4 === 3 ? t.sel - 3 : t.sel + 1;
      if (k === "up" || k === "down") t.sel = (t.sel + 4) % 8;
      if (k !== "space") return;
      var w = WAREN[t.sel];
      if (t.korb[w.id]) { t.sagt = w.name + " ist schon im Korb."; return; }
      if (w.soll) {
        t.korb[w.id] = true; t.sagt = "Genau! " + w.name + " stand auf dem Zettel.";
        if (WAREN.filter(function (x) { return x.soll && t.korb[x.id]; }).length === 5) { t.fertig = true; t.sagt = "Alles da! Gold Standard macht fünf Häkchen."; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1500); }
      } else {
        t.falsch++; t.sagt = NEIN[w.id];
        if (t.falsch % 2 === 0) { t.zeigBis = now + 3200; t.sagt = NEIN[w.id] + " Hier, schau nochmals auf den Zettel."; }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.phase === "lesen") { einkauf.taste(api, "space"); return; }
      if (y < 150 || y > 420) return;
      var col = Math.max(0, Math.min(3, Math.floor((x - 60) / 172))), row = y < 285 ? 0 : 1;
      t.sel = row * 4 + col; einkauf.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (t.phase === "lesen" && now > t.zeigBis) t.phase = "suchen";
      api.raum(PROMENADE, "tag");
      c.fillStyle = "rgba(255,246,225,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Gold Standards Einkaufszettel", 400, 38, 21, api.INK, true);
      api.text("Fünf Sachen für hundert Kekse. Was stand auf dem Zettel?", 400, 64, 14, api.INK);
      /* the market stall */
      api.box(48, 140, 704, 290, 18, "#C99257", 4);
      c.fillStyle = "#E86F6F"; for (var s = 0; s < 8; s++) { c.fillStyle = s % 2 ? "#FFF6E1" : "#E86F6F"; c.fillRect(48 + s * 88, 104, 88, 36); }
      c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(48, 104, 704, 36);
      WAREN.forEach(function (w, i) {
        var col = i % 4, row = Math.floor(i / 4), x = 140 + col * 172, y = 214 + row * 134, an = t.sel === i && t.phase === "suchen";
        api.box(x - 72, y - 62, 144, 122, 14, t.korb[w.id] ? "#E3F2D3" : "#FFFDF6", an ? 6 : 3);
        if (an) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 78, y - 68, 156, 134, 18); c.stroke(); }
        if (!t.korb[w.id]) ware(c, w.id, x, y - 8, api.INK); else api.text("✓", x, y - 8, 40, "#2F6B1E", true);
        api.text(w.name, x, y + 42, 15, api.INK);
      });
      /* the basket */
      api.box(60, 452, 520, 56, 16, "#FFF6E1", 3);
      var drin = WAREN.filter(function (w) { return t.korb[w.id]; }).map(function (w) { return w.name; });
      api.text("Im Korb: " + (drin.length ? drin.join(", ") : "noch nichts"), 320, 480, 15, api.INK);
      api.kopf("gs", t.fertig ? 1 : t.falsch ? 2 : 0, 690, 520, 92);
      if (t.sagt && t.phase === "suchen") { api.box(60, 520, 560, 52, 14, "#FBE9B7", 3); zeilen(api, t.sagt, 340, 546, 540, 15); }
      /* the list itself, while it may be read */
      if (t.phase === "lesen" || now < t.zeigBis) {
        c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
        c.save(); c.translate(400, 300); c.rotate(-0.03);
        api.box(-150, -170, 300, 330, 10, "#FFFDF4", 4);
        c.strokeStyle = "rgba(90,160,200,0.4)"; c.lineWidth = 1;
        for (var l = -120; l < 150; l += 30) { c.beginPath(); c.moveTo(-130, l); c.lineTo(130, l); c.stroke(); }
        api.text("Für Samstag:", 0, -140, 20, "#C5604F", true);
        ["Mehl", "Butter", "Zucker", "Zimt", "Schokolade"].forEach(function (n, i) { api.text("• " + n, -90, -92 + i * 46, 22, api.INK, false, "left"); });
        api.text("✓✓✓  G. S.", 70, 140, 16, api.INK);
        c.restore();
        if (t.phase === "lesen") api.text("Leertaste: Zettel weglegen", 400, 560, 16, "#FFF6E1");
      }
    },
    auto: function (api) { var t = api.team; t.phase = "suchen"; WAREN.forEach(function (w) { if (w.soll) t.korb[w.id] = true; }); t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };

  /* ---------- Teil 4 and 7: das Trapez (timing: jump when the swing is far right) ---------- */
  var GEDANKEN = {
    probe: ["Wow! Ohne Hände!", "Das will ich morgen unbedingt sehen!", "Ein doppelter Salto!", "Churro hat recht: einmalig.", "Mein Herz klopft vor Freude."],
    show: ["9:10 – Jetzt knetet Gold Standard den Teig. Allein.", "9:25 – Ob er die Bleche allein aus dem Ofen schafft?", "9:40 – Drei Häkchen hat er gemacht. Drei.", "9:55 – Ich schaue schon wieder auf die Uhr.", "10:10 – Der schönste Zirkus der Welt. Und mein Bauch ist ganz schwer."],
    frueh: ["Mehl im Gesicht und ein Trapez. Bester Morgen!", "Die erste Hälfte Kekse ist im Ofen.", "Gold Standard hat mir gewinkt, als ich losgerannt bin.", "Churro hat mir einen Platz freigehalten.", "Ich bin genau da, wo ich sein will."]
  };
  function stern(c, x, y, r, farbe, ink) {
    c.fillStyle = farbe; c.strokeStyle = ink; c.lineWidth = 3; c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.1, 2.5, 0, Math.PI * 2); c.arc(x + r * 0.2, y - r * 0.1, 2.5, 0, Math.PI * 2); c.fill();
  }
  function machTrapez(art) {
    var PX = 280, PY = 96, L = 230, KX = 610;
    function manege(api, now) {                       /* a circus tent from inside, drawn by hand */
      var c = api.ctx, g = c.createLinearGradient(0, 0, 0, api.H);
      g.addColorStop(0, "#3A1D3A"); g.addColorStop(1, "#1C0F24"); c.fillStyle = g; c.fillRect(0, 0, api.W, api.H);
      for (var i = 0; i < 16; i++) {
        c.fillStyle = i % 2 ? "rgba(217,56,47,0.55)" : "rgba(255,246,225,0.22)";
        c.beginPath(); c.moveTo(400, -40); c.lineTo(-200 + i * 75, 470); c.lineTo(-125 + i * 75, 470); c.closePath(); c.fill();
      }
      [[180, 0.18], [620, 0.14]].forEach(function (sp, n) {
        var x = sp[0] + Math.sin(now / 1400 + n) * 60;
        c.fillStyle = "rgba(255,240,180," + sp[1] + ")"; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0); c.lineTo(x + 140, 560); c.lineTo(x - 140, 560); c.closePath(); c.fill();
      });
      c.fillStyle = "#8C2A2A"; c.beginPath(); c.ellipse(400, 560, 380, 80, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#F2B632"; c.lineWidth = 8; c.stroke();
      c.fillStyle = "#C99257"; c.beginPath(); c.ellipse(400, 566, 340, 62, 0, 0, Math.PI * 2); c.fill();
    }
    function winkel(t, now) { return Math.sin((now - t.t0) / 640) * 0.8; }
    var spiel = {
      pfeile: false,
      start: function (api) {
        var t = api.team;
        t.t0 = performance.now(); t.sprung = 0; t.flug = null; t.ruf = null; t.fertig = false; t.gedanke = -1;
        api.hinweis("Leertaste, wenn das Trapez ganz rechts ist: Sprung!");
      },
      taste: function (api, k) {
        var t = api.team, now = performance.now();
        if (k !== "space" || t.fertig || t.flug) return;
        var a = winkel(t, now);
        if (a > 0.58) {
          t.flug = { t: now }; t.sprung++; t.gedanke = t.sprung - 1;
          t.ruf = { text: ["Hepp!", "Hoppla-hopp!", "Und … Sprung!", "Gefangen!", "Bravo!"][(t.sprung - 1) % 5], gut: true, at: now };
          if (t.sprung >= 5) { t.fertig = true; setTimeout(function () { api.fertig({ sprung: 5 }); }, 2600); }
        } else t.ruf = { text: a > 0 ? "Noch ein bisschen warten …" : "Zu früh! Das Trapez schwingt noch zurück.", gut: false, at: now };
      },
      tippen: function (api) { spiel.taste(api, "space"); },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team, a = winkel(t, now);
        manege(api, now);
        var schwer = art === "show" ? 0.2 + t.sprung * 0.06 : 0.25;
        c.fillStyle = "rgba(30,15,40," + schwer + ")"; c.fillRect(0, 0, api.W, api.H);
        api.box(150, 14, 500, 62, 16, "#FFF6E1", 4);
        api.text(art === "probe" ? "Die Probe der fliegenden Zimtsterne" : "Die fliegenden Zimtsterne", 400, 36, 20, api.INK, true);
        api.text("Sprünge: " + t.sprung + " von 5", 400, 60, 14, api.INK);
        /* the ropes and the left trapeze */
        var bx = PX + Math.sin(a) * L, by = PY + Math.cos(a) * L;
        c.strokeStyle = "#D9C6A0"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(PX - 20, PY); c.lineTo(bx - 26, by); c.moveTo(PX + 20, PY); c.lineTo(bx + 26, by); c.stroke();
        c.strokeStyle = "#C5604F"; c.lineWidth = 7; c.beginPath(); c.moveTo(bx - 30, by); c.lineTo(bx + 30, by); c.stroke();
        /* the catcher on the right */
        var ka = Math.sin((now - t.t0) / 640 + Math.PI) * 0.25, kx = KX + Math.sin(ka) * 200, ky = PY + Math.cos(ka) * 200;
        c.strokeStyle = "#D9C6A0"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(KX - 20, PY); c.lineTo(kx - 26, ky); c.moveTo(KX + 20, PY); c.lineTo(kx + 26, ky); c.stroke();
        c.strokeStyle = "#5AA0C8"; c.lineWidth = 7; c.beginPath(); c.moveTo(kx - 30, ky); c.lineTo(kx + 30, ky); c.stroke();
        stern(c, kx, ky + 30, 26, "#F2B632", api.INK);
        /* the jumping star */
        if (t.flug) {
          var p = Math.min(1, (now - t.flug.t) / 700);
          var fx = bx + (kx - bx) * p, fy = by + 30 + (ky - by) * p - Math.sin(p * Math.PI) * 120;
          stern(c, fx, fy, 30, "#E9A14B", api.INK);
          if (p >= 1) t.flug = null;
        } else stern(c, bx, by + 32, 30, "#E9A14B", api.INK);
        /* the net */
        c.strokeStyle = "rgba(255,246,225,0.5)"; c.lineWidth = 2;
        for (var n = 0; n < 14; n++) { c.beginPath(); c.moveTo(80 + n * 46, 470); c.lineTo(110 + n * 46, 500); c.stroke(); c.beginPath(); c.moveTo(110 + n * 46, 470); c.lineTo(80 + n * 46, 500); c.stroke(); }
        if (t.ruf && now - t.ruf.at < 1300) { api.box(270, 380, 260, 50, 16, t.ruf.gut ? "#CFE8B8" : "#FBD6CF", 3); api.text(t.ruf.text, 400, 405, 17, api.INK, true); }
        /* Sweetheart's thought after each jump */
        if (t.gedanke >= 0) {
          var g = GEDANKEN[art][t.gedanke];
          api.box(40, 520, 720, 58, 18, art === "show" ? "#E7DFF2" : "#FFF6E1", 3);
          zeilen(api, g, 400, 548, 680, 15);
        } else api.text("Leertaste: Sprung!", 400, 548, 17, "#FFF6E1");
        if (art === "show") {                           /* the big clock over the entrance */
          c.fillStyle = "#FFF6E1"; c.strokeStyle = api.INK; c.lineWidth = 4; c.beginPath(); c.arc(720, 130, 36, 0, Math.PI * 2); c.fill(); c.stroke();
          var min = 10 + t.sprung * 15;
          c.lineWidth = 3; c.beginPath(); c.moveTo(720, 130); c.lineTo(720 + Math.sin(min / 60 * Math.PI * 2) * 26, 130 - Math.cos(min / 60 * Math.PI * 2) * 26); c.stroke();
          c.lineWidth = 5; c.beginPath(); c.moveTo(720, 130); c.lineTo(720 + Math.sin((9 + min / 60) / 12 * Math.PI * 2) * 16, 130 - Math.cos((9 + min / 60) / 12 * Math.PI * 2) * 16); c.stroke();
        }
      },
      auto: function (api) { var t = api.team; t.sprung = 5; t.gedanke = 4; t.fertig = true; setTimeout(function () { api.fertig({ sprung: 5 }); }, 300); }
    };
    return spiel;
  }

  /* ---------- Teil 8: a hundred cookies into the right boxes ---------- */
  var SORTEN = [
    { id: "schoko", name: "Schoko", taste: "left", x: 160, farbe: "#E9B66E" },
    { id: "zimt", name: "Zimt", taste: "down", x: 400, farbe: "#D9903A" },
    { id: "herz", name: "Herz", taste: "right", x: 640, farbe: "#F59AB5" }
  ];
  var ZIEL = 18;
  function neuerKeks(t) {
    var s = Math.floor(Math.random() * 3);
    if (t.letzte !== undefined && s === t.letzte && Math.random() < 0.5) s = (s + 1) % 3;
    t.letzte = s; t.keks = { s: s, y: 120, x: 400, flug: null };
  }
  var kekse = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.fertig = false; t.drin = 0; t.falsch = null; t.zaehl = [0, 0, 0];
      t.helfer = api.m.helfer || "";
      neuerKeks(t);
      api.hinweis("← Schoko · ↓ Zimt · → Herz. Oder tippe auf die richtige Dose.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || !t.keks || t.keks.flug) return;
      if (k === "space") k = "down";
      SORTEN.forEach(function (s, i) { if (s.taste === k) wirf(api, i); });
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig || !t.keks || t.keks.flug || y < 360) return;
      wirf(api, x < 280 ? 0 : x < 520 ? 1 : 2);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(KUECHE, "tag");
      c.fillStyle = "rgba(255,246,225,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Hundert Kekse für die Bibliothek", 400, 38, 21, api.INK, true);
      api.text("Jeder Keks in seine Dose. Kein Stress: Gold Standard backt nach.", 400, 64, 14, api.INK);
      api.box(130, 88, 540, 24, 12, "#FFF6E1", 3);
      c.fillStyle = "#8FB84E"; api.rr(c, 133, 91, 534 * Math.min(1, t.drin / ZIEL), 18, 9); c.fill();
      api.text(Math.min(100, Math.round(t.drin / ZIEL * 100)) + " von 100 Keksen", 400, 101, 13, api.INK);
      var gs = api.bild("spiel/gs/gs-ruehren.webp");
      if (api.ready(gs)) { var h = 170, w = h * gs.naturalWidth / gs.naturalHeight; c.drawImage(gs, 690 - w / 2, 330 - h, w, h); }
      if (t.helfer === "bb") api.figur("bb", 2, 100, 330, 160, false);
      SORTEN.forEach(function (s, i) {
        api.box(s.x - 90, 420, 180, 150, 22, s.farbe, 4);
        api.box(s.x - 70, 436, 140, 34, 12, "#FFF6E1", 3);
        api.text((i === 0 ? "← " : i === 1 ? "↓ " : "→ ") + s.name, s.x, 453, 17, api.INK, true);
        keks(c, i, s.x, 520, 26);
        api.text(String(t.zaehl[i]), s.x, 520, 15, "#FFF6E1");
      });
      if (t.keks) {
        var k = t.keks;
        if (k.flug) {
          var p = Math.min(1, (now - k.flug.t) / 320);
          k.x = 400 + (k.flug.zx - 400) * p; k.y = 230 + (500 - 230) * p * p;
          if (p >= 1) {
            if (k.flug.ok) { t.drin++; t.zaehl[k.flug.i]++; if (t.drin >= ZIEL) { t.fertig = true; t.keks = null; setTimeout(function () { api.fertig(true); }, 1200); } else neuerKeks(t); }
            else { t.falsch = [k.flug.i, now, k.s]; k.flug = null; k.x = 400; k.y = 230; }
          }
        } else { k.y = Math.min(230, k.y + 8); }
        if (t.keks) keks(c, t.keks.s, t.keks.x, t.keks.y, 44);
      }
      if (t.falsch && now - t.falsch[1] < 1300) {
        api.box(200, 300, 400, 44, 14, "#F2B632", 3);
        api.text("Das ist ein " + SORTEN[t.falsch[2]].name + "keks! Nochmals.", 400, 322, 16, api.INK);
      }
      if (t.fertig) { api.box(230, 290, 340, 64, 18, "#8FB84E", 4); api.text("Alle hundert! Geschafft!", 400, 322, 22, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.drin = ZIEL; t.keks = null; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function wirf(api, i) {
    var t = api.team;
    t.keks.flug = { t: performance.now(), zx: SORTEN[i].x, i: i, ok: i === t.keks.s };
  }
  function keks(c, s, x, y, r) {
    c.save(); c.translate(x, y);
    c.fillStyle = s === 2 ? "#F59AB5" : "#E2A65A"; c.strokeStyle = "#3A1D12"; c.lineWidth = 3;
    if (s === 2) {
      c.beginPath(); c.moveTo(0, r * 0.9);
      c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.35);
      c.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
      if (s === 0) { c.fillStyle = "#5A3A2E"; [[-0.4, -0.3], [0.35, -0.4], [0.1, 0.2], [-0.3, 0.45], [0.5, 0.35]].forEach(function (p) { c.beginPath(); c.arc(p[0] * r, p[1] * r, r * 0.13, 0, Math.PI * 2); c.fill(); }); }
      else { c.strokeStyle = "#8C4A1E"; c.lineWidth = 3; c.beginPath(); for (var a = 0; a < 12; a += 0.3) { var rr = a / 12 * r * 0.8; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
    }
    c.restore();
  }

  /* ---------- Teil 9: Geräusche zur Geschichte (Choc Noir reads, Sweetheart makes the sounds) ---------- */
  var GESCHICHTE = [
    { t: "Es war eine dunkle Nacht im Museum. Der Detektiv sass ganz allein im Büro …" },
    { t: "Da KLOPFTE es an der Tür.", ton: "left" },
    { t: "Langsam öffnete der Detektiv die Tür. Sie KNARRTE.", ton: "down" },
    { t: "Draussen HEULTE der Wind um das Museum.", ton: "right" },
    { t: "Wieder KLOPFTE es. Diesmal zweimal!", ton: "left" },
    { t: "Der alte Holzboden KNARRTE unter seinen Füssen.", ton: "down" },
    { t: "Und der Wind HEULTE durch das offene Fenster.", ton: "right" },
    { t: "Vor der Tür stand … die Bibliothekarin. Mit einem Zimtkeks. Ende." }
  ];
  var TON = { left: ["Klopf-klopf!", "← Klopfen"], down: ["Knaaarrr!", "↓ Knarren"], right: ["Huuuuuh!", "→ Wind"] };
  var FALSCH = ["Muuuh?", "Quietsch-Ente?", "Pling-pling?"];
  var geraeusche = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.nr = 0; t.t0 = performance.now(); t.ruf = null; t.falsch = 0; t.fertig = false; t.getroffen = false;
      api.hinweis("← Klopfen · ↓ Knarren · → Wind. Leertaste: weiterlesen.");
    },
    taste: function (api, k) {
      var t = api.team, now = performance.now(), z = GESCHICHTE[t.nr];
      if (t.fertig || !z) return;
      if (k === "space") { if (!z.ton || t.getroffen) weiterLesen(api); return; }
      if (k === "up") return;
      if (!z.ton || t.getroffen) return;
      if (k === z.ton) { t.getroffen = true; t.ruf = { text: TON[k][0], gut: true, at: now }; setTimeout(function () { if (GESCHICHTE[t.nr] === z) weiterLesen(api); }, 1500); }
      else { t.falsch++; t.ruf = { text: FALSCH[t.falsch % 3] + " Die Kinder kichern.", gut: false, at: now }; }
    },
    tippen: function (api, x, y) {
      if (y > 400) geraeusche.taste(api, x < 280 ? "left" : x < 520 ? "down" : "right");
      else geraeusche.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, z = GESCHICHTE[t.nr] || GESCHICHTE[GESCHICHTE.length - 1];
      api.raum(BIBLIOTHEK, "tag");
      c.fillStyle = "rgba(58,29,18,0.3)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 62, 16, "#FFF6E1", 4);
      api.text("Choc Noir liest vor", 400, 36, 21, api.INK, true);
      api.text("Und Sweetheart macht die Geräusche dazu.", 400, 60, 14, api.INK);
      api.kopf("cn", t.ruf && !t.ruf.gut && now - t.ruf.at < 1200 ? 2 : 0, 110, 300, 130);
      /* the open book */
      api.box(190, 120, 560, 200, 18, "#FFFDF4", 4);
      zeilen(api, z.t, 470, 190, 500, 22);
      if (z.ton && !t.getroffen) api.text("Welches Geräusch passt?", 470, 290, 15, "#C5604F");
      else if (!t.fertig) api.text("Leertaste: weiterlesen", 470, 290, 15, "#8C6BB1");
      /* the three sound cards */
      ["left", "down", "right"].forEach(function (k, i) {
        var x = 160 + i * 240, an = z.ton === k && t.getroffen;
        api.box(x - 100, 420, 200, 90, 18, an ? "#CFE8B8" : "#FFF6E1", 3);
        api.text(TON[k][1], x, 452, 18, api.INK, true);
        api.text(TON[k][0], x, 484, 15, "#8C6BB1");
      });
      api.text("Die Kinder sitzen im Kreis und halten den Atem an.", 400, 540, 15, "#FFF6E1");
      if (t.ruf && now - t.ruf.at < 1400) { api.box(250, 340, 300, 54, 16, t.ruf.gut ? "#F2B632" : "#FBD6CF", 3); api.text(t.ruf.text, 400, 367, t.ruf.gut ? 24 : 15, api.INK, t.ruf.gut); }
      if (t.fertig) { api.box(250, 340, 300, 54, 16, "#8FB84E", 4); api.text("Applaus!", 400, 367, 24, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.nr = GESCHICHTE.length - 1; t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };
  function weiterLesen(api) {
    var t = api.team;
    t.getroffen = false;
    if (t.nr >= GESCHICHTE.length - 1) { if (!t.fertig) { t.fertig = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1500); } return; }
    t.nr++;
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "versprochen", nr: 15, titel: "Ich habe es versprochen",
    thema: "Verlässlichkeit · eigene Wünsche · Ehrlichkeit",
    frage: "Was mache ich, wenn etwas Tolleres kommt?",
    bild: ZIRKUS, dauer: "etwa 40 Minuten · 10 Teile",
    text: "Sweetheart hat Gold Standard versprochen, am Samstag hundert Kekse für den Vorlesemorgen in der Bibliothek zu backen. Dann hat Charming Churro zwei Karten für den Zirkus. Trapez! Nur dieses eine Mal. Am selben Morgen.",
    start: "t1",
    teile: [
      { titel: "Drei Häkchen", zeit: "Donnerstag", szene: "t1", text: "Gold Standard hat einen Plan für Samstag. Und er braucht dafür Sweetheart." },
      { titel: "Der Einkaufszettel", zeit: "Freitagmorgen", szene: "t2", text: "Für hundert Kekse braucht man viele Sachen. Gold Standard hat einen Zettel geschrieben." },
      { titel: "Zwei Karten", zeit: "Freitagmittag", szene: "t3", text: "An der Limmat wartet eine Überraschung. Mit Glitzer." },
      { titel: "Das Zelt am Stadtrand", zeit: "Freitagnachmittag", szene: "t4", text: "Der Zirkus probt schon. Nur kurz schauen. Was soll da schon passieren?" },
      { titel: "Zirkus oder Kekse?", zeit: "Freitagabend", szene: "t5", text: "Zu Hause ist es ruhig. In Sweethearts Kopf nicht." },
      { titel: "Die Antwort", zeit: "Freitagabend", szene: "t6", text: "Heute Abend muss Sweetheart es jemandem sagen." },
      { titel: "Samstagmorgen", zeit: "Samstagmorgen", szene: "t7", text: "Acht Uhr. Neun Uhr. Ein Ofen und ein Trapez." },
      { titel: "Hundert Kekse", zeit: "Samstagmittag", szene: "t8", text: "Um vier Uhr kommen die Kinder. Bis dahin müssen hundert Kekse in die Dosen." },
      { titel: "Der Vorlesemorgen", zeit: "Samstagnachmittag", szene: "t9", text: "In der Bibliothek wird vorgelesen. Mit sehr vielen Pausen." },
      { titel: "Drei Häkchen für Winterthur", zeit: "Samstagabend", szene: "t10", text: "Am Abend gibt es noch etwas zu sagen." }
    ],
    /* test paths: Teil 1, the decision in Teil 5, the answer in Teil 6 (or the talk in the kitchen), Teil 10 */
    auto: { "0": [0, 0, 0, 0], "1": [1, 1, 0, 1], "2": [0, 1, 1, 0], "3": [0, 1, 2, 0], "4": [0, 2, 0, 0], "5": [1, 3, 1, 1, 0, 0], "6": [0, 0, 1, 1] },
    spiele: { einkauf: einkauf, probe: machTrapez("probe"), show: machTrapez("show"), frueh: machTrapez("frueh"), kekse: kekse, geraeusche: geraeusche },
    szenen: {

      /* ---------- Teil 1: Drei Häkchen ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Gold Standard hat dich ins Café eingeladen. Er hat etwas zu besprechen.",
          start: [640, 1190],
          punkte: [
            { id: "t1bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Morgen, Sweetheart! Ich habe eine Socken-Sortier-Maschine erfunden. Sie sortiert nach Geruch." },
              { w: "sh", p: "verwirrt", t: "Und? Funktioniert sie?" },
              { w: "bb", m: 3, t: "Sie ist nach dem ersten Socken ohnmächtig geworden." }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Gold Standard hat heute schon dreimal auf die Uhr geschaut. Er plant etwas Grosses." },
              { w: "cn", m: 0, t: "Ich tippe auf Kekse. Ich tippe immer auf Kekse. Ich liege fast nie falsch." }
            ] },
            { id: "t1cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 320 },
              { w: "*", t: "Donnerstag im Café. Gold Standard hat einen Plan. Natürlich hat er einen Plan." },
              { w: "gs", m: 0, t: "Am Samstag ist Vorlesemorgen in der Bibliothek. Für die Kinder. Ich backe hundert Kekse. Allein schaffe ich das aber nicht." },
              { wenn: function (m, g) { return !!g.gerecht; }, dann: [
                { w: "gs", m: 1, t: "Seit dem Laternenfest frage ich lieber, bevor ich alles allein verteile. Also: Hilfst du mir? Samstag um acht?" }
              ], sonst: [
                { w: "gs", m: 1, t: "Hilfst du mir? Samstag um acht?" }
              ] },
              { frage: "Was sagt Sweetheart?", wahl: [
                { t: "«Klar! Versprochen. Samstag um acht.»", tun: [
                  { w: "sh", p: "jubelt", t: "Klar! Versprochen. Samstag um acht." }
                ] },
                { t: "«Warte, ich schaue zuerst, ob ich Zeit habe.»", tun: [
                  { setze: { geprueft: true } },
                  { w: "gs", m: 1, t: "Sehr gut! Ein Versprechen gibt man nur, wenn man es halten kann. Das steht in keinem Kochbuch, aber es stimmt." },
                  { w: "*", t: "Sweetheart schaut in sein kleines Heft. Samstag: nichts. Nur ein gezeichnetes Herz." },
                  { w: "sh", p: "spricht", t: "Ich habe Zeit. Versprochen. Samstag um acht." }
                ] }
              ] },
              { w: "*", t: "Gold Standard schüttelt ihm die Hand. Dann schreibt er in sein Notizbuch: «Samstag, 8:00, Sweetheart.» Und macht drei Häkchen dahinter." },
              { w: "gs", m: 1, t: "Drei Häkchen heisst: ganz sicher. Morgen gehen wir einkaufen. Ich schreibe schon mal den Zettel." },
              { szene: "t2" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Der Einkaufszettel ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: ["gs"] },
        { stadt: {
          ziel: "Geh mit Gold Standard zum Markt an der Limmat. Der Weg ist beim Schild «Flohmarkt».",
          start: [628, 1000],
          punkte: [
            { id: "t2dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Ich male gerade ein Schild: «Frische Farbe». Damit keiner reinfasst." },
              { w: "sh", p: "spricht", t: "Und warum hast du Farbe an der Nase?" },
              { w: "dv", m: 2, t: "Weil ich das Schild zuerst gemalt habe und DANN gelesen." }
            ] },
            { id: "t2markt", platz: "flohmarkt", name: "zum Markt an der Limmat gehen", ziel: true, t: [
              { ort: PROMENADE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, flip: true }] }, { sx: 300 },
              { w: "gs", m: 1, t: "Hier ist mein Zettel. Lies ihn gut. Dann lege ich ihn weg, und du suchst die Sachen am Stand zusammen." },
              { w: "gs", m: 0, t: "Ich will nämlich wissen, ob du dir Dinge merken kannst. Nur so. Für meine Liste." },
              { spiel: "einkauf" },
              { w: "gs", m: 1, t: function (m) { var f = (m.spiel_einkauf && m.spiel_einkauf.falsch) || 0; return f === 0 ? "Alles beim ersten Mal! Du bekommst ein viertes Häkchen. Das habe ich noch nie vergeben." : "Alles da! Und die Gurke legen wir zurück. Obwohl sie sehr hübsch war."; } },
              { w: "*", t: "Sie tragen die Taschen an die Promenade. Und da kommt jemand angehüpft." },
              { szene: "t3" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Zwei Karten ---------- */
      t3: [
        { musik: "froh" },
        { ort: PROMENADE, licht: "tag" },
        { leute: [{ id: "ccda", bild: "spiel/cc/churro-sprung.webp", x: 600, h: 210 }, { wer: "bb", x: 160 }, { wer: "dv", x: 380 }] }, { sx: 480 },
        { w: "*", t: "Gold Standard bringt die Taschen ins Café. Charming Churro kommt die Promenade entlanggehüpft. Sie wedelt mit zwei Karten." },
        { w: "cc", m: 1, t: "Darling! Ich habe zwei Karten für den Zirkus! Die fliegenden Zimtsterne, am Trapez! Nur dieses eine Mal in Zürich!" },
        { w: "cc", m: 1, t: "Morgen früh um neun. Und ich will, dass DU mitkommst!" },
        { w: "sh", p: "jubelt", t: "Ein echtes Trapez? Das wünsche ich mir seit … seit immer!" },
        { w: "sh", p: "ab/sh-erschrocken", t: "Morgen früh. Morgen früh … oh." },
        { w: "cc", m: 0, t: "Überleg es dir. Bis heute Abend, ja? Ich warte bei der Bank." },
        { stelle: { id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 680, h: 210 } },
        { erkunden: {
          ziel: "Sweetheart muss nachdenken. Geh ein bisschen herum.",
          punkte: [
            { id: "plakat", x: 260, name: "das Zirkusplakat ansehen", t: [
              { w: "*", t: "An der Laterne hängt ein Plakat: «Die fliegenden Zimtsterne. Einmalig in Zürich! Samstag, 9 Uhr.» Darunter ein Bild vom Trapez, hoch oben unter dem Zeltdach." },
              { w: "sh", p: "denkt", t: "Einmalig. Das heisst: nie wieder." }
            ] },
            { id: "bb", x: 160, name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: "Samstagmorgen? Da habe ich gar nichts vor. Ich wollte nur meine Socken sortieren. Ohne Maschine diesmal." },
              { w: "bb", m: 1, t: "Wieso? Brauchst du jemanden?" },
              { setze: { bbfrei: true } }
            ] },
            { id: "dv", x: 380, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Ein Versprechen ist wie frische Farbe. Wenn du es verwischst, sieht man das noch lange." },
              { w: "dv", m: 1, t: "Das habe ich mir gerade ausgedacht. Gut, oder? Ich schreibe es auf eine Wand. Neben «Frische Farbe»." }
            ] },
            { id: "cc", x: 680, name: "mit Churro reden", t: [
              { w: "cc", m: 1, t: "Weisst du was? Der Zirkus probt schon heute Nachmittag. Geh doch mal schauen, beim Schild «Zirkus». Dann weisst du, was du verpasst. Oder eben nicht!" },
              { setze: { probe: true } }
            ] }
          ],
          fertig: function (m) { return m.probe && m._v_plakat ? [{ szene: "t4" }] : null; }
        } }
      ],

      /* ---------- Teil 4: Das Zelt am Stadtrand ---------- */
      t4: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: [] },
        { stadt: {
          ziel: "Geh zum Zirkus. Das Schild steht ganz rechts oben in der Stadt.",
          start: [628, 1000],
          punkte: [
            { id: "t4gs", wer: "gs", at: [880, 745], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Sweetheart! Ich habe einen Mehlsack getragen. Ganz allein. Ich bin jetzt sehr stark und sehr weiss." },
              { w: "gs", m: 1, t: "Morgen um acht! Ich habe schon die Schürzen gebügelt. Auch deine. Mit einem Herz drauf." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Mit … einem Herz. Danke." },
              { w: "sh", p: "denkt", t: "(Er freut sich so. Und ich denke dauernd an ein Trapez.)" }
            ] },
            { id: "t4bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: "Ich habe gehört, du gehst vielleicht in den Zirkus? Churro erzählt es allen. Und den Tauben." },
              { w: "bb", m: 1, t: "Ich war noch nie im Zirkus. Ich war einmal in einer Zirkus-Pfütze. Das war nicht dasselbe." }
            ] },
            { id: "t4zirkus", platz: "zirkus", name: "zum Zirkus gehen", ziel: true, t: [
              { ort: ZIRKUS, licht: "tag" }, { leute: [] }, { sx: 400 },
              { w: "*", t: "Am Stadtrand steht ein grosses rot-weisses Zelt. Drinnen spielt Musik. Durch den Eingang sieht man die Probe." },
              { w: "sh", p: "jubelt", t: "Nur kurz schauen. Was soll da schon passieren?" },
              { spiel: "probe" },
              { w: "*", t: "Die fliegenden Zimtsterne verbeugen sich vor einem leeren Zelt. Sweetheart klatscht ganz allein. Sehr laut." },
              { w: "sh", p: "ab/sh-geruehrt", t: "Das war das Schönste, was ich je gesehen habe. Und morgen ist es noch schöner. Mit Licht. Und Musik. Und Churro." },
              { w: "sh", p: "besorgt", t: "Und um acht Uhr in der Küche." },
              { szene: "t5" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 5: Zirkus oder Kekse? ---------- */
      t5: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Freitagabend. Sweethearts Zimmer. Es ist ganz ruhig. Nur in seinem Kopf nicht." },
        { erkunden: {
          ziel: "Schau dich in deinem Zimmer um. Dann musst du dich entscheiden.",
          punkte: [
            { id: "kalender", x: 180, name: "in den Kalender schauen", t: [
              { w: "*", t: "Im Kalender steht: «Samstag, 8:00, Gold backen.» Daneben hat Sweetheart selbst drei kleine Häkchen gemalt. Damals war es leicht." }
            ] },
            { id: "karte", x: 420, name: "das Zirkusplakat anschauen", t: [
              { w: "*", t: "Churro hat ihm ein kleines Plakat geschenkt. Die fliegenden Zimtsterne lächeln von der Wand. Sie sehen ihn sehr direkt an." },
              { w: "sh", p: "denkt", t: "Hört auf zu lächeln. Ich denke nach." }
            ] },
            { id: "fenster", x: 650, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Draussen leuchten die Lichter vom Zirkus. Und unten im Café brennt noch Licht. Gold Standard schreibt bestimmt Listen." }
            ] }
          ],
          fertig: function (m) { return m._v_kalender && m._v_karte && m._v_fenster ? [{ szene: "t5b" }] : null; }
        } }
      ],
      t5b: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 400 },
        { inneres: {
          frage: "Zirkus oder Kekse?",
          gedanken: [
            { name: "Vorfreude", farbe: "#DBA946", t: "Ein echtes Trapez! Ich habe es heute schon gesehen. Morgen wäre es mit Licht und Musik." },
            { name: "Verlässlichkeit", farbe: "#5E7E8C", t: "Ich habe es Gold Standard versprochen. Mit Handschlag. Drei Häkchen." },
            { name: "Eine Ausrede", farbe: "#A68A64", t: "Ich könnte sagen, ich bin krank. Dann ist keiner sauer." },
            { name: "Eigene Wünsche", farbe: "#E08A4A", t: "Darf ich nicht auch einmal etwas für mich wollen?" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Hundert Kekse schafft Gold Standard nicht allein. Und die Kinder freuen sich. Er hat sogar meine Schürze gebügelt." }
          ],
          schluss: "Das Versprechen zählt. Sweethearts eigener Wunsch zählt auch. Und vielleicht gibt es mehr als zwei Wege."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Churro absagen. Versprochen ist versprochen.", tun: [
            { setze: { weg: "halten" } },
            { w: "sh", p: "ab/sh-traurig-herz", t: "Ich sage Churro ab. Heute Abend noch. Es tut weh. Aber ich habe es versprochen." },
            { szene: "t6" }
          ] },
          { t: "Gold Standard ehrlich fragen, ob es eine Lösung gibt.", tun: [
            { setze: { weg: "fragen" } },
            { w: "sh", p: "denkt", t: "Ich gehe zu Gold Standard und sage ihm die Wahrheit. Vielleicht gibt es einen Weg." },
            { szene: "t6" }
          ] },
          { t: "Gold Standard sagen, dass ich krank bin.", tun: [
            { setze: { weg: "ausrede" } },
            { w: "sh", p: "denkt", t: "Ich sage einfach, ich bin krank. Ein kleiner Husten. Das tut doch keinem weh. Oder?" },
            { szene: "t6" }
          ] },
          { t: "Einfach mitgehen. Gold Standard merkt es vielleicht gar nicht.", tun: [
            { setze: { weg: "schwaenzen" } },
            { w: "sh", p: "denkt", t: "Gold Standard hat so viel zu tun. Er merkt bestimmt nicht, dass einer fehlt." },
            { szene: "t6" }
          ] }
        ] }
      ],

      /* ---------- Teil 6: Die Antwort ---------- */
      t6: [
        { musik: "ruhig" }, { licht: "abend" },
        { stadt: {
          ziel: function (m) {
            if (m.weg === "halten") return "Churro wartet bei der Bank vor dem Theater. Sag ihr ab.";
            if (m.weg === "fragen") return m.loesung === "biscoff" && !m.bbgefragt ? "Frag Biscoff, ob er einspringt." : m.loesung ? "Sag Churro Bescheid. Sie wartet beim Theater." : "Geh ins Café zu Gold Standard.";
            if (m.weg === "ausrede") return m.gelogen ? "Churro wartet beim Theater." : "Geh zum Café. Gold Standard ist noch da.";
            return "Churro wartet bei der Bank vor dem Theater.";
          },
          start: [640, 1190],
          punkte: [
            /* halten: say no to Churro */
            { id: "t6ccH", wer: "cc", at: [868, 748], flip: true, name: "Churro absagen", ziel: true, wenn: function (m) { return m.weg === "halten"; }, t: [
              { w: "sh", p: "entschuldigt", t: "Churro, ich kann nicht. Ich habe Gold Standard versprochen, morgen früh zu backen." },
              { w: "cc", m: 3, t: "Oh. Schade. Wirklich schade." },
              { frage: "Und Sweetheart?", wahl: [
                { t: "«Ich wäre so gern mitgekommen. Wirklich.»", tun: [
                  { setze: { gesagt: true } },
                  { w: "cc", m: 0, t: "Das merke ich. Danke, dass du es mir sagst. Dann weiss ich, dass es nicht an mir liegt." },
                  { w: "cc", m: 1, t: "Ich frage Dough Vinci. Er wird bestimmt das ganze Zelt anmalen wollen." }
                ] },
                { t: "«Ist nicht so schlimm. Zirkus ist eh nicht so mein Ding.»", tun: [
                  { w: "cc", m: 2, t: "Nicht dein Ding? Du hast heute bei der Probe allein geklatscht. Die Zimtsterne haben es mir erzählt." },
                  { w: "sh", p: "erroetet", t: "… Ja. Stimmt. Es ist sehr mein Ding. Aber ich habe es versprochen." },
                  { setze: { gesagt: true } }
                ] }
              ] },
              { setze: { t6fertig: true } }
            ] },
            /* fragen: tell Gold Standard the truth */
            { id: "t6cafeF", ort: "cafe", name: "ins Café zu Gold Standard gehen", ziel: true, wenn: function (m) { return m.weg === "fragen" && !m.loesung; }, t: [
              { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 320 },
              { w: "sh", p: "entschuldigt", t: "Gold Standard, ich muss dir etwas sagen. Churro hat Karten für den Zirkus. Morgen um neun. Ich wäre so gern dabei." },
              { w: "sh", p: "entschuldigt", t: "Aber ich habe es dir versprochen. Darum frage ich dich, statt einfach wegzubleiben." },
              { w: "gs", m: 3, t: "Oh." },
              { w: "gs", m: 3, t: "Ich habe schon hundert Portionen Teig gemacht. Und drei Häkchen. Und deine Schürze gebügelt." },
              { w: "gs", m: 0, t: "Aber danke, dass du fragst. Das ist mir viel lieber, als wenn du einfach nicht kommst." },
              { frage: "Welchen Weg finden sie zusammen?", wahl: [
                { t: "«Ich komme um sieben und backe die erste Hälfte. Um Viertel vor neun renne ich zum Zirkus.»", tun: [
                  { setze: { loesung: "frueh" } },
                  { w: "gs", m: 1, t: "Um sieben? Das ist ja noch vor meinem Plan! Ich liebe es!" }
                ] },
                { t: "«Ich frage Biscoff, ob er für mich einspringt.»", tun: [
                  { setze: { loesung: "biscoff" } },
                  { w: "gs", m: 2, t: "Biscoff? In MEINER Küche? Mit Mehl?" },
                  { w: "sh", p: "spricht", t: function (m) { return m.bbfrei ? "Er hat morgen nichts vor. Ausser Socken sortieren." : "Ich frage ihn gleich. Vielleicht hat er Zeit."; } },
                  { w: "gs", m: 0, t: "… Na gut. Aber du kommst um sieben und erklärst ihm alles. Mit Zeichnungen." }
                ] },
                { t: "«Weisst du was? Ich bleibe. Aber es war mir wichtig, dass du weisst, wie gern ich gegangen wäre.»", tun: [
                  { setze: { loesung: "bleiben", gesagt: true } },
                  { w: "gs", m: 1, t: "Das weiss ich jetzt. Und ich weiss, was das für ein Geschenk ist." }
                ] }
              ] }
            ] },
            { id: "t6bbF", wer: "bb", at: [522, 958], name: "Biscoff fragen", ziel: true, wenn: function (m) { return m.weg === "fragen" && m.loesung === "biscoff" && !m.bbgefragt; }, t: [
              { w: "sh", p: "spricht", t: "Biscoff, springst du morgen für mich ein? Zuerst backen mit Gold Standard, dann bin ich wieder da." },
              { w: "bb", m: 1, t: "Ich? In Gold Standards Küche? Mit dem echten Mehl? Ja! Ich bringe meine Socken-Maschine mit." },
              { w: "sh", p: "erroetet", t: "Bitte nicht." },
              { w: "bb", m: 1, t: "Gut. Nur eine Socke." },
              { setze: { bbgefragt: true, helfer: "bb" } }
            ] },
            { id: "t6ccF", wer: "cc", at: [868, 748], flip: true, name: "Churro Bescheid sagen", ziel: true, wenn: function (m) { return m.weg === "fragen" && m.loesung && (m.loesung !== "biscoff" || m.bbgefragt); }, t: [
              { wenn: function (m) { return m.loesung === "bleiben"; }, dann: [
                { w: "sh", p: "entschuldigt", t: "Churro, ich bleibe beim Backen. Ich wäre so gern mitgekommen. Wirklich." },
                { w: "cc", m: 0, t: "Ich sehe es dir an. Danke, dass du es mir ehrlich sagst. Dann frage ich Dough Vinci." }
              ], sonst: [
                { w: "sh", p: "jubelt", t: function (m) { return m.loesung === "frueh" ? "Churro! Ich komme! Zur zweiten Hälfte. Vorher backe ich mit Gold Standard." : "Churro! Ich komme! Biscoff springt in der Küche für mich ein."; } },
                { w: "cc", m: 1, t: "Juhu! Ich halte dir einen Platz frei. Ganz vorne. Mit Glitzer drauf." }
              ] },
              { setze: { t6fertig: true } }
            ] },
            /* ausrede: a cough at the café door */
            { id: "t6cafeA", ort: "cafe", name: "zum Café gehen", ziel: true, wenn: function (m) { return m.weg === "ausrede" && !m.gelogen; }, t: [
              { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 320 },
              { w: "*", t: "Sweetheart steht in der Café-Tür. Er hustet ein bisschen. Es klingt nicht sehr echt. Eher wie eine Ente." },
              { w: "sh", p: "besorgt", t: "Gold Standard … ich glaube, ich werde krank. Ich kann morgen nicht kommen." },
              { w: "gs", m: 3, t: "Krank? Oh nein! Gute Besserung! Bleib im Bett. Trink Tee. Ich schaffe das schon. Irgendwie." },
              { w: "gs", m: 0, t: "Ich bringe dir morgen früh eine Suppe vorbei. Mit Zimt. Das hilft gegen alles." },
              { w: "sh", p: "ab/sh-schaemt", t: "Danke. (Oh nein. Eine Suppe.)" },
              { setze: { gelogen: true } }
            ] },
            { id: "t6ccA", wer: "cc", at: [868, 748], flip: true, name: "Churro zusagen", ziel: true, wenn: function (m) { return m.weg === "ausrede" && m.gelogen; }, t: [
              { w: "sh", p: "spricht", t: "Churro, ich komme mit. Gold Standard … schafft das schon." },
              { w: "cc", m: 1, t: "Juhu! Morgen um neun beim Zelt! Ich nehme Glitzer mit. Für uns beide." },
              { setze: { t6fertig: true } }
            ] },
            /* schwaenzen: just say yes */
            { id: "t6cafeS", ort: "cafe", name: "am Café vorbeigehen", wenn: function (m) { return m.weg === "schwaenzen"; }, t: [
              { w: "*", t: "Durchs Fenster sieht Sweetheart Gold Standard. Er stapelt Bleche. Er winkt und zeigt auf die Uhr: acht Finger." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "(Ich winke zurück. Warum winke ich zurück?)" }
            ] },
            { id: "t6ccS", wer: "cc", at: [868, 748], flip: true, name: "Churro zusagen", ziel: true, wenn: function (m) { return m.weg === "schwaenzen"; }, t: [
              { w: "sh", p: "spricht", t: "Churro, ich komme mit." },
              { w: "cc", m: 1, t: "Juhu! Morgen um neun beim Zelt! Und Gold Standard? Hattest du nicht etwas mit ihm?" },
              { w: "sh", p: "erroetet", t: "Ach, das … ist nicht so wichtig." },
              { setze: { t6fertig: true } }
            ] }
          ],
          fertig: function (m) { return m.t6fertig ? [{ szene: "t7" }] : null; }
        } }
      ],

      /* ---------- Teil 7: Samstagmorgen ---------- */
      t7: [
        { musik: "froh" },
        { wenn: function (m) { return zirkus(m); }, dann: [{ szene: "t7zirkus" }], sonst: [{ szene: "t7kueche" }] }
      ],
      t7zirkus: [
        { musik: "froh" },
        { ort: ZIRKUS, licht: "tag" }, { leute: [{ id: "ccda", bild: "spiel/cc/churro-kusshand.webp", x: 560, h: 210 }] }, { sx: 330 },
        { w: "*", t: "Samstag, neun Uhr. Vor dem Zelt drängeln sich die Leute. Drinnen ist alles voller Lichter. Hoch oben schwingen die fliegenden Zimtsterne." },
        { w: "cc", m: 1, t: "Darling, schau! Sie fliegt! Ohne Netz! Na gut, mit Netz. Aber trotzdem!" },
        { spiel: "show" },
        { w: "cc", m: 2, t: "Du schaust dauernd auf die Uhr. Ist alles okay?" },
        { w: "sh", p: "besorgt", t: function (m) { return m.weg === "ausrede" ? "(Gold Standard bringt jetzt Suppe zu mir nach Hause. Und niemand macht auf.)" : "(Gold Standard steht jetzt ganz allein in der Küche. Mit hundert Portionen Teig.)"; } },
        { frage: "Was sagt Sweetheart zu Churro?", wahl: [
          { t: "«Ich habe Gold Standard etwas versprochen. Ich muss los.»", tun: [
            { w: "cc", m: 3, t: "Oh! Darum. Dann renn, Darling! Ich erzähle dir den Rest." }
          ] },
          { t: "«Alles okay.» Und nach der Vorstellung losrennen.", tun: [
            { w: "cc", m: 0, t: "Hm. Dein «alles okay» klingt wie ein Husten." }
          ] }
        ] },
        { w: "*", t: "Sweetheart rennt los. Er rennt so schnell, dass sein Hut fast wegfliegt. Er hat gar keinen Hut. So schnell rennt er." },
        { szene: "t8" }
      ],
      t7kueche: [
        { musik: "froh" },
        { ort: KUECHE, licht: "tag" }, { leute: [{ wer: "gs", x: 600, flip: true }] }, { sx: 260 },
        { wenn: function (m) { return m.helfer === "bb"; }, dann: [{ stelle: { wer: "bb", x: 420, b: 2 } }] },
        { w: "*", t: function (m) {
          if (m.loesung === "frueh") return "Samstag, sieben Uhr. Draussen ist es noch fast dunkel. In der Küche riecht es schon nach Zimt.";
          if (m.loesung === "biscoff") return "Samstag, sieben Uhr. Sweetheart erklärt Biscoff die Küche. Mit Zeichnungen. Biscoff zeichnet zurück: eine Rakete.";
          return "Samstag, acht Uhr. Pünktlich. Gold Standard hat schon die Schürzen gebügelt. Auf Sweethearts Schürze ist ein Herz.";
        } },
        { w: "gs", m: 1, t: "Zuerst alles bereitlegen. Dann Teig. Dann Ofen. Dann Freude." },
        { erkunden: {
          ziel: "Leg alles bereit, was man zum Backen braucht.",
          punkte: [
            { id: "mehl", x: 160, name: "das Mehl holen", t: [
              { w: "*", t: "Der Mehlsack ist schwer. Sweetheart zieht. Der Sack zieht zurück. Am Ende sind beide weiss." },
              { w: "gs", m: 1, t: "Perfekt! Mehl im Gesicht heisst: Es geht los." }
            ] },
            { id: "ofen", x: 680, name: "den Ofen anschauen", t: [
              { w: "gs", m: 0, t: "Hundertachtzig Grad. Nicht hundertneunundsiebzig. Ich habe es dreimal kontrolliert." }
            ] },
            { id: "bbtisch", x: 420, name: "zu Biscoff gehen", wenn: function (m) { return m.helfer === "bb"; }, t: [
              { w: "bb", m: 1, t: "Ich habe die Eier sortiert. Nach Laune. Diese hier ist fröhlich. Diese hier eher nachdenklich." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Biscoff, das sind alles … Eier." },
              { w: "bb", m: 2, t: "Für dich vielleicht." }
            ] },
            { id: "schuerze", x: 300, name: "die Schürze anziehen", t: [
              { w: "*", t: "Die Schürze sitzt. Das Herz auf der Brust ist ein bisschen schief gebügelt. Sweetheart findet es perfekt." }
            ] }
          ],
          fertig: function (m) { return m._v_mehl && m._v_ofen && m._v_schuerze && (m.helfer !== "bb" || m._v_bbtisch) ? [{ szene: "t7weiter" }] : null; }
        } }
      ],
      t7weiter: [
        { musik: "froh" },
        { wenn: function (m) { return m.loesung === "frueh"; }, dann: [
          { w: "gs", m: 1, t: "Viertel vor neun! Lauf, Sweetheart! Den Rest der Bleche schaffe ich. Um zwölf bist du zurück, dann kommen die Dosen!" },
          { ort: ZIRKUS, licht: "tag" }, { leute: [{ id: "ccda", bild: "spiel/cc/churro-kusshand.webp", x: 560, h: 210 }] }, { sx: 330 },
          { w: "*", t: "Sweetheart rennt los. Churro hat ihm einen Platz freigehalten. Ganz vorne. Mit Glitzer drauf." },
          { spiel: "frueh" },
          { w: "cc", m: 1, t: "Darling, du hast ja noch Mehl im Gesicht!" },
          { w: "sh", p: "ab/sh-geruehrt", t: "Ich weiss. Ich habe es extra drangelassen." },
          { szene: "t8" }
        ], sonst: [
          { w: "*", t: "Der Ofen brummt. Die ersten Bleche werden goldbraun. Es riecht nach Zimt und nach Samstag." },
          { wenn: function (m) { return m.weg === "halten" || m.loesung === "bleiben"; }, dann: [
            { w: "*", t: "Um neun Uhr schaut Sweetheart kurz aus dem Fenster. Ganz weit weg, am Stadtrand, flattert eine rote Fahne auf dem Zirkuszelt." },
            { w: "sh", p: "ab/sh-traurig-herz", t: "Jetzt fängt es an." },
            { w: "gs", m: 0, t: "Alles in Ordnung?" },
            { frage: "Was antwortet Sweetheart?", wahl: [
              { t: "«Ich bin ein bisschen traurig. Aber ich bin gern hier.»", tun: [
                { setze: { gesagt: true } },
                { w: "gs", m: 1, t: "Beides gleichzeitig? Das kenne ich. So geht es mir jeden Montag." }
              ] },
              { t: "«Alles gut.» Und weiterrühren.", tun: [
                { w: "gs", m: 0, t: "Du rührst sehr traurig. Aber sehr gleichmässig." }
              ] }
            ] }
          ], sonst: [
            { w: "bb", m: 1, t: "Sweetheart, wenn du jetzt gehst, schaffst du noch den Anfang! Ich mache das hier. Mit der fröhlichen Eier-Gruppe." },
            { w: "*", t: "Sweetheart rennt zum Zirkus und sieht die fliegenden Zimtsterne. Gold Standard und Biscoff backen. Biscoff summt dabei. Sehr laut." }
          ] },
          { szene: "t8" }
        ] }
      ],

      /* ---------- Teil 8: Hundert Kekse ---------- */
      t8: [
        { musik: "froh" },
        { wenn: function (m) { return zirkus(m); }, dann: [{ szene: "t8allein" }], sonst: [{ szene: "t8backen" }] }
      ],
      t8allein: [
        { musik: "traurig" },
        { ort: KUECHE, licht: "tag" }, { leute: [{ id: "gsallein", bild: "spiel/gs/gs-ruehren.webp", x: 540, h: 200 }] }, { sx: 280 },
        { w: "*", t: "In der Café-Küche ist alles voller Mehl. Auf dem Tisch liegen Bleche. Viele Kekse sind schwarz." },
        { w: "gs", m: 3, t: "Dreissig Kekse. Davon zwölf verbrannt. Und um vier Uhr kommen die Kinder." },
        { wenn: function (m) { return m.weg === "ausrede"; }, dann: [
          { w: "gs", m: 2, t: "Sweetheart? Du bist ja … gar nicht krank. Und du hast Glitzer von den Zimtsternen im Gesicht." },
          { w: "gs", m: 3, t: "Ich habe dir heute Morgen Suppe gebracht. Es hat niemand aufgemacht. Ich habe mir Sorgen gemacht." }
        ], sonst: [
          { w: "gs", m: 3, t: "Ich habe um acht gewartet. Und um halb neun. Ich dachte, dir ist etwas passiert." }
        ] },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Ich war im Zirkus. Ich habe mein Versprechen gebrochen. Es tut mir leid. Darf ich jetzt helfen?»", raus: true, tun: [
            { setze: { gestanden: true } },
            { w: "gs", m: 0, t: "… Danke, dass du es geradeaus sagst. Ich bin enttäuscht. Und ja: Schürze an. Wir haben bis vier Uhr Zeit." }
          ] },
          { t: "«Aber der Zirkus war doch nur ein einziges Mal!»", tun: [
            { w: "gs", m: 3, t: "Und mein Vorlesemorgen auch. Die Kinder kommen auch nur heute." },
            { w: "sh", p: "denkt", t: "(Für ihn war heute genauso wichtig wie für mich der Zirkus.)" }
          ] },
          { t: "«Ich dachte, du merkst es gar nicht.»", tun: [
            { w: "gs", m: 3, t: "Ich habe drei Häkchen gemacht, Sweetheart. Ich merke jedes Häkchen." },
            { w: "sh", p: "ab/sh-beschaemt", t: "(Für ihn war das Versprechen ein Plan. Und ich habe ein Loch in seinen Plan gemacht.)" }
          ] }
        ] },
        { w: "*", t: "Sweetheart bindet die Schürze um. Das Herz darauf ist schief gebügelt. Er schluckt. Es ist ein Wettrennen mit dem Ofen." },
        { szene: "t8backen" }
      ],
      t8backen: [
        { musik: "froh" },
        { ort: KUECHE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, flip: true }] }, { sx: 300 },
        { wenn: function (m) { return m.helfer === "bb"; }, dann: [{ stelle: { wer: "bb", x: 160, b: 2 } }] },
        { w: "gs", m: 1, t: "Gebacken ist jetzt genug. Die Kekse müssen in die richtigen Dosen. Schoko, Zimt, Herz. Die Kinder wollen wählen können." },
        { spiel: "kekse" },
        { w: "gs", m: 1, t: "Hundert! Ich zähle nach. … Hundert. Ich zähle nochmals nach. … Hundertundeins. Einen essen wir." },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Der Vorlesemorgen ---------- */
      t9: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: function (m) { return m.helfer === "bb" ? ["gs", "bb"] : ["gs"]; } },
        { stadt: {
          ziel: "Trag die Keksdosen in die Bibliothek. Um vier Uhr geht es los.",
          start: [700, 1000],
          punkte: [
            { id: "t9cn", wer: "cn", at: [880, 1000], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich lese heute vor. Ich habe geübt. Vor allem die Pausen." },
              { w: "cn", m: 0, t: "…" },
              { w: "cn", m: 1, t: "Das war eine. Gut, oder?" },
              { w: "sh", p: "jubelt", t: "Kann ich die Geräusche machen? Klopfen und so?" },
              { w: "cn", m: 2, t: "Ein Detektiv mit Geräusch-Assistent. Das ist professionell. Abgemacht." }
            ] },
            { id: "t9bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, t: [{ szene: "t9b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9b: [
        { musik: "ruhig" },
        { ort: BIBLIOTHEK, licht: "tag" },
        { leute: [{ wer: "cn", x: 200 }, { wer: "gs", x: 580, b: 1, flip: true }] }, { sx: 400 },
        { w: "*", t: "Vier Uhr. Die Bibliothek ist voller Kinder. Die Keksdosen gehen von Hand zu Hand." },
        { w: "cn", m: 0, t: "Und jetzt … eine Geschichte. Mein Assistent macht die Geräusche. Bitte nicht erschrecken. Doch, ruhig erschrecken." },
        { spiel: "geraeusche" },
        { w: "*", t: function (m) { var f = (m.spiel_geraeusche && m.spiel_geraeusche.falsch) || 0; return f === 0 ? "Die Kinder klatschen. Ein Kind will Sweethearts Unterschrift. Auf einem Zimtkeks." : "Die Kinder klatschen. Am meisten über die Kuh, die in der Geschichte gar nicht vorkam."; } },
        { wenn: function (m, g) { return !!g.peinlich; }, dann: [
          { w: "gs", m: 1, t: "Weisst du, Sweetheart: Seit dem Konzert sagt Churro, dass man sich auf dich verlassen kann." },
          { wenn: function (m) { return zirkus(m); }, dann: [{ w: "gs", m: 0, t: "Heute war es schwierig. Aber du bist zurückgekommen. Das zählt auch." }],
            sonst: [{ w: "gs", m: 1, t: "Ich glaube, sie hat recht." }] }
        ] },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Drei Häkchen für Winterthur ---------- */
      t10: [
        { musik: "ruhig" }, { licht: "abend" },
        { folgen: [] },
        { stadt: {
          ziel: "Charming Churro sitzt auf der Bank beim Theater. Geh zu ihr.",
          start: [272, 1205],
          punkte: [
            { id: "t10gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { wenn: function (m) { return zirkus(m); }, dann: [
                { w: "gs", m: 0, t: "Ich bin nicht mehr enttäuscht. Nur noch ein bisschen müde. Nächstes Mal sagst du es mir einfach, ja? Dann finden wir zusammen einen Weg." },
                { w: "sh", p: "entschuldigt", t: "Versprochen. Und diesmal halte ich es." },
                { w: "gs", m: 1, t: "Ich mache trotzdem nur zwei Häkchen. Das dritte musst du dir zurückverdienen. Mit Mehl." }
              ], sonst: [
                { w: "gs", m: 1, t: function (m) { return m.weg === "fragen" ? "Danke, dass du gefragt hast, statt einfach wegzubleiben. Das war mein liebstes Häkchen heute." : "Danke für heute. Ich habe gesehen, wie oft du zum Fenster geschaut hast. Und du bist trotzdem geblieben."; } }
              ] }
            ] },
            { id: "t10cc", wer: "cc", at: [868, 748], flip: true, name: "zu Churro gehen", ziel: true, t: [
              { w: "cc", m: 1, t: function (m) {
                if (zirkus(m)) return "Darling! Du bist heute so schnell weggerannt. Ich habe den Rest allein angeschaut. Wegen Gold Standard, oder?";
                if (m.loesung === "frueh" || m.loesung === "biscoff") return "Darling! Mit Mehl im Gesicht im Zirkus. Das war der schönste Zuschauer im Zelt.";
                return "Darling! Der Zirkus war toll. Dough Vinci hat versucht, ein Zebra anzumalen. Es war schon gestreift.";
              } },
              { wenn: function (m) { return m.weg === "halten" || m.loesung === "bleiben"; }, dann: [
                { w: "cc", m: 1, t: "Aber weisst du was? Im Frühling spielen sie in Winterthur. Ich habe schon gefragt. Gehen wir zusammen?" },
                { w: "sh", p: "jubelt", t: "Ja! Und diesmal mache ich drei Häkchen. Vorher." }
              ] },
              { frage: "Was sagt Sweetheart zu Churro?", wahl: [
                { t: function (m) { return zirkus(m) ? "«Ja. Ich habe ihn heute im Stich gelassen. Und ich bin froh, dass ich zurück bin.»" : "«Danke, dass du mich überhaupt gefragt hast.»"; }, tun: [
                  { w: "cc", m: 1, t: function (m) { return zirkus(m) ? "Das zu sagen ist schwerer als ein Trapez. Ehrlich." : "Ich frage dich immer zuerst, Darling. Du freust dich so schön."; } }
                ] },
                { t: "«Nächstes Mal schaue ich zuerst in meinen Kalender.»", tun: [
                  { w: "cc", m: 1, t: "Und ich schaue in deinen Kalender, bevor ich Karten kaufe. Abgemacht!" }
                ] }
              ] },
              { szene: "t10werte" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10werte: [
        { musik: "ruhig" },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ wer: "cc", x: 560, flip: true }] }, { sx: 380 },
        { wenn: function (m) { return zirkus(m); }, dann: [
          { wert: "verantwortung", warum: "Sweetheart hat sein Versprechen gebrochen. Dann ist er zurückgekommen, hat es zugegeben und bis vier Uhr mitgebacken." },
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "ausrede" ? "Sweetheart hatte gesagt, er sei krank. Danach hat er die Wahrheit gesagt, obwohl die Suppe noch auf dem Tisch stand." : "Sweetheart hat nicht erklärt, warum es nicht so schlimm war. Er hat einfach gesagt, was passiert ist."; } }
        ], sonst: [
          { wert: "verlaesslichkeit", warum: function (m) { return m.weg === "fragen" ? "Sweetheart hat sein Versprechen nicht einfach fallen lassen. Er ist zu Gold Standard gegangen, und sie haben zusammen einen Weg gefunden." : "Sweetheart hat sein Versprechen gehalten, obwohl etwas viel Tolleres gekommen ist."; } },
          { wenn: function (m) { return m.weg === "fragen" || m.gesagt; }, dann: [
            { wert: "selbstachtung", warum: "Sweetheart hat nicht so getan, als wäre ihm der Zirkus egal. Er hat gesagt, was er sich wünscht. Auch das zählt." }
          ] }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Derselbe Samstag, drei Mal erlebt.",
          seiten: [
            ["gs", function (m) { return zirkus(m) ? 3 : 1; }, function (m) {
              if (m.weg === "ausrede") return "Das Schlimmste war nicht das Backen. Es war die Suppe, die ich umsonst gekocht habe. Ich habe mir wirklich Sorgen gemacht.";
              if (m.weg === "schwaenzen") return "Ein Versprechen ist für mich wie ein Plan. Wenn eins wackelt, wackle ich auch. Heute Morgen habe ich ziemlich gewackelt.";
              if (m.weg === "fragen") return "Zuerst war ich enttäuscht. Aber er ist zu mir gekommen, bevor es zu spät war. Darum hat es sich nicht wie ein gebrochenes Versprechen angefühlt.";
              return "Ich habe gemerkt, wie gern er in den Zirkus wollte. Und er ist trotzdem um acht da gestanden. Das vergesse ich ihm nicht.";
            }],
            ["cc", 0, "Ich wollte ihn dabeihaben, weil er sich so schön freuen kann. Ich habe gar nicht gewusst, dass er schon etwas versprochen hatte."],
            ["sh", "denkt", function (m) {
              if (zirkus(m)) return "Ich war im schönsten Zirkus der Welt und habe die ganze Zeit auf die Uhr geschaut. Ein gebrochenes Versprechen kommt mit, egal wohin.";
              if (m.weg === "fragen") return "Ich dachte, es gibt nur Ja oder Nein. Dabei gab es noch einen dritten Weg: ehrlich fragen.";
              return "Nein sagen zum Zirkus hat wehgetan. Aber es war mein Nein. Ich habe es selbst entschieden.";
            }]
          ],
          schluss: "Ein Versprechen ist wichtig. Die eigenen Wünsche sind es auch. Wer ehrlich fragt, findet oft einen Weg, der für beide passt."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.versprochen = m.weg || "halten"; } },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "ausrede") return "Heute habe ich Gold Standard gesagt, ich sei krank, und bin in den Zirkus gegangen. Er hat mir Suppe gebracht. Ich habe die ganze Vorstellung auf die Uhr geschaut. Danach habe ich ihm die Wahrheit gesagt, und wir haben bis vier Uhr zusammen gebacken.";
            if (m.weg === "schwaenzen") return "Heute bin ich in den Zirkus gegangen, obwohl ich Gold Standard versprochen hatte zu backen. Ich dachte, er merkt es nicht. Er hat es gemerkt. Ich bin zurückgerannt, und wir haben es zusammen noch geschafft.";
            if (m.weg === "fragen") return "Heute musste ich zwischen dem Zirkus und meinem Versprechen wählen. Ich habe Gold Standard ehrlich gefragt. Er war zuerst enttäuscht, aber dann haben wir zusammen einen Weg gefunden.";
            return "Heute habe ich Churro abgesagt, obwohl ich so gern in den Zirkus gegangen wäre. Ich habe es Gold Standard versprochen. Wir haben hundert Kekse gebacken. Und im Frühling gehen Churro und ich nach Winterthur.";
          },
          auswahl: [
            "Auf mich kann man zählen. Auch wenn etwas Tolleres kommt.",
            "Ehrlich fragen ist besser als heimlich wegbleiben.",
            "Meine eigenen Wünsche sind auch wichtig.",
            "Ein gebrochenes Versprechen kann man nicht ungeschehen machen. Aber man kann zurückkommen.",
            "Manchmal gibt es mehr als zwei Wege."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
