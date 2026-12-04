/* =====================================================================
   Sweethearts Abenteuer – Kapitel 16: «Selber schuld?»
   Compassion · resentment · forgiveness · self-respect. In ten parts,
   one long week: Dough Vinci is nervous about his huge mural for the
   festival wall, and he is unfair to everyone: he pushes ahead in the
   queue, calls Biscoff's machine a «Schrotthaufen» and Sweetheart's
   heart painting «Kinderkram». Then a thunderstorm comes, the mural is
   still wet, and he needs help with the tarp. The format of this file
   (teile, stadt, folgen …) is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.selberschuld = "helfen"  helped at once
                    | "grenze"  helped and said clearly that it had hurt
                    | "holen"   fetched the others, who first said «selber schuld»
                    | "spaet"   went home first, ran back in the rain
                    | "morgen"  went home, helped the next morning
     g.selberschuld_vergeben = true | false   accepted Dough Vinci's apology now
   Refers to: g.nichtich (Kapitel 3), g.draussen / g.draussen_repariert
   (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MAUER = "spiel/dv/ort-festmauer.webp", CAFE = "spiel/gs/ort-cafe.webp", ZIMMER = "spiel/sh/ort-zimmer.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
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

  /* ---------- Teil 3 and 10: Sweethearts Herz (paint the dotted fields; own dots are allowed) ---------- */
  var HERZ = ["011000110", "111101111", "111111111", "111111111", "011111110", "001111100", "000111000", "000010000"];
  var FARBEN = ["#E5483B", "#F59AB5", "#F2B632", "#8FB84E", "#5AA0C8"];
  var HZ = 48, HX = 400 - 4.5 * HZ, HY = 140;
  function imHerz(c, r) { return HERZ[r] && HERZ[r].charAt(c) === "1"; }
  function machHerz(art) {
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team;
        t.sel = [4, 3]; t.bunt = {}; t.fertig = false;
        api.hinweis("Pfeile: Feld wählen. Leertaste: malen, nochmals: andere Farbe.");
      },
      taste: function (api, k) {
        var t = api.team;
        if (t.fertig) return;
        if (k === "left") t.sel[0] = Math.max(0, t.sel[0] - 1);
        if (k === "right") t.sel[0] = Math.min(8, t.sel[0] + 1);
        if (k === "up") t.sel[1] = Math.max(0, t.sel[1] - 1);
        if (k === "down") t.sel[1] = Math.min(7, t.sel[1] + 1);
        if (k !== "space") return;
        var key = t.sel[0] + "," + t.sel[1];
        t.bunt[key] = t.bunt[key] === undefined ? 0 : (t.bunt[key] + 1) % FARBEN.length;
        var alle = true;
        for (var r = 0; r < 8; r++) for (var c = 0; c < 9; c++) if (imHerz(c, r) && t.bunt[c + "," + r] === undefined) alle = false;
        if (alle) {
          t.fertig = true;
          var extra = Object.keys(t.bunt).filter(function (kk) { var p = kk.split(","); return !imHerz(+p[0], +p[1]); }).length;
          setTimeout(function () { api.fertig({ extra: extra }); }, 1800);
        }
      },
      tippen: function (api, x, y) {
        var c = Math.floor((x - HX) / HZ), r = Math.floor((y - HY) / HZ);
        if (c < 0 || c > 8 || r < 0 || r > 7) return;
        api.team.sel = [c, r]; spiel.taste(api, "space");
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team;
        if (art === "mauer") {
          api.raum(MAUER, "tag");
          c.fillStyle = "rgba(255,246,225,0.3)"; c.fillRect(0, 0, api.W, api.H);
        } else {
          api.raum(ZIMMER, "tag");
          c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
        }
        api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
        api.text(art === "mauer" ? "Ein Herz in der leeren Ecke" : "Sweethearts Herzchenbild", 400, 38, 21, api.INK, true);
        api.text(art === "mauer" ? "Male das Herz in die Ecke vom Wandbild. Ganz wie du willst." : "Male alle Felder mit Punkt aus. Wie du willst.", 400, 64, 14, api.INK);
        api.box(HX - 20, HY - 20, 9 * HZ + 40, 8 * HZ + 40, 14, art === "mauer" ? "#F3E2C7" : "#FFFDF4", 4);
        for (var r = 0; r < 8; r++) for (var cc = 0; cc < 9; cc++) {
          var x = HX + cc * HZ, y = HY + r * HZ, f = t.bunt[cc + "," + r];
          if (f !== undefined) { c.fillStyle = FARBEN[f]; api.rr(c, x + 3, y + 3, HZ - 6, HZ - 6, 10); c.fill(); }
          else if (imHerz(cc, r)) { c.fillStyle = "rgba(197,96,79,0.35)"; c.beginPath(); c.arc(x + HZ / 2, y + HZ / 2, 5, 0, Math.PI * 2); c.fill(); }
        }
        var s = t.sel; c.strokeStyle = "#3A1D12"; c.lineWidth = 4; api.rr(c, HX + s[0] * HZ + 1, HY + s[1] * HZ + 1, HZ - 2, HZ - 2, 10); c.stroke();
        var offen = 0; for (var r2 = 0; r2 < 8; r2++) for (var c2 = 0; c2 < 9; c2++) if (imHerz(c2, r2) && t.bunt[c2 + "," + r2] === undefined) offen++;
        var extra = Object.keys(t.bunt).filter(function (kk) { var p = kk.split(","); return !imHerz(+p[0], +p[1]); }).length;
        api.box(150, 566, 500, 30, 12, "#FFF6E1", 3);
        api.text(t.fertig ? "Fertig! " + (extra ? extra + " eigene Tupfen. Die gehören dazu." : "Ein ganzes Herz.") : "Noch " + offen + " Felder" + (extra ? " · eigene Tupfen: " + extra : ""), 400, 581, 15, api.INK);
        if (t.fertig) api.sh("herz", 700, 470, 120);
      },
      auto: function (api) {
        var t = api.team;
        for (var r = 0; r < 8; r++) for (var c = 0; c < 9; c++) if (imHerz(c, r)) t.bunt[c + "," + r] = (c + r) % 2;
        t.fertig = true; setTimeout(function () { api.fertig({ extra: 0 }); }, 300);
      }
    };
    return spiel;
  }

  /* ---------- Teil 8: tying down the tarp before the rain ---------- */
  var ECKEN = [
    { name: "oben links", x: 170, y: 150 }, { name: "oben rechts", x: 630, y: 150 },
    { name: "unten rechts", x: 630, y: 380 }, { name: "unten links", x: 170, y: 380 }
  ];
  var ZEIT = 45000, RUHIG = 0.36;
  function wind(t, now) {
    var s = (now - t.t0) / 1000;
    var w = 0.5 + 0.32 * Math.sin(s * 1.7) + 0.18 * Math.sin(s * 4.3 + 1);
    return Math.max(0, Math.min(1, w));
  }
  var plane = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team, now = performance.now();
      t.t0 = now; t.sel = 0; t.fest = [false, false, false, false]; t.msg = ""; t.msgT = 0; t.fertig = false;
      t.helfer = (api.m.helfer || []).slice();
      t.hilfeT = t.helfer.map(function (h, i) { return now + 9000 + i * 7000; });
      api.hinweis("← → eine Ecke wählen. Leertaste: festbinden, wenn der Wind gerade ruhig ist.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 3) % 4;
      if (k === "right") t.sel = (t.sel + 1) % 4;
      if (k === "up" || k === "down") t.sel = (t.sel + 2) % 4;
      if (k === "space") binde(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      var best = -1, bd = 120;
      ECKEN.forEach(function (e, i) { var d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { t.sel = best; binde(api, best); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, w = wind(t, now), rest = Math.max(0, ZEIT - (now - t.t0));
      api.raum(MAUER, "abend");
      c.fillStyle = "rgba(40,40,70," + (0.25 + 0.3 * (1 - rest / ZEIT)) + ")"; c.fillRect(0, 0, api.W, api.H);
      c.strokeStyle = "rgba(200,220,255,0.6)"; c.lineWidth = 2;
      var tropfen = Math.round(40 * (1 - rest / ZEIT));
      for (var i = 0; i < tropfen; i++) { var rx = (i * 97 + now * 0.3) % 800, ry = (i * 53 + now * 0.9) % 600; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 16); c.stroke(); }
      var flatter = function (i) { return t.fest[i] ? 0 : Math.sin(now / 90 + i) * 18 * (0.3 + w); };
      c.fillStyle = "rgba(74,120,170,0.88)"; c.strokeStyle = api.INK; c.lineWidth = 4;
      c.beginPath();
      c.moveTo(ECKEN[0].x + flatter(0), ECKEN[0].y + flatter(0));
      c.quadraticCurveTo(400, 150 + Math.sin(now / 130) * 14 * w, ECKEN[1].x + flatter(1), ECKEN[1].y - flatter(1));
      c.lineTo(ECKEN[2].x - flatter(2), ECKEN[2].y + flatter(2));
      c.quadraticCurveTo(400, 380 + Math.sin(now / 110) * 10 * w, ECKEN[3].x + flatter(3), ECKEN[3].y - flatter(3));
      c.closePath(); c.fill(); c.stroke();
      api.text("Plane", 400, 265, 30, "rgba(255,246,225,0.6)", true);
      ECKEN.forEach(function (e, n) {
        var sel = n === t.sel;
        c.fillStyle = t.fest[n] ? "#8FB84E" : sel ? "#F2B632" : "#FFF6E1"; c.strokeStyle = api.INK; c.lineWidth = sel ? 6 : 3;
        c.beginPath(); c.arc(e.x + flatter(n) * 0.5, e.y, 24, 0, Math.PI * 2); c.fill(); c.stroke();
        api.text(t.fest[n] ? "✓" : "?", e.x + flatter(n) * 0.5, e.y + 1, 20, api.INK, true);
      });
      api.box(40, 450, 330, 70, 16, "#FFF6E1", 3);
      api.text("Wind", 80, 478, 16, api.INK);
      api.box(120, 464, 230, 26, 12, "#EFE3CF", 2);
      c.fillStyle = "#8FB84E"; api.rr(c, 122, 466, 226 * RUHIG, 22, 10); c.fill();
      c.fillStyle = api.INK; c.fillRect(120 + 230 * w - 3, 458, 6, 38);
      api.text(w < RUHIG ? "ruhig: jetzt festbinden!" : "zu stark: warten", 235, 505, 14, w < RUHIG ? "#2F6B1E" : "#A23B2E");
      api.box(430, 450, 330, 70, 16, "#FFF6E1", 3);
      api.text("Bis der grosse Regen kommt", 595, 470, 14, api.INK);
      c.fillStyle = "#749CBE"; api.rr(c, 450, 486, 290 * rest / ZEIT, 20, 10); c.fill();
      t.helfer.forEach(function (h, n) { api.kopf(h, 1, 60 + n * 70, 120, 60); });
      if (t.msg && now - t.msgT < 1800) { api.box(150, 536, 500, 48, 16, "#F2B632", 3); api.text(t.msg, 400, 560, 15, api.INK); }
      t.hilfeT.forEach(function (zeit, n) {
        if (zeit && now > zeit && !t.fertig) {
          t.hilfeT[n] = 0;
          var offen = t.fest.indexOf(false);
          if (offen >= 0) { t.fest[offen] = true; t.msg = { gs: "Gold Standard", bb: "Biscoff", cc: "Charming Churro", cn: "Choc Noir" }[t.helfer[n]] + " hat eine Ecke festgebunden!"; t.msgT = now; pruefe(api); }
        }
      });
      if (!t.fertig && rest <= 0) { t.fertig = "tropfen"; t.msg = "Der Regen ist da! Ein paar Tropfen erwischen das Bild."; t.msgT = now; setTimeout(function () { api.fertig("tropfen"); }, 1600); }
      if (t.fertig === true) { api.box(220, 240, 360, 64, 18, "#8FB84E", 4); api.text("Die Plane hält!", 400, 272, 24, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.fest = [true, true, true, true]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function binde(api, i) {
    var t = api.team, now = performance.now();
    if (t.fest[i]) { t.msg = "Die Ecke " + ECKEN[i].name + " ist schon fest."; t.msgT = now; return; }
    if (wind(t, now) >= RUHIG) { t.msg = "Zu viel Wind! Die Plane reisst dir das Seil aus der Hand. Warte, bis es ruhiger ist."; t.msgT = now; return; }
    t.fest[i] = true; t.msg = "Festgebunden: " + ECKEN[i].name + "!"; t.msgT = now;
    pruefe(api);
  }
  function pruefe(api) {
    var t = api.team;
    if (!t.fertig && t.fest.every(Boolean)) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 1300); }
  }

  /* ---------- Teil 9: Tropfen wegwischen (a sponge against the running drops) ---------- */
  var tropfen = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team, now = performance.now();
      t.ziel = api.m.viele ? 12 : 8; t.da = []; t.gemacht = 0; t.weg = 0; t.sommer = 0; t.naechst = now + 500; t.x = 400; t.y = 320; t.fertig = false; t.wisch = 0;
      api.hinweis("Pfeile: Schwamm bewegen. Leertaste: wischen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.x = Math.max(110, t.x - 50);
      if (k === "right") t.x = Math.min(690, t.x + 50);
      if (k === "up") t.y = Math.max(140, t.y - 50);
      if (k === "down") t.y = Math.min(470, t.y + 50);
      if (k === "space") wische(api);
    },
    tippen: function (api, x, y) { var t = api.team; t.x = Math.max(110, Math.min(690, x)); t.y = Math.max(140, Math.min(470, y)); wische(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      api.raum(MAUER, "tag");
      c.fillStyle = "rgba(255,246,225,0.2)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Tropfen wegwischen", 400, 38, 21, api.INK, true);
      api.text("Erwischt: " + t.weg + " · Sommersprossen: " + t.sommer + " · noch " + Math.max(0, t.ziel - t.gemacht) + " kommen", 400, 64, 14, api.INK);
      if (!t.fertig && t.gemacht < t.ziel && now > t.naechst) {
        t.da.push({ x: 140 + Math.random() * 520, y: 150 + Math.random() * 80, farbe: FARBEN[Math.floor(Math.random() * FARBEN.length)] });
        t.gemacht++; t.naechst = now + 1700;
      }
      t.da = t.da.filter(function (d) {
        d.y += dt * 22;
        if (d.y > 480) { t.sommer++; (t.punkte || (t.punkte = [])).push([d.x, 480 + Math.random() * 30, d.farbe]); return false; }
        return true;
      });
      (t.punkte || []).forEach(function (p) { c.fillStyle = p[2]; c.beginPath(); c.arc(p[0], p[1], 5, 0, Math.PI * 2); c.fill(); });
      t.da.forEach(function (d) {
        c.fillStyle = d.farbe; c.strokeStyle = api.INK; c.lineWidth = 2;
        c.fillRect(d.x - 4, d.y - 60, 8, 60);
        c.beginPath(); c.arc(d.x, d.y, 9, 0, Math.PI * 2); c.fill(); c.stroke();
      });
      /* the sponge */
      var wackel = now - t.wisch < 250 ? Math.sin(now / 20) * 6 : 0;
      api.box(t.x - 36 + wackel, t.y - 24, 72, 48, 14, "#F7DC6F", 4);
      c.fillStyle = "rgba(255,255,255,0.7)"; [[-14, -6], [8, 4], [18, -10]].forEach(function (p) { c.beginPath(); c.arc(t.x + p[0] + wackel, t.y + p[1], 4, 0, Math.PI * 2); c.fill(); });
      api.kopf("dv", t.sommer > 3 ? 1 : 0, 730, 590, 90);
      if (!t.fertig && t.gemacht >= t.ziel && !t.da.length) {
        t.fertig = true;
        setTimeout(function () { api.fertig({ weg: t.weg, sommer: t.sommer }); }, 1400);
      }
      if (t.fertig) { api.box(220, 520, 360, 56, 16, "#8FB84E", 4); api.text(t.sommer ? "Fertig! Und ein paar Sommersprossen." : "Alles erwischt!", 400, 548, 19, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({ weg: t.ziel, sommer: 0 }); }, 300); }
  };
  function wische(api) {
    var t = api.team, vorher = t.da.length;
    t.wisch = performance.now();
    t.da = t.da.filter(function (d) { return Math.abs(d.x - t.x) > 46 || d.y < t.y - 40 || d.y - 60 > t.y + 30; });
    t.weg += vorher - t.da.length;
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }
  function ehrlichMitDV(g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }

  AB.add({
    id: "selberschuld", nr: 16, titel: "Selber schuld?",
    thema: "Mitgefühl · Groll · Vergebung",
    frage: "Muss ich jemandem helfen, der gemein zu mir war?",
    bild: MAUER, dauer: "etwa 40 Minuten · 10 Teile",
    text: "Die ganze Woche ist Dough Vinci zu allen fies. Auch zu Sweetheart. Dann zieht ein Gewitter auf, sein riesiges Wandbild ist noch nass, und er braucht Hilfe. Die anderen sagen: «Selber schuld.»",
    start: "t1",
    teile: [
      { titel: "Künstler zuerst!", zeit: "Montag", szene: "t1", text: "Im Café ist eine lange Schlange. Und Dough Vinci hat es sehr eilig." },
      { titel: "Schrotthaufen", zeit: "Dienstag", szene: "t2", text: "Biscoff zeigt Sweetheart seine neue Maschine. Sie ist fast fertig." },
      { titel: "Kinderkram", zeit: "Mittwoch", szene: "t3", text: "Sweetheart malt ein Bild für die Wand im Café. Mit viel Herz." },
      { titel: "Drei Wochen Arbeit", zeit: "Donnerstag", szene: "t4", text: "An der Festmauer wächst ein riesiges Bild. Und über dem Uetliberg etwas Dunkles." },
      { titel: "Das Gewitter kommt", zeit: "Donnerstagabend", szene: "t5", text: "Donner. Wind. Ein nasses Bild. Und ein Hilferuf." },
      { titel: "Allein im Regen?", zeit: "Donnerstagabend", szene: "t6", text: "Was jetzt passiert, entscheidet Sweetheart." },
      { titel: "Vier Ecken", zeit: "Im Gewitter", szene: "t7", text: "Eine Plane, vier Ecken und sehr viel Wind." },
      { titel: "Der Grund", zeit: "Danach", szene: "t8", text: "Unter der Plane ist es trocken. Jetzt wird geredet." },
      { titel: "Sommersprossen", zeit: "Freitagmorgen", szene: "t9", text: "Am Morgen danach gibt es Croissants. Und noch einiges zu tun." },
      { titel: "Ein Herz in der Ecke", zeit: "Freitagnachmittag", szene: "t10", text: "In einer Ecke des Wandbilds steht noch: «Hier fehlt noch etwas.»" }
    ],
    /* test paths: Teil 1, 2, 3, the decision in Teil 5, then what follows */
    auto: { "0": [0, 0, 0, 0, 0, 0, 0], "1": [1, 1, 1, 1, 1, 1, 1], "2": [2, 2, 2, 2, 2, 0, 0, 0], "3": [0, 1, 2, 3, 0, 2, 0, 0], "4": [1, 0, 1, 3, 1, 1, 0, 0, 1, 0] },
    spiele: { herz: machHerz("papier"), plane: plane, tropfen: tropfen, eckherz: machHerz("mauer") },
    szenen: {

      /* ---------- Teil 1: Künstler zuerst! ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Geh ins Café. Es ist Montag, und Montag ist Croissant-Tag.",
          start: [640, 1190],
          punkte: [
            { id: "t1bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Sweetheart! Meine neue Maschine ist fast fertig. Sie macht Seifenblasen. Mit Musik. Morgen zeige ich sie dir!" },
              { w: "sh", p: "jubelt", t: "Seifenblasen mit Musik? Da komme ich!" }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Dough Vinci hat heute schon zwei Leute angemotzt. Ich habe mitgezählt." },
              { w: "cn", m: 0, t: "Es ist erst neun Uhr. Ich habe mein Notizbuch gespitzt." }
            ] },
            { id: "t1cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 620, flip: true }] }, { sx: 260 },
              { w: "*", t: "Im Café ist eine lange Schlange. Vor Sweetheart warten drei Kinder. Sie zählen ihr Taschengeld für Croissants." },
              { stelle: { wer: "dv", x: 480, b: 2, flip: true } },
              { w: "dv", m: 2, t: "Entschuldigung! Künstler zuerst! Ich brauche drei Kaffee. Für die Kunst. Es ist ein Notfall." },
              { w: "*", t: "Dough Vinci drängelt sich ganz nach vorn. Vor die drei Kinder. Eines lässt vor Schreck einen Fünfräpper fallen." },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "«Dough Vinci, da stehen Kinder an. Hinten anstellen, bitte.»", tun: [
                  { setze: { t1: "gesagt" } },
                  { w: "dv", m: 0, t: "Kunst wartet nicht, Sweetheart! Kunst ist immer zuerst dran!" },
                  { w: "gs", m: 0, t: "Bei mir ist der zuerst dran, der zuerst da war. Auch Kunst. Du stehst hinten an, Dough Vinci." },
                  { w: "dv", m: 3, t: "Hmpf. Na gut. Aber ich stehe sehr ungeduldig hinten an." }
                ] },
                { t: "Nichts sagen. Wird schon nicht so schlimm sein.", tun: [
                  { setze: { t1: "still" } },
                  { pose: "ab/sh-schaemt" },
                  { w: "*", t: "Sweetheart schaut auf den Boden. Dough Vinci bekommt seine drei Kaffee und rauscht hinaus. Die Kinder schauen ihm nach." },
                  { pose: null },
                  { w: "gs", m: 3, t: "Ich hätte etwas sagen sollen. Ich war so überrascht, dass ich einfach Milch geschäumt habe." }
                ] },
                { t: "«Kunst dauert doch eh lange. Da kannst du auch kurz warten.»", tun: [
                  { setze: { t1: "witz" } },
                  { w: "*", t: "Die Kinder kichern. Ein bisschen." },
                  { w: "dv", m: 0, t: "Sehr witzig, Sweetheart. Ich lache später. Wenn ich Zeit habe." },
                  { w: "gs", m: 0, t: "Hinten anstellen, Dough Vinci. Auch Künstler." }
                ] }
              ] },
              { w: "gs", m: 3, t: "Er malt am grössten Bild, das Zürich je gesehen hat. Er ist im Stress. Trotzdem: So geht man nicht mit Leuten um." },
              { szene: "t2" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Schrotthaufen ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Biscoff wartet in der Werkstatt. Er will dir seine Maschine zeigen.",
          start: [628, 1000],
          punkte: [
            { id: "t2dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 2, t: "Keine Zeit! Wand! Farbe! Gewitter vielleicht! Weg da!" },
              { w: "*", t: "Dough Vinci rennt mit sieben Farbtöpfen vorbei. Einer tropft. Auf Sweethearts Fuss." },
              { w: "sh", p: "verwirrt", t: "… Danke? Jetzt habe ich einen blauen Zeh." }
            ] },
            { id: "t2werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [{ szene: "t2b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t2b: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 560, b: 1, flip: true }] }, { sx: 220 },
        { w: "bb", m: 1, t: "Ta-daa! Die Seifenblasen-Musik-Maschine! Sie ist noch nicht ganz fertig. Aber fast. Ein bisschen fast." },
        { erkunden: {
          ziel: "Schau dir Biscoffs Maschine an.",
          punkte: [
            { id: "hebel", x: 330, name: "den grossen Hebel anschauen", t: [
              { w: "bb", m: 2, t: "Nicht ziehen! Der macht Seifenblasen. Sollte er jedenfalls. Gestern hat er eine Socke gemacht." }
            ] },
            { id: "trichter", x: 450, name: "in den Trichter schauen", t: [
              { w: "*", t: "Im Trichter liegen: ein Löffel, drei Murmeln, ein Zettel mit «NICHT VERGESSEN: SEIFE» und keine Seife." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Biscoff … ich glaube, ich weiss, was fehlt." }
            ] },
            { id: "bb", x: 600, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Am Freitag stelle ich sie auf den Festplatz. Dann macht sie Seifenblasen fürs ganze Fest." }
            ] }
          ],
          fertig: function (m) { return m._v_bb && (m._v_hebel || m._v_trichter) ? [{ szene: "t2c" }] : null; }
        } }
      ],
      t2c: [
        { musik: "traurig" },
        { stelle: { wer: "dv", x: 170, b: 2 } },
        { w: "*", t: "Da schaut Dough Vinci zur Tür herein. Er sucht einen Pinsel. Er sieht die Maschine." },
        { w: "dv", m: 0, t: "Was ist DAS denn? Ein Schrotthaufen? Biscoff, räum das weg, bevor es jemand sieht." },
        { weg: "dv" },
        { w: "*", t: "Und weg ist er. Biscoff lässt den Schraubenzieher sinken. Ganz langsam." },
        { w: "bb", m: 3, t: "Ein Schrotthaufen. Vielleicht hat er recht." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Das ist kein Schrotthaufen. Das ist ein Noch-nicht-fertig.»", tun: [
            { w: "bb", m: 2, t: "Ein Noch-nicht-fertig. … Das klingt viel besser. Das schreibe ich auf ein Schild." }
          ] },
          { t: "«Er hat es bestimmt nicht so gemeint.»", tun: [
            { w: "bb", m: 3, t: "Doch. Er hat es so gesagt. Das ist auch eine Art zu meinen." },
            { w: "sh", p: "denkt", t: "Stimmt. Ich wollte, dass es weniger wehtut. Aber es tut trotzdem weh." }
          ] },
          { t: "Sich einfach neben ihn setzen.", tun: [
            { pose: "ab/sh-sitzt-neben" },
            { w: "*", t: "Sweetheart setzt sich neben Biscoff. Die Maschine macht ein leises «Plopp». Eine einzige Seifenblase steigt auf." },
            { w: "bb", m: 1, t: "Hast du das gesehen? Sie hat es gehört. Sie will mich trösten." },
            { pose: null }
          ] }
        ] },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Kinderkram ---------- */
      t3: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Mittwoch. Im Café gibt es eine «Wand für alle». Jeder darf etwas aufhängen. Sweetheart malt ein Bild dafür." },
        { w: "sh", p: "ab/sh-schreibt-tisch", t: "Ein Herz. Ein grosses. Mit allen Farben, die ich mag." },
        { spiel: "herz" },
        { w: "sh", p: "jubelt", t: function (m) { var e = (m.spiel_herz && m.spiel_herz.extra) || 0; return e ? "Fertig! Und meine eigenen Tupfen machen es noch schöner." : "Fertig! Das hänge ich gleich im Café auf."; } },
        { stadt: {
          ziel: "Bring dein Bild ins Café an die «Wand für alle».",
          start: [640, 1190],
          punkte: [
            { id: "t3cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 620, flip: true }, { wer: "cc", x: 500, flip: true }] }, { sx: 240 },
              { w: "*", t: "Sweetheart hängt sein Bild an die Wand. Charming Churro klatscht. Gold Standard holt extra eine goldene Reisszwecke." },
              { w: "cc", m: 1, t: "Darling, das ist so fröhlich! Da wird man ja schon vom Anschauen satt." },
              { stelle: { wer: "dv", x: 380, b: 0, flip: true } },
              { w: "dv", m: 0, t: "Herzchen? Kinderkram. Wie im Kindergarten. Ich male hier ein Wandbild für die ganze Stadt, und ihr hängt Herzchen auf." },
              { w: "*", t: "Es wird still im Café. Sogar die Kaffeemaschine hört auf zu zischen." },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "«Das hat wehgetan, Dough Vinci.»", tun: [
                  { setze: { t3: "gesagt" } },
                  { w: "dv", m: 0, t: "Ich habe keine Zeit für Gefühle. Ich habe ein Wandbild." },
                  { w: "cc", m: 3, t: "Für Gefühle hat man immer Zeit, Darling. Die warten nicht auf einen Termin." }
                ] },
                { t: "Lachen, als wäre es egal.", tun: [
                  { setze: { t3: "gelacht" } },
                  { w: "sh", p: "ab/sh-lacht-verlegen", t: "Haha. Ja. Kinderkram. Total." },
                  { w: "*", t: "Alle lachen ein bisschen mit. Nur Sweethearts Herz lacht nicht mit." }
                ] },
                { t: "Das Bild still wieder abhängen.", tun: [
                  { setze: { t3: "abgehaengt" } },
                  { w: "*", t: "Sweetheart nimmt das Bild von der Wand. Die goldene Reisszwecke legt er Gold Standard in die Hand." },
                  { w: "gs", m: 3, t: "Du musst es nicht abhängen, Sweetheart." }
                ] }
              ] },
              { weg: "dv" },
              { w: "*", t: "Am Abend rollt Sweetheart sein Herzchenbild zusammen und schiebt es unters Bett. Ganz nach hinten. Zu den Staubmäusen." },
              { w: "sh", p: "ab/sh-traurig-herz", t: "Kinderkram." },
              { szene: "t4" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Drei Wochen Arbeit ---------- */
      t4: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Geh zur Festmauer beim Festplatz.",
          start: [640, 1190],
          punkte: [
            { id: "t4gs", wer: "gs", at: [880, 745], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Ich habe ein Schild gemacht: «Hinten anstellen. Auch für Künstler.» Mit Zeichnung." },
              { w: "gs", m: 3, t: "Die Zeichnung ist ein Pinsel mit einem traurigen Gesicht. Ich bin kein guter Zeichner. Aber ich bin ein guter Schild-Aufhänger." }
            ] },
            { id: "t4cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Wetterbericht vom Detektiv: Gewitter um sechs. Siebenundachtzig Prozent. Ich habe nachgerechnet." },
              { w: "cn", m: 0, t: "Die restlichen dreizehn Prozent sind Hagel." }
            ] },
            { id: "t4mauer", ort: "festplatz", name: "zur Festmauer gehen", ziel: true, t: [{ szene: "t4b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4b: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [{ id: "dvmalt", bild: "spiel/dv/dv-malt.webp", x: 560, h: 220 }] }, { sx: 200 },
        { w: "*", t: "Am Nachmittag kommt Sweetheart an der Festmauer vorbei. Dough Vinci malt wie ein Wirbelwind." },
        { erkunden: {
          ziel: "Schau dich an der Festmauer um.",
          punkte: [
            { id: "bild", x: 400, name: "das Wandbild ansehen", t: [
              { w: "*", t: "Das Wandbild ist riesig. Die ganze Stadt ist darauf: die Limmat, das Grossmünster, das Café, der Brunnen. Und alle DARLINGS, wie sie zusammen feiern." },
              { w: "sh", p: "denkt", t: "Es ist … wunderschön. Das ärgert mich fast ein bisschen." },
              { w: "*", t: "In einer Ecke ist noch Platz. Dort steht mit Bleistift: «Hier fehlt noch etwas.»" }
            ] },
            { id: "himmel", x: 680, name: "in den Himmel schauen", t: [
              { w: "*", t: "Über dem Uetliberg türmen sich dunkle Wolken. Ein fernes Grollen." },
              { w: "sh", p: "besorgt", t: "Das sieht nach Gewitter aus. Und das Bild ist noch ganz nass." }
            ] },
            { id: "dv", x: 560, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Nicht jetzt, Sweetheart. Ich habe keine Zeit für Herzchen." },
              { w: "sh", p: "besorgt", t: "(Schon wieder.)" }
            ] }
          ],
          fertig: function (m) { return m._v_bild && m._v_himmel ? [{ szene: "t5" }] : null; }
        } }
      ],

      /* ---------- Teil 5: Das Gewitter kommt ---------- */
      t5: [
        { musik: "spannend" },
        { ort: MAUER, licht: "nacht" },
        { leute: [{ wer: "dv", x: 560, b: 2, flip: true }, { wer: "gs", x: 120 }, { wer: "bb", x: 230 }] }, { sx: 360 },
        { w: "*", t: "Ein Donnerschlag. Wind reisst an den Fahnen. Die ersten Tropfen fallen." },
        { w: "dv", m: 2, t: "Das Gewitter! Das Bild ist noch nass! Ich brauche Hilfe mit der Plane! Bitte! Irgendwer!" },
        { w: "bb", m: 3, t: "Ach, jetzt braucht er plötzlich den Schrotthaufen-Erfinder." },
        { w: "bb", m: 0, t: "Selber schuld. Ich helfe keinem, der so gemein war." },
        { w: "gs", m: 3, t: "Ich muss … die Stühle vom Café reinholen. Ganz dringend." },
        { weg: "gs" }, { weg: "bb" },
        { w: "dv", m: 3, t: "Sweetheart? … Bitte?" },
        { inneres: {
          frage: "Dough Vinci braucht Hilfe. Ausgerechnet er.",
          gedanken: [
            { name: "Kränkung", farbe: "#B9705A", t: "Er hat mein Bild «Kinderkram» genannt. Vor allen. Es liegt jetzt unter meinem Bett." },
            { name: "Schadenfreude", farbe: "#A68A64", t: "Ein ganz kleines bisschen denke ich: Jetzt weiss er mal, wie das ist." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Drei Wochen Arbeit. Wenn es richtig regnet, läuft alles davon." },
            { name: "Selbstachtung", farbe: "#E08A4A", t: "Wenn ich helfe, heisst das nicht, dass das von vorher okay war." },
            { name: "Erinnerung", farbe: "#8C6BB1", t: function (m, g) { return ehrlichMitDV(g) ? "Als mir in seinem Atelier der Farbtopf umgekippt ist, war er wütend. Und dann hat er mir trotzdem eine Chance gegeben." : "Wer gemein war, darf trotzdem Hilfe bekommen. Oder? Ich weiss es nicht genau."; } }
          ],
          schluss: "Groll ist ein Gefühl, und Gefühle sind erlaubt. Helfen und sagen, dass es wehgetan hat: Das geht beides gleichzeitig."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Sofort helfen. Reden kann man später.", tun: [
            { setze: { weg: "helfen" } },
            { w: "sh", p: "mutig", t: "Wo ist die Plane?" },
            { w: "dv", m: 2, t: "Du … hilfst mir? Da drüben! Aber wir brauchen noch Seile und Gewichte!" },
            { szene: "t6" }
          ] },
          { t: "Helfen. Aber zuerst sagen, dass es wehgetan hat.", tun: [
            { setze: { weg: "grenze" } },
            { w: "sh", p: "mutig", t: "Ich helfe dir. Und danach reden wir über «Kinderkram». Das war nicht okay." },
            { w: "dv", m: 2, t: "… Abgemacht. Danach. Versprochen. Wir brauchen noch Seile und Gewichte!" },
            { szene: "t6" }
          ] },
          { t: "Die anderen holen. Zusammen geht es schneller.", tun: [
            { setze: { weg: "holen" } },
            { w: "sh", p: "spricht", t: "Halt die Plane fest, so gut es geht. Ich hole die anderen!" },
            { szene: "t6" }
          ] },
          { t: "«Selber schuld.» Und nach Hause gehen.", tun: [
            { setze: { weg: "weg" } },
            { w: "sh", p: "besorgt", t: "Selber schuld, Dough Vinci." },
            { w: "*", t: "Sweetheart dreht sich um und geht. Hinter ihm flattert die Plane im Wind." },
            { szene: "t6" }
          ] }
        ] }
      ],

      /* ---------- Teil 6: Allein im Regen? ---------- */
      t6: [
        { musik: "spannend" },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [{ szene: "t6holen" }] },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [{ szene: "t6fenster" }] },
        { ort: MAUER, licht: "nacht" }, { leute: [{ wer: "dv", x: 600, b: 2, flip: true }] }, { sx: 300 },
        { w: "dv", m: 2, t: "Die Plane habe ich. Aber ohne Seile und Gewichte fliegt sie davon wie ein Drachen!" },
        { erkunden: {
          ziel: "Such Seile, Gewichte und Klammern für die Plane.",
          punkte: [
            { id: "seil", x: 130, name: "beim Malgerüst suchen", t: [
              { w: "*", t: "Am Malgerüst hängen zwei lange Seile. Eines ist voller Farbe. Es ist jetzt ein Regenbogen-Seil." },
              { setze: { seil: true } }
            ] },
            { id: "steine", x: 290, name: "beim Blumenkasten suchen", t: [
              { w: "*", t: "Neben dem Blumenkasten liegen vier schwere Pflastersteine. Perfekte Gewichte. Sweetheart schleppt sie einzeln. Sie sind sehr schwer. Er ist sehr mutig." },
              { setze: { steine: true } }
            ] },
            { id: "koffer", x: 720, name: "in Dough Vincis Malkoffer schauen", t: [
              { w: "*", t: "Im Malkoffer: Pinsel, Farbe, ein halbes Sandwich und vier grosse Klammern." },
              { w: "dv", m: 0, t: "Das Sandwich ist auch wichtig. Aber nicht jetzt." },
              { setze: { klammern: true } }
            ] }
          ],
          fertig: function (m) { return m.seil && m.steine && m.klammern ? [{ w: "dv", m: 1, t: "Alles da! Jetzt die Ecken. Schnell!" }, { szene: "t7" }] : null; }
        } }
      ],
      t6holen: [
        { musik: "spannend" }, { licht: "nacht" },
        { stadt: {
          ziel: "Lauf durch den Regen ins Café. Gold Standard und Biscoff sind dort.",
          start: [628, 1000],
          punkte: [
            { id: "t6cafe", ort: "cafe", name: "ins Café rennen", ziel: true, t: [
              { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 560, flip: true }, { wer: "bb", x: 680, flip: true }] }, { sx: 330 },
              { w: "*", t: "Sweetheart rennt ins Café. Gold Standard trägt Stühle herein. Biscoff sitzt am Fenster und schaut demonstrativ nicht hinaus." },
              { w: "sh", p: "mutig", t: "Dough Vinci schafft die Plane nicht allein. Kommt ihr mit?" },
              { w: "bb", m: 3, t: "Selber schuld. Er hat Schrotthaufen gesagt." },
              { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
                { t: "«Er war gemein. Ja. Aber das Bild kann nichts dafür. Da sind wir alle drauf.»", raus: true, tun: [
                  { w: "bb", m: 2, t: "Wir sind alle drauf? … Ich auch?" },
                  { w: "sh", p: "spricht", t: "Du auch. Mit deiner Tasse." },
                  { setze: { bbkommt: true } }
                ] },
                { t: "«Ich verstehe dich. Du musst nicht. Ich frage nur.»", raus: true, tun: [
                  { w: "bb", m: 0, t: function (m, g) { return bbFreund(g) ? "… Du hast mir auch einmal geholfen, als mich keiner im Team wollte. Na gut. Ich komme." : "… Na gut. Ich komme. Aber ich sage ihm danach meine Meinung."; } },
                  { setze: { bbkommt: true } }
                ] },
                { t: "«Ihr seid genauso gemein wie er, wenn ihr nicht helft!»", tun: [
                  { w: "bb", m: 3, t: "Ach so. Jetzt bin ICH der Gemeine?" },
                  { w: "sh", p: "denkt", t: "(So überzeuge ich niemanden. Ich versuche es anders.)" }
                ] }
              ] },
              { w: "gs", m: 0, t: "Die Stühle können warten. Ehrlich gesagt waren die gar nicht nass." },
              { setze: { helfer: ["gs", "bb"] } },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t6fenster: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 }, { pose: "besorgt" },
        { w: "*", t: "Zu Hause schaut Sweetheart aus dem Fenster. Es blitzt. Unten an der Festmauer kämpft eine kleine bunte Mütze mit einer riesigen Plane. Allein." },
        { w: "sh", p: "besorgt", t: "Selber schuld. Hab ich gesagt." },
        { w: "*", t: "Unter dem Bett raschelt etwas. Das zusammengerollte Herzchenbild. Der Wind drückt durchs Fenster." },
        { w: "sh", p: "besorgt", t: "Warum fühlt es sich dann nicht richtig an?" },
        { pose: null },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Die Jacke packen und zurückrennen.", tun: [
            { setze: { weg: "spaet" } },
            { szene: "t6rennen" }
          ] },
          { t: "Den Vorhang zuziehen.", tun: [
            { setze: { weg: "morgen" } },
            { w: "*", t: "Sweetheart zieht den Vorhang zu. Die ganze Nacht prasselt der Regen ans Fenster. Er schläft schlecht." },
            { szene: "t7" }
          ] }
        ] }
      ],
      t6rennen: [
        { musik: "spannend" }, { licht: "nacht" },
        { stadt: {
          ziel: "Renn durch den Regen zurück zur Festmauer!",
          start: [640, 1190],
          punkte: [
            { id: "t6rennenfest", ort: "festplatz", name: "zur Festmauer rennen", ziel: true, t: [
              { w: "*", t: "Sweetheart rennt durch den Regen. Die Pfützen spritzen bis zu den Ohren." },
              { w: "dv", m: 2, t: "Sweetheart? Du bist zurückgekommen?" },
              { w: "sh", p: "mutig", t: "Ich weiss, was ich gesagt habe. Jetzt helfe ich trotzdem. Wo sind die Ecken?" },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: Vier Ecken ---------- */
      t7: [
        { musik: "spannend" },
        { wenn: function (m) { return m.weg === "morgen"; }, dann: [{ szene: "t7morgen" }] },
        { ort: MAUER, licht: "nacht" }, { leute: [] },
        { w: "dv", m: 2, t: "Vier Ecken! Jede muss festgebunden werden. Aber nur, wenn der Wind kurz Pause macht!" },
        { spiel: "plane" },
        { szene: "t8" }
      ],
      t7morgen: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "tag" },
        { leute: [{ wer: "dv", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Am nächsten Morgen. Ein Teil des Wandbilds ist verlaufen. Das Grossmünster hat jetzt lange Tränen. Die Limmat ist in den Himmel geflossen." },
        { w: "dv", m: 3, t: "Ach. Du bist es." },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Es tut mir leid, dass ich gegangen bin. Kann ich beim Neumalen helfen?»", raus: true, tun: [
            { w: "dv", m: 2, t: "Du willst … helfen? Nach allem, was ich gesagt habe?" },
            { w: "sh", p: "entschuldigt", t: "Ich war wütend auf dich. Das bin ich immer noch ein bisschen. Aber das Bild hat das nicht verdient. Und du auch nicht, dass alle weggehen." }
          ] },
          { t: "«Siehst du. Das kommt davon.»", tun: [
            { w: "dv", m: 3, t: "Ja. Ich weiss. Danke, dass du es noch einmal sagst." },
            { w: "sh", p: "denkt", t: "(Das hat sich gar nicht so gut angefühlt, wie ich dachte.)" }
          ] }
        ] },
        { w: "dv", m: 0, t: "Heute Nachmittag kommt das nächste Gewitter. Wenn wir bis dahin neu malen, muss die Plane diesmal halten." },
        { w: "*", t: "Sie malen den ganzen Morgen. Die Tränen am Grossmünster werden zu Regenbogenstreifen. Dough Vinci sagt, das sei Absicht gewesen. Natürlich." },
        { w: "*", t: "Am Nachmittag wird der Himmel wieder schwarz." },
        { licht: "nacht" }, { leute: [] },
        { w: "dv", m: 2, t: "Vier Ecken! Jede muss festgebunden werden. Aber nur, wenn der Wind kurz Pause macht!" },
        { spiel: "plane" },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Der Grund ---------- */
      t8: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "nacht" },
        { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 330 },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [{ stelle: { wer: "gs", x: 130 } }, { stelle: { wer: "bb", x: 680, flip: true } }] },
        { w: "*", t: function (m) {
          return m.spiel_plane === "tropfen" ? "Der Regen trommelt auf die Plane. Ein paar Tropfen haben das Bild erwischt: kleine Sprenkel, überall." : "Der Regen trommelt auf die Plane. Darunter bleibt das Bild trocken.";
        } },
        { w: "dv", m: 3, t: "Danke. Ich … war diese Woche ziemlich fies. Zu allen." },
        { wenn: function (m) { return m.weg === "grenze"; }, dann: [
          { w: "sh", p: "mutig", t: "Ja. Und jetzt reden wir über «Kinderkram». Das hat wehgetan. Ich habe mein Bild danach unters Bett gelegt." }
        ], sonst: [
          { w: "sh", p: "ab/sh-traurig-herz", t: "Ja. «Kinderkram» hat wehgetan. Mein Bild liegt seitdem unter dem Bett." }
        ] },
        { w: "dv", m: 0, t: "Ich hatte so Angst, dass das Wandbild nicht rechtzeitig fertig wird. Da habe ich alle angemotzt, die mir zu nahe kamen." },
        { w: "dv", m: 3, t: "Das ist keine Entschuldigung. Es ist nur der Grund. Die Entschuldigung kommt jetzt: Es tut mir leid. Dein Herzchenbild ist kein Kinderkram. Es ist … ehrlich." },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [
          { w: "dv", m: 3, t: "Biscoff. Deine Maschine ist kein Schrotthaufen. Sie ist … ein sehr mutiger Haufen." },
          { w: "bb", m: 1, t: "Ein mutiger Haufen! Das schreibe ich drauf! Gleich neben «Noch-nicht-fertig»." },
          { w: "dv", m: 0, t: "Und Gold Standard: Nächstes Mal stehe ich hinten an. Hinter den Kindern." },
          { setze: { allen: true } }
        ] },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Danke. Ich nehme die Entschuldigung an.»", tun: [
            { setze: { vergeben: true } },
            { w: "dv", m: 1, t: "Wirklich? Einfach so?" },
            { w: "sh", p: "herz", t: "Nicht einfach so. Weil du genau gesagt hast, was nicht okay war." }
          ] },
          { t: "«Danke. Aber ich brauche noch ein bisschen Zeit.»", tun: [
            { setze: { vergeben: false, zeit: true } },
            { w: "dv", m: 0, t: "Das ist fair. Ich warte. Ich bin zwar nicht gut im Warten. Aber ich übe." }
          ] },
          { t: "«Sag das bitte auch Biscoff und Gold Standard.»", wenn: function (m) { return m.weg !== "holen"; }, tun: [
            { setze: { vergeben: false, weitersagen: true } },
            { w: "dv", m: 2, t: "Allen? … Ja. Du hast recht. Morgen früh. Mit Croissants. Und ohne mich vorzudrängeln." }
          ] }
        ] },
        { wert: "mitgefuehl", warum: function (m) { return m.weg === "spaet" || m.weg === "morgen" ? "Sweetheart ist zuerst gegangen. Dann hat er gemerkt: Dough Vinci allein im Regen, das lässt ihn nicht los. Und er ist zurückgekommen." : "Dough Vinci war gemein zu ihm. Sweetheart hat ihm trotzdem geholfen, als er in Not war."; } },
        { wenn: function (m) { return m.weg === "grenze" || m.zeit; }, dann: [
          { wert: "selbstachtung", warum: "Sweetheart hat geholfen und trotzdem klar gesagt, dass es wehgetan hat. Und dass er Zeit braucht, wenn er Zeit braucht." }
        ] },
        { wenn: function (m) { return m.vergeben; }, dann: [
          { wert: "vergebung", warum: "Sweetheart hat die Entschuldigung angenommen. Nicht weil er musste, sondern weil Dough Vinci genau gesagt hat, was nicht okay war." }
        ] },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [
          { wert: "zivilcourage", warum: "Alle haben «selber schuld» gesagt. Sweetheart hat trotzdem gefragt, ob sie mitkommen, ohne jemanden schlechtzumachen." }
        ] },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Sommersprossen ---------- */
      t9: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.allen || m._v_t9cafe ? "Geh zur Festmauer. Dough Vinci wartet dort." : "Dough Vinci geht mit Croissants ins Café. Geh auch hin."; },
          start: [640, 1190],
          punkte: [
            { id: "t9cafe", ort: "cafe", name: "ins Café gehen", ziel: true, wenn: function (m) { return !m.allen; }, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 620, flip: true }, { wer: "bb", x: 720, flip: true }, { wer: "dv", x: 430, b: 0, flip: true }] }, { sx: 240 },
              { w: "*", t: "Freitagmorgen im Café. Dough Vinci steht in der Schlange. Ganz hinten. Mit einer Tüte Croissants." },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "Sich neben Dough Vinci stellen.", tun: [
                  { setze: { daneben: true } },
                  { w: "dv", m: 1, t: "Du stellst dich neben mich? Dann zittere ich nur noch halb so stark." }
                ] },
                { t: "Beim Fenster warten. Das muss er selbst machen.", tun: [
                  { w: "sh", p: "denkt", t: "(Das ist seine Entschuldigung. Ich bin da, aber reden muss er selbst.)" }
                ] }
              ] },
              { w: "dv", m: 3, t: "Gold Standard. Am Montag habe ich mich vorgedrängelt. Vor drei Kindern. Das war nicht okay. Hier: Croissants. Für die Kinder. Und eins für dich." },
              { w: "gs", m: 1, t: "Angenommen. Und das Schild «Hinten anstellen» lasse ich trotzdem hängen. Es ist mein bestes Schild." },
              { w: "dv", m: 3, t: "Biscoff. Deine Maschine ist kein Schrotthaufen. Sie ist … ein sehr mutiger Haufen." },
              { w: "bb", m: 1, t: "Ein mutiger Haufen! Das schreibe ich drauf! Gleich neben «Noch-nicht-fertig»." },
              { setze: { allen: true } }
            ] },
            { id: "t9cafeH", ort: "cafe", name: "Croissants holen", wenn: function (m) { return m.allen && !m._v_t9cafe; }, t: [
              { w: "*", t: "Im Café hängt ein neues Schild: «Hinten anstellen. Auch für Künstler.» Darunter hat jemand einen Pinsel gemalt, der lächelt." },
              { w: "gs", m: 1, t: "Das hat Dough Vinci heute Morgen dazugemalt. Er stand dabei ganz hinten in der Schlange." }
            ] },
            { id: "t9mauer", ort: "festplatz", name: "zur Festmauer gehen", ziel: true, wenn: function (m) { return m.allen; }, t: [{ szene: "t9b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9b: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [{ wer: "dv", x: 600, b: 0, flip: true }] }, { sx: 300 },
        { setze: { viele: false } },
        { wenn: function (m) { return m.spiel_plane === "tropfen" || m.weg === "morgen"; }, dann: [{ setze: { viele: true } }] },
        { w: "dv", m: 0, t: function (m) { return m.viele ? "Unter der Plane ist das Bild noch feucht. Und es tropft und läuft. Hilfst du mir mit dem Schwamm?" : "Die Plane hat gehalten. Nur am Rand ist Regen reingespritzt. Jetzt laufen ein paar Tropfen. Hilfst du mir?"; } },
        { spiel: "tropfen" },
        { w: "dv", m: 1, t: function (m) { var s = (m.spiel_tropfen && m.spiel_tropfen.sommer) || 0; return s ? "Das Bild hat Sommersprossen bekommen. … Eigentlich schön. Ich lasse sie." : "Alles erwischt! Du bist ein Schwamm-Künstler. Das ist eine echte Kunstrichtung. Jetzt schon."; } },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Ein Herz in der Ecke ---------- */
      t10: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [{ wer: "dv", x: 620, b: 0, flip: true }] }, { sx: 300 },
        { w: "dv", m: 1, t: "Und weisst du, was in der leeren Ecke fehlt? Da, wo «Hier fehlt noch etwas» steht?" },
        { w: "dv", m: 1, t: "Ein Herz. Malst du es? Du malst die ehrlichsten Herzen von Zürich." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Ein Kinderkram-Herz?»", tun: [
            { w: "dv", m: 1, t: "Das schönste Kinderkram-Herz von ganz Zürich. Ich habe mich geirrt. Kinderkram ist das Beste, was es gibt." }
          ] },
          { t: "«Ja. Aber ich male es so, wie ICH will.»", tun: [
            { w: "dv", m: 1, t: "Genau so soll es sein. Ich mische nur die Farben. Und ich sage nichts. Gar nichts. Versprochen." }
          ] }
        ] },
        { spiel: "eckherz" },
        { w: "*", t: "Das Herz leuchtet in der Ecke. Darunter schreibt Dough Vinci ganz klein: «Gemalt von Sweetheart.»" },
        { wenn: function (m) { return m.vergeben; }, dann: [
          { w: "sh", p: "ab/sh-geruehrt", t: "Weisst du was? Heute Abend hole ich mein Herzchenbild unter dem Bett hervor. Es kommt wieder an die Wand." }
        ], sonst: [
          { w: "sh", p: "spricht", t: "Danke, dass du mich fragst. Ich bin noch nicht ganz fertig mit Verzeihen. Aber das Herz ist fertig." },
          { w: "dv", m: 0, t: "Das ist mehr, als ich verdient habe. Ich warte. Ich übe immer noch." }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Dieselbe Woche, vier Mal erlebt.",
          seiten: [
            ["dv", 3, "Ich hatte Angst um mein Bild. Da war ich zu allen gemein. Und dann habe ich gemerkt: Wenn alle «selber schuld» sagen, stehe ich allein im Regen."],
            ["bb", function (m) { return m.weg === "holen" ? 1 : 3; }, function (m) { return m.weg === "holen" ? "Schrotthaufen hat wehgetan. Das vergesse ich nicht so schnell. Aber ich will auch nicht so sein wie er an dem Tag." : "Ich habe «selber schuld» gesagt und bin sitzen geblieben. Es hat sich gerecht angefühlt. Ein bisschen. Dann nicht mehr."; }],
            ["gs", 0, "Ich habe mich hinter den Café-Stühlen versteckt. Die Stühle waren gar nicht nass. Aber mein Schild ist gut geworden."],
            ["sh", "denkt", function (m) { return m.weg === "morgen" ? "«Selber schuld» war schnell gesagt. Die ganze Nacht habe ich an die kleine bunte Mütze im Regen gedacht." : "Helfen hat nicht bedeutet, dass alles von vorher in Ordnung war. Es hat nur bedeutet, dass ich ihn nicht allein im Regen stehen lasse."; }]
          ],
          schluss: "Zu verstehen, warum jemand gemein war, macht es nicht okay. Aber es hilft, einen Weg zueinander zu finden."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.selberschuld = m.weg === "weg" ? "spaet" : m.weg || "helfen"; g.selberschuld_vergeben = !!m.vergeben; } },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "morgen") return "Diese Woche war Dough Vinci zu allen gemein. Im Gewitter habe ich «selber schuld» gesagt und den Vorhang zugezogen. Am Morgen war sein Bild verlaufen. Ich habe beim Neumalen geholfen. Er hat sich entschuldigt. Und in der leeren Ecke ist jetzt mein Herz.";
            if (m.weg === "spaet") return "Diese Woche war Dough Vinci zu allen gemein. Im Gewitter habe ich zuerst «selber schuld» gesagt und bin gegangen. Vom Fenster aus habe ich ihn allein mit der Plane gesehen. Ich bin zurückgerannt. Danach hat er sich entschuldigt. Und in der leeren Ecke ist jetzt mein Herz.";
            if (m.weg === "holen") return "Diese Woche war Dough Vinci zu allen gemein. Im Gewitter haben alle «selber schuld» gesagt. Ich habe Biscoff und Gold Standard gefragt, ob sie trotzdem mitkommen. Zusammen haben wir die Plane festgebunden. Dann hat er sich bei allen entschuldigt.";
            return "Diese Woche war Dough Vinci zu allen gemein, auch zu mir. Trotzdem hat er mir im Gewitter leidgetan. Ich habe ihm mit der Plane geholfen. Danach haben wir über «Kinderkram» geredet. Er hat sich entschuldigt. In der leeren Ecke vom Wandbild ist jetzt mein Herz.";
          },
          auswahl: [
            "Man kann jemandem helfen und trotzdem sagen, dass es wehgetan hat.",
            "Ich muss nicht sofort verzeihen.",
            "Ein Grund ist keine Entschuldigung. Aber er hilft beim Verstehen.",
            "«Selber schuld» ist schnell gesagt.",
            "Wer gemein war, kann sich auch ändern."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
