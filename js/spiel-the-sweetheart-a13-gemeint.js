/* =====================================================================
   Sweethearts Abenteuer – Kapitel 13: «Das war nicht so gemeint»
   Intention · impact · trust, in ten parts all over the town. Choc Noir
   has solved his hundredth case. Sweetheart plans the most beautiful
   surprise party ever, and writes on the banner what Choc Noir once told
   him in confidence: that he is a little afraid of the dark. He means it
   as the biggest compliment. The format of this file (teile, stadt …) is
   explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Small games: «Glitzerbuchstaben» (buchstaben: the name on the banner;
   buchstaben2: Choc Noir's own new banner), «Alle verstecken!» (verstecken),
   «Die Lampe» (lampe: get the light back on before the night patrol).

   Remembered for other adventures (g = D.merk):
     g.gemeint = "fragen"      went to Choc Noir and asked what was wrong
               | "verteidigt"  first said «I only meant well!», then went
               | "abgehaengt"  took the banner down first, then went
               | "spaet"       waited, went only in the evening
   Refers to: g.nichtich (Kapitel 3) when Choc Noir remembers giving advice.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", CAFE = "spiel/gs/ort-cafe.webp", FEST = "spiel/sh/ab/ort-cafe-fest.webp", ECKE = "spiel/sh/ab/ort-cafe-ecke.webp";
  var BUERO = "spiel/cn/ort-buero.webp", PROMENADE = "spiel/sh/ort-promenade.webp", ATELIER = "spiel/cn/ort-atelier.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp", THEATER = "spiel/sh/ort-theater.webp";
  var BANNER = "«CHOC NOIR HAT ANGST IM DUNKELN – UND IST TROTZDEM DER MUTIGSTE DETEKTIV DER WELT!»";
  var CN_TRAURIG = "spiel/sh/ab/cn-sitzt-traurig.webp";

  function zeilen(api, txt, x, y, breite, size, farbe, align) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "center"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "center");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- «Glitzerbuchstaben»: stick the letters of a word onto a banner ---------- */
  var ABC = "ABCDEFGHIKLMNOPRSTUZ0123456789";
  function machBuchstaben(wort, titel, unter, raum, licht) {
    var buchst = wort.replace(/ /g, "").split(""), pool = /[0-9]/.test(wort) ? ABC : ABC.replace(/[0-9]/g, "");
    function neueAuswahl(t) {
      var richtig = buchst[t.n], wahl = [richtig];
      while (wahl.length < 4) { var z = pool.charAt(Math.floor(Math.random() * pool.length)); if (wahl.indexOf(z) < 0) wahl.push(z); }
      for (var i = wahl.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), a = wahl[i]; wahl[i] = wahl[j]; wahl[j] = a; }
      t.wahl = wahl; t.sel = 0;
    }
    var spiel = {
      pfeile: "lr",
      start: function (api) {
        var t = api.team;
        t.n = 0; t.falsch = 0; t.wackel = 0; t.fertig = false; neueAuswahl(t);
        api.hinweis("← → einen Buchstaben wählen, Leertaste: aufkleben. Welcher kommt als Nächstes?");
      },
      taste: function (api, k) {
        var t = api.team;
        if (t.fertig) return;
        if (k === "left") t.sel = (t.sel + 3) % 4;
        if (k === "right") t.sel = (t.sel + 1) % 4;
        if (k === "space") {
          if (t.wahl[t.sel] === buchst[t.n]) {
            t.n++;
            if (t.n >= buchst.length) { t.fertig = performance.now(); setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1800); }
            else neueAuswahl(t);
          } else { t.falsch++; t.wackel = performance.now(); }
        }
      },
      tippen: function (api, x, y) {
        if (y < 380 || y > 520) return;
        var i = Math.floor((x - 130) / 140);
        if (i >= 0 && i < 4) { api.team.sel = i; spiel.taste(api, "space"); }
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team;
        api.raum(raum, licht);
        c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
        api.box(130, 14, 540, 70, 16, "#FFF6E1", 4);
        api.text(titel, 400, 38, 22, api.INK, true);
        api.text(unter, 400, 68, 15, api.INK);
        /* the banner */
        var breite = Math.min(720, wort.length * 64 + 40), bx = 400 - breite / 2;
        c.fillStyle = "#F7E4C4"; c.strokeStyle = api.INK; c.lineWidth = 4;
        c.beginPath(); c.moveTo(bx, 130); c.lineTo(bx + breite, 130); c.lineTo(bx + breite - 18, 200); c.lineTo(bx + breite, 270); c.lineTo(bx, 270); c.lineTo(bx + 18, 200); c.closePath(); c.fill(); c.stroke();
        var k = 0;
        wort.split("").forEach(function (ch, i) {
          var x = bx + 40 + i * ((breite - 80) / Math.max(1, wort.length - 1));
          if (ch === " ") return;
          var da = k < t.n;
          if (da) { api.text(ch, x, 202, 46, ["#E5483B", "#F2B632", "#5AA0C8", "#8FA24B", "#D97B8A"][k % 5], true); if (t.fertig && Math.floor(now / 200 + k) % 3 === 0) api.text("✦", x + 18, 160, 14, "#F2B632"); }
          else { c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 18, 228); c.lineTo(x + 18, 228); c.stroke(); if (k === t.n) api.text("?", x, 202, 34, "rgba(58,29,18,0.45)", true); }
          k++;
        });
        /* the letters to choose from */
        if (!t.fertig) {
          var w = t.wackel && now - t.wackel < 400 ? Math.sin((now - t.wackel) / 30) * 5 : 0;
          t.wahl.forEach(function (ch, i) {
            var x = 130 + i * 140, an = t.sel === i;
            api.box(x + (an ? w : 0), 400, 120, 110, 16, an ? "#FFE9A8" : "#FFF6E1", an ? 5 : 3);
            api.text(ch, x + 60 + (an ? w : 0), 455, 50, api.INK, true);
          });
          if (t.wackel && now - t.wackel < 1300) { api.box(210, 530, 380, 44, 14, "#FBD6CF", 3); api.text("Der passt hier nicht. Schau aufs Banner!", 400, 552, 15, api.INK); }
        } else { api.box(250, 420, 300, 60, 18, "#8FB84E", 4); api.text("Fertig! Es glitzert.", 400, 450, 22, "#FFF6E1", true); }
      },
      auto: function (api) { var t = api.team; t.n = buchst.length; t.fertig = performance.now(); setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
    };
    return spiel;
  }

  /* ---------- «Alle verstecken!» – everybody hides before Choc Noir comes ---------- */
  var FREUNDE = ["gs", "cc", "dv", "bb"];
  var NAME = { gs: "Gold Standard", cc: "Charming Churro", dv: "Dough Vinci", bb: "Biscoff", cn: "Choc Noir" };
  var PLAETZE = [
    { id: "theke", name: "Theke", platz: 2, nein: {} },
    { id: "vorhang", name: "Vorhang", platz: 1, nein: { cc: "Churros Absätze gucken unten aus dem Vorhang. Klick, klack!" } },
    { id: "kiste", name: "Mehlkiste", platz: 1, nein: { gs: "«In eine Kiste? Ich? Da drin ist es nicht ordentlich!» Gold Standard steigt wieder aus." } },
    { id: "tisch", name: "Unterm Tisch", platz: 1, nein: { dv: "Dough Vincis bunte Mütze leuchtet unter dem Tischtuch hervor wie ein Regenbogen." } },
    { id: "pflanze", name: "Palme", platz: 1, nein: { bb: "Hinter der Palme dampft es. Biscoff hat seine Kaffeetasse dabei. Natürlich." } }
  ];
  var SCHRITTE = 10, KX = 40, KY = 210, KW = 136, KH = 150, KG = 8;
  function frei(t, i) { return PLAETZE[i].platz - t.drin[i].length; }
  var verstecken = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.wer = 0; t.sel = 0; t.drin = PLAETZE.map(function () { return []; });
      t.schritte = SCHRITTE; t.wackel = null; t.fertig = false; t.msg = "";
      api.hinweis("← → Versteck wählen, Leertaste: dort verstecken. Choc Noir kommt schon!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + PLAETZE.length - 1) % PLAETZE.length;
      if (k === "right") t.sel = (t.sel + 1) % PLAETZE.length;
      if (k === "space") verstecke(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig || y < KY || y > KY + KH) return;
      var i = Math.floor((x - KX) / (KW + KG));
      if (i < 0 || i >= PLAETZE.length) return;
      t.sel = i; verstecke(api, i);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(FEST, "tag");
      c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 16, 580, 70, 16, "#FFF6E1", 4);
      api.text("Alle verstecken!", 400, 40, 22, api.INK, true);
      api.text("Jeder braucht ein gutes Versteck. Nicht jedes passt zu jedem.", 400, 68, 15, api.INK);
      api.box(560, 100, 220, 84, 14, "#3A1D12", 0);
      api.text("Choc Noir kommt …", 670, 118, 15, "#FFF6E1");
      for (var s = 0; s < SCHRITTE; s++) {
        c.fillStyle = s < t.schritte ? "#F2B632" : "rgba(255,246,225,0.25)";
        c.beginPath(); c.ellipse(582 + s * 20, 152 + (s % 2) * 10, 6, 9, 0.3, 0, Math.PI * 2); c.fill();
      }
      PLAETZE.forEach(function (p, i) {
        var x = KX + i * (KW + KG), sel = i === t.sel, wack = t.wackel && t.wackel[0] === i && now - t.wackel[1] < 500 ? Math.sin((now - t.wackel[1]) / 30) * 6 : 0;
        api.box(x + wack, KY, KW, KH, 16, sel ? "#FFE9A8" : "#FFF6E1", sel ? 5 : 3);
        api.text(p.name, x + KW / 2 + wack, KY + 22, 14, api.INK);
        api.text(frei(t, i) > 0 ? "Platz für " + frei(t, i) : "voll", x + KW / 2 + wack, KY + 44, 13, frei(t, i) > 0 ? "#2F6B1E" : "#A23B2E");
        t.drin[i].forEach(function (w, n) { api.kopf(w, 1, x + KW / 2 + (t.drin[i].length > 1 ? (n ? 30 : -30) : 0) + wack, KY + KH - 8, 78); });
      });
      if (!t.fertig && t.wer < FREUNDE.length) {
        var w = FREUNDE[t.wer];
        api.box(40, 390, 360, 120, 18, "#FFF6E1", 4);
        api.kopf(w, 2, 110, 500, 100);
        api.text(NAME[w], 270, 425, 20, api.INK, true);
        api.text("Wohin? (" + (t.wer + 1) + " von 4)", 270, 460, 16, api.INK);
        FREUNDE.slice(t.wer + 1).forEach(function (q, n) { api.kopf(q, 0, 450 + n * 70, 500, 60); });
      }
      if (t.msg) { api.box(40, 524, 720, 58, 16, "#F2B632", 3); api.text(t.msg, 400, 553, 15, api.INK); }
      if (t.fertig) { api.box(230, 400, 340, 70, 18, t.fertig === "entdeckt" ? "#749CBE" : "#8FB84E", 4); api.text(t.fertig === "entdeckt" ? "Die Tür geht auf …" : "Alle versteckt! Pssst!", 400, 435, 22, "#FFF6E1", true); }
    },
    auto: function (api) {
      var t = api.team;
      t.drin = [["gs", "cc"], ["dv"], ["bb"], [], []]; t.wer = 4; t.fertig = "versteckt";
      setTimeout(function () { api.fertig("versteckt"); }, 300);
    }
  };
  function verstecke(api, i) {
    var t = api.team, w = FREUNDE[t.wer], p = PLAETZE[i];
    if (frei(t, i) <= 0) { t.msg = "Da ist schon jemand. Such einen anderen Platz!"; t.wackel = [i, performance.now()]; return; }
    if (p.nein[w]) { t.msg = p.nein[w]; t.wackel = [i, performance.now()]; t.schritte -= 1; }
    else { t.drin[i].push(w); t.wer++; t.msg = ""; t.schritte -= 1; }
    if (t.wer >= FREUNDE.length) { t.fertig = "versteckt"; setTimeout(function () { api.fertig("versteckt"); }, 1300); return; }
    if (t.schritte <= 0) { t.fertig = "entdeckt"; t.msg = "Zu spät! Choc Noir steht schon in der Tür."; setTimeout(function () { api.fertig("entdeckt"); }, 1500); }
  }

  /* ---------- «Die Lampe»: turn the wire pieces so the light comes on ---------- */
  var N = 0, O = 1, S = 2, Wd = 3;
  var BASIS = { gerade: [O, Wd], kurve: [Wd, S] };
  /* [col, row, kind, start rotation, solution rotation or -1 for decoys] */
  var DRAEHTE = [
    [0, 0, "kurve", 1, -1], [1, 0, "kurve", 0, 3], [2, 0, "kurve", 2, 0], [3, 0, "gerade", 0, -1],
    [0, 1, "gerade", 1, 0], [1, 1, "kurve", 3, 1], [2, 1, "kurve", 0, 2], [3, 1, "gerade", 1, 0],
    [0, 2, "gerade", 0, -1], [1, 2, "kurve", 2, -1], [2, 2, "gerade", 1, -1], [3, 2, "kurve", 3, -1]
  ];
  function richtungen(f) { return BASIS[f.art].map(function (d) { return (d + f.r) % 4; }); }
  function strom(felder) {
    function feld(c, r) { return felder.filter(function (f) { return f.c === c && f.z === r; })[0]; }
    var c = 0, r = 1, von = Wd, spur = [], guard = 0;
    while (guard++ < 20) {
      var f = feld(c, r);
      if (!f) return { spur: spur, ok: false };
      var d = richtungen(f);
      if (d.indexOf(von) === -1) return { spur: spur, ok: false };
      var raus = d[0] === von ? d[1] : d[0];
      spur.push([c, r]);
      if (c === 3 && r === 1 && raus === O) return { spur: spur, ok: true };
      if (raus === N) r--; else if (raus === S) r++; else if (raus === O) c++; else c--;
      von = (raus + 2) % 4;
    }
    return { spur: spur, ok: false };
  }
  var LX = 200, LY = 170, LZ = 100;
  function lmitte(c, r) { return [LX + c * LZ + LZ / 2, LY + r * LZ + LZ / 2]; }
  function lrand(c, r, d) { var m = lmitte(c, r); return [m[0] + [0, 1, 0, -1][d] * LZ / 2, m[1] + [-1, 0, 1, 0][d] * LZ / 2]; }
  var lampe = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.felder = DRAEHTE.map(function (f) { return { c: f[0], z: f[1], art: f[2], r: f[3], los: f[4] }; });
      t.sel = [0, 1]; t.an = 0; t.zuege = 0;
      api.hinweis("Pfeile: ein Drahtstück wählen. Leertaste: drehen. Der Strom muss von der Batterie bis zur Lampe fliessen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.an) return;
      if (k === "space") {
        var f = t.felder.filter(function (q) { return q.c === t.sel[0] && q.z === t.sel[1]; })[0];
        if (f) { f.r = (f.r + 1) % 4; t.zuege++; }
        if (strom(t.felder).ok) { t.an = performance.now(); setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 2200); }
        return;
      }
      var dc = k === "left" ? -1 : k === "right" ? 1 : 0, dz = k === "up" ? -1 : k === "down" ? 1 : 0;
      t.sel = [Math.max(0, Math.min(3, t.sel[0] + dc)), Math.max(0, Math.min(2, t.sel[1] + dz))];
    },
    tippen: function (api, x, y) {
      var c = Math.floor((x - LX) / LZ), r = Math.floor((y - LY) / LZ);
      if (c < 0 || c > 3 || r < 0 || r > 2) return;
      api.team.sel = [c, r]; lampe.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, an = !!t.an, sp = strom(t.felder).spur;
      api.raum(BUERO, "nacht");
      c.fillStyle = an ? "rgba(255,220,140,0.25)" : "rgba(10,8,20,0.7)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 14, 540, 70, 16, "#FFF6E1", 4);
      api.text("Die Lampe", 400, 38, 23, api.INK, true);
      api.text(an ? "Es werde Licht!" : "Die Lampe flackert. Dreh die Drähte, bis der Strom fliesst.", 400, 68, 15, api.INK);
      api.box(LX - 14, LY - 14, 4 * LZ + 28, 3 * LZ + 28, 18, "#4A3B36", 5);
      t.felder.forEach(function (f) {
        var x = LX + f.c * LZ, y = LY + f.z * LZ, warm = sp.some(function (p) { return p[0] === f.c && p[1] === f.z; });
        api.box(x + 4, y + 4, LZ - 8, LZ - 8, 10, "#6B5A50", 2);
        var d = richtungen(f), a = lrand(f.c, f.z, d[0]), b = lrand(f.c, f.z, d[1]), m = lmitte(f.c, f.z);
        c.lineCap = "round";
        [["#2A1D18", 16], [warm ? "#F2B632" : "#B9A48E", 8]].forEach(function (s) {
          c.strokeStyle = s[0]; c.lineWidth = s[1]; c.beginPath(); c.moveTo(a[0], a[1]);
          if (f.art === "kurve") c.quadraticCurveTo(m[0], m[1], b[0], b[1]); else c.lineTo(b[0], b[1]);
          c.stroke();
        });
      });
      if (!an) { var s = t.sel; c.strokeStyle = "#F2B632"; c.lineWidth = 6; api.rr(c, LX + s[0] * LZ + 2, LY + s[1] * LZ + 2, LZ - 4, LZ - 4, 12); c.stroke(); }
      /* the battery and the lamp */
      api.box(LX - 92, LY + LZ + 24, 64, 52, 8, "#5AA0C8", 3); api.text("+ −", LX - 60, LY + LZ + 50, 16, "#FFF6E1");
      c.strokeStyle = "#2A1D18"; c.lineWidth = 8; c.beginPath(); c.moveTo(LX - 28, LY + LZ * 1.5); c.lineTo(LX, LY + LZ * 1.5); c.stroke();
      c.beginPath(); c.moveTo(LX + 4 * LZ, LY + LZ * 1.5); c.lineTo(LX + 4 * LZ + 40, LY + LZ * 1.5); c.stroke();
      var gx = LX + 4 * LZ + 80, gy = LY + LZ * 1.5;
      if (an) { var g = c.createRadialGradient(gx, gy, 10, gx, gy, 140); g.addColorStop(0, "rgba(255,230,140,0.95)"); g.addColorStop(1, "rgba(255,230,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(gx, gy, 140, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = an ? "#FFE38A" : (Math.floor(now / 300) % 5 === 0 ? "#8A7A50" : "#4A4238"); c.strokeStyle = api.INK; c.lineWidth = 4;
      c.beginPath(); c.arc(gx, gy, 34, 0, Math.PI * 2); c.fill(); c.stroke();
      api.kopf("cn", an ? 1 : 0, 680, 590, 110);
    },
    auto: function (api) { var t = api.team; t.felder.forEach(function (f) { if (f.los >= 0) f.r = f.los; }); t.an = performance.now(); setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  /* the banner over the counter, drawn into the café scenes */
  var BANNER_BILD = { id: "banner", x: 0, male: function (api, now) {
    var c = api.ctx;
    c.fillStyle = "#F7E4C4"; c.strokeStyle = api.INK; c.lineWidth = 3;
    var y = 178;                                       // low enough to stay in view when the words move the scene up
    c.beginPath(); c.moveTo(110, y); c.lineTo(690, y); c.lineTo(676, y + 26); c.lineTo(690, y + 52); c.lineTo(110, y + 52); c.lineTo(124, y + 26); c.closePath(); c.fill(); c.stroke();
    api.text("CHOC NOIR HAT ANGST IM DUNKELN –", 400, y + 17, 15, "#C5304A", true);
    api.text("UND IST TROTZDEM DER MUTIGSTE DETEKTIV DER WELT!", 400, y + 38, 13, "#C5304A", true);
    for (var i = 0; i < 9; i++) if ((Math.floor(now / 250) + i) % 3 === 0) api.text("✦", 140 + i * 66, y + 6 + (i % 2) * 40, 11, "#F2B632");
  } };
  var ALLE = [BANNER_BILD, { wer: "dv", x: 210 }, { wer: "bb", x: 330 }, { wer: "gs", x: 560, flip: true }, { wer: "cc", x: 670, flip: true }];
  function ruhe(m) { return m.weg === "spaet"; }
  function gut(m) { return m.gut || "reden"; }

  AB.add({
    id: "gemeint", nr: 13, titel: "Das war nicht so gemeint",
    thema: "Absicht · Wirkung · Vertrauen",
    frage: "Wenn ich es lieb meine, ist es dann auch lieb?",
    bild: FEST, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Choc Noir hat seinen hundertsten Fall gelöst. Sweetheart plant die schönste Überraschungsparty aller Zeiten, mit einem riesigen Banner. Darauf steht das grösste Kompliment, das er sich vorstellen kann.",
    start: "t1",
    teile: [
      { titel: "Fall Nummer 100", zeit: "Morgen", szene: "t1", text: "Die ganze Stadt spricht über Choc Noirs hundertsten Fall." },
      { titel: "Das grösste Kompliment", zeit: "Morgen", szene: "t2", text: "Sweetheart weiss genau, was auf das Banner kommt." },
      { titel: "Besorgungen", zeit: "Vormittag", szene: "t3", text: "Kuchen, Konfetti, Glitzer und ein Lied: Alle helfen mit." },
      { titel: "Das Café wird geschmückt", zeit: "Mittag", szene: "t4", text: "In einer Stunde kommt Choc Noir. Er ahnt nichts." },
      { titel: "Alle verstecken!", zeit: "Nachmittag", szene: "t5", text: "Er ist schon bei der Brücke!" },
      { titel: "Überraschung!", zeit: "Nachmittag", szene: "t6", text: "Pff! Konfetti. Und dann lesen alle das Banner." },
      { titel: "Was jetzt?", zeit: "Nachmittag", szene: "t7", text: "Choc Noir ist weg. Die anderen haben auch etwas zu sagen." },
      { titel: "Fall 101", zeit: "Abend", szene: "t8", text: "Im Büro sitzt Choc Noir zwischen seinen Akten." },
      { titel: "Wiedergutmachen", zeit: "Abend", szene: "t9", text: "Eine Entschuldigung ist ein Anfang. Was kommt danach?" },
      { titel: "Eine kleine Lampe an der Limmat", zeit: "Nacht", szene: "t10", text: "Die Stadt bei Nacht. Mit Lampe." }
    ],
    /* test paths: Teil 6 (what Sweetheart does, maybe a second choice), Teil 8 (the apology, then how to make it right) */
    auto: { "0": [0, 0, 0], "1": [1, 0, 1, 0, 1], "2": [2, 0, 3, 2], "3": [3, 0, 2], "4": [1, 1, 2, 0, 0] },
    spiele: {
      buchstaben: machBuchstaben("CHOC NOIR", "Glitzerbuchstaben", "Sweetheart klebt den Namen aufs Banner. Buchstabe für Buchstabe.", ZIMMER, "tag"),
      buchstaben2: machBuchstaben("FALL 100", "Ein neues Banner", "Choc Noir sagt, was draufkommt. Sweetheart klebt.", ECKE, "abend"),
      verstecken: verstecken, lampe: lampe
    },
    szenen: {

      /* ---------- Teil 1: Fall Nummer 100 ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m._v_t1cn ? "Zurück nach Hause! Du hast eine Idee." : "Alle reden über Choc Noir. Wo ist er wohl?"; },
          start: [640, 1190],
          punkte: [
            { id: "t1gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Hast du schon gehört? Choc Noir hat seinen hundertsten Fall gelöst! Die verschwundene Zuckerdose der Bürgermeisterin." },
              { w: "gs", m: 0, t: "Sie war im Kühlschrank. Neben der Butter. Er hat drei Tage dafür gebraucht. Gründlich ist er ja." }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Hundert Fälle! Das muss gefeiert werden. Mit Konfetti. Ich habe da eine Kanone …" },
              { w: "sh", p: "jubelt", t: "Eine Überraschungsparty! Biscoff, du bist genial." },
              { w: "bb", m: 1, t: "Das sagt mir sonst nie jemand. Ich hole die Kanone. Stufe eins. Nur ein kleines «Pff»." }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", ziel: true, t: [
              { w: "cn", m: 0, t: "Sweetheart. Ja, es stimmt. Hundert Fälle. Ich habe sie gezählt. Zweimal." },
              { w: "sh", p: "jubelt", t: "Das ist riesig! Das muss gefeiert werden!" },
              { w: "cn", m: 2, t: "Bitte keine grosse Sache. Ich mag es nicht, wenn alle mich anschauen." },
              { w: "cn", m: 1, t: "… Ausser Kuchen. Kuchen mag ich. Kuchen schaut nicht zurück." },
              { w: "sh", p: "denkt", t: "(Kuchen. Gut. Und eine kleine Überraschung. Eine ganz kleine. Mit Banner.)" }
            ] },
            { id: "t1heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m._v_t1cn; }, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Das grösste Kompliment ---------- */
      t2: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "denkt" },
        { w: "*", t: "Sweetheart denkt an letzte Woche. An der Limmat, spät am Abend. Die Laterne hat geflackert." },
        { w: "*", t: "Choc Noir hat ganz leise gesagt: «Weisst du was? Ich habe ein bisschen Angst im Dunkeln. Darum ist meine Lampe immer dabei. Das weiss niemand.»" },
        { w: "sh", p: "herz", t: "Er hat Angst und geht trotzdem jede Nacht auf Patrouille. Das ist das Mutigste, was ich kenne!" },
        { w: "sh", p: "jubelt", t: "Genau das kommt auf das Banner. Damit alle wissen, wie mutig er ist." },
        { pose: null },
        { w: "sh", p: "spricht", t: "Zuerst sein Name. Mit Glitzerbuchstaben." },
        { spiel: "buchstaben" },
        { w: "*", t: "Darunter schreibt Sweetheart mit seiner schönsten Schrift den Rest:" },
        { w: "*", t: BANNER },
        { w: "sh", p: "ab/sh-geruehrt", t: "Perfekt. Er wird sich so freuen." },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Besorgungen ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { var n = ["t3gs", "t3dv", "t3cc", "t3bb"].filter(function (k) { return m["_v_" + k]; }).length; return n >= 3 ? "Alles besorgt! Ab ins Café." : "Kuchen, Konfetti, Farbe und ein Lied: Frag deine Freunde, ob sie mithelfen."; },
          start: [640, 1190],
          punkte: [
            { id: "t3gs", ort: "cafe", name: "ins Café gehen", t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 1, flip: true }] }, { sx: 260 },
              { w: "gs", m: 1, t: "Eine Party für Choc Noir? Ich backe einen Kuchen in Form einer Lupe. Genau 24 Zentimeter. Ich habe seine Lupe heimlich gemessen." },
              { w: "gs", m: 0, t: "Und die Party machen wir hier. Ich räume schon mal auf. Noch mehr als sonst." }
            ] },
            { id: "t3dv", ort: "atelier", name: "ins Atelier gehen", t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 480, b: 1 }] }, { sx: 220 },
              { w: "dv", m: 1, t: "Ein Banner? Gib her. Ich male den Rest mit Glitzer nach. Weil Glitzer alles besser macht." },
              { w: "*", t: "Dough Vinci liest. Seine Augenbrauen gehen hoch. Und bleiben oben." },
              { w: "dv", m: 0, t: "Hm. Das ist sehr … ehrlich. Weiss Choc Noir, dass das draufsteht?" },
              { w: "sh", p: "spricht", t: "Nein! Es ist doch eine Überraschung." },
              { w: "dv", m: 2, t: "Okay. Ich frag ja nur. Ich will ja auch nicht, dass alle wissen, dass ich mit einem Teddy schlafe." },
              { w: "dv", m: 2, t: "… Das hast du jetzt nicht gehört." },
              { setze: { dvfrage: true } }
            ] },
            { id: "t3cc", ort: "theater", name: "ins Theater gehen", t: [
              { ort: THEATER, licht: "tag" }, { leute: [{ wer: "cc", x: 480, b: 1, flip: true }] }, { sx: 240 },
              { w: "cc", m: 1, t: "Darling! Ich mache ein Lied. Mit dem Text vom Banner! «Er hat Angst im Duuunkeln …» Mit Vibrato!" },
              { w: "cc", m: 1, t: "Beim hohen C fliegt das Konfetti. Biscoff ist zuständig. Hoffentlich." }
            ] },
            { id: "t3bb", ort: "werkstatt", name: "in die Werkstatt gehen", t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 480, b: 1 }] }, { sx: 220 },
              { w: "bb", m: 1, t: "Konfetti-Kanone, Stufe eins. Nur ein kleines «Pff». Versprochen." },
              { w: "bb", m: 2, t: "Stufe zwei wäre «PENG». Stufe drei habe ich noch nie ausprobiert. Aus Gründen." }
            ] },
            { id: "t3cafe", ort: "cafe", name: "ins Café gehen und schmücken", ziel: true, wenn: function (m) { return ["t3gs", "t3dv", "t3cc", "t3bb"].filter(function (k) { return m["_v_" + k]; }).length >= 3; }, t: [{ szene: "t4" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Das Café wird geschmückt ---------- */
      t4: [
        { musik: "froh" },
        { ort: FEST, licht: "tag" }, { leute: ALLE }, { sx: 420 },
        { w: "*", t: "Im Café wird alles vorbereitet. In einer Stunde kommt Choc Noir. Er glaubt, er sei zu einem ganz normalen Kaffee eingeladen." },
        { erkunden: {
          ziel: "Schau, wie weit die anderen sind. Und sieh dir das Banner an.",
          punkte: [
            { id: "banner", x: 450, name: "das Banner ansehen", t: [
              { w: "*", t: "Über der Theke hängt das Banner. Riesige Buchstaben, mit Glitzer:" },
              { w: "*", t: BANNER },
              { w: "sh", p: "jubelt", t: "Perfekt. Er wird sich so freuen." }
            ] },
            { id: "gs", x: 560, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Der Lupen-Kuchen ist fertig. Schokoglasur. Ich habe sogar den Griff aus Biskuit gemacht." },
              { w: "gs", m: 0, t: "Und das Banner ist … sehr ausführlich. Hast du das ganz allein geschrieben?" },
              { w: "sh", p: "spricht", t: "Ja! Es ist das schönste Kompliment, das ich kenne." }
            ] },
            { id: "cc", x: 670, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Das Lied ist fertig! Ich singe es, sobald er reinkommt. Vierstimmig. Allein." }
            ] },
            { id: "dv", x: 210, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: function (m) { return m.dvfrage ? "Ich frag nochmal, nur zur Sicherheit: Er weiss es wirklich nicht? Das mit dem Dunkeln?" : "Weiss Choc Noir eigentlich, dass das auf dem Banner steht?"; } },
              { w: "sh", p: "spricht", t: "Er wird sich freuen. Ganz sicher." },
              { w: "dv", m: 2, t: "Wenn du meinst. Du kennst ihn besser." }
            ] },
            { id: "bb", x: 330, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Die Kanone steht. Ich habe sie auf die Palme gerichtet. Die Palme hat zugestimmt." }
            ] }
          ],
          fertig: function (m) {
            var n = ["gs", "cc", "dv", "bb"].filter(function (k) { return m["_v_" + k]; }).length;
            return m._v_banner && n >= 2 ? [{ szene: "t5" }] : null;
          }
        } }
      ],

      /* ---------- Teil 5: Alle verstecken! ---------- */
      t5: [
        { musik: "spannend" },
        { ort: FEST, licht: "tag" }, { leute: ALLE }, { sx: 420 },
        { w: "cc", m: 2, t: "Er kommt! Ich sehe ihn! Er ist schon bei der Brücke!" },
        { w: "gs", m: 2, t: "Alle verstecken! Sweetheart, du verteilst die Plätze. Schnell!" },
        { spiel: "verstecken" },
        { wenn: function (m) { return m.spiel_verstecken === "entdeckt"; }, dann: [
          { w: "*", t: "Die Tür geht auf. Choc Noir bleibt stehen und schaut sich um." },
          { w: "cn", m: 0, t: "Vier Verdächtige. Ein Kuchen in Form einer Lupe. Und unter dem Tisch riecht es nach Zimt. Ihr könnt rauskommen." }
        ], sonst: [
          { w: "*", t: "Alles ist still. Die Tür geht auf. Choc Noir kommt herein." },
          { w: "cn", m: 0, t: "Hallo? … Seltsam. Die Palme atmet." }
        ] },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Überraschung! ---------- */
      t6: [
        { musik: "spannend" },
        { ort: FEST, licht: "tag" },
        { leute: [BANNER_BILD, { wer: "dv", x: 160 }, { wer: "bb", x: 270 }, { wer: "cn", x: 560, flip: true }, { wer: "gs", x: 660, flip: true }, { wer: "cc", x: 740, flip: true }] }, { sx: 400 },
        { w: "*", t: "«ÜBERRASCHUNG!» Pff! Konfetti fliegt. Stufe eins hat funktioniert." },
        { w: "cn", m: 2, t: "Für … mich?" },
        { w: "cc", m: 1, t: "Und jetzt: das Lied! «Er hat Angst im Duuunkeln … und ist trotzdem sooo mutig!»" },
        { w: "*", t: "Alle schauen nach oben auf das Banner. Alle lesen es. Choc Noir auch." },
        { w: "bb", m: 1, t: "Angst im Dunkeln? DU? Der Nacht-Detektiv? Hahaha! Das ist ja lustig!" },
        { w: "gs", m: 2, t: "Biscoff!" },
        { w: "*", t: "Choc Noir sagt lange nichts. Er schaut nicht mehr auf das Banner. Er schaut auf seine Schuhe." },
        { w: "cn", m: 3, t: "… Danke. Das ist … sehr nett." },
        { w: "cn", m: 0, t: "Ich muss noch etwas überprüfen. Im Büro. Dringend." },
        { weg: "cn" },
        { w: "*", t: "Die Tür fällt ins Schloss. Der Lupen-Kuchen steht unberührt auf dem Tisch." },
        { w: "cc", m: 3, t: "Ich glaube, mein Lied war nicht so gut." },
        { inneres: {
          frage: "Warum ist Choc Noir gegangen?",
          gedanken: [
            { name: "Verwirrung", farbe: "#A68A64", t: "Ich habe doch etwas Schönes über ihn geschrieben. Das Schönste überhaupt!" },
            { name: "Stolz", farbe: "#E08A4A", t: "Das Banner ist wirklich toll geworden. Ich habe mir so viel Mühe gegeben." },
            { name: "Schreck", farbe: "#E5483B", t: "Er hat es mir ganz leise erzählt. Nur mir. Und jetzt hängt es über der Theke." },
            { name: "Ärger", farbe: "#B9705A", t: "Er hätte sich wenigstens ein bisschen freuen können." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Vor allen hat Biscoff gelacht. Das war bestimmt schlimm für ihn." }
          ],
          schluss: "Sweetheart hat es lieb gemeint. Und trotzdem ist bei Choc Noir etwas anderes angekommen. Beides stimmt gleichzeitig."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Zu Choc Noir gehen und fragen, was los ist.", tun: [
            { setze: { weg: "fragen" } },
            { w: "sh", p: "mutig", t: "Ich gehe zu ihm. Ihr könnt ja schon mal den Kuchen anschneiden. Aber nur ein kleines Stück." },
            { szene: "t7" }
          ] },
          { t: "Den anderen sagen: «Ich habe es doch nur gut gemeint!»", tun: [
            { w: "sh", p: "verwirrt", t: "Ich habe es doch nur gut gemeint! Es ist ein Kompliment!" },
            { w: "gs", m: 0, t: "Das wissen wir, Sweetheart." },
            { w: "dv", m: 0, t: "Gut gemeint und gut angekommen sind zwei verschiedene Sachen. Das habe ich bei meiner Mona Lisa mit Schnurrbart auch gelernt." },
            { w: "dv", m: 2, t: "Sie hat sich nie beschwert. Aber der Museumsdirektor schon." },
            { frage: "Und jetzt?", wahl: [
              { t: "«Dann gehe ich zu ihm.»", tun: [{ setze: { weg: "verteidigt" } }, { szene: "t7" }] },
              { t: "«Er übertreibt. Das geht schon vorbei.»", tun: [{ setze: { weg: "spaet" } }, { szene: "t7" }] }
            ] }
          ] },
          { t: "Schnell das Banner abhängen. Dann ist es weg.", tun: [
            { w: "*", t: "Sweetheart klettert auf einen Stuhl und reisst das Banner herunter. Es glitzert noch im Fallen." },
            { weg: "banner" },
            { w: "cc", m: 3, t: "Und mein Lied? Darf ich das wenigstens noch …" },
            { w: "gs", m: 0, t: "Lieber nicht, Churro." },
            { w: "gs", m: 3, t: "Das Banner ist weg, Sweetheart. Aber alle haben es schon gelesen." },
            { frage: "Und jetzt?", wahl: [
              { t: "Zu Choc Noir gehen.", tun: [{ setze: { weg: "abgehaengt" } }, { szene: "t7" }] },
              { t: "Erst mal warten. Vielleicht hat er es schon vergessen.", tun: [{ setze: { weg: "spaet", abgehaengt: true } }, { szene: "t7" }] }
            ] }
          ] },
          { t: "Nichts tun. Er beruhigt sich bestimmt wieder.", tun: [
            { setze: { weg: "spaet" } },
            { w: "*", t: "Die Party geht weiter. Irgendwie. Niemand isst vom Kuchen. Churro singt nicht." },
            { szene: "t7" }
          ] }
        ] }
      ],

      /* ---------- Teil 7: Was jetzt? ---------- */
      t7: [
        { wenn: function (m) { return ruhe(m); }, dann: [{ szene: "t7abend" }] },
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: "Choc Noirs Büro ist beim Kunstmuseum. Unterwegs triffst du die anderen.",
          start: [965, 440],
          punkte: [
            { id: "t7dv", wer: "dv", at: [600, 600], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Weisst du, warum ich vorhin gefragt habe? Wegen dem Teddy. Den würde ich auch nicht auf einem Banner sehen wollen." },
              { w: "dv", m: 1, t: "Nicht weil es schlimm ist. Sondern weil es MEINS ist." }
            ] },
            { id: "t7cc", wer: "cc", at: [800, 720], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 3, t: "Ich habe das Lied vor allen gesungen. Mit Vibrato. Ich glaube, ich lösche es. Ich frage ihn morgen, ob er das will." }
            ] },
            { id: "t7bb", wer: "bb", at: [690, 700], name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Ich habe gelacht. Ich dachte, das ist ein Witz. Alle lachen doch über Witze." },
              { w: "bb", m: 3, t: "Aber er hat nicht mitgelacht. Ich will mich entschuldigen. Weisst du, wie man das richtig macht?" },
              { w: "sh", p: "hoert-zu", t: "Ich glaube, man sagt genau, was passiert ist. Und dann hört man zu." },
              { w: "bb", m: 0, t: "Zuhören. Das kann ich üben." }
            ] },
            { id: "t7buero", ort: "museum", name: "zu Choc Noirs Büro gehen", ziel: true, t: [{ szene: "t8" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7abend: [
        { musik: "nacht" }, { licht: "abend" },
        { stadt: {
          ziel: "Am Abend. Irgendetwas fehlt in der Stadt. Was nur?",
          start: [640, 1190],
          punkte: [
            { id: "t7gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 3, t: "Der Lupen-Kuchen steht noch im Café. Niemand mag ihn essen. Das ist mir noch nie passiert." }
            ] },
            { id: "t7bba", wer: "bb", at: [868, 748], flip: true, name: "mit Biscoff reden", ziel: true, t: [
              { w: "bb", m: 3, t: "Sweetheart! Ich habe Choc Noir gesucht. Ich wollte sagen, dass mein Lachen blöd war." },
              { w: "bb", m: 3, t: "Er macht heute keine Patrouille. Zum ersten Mal seit hundert Fällen. Er sitzt im Büro, im Dunkeln." },
              { w: "sh", p: "besorgt", t: "Im Dunkeln? Aber er hat doch …" },
              { w: "sh", p: "ab/sh-erschrocken", t: "Oh nein. Ich glaube, ich verstehe es jetzt." },
              { setze: { verstanden: true } }
            ] },
            { id: "t7bueroa", ort: "museum", name: "zu Choc Noirs Büro gehen", ziel: true, wenn: function (m) { return m.verstanden; }, t: [{ szene: "t8" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 8: Fall 101 ---------- */
      t8: [
        { musik: "ruhig" },
        { ort: BUERO, licht: "abend" },
        { leute: [{ id: "cnsitzt", bild: CN_TRAURIG, x: 540, h: 190 }] }, { sx: 300 },
        { w: "*", t: function (m) { return ruhe(m) ? "Im Büro brennt nur eine kleine Lampe. Sie flackert. Choc Noir sitzt auf dem Boden, zwischen seinen Akten." : "Im Büro sitzt Choc Noir auf dem Boden, zwischen seinen Akten."; } },
        { w: "cn", m: 0, t: "Fall Nummer 101: Wer hat mein Geheimnis auf ein Banner geschrieben?" },
        { w: "cn", m: 0, t: "… Ach. Der Täter ist schon da. Das ging schnell." },
        { wenn: function (m) { return m.weg === "verteidigt"; }, dann: [
          { w: "sh", p: "verwirrt", t: "Ich habe es doch nur gut gemeint!" },
          { w: "cn", m: 3, t: "Ich weiss. Das ist ja das Komische. Du hast es gut gemeint. Und es hat trotzdem wehgetan." }
        ], sonst: [
          { w: "sh", p: "besorgt", t: "Was ist los? Warum bist du gegangen?" },
          { w: "cn", m: 3, t: "Das, was ich dir an der Limmat erzählt habe, war nur für dich. Jetzt weiss es die ganze Stadt. Und Biscoff hat gelacht." }
        ] },
        { wenn: function (m) { return m.abgehaengt || m.weg === "abgehaengt"; }, dann: [
          { w: "cn", m: 0, t: "Churro hat mir erzählt, dass du das Banner abgehängt hast. Das ist gut. Aber gelesen haben es trotzdem alle." }
        ] },
        { w: "cn", m: 0, t: "Ich wollte selbst entscheiden, wem ich es sage. Und wann." },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Es tut mir leid. Ich habe weitererzählt, was du mir im Vertrauen gesagt hast.»", raus: true, tun: [
            { setze: { entschuldigt: "genau" } },
            { w: "cn", m: 0, t: "… Du hast genau gesagt, was passiert ist. Nicht drumherum. Das hilft." }
          ] },
          { t: "«Es tut mir leid, dass du dich so fühlst.»", tun: [
            { w: "cn", m: 3, t: "Hm. Das klingt, als wäre mein Gefühl das Problem. Und nicht das Banner." },
            { w: "sh", p: "denkt", t: "(Stimmt. So habe ich es nicht gemeint. Ich versuche es nochmals.)" }
          ] },
          { t: "«Aber es stimmt doch! Du bist mutig!»", tun: [
            { w: "cn", m: 0, t: "Ja. Und es war trotzdem meins. Ein Kompliment, das jemanden blossstellt, fühlt sich nicht wie ein Kompliment an." },
            { w: "sh", p: "denkt", t: "(Ich wollte ihn gross machen. Und dann stand er klein vor allen da.)" }
          ] },
          { t: "«Was würde dir jetzt helfen?»", raus: true, tun: [
            { setze: { entschuldigt: "fragen" } },
            { w: "cn", m: 0, t: "Ehrlich gesagt? Dass es nicht noch mehr Leute erfahren. Und dass du nicht einfach so tust, als wäre nichts gewesen." },
            { w: "sh", p: "entschuldigt", t: "Das mache ich. Und es tut mir leid. Ich habe weitererzählt, was nur dir gehört." }
          ] }
        ] },
        { wenn: function (m, g) { return g.nichtich === "rat"; }, dann: [
          { w: "cn", m: 1, t: "Weisst du noch, im Atelier? Da hast du mich um Rat gefragt, als dir etwas passiert ist. Und jetzt kommst du selbst. Ohne dass dich jemand schickt." }
        ] },
        { w: "cn", m: 0, t: "Ich bin nicht mehr ganz so sauer. Aber ein bisschen noch. Das darf ich doch, oder?" },
        { w: "sh", p: "hoert-zu", t: "Ja. Das darfst du." },
        { wert: "verstaendnis", warum: "Sweetheart hat gemerkt: Gut gemeint und gut angekommen ist nicht dasselbe. Er hat sich beide Seiten angeschaut." },
        { frage: "Wie will Sweetheart es wiedergutmachen?", wahl: [
          { t: "Den anderen sagen, dass es nicht weitererzählt wird.", tun: [
            { setze: { gut: "reden" } },
            { w: "sh", p: "mutig", t: "Ich rede mit den anderen. Dass das ein Geheimnis war. Und dass es eins bleibt." },
            { w: "cn", m: 0, t: "Auch mit Biscoff?" },
            { w: "sh", p: "mutig", t: "Vor allem mit Biscoff." }
          ] },
          { t: "Ein neues Banner machen, und Choc Noir sagt, was draufkommt.", tun: [
            { setze: { gut: "banner" } },
            { w: "cn", m: 1, t: "Ich darf es aussuchen? … «Fall 100.» Und darunter eine Lupe. Sonst nichts." },
            { w: "sh", p: "jubelt", t: "Mit Glitzer?" },
            { w: "cn", m: 0, t: "Mit sehr wenig Glitzer." }
          ] },
          { t: "Fragen, ob er heute Nacht doch noch auf Patrouille gehen will. Zusammen.", tun: [
            { setze: { gut: "patrouille" } },
            { w: "cn", m: 2, t: "Zusammen? … Du weisst aber schon, dass es dunkel ist." },
            { w: "sh", p: "erroetet", t: "Ja. Deshalb nehmen wir deine Lampe mit. Und ich hole meine Laterne." }
          ] }
        ] },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Wiedergutmachen ---------- */
      t9: [
        { musik: "ruhig" },
        { wenn: function (m) { return gut(m) === "banner"; }, dann: [{ szene: "t9banner" }] },
        { wenn: function (m) { return gut(m) === "patrouille"; }, dann: [{ szene: "t9laterne" }] },
        { licht: "abend" },
        { stadt: {
          ziel: "Sag allen, dass das Geheimnis eins bleibt. Dann geh zurück zum Büro.",
          start: [452, 428],
          punkte: [
            { id: "t9gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "sh", p: "spricht", t: "Das auf dem Banner war ein Geheimnis. Ich hätte es nie aufschreiben dürfen. Bitte erzähl es nicht weiter." },
              { w: "gs", m: 0, t: "Versprochen. Ich habe heute sowieso nur an den Kuchen gedacht. Ich bringe ihm morgen ein Stück. Ohne Banner." }
            ] },
            { id: "t9cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "sh", p: "spricht", t: "Das mit dem Dunkeln war ein Geheimnis. Es soll eins bleiben." },
              { w: "cc", m: 0, t: "Dann lösche ich das Lied. Alle Strophen. Auch die mit dem hohen C. Das tut weh. Aber nur mir." }
            ] },
            { id: "t9dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "sh", p: "spricht", t: "Du hattest recht mit deiner Frage. Ich hätte ihn vorher fragen sollen." },
              { w: "dv", m: 1, t: "Ich habe nichts gehört. Ich höre nie etwas. Auch nicht über Teddys." }
            ] },
            { id: "t9bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "sh", p: "mutig", t: "Biscoff, dein Lachen hat ihm wehgetan. Und mein Banner auch. Wir müssen es beide wiedergutmachen." },
              { w: "bb", m: 3, t: "Ich weiss. Ich gehe morgen früh zu ihm. Mit einem Stück Lupen-Kuchen. Und einer Entschuldigung. Einer richtigen." },
              { setze: { bb_geht: true } }
            ] },
            { id: "t9zurueck", ort: "museum", name: "zurück zu Choc Noirs Büro gehen", ziel: true, wenn: function (m) { return ["t9gs", "t9cc", "t9dv", "t9bb"].filter(function (k) { return m["_v_" + k]; }).length >= 3; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9banner: [
        { musik: "ruhig" },
        { ort: ECKE, licht: "abend" }, { leute: [{ wer: "cn", x: 540, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "In einer ruhigen Ecke im Café. Niemand sonst ist da. Auf dem Tisch liegt ein neues, leeres Banner." },
        { w: "cn", m: 0, t: "Diesmal entscheide ich. «Fall 100.» Sonst nichts." },
        { spiel: "buchstaben2" },
        { w: "cn", m: 1, t: "Und darunter eine Lupe. Und ein ganz kleiner Glitzerpunkt. Einer. Weil du so geschaut hast." },
        { w: "sh", p: "ab/sh-geruehrt", t: "Das ist das schönste Banner, das ich je gesehen habe." },
        { w: "cn", m: 0, t: "Weil es stimmt. Und weil es meins ist." },
        { szene: "t10" }
      ],
      t9laterne: [
        { musik: "ruhig" }, { licht: "abend" },
        { stadt: {
          ziel: "Hol deine Laterne von zu Hause. Dann zurück zu Choc Noir.",
          start: [452, 428],
          punkte: [
            { id: "t9heim", ort: "zimmer", name: "die Laterne holen", t: [
              { ort: "spiel/sh/ort-zimmer.webp", licht: "abend" }, { leute: [] }, { sx: 400 }, { pose: "herz" },
              { w: "*", t: "Sweetheart nimmt seine kleine Herzlaterne vom Regal. Sie ist nicht hell. Aber sie ist warm." },
              { w: "sh", p: "herz", t: "Zwei Lichter sind besser als eins." },
              { pose: null }, { setze: { laterne: true } }
            ] },
            { id: "t9cn", ort: "museum", name: "zurück zu Choc Noirs Büro gehen", ziel: true, wenn: function (m) { return m.laterne; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Eine kleine Lampe an der Limmat ---------- */
      t10: [
        { musik: "nacht" },
        { ort: BUERO, licht: "nacht" }, { leute: [{ wer: "cn", x: 540, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Es ist Nacht geworden. Choc Noir nimmt seine Lampe vom Haken. Sie flackert. Dann geht sie aus." },
        { w: "cn", m: 2, t: "Ausgerechnet heute. Der Draht hat sich gelöst. Ich sehe nichts." },
        { w: "sh", p: "mutig", t: "Lass mich helfen." },
        { spiel: "lampe" },
        { w: "cn", m: 1, t: "Licht. Danke. Komm, wir gehen. Die Stadt wartet." },
        { szene: "t10b" }
      ],
      t10b: [
        { musik: "nacht" }, { licht: "nacht" },
        { folgen: ["cn"] },
        { stadt: {
          ziel: "Nachtpatrouille mit Choc Noir. Am Schluss an die Limmat.",
          start: [452, 428],
          punkte: [
            { id: "t10bib", ort: "bibliothek", name: "an der Bibliothek vorbeigehen", t: [
              { w: "cn", m: 0, t: "Die Bibliothek bei Nacht. Hier habe ich Fall 37 gelöst. Ein Buch, das jemand falsch zurückgestellt hat. Es war sehr dramatisch." }
            ] },
            { id: "t10theater", ort: "theater", name: "am Theater vorbeigehen", t: [
              { w: "cn", m: 0, t: function (m) { return gut(m) === "reden" ? "Churro hat mir vorhin eine Nachricht geschickt. Das Lied ist gelöscht. Alle Strophen. Sie hat dafür ein Gedicht über Kuchen geschrieben." : "Hier ist es nachts ganz still. Ohne Vibrato."; } }
            ] },
            { id: "t10cafe", ort: "cafe", name: "am Café vorbeigehen", t: [
              { w: "cn", m: 1, t: "Im Café steht noch der Lupen-Kuchen. Ich hole ihn morgen. Mit Biscoff zusammen. Wenn er sich traut." }
            ] },
            { id: "t10fluss", platz: "bootshaus", name: "an die Limmat gehen", ziel: true, t: [{ szene: "t10c" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10c: [
        { musik: "nacht" },
        { ort: PROMENADE, licht: "nacht" },
        { leute: [{ id: "cnlampe", bild: "spiel/dv/cn-lampe.webp", x: 470, h: 200, flip: true }] }, { sx: 330 },
        { w: "*", t: function (m) { return gut(m) === "patrouille" ? "An der Limmat wandern zwei Lichter: eine kleine Lampe und eine Herzlaterne." : "An der Limmat wandert wieder eine kleine Lampe entlang. Choc Noir hat Sweetheart mitgenommen."; } },
        { w: "cn", m: 0, t: "Willst du wissen, warum ich trotzdem jede Nacht gehe? Weil die Stadt nachts so schön ist. Und weil die Lampe hilft." },
        { w: "sh", p: "hoert-zu", t: "Darf ich das weitersagen?" },
        { w: "cn", m: 1, t: "Nein." },
        { w: "cn", m: 1, t: "Das war ein Test. Bestanden." },
        { wenn: function (m) { return gut(m) === "banner"; }, dann: [
          { w: "*", t: "Am nächsten Morgen hängt im Café das neue Banner: «Fall 100.» Und eine Lupe. Mit einem einzigen Glitzerpunkt." }
        ] },
        { wenn: function (m) { return gut(m) === "reden" || m.bb_geht; }, dann: [
          { w: "*", t: "Am nächsten Morgen klopft Biscoff an Choc Noirs Bürotür. Er hat ein Stück Lupen-Kuchen dabei. Und eine Entschuldigung." }
        ] },
        { wert: "respekt", warum: "Ein Geheimnis gehört dem, der es erzählt hat. Auch wenn es ein schönes Geheimnis ist." },
        { wert: "verantwortung", warum: function (m) { return ruhe(m) ? "Sweetheart hat zuerst gewartet. Dann ist er doch noch gegangen und hat geholfen, es wiedergutzumachen." : "Sweetheart hat nicht nur «Entschuldigung» gesagt. Er hat gefragt, was hilft, und es dann auch getan."; } },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Dieselbe Party, vier Mal erlebt.",
          seiten: [
            ["cn", 3, "Es war, als hätte jemand vor allen meine Lampe ausgeknipst. Und das Schlimmste: Es war jemand, dem ich vertraue."],
            ["bb", 2, "Ich dachte, das ist ein Witz. Alle lachen doch über Witze. Ich habe nicht gemerkt, dass er nicht mitlacht."],
            ["cc", 3, "Ich habe es gesungen. Mit Vibrato. Vor allen. Ich habe es gelöscht. Das war richtig."],
            ["sh", "denkt", "Ich wollte ihn gross machen. Und dann stand er klein vor allen da. Ohne dass ich es wollte."]
          ],
          schluss: "Was man meint und was beim anderen ankommt, kann verschieden sein. Darum lohnt es sich, vorher zu fragen. Und nachher zuzuhören."
        } },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.gemeint = m.weg || "fragen"; } },
        { tagebuch: {
          text: function (m) {
            if (ruhe(m)) return "Heute wollte ich Choc Noir die schönste Überraschung machen. Aber ich habe sein Geheimnis auf ein Banner geschrieben, und er ist gegangen. Ich habe zuerst gewartet. Erst am Abend habe ich verstanden, was los war. Dann sind wir zusammen mit seiner Lampe an der Limmat spaziert.";
            if (m.weg === "verteidigt") return "Heute wollte ich Choc Noir eine Freude machen. Ich habe sein Geheimnis auf ein Banner geschrieben. Zuerst habe ich nur gesagt: «Ich habe es doch gut gemeint!» Das stimmt. Aber es hat ihm trotzdem wehgetan. Jetzt weiss ich: Beides kann gleichzeitig wahr sein.";
            return "Heute habe ich für Choc Noir eine Überraschungsparty gemacht. Auf dem Banner stand sein Geheimnis. Ich fand es ein Kompliment. Für ihn war es, als hätte jemand vor allen seine Lampe ausgeknipst. Ich bin zu ihm gegangen und habe zugehört.";
          },
          auswahl: [
            "Gut gemeint ist nicht immer gut angekommen.",
            "Ein Geheimnis gehört dem, der es erzählt hat.",
            "Eine Entschuldigung hilft mehr, wenn man genau sagt, was passiert ist.",
            "Man darf fragen, bevor man jemanden überrascht.",
            "Jemand darf noch ein bisschen sauer sein, auch wenn man sich entschuldigt hat."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
