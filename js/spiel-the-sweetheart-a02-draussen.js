/* =====================================================================
   Sweethearts Abenteuer – Kapitel 2: «Einer bleibt draussen»
   Belonging · peer pressure · fairness · courage. A town competition in
   ten parts, all over the town: nobody wants Biscoff Break in their team.
   The format of this file (teile, stadt, folgen …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.draussen = "mitmachen" | "wechseln" | "fragen" | "neu" | "still"
     g.draussen_repariert = true when Sweetheart made up for it afterwards
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp", BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp";
  var BOOTSHAUS = "spiel/sh/ab/ort-bootshaus.webp", KISTE = "spiel/bb/biscoff-traurig-kiste.webp";
  function mitBB(m) { return m.weg === "wechseln" || m.weg === "fragen" || m.weg === "neu"; }
  function team(m) {
    return { mitmachen: ["gs", "cc"], still: ["gs", "cc"], wechseln: ["bb"], fragen: ["gs", "cc", "bb"], neu: ["bb", "cn"] }[m.weg] || ["gs", "cc"];
  }
  function teamName(m) { return { wechseln: "Team Kaffeefleck", neu: "Team Los", fragen: "Team Gold" }[m.weg] || "Team Gold"; }
  function zeilen(api, txt, x, y, breite, size, align) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, api.INK, false, align || "left"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, api.INK, false, align || "left");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 3: Biscoffs Skizze – put the fallen pages back in order ---------- */
  var SEITEN = [
    { t: "Die Kugel fällt oben in den Trichter.", zeichen: "trichter" },
    { t: "Sie rollt schnell nach rechts.", zeichen: "rechts" },
    { t: "Sie fällt eine Etage tiefer.", zeichen: "runter" },
    { t: "Sie rollt ZURÜCK nach links!", zeichen: "links" },
    { t: "Pling! Sie landet im Becher.", zeichen: "becher" }
  ];
  function zeichen(c, art, x, y, ink) {
    c.strokeStyle = ink; c.fillStyle = "#5AA0C8"; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round";
    if (art === "trichter") { c.beginPath(); c.moveTo(x - 30, y - 22); c.lineTo(x - 6, y + 12); c.lineTo(x + 6, y + 12); c.lineTo(x + 30, y - 22); c.stroke(); c.beginPath(); c.arc(x, y - 30, 9, 0, Math.PI * 2); c.fill(); c.stroke(); }
    if (art === "rechts" || art === "links") {
      var d = art === "rechts" ? 1 : -1;
      c.beginPath(); c.moveTo(x - 32 * d, y); c.lineTo(x + 30 * d, y); c.moveTo(x + 16 * d, y - 13); c.lineTo(x + 30 * d, y); c.lineTo(x + 16 * d, y + 13); c.stroke();
      c.beginPath(); c.arc(x - 30 * d, y - 16, 9, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    if (art === "runter") { c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y + 26); c.moveTo(x - 13, y + 12); c.lineTo(x, y + 26); c.lineTo(x + 13, y + 12); c.stroke(); c.beginPath(); c.arc(x + 22, y - 24, 9, 0, Math.PI * 2); c.fill(); c.stroke(); }
    if (art === "becher") { c.fillStyle = "#F2B632"; c.beginPath(); c.moveTo(x - 24, y - 20); c.lineTo(x - 18, y + 26); c.lineTo(x + 18, y + 26); c.lineTo(x + 24, y - 20); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#5AA0C8"; c.beginPath(); c.arc(x, y - 30, 9, 0, Math.PI * 2); c.fill(); c.stroke(); }
  }
  var skizze = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.ord = [2, 4, 0, 3, 1]; t.sel = 0; t.hand = -1; t.fertig = false; t.zuege = 0;
      api.hinweis("← → eine Seite wählen. Leertaste: aufnehmen, dann bei einer anderen Seite ablegen (sie tauschen).");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "space") {
        if (t.hand < 0) t.hand = t.sel;
        else { var a = t.ord[t.hand]; t.ord[t.hand] = t.ord[t.sel]; t.ord[t.sel] = a; t.hand = -1; t.zuege++; }
        if (t.ord.every(function (v, i) { return v === i; })) { t.fertig = true; api.hinweis("Genau so! Jetzt verstehst du Biscoffs Bahn."); setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 1600); }
      }
    },
    tippen: function (api, x, y) {
      if (y < 170 || y > 470) return;
      var i = Math.max(0, Math.min(4, Math.floor((x - 30) / 148)));
      api.team.sel = i; skizze.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(WERKSTATT, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 50, 580, 80, 16, "#FFF6E1", 4);
      api.text("Biscoffs Skizze", 400, 76, 23, api.INK, true);
      api.text("Die Seiten sind durcheinander. Wie rollt die Kugel?", 400, 108, 15, api.INK);
      t.ord.forEach(function (s, i) {
        var x = 30 + i * 148, y = 190 + (t.hand === i ? -16 : 0), an = t.sel === i, ok = s === i && t.fertig;
        c.save(); c.translate(x + 66, y + 130); c.rotate(((i * 37) % 7 - 3) * 0.012); c.translate(-(x + 66), -(y + 130));
        api.box(x, y, 132, 260, 12, ok ? "#E3F2D3" : "#FFFDF4", an ? 6 : 3);
        if (an) { c.strokeStyle = "#F2B632"; c.lineWidth = 4; api.rr(c, x - 6, y - 6, 144, 272, 16); c.stroke(); }
        c.strokeStyle = "rgba(90,160,200,0.35)"; c.lineWidth = 1;
        for (var l = y + 30; l < y + 250; l += 22) { c.beginPath(); c.moveTo(x + 8, l); c.lineTo(x + 124, l); c.stroke(); }
        zeichen(c, SEITEN[s].zeichen, x + 66, y + 80, api.INK);
        zeilen(api, SEITEN[s].t, x + 66, y + 160, 112, 14, "center");
        c.restore();
      });
      api.text(t.hand >= 0 ? "Wohin soll diese Seite?" : "Reihenfolge: links zuerst, rechts zuletzt.", 400, 500, 16, "#FFF6E1");
      api.kopf("bb", t.fertig ? 1 : 0, 730, 596, 90);
    },
    auto: function (api) { api.team.ord = [0, 1, 2, 3, 4]; api.team.fertig = true; setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
  };

  /* ---------- Teil 6: Das Schatten-Rätsel (station 1, in the library) ---------- */
  var DINGE = [
    { id: "stern", farbe: "#F2B632", dreh: 0.5 },
    { id: "blume", farbe: "#F59AB5", dreh: 0.25 },
    { id: "zahnrad", farbe: "#9C948A", dreh: 0.3 },
    { id: "herz", farbe: "#E5483B", dreh: -0.35 },
    { id: "tasse", farbe: "#5AA0C8", dreh: 0.2 }
  ];
  function form(c, id, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
    var i, a;
    if (id === "stern") { for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * (i % 2 ? r * 0.45 : r), Math.sin(a) * (i % 2 ? r * 0.45 : r)); } c.closePath(); }
    else if (id === "blume") { for (i = 0; i < 6; i++) { a = i * Math.PI / 3; c.moveTo(Math.cos(a) * r * 0.55 + r * 0.42, Math.sin(a) * r * 0.55); c.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.42, 0, Math.PI * 2); } }
    else if (id === "zahnrad") { for (i = 0; i < 16; i++) { a = i * Math.PI / 8; var rr = i % 2 ? r * 0.72 : r; c.lineTo(Math.cos(a - 0.18) * rr, Math.sin(a - 0.18) * rr); c.lineTo(Math.cos(a + 0.18) * rr, Math.sin(a + 0.18) * rr); } c.closePath(); c.moveTo(r * 0.3, 0); c.arc(0, 0, r * 0.3, 0, Math.PI * 2, true); }
    else if (id === "herz") { c.moveTo(0, r * 0.8); c.bezierCurveTo(-r * 1.4, -r * 0.2, -r * 0.6, -r * 1.2, 0, -r * 0.45); c.bezierCurveTo(r * 0.6, -r * 1.2, r * 1.4, -r * 0.2, 0, r * 0.8); c.closePath(); }
    else if (id === "tasse") { c.rect(-r * 0.6, -r * 0.6, r * 1.1, r * 1.3); c.moveTo(r * 0.5 + r * 0.42, 0); c.arc(r * 0.5, 0, r * 0.42, 0, Math.PI * 2); c.moveTo(r * 0.5 + r * 0.2, 0); c.arc(r * 0.5, 0, r * 0.2, 0, Math.PI * 2, true); }
    c.restore();
  }
  var SCHATTEN_ORDNUNG = [3, 0, 4, 1, 2];               // which thing each shadow belongs to
  var schatten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.reihe = 0; t.sel = 0; t.ding = -1; t.paare = {}; t.falsch = 0; t.fertig = false; t.sagt = null;
      api.hinweis("Oben ein Ding wählen (Leertaste), dann unten seinen Schatten. ↑ ↓ wechselt die Reihe.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "up") t.reihe = 0;
      if (k === "down") t.reihe = 1;
      if (k !== "space") return;
      if (t.reihe === 0) { if (t.paare[t.sel] === undefined) { t.ding = t.sel; t.reihe = 1; } return; }
      if (t.ding < 0) { t.reihe = 0; return; }
      var gehoert = SCHATTEN_ORDNUNG[t.sel];
      if (Object.keys(t.paare).some(function (d) { return t.paare[d] === t.sel; })) return;
      if (gehoert === t.ding) {
        t.paare[t.ding] = t.sel; t.ding = -1; t.reihe = 0; t.sagt = null;
        if (Object.keys(t.paare).length === 5) { t.fertig = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1500); }
      } else {
        t.falsch++;
        var tipp = { stern: "Zähl die Zacken!", blume: "Blüten sind rund, nicht spitz.", zahnrad: "Ein Zahnrad hat ein Loch in der Mitte.", herz: "Ein Herz ist unten spitz.", tasse: "Die Tasse hat einen Henkel." }[DINGE[t.ding].id];
        t.sagt = "Nicht ganz. " + tipp;
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.max(0, Math.min(4, Math.floor((x - 40) / 144)));
      t.sel = i; t.reihe = y < 330 ? 0 : 1; schatten.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BIBLIOTHEK, "tag");
      c.fillStyle = "rgba(255,246,225,0.6)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 18, 540, 64, 16, "#FFF6E1", 4);
      api.text("Station 1: Das Schatten-Rätsel", 400, 40, 21, api.INK, true);
      api.text("Welcher Schatten gehört zu welchem Ding?", 400, 66, 14, api.INK);
      DINGE.forEach(function (d, i) {
        var x = 112 + i * 144, an = t.reihe === 0 && t.sel === i, fertig = t.paare[i] !== undefined;
        api.box(x - 58, 104, 116, 116, 14, t.ding === i ? "#FFE9A8" : fertig ? "#E3F2D3" : "#FFFDF6", an ? 6 : 3);
        c.fillStyle = d.farbe; c.strokeStyle = api.INK; c.lineWidth = 3; form(c, d.id, x, 162, 38, 0); c.fill(d.id === "zahnrad" || d.id === "tasse" ? "evenodd" : "nonzero"); c.stroke();
      });
      SCHATTEN_ORDNUNG.forEach(function (d, i) {
        var x = 112 + i * 144, an = t.reihe === 1 && t.sel === i, vergeben = Object.keys(t.paare).some(function (k) { return t.paare[k] === i; });
        api.box(x - 58, 330, 116, 116, 14, vergeben ? "#E3F2D3" : "#EFE3CF", an ? 6 : 3);
        c.fillStyle = vergeben ? DINGE[d].farbe : "#3A2A30"; form(c, DINGE[d].id, x, 388, 38, DINGE[d].dreh); c.fill(DINGE[d].id === "zahnrad" || DINGE[d].id === "tasse" ? "evenodd" : "nonzero");
      });
      Object.keys(t.paare).forEach(function (d) {          // threads between thing and shadow
        c.strokeStyle = "#C5604F"; c.lineWidth = 4; c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(112 + d * 144, 222); c.lineTo(112 + t.paare[d] * 144, 328); c.stroke(); c.setLineDash([]);
      });
      if (t.sagt) { api.box(140, 478, 520, 56, 14, "#FBD6CF", 3); zeilen(api, t.sagt, 400, 506, 500, 16, "center"); }
      else api.text(t.ding >= 0 ? "Und jetzt: Wo ist sein Schatten?" : "Wähle oben ein Ding.", 400, 506, 16, api.INK);
    },
    auto: function (api) { var t = api.team; SCHATTEN_ORDNUNG.forEach(function (d, i) { t.paare[d] = i; }); t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };

  /* ---------- Teil 8: Die Tempo-Staffel (station 3, on the Festplatz) ---------- */
  var staffel = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.laeufer = ["sh"].concat(team(api.m)); t.nr = 0; t.wechsel = 0; t.sauber = 0; t.pos = 0; t.dir = 1; t.t0 = performance.now();
      t.ruf = null; t.fertig = false; t.tempo = 0.55;
      api.hinweis("Leertaste, wenn der Stab im grünen Feld ist: Stabwechsel! Sechs Wechsel.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || k !== "space") return;
      var gut = t.pos > 0.68 && t.pos < 0.9;
      t.wechsel++; if (gut) t.sauber++;
      t.ruf = { text: gut ? ["Super Wechsel!", "Zack!", "Perfekt!"][t.wechsel % 3] : "Hoppla, etwas wacklig!", gut: gut, at: performance.now() };
      t.nr = (t.nr + 1) % t.laeufer.length; t.pos = 0; t.tempo += 0.06;
      if (t.wechsel >= 6) { t.fertig = true; setTimeout(function () { api.fertig({ sauber: t.sauber }); }, 1400); }
    },
    tippen: function (api) { staffel.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig) { t.pos += dt * t.tempo; if (t.pos > 1.05) { t.pos = 0; t.wechsel++; t.ruf = { text: "Zu spät! Weiter geht's.", gut: false, at: now }; t.nr = (t.nr + 1) % t.laeufer.length; if (t.wechsel >= 6) { t.fertig = true; setTimeout(function () { api.fertig({ sauber: t.sauber }); }, 1400); } } }
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(140, 18, 520, 64, 16, "#FFF6E1", 4);
      api.text("Station 3: Die Tempo-Staffel", 400, 40, 21, api.INK, true);
      api.text("Stabwechsel " + Math.min(6, t.wechsel + 1) + " von 6 · saubere Wechsel: " + t.sauber, 400, 66, 14, api.INK);
      // the track
      api.box(80, 300, 640, 70, 30, "#C99257", 4);
      c.fillStyle = "#8FD07A"; c.fillRect(80 + 640 * 0.68, 304, 640 * 0.22, 62);
      c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(80 + 640 * 0.68, 304, 640 * 0.22, 62);
      var w = t.laeufer[t.nr], nx = t.laeufer[(t.nr + 1) % t.laeufer.length], x = 80 + 640 * Math.min(1, t.pos);
      if (nx === "sh") api.sh("steht", 80 + 640 * 0.82, 296, 90); else api.kopf(nx, 0, 80 + 640 * 0.82, 296, 80);
      if (w === "sh") api.sh("geht-seite" + (Math.floor(now / 140) % 2 ? "-2" : ""), x, 296 - Math.abs(Math.sin(now / 140)) * 6, 96); else api.kopf(w, 1, x, 296 - Math.abs(Math.sin(now / 140)) * 6, 86);
      c.fillStyle = "#E5483B"; c.strokeStyle = api.INK; c.lineWidth = 3; c.fillRect(x + 18, 250, 30, 10); c.strokeRect(x + 18, 250, 30, 10);
      if (t.ruf && now - t.ruf.at < 1400) { api.box(250, 430, 300, 54, 16, t.ruf.gut ? "#CFE8B8" : "#FBD6CF", 3); api.text(t.ruf.text, 400, 458, 19, api.INK, true); }
      api.text("Leertaste: Stabwechsel!", 400, 540, 17, api.INK);
    },
    auto: function (api) { var t = api.team; t.sauber = 5; t.fertig = true; setTimeout(function () { api.fertig({ sauber: 5 }); }, 300); }
  };

  /* ---------- Teil 7 and 10: the marble run ---------- */
  var N = 0, O = 1, S = 2, Wd = 3;
  var BASIS = { gerade: [O, Wd], kurve: [Wd, S], stein: [] };
  /* [col, row, kind, start rotation, solution rotation or -1 for decoys] */
  var FELDER = [
    [0, 0, "gerade", 1, 0], [1, 0, "kurve", 2, 0], [2, 0, "gerade", 0, -1], [3, 0, "gerade", 0, -1], [4, 0, "kurve", 1, -1],
    [0, 1, "kurve", 0, 3], [1, 1, "kurve", 3, 1], [2, 1, "kurve", 2, -1], [3, 1, "gerade", 1, -1], [4, 1, "stein", 0, -1],
    [0, 2, "kurve", 0, 2], [1, 2, "gerade", 1, 0], [2, 2, "gerade", 1, 0], [3, 2, "gerade", 0, 0], [4, 2, "gerade", 1, 0]
  ];
  var TIPPS = {
    gs: ["Gold Standard", "Wir gehen systematisch vor: vom Becher aus rückwärts! Die untere Reihe muss ganz gerade sein.", [[1, 2], [2, 2], [3, 2], [4, 2]]],
    cc: ["Charming Churro", "Eins, zwei, drei, dreh! Schau mal, wie die Kugel oben links hineinrollt: Das erste Stück muss liegen, nicht stehen.", [[0, 0]]],
    cn: ["Choc Noir", "Spur gesichert: Rechts in der Mitte liegt ein Stein. Oben herum kommt die Kugel nie zum Becher.", [[4, 1]]],
    bb: ["Biscoff Break", "Was, wenn die Kugel zuerst ZURÜCK nach links rollt? Das Stück unter der ersten Kurve muss verkehrt herum zeigen. Komisch, aber genial!", [[1, 1], [0, 1]]]
  };
  function richtungen(f) { return BASIS[f.art].map(function (d) { return (d + f.r) % 4; }); }
  function weg(felder) {                              // where the marble rolls: the cells it passes, and whether it reaches the cup
    function feld(c, r) { return felder.filter(function (f) { return f.c === c && f.z === r; })[0]; }
    var c = 0, r = 0, von = Wd, spur = [], guard = 0;
    while (guard++ < 30) {
      var f = feld(c, r);
      if (!f) return { spur: spur, ok: false };
      var d = richtungen(f);
      if (d.indexOf(von) === -1) return { spur: spur, ok: false };
      var raus = d[0] === von ? d[1] : d[0];
      spur.push([c, r, von, raus]);
      if (c === 4 && r === 2 && raus === O) return { spur: spur, ok: true };
      if (raus === N) r--; else if (raus === S) r++; else if (raus === O) c++; else c--;
      von = (raus + 2) % 4;
    }
    return { spur: spur, ok: false };
  }
  var BX = 190, BY = 150, Z = 100;
  function mitte(c, r) { return [BX + c * Z + Z / 2, BY + r * Z + Z / 2]; }
  function rand(c, r, d) { var m = mitte(c, r); return [m[0] + [0, 1, 0, -1][d] * Z / 2, m[1] + [-1, 0, 1, 0][d] * Z / 2]; }
  function machMurmel(art) {                          // art: "turnier" (Teil 7) or "bauen" (Teil 10, Biscoff's own run)
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team;
        t.felder = FELDER.map(function (f) {
          var r = art === "bauen" && f[4] >= 0 && !(f[0] === 1 && f[1] === 1) && !(f[0] === 0 && f[1] === 1) && !(f[0] === 0 && f[1] === 2) ? f[4] : f[3];
          return { c: f[0], z: f[1], art: f[2], r: r, los: f[4] };
        });
        t.sel = [0, 0]; t.tipps = 0; t.zuege = 0; t.tippIndex = 0; t.leuchten = []; t.sprech = null; t.rollt = 0; t.fertig = false;
        t.leute = art === "bauen" ? ["bb"] : team(api.m);
        api.hinweis(art === "bauen" ? "Biscoff hat fast alles gebaut. Drei Stücke fehlen noch: Pfeile wählen, Leertaste drehen." : "Pfeile: ein Stück wählen. Leertaste: drehen. ↑ oben: ein Tipp vom Team.");
      },
      taste: function (api, k) {
        var t = api.team;
        if (t.rollt) return;
        if (k === "space") {
          var f = t.felder.filter(function (q) { return q.c === t.sel[0] && q.z === t.sel[1]; })[0];
          if (f && f.art !== "stein") { f.r = (f.r + 1) % 4; t.zuege++; }
          if (weg(t.felder).ok) { t.rollt = performance.now(); }
          return;
        }
        if (k === "up" && t.sel[1] === 0) { tipp(api); return; }
        var dc = k === "left" ? -1 : k === "right" ? 1 : 0, dz = k === "up" ? -1 : k === "down" ? 1 : 0;
        t.sel = [Math.max(0, Math.min(4, t.sel[0] + dc)), Math.max(0, Math.min(2, t.sel[1] + dz))];
      },
      tippen: function (api, x, y) {
        var t = api.team;
        if (t.rollt) return;
        if (y < 60 && x < 240 && art !== "bauen") { tipp(api); return; }
        var c = Math.floor((x - BX) / Z), r = Math.floor((y - BY) / Z);
        if (c < 0 || c > 4 || r < 0 || r > 2) return;
        t.sel = [c, r]; spiel.taste(api, "space");
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team;
        api.raum(WERKSTATT, art === "bauen" ? "abend" : "tag");
        c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
        api.box(120, 64, 560, 70, 16, "#FFF6E1", 4);
        api.text(art === "bauen" ? "Biscoffs verkehrte Murmelbahn" : "Station 2: Die Murmelbahn", 400, 88, 22, api.INK, true);
        api.text("Die Kugel muss oben links hinein und unten rechts in den Becher.", 400, 116, 15, api.INK);
        api.box(BX - 14, BY - 14, 5 * Z + 28, 3 * Z + 28, 18, "#B9824E", 5);
        t.felder.forEach(function (f) {
          var x = BX + f.c * Z, y = BY + f.z * Z, an = t.leuchten.some(function (p) { return p[0] === f.c && p[1] === f.z; });
          api.box(x + 4, y + 4, Z - 8, Z - 8, 10, f.art === "stein" ? "#9C948A" : an ? "#FFE9A8" : "#E7C48F", 3);
          if (f.art === "stein") {
            c.fillStyle = "#6E665D"; c.beginPath(); c.ellipse(x + Z / 2, y + Z / 2 + 6, 30, 22, 0, 0, Math.PI * 2); c.fill();
            c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke(); return;
          }
          var d = richtungen(f), a = rand(f.c, f.z, d[0]), b = rand(f.c, f.z, d[1]), m = mitte(f.c, f.z);
          c.lineCap = "round";
          [["#5E3A22", 26], ["#C99257", 16]].forEach(function (s) {
            c.strokeStyle = s[0]; c.lineWidth = s[1]; c.beginPath(); c.moveTo(a[0], a[1]);
            if (f.art === "kurve") c.quadraticCurveTo(m[0], m[1], b[0], b[1]); else c.lineTo(b[0], b[1]);
            c.stroke();
          });
        });
        var s = t.sel; c.strokeStyle = "#F2B632"; c.lineWidth = 6; api.rr(c, BX + s[0] * Z + 2, BY + s[1] * Z + 2, Z - 4, Z - 4, 12); c.stroke();
        c.fillStyle = "#5AA0C8"; c.strokeStyle = api.INK; c.lineWidth = 3;
        c.beginPath(); c.arc(BX - 34, BY + Z / 2, 13, 0, Math.PI * 2); c.fill(); c.stroke();
        api.box(BX + 5 * Z + 18, BY + 2 * Z + 26, 50, 54, 8, "#F2B632", 3); api.text("Becher", BX + 5 * Z + 43, BY + 2 * Z + 96, 13, "#FFF6E1");
        if (art !== "bauen") { api.box(18, 12, 214, 40, 14, "#F2B632", 3); api.text("↑ Tipp vom Team", 125, 32, 16, api.INK); }   // top left: the sound button sits top right
        t.leute.forEach(function (w, n) { api.kopf(w, t.sprech && t.sprech[0] === w ? 1 : 0, 80, 250 + n * 110, 86); });
        if (t.sprech) {
          api.box(110, 478, 580, 104, 16, "#FFF6E1", 3);
          api.text(TIPPS[t.sprech[0]][0], 130, 498, 15, "#C5604F", false, "left");
          zeilen(api, TIPPS[t.sprech[0]][1], 130, 524, 540, 16);
        }
        if (t.rollt) {
          var spur = weg(t.felder).spur, p = Math.min(1, (now - t.rollt) / 2600), n2 = p * spur.length, k = Math.min(spur.length - 1, Math.floor(n2)), q = n2 - k;
          var st = spur[k], a0 = rand(st[0], st[1], st[2]), b0 = rand(st[0], st[1], st[3]), mm = mitte(st[0], st[1]);
          var bx = (1 - q) * (1 - q) * a0[0] + 2 * q * (1 - q) * mm[0] + q * q * b0[0], by = (1 - q) * (1 - q) * a0[1] + 2 * q * (1 - q) * mm[1] + q * q * b0[1];
          c.fillStyle = "#5AA0C8"; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
          if (p >= 1 && !t.fertig) {
            t.fertig = true;
            api.hinweis("Pling! Die Kugel ist im Becher!");
            setTimeout(function () { api.fertig({ tipps: t.tipps, zuege: t.zuege }); }, 900);
          }
        }
      },
      auto: function (api) {
        var t = api.team;
        t.felder.forEach(function (f) { if (f.los >= 0) f.r = f.los; });
        t.rollt = performance.now();
      }
    };
    return spiel;
  }
  function tipp(api) {
    var t = api.team, w = t.leute[t.tippIndex % t.leute.length];
    t.tippIndex++; t.tipps++;
    t.sprech = [w]; t.leuchten = TIPPS[w][2];
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE_PLATZ = [
    { wer: "dv", x: 300, b: 0 }, { wer: "cn", x: 390, b: 0, flip: true },
    { wer: "gs", x: 505, b: 0, flip: true }, { wer: "cc", x: 615, b: 0, flip: true },
    { wer: "bb", x: 735, b: 0, flip: true }
  ];
  var PLAKAT = { id: "plakat", bild: "spiel/sh/ab/laterne-plakat.webp", at: [600, 1062], h: 130, name: "das Plakat lesen" };

  AB.add({
    id: "draussen", nr: 2, titel: "Einer bleibt draussen",
    thema: "Zugehörigkeit · Fairness · Mut",
    frage: "Darf man jemanden auslassen, um zu gewinnen?",
    bild: PLATZ, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Ein Stadt-Turnier mit drei Stationen: Rätsel, Murmelbahn, Tempo. Gold Standard will das stärkste Team. Alle werden gewählt. Nur einer nicht.",
    start: "t1",
    teile: [
      { titel: "Ein Plakat am Laternenpfahl", zeit: "Morgen", szene: "t1", text: "Samstagmorgen. Irgendwo in der Stadt hängt ein neues Plakat." },
      { titel: "Gold Standards Liste", zeit: "Morgen", szene: "t2", text: "Auf dem Festplatz werden die Teams gemacht. Gold Standard hat schon einen Plan." },
      { titel: "Biscoffs Heft", zeit: "Vormittag", szene: "t3", text: "Biscoff ist einfach weggegangen. Wohin wohl?" },
      { titel: "Zehn Uhr", zeit: "Vormittag", szene: "t4", text: "Um zehn Uhr werden die Teams eingetragen. Sweetheart muss sich entscheiden." },
      { titel: "Unterwegs", zeit: "Mittag", szene: "t5", text: "Die Teams ziehen los zur ersten Station." },
      { titel: "Das Schatten-Rätsel", zeit: "Mittag", szene: "t6", text: "Station 1 in der Bibliothek: Welcher Schatten gehört zu welchem Ding?" },
      { titel: "Die Murmelbahn", zeit: "Nachmittag", szene: "t7", text: "Station 2 in der Werkstatt: eine Bahn, die verkehrt herum denkt." },
      { titel: "Die Tempo-Staffel", zeit: "Nachmittag", szene: "t8", text: "Station 3 auf dem Festplatz: schnell sein und gut zusammenarbeiten." },
      { titel: "Der Goldene Kochlöffel", zeit: "Abend", szene: "t9", text: "Der Sieger wird bekanntgegeben. Und dann ist da noch etwas, das nicht vorbei ist." },
      { titel: "Eine Bahn, die verkehrt herum denkt", zeit: "Abend", szene: "t10", text: "Manche Dinge baut man am besten zusammen." }
    ],
    /* test paths: the decision in Teil 4, then (if Biscoff stayed out) the talk at his crate and the repair at the boathouse */
    auto: { "0": [2], "1": [0, 0, 0], "2": [4, 1, 2], "3": [3], "4": [1], "5": [0, 1, 3], "6": [4, 0, 1] },
    spiele: { skizze: skizze, schatten: schatten, murmel: machMurmel("turnier"), staffel: staffel, bauen: machMurmel("bauen") },
    szenen: {

      /* ---------- Teil 1: Ein Plakat am Laternenpfahl ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Schau dich um. Am Laternenpfahl beim Brunnen hängt etwas Neues.",
          start: [640, 1190],
          punkte: [
            { id: "t1plakat", bild: PLAKAT.bild, at: PLAKAT.at, h: PLAKAT.h, name: PLAKAT.name, ziel: true, t: [
              { w: "*", t: "«GROSSES STADT-TURNIER! Teams aus drei oder vier. Station 1: Rätsel in der Bibliothek. Station 2: Murmelbahn in der Werkstatt. Station 3: Tempo-Staffel auf dem Festplatz.»" },
              { w: "*", t: "«Anmeldung bis zehn Uhr auf dem Festplatz. Der Siegerpreis: der Goldene Kochlöffel!»" },
              { w: "sh", p: "jubelt", t: "Ein Turnier! Mit einem goldenen Löffel! Da will ich unbedingt mitmachen." },
              { setze: { plakat: true } }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Sweetheart, Darling! Hast du das Plakat gesehen? Ich übe schon meine Siegerpose." },
              { w: "cc", m: 1, t: "So: ein Arm hoch, ein Zwinkern … und dann eine kleine Verbeugung. Zu viel?" },
              { w: "sh", p: "spricht", t: "Für einen Löffel? Genau richtig." }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Morgen, Sweetheart! Ich habe die halbe Nacht etwas gezeichnet. Eine … ach, egal." },
              { w: "*", t: "Biscoff steckt schnell ein zerknittertes Heft in seine Tasche." },
              { w: "bb", m: 0, t: "Machst du beim Turnier mit? Ich … weiss noch nicht, ob mich jemand will." },
              { setze: { bb1: true } }
            ] },
            { id: "t1fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, wenn: function (m) { return m.plakat; }, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Gold Standards Liste ---------- */
      t2: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE_PLATZ }, { sx: 150 },
        { w: "gs", m: 1, t: "Sweetheart! Perfekt. Ich mache die Teams. Ich habe schon eine Liste. Natürlich." },
        { w: "gs", m: 1, t: "Mein Team: ich, du und Charming Churro. Planen, Herz und Rhythmus. Unschlagbar!" },
        { w: "cc", m: 1, t: "Ooh, ein Team mit Glanz! Ich bin dabei, Darling." },
        { w: "dv", m: 1, t: "Dann nehme ich Choc Noir. Ein Genie und ein Detektiv. Das ist Kunst." },
        { w: "cn", m: 0, t: "Ich bin kein Kunstwerk. Aber ich bin dabei." },
        { w: "*", t: "Biscoff Break steht am Rand. Er hält seine Tasse mit beiden Händen fest." },
        { w: "bb", m: 2, t: "Und … ich? Bei wem bin ich?" },
        { w: "dv", m: 0, t: "Ähm. Wir sind eigentlich komplett. Zu zweit sind wir schneller." },
        { w: "gs", m: 0, t: "Und bei uns … Biscoff, nichts gegen dich. Aber letztes Mal ist der Kuchen explodiert." },
        { w: "bb", m: 3, t: "Das war nur ein kleines bisschen explodiert." },
        { w: "gs", m: 0, t: "Um zehn Uhr trage ich uns ein. Sweetheart, unter uns: Wir wollen doch gewinnen. Mit Biscoff wird das schwierig." },
        { w: "sh", p: "ab/sh-schaemt", t: "Hmm. Ich … muss kurz nachdenken." },
        { erkunden: {
          ziel: "Sprich mit den anderen auf dem Festplatz.",
          punkte: [
            { id: "dv", x: 340, name: "mit Dough Vinci und Choc Noir reden", t: [
              { w: "dv", m: 1, t: "Wir gewinnen sowieso. Ich male die Murmelbahn einfach schöner als alle anderen." },
              { w: "cn", m: 0, t: "Warum hat die Murmel nie Angst? Weil sie immer die Kurve kriegt." },
              { w: "cn", m: 0, t: "… Das war ein Witz. Du darfst lachen." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Ha. Ha?" }
            ] },
            { id: "cc", x: 615, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 0, t: "Ich freue mich so aufs Turnier! Aber weisst du … Biscoff tut mir ein bisschen leid." },
              { w: "cc", m: 3, t: "Ich will auch nicht, dass Gold Standard sauer wird. Er hat sich so viel Mühe mit der Liste gegeben." },
              { setze: { cc_zweifel: true } }
            ] },
            { id: "gs", x: 505, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich habe für jeden von uns eine Aufgabe geplant. Du kümmerst dich um die gute Stimmung. Wichtigster Job!" },
              { w: "gs", m: 0, t: "Biscoff ist lieb. Aber lieb gewinnt keine Turniere." }
            ] },
            { id: "bb", x: 735, name: "zu Biscoff gehen", t: [
              { w: "bb", m: 3, t: "Ist schon gut, Sweetheart. Ich bin es gewohnt." },
              { w: "bb", m: 0, t: "Ich geh in die Werkstatt. Dort stört mich keiner. Und ich störe keinen." },
              { weg: "bb" },
              { w: "*", t: "Biscoff geht. Ein zerknittertes Blatt fällt aus seiner Tasche. Darauf: eine Kugel, ein Pfeil nach links, ein Becher." },
              { setze: { bb_blatt: true } }
            ] }
          ],
          fertig: function (m) { return m._v_bb ? [
            { w: "sh", p: "denkt", t: "Bis zehn Uhr ist noch Zeit. Ich will wissen, was auf diesem Blatt ist." },
            { szene: "t3" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 3: Biscoffs Heft ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Biscoff ist in die Werkstatt gegangen. Bring ihm sein Blatt zurück.",
          start: [628, 1000],
          punkte: [
            { id: "t3cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich ermittle schon fürs Turnier. Beweisstück eins: Kaffeeflecken. Sie führen zur Werkstatt." },
              { w: "cn", m: 0, t: "Beweisstück zwei: Biscoff war traurig. Das sieht man auch ohne Lupe." },
              { w: "sh", p: "hoert-zu", t: "Hast du ihn gefragt, wie es ihm geht?" },
              { w: "cn", m: 3, t: "… Nein. Fragen steht nicht in meinem Handbuch. Vielleicht sollte es das." }
            ] },
            { id: "t3dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Ich male unser Teamlogo. Eine Lupe mit einem Pinsel drin. Genial, oder?" },
              { w: "sh", p: "spricht", t: "Und Biscoff? Ist er in keinem Team?" },
              { w: "dv", m: 0, t: "Biscoff lacht doch sonst immer über alles. Der findet das sicher nicht schlimm." }
            ] },
            { id: "t3werkstatt", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 520, b: 1, flip: true }] }, { sx: 200 },
              { w: "*", t: "In der Werkstatt sitzt Biscoff allein. Vor ihm liegen lose Blätter, alle durcheinander." },
              { w: "bb", m: 2, t: "Sweetheart? Du hast mein Blatt gefunden! Oje, jetzt ist alles durcheinander." },
              { w: "bb", m: 0, t: "Hilfst du mir, die Seiten zu ordnen? Dann siehst du, was ich gezeichnet habe." },
              { spiel: "skizze" },
              { w: "bb", m: 1, t: "Genau so! Die Kugel rollt zuerst ZURÜCK und dann in den Becher. Das steht doch auf dem Plakat: verkehrt herum denken." },
              { w: "sh", p: "ab/sh-geruehrt", t: "Biscoff, das ist richtig gut." },
              { w: "bb", m: 0, t: "Sag's lieber niemandem. Die lachen sonst nur. Und eigentlich … geht es gar nicht um die Bahn." },
              { w: "bb", m: 3, t: "Ich wäre einfach gern dabei gewesen. Mit euch." },
              { setze: { bb_heft: true } },
              { w: "*", t: "Die Kirchturmuhr schlägt. Es ist kurz vor zehn." },
              { szene: "t4" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Zehn Uhr ---------- */
      t4: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: "Zurück zum Festplatz! Gold Standard trägt um zehn die Teams ein.",
          start: [990, 1205],
          punkte: [
            { id: "t4cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 3, t: "Darling, ich habe nachgedacht. Ich will gewinnen. Aber ich will auch nicht, dass jemand allein am Rand sitzt." },
              { w: "cc", m: 0, t: "Vielleicht sagst du ja etwas. Du findest oft die richtigen Worte." }
            ] },
            { id: "t4fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t4b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4b: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" }, { leute: [{ wer: "dv", x: 300 }, { wer: "cn", x: 390, flip: true }, { wer: "gs", x: 505, flip: true }, { wer: "cc", x: 615, flip: true }, { id: "bbzu", bild: KISTE, x: 735, h: 165 }] }, { sx: 200 },
        { w: "*", t: "Biscoff ist auch gekommen. Er sitzt auf einer Kiste am Rand, wie ein Zuschauer." },
        { w: "gs", m: 0, t: "Also, Sweetheart? Es ist zehn Uhr. Bist du bei uns?" },
        { inneres: {
          frage: "Gold Standard wartet auf eine Antwort.",
          gedanken: [
            { name: "Dazugehören", farbe: "#E08A4A", t: "Ich bin froh, dass Gold Standard mich gewählt hat. Das fühlt sich schön an." },
            { name: "Gewinnen wollen", farbe: "#DBA946", t: "Ich will diesen Goldenen Kochlöffel so sehr!" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Biscoff sitzt ganz allein da und tut so, als wäre es ihm egal." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich etwas sage, sind die anderen vielleicht sauer auf mich." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: function (m) { return m.bb_heft ? "Biscoff hat eine tolle Idee. Aber darum geht es gar nicht: Er hätte auch ohne Idee eine Chance verdient." : "Niemand hat Biscoff überhaupt gefragt, was er kann."; } }
          ],
          schluss: "All das darf gleichzeitig da sein. Sweetheart muss nicht aufhören, gewinnen zu wollen. Er darf trotzdem entscheiden, was er tut."
        } },
        { w: "gs", m: 0, t: "«Wir wollen doch gewinnen. Mit Biscoff im Team wird das schwierig.»" },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Du hast recht. Wir wollen schliesslich gewinnen.»", tun: [
            { setze: { weg: "mitmachen" } }, { merke: { draussen: "mitmachen" } },
            { w: "gs", m: 1, t: "Wusste ich es doch! Auf geht's, Team Gold!" },
            { w: "*", t: "Biscoff schaut in seine Tasse. Sweetheart schaut schnell weg." },
            { szene: "t5" }
          ] },
          { t: "«Dann spiele ich eben mit Biscoff.»", tun: [
            { setze: { weg: "wechseln" } }, { merke: { draussen: "wechseln" } },
            { w: "gs", m: 2, t: "Was? Du verlässt das beste Team der Stadt?" },
            { w: "sh", p: "mutig", t: "Lieber mit einem Freund verlieren als ohne ihn gewinnen." },
            { weg: "bbzu" }, { stelle: { wer: "bb", x: 735, b: 1, flip: true } },
            { w: "bb", m: 1, t: "Echt jetzt? Wir zwei? Team … Team Kaffeefleck!" },
            { w: "gs", m: 0, t: "Hmpf. Na gut. Dann sehen wir uns bei den Stationen." },
            { szene: "t5" }
          ] },
          { t: "«Habt ihr ihn überhaupt gefragt, was er kann?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { draussen: "fragen" } },
            { w: "gs", m: 2, t: "Gefragt? … Nein. Ich dachte, ich weiss es schon." },
            { w: "sh", p: "spricht", t: function (m) { return m.bb_heft ? "Biscoff, zeig doch mal dein Heft." : "Biscoff, was machst du eigentlich gern?"; } },
            { w: "bb", m: 2, t: "Ich … also … ich habe eine Murmelbahn gezeichnet, die zuerst zurückrollt. Verkehrt herum gedacht." },
            { w: "gs", m: 2, t: "Hm. Das ist … tatsächlich nicht dumm." },
            { w: "sh", p: "spricht", t: "Und auch wenn er keine Idee hätte: Er gehört zu uns. Er sollte mitmachen dürfen." },
            { w: "gs", m: 0, t: "… Du hast recht. Dann sind wir eben vier. Willkommen im Team, Biscoff." },
            { weg: "bbzu" }, { stelle: { wer: "bb", x: 735, b: 1, flip: true } },
            { w: "bb", m: 1, t: "Ich verspreche, dass ich nichts explodieren lasse. Fast nichts." },
            { szene: "t5" }
          ] },
          { t: "«Können wir die Teams anders zusammenstellen? Zum Beispiel auslosen?»", tun: [
            { setze: { weg: "neu" } }, { merke: { draussen: "neu" } },
            { w: "dv", m: 2, t: "Auslosen? Und wenn ich dann mit … also … ja, warum eigentlich nicht." },
            { w: "gs", m: 0, t: "Aber meine Liste!" },
            { w: "cc", m: 1, t: "Darling, eine Liste ist kein Gesetz. Ich finde Auslosen fair." },
            { w: "*", t: "Sie ziehen Zettel aus Biscoffs Kaffeetasse. (Sie ist leer. Fast.)" },
            { weg: "bbzu" }, { stelle: { wer: "bb", x: 735, b: 1, flip: true } },
            { w: "*", t: "Team 1: Sweetheart, Biscoff und Choc Noir. Team 2: Gold Standard, Charming Churro und Dough Vinci." },
            { w: "cn", m: 0, t: "Interessant. Ein Herz, ein Erfinder und ein Detektiv. Das hat noch keiner untersucht." },
            { szene: "t5" }
          ] },
          { t: "Ich sage lieber nichts.", tun: [
            { setze: { weg: "still" } }, { merke: { draussen: "still" } },
            { pose: "besorgt" },
            { w: "*", t: "Sweetheart nickt nur. Die Worte bleiben irgendwo zwischen Herz und Mund stecken." },
            { w: "gs", m: 1, t: "Super! Auf geht's!" },
            { w: "*", t: "Biscoff winkt von seiner Kiste. Ein bisschen zu fröhlich." },
            { pose: null },
            { szene: "t5" }
          ] }
        ] }
      ],

      /* ---------- Teil 5: Unterwegs ---------- */
      t5: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: function (m) { return team(m); } },
        { stadt: {
          ziel: "Die erste Station ist in der Bibliothek. Geh mit deinem Team hin.",
          start: [700, 1000],
          punkte: [
            { id: "t5kiste", bild: KISTE, at: [522, 958], h: 78, name: "zu Biscoff gehen", wenn: function (m) { return !mitBB(m); }, t: [
              { w: "bb", m: 0, t: "Viel Glück, Sweetheart! Ich schaue von hier aus zu. Hier ist es eigentlich ganz gemütlich." },
              { frage: "Was sagt Sweetheart?", wahl: [
                { t: "«Willst du nicht mitkommen und zuschauen?»", tun: [
                  { w: "bb", m: 3, t: "Lieber nicht. Zuschauen, wie alle in Teams sind … das ist irgendwie schwieriger als hier sitzen." },
                  { w: "sh", p: "ab/sh-traurig-herz", t: "Das verstehe ich." },
                  { setze: { gefragt_mit: true } }
                ] },
                { t: "«Bis später!» und schnell weitergehen.", tun: [
                  { w: "bb", m: 0, t: "Bis später." },
                  { w: "*", t: "Sweetheart dreht sich nicht um. Er weiss trotzdem, dass Biscoff ihm nachschaut." }
                ] }
              ] }
            ] },
            { id: "t5anderes", wer: "gs", at: [880, 745], flip: true, name: "mit dem anderen Team reden", wenn: function (m) { return m.weg === "wechseln" || m.weg === "neu"; }, t: [
              { w: "gs", m: 0, t: function (m) { return m.weg === "neu" ? "Ich bin mit Dough Vinci und Churro im Team. Ohne Liste. Das ist … ungewohnt. Aber lustig." : "Viel Glück, ihr zwei. Ihr werdet es brauchen. Das meine ich nett. Glaube ich."; } },
              { w: "sh", p: "spricht", t: "Dir auch, Gold. Wirklich." }
            ] },
            { id: "t5dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", wenn: function (m) { return m.weg !== "neu"; }, t: [
              { w: "dv", m: 1, t: "Unser Logo ist fertig! Eine Lupe mit Pinsel. Choc Noir sagt, es sieht aus wie ein Spiegelei." },
              { w: "dv", m: 0, t: "Kunst wird oft missverstanden." }
            ] },
            { id: "t5bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, t: [{ szene: "t6" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 6: Das Schatten-Rätsel ---------- */
      t6: [
        { musik: "froh" },
        { ort: BIBLIOTHEK, licht: "tag" },
        { leute: [] }, { sx: 150 },
        { wenn: function (m) { return team(m).length === 1; }, dann: [{ leute: [{ wer: "bb", x: 330, b: 1, flip: true }] }] },
        { wenn: function (m) { return team(m).length === 2 && m.weg === "neu"; }, dann: [{ leute: [{ wer: "bb", x: 330, b: 1, flip: true }, { wer: "cn", x: 450, flip: true }] }] },
        { wenn: function (m) { return team(m).length === 2 && m.weg !== "neu"; }, dann: [{ leute: [{ wer: "gs", x: 330, flip: true }, { wer: "cc", x: 450, flip: true }] }] },
        { wenn: function (m) { return team(m).length === 3; }, dann: [{ leute: [{ wer: "gs", x: 330, flip: true }, { wer: "cc", x: 450, flip: true }, { wer: "bb", x: 570, b: 1, flip: true }] }] },
        { w: "*", t: "In der Bibliothek ist es still. Die Bibliothekarin flüstert: «Station eins. Ihr habt so viel Zeit, wie ihr braucht. Nur leise, bitte.»" },
        { wenn: function (m) { return !mitBB(m); }, dann: [
          { w: "gs", m: 1, t: "Ich habe einen Plan: Wir vergleichen Ecken, dann Rundungen. Systematisch!" }
        ], sonst: [
          { w: "bb", m: 1, t: "Schatten! Ich liebe Schatten. Man sieht nur den Umriss und muss den Rest dazudenken." }
        ] },
        { spiel: "schatten" },
        { w: "*", t: function (m) { var f = (m.spiel_schatten && m.spiel_schatten.falsch) || 0; return f === 0 ? "Alles richtig beim ersten Versuch! Die Bibliothekarin nickt anerkennend." : "Geschafft! Nach " + f + " kleinen Umwegen. Die Bibliothekarin nickt."; } },
        { w: "cn", m: 0, t: "Wir waren übrigens schneller. Ich habe die Schatten verhört. Sie haben alles gestanden." },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Die Murmelbahn ---------- */
      t7: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: function (m) { return team(m); } },
        { stadt: {
          ziel: "Station 2 ist in der Werkstatt. Geh mit deinem Team hin.",
          start: [272, 1205],
          punkte: [
            { id: "t7kiste", bild: KISTE, at: [522, 958], h: 78, still: true, wenn: function (m) { return !mitBB(m); } },
            { id: "t7werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [{ szene: "t7b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7b: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "tag" },
        { leute: [] }, { sx: 140 },
        { wenn: function (m) { return m.weg === "wechseln"; }, dann: [{ leute: [{ wer: "bb", x: 300, b: 1 }] }] },
        { wenn: function (m) { return m.weg === "neu"; }, dann: [{ leute: [{ wer: "bb", x: 300, b: 1 }, { wer: "cn", x: 430, flip: true }] }] },
        { wenn: function (m) { return m.weg === "fragen"; }, dann: [{ leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 420 }, { wer: "bb", x: 540, b: 1, flip: true }] }] },
        { wenn: function (m) { return !mitBB(m); }, dann: [{ leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 420 }, { id: "bbzu", bild: KISTE, x: 720, h: 165 }] }] },
        { w: "*", t: "In der Werkstatt stehen die Teams vor ihren Tischen. Die Teile der Murmelbahn liegen durcheinander." },
        { wenn: function (m) { return !mitBB(m); }, dann: [
          { w: "*", t: "Hinten sitzt Biscoff auf einer Kiste. Er ist doch gekommen. Er schaut zu und sagt nichts." }
        ] },
        { spiel: "murmel" },
        { wenn: function (m) { return !mitBB(m); }, dann: [
          { musik: "traurig" },
          { w: "*", t: "Die Kugel rollt in den Becher. Gold Standard jubelt." },
          { w: "sh", p: "ab/sh-traurig-herz", t: function (m) { return m.bb_heft ? "Moment. Die Kugel ist zuerst zurückgerollt. Das ist genau die Bahn aus Biscoffs Heft." : "Die Bahn, die verkehrt herum denkt … Biscoff hat doch heute Morgen so etwas gezeichnet."; } },
          { w: "*", t: "Sweetheart schaut zur Kiste. Biscoff klatscht leise mit. Dann schaut er auf den Boden." }
        ], sonst: [
          { w: "bb", m: 1, t: "Sie ist ZURÜCKGEROLLT! Und dann angekommen! Habt ihr das gesehen?" },
          { w: "sh", p: "jubelt", t: "Wir haben es gesehen, Biscoff!" }
        ] },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Die Tempo-Staffel ---------- */
      t8: [
        { musik: "spannend" }, { licht: "tag" },
        { folgen: function (m) { return team(m); } },
        { stadt: {
          ziel: "Die letzte Station ist auf dem Festplatz.",
          start: [990, 1205],
          punkte: [
            { id: "t8cn", wer: "cn", at: [840, 925], flip: true, name: "mit Choc Noir reden", wenn: function (m) { return m.weg !== "neu"; }, t: [
              { w: "cn", m: 0, t: "Zwischenstand: Es ist knapp. Sehr knapp. Ich habe es dreimal nachgerechnet." },
              { w: "cn", m: 0, t: "Und Biscoff sitzt immer noch auf seiner Kiste. Das habe ich nur einmal nachgerechnet. Es reicht auch so." }
            ] },
            { id: "t8fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t8b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t8b: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" }, { leute: [] }, { sx: 160 },
        { w: "*", t: "Auf dem Festplatz ist eine Bahn mit Kreide aufgemalt. Station drei: die Tempo-Staffel." },
        { w: "*", t: function (m) { return "Sweetheart läuft zuerst. Dann " + team(m).map(function (w) { return { gs: "Gold Standard", cc: "Charming Churro", bb: "Biscoff", cn: "Choc Noir" }[w]; }).join(", dann ") + ". Der Stab muss im richtigen Moment übergeben werden."; } },
        { spiel: "staffel" },
        { w: "*", t: function (m) { var s = (m.spiel_staffel && m.spiel_staffel.sauber) || 0; return s >= 5 ? "Fast alle Wechsel waren perfekt! Das Publikum klatscht." : s >= 3 ? "Ein paar Wackler, aber das Team hält zusammen." : "Viele Wackler. Aber alle lachen dabei."; } },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Der Goldene Kochlöffel ---------- */
      t9: [
        { musik: "ruhig" },
        { ort: PLATZ, licht: "abend" },
        { leute: [{ wer: "dv", x: 360 }, { wer: "cn", x: 460, flip: true }, { wer: "cc", x: 570, flip: true }] },
        { wenn: function (m) { return m.weg === "fragen"; }, dann: [{ stelle: { id: "pokal", bild: "spiel/sh/ab/gs-pokal.webp", x: 680, h: 215 } }, { stelle: { wer: "bb", x: 250, b: 1 } }],
          sonst: [{ stelle: { wer: "gs", x: 680, flip: true } }] },
        { wenn: function (m) { return m.weg === "wechseln" || m.weg === "neu"; }, dann: [{ stelle: { wer: "bb", x: 250, b: 1 } }] },
        { wenn: function (m) { return !mitBB(m); }, dann: [{ stelle: { id: "bbzu", bild: KISTE, x: 760, h: 150 } }] },
        { sx: 150 },
        { w: "*", t: "Am Abend verteilt die Bürgermeisterin den Goldenen Kochlöffel." },
        { wenn: function (m) { return mitBB(m); }, dann: [
          { w: "*", t: function (m) { return m.weg === "fragen" ? "Team Gold gewinnt! Die verkehrte Murmelbahn hat alle verblüfft." : "Das Team von Sweetheart und Biscoff gewinnt! Die verkehrte Murmelbahn hat alle verblüfft."; } },
          { w: "gs", m: 0, t: function (m) { return m.weg === "fragen" ? "Weisst du was, Sweetheart? Ich hätte mich auch ohne Kochlöffel gefreut. Es war einfach schön zu viert." : "Gratuliere. Ehrlich. Ich habe Biscoff unterschätzt. Und ich glaube, nicht nur bei der Murmelbahn."; } },
          { w: "sh", p: "spricht", t: "Biscoff hätte auch mitmachen dürfen, wenn die Kugel nicht angekommen wäre." },
          { w: "bb", m: 1, t: "Das ist eigentlich das Schönste, was heute jemand gesagt hat." },
          { wert: "fairness", warum: "Sweetheart hat erlebt, dass jeder eine echte Chance verdient. Nicht weil er nützlich ist, sondern weil er dazugehört." },
          { wenn: function (m) { return m.weg === "fragen"; }, dann: [{ wert: "zivilcourage", warum: "Er hat vor allen nachgefragt, obwohl er Angst hatte, dass Gold Standard sauer wird." }] },
          { wenn: function (m) { return m.weg === "wechseln"; }, dann: [{ wert: "mut", warum: "Er hat das beste Team verlassen, um bei einem Freund zu sein, der allein war." }] },
          { wenn: function (m) { return m.weg === "neu"; }, dann: [{ wert: "verstaendnis", warum: "Er hat einen Weg gesucht, der für alle passt, statt einen Schuldigen." }] },
          { szene: "t9augen" }
        ], sonst: [
          { w: "*", t: "Team Gold wird Zweiter. Die Bahn von Dough Vinci und Choc Noir war noch ein bisschen schneller." },
          { w: "gs", m: 3, t: "Zweiter. Mit dem stärksten Team. Wie kann das sein?" },
          { w: "*", t: "Sweetheart dreht sich um. Die Kiste am Rand ist leer." },
          { weg: "bbzu" },
          { szene: "t9augen" }
        ] }
      ],
      t9augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Der gleiche Tag, vier Mal erlebt.",
          seiten: [
            ["gs", 0, "Ich wollte Biscoff nicht wehtun. Ich hatte einfach Angst, dass wir es nicht schaffen. Und ich wollte, dass meine Liste aufgeht."],
            ["bb", 3, "Alle denken immer, dass ich nichts richtig machen kann. Dabei hatte ich schon eine Idee. Am meisten hat wehgetan, dass keiner gefragt hat."],
            ["dv", 0, "Ich dachte, Biscoff findet es nicht schlimm. Er lacht doch sonst immer über alles."],
            ["sh", "besorgt", function (m) { return mitBB(m) ? "Ich habe gemerkt, dass etwas nicht stimmt. Es war schwer, etwas zu sagen. Aber jetzt bin ich froh." : "Ich habe gemerkt, dass etwas nicht stimmt. Aber ich wollte nicht der Einzige sein, der etwas sagt."; }]
          ],
          schluss: "Jeder hatte seine Gründe. Verstehen, warum jemand etwas getan hat, heisst aber nicht, dass es in Ordnung war, Biscoff draussen zu lassen."
        } },
        { wenn: function (m) { return mitBB(m); }, dann: [{ szene: "t10" }], sonst: [{ szene: "t9suche" }] }
      ],
      /* nobody knows where Biscoff went: search the town in the evening */
      t9suche: [
        { musik: "traurig" }, { licht: "abend" },
        { stadt: {
          ziel: "Wo ist Biscoff? Frag die anderen in der Stadt.",
          start: [628, 1000],
          punkte: [
            { id: "t9suchecc", wer: "cc", at: [868, 748], flip: true, name: "Charming Churro fragen", t: [
              { w: "cc", m: 3, t: "Biscoff? Er ist ganz leise weggegangen, Richtung Fluss. Ich wollte ihm nachgehen. Aber ich wusste nicht, was ich sagen soll." },
              { setze: { tipp_fluss: true } }
            ] },
            { id: "t9suchecn", wer: "cn", at: [560, 432], flip: true, name: "Choc Noir fragen", t: [
              { w: "cn", m: 0, t: "Spur gesichert: Kaffeeflecken. Am Ufer entlang bis zum Schild «Bootshaus»." },
              { w: "cn", m: 3, t: "Sweetheart … wenn du ihn findest: Sag ihm, dass ich es nicht lustig fand. Das mit der Kiste." },
              { setze: { tipp_fluss: true } }
            ] },
            { id: "t9suchegs", wer: "gs", at: [690, 1010], name: "Gold Standard fragen", t: [
              { w: "gs", m: 3, t: "Ich weiss nicht, wo er ist. Ich habe den ganzen Tag nur an meine Liste gedacht." },
              { w: "gs", m: 3, t: "Weisst du, was komisch ist? Der zweite Platz stört mich gar nicht so sehr. Etwas anderes stört mich mehr." }
            ] },
            { id: "t9sucheboot", platz: "bootshaus", name: "zum Bootshaus gehen", ziel: true, wenn: function (m) { return m.tipp_fluss; }, t: [{ szene: "t9boot" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9boot: [
        { musik: "ruhig" },
        { ort: BOOTSHAUS, licht: "abend" },
        { leute: [{ id: "bbzu", bild: KISTE, x: 560, h: 170 }] }, { sx: 330 },
        { w: "*", t: "Am Bootshaus sitzt Biscoff auf einer Kiste und schaut aufs Wasser." },
        { w: "bb", m: 3, t: "Oh, hallo. Gratuliere zum zweiten Platz. Wirklich." },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Es tut mir leid. Ich hätte heute Morgen etwas sagen sollen.»", tun: [
            { w: "sh", p: "ab/sh-beschaemt", t: function (m) { return m.weg === "still" ? "Ich habe gar nichts gesagt. Ich hatte Angst. Das war nicht fair dir gegenüber." : "Ich wollte unbedingt gewinnen. Dafür habe ich dich draussen gelassen. Das war nicht fair."; } },
            { w: "bb", m: 0, t: "… Danke, dass du das sagst. Es tut trotzdem noch ein bisschen weh." },
            { w: "sh", p: "hoert-zu", t: "Das verstehe ich. Darf ich mir deine Murmelbahn ansehen? Die ganze?" },
            { w: "bb", m: 2, t: "Du willst sie wirklich sehen?" },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "t10" }
          ] },
          { t: "«Komm, wir bauen deine verkehrte Murmelbahn. Jetzt gleich!»", tun: [
            { w: "bb", m: 2, t: "Jetzt? Das Turnier ist doch vorbei." },
            { w: "sh", p: "spricht", t: "Für einen Löffel schon. Aber nicht für eine gute Idee. Und nicht für uns zwei." },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "t10" }
          ] },
          { t: "Sich einfach still neben ihn setzen.", tun: [
            { pose: "ab/sh-sitzt-neben" }, { weg: "bbzu" },
            { w: "*", t: "Sweetheart setzt sich neben Biscoff. Eine Weile sagt keiner etwas. Das Wasser gluckst." },
            { w: "bb", m: 0, t: "… Weisst du, das hilft schon ein bisschen." },
            { w: "sh", p: "entschuldigt", t: "Ich hätte heute Morgen etwas sagen sollen. Nächstes Mal frage ich dich zuerst." },
            { pose: null }, { stelle: { id: "bbzu", bild: KISTE, x: 560, h: 170 } },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "t10" }
          ] },
          { t: "«Nächstes Mal bist du sicher dabei.» Und schnell weitergehen.", tun: [
            { w: "bb", m: 0, t: "Ja. Nächstes Mal. Sicher." },
            { w: "*", t: "Auf dem Heimweg fühlt sich Sweethearts Herz schwer an. Er bleibt stehen. Dann dreht er um." },
            { w: "sh", p: "ab/sh-beschaemt", t: "Biscoff, warte. Das war gerade zu einfach. Es tut mir leid, dass ich dich heute allein gelassen habe." },
            { w: "bb", m: 2, t: "Du bist zurückgekommen. Das … hat noch nie jemand gemacht." },
            { setze: { repariert: true, spaet: true } }, { merke: { draussen_repariert: true } },
            { szene: "t10" }
          ] }
        ] }
      ],

      /* ---------- Teil 10: Eine Bahn, die verkehrt herum denkt ---------- */
      t10: [
        { musik: "nacht" }, { licht: "nacht" },
        { folgen: function (m) { return mitBB(m) ? team(m) : ["bb"]; } },
        { stadt: {
          ziel: function (m) { return mitBB(m) ? "Biscoff will euch noch etwas zeigen. In der Werkstatt." : "Geh mit Biscoff in die Werkstatt."; },
          start: [628, 1000],
          punkte: [
            { id: "t10werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [{ szene: "t10b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "nacht" },
        { ort: WERKSTATT, licht: "abend" },
        { leute: [{ wer: "bb", x: 430, b: 1, flip: true }] }, { sx: 250 },
        { w: "bb", m: 1, t: function (m) { return mitBB(m) ? "Ich habe heute Nacht etwas Grösseres vor: die ganze Bahn aus meinem Heft. Für den Festplatz. Für alle." : "Hier ist sie. Die ganze Bahn aus meinem Heft. Fast fertig. Drei Stücke fehlen noch."; } },
        { spiel: "bauen" },
        { leute: [{ id: "bahn", bild: "spiel/sh/ab/murmelbahn-tisch.webp", x: 560, h: 230 }, { wer: "bb", x: 400, b: 1, flip: true }] },
        { w: "*", t: "Die Kugel rollt nach rechts, dann nach unten, dann … ZURÜCK nach links. PLING!" },
        { w: "*", t: "Hinter ihnen klatscht jemand. Gold Standard steht in der Tür. Dann Charming Churro, Dough Vinci und Choc Noir." },
        { stelle: { wer: "gs", x: 690, flip: true } }, { stelle: { wer: "cc", x: 770, flip: true } },
        { wenn: function (m) { return !mitBB(m); }, dann: [
          { w: "gs", m: 3, t: "Biscoff … die ist besser als unsere. Ich hätte dich fragen sollen. Es tut mir leid." },
          { w: "bb", m: 1, t: "Nächstes Mal machen wir die Teams zusammen. Ohne Liste. Okay, mit einer kleinen Liste." },
          { wert: "verantwortung", warum: "Sweetheart hat zuerst geschwiegen. Dann ist er zu Biscoff gegangen und hat es wiedergutgemacht. Auch das ist Verantwortung." },
          { wert: "mitgefuehl", warum: "Er hat gesehen, wie es Biscoff hinter seinem fröhlichen Winken wirklich ging, und ist ihn suchen gegangen." }
        ], sonst: [
          { w: "gs", m: 1, t: "Die stellen wir morgen auf den Festplatz. Mit einem Schild: «Erfunden von Biscoff Break»." },
          { w: "bb", m: 1, t: "Und darunter klein: «Mit Hilfe von allen»." },
          { wert: "dankbarkeit", warum: "Sweetheart hat gemerkt, wie schön es ist, wenn einer, der fast draussen geblieben wäre, allen etwas schenkt." }
        ] },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "fest" },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "fragen") return "Heute hat Gold Standard Biscoff nicht ins Team genommen. Ich hatte Angst, aber ich habe nachgefragt, was Biscoff kann. Er hatte die beste Idee von allen. Aber das Wichtigste war: Er war dabei.";
            if (m.weg === "wechseln") return "Heute wollte niemand Biscoff im Team. Ich bin dann zu ihm gegangen. Gold Standard war zuerst sauer. Wir haben alle drei Stationen geschafft, und ich glaube, Gold hat etwas gemerkt.";
            if (m.weg === "neu") return "Heute habe ich vorgeschlagen, die Teams auszulosen. Ich war mit Biscoff und Choc Noir im Team. Ich wusste vorher nicht, wie gut wir zusammenpassen.";
            return (m.weg === "still" ? "Heute habe ich nichts gesagt, als Biscoff draussen bleiben musste. " : "Heute habe ich Gold Standard recht gegeben, weil ich gewinnen wollte. ") +
              "Wir wurden Zweite. Am Abend war Biscoff weg. Ich habe ihn beim Bootshaus gefunden. Dann haben wir seine verkehrte Murmelbahn gebaut, und am Ende haben alle geklatscht.";
          },
          auswahl: [
            "Jeder verdient eine Chance, nicht nur die Besten.",
            "Man kann gewinnen wollen und trotzdem fair sein.",
            "Schweigen ist auch eine Entscheidung.",
            "Fragen ist besser als glauben, dass man es schon weiss.",
            "Ein Fehler kann der Anfang von etwas Gutem sein."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
