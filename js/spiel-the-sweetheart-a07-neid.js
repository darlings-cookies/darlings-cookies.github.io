/* =====================================================================
   Sweethearts Abenteuer – Kapitel 7: «Warum immer er?»
   Jealousy · comparison · two feelings at once. Ten parts over three days,
   all over the town: Sweetheart builds a lantern for the town's lantern
   contest. Gold Standard wins. Again. Sweetheart is disappointed and
   jealous and still Gold Standard's friend, all at the same time. Later he
   finds out what he is proud of in his own work, without a prize.
   The format of this file (teile, stadt, folgen …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Small games:
     «laterne»   Teil 3: put the right piece into each of the lantern's four
                 windows, so that its light paints one whole heart on the wall
     «memory»    Teil 5: lantern memory: every lantern has its own special thing
     «atmen»     Teil 7: breathe with the river until the stone in the belly is small
     «lichter»   Teil 9: light the lanterns of the night parade as they pass

   Remembered for other adventures (g = D.merk):
     g.neid = "gratuliert" | "zeit" | "ehrlich" | "sauer"
              (congratulated although it hurt | took a moment alone first |
               said honestly that he was disappointed | said something mean)
     g.neid_repariert = true   after «sauer»: Sweetheart apologised
   Refers to (always with a fallback): g.draussen (Kapitel 2), g.gerecht (Kapitel 4).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", PLATZ = "spiel/cn/ort-festplatz.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp",
    PROMENADE = "spiel/sh/ort-promenade.webp", FLUSS = "spiel/sh/ort-steg-fluss.webp", CAFE = "spiel/gs/ort-cafe.webp",
    BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp", ATELIER = "spiel/cn/ort-atelier.webp";
  var PLAKAT = "spiel/sh/ab/laterne-plakat.webp";

  function zeilen(api, txt, x, y, breite, size, align, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "left"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "left");
  }

  /* ---------- drawing helpers: hearts, stars, moons, lanterns ---------- */
  function herzPfad(c, x, y, s) {                     // a heart centred on x, y, about 2s wide
    c.beginPath();
    c.moveTo(x, y + s * 0.95);
    c.bezierCurveTo(x - s * 1.25, y + s * 0.1, x - s * 1.1, y - s * 0.95, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 1.1, y - s * 0.95, x + s * 1.25, y + s * 0.1, x, y + s * 0.95);
    c.closePath();
  }
  function stern(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function mond(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65, false);
    c.arc(x + r * 0.45, y - r * 0.1, r * 0.8, Math.PI * 1.5, Math.PI * 0.55, true); c.closePath();
  }
  /* piece k (0–3: the four quarters of the heart, 4 star, 5 moon) drawn into quarter q of the box x, y, w, h */
  function teil(c, k, q, x, y, w, h, farbe) {
    var qx = x + (q % 2) * w / 2, qy = y + Math.floor(q / 2) * h / 2;
    c.save(); c.fillStyle = farbe;
    if (k < 4) {
      var kx = (k % 2) * w / 2, ky = Math.floor(k / 2) * h / 2;
      c.beginPath(); c.rect(qx, qy, w / 2, h / 2); c.clip();
      c.translate(qx - x - kx, qy - y - ky);
      herzPfad(c, x + w / 2, y + h / 2, Math.min(w, h) * 0.42); c.fill();
    } else if (k === 4) { stern(c, qx + w / 4, qy + h / 4, Math.min(w, h) * 0.17); c.fill(); }
    else { mond(c, qx + w / 4, qy + h / 4, Math.min(w, h) * 0.16); c.fill(); }
    c.restore();
  }
  function laterne(api, x, y, s, stuecke, an, sel, now) {   // Sweetheart's lantern, bottom centre at x, y
    var c = api.ctx, w = 120 * s, h = 150 * s, lx = x - w / 2, ly = y - h;
    c.strokeStyle = api.INK; c.lineWidth = 3 * s;
    c.beginPath(); c.moveTo(x, ly - 34 * s); c.lineTo(x, ly - 6 * s); c.stroke();
    c.beginPath(); c.arc(x, ly - 40 * s, 8 * s, 0, Math.PI * 2); c.stroke();
    api.box(lx - 8 * s, ly - 10 * s, w + 16 * s, 16 * s, 6 * s, "#B9705A", 3 * s);
    api.box(lx, ly, w, h, 10 * s, an ? "#FFE2A6" : "#E7C48F", 4 * s);
    for (var q = 0; q < 4; q++) {
      var fx = lx + 10 * s + (q % 2) * (w - 20 * s) / 2, fy = ly + 10 * s + Math.floor(q / 2) * (h - 20 * s) / 2, fw = (w - 30 * s) / 2, fh = (h - 30 * s) / 2;
      api.box(fx, fy, fw, fh, 6 * s, an ? "#FFF4C8" : "#F3E3C0", 3 * s);
      if (stuecke) teil(c, stuecke[q], (stuecke[q] < 4 ? stuecke[q] : 0), fx - (stuecke[q] < 4 ? (stuecke[q] % 2) * fw : 0), fy - (stuecke[q] < 4 ? Math.floor(stuecke[q] / 2) * fh : 0), fw * 2, fh * 2, "#E5483B");
      if (sel === q) { c.strokeStyle = "#F2B632"; c.lineWidth = 6 * s; api.rr(c, fx - 4 * s, fy - 4 * s, fw + 8 * s, fh + 8 * s, 8 * s); c.stroke(); c.lineWidth = 3 * s; c.strokeStyle = api.INK; }
    }
    api.box(lx - 8 * s, y - 6 * s, w + 16 * s, 14 * s, 6 * s, "#B9705A", 3 * s);
    if (an) { var g = c.createRadialGradient(x, y - h / 2, 10, x, y - h / 2, 160 * s); g.addColorStop(0, "rgba(255,220,140,0.35)"); g.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = g; c.fillRect(x - 170 * s, y - h / 2 - 170 * s, 340 * s, 340 * s); }
  }
  function goldLaterne(api, x, y, now, s) {                // Gold Standard's winning lantern, with rays
    var c = api.ctx; s = s || 1;
    c.save(); c.strokeStyle = "rgba(242,182,50,0.8)"; c.lineWidth = 4 * s;
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + now / 2000; c.beginPath(); c.moveTo(x + Math.cos(a) * 46 * s, y - 60 * s + Math.sin(a) * 46 * s); c.lineTo(x + Math.cos(a) * 66 * s, y - 60 * s + Math.sin(a) * 66 * s); c.stroke(); }
    c.restore();
    api.box(x - 30 * s, y - 100 * s, 60 * s, 82 * s, 10 * s, "#F2B632", 3 * s);
    for (var r = 0; r < 3; r++) for (var k = 0; k < 2; k++) api.box(x - 22 * s + k * 24 * s, y - 92 * s + r * 25 * s, 20 * s, 20 * s, 4 * s, "#FFF0B8", 2 * s);
    api.box(x - 36 * s, y - 22 * s, 72 * s, 12 * s, 5 * s, "#B08A3A", 3 * s);
  }
  function kleineLaterne(c, x, y, farbe, an, r) {        // a simple paper lantern for the memory and the parade
    r = r || 22;
    c.save();
    c.strokeStyle = "#3A1D12"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, y - r * 1.7); c.lineTo(x, y - r * 1.05); c.stroke();
    if (an) { var g = c.createRadialGradient(x, y, 4, x, y, r * 2.6); g.addColorStop(0, "rgba(255,226,140,0.7)"); g.addColorStop(1, "rgba(255,226,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = an ? farbe : "#6B5A57"; c.beginPath(); c.ellipse(x, y, r * 0.95, r * 1.1, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = "rgba(58,29,18,0.45)"; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(x, y, r * 0.45, r * 1.1, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#3A1D12"; c.fillRect(x - r * 0.5, y - r * 1.15, r, r * 0.22); c.fillRect(x - r * 0.5, y + r * 0.95, r, r * 0.22);
    c.restore();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 3: the four windows ---------- */
  var RICHTIG = [0, 1, 2, 3], START = [4, 3, 5, 0], NAMEN = ["Herz oben links", "Herz oben rechts", "Herz unten links", "Herz unten rechts", "Stern", "Mond"];
  var WX = 470, WY = 130, WW = 290, WH = 270;
  function geloest(t) { return t.s.every(function (k, q) { return k === RICHTIG[q]; }); }
  var laternenSpiel = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.s = START.slice(); t.sel = 0; t.ok = false; t.dreh = 0;
      api.hinweis("Pfeile: ein Fenster wählen. Leertaste: das nächste Teil einsetzen.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.ok) return;
      if (k === "space") { t.s[t.sel] = (t.s[t.sel] + 1) % 6; t.dreh++; pruefe(api); return; }
      var col = t.sel % 2, row = Math.floor(t.sel / 2);
      if (k === "left") col = 0; else if (k === "right") col = 1; else if (k === "up") row = 0; else if (k === "down") row = 1;
      t.sel = row * 2 + col;
    },
    tippen: function (api, x, y) {
      var t = api.team; if (t.ok) return;
      var lx = 230 - 90, ly = 520 - 225;
      if (x > lx && x < lx + 180 && y > ly && y < ly + 225) { t.sel = (y > ly + 112 ? 2 : 0) + (x > lx + 90 ? 1 : 0); laternenSpiel.taste(api, "space"); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "abend");
      c.fillStyle = "rgba(30,15,25,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(120, 62, 560, 50, 16, "#FFF6E1", 4);
      api.text(t.ok ? "Ein ganzes Herz!" : "Sweethearts Laterne: Ein Herz an der Wand", 400, 87, 20, api.INK, true);
      c.save(); c.globalAlpha = 0.9; api.box(WX, WY, WW, WH, 14, "rgba(255,236,190,0.22)", 2); c.restore();
      var glanz = 0.55 + Math.sin(now / 300) * (t.ok ? 0.15 : 0.05);
      t.s.forEach(function (k, q) { teil(c, k, q, WX + 25, WY + 20, WW - 50, WH - 40, "rgba(229,72,59," + glanz.toFixed(2) + ")"); });
      c.save(); c.strokeStyle = t.ok ? "rgba(255,240,200,0.9)" : "rgba(255,246,225,0.75)"; c.lineWidth = t.ok ? 4 : 3;
      if (!t.ok && c.setLineDash) c.setLineDash([10, 8]);
      herzPfad(c, WX + WW / 2, WY + WH / 2, Math.min(WW - 50, WH - 40) * 0.42); c.stroke(); c.restore();
      laterne(api, 230, 520, 1.5, t.s, true, t.ok ? -1 : t.sel, now);
      api.box(120, 540, 560, 44, 14, "#FFF6E1", 3);
      api.text(t.ok ? "Genau so hat Sweetheart es sich vorgestellt." : "Gewähltes Fenster: " + NAMEN[t.s[t.sel]], 400, 562, 17, api.INK);
    },
    auto: function (api) { var t = api.team; t.s = RICHTIG.slice(); pruefe(api); }
  };
  function pruefe(api) {
    var t = api.team;
    if (!geloest(t) || t.ok) return;
    t.ok = true; api.hinweis("Ein ganzes Herz an der Wand!");
    setTimeout(function () { api.fertig({ drehungen: t.dreh }); }, 1500);
  }

  /* ---------- Teil 5: lantern memory – every lantern has its own special thing ---------- */
  var PAARE = [
    { wer: "gs", farbe: "#F2B632", was: "24 gleiche Fenster" },
    { wer: "bb", farbe: "#D9903A", was: "dreht sich (bis sie umfällt)" },
    { wer: "dv", farbe: "#8FA24B", was: "schief. Mit Absicht. Fast." },
    { wer: "cc", farbe: "#F59AB5", was: "sehr viel Glitzer" },
    { wer: "sh", farbe: "#E5483B", was: "ein Herz an der Wand" }
  ];
  var KX = 70, KY = 120, KW = 124, KH = 170, KG = 12;
  function memoryKarte(api, k, x, y, offen, ok, an, now) {
    var c = api.ctx;
    api.box(x, y, KW, KH, 14, ok ? "#E3F2D3" : offen ? "#FFFDF4" : "#8C5A3C", an ? 6 : 3);
    if (an) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 6, y - 6, KW + 12, KH + 12, 18); c.stroke(); }
    if (!offen) { kleineLaterne(c, x + KW / 2, y + KH / 2, "#F2B632", false, 20); api.text("?", x + KW / 2, y + KH / 2 + 2, 22, "#FFF6E1", true); return; }
    var p = PAARE[k.paar];
    if (k.art === "wer") {
      if (p.wer === "sh") api.sh("herz", x + KW / 2, y + KH - 30, 104);
      else api.kopf(p.wer, 1, x + KW / 2, y + KH - 30, 96);
      api.text({ gs: "Gold Standard", bb: "Biscoff", dv: "Dough Vinci", cc: "Churro", sh: "Sweetheart" }[p.wer], x + KW / 2, y + KH - 14, 13, api.INK, true);
    } else {
      kleineLaterne(c, x + KW / 2, y + 56, p.farbe, true, 24);
      zeilen(api, p.was, x + KW / 2, y + 108, KW - 16, 13, "center");
    }
  }
  var memory = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team, karten = [], i;
      for (i = 0; i < PAARE.length; i++) { karten.push({ paar: i, art: "wer" }); karten.push({ paar: i, art: "was" }); }
      var ordnung = [3, 8, 0, 5, 9, 2, 7, 4, 1, 6];       // a fixed shuffle: the same game every time
      t.karten = ordnung.map(function (n) { return karten[n]; });
      t.offen = []; t.ok = {}; t.sel = 0; t.zuege = 0; t.fertig = false; t.zu = 0;
      api.hinweis("Pfeile: eine Karte wählen. Leertaste: umdrehen. Finde, was zu wem gehört.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.fertig || t.zu) return;
      var col = t.sel % 5, row = Math.floor(t.sel / 5);
      if (k === "left") col = (col + 4) % 5; if (k === "right") col = (col + 1) % 5;
      if (k === "up") row = 0; if (k === "down") row = 1;
      t.sel = row * 5 + col;
      if (k !== "space") return;
      if (t.ok[t.sel] || t.offen.indexOf(t.sel) >= 0) return;
      t.offen.push(t.sel);
      if (t.offen.length === 2) {
        t.zuege++;
        var a = t.karten[t.offen[0]], b = t.karten[t.offen[1]];
        if (a.paar === b.paar) { t.ok[t.offen[0]] = true; t.ok[t.offen[1]] = true; t.offen = []; if (Object.keys(t.ok).length === 10) { t.fertig = true; api.hinweis("Alle Paare gefunden!"); setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 1400); } }
        else { t.zu = performance.now() + 1100; }
      }
    },
    tippen: function (api, x, y) {
      var c = Math.floor((x - KX) / (KW + KG)), r = Math.floor((y - KY) / (KH + KG));
      if (c < 0 || c > 4 || r < 0 || r > 1) return;
      api.team.sel = r * 5 + c; memory.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (t.zu && now > t.zu) { t.zu = 0; t.offen = []; }
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(160, 24, 480, 70, 16, "#FFF6E1", 4);
      api.text("Laternen-Memory", 400, 48, 21, api.INK, true);
      api.text("Paare: " + Object.keys(t.ok).length / 2 + " von 5 · Züge: " + t.zuege, 400, 76, 14, "#5A3A2E");
      t.karten.forEach(function (k, i) {
        var x = KX + (i % 5) * (KW + KG), y = KY + Math.floor(i / 5) * (KH + KG);
        memoryKarte(api, k, x, y, t.ok[i] || t.offen.indexOf(i) >= 0, !!t.ok[i], t.sel === i && !t.fertig, now);
      });
      if (t.fertig) { api.box(150, 500, 500, 64, 14, "#E3F2D3", 3); zeilen(api, "Jede Laterne hat etwas, das nur sie hat.", 400, 526, 460, 17, "center"); }
    },
    auto: function (api) { var t = api.team; for (var i = 0; i < 10; i++) t.ok[i] = true; t.fertig = true; setTimeout(function () { api.fertig({ zuege: 5 }); }, 300); }
  };

  /* ---------- Teil 7: breathe with the river ---------- */
  var ATEM = 5, EIN = 3000, AUS = 3600;
  var atmen = {
    pfeile: false,
    start: function (api) {
      var t = api.team; t.n = 0; t.phase = "warten"; t.t0 = 0; t.fertig = false;
      api.hinweis("Leertaste (oder tippen): einen Atemzug beginnen. Dann einfach mitatmen.");
    },
    taste: function (api, k) { if (k === "space") atemzug(api); },
    tippen: function (api) { atemzug(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, ruhe = t.n / ATEM, r = 70;
      if (t.phase === "ein" && now - t.t0 > EIN) { t.phase = "aus"; t.t0 = now; }
      if (t.phase === "aus" && now - t.t0 > AUS) {
        t.phase = "warten"; t.n++;
        if (t.n >= ATEM && !t.fertig) { t.fertig = true; api.hinweis("Der Stein ist ganz klein geworden."); setTimeout(function () { api.fertig({}); }, 1200); }
      }
      if (t.phase === "ein") r = 70 + 80 * Math.min(1, (now - t.t0) / EIN);
      if (t.phase === "aus") r = 150 - 80 * Math.min(1, (now - t.t0) / AUS);
      api.raum(FLUSS, "abend");
      c.fillStyle = "rgba(30,25,50," + (0.45 - ruhe * 0.25).toFixed(2) + ")"; c.fillRect(0, 0, api.W, api.H);
      /* waves that calm down with every breath */
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 3;
      for (var w = 0; w < 4; w++) {
        c.beginPath();
        for (var x = 0; x <= 800; x += 20) { var y = 470 + w * 26 + Math.sin(x / 40 + now / 400 + w) * (14 * (1 - ruhe) + 2); if (x === 0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke();
      }
      /* the breathing circle and the stone */
      c.save(); c.globalAlpha = 0.85; c.fillStyle = "#BFE0F0"; c.beginPath(); c.arc(400, 270, r, 0, Math.PI * 2); c.fill(); c.restore();
      c.strokeStyle = "#3A1D12"; c.lineWidth = 3; c.beginPath(); c.arc(400, 270, r, 0, Math.PI * 2); c.stroke();
      var stein = 46 * (1 - ruhe * 0.8);
      c.fillStyle = "#8A8178"; c.beginPath(); c.ellipse(400, 270, stein, stein * 0.75, 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
      api.box(170, 30, 460, 66, 16, "#FFF6E1", 4);
      api.text(t.phase === "ein" ? "Einatmen …" : t.phase === "aus" ? "… und ausatmen" : t.fertig ? "Ruhig." : "Bereit? Leertaste: einatmen", 400, 54, 21, api.INK, true);
      api.text("Atemzug " + Math.min(t.n + (t.phase === "warten" ? 0 : 1), ATEM) + " von " + ATEM, 400, 82, 14, "#5A3A2E");
      for (var i = 0; i < ATEM; i++) { c.fillStyle = i < t.n ? "#5AA0C8" : "#FFF6E1"; c.beginPath(); c.arc(330 + i * 35, 420, 10, 0, Math.PI * 2); c.fill(); c.stroke(); }
    },
    auto: function (api) { var t = api.team; t.n = ATEM; t.fertig = true; setTimeout(function () { api.fertig({}); }, 300); }
  };
  function atemzug(api) { var t = api.team; if (t.fertig || t.phase !== "warten") return; t.phase = "ein"; t.t0 = performance.now(); }

  /* ---------- Teil 9: light the lanterns of the night parade ---------- */
  var ZUG = ["#F2B632", "#5AA0C8", "#F59AB5", "#8FB84E", "#D9903A", "#8C6BB1", "#F2B632", "#5AA0C8", "#F59AB5", "#E5483B"];
  var ZUENDER_X = 330;
  var lichter = {
    pfeile: false,
    start: function (api) {
      var t = api.team; t.t0 = performance.now(); t.an = {}; t.fertig = false; t.ruf = null;
      api.hinweis("Leertaste (oder tippen), wenn eine dunkle Laterne im goldenen Ring ist: Licht an!");
    },
    taste: function (api, k) { if (k === "space") zuenden(api); },
    tippen: function (api) { zuenden(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(NACHT, "tag");
      c.fillStyle = "rgba(20,14,40,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(170, 22, 460, 66, 16, "#FFF6E1", 4);
      api.text("Der Laternenumzug", 400, 46, 21, api.INK, true);
      api.text("Leuchtende Laternen: " + Object.keys(t.an).length + " von " + ZUG.length, 400, 74, 14, "#5A3A2E");
      c.strokeStyle = "rgba(255,246,225,0.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 340); c.lineTo(800, 340); c.stroke();
      c.strokeStyle = "#F2B632"; c.lineWidth = 6; c.beginPath(); c.arc(ZUENDER_X, 380, 44, 0, Math.PI * 2); c.stroke();
      api.sh("ab/sh-froh-geht", ZUENDER_X - 120, 594, 130, true);
      var alle = true;
      ZUG.forEach(function (f, i) {
        var x = laternX(t, i, now);
        if (x > -60) alle = false;
        if (x < -60 || x > 860) return;
        var y = 380 + Math.sin(now / 300 + i) * 4;
        c.strokeStyle = "#3A1D12"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 340); c.lineTo(x, y - 40); c.stroke();
        if (i === ZUG.length - 1) { c.save(); c.translate(x, y + 30); c.scale(0.32, 0.32); c.translate(-x, -(y + 30)); laterne(api, x, y + 30, 1, RICHTIG, !!t.an[i], -1, now); c.restore(); }
        else kleineLaterne(c, x, y, f, !!t.an[i], 26);
      });
      if (t.ruf && now - t.ruf.at < 900) api.text(t.ruf.text, ZUENDER_X, 300, 20, "#FFF6E1", true);
      if (alle && !t.fertig) { t.fertig = true; api.hinweis("Der ganze Umzug leuchtet!"); setTimeout(function () { api.fertig({ an: Object.keys(t.an).length }); }, 900); }
    },
    auto: function (api) { var t = api.team; ZUG.forEach(function (f, i) { t.an[i] = true; }); t.fertig = true; setTimeout(function () { api.fertig({ an: ZUG.length }); }, 300); }
  };
  function laternX(t, i, now) { return 880 + i * 150 - (now - t.t0) * 0.11; }
  function zuenden(api) {
    var t = api.team, now = performance.now(), hit = -1;
    ZUG.forEach(function (f, i) { if (!t.an[i] && Math.abs(laternX(t, i, now) - ZUENDER_X) < 46) hit = i; });
    if (hit < 0) { t.ruf = { text: "Noch nicht …", at: now }; return; }
    t.an[hit] = true; t.ruf = { text: hit === ZUG.length - 1 ? "Ein Herz!" : ["Licht!", "Leuchtet!", "Schön!"][hit % 3], at: now };
  }

  /* ---------- pictures in the scenes ---------- */
  var LATERNE_SH = { id: "lsh", x: 0, male: function (api, now) { laterne(api, 150, 470, 0.6, RICHTIG, false, -1, now); } };
  var GOLD = { id: "gold", x: 0, male: function (api, now) { goldLaterne(api, 520, 470, now); } };
  var HERZ_NACHT = { id: "herznacht", x: 0, male: function (api, now) {
    var c = api.ctx, puls = 1 + Math.sin(now / 500) * 0.03;
    c.save(); c.globalAlpha = 0.55; c.fillStyle = "#E5483B"; herzPfad(c, 420, 250, 95 * puls); c.fill(); c.restore();
    c.save(); c.globalAlpha = 0.25; c.fillStyle = "#FFE2A6"; herzPfad(c, 420, 250, 120 * puls); c.fill(); c.restore();
    laterne(api, 260, 548, 0.7, RICHTIG, true, -1, now);
  } };
  var FENSTER = { id: "fenster", x: 0, male: function (api, now) { laterne(api, 640, 420, 0.75, RICHTIG, true, -1, now); } };
  var GOLD_KLEIN = { id: "goldk", x: 0, male: function (api, now) { goldLaterne(api, 720, 470, now, 0.8); } };   // Gold's lantern on the café counter
  var ENTWURF = { id: "entwurf", x: 0, male: function (api, now) {
    var c = api.ctx;
    api.box(470, 150, 240, 200, 12, "#FFFDF4", 3);
    c.save(); c.translate(590, 250); c.rotate(-0.04); c.translate(-590, -250);
    c.strokeStyle = "#3A1D12"; c.lineWidth = 2; c.strokeRect(520, 190, 70, 90);
    c.beginPath(); c.moveTo(555, 190); c.lineTo(555, 280); c.moveTo(520, 235); c.lineTo(590, 235); c.stroke();
    c.fillStyle = "rgba(229,72,59,0.8)"; herzPfad(c, 652, 235, 30); c.fill();
    c.setLineDash([5, 5]); c.beginPath(); c.moveTo(592, 235); c.lineTo(620, 235); c.stroke(); c.setLineDash([]);
    c.restore();
  } };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "neid", nr: 7, titel: "Warum immer er?",
    thema: "Neid · Vergleichen · Zwei Gefühle gleichzeitig",
    frage: "Kann man sich für jemanden freuen, wenn man selbst enttäuscht ist?",
    bild: NACHT, dauer: "etwa 40 Minuten · 10 Teile",
    text: "Beim Laternenwettbewerb gewinnt Gold Standard. Schon wieder. Sweetheart hatte so lange an seiner eigenen Laterne gebaut. Er ist enttäuscht, ein bisschen neidisch und trotzdem Gold Standards Freund.",
    start: "t1",
    teile: [
      { titel: "Drei Tage vor dem Fest", zeit: "Morgen", szene: "t1", text: "Ein neues Plakat hängt in der Stadt. Und alle haben schon eine Idee." },
      { titel: "Was eine Laterne braucht", zeit: "Nachmittag", szene: "t2", text: "Papier, Draht, Folie und ein kleines Licht. Die Stadt hat alles. Man muss es nur holen." },
      { titel: "Vier kleine Fenster", zeit: "Abend", szene: "t3", text: "In Sweethearts Zimmer wird gebastelt. Bis an der Wand ein Herz leuchtet." },
      { titel: "Der grosse Tag", zeit: "Morgen", szene: "t4", text: "Alle Laternen stehen auf dem Festplatz. Die Jury kommt." },
      { titel: "Warten auf die Jury", zeit: "Mittag", szene: "t5", text: "Die Jury berät. Biscoff hat eine Idee, wie man das Warten aushält." },
      { titel: "… geht an Gold Standard!", zeit: "Mittag", szene: "t6", text: "Die Bürgermeisterin räuspert sich. Gleich weiss es die ganze Stadt." },
      { titel: "Ein Stein im Bauch", zeit: "Nachmittag", szene: "t7", text: "Manche Gefühle sind so schwer wie ein Kieselstein. Am Fluss kann man sie ein bisschen leichter machen." },
      { titel: "Gold Standards Abend", zeit: "Abend", szene: "t8", text: "Auch Gewinner haben Gefühle. Manchmal merkt man das erst, wenn man nachfragt." },
      { titel: "Das Laternenfest", zeit: "Nacht", szene: "t9", text: "Alle Laternen sollen leuchten. Auch die, die niemand angezündet hat." },
      { titel: "Nächstes Jahr", zeit: "Nacht", szene: "t10", text: "Ein Heimweg voller Lichter." }
    ],
    /* test paths: the decision in Teil 6, then the evening talk (or the apology) in Teil 8 */
    auto: { "0": [0, 0], "1": [1, 1], "2": [2, 2], "3": [3, 0], "4": [3, 2] },
    spiele: { laterne: laternenSpiel, memory: memory, atmen: atmen, lichter: lichter },
    szenen: {

      /* ---------- Teil 1: Drei Tage vor dem Fest ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.plakat ? "Du hast eine Idee! Schnell nach Hause, bevor sie wieder weg ist." : "Beim Brunnen hängt ein neues Plakat. Schau es dir an."; },
          start: [640, 1190],
          punkte: [
            { id: "t1plakat", bild: PLAKAT, at: [600, 1062], h: 130, name: "das Plakat lesen", ziel: true, wenn: function (m) { return !m.plakat; }, t: [
              { w: "*", t: "«GROSSER LATERNENWETTBEWERB! In drei Tagen auf dem Festplatz. Die schönste Laterne gewinnt die goldene Laterne der Stadt.»" },
              { w: "*", t: "«Am Abend: grosses Laternenfest mit Umzug für alle!»" },
              { w: "sh", p: "jubelt", t: "Eine Laterne! Ich habe schon eine Idee. Ein Licht, das ein Herz an die Wand malt!" },
              { setze: { plakat: true } }
            ] },
            { id: "t1gs", wer: "gs", at: [868, 748], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Sweetheart! Hast du das Plakat gesehen? Ich habe schon einen Plan. Auf Millimeterpapier. Vierundzwanzig Fenster!" },
              { w: "gs", m: 1, t: "Letztes Jahr habe ich das Sackhüpfen gewonnen. Und den Kuchenwettbewerb. Und das Eierlaufen. Aber eine Laterne? Das ist neu!" },
              { w: "sh", p: "denkt", t: "Sackhüpfen. Kuchen. Eierlaufen. Er gewinnt wirklich immer." },
              { w: "*", t: "Ein ganz kleiner, piksender Gedanke. Sweetheart schiebt ihn schnell weg." }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Meine Laterne bekommt einen Motor! Sie dreht sich. Schneller als jede andere Laterne der Welt!" },
              { w: "sh", p: "verwirrt", t: "Muss eine Laterne schnell sein?" },
              { w: "bb", m: 0, t: "… Darüber habe ich noch nicht nachgedacht. Aber jetzt ist es zu spät, der Motor ist schon bestellt." }
            ] },
            { id: "t1cc", wer: "cc", at: [300, 728], name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling, meine Laterne wird glitzern. So sehr, dass der Mond neidisch wird." },
              { w: "cc", m: 0, t: "Und weisst du was? Ich mache einfach mit, weil es Spass macht. Gewinnen ist Glitzer obendrauf." }
            ] },
            { id: "t1heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.plakat; }, t: [{ szene: "t1b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t1b: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [ENTWURF] }, { sx: 280 }, { pose: "ab/sh-schreibt-tisch" },
        { w: "*", t: "Zu Hause zeichnet Sweetheart seine Idee auf. Eine Laterne mit vier Fenstern. In jedem Fenster ein Stück Herz." },
        { w: "sh", p: "denkt", t: "Wenn das Licht durch alle vier Fenster scheint, setzen sich die Stücke an der Wand zu einem ganzen Herz zusammen. Hoffentlich." },
        { pose: null },
        { w: "sh", p: "jubelt", t: "Ich brauche Papier, Draht, rote Folie und ein kleines Licht. Heute Nachmittag hole ich alles!" },
        { szene: "t2" }
      ],

      /* ---------- Teil 2: Was eine Laterne braucht ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { var n = ["papier", "draht", "folie", "licht"].filter(function (k) { return m[k]; }).length; return n === 4 ? "Alles beisammen! Zurück nach Hause." : "Hol Papier, Draht, rote Folie und ein kleines Licht. (" + n + " von 4)"; },
          start: [640, 1190],
          punkte: [
            { id: "t2bib", ort: "bibliothek", name: "in der Bibliothek nach Papier fragen", ziel: true, wenn: function (m) { return !m.papier; }, t: [
              { ort: BIBLIOTHEK, licht: "tag" }, { leute: [] }, { sx: 300 },
              { w: "*", t: "Die Bibliothekarin hat eine Bastelkiste. «Transparentpapier für eine Laterne? Nimm, so viel du brauchst. Und erzähl mir nachher, wie sie geworden ist.»" },
              { w: "sh", p: "jubelt", t: "Danke! Sie wird ein Herz an die Wand malen." },
              { setze: { papier: true } }
            ] },
            { id: "t2werk", ort: "werkstatt", name: "Biscoff nach Draht fragen", ziel: true, wenn: function (m) { return !m.draht; }, t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 520, b: 1 }] }, { sx: 260 },
              { w: "bb", m: 1, t: "Draht? Ich habe Draht für drei Laternen. Und einen Motor für eine. Willst du auch einen Motor?" },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Lieber nur Draht. Mein Herz soll nicht wegfliegen." },
              { w: "bb", m: 0, t: "Schade. Ein fliegendes Herz wäre der Hammer." },
              { setze: { draht: true } }
            ] },
            { id: "t2atelier", ort: "atelier", name: "Dough Vinci nach roter Folie fragen", ziel: true, wenn: function (m) { return !m.folie; }, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 1, flip: true }] }, { sx: 260 },
              { w: "dv", m: 1, t: "Rote Folie? Die rote Folie ist meine allerbeste. Ich nenne sie «Wut des Sonnenuntergangs»." },
              { w: "dv", m: 0, t: "… Aber für ein Herz? Nimm sie. Herzen sind auch Kunst." },
              { setze: { folie: true } }
            ] },
            { id: "t2cafe", ort: "cafe", name: "Gold Standard nach einem Lämpchen fragen", ziel: true, wenn: function (m) { return !m.licht; }, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 540, b: 0, flip: true }, GOLD_KLEIN] }, { sx: 220 },
              { w: "*", t: "Auf dem Tresen steht Gold Standards halbfertige Laterne. Vierundzwanzig Fenster. Alle genau gleich gross. Kein Kleber zu sehen." },
              { w: "gs", m: 1, t: "Ein Lämpchen? Ich habe zwei. Nimm das gute. Das leuchtet am wärmsten." },
              { w: "sh", p: "spricht", t: "Aber dann hast du das andere." },
              { w: "gs", m: 1, t: "Meine Laterne hat so viele Fenster, da merkt man den Unterschied nicht. Deine hat nur vier. Da zählt jedes Licht." },
              { w: "sh", p: "ab/sh-geruehrt", t: "Danke, Gold." },
              { w: "*", t: "Auf dem Heimweg denkt Sweetheart an die vierundzwanzig Fenster. Seine Laterne fühlt sich plötzlich ein bisschen klein an." },
              { setze: { licht: true } }
            ] },
            { id: "t2heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.papier && m.draht && m.folie && m.licht; }, t: [{ szene: "t3" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Vier kleine Fenster ---------- */
      t3: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 300 },
        { w: "*", t: "Zwei Abende lang baut Sweetheart an seiner Laterne. Morgen ist der Wettbewerb." },
        { w: "sh", p: "denkt", t: "Vier kleine Fenster. In jedem ein Stück Herz. Wenn das Licht brennt, soll an der Wand ein ganzes Herz leuchten." },
        { w: "sh", p: "verwirrt", t: "Theoretisch. Praktisch leuchtet gerade ein Stern, ein Mond und ein Herz, das auf dem Kopf steht." },
        { spiel: "laterne" },
        { w: "sh", p: "jubelt", t: "Ein ganzes Herz! An meiner Wand! Das habe ich selbst erfunden!" },
        { w: "*", t: "Sweetheart schläft in dieser Nacht mit einem Lächeln ein. Die goldene Laterne für die schönste Laterne der Stadt … vielleicht dieses Jahr?" },
        { szene: "t4" }
      ],

      /* ---------- Teil 4: Der grosse Tag ---------- */
      t4: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Trag deine Laterne vorsichtig zum Festplatz.",
          start: [640, 1190],
          punkte: [
            { id: "t4dv", wer: "dv", at: [400, 720], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Meine Laterne ist noch ein bisschen nass. Wenn die Jury sie berührt, wird die Jury auch Kunst." },
              { w: "sh", p: "spricht", t: "Ich glaube, das ist der Jury nicht so recht." }
            ] },
            { id: "t4cn", wer: "cn", at: [868, 748], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich mache nicht mit. Ich beobachte. Laternen sind voller Hinweise." },
              { w: "cn", m: 0, t: "Zum Beispiel: Deine trägst du, als wäre sie aus rohen Eiern. Hinweis: Sie ist dir wichtig." }
            ] },
            { id: "t4fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t4b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4b: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LATERNE_SH, { wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 400, b: 1 }, GOLD, { wer: "gs", x: 600, b: 0, flip: true }, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 210 },
        { w: "*", t: "Auf dem Festplatz stehen die Laternen aller Teilnehmer. Die Jury geht von Laterne zu Laterne." },
        { erkunden: {
          ziel: "Schau dir die anderen Laternen an.",
          punkte: [
            { id: "dv", x: 300, name: "Dough Vincis Laterne ansehen", t: [
              { w: "dv", m: 1, t: "Meine Laterne heisst «Explosion der Gefühle». Sie ist schief. Das ist Absicht. Fast." },
              { w: "*", t: "An Dough Vincis Laterne klebt noch nasse Farbe. Ein Jurymitglied hat jetzt einen grünen Daumen." }
            ] },
            { id: "bb", x: 400, name: "Biscoffs Laterne ansehen", t: [
              { w: "bb", m: 1, t: "Meine dreht sich! Mit einem Motor! Schau!" },
              { w: "*", t: "Biscoffs Laterne dreht sich. Schneller. Noch schneller. Dann fällt sie um." },
              { w: "bb", m: 1, t: "… Sie dreht sich jetzt am Boden. Das ist auch ein Effekt." }
            ] },
            { id: "gs", x: 560, name: "Gold Standards Laterne ansehen", t: [
              { w: "*", t: "Gold Standards Laterne ist fertig. Golden. Vierundzwanzig kleine Fenster, alle genau gleich gross." },
              { w: "gs", m: 1, t: "Drei Wochen, jeden Abend nach dem Café. Ich habe sogar die Schrauben gezählt." },
              { w: "gs", m: 0, t: function (m, g) { return g.draussen === "fragen" ? "Und weisst du was? Diesmal habe ich die anderen um Rat gefragt. Seit dem Turnier mache ich das öfter." : "Ich hoffe, sie gefällt der Jury. Ich bin ganz nervös."; } },
              { w: "sh", p: "hoert-zu", t: "Sie ist wunderschön." },
              { w: "*", t: "Sweetheart sagt es ehrlich. Und trotzdem zieht sich in ihm etwas klein zusammen." }
            ] },
            { id: "cc", x: 700, name: "Charming Churros Laterne ansehen", t: [
              { w: "cc", m: 1, t: "Meine hat Glitzer, Darling. Sehr viel Glitzer. Ich glitzere jetzt auch. Für immer, glaube ich." }
            ] }
          ],
          fertig: function (m) { return m._v_gs && (m._v_dv || m._v_bb) ? [{ szene: "t5" }] : null; }
        } }
      ],

      /* ---------- Teil 5: Warten auf die Jury ---------- */
      t5: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LATERNE_SH, { wer: "bb", x: 400, b: 1 }, GOLD, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 210 },
        { w: "*", t: "Die Jury zieht sich zurück und berät. Und berät. Und berät." },
        { w: "*", t: "Sweetheart sieht, wie die Jury an seiner Laterne vorbeigeht. Sie bleibt nicht stehen. Niemand zündet sie an." },
        { w: "sh", p: "besorgt", t: "Sie haben das Herz gar nicht gesehen." },
        { w: "bb", m: 1, t: "Warten ist das Schlimmste. Komm, wir spielen etwas! Am Infotisch liegen Kärtchen von allen Laternen. Laternen-Memory!" },
        { spiel: "memory" },
        { w: "bb", m: 1, t: function (m) { var z = (m.spiel_memory && m.spiel_memory.zuege) || 5; return z <= 8 ? "In " + z + " Zügen! Du hast ein Gedächtnis wie ein Elefant. Ein kleiner, herziger Elefant." : "Geschafft! Ich hätte nach dem zweiten Zug aufgegeben. Ich habe vergessen, wo meine eigene Karte war."; } },
        { w: "sh", p: "denkt", t: "Jede Laterne hat etwas, das nur sie hat. Gold hat die meisten Fenster. Biscoff die schnellste. Und meine … malt ein Herz." },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: … geht an Gold Standard! ---------- */
      t6: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LATERNE_SH, { wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 400, b: 1 }, GOLD, { wer: "gs", x: 600, b: 0, flip: true }, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 210 },
        { w: "*", t: "Die Bürgermeisterin räuspert sich. «Die goldene Laterne für die schönste Laterne der Stadt geht an …»" },
        { w: "*", t: "«… Gold Standard!»" },
        { stelle: { wer: "gs", x: 600, b: 2, flip: true } },
        { w: "gs", m: 1, t: "Ich? Wirklich? Oh! Danke! Danke!" },
        { w: "*", t: "Alle laufen zu Gold Standard. Churro umarmt ihn. Biscoff klopft ihm auf die Schulter. Dough Vinci ruft «Das ist Kunst!»." },
        { w: "*", t: "Sweetheart bleibt neben seiner Laterne stehen. Niemand schaut sie an." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Schon wieder Gold Standard. Sackhüpfen. Kuchen. Eierlaufen. Und jetzt die Laterne. Warum immer er?" },
        { inneres: {
          frage: "Alle feiern Gold Standard.",
          gedanken: [
            { name: "Enttäuschung", farbe: "#749CBE", t: "Ich hätte so gern gewonnen. Ich habe so lange gebaut." },
            { name: "Neid", farbe: "#8FB84E", t: "Warum immer er? Er hat doch schon so viele Preise." },
            { name: "Freundschaft", farbe: "#D97B8A", t: "Er hat mir sein bestes Lämpchen geschenkt. Er ist mein Freund." },
            { name: "Ärger", farbe: "#E5483B", t: "Niemand hat mein Herz an der Wand gesehen. Die Jury hat meine Laterne nicht einmal angezündet." },
            { name: "Stolz", farbe: "#E08A4A", t: "Aber das Herz habe ich selbst erfunden. Das kann mir niemand wegnehmen." }
          ],
          schluss: "Zwei Gefühle gleichzeitig: Enttäuschung und Freundschaft. Sweetheart muss nicht aufhören, enttäuscht zu sein, um sich für seinen Freund freuen zu können."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Hingehen und gratulieren, auch wenn es wehtut.", tun: [
            { setze: { weg: "gratuliert" } }, { merke: { neid: "gratuliert" } },
            { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Deine Laterne ist wirklich die schönste." },
            { w: "gs", m: 1, t: "Danke, Sweetheart! Das bedeutet mir viel. Gerade von dir." },
            { w: "*", t: "Sweetheart lächelt. Innen drin ist die Enttäuschung noch da. Beides ist gleichzeitig da." },
            { szene: "t7" } ] },
          { t: "Zuerst einen Moment allein sein.", tun: [
            { setze: { weg: "zeit" } }, { merke: { neid: "zeit" } },
            { w: "*", t: "Sweetheart nimmt seine Laterne und geht ein paar Schritte. Zum Fluss." },
            { szene: "t7" } ] },
          { t: "Ehrlich sagen: «Gratuliere. Und ich bin auch enttäuscht.»", tun: [
            { setze: { weg: "ehrlich" } }, { merke: { neid: "ehrlich" } },
            { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Ehrlich. Und ehrlich gesagt: Ich bin auch ein bisschen enttäuscht. Ich hätte so gern gewonnen." },
            { w: "gs", m: 2, t: "Oh." },
            { w: "gs", m: 0, t: "Danke, dass du das sagst. Weisst du, letztes Jahr beim Liederwettbewerb hat Churro gewonnen. Ich habe gratuliert und bin dann allein nach Hause gegangen." },
            { w: "sh", p: "erroetet", t: "Du? Du warst auch schon enttäuscht?" },
            { w: "gs", m: 1, t: "Oft. Man sieht es nur nicht, weil ich dann noch mehr Listen schreibe." },
            { wert: "ehrlichkeit", warum: "Sweetheart hat gratuliert und gleichzeitig ehrlich gesagt, dass er enttäuscht ist. Beides war wahr." },
            { szene: "t7" } ] },
          { t: "«Du gewinnst ja immer. Wahrscheinlich, weil die Bürgermeisterin in dein Café kommt.»", tun: [
            { setze: { weg: "sauer" } }, { merke: { neid: "sauer" } },
            { w: "*", t: "Es ist raus, bevor Sweetheart nachdenken kann. Es wird still." },
            { w: "gs", m: 3, t: "Ich … habe drei Wochen daran gebaut, Sweetheart. Jeden Abend." },
            { stelle: { wer: "gs", x: 600, b: 3, flip: true } },
            { w: "*", t: "Gold Standard nimmt seine goldene Laterne und geht. Er schaut nicht zurück." },
            { weg: "gs" }, { weg: "gold" },
            { w: "cc", m: 3, t: "Oh, Darling. Das war nicht du. Das war der Neid, der geredet hat." },
            { w: "sh", p: "ab/sh-schaemt", t: "Aber es war mein Mund." },
            { szene: "t7" } ] }
        ] }
      ],

      /* ---------- Teil 7: Ein Stein im Bauch ---------- */
      t7: [
        { musik: "ruhig" },
        { ort: FLUSS, licht: "tag" }, { leute: [] }, { sx: 360 },
        { w: "*", t: function (m) {
          if (m.weg === "zeit") return "Sweetheart setzt sich ans Ufer. Die Laterne neben sich. Im Bauch fühlt es sich an wie ein Kieselstein. Ein grosser.";
          if (m.weg === "sauer") return "Sweetheart rennt zum Fluss. Er setzt sich ans Ufer. Im Bauch ein Stein, und der Satz von vorhin hallt nach wie ein Echo.";
          return "Später geht Sweetheart allein zum Fluss. Er hat gratuliert. Aber der Kieselstein im Bauch ist noch da.";
        } },
        { w: "sh", p: "denkt", t: "Ich atme einfach mit dem Wasser. Ein. Und aus." },
        { spiel: "atmen" },
        { w: "sh", p: "denkt", t: "Es tut weh. Das darf es auch. Aber Gold Standard hat nichts falsch gemacht." },
        { wenn: function (m) { return m.weg === "zeit"; }, dann: [
          { w: "*", t: "Nach einer Weile geht Sweetheart zurück. Die anderen sind noch da." },
          { ort: PLATZ, licht: "tag" }, { leute: [LATERNE_SH, GOLD, { wer: "gs", x: 600, b: 0, flip: true }] }, { sx: 420 },
          { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Ich musste kurz ans Wasser. Jetzt kann ich es richtig sagen." },
          { w: "gs", m: 0, t: "Ich habe gesehen, dass du weggegangen bist. Ich dachte schon, du bist sauer." },
          { w: "sh", p: "hoert-zu", t: "Nicht sauer. Enttäuscht. Das ist etwas anderes." },
          { wert: "selbstachtung", warum: "Sweetheart hat sich einen Moment für sich genommen, bevor er gratuliert hat. Auch seine Gefühle zählen." }
        ] },
        { wenn: function (m) { return m.weg === "sauer"; }, dann: [
          { stelle: { wer: "cc", x: 560, b: 0, flip: true } },
          { w: "cc", m: 0, t: "Darf ich mich zu dir setzen, Darling? Ich sage auch nichts. Fast nichts." },
          { w: "sh", p: "ab/sh-traurig-herz", t: "Ich wollte das nicht sagen. Es ist einfach rausgekommen. Jetzt denkt Gold, ich meine es so." },
          { w: "cc", m: 0, t: "Neid ist wie ein lautes Instrument. Man kann es nicht abschalten. Aber man kann entscheiden, ob man darauf spielt." },
          { w: "cc", m: 1, t: "Und man kann sich entschuldigen. Gold Standard ist vorhin Richtung Fluss gegangen. Weiter oben, beim Ufer." }
        ] },
        { wenn: function (m) { return m.weg === "gratuliert" || m.weg === "ehrlich"; }, dann: [
          { w: "sh", p: "ab/sh-geruehrt", t: "Enttäuscht sein und sich trotzdem freuen. Ich dachte nicht, dass beides in ein Herz passt. Es passt." }
        ] },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Gold Standards Abend ---------- */
      t8: [
        { musik: "ruhig" }, { licht: "abend" },
        { stadt: {
          ziel: function (m) { return m.weg === "sauer" ? "Gold Standard sitzt am Fluss, beim Weg zum Bootshaus. Geh zu ihm." : "Gold Standard hat dich ins Café eingeladen. Nach Ladenschluss."; },
          start: [628, 1000],
          punkte: [
            { id: "t8bb", wer: "bb", at: [522, 958], b: 1, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Meine Laterne dreht sich immer noch. Am Boden. Ich habe den Motor nicht ausgeschaltet. Ich finde den Schalter nicht." },
              { w: "bb", m: 0, t: "Aber weisst du was? Alle Kinder haben gelacht. Das war mein Preis." }
            ] },
            { id: "t8dv", wer: "dv", at: [400, 720], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Ich habe nicht gewonnen. Ich verstehe es nicht. «Explosion der Gefühle» war doch eine Explosion." },
              { w: "dv", m: 1, t: "Na ja. Nächstes Jahr mache ich «Explosion der Gefühle 2». Grösser. Schiefer." }
            ] },
            { id: "t8gs", wer: "gs", at: [150, 720], name: "zu Gold Standard gehen", ziel: true, wenn: function (m) { return m.weg === "sauer"; }, t: [{ szene: "t8sauer" }] },
            { id: "t8cafe", ort: "cafe", name: "ins Café gehen", ziel: true, wenn: function (m) { return m.weg !== "sauer"; }, t: [{ szene: "t8cafe" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t8sauer: [
        { musik: "ruhig" },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ wer: "gs", x: 560, b: 3, flip: true }] }, { sx: 260 },
        { w: "*", t: "Gold Standard sitzt an der Limmat. Die goldene Laterne steht neben ihm. Sie ist aus." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Es tut mir leid. Ich war neidisch. Das war gemein und nicht wahr.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Es tut mir leid. Ich war neidisch, und dann habe ich etwas Gemeines gesagt. Es war nicht wahr. Du hast gewonnen, weil deine Laterne wunderschön ist." },
            { w: "gs", m: 0, t: "… Danke. Das hat wirklich wehgetan. Gerade von dir." },
            { w: "gs", m: 0, t: "Aber neidisch sein kenne ich. Ich bin es auch manchmal. Auf dich zum Beispiel. Weil dich alle so mögen." },
            { w: "sh", p: "erroetet", t: "Auf … mich?" } ] },
          { t: "«Ich war so enttäuscht. Aber das ist keine Entschuldigung. Es tut mir leid.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich war so enttäuscht. Aber das ist keine Entschuldigung für das, was ich gesagt habe. Es tut mir leid." },
            { w: "gs", m: 0, t: "Enttäuscht sein ist okay. Gemein sein nicht. Aber du bist zurückgekommen. Das zählt." } ] },
          { t: "Nichts sagen und weitergehen.", tun: [
            { w: "*", t: "Sweetheart geht vorbei. Zehn Schritte. Zwanzig. Dann bleibt er stehen." },
            { w: "sh", p: "denkt", t: "Wenn ich jetzt weitergehe, bleibt es zwischen uns stehen wie eine Mauer." },
            { w: "*", t: "Er dreht um." },
            { w: "sh", p: "entschuldigt", t: "Gold Standard … das von heute Mittag war gemein. Ich war neidisch. Es tut mir leid." },
            { w: "gs", m: 0, t: "Du bist umgekehrt. Das ist schwerer als weitergehen. Danke." } ] }
        ] },
        { merke: { neid_repariert: true } },
        { wert: "verantwortung", warum: "Sweetheart hat aus Neid etwas Gemeines gesagt. Am Abend hat er sich entschuldigt, ohne sich herauszureden." },
        { w: "gs", m: 1, t: "Kommst du heute Abend ans Laternenfest? Ohne dich ist es nur halb so hell." },
        { szene: "t9" }
      ],
      t8cafe: [
        { musik: "ruhig" },
        { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 560, b: 0, flip: true }] }, { sx: 260 },
        { w: "*", t: "Im Café ist es still. Gold Standard wischt die Tische. Hinter dem Tresen steht ein Regal voller Pokale. Jetzt auch die goldene Laterne." },
        { w: "gs", m: 0, t: "Danke, dass du gekommen bist. Nach so einem Tag ist es hier immer so … leise." },
        { frage: "Was sagt Sweetheart zu dem Regal voller Pokale?", wahl: [
          { t: "«Wow. So viele Pokale!»", tun: [
            { w: "gs", m: 0, t: "Ja. Viele Pokale. Weisst du, was komisch ist? Wenn ich gewinne, freuen sich alle kurz. Und dann werden sie still. Und ich stehe mit meinem Pokal da." },
            { w: "sh", p: "hoert-zu", t: "Wie heute." },
            { w: "gs", m: 3, t: "Wie heute." } ] },
          { t: "«Welcher bedeutet dir am meisten?»", tun: [
            { w: "gs", m: 2, t: "Am meisten? … Keiner von denen." },
            { w: "gs", m: 0, t: "Am meisten bedeutet mir ein Bild, das Biscoff mir mal gemalt hat. «Bester Freund». Mit einem Kaffeefleck. Es hängt in der Küche." } ] },
          { t: "«Fühlst du dich manchmal allein damit?»", tun: [
            { w: "gs", m: 3, t: "… Woher weisst du das?" },
            { w: "gs", m: 0, t: "Manchmal denke ich, die anderen sind lieber mit mir befreundet, wenn ich verliere. Dumm, oder?" },
            { w: "sh", p: "spricht", t: "Nicht dumm. Aber nicht wahr. Wir sind gern mit dir befreundet. Mit und ohne Pokal." } ] }
        ] },
        { w: "sh", p: "ab/sh-geruehrt", t: "Ich wusste nicht, dass sich Gewinnen auch so anfühlen kann." },
        { w: "gs", m: 1, t: "Kommst du heute Abend ans Laternenfest? Ich will deine Laterne sehen. Mit Licht." },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Das Laternenfest ---------- */
      t9: [
        { musik: "fest" },
        { ort: NACHT, licht: "tag" }, { leute: [{ wer: "gs", x: 560, b: 0, flip: true }, { wer: "cc", x: 660, b: 1, flip: true }] }, { sx: 180 },
        { w: "*", t: "Am Abend ist das grosse Laternenfest. Der Umzug beginnt. Sweetheart steht am Rand mit dem Anzündstab." },
        { w: "cc", m: 1, t: "Darling, du bist der Laternenanzünder! Jede Laterne, die vorbeikommt, braucht ein Licht." },
        { spiel: "lichter" },
        { w: "*", t: function (m) { var n = (m.spiel_lichter && m.spiel_lichter.an) || 0; return n >= 8 ? "Fast der ganze Umzug leuchtet. Die Kinder am Rand klatschen." : "Ein paar Laternen sind dunkel geblieben. Ihre Nachbarn leuchten einfach ein bisschen heller für sie mit."; } },
        { w: "gs", m: 0, t: "Sweetheart, darf ich dich etwas fragen? Die Jury hat deine Laterne gar nicht angezündet. Zeigst du sie mir? Mit Licht?" },
        { w: "sh", p: "erroetet", t: "Ja. Wenn du willst." },
        { leute: [HERZ_NACHT, { wer: "gs", x: 590, b: 2, flip: true }] },
        { w: "*", t: "Sweetheart zündet seine Laterne an. An der Wand der Bühne erscheint ein grosses, rotes Herz." },
        { w: "gs", m: 2, t: "Wie … wie hast du das gemacht? Vier Teile, und an der Wand wird es eins?" },
        { w: "sh", p: "spricht", t: "Jedes Fenster hat ein Stück Herz. Das Licht setzt sie zusammen. Ich habe es ausprobiert, bis es gepasst hat." },
        { w: "gs", m: 1, t: "Ich habe drei Wochen nach Plan gebaut. Auf so eine Idee wäre ich nie gekommen. Nie." },
        { stelle: { wer: "cc", x: 420, b: 2 } },
        { w: "cc", m: 1, t: "Ooh! Ein Herz! Darf ich darin tanzen?" },
        { w: "*", t: "Churro tanzt im roten Licht. Biscoff und Dough Vinci kommen dazu. Bald stehen viele Kekse vor der Wand und schauen das Herz an." },
        { w: "sh", p: "denkt", t: "Ich habe die goldene Laterne nicht gewonnen. Aber dieses Herz ist meins. Und es ist schön. Auch ohne Preis." },
        { w: "gs", m: 1, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Nächstes Jahr bauen wir eine zusammen? Ich mache den Plan, du die Ideen. Und diesmal frage ich, wer was braucht. Das hast du mir beim Festplatz beigebracht." : "Nächstes Jahr bauen wir eine zusammen? Ich mache den Plan, du die Ideen."; } },
        { w: "sh", p: "jubelt", t: "Abgemacht. Aber ich zähle keine Schrauben." },
        { wert: "selbstachtung", warum: "Sweetheart hat gemerkt: Wenn jemand anders gewinnt, ist seine eigene Arbeit nicht weniger wert. Er ist stolz auf sein Herz, mit oder ohne Preis." },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Nächstes Jahr ---------- */
      t10: [
        { musik: "nacht" }, { licht: "nacht" },
        { folgen: ["gs", "cc"] },
        { stadt: {
          ziel: "Das Fest ist vorbei. Bring deine Laterne nach Hause.",
          start: [628, 1000],
          punkte: [
            { id: "t10bb", wer: "bb", at: [522, 958], b: 1, name: "Biscoff gute Nacht sagen", t: [
              { w: "bb", m: 1, t: "Ich habe den Schalter gefunden! Er war … an der Laterne. Ganz unten. Wer baut denn so etwas? … Ach so. Ich." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Gute Nacht, Biscoff!" }
            ] },
            { id: "t10heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, t: [{ szene: "t10b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "nacht" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [FENSTER] }, { sx: 300 },
        { w: "*", t: "Zu Hause stellt Sweetheart seine Laterne ans Fenster. Draussen auf der Strasse sieht man jetzt ein kleines, rotes Herz." },
        { w: "sh", p: "ab/sh-geruehrt", t: "Gute Nacht, Laterne. Du warst heute nicht die schönste der Stadt. Aber du warst meine." },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Ein Wettbewerb, vier Gefühle.",
          seiten: [
            ["gs", 0, "Ich gewinne oft. Aber dann werden die anderen manchmal still. Dann stehe ich mit meinem Preis da und fühle mich ein bisschen allein."],
            ["cc", 3, "Letztes Jahr habe ich verloren. Ich habe geklatscht und hinter der Bühne geweint. Beides war echt."],
            ["bb", 1, "Ich gewinne nie etwas. Aber meine Laterne hat sich gedreht! Bis sie umgefallen ist. Das war trotzdem der beste Moment des Tages."],
            ["sh", "denkt", function (m) { return m.weg === "sauer" ? "Mein Neid hat etwas Gemeines gesagt. Ich habe gelernt: Das Gefühl darf da sein. Aber was ich sage, entscheide ich." : "Ich war enttäuscht und habe mich trotzdem gefreut. Ich wusste nicht, dass das gleichzeitig geht."; }]
          ],
          schluss: "Neid und Enttäuschung sind Gefühle, keine Fehler. Wichtig ist, was man damit macht. Und der Erfolg von jemand anderem macht den eigenen Wert nicht kleiner."
        } },
        { wert: "verstaendnis", warum: "Sweetheart hat erfahren, dass sich sogar Gold Standard manchmal neidisch und allein fühlt, obwohl er so oft gewinnt." },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute war der Laternenwettbewerb. Ich habe an meiner Herz-Laterne gebaut, mit Papier aus der Bibliothek, Draht von Biscoff, Folie von Dough Vinci und Gold Standards bestem Lämpchen. Gold Standard hat gewonnen. Schon wieder. ";
            if (m.weg === "sauer") return a + "Ich war so neidisch, dass ich etwas Gemeines gesagt habe. Am Fluss habe ich durchgeatmet, und am Abend habe ich mich entschuldigt. Dann hat Gold Standard mein Herz an der Wand gesehen und gesagt, auf so eine Idee wäre er nie gekommen.";
            if (m.weg === "zeit") return a + "Ich musste zuerst ans Wasser. Dann konnte ich ihm richtig gratulieren. Am Abend hat mein Herz an der Bühnenwand geleuchtet, und Churro hat darin getanzt.";
            if (m.weg === "ehrlich") return a + "Ich habe gratuliert und gesagt, dass ich enttäuscht bin. Gold Standard war auch schon oft enttäuscht. Das wusste ich nicht.";
            return a + "Ich habe gratuliert, auch wenn es wehgetan hat. Am Abend hat Gold Standard mein Herz an der Wand gesehen. Er wollte wissen, wie ich das gemacht habe.";
          },
          auswahl: [
            "Man kann enttäuscht sein und sich trotzdem für jemanden freuen.",
            "Wenn jemand anders gewinnt, ist meine Arbeit nicht weniger wert.",
            "Neid ist ein Gefühl, kein Fehler.",
            "Ehrlich sagen, wie es mir geht, macht es leichter.",
            "Ich bin stolz auf meine Idee, auch ohne Preis."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
