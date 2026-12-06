/* =====================================================================
   Schulzimmer · Mathe · Spiel 48: «Messen und Wägen»
   In der Schulzimmer-Backstube: Gewichte (g, kg), Längen (mm, cm, m)
   und der Messbecher (ml, l). Umwandeln, ergänzen und ablesen.
   Eigene Aufgaben, immer neu. Eine Stufe pro Aufgabenart (aufgabe()).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var MINUS = "−";

  function zwei(gross, klein, gE, kE) { return gross + " " + gE + (klein ? " " + klein + " " + kE : ""); }

  /* ---------- the task generators ---------- */
  function gewichte(st, R) {
    var t = st === 4 ? R.zahl(0, 3) : st;
    if (t === 0) { var kg = R.zahl(1, 10); return { teile: [kg + " kg =", { feld: 0, w: 170 }, "g"], felder: [{ stellen: 5 }], loesung: [kg * 1000], text: KM.zahl(kg * 1000) + " g", denk: "1 kg = 1000 g. Also " + kg + " kg = " + KM.zahl(kg * 1000) + " g." }; }
    if (t === 1) {
      var k = R.zahl(1, 10), g = R.wahl([R.zahl(1, 9), 10 * R.zahl(1, 9), 5 * R.zahl(21, 199)]); if (g >= 1000) g = 500;
      return { teile: [k + " kg " + g + " g =", { feld: 0, w: 170 }, "g"], felder: [{ stellen: 5 }], loesung: [k * 1000 + g], text: KM.zahl(k * 1000 + g) + " g",
               denk: k + " kg = " + KM.zahl(k * 1000) + " g. Dazu " + g + " g: " + KM.zahl(k * 1000 + g) + " g. Achtung bei den Nullen!" };
    }
    if (t === 2) {
      var kk = R.rnd() < 0.15 ? 0 : R.zahl(1, 32), gg = R.wahl([R.zahl(1, 9), 10 * R.zahl(1, 99), 100 * R.zahl(1, 9), 0]); if (kk === 0 && gg === 0) gg = 540;
      var n = kk * 1000 + gg;
      return { teile: [KM.zahl(n) + " g =", { feld: 0, w: 90 }, "kg", { feld: 1, w: 110 }, "g"], felder: [{ stellen: 2 }, { stellen: 3 }], loesung: [kk, gg], text: kk + " kg " + gg + " g",
               denk: "1000 g = 1 kg. In " + KM.zahl(n) + " g stecken " + kk + " kg und noch " + gg + " g." };
    }
    var ziel = R.wahl([400, 500, 950, 1000]), a = 10 * R.zahl(1, ziel / 10 - 1);
    if (R.rnd() < 0.3) a = a - 9 > 0 ? a - 9 : a + 1;
    return { teile: [a + " g +", { feld: 0, w: 130 }, "g = " + (ziel === 1000 ? "1 kg" : ziel + " g")], felder: [{ stellen: 3 }], loesung: [ziel - a], text: (ziel - a) + " g",
             denk: (ziel === 1000 ? "1 kg = 1000 g. " : "") + ziel + " g " + MINUS + " " + a + " g = " + (ziel - a) + " g." };
  }
  function laengen(st, R) {
    var t = st === 4 ? R.zahl(0, 4) : st, cm = R.rnd() < 0.5;      // cm: m ↔ cm, else cm ↔ mm
    if (t === 4) {                                                    // m → mm
      var mm = R.zahl(1, 9); return { teile: [mm + " m =", { feld: 0, w: 170 }, "mm"], felder: [{ stellen: 5 }], loesung: [mm * 1000], text: KM.zahl(mm * 1000) + " mm", denk: "1 m = 100 cm = 1000 mm. Also " + mm + " m = " + KM.zahl(mm * 1000) + " mm." };
    }
    var G = cm ? "m" : "cm", Kl = cm ? "cm" : "mm", f = cm ? 100 : 10;
    if (t === 0) { var x = cm ? R.zahl(1, 12) : R.zahl(1, 30); return { teile: [x + " " + G + " =", { feld: 0, w: 150 }, Kl], felder: [{ stellen: 4 }], loesung: [x * f], text: x * f + " " + Kl, denk: "1 " + G + " = " + f + " " + Kl + ". Also " + x + " " + G + " = " + x * f + " " + Kl + "." }; }
    if (t === 1) { var g = R.zahl(1, cm ? 9 : 60), k = R.zahl(1, f - 1); return { teile: [g + " " + G + " " + k + " " + Kl + " =", { feld: 0, w: 150 }, Kl], felder: [{ stellen: 4 }], loesung: [g * f + k], text: (g * f + k) + " " + Kl, denk: g + " " + G + " = " + g * f + " " + Kl + ". Dazu " + k + " " + Kl + ": " + (g * f + k) + " " + Kl + "." }; }
    if (t === 2) {
      var gg = R.zahl(cm ? 1 : 3, cm ? 9 : 99), kk = R.rnd() < 0.2 ? 0 : R.zahl(1, f - 1), n = gg * f + kk;
      return { teile: [n + " " + Kl + " =", { feld: 0, w: 100 }, G, { feld: 1, w: 100 }, Kl], felder: [{ stellen: 2 }, { stellen: 2 }], loesung: [gg, kk], text: gg + " " + G + " " + kk + " " + Kl,
               denk: f + " " + Kl + " = 1 " + G + ". In " + n + " " + Kl + " stecken " + gg + " " + G + " und noch " + kk + " " + Kl + "." };
    }
    if (cm) {                                                         // up to 2 m, answer in cm
      var ziel = R.wahl([100, 200]), a = 5 * R.zahl(1, ziel / 5 - 1);
      return { teile: [zwei(Math.floor(a / 100), a % 100, "m", "cm").replace(/^0 m /, "") + " +", { feld: 0, w: 130 }, "cm = " + ziel / 100 + " m"], felder: [{ stellen: 3 }], loesung: [ziel - a], text: (ziel - a) + " cm",
               denk: ziel / 100 + " m = " + ziel + " cm. " + ziel + " cm " + MINUS + " " + a + " cm = " + (ziel - a) + " cm." };
    }
    var z2 = R.wahl([50, 55, 80, 100]), a2 = R.zahl(1, z2 - 1);
    return { teile: [a2 + " mm +", { feld: 0, w: 120 }, "mm = " + z2 + " mm"], felder: [{ stellen: 3 }], loesung: [z2 - a2], text: (z2 - a2) + " mm", denk: z2 + " mm " + MINUS + " " + a2 + " mm = " + (z2 - a2) + " mm." };
  }
  /* the measuring jug: read the level (or convert litres) */
  function becher(st, R) {
    var t = st === 4 ? (R.rnd() < 0.5 ? 2 : 3) : st;
    if (t <= 2) {
      var schritt = [250, 100, 50][t], ml = schritt * R.zahl(1, 1000 / schritt);
      return { becher: ml, teile: [{ feld: 0, w: 150 }, "ml"], felder: [{ stellen: 4 }], loesung: [ml], text: ml + " ml",
               denk: "Jeder kleine Strich am Becher sind 50 ml. Zähl vom nächsten beschrifteten Strich aus: 500 ml oder 1 l = 1000 ml." };
    }
    var u = R.zahl(0, 2);
    if (u === 0) { var l = R.zahl(1, 9); return { teile: [l + " l =", { feld: 0, w: 160 }, "ml"], felder: [{ stellen: 4 }], loesung: [l * 1000], text: KM.zahl(l * 1000) + " ml", denk: "1 l = 1000 ml. Also " + l + " l = " + KM.zahl(l * 1000) + " ml." }; }
    if (u === 1) { var l2 = R.zahl(1, 9), m2 = 50 * R.zahl(1, 19); return { teile: [l2 + " l " + m2 + " ml =", { feld: 0, w: 160 }, "ml"], felder: [{ stellen: 4 }], loesung: [l2 * 1000 + m2], text: KM.zahl(l2 * 1000 + m2) + " ml", denk: l2 + " l = " + KM.zahl(l2 * 1000) + " ml. Dazu " + m2 + " ml." }; }
    var l3 = R.zahl(0, 9), m3 = 50 * R.zahl(1, 19), n = l3 * 1000 + m3;
    return { teile: [KM.zahl(n) + " ml =", { feld: 0, w: 90 }, "l", { feld: 1, w: 110 }, "ml"], felder: [{ stellen: 2 }, { stellen: 3 }], loesung: [l3, m3], text: l3 + " l " + m3 + " ml", denk: "1000 ml = 1 l. In " + KM.zahl(n) + " ml stecken " + l3 + " l und noch " + m3 + " ml." };
  }
  function aufgabe(p, variante, R) { return variante === "laengen" ? laengen(p.st, R) : variante === "messbecher" ? becher(p.st, R) : gewichte(p.st, R); }
  KM.gen = KM.gen || {};
  KM.gen.masse = aufgabe;

  /* the jug: 0–1000 ml, a line every 50 ml, labels like a real one */
  function messbecher(api, ml, x, y, w, h, wasser) {
    var ctx = api.ctx, unten = y + h - 14, oben = y + 40, proMl = (unten - oben) / 1000;
    ctx.save();
    ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12";
    ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x + 14, unten + 10); ctx.lineTo(x + w - 14, unten + 10); ctx.lineTo(x + w, y + 10); ctx.stroke();
    function rand(yy) { return 14 * (yy - (y + 10)) / (unten - y); }      // the jug gets narrower towards the bottom
    if (wasser) {
      var wy = unten - ml * proMl;
      ctx.beginPath(); ctx.moveTo(x + 3 + rand(wy), wy); ctx.lineTo(x + w - 3 - rand(wy), wy);
      ctx.lineTo(x + w - 17, unten + 8); ctx.lineTo(x + 17, unten + 8); ctx.closePath();
      ctx.fillStyle = "rgba(120,180,230,0.55)"; ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(x + 6, y + 10, w - 12, unten - y);
    for (var v = 50; v <= 1000; v += 50) {
      var ly = unten - v * proMl, lang = v % 250 === 0 ? 46 : v % 100 === 0 ? 30 : 18;
      ctx.lineWidth = v % 250 === 0 ? 3 : 2; ctx.beginPath(); ctx.moveTo(x + w / 2 - lang / 2, ly); ctx.lineTo(x + w / 2 + lang / 2, ly); ctx.stroke();
    }
    ctx.restore();
    api.text("1 l", x + w / 2 - 44, unten - 1000 * proMl, { size: 16, align: "right" });
    api.text("1000 ml", x + w / 2 + 32, unten - 1000 * proMl, { size: 14, align: "left" });
    api.text("½ l", x + w / 2 - 44, unten - 500 * proMl, { size: 16, align: "right" });
    api.text("500 ml", x + w / 2 + 32, unten - 500 * proMl, { size: 14, align: "left" });
    api.text("¼ l", x + w / 2 - 44, unten - 250 * proMl, { size: 15, align: "right" });
    api.text("¾ l", x + w / 2 - 44, unten - 750 * proMl, { size: 15, align: "right" });
    if (wasser) {
      var my = unten - ml * proMl;
      ctx.save(); ctx.strokeStyle = "#E4573D"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 4, my); ctx.lineTo(x + w - 4, my); ctx.stroke(); ctx.restore();
      api.form("dreieck", x - 18, my, 11, "#E4573D", { dicke: 2 });
    }
  }

  /* a little ruler (decoration for lengths) */
  function lineal(api, x, y, w) {
    var ctx = api.ctx;
    api.karte(x, y, w, 46, { fill: "#F2C14E", radius: 6, schatten: false, dicke: 3 });
    ctx.save(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2;
    for (var i = 0; i <= 20; i++) { var lx = x + 10 + i * (w - 20) / 20; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + (i % 10 === 0 ? 22 : i % 5 === 0 ? 16 : 10)); ctx.stroke(); }
    ctx.restore();
    api.text("0", x + 10, y + 34, { size: 13 }); api.text("1", x + w / 2, y + 34, { size: 13 }); api.text("2", x + w - 10, y + 34, { size: 13 });
  }

  BC.spiel({
    id: "masse",
    fokus: "Gewichte, Längen und Hohlmasse",
    intro: ["In der Schulzimmer-Backstube wird gewogen, gemessen und abgefüllt.", "Gramm und Kilo, Millimeter bis Meter, Milliliter und Liter."],
    anleitung: ["1 kg = 1000 g · 1 m = 100 cm · 1 cm = 10 mm · 1 l = 1000 ml.", "Tipp die Zahl ein (oder schreib sie mit der Tastatur) und drück «OK»."],
    varianten: [{ id: "gewichte", name: "Gewichte" }, { id: "laengen", name: "Längen" }, { id: "messbecher", name: "Messbecher" }],
    stufen: BC.leiter({ st: 0 }, [{ st: 1 }, { st: 2 }, { st: 3 }, { st: 4 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp", "images/spiel/gs/dinge/glas-mehl.webp"],

    versuch: function (api, p, fertig) {
      var v = api.variante || "gewichte", A = aufgabe(p, v, api);
      api.sag(api.hilfe ? (A.becher ? "Wie viel ist im Becher? Schau, wo der rote Strich ist." : "Denk an: 1 kg = 1000 g, 1 m = 100 cm, 1 cm = 10 mm, 1 l = 1000 ml.")
        : A.becher ? "Wie viel ist im Messbecher?" : A.felder.length > 1 ? "Erst die grosse Einheit, dann die kleine." : "Rechne um!");
      KM.rechne(api, {
        felder: A.felder, loesung: A.loesung, denk: A.denk, info: { v: v }, wert: A.loesung[0], funkelX: A.becher ? 250 : 400, funkelY: 140,
        malen: function (ctx, now, z) {
          api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.55);
          if (A.becher) {
            api.karte(40, 80, 400, 130, { fill: "#FFFDF5", radius: 22 });
            api.text("Wie viel ist drin?", 240, 112, { size: 24 });
            KM.ausdruck(api, A.teile, 240, 165, { size: 42, z: z, loesung: A.loesung });
            api.karte(500, 20, 260, 404, { fill: "rgba(255,253,245,0.88)", radius: 22, schatten: false });
            messbecher(api, A.becher, 530, 30, 200, 380, true);
            if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + A.text, 240, 262);
            return;
          }
          api.karte(40, 70, 720, 150, { fill: "#FFFDF5", radius: 22 });
          KM.ausdruck(api, A.teile, 400, 145, { size: A.teile.length > 3 ? 38 : 44, z: z, loesung: A.loesung });
          if (v === "messbecher") messbecher(api, 0, 620, 236, 110, 190, false);
          else if (v === "gewichte") api.bildMalen("images/spiel/gs/dinge/glas-mehl.webp", 600, 260, 140, 120);
          else lineal(api, 560, 300, 200);
          if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + A.text, 360, 300);
        }
      }, fertig);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Aufgaben richtig gemessen und umgerechnet."] };
    }
  });
})();
