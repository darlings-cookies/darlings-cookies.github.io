/* =====================================================================
   Sweethearts Abenteuer – Kapitel 11: «Meine Idee!»
   Recognition and honesty. Sweetheart and Gold Standard invent the new
   festival cookie together. Gold Standard bakes it a hundred times. At
   the festival the mayor praises only him, and he says nothing. Whose
   idea was it? A bit everybody's – that is the point.
   Ten parts all over the town. Small games: «Der Ideen-Topf» (catch the
   ideas), «Die Nacht der hundert Bleche» (take the trays out when they
   are golden), «Am Stand» (serve the queue) and «Ein neues Schild» (who
   gave what to the cookie?). The format of this file (teile, stadt …)
   is explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.idee = "laut" | "leise" | "geteilt" | "still"
              (shouted «my idea!», told Gold Standard quietly, shared the
              credit in front of everybody, said nothing)
     g.idee_repariert = true when he made up for it afterwards
   Refers to: g.draussen / g.draussen_repariert (Kapitel 2), g.geruecht
   (Kapitel 10), g.partei (Kapitel 9), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", PLATZ = "spiel/cn/ort-festplatz.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp";
  var KUECHE = "spiel/gs/ort-kueche.webp", ATELIER = "spiel/cn/ort-atelier.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  var BUEHNE = "spiel/cc/ort-backstage.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";
  var PLAKAT = "spiel/sh/ab/laterne-plakat.webp", MIKRO = "spiel/sh/ab/bild-gs-mikrofon.webp", POKAL = "spiel/sh/ab/gs-pokal.webp";

  /* test help: &testm=weg:korrigiert,plan:besuch fills in earlier decisions when a part is started directly */
  function testM() { return { tun: function (m) { var q = /[?&]testm=([^&]+)/.exec(window.location.search); if (!q) return; decodeURIComponent(q[1]).split(",").forEach(function (kv) { var p = kv.split(":"); if (p[0] && m[p[0]] === undefined) m[p[0]] = p[1] === "true" ? true : p[1]; }); } }; }
  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", out = [];
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { out.push(line); line = w; } else line = test;
    });
    if (line) out.push(line);
    out.forEach(function (l, i) { api.text(l, mitte ? x + breite / 2 : x, y + i * (size + 5), size, farbe || api.INK, false, mitte ? "center" : "left"); });
    return out.length;
  }
  function rahmenBild(id, src, x, y, h, kipp) {
    return { id: id, x: x, male: function (api) {
      var img = api.bild(src); if (!api.ready(img)) return;
      var w = h * img.naturalWidth / img.naturalHeight, c = api.ctx;
      c.save(); c.translate(x, y + h / 2); c.rotate(kipp || 0);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-w / 2 - 6, -h / 2 + 2, w + 18, h + 18);
      c.fillStyle = "#FFF6E1"; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
      c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
    } };
  }
  function herzKeks(c, x, y, r, farbe, ink) {
    c.save(); c.translate(x, y); c.fillStyle = farbe; c.strokeStyle = ink; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.25, 0, -r * 0.45); c.bezierCurveTo(r * 0.7, -r * 1.25, r * 1.5, -r * 0.1, 0, r * 0.9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "rgba(242,182,50,0.85)"; c.beginPath(); c.arc(0, -r * 0.05, r * 0.28, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Der Ideen-Topf ---------- */
  var IDEEN = [
    { wer: "sh", t: "Ein Cookie in Herzform" },
    { wer: "gs", t: "Ein knuspriger Rand" },
    { wer: "bb", t: "Mit Senf!", witz: "Biscoff ruft durchs Fenster: «War nur ein Vorschlag!»" },
    { wer: "sh", t: "Eine Überraschung in der Mitte" },
    { wer: "gs", t: "Mit Honig-Glanz" },
    { wer: "bb", t: "Mit eingebautem Propeller", witz: "Der Propeller-Cookie fliegt davon. Biscoff winkt ihm nach." },
    { wer: "sh", t: "Zum Teilen, für zwei" },
    { wer: "gs", t: "Hundert Mal gleich gut" },
    { wer: "bb", t: "Mit Kaffee-Explosion", witz: "BLUBB. Gold Standard wischt sich den Kaffee von der Nase." }
  ];
  var FARBE = { sh: "#F59AB5", gs: "#F2B632", bb: "#C9A27E", cc: "#E5483B" };
  var ZIEL = 6, FELD = 570;
  var topf = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.x = FELD / 2; t.blasen = []; t.drin = []; t.naechste = 0; t.spawn = 0; t.last = 0; t.fertig = false;
      api.hinweis("← → den Topf bewegen. Fang gute Ideen auf!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (k === "left") t.x = Math.max(70, t.x - 36);
      if (k === "right") t.x = Math.min(FELD - 70, t.x + 36);
    },
    tippen: function (api, x) { api.team.ziel = Math.max(70, Math.min(FELD - 70, x)); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      if (t.ziel !== undefined) { var d = t.ziel - t.x; t.x += Math.max(-420 * dt, Math.min(420 * dt, d)); if (Math.abs(d) < 3) t.ziel = undefined; }
      if (!t.fertig && now > t.spawn) {
        var idee = IDEEN[t.naechste % IDEEN.length]; t.naechste++;
        t.blasen.push({ i: idee, x: 90 + Math.random() * (FELD - 180), y: -30, v: 70 + Math.random() * 30 });
        t.spawn = now + 1250;
      }
      api.raum(CAFE, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(FELD + 10, 12, 790 - FELD - 10, 576, 16, "#FFF6E1", 3);
      api.text("Im Topf", FELD + 115, 38, 20, api.INK, true);
      t.drin.forEach(function (b, n) { api.box(FELD + 22, 60 + n * 58, 186, 50, 12, FARBE[b.wer], 2); zeilen(api, b.t, FELD + 32, 78 + n * 58, 166, 13); });
      api.text(t.drin.length + " von " + ZIEL + " Ideen", FELD + 115, 420, 17, api.INK);
      [["sh", "Sweetheart"], ["gs", "Gold Standard"], ["bb", "Biscoff"]].forEach(function (p, n) {
        c.fillStyle = FARBE[p[0]]; c.beginPath(); c.arc(FELD + 36, 460 + n * 34, 10, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke();
        api.text(p[1], FELD + 54, 461 + n * 34, 14, api.INK, false, "left");
      });
      t.blasen.forEach(function (b) {
        b.y += b.v * dt;
        c.font = "700 15px Andika, Verdana, sans-serif";
        var w = Math.min(230, c.measureText(b.i.t).width + 30);
        api.box(b.x - w / 2, b.y - 24, w, 48, 22, FARBE[b.i.wer], 3);
        api.text(b.i.t, b.x, b.y - 4, 15, api.INK);
        api.text(b.i.wer === "sh" ? "Sweetheart" : b.i.wer === "gs" ? "Gold Standard" : "Biscoff", b.x, b.y + 14, 11, "#5E3A22");
        if (!b.weg && b.y > 476 && b.y < 516 && Math.abs(b.x - t.x) < 62) {
          b.weg = true;
          if (b.i.witz) api.hinweis(b.i.witz);
          else if (!t.fertig && !t.drin.some(function (q) { return q.t === b.i.t; })) { t.drin.push({ wer: b.i.wer, t: b.i.t }); if (t.drin.length >= ZIEL) topfEnde(api); }
        }
        if (b.y > 640) b.weg = true;
      });
      t.blasen = t.blasen.filter(function (b) { return !b.weg; });
      c.fillStyle = "#8A5A35"; c.strokeStyle = api.INK; c.lineWidth = 4;
      c.beginPath(); c.moveTo(t.x - 80, 500); c.lineTo(t.x + 80, 500); c.lineTo(t.x + 64, 580); c.lineTo(t.x - 64, 580); c.closePath(); c.fill(); c.stroke();
      api.box(t.x - 92, 488, 184, 20, 10, "#5E3A22", 3);
      api.text("Ideen-Topf", t.x, 545, 16, "#FFF6E1", true);
    },
    auto: function (api) { var t = api.team; t.drin = IDEEN.filter(function (i) { return !i.witz; }).map(function (i) { return { wer: i.wer, t: i.t }; }); topfEnde(api); }
  };
  function topfEnde(api) {
    var t = api.team;
    if (t.fertig) return;
    t.fertig = true; t.blasen = [];
    api.hinweis("Der Topf ist voll!");
    setTimeout(function () { api.fertig({ sh: t.drin.filter(function (b) { return b.wer === "sh"; }).length, gs: t.drin.filter(function (b) { return b.wer === "gs"; }).length }); }, 1200);
  }
  function anteile(m) {
    var r = m.spiel_topf || { sh: 3, gs: 3 };
    return "Im Topf liegen " + r.sh + (r.sh === 1 ? " Idee" : " Ideen") + " von Sweetheart und " + r.gs + (r.gs === 1 ? " Idee" : " Ideen") + " von Gold Standard. Und ein bisschen Senf am Rand.";
  }

  /* ---------- Teil 4: Die Nacht der hundert Bleche ---------- */
  var BLECHE = 5;
  function keksFarbe(p) {                             // 0 pale dough … 1 burnt
    var stufen = [[247, 228, 186], [240, 196, 120], [214, 150, 66], [150, 90, 40], [70, 40, 25]];
    var f = Math.min(0.999, Math.max(0, p)) * (stufen.length - 1), i = Math.floor(f), q = f - i, a = stufen[i], b = stufen[i + 1];
    return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * q) + "," + Math.round(a[1] + (b[1] - a[1]) * q) + "," + Math.round(a[2] + (b[2] - a[2]) * q) + ")";
  }
  var GOLD_VON = 0.42, GOLD_BIS = 0.6;
  var backen = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.nr = 0; t.p = 0; t.tempo = 0.16; t.gut = 0; t.ruf = null; t.fertig = false; t.pause = 0;
      api.hinweis("Leertaste: das Blech herausnehmen, wenn die Cookies golden sind.");
    },
    taste: function (api, k) { if (k === "space") raus(api); },
    tippen: function (api) { raus(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig && now > t.pause) { t.p += dt * t.tempo; if (t.p > 1.08) { t.ruf = { t: "Oje, verbrannt! Gold Standard: «Das ist Blech Nummer " + (95 + t.nr) + ". Das zählt nicht.»", at: now }; naechstes(api, now); } }
      api.raum(KUECHE, "nacht");
      c.fillStyle = "rgba(42,20,32,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(140, 14, 520, 64, 16, "#FFF6E1", 4);
      api.text("Die Nacht der hundert Bleche", 400, 36, 21, api.INK, true);
      api.text("Blech " + (96 + Math.min(t.nr, BLECHE - 1)) + " von 100 · goldene Bleche: " + t.gut, 400, 62, 14, api.INK);
      // the oven
      api.box(210, 110, 380, 300, 22, "#6E665D", 5);
      api.box(240, 140, 320, 220, 14, "#2A1420", 4);
      var glut = 0.45 + Math.sin(now / 300) * 0.08;
      c.fillStyle = "rgba(255,140,40," + glut + ")"; c.fillRect(250, 330, 300, 22);
      c.fillStyle = "#9C948A"; c.fillRect(262, 290, 276, 12);
      for (var k = 0; k < 4; k++) herzKeks(c, 300 + k * 66, 270, 24, keksFarbe(t.p), api.INK);
      // the colour bar
      api.box(160, 430, 480, 40, 14, "#FFF6E1", 3);
      for (var q = 0; q < 1; q += 0.02) { c.fillStyle = keksFarbe(q); c.fillRect(170 + q * 460, 440, 10, 20); }
      c.strokeStyle = "#3E6B2C"; c.lineWidth = 4; c.strokeRect(170 + GOLD_VON * 460, 436, (GOLD_BIS - GOLD_VON) * 460, 28);
      var zx = 170 + Math.min(1, t.p) * 460;
      c.fillStyle = api.INK; c.beginPath(); c.moveTo(zx, 432); c.lineTo(zx - 9, 418); c.lineTo(zx + 9, 418); c.closePath(); c.fill();
      api.text("golden", 170 + (GOLD_VON + GOLD_BIS) / 2 * 460, 484, 13, "#FFF6E1");
      api.kopf("gs", t.ruf && t.ruf.gut ? 1 : 0, 690, 400, 96);
      api.text("Gähn …", 690, 290, 14, "#FFF6E1");
      if (t.ruf && now - t.ruf.at < 1800) { api.box(120, 500, 560, 60, 16, t.ruf.gut ? "#DFF0CF" : "#FFF6E1", 3); zeilen(api, t.ruf.t, 136, 522, 528, 15, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.gut = BLECHE; t.fertig = true; setTimeout(function () { api.fertig({ gut: BLECHE }); }, 300); }
  };
  function raus(api) {
    var t = api.team, now = performance.now();
    if (t.fertig || now < t.pause) return;
    if (t.p < GOLD_VON) t.ruf = { t: "Noch ganz blass! Gold Standard schiebt das Blech zurück: «Geduld, Sweetheart. Geduld.»", at: now };
    else if (t.p <= GOLD_BIS) { t.gut++; t.ruf = { t: ["Golden! Perfekt!", "Genau so! Knusprig am Rand!", "Das riecht nach Fest!", "Gold Standard nickt: «Fast so gut wie meine.»", "WUNDERBAR!"][t.gut % 5], gut: true, at: now }; naechstes(api, now); return; }
    else t.ruf = { t: "Etwas dunkel. Gold Standard isst sie selbst. «Für die Wissenschaft.»", at: now };
    if (t.p >= GOLD_VON) naechstes(api, now);
  }
  function naechstes(api, now) {
    var t = api.team;
    t.nr++; t.p = 0; t.tempo += 0.035; t.pause = now + 900;
    if (t.nr >= BLECHE) { t.fertig = true; setTimeout(function () { api.fertig({ gut: t.gut }); }, 1600); }
  }

  /* ---------- Teil 8: Am Stand – serve the queue ---------- */
  var GAESTE = [
    { wer: "bb", n: 1, t: "Einen, bitte! Ohne Senf. Heute ausnahmsweise." },
    { wer: "dv", n: 2, t: "Zwei! Einen zum Essen und einen zum Abmalen." },
    { wer: "cn", n: 1, t: "Einen. Zur Untersuchung." },
    { wer: "cc", n: 2, t: "Zwei, Darling! Einen für mich und einen für meinen Tanzpartner." },
    { wer: "bb", n: 2, t: "Ich bin's nochmal. Zwei. Einer ist für meine Tasse." },
    { wer: "dv", n: 1, t: "Einen. Der andere ist schon gemalt." }
  ];
  var verteilen = {
    pfeile: "ud",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.teller = 0; t.ruf = null; t.fertig = false; t.falsch = 0;
      api.hinweis("↑ einen Herzklopfer auf den Teller, ↓ einen wegnehmen. Leertaste: servieren.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") t.teller = Math.min(3, t.teller + 1);
      if (k === "down") t.teller = Math.max(0, t.teller - 1);
      if (k === "space") serviere(api);
    },
    tippen: function (api, x, y) { if (y > 470) serviere(api); else if (x > 500) verteilen.taste(api, "up"); else verteilen.taste(api, "down"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, g = GAESTE[Math.min(t.i, GAESTE.length - 1)];
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 64, 16, "#FFF6E1", 4);
      api.text("Am Stand", 400, 36, 22, api.INK, true);
      api.text("Gast " + Math.min(GAESTE.length, t.i + 1) + " von " + GAESTE.length + " · die Schlange ist lang!", 400, 62, 14, api.INK);
      // the queue
      GAESTE.forEach(function (q, n) { if (n > t.i && n < t.i + 4) api.kopf(q.wer, 0, 600 + (n - t.i) * 55, 330, 58); });
      if (!t.fertig) {
        api.kopf(g.wer, t.ruf && t.ruf.gut ? 1 : 0, 560, 340, 120);
        api.box(380, 110, 380, 86, 16, "#FFF6E1", 3); zeilen(api, g.t, 396, 140, 348, 16, api.INK, true);
      }
      // the counter and the plate
      api.box(60, 380, 680, 40, 10, "#B9824E", 4);
      api.box(180, 300, 200, 84, 40, "#FFFDF4", 4);
      for (var k = 0; k < t.teller; k++) herzKeks(c, 230 + k * 50, 342, 20, "#E7B464", api.INK);
      api.text(t.teller + " Herzklopfer auf dem Teller", 280, 400, 15, "#FFF6E1");
      api.box(400, 300, 120, 84, 14, "#FFF6E1", 3); api.text("↑ mehr", 460, 326, 16, api.INK, true); api.text("↓ weniger", 460, 360, 16, api.INK, true);
      api.sh("ab/sh-froh-geht", 110, 380, 130);
      api.box(180, 470, 440, 60, 18, "#F2B632", 4); api.text("Leertaste: servieren!", 400, 500, 19, api.INK, true);
      if (t.ruf && now - t.ruf.at < 1500) { api.box(140, 540, 520, 46, 14, t.ruf.gut ? "#DFF0CF" : "#FBD6CF", 3); zeilen(api, t.ruf.t, 156, 556, 488, 14, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.i = GAESTE.length; t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };
  function serviere(api) {
    var t = api.team, g = GAESTE[t.i], now = performance.now();
    if (t.fertig || !g) return;
    if (t.teller !== g.n) { t.falsch++; t.ruf = { t: t.teller < g.n ? "Oh, ich wollte " + (g.n === 2 ? "zwei" : "einen") + "!" : "So viele? Nur " + (g.n === 2 ? "zwei" : "einen") + ", bitte!", at: now }; return; }
    t.ruf = { t: ["Mmmh!", "Danke!", "Herzklopfen!", "Wunderbar!", "Der beste Cookie der Stadt!", "Mjam!"][t.i % 6], gut: true, at: now };
    t.i++; t.teller = 0;
    if (t.i >= GAESTE.length) { t.fertig = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1400); }
  }

  /* ---------- Teil 9: Ein neues Schild – who gave what? ---------- */
  var TEILE = [
    { t: "Die Herzform", wer: "sh" },
    { t: "Die Überraschung in der Mitte", wer: "sh" },
    { t: "Der knusprige Rand", wer: "gs" },
    { t: "Der Honig-Glanz", wer: "gs" },
    { t: "Der Name «Herzklopfer»", wer: "cc" },
    { t: "Hundert Mal gebacken", wer: "gs" },
    { t: "«Senf auf Wunsch»", wer: "bb" }
  ];
  var LEUTE_S = ["sh", "gs", "cc", "bb"], LNAME = { sh: "Sweetheart", gs: "Gold Standard", cc: "Charming Churro", bb: "Biscoff" };
  var schild = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.sel = 0; t.ok = []; t.falsch = 0; t.sagt = null; t.fertig = false;
      api.hinweis("← → wer hat das beigetragen? Leertaste: aufs Schild schreiben.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 3) % 4;
      if (k === "right") t.sel = (t.sel + 1) % 4;
      if (k === "space") schreib(api);
    },
    tippen: function (api, x, y) { if (y > 440 && y < 560) { var i = Math.floor((x - 100) / 150); if (i >= 0 && i < 4) { api.team.sel = i; schreib(api); } } },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(NACHT, "tag");
      c.fillStyle = "rgba(42,20,32,0.4)"; c.fillRect(0, 0, api.W, api.H);
      // the sign
      api.box(120, 20, 560, 400, 16, "#C99257", 5);
      api.box(140, 40, 520, 360, 10, "#FFF6E1", 3);
      api.text("Der Herzklopfer", 400, 70, 24, "#C5604F", true);
      TEILE.forEach(function (p, n) {
        var y = 110 + n * 42, an = n === t.i;
        if (an) { c.fillStyle = "rgba(242,182,50,0.35)"; c.fillRect(150, y - 18, 500, 38); }
        c.globalAlpha = n > t.i ? 0.4 : 1;
        api.text(p.t, 170, y, 16, api.INK, false, "left");
        api.text(n < t.i ? "von " + LNAME[t.ok[n]] : n === t.i ? "von …?" : "", 630, y, 16, n < t.i ? "#3E6B2C" : "#C5604F", false, "right");
        c.globalAlpha = 1;
      });
      LEUTE_S.forEach(function (w, n) {
        var x = 175 + n * 150, an = t.sel === n;
        api.box(x - 64, 440, 128, 120, 16, an ? "#FFE9A8" : "#FFFDF4", an ? 5 : 3);
        if (w === "sh") api.sh("herz", x, 528, 70); else api.kopf(w, 0, x, 528, 74);
        api.text(LNAME[w], x, 546, 12, api.INK);
      });
      if (t.sagt) { api.box(140, 566, 520, 30, 10, t.sagt.gut ? "#DFF0CF" : "#FBD6CF", 2); api.text(t.sagt.t, 400, 581, 13, api.INK); }
    },
    auto: function (api) { var t = api.team; (function w() { if (t.fertig) return; t.sel = LEUTE_S.indexOf(TEILE[t.i].wer); schreib(api); setTimeout(w, 200); })(); }
  };
  function schreib(api) {
    var t = api.team, p = TEILE[t.i];
    if (t.fertig || !p) return;
    var w = LEUTE_S[t.sel];
    if (w !== p.wer) { t.falsch++; t.sagt = { t: { sh: "Was hat Sweetheart in den Ideen-Topf gerufen?", gs: "Wer hat die ganze Nacht gebacken?", cc: "Wer hat sich den Namen ausgedacht?", bb: "Wer ruft immer «Mit Senf!»?" }[p.wer], gut: false }; return; }
    t.ok[t.i] = w; t.i++; t.sagt = { t: "Stimmt!", gut: true };
    if (t.i >= TEILE.length) { t.fertig = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1600); }
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "idee", nr: 11, titel: "Meine Idee!",
    thema: "Anerkennung · Ehrlichkeit · Teilen",
    frage: "Wem gehört eine Idee, die zwei zusammen hatten?",
    bild: CAFE, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Gold Standard braucht einen neuen Cookie fürs Fest. Zusammen mit Sweetheart erfindet er den «Herzklopfer». Am Fest wird nur einer gelobt. Und der sagt nichts.",
    start: "t1",
    teile: [
      { titel: "Ein leeres Blatt", zeit: "Morgen", szene: "t1", text: "Drei Tage vor dem Fest. Gold Standard fällt nichts ein. Gar nichts." },
      { titel: "Der Ideen-Topf", zeit: "Morgen", szene: "t2", text: "Alles hinein, sortiert wird später." },
      { titel: "Zutaten für hundert Bleche", zeit: "Mittag", szene: "t3", text: "Ein neuer Cookie braucht einen Namen, eine Form und Honig. Und Freunde." },
      { titel: "Die Nacht der hundert Bleche", zeit: "Nacht", szene: "t4", text: "Gold Standard backt, bis es perfekt ist. Sweetheart hilft." },
      { titel: "Der hundertste Cookie", zeit: "Morgen", szene: "t5", text: "Am Morgen liegt eine schöne Karte auf der Theke." },
      { titel: "Ein Name auf der Karte", zeit: "Vormittag", szene: "t6", text: "In der ganzen Stadt reden alle vom neuen Cookie. Und von einem Namen." },
      { titel: "Ein Genie!", zeit: "Mittag", szene: "t7", text: "Die Bürgermeisterin probiert den Herzklopfer. Vor allen." },
      { titel: "Am Stand", zeit: "Nachmittag", szene: "t8", text: "Die Schlange ist lang. Und in Sweethearts Bauch ist ein Knoten." },
      { titel: "Ein neues Schild", zeit: "Abend", szene: "t9", text: "Kann man noch ändern, was heute gesagt wurde?" },
      { titel: "Herzklopfer für alle", zeit: "Nacht", szene: "t10", text: "Ein Cookie zum Teilen. Für zwei. Oder für alle." }
    ],
    /* test paths: Teil 7 decision, Teil 8 (shouted / said nothing), Teil 9 (said nothing and did nothing) */
    auto: { "0": [2], "1": [0, 0], "2": [0, 1], "3": [1], "4": [3, 0], "5": [3, 1, 0], "6": [3, 1, 1] },
    spiele: { topf: topf, backen: backen, verteilen: verteilen, schild: schild },
    szenen: {

      /* ---------- Teil 1: Ein leeres Blatt ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Gold Standard sitzt im Café. Er hat dich gerufen.",
          start: [640, 1190],
          punkte: [
            { id: "t1plakat", bild: PLAKAT, at: [600, 1062], h: 130, name: "das Plakat lesen", t: [
              { w: "*", t: "«Die Bürgermeisterin sucht den Fest-Cookie! Einen, den es noch nie gab. Vorstellung am Samstag auf dem Festplatz.»" },
              { w: "sh", p: "denkt", t: "Ein Cookie, den es noch nie gab. Das klingt nach einer Aufgabe für Gold Standard." }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling! Gold Standard läuft seit einer Stunde im Kreis. Im Café. Er sagt, sein Kopf sei leer wie eine Keksdose am Sonntagabend." }
            ] },
            { id: "t1cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 500, b: 3, flip: true }] }, { sx: 260 },
              { w: "*", t: "Gold Standard sitzt im Café und starrt auf ein leeres Blatt." },
              { w: "gs", m: 3, t: "Die Bürgermeisterin will einen neuen Fest-Cookie. Einen, den es noch nie gab. Und mir fällt NICHTS ein." },
              { w: "gs", m: 3, t: "Ich, Gold Standard. Ohne Idee. Das ist, als hätte die Sonne keinen Plan." },
              { w: "sh", p: "spricht", t: "Wir können zusammen überlegen. Jeder sagt einfach, was ihm einfällt." },
              { w: "gs", m: 1, t: "Ein Ideen-Topf! Alles hinein, sortiert wird später. Los!" },
              { szene: "t2" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Der Ideen-Topf ---------- */
      t2: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 500, b: 2, flip: true }] }, { sx: 260 },
        { w: "*", t: "Biscoff schaut durchs Fenster. Er hat offenbar auch Ideen. Laute Ideen." },
        { spiel: "topf" },
        { w: "*", t: function (m) { return anteile(m); } },
        { w: "gs", m: 1, t: "Ein Herz-Cookie zum Teilen! Mit knusprigem Rand und einer Überraschung in der Mitte! Sweetheart, das ist es!" },
        { w: "sh", p: "jubelt", t: "Das ist UNSER Cookie!" },
        { w: "gs", m: 1, t: "Jetzt brauchen wir drei Dinge: einen Namen, eine Herzform zum Ausstechen und guten Honig. Hilfst du mir?" },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Zutaten für hundert Bleche ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return "Hol einen Namen im Theater, eine Herzform im Atelier und Honig in der Werkstatt. (" + ((m.name ? 1 : 0) + (m.form ? 1 : 0) + (m.honig ? 1 : 0)) + " von 3)"; },
          start: [965, 428],
          punkte: [
            { id: "t3theater", ort: "theater", name: "ins Theater gehen", ziel: true, wenn: function (m) { return !m.name; }, t: [
              { ort: BUEHNE, licht: "tag" }, { leute: [{ wer: "cc", x: 520, b: 1, flip: true }] }, { sx: 240 },
              { w: "sh", p: "spricht", t: "Churro, wir haben einen neuen Cookie erfunden. Ein Herz zum Teilen, mit einer Überraschung in der Mitte. Er braucht einen Namen." },
              { w: "cc", m: 2, t: "Ein Herz … und wenn man die Überraschung findet, klopft es? Ein HERZKLOPFER!" },
              { w: "cc", m: 1, t: "Den Namen schenke ich euch. Mir ist egal, ob man weiss, dass er von mir ist. Fast egal. Ein kleines bisschen." },
              { setze: { name: true } }
            ] },
            { id: "t3atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, wenn: function (m) { return !m.form; }, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 240 },
              { w: "dv", m: 1, t: "Eine Herzform? Hier, aus Blech. Ich habe sie letztes Jahr für ein Bild gebraucht." },
              { w: "dv", m: 2, t: "Moment. Ein Herz-Cookie? Ich habe letztes Jahr ein Herz gemalt. Also eigentlich ist das MEINE Idee." },
              { stelle: { wer: "cn", x: 690, b: 3, flip: true } },
              { w: "cn", m: 1, t: "Ein Herz gemalt zu haben, ist keine Cookie-Idee. Sonst wäre jeder, der einen Kreis malt, der Erfinder der Pizza." },
              { w: "dv", m: 3, t: "… Das ist ein guter Punkt. Ich hasse gute Punkte." },
              { setze: { form: true } }
            ] },
            { id: "t3werkstatt", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, wenn: function (m) { return !m.honig; }, t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 520, b: 1, flip: true }] }, { sx: 240 },
              { w: "bb", m: 1, t: "Honig? Ich habe eine Honig-Maschine gebaut! Sie macht zwar auch ein bisschen Senf. Aber hauptsächlich Honig." },
              { w: "bb", m: 1, t: "Wenn ihr Senf wollt: Ich bin der Senf-Mann. Nur so als Idee." },
              { setze: { honig: true } }
            ] },
            { id: "t3gs", wer: "gs", at: [690, 1010], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich rechne schon: hundert Bleche, vierhundert Herzen, ein Liter Honig. Und null Schlaf." }
            ] }
          ],
          fertig: function (m) { return m.name && m.form && m.honig ? [
            { w: "sh", p: "jubelt", t: "Name, Form und Honig! Zurück ins Café!" },
            { szene: "t4" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 4: Die Nacht der hundert Bleche ---------- */
      t4: [
        { musik: "nacht" },
        { ort: KUECHE, licht: "nacht" }, { leute: [{ wer: "gs", x: 520, b: 3, flip: true }] }, { sx: 260 },
        { w: "*", t: "Nacht. In der Café-Küche brennt Licht. Gold Standard hat Mehl auf der Nase und Ringe unter den Augen." },
        { w: "gs", m: 3, t: "Fünfundneunzig Bleche. Siebenundachtzig waren nichts. Acht waren fast gut. Hilf mir bei den letzten fünf." },
        { w: "gs", m: 0, t: "Der Trick: rausnehmen, wenn sie golden sind. Nicht blass. Nicht braun. GOLDEN." },
        { spiel: "backen" },
        { w: "gs", m: 1, t: function (m) { var g = (m.spiel_backen && m.spiel_backen.gut) || 0; return g >= 4 ? "Das sind die schönsten Herzklopfer, die ich je gesehen habe. Und ich habe heute Nacht sehr viele gesehen." : "Ein paar sind zu blass, ein paar zu dunkel. Aber das hundertste … das ist PERFEKT."; } },
        { w: "gs", m: 0, t: "Geh nach Hause, Sweetheart. Ich räume noch auf. Und schreibe das Rezept schön ab." },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Der hundertste Cookie ---------- */
      t5: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Neuer Morgen. Im Café wartet der hundertste Herzklopfer.",
          start: [640, 1190],
          punkte: [
            { id: "t5cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [
              { ort: CAFE, licht: "tag" },
              { leute: [{ wer: "gs", x: 420, b: 3, flip: true }, { wer: "cc", x: 600, b: 1, flip: true }, { wer: "dv", x: 720, b: 0, flip: true }] }, { sx: 160 },
              { w: "*", t: "Am Morgen im Café. Gold Standard hat geduscht. Ein bisschen Mehl ist trotzdem noch da." },
              { erkunden: {
                ziel: "Schau dich im Café um.",
                punkte: [
                  { id: "t5gs", x: 420, name: "mit Gold Standard reden", t: [
                    { w: "gs", m: 1, t: "Das hundertste Blech. Probier!" },
                    { w: "*", t: "Sweetheart beisst hinein. Knusprig. Und in der Mitte: eine warme Honig-Überraschung." },
                    { w: "sh", p: "jubelt", t: "Mmmh! Das ist genau so, wie wir es uns gedacht haben!" }
                  ] },
                  { id: "t5karte", x: 290, name: "die Rezeptkarte ansehen", markY: 360, t: [
                    { w: "*", t: "Auf der Theke liegt eine schöne Karte mit goldener Schrift: «Der Herzklopfer. Ein Rezept von Gold Standard.»" },
                    { w: "sh", p: "denkt", t: "Ein Rezept von Gold Standard. Das stimmt ja auch. Das Rezept ist von ihm." },
                    { w: "sh", p: "denkt", t: "Aber die Idee? Hm. Vielleicht schreibt er das noch dazu." },
                    { setze: { karte: true } }
                  ] },
                  { id: "t5cc", x: 600, name: "mit Charming Churro reden", t: [
                    { w: "cc", m: 1, t: "Hast du den Namen gesehen? «Herzklopfer». Ich sage ihn ständig. Herzklopfer. Herzklopfer. Er klingt jedes Mal besser." }
                  ] },
                  { id: "t5dv", x: 720, name: "mit Dough Vinci reden", t: [
                    { w: "dv", m: 1, t: "Ich male das Plakat für den Stand! Gold Standard hat mir gesagt, was draufkommt. Wird gross. Sehr gross. Mit Glitzer." }
                  ] }
                ],
                fertig: function (m) { return m._v_t5gs && m._v_t5karte ? [{ szene: "t6" }] : null; }
              } }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 6: Ein Name auf der Karte ---------- */
      t6: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: "Mittag. Auf dem Festplatz stellt die Bürgermeisterin den neuen Cookie vor.",
          start: [965, 428],
          punkte: [
            { id: "t6plakat", bild: PLAKAT, at: [600, 1062], h: 130, name: "das neue Plakat ansehen", t: [
              { w: "*", t: "Dough Vinci hat ein neues Blatt über das alte Plakat geklebt. In Glitzerschrift: «DER HERZKLOPFER – die geniale Idee von Gold Standard!»" },
              { w: "sh", p: "ab/sh-beschaemt", t: "Die geniale Idee von Gold Standard. Hm." }
            ] },
            { id: "t6bb", wer: "bb", at: [522, 958], b: 1, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Hast du schon gehört? Gold Standard hat den genialsten Cookie der Welt erfunden! Ganz allein! Was für ein Kopf!" },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Ja. Was für ein Kopf." }
            ] },
            { id: "t6gs", wer: "gs", at: [690, 1010], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Sweetheart! Keine Zeit! Später, später! Die Bürgermeisterin kommt gleich!" },
              { w: "*", t: "Gold Standard rennt mit einem Tablett voller Herzklopfer an ihm vorbei." },
              { wenn: function (m, g) { return g.geruecht === "korrigiert" || g.geruecht === "gefragt"; }, dann: [
                { w: "sh", p: "denkt", t: "Erst fragen, dann glauben. Das steht auf seinem Schild. Aber jetzt hat er keine Zeit zum Fragen." }
              ] }
            ] },
            { id: "t6fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t7" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: Ein Genie! ---------- */
      t7: [
        testM(),
        { musik: "fest" },
        { ort: PLATZ, licht: "tag" },
        { leute: [{ wer: "bb", x: 235, b: 2 }, { wer: "gs", x: 410, b: 2 }, { wer: "cc", x: 590, b: 1, flip: true }, { wer: "dv", x: 720, b: 1, flip: true }] }, { sx: 95 },
        { w: "*", t: "Am Fest. Vor Gold Standards Stand ist eine lange Schlange. Alle wollen einen Herzklopfer." },
        { w: "*", t: "Die Bürgermeisterin steigt auf die Bühne: «Was für eine Idee, Gold Standard! Ein Cookie zum Teilen, in Herzform, mit einer Überraschung! Sie sind ein Genie!»" },
        { w: "gs", m: 1, t: "Danke! Danke vielmals! Ich … äh … danke!" },
        { weg: "gs" }, { stelle: { id: "gspokal", bild: POKAL, x: 410, h: 235 } },
        { w: "*", t: "Die Bürgermeisterin überreicht ihm den Goldenen Kochlöffel. Für den besten Fest-Cookie." },
        { w: "*", t: "Alle klatschen. Gold Standard strahlt. Er schaut kurz zu Sweetheart. Dann schaut er schnell wieder weg." },
        { inneres: {
          frage: "Alle klatschen für Gold Standard.",
          gedanken: [
            { name: "Enttäuschung", farbe: "#749CBE", t: "Die Herzform war meine Idee. Und die Überraschung in der Mitte auch." },
            { name: "Freude", farbe: "#F2B632", t: "Gold Standard sieht so glücklich aus. Er hat die ganze Nacht gebacken. Ich war dabei." },
            { name: "Angst", farbe: "#8C6BB1", t: "Wenn ich jetzt etwas sage, klinge ich wie ein Angeber." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Es war UNSERE Idee. Das dürfen die Leute ruhig wissen." },
            { name: "Eine Frage", farbe: "#D97B8A", t: "Ist es so wichtig, wer es war? … Für mich ein bisschen schon. Und das darf es auch." }
          ],
          schluss: "Enttäuscht sein und sich trotzdem für jemanden freuen: Das geht gleichzeitig. Wichtig ist, was Sweetheart jetzt tut."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Laut rufen: «Moment! Das war MEINE Idee!»", tun: [
            { setze: { weg: "laut" } }, { merke: { idee: "laut" } },
            { weg: "gspokal" }, { stelle: { wer: "gs", x: 410, b: 0 } },
            { w: "*", t: "Es wird still. Sehr still. Ein Herzklopfer fällt auf den Boden." },
            { w: "gs", m: 3, t: "DEINE Idee? Ich habe die ganze Nacht gebacken! Hundert Bleche!" },
            { w: "sh", p: "ab/sh-erschrocken", t: "Aber die Herzform … und die Überraschung …" },
            { w: "gs", m: 3, t: "Und der Rand? Und der Honig? Und das Rezept? Sind die auch von dir?" },
            { w: "*", t: "Beide schauen auf den Boden. Die Schlange vor dem Stand schaut beide an." },
            { szene: "t8" }
          ] },
          { t: "Warten, bis es ruhig ist. Dann leise zu Gold Standard gehen.", tun: [
            { setze: { weg: "leise" } }, { merke: { idee: "leise" } }, { szene: "t8" }
          ] },
          { t: "Nach vorne gehen: «Darf ich etwas sagen? Wir haben ihn zusammen erfunden.»", tun: [
            { setze: { weg: "geteilt" } }, { merke: { idee: "geteilt" } },
            { w: "sh", p: "mutig", t: "Den Herzklopfer haben wir zusammen erfunden. Die Herzform und die Überraschung sind von mir. Der Rand, der Honig und das Rezept sind von Gold Standard." },
            { w: "sh", p: "spricht", t: "Den Namen hat Charming Churro erfunden. Und gebacken hat Gold Standard. Hundert Mal." },
            { weg: "gspokal" }, { stelle: { wer: "gs", x: 410, b: 1 } },
            { w: "gs", m: 2, t: "… Stimmt. Das stimmt alles. Ich war so stolz, dass ich es vergessen habe." },
            { w: "cc", m: 1, t: "Und ich bekomme sogar einen Applaus? Danke, Darling!" },
            { w: "dv", m: 0, t: "Und das Herz? Habe ich letztes Jahr ge… nein. Schon gut. Ich klatsche einfach mit." },
            { szene: "t8" }
          ] },
          { t: "Nichts sagen. Mitklatschen.", tun: [
            { setze: { weg: "still" } }, { merke: { idee: "still" } },
            { pose: "besorgt" },
            { w: "*", t: "Sweetheart klatscht mit. Seine Hände klatschen. Sein Herz nicht so richtig." },
            { pose: null },
            { szene: "t8" }
          ] }
        ] }
      ],

      /* ---------- Teil 8: Am Stand ---------- */
      t8: [
        testM(),
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: [{ wer: "gs", x: 470, b: 0, flip: true }] }, { sx: 280 },
        { w: "*", t: function (m) { return { laut: "Die Schlange wartet. Sweetheart und Gold Standard verteilen Cookies. Ohne ein Wort. Es ist das leiseste Verteilen der Welt.", leise: "Die Schlange ist lang. Sweetheart hilft am Stand. Er wartet auf einen ruhigen Moment.", geteilt: "Die Schlange ist noch länger geworden. Alle wollen den Cookie von den drei Erfindern.", still: "Sweetheart hilft am Stand. Er lächelt. Ein bisschen zu viel." }[m.weg] || "Die Schlange ist lang. Sweetheart hilft am Stand."; } },
        { spiel: "verteilen" },
        { wenn: function (m) { return m.weg === "laut"; }, dann: [{ szene: "t8laut" }] },
        { wenn: function (m) { return m.weg === "leise"; }, dann: [{ szene: "t8leise" }] },
        { wenn: function (m) { return m.weg === "still"; }, dann: [{ szene: "t8still" }] },
        { w: "gs", m: 1, t: "Weisst du was? Es macht viel mehr Spass, wenn alle wissen, dass wir es zusammen waren." },
        { w: "cc", m: 1, t: "Darling, eine Frau hat mich gefragt, ob ich auch Cookies erfinde. Ich habe gesagt: «Nur Namen.» Sie fand das grossartig." },
        { szene: "t9" }
      ],
      t8laut: [
        { musik: "spannend" },
        { augen: {
          titel: "Der gleiche Applaus, mit anderen Augen.",
          seiten: [
            ["gs", 3, "Ich war so stolz. Und ein bisschen habe ich gedacht: Wenn ich sage, dass es nicht nur meine Idee war, bin ich weniger gut."],
            ["sh", "besorgt", "Ich wollte nur, dass man weiss, dass ich auch dabei war. Aber jetzt habe ich so getan, als wäre ALLES von mir."],
            ["cc", 0, "Den Namen habe ich erfunden. Mir ist es fast egal, ob man es weiss. Aber dass die zwei jetzt streiten, ist mir gar nicht egal."]
          ],
          schluss: "Eine Idee, die zwei zusammen hatten, gehört beiden. Nicht dem, der zuerst ruft. Und nicht dem, der am meisten Applaus bekommt."
        } },
        { setze: { augen: true } },
        { frage: "Was sagt Sweetheart jetzt?", wahl: [
          { t: "«Du hast recht. Ohne dein Rezept gäbe es keinen Herzklopfer. Es war unsere Idee.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "gs", m: 0, t: "… Und ohne deine Herzform gäbe es keinen Herz-Klopfer. Nur einen Klopfer." },
            { w: "gs", m: 3, t: "Ich hätte vorhin sagen sollen, dass wir ihn zusammen erfunden haben. Es tut mir leid." },
            { szene: "t9" }
          ] },
          { t: "«Ich habe gerufen, weil ich enttäuscht war. Du hast mich gar nicht erwähnt.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "gs", m: 2, t: "Enttäuscht? … Ja. Das verstehe ich. Ich hätte mich auch geärgert." },
            { w: "sh", p: "entschuldigt", t: "Aber «MEINE Idee» war auch nicht ganz ehrlich. Es war unsere." },
            { w: "gs", m: 1, t: "Dann sagen wir es jetzt richtig. Zusammen." },
            { szene: "t9" }
          ] }
        ] }
      ],
      t8leise: [
        { musik: "ruhig" },
        { w: "*", t: "Später, als die Schlange kürzer ist. Gold Standard wischt den Tresen ab. Er wischt ihn zum dritten Mal." },
        { w: "sh", p: "spricht", t: "Gold Standard? Ich hätte mich gefreut, wenn du gesagt hättest, dass wir den Herzklopfer zusammen erfunden haben." },
        { w: "gs", m: 2, t: "Oh." },
        { w: "gs", m: 3, t: "Ich habe es die ganze Zeit gewusst. Ich war nur so stolz. Und als alle geklatscht haben, war es so schön, dass ich nichts kaputtmachen wollte." },
        { w: "gs", m: 0, t: "Danke, dass du es mir sagst. Und nicht vor allen. Warte hier." },
        { weg: "gs" },
        { leute: [rahmenBild("mikro", MIKRO, 400, 130, 260, -0.02)] },
        { w: "*", t: "Gold Standard steigt auf die Bühne. Er räuspert sich. Zweimal." },
        { w: "gs", m: 1, t: "Eine kleine Korrektur! Der Herzklopfer ist nicht meine Idee. Er ist UNSERE Idee. Von Sweetheart, mir und Charming Churro. Ich habe ihn nur … hundert Mal gebacken." },
        { w: "*", t: "Die Leute klatschen. Diesmal noch lauter." },
        { leute: [] },
        { szene: "t9" }
      ],
      t8still: [
        { musik: "traurig" },
        { leute: [{ wer: "bb", x: 470, b: 0 }] }, { sx: 280 },
        { w: "*", t: "Biscoff kommt mit seiner Tasse." },
        { w: "bb", m: 1, t: "Sweetheart! Gibst du mir noch einen Herzklopfer? Den genialen von Gold Standard!" },
        { w: "sh", p: "ab/sh-erschrocken", t: "Nimm ihn dir doch selbst! Lass mich einfach in Ruhe!" },
        { stelle: { wer: "bb", b: 3 } },
        { w: "bb", m: 3, t: "Oh. Ich … wollte doch nur einen Cookie." },
        { w: "sh", p: "ab/sh-schaemt", t: "Warum habe ich das gesagt? Biscoff hat doch gar nichts gemacht." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Entschuldigung, Biscoff. Ich bin gar nicht wegen dir sauer.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "sh", p: "entschuldigt", t: "Der Herzklopfer war auch meine Idee. Und niemand weiss es. Das hat mich geärgert. Und dann habe ich es an dir ausgelassen." },
            { stelle: { wer: "bb", b: 0 } },
            { w: "bb", m: 0, t: "Ach so. Das ist nicht schön. Das mit der Idee, meine ich. Das mit mir auch nicht, aber das ist jetzt okay." },
            { w: "bb", m: 1, t: "Hast du es Gold Standard gesagt?" },
            { wenn: function (m, g) { return g.draussen === "fragen" || g.draussen_repariert || g.geruecht === "korrigiert" || g.geruecht === "gefragt"; }, dann: [
              { stelle: { wer: "gs", x: 650, b: 3, flip: true } },
              { w: "gs", m: 3, t: "Sweetheart … ich habe den ganzen Nachmittag ein komisches Gefühl. Du hast mir mal beigebracht, nachzufragen statt zu glauben, ich wüsste schon alles." },
              { w: "gs", m: 3, t: "Ich habe nicht gesagt, dass der Herzklopfer unsere Idee ist. Das war nicht in Ordnung. Ich gehe jetzt auf die Bühne." }
            ], sonst: [
              { w: "sh", p: "mutig", t: "Noch nicht. Aber jetzt gehe ich." },
              { stelle: { wer: "gs", x: 650, b: 0, flip: true } },
              { w: "sh", p: "spricht", t: "Gold Standard? Ich hätte mich gefreut, wenn du gesagt hättest, dass wir den Herzklopfer zusammen erfunden haben." },
              { w: "gs", m: 3, t: "… Ich weiss. Ich war so stolz, dass ich es nicht sagen wollte. Es tut mir leid. Komm mit auf die Bühne." }
            ] },
            { szene: "t9" }
          ] },
          { t: "Nichts mehr sagen. Weiter Cookies verteilen.", tun: [
            { setze: { nichts: true } }, { szene: "t9" }
          ] }
        ] }
      ],

      /* ---------- Teil 9: Ein neues Schild ---------- */
      t9: [
        testM(),
        { wenn: function (m) { return m.nichts && !m.repariert; }, dann: [{ szene: "t9noch" }] },
        { musik: "froh" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 420, b: 2 }, { wer: "cc", x: 560, b: 2, flip: true }, { wer: "bb", x: 680, b: 2 }] }, { sx: 220 },
        { wenn: function (m) { return !m.augen; }, dann: [
          { augen: {
            titel: "Der gleiche Herzklopfer, mit anderen Augen.",
            seiten: [
              ["gs", 3, "Ich war so stolz. Und ein bisschen habe ich gedacht: Wenn ich sage, dass es nicht nur meine Idee war, bin ich weniger gut. Dabei stimmt das gar nicht."],
              ["cc", 1, "Den Namen habe ich erfunden. Es ist schön, wenn jemand das sieht. Und auch schön, wenn man selbst weiss, dass es stimmt."],
              ["dv", 0, "Ich habe heute gelernt: Nicht jedes Herz auf der Welt ist von mir. Das war ein harter Tag."],
              ["sh", "denkt", function (m) { return m.weg === "geteilt" ? "Ich hatte Angst, wie ein Angeber zu klingen. Aber ich habe ja nicht nur mich genannt. Ich habe alle genannt." : "Es ging mir nicht um den Applaus. Ich wollte nur nicht unsichtbar sein."; }]
            ],
            schluss: "Eine gute Idee wird oft von mehreren gemacht. Sagen, wer was beigetragen hat, macht niemanden kleiner."
          } }
        ] },
        { w: "gs", m: 1, t: "Die Rezeptkarte stimmt nicht mehr. Und Dough Vincis Plakat auch nicht. Wir machen ein neues Schild. Ein ehrliches. Hilfst du mir, Sweetheart?" },
        { spiel: "schild" },
        { w: "*", t: "Am Abend hängt das neue Schild am Stand: «Der Herzklopfer. Erfunden von Sweetheart, Gold Standard und Charming Churro. Gebacken von Gold Standard (100 Mal).»" },
        { w: "bb", m: 1, t: "Und ganz unten, klein: «Senf auf Wunsch.» Das war meine Idee." },
        { w: "gs", m: 1, t: "Das Schild bleibt. Auch nach dem Fest." },
        { wenn: function (m) { return m.weg === "geteilt"; }, dann: [
          { wert: "bescheidenheit", warum: "Er hat nicht nur sich genannt, sondern alle, die etwas beigetragen haben. Auch das Backen von Gold Standard." },
          { wert: "ehrlichkeit", warum: "Er hat vor allen gesagt, wie es wirklich war. Ohne etwas grösser oder kleiner zu machen." }
        ] },
        { wenn: function (m) { return m.weg === "leise"; }, dann: [
          { wert: "selbstachtung", warum: "Er hat gemerkt, dass ihm seine Idee wichtig ist. Und er hat es Gold Standard ruhig und ehrlich gesagt." },
          { wert: "respekt", warum: "Er hat Gold Standard nicht vor allen blossgestellt. So konnte Gold Standard es selbst richtigstellen." }
        ] },
        { wenn: function (m) { return m.weg === "laut"; }, dann: [
          { wert: "vergebung", warum: "Beide haben etwas falsch gemacht. Und beide haben einander verziehen. Am selben Abend." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: function (m) { return m.weg === "still" ? "Er hat seinen Ärger an Biscoff ausgelassen. Dann hat er sich entschuldigt und gesagt, was ihn wirklich geärgert hat." : "Er hat zuerst etwas Ungerechtes gerufen. Dann hat er es richtiggestellt."; } }
        ] },
        { wert: "dankbarkeit", warum: "Er hat gesehen, wie viel Arbeit in hundert Blechen steckt. Er war ja selbst dabei. Eine Idee allein backt noch keinen Cookie." },
        { szene: "t10" }
      ],
      /* he said nothing and did nothing: one more chance in the evening */
      t9noch: [
        { musik: "traurig" }, { licht: "abend" },
        { stadt: {
          ziel: "Abend. Der Stand ist zu. Gold Standard ist im Café.",
          start: [628, 1000],
          punkte: [
            { id: "t9bb", wer: "bb", at: [522, 958], b: 3, name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Ich habe den Herzklopfer trotzdem gegessen. Er war gut. Aber er hat ein bisschen traurig geschmeckt." }
            ] },
            { id: "t9cafe", ort: "cafe", name: "ins Café gehen", ziel: true, wenn: function (m) { return !m.cafe; }, t: [
              { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 520, b: 3, flip: true }] }, { sx: 260 },
              { w: "*", t: "Gold Standard sitzt allein im Café. Vor ihm liegt die Rezeptkarte. Er schaut sie an, als wäre sie ein Rätsel." },
              { setze: { cafe: true } },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "Sich hinsetzen und es ihm jetzt sagen.", tun: [
                  { setze: { repariert: true, spaet: true } }, { merke: { idee_repariert: true } },
                  { w: "sh", p: "spricht", t: "Gold Standard? Ich hätte mich gefreut, wenn du heute gesagt hättest, dass wir den Herzklopfer zusammen erfunden haben." },
                  { w: "gs", m: 3, t: "Ich weiss. Ich sitze hier seit einer Stunde und weiss es. Ich war so stolz, dass ich es nicht sagen wollte. Es tut mir leid." },
                  { w: "sh", p: "entschuldigt", t: "Und ich war heute gemein zu Biscoff. Weil ich sauer war. Auf dich. Ich entschuldige mich bei ihm auch." },
                  { w: "gs", m: 1, t: "Dann machen wir es zusammen richtig. Heute noch. Komm!" },
                  { szene: "t9" }
                ] },
                { t: "Leise wieder gehen.", tun: [
                  { w: "*", t: "Sweetheart schliesst die Tür ganz leise. Gold Standard schaut nicht auf." }
                ] }
              ] }
            ] },
            { id: "t9heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.cafe && !m.repariert; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Herzklopfer für alle ---------- */
      t10: [
        testM(),
        { wenn: function (m) { return m.nichts && !m.repariert; }, dann: [{ szene: "t10still" }] },
        { musik: "nacht" }, { licht: "nacht" },
        { stadt: {
          ziel: "Der letzte Herzklopfer ist zum Teilen. Bring Choc Noir und Dough Vinci je eine Hälfte. Dann auf den Festplatz.",
          start: [628, 1000],
          punkte: [
            { id: "t10cn", wer: "cn", at: [560, 432], flip: true, name: "Choc Noir eine Hälfte bringen", wenn: function (m) { return !m.h_cn; }, t: [
              { w: "cn", m: 2, t: "Eine halbe Herzklopfer-Hälfte? Für mich? … Ich untersuche sie. Mit dem Mund." },
              { w: "cn", m: 1, t: "Ergebnis: köstlich. Fall gelöst." },
              { setze: { h_cn: true } }
            ] },
            { id: "t10dv", wer: "dv", at: [300, 728], name: "Dough Vinci eine Hälfte bringen", wenn: function (m) { return !m.h_dv; }, t: [
              { w: "dv", m: 1, t: "Für mich? Danke. Ich habe das Plakat übrigens übermalt. Jetzt steht drauf: «Erfunden von vielen. Gemalt von mir.»" },
              { setze: { h_dv: true } }
            ] },
            { id: "t10fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, wenn: function (m) { return m.h_cn && m.h_dv; }, t: [{ szene: "t10b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "fest" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 250, b: 2 }, { wer: "cc", x: 380, b: 2 }, { wer: "bb", x: 510, b: 2 }, { wer: "dv", x: 640, b: 1, flip: true }, { wer: "cn", x: 755, b: 1, flip: true }] }, { sx: 110 },
        { w: "*", t: "Auf dem Festplatz brennen die Laternen. Am Stand hängt das neue Schild. Alle teilen ihre Herzklopfer. Immer zu zweit." },
        { w: "gs", m: 1, t: "Weisst du, was das Beste an einer gemeinsamen Idee ist? Man muss sich nie allein darüber freuen." },
        { w: "bb", m: 1, t: "Und man kann Senf draufmachen." },
        { szene: "schluss" }
      ],
      t10still: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Spät am Abend. Sweetheart liegt im Bett. Auf der Rezeptkarte im Café steht immer noch nur ein Name." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Vielleicht sage ich es ihm morgen. Und Biscoff schulde ich eine Entschuldigung." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "fest" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute hat die Bürgermeisterin den Herzklopfer gelobt. Aber nur Gold Standard. Dabei haben wir ihn zusammen erfunden, und ich habe sogar beim Backen geholfen. ";
            if (m.weg === "geteilt") return a + "Ich bin nach vorne gegangen und habe gesagt, wer was gemacht hat. Auch das mit den hundert Blechen. Jetzt hängt ein Schild am Stand.";
            if (m.weg === "leise") return a + "Ich habe es Gold Standard später leise gesagt. Er ist dann selbst auf die Bühne gestiegen. Das war mutig von ihm.";
            if (m.weg === "laut") return a + "Ich habe gerufen, dass es MEINE Idee war. Das war auch nicht ganz ehrlich. Wir haben gestritten. Dann haben wir es zusammen richtiggestellt.";
            if (m.repariert) return a + "Zuerst habe ich nichts gesagt und dann Biscoff angefahren, obwohl er gar nichts gemacht hat. Ich habe mich entschuldigt. Und dann habe ich mit Gold Standard geredet.";
            return a + "Ich habe nichts gesagt. Und dann war ich zu Biscoff gemein. Das liegt mir jetzt schwer im Bauch.";
          },
          auswahl: [
            "Man darf sich freuen und enttäuscht sein gleichzeitig.",
            "Eine gute Idee haben oft mehrere zusammen.",
            "Sagen, wer etwas beigetragen hat, macht niemanden kleiner.",
            "Ärger, den man runterschluckt, kommt woanders wieder raus.",
            "Auch meine Ideen sind wichtig."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
