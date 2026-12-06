/* =====================================================================
   Schulzimmer · Mathe · Spiel 45: «Einmaleins-Rakete»
   Jede richtige Rechnung tankt die Rakete auf. Kleines Einmaleins,
   Zehnereinmaleins oder gemischt. Eigene Aufgaben, immer neu.
   Schwierigkeit (eine Änderung pro Stufe): Reihen 2·5·10, dann 3 und 4,
   dann 6, dann 7·8·9, dann mit 0 und 1, dann «Welche Zahl fehlt?».
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var MAL = "·";
  var REIHEN = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10]];

  function denkKlein(a, b) {
    var p = a * b;
    if (b === 0 || a === 0) return "Mal 0 gibt immer 0.";
    if (b === 1 || a === 1) return "Mal 1 bleibt die Zahl gleich: " + a + " " + MAL + " " + b + " = " + p + ".";
    if (b === 10) return a + " " + MAL + " 10: einfach eine 0 anhängen. " + p + ".";
    if (b > 5) return a + " " + MAL + " " + b + " ist " + a + " " + MAL + " 5 und " + a + " " + MAL + " " + (b - 5) + ": " + (a * 5) + " + " + (a * (b - 5)) + " = " + p + ".";
    return a + " " + MAL + " " + b + " = " + p + ". Zähl in " + a + "er-Schritten: " + Array.apply(null, { length: b }).map(function (_, i) { return a * (i + 1); }).join(", ") + ".";
  }
  /* one task: kleines 1×1 or Zehnereinmaleins (one factor times 10) */
  function aufgabe(p, variante, R) {
    var zehner = variante === "zehner" || (variante === "gemischt" && R.rnd() < 0.5);
    var reihe = R.wahl(REIHEN[p.r]), x = R.zahl(p.nullEins ? 0 : 2, 10);
    if (!p.nullEins && x === 2 && R.rnd() < 0.3) x = R.zahl(3, 10);
    var a = reihe, b = x;
    if (R.rnd() < 0.5) { a = x; b = reihe; }
    var aa = a, bb = b, kern = a + " " + MAL + " " + b + " = " + (a * b);
    if (zehner) { if (R.rnd() < 0.5) aa = a * 10; else bb = b * 10; }
    var c = aa * bb;
    var denk = zehner ? "Denk an " + kern + ". Ein Faktor ist zehnmal grösser, also ist auch das Ergebnis zehnmal grösser: " + c + "." : denkKlein(a, b);
    if (p.luecke && aa !== 0 && bb !== 0) {
      var vorne = R.rnd() < 0.5;
      return vorne ? { teile: [{ feld: 0, w: 130 }, MAL + " " + bb + " = " + c], loesung: [aa], denk: "Wie oft passt " + bb + " in " + c + "? " + aa + "-mal, denn " + aa + " " + MAL + " " + bb + " = " + c + ".", zehner: zehner }
                   : { teile: [aa + " " + MAL, { feld: 0, w: 130 }, "= " + c], loesung: [bb], denk: aa + " mal wie viel gibt " + c + "? " + bb + ", denn " + aa + " " + MAL + " " + bb + " = " + c + ".", zehner: zehner };
    }
    return { teile: [aa + " " + MAL + " " + bb + " =", { feld: 0, w: 150 }], loesung: [c], denk: denk, zehner: zehner };
  }
  KM.gen = KM.gen || {};
  KM.gen.einmaleins = aufgabe;

  /* the rocket: fuel = right answers in a row */
  function rakete(api, x, y, h, tank, now, flamme) {
    var ctx = api.ctx, w = h * 0.42;
    ctx.save();
    if (flamme && !api.ruhig) {
      var f = 0.8 + 0.2 * Math.sin(now / 60);
      ctx.beginPath(); ctx.moveTo(x - w * 0.28, y); ctx.quadraticCurveTo(x, y + h * 0.42 * f, x + w * 0.28, y); ctx.closePath();
      ctx.fillStyle = "#FFB43A"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - w * 0.15, y); ctx.quadraticCurveTo(x, y + h * 0.26 * f, x + w * 0.15, y); ctx.closePath();
      ctx.fillStyle = "#FFF3A8"; ctx.fill();
    }
    ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12";
    /* fins */
    [[-1], [1]].forEach(function (s) {
      ctx.beginPath(); ctx.moveTo(x + s[0] * w * 0.42, y - h * 0.32); ctx.lineTo(x + s[0] * w * 0.85, y - h * 0.02); ctx.lineTo(x + s[0] * w * 0.42, y - h * 0.08); ctx.closePath();
      ctx.fillStyle = "#E4573D"; ctx.fill(); ctx.stroke();
    });
    /* body */
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + w * 0.62, y - h * 0.62, x + w * 0.45, y - h * 0.05);
    ctx.lineTo(x - w * 0.45, y - h * 0.05); ctx.quadraticCurveTo(x - w * 0.62, y - h * 0.62, x, y - h); ctx.closePath();
    ctx.fillStyle = "#F4EEE4"; ctx.fill(); ctx.stroke();
    /* window with a cookie face */
    ctx.beginPath(); ctx.arc(x, y - h * 0.62, w * 0.2, 0, Math.PI * 2); ctx.fillStyle = "#8FC1E3"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - h * 0.62, w * 0.12, 0, Math.PI * 2); ctx.fillStyle = "#D99A4E"; ctx.fill();
    /* the fuel gauge on the body */
    var gx = x - w * 0.16, gy = y - h * 0.44, gw = w * 0.32, gh = h * 0.34;
    ctx.fillStyle = "#3A1D12"; api.rund(gx, gy, gw, gh, 6); ctx.fill();
    var fill = Math.min(1, tank / 10);
    if (fill > 0) { api.rund(gx + 3, gy + 3 + (gh - 6) * (1 - fill), gw - 6, (gh - 6) * fill, 4); ctx.fillStyle = "#7BC86C"; ctx.fill(); }
    ctx.restore();
  }

  BC.spiel({
    id: "einmaleins",
    fokus: "Einmaleins und Zehnereinmaleins",
    intro: ["Die Rakete fliegt mit Einmaleins-Treibstoff.", "Jede richtige Rechnung füllt den Tank ein Stück weiter."],
    anleitung: ["Rechne die Mal-Aufgabe.", "Tipp die Zahl ein (oder schreib sie mit der Tastatur) und drück «OK»."],
    varianten: [{ id: "klein", name: "Kleines Einmaleins" }, { id: "zehner", name: "Zehnereinmaleins" }, { id: "gemischt", name: "Gemischt" }],
    stufen: BC.leiter({ r: 0, nullEins: 0, luecke: 0 }, [{ r: 1 }, { r: 2 }, { r: 3 }, { nullEins: 1 }, { luecke: 1 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante, api), tank = Math.min(10, KM.serie);
      api.sag(api.hilfe ? "Rechne im Kopf. Dann tipp die Zahl ein und drück «OK»." : A.zehner ? "Zehnereinmaleins!" : "Einmaleins!");
      var sterne = []; for (var i = 0; i < 40; i++) sterne.push([api.rnd() * 800, api.rnd() * 440, 1 + api.rnd() * 2.5]);
      KM.rechne(api, {
        felder: [{ stellen: 4 }], loesung: A.loesung, denk: A.denk, info: { zehner: A.zehner }, wert: A.loesung[0], funkelX: 400, funkelY: 140,
        malen: function (ctx, now, z) {
          var g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, "#1B1446"); g.addColorStop(1, "#4A3A8C");
          ctx.fillStyle = g; ctx.fillRect(0, 0, 800, 600);
          sterne.forEach(function (s, i) { ctx.globalAlpha = 0.45 + 0.45 * Math.sin(now / 500 + i); ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, Math.PI * 2); ctx.fillStyle = "#FFE9A0"; ctx.fill(); });
          ctx.globalAlpha = 1;
          api.karte(40, 70, 540, 150, { fill: "#FFFDF5", radius: 22 });
          KM.ausdruck(api, A.teile, 310, 145, { size: 48, z: z, loesung: A.loesung });
          var t = z.phase === "gut" ? Math.min(1, (now - z.ab) / 600) : 0;
          var voll = tank + (z.phase === "gut" ? 1 : 0);
          rakete(api, 690, 420 - t * 30 - (api.ruhig ? 0 : Math.sin(now / 400) * 3), 300, voll, now, z.phase === "gut" || voll >= 5);
          api.text(voll >= 10 ? "Tank voll!" : "Tank: " + voll + " von 10", 690, 52, { size: 20, platte: true });
          if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + KM.zahl(A.loesung[0]), 310, 262);
        }
      }, fertig);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Rechnungen richtig.", gut >= 8 ? "Die Rakete ist startklar!" : "Die Rakete hat " + gut + " Portionen Treibstoff bekommen."] };
    }
  });
})();
