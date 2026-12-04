/* =====================================================================
   Sweethearts Abenteuer – Kapitel 5: «Alle haben gelacht»
   Humour that turns hurtful · group pressure · civil courage. Ten parts,
   all over the town. Dough Vinci draws a funny caricature of Choc Noir on
   the festival wall. Choc Noir laughs, Sweetheart laughs too. Then the
   others add jokes, and they get more and more personal, until Choc Noir
   stops laughing. The format of this file (teile, stadt …) is explained at
   the top of js/spiel-the-sweetheart-abenteuer.js.

   Small games: «karikatur» (what may a caricature exaggerate?), «witze»
   (where did it tip?), «wischen» (ask Choc Noir what stays on the wall),
   «lied» (Churro's new song: lines that laugh WITH somebody).

   Remembered for other adventures (g = D.merk):
     g.gelacht = "laut"      spoke up in front of everybody
               | "ablenken"  changed the subject (it came back the next day)
               | "allein"    went to Choc Noir alone first
               | "dv"        talked to Dough Vinci alone
               | "mit"       laughed along to fit in (then repaired it)
     g.gelacht_repariert = true   Sweetheart told Choc Noir he had laughed too and helped to put it right
     g.gelacht_hilfe = true       Sweetheart (with Choc Noir) asked a grown-up for help
   Refers to (always with a fallback): g.draussen (Kapitel 2).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MAUER = "spiel/dv/ort-festmauer.webp", BUERO = "spiel/cn/ort-buero.webp", PROMENADE = "spiel/sh/ort-promenade.webp";
  var BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";
  var CN_TRAURIG = { id: "cnsitzt", bild: "spiel/sh/ab/cn-sitzt-traurig.webp", x: 560, h: 170 };

  /* ---------- the caricature on the wall (drawn by the adventure) ---------- */
  /* m.witz: how many jokes are on the wall (0–4); m.wand = "neu" after it was painted over */
  function kreide(api, now) {
    var c = api.ctx, m = api.m, n = m.witz || 0;
    if (!n && m.wand !== "neu") return;
    c.save();
    if (m.wand === "neu") {
      c.font = "400 28px 'Bagel Fat One', sans-serif"; c.textAlign = "center"; c.fillStyle = "#5A3A2E";
      c.fillText(m.wunsch === "titel" ? "Choc Noir, Meisterdetektiv" : "Spur gesichert. Freunde auch.", 380, 140);
      api.kopf("cn", 1, 300, 400, 180);
      lupe(c, 440, 300, 62, 0.9);
      c.restore(); return;
    }
    if (m.neuerSatz) {
      c.save(); c.translate(560, 140); c.rotate(-0.05);
      c.fillStyle = "#F4F1EA"; c.strokeStyle = "#5A3A2E"; c.lineWidth = 3; c.font = "400 26px 'Bagel Fat One', sans-serif"; c.textAlign = "center";
      c.strokeText("Achtung, Maskengesicht!", 0, 0); c.fillText("Achtung, Maskengesicht!", 0, 0);
      c.restore();
    }
    c.globalAlpha = 0.92;
    api.kopf("cn", n >= 4 ? 3 : 1, 300, 400, 190);
    if (n >= 4) {
      c.fillStyle = "rgba(30,20,20,0.9)"; c.beginPath(); c.ellipse(300, 292, 82, 22, 0, 0, Math.PI * 2); c.fill();
      api.text("Doppelt hält besser", 300, 420, 17, "#3A1D12");
    }
    lupe(c, 440, 300, 70, 1);
    if (n >= 2) blase(api, 120, 120, "Spur gesichert!", -1);
    if (n >= 3 && !m.neuerSatz) {
      c.fillStyle = "#C5604F"; c.font = "400 30px 'Bagel Fat One', sans-serif"; c.textAlign = "left";
      c.fillText("♪ ♫", 400, 140 + Math.sin(now / 400) * 3);
      c.font = "700 17px Andika, Verdana, sans-serif"; c.fillText("…findet nicht mal sein Telefon!", 345, 185);
    }
    c.restore();
  }
  function lupe(c, x, y, r, a) {
    c.save(); c.globalAlpha = a;
    c.strokeStyle = "#6B4426"; c.lineWidth = r * 0.28; c.lineCap = "round";
    c.beginPath(); c.moveTo(x + r * 0.7, y + r * 0.7); c.lineTo(x + r * 1.55, y + r * 1.55); c.stroke();
    c.fillStyle = "rgba(190,225,240,0.55)"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#B08A3A"; c.lineWidth = r * 0.16; c.stroke();
    c.restore();
  }
  function blase(api, x, y, t, dir) {
    var c = api.ctx; c.font = "700 19px Andika, Verdana, sans-serif";
    var w = c.measureText(t).width + 30;
    api.box(x, y, w, 40, 18, "rgba(255,246,225,0.95)", 3);
    c.fillStyle = "#3A1D12"; c.beginPath(); c.moveTo(x + w * 0.7, y + 40); c.lineTo(x + w * 0.7 + 18 * -dir, y + 62); c.lineTo(x + w * 0.85, y + 40); c.fill();
    api.text(t, x + w / 2, y + 21, 19, api.INK);
  }
  var WAND = { id: "wand", x: 0, male: kreide };
  function zeilen(api, txt, x, y, breite, size, align) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, api.INK, false, align || "left"); line = w; yy += size + 7; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, api.INK, false, align || "left");
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Die Karikaturen-Werkstatt – what may a caricature exaggerate? ---------- */
  var MERKMALE = [
    { id: "hut", t: "Die Mütze, riesengross", nett: true, dv: "Ha! Wie ein Zelt! Darunter könnte ich wohnen." },
    { id: "kleckse", t: "Farbkleckse überall", nett: true, dv: "Stimmt. Ich klecksere sogar im Schlaf." },
    { id: "schuhe", t: "Turnschuhe wie Boote", nett: true, dv: "Damit komme ich trocken über die Limmat!" },
    { id: "dumm", t: "Ein dummes Gesicht", nett: false, dv: "Hm. Das ist nicht mehr über meine Mütze. Das ist über mich. Das fände ich nicht lustig." },
    { id: "pinsel", t: "Ein Pinsel, so lang wie ein Besen", nett: true, dv: "Perfekt! Damit male ich die ganze Mauer in einem Strich." }
  ];
  var karikatur = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.sel = 0; t.an = {}; t.sagt = null; t.fertig = false; t.halt = 0;
      api.hinweis("↑ ↓ etwas auswählen, Leertaste: zeichnen. Drei Dinge darfst du übertreiben.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") t.sel = (t.sel + MERKMALE.length - 1) % MERKMALE.length;
      if (k === "down") t.sel = (t.sel + 1) % MERKMALE.length;
      if (k !== "space") return;
      var mk = MERKMALE[t.sel];
      if (t.an[mk.id]) return;
      if (!mk.nett) { t.sagt = mk.dv; t.halt++; return; }
      t.an[mk.id] = true; t.sagt = mk.dv;
      if (Object.keys(t.an).length >= 3) { t.fertig = true; setTimeout(function () { api.fertig({ halt: t.halt }); }, 2600); }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.floor((y - 130) / 62);
      if (x > 330 && i >= 0 && i < MERKMALE.length) { t.sel = i; karikatur.taste(api, "space"); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(MAUER, "tag");
      c.fillStyle = "rgba(255,246,225,0.3)"; c.fillRect(0, 0, api.W, api.H);
      api.box(120, 56, 560, 52, 16, "#FFF6E1", 4);
      api.text("Die Karikaturen-Werkstatt", 400, 73, 19, api.INK, true);
      api.text("Dough Vinci zeigt dir, wie es geht: an sich selbst!", 400, 95, 13, api.INK);
      /* the chalk Dough Vinci */
      var x = 180, y = 470;
      if (t.an.schuhe) { c.fillStyle = "#D9482F"; c.strokeStyle = api.INK; c.lineWidth = 3; [-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(x + d * 56, y + 6, 62, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }); }
      api.figur("dv", 1, x, y, 300, false);
      if (t.an.hut) { c.fillStyle = "#7A7A45"; c.strokeStyle = api.INK; c.lineWidth = 4; c.beginPath(); c.ellipse(x - 6, y - 262, 140, 70, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); }
      if (t.an.kleckse) { ["#F59AB5", "#8FD07A", "#F2B632", "#5AA0C8", "#E5483B"].forEach(function (f, i) { for (var j = 0; j < 3; j++) { c.fillStyle = f; c.beginPath(); c.arc(x - 110 + ((i * 47 + j * 83) % 220), y - 250 + ((i * 61 + j * 37) % 230), 9 + (j * 3), 0, Math.PI * 2); c.fill(); } }); }
      if (t.an.pinsel) { c.strokeStyle = "#8C5A33"; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 70, y - 120); c.lineTo(x + 140, y - 330); c.stroke(); c.fillStyle = "#F59AB5"; c.beginPath(); c.ellipse(x + 146, y - 350, 16, 30, 0.3, 0, Math.PI * 2); c.fill(); }
      MERKMALE.forEach(function (mk, i) {
        var yy = 130 + i * 62, an = t.sel === i, gemacht = t.an[mk.id];
        api.box(340, yy, 420, 52, 14, gemacht ? "#CFE8B8" : an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 2);
        api.text((gemacht ? "✓ " : "") + mk.t, 360, yy + 26, 16, api.INK, false, "left");
      });
      if (t.sagt) {
        api.box(340, 450, 420, 110, 14, "#FFF6E1", 3);
        api.kopf("dv", t.sagt === MERKMALE[3].dv ? 3 : 1, 390, 546, 70);
        zeilen(api, t.sagt, 432, 476, 316, 14);
      } else api.text("Was darf gross werden?", 550, 500, 16, "#FFF6E1");
    },
    auto: function (api) { var t = api.team; t.an = { hut: true, kleckse: true, schuhe: true }; t.fertig = true; setTimeout(function () { api.fertig({ halt: 0 }); }, 300); }
  };

  /* ---------- Teil 4: «Wann ist es gekippt?» (the original challenge) ---------- */
  var ZONEN = [["Zusammen lachen", "#8FB84E"], ["Es kippt", "#DBA946"], ["Das tut weh", "#D9604F"]];
  var WITZE = [
    { wer: "dv", t: "Dough Vinci zeichnet Choc Noir mit einer Lupe, so gross wie ein Wagenrad.", echt: 0, cn: 1,
      gedanke: "Ha! Die Lupe ist wirklich zu gross. Das ist lustig. Ich lache mit." },
    { wer: "gs", t: "Gold Standard malt eine Sprechblase dazu: «Spur gesichert!»", echt: 0, cn: 1,
      gedanke: "Das sage ich wirklich oft. Okay. Noch lustig." },
    { wer: "cc", t: "Charming Churro singt: «Choc Noir, der Superspion, findet nicht mal sein Telefon!»", echt: 1, cn: 0,
      gedanke: "Hm. Jetzt lachen sie nicht mehr über die Zeichnung. Sie lachen über mich." },
    { wer: "bb", t: "Biscoff malt eine zweite Maske über die Maske: «Doppelt hält besser.»", echt: 1, cn: 0,
      gedanke: "Alle schauen mich an. Ich lächle weiter, damit es keiner merkt." },
    { wer: "dv", t: "Dough Vinci ruft: «Er trägt die Maske bestimmt, weil sein Gesicht zum Weglaufen ist!»", echt: 2, cn: 3,
      gedanke: "Das tut weh. Über mein Gesicht macht man keine Witze. Ich will nur noch weg." }
  ];
  var witze = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.i = 0; t.wahl = 1; t.zeig = false; t.gleich = 0; t.ende = false;
      api.hinweis("← →: wählen, wie es war. Leertaste: festlegen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.ende) { if (k === "space") api.fertig({ gleich: t.gleich }); return; }
      if (t.zeig) { if (k === "space") weiterWitz(api); return; }
      if (k === "left") t.wahl = Math.max(0, t.wahl - 1);
      else if (k === "right") t.wahl = Math.min(2, t.wahl + 1);
      else if (k === "space") { t.zeig = true; if (t.wahl === WITZE[t.i].echt) t.gleich++; }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.ende || t.zeig) { witze.taste(api, "space"); return; }
      if (y > 330 && y < 420) { var z = Math.floor((x - 100) / 200); if (z >= 0 && z <= 2) { t.wahl = z; witze.taste(api, "space"); } }
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team, w = WITZE[Math.min(t.i, WITZE.length - 1)];
      api.raum(MAUER, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 64, 620, 50, 16, "#FFF6E1", 4);
      api.text(t.ende ? "So ist es passiert" : "Wann ist es gekippt? Witz " + (t.i + 1) + " von 5", 400, 89, 21, api.INK, true);
      if (t.ende) {
        api.box(90, 128, 620, 352, 18, "#FFF6E1", 4);
        zeilen(api, "Die ersten Witze waren über die Zeichnung. Choc Noir hat mitgelacht.", 120, 164, 560, 18);
        zeilen(api, "Dann ging es nicht mehr um die Zeichnung, sondern um ihn. Und es wurde immer persönlicher.", 120, 230, 560, 18);
        zeilen(api, "Lächeln heisst nicht immer, dass es jemandem gut geht. Choc Noir hat weitergelächelt, damit es keiner merkt.", 120, 296, 560, 18);
        zeilen(api, "Du hast " + t.gleich + " von 5 Momenten so eingeschätzt wie Choc Noir. Es ist schwer, das von aussen zu sehen. Darum hilft es zu fragen.", 120, 372, 560, 17);
        api.box(300, 500, 200, 50, 16, "#F2B632", 3); api.text("Weiter ▸", 400, 525, 20, api.INK, true);
        return;
      }
      api.kopf(w.wer, 1, 160, 270, 120);
      api.box(240, 130, 470, 140, 18, "#FFF6E1", 3);
      zeilen(api, w.t, 262, 165, 430, 18);
      ZONEN.forEach(function (z, i) {
        var x = 100 + i * 200, on = t.wahl === i;
        api.box(x + 6, 330 - (on ? 8 : 0), 188, 80, 16, on ? z[1] : "#EFE3CF", on ? 5 : 3);
        api.text(z[0], x + 100, 370 - (on ? 8 : 0), 18, api.INK, false);
      });
      if (t.zeig) {
        var echt = ZONEN[w.echt];
        api.box(100, 432, 600, 150, 18, "#FFF6E1", 4);
        api.kopf("cn", w.cn, 160, 560, 110);
        api.text("Choc Noir in diesem Moment:", 226, 452, 15, "#C5604F", false, "left");
        zeilen(api, "«" + w.gedanke + "»", 226, 480, 455, 16);
        api.text(t.wahl === w.echt ? "So hat er es auch erlebt." : "Für ihn war es: «" + echt[0] + "».", 226, 560, 15, "#5A3A2E", false, "left");
        api.text("Leertaste ▸", 630, 560, 15, api.INK);
      }
    },
    auto: function (api) { api.team.gleich = 5; api.fertig({ gleich: 5 }); }
  };
  function weiterWitz(api) {
    var t = api.team;
    t.zeig = false; t.i++; t.wahl = 1;
    if (t.i >= WITZE.length) t.ende = true;
  }

  /* ---------- Teil 9: Was bleibt an der Mauer? – ask Choc Noir before you wipe ---------- */
  function wischTeile(m) {
    var l = [
      { id: "lupe", t: "Die Riesenlupe", bleibt: true, cn: "Die bleibt. Die war wirklich lustig. Ich habe sie mir sogar gemerkt.", x: 470, y: 300 },
      { id: "blase", t: "«Spur gesichert!»", bleibt: true, cn: "Die darf bleiben. Das sage ich wirklich oft. Ich bin stolz darauf.", x: 200, y: 148 },
      { id: "lied", t: "«…findet nicht mal sein Telefon!»", bleibt: false, cn: "Weg damit, bitte. Ich finde mein Telefon. Meistens.", x: 520, y: 185 },
      { id: "maske", t: "Die zweite Maske", bleibt: false, cn: "Weg. Eine Maske reicht. Die gehört mir.", x: 300, y: 292 }
    ];
    if (m.neuerSatz) l.push({ id: "satz", t: "«Achtung, Maskengesicht!»", bleibt: false, cn: "Das zuerst. Bitte.", x: 560, y: 140 });
    return l;
  }
  var wischen = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.teile = wischTeile(api.m); t.sel = 0; t.gefragt = {}; t.weg = {}; t.sagt = null; t.fertig = false; t.wisch = null;
      api.hinweis("← → etwas auswählen. ↑ Choc Noir fragen. Leertaste: wegwischen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      var n = t.teile.length;
      if (k === "left") t.sel = (t.sel + n - 1) % n;
      if (k === "right") t.sel = (t.sel + 1) % n;
      var p = t.teile[t.sel];
      if (k === "up") { t.gefragt[p.id] = true; t.sagt = p.cn; }
      if (k === "space" && !t.weg[p.id]) {
        if (!t.gefragt[p.id]) { t.sagt = "Moment! Frag mich zuerst. Es ist meine Zeichnung. Also, ich bin darauf."; return; }
        if (p.bleibt) { t.sagt = "Halt! Die bleibt. Das habe ich doch gesagt."; return; }
        t.weg[p.id] = true; t.wisch = [p, performance.now()]; t.sagt = "Danke.";
        if (t.teile.every(function (q) { return q.bleibt || t.weg[q.id]; })) { t.fertig = true; t.sagt = "So ist es gut. Das ist jetzt wieder eine Zeichnung, über die ich mitlachen kann."; setTimeout(function () { api.fertig(true); }, 2600); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, best = 0, bd = 9999;
      t.teile.forEach(function (p, i) { var d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
      if (y > 470) { wischen.taste(api, x < 400 ? "up" : "space"); return; }
      if (best === t.sel) wischen.taste(api, t.gefragt[t.teile[best].id] ? "space" : "up"); else t.sel = best;
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, m = api.m;
      api.raum(MAUER, "tag");
      api.box(130, 56, 540, 52, 16, "#FFF6E1", 4);
      api.text("Was bleibt an der Mauer?", 400, 73, 19, api.INK, true);
      api.text("Es geht um Choc Noir. Also entscheidet Choc Noir.", 400, 95, 13, api.INK);
      c.save(); c.globalAlpha = 0.92;
      api.kopf("cn", 1, 300, 400, 190);
      if (!t.weg.maske) { c.fillStyle = "rgba(30,20,20,0.9)"; c.beginPath(); c.ellipse(300, 292, 82, 22, 0, 0, Math.PI * 2); c.fill(); }
      lupe(c, 440, 300, 70, 1);
      if (!t.weg.blase) blase(api, 120, 128, "Spur gesichert!", -1);
      if (!t.weg.lied) { c.fillStyle = "#C5604F"; c.font = "700 17px Andika, Verdana, sans-serif"; c.textAlign = "left"; c.fillText("…findet nicht mal sein Telefon!", 345, 185); }
      if (m.neuerSatz && !t.weg.satz) { c.fillStyle = "#5A3A2E"; c.font = "400 24px 'Bagel Fat One', sans-serif"; c.textAlign = "center"; c.fillText("Achtung, Maskengesicht!", 560, 140); }
      c.restore();
      var p = t.teile[t.sel];
      c.strokeStyle = "#F2B632"; c.lineWidth = 5; c.setLineDash([8, 6]); c.beginPath(); c.arc(p.x, p.y, 58, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      api.box(p.x - 110, p.y + 62, 220, 34, 10, "#FFF1C2", 2); api.text(p.t, p.x, p.y + 79, 13, api.INK);
      if (t.wisch && now - t.wisch[1] < 700) {
        var sp = api.bild("spiel/dv/schwamm.webp"), wx = t.wisch[0].x + Math.sin((now - t.wisch[1]) / 50) * 40;
        if (api.ready(sp)) c.drawImage(sp, wx - 36, t.wisch[0].y - 30, 72, 58);
      }
      api.box(40, 480, 720, 104, 14, "#FFF6E1", 3);
      api.kopf("cn", t.fertig ? 1 : 0, 90, 574, 74);
      zeilen(api, t.sagt || "Frag mich, bevor du wischst. Bitte.", 140, 506, 600, 16);
    },
    auto: function (api) { var t = api.team; t.teile.forEach(function (q) { if (!q.bleibt) t.weg[q.id] = true; }); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 10: Ein neues Lied – lines that laugh WITH somebody ---------- */
  var ZEILEN_LIED = [
    ["Choc Noir, der Meisterspion, findet jede Spur schon!", true],
    ["Choc Noir, so klein und doof, ist der Witz im ganzen Hof!", false],
    ["Mit der Lupe, rund und fein, findet er den kleinsten Stein!", true],
    ["Unter seiner Maske, wer hätt's gedacht, wohnt ein Keks, der Witze macht!", true],
    ["Hinter seiner Maske, das ist klar, ist sein Gesicht ganz sonderbar!", false],
    ["Spur gesichert, Fall geklärt, Choc Noir ist uns lieb und wert!", true]
  ];
  var lied = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team; t.i = 0; t.rein = []; t.sagt = null; t.fertig = false;
      api.hinweis("← «Passt nicht ins Lied»  ·  → «Passt ins Lied». Lacht die Zeile MIT ihm oder ÜBER ihn?");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || (k !== "left" && k !== "right")) return;
      var z = ZEILEN_LIED[t.i], rein = k === "right";
      if (rein !== z[1]) { t.sagt = z[1] ? "Doch, die ist lieb! Da lacht man mit ihm." : "Hm. Da lacht man über ihn, nicht mit ihm. Die lassen wir weg."; return; }
      if (rein) t.rein.push(z[0]);
      t.sagt = rein ? "Ja! Die kommt ins Lied." : "Richtig. Die lassen wir weg.";
      t.i++;
      if (t.i >= ZEILEN_LIED.length) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 2800); }
    },
    tippen: function (api, x) { lied.taste(api, x < 400 ? "left" : "right"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum("spiel/cn/ort-festplatz-nacht.webp", "abend");
      c.fillStyle = "rgba(30,20,40,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 56, 540, 52, 16, "#FFF6E1", 4);
      api.text("Churros neues Lied", 400, 73, 19, api.INK, true);
      api.text("Welche Zeilen lachen MIT Choc Noir?", 400, 95, 13, api.INK);
      api.box(440, 120, 330, 300, 16, "rgba(255,246,225,0.92)", 3);
      api.text("♪ Das Lied", 605, 142, 17, "#C5604F", true);
      t.rein.forEach(function (z, i) { zeilen(api, "♪ " + z, 456, 170 + i * 58, 300, 13); });
      if (!t.fertig) {
        var z = ZEILEN_LIED[t.i], y = 170 + Math.sin(now / 400) * 4;
        api.box(30, y, 390, 110, 18, "#FFFDF6", 4);
        zeilen(api, "«" + z[0] + "»", 50, y + 30, 350, 16);
        api.box(30, y + 126, 186, 46, 14, "#FBD6CF", 3); api.text("◀ passt nicht", 123, y + 149, 15, api.INK);
        api.box(234, y + 126, 186, 46, 14, "#CFE8B8", 3); api.text("passt ▶", 327, y + 149, 15, api.INK);
      }
      api.figur("cc", 2, 120, 590, 170, false);
      if (t.sagt) { api.box(220, 470, 540, 60, 14, "#FFF6E1", 3); zeilen(api, t.sagt, 240, 494, 500, 15); }
      if (t.fertig) { api.box(220, 536, 540, 46, 14, "#8FB84E", 3); api.text("Das Lied ist fertig!", 490, 559, 18, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.rein = ZEILEN_LIED.filter(function (z) { return z[1]; }).map(function (z) { return z[0]; }); t.i = ZEILEN_LIED.length; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var ALLE = [WAND, { wer: "dv", x: 440, b: 1, flip: true }, { wer: "gs", x: 545, b: 1, flip: true }, { wer: "cc", x: 645, b: 1, flip: true },
    { wer: "bb", x: 745, b: 1, flip: true }, { wer: "cn", x: 330, b: 1 }];
  var OHNE_CN = ALLE.filter(function (p) { return p.wer !== "cn"; });

  AB.add({
    id: "gelacht", nr: 5, titel: "Alle haben gelacht",
    thema: "Spott · Gruppendruck · Zivilcourage",
    frage: "Wann hört ein Witz auf, lustig zu sein?",
    bild: MAUER, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Dough Vinci zeichnet eine lustige Karikatur von Choc Noir an die Festmauer. Choc Noir lacht. Sweetheart lacht auch. Dann machen alle mit, und die Witze werden immer persönlicher.",
    start: "t1",
    teile: [
      { titel: "Frisch gestrichen", zeit: "Morgen", szene: "t1", text: "Die Festmauer ist frisch gestrichen. Dough Vinci hat Kreide dabei." },
      { titel: "Die Karikatur", zeit: "Morgen", szene: "t2", text: "Karikaturen übertreiben. Aber was darf man übertreiben?" },
      { titel: "Es kippt", zeit: "Vormittag", szene: "t3", text: "Alle machen mit. Ein Witz nach dem anderen." },
      { titel: "Witz für Witz", zeit: "Vormittag", szene: "t4", text: "Was ist eigentlich passiert? Sweetheart schaut genau hin." },
      { titel: "Was jetzt?", zeit: "Mittag", szene: "t5", text: "Die anderen wollen weitermachen." },
      { titel: "Wo ist Choc Noir?", zeit: "Nachmittag", szene: "t6", text: "Choc Noir ist verschwunden. Jemand sollte ihn suchen." },
      { titel: "Allein", zeit: "Nachmittag", szene: "t7", text: "Choc Noir sitzt allein. Er lächelt nicht mehr." },
      { titel: "Was möchtest du?", zeit: "Nachmittag", szene: "t8", text: "Es geht um Choc Noir. Also darf er mitentscheiden." },
      { titel: "Zurück an der Mauer", zeit: "Abend", szene: "t9", text: "Zurück zur Festmauer. Zusammen." },
      { titel: "Ein neues Lied", zeit: "Abend", szene: "t10", text: "Charming Churro schreibt ein Lied. Ein schönes." }
    ],
    /* test paths: the decision in Teil 5, the talk in Teil 7, the plan in Teil 8, the title in Teil 9 */
    auto: { "0": [0, 0, 0, 0], "1": [4, 0, 1, 0], "2": [1, 2, 0, 1], "3": [2, 1, 2, 1], "4": [3, 0, 0, 0], "5": [4, 1, 2, 1] },
    spiele: { karikatur: karikatur, witze: witze, wischen: wischen, lied: lied },
    szenen: {

      /* ---------- Teil 1: Frisch gestrichen ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Dough Vinci hat dich zur Festmauer eingeladen. Sie ist beim Festplatz.",
          start: [640, 1190],
          punkte: [
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Guten Morgen. Ich bin auf Streife. Weisst du, warum Detektive nie frieren?" },
              { w: "sh", p: "denkt", t: "Nein. Warum?" },
              { w: "cn", m: 1, t: "Weil sie immer heisse Spuren haben." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Hahaha! Der war gut!" },
              { w: "cn", m: 1, t: "Danke. Ich habe noch vierzehn. Die kommen später." }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling! Ich habe heute so Lust zu singen. Irgendwas Lustiges. Über irgendwen." },
              { w: "cc", m: 1, t: "Mir fällt bestimmt gleich etwas ein. Mir fällt immer etwas ein." }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: function (m, g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen_repariert ? "Morgen! Kommst du auch zur Mauer? Seit dem Turnier fühle ich mich bei euch richtig dabei." : "Morgen! Kommst du auch zur Mauer? Ich weiss nie, ob ich da mitmachen soll. Meistens stehe ich daneben."; } }
            ] },
            { id: "t1mauer", ort: "festplatz", name: "zur Festmauer gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Die Karikatur ---------- */
      t2: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [WAND, { wer: "dv", x: 470, b: 2, flip: true }] }, { sx: 130 }, { setze: { witz: 0 } },
        { w: "*", t: "Die Festmauer ist frisch gestrichen. Dough Vinci steht davor, mit Kreide in beiden Händen." },
        { w: "dv", m: 1, t: "Sweetheart! Perfektes Timing. Ich übe Karikaturen. Das ist Kunst, die übertreibt." },
        { w: "sh", p: "verwirrt", t: "Was übertreibt man denn?" },
        { w: "dv", m: 1, t: "Ich zeige es dir. An mir selbst. Du darfst drei Dinge riesig machen." },
        { spiel: "karikatur" },
        { w: "dv", m: 1, t: function (m) { return m.spiel_karikatur && m.spiel_karikatur.halt ? "Siehst du? Über meine Mütze darf man lachen. Über mich als Keks … das wäre etwas anderes." : "Siehst du? Man übertreibt etwas, worüber der andere mitlachen kann. Mütze ja. Mich auslachen nein."; } },
        { w: "dv", m: 1, t: "Und jetzt: unser Meisterdetektiv!" },
        { setze: { witz: 1 } },
        { w: "*", t: "Dough Vinci zeichnet Choc Noir. Mit einer Lupe, so gross wie ein Wagenrad." },
        { stelle: { wer: "cn", x: 330, b: 0 } },
        { w: "cn", m: 2, t: "Ist das … ich?" },
        { w: "cn", m: 1, t: "Ha. Die Lupe ist viel zu gross. Aber gut getroffen. Ich gebe es zu." },
        { w: "sh", p: "jubelt", t: "Hahaha! Die Lupe! Damit findest du sogar Spuren auf dem Mond!" },
        { w: "cn", m: 1, t: "Auf dem Mond gibt es keine Spuren. Noch nicht." },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Es kippt ---------- */
      t3: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: ALLE }, { sx: 130 }, { setze: { witz: 1 } },
        { w: "*", t: "Jetzt kommen auch Gold Standard, Charming Churro und Biscoff Break dazu." },
        { setze: { witz: 2 } },
        { w: "gs", m: 1, t: "Da fehlt noch etwas! Eine Sprechblase: «Spur gesichert!»" },
        { w: "*", t: "Alle lachen. Choc Noir auch. «Das sage ich wirklich oft», murmelt er." },
        { setze: { witz: 3 } },
        { musik: "spannend" },
        { w: "cc", m: 1, t: "Und dazu ein Lied! «Choc Noir, der Superspion, findet nicht mal sein Telefon!» ♪" },
        { w: "*", t: "Gelächter. Choc Noir lächelt. Aber er schaut auf seine Schuhe." },
        { setze: { witz: 4 } },
        { w: "bb", m: 1, t: "Ich hab's! Eine zweite Maske über der Maske. Doppelt hält besser!" },
        { w: "*", t: "Noch mehr Gelächter. Choc Noir lächelt immer noch. Ein bisschen zu steif." },
        { w: "dv", m: 1, t: "Und wisst ihr, warum er die Maske überhaupt trägt? Weil sein Gesicht zum Weglaufen ist!" },
        { w: "*", t: "Ein paar lachen. Dann wird es still." },
        { stelle: { wer: "cn", x: 330, b: 0 } },
        { w: "cn", m: 3, t: "… Ich muss los. Ein Fall. Ein wichtiger." },
        { weg: "cn" },
        { w: "*", t: "Choc Noir geht schnell weg. Er dreht sich nicht um." },
        { w: "dv", m: 0, t: "Was hat er denn? Ist doch nur Spass." },
        { w: "sh", p: "ab/sh-erschrocken", t: "Irgendetwas ist gerade passiert. Ich will verstehen, was." },
        { wenn: function (m, g) { return g.draussen === "still" || g.draussen === "mitmachen"; }, dann: [
          { w: "sh", p: "denkt", t: "Das Gefühl kenne ich. Beim Turnier stand Biscoff auch allein da, und ich habe nichts gesagt." }
        ] },
        { szene: "t4" }
      ],

      /* ---------- Teil 4: Witz für Witz ---------- */
      t4: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "tag" }, { leute: [WAND] }, { setze: { witz: 4 } }, { sx: 400 },
        { w: "*", t: "Sweetheart schaut sich die Mauer noch einmal genau an. Witz für Witz." },
        { spiel: "witze" },
        { w: "sh", p: "ab/sh-schaemt", t: "Beim ersten Witz habe ich mitgelacht. Da hat Choc Noir auch gelacht. Aber danach …" },
        { leute: OHNE_CN }, { sx: 160 },
        { erkunden: {
          ziel: "Sprich mit den anderen. Was haben sie gedacht?",
          punkte: [
            { id: "t4dv", x: 440, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Karikaturen übertreiben. Das ist ihr Job. Über meine Mütze machen auch alle Witze." },
              { w: "sh", p: "hoert-zu", t: "Und das mit dem Gesicht?" },
              { w: "dv", m: 3, t: "… Das ist mir einfach rausgerutscht. Alle haben gelacht. Da wollte ich noch einen draufsetzen." }
            ] },
            { id: "t4gs", x: 545, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Ich habe nur eine Sprechblase gemalt. Die war doch harmlos." },
              { w: "gs", m: 3, t: "Aber ehrlich gesagt: Als Churro gesungen hat, habe ich gemerkt, dass Choc Noir nicht mehr richtig lacht. Ich habe trotzdem weitergemacht." }
            ] },
            { id: "t4cc", x: 645, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 3, t: "Oh Darling. Ich wollte doch nur, dass alle lachen. Das ist mein Ding. Ich habe gar nicht gemerkt, über wen." }
            ] },
            { id: "t4bb", x: 745, name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Ich wollte einfach auch einmal dazugehören. Alle haben mitgemacht. Da wollte ich nicht der Einzige sein, der nichts malt." },
              { w: "bb", m: 0, t: "Wenn alle über mich lachen, tue ich immer so, als wäre es lustig. Vielleicht macht Choc Noir das auch." }
            ] }
          ],
          fertig: function (m) { return m._v_t4dv && m._v_t4bb ? [{ szene: "t5" }] : null; }
        } }
      ],

      /* ---------- Teil 5: Was jetzt? ---------- */
      t5: [
        { musik: "spannend" },
        { ort: MAUER, licht: "tag" }, { leute: OHNE_CN }, { setze: { witz: 4 } }, { sx: 160 },
        { w: "dv", m: 1, t: "Na ja. Er kommt schon wieder. Wer malt noch etwas dazu?" },
        { w: "gs", m: 0, t: "Ich hätte da noch eine Idee …" },
        { inneres: {
          frage: "Die anderen wollen weitermachen.",
          gedanken: [
            { name: "Dazugehören", farbe: "#E08A4A", t: "Alle lachen zusammen. Wenn ich jetzt etwas sage, bin ich der Spielverderber." },
            { name: "Schlechtes Gewissen", farbe: "#8C6BB1", t: "Ich habe selbst gelacht. Darf ich jetzt überhaupt etwas sagen?" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Choc Noir ist ganz schnell weggegangen. Er hat nicht mehr gelacht." },
            { name: "Angst", farbe: "#749CBE", t: "Was, wenn sie danach über mich lachen?" },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Über eine Zeichnung lachen ist etwas anderes als über jemanden." }
          ],
          schluss: "Auch wer zuerst mitgelacht hat, darf etwas sagen. Man muss nicht perfekt sein, um für jemanden einzustehen."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Vor allen sagen: «Hört auf. Choc Noir lacht nicht mehr.»", tun: [
            { setze: { weg: "laut" } }, { merke: { gelacht: "laut" } },
            { w: "sh", p: "mutig", t: "Hört auf. Am Anfang war es lustig. Aber jetzt lacht Choc Noir nicht mehr. Er ist weggegangen." },
            { w: "*", t: "Es wird ganz still. Sweetheart spürt sein Herz bis in die Ohren klopfen." },
            { w: "dv", m: 0, t: "Ach komm. Du hast doch selbst gelacht!" },
            { w: "sh", p: "ab/sh-schaemt", t: "Ja. Beim ersten Witz. Und das mit dem Gesicht war zu viel. Für mich auch." },
            { w: "cc", m: 3, t: "… Er hat recht, Darling. Mein Lied war auch nicht nett." },
            { w: "gs", m: 3, t: "Ich habe es gemerkt und trotzdem weitergemacht. Das war nicht mein bester Moment." },
            { w: "dv", m: 3, t: "Na gut. Na gut! Vielleicht war ich ein bisschen … zu künstlerisch." },
            { wert: "zivilcourage", warum: "Sweetheart hat vor allen gesagt, dass es genug ist. Obwohl er Angst hatte, der Spielverderber zu sein." },
            { w: "sh", p: "spricht", t: "Ich suche jetzt Choc Noir." }
          ] },
          { t: "Ablenken: «Hey, wer kommt mit zum Glacestand?»", tun: [
            { setze: { weg: "ablenken" } }, { merke: { gelacht: "ablenken" } },
            { w: "sh", p: "spricht", t: "Hey! Wer kommt mit zum Glacestand? Ich glaube, es gibt heute Zimtglace!" },
            { w: "cc", m: 1, t: "Zimtglace? Darling, warum sagst du das nicht früher!" },
            { w: "*", t: "Alle laufen zum Glacestand. Die Kreide bleibt liegen. Für heute ist es vorbei." },
            { leute: [WAND] },
            { setze: { neuerSatz: true } },
            { w: "*", t: "Am nächsten Morgen. Auf der Mauer steht ein neuer Satz, mit fremder Kreide: «Achtung, Maskengesicht!»" },
            { w: "sh", p: "ab/sh-erschrocken", t: "Es hat nicht aufgehört. Es ist nur woanders weitergegangen." },
            { w: "*", t: "Ablenken hat gestern geholfen. Aber jemand muss mit Choc Noir reden. Und vielleicht braucht es Hilfe." }
          ] },
          { t: "Zuerst zu Choc Noir gehen und fragen, wie es ihm geht.", tun: [
            { setze: { weg: "allein" } }, { merke: { gelacht: "allein" } },
            { w: "sh", p: "spricht", t: "Ich gehe kurz. Ich schaue nach Choc Noir." },
            { w: "dv", m: 2, t: "Jetzt? Mitten im Kunstwerk?" }
          ] },
          { t: "Dough Vinci zur Seite nehmen und allein mit ihm reden.", tun: [
            { setze: { weg: "dv" } }, { merke: { gelacht: "dv" } },
            { leute: [WAND, { wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 400 },
            { w: "sh", p: "spricht", t: "Dough Vinci, kann ich kurz allein mit dir reden?" },
            { w: "dv", m: 2, t: "Allein? Klingt nach einem Geheimnis. Ich liebe Geheimnisse." },
            { w: "sh", p: "hoert-zu", t: "Deine Zeichnung war wirklich gut. Ich habe gelacht. Aber das mit dem Gesicht hat Choc Noir wehgetan." },
            { w: "dv", m: 0, t: "Er hat doch auch gelacht." },
            { w: "sh", p: "spricht", t: "Am Anfang. Dann hat er nur noch gelächelt. Und dann ist er gegangen." },
            { w: "dv", m: 3, t: "… Stimmt. Ich wollte nur, dass alle lachen. Ich habe nicht mehr geschaut, wer nicht lacht." },
            { w: "dv", m: 3, t: "Vor allen zugeben ist schwer. Aber allein mit dir … geht es. Ich weiss doch, wie es ist. Bei meiner Mütze." },
            { wert: "respekt", warum: "Sweetheart hat Dough Vinci nicht vor allen blossgestellt. Er hat ihn ernst genommen und trotzdem ehrlich gesagt, was nicht in Ordnung war." },
            { setze: { dv_einsicht: true } }
          ] },
          { t: "Mitlachen. Dann fällt man wenigstens nicht auf.", tun: [
            { setze: { weg: "mit" } }, { merke: { gelacht: "mit" } },
            { musik: "traurig" },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "Haha … ja … sehr lustig." },
            { w: "*", t: "Sweetheart lacht mit. Es klingt komisch in seinen eigenen Ohren." },
            { w: "*", t: "Gold Standard malt noch etwas dazu. Dann wird es allen langweilig, und sie gehen nach Hause." }
          ] }
        ] },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Wo ist Choc Noir? ---------- */
      t6: [
        { wenn: function (m) { return m.weg === "mit"; }, dann: [{ szene: "t6abend" }] },
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.tippBuero ? "Choc Noir ist in seinem Büro. Es ist hinten im Kunstmuseum." : "Wo ist Choc Noir? Frag in der Stadt herum."; },
          start: [628, 1000],
          punkte: [
            { id: "t6cc", wer: "cc", at: [868, 748], flip: true, name: "Charming Churro fragen", t: [
              { w: "cc", m: 3, t: "Choc Noir? Er ist ganz schnell an mir vorbei. Richtung Museum. Er hat nicht mal «Spur gesichert» gesagt." },
              { w: "cc", m: 3, t: "Darling … war es mein Lied? Es war doch nur ein Spass." },
              { w: "sh", p: "hoert-zu", t: "Ich glaube, es war nicht nur ein Witz. Es waren viele. Einer nach dem anderen." },
              { setze: { tippMuseum: true } }
            ] },
            { id: "t6bb", wer: "bb", at: [522, 958], b: 0, name: "Biscoff fragen", t: [
              { w: "bb", m: 3, t: "Ich glaube, er ist in seinem Büro. Da ist er immer, wenn er allein sein will." },
              { w: "bb", m: 0, t: "Ich weiss das, weil ich das auch mache. Nur in der Werkstatt." },
              { setze: { tippBuero: true } }
            ] },
            { id: "t6gs", wer: "gs", at: [690, 1010], name: "Gold Standard fragen", t: [
              { w: "gs", m: 3, t: "Ich habe ihn nicht gesehen. Ich stehe hier und streiche Punkte auf meiner Liste durch. Einer davon heisst «nett sein»." }
            ] },
            { id: "t6museum", ort: "museum", name: "ins Büro von Choc Noir gehen", ziel: true, wenn: function (m) { return m.tippBuero || m.tippMuseum; }, t: [{ szene: "t7" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t6abend: [
        { musik: "traurig" }, { licht: "abend" },
        { stadt: {
          ziel: "Es ist Abend. Geh nach Hause. Der Weg an der Limmat ist der schönste.",
          start: [628, 1000],
          punkte: [
            { id: "t6bb2", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: "Lustiger Tag, oder? … Oder?" },
              { w: "bb", m: 3, t: "Ich habe die zweite Maske gemalt. Jetzt fühlt sich mein Bauch komisch an." }
            ] },
            { id: "t6limmat", platz: "bootshaus", name: "an der Limmat entlang gehen", ziel: true, t: [
              { ort: PROMENADE, licht: "abend" }, { leute: [CN_TRAURIG] }, { sx: 250 },
              { w: "*", t: "Unten an der Limmat sitzt jemand allein auf dem Boden." },
              { w: "sh", p: "ab/sh-erschrocken", t: "Choc Noir?" },
              { w: "*", t: "Sweetheart bleibt stehen. Er könnte weitergehen. Niemand würde es merken." },
              { setze: { abend: true } },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: Allein ---------- */
      t7: [
        { musik: "ruhig" },
        { wenn: function (m) { return !m.abend; }, dann: [
          { ort: BUERO, licht: "tag" }, { leute: [CN_TRAURIG] }, { sx: 250 },
          { w: "*", t: "Choc Noir sitzt in seinem Büro auf dem Boden. Die Lupe liegt neben ihm. Die echte. Ganz normal gross." }
        ], sonst: [
          { ort: PROMENADE, licht: "abend" }, { leute: [CN_TRAURIG] }, { sx: 250 }
        ] },
        { w: "cn", m: 0, t: "Ach. Sweetheart. Willst du noch einen Witz machen?" },
        { w: "sh", p: "hoert-zu", t: "Nein. Ich wollte wissen, wie es dir geht." },
        { w: "cn", m: 3, t: "Gut. Bestens. Ein Detektiv hat keine Gefühle. Nur Fälle." },
        { w: "cn", m: 3, t: "… Du hast auch gelacht." },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Ja. Beim ersten Witz fand ich es lustig. Danach nicht mehr. Ich habe trotzdem weitergelacht.»", tun: [
            { w: "sh", p: "ab/sh-schaemt", t: "Ja. Beim ersten Witz fand ich es lustig. Danach nicht mehr. Und ich habe trotzdem nichts gesagt. Das tut mir leid." },
            { w: "cn", m: 0, t: "… Danke, dass du es zugibst. Das machen nicht viele." },
            { setze: { zugegeben: true } }, { merke: { gelacht_repariert: true } },
            { wert: "ehrlichkeit", warum: "Sweetheart hat zugegeben, dass er mitgelacht hat. Ohne sich herauszureden. Das macht ihn nicht zu einem schlechten Freund." }
          ] },
          { t: "«Nur am Anfang! Die anderen waren viel schlimmer.»", tun: [
            { w: "sh", p: "verwirrt", t: "Nur am Anfang! Die anderen waren viel schlimmer als ich." },
            { w: "cn", m: 0, t: "Hm. Ein Detektiv merkt, wenn jemand die Schuld weiterschiebt." },
            { w: "sh", p: "ab/sh-beschaemt", t: "… Du hast recht. Es war nicht nur am Anfang. Ich habe mitgemacht, weil alle mitgemacht haben. Es tut mir leid." },
            { w: "cn", m: 0, t: "So ist es besser." },
            { setze: { zugegeben: true, spaet: true } }, { merke: { gelacht_repariert: true } },
            { wert: "ehrlichkeit", warum: "Zuerst wollte Sweetheart sich herausreden. Dann hat er doch die Wahrheit gesagt. Auch ein zweiter Anlauf zählt." }
          ] },
          { t: "Sich zuerst einfach dazusetzen.", tun: [
            { pose: "sitzt" },
            { w: "*", t: "Sweetheart setzt sich neben Choc Noir. Eine Weile sagt keiner etwas." },
            { w: "cn", m: 0, t: "… Es war am Anfang wirklich lustig. Die Lupe. Ich habe sie mir sogar gemerkt." },
            { w: "sh", p: "entschuldigt", t: "Ich auch. Aber danach habe ich weitergelacht, obwohl ich gemerkt habe, dass es dir nicht mehr gefällt. Es tut mir leid." },
            { pose: null },
            { setze: { zugegeben: true } }, { merke: { gelacht_repariert: true } },
            { wert: "mitgefuehl", warum: "Sweetheart hat sich einfach dazugesetzt und zugehört, bevor er etwas erklärt hat." }
          ] }
        ] },
        { w: "cn", m: 3, t: "Weisst du, was das Schlimmste ist? Ich habe weitergelächelt. Damit keiner merkt, dass es wehtut." },
        { w: "cn", m: 0, t: function (m) { return m.weg === "ablenken" ? "Und heute Morgen stand schon wieder etwas an der Mauer. Mit fremder Kreide. Es hört nicht auf." : "Und ich weiss nicht, ob es morgen wieder losgeht."; } },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Was möchtest du? ---------- */
      t8: [
        { musik: "ruhig" },
        { w: "sh", p: "denkt", t: "Was möchtest du, dass jetzt passiert? Es ist deine Zeichnung. Also, du bist auf der Zeichnung." },
        { w: "cn", m: 2, t: "Mich fragt jemand, was ich möchte? Das ist neu." },
        { frage: "Was schlägt Sweetheart vor?", wahl: [
          { t: "«Wir gehen zusammen zu den anderen. Ich bleibe neben dir stehen.»", tun: [
            { setze: { vorschlag: "zusammen" } },
            { w: "cn", m: 0, t: "Zusammen. Hm. Das klingt nach einem Plan mit zwei Leuten. Die sind besser." },
            { szene: "t8weg" }
          ] },
          { t: "«Wir fragen die Bibliothekarin. Sie weiss, was man tun kann, wenn es nicht aufhört.»", tun: [
            { setze: { vorschlag: "hilfe" } }, { merke: { gelacht_hilfe: true } },
            { w: "cn", m: 2, t: "Eine Erwachsene fragen? Ein Detektiv löst seine Fälle doch selbst." },
            { w: "sh", p: "spricht", t: "Auch Detektive haben Kollegen. Hilfe holen ist kein Petzen, wenn es jemandem wehtut." },
            { w: "cn", m: 0, t: "… Na gut. Aber du kommst mit." },
            { wert: "mut", warum: "Sweetheart hat vorgeschlagen, eine Erwachsene um Hilfe zu bitten. Hilfe holen braucht Mut und ist kein Verrat." },
            { szene: "t8weg" }
          ] },
          { t: "«Willst du lieber erst einmal Ruhe haben? Ich kann morgen wiederkommen.»", tun: [
            { setze: { vorschlag: "ruhe" } },
            { w: "cn", m: 0, t: "Ruhe … ja. Und morgen. Morgen gehen wir zusammen zur Mauer." },
            { wert: "geduld", warum: "Sweetheart hat Choc Noir Zeit gelassen und nicht einfach über seinen Kopf hinweg entschieden." },
            { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 },
            { w: "*", t: "Am Abend schreibt Sweetheart einen kleinen Zettel. «Ich komme morgen um neun. Wenn du magst. S.» Er bringt ihn zum Museum." },
            { w: "*", t: "Am nächsten Morgen steht Choc Noir schon vor der Tür. Um acht." },
            { szene: "t9" }
          ] }
        ] }
      ],
      t8weg: [
        { musik: "ruhig" }, { licht: "abend" },
        { folgen: ["cn"] },
        { stadt: {
          ziel: function (m) { return m.vorschlag === "hilfe" && !m.biblio ? "Geh mit Choc Noir in die Bibliothek." : "Geh mit Choc Noir zur Festmauer. Die anderen sind noch da."; },
          start: [452, 470],
          punkte: [
            { id: "t8bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, wenn: function (m) { return m.vorschlag === "hilfe" && !m.biblio; }, t: [
              { ort: BIBLIOTHEK, licht: "tag" }, { leute: [{ wer: "cn", x: 480, flip: true }] }, { sx: 300 },
              { w: "*", t: "Die Bibliothekarin legt ihr Buch weg und hört gut zu. Choc Noir erzählt. Zuerst leise, dann immer deutlicher." },
              { w: "*", t: "Sie verspricht, mit allen zu reden, die an der Mauer waren. Und sie fragt Choc Noir, was ihm helfen würde." },
              { w: "cn", m: 0, t: "Ich möchte, dass sie es von mir hören. Mit Sweetheart daneben." },
              { setze: { biblio: true } }
            ] },
            { id: "t8mauer", ort: "festplatz", name: "zur Festmauer gehen", ziel: true, wenn: function (m) { return m.vorschlag !== "hilfe" || m.biblio; }, t: [{ szene: "t9" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 9: Zurück an der Mauer ---------- */
      t9: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: OHNE_CN }, { setze: { witz: 4 } }, { sx: 200 },
        { wenn: function (m) { return m.vorschlag !== "ruhe"; }, dann: [{ licht: "abend" }] },
        { stelle: { wer: "cn", x: 300, b: 0 } },
        { w: "*", t: function (m) { return m.vorschlag === "ruhe" ? "Am nächsten Morgen gehen Sweetheart und Choc Noir zusammen zur Mauer. Die anderen sind schon da." : "Sweetheart und Choc Noir gehen zusammen zur Mauer. Die anderen sind noch da."; } },
        { wenn: function (m) { return m.dv_einsicht || m.weg === "laut"; }, dann: [
          { w: "dv", m: 3, t: "Choc Noir … das mit dem Gesicht war gemein. Es tut mir leid. Ich habe nicht mehr geschaut, wer noch lacht." }
        ], sonst: [
          { w: "dv", m: 2, t: "Oh. Choc Noir. Du bist ja … nicht so lustig gelaunt." },
          { w: "sh", p: "mutig", t: "Er hat nicht mehr gelacht, Dough Vinci. Schon lange nicht mehr. Wir sind alle zu weit gegangen. Ich auch." },
          { w: "dv", m: 3, t: "… Ja. Ich habe es gemerkt. Ich wollte es nur nicht merken. Es tut mir leid, Choc Noir." }
        ] },
        { w: "bb", m: 3, t: "Mir auch. Ich weiss, wie das ist, wenn alle lachen. Ich hätte es besser wissen müssen." },
        { w: "cc", m: 3, t: "Mein Lied war gemein, Darling. Ich schreibe dir ein neues. Ein schönes." },
        { w: "gs", m: 3, t: "Und ich hätte aufhören sollen, als ich es gemerkt habe. Entschuldige." },
        { w: "cn", m: 0, t: "Hm. Entschuldigungen notiert. Ob ich schon wieder lachen kann, weiss ich noch nicht. Das entscheide ich selbst." },
        { w: "dv", m: 0, t: "Natürlich. Und die Zeichnung? Was soll weg?" },
        { w: "sh", p: "spricht", t: "Das soll Choc Noir sagen. Ich wische. Er entscheidet." },
        { spiel: "wischen" },
        { setze: { neuerSatz: false } },
        { frage: "Was soll unter die Zeichnung? Choc Noir lässt Sweetheart einen Titel vorschlagen.", wahl: [
          { t: "«Choc Noir, Meisterdetektiv»", tun: [{ setze: { wunsch: "titel" } }] },
          { t: "«Spur gesichert. Freunde auch.»", tun: [{ setze: { wunsch: "freunde" } }] }
        ] },
        { setze: { wand: "neu" } },
        { w: "*", t: "Dough Vinci malt neu. Die Riesenlupe bleibt. Choc Noir schaut zu und nickt." },
        { w: "cn", m: 1, t: function (m) { return m.wunsch === "titel" ? "Meisterdetektiv. Mit dieser Lupe finde ich jetzt wirklich Spuren auf dem Mond." : "Spur gesichert. Freunde auch. … Das ist ein guter Fall."; } },
        { wert: "respekt", warum: "Sweetheart hat Choc Noir selbst entscheiden lassen, was mit der Zeichnung passiert. Es ging um ihn, also durfte er bestimmen." },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Ein neues Lied ---------- */
      t10: [
        { musik: "fest" },
        { ort: "spiel/cn/ort-festplatz-nacht.webp", licht: "tag" },
        { leute: [{ wer: "cn", x: 280 }, { wer: "cc", x: 410, b: 2 }, { wer: "dv", x: 520, flip: true }, { wer: "gs", x: 620, flip: true }, { wer: "bb", x: 720, flip: true }] }, { sx: 160 },
        { w: "*", t: "Am Abend auf dem Festplatz. Charming Churro steht mit einem Zettel da und schaut nervös." },
        { w: "cc", m: 0, t: "Ich habe ein neues Lied angefangen. Für Choc Noir. Aber ich will nicht nochmal danebengreifen. Hilfst du mir, Sweetheart?" },
        { spiel: "lied" },
        { w: "cc", m: 1, t: "♪ Choc Noir, der Meisterspion, findet jede Spur schon! Mit der Lupe, rund und fein … ♪" },
        { w: "*", t: "Alle schauen zu Choc Noir. Er sagt lange nichts." },
        { w: "cn", m: 1, t: "… Darf ich die nächste Strophe selber dichten? «Spur gesichert, Fall gelöst. Und alle Freunde sind erlöst.»" },
        { w: "dv", m: 1, t: "Das reimt sich gar nicht richtig!" },
        { w: "cn", m: 1, t: "Ich weiss. Das ist der Witz. Und diesmal lache ich zuerst." },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Der gleiche Tag an der Mauer, vier Mal erlebt.",
          seiten: [
            ["dv", 0, "Ich dachte, Kunst darf frech sein. Bei mir lachen auch alle über die Mütze. Ich habe nicht gemerkt, dass ich über die Grenze bin."],
            ["cn", 3, "Beim ersten Bild habe ich mitgelacht. Ich wollte nicht der sein, der keinen Spass versteht. Dann konnte ich nicht mehr aufhören zu lächeln, obwohl es wehtat."],
            ["bb", 3, "Ich wollte endlich einmal auf der Seite der Lachenden stehen. Dabei weiss ich genau, wie es auf der anderen Seite ist."],
            ["sh", "besorgt", function (m) { return m.weg === "laut" ? "Ich habe zuerst mitgelacht. Dann habe ich gemerkt, dass es kippt. Es war schwer, etwas zu sagen. Aber ich bin froh, dass ich es getan habe." : m.weg === "mit" ? "Ich habe mitgelacht, damit ich nicht auffalle. Das Lachen hat sich innen ganz falsch angefühlt." : "Ich habe gemerkt, dass etwas nicht stimmt. Ich wollte zuerst verstehen, was passiert ist."; }]
          ],
          schluss: "Alle hatten ihre Gründe. Verstehen, warum jemand mitgemacht hat, heisst aber nicht, dass es in Ordnung war. Mitlachen, Schweigen und Mitmachen sind nicht dasselbe. Aber alle verändern etwas."
        } },
        { wenn: function (m) { return m.weg === "mit"; }, dann: [
          { wert: "verantwortung", warum: "Sweetheart hat zuerst mitgelacht, um nicht aufzufallen. Am Abend ist er bei Choc Noir stehen geblieben und hat es wiedergutgemacht." }
        ] },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute hat Dough Vinci eine Karikatur von Choc Noir gemalt. Am Anfang war sie lustig. Ich habe auch gelacht. Dann haben alle noch etwas dazugemalt, und es ging nicht mehr um die Zeichnung, sondern um Choc Noir. ";
            if (m.weg === "laut") return a + "Ich habe vor allen gesagt, dass es genug ist. Meine Knie haben gezittert. Dann haben die anderen auch gemerkt, was passiert ist.";
            if (m.weg === "ablenken") return a + "Ich habe zuerst abgelenkt. Am nächsten Morgen stand schon wieder etwas an der Mauer. Darum bin ich zu Choc Noir gegangen.";
            if (m.weg === "dv") return a + "Ich habe allein mit Dough Vinci geredet. Vor allen hätte er es vielleicht nicht zugegeben.";
            if (m.weg === "mit") return a + "Ich habe mitgelacht, damit ich nicht auffalle. Am Abend habe ich Choc Noir allein an der Limmat gesehen. Ich bin stehen geblieben.";
            return a + "Ich bin zuerst zu Choc Noir gegangen. Er hat weitergelächelt, damit es keiner merkt. Das wusste ich nicht.";
          },
          auswahl: [
            "Ein Witz ist nur lustig, wenn alle lachen können.",
            "Lächeln heisst nicht immer, dass es jemandem gut geht.",
            "Auch wer mitgelacht hat, darf «Stopp» sagen.",
            "Hilfe holen ist kein Petzen.",
            "Wer verletzt wurde, darf selbst entscheiden, wann er wieder lacht."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
