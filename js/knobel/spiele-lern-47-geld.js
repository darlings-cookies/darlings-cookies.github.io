/* =====================================================================
   Schulzimmer · Mathe · Spiel 47: «Franken und Rappen»
   Am Kiosk im Schulzimmer: Franken in Rappen umwandeln und umgekehrt,
   und ergänzen bis zu einem Betrag. Mit echten Schweizer Münzen und
   Noten (Noten: 10 gelb, 20 rot, 50 grün, 100 blau). Eigene Aufgaben.
   Schwierigkeit: eine Stufe pro Aufgabenart (siehe aufgabe()).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var MM = { 5: 17, 10: 19, 20: 21, 50: 18, 100: 23, 200: 27, 500: 31 };    // coin sizes like the real ones
  var NOTE = { 1000: "#F4C542", 2000: "#E46B5D", 5000: "#79B26B", 10000: "#5B8FD6" };
  var SORTEN = [10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5];

  /* «2 Fr. 5 Rp.», «15 Fr.», «65 Rp.» */
  function betrag(rp) {
    var fr = Math.floor(rp / 100), r = rp % 100;
    if (!fr) return r + " Rp.";
    return fr + " Fr." + (r ? " " + r + " Rp." : "");
  }
  function zerlegt(rp) { var l = []; SORTEN.forEach(function (v) { while (rp >= v && l.length < 14) { l.push(v); rp -= v; } }); return l; }

  /* one task by level st (0–4):
     umwandeln: 0 «7 Fr. = __ Rp.», 1 «2 Fr. 5 Rp. = __ Rp.», 2 «125 Rp. = __ Fr. __ Rp.», 3 bigger amounts, 4 all mixed
     ergänzen: 0 to 1 Fr. in 10 Rp. steps, 1 in 5 Rp. steps, 2 to other amounts up to 5 Fr., 3 to whole francs (10–20 Fr.), 4 mixed */
  function aufgabe(p, variante, R) {
    var st = p.st;
    if (variante === "ergaenzen") {
      var e = st === 4 ? R.zahl(0, 3) : st, ziel, a;
      if (e === 0) { ziel = 100; a = 10 * R.zahl(1, 9); }
      else if (e === 1) { ziel = 100; a = 5 * R.zahl(1, 19); if (a % 10 === 0) a += 5; if (a >= 100) a = 95; }
      else if (e === 2) { ziel = R.wahl([125, 150, 200, 250, 300, 500]); a = 5 * R.zahl(1, ziel / 5 - 1); }
      else { ziel = 100 * R.zahl(10, 20); a = 5 * R.zahl(Math.max(1, (ziel - 900) / 5), ziel / 5 - 2); }
      var d = ziel - a;
      var denk = d < 100 ? (ziel === 100 ? "1 Fr. = 100 Rp. Also: 100 Rp. − " + a + " Rp. = " + d + " Rp." : betrag(ziel) + " sind " + ziel + " Rp. " + ziel + " Rp. − " + a + " Rp. = " + d + " Rp.")
        : "Rechne in Rappen: " + ziel + " Rp. − " + a + " Rp. = " + d + " Rp. Das sind " + betrag(d) + ".";
      if (d < 100) return { teile: [betrag(a) + " +", { feld: 0, w: 120 }, "Rp. = " + betrag(ziel)], felder: [{ stellen: 2 }], loesung: [d], haben: a, ziel: ziel, denk: denk, text: betrag(d) };
      return { teile: [betrag(a) + " +", { feld: 0, w: 100 }, "Fr.", { feld: 1, w: 100 }, "Rp. = " + betrag(ziel)], felder: [{ stellen: 2 }, { stellen: 2 }],
               loesung: [Math.floor(d / 100), d % 100], haben: a, ziel: ziel, denk: denk, text: betrag(d) };
    }
    var t = st === 4 ? R.zahl(0, 2) : Math.min(st, 2), gross = st >= 3, fr = R.zahl(gross ? 1 : 1, gross ? 50 : 20), r = 5 * R.zahl(1, 19);
    if (t === 0) return { teile: [fr + " Fr. =", { feld: 0, w: 150 }, "Rp."], felder: [{ stellen: 4 }], loesung: [fr * 100], haben: fr * 100,
                          denk: "1 Fr. = 100 Rp. Also " + fr + " Fr. = " + fr + " · 100 Rp. = " + fr * 100 + " Rp.", text: (fr * 100) + " Rp." };
    if (t === 1) return { teile: [fr + " Fr. " + r + " Rp. =", { feld: 0, w: 150 }, "Rp."], felder: [{ stellen: 4 }], loesung: [fr * 100 + r], haben: fr * 100 + r,
                          denk: fr + " Fr. = " + fr * 100 + " Rp. Dazu " + r + " Rp.: " + (fr * 100 + r) + " Rp.", text: (fr * 100 + r) + " Rp." };
    var ganz = R.rnd() < 0.2, klein = !ganz && R.rnd() < 0.15;                  // sometimes «1200 Rp.» or «50 Rp.»
    var fr2 = klein ? 0 : fr, r2 = ganz ? 0 : r, rp = fr2 * 100 + r2;
    return { teile: [rp + " Rp. =", { feld: 0, w: 100 }, "Fr.", { feld: 1, w: 100 }, "Rp."], felder: [{ stellen: 2 }, { stellen: 2 }], loesung: [fr2, r2],
             denk: "100 Rp. = 1 Fr. In " + rp + " Rp. stecken " + fr2 + " mal 100 Rp. und noch " + r2 + " Rp.: " + fr2 + " Fr. " + r2 + " Rp.", text: fr2 + " Fr. " + r2 + " Rp." };
  }
  KM.gen = KM.gen || {};
  KM.gen.geld = aufgabe;

  function muenze(api, v, cx, cy, s) {
    var ctx = api.ctx;
    if (v >= 1000) {
      var w = 92 * s, h = 52 * s;
      api.karte(cx - w / 2, cy - h / 2, w, h, { fill: NOTE[v], radius: 8 * s, dicke: 3, schatten: false });
      ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 2; api.rund(cx - w / 2 + 6 * s, cy - h / 2 + 6 * s, w - 12 * s, h - 12 * s, 5 * s); ctx.stroke(); ctx.restore();
      api.text(String(v / 100), cx, cy + 1, { size: 24 * s, font: "display" });
      return;
    }
    var r = MM[v] * 1.25 * s;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = v === 5 ? "#DDB54C" : "#D3D5DC"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.strokeStyle = v === 5 ? "rgba(120,80,10,0.5)" : "rgba(90,90,110,0.5)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    api.text(v >= 100 ? String(v / 100) : String(v), cx, cy + 1, { size: Math.max(12, r * 0.85), font: "display" });
  }
  function geldReihe(api, rp, cx, cy, maxW) {
    var l = zerlegt(rp), ws = l.map(function (v) { return v >= 1000 ? 86 : MM[v] * 2.4 + 6; });
    var ges = ws.reduce(function (a, b) { return a + b; }, 0), f = Math.min(1, maxW / ges), x = cx - ges * f / 2;
    l.forEach(function (v, i) { muenze(api, v, x + ws[i] * f / 2, cy, v >= 1000 ? 0.9 * Math.max(0.7, f) : Math.max(0.7, f)); x += ws[i] * f; });
  }

  BC.spiel({
    id: "geld",
    fokus: "Franken und Rappen",
    intro: ["Willkommen am Schulzimmer-Kiosk!", "Hier wird mit Franken und Rappen gerechnet, auf den Rappen genau."],
    anleitung: ["1 Franken = 100 Rappen.", "Tipp die Zahl ein (oder schreib sie mit der Tastatur) und drück «OK». Bei zwei Feldern: erst Franken, dann Rappen."],
    varianten: [{ id: "umwandeln", name: "Umwandeln" }, { id: "ergaenzen", name: "Ergänzen" }],
    stufen: BC.leiter({ st: 0 }, [{ st: 1 }, { st: 2 }, { st: 3 }, { st: 4 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp", "images/spiel/gs/dinge/st-theke.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante || "umwandeln", api), erg = api.variante === "ergaenzen";
      api.sag(api.hilfe ? (A.felder.length > 1 ? "Erst die Franken eintippen, «OK», dann die Rappen, «OK»." : "1 Franken sind 100 Rappen. Tipp die Zahl ein und drück «OK».")
        : erg ? "Wie viel fehlt bis " + betrag(A.ziel) + "?" : "Rechne um!");
      KM.rechne(api, {
        felder: A.felder, loesung: A.loesung, denk: A.denk, info: { erg: erg }, wert: A.loesung[0], funkelX: 400, funkelY: 130,
        malen: function (ctx, now, z) {
          api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.55);
          api.karte(40, 60, 720, 150, { fill: "#FFFDF5", radius: 22 });
          KM.ausdruck(api, A.teile, 400, 135, { size: A.teile.length > 3 ? 36 : 42, z: z, loesung: A.loesung });
          /* the counter with the money */
          api.karte(150, 300, 500, 120, { fill: "#C98A4B", radius: 18 });
          if (A.haben) geldReihe(api, A.haben, 400, 360, 460);
          else api.text("Wie viele Franken stecken darin?", 400, 360, { size: 22, farbe: "#FFF6E1" });
          if (erg) { api.karte(560, 226, 190, 56, { fill: "#FFF0C2", radius: 14 }); api.text("Ziel: " + betrag(A.ziel), 655, 254, { size: 22, font: "display" }); }
          if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + A.text, erg ? 330 : 400, 254);
        }
      }, fertig);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Beträgen auf den Rappen genau."] };
    }
  });
})();
