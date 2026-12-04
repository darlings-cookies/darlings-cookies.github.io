/* =====================================================================
   Sweethearts Abenteuer – Kapitel 10: «Das habe ich gehört …»
   Gossip and misinformation. A rumour goes round the town: Charming
   Churro thinks Gold Standard's festival programme is boring and does
   not want to dance. Sweetheart traces it back like a detective.
   Ten parts all over the town. Small games: «Choc Noirs Notizbuch»
   (which notes are sure, which need a question mark?), «Die Flüsterkette»
   (what happened to the sentence at every link), «Churros Satz» (put her
   real words back together) and «Tanz mit Churro» (dance her steps back).
   The format of this file (teile, stadt, folgen …) is explained at the
   top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.geruecht = "korrigiert" | "gefragt" | "weitergesagt" | "raus"
                  (what Sweetheart did when Gold Standard asked him)
     g.geruecht_selbst = true when Sweetheart passed the rumour on himself at the start
     g.geruecht_repariert = true when he put it right later
   Refers to: g.partei (Kapitel 9), g.draussen / g.draussen_repariert
   (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var FLUSS = "spiel/sh/ort-promenade.webp", CAFE = "spiel/gs/ort-cafe.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp";
  var BUEHNE = "spiel/cc/ort-backstage.webp", BUERO = "spiel/cn/ort-buero.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";
  var NAME = { cc: "Charming Churro", bb: "Biscoff", dv: "Dough Vinci", cn: "Choc Noir", sh: "Sweetheart", gs: "Gold Standard" };
  function gut(m) { return m.weg === "korrigiert" || m.weg === "gefragt" || m.repariert; }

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
    out.forEach(function (l, i) { api.text(l, mitte ? x + breite / 2 : x, y + i * (size + 6), size, farbe || api.INK, false, mitte ? "center" : "left"); });
    return out.length;
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 4: Choc Noirs Notizbuch – sure, or a question mark? ---------- */
  var NOTIZEN = [
    { t: "Churro hat im Café über das Programm geredet.", a: 0, warum: "Das haben viele gesehen. Das ist sicher." },
    { t: "Sie findet das Programm langweilig.", a: 1, warum: "Das hat niemand von Churro selbst gehört. Fragezeichen!" },
    { t: "Biscoff hat es Dough Vinci erzählt.", a: 0, warum: "Das sagen beide. Das kann man nachprüfen." },
    { t: "Sie will beim Fest nicht tanzen.", a: 1, warum: "Woher weiss man das? Von niemandem. Fragezeichen!" },
    { t: "Gold Standard hat eine Zeile im Programm gestrichen.", a: 0, warum: "Sweetheart hat es selbst gesehen." },
    { t: "Churro mag Gold Standard nicht.", a: 1, warum: "Das ist nur eine Vermutung. Und eine traurige dazu." }
  ];
  var notizbuch = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.marken = []; t.falsch = 0; t.sagt = null;
      api.hinweis("← Das ist sicher.   → Da gehört ein Fragezeichen hin.");
    },
    taste: function (api, k) { if (k === "left") markiere(api, 0); if (k === "right") markiere(api, 1); },
    tippen: function (api, x, y) { if (y > 470) markiere(api, x < 400 ? 0 : 1); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BUERO, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      // the notebook
      api.box(110, 30, 580, 430, 14, "#FFFDF4", 4);
      c.strokeStyle = "rgba(90,160,200,0.45)"; c.lineWidth = 1;
      for (var l = 110; l < 450; l += 56) { c.beginPath(); c.moveTo(130, l + 30); c.lineTo(670, l + 30); c.stroke(); }
      c.strokeStyle = "#D97B8A"; c.lineWidth = 2; c.beginPath(); c.moveTo(170, 30); c.lineTo(170, 460); c.stroke();
      api.text("Choc Noirs Notizbuch · streng geheim", 400, 62, 18, api.INK, true);
      NOTIZEN.forEach(function (n, i) {
        var y = 110 + i * 56, an = i === t.i, mk = t.marken[i];
        if (an) { c.fillStyle = "rgba(242,182,50,0.3)"; c.fillRect(172, y - 18, 508, 46); }
        c.globalAlpha = i > t.i ? 0.35 : 1;
        zeilen(api, n.t, 184, y + 2, 420, 15);
        c.globalAlpha = 1;
        if (mk === 0) api.text("✓", 640, y + 6, 30, "#3E6B2C", true);
        if (mk === 1) api.text("?", 640, y + 6, 34, "#C5604F", true);
      });
      // the two buttons
      [[0, "← Sicher", "#86A47C"], [1, "Fragezeichen →", "#C5604F"]].forEach(function (b) {
        var x = b[0] ? 420 : 110;
        api.box(x, 480, 270, 50, 16, b[2], 3); api.text(b[1], x + 135, 505, 19, "#FFF6E1", true);
      });
      api.kopf("cn", t.i >= NOTIZEN.length ? 1 : 2, 740, 440, 96);
      if (t.sagt) { api.box(110, 540, 580, 52, 14, t.sagt.gut ? "#DFF0CF" : "#FBD6CF", 3); zeilen(api, t.sagt.t, 124, 558, 552, 14, api.INK, true); }
    },
    auto: function (api) { var t = api.team; (function w() { if (t.i >= NOTIZEN.length) return; markiere(api, NOTIZEN[t.i].a); setTimeout(w, 260); })(); }
  };
  function markiere(api, a) {
    var t = api.team, n = NOTIZEN[t.i];
    if (!n || t.zu) return;
    if (a !== n.a) { t.falsch++; t.sagt = { t: a ? "Hmm. Das kann man nachprüfen. Wer hat es gesehen?" : "Wirklich sicher? Wer hat das selbst gehört?", gut: false }; return; }
    t.marken[t.i] = a; t.sagt = { t: n.warum, gut: true }; t.i++;
    if (t.i >= NOTIZEN.length) { t.zu = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1900); }
  }

  /* ---------- Teil 6: Die Flüsterkette ---------- */
  var ARTEN = ["Ein Stück wurde weggelassen.", "Ein Wort wurde ausgetauscht.", "Etwas wurde dazuerfunden.", "Aus einer Vermutung wurde eine Tatsache."];
  var GLIEDER = [
    { von: "cc", zu: "bb", a: "«Das Programm ist sooo lang! Da weiss ich gar nicht, worauf ich mich zuerst freuen soll!»",
      b: "«Churro freut sich gar nicht aufs Programm.»", art: 0,
      warum: "Biscoff hat nur Stücke gehört: «sooo lang … gar nicht … freuen». Der wichtigste Teil ist weggefallen." },
    { von: "bb", zu: "dv", a: "«Churro freut sich gar nicht aufs Programm.»",
      b: "«Churro findet das Programm langweilig.»", art: 1,
      warum: "Aus «freut sich nicht» ist «langweilig» geworden. Das klingt viel gemeiner." },
    { von: "dv", zu: "cn", a: "«Churro findet das Programm langweilig.»",
      b: "«Churro findet das Programm langweilig. Und sie will beim Fest nicht tanzen!»", art: 2,
      warum: "Das mit dem Tanzen hat niemand gesagt. Dough Vinci fand, es klingt spannender." },
    { von: "cn", zu: "sh", a: "Im Notizbuch: «Churro langweilig?? Will nicht tanzen?? Überprüfen!»",
      b: "«Churro findet das Programm langweilig und will nicht tanzen.»", art: 3,
      warum: "Im Notizbuch standen Fragezeichen und «Überprüfen!». Beim Erzählen sind sie verschwunden." }
  ];
  var TIPP = [
    "Lies genau: Was steht im ersten Satz, das im zweiten fehlt?",
    "Fehlt etwas? Oder steht da ein neues Wort an der gleichen Stelle?",
    "Steht im zweiten Satz etwas, das im ersten gar nicht vorkommt?",
    "Achte auf die Fragezeichen."
  ];
  var KETTE = ["cc", "bb", "dv", "cn", "sh"];
  var kette = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.sel = 0; t.fehler = 0; t.ok = 0; t.wackel = 0; t.tipp = "";
      api.hinweis("Pfeile: eine Antwort wählen. Leertaste: antworten.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.ok) return;
      if (k === "space") { antwort(api, t.sel); return; }
      var col = t.sel % 2, row = Math.floor(t.sel / 2);
      if (k === "left") col = 0; if (k === "right") col = 1; if (k === "up") row = 0; if (k === "down") row = 1;
      t.sel = row * 2 + col;
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.ok || y < 396 || y > 536) return;
      t.sel = (y < 466 ? 0 : 2) + (x < 400 ? 0 : 1); antwort(api, t.sel);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, g = GLIEDER[Math.min(3, t.i)];
      api.raum(FLUSS, "tag");
      c.fillStyle = "rgba(58,29,18,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 10, 500, 56, 14, "#FFF6E1", 4);
      api.text("Die Flüsterkette", 400, 30, 22, api.INK, true);
      api.text("Glied " + (Math.min(3, t.i) + 1) + " von 4: Was ist beim Weitererzählen passiert?", 400, 54, 14, api.INK);
      KETTE.forEach(function (w, n) {
        var x = 160 + n * 120, an = n === t.i || n === t.i + 1, fertig = n <= t.i;
        c.globalAlpha = an || fertig ? 1 : 0.45;
        c.fillStyle = an ? "#F2B632" : "#FFF6E1"; c.beginPath(); c.arc(x, 112, 34, 0, Math.PI * 2); c.fill();
        c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
        if (w === "sh") api.sh("spricht", x, 140, 62); else api.kopf(w, 0, x, 142, 62);
        c.globalAlpha = 1;
        if (n < 4) { c.strokeStyle = n < t.i ? "#86A47C" : "#FFF6E1"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 40, 112); c.lineTo(x + 80, 112); c.stroke(); c.beginPath(); c.moveTo(x + 72, 104); c.lineTo(x + 80, 112); c.lineTo(x + 72, 120); c.stroke(); }
      });
      var dx = t.wackel && now - t.wackel < 400 ? Math.sin((now - t.wackel) / 30) * 6 : 0;
      api.box(24, 164, 368, 210, 18, "#FFF6E1", 3);
      api.text(NAME[g.von] + " hat gesagt:", 44, 188, 15, "#C5604F", false, "left");
      zeilen(api, g.a, 44, 220, 330, 17);
      api.box(408 + dx, 164, 368, 210, 18, "#FFF6E1", 3);
      api.text(NAME[g.zu] + " hat gehört:", 428 + dx, 188, 15, "#C5604F", false, "left");
      zeilen(api, g.b, 428 + dx, 220, 330, 17);
      ARTEN.forEach(function (a, n) {
        var x = n % 2 ? 408 : 24, y = n < 2 ? 396 : 470, on = t.sel === n, gutA = t.ok && n === g.art;
        api.box(x, y, 368, 62, 14, gutA ? "#DFF0CF" : on ? "#FFE9A8" : "#FFF6E1", on ? 5 : 3);
        zeilen(api, a, x + 14, y + 32, 340, 16, api.INK, true);
      });
      if (t.ok) { api.box(24, 542, 752, 52, 14, "#86A47C", 3); zeilen(api, g.warum, 40, 560, 720, 15, "#FFF6E1", true); }
      else if (t.tipp) { api.box(24, 542, 752, 52, 14, "#F2B632", 3); zeilen(api, t.tipp, 40, 560, 720, 15, api.INK, true); }
    },
    auto: function (api) {
      var t = api.team;
      (function schritt() { if (t.i > 3) return; t.sel = GLIEDER[t.i].art; antwort(api, t.sel); setTimeout(schritt, 700); })();
    }
  };
  function antwort(api, n) {
    var t = api.team, g = GLIEDER[t.i];
    if (t.ok || !g) return;
    if (n !== g.art) { t.fehler++; t.wackel = performance.now(); t.tipp = TIPP[t.i]; return; }
    t.ok = performance.now(); t.tipp = "";
    setTimeout(function () { t.ok = 0; t.i++; t.sel = 0; if (t.i > 3) { t.i = 4; api.fertig({ fehler: t.fehler }); } }, 1900);
  }

  /* ---------- Teil 8: Churros Satz – put her real words back together ---------- */
  var SATZ = ["Das Programm", "ist sooo lang,", "da weiss ich", "gar nicht,", "worauf ich mich", "zuerst", "freuen soll!"];
  var GEHOERT = { 1: true, 3: true, 6: true };          // the bits Biscoff heard over his mug
  var MISCH = [4, 1, 6, 0, 3, 5, 2];
  function kartePos(n) { return [70 + (n % 4) * 170, n < 4 ? 330 : 410]; }
  var satz = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.weg = {}; t.fertig = 0; t.sel = 0; t.naechstes = 0; t.wackel = 0; t.sagt = null;
      api.hinweis("Pfeile: ein Wortstück wählen. Leertaste: an den Satz hängen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 6) % 7;
      if (k === "right") t.sel = (t.sel + 1) % 7;
      if (k === "up" && t.sel >= 4) t.sel -= 4;
      if (k === "down" && t.sel < 3) t.sel += 4;
      if (k === "space") nimm(api, t.sel);
    },
    tippen: function (api, x, y) {
      MISCH.forEach(function (s, n) { var p = kartePos(n); if (x > p[0] && x < p[0] + 156 && y > p[1] && y < p[1] + 62) { api.team.sel = n; nimm(api, n); } });
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BUEHNE, "abend");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 14, 580, 64, 16, "#FFF6E1", 4);
      api.text("Churros Satz", 400, 36, 22, api.INK, true);
      api.text("Was hat Charming Churro heute Morgen wirklich gesagt?", 400, 62, 14, api.INK);
      // the sentence so far
      api.box(40, 96, 720, 200, 16, "#FFF6E1", 3);
      var x = 60, y = 134;
      c.font = "700 21px Andika, Verdana, sans-serif";
      for (var i = 0; i < t.naechstes; i++) {
        var w = c.measureText(SATZ[i]).width + 14;
        if (x + w > 740) { x = 60; y += 48; }
        api.box(x, y - 18, w, 38, 10, t.fertig && GEHOERT[i] ? "#FFE9A8" : "#DFF0CF", 2);
        api.text(SATZ[i], x + w / 2, y + 1, 21, api.INK);
        x += w + 8;
      }
      if (!t.fertig) api.text("…", x + 12, y, 24, "#C5604F");
      if (t.fertig) zeilen(api, "Gelb: Das hat Biscoff über seiner Tasse gehört. Der Rest ging im «Blubb» unter.", 60, 262, 680, 14, "#8C6BB1", true);
      // the pieces
      MISCH.forEach(function (s, n) {
        if (t.weg[s]) return;
        var p = kartePos(n), dx = t.wackel && t.wackelN === n && now - t.wackel < 400 ? Math.sin((now - t.wackel) / 28) * 7 : 0;
        api.box(p[0] + dx, p[1], 156, 62, 14, t.sel === n ? "#FFE9A8" : "#FFFDF4", t.sel === n ? 5 : 3);
        zeilen(api, SATZ[s], p[0] + 8 + dx, p[1] + 26, 140, 16, api.INK, true);
      });
      api.kopf("cc", t.fertig ? 1 : 0, 730, 590, 96);
      if (t.sagt) { api.box(60, 500, 600, 56, 14, "#F2B632", 3); zeilen(api, t.sagt, 76, 520, 568, 15, api.INK, true); }
    },
    auto: function (api) { var t = api.team; (function w() { if (t.fertig) return; nimm(api, MISCH.indexOf(t.naechstes)); setTimeout(w, 220); })(); }
  };
  function nimm(api, n) {
    var t = api.team, s = MISCH[n];
    if (t.fertig || t.weg[s]) return;
    if (s !== t.naechstes) { t.wackel = performance.now(); t.wackelN = n; t.sagt = t.naechstes ? "Was kommt nach «" + SATZ[t.naechstes - 1] + "»? Lies es laut." : "Wie fängt der Satz an? Worüber hat Churro geredet?"; return; }
    t.weg[s] = true; t.naechstes++; t.sagt = null;
    if (t.naechstes === SATZ.length) { t.fertig = performance.now(); setTimeout(function () { api.fertig({}); }, 3200); }
  }

  /* ---------- Teil 10: Tanz mit Churro – dance her steps back ---------- */
  var PFEIL = { left: "←", up: "↑", right: "→", down: "↓" };
  var FOLGEN = [["left", "right", "up"], ["up", "up", "left", "right"], ["right", "down", "left", "up"], ["left", "up", "right", "down", "up"]];
  var KNOEPFE = [["left", 230], ["up", 340], ["down", 450], ["right", 560]];
  var echo = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.runde = 0; t.pos = 0; t.zeigt = performance.now(); t.ruf = null; t.fertig = false; t.wackler = 0; t.leuchtet = null;
      api.hinweis("Schau Churro zu. Dann tanz ihre Schritte mit den Pfeilen nach.");
    },
    taste: function (api, k) {
      var t = api.team, f = FOLGEN[t.runde];
      if (t.fertig || !f || !PFEIL[k] || zeigtNoch(t)) return;
      t.leuchtet = { k: k, at: performance.now() };
      if (k === f[t.pos]) {
        t.pos++;
        if (t.pos >= f.length) {
          t.ruf = { t: ["Olé!", "Wunderbar, Darling!", "Du tanzt wie ein Star!", "Bravo!"][t.runde], at: performance.now() };
          t.runde++; t.pos = 0;
          if (t.runde >= FOLGEN.length) { t.fertig = true; setTimeout(function () { api.fertig({ wackler: t.wackler }); }, 1800); }
          else t.zeigt = performance.now() + 1200;
        }
      } else {
        t.wackler++; t.pos = 0; t.ruf = { t: "Hoppla! Churro lacht: «Nochmal, ich zeige es dir!»", at: performance.now() }; t.zeigt = performance.now() + 900;
      }
    },
    tippen: function (api, x, y) { if (y > 470) KNOEPFE.forEach(function (b) { if (Math.abs(x - b[1]) < 50) echo.taste(api, b[0]); }); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, f = FOLGEN[Math.min(t.runde, FOLGEN.length - 1)];
      api.raum(NACHT, "tag");
      c.fillStyle = "rgba(42,20,32,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 64, 16, "#FFF6E1", 4);
      api.text("Tanz mit Churro", 400, 36, 22, api.INK, true);
      api.text(t.fertig ? "Alle tanzen mit!" : "Runde " + (t.runde + 1) + " von " + FOLGEN.length + (zeigtNoch(t) ? " · Churro zeigt es vor" : " · Jetzt du!"), 400, 62, 14, api.INK);
      // which step Churro is showing
      var schritt = -1;
      if (zeigtNoch(t) && now > t.zeigt) schritt = Math.floor((now - t.zeigt) / 650);
      var zeigK = schritt >= 0 && schritt < f.length ? f[schritt] : null;
      var hops = zeigK ? Math.abs(Math.sin((now - t.zeigt) / 650 * Math.PI)) * 22 : Math.abs(Math.sin(now / 300)) * 4;
      api.figur("cc", zeigK ? 2 : 1, 280, 400 - hops, 230, zeigK === "left");
      api.sh(t.leuchtet && now - t.leuchtet.at < 300 ? "jubelt" : "steht", 520, 400, 180);
      if (zeigK) { api.box(250, 104, 60, 60, 14, "#F2B632", 3); api.text(PFEIL[zeigK], 280, 136, 34, api.INK, true); }
      // dots for the steps
      f.forEach(function (k, i) { c.fillStyle = i < t.pos ? "#86A47C" : "rgba(255,246,225,0.6)"; c.beginPath(); c.arc(400 - (f.length - 1) * 14 + i * 28, 440, 9, 0, Math.PI * 2); c.fill(); });
      KNOEPFE.forEach(function (b) {
        var an = t.leuchtet && t.leuchtet.k === b[0] && now - t.leuchtet.at < 250;
        api.box(b[1] - 44, 480, 88, 88, 18, an ? "#F2B632" : "#FFF6E1", 4); api.text(PFEIL[b[0]], b[1], 525, 40, api.INK, true);
      });
      if (t.ruf && now - t.ruf.at < 1600) { api.box(470, 120, 300, 70, 16, "#FFF6E1", 3); zeilen(api, t.ruf.t, 484, 146, 272, 15, api.INK, true); }
    },
    auto: function (api) { var t = api.team; t.runde = FOLGEN.length; t.fertig = true; setTimeout(function () { api.fertig({ wackler: 0 }); }, 300); }
  };
  function zeigtNoch(t) { var f = FOLGEN[t.runde]; return f && performance.now() < t.zeigt + f.length * 650; }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "geruecht", nr: 10, titel: "Das habe ich gehört …",
    thema: "Gerüchte · Wahrheit · Verantwortung",
    frage: "Stimmt alles, was man sich erzählt?",
    bild: FLUSS, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Ein Satz flüstert sich durch die ganze Stadt: Charming Churro findet Gold Standards Fest-Programm langweilig. Gold Standard ist traurig. Aber wer hat das eigentlich gesagt?",
    start: "t1",
    teile: [
      { titel: "Ein Hinweis am Fluss", zeit: "Morgen", szene: "t1", text: "Ein ganz normaler Morgen. Bis Choc Noir ein Geheimnis flüstert." },
      { titel: "Die Stadt flüstert", zeit: "Vormittag", szene: "t2", text: "Der Satz ist schneller als Sweetheart. Er ist schon überall." },
      { titel: "Eine Zeile wird gestrichen", zeit: "Vormittag", szene: "t3", text: "Im Café sitzt Gold Standard vor seinem Programm. Er hat einen Stift in der Hand." },
      { titel: "Choc Noirs Notizbuch", zeit: "Mittag", szene: "t4", text: "Ein Detektiv schreibt alles auf. Auch Dinge, die er nicht weiss." },
      { titel: "Die Kette zurück", zeit: "Mittag", szene: "t5", text: "Wer hat wem was erzählt? Sweetheart geht den Weg des Satzes zurück." },
      { titel: "Die Flüsterkette", zeit: "Nachmittag", szene: "t6", text: "Am Fluss legt Sweetheart die Kette nach. Glied für Glied." },
      { titel: "Stimmt es, was alle sagen?", zeit: "Nachmittag", szene: "t7", text: "Gold Standard will eine ehrliche Antwort." },
      { titel: "Churros Satz", zeit: "Abend", szene: "t8", text: "Hinter der Bühne wartet Charming Churro." },
      { titel: "Erst fragen, dann glauben", zeit: "Abend", szene: "t9", text: "Auf dem Festplatz brennen die Laternen. Ist noch Zeit?" },
      { titel: "Churros Tanz", zeit: "Nacht", szene: "t10", text: "Um 20 Uhr steht auf dem Programm: Churros Tanz. Oder nicht?" }
    ],
    /* test paths: Teil 1 first reaction, Teil 5 tell Churro?, Teil 7 decision, Teil 8 repair choice, Teil 9 Biscoff's question */
    auto: { "0": [1, 0, 0], "1": [0, 1, 1], "2": [3, 0, 2, 0], "3": [2, 1, 3, 1], "4": [0, 0, 2, 2, 1], "5": [1, 1, 3, 2, 0], "6": [0, 0, 0] },
    spiele: { notizbuch: notizbuch, kette: kette, satz: satz, echo: echo },
    szenen: {

      /* ---------- Teil 1: Ein Hinweis am Fluss ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Ein schöner Morgen. Choc Noir steht am Fluss und winkt geheimnisvoll.",
          start: [640, 1190],
          punkte: [
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: "Morgen, Sweetheart. Gähn. Ich habe heute Morgen im Café etwas gehört. Über Churro. Glaube ich." },
              { w: "bb", m: 2, t: "Oder war es über das Programm? Ich hatte gerade die Tasse am Mund. Blubb. Egal." }
            ] },
            { id: "t1gs", wer: "gs", at: [690, 1010], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Sweetheart! Morgen ist das Fest! Mein Programm ist fertig. Drei Wochen Arbeit. Jede Minute geplant." },
              { w: "gs", m: 1, t: "Um 20 Uhr: Churros Tanz. Der Höhepunkt! Ich habe es mit Goldstift geschrieben." }
            ] },
            { id: "t1cn", wer: "cn", at: [300, 728], b: 3, name: "zu Choc Noir gehen", ziel: true, t: [
              { ort: FLUSS, licht: "tag" }, { leute: [{ wer: "cn", x: 330, b: 3, flip: true }] }, { sx: 180 },
              { w: "*", t: "Am Fluss. Choc Noir taucht neben Sweetheart auf. Lautlos, wie immer." },
              { w: "cn", m: 1, t: "Psst. Sweetheart. Ein Hinweis. Streng geheim." },
              { w: "sh", p: "verwirrt", t: "Guten Morgen, Choc Noir." },
              { w: "cn", m: 0, t: "Charming Churro findet Gold Standards Fest-Programm langweilig. Und sie will beim Fest nicht tanzen." },
              { w: "sh", p: "ab/sh-erschrocken", t: "Was? Churro will nicht tanzen? Churro will IMMER tanzen." },
              { w: "cn", m: 1, t: "Ich sage nur, was ich gehört habe. Ein Detektiv hört viel." },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "«Das muss Gold Standard wissen! Ich gehe sofort zu ihm.»", tun: [
                  { setze: { selbst: true } }, { merke: { geruecht_selbst: true } }, { szene: "t2" }
                ] },
                { t: "«Von wem hast du das?»", tun: [
                  { w: "cn", m: 0, t: "Ein Detektiv nennt seine Quellen nicht." },
                  { w: "cn", m: 2, t: "… Von Dough Vinci." },
                  { setze: { quelle: true } }, { szene: "t2" }
                ] },
                { t: "«Das klingt gar nicht nach Churro.»", tun: [
                  { w: "cn", m: 2, t: "Hm. Da hast du eigentlich recht. Ich habe es nicht überprüft. Das ist … sehr unprofessionell von mir." },
                  { setze: { zweifel: true } }, { szene: "t2" }
                ] },
                { t: "«Ich will das nicht hören. Das ist Gerede.»", tun: [
                  { w: "cn", m: 3, t: "Gerede? Ich nenne es Information." },
                  { w: "*", t: "Sweetheart geht weiter. Aber der Satz geht mit. Er klebt im Kopf wie ein Kaugummi am Schuh." },
                  { szene: "t2" }
                ] }
              ] }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Die Stadt flüstert ---------- */
      t2: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.selbst ? "Schnell ins Café zu Gold Standard!" : "Der Satz ist schon in der ganzen Stadt. Geh ins Café."; },
          start: [230, 720],
          punkte: [
            { id: "t2dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Hast du es gehört? Churro hasst das Fest! Sie will nicht tanzen! Sie will vielleicht sogar wegziehen!" },
              { w: "sh", p: "verwirrt", t: "Wegziehen? Davon hat Choc Noir nichts gesagt." },
              { w: "dv", m: 2, t: "Nein? Hm. Dann habe ich das vielleicht … dazugedacht. Es passte so gut." }
            ] },
            { id: "t2bb", wer: "bb", at: [522, 958], b: 3, name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Jetzt erzählen alle, dass Churro das Fest doof findet. Ich habe nur gesagt, dass sie sich nicht freut. Glaube ich." },
              { w: "bb", m: 0, t: "Ist «sich nicht freuen» dasselbe wie «doof finden»? Ich bin nicht gut in Wörtern. Ich bin gut in Maschinen." }
            ] },
            { id: "t2cc", wer: "cc", at: [868, 748], flip: true, b: 1, name: "Charming Churro zuschauen", t: [
              { w: "*", t: "Vor dem Theater übt Charming Churro einen Tanz. Sie singt dazu: «Morgen ist das Fest, das Fest, das Fest!»" },
              { w: "cc", m: 1, t: "Hallo, Darling! Ich habe keine Zeit. Ich übe für 20 Uhr! Fünf, sechs, sieben, acht!" },
              { w: "sh", p: "denkt", t: "Sie sieht gar nicht aus wie jemand, der nicht tanzen will." }
            ] },
            { id: "t2cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [{ szene: "t3" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Eine Zeile wird gestrichen ---------- */
      t3: [
        { musik: "traurig" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 0, flip: true }] }, { sx: 260 },
        { wenn: function (m) { return m.selbst; }, dann: [
          { w: "sh", p: "spricht", t: "Gold Standard! Churro findet dein Programm langweilig. Und sie will beim Fest nicht tanzen!" },
          { stelle: { wer: "gs", b: 3 } },
          { w: "gs", m: 3, t: "Langweilig? Ich habe drei Wochen an diesem Programm gearbeitet." },
          { w: "*", t: "Gold Standard nimmt einen Stift. Er streicht eine Zeile durch: «20 Uhr: Churros Tanz»." },
          { w: "gs", m: 3, t: "Dann streiche ich das eben. Wer nicht will, muss nicht." },
          { w: "sh", p: "ab/sh-schaemt", t: "Ich wollte doch helfen. Warum fühlt es sich dann so schlecht an?" },
          { w: "gs", m: 0, t: "Hat Churro dir das selbst gesagt?" },
          { w: "sh", p: "verwirrt", t: "Nein … Choc Noir hat es mir erzählt." },
          { w: "gs", m: 0, t: "Und wer hat es ihm erzählt?" }
        ], sonst: [
          { stelle: { wer: "gs", b: 3 } },
          { w: "*", t: "Im Café sitzt Gold Standard vor seinem Programm. Er streicht eine Zeile durch: «20 Uhr: Churros Tanz»." },
          { w: "gs", m: 3, t: "Hast du es auch gehört? Alle reden darüber. Churro findet mein Programm langweilig." },
          { w: "gs", m: 3, t: "Biscoff hat es Dough Vinci gesagt, Dough Vinci hat es Choc Noir gesagt, und Choc Noir sagt es allen." }
        ] },
        { w: "sh", p: "mutig", t: "Ich finde heraus, was Churro wirklich gesagt hat. Choc Noir hat bestimmt alles aufgeschrieben." },
        { szene: "t4" }
      ],

      /* ---------- Teil 4: Choc Noirs Notizbuch ---------- */
      t4: [
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: "Choc Noirs Büro ist im Museum. Dort liegt sein Notizbuch.",
          start: [965, 428],
          punkte: [
            { id: "t4museum", ort: "museum", name: "zu Choc Noirs Büro gehen", ziel: true, t: [
              { ort: BUERO, licht: "tag" }, { leute: [{ wer: "cn", x: 540, b: 0, flip: true }] }, { sx: 250 },
              { w: "cn", m: 0, t: "Mein Notizbuch? Bitte. Aber nur mit sauberen Händen. Und ohne zu lachen." },
              { wenn: function (m, g) { return g.partei === "beide" || g.partei === "zuhoeren"; }, dann: [
                { w: "cn", m: 0, t: "Seit dem Streit an der Festwand weiss ich: Zuerst alle Seiten hören. Ich habe es nur … heute Morgen vergessen." }
              ] },
              { w: "sh", p: "denkt", t: "Manche Sätze hier sind sicher. Und manche brauchen ein Fragezeichen." },
              { spiel: "notizbuch" },
              { w: "sh", p: "denkt", t: "Da sind ja Fragezeichen! «Langweilig?» «Will nicht tanzen?»" },
              { w: "cn", m: 2, t: "Ja. Die habe ich dir … nicht mitgesagt. Fragezeichen sind beim Flüstern schwer auszusprechen." },
              { w: "cn", m: 0, t: "Ich ermittle mit. Gegen mich selbst. Das ist neu. Spannend." },
              { szene: "t5" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 5: Die Kette zurück ---------- */
      t5: [
        { musik: "spannend" }, { licht: "tag" },
        { folgen: ["cn"] },
        { stadt: {
          ziel: "Geh die Kette zurück: Frag Dough Vinci, Biscoff und Charming Churro.",
          start: [452, 418],
          punkte: [
            { id: "t5dv", wer: "dv", at: [300, 728], name: "Dough Vinci fragen", t: [
              { w: "dv", m: 1, t: "Ich? Ich habe nur gesagt, was Biscoff gesagt hat: Churro findet das Programm langweilig." },
              { w: "sh", p: "hoert-zu", t: "Hat Biscoff wirklich «langweilig» gesagt?" },
              { w: "dv", m: 2, t: "Er hat gesagt … sie freut sich gar nicht. Das ist doch fast das Gleiche. Oder?" },
              { w: "dv", m: 2, t: "Und das mit dem Tanzen … das habe ich vielleicht ein kleines bisschen dazugemalt. Es klang so dramatisch!" },
              { setze: { dv: true } }
            ] },
            { id: "t5bb", wer: "bb", at: [522, 958], b: 3, name: "Biscoff fragen", t: [
              { w: "bb", m: 2, t: "Ups. Ich habe nur die Hälfte gehört. Ich hatte gerade die Tasse am Mund. Blubb." },
              { w: "bb", m: 0, t: "Churro hat irgendwas gesagt mit «sooo lang» und «gar nicht» und «freuen». Daraus habe ich … einen Satz gebaut." },
              { wenn: function (m, g) { return g.draussen === "fragen" || g.draussen_repariert; }, dann: [
                { w: "bb", m: 1, t: "Du fragst gern nach, oder? Beim Turnier hast du mich auch gefragt. Das mag ich an dir." }
              ] },
              { setze: { bb: true } }
            ] },
            { id: "t5cc", wer: "cc", at: [868, 748], flip: true, b: 1, name: "Charming Churro fragen", t: [
              { w: "cc", m: 1, t: "Was ich über das Programm gesagt habe? Dass es sooo lang ist, dass ich gar nicht weiss, worauf ich mich zuerst freuen soll!" },
              { w: "cc", m: 1, t: "Darling, ich freue mich auf ALLES. Warum fragst du?" },
              { frage: "Soll Sweetheart ihr vom Gerücht erzählen?", wahl: [
                { t: "«Über dich wird etwas erzählt, das nicht stimmt. Ich will, dass du es weisst.»", tun: [
                  { w: "cc", m: 3, t: "Über mich? Dass ich das Programm langweilig finde? Oh nein. Und Gold Standard glaubt das jetzt?" },
                  { w: "cc", m: 3, t: "Danke, dass du es mir sagst. Auch wenn es wehtut." },
                  { setze: { cc_weiss: true } }
                ] },
                { t: "«Ach, nur so.» Und erst mal selber weiterforschen.", tun: [
                  { w: "cc", m: 2, t: "Nur so? Du schaust aber gar nicht «nur so»." }
                ] }
              ] },
              { setze: { cc: true } }
            ] }
          ],
          fertig: function (m) { return m.dv && m.bb && m.cc ? [
            { w: "cn", m: 0, t: "Ich habe alles mitgeschrieben. Jetzt fehlt nur noch, die Kette zusammenzusetzen. Am Fluss denke ich am besten." },
            { szene: "t6" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 6: Die Flüsterkette ---------- */
      t6: [
        { musik: "ruhig" }, { licht: "tag" },
        { folgen: ["cn"] },
        { stadt: {
          ziel: "Geh mit Choc Noir an den Fluss beim Bootshaus.",
          punkte: [
            { id: "t6fluss", platz: "bootshaus", name: "an den Fluss gehen", ziel: true, t: [
              { ort: FLUSS, licht: "tag" }, { leute: [{ wer: "cn", x: 620, b: 0, flip: true }] }, { sx: 400 },
              { w: "sh", p: "denkt", t: "Jetzt habe ich alle Stücke. Ich lege die Flüsterkette nach. Glied für Glied." },
              { spiel: "kette" },
              { w: "sh", p: "denkt", t: "Aus «Ich freue mich auf alles» wurde «Sie will nicht tanzen». In vier kleinen Schritten. Keiner wollte gemein sein." },
              { w: "cn", m: 2, t: "Erstaunlich. Ein Gerücht ist wie eine Schneeballschlacht. Jeder wirft nur ein bisschen, und am Ende ist einer ganz nass." },
              { w: "cn", m: 0, t: "Ich war übrigens der letzte Werfer. Mit dem grössten Schneeball. Das notiere ich mir. Unter «peinlich»." },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: Stimmt es, was alle sagen? ---------- */
      t7: [
        testM(),
        { musik: "spannend" }, { licht: "tag" },
        { folgen: [] },
        { stadt: {
          ziel: "Gold Standard wartet im Café. Er will eine ehrliche Antwort.",
          start: [130, 790],
          punkte: [
            { id: "t7dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 3, t: "Ich habe ein Plakat gemalt: «Churro tanzt nicht!» Mit Blitzen. Soll ich es aufhängen?" },
              { w: "sh", p: "spricht", t: "Bitte nicht. Es stimmt ja gar nicht." },
              { w: "dv", m: 2, t: "Stimmt. Ich male einfach … Blumen drüber. Viele Blumen." }
            ] },
            { id: "t7cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [{ szene: "t7b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7b: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 540, b: 3, flip: true }] }, { sx: 280 },
        { w: "*", t: "Zurück im Café. Gold Standard hat das Programm neu geschrieben. Ohne Tanz." },
        { w: "gs", m: 3, t: "Sweetheart. Du warst den ganzen Tag unterwegs. Sag mir ehrlich: Stimmt es, was alle sagen?" },
        { inneres: {
          frage: "Gold Standard wartet auf eine Antwort.",
          gedanken: [
            { name: "Wichtig sein", farbe: "#E08A4A", t: "Als ich das Geheimnis wusste, habe ich mich kurz ganz wichtig gefühlt." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Gold Standard sieht so traurig aus. Er hat drei Wochen an seinem Programm gearbeitet." },
            { name: "Freundschaft", farbe: "#F2B632", t: "Churro freut sich aufs Fest. Sie hat nichts Böses gesagt." },
            { name: "Ein komisches Gefühl", farbe: "#8C6BB1", t: function (m) { return m.selbst ? "Ich habe es ihm heute Morgen selbst erzählt. Ohne nachzufragen." : "Ich bin froh, dass ich es nicht weitererzählt habe. Aber ich habe es kurz geglaubt."; } },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich mich einmische, ist vielleicht jemand sauer auf mich. Dough Vinci. Oder Choc Noir." }
          ],
          schluss: "Neugierig sein ist nicht schlimm. Wichtig ist, was Sweetheart jetzt mit dem macht, was er weiss."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Ich bin die Flüsterkette nachgegangen. Churro hat etwas ganz anderes gesagt.»", tun: [
            { setze: { weg: "korrigiert" } }, { merke: { geruecht: "korrigiert" } },
            { w: "sh", p: "spricht", t: "Sie hat gesagt: «Das Programm ist sooo lang, da weiss ich gar nicht, worauf ich mich zuerst freuen soll!»" },
            { wenn: function (m) { return m.selbst; }, dann: [
              { w: "sh", p: "entschuldigt", t: "Und ich habe es dir heute Morgen weitererzählt, ohne zu fragen. Das tut mir leid." },
              { setze: { repariert: true } }, { merke: { geruecht_repariert: true } }
            ] },
            { stelle: { wer: "gs", b: 1 } },
            { w: "gs", m: 2, t: "Sie FREUT sich? Auf alles?" },
            { w: "gs", m: 1, t: "Dann schreibe ich den Tanz sofort wieder hin. Mit Goldstift. Doppelt unterstrichen. Und dann gehe ich zu ihr." },
            { szene: "t8" }
          ] },
          { t: "«Frag sie doch selbst. Ich komme mit.»", tun: [
            { setze: { weg: "gefragt" } }, { merke: { geruecht: "gefragt" } },
            { w: "gs", m: 2, t: "Selbst fragen? Und wenn es stimmt?" },
            { w: "sh", p: "mutig", t: "Dann weisst du es wenigstens von ihr. Nicht von vier anderen." },
            { wenn: function (m) { return m.selbst; }, dann: [
              { w: "sh", p: "entschuldigt", t: "Und … ich habe es dir heute Morgen weitererzählt, ohne zu fragen. Das war nicht gut." },
              { setze: { repariert: true } }, { merke: { geruecht_repariert: true } }
            ] },
            { szene: "t8" }
          ] },
          { t: "«Ich weiss nicht. Alle sagen es halt.»", tun: [
            { setze: { weg: "weitergesagt" } }, { merke: { geruecht: "weitergesagt" } },
            { w: "gs", m: 3, t: "Ja. Alle sagen es. Dann wird es wohl stimmen." },
            { w: "*", t: "Gold Standard hängt das neue Programm ans Fenster. Ohne Tanz." },
            { szene: "t8" }
          ] },
          { t: "«Das geht mich eigentlich nichts an.»", tun: [
            { setze: { weg: "raus" } }, { merke: { geruecht: "raus" } },
            { w: "gs", m: 3, t: "Hm. Ja. Wahrscheinlich nicht." },
            { szene: "t8" }
          ] }
        ] }
      ],

      /* ---------- Teil 8: Churros Satz ---------- */
      t8: [
        testM(),
        { musik: "ruhig" }, { licht: "abend" },
        { folgen: function (m) { return m.weg === "korrigiert" || m.weg === "gefragt" ? ["gs"] : []; } },
        { stadt: {
          ziel: function (m) { return m.weg === "korrigiert" || m.weg === "gefragt" ? "Geh mit Gold Standard zum Theater. Churro ist hinter der Bühne." : "Es ist Abend. Hinter dem Theater brennt noch Licht."; },
          start: [965, 428],
          punkte: [
            { id: "t8bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: function (m) { return m.weg === "korrigiert" || m.weg === "gefragt" ? "Ich habe gehört, dass das Gerücht nicht stimmt. Diesmal habe ich GANZ zugehört. Ohne Tasse." : "Churros Tanz ist gestrichen. Das ist das Traurigste, was ich heute gehört habe. Und ich habe heute viel gehört. Halb."; } }
            ] },
            { id: "t8theater", ort: "theater", name: "hinter die Bühne gehen", ziel: true, t: [{ szene: "t8b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t8b: [
        { musik: "ruhig" },
        { ort: BUEHNE, licht: "abend" }, { sx: 280 },
        { wenn: function (m) { return m.weg === "korrigiert" || m.weg === "gefragt"; }, dann: [
          { leute: [{ wer: "cc", x: 560, b: 0, flip: true }, { wer: "gs", x: 700, b: 3, flip: true }] },
          { w: "gs", m: 3, t: "Churro … ich habe gehört, du findest mein Programm langweilig. Stimmt das?" },
          { w: "cc", m: 2, t: function (m) { return m.cc_weiss ? "Sweetheart hat es mir schon erzählt. Nein! Hör mir zu. Ich sage es dir genau so, wie ich es heute Morgen gesagt habe." : "Langweilig? ICH? Hör mir zu. Ich sage es dir genau so, wie ich es heute Morgen gesagt habe."; } }
        ], sonst: [
          { leute: [{ id: "ccmuede", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 210 }] },
          { w: "*", t: "Hinter der Festbühne. Churro sitzt auf einem Koffer. Ihr Tanzkleid hängt am Haken." },
          { w: "cc", m: 3, t: "Gold Standard hat meinen Tanz gestrichen. Er sagt, ich wolle ja nicht tanzen. Ich verstehe gar nichts mehr." },
          { w: "cc", m: 3, t: "Dabei habe ich heute Morgen nur gesagt … warte. Wie genau war es? Hilfst du mir?" }
        ] },
        { spiel: "satz" },
        { w: "sh", p: "denkt", t: "«Sooo lang» … «gar nicht» … «freuen». Wenn man nur diese Stücke hört, klingt es ganz anders." },
        { wenn: function (m) { return m.weg === "korrigiert" || m.weg === "gefragt"; }, dann: [
          { stelle: { wer: "gs", b: 1 } },
          { w: "gs", m: 3, t: "Du freust dich auf alles. Und ich habe einfach geglaubt, was alle sagen. Statt dich zu fragen. Entschuldigung, Churro." },
          { w: "cc", m: 1, t: "Entschuldigung angenommen. Unter einer Bedingung: Ich tanze um 20 Uhr. Und du tanzt mit." },
          { w: "gs", m: 2, t: "ICH? Tanzen? … Das stand nicht im Programm." },
          { w: "cc", m: 1, t: "Jetzt schon, Darling." },
          { szene: "t9" }
        ] },
        { augen: {
          titel: "Das gleiche Gerücht, mit anderen Augen.",
          seiten: [
            ["bb", 0, "Ich habe nur die Hälfte gehört. Ich wollte niemandem schaden. Ich wollte nur etwas Spannendes erzählen."],
            ["dv", 2, "Ich habe es ein bisschen spannender gemacht. Spannend ist doch gut? … Heute nicht, glaube ich."],
            ["cn", 0, "Ich habe es als Hinweis notiert. Ein Hinweis ist noch kein Beweis. Das habe ich beim Flüstern vergessen."],
            ["cc", 3, "Ich habe mich auf alles gefreut. Und plötzlich war ich die, die alles doof findet."],
            ["sh", "besorgt", function (m) { return m.weg === "raus" ? "Ich wusste, dass es nicht stimmt. Ich habe nichts gesagt. Jetzt sitzt Churro hier." : "Ich habe gesagt: «Alle sagen es.» Damit war ich auch ein Glied in der Kette."; }]
          ],
          schluss: "Ein Gerücht wächst mit jedem, der es weitergibt. Aber jeder kann es auch stoppen. Sogar noch am Abend."
        } },
        { setze: { augen: true } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "Zu Gold Standard laufen und ihm sagen, was Churro wirklich gesagt hat.", tun: [
            { setze: { repariert: true } }, { merke: { geruecht_repariert: true } },
            { w: "sh", p: "mutig", t: "Warte hier, Churro. Ich bin gleich zurück. Mit Gold Standard." },
            { w: "*", t: "Sweetheart rennt quer über den Festplatz. Gold Standard hört zu. Dann rennt er zurück. Schneller als Sweetheart." },
            { szene: "t9" }
          ] },
          { t: "Churro mitnehmen und zusammen zu Gold Standard gehen.", tun: [
            { setze: { repariert: true, mitcc: true } }, { merke: { geruecht_repariert: true } },
            { w: "sh", p: "spricht", t: "Komm, Churro. Du sagst ihm selbst, was du gesagt hast. Ich komme mit." },
            { w: "cc", m: 2, t: "Mit dir? Okay. Ich hole nur schnell mein Tanzkleid. Man weiss ja nie." },
            { szene: "t9" }
          ] },
          { t: "Churro trösten, aber nichts weiter tun.", tun: [
            { w: "sh", p: "hoert-zu", t: "Das ist gemein, was passiert ist. Es tut mir leid." },
            { w: "cc", m: 0, t: "Danke. Das hilft ein bisschen. Aber tanzen darf ich trotzdem nicht." },
            { setze: { troesten: true } },
            { szene: "t9" }
          ] }
        ] }
      ],

      /* ---------- Teil 9: Erst fragen, dann glauben ---------- */
      t9: [
        testM(),
        { wenn: function (m) { return m.troesten && !m.repariert; }, dann: [{ szene: "t9noch" }] },
        { musik: "ruhig" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 330, b: 1 }, { wer: "cc", x: 455, b: 2, flip: true }, { wer: "bb", x: 580, b: 2 }, { wer: "dv", x: 705, b: 0, flip: true }] }, { sx: 205 },
        { w: "*", t: "Am Abend auf dem Festplatz. Die Laternen brennen. Alle stehen beisammen." },
        { w: "cc", m: 1, t: "Ich habe gesagt, dass dein Programm so voll ist, dass ich nicht weiss, worauf ich mich zuerst freuen soll. Ich freue mich auf ALLES." },
        { wenn: function (m) { return !(m.weg === "korrigiert" || m.weg === "gefragt"); }, dann: [
          { w: "gs", m: 3, t: "Und ich habe einfach geglaubt, was alle sagen. Statt dich zu fragen. Entschuldigung, Churro." }
        ] },
        { w: "bb", m: 0, t: "Und ich habe nur halb zugehört. Entschuldigung. Ich trinke ab jetzt erst NACH dem Zuhören." },
        { w: "dv", m: 0, t: "Und ich habe das mit dem Tanzen dazugemalt. Und das mit dem Wegziehen. Das war … künstlerische Freiheit an der falschen Stelle." },
        { stelle: { wer: "cn", x: 80, b: 3 } },
        { w: "cn", m: 3, t: "Und ich habe die Fragezeichen weggelassen. Ich habe sie wiedergefunden. Sie waren in meiner Tasche." },
        { w: "gs", m: 1, t: "20 Uhr: Churros Tanz! Und daneben schreibe ich ein Schild: «Erst fragen, dann glauben.»" },
        { wert: "ehrlichkeit", warum: function (m) { return m.weg === "weitergesagt" || m.weg === "raus" ? "Zuerst hat er nichts klargestellt. Am Abend hat er doch noch gesagt, was Churro wirklich gesagt hat. Spät, aber ehrlich." : "Er hat nicht weitergegeben, was alle sagen, sondern herausgefunden, was wirklich gesagt wurde."; } },
        { wenn: function (m) { return m.weg === "gefragt" || m.mitcc; }, dann: [
          { wert: "respekt", warum: "Er hat dafür gesorgt, dass Churro selbst sagen darf, was sie meint. Statt über sie zu reden." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: "Er war selbst ein Glied der Flüsterkette. Dann hat er geholfen, sie wieder aufzulösen." }
        ] },
        { wenn: function (m) { return m.weg === "korrigiert" && !m.selbst; }, dann: [
          { wert: "zivilcourage", warum: "Alle sagten es. Er hat trotzdem gesagt: «So war es nicht.»" }
        ] },
        { wert: "verstaendnis", warum: "Er hat gesehen, dass keiner in der Kette gemein sein wollte. Und dass am Ende trotzdem jemand verletzt war." },
        { szene: "t10" }
      ],
      /* he only comforted her: one more chance on the way across the evening town */
      t9noch: [
        { musik: "traurig" }, { licht: "abend" },
        { stadt: {
          ziel: "Es ist Abend. Um 20 Uhr wäre Churros Tanz gewesen.",
          start: [935, 725],
          punkte: [
            { id: "t9bb", wer: "bb", at: [522, 958], b: 3, name: "mit Biscoff reden", ziel: true, wenn: function (m) { return !m.nochGefragt; }, t: [
              { w: "bb", m: 3, t: "Sweetheart … ich habe Gold Standard gesehen. Er sitzt allein im Café und schaut auf das Programm. Ohne Tanz." },
              { w: "bb", m: 0, t: "Es ist erst halb acht. Bis 20 Uhr ist noch Zeit. Wenn man rennt." },
              { setze: { nochGefragt: true } },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "Losrennen zum Café und Gold Standard alles erzählen.", tun: [
                  { setze: { repariert: true, spaet: true } }, { merke: { geruecht_repariert: true } },
                  { w: "*", t: "Sweetheart rennt. Gold Standard hört zu. Dann rennt Gold Standard. Mit dem Goldstift in der Hand." },
                  { szene: "t9" }
                ] },
                { t: "«Ich glaube, es ist zu spät.»", tun: [
                  { w: "bb", m: 0, t: "Vielleicht. Vielleicht auch nicht. Aber ich verstehe es." }
                ] }
              ] }
            ] },
            { id: "t9heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.nochGefragt && !m.repariert; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Churros Tanz ---------- */
      t10: [
        testM(),
        { wenn: function (m) { return !gut(m); }, dann: [{ szene: "t10still" }] },
        { musik: "fest" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 300, b: 1 }, { wer: "cc", x: 470, b: 2 }, { wer: "bb", x: 620, b: 2 }, { wer: "dv", x: 720, b: 1, flip: true }] }, { sx: 160 },
        { w: "*", t: "20 Uhr. Die Musik beginnt. Charming Churro steht in der Mitte des Festplatzes." },
        { w: "cc", m: 1, t: "Sweetheart! Du tanzt mit mir. Schau gut zu, dann machst du es nach!" },
        { spiel: "echo" },
        { w: "*", t: "Churro tanzt so, dass sogar die Laternen mitwippen. Gold Standard tanzt auch. Eher wie ein Bügelbrett. Aber er lacht." },
        { w: "cn", m: 1, t: "Hinweis: Alle tanzen. Beweis: Ich sehe es. Diesmal ganz ohne Fragezeichen." },
        { szene: "schluss" }
      ],
      t10still: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Um 20 Uhr ist die Bühne leer. Die Leute fragen, wo Churros Tanz geblieben ist. Niemand weiss es so genau." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Vielleicht hätte ich noch etwas tun können. Morgen gehe ich zu Gold Standard." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute ist ein Satz durch die ganze Stadt gewandert: Churro finde Gold Standards Programm langweilig. ";
            a += m.selbst ? "Ich habe ihn Gold Standard selbst erzählt, ohne zu fragen. " : "Ich habe ihn auch gehört. ";
            if (m.weg === "korrigiert" || m.weg === "gefragt") return a + "Dann bin ich der Flüsterkette nachgegangen, mit Choc Noirs Notizbuch. Churro hatte gesagt, dass sie sich auf ALLES freut. Am Abend hat sie getanzt, und ich mit ihr.";
            if (m.repariert) return a + "Zuerst habe ich nichts klargestellt. Am Abend sass Churro traurig hinter der Bühne. Da bin ich losgerannt. Um 20 Uhr hat sie doch noch getanzt.";
            return a + "Ich wusste, dass es nicht stimmt, und habe es nicht gesagt. Um 20 Uhr war die Bühne leer.";
          },
          auswahl: [
            "Nicht alles, was man hört, stimmt.",
            "Beim Weitererzählen wird eine Geschichte grösser.",
            "Lieber die Person selbst fragen als über sie reden.",
            "Man kann ein Gerücht stoppen, auch wenn man es selbst weitergesagt hat.",
            "Ein Fragezeichen ist wichtig."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
