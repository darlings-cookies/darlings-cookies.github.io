/* =====================================================================
   Sweethearts Abenteuer – Kapitel 19: «Auch ich bin wichtig»
   Self-respect · self-compassion · saying what one needs. Sweetheart wants
   to read his very first poem at the «Offene Bühne» in the theatre. But he
   says yes to everybody, until nothing is left of his own time and his own
   place on the stage. Ten parts, all over the town. The format of this
   file (teile, stadt, folgen …) is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.ichwichtig = "weggeben" | "sagen" | "plan" | "platzen" | "zeit"
     g.ichwichtig_buehne = true (Sweetheart read his poem on the stage;
                           every path gets there in the end)
   Refers to: g.entschuldigung_grenze (Kapitel 18) and, by title only, a
   finished adventure «Darf ich Nein sagen?» (another chapter).
   Herzenskompass: selbstachtung, ehrlichkeit, mut, geduld, dankbarkeit.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var THEATER = "spiel/sh/ort-theater.webp", BUEHNE = "spiel/cc/ort-festbuehne.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", FLUSS = "spiel/sh/ort-steg-fluss.webp";
  var ZIMMER = "spiel/sh/ort-zimmer.webp", ATELIER = "spiel/cn/ort-atelier.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  function gespielt(titel) {
    var D = AB.daten ? AB.daten() : null;
    return !!D && AB.liste.some(function (a) { return a.titel === titel && D.gespielt[a.id]; });
  }
  var GEDICHT = [
    "Mein Herz sagt oft und gerne Ja.",
    "Wenn jemand ruft, dann ist es da.",
    "Doch heute hat es leis gefragt:",
    "Wer hört mir zu, wenn ich was sag?",
    "Ein grosses Herz darf auch mal sagen:",
    "Ich hab auch Wünsche, Träume, Fragen.",
    "Und wer auch mal an sich selbst denkt,",
    "hat trotzdem allen viel geschenkt."
  ];
  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, mitte ? "center" : "left"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, mitte ? "center" : "left");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 1: Reime finden – Sweetheart finishes his poem ---------- */
  var REIME = [
    { anfang: GEDICHT[0], ohne: "Wenn jemand ruft, dann ist es …", wahl: ["da", "weg", "hier"], tipp: "Ja … und? Sag beide Wörter laut. Klingen sie gleich am Ende?" },
    { anfang: GEDICHT[2], ohne: "Wer hört mir zu, wenn ich was …", wahl: ["sag", "lach", "schweig"], tipp: "Gefragt … Welches Wort klingt fast gleich?" },
    { anfang: GEDICHT[4], ohne: "Ich hab auch Wünsche, Träume, …", wahl: ["Fragen", "Lieder", "Sorgen"], tipp: "Sagen … Was reimt sich auf sagen?" },
    { anfang: GEDICHT[6], ohne: "hat trotzdem allen viel …", wahl: ["geschenkt", "gegeben", "gezeigt"], tipp: "Denkt … schenkt? Hör genau hin." }
  ];
  var MISCH = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [1, 2, 0]];       // the order the three words are shown in
  var reime = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.paar = 0; t.sel = 0; t.falsch = 0; t.sagt = null; t.fertig = false; t.wackel = 0;
      api.hinweis("← → ein Reimwort wählen. Leertaste: einsetzen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 2) % 3;
      if (k === "right") t.sel = (t.sel + 1) % 3;
      if (k !== "space") return;
      var r = REIME[t.paar], wort = MISCH[t.paar][t.sel];
      if (wort === 0) {
        t.paar++; t.sel = 0; t.sagt = ["Das reimt sich!", "Schön!", "Genau so!", "Fertig!"][t.paar - 1];
        if (t.paar >= REIME.length) { t.fertig = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 2600); }
      } else { t.falsch++; t.sagt = r.tipp; t.wackel = performance.now(); }
    },
    tippen: function (api, x, y) {
      if (y < 440 || y > 520) return;
      var i = Math.max(0, Math.min(2, Math.floor((x - 218) / 165)));
      api.team.sel = i; reime.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 24, 500, 400, 14, "#FFFDF4", 4);
      c.strokeStyle = "rgba(90,160,200,0.35)"; c.lineWidth = 1;
      for (var l = 80; l < 410; l += 38) { c.beginPath(); c.moveTo(170, l + 14); c.lineTo(630, l + 14); c.stroke(); }
      api.text("Mein erstes Gedicht", 400, 52, 20, "#C5604F", true);
      for (var p = 0; p < REIME.length; p++) {
        var y = 92 + p * 80;
        if (p > t.paar) break;
        zeilen(api, REIME[p].anfang, 180, y, 440, 15);
        if (p < t.paar || t.fertig) zeilen(api, GEDICHT[p * 2 + 1], 180, y + 34, 440, 15);
        else {
          var dx = now - t.wackel < 400 ? Math.sin(now / 30) * 6 : 0;
          zeilen(api, REIME[p].ohne, 180 + dx, y + 34, 440, 15, "#8C4A6B");
        }
      }
      if (!t.fertig) {
        MISCH[t.paar].forEach(function (w, i) {
          var x = 300 + i * 165, an = t.sel === i;
          api.box(x - 72, 446, 144, 60, 14, an ? "#FFE9A8" : "#FFF6E1", an ? 5 : 3);
          api.text(REIME[t.paar].wahl[w], x, 476, 19, api.INK, true);
        });
      }
      api.sh("ab/sh-schreibt-feder", 74, 590, 128, false);
      if (t.sagt) { api.box(170, 528, 470, 56, 14, t.fertig ? "#E2F1D2" : "#FFF6E1", 3); zeilen(api, t.sagt, 405, 548, 440, 14, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.paar = REIME.length; t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };

  /* ---------- Teil 5: Die Leiter – hold Dough Vinci's ladder steady ---------- */
  var leiter = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.s = 0.2; t.v = 0; t.voll = 0; t.last = 0; t.boe = 0; t.boeBis = 0; t.ruf = null; t.fertig = false; t.zeile = 0; t.zeileT = 0;
      api.hinweis("← → halten die Leiter gerade. Wenn sie kippt, drück auf die andere Seite.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.v -= 0.42;
      if (k === "right") t.v += 0.42;
    },
    tippen: function (api, x) { leiter.taste(api, x < 400 ? "left" : "right"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      if (!t.fertig) {
        if (now > t.boeBis) { t.boe = (Math.random() - 0.5) * 1.4; t.boeBis = now + 900 + Math.random() * 900; }
        t.v += (t.s * 0.9 + t.boe) * dt; t.v *= 1 - 1.2 * dt; t.s += t.v * dt;
        if (Math.abs(t.s) > 0.9) { t.s = 0.9 * (t.s > 0 ? 1 : -1); t.v = -t.v * 0.3; if (!t.ruf || now - t.ruf.at > 1500) t.ruf = { text: ["Huiii!", "Hoppla!", "Festhalten!"][Math.floor(now / 1000) % 3], at: now }; t.voll = Math.max(0, t.voll - 6); }
        if (Math.abs(t.s) < 0.35) t.voll = Math.min(100, t.voll + dt * 7);
        if (t.voll >= 100) { t.fertig = true; t.ruf = { text: "Fertig gemalt! Danke, Kumpel!", at: now }; setTimeout(function () { api.fertig(true); }, 2000); }
      }
      api.raum(ATELIER, "tag");
      c.fillStyle = "rgba(255,246,225,0.3)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 60, 16, "#FFF6E1", 4);
      api.text("Die Leiter", 400, 34, 21, api.INK, true);
      api.text("Dough Vinci malt ganz oben. Halt die Leiter ruhig!", 400, 58, 14, api.INK);
      // the ladder, tilting around its feet
      var lb = api.bild("spiel/sh/ab/leiter-farbe.webp");
      c.save(); c.translate(430, 560); c.rotate(t.s * 0.32);
      if (api.ready(lb)) { var lh = 360, lw = lh * lb.naturalWidth / lb.naturalHeight; c.drawImage(lb, -lw / 2, -lh, lw, lh); }
      else { c.fillStyle = "#B9824E"; c.fillRect(-60, -360, 16, 360); c.fillRect(44, -360, 16, 360); }
      api.figur("dv", 1, 0, -300, 150, false);
      c.restore();
      api.sh(Math.abs(t.s) > 0.6 ? "ab/sh-erschrocken" : "steht", 300, 570, 120, false);
      // the meter
      api.box(40, 100, 40, 300, 12, "#FFFDF6", 3);
      c.fillStyle = "#8FB84E"; c.fillRect(44, 396 - 292 * t.voll / 100, 32, 292 * t.voll / 100);
      api.text("Bild", 60, 418, 12, api.INK);
      // Sweetheart tries to practise his poem meanwhile
      if (now - t.zeileT > 4200) { t.zeile = (t.zeile + 1) % GEDICHT.length; t.zeileT = now; }
      api.box(560, 110, 220, 90, 14, "rgba(255,246,225,0.92)", 2);
      api.text("Sweetheart murmelt:", 670, 128, 12, "#C5604F");
      zeilen(api, "«" + GEDICHT[t.zeile] + "»", 576, 154, 190, 12);
      if (t.ruf && now - t.ruf.at < 1500) { api.box(510, 250, 240, 50, 14, "#FFF1C2", 3); api.text(t.ruf.text, 630, 275, 17, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.voll = 100; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 6: Konfetti oder Suppe – Biscoff's machine ---------- */
  var DINGE = [
    { art: "konfetti" }, { art: "suppe" }, { art: "konfetti" }, { art: "socke" }, { art: "konfetti" }, { art: "konfetti" }, { art: "suppe" },
    { art: "konfetti" }, { art: "socke" }, { art: "konfetti" }, { art: "suppe" }, { art: "konfetti" }, { art: "konfetti" }
  ];
  var BAHN = [190, 400, 610];
  function dingMalen(c, art, x, y, ink, now) {
    if (art === "konfetti") {
      ["#F59AB5", "#F2B632", "#5AA0C8", "#8FB84E", "#C5604F"].forEach(function (f, i) {
        c.save(); c.translate(x + Math.cos(i * 1.3 + now / 300) * 18, y + Math.sin(i * 2.1) * 16); c.rotate(i + now / 400);
        c.fillStyle = f; c.fillRect(-7, -4, 14, 8); c.restore();
      });
    } else if (art === "suppe") {
      c.fillStyle = "#D9502F"; c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
      c.fillStyle = "#F2A08A"; c.beginPath(); c.arc(x - 7, y - 7, 6, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = "#6E9BD0"; c.beginPath(); c.moveTo(x - 12, y - 24); c.lineTo(x + 6, y - 24); c.lineTo(x + 6, y + 6); c.lineTo(x + 22, y + 12); c.lineTo(x + 18, y + 24); c.lineTo(x - 12, y + 18); c.closePath(); c.fill();
      c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
    }
  }
  var maschine = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.bahn = 1; t.i = 0; t.ding = null; t.pause = 0; t.last = 0; t.konfetti = 0; t.suppe = 0; t.ruf = null; t.fertig = false;
      api.hinweis("← → Sweetheart bewegen. Fang das Konfetti! Der Suppe weichst du aus.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (k === "left") t.bahn = Math.max(0, t.bahn - 1);
      if (k === "right") t.bahn = Math.min(2, t.bahn + 1);
    },
    tippen: function (api, x) { var t = api.team; t.bahn = x < 295 ? 0 : x < 505 ? 1 : 2; },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      api.raum(WERKSTATT, "abend");
      c.fillStyle = "rgba(58,29,18,0.3)"; c.fillRect(0, 0, api.W, api.H);
      var mb = api.bild("spiel/bb/maschine.webp");
      if (api.ready(mb)) { var mh = 150, mw = mh * mb.naturalWidth / mb.naturalHeight; c.drawImage(mb, 400 - mw / 2, 76, mw, mh); }
      api.box(20, 14, 300, 56, 14, "#FFF6E1", 3);
      api.text("Konfetti oder Suppe?", 170, 34, 18, api.INK, true);
      api.text("Konfetti: " + t.konfetti + " von 8", 170, 56, 14, api.INK);
      if (!t.fertig && t.pause <= now) {
        if (!t.ding) { var d = DINGE[t.i % DINGE.length]; t.ding = { art: d.art, bahn: [1, 0, 2, 2, 0, 1, 0, 2, 1][t.i % 9], y: 220 }; t.i++; }
        var g = t.ding; g.y += (150 + t.konfetti * 10) * dt;
        dingMalen(c, g.art, BAHN[g.bahn], g.y, api.INK, now);
        if (g.y >= 470) {
          if (g.bahn === t.bahn) {
            if (g.art === "konfetti") { t.konfetti++; t.ruf = { text: ["Juhu!", "Bunt!", "Gefangen!", "Konfetti!"][t.konfetti % 4], at: now }; }
            else if (g.art === "suppe") { t.suppe++; t.ruf = { text: "Igitt! Tomatensuppe!", at: now }; }
            else t.ruf = { text: "Eine Socke? Biscoff!", at: now };
          }
          t.ding = null; t.pause = now + 350;
          if (t.konfetti >= 8) { t.fertig = true; t.ruf = { text: "Die Maschine läuft! Fast ohne Suppe!", at: now }; setTimeout(function () { api.fertig({ suppe: t.suppe }); }, 2000); }
        }
      }
      BAHN.forEach(function (x, i) { c.fillStyle = i === t.bahn ? "rgba(242,182,50,0.3)" : "rgba(255,246,225,0.08)"; c.fillRect(x - 90, 450, 180, 130); });
      api.sh("traegt", BAHN[t.bahn], 572, 110, false);
      if (t.suppe) { c.fillStyle = "rgba(217,80,47,0.7)"; for (var s = 0; s < Math.min(t.suppe, 4); s++) { c.beginPath(); c.arc(BAHN[t.bahn] - 20 + s * 14, 500 - (s % 2) * 12, 6, 0, Math.PI * 2); c.fill(); } }
      api.kopf("bb", t.fertig ? 1 : 2, 720, 590, 90);
      if (t.ruf && now - t.ruf.at < 1300) { api.box(470, 250, 300, 50, 14, "#FFF1C2", 3); api.text(t.ruf.text, 620, 275, 16, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.konfetti = 8; t.fertig = true; setTimeout(function () { api.fertig({ suppe: 0 }); }, 300); }
  };

  /* ---------- Teil 9: the programme of the open stage ---------- */
  var NUMMERN = {
    gs: { name: "Hallo!", wer: "Gold Standard", n: 1, farbe: "#E3A94E" },
    dv: { name: "Live-Malen", wer: "Dough Vinci", n: 3, farbe: "#8FA24B" },
    cc: { name: "Tanz", wer: "Churro", n: 3, farbe: "#F2B632" },
    bb: { name: "Maschine", wer: "Biscoff", n: 2, farbe: "#D9903A" },
    cn: { name: "Trick", wer: "Choc Noir", n: 1, farbe: "#7A5646" },
    sh: { name: "Gedicht", wer: "Sweetheart", n: 2, farbe: "#F28A3C" }
  };
  var WUENSCHE = [
    { wer: "bb", t: "Ich brauche die Pause zum Aufbauen. Also gleich nach der Pause!", ok: function (r) { return r[1][0] === "bb"; } },
    { wer: "dv", t: "Ich male vor der Pause. Dann kann es trocknen.", ok: function (r) { return r[0].indexOf("dv") >= 0; } },
    { wer: "cc", t: "Nicht direkt nach Dough Vinci. Da ist der Boden voller Farbe!", ok: function (r) { return [0, 1].every(function (z) { var i = r[z].indexOf("cc"); return i <= 0 || r[z][i - 1] !== "dv"; }); } },
    { wer: "cn", t: "Nicht ganz am Schluss. Da sind alle schon müde.", ok: function (r) { return r[1][r[1].length - 1] !== "cn"; } },
    { wer: "sh", t: "Mein Gedicht hat auch einen Platz.", ok: function (r) { return r[0].indexOf("sh") >= 0 || r[1].indexOf("sh") >= 0; } }
  ];
  var ZX = 250, ZW = 66, ZY = [128, 222], TRAY_Y = 336, PLATZ = 6;
  function belegt(row) { return row.reduce(function (s, id) { return s + NUMMERN[id].n; }, 0); }
  function trayX(t) {
    var xs = [], x = 60;
    t.tray.forEach(function (id) { xs.push(x); x += NUMMERN[id].n * 56 + 14; });
    return xs;
  }
  function pruefe(api) {
    var t = api.team;
    if (t.tray.length || t.hand) return;
    if (WUENSCHE.every(function (w) { return w.ok(t.rows); })) {
      t.fertig = true;
      setTimeout(function () { api.fertig(true); }, 2200);
    } else api.hinweis("Alles verteilt. Aber noch nicht alle Wünsche passen. Schau, wo ein ✗ steht.");
  }
  var programm = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.rows = [["gs"], []]; t.tray = ["cc", "dv", "bb", "cn", "sh"]; t.hand = null; t.area = 2; t.sel = 0; t.fertig = false;
      api.hinweis("← → wählen, Leertaste: nehmen. ↑ ↓ zur Reihe, Leertaste: hinlegen. Eine Nummer in der Reihe: Leertaste nimmt sie wieder weg.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") { t.area = Math.max(0, t.area - 1); t.sel = 0; return; }
      if (k === "down") { t.area = Math.min(2, t.area + 1); t.sel = 0; return; }
      var len = t.area === 2 ? t.tray.length : t.rows[t.area].length;
      if (k === "left" && len) t.sel = (t.sel + len - 1) % len;
      if (k === "right" && len) t.sel = (t.sel + 1) % len;
      if (k !== "space") return;
      if (t.area === 2) {
        if (t.hand) { t.tray.push(t.hand); t.hand = null; return; }
        if (!t.tray.length) return;
        t.hand = t.tray.splice(Math.min(t.sel, t.tray.length - 1), 1)[0]; t.sel = 0; t.area = 0;
        return;
      }
      var row = t.rows[t.area];
      if (t.hand) {
        if (belegt(row) + NUMMERN[t.hand].n > PLATZ) { api.hinweis("Das passt hier nicht mehr hinein. Nimm eine andere Reihe oder mach Platz."); return; }
        row.push(t.hand); t.hand = null; t.area = 2; t.sel = 0; pruefe(api);
      } else if (row.length) {
        var i = Math.min(t.sel, row.length - 1);
        if (row[i] === "gs") { api.hinweis("Gold Standard begrüsst immer zuerst. Das ist sein Plan."); return; }
        t.tray.push(row.splice(i, 1)[0]); t.sel = 0;
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      if (y >= TRAY_Y && y <= TRAY_Y + 60) {
        var xs = trayX(t);
        for (var i = 0; i < xs.length; i++) if (x >= xs[i] && x <= xs[i] + NUMMERN[t.tray[i]].n * 56) { if (t.hand) { t.tray.push(t.hand); t.hand = null; } t.area = 2; t.sel = i; programm.taste(api, "space"); return; }
        return;
      }
      for (var z = 0; z < 2; z++) {
        if (y >= ZY[z] && y <= ZY[z] + 64) {
          t.area = z;
          if (!t.hand) {
            var cx = ZX, row = t.rows[z];
            for (var j = 0; j < row.length; j++) { var w = NUMMERN[row[j]].n * ZW; if (x >= cx && x <= cx + w) { t.sel = j; programm.taste(api, "space"); return; } cx += w; }
          } else programm.taste(api, "space");
          return;
        }
      }
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(THEATER, "tag");
      c.fillStyle = "rgba(255,246,225,0.66)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 12, 580, 58, 16, "#FFF6E1", 4);
      api.text("Das Programm der Offenen Bühne", 400, 32, 20, api.INK, true);
      api.text("Ein Kästchen sind fünf Minuten. Alle sollen Platz haben.", 400, 56, 14, api.INK);
      ["Vor der Pause", "Nach der Pause"].forEach(function (lab, z) {
        var y = ZY[z], an = t.area === z;
        api.text(lab, 160, y + 32, 15, api.INK);
        api.box(ZX - 6, y - 6, PLATZ * ZW + 12, 76, 12, an ? "#FFF1C2" : "#F3EBDD", an ? 4 : 2);
        for (var k = 0; k < PLATZ; k++) { c.strokeStyle = "rgba(58,29,18,0.2)"; c.lineWidth = 1; c.strokeRect(ZX + k * ZW, y, ZW, 64); }
        var x = ZX;
        t.rows[z].forEach(function (id, i) {
          var nr = NUMMERN[id], w = nr.n * ZW;
          api.box(x + 2, y + 2, w - 4, 60, 10, nr.farbe, an && i === t.sel && !t.hand ? 5 : 2);
          if (id !== "sh") api.kopf(id, 1, x + 26, y + 58, 50); else api.sh("herz", x + 26, y + 60, 50, false);
          if (w > ZW) api.text(nr.name, x + w / 2 + 22, y + 32, 14, id === "cn" ? "#FFF6E1" : api.INK);
          x += w;
        });
      });
      api.text("– Pause –", ZX + PLATZ * ZW / 2, ZY[0] + 79, 13, "#C5604F");
      api.box(30, TRAY_Y - 10, 740, 80, 14, t.area === 2 ? "#FFF1C2" : "#FFFDF6", t.area === 2 ? 4 : 2);
      var xs = trayX(t);
      if (!t.tray.length) api.text(t.hand ? "" : "Alle Nummern sind im Programm.", 400, TRAY_Y + 30, 15, api.INK);
      t.tray.forEach(function (id, i) {
        var nr = NUMMERN[id], w = nr.n * 56;
        api.box(xs[i], TRAY_Y, w, 60, 10, nr.farbe, t.area === 2 && i === t.sel ? 5 : 2);
        api.text(nr.name, xs[i] + w / 2, TRAY_Y + 22, w > 60 ? 13 : 10, id === "cn" ? "#FFF6E1" : api.INK);
        api.text(nr.n * 5 + " Min.", xs[i] + w / 2, TRAY_Y + 42, 11, id === "cn" ? "#FFF6E1" : api.INK);
      });
      if (t.hand) {
        var h = NUMMERN[t.hand];
        api.box(560, 78, 220, 40, 12, h.farbe, 4);
        api.text("In der Hand: " + h.name, 670, 98, 14, t.hand === "cn" ? "#FFF6E1" : api.INK);
      }
      WUENSCHE.forEach(function (wu, i) {
        var x = i < 3 ? 30 : 410, y = 430 + (i % 3) * 54, offenN = t.tray.length > 0 || !!t.hand;
        var drin = t.rows[0].indexOf(wu.wer) >= 0 || t.rows[1].indexOf(wu.wer) >= 0, ok = wu.ok(t.rows) && (drin || !offenN);
        api.box(x, y, 360, 48, 10, ok ? "#E2F1D2" : offenN ? "#FFFDF6" : "#FBD6CF", 2);
        if (wu.wer === "sh") api.sh("steht", x + 24, y + 46, 40, false); else api.kopf(wu.wer, ok ? 1 : 0, x + 24, y + 46, 42);
        zeilen(api, wu.t, x + 50, y + 16, 270, 12);
        api.text(ok ? "✓" : offenN ? "…" : "✗", x + 340, y + 24, 20, ok ? "#3D7A2A" : "#C5604F");
      });
      if (t.fertig) { api.box(250, 296, 300, 32, 12, "#8FB84E", 3); api.text("Alle haben Platz. Auch Sweetheart!", 400, 312, 15, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.rows = [["gs", "dv", "sh"], ["bb", "cn", "cc"]]; t.tray = []; t.hand = null; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 10: a painted moment (Sweetheart on the stage) ---------- */
  var gedichtBild = {
    pfeile: false,
    start: function (api) { api.team.t0 = performance.now(); api.hinweis("Leertaste: weiter."); },
    taste: function (api, k) { if (k === "space" && performance.now() - api.team.t0 > 700) api.fertig(true); },
    tippen: function (api) { gedichtBild.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, img = api.bild("spiel/sh/ab/bild-gedicht.webp");
      api.raum(BUEHNE, "abend");
      c.fillStyle = "rgba(20,12,24,0.6)"; c.fillRect(0, 0, api.W, api.H);
      var a = Math.min(1, (now - t.t0) / 600);
      c.globalAlpha = a;
      if (api.ready(img)) { var h = 450, w = h * img.naturalWidth / img.naturalHeight; api.box(400 - w / 2 - 10, 24, w + 20, h + 20, 16, "#FFF6E1", 4); c.drawImage(img, 400 - w / 2, 34, w, h); }
      c.globalAlpha = 1;
      api.box(130, 512, 540, 72, 14, "#FFF6E1", 3);
      zeilen(api, "«" + GEDICHT[6] + " " + GEDICHT[7] + "»", 400, 534, 500, 15, api.INK, true);
    },
    auto: function (api) { setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE = [
    { wer: "gs", x: 250, b: 0 }, { wer: "dv", x: 380, b: 3 },
    { wer: "bb", x: 520, b: 0 }, { wer: "cc", x: 660, b: 1, flip: true }
  ];

  AB.add({
    id: "wichtig", nr: 19, titel: "Auch ich bin wichtig",
    thema: "Selbstachtung · Ehrlichkeit · Mut",
    frage: "Darf ich auch an mich denken, wenn alle etwas von mir wollen?",
    bild: THEATER, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Am Freitag ist im Theater die Offene Bühne. Sweetheart will zum ersten Mal sein eigenes Gedicht vorlesen. Doch alle seine Freunde brauchen ihn. Und Sweetheart sagt zu allen Ja.",
    start: "t1",
    teile: [
      { titel: "Mein erstes Gedicht", zeit: "Montagmorgen", szene: "t1", text: "Sweetheart hat etwas geschrieben. Noch niemand weiss davon." },
      { titel: "Die Offene Bühne", zeit: "Montag", szene: "t2", text: "Am Theater hängt ein Plakat. Jede und jeder darf etwas zeigen." },
      { titel: "Ja, ja, ja", zeit: "Montagmittag", szene: "t3", text: "Alle Freunde brauchen Hilfe. Und alle fragen Sweetheart." },
      { titel: "Wo bin ich auf der Liste?", zeit: "Montagabend", szene: "t4", text: "Sweetheart schreibt auf, was er alles versprochen hat." },
      { titel: "Die Leiter", zeit: "Donnerstagnachmittag", szene: "t5", text: "Dough Vinci malt ganz oben. Sweetheart hält die Leiter." },
      { titel: "Konfetti oder Suppe", zeit: "Donnerstagabend", szene: "t6", text: "Biscoffs Maschine muss noch einmal probelaufen." },
      { titel: "Der ganze Platz", zeit: "Freitagmorgen", szene: "t7", text: "Churro hat noch eine Bitte. Eine grosse." },
      { titel: "Ehrlich sein", zeit: "Freitagmittag", szene: "t8", text: "Manche Wahrheit kommt laut heraus, manche leise, manche zu spät. Aber sie kommt." },
      { titel: "Ein Plan mit mir drin", zeit: "Freitagnachmittag", szene: "t9", text: "Ein neues Programm. Diesmal fragen alle zuerst Sweetheart." },
      { titel: "Die Offene Bühne", zeit: "Freitagabend", szene: "t10", text: "Das Theater ist voll. Gleich ist Sweetheart dran." }
    ],
    /* test paths: the evening choice in Teil 4, the answer to Churro in Teil 7, the talk at the dress rehearsal (path 0), the self-talk on stage */
    auto: { "0": [0, 0, 0, 1], "1": [1, 1, 1], "2": [2, 2, 0], "3": [0, 3, 2], "4": [1, 4, 1] },
    spiele: { reime: reime, leiter: leiter, maschine: maschine, programm: programm, gedichtbild: gedichtBild },
    szenen: {

      /* ---------- Teil 1: Mein erstes Gedicht ---------- */
      t1: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 330 }, { pose: "ab/sh-schreibt-feder" },
        { w: "*", t: "Montagmorgen, ganz früh. Sweetheart sitzt mit einer Feder am Tisch. Vor ihm liegt ein Heft. Darin: sein allererstes Gedicht." },
        { w: "sh", p: "ab/sh-schreibt-feder", t: "Es ist fast fertig. Nur die Reime fehlen noch. Reime sind schwer. Sie müssen klingen wie ein Herz, das hüpft." },
        { spiel: "reime" },
        { pose: null },
        { w: "sh", p: "ab/sh-geruehrt", t: "Fertig! Mein erstes Gedicht. Ich habe es noch niemandem gezeigt." },
        { erkunden: {
          ziel: "Schau dich in deinem Zimmer um.",
          punkte: [
            { id: "t1heft", x: 330, name: "das Gedicht nochmal lesen", t: [
              { w: "*", t: function () { return GEDICHT.slice(0, 4).join(" "); } },
              { w: "*", t: function () { return GEDICHT.slice(4).join(" "); } },
              { w: "sh", p: "herz", t: "Ob das jemand hören will?" }
            ] },
            { id: "t1fenster", x: 600, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Draussen klebt jemand ein buntes Plakat an die Theatertür. Von hier kann Sweetheart nur zwei Wörter lesen: «OFFENE BÜHNE»." },
              { w: "sh", p: "denkt", t: "Offene Bühne? Was ist das wohl?" },
              { setze: { plakat_gesehen: true } }
            ] },
            { id: "t1spiegel", x: 150, name: "in den Spiegel schauen", t: [
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "(leise) «Mein Herz sagt oft und gerne Ja …» Hm. Mit Verbeugung? Ohne Verbeugung?" },
              { w: "sh", p: "erroetet", t: "Schon das Üben vor dem Spiegel macht mein Herz ganz schnell." }
            ] }
          ],
          fertig: function (m) { return m._v_t1heft && m._v_t1fenster ? [{ szene: "t2" }] : null; }
        } }
      ],

      /* ---------- Teil 2: Die Offene Bühne ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Lies das Plakat beim Theater. Dann geh hinein.",
          start: [640, 1190],
          punkte: [
            { id: "t2cn", wer: "cn", at: [450, 820], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Du hältst dein Heft fest wie ein Beweisstück. Was steht drin?" },
              { w: "sh", p: "erroetet", t: "Nichts! Also … etwas. Aber noch geheim." },
              { w: "cn", m: 1, t: "Ein Geheimnis in einem Heft. Mein Lieblingsfall. Ich warte, bis du es selbst erzählst." }
            ] },
            { id: "t2bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Hast du das Plakat gesehen? Ich zeige meine Maschine! Sie macht Konfetti. Meistens." },
              { w: "bb", m: 2, t: "Und du? Was zeigst du?" },
              { w: "sh", p: "erroetet", t: "Vielleicht … etwas Kleines." }
            ] },
            { id: "t2plakat", bild: "spiel/sh/ab/laterne-plakat.webp", at: [830, 800], h: 120, name: "das Plakat lesen", t: [
              { w: "*", t: "«OFFENE BÜHNE am Freitag im Theater! Jede und jeder darf etwas zeigen: tanzen, malen, zaubern, vorlesen. Anmeldung bei Gold Standard.»" },
              { w: "sh", p: "jubelt", t: "Vorlesen! Ich könnte mein Gedicht vorlesen!" },
              { setze: { plakat: true } }
            ] },
            { id: "t2theater", ort: "theater", name: "ins Theater gehen", ziel: true, wenn: function (m) { return m.plakat; }, t: [
              { ort: THEATER, licht: "tag" }, { leute: [{ wer: "gs", x: 480, b: 0, flip: true }, { wer: "cc", x: 640, b: 1, flip: true }] }, { sx: 200 },
              { w: "gs", m: 1, t: "Sweetheart! Willst du dich anmelden? Ich habe eine Liste. Natürlich." },
              { w: "sh", p: "herz", t: "Ja. Ich … ich möchte ein Gedicht vorlesen. Mein eigenes. Zehn Minuten." },
              { w: "gs", m: 2, t: "Ein Gedicht! Eingetragen: «Sweetheart, Gedicht, zehn Minuten». In Schönschrift." },
              { w: "cc", m: 3, t: "Oh, Darling, du bist auch dabei? Weisst du, mein Tanz ist zu kurz geworden. Darf ich zwei Minuten von deinem Platz haben? Nur zwei!" },
              { w: "sh", p: "spricht", t: "Ähm. Ja, klar." },
              { w: "cc", m: 1, t: "Du bist ein Schatz!" },
              { setze: { ja_cc: true } },
              { szene: "t3" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Ja, ja, ja ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { var n = [m.ja_dv, m.ja_bb, m.ja_gs].filter(Boolean).length; return n >= 3 ? "Puh. Geh nach Hause." : "Auf dem Heimweg warten noch drei Freunde auf Sweetheart."; },
          start: [935, 740],
          punkte: [
            { id: "t3dv", wer: "dv", at: [300, 728], name: "zu Dough Vinci", t: [
              { w: "dv", m: 0, t: "Sweetheart! Ich male am Freitag live. Riesig. Ich brauche jemanden, der am Donnerstag meine Leiter hält. Den ganzen Nachmittag. Du, natürlich!" },
              { w: "sh", p: "verwirrt", t: "Am Donnerstag wollte ich eigentlich mein Gedicht üben … Aber ja. Klar." },
              { setze: { ja_dv: true } }
            ] },
            { id: "t3bb", wer: "bb", at: [880, 1190], b: 2, flip: true, name: "zu Biscoff", t: [
              { w: "bb", m: 2, t: "Meine Maschine muss noch einmal probelaufen. Donnerstagabend. Hilfst du mir? Sie spuckt manchmal Konfetti. Oder Suppe." },
              { w: "sh", p: "spricht", t: "Ja … ich komme." },
              { setze: { ja_bb: true } }
            ] },
            { id: "t3gs", wer: "gs", at: [1080, 425], flip: true, name: "zu Gold Standard", t: [
              { w: "gs", m: 1, t: "Sweetheart! Laut meinem Plan fehlt noch jemand an der Garderobe. Am Freitag, während der Show. Du wärst perfekt." },
              { w: "sh", p: "besorgt", t: "Während der Show? Da bin ich doch … Ja. Okay." },
              { setze: { ja_gs: true } }
            ] },
            { id: "t3cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: function (m) { var n = [m.ja_dv, m.ja_bb, m.ja_gs, m.ja_cc].filter(Boolean).length; return "Ich habe dich beobachtet. Beruflich. Du hast heute " + n + " Mal Ja gesagt."; } },
              { w: "cn", m: 2, t: "Ich will nichts von dir. Ich frage nur: Und was machst du eigentlich für dich?" },
              { w: "sh", p: "erroetet", t: "Für mich? … Nichts. Das ist schon okay." },
              { w: "cn", m: 0, t: "Hm. Notiert." }
            ] },
            { id: "t3heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.ja_dv && m.ja_bb && m.ja_gs; }, t: [{ szene: "t4" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Wo bin ich auf der Liste? ---------- */
      t4: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 330 }, { pose: "ab/sh-schreibt-tisch" },
        { w: "*", t: "Am Abend schreibt Sweetheart in sein Heft, was er alles versprochen hat." },
        { w: "*", t: "Donnerstag Nachmittag: Leiter halten. Donnerstagabend: Maschine. Freitag: Garderobe. Mein Platz: zwei Minuten an Churro." },
        { w: "*", t: "Und ganz unten, klein: «Gedicht üben.» Dafür ist eigentlich keine Zeit mehr." },
        { pose: null },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Wo bin eigentlich ich auf dieser Liste?" },
        { frage: "Was macht Sweetheart heute Abend?", wahl: [
          { t: "Bis ganz spät üben. Irgendwie muss es ja gehen.", tun: [
            { w: "*", t: "Sweetheart übt, bis ihm die Augen zufallen. Um Mitternacht liegt er mit dem Heft auf der Nase im Bett." },
            { setze: { muede: true } }
          ] },
          { t: "Schlafen gehen. Morgen ist auch noch ein Tag.", tun: [
            { w: "*", t: "Sweetheart legt das Heft weg. Aber im Bett denkt er noch lange an die Liste." }
          ] },
          { t: "Das Gedicht unters Kissen legen. Vielleicht wirkt es so.", tun: [
            { w: "*", t: "Sweetheart schiebt das Heft unters Kissen. Wissenschaftlich ist das nicht. Aber es fühlt sich ein bisschen besser an." }
          ] }
        ] },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Die Leiter ---------- */
      t5: [
        { musik: "froh" },
        { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: function (m) { return "Donnerstagnachmittag. " + (m.muede ? "Sweetheart gähnt. " : "") + "Dough Vinci hat eine riesige Leinwand aufgestellt. Und eine Leiter, die schon ziemlich alt aussieht."; } },
        { w: "dv", m: 1, t: "Ich male ganz oben die Sonne. Du hältst unten. Und keine Sorge: Ich wackle nur, wenn ich inspiriert bin." },
        { w: "sh", p: "spricht", t: "Und … wann bist du inspiriert?" },
        { w: "dv", m: 1, t: "Immer!" },
        { spiel: "leiter" },
        { w: "dv", m: 1, t: "Fertig! Die Sonne ist ein Meisterwerk. Du bist der beste Leiterhalter der Stadt!" },
        { w: "dv", m: 0, t: "Was hast du da eigentlich die ganze Zeit gemurmelt? Klang wie ein Lied." },
        { w: "sh", p: "erroetet", t: "Ach … nichts Wichtiges." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "(Doch. Es war wichtig. Warum sage ich das nicht?)" },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Konfetti oder Suppe ---------- */
      t6: [
        { musik: "froh" },
        { licht: "abend" },
        { stadt: {
          ziel: "Biscoff wartet in der Werkstatt. Seine Maschine soll probelaufen.",
          start: [405, 740],
          punkte: [
            { id: "t6cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling! Ich habe geprobt. Mit deinen zwei Minuten wird mein Tanz gut. Aber noch nicht PERFEKT." },
              { w: "cc", m: 0, t: "Ich hätte da noch eine kleine Idee. Ich sag sie dir morgen früh!" },
              { w: "sh", p: "besorgt", t: "(Noch eine Idee? Oh nein.)" }
            ] },
            { id: "t6werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [
              { ort: WERKSTATT, licht: "abend" }, { leute: [{ wer: "bb", x: 600, b: 1, flip: true }] }, { sx: 260 },
              { w: "bb", m: 1, t: "Da bist du! Ich habe die Maschine verbessert. Jetzt spuckt sie zuerst Konfetti und erst danach Suppe. Glaube ich." },
              { w: "bb", m: 2, t: "Du fängst das Konfetti auf. Der Suppe weichst du aus. Bereit?" },
              { spiel: "maschine" },
              { w: "*", t: function (m) { var s = (m.spiel_maschine && m.spiel_maschine.suppe) || 0; return s ? "Die Maschine läuft. Sweetheart hat " + s + " Spritzer Tomatensuppe auf dem Kopf. Biscoff findet, das steht ihm." : "Die Maschine läuft! Und Sweetheart hat keinen einzigen Suppenspritzer abbekommen."; } },
              { pose: "sitzt" },
              { w: "*", t: "Sweetheart setzt sich auf eine Kiste. Er ist so müde, dass sogar seine Gedanken langsam gehen." },
              { w: "bb", m: 3, t: "Du siehst aus wie meine Tasse am Abend. Leer. Alles gut?" },
              { w: "sh", p: "sitzt", t: "Ja, klar. Alles gut." },
              { pose: null },
              { w: "bb", m: 3, t: "Hm. Das hast du heute schon oft gesagt." },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: Der ganze Platz ---------- */
      t7: [
        { musik: "spannend" },
        { ort: BACKSTAGE, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "sitzt" },
        { w: "*", t: "Freitagmorgen. Hinter der Bühne sitzt Sweetheart auf einer Bank. Heute Abend ist die Offene Bühne." },
        { inneres: {
          frage: "Alle brauchen Sweetheart. Und Sweetheart?",
          gedanken: [
            { name: "Freude am Helfen", farbe: "#E08A4A", t: "Ich helfe gern. Es ist schön, wenn alle mich brauchen." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich Nein sage, mögen sie mich vielleicht weniger." },
            { name: "Traurigkeit", farbe: "#8C6BB1", t: "Ich habe so lange an meinem Gedicht geschrieben. Und jetzt liest es niemand." },
            { name: "Müdigkeit", farbe: "#A68A64", t: "Ich bin ganz leer. Wie ein Becher, aus dem alle trinken." },
            { name: "Mein Wunsch", farbe: "#D97B8A", t: function (m, g) { return g.entschuldigung_grenze ? "Bei Grosis Stiften habe ich auch gesagt, was ich brauche. Und Dough Vinci ist trotzdem mein Freund geblieben." : gespielt("Darf ich Nein sagen?") ? "Ich habe schon einmal Nein gesagt. Die Welt ist nicht untergegangen." : "Ich möchte auch einmal auf der Bühne stehen. Nur einmal."; } }
          ],
          schluss: "Helfen ist schön. Aber ein Herz, das nur gibt, wird irgendwann leer. Sweethearts Wünsche zählen auch."
        } },
        { pose: null },
        { leute: [{ wer: "cc", x: 600, b: 1, flip: true }] }, { sx: 330 },
        { w: "cc", m: 1, t: "Da bist du ja! Meine Idee: Mit zwei Minuten wird mein Tanz gut. Aber mit deinem ganzen Platz wird er PERFEKT. Darf ich? Bitte, bitte?" },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Klar. Nimm meinen Platz.»", tun: [
            { setze: { weg: "weggeben" } }, { merke: { ichwichtig: "weggeben" } },
            { w: "sh", p: "erroetet", t: "Klar. Nimm ihn." },
            { w: "cc", m: 1, t: "Du bist der Beste, Darling!" },
            { szene: "t8" }
          ] },
          { t: "«Ich möchte auch auftreten. Mein Gedicht ist mir wichtig.»", tun: [
            { setze: { weg: "sagen" } }, { merke: { ichwichtig: "sagen" } },
            { w: "sh", p: "mutig", t: "Churro … ich möchte auch auftreten. Ich habe ein Gedicht geschrieben. Es ist mir wichtig." },
            { w: "cc", m: 2, t: "Du hast ein Gedicht? Und du willst es vorlesen? Warum hast du das nicht früher gesagt?" },
            { w: "sh", p: "erroetet", t: "Ich wollte, dass alle zufrieden sind." },
            { w: "cc", m: 0, t: "Darling. Ich bin nicht zufrieden, wenn du deswegen traurig bist. Komm, wir sagen es den anderen." },
            { setze: { ehrlich: true } },
            { szene: "t8" }
          ] },
          { t: "«Können wir einen Plan machen, damit alle Platz haben? Ich auch?»", tun: [
            { setze: { weg: "plan" } }, { merke: { ichwichtig: "plan" } },
            { w: "sh", p: "spricht", t: "Können wir zusammen einen Plan machen? Damit alle Platz haben. Ich auch. Ich will nämlich ein Gedicht vorlesen." },
            { w: "cc", m: 2, t: "Ein Gedicht? Von dir? Oh, das will ich hören! Und einen Plan … dafür kennen wir ja jemanden." },
            { setze: { ehrlich: true } },
            { szene: "t8" }
          ] },
          { t: "«Nein! Immer wollt ihr alle etwas von mir!»", tun: [
            { setze: { weg: "platzen" } }, { merke: { ichwichtig: "platzen" } },
            { w: "sh", p: "mutig", t: "Nein! Immer wollt ihr alle etwas von mir! Leiter, Maschine, Garderobe, mein Platz! Und ich? Ich bin auch noch da!" },
            { w: "*", t: "Es wird ganz still. Churro lässt ihren Zimtstab fallen. Von hinten schauen Gold Standard und Biscoff herein." },
            { w: "cc", m: 2, t: "Sweetheart … so habe ich dich noch nie gehört." },
            { w: "*", t: "Sweetheart dreht sich um und läuft hinaus. Bis zum Fluss." },
            { szene: "t8" }
          ] },
          { t: "«Darf ich es mir bis heute Mittag überlegen?»", tun: [
            { setze: { weg: "zeit" } }, { merke: { ichwichtig: "zeit" } },
            { w: "sh", p: "denkt", t: "Darf ich es mir bis heute Mittag überlegen?" },
            { w: "cc", m: 0, t: "Natürlich, Darling. Überlegen ist erlaubt." },
            { w: "*", t: "Sweetheart geht ein Stück spazieren. Bis zum Fluss." },
            { szene: "t8" }
          ] }
        ] }
      ],

      /* ---------- Teil 8: Ehrlich sein ---------- */
      t8: [
        { musik: "ruhig" },
        { wenn: function (m) { return m.weg === "weggeben"; }, dann: [{ szene: "t8probe" }] },
        { wenn: function (m) { return m.weg === "platzen" || m.weg === "zeit"; }, dann: [{ szene: "t8fluss" }] },
        { licht: "tag" },
        { folgen: ["cc"] },
        { stadt: {
          ziel: function (m) { return m._v_t8dv && m._v_t8bb && m._v_t8gs ? "Alle wissen es jetzt. Zurück ins Theater!" : "Geh mit Churro zu allen, denen du Ja gesagt hast. Sag ihnen, was du wirklich willst."; },
          start: [935, 740],
          punkte: [
            { id: "t8dv", wer: "dv", at: [300, 728], name: "zu Dough Vinci", t: [
              { w: "sh", p: "spricht", t: "Dough Vinci, ich habe dir die Leiter gern gehalten. Aber heute Abend möchte ich mein Gedicht vorlesen. Das habe ich gemurmelt." },
              { w: "dv", m: 2, t: "Ein Gedicht? Das war ein Gedicht? Und ich dachte, du summst!" },
              { w: "dv", m: 1, t: "Dann male ich heute Abend still, während du liest. Das ist das Mindeste." }
            ] },
            { id: "t8bb", wer: "bb", at: [880, 1190], b: 2, flip: true, name: "zu Biscoff", t: [
              { w: "sh", p: "spricht", t: "Biscoff, ich war gestern nicht «alles gut». Ich war müde. Ich habe zu allen Ja gesagt, sogar zu mir selbst Nein." },
              { w: "bb", m: 3, t: "Das habe ich gemerkt. Ich hatte nur keine Ahnung, was ich sagen soll. Ich kann Maschinen reparieren. Leute nicht so gut." },
              { w: "bb", m: 1, t: "Aber ich kann klatschen. Ganz laut. Für dein Gedicht." }
            ] },
            { id: "t8gs", wer: "gs", at: [1080, 425], flip: true, name: "zu Gold Standard", t: [
              { w: "sh", p: "spricht", t: "Gold, ich kann nicht an der Garderobe stehen, wenn ich gleichzeitig auf der Bühne stehe." },
              { w: "gs", m: 2, t: "Oh. Laut meinem Plan … warst du gar nicht im Plan. Das ist ein schlechter Plan." },
              { w: "gs", m: 1, t: "Neue Idee: Nummern! Jeder hängt seine Jacke selbst auf und bekommt eine Nummer. Ich LIEBE Nummern." }
            ] },
            { id: "t8theater", ort: "theater", name: "ins Theater gehen", ziel: true, wenn: function (m) { return m._v_t8dv && m._v_t8bb && m._v_t8gs; }, t: [{ szene: "t9" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t8probe: [
        { musik: "traurig" },
        { ort: BACKSTAGE, licht: "abend" }, { leute: [] }, { sx: 380 }, { pose: "sitzt" },
        { w: "*", t: "Freitagmittag. Hauptprobe. Alle sind auf der Bühne. Sweetheart hat die Leiter gehalten und die Maschine geputzt. Jetzt sitzt er hinter dem Vorhang." },
        { w: "*", t: "Auf seinem Knie liegt das Heft. Er liest sein Gedicht ganz leise. Für niemanden." },
        { w: "*", t: "Da schaut Churro hinter den Vorhang." },
        { leute: [{ id: "ccm", bild: "spiel/sh/churro-erschoepft.webp", x: 610, h: 230 }] },
        { w: "cc", m: 2, t: "Hier bist du! Was liest du da?" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Ehrlich sagen: «Mein Gedicht. Ich wollte es eigentlich vorlesen.»", tun: [
            { pose: null },
            { w: "sh", p: "ab/sh-schaemt", t: "Mein Gedicht. Ich wollte es heute Abend vorlesen. Darum war mir mein Platz eigentlich wichtig." },
            { w: "cc", m: 3, t: "Und du hast ihn mir einfach gegeben? Oh, Sweetheart. Ich habe nur an meinen Tanz gedacht." }
          ] },
          { t: "Das Heft schnell zuklappen: «Nichts. Nur Kritzeleien.»", tun: [
            { pose: null },
            { w: "sh", p: "erroetet", t: "Nichts. Nur Kritzeleien." },
            { w: "cc", m: 0, t: "Darling, ich bin eine Künstlerin. Ich erkenne ein Gedicht, wenn ich eins sehe. Und ich erkenne, wenn jemand traurig ist." },
            { w: "sh", p: "ab/sh-beschaemt", t: "… Ich wollte es vorlesen. Aber ich habe dir meinen Platz gegeben. Ich wollte nicht, dass du enttäuscht bist." },
            { w: "cc", m: 3, t: "Und dafür bist jetzt du enttäuscht? Das ist doch kein guter Tausch." }
          ] }
        ] },
        { w: "cc", m: 1, t: "Komm. Wir machen das Programm nochmal. Und diesmal fragen wir zuerst dich." },
        { setze: { ehrlich: true } },
        { szene: "t9" }
      ],
      t8fluss: [
        { musik: "ruhig" },
        { ort: FLUSS, licht: "tag" }, { leute: [{ id: "cnsitzt", bild: "spiel/sh/choc-noir-sitzt.webp", x: 590, h: 200 }] }, { sx: 330 }, { pose: null },
        { w: "*", t: "Am Fluss sitzt Choc Noir auf der Mauer und beobachtet die Enten. Natürlich." },
        { w: "cn", m: 0, t: function (m) { return m.weg === "platzen" ? "Ich habe dich bis hierher rufen gehört. Die Enten auch." : "Du siehst aus wie jemand, der über etwas nachdenkt. Ich erkenne das. Ich mache das beruflich."; } },
        { w: "sh", p: "besorgt", t: "Alle wollen etwas von mir. Und ich sage immer Ja. Aber eigentlich wollte ich mein Gedicht vorlesen." },
        { w: "cn", m: 2, t: "Hm. Weisst du, was ich bei jedem Fall zuerst mache? Ich schreibe auf, wer beteiligt ist. Auf deiner Liste fehlt jemand." },
        { w: "sh", p: "verwirrt", t: "Wer?" },
        { w: "cn", m: 1, t: "Du." },
        { w: "cn", m: 0, t: "Du darfst auch an dich denken. Das ist nicht egoistisch. Das ist … vollständig." },
        { wenn: function (m) { return m.weg === "platzen"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Ich habe Churro angeschrien. Das wollte ich nicht. Ich war einfach so voll." },
          { w: "cn", m: 0, t: "Dann sag ihr das. Und sag ihr auch, was du wirklich wolltest. Beides." }
        ] },
        { ort: THEATER }, { leute: LEUTE }, { sx: 400 },
        { w: "*", t: "Sweetheart geht zurück ins Theater. Alle sind noch da." },
        { wenn: function (m) { return m.weg === "platzen"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Es tut mir leid, dass ich geschrien habe. Das war zu laut. Aber was ich gemeint habe, stimmt trotzdem." },
          { w: "sh", p: "spricht", t: "Ich habe zu allen Ja gesagt. Und jetzt habe ich keine Zeit mehr für mein eigenes Gedicht. Ich möchte es heute Abend vorlesen." },
          { w: "gs", m: 2, t: "Oh. Laut meinem Plan … warst du gar nicht im Plan. Das ist ein schlechter Plan." }
        ], sonst: [
          { w: "sh", p: "mutig", t: "Ich habe überlegt. Ich habe zu allen Ja gesagt. Aber ich möchte auch etwas: Ich möchte heute Abend mein Gedicht vorlesen." },
          { w: "cc", m: 2, t: "Dein Gedicht! Natürlich, Darling. Warum hast du nichts gesagt?" },
          { w: "sh", p: "spricht", t: "Ich wollte, dass alle zufrieden sind. Aber ich gehöre auch zu «alle»." }
        ] },
        { setze: { ehrlich: true } },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Ein Plan mit mir drin ---------- */
      t9: [
        { musik: "froh" },
        { ort: THEATER, licht: "tag" }, { leute: LEUTE }, { sx: 140 },
        { w: "gs", m: 1, t: "Ein neuer Plan! Mein Lieblingswort. Also: Wer hat Sweetheart um Hilfe gebeten? Das verteilen wir neu." },
        { w: "cn", m: 0, t: "Ich halte nächstes Mal Dough Vincis Leiter. Ich bin sowieso gern weit oben. Da sieht man alles." },
        { w: "bb", m: 1, t: "Und meine Maschine baue ich ab jetzt mit zwei Eimern auf. Einen für Konfetti, einen für Suppe." },
        { w: "gs", m: 1, t: "Garderobe: Nummern! Jeder hängt seine Jacke selbst auf. Ich LIEBE Nummern." },
        { w: "cc", m: 0, t: "Bleibt nur noch das Programm. Wer tritt wann auf? Alle haben Wünsche." },
        { spiel: "programm" },
        { w: "gs", m: 1, t: "Perfekt! Und das Beste: Es hat sogar Platz für alle. Wir hätten nur fragen müssen." },
        { w: "cc", m: 1, t: "Mein Tanz ist auch mit fünfzehn Minuten wunderschön. Das weiss ich jetzt." },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Die Offene Bühne ---------- */
      t10: [
        { musik: "fest" },
        { ort: BUEHNE, licht: "abend" }, { leute: [{ wer: "cc", x: 120, b: 2 }, { wer: "bb", x: 690, b: 1 }] }, { sx: 400 },
        { w: "*", t: "Freitagabend. Das Theater ist voll. Dough Vinci malt ein Bild, das zuerst wie ein Hund aussieht und am Ende wie die ganze Stadt." },
        { w: "*", t: "Nach der Pause spuckt Biscoffs Maschine Konfetti. Keine Suppe. Choc Noir zaubert eine Münze weg und findet sie nie wieder. Churro tanzt, und alle klatschen im Takt." },
        { w: "*", t: "Dann sagt Gold Standard: «Und jetzt: Sweetheart, mit seinem allerersten Gedicht!»" },
        { pose: "herz" },
        { w: "sh", p: "herz", t: function () { return GEDICHT[0] + " " + GEDICHT[1]; } },
        { w: "sh", p: "spricht", t: function () { return GEDICHT[2] + " " + GEDICHT[3]; } },
        { w: "*", t: "Und dann ist es weg. Die nächste Zeile. Einfach weg. Sweetheart starrt ins Publikum. Alle schauen ihn an." },
        { pose: "ab/sh-erschrocken" },
        { frage: "Was sagt Sweetheart zu sich selbst?", wahl: [
          { t: "«Ich bin so peinlich. Ich höre auf.»", tun: [
            { w: "sh", p: "ab/sh-erschrocken", t: "(Ich bin so peinlich. Ich höre einfach auf …)" },
            { w: "*", t: "Da flüstert Churro vom Rand: «Darling. Atmen. Fang bei der Zeile nochmal an. Das machen alle Profis.»" },
            { w: "sh", p: "denkt", t: "(Okay. Ich darf nervös sein. Das heisst nur, dass es mir wichtig ist.)" },
            { setze: { streng: true } }
          ] },
          { t: "«Atmen. Ich darf nervös sein.»", tun: [
            { w: "sh", p: "denkt", t: "(Atmen. Ich darf nervös sein. Das heisst nur, dass es mir wichtig ist.)" }
          ] },
          { t: "Zu Biscoff schauen, der in der ersten Reihe nickt.", tun: [
            { w: "*", t: "In der ersten Reihe hebt Biscoff seine Tasse und nickt. Ganz langsam. Als wollte er sagen: Du schaffst das." },
            { w: "sh", p: "denkt", t: "(Ich bin nicht allein hier oben.)" }
          ] }
        ] },
        { pose: "mutig" },
        { w: "sh", p: "mutig", t: function () { return GEDICHT[4] + " " + GEDICHT[5]; } },
        { spiel: "gedichtbild" },
        { pose: null },
        { w: "*", t: "Einen Moment ist es ganz still. Dann klatscht das ganze Theater. Biscoff verschüttet vor Freude seinen Kaffee." },
        { merke: { ichwichtig_buehne: true } },
        { wert: "selbstachtung", warum: function (m) { return m.weg === "weggeben" ? "Sweetheart hatte seinen Platz schon verschenkt. Dann hat er gemerkt: Seine Wünsche zählen auch. Und es hatte Platz für alle." : "Sweetheart hat gesagt, was er sich wünscht, obwohl alle etwas von ihm wollten. Und es hatte Platz für alle."; } },
        { wert: "mut", warum: "Er hat sein allererstes Gedicht vor dem ganzen Theater vorgelesen. Mit klopfendem Herzen und einer Pause in der Mitte." },
        { wenn: function (m) { return m.streng; }, dann: [
          { wert: "geduld", warum: "Als er stecken blieb, war er zuerst ganz streng mit sich. Dann hat er gelernt, auch mit sich selbst Geduld zu haben." }
        ] },
        { wenn: function (m) { return m.ehrlich; }, dann: [
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "platzen" ? "Er hat zu laut gesagt, was ihn stört, und sich für das Schreien entschuldigt. Aber den Wunsch dahinter hat er nicht zurückgenommen." : "Er hat seinen Freunden ehrlich gesagt, wie es ihm wirklich geht. Auch wenn er zuerst nur Ja gesagt hatte."; } }
        ] },
        { augen: {
          titel: "Eine Woche, viele Ja. Wie haben es die anderen erlebt?",
          seiten: [
            ["cc", 3, "Ich habe nur an meinen Tanz gedacht. Sweetheart sagt immer Ja. Ich habe gar nicht gemerkt, dass er auch etwas wollte."],
            ["gs", 2, "Ich habe einen Plan für alle gemacht. Aber Sweetheart war nicht drauf. Ich dachte, er hilft einfach gern. Das tut er ja auch."],
            ["dv", 0, "Ehrlich? Ich dachte, Leiter halten ist für ihn wie Ferien. Und das Murmeln war ein Gedicht!"],
            ["bb", 3, "Ich habe gesehen, dass er müde war. Ich habe nur gefragt, ob alles gut ist. Vielleicht hätte ich zweimal fragen sollen."],
            ["sh", "denkt", "Ich wollte, dass mich alle mögen. Darum habe ich zu allem Ja gesagt. Aber wenn ich nie sage, was ich will, kann es auch niemand wissen."]
          ],
          schluss: "Niemand hat es böse gemeint. Aber nur Sweetheart konnte sagen, was er braucht. Gut zu anderen sein und gut zu sich sein, das passt zusammen."
        } },
        { musik: "nacht" },
        { ort: THEATER, licht: "nacht" }, { leute: LEUTE }, { sx: 140 },
        { w: "cc", m: 1, t: "Sweetheart, darf ich dein Gedicht abschreiben? Ich will es in meine Garderobe hängen." },
        { w: "sh", p: "herz", t: "Ja. Und weisst du was? Dieses Ja meine ich ganz von Herzen." },
        { w: "dv", m: 1, t: "Nächstes Jahr male ich zu deinem Gedicht. Live. Wenn du willst. Du darfst auch Nein sagen. Das kannst du jetzt ja." },
        { wert: "dankbarkeit", warum: "Als er gesagt hat, was er braucht, haben seine Freunde sofort Platz gemacht. Choc Noir, Biscoff, Gold Standard und Churro haben ihm geholfen." },
        { tagebuch: {
          text: function (m) {
            var a = "Diese Woche habe ich zu allen Ja gesagt. Leiter, Maschine, Garderobe, mein Platz auf der Bühne. Für mich war nichts mehr übrig. ";
            var b = { weggeben: "Ich habe Churro sogar meinen ganzen Platz gegeben. Bei der Hauptprobe hat sie mich mit meinem Heft gefunden.",
              sagen: "Dann habe ich Churro gesagt, dass ich auch auftreten will. Es war ganz leicht. Warum habe ich so lange gewartet?",
              plan: "Dann habe ich vorgeschlagen, zusammen einen Plan zu machen. Mit mir drin.",
              platzen: "Dann bin ich geplatzt und habe geschrien. Am Fluss hat Choc Noir gesagt: Auf meiner Liste fehlt jemand. Ich.",
              zeit: "Ich habe mir Zeit zum Überlegen genommen. Am Fluss hat Choc Noir gesagt: Auf meiner Liste fehlt jemand. Ich." }[m.weg] || "";
            return a + b + " Am Freitag habe ich mein Gedicht vorgelesen. Ich bin stecken geblieben. Und dann habe ich weitergemacht.";
          },
          auswahl: [
            "Meine Wünsche zählen auch.",
            "Ein Ja ist nur etwas wert, wenn ich auch Nein sagen kann.",
            "Freunde können nur helfen, wenn ich sage, was ich brauche.",
            "Ich darf nervös sein und es trotzdem tun.",
            "Gut zu mir sein ist nicht egoistisch."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
