/* =====================================================================
   Sweethearts Abenteuer – Kapitel 8: «Nur dieses eine Mal»
   Integrity · fairness · loyalty to a friend. Ten parts: the library's
   riddle night leads through the whole town, in teams of two.
   Sweetheart's partner Dough Vinci finds the solution sheet under the
   trophy. «Nur dieses eine Mal! Niemand merkt es.»
   The format of this file (teile, stadt, folgen …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Small games:
     riddles   «bunt» (Teil 4, atelier: a colour pattern), «zahlen» (Teil 6,
               museum: a number pattern), «wer» (Teil 7, library: a logic
               puzzle) and «alle» (all three again, just for themselves).
               Wrong answers only get a friendly hint. ↑ asks Dough Vinci for a tip.
     «waage»   Teil 5, workshop: put weights on the scale until it balances
     «wurm»    Teil 7, library: the bookworm's way through the shelves to the trophy

   Remembered for other adventures (g = D.merk):
     g.geschummelt = "nein"     solved the riddles themselves
                   | "melden"   put the sheet back and told the librarian
                   | "blick"    peeked once, at the hardest riddle
                   | "ja"       copied everything
     g.geschummelt_gestanden = true   after «blick» or «ja»: they told everybody and gave the cup back
   Refers to (always with a fallback): g.nichtich (Kapitel 3), g.lupe (Kapitel 6).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var BIB = "spiel/cn/ort-bibliothek.webp", PROMENADE = "spiel/sh/ort-promenade.webp", ATELIER = "spiel/cn/ort-atelier.webp",
    WERKSTATT = "spiel/cn/ort-werkstatt.webp", MUSEUM = "spiel/cn/ort-museum.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";
  var PLAKAT = "spiel/sh/ab/laterne-plakat.webp";
  function geschummelt(m) { return m.weg === "ja" || m.weg === "blick"; }

  function zeilen(api, txt, x, y, breite, size, farbe, align) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "left"); line = w; yy += size + 7; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "left");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- the riddles (one per station, or all three again) ---------- */
  var FARBE = { rot: "#D9604F", blau: "#5A86C8", gruen: "#7FAE55", gelb: "#E8B83E" };
  var RAETSEL = [
    { titel: "Die bunte Reihe", frage: "Welche Farbe hat das nächste Buch?",
      optionen: ["rot", "blau", "gruen", "gelb"], richtig: 1,
      tipp: "Dough Vinci: «Schau mal, wie oft Blau hintereinander kommt. Kunst hat immer einen Rhythmus!»",
      hilfe: "Fast! Zähl mal: Nach jedem roten Buch kommen wie viele blaue?" },
    { titel: "Die Zahlen auf den Bilderrahmen", frage: "Welche Zahl steht auf dem nächsten Rahmen?",
      optionen: ["18", "20", "24", "32"], richtig: 3,
      tipp: "Dough Vinci: «Die Zahlen werden nicht einfach grösser. Sie werden … doppelt so gross? Wie meine Ideen!»",
      hilfe: "Noch nicht. Was passiert von 2 zu 4, von 4 zu 8?" },
    { titel: "Wem gehört welches Buch?", frage: "Wessen Buch steht ganz rechts?",
      hinweise: ["Gold Standards Buch steht ganz links.", "Churros Buch steht direkt neben Gold Standards Buch.", "Biscoffs Buch steht nicht ganz rechts."],
      optionen: ["gs", "cc", "bb", "cn"], richtig: 3,
      tipp: "Dough Vinci: «Fang mit dem an, was sicher ist. Gold Standard ganz links. Dann Churro daneben. Wer bleibt übrig?»",
      hilfe: "Hmm, nein. Stell die Bücher im Kopf nacheinander ins Regal: zuerst Gold Standard, dann Churro …" }
  ];
  var NAMEN = { gs: "Gold Standard", cc: "Churro", bb: "Biscoff", cn: "Choc Noir" };
  function machRaetsel(liste, raum, licht) {
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team; t.n = 0; t.sel = 0; t.fehler = 0; t.tipps = 0; t.msg = null; t.ok = false; t.wart = false;
        api.hinweis("← →: Antwort wählen. Leertaste: antworten. ↑: ein Tipp von Dough Vinci.");
      },
      taste: function (api, k) {
        var t = api.team; if (t.wart || t.ok) return;
        var r = RAETSEL[liste[t.n]];
        if (k === "left") t.sel = (t.sel + 3) % 4;
        else if (k === "right") t.sel = (t.sel + 1) % 4;
        else if (k === "up") { t.msg = [r.tipp, "#5A3A2E"]; t.tipps++; }
        else if (k === "space") {
          if (t.sel === r.richtig) {
            t.msg = ["Richtig! " + (t.n + 1 < liste.length ? "Auf zum nächsten Rätsel." : "Gelöst!"), "#3E7A2E"]; t.wart = true;
            setTimeout(function () {
              t.wart = false; t.n++; t.sel = 0; t.msg = null;
              if (t.n >= liste.length) { t.ok = true; t.n = liste.length - 1; api.fertig({ fehler: t.fehler, tipps: t.tipps }); }
            }, 1300);
          } else { t.fehler++; t.msg = [r.hilfe, "#C5604F"]; }
        }
      },
      tippen: function (api, x, y) {
        var t = api.team;
        if (y > 70 && y < 112 && x > 540) { spiel.taste(api, "up"); return; }
        if (y > 420 && y < 500) { var o = Math.floor((x - 100) / 150); if (o >= 0 && o < 4) { t.sel = o; spiel.taste(api, "space"); } }
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team, i = liste[Math.min(t.n, liste.length - 1)], r = RAETSEL[i];
        api.raum(raum, licht);
        c.fillStyle = "rgba(30,15,25,0.45)"; c.fillRect(0, 0, api.W, api.H);
        api.box(60, 64, 680, 340, 18, "#FFF6E1", 4);
        api.box(540, 76, 186, 32, 12, "#F2B632", 3); api.text("↑ Tipp von Dough Vinci", 633, 92, 14, api.INK);
        api.text(liste.length > 1 ? "Rätsel " + (t.n + 1) + " von " + liste.length : "Station", 84, 92, 14, "#5A3A2E", false, "left");
        api.text(r.titel, 400, 126, 21, api.INK, true);
        api.text(r.frage, 400, 154, 17, "#5A3A2E");
        c.fillStyle = "#8A5A36"; c.fillRect(100, 330, 600, 14);
        if (i === 0) {
          ["rot", "blau", "blau", "rot", "blau", "blau", "rot"].forEach(function (f, n) { api.box(130 + n * 64, 190, 48, 140, 6, FARBE[f], 3); });
          api.box(130 + 7 * 64, 190, 48, 140, 6, "#EFE3CF", 3); api.text("?", 130 + 7 * 64 + 24, 260, 30, api.INK, true);
        } else if (i === 1) {
          ["2", "4", "8", "16"].forEach(function (z, n) { api.box(170 + n * 90, 180, 70, 150, 6, ["#C99257", "#B9705A", "#8FA24B", "#5A86C8"][n], 3); api.text(z, 205 + n * 90, 255, 28, "#FFF6E1", true); });
          api.box(170 + 4 * 90, 180, 70, 150, 6, "#EFE3CF", 3); api.text("?", 205 + 4 * 90, 255, 30, api.INK, true);
        } else {
          r.hinweise.forEach(function (h, n) { api.text("• " + h, 100, 188 + n * 26, 16, api.INK, false, "left"); });
          for (var n = 0; n < 4; n++) { api.box(200 + n * 110, 260, 80, 70, 6, "#EFE3CF", 3); api.text(n === 0 ? "links" : n === 3 ? "rechts" : "", 240 + n * 110, 350, 13, "#5A3A2E"); }
          api.text("?", 240 + 3 * 110, 296, 28, api.INK, true);
        }
        r.optionen.forEach(function (o, n) {
          var x = 100 + n * 150, on = t.sel === n;
          api.box(x + 6, 428 - (on ? 6 : 0), 138, 68, 14, on ? "#F2B632" : "#FFF6E1", on ? 5 : 3);
          if (i === 0) { api.box(x + 50, 438 - (on ? 6 : 0), 50, 48, 6, FARBE[o], 2); }
          else if (i === 1) api.text(o, x + 75, 462 - (on ? 6 : 0), 28, api.INK, true);
          else {                                         // head on the left, the name beside it (two lines when long)
            var dy = on ? 6 : 0, teile = NAMEN[o].split(" ");
            api.kopf(o, 0, x + 40, 490 - dy, 52);
            if (teile.length > 1) { api.text(teile[0], x + 104, 452 - dy, 13, api.INK); api.text(teile[1], x + 104, 470 - dy, 13, api.INK); }
            else api.text(NAMEN[o], x + 104, 462 - dy, 13, api.INK);
          }
        });
        if (t.msg) { api.box(60, 512, 680, 74, 16, "#FFF6E1", 3); zeilen(api, t.msg[0], 82, 534, 640, 16, t.msg[1]); }
      },
      auto: function (api) { api.team.ok = true; api.fertig({ fehler: 0, tipps: 0 }); }
    };
    return spiel;
  }

  /* ---------- Teil 5: the scale in the workshop ---------- */
  var GEWICHTE = [1, 2, 4, 5], ZIELE = [7, 9, 6];
  var waage = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team; t.r = 0; t.sel = 0; t.auf = {}; t.fertig = false; t.wart = false; t.ok = 0;
      api.hinweis("← → ein Gewicht wählen. Leertaste: auf die Waage legen oder wieder wegnehmen.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.fertig || t.wart) return;
      if (k === "left") t.sel = (t.sel + 3) % 4;
      if (k === "right") t.sel = (t.sel + 1) % 4;
      if (k !== "space") return;
      t.auf[t.sel] = !t.auf[t.sel];
      if (summe(t) === ZIELE[t.r]) {
        t.wart = true; t.ok = performance.now();
        setTimeout(function () {
          t.wart = false; t.auf = {}; t.r++;
          if (t.r >= ZIELE.length) { t.fertig = true; t.r = ZIELE.length - 1; api.hinweis("Alle drei Waagen sind im Gleichgewicht!"); setTimeout(function () { api.fertig({}); }, 900); }
        }, 1500);
      }
    },
    tippen: function (api, x, y) { if (y > 470 && y < 560) { var i = Math.floor((x - 160) / 125); if (i >= 0 && i < 4) { api.team.sel = i; waage.taste(api, "space"); } } },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, ziel = ZIELE[t.r], s = summe(t);
      api.raum(WERKSTATT, "abend");
      c.fillStyle = "rgba(30,15,25,0.42)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 18, 500, 72, 16, "#FFF6E1", 4);
      api.text("Station 2: Die Waage · " + (t.r + 1) + " von 3", 400, 42, 20, api.INK, true);
      api.text("Leg so viele Gewichte auf die rechte Seite, dass beide gleich schwer sind.", 400, 70, 14, "#5A3A2E");
      var kipp = Math.max(-0.3, Math.min(0.3, (s - ziel) * 0.05)), px = 400, py = 210, arm = 210;
      c.fillStyle = "#8A5A36"; c.fillRect(px - 10, py, 20, 220); api.box(px - 70, py + 210, 140, 22, 8, "#6B4A2E", 3);
      c.save(); c.translate(px, py); c.rotate(kipp); api.box(-arm - 10, -8, arm * 2 + 20, 16, 6, "#C99257", 3); c.restore();
      [-1, 1].forEach(function (seite) {
        var ex = px + seite * arm * Math.cos(kipp), ey = py + seite * arm * Math.sin(kipp);
        c.strokeStyle = "#3A1D12"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 50, ey + 90); c.moveTo(ex, ey); c.lineTo(ex + 50, ey + 90); c.stroke();
        api.box(ex - 64, ey + 88, 128, 14, 7, "#B9824E", 3);
        if (seite < 0) {                                   // a pile of books: the weight to match
          for (var b = 0; b < 3; b++) api.box(ex - 40 + b * 4, ey + 58 - b * 22, 80, 22, 4, ["#5A86C8", "#D9604F", "#7FAE55"][b], 2);
          api.box(ex - 22, ey + 6, 44, 30, 10, "#FFF6E1", 2); api.text(String(ziel), ex, ey + 22, 18, api.INK, true);
        } else {
          var x0 = ex - 54;
          GEWICHTE.forEach(function (g, i) { if (t.auf[i]) { gewicht(api, x0 + 14, ey + 88, g, 0.7); x0 += 32; } });
        }
      });
      GEWICHTE.forEach(function (g, i) {
        var x = 160 + i * 125, on = t.sel === i;
        api.box(x, 478 - (on ? 6 : 0), 110, 84, 14, on ? "#F2B632" : t.auf[i] ? "#D8CBB6" : "#FFF6E1", on ? 5 : 3);
        if (!t.auf[i]) gewicht(api, x + 55, 548 - (on ? 6 : 0), g, 1);
        else api.text("liegt auf der Waage", x + 55, 520 - (on ? 6 : 0), 12, "#5A3A2E");
      });
      api.text("Rechts: " + s + (s === ziel ? "  ✓ Gleich schwer!" : s > ziel ? "  zu schwer" : "  zu leicht"), 620, 400, 17, s === ziel ? "#3E7A2E" : "#FFF6E1", true);
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({}); }, 300); }
  };
  function summe(t) { var s = 0; GEWICHTE.forEach(function (g, i) { if (t.auf[i]) s += g; }); return s; }
  function gewicht(api, x, unten, g, k) {
    var w = (26 + g * 6) * k, h = (26 + g * 4) * k;
    api.box(x - w / 2, unten - h, w, h, 6 * k, "#8F8A84", 3);
    api.text(String(g), x, unten - h / 2, 16 * k + 4, "#FFF6E1", true);
  }

  /* ---------- Teil 7: the bookworm's way to the trophy ---------- */
  var LAB = [
    "#############",
    "#S..#...#..L#",
    "#.#.#.#.#.###",
    "#.#...#...#P#",
    "#.#####.###.#",
    "#L..#.....L.#",
    "#############"
  ];
  var LZ = 56, LX = 36, LY = 140;
  var wurm = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.y = 1; t.x = 1; t.weg = []; t.lz = {}; t.fertig = false; t.msg = null;
      api.hinweis("Pfeile: den Bücherwurm führen. Sammle alle Lesezeichen, dann zum Pokal!");
    },
    taste: function (api, k) {
      var t = api.team; if (t.fertig) return;
      var dx = k === "left" ? -1 : k === "right" ? 1 : 0, dy = k === "up" ? -1 : k === "down" ? 1 : 0;
      if (!dx && !dy) return;
      var nx = t.x + dx, ny = t.y + dy, f = LAB[ny].charAt(nx);
      if (f === "#") return;
      t.weg.push([t.x, t.y]); if (t.weg.length > 5) t.weg.shift();
      t.x = nx; t.y = ny;
      if (f === "L" && !t.lz[nx + "," + ny]) { t.lz[nx + "," + ny] = true; t.msg = "Ein Lesezeichen! (" + Object.keys(t.lz).length + " von 3)"; }
      if (f === "P") {
        if (Object.keys(t.lz).length < 3) t.msg = "Der Pokal will zuerst alle drei Lesezeichen sehen.";
        else { t.fertig = true; t.msg = "Angekommen!"; setTimeout(function () { api.fertig({}); }, 1000); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, cx = LX + t.x * LZ + LZ / 2, cy = LY + t.y * LZ + LZ / 2, dx = x - cx, dy = y - cy;
      if (Math.abs(dx) > Math.abs(dy)) wurm.taste(api, dx > 0 ? "right" : "left"); else wurm.taste(api, dy > 0 ? "down" : "up");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BIB, "nacht");
      c.fillStyle = "rgba(30,15,25,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 20, 500, 72, 16, "#FFF6E1", 4);
      api.text("Der Bücherwurm-Weg", 400, 44, 21, api.INK, true);
      api.text("Lesezeichen: " + Object.keys(t.lz).length + " von 3", 400, 72, 14, "#5A3A2E");
      LAB.forEach(function (zeile, y) {
        for (var x = 0; x < zeile.length; x++) {
          var f = zeile.charAt(x), px = LX + x * LZ, py = LY + y * LZ;
          if (f === "#") {
            c.fillStyle = "#7A4A2E"; c.fillRect(px, py, LZ, LZ);
            for (var b = 0; b < 4; b++) { c.fillStyle = ["#5A86C8", "#D9604F", "#7FAE55", "#E8B83E"][(x + y + b) % 4]; c.fillRect(px + 5 + b * 12, py + 8, 9, LZ - 16); }
          } else {
            c.fillStyle = "#F3E6CC"; c.fillRect(px, py, LZ, LZ);
            if (f === "L" && !t.lz[x + "," + y]) { c.fillStyle = "#E5483B"; c.beginPath(); c.moveTo(px + 20, py + 12); c.lineTo(px + 36, py + 12); c.lineTo(px + 36, py + 44); c.lineTo(px + 28, py + 36); c.lineTo(px + 20, py + 44); c.closePath(); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke(); }
            if (f === "P") { api.box(px + 12, py + 14, 32, 26, 6, "#F2B632", 3); api.box(px + 20, py + 40, 16, 8, 3, "#B08A3A", 2); }
          }
        }
      });
      t.weg.forEach(function (p, i) { c.fillStyle = "rgba(143,184,78," + (0.25 + i * 0.12).toFixed(2) + ")"; c.beginPath(); c.arc(LX + p[0] * LZ + LZ / 2, LY + p[1] * LZ + LZ / 2, 12 + i * 2, 0, Math.PI * 2); c.fill(); });
      var wx = LX + t.x * LZ + LZ / 2, wy = LY + t.y * LZ + LZ / 2;
      c.fillStyle = "#8FB84E"; c.strokeStyle = api.INK; c.lineWidth = 3; c.beginPath(); c.arc(wx, wy, 20, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "#FFF"; c.beginPath(); c.arc(wx - 7, wy - 5, 6, 0, Math.PI * 2); c.arc(wx + 7, wy - 5, 6, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = api.INK; c.beginPath(); c.arc(wx - 6, wy - 4, 2.5, 0, Math.PI * 2); c.arc(wx + 8, wy - 4, 2.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = api.INK; c.lineWidth = 2; c.beginPath(); c.arc(wx, wy + 4, 7, 0.2, Math.PI - 0.2); c.stroke();
      if (t.msg) { api.box(160, 540, 480, 46, 14, "#FFF6E1", 3); api.text(t.msg, 400, 563, 16, api.INK); }
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({}); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var TEAMS = [{ wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 470, b: 1 }, { wer: "cc", x: 550, b: 1, flip: true }, { wer: "gs", x: 650, b: 0, flip: true }, { wer: "cn", x: 730, b: 0, flip: true }];
  var STATION_STIMMEN = {
    bunt: "Dough Vinci schaut aufs Blatt. «Blau!» Sweetheart schreibt es auf. Fertig. Das ging schnell. Viel zu schnell.",
    waage: "«Fünf und zwei. Vier und fünf. Eins und fünf», liest Dough Vinci vom Blatt. Die Waage bleibt leer. Sweetheart schreibt die Zahlen auf, ohne zu wissen, warum sie stimmen.",
    zahlen: "«Zweiunddreissig», flüstert Dough Vinci. Sweetheart schreibt es auf. Er hat die Rahmen nicht einmal angeschaut."
  };

  AB.add({
    id: "schummeln", nr: 8, titel: "Nur dieses eine Mal",
    thema: "Integrität · Fairness · Freundschaft",
    frage: "Ist Schummeln okay, wenn es niemand merkt?",
    bild: BIB, dauer: "etwa 40 Minuten · 10 Teile",
    text: "Rätselnacht! Die Rätsel der Bibliothek führen durch die ganze Stadt. Teams aus zwei. Sweetheart spielt mit Dough Vinci. Da liegt plötzlich das Lösungsblatt auf dem Tisch. «Nur dieses eine Mal», flüstert Dough Vinci. «Niemand merkt es.»",
    start: "t1",
    teile: [
      { titel: "Eine Einladung", zeit: "Nachmittag", szene: "t1", text: "In der Stadt hängt ein neues Plakat. Heute Abend ist etwas los." },
      { titel: "Unter dem Pokal", zeit: "Abend", szene: "t2", text: "In der Bibliothek erklärt die Bibliothekarin die Regeln. Und unter dem Pokal liegt etwas, das dort nicht liegen sollte." },
      { titel: "Nur dieses eine Mal?", zeit: "Abend", szene: "t3", text: "Dough Vinci hält das Lösungsblatt in der Hand. Er wartet." },
      { titel: "Station 1: Die bunte Reihe", zeit: "Abend", szene: "t4", text: "Die erste Station ist im Atelier." },
      { titel: "Station 2: Die Waage", zeit: "Abend", szene: "t5", text: "In der Werkstatt wartet eine Waage, die nie gerade hängen will." },
      { titel: "Station 3: Zahlen im Museum", zeit: "Nacht", szene: "t6", text: "Im Museum hängen Rahmen mit Zahlen. Was kommt als Nächstes?" },
      { titel: "Der Bücherwurm", zeit: "Nacht", szene: "t7", text: "Zurück in der Bibliothek: das letzte Rätsel und der Weg zum Pokal." },
      { titel: "Der schwere Pokal", zeit: "Nacht", szene: "t8", text: "Wer hat gewonnen? Und wie fühlt sich das an?" },
      { titel: "Am Morgen danach", zeit: "Morgen", szene: "t9", text: "Ein neuer Tag. Manche Dinge sind über Nacht nicht leichter geworden." },
      { titel: "Vorlesestunde", zeit: "Vormittag", szene: "t10", text: "Das neue Abenteuerbuch wird vorgelesen. Mit allen Stimmen." }
    ],
    /* test paths: the decision in Teil 3, then (after cheating) what Sweetheart does with the cup, the morning after, and the dragon's voice */
    auto: { "0": [0, 1], "1": [3, 0], "2": [1, 0, 2], "3": [2, 1, 0], "4": [2, 2, 0, 1], "5": [1, 2, 1] },
    spiele: { bunt: machRaetsel([0], ATELIER, "abend"), zahlen: machRaetsel([1], MUSEUM, "nacht"), wer: machRaetsel([2], BIB, "nacht"), alle: machRaetsel([0, 1, 2], BIB, "nacht"), waage: waage, wurm: wurm },
    szenen: {
      /* test only: &szene=probe_wurm starts Teil 7 on the «blick» way, so the bookworm game comes first */
      probe_wurm: [{ setze: { weg: "blick" } }, { szene: "t7" }],

      /* ---------- Teil 1: Eine Einladung ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.plakat ? "Am Abend beginnt die Rätselnacht in der Bibliothek." : "Beim Brunnen hängt ein neues Plakat."; },
          start: [640, 1190],
          punkte: [
            { id: "t1plakat", bild: PLAKAT, at: [600, 1062], h: 130, name: "das Plakat lesen", ziel: true, wenn: function (m) { return !m.plakat; }, t: [
              { w: "*", t: "«RÄTSELNACHT! Heute Abend. Teams aus zwei. Die Rätsel führen durch die ganze Stadt. Treffpunkt: Bibliothek.»" },
              { w: "*", t: "«Preis: der Bücherwurm-Pokal. Und das Siegerteam darf als Erstes das neue Abenteuerbuch lesen!»" },
              { w: "sh", p: "jubelt", t: "Das neue Abenteuerbuch! Darauf warten doch alle." },
              { setze: { plakat: true } }
            ] },
            { id: "t1dv", wer: "dv", at: [400, 720], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Sweetheart! Rätselnacht! Wir zwei! Du bist die Ruhe, ich bin das Genie. Perfekt." },
              { w: "sh", p: "spricht", t: "Und was ist, wenn das Genie nicht weiterweiss?" },
              { w: "dv", m: 0, t: "Dann wartet das Genie, bis ihm die Ruhe hilft." },
              { setze: { team: true } }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Churro und ich sind ein Team! Wenn wir gewinnen, lese ich ihr das ganze Buch vor. Mit Stimmen!" },
              { w: "bb", m: 0, t: "Ich gewinne nie etwas. Aber heute habe ich ein gutes Gefühl. Mein Kaffee hat heute Morgen ein Herz gemacht." }
            ] },
            { id: "t1gs", wer: "gs", at: [868, 748], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Choc Noir und ich sind ein Team. Ich habe schon eine Tabelle gemacht. Für die Tabellen." },
              { w: "cn", m: 0, t: "Ich habe keine Tabelle. Ich habe einen Verdacht. Ein Verdacht schlägt jede Tabelle." }
            ] },
            { id: "t1bib", ort: "bibliothek", name: "am Abend in die Bibliothek gehen", ziel: true, wenn: function (m) { return m.plakat; }, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Unter dem Pokal ---------- */
      t2: [
        { musik: "nacht" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: "Rätselnacht in der Bibliothek! Die Bibliothekarin erklärt die Regeln: drei Stationen in der Stadt, das letzte Rätsel hier. Und dann der Weg zum Pokal." },
        { w: "*", t: "Die Teams: Biscoff und Charming Churro. Gold Standard und Choc Noir. Sweetheart und Dough Vinci." },
        { w: "cn", m: 1, t: "Rätsel sind mein Fachgebiet. Gold Standard, du darfst mir die Bleistifte anspitzen." },
        { w: "gs", m: 2, t: "Ich habe einen Plan für den Plan. Wir gehen systematisch vor!" },
        { w: "bb", m: 1, t: "Churro, wir schaffen das! Ich habe extra Kaffee getrunken. Drei Tassen. Ich sehe Farben." },
        { w: "*", t: "Die Bibliothekarin geht kurz nach vorne, um die Laternen für den Weg anzuzünden." },
        { w: "dv", m: 2, t: "Sweetheart! Psst! Schau, was hier unter dem Pokal liegt!" },
        { w: "*", t: "Ein Blatt. Oben steht: «LÖSUNGEN – nicht für die Teams!»" },
        { w: "dv", m: 1, t: "Das Lösungsblatt! Nur dieses eine Mal! Niemand merkt es. Wir gewinnen den Pokal und lesen als Erste das neue Buch!" },
        { w: "dv", m: 0, t: "Komm schon. Wir sind doch ein Team. Teams halten zusammen." },
        { wenn: function (m, g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }, dann: [
          { w: "dv", m: 0, t: "Und bevor du etwas sagst: Ja, ich weiss, du bist der Ehrliche. Seit dem Farbtopf in meinem Atelier weiss das jeder." }
        ] },
        { w: "sh", p: "denkt", t: "Ich brauche einen Moment. Ich schaue mich kurz um." },
        { erkunden: {
          ziel: "Schau, was die anderen Teams machen. Dough Vinci wartet.",
          punkte: [
            { id: "bbcc", x: 510, name: "Biscoff und Churro zuschauen", t: [
              { w: "*", t: "Biscoff und Churro lesen schon den Plan der Stationen. Laut. Mit Fingern." },
              { w: "cc", m: 1, t: "Atelier, Werkstatt, Museum … Biscoff, ich glaube, ich weiss schon, wo wir zuerst hingehen!" },
              { w: "bb", m: 1, t: "Wenn wir gewinnen, lese ich dir das ganze Buch vor. Mit Stimmen!" }
            ] },
            { id: "gscn", x: 690, name: "Gold Standard und Choc Noir zuschauen", t: [
              { w: "gs", m: 0, t: "Systematisch! Zuerst eine Tabelle!" },
              { w: "cn", m: 0, t: "Zuerst eine Spur. Tabellen sind keine Spuren." },
              { w: "*", t: "Sie streiten. Sehr leise. Sehr bibliothekarisch." }
            ] },
            { id: "dv", x: 300, name: "zu Dough Vinci zurückgehen", wenn: function (m) { return !!m._v_bbcc; }, t: [
              { w: "dv", m: 1, t: "Und? Machen wir's? Schnell, bevor sie zurückkommt!" }
            ] }
          ],
          fertig: function (m) { return m._v_dv ? [{ szene: "t3" }] : null; }
        } }
      ],

      /* ---------- Teil 3: Nur dieses eine Mal? ---------- */
      t3: [
        { musik: "spannend" },
        { ort: BIB, licht: "nacht" }, { leute: [{ wer: "dv", x: 380, b: 1, flip: true }] }, { sx: 220 },
        { inneres: {
          frage: "Dough Vinci hält das Lösungsblatt in der Hand.",
          gedanken: [
            { name: "Gewinnen wollen", farbe: "#DBA946", t: "Der Pokal! Und als Erster das neue Buch lesen. Ich will das so sehr." },
            { name: "Zusammenhalten", farbe: "#E08A4A", t: "Dough Vinci ist mein Partner. Wenn ich nein sage, ist er vielleicht sauer." },
            { name: "Angst", farbe: "#749CBE", t: "Er nennt mich bestimmt einen Spielverderber." },
            { name: "Fairness", farbe: "#86A47C", t: "Biscoff und Churro lesen den Plan mit den Fingern. Sie geben sich so viel Mühe." },
            { name: "Integrität", farbe: "#5E9E9A", t: "Würde ich mich über so einen Sieg wirklich freuen? Auch wenn es keiner merkt?" }
          ],
          schluss: "Man kann seinen Freund mögen und trotzdem nicht mitmachen. Zusammenhalten heisst nicht, alles zusammen zu machen."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Nein. Wir lösen die Rätsel selbst.»", tun: [
            { setze: { weg: "nein" } }, { merke: { geschummelt: "nein" } },
            { w: "dv", m: 3, t: "Spielverderber! … Na gut. Aber wenn wir verlieren, bist du schuld." },
            { w: "sh", p: "mutig", t: "Wenn wir verlieren, verlieren wir zusammen. Das ist auch ein Team." },
            { w: "*", t: "Dough Vinci legt das Blatt zurück unter den Pokal. Er seufzt sehr künstlerisch." },
            { wert: "integritaet", warum: "Sweetheart hat nicht geschummelt, obwohl es niemand gemerkt hätte und obwohl sein Partner es wollte." },
            { szene: "t4" } ] },
          { t: "«Nur einen Blick. Beim schwierigsten Rätsel.»", tun: [
            { setze: { weg: "blick" } }, { merke: { geschummelt: "blick" } },
            { w: "dv", m: 1, t: "Ein Kompromiss! Sehr diplomatisch. Die Stationen machen wir selbst, beim letzten Rätsel schauen wir." },
            { w: "*", t: "Dough Vinci faltet das Blatt klein und steckt es in seine Jackentasche." },
            { szene: "t4" } ] },
          { t: "«Okay. Nur dieses eine Mal.»", tun: [
            { setze: { weg: "ja" } }, { merke: { geschummelt: "ja" } },
            { w: "dv", m: 1, t: "Jaaa! Mit dem Blatt sind wir überall in zwei Minuten fertig. Los, zum Atelier!" },
            { w: "*", t: "Dough Vinci steckt das Blatt in seine Jackentasche. Sweetheart spürt es, als wäre es in seiner eigenen." },
            { szene: "t4" } ] },
          { t: "«Wir legen es zurück und sagen der Bibliothekarin, dass es offen herumliegt.»", tun: [
            { setze: { weg: "melden" } }, { merke: { geschummelt: "melden" } },
            { w: "dv", m: 2, t: "Zurücklegen UND es ihr sagen? Du bist so … ehrlich. Das ist anstrengend." },
            { w: "*", t: "Die Bibliothekarin bedankt sich und steckt das Blatt in ihre Tasche. «Gut, dass ihr es sagt. Sonst wäre es für alle unfair gewesen.»" },
            { w: "dv", m: 0, t: "… Und irgendwie auch gut. Jetzt ist es für alle gleich schwer." },
            { wert: "fairness", warum: "Sweetheart hat dafür gesorgt, dass die Rätselnacht für alle Teams fair bleibt, nicht nur für ihn." },
            { szene: "t4" } ] }
        ] }
      ],

      /* ---------- Teil 4: Station 1 – die bunte Reihe (atelier) ---------- */
      t4: [
        { musik: "nacht" }, { licht: "abend" },
        { folgen: ["dv"] },
        { stadt: {
          ziel: "Station 1 ist im Atelier. Geh mit Dough Vinci hin.",
          start: [272, 1205],
          punkte: [
            { id: "t4cn", wer: "cn", at: [620, 760], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Gold Standard zeichnet eine Tabelle über die beste Reihenfolge. Ich gehe einfach los. Wer sucht, findet." },
              { w: "cn", m: 0, t: function (m) { return m.weg === "ja" ? "Ihr zwei seid so schnell unterwegs. Interessant. Sehr interessant." : "Viel Glück, ihr zwei. Das meine ich ernst. Ich sage das selten."; } }
            ] },
            { id: "t4atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, t: [{ szene: "t4b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4b: [
        { musik: "froh" },
        { ort: ATELIER, licht: "abend" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "Im Atelier steht ein Bücherregal. Daneben ein Schild: «Station 1: Die bunte Reihe»." },
        { wenn: function (m) { return m.weg === "ja"; }, dann: [
          { w: "*", t: STATION_STIMMEN.bunt },
          { stelle: { wer: "bb", x: 560, b: 1 } }, { stelle: { wer: "cc", x: 660, b: 1, flip: true } },
          { w: "*", t: "Da kommen Biscoff und Churro herein. Sie zählen die Bücher. Mit den Fingern. «Rot, blau, blau, rot …»" },
          { w: "sh", p: "ab/sh-schaemt", t: "Sie haben noch nicht einmal angefangen, und wir sind schon fertig." }
        ], sonst: [
          { spiel: "bunt" },
          { w: "dv", m: 1, t: "Blau! Natürlich! Nach jedem Rot zweimal Blau. Das ist Rhythmus! Das ist Kunst!" },
          { w: "sh", p: "jubelt", t: "Das haben wir selbst herausgefunden." }
        ] },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Station 2 – die Waage (workshop) ---------- */
      t5: [
        { musik: "nacht" }, { licht: "abend" },
        { folgen: ["dv"] },
        { stadt: {
          ziel: "Station 2 ist in der Werkstatt.",
          start: [405, 736],
          punkte: [
            { id: "t5gs", wer: "gs", at: [868, 748], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Choc Noir ist einfach losgerannt. Ohne die Tabelle! Ich renne jetzt hinterher. Systematisch." },
              { w: "*", t: "Gold Standard rennt los. Die Tabelle flattert hinter ihm her." }
            ] },
            { id: "t5werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [{ szene: "t5b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t5b: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "abend" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "In der Werkstatt steht eine grosse Waage. «Station 2: Mach die Waage gerade.»" },
        { wenn: function (m) { return m.weg === "ja"; }, dann: [
          { w: "*", t: STATION_STIMMEN.waage },
          { stelle: { wer: "bb", x: 560, b: 1 } },
          { w: "bb", m: 0, t: "Hallo, ihr zwei! Schon fertig? Wow. Mein Kopf ist eine Waage, die schief hängt. Churro rechnet gerade mit den Zehen." },
          { w: "sh", p: "ab/sh-schaemt", t: "Ja. Schon fertig." },
          { w: "*", t: "Es fühlt sich nicht an wie fertig. Es fühlt sich an wie weggerannt." }
        ], sonst: [
          { spiel: "waage" },
          { w: "dv", m: 1, t: "Sie hängt gerade! Alle drei Mal! Ich hätte nie gedacht, dass Rechnen sich so gut anfühlen kann." },
          { w: "sh", p: "spricht", t: "Du hast die Fünf gefunden. Ich die Zwei." },
          { w: "dv", m: 0, t: "Teamarbeit. Das sollte man ausstellen." }
        ] },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Station 3 – Zahlen im Museum ---------- */
      t6: [
        { musik: "nacht" }, { licht: "nacht" },
        { folgen: ["dv"] },
        { stadt: {
          ziel: "Station 3 ist im Museum. Es ist schon dunkel.",
          start: [990, 1205],
          punkte: [
            { id: "t6bb", wer: "bb", at: [640, 700], flip: true, name: "mit Biscoff und Churro reden", t: [
              { w: "bb", m: 1, t: "Wir haben die Waage geschafft! Nach siebzehn Versuchen! Churro hat gejubelt, und die Waage ist umgefallen." },
              { w: "cc", m: 1, t: "Das war der schönste Moment meines Lebens, Darling. Bis jetzt." },
              { wenn: function (m) { return geschummelt(m); }, dann: [
                { w: "sh", p: "ab/sh-schaemt", t: "Toll … wirklich toll." }
              ], sonst: [
                { w: "sh", p: "jubelt", t: "Wir auch! Viel Glück im Museum!" }
              ] }
            ] },
            { id: "t6museum", ort: "museum", name: "ins Museum gehen", ziel: true, t: [{ szene: "t6b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t6b: [
        { musik: "nacht" },
        { ort: MUSEUM, licht: "nacht" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "Im Museum hängen vier Bilderrahmen. Auf jedem steht eine Zahl. Der fünfte Rahmen ist leer." },
        { wenn: function (m) { return m.weg === "ja"; }, dann: [
          { w: "*", t: STATION_STIMMEN.zahlen },
          { stelle: { wer: "cn", x: 600, b: 0, flip: true } },
          { w: "cn", m: 0, t: "Ihr seid schon wieder vor uns. Erstaunlich. Ihr schaut die Rahmen ja nicht einmal an." },
          { w: "sh", p: "ab/sh-erschrocken", t: "Wir … sind einfach schnell." },
          { w: "cn", m: 0, t: "Hm. Schnell sein ist kein Verbrechen. Notiert." }
        ], sonst: [
          { spiel: "zahlen" },
          { w: "dv", m: 1, t: "Zweiunddreissig! Weil es immer doppelt wird! Das habe ICH gesehen. Das vergesse ich nie mehr." },
          { stelle: { wer: "cn", x: 600, b: 0, flip: true } },
          { w: "cn", m: 0, t: "Warum hat das Museum nie Hunger? Weil es immer satt-istisch ist. … Statistisch. Wegen der Zahlen." },
          { w: "sh", p: "ab/sh-lacht-verlegen", t: "Das … war ein Witz, oder?" }
        ] },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Der Bücherwurm ---------- */
      t7: [
        { musik: "spannend" },
        { ort: BIB, licht: "nacht" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "Zurück in der Bibliothek. Das letzte Rätsel hängt am Regal. Danach: der Bücherwurm-Weg zum Pokal." },
        { wenn: function (m) { return m.weg === "blick"; }, dann: [
          { w: "*", t: "Dough Vinci schaut schnell auf das Blatt. «Choc Noir», flüstert er. Sweetheart schreibt es auf." },
          { w: "sh", p: "besorgt", t: "Die Stationen haben sich gut angefühlt. Das hier nicht." }
        ] },
        { wenn: function (m) { return m.weg === "ja"; }, dann: [
          { w: "*", t: "«Choc Noir», sagt Dough Vinci, ohne das Regal anzuschauen. Sweetheart schreibt es auf." }
        ] },
        { wenn: function (m) { return !geschummelt(m); }, dann: [
          { spiel: "wer" },
          { w: "dv", m: 1, t: "Choc Noir steht ganz rechts! Weil wir es Schritt für Schritt herausgefunden haben!" }
        ] },
        { w: "*", t: "Jetzt noch der Bücherwurm-Weg. Wer zuerst beim Pokal ist, mit allen Lesezeichen, gewinnt. Das steht auf keinem Lösungsblatt." },
        { spiel: "wurm" },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Der schwere Pokal ---------- */
      t8: [
        { musik: "ruhig" },
        { wenn: function (m) { return geschummelt(m); }, dann: [{ szene: "sieg" }], sonst: [{ szene: "ehrlich" }] }
      ],
      ehrlich: [
        { musik: "froh" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: "Biscoff und Churro sind als Erste beim Pokal! Dann Sweetheart und Dough Vinci. Gold Standard und Choc Noir streiten noch über die Tabelle." },
        { w: "cc", m: 1, t: "Wir haben gewonnen? WIR? Biscoff!" },
        { w: "bb", m: 1, t: "Ich lese dir das ganze Buch vor! Mit allen Stimmen! Auch mit der vom Drachen!" },
        { w: "dv", m: 0, t: "Zweite. Hm." },
        { w: "dv", m: 1, t: "Aber weisst du was? Das mit den doppelten Zahlen habe ICH gesehen. Ich weiss jetzt, wie das geht. Das hätte mir das Blatt nicht beigebracht." },
        { w: "sh", p: "jubelt", t: "Und ich weiss, dass Choc Noirs Buch ganz rechts steht. Weil wir es herausgefunden haben." },
        { w: "cn", m: 0, t: "Natürlich steht mein Buch ganz rechts. Rechts steht immer der Detektiv." },
        { wenn: function (m) { return m.weg === "nein"; }, dann: [
          { wert: "mut", warum: "Sweetheart hat zu seinem Partner Nein gesagt, obwohl er Angst hatte, der Spielverderber zu sein." }
        ], sonst: [
          { wert: "integritaet", warum: "Sweetheart hat das Lösungsblatt nicht benutzt, obwohl es niemand gemerkt hätte. Lieber ehrlich Zweiter als heimlich Erster." }
        ] },
        { szene: "t9" }
      ],
      sieg: [
        { musik: "spannend" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: function (m) { return m.weg === "ja" ? "Die Bibliothekarin schaut auf die Uhr. «Alles richtig! Und so schnell! Das ist ein Rekord!»" : "Die Bibliothekarin schaut auf das Blatt. «Alles richtig! Ganz knapp vor Biscoff und Churro!»"; } },
        { w: "*", t: "Sie gibt Sweetheart und Dough Vinci den Bücherwurm-Pokal. Und das neue Buch." },
        { w: "dv", m: 1, t: "Danke, danke! Wir sind eben Genies!" },
        { w: "cc", m: 3, t: function (m) { return m.weg === "ja" ? "So schnell? Wir waren erst bei der Waage fertig. Wir haben so hart gearbeitet …" : "So knapp! Wir waren fast fertig …"; } },
        { w: "bb", m: 0, t: "Ihr seid echt gut. Gratuliere, Sweetheart. Ehrlich." },
        { w: "*", t: "Biscoff meint es ehrlich. Genau das macht es schlimm." },
        { pose: "besorgt" },
        { w: "sh", p: "besorgt", t: "Der Pokal ist schwer. Viel schwerer, als er aussieht." },
        { pose: null },
        { augen: {
          titel: "Der gleiche Sieg, vier Mal erlebt.",
          seiten: [
            ["cc", 3, "Wir haben jede Station selbst gelöst. Mit den Fingern. Ich war so stolz auf uns. Jetzt fühlt es sich an, als hätte es nicht gezählt."],
            ["bb", 0, "Ich gewinne nie etwas. Aber heute dachte ich: Vielleicht diesmal. Na ja. Die anderen waren eben schneller."],
            ["dv", 3, "Ich dachte, es ist nur ein Spiel. Nur ein Blatt. Aber Biscoff hat mir gratuliert, und ich konnte ihn nicht anschauen."],
            ["sh", "besorgt", "Ich habe den Pokal in der Hand und fühle mich nicht wie ein Gewinner. Ich fühle mich wie jemand, der etwas versteckt."]
          ],
          schluss: "Schummeln nimmt nicht nur den anderen etwas weg. Es nimmt auch einem selbst die Freude am Gewinnen."
        } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Wir müssen es sagen. Jetzt.»", tun: [
            { w: "dv", m: 3, t: "Bist du verrückt? Dann wissen alle, dass wir geschummelt haben!" },
            { w: "sh", p: "mutig", t: "Ja. Weil wir geschummelt haben." },
            { w: "dv", m: 0, t: "Dann sag es eben. Aber ohne mich." },
            { szene: "gestehen" } ] },
          { t: "Den Pokal still zu Biscoff und Churro bringen.", tun: [
            { w: "*", t: "Sweetheart stellt den Pokal vor Biscoff und Churro auf den Tisch." },
            { w: "bb", m: 2, t: "Was? Warum? Ihr habt doch gewonnen." },
            { w: "sh", p: "entschuldigt", t: "… Nein. Haben wir nicht. Ich muss euch etwas sagen." },
            { szene: "gestehen" } ] },
          { t: "Nichts sagen. Es ist doch nur ein Spiel.", tun: [
            { szene: "still" } ] }
        ] }
      ],
      gestehen: [
        { musik: "ruhig" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "sh", p: "entschuldigt", t: function (m) { return m.weg === "ja" ? "Wir haben auf das Lösungsblatt geschaut. Bei allen Rätseln. Der Pokal gehört Biscoff und Churro." : "Wir haben beim letzten Rätsel auf das Lösungsblatt geschaut. Der Pokal gehört Biscoff und Churro."; } },
        { szene: "gestehen2" }
      ],
      /* the confession itself: right away at night, or the next morning */
      gestehen2: [
        { musik: "ruhig" },
        { w: "*", t: "Es wird ganz still. Sogar die Bücher scheinen zu lauschen." },
        { w: "dv", m: 3, t: "… Es war meine Idee. Ich habe das Blatt gefunden. Sweetheart wollte zuerst nicht. Es tut mir leid." },
        { w: "sh", p: "erroetet", t: "Du … du bist doch mitgekommen." },
        { w: "dv", m: 0, t: "Ich wollte nicht, dass du alleine dastehst. Teams halten zusammen. Auch beim Zugeben." },
        { w: "cc", m: 3, t: "Ich bin enttäuscht, Darling. Wirklich. Aber … es ist mutig, dass ihr es sagt." },
        { w: "bb", m: 0, t: function (m, g) { return g.lupe === "sh" || g.lupe === "dv" ? "Ihr zwei sagt einfach immer die Wahrheit, oder? Wie bei Choc Noirs Lupe. Das mag ich." : "Ich nehme den Pokal. Aber nur, wenn ihr beim Vorlesen dabei seid. Mit Stimmen."; } },
        { w: "*", t: "Die Bibliothekarin gibt den Pokal Biscoff und Churro. Dann zwinkert sie Sweetheart zu. «Die Rätsel dürft ihr trotzdem lösen. Für euch selbst.»" },
        { merke: { geschummelt_gestanden: true } },
        { setze: { gestanden: true } },
        { wert: "ehrlichkeit", warum: function (m) { return m.spaet ? "Sweetheart hat geschummelt und eine Nacht lang geschwiegen. Am Morgen hat er es trotzdem zugegeben, obwohl es niemand gemerkt hätte." : "Sweetheart hat geschummelt. Dann hat er es vor allen zugegeben, obwohl es niemand gemerkt hätte."; } },
        { wert: "verantwortung", warum: "Er hat den Pokal zurückgegeben und dafür gesorgt, dass die Richtigen gewinnen." },
        { wenn: function (m) { return m.spaet; }, dann: [{ szene: "t10" }], sonst: [
          { ort: BIB, licht: "nacht" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 220 },
          { w: "*", t: "Als alle gehen, bleiben Sweetheart und Dough Vinci noch. Ohne Blatt. Nur für sich." },
          { spiel: "alle" },
          { w: "dv", m: 1, t: "Zweiunddreissig! Weil es immer doppelt wird! Weisst du was? Das fühlt sich viel besser an als der Pokal." },
          { szene: "t9" }
        ] }
      ],
      still: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Sweetheart geht mit dem Pokal nach Hause. Er stellt ihn ins Regal. Dann dreht er ihn um, damit er ihn nicht sehen muss." },
        { w: "*", t: "Das neue Buch liegt auf dem Tisch. Er liest die erste Seite dreimal. Er weiss danach immer noch nicht, was darauf steht." },
        { w: "sh", p: "besorgt", t: "Morgen. Vielleicht sage ich es morgen." },
        { setze: { nacht_still: true } },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Am Morgen danach ---------- */
      t9: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.nacht_still && !m.gestanden ? "Biscoff will heute in der Bibliothek vorlesen. Aber das Buch hast ja du." : "Heute Vormittag ist Vorlesestunde in der Bibliothek."; },
          start: [640, 1190],
          punkte: [
            { id: "t9dv", wer: "dv", at: [400, 720], name: "mit Dough Vinci reden", t: [
              { wenn: function (m) { return m.nacht_still; }, dann: [
                { w: "dv", m: 3, t: "Ich habe die ganze Nacht nicht geschlafen. Ich sehe immer Biscoffs Gesicht, wie er uns gratuliert." }
              ], sonst: [
                { w: "dv", m: 1, t: function (m) { return m.gestanden ? "Weisst du, was komisch ist? Ich habe noch nie so gut geschlafen. Nach dem Zugeben." : "Ich male ein Bild von der Waage. Sie hängt gerade. Ich nenne es «Gleichgewicht der Gefühle»."; } }
              ] }
            ] },
            { id: "t9cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { wenn: function (m) { return m.nacht_still; }, dann: [
                { w: "cc", m: 3, t: "Wir hatten fast gewonnen, Darling. Fast. Biscoff tut so, als wäre es egal. Aber er hat den Plan von gestern immer noch in der Tasche." }
              ], sonst: [
                { w: "cc", m: 1, t: "Biscoff übt seit Sonnenaufgang die Stimmen. Den Drachen. Die Prinzessin. Den Erzähler. Er ist heiser, aber glücklich." }
              ] }
            ] },
            { id: "t9bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, t: [
              { wenn: function (m) { return m.nacht_still && !m.gestanden; }, dann: [{ szene: "t9chance" }], sonst: [{ szene: "t10" }] }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9chance: [
        { musik: "spannend" },
        { ort: BIB, licht: "tag" }, { leute: [{ wer: "bb", x: 480, b: 1 }, { wer: "cc", x: 580, b: 1, flip: true }, { wer: "dv", x: 700, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "In der Bibliothek sitzen Biscoff und Churro. Biscoff hat ein altes Buch dabei. «Dann lese ich eben das hier vor», sagt er. «Das neue liest ja jetzt Sweetheart.»" },
        { w: "*", t: "Sweetheart hat das neue Buch unter dem Arm. Und den Pokal in der Tasche. Er fühlt sich an wie ein Stein." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Den Pokal und das Buch auf den Tisch legen und alles sagen.", tun: [
            { setze: { spaet: true } },
            { w: "sh", p: "entschuldigt", t: function (m) { return m.weg === "ja" ? "Biscoff, Churro … wir haben gestern geschummelt. Bei allen Rätseln. Ich konnte nicht schlafen. Der Pokal und das Buch gehören euch." : "Biscoff, Churro … wir haben gestern beim letzten Rätsel aufs Lösungsblatt geschaut. Ich konnte nicht schlafen. Der Pokal und das Buch gehören euch."; } },
            { szene: "gestehen2" } ] },
          { t: "Nichts sagen und ganz hinten zuhören.", tun: [
            { setze: { leise: true } },
            { szene: "t10" } ] }
        ] }
      ],

      /* ---------- Teil 10: Vorlesestunde ---------- */
      t10: [
        { musik: "froh" },
        { wenn: function (m) { return m.leise; }, dann: [{ szene: "t10leise" }] },
        { ort: BIB, licht: "tag" }, { leute: [{ wer: "dv", x: 330, b: 1 }, { wer: "bb", x: 470, b: 1 }, { wer: "cc", x: 600, b: 1, flip: true }, { wer: "gs", x: 725, b: 0, flip: true }] }, { sx: 190 },
        { w: "*", t: "Vorlesestunde! Biscoff sitzt auf dem grossen Sessel. Das neue Abenteuerbuch liegt auf seinen Knien. Der Bücherwurm-Pokal steht daneben." },
        { w: "bb", m: 1, t: "Kapitel eins. «Der Drache von Zürich.» … Moment. Welche Stimme soll der Drache haben?" },
        { frage: "Welche Stimme schlägt Sweetheart für den Drachen vor?", wahl: [
          { t: "Ganz tief und donnernd: «GRRROAAAR!»", tun: [
            { w: "bb", m: 1, t: "GRRROAAAR! … Hust. Hust. Churro, ein Glas Wasser, bitte." },
            { w: "*", t: "Alle lachen. Biscoff lacht am lautesten." } ] },
          { t: "Ganz hoch und piepsig. Ein kleiner Drache!", tun: [
            { w: "bb", m: 1, t: "«Ich bin der schrecklichste Drache der Welt!», piepst Biscoff." },
            { w: "*", t: "Churro kichert so sehr, dass sie vom Stuhl rutscht." } ] },
          { t: "Wie Choc Noir: geheimnisvoll und mit schlechten Witzen.", tun: [
            { w: "bb", m: 1, t: "«Warum spuckt der Drache Feuer? Weil er keinen Kochlöffel hat.» … Ist der von dir, Choc Noir?" },
            { w: "*", t: "Aus der hintersten Reihe hört man: «Der ist von mir. Und er ist gut.»" } ] }
        ] },
        { w: "*", t: "Biscoff liest. Mit allen Stimmen. Sweetheart hört zu. Es ist das beste Vorlesen, das er je gehört hat." },
        { wenn: function (m) { return !m.gestanden; }, dann: [{ szene: "augen" }], sonst: [{ szene: "schluss" }] }
      ],
      t10leise: [
        { musik: "traurig" },
        { ort: BIB, licht: "tag" }, { leute: [{ wer: "bb", x: 520, b: 1 }, { wer: "cc", x: 620, b: 1, flip: true }] }, { sx: 160 },
        { w: "*", t: "Biscoff liest aus dem alten Buch vor. Mit allen Stimmen. Er gibt sich so viel Mühe." },
        { w: "*", t: "Sweetheart sitzt ganz hinten. Das neue Buch liegt in seiner Tasche. Er hört kaum zu. Er denkt an den Pokal, der umgedreht in seinem Regal steht." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Ein Sieg, über den man sich nicht freuen kann. Vielleicht sage ich es doch noch. Irgendwann." },
        { szene: "schluss" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Die gleiche Rätselnacht, vier Mal erlebt.",
          seiten: [
            ["dv", 0, "Ich wollte einfach gewinnen. Und ich dachte, Sweetheart ist mein Partner, also muss er mitmachen. Jetzt bin ich froh, dass er Nein gesagt hat. Ein bisschen."],
            ["cc", 1, "Wir haben jede Station selbst gelöst. Und wir haben gewonnen! Ich wusste gar nicht, dass ich das kann."],
            ["bb", 1, "Ich gewinne nie etwas. Heute schon. Und es war echt."],
            ["sh", "denkt", "Es war schwer, Nein zu meinem Freund zu sagen. Aber unser zweiter Platz gehört wirklich uns."]
          ],
          schluss: "Zusammenhalten heisst nicht, alles zusammen zu machen. Ein echter Sieg und eine echte Niederlage fühlen sich beide ehrlicher an als ein geschummelter Sieg."
        } },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Gestern war Rätselnacht. Die Rätsel haben uns durch die ganze Stadt geführt. Dough Vinci hat das Lösungsblatt gefunden. «Nur dieses eine Mal», hat er gesagt. ";
            if (m.weg === "nein") return a + "Ich habe Nein gesagt. Er war zuerst sauer. Wir haben die Waage selbst ins Gleichgewicht gebracht und wurden Zweite. Dough Vinci hat sogar das Zahlenrätsel selbst gelöst.";
            if (m.weg === "melden") return a + "Wir haben das Blatt der Bibliothekarin gebracht. Dann war es für alle gleich schwer. Biscoff und Churro haben gewonnen, und heute hat Biscoff vorgelesen.";
            if (m.gestanden) return a + (m.weg === "ja" ? "Wir haben alles abgeschrieben und den Pokal bekommen. " : "Beim letzten Rätsel haben wir geschaut und knapp gewonnen. ") +
              (m.spaet ? "Der Pokal war so schwer, dass ich nicht schlafen konnte. Am Morgen habe ich es allen gesagt. Dough Vinci hat zu mir gehalten." : "Der Pokal war so schwer. Ich habe es allen gesagt. Dough Vinci ist mitgekommen. Am Ende haben wir die Rätsel doch noch selbst gelöst.");
            return a + "Wir haben geschummelt und den Pokal bekommen. Jetzt steht er umgedreht in meinem Regal. Biscoff hat aus einem alten Buch vorgelesen.";
          },
          auswahl: [
            "Ein geschummelter Sieg fühlt sich nicht wie ein Sieg an.",
            "Man kann seinen Freund mögen und trotzdem Nein sagen.",
            "Auch wenn es niemand merkt: Ich merke es.",
            "Zugeben ist schwer, aber danach ist es leichter.",
            "Verlieren kann sich ehrlicher anfühlen als gewinnen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
