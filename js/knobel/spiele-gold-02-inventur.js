/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 2: «Keksinventur»
   Kurz ist zu sehen, was in den Kisten liegt. Dann gehen die Deckel zu,
   und Kekse kommen dazu oder werden verkauft. Am Ende fragt Gold Standard,
   wie viele von einer Sorte jetzt in einer Kiste sind (im Kopf
   mitzählen und rechnen, kein Test).
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Lieferungen, Kekse pro
   Lieferung, Sorten, Kisten, Tempo, zwei Kisten gleichzeitig.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var SORTEN = [
    { id: "keks", name: "Schokokeks", mehr: "Schokokekse", src: D + "d-keks.webp" },
    { id: "lebkuchen", name: "Lebkuchen", mehr: "Lebkuchen", src: D + "deko-lebkuchen.webp" },
    { id: "gipfeli", name: "Gipfeli", mehr: "Gipfeli", src: D + "d-croissant.webp" }
  ];
  var KISTEN = [
    { name: "A", form: "kreis", farbe: "#F2B632" },
    { name: "B", form: "dreieck", farbe: "#8FC1E3" },
    { name: "C", form: "quadrat", farbe: "#E38FA8" }
  ];
  var RAUM = "images/spiel/gs/ort-vorrat.webp";

  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }

  BC.spiel({
    id: "inventur",
    fokus: "Im Kopf mitzählen, während sich etwas verändert",
    intro: ["«Inventur! Ich muss immer wissen, wie viele Kekse in meinen Kisten liegen.»",
            "«Merk dir, was drin ist. Dann zähl mit: Was kommt dazu, was wird verkauft?»"],
    anleitung: ["Merk dir, was in der Kiste liegt.", "Zähl mit, was dazukommt und was weggeht. Dann wählst du die richtige Zahl."],
    stufen: BC.leiter({ kisten: 1, sorten: 1, ereignisse: 2, menge: 1, tempo: 1900, gleichzeitig: 0 }, [
      { ereignisse: 3 }, { menge: 2 }, { sorten: 2 }, { ereignisse: 4 }, { kisten: 2 }, { tempo: 1600 },
      { ereignisse: 5 }, { menge: 3 }, { sorten: 3 }, { gleichzeitig: 1 }, { kisten: 3 }, { ereignisse: 6 },
      { tempo: 1300 }, { ereignisse: 7 }
    ]),
    bilder: SORTEN.concat([RAUM, "images/knobel/dinge/dose-zu.webp"]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "lr", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var sorten = api.mischen(SORTEN).slice(0, p.sorten);
      var kisten = KISTEN.slice(0, p.kisten);
      /* start: every box holds 1–4 of every kind */
      var inhalt = kisten.map(function () { return sorten.map(function () { return api.zahl(1, p.sorten === 1 ? 4 : 3); }); });
      var start = inhalt.map(function (k) { return k.slice(); });
      /* the deliveries and sales */
      var ereignisse = [], geaendert = {};
      function einer(verbot) {
        for (var v = 0; v < 30; v++) {
          var k = api.zahl(0, kisten.length - 1); if (k === verbot) continue;
          var s = api.zahl(0, sorten.length - 1), m = api.zahl(1, p.menge);
          var raus = api.rnd() < 0.45 && inhalt[k][s] >= m;
          var d = raus ? -m : m;
          if (inhalt[k][s] + d > 9) d = -Math.min(m, inhalt[k][s]);
          if (!d) continue;
          inhalt[k][s] += d; geaendert[k + "/" + s] = true;
          return { k: k, s: s, d: d };
        }
        inhalt[0][0] += 1; geaendert["0/0"] = true; return { k: 0, s: 0, d: 1 };
      }
      for (var e = 0; e < p.ereignisse; e++) {
        var a = einer(-1), paar = [a];
        if (p.gleichzeitig && kisten.length > 1 && api.rnd() < 0.5) paar.push(einer(a.k));
        ereignisse.push(paar);
      }
      /* the question: a box and kind that changed */
      var moegl = Object.keys(geaendert), frage = api.wahl(moegl).split("/").map(Number);
      var fk = frage[0], fs = frage[1], loesung = inhalt[fk][fs];
      var opts = [loesung];
      [1, -1, 2, -2, 3].forEach(function (d) { var v = loesung + d; if (v >= 0 && opts.indexOf(v) === -1 && opts.length < 4) opts.push(v); });
      if (opts.indexOf(start[fk][fs]) === -1 && opts.length < 4) opts.push(start[fk][fs]);
      opts.sort(function (x, y) { return x - y; });

      var tempo = p.tempo * (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.35 : 1);
      var zeigen = (2200 + 450 * kisten.length * sorten.length) * (api.hilfe ? 1.4 : 1) * (api.ohneZeit ? 1.3 : 1);
      var phase = "offen", nr = -1, ab = api.jetzt(), wahl = 0, gewaehlt = -1;

      /* the boxes on the shelf */
      var kw = kisten.length === 1 ? 320 : kisten.length === 2 ? 260 : 220, kh = sorten.length === 1 ? 130 : 20 + sorten.length * 62;
      function kiste(i, offen) { var gesamt = kisten.length * kw + (kisten.length - 1) * 30; return { x: 400 - gesamt / 2 + i * (kw + 30), y: 200, w: kw, h: offen ? kh : Math.min(kh, 210) }; }

      function weiter() {
        nr++;
        if (nr >= ereignisse.length) { phase = "frage"; ab = api.jetzt(); fragen(); return; }
        phase = "bewegung"; ab = api.jetzt(); api.ton("pop");
        api.warte(tempo, weiter);
      }
      function fragen() {
        api.sag("Wie viele " + sorten[fs].mehr + " sind jetzt in Kiste " + kisten[fk].name + "?" + (api.hilfe ? " Wähl die Zahl mit den Pfeiltasten und der Leertaste." : ""));
        if (api.auto) api.warte(600, function () { var z = api.trifft() ? opts.indexOf(loesung) : (opts.indexOf(loesung) + 1) % opts.length; wahl = z; waehle(z); });
      }
      function waehle(i) {
        if (phase !== "frage") return;
        gewaehlt = i; phase = "aufloesung"; api.ton("klick");
        var ok = opts[i] === loesung;
        var weg = [start[fk][fs] + ""];
        ereignisse.forEach(function (paar) { paar.forEach(function (x) { if (x.k === fk && x.s === fs) weg.push((x.d > 0 ? "+ " : "− ") + Math.abs(x.d)); }); });
        fertig({
          richtig: ok, wert: p.ereignisse, info: { ereignisse: p.ereignisse, kisten: p.kisten },
          erklaerung: ok ? "" : "In Kiste " + kisten[fk].name + " waren am Anfang " + start[fk][fs] + " " + (start[fk][fs] === 1 ? sorten[fs].name : sorten[fs].mehr) + ". Dann: " + weg.slice(1).join(", ") + ". Also sind es jetzt " + loesung + "."
        });
      }

      api.taste(function (key, e) {
        if (phase !== "frage") return;
        if (key === "ArrowLeft" && wahl > 0) { wahl--; api.ton("tick"); }
        else if (key === "ArrowRight" && wahl < opts.length - 1) { wahl++; api.ton("tick"); }
        else if (key === " " && !e.repeat) waehle(wahl);
      });
      function zahlFeld(i) { var w = 120, g = 24, tot = opts.length * w + (opts.length - 1) * g; return { x: 400 - tot / 2 + i * (w + g), y: 426, w: w, h: 100 }; }   // above the «Weiter» button (bottom right)
      api.tipp(function (x, y) {
        if (phase !== "frage") return;
        for (var i = 0; i < opts.length; i++) { var f = zahlFeld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { wahl = i; waehle(i); } }
      });

      function kisteMalen(i, offen, hervor) {
        var b = kiste(i, offen), K = kisten[i];
        if (!offen && api.bereit(api.bild("images/knobel/dinge/dose-zu.webp"))) {
          /* the closed storage box (painted), with its letter and shape on the lid */
          if (hervor) { api.rund(b.x - 8, b.y - 8, b.w + 16, b.h + 16, 20); api.ctx.fillStyle = "#FFE14A"; api.ctx.fill(); }
          api.bildMalen("images/knobel/dinge/dose-zu.webp", b.x - 6, b.y + 6, b.w + 12, b.h - 6);
          api.karte(b.x + b.w / 2 - 44, b.y - 30, 88, 44, { fill: "#FFFDF5", radius: 12 });
          api.form(K.form, b.x + b.w / 2 - 18, b.y - 8, 12, K.farbe, { dicke: 3 });
          api.text(K.name, b.x + b.w / 2 + 16, b.y - 7, { size: 26, font: "display" });
          api.text("?", b.x + b.w / 2, b.y + b.h * 0.62, { size: 46, font: "display" });
          return;
        }
        api.karte(b.x, b.y, b.w, b.h, { fill: "#C98A4B", radius: 14, fokus: hervor });
        /* label: letter and a shape, so it never depends on colour */
        api.karte(b.x + b.w / 2 - 44, b.y - 30, 88, 44, { fill: "#FFFDF5", radius: 12 });
        api.form(K.form, b.x + b.w / 2 - 18, b.y - 8, 12, K.farbe, { dicke: 3 });
        api.text(K.name, b.x + b.w / 2 + 16, b.y - 7, { size: 26, font: "display" });
        if (offen) {
          /* each kind in its own light row: the pictures, then how many */
          sorten.forEach(function (s, j) {
            var n = start[i][j], rh = sorten.length === 1 ? b.h - 28 : 56, yy = b.y + 14 + j * 62;
            api.rund(b.x + 8, yy, b.w - 16, rh, 10); api.ctx.fillStyle = "#FFF6E1"; api.ctx.fill();
            var bw = Math.min(64, rh + 8), schritt = Math.min(bw + 2, (b.w - 80 - bw) / Math.max(1, n - 1));
            for (var k = 0; k < n; k++) api.bildMalen(s.src, b.x + 14 + k * schritt, yy + rh / 2 - bw * 0.43, bw, bw * 0.86);
            api.text(n + "", b.x + b.w - 30, yy + rh / 2 + 2, { size: 30, font: "display" });
          });
        } else {
          api.rund(b.x + 8, b.y + 8, b.w - 16, b.h - 16, 10); api.ctx.fillStyle = "#8A5A33"; api.ctx.fill();
          api.text("?", b.x + b.w / 2, b.y + b.h / 2 + 4, { size: 54, font: "display", farbe: "#F7D9A8" });
        }
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0.58);
        var i;
        if (phase === "offen") {
          api.text("Schau, was in " + (kisten.length === 1 ? "der Kiste" : "den Kisten") + " liegt!", 400, 120, { size: 28, font: "display" });
          for (i = 0; i < kisten.length; i++) kisteMalen(i, true);
          /* what the pictures are called */
          var lx = 0, lw = sorten.map(function (s) { return 70 + s.mehr.length * 12; }), ges = lw.reduce(function (x, y) { return x + y; }, 0) + (sorten.length - 1) * 20;
          lx = 400 - ges / 2;
          sorten.forEach(function (s, j) {
            api.karte(lx, 200 + kh + 24, lw[j], 52, { fill: "#FFFDF5", radius: 14, schatten: false });
            api.bildMalen(s.src, lx + 6, 200 + kh + 28, 48, 42);
            api.text(s.mehr, lx + 58 + (lw[j] - 64) / 2, 200 + kh + 51, { size: 19 });
            lx += lw[j] + 20;
          });
          var rest = bereit ? Math.max(0, 1 - (now - ab) / zeigen) : 1;
          api.karte(250, 560, 300, 18, { fill: "#FFF6E1", schatten: false, radius: 9, dicke: 3 });
          if (rest > 0) { api.rund(252, 562, 296 * rest, 14, 7); ctx.fillStyle = "#F2B632"; ctx.fill(); }
          return;
        }
        for (i = 0; i < kisten.length; i++) kisteMalen(i, false, phase !== "bewegung" && phase !== "zu" && i === fk);
        if (phase === "zu") { api.text("Deckel zu!", 400, 120, { size: 30, font: "display" }); if (kisten.length < 3) api.figur("golden-standard", 90, 590, 190, { pose: "auto" }); return; }
        if (phase === "bewegung") {
          if (kisten.length < 3) api.figur("golden-standard", 90, 590, 190, { pose: "auto" });
          api.karte(30, 22, 150, 44, { fill: "#FFFDF5", radius: 14, schatten: false });
          api.text((nr + 1) + " von " + ereignisse.length, 105, 45, { size: 20 });
          var t = Math.min(1, (now - ab) / (tempo * 0.62));
          ereignisse[nr].forEach(function (x) {
            var b = kiste(x.k), s = sorten[x.s], n = Math.abs(x.d), rein = x.d > 0;
            /* the box that changes gets a yellow frame; cookies fall in from above or go out below */
            ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = "#FFE14A"; api.rund(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 18); ctx.stroke(); ctx.restore();
            var zx = b.x + b.w / 2, oben = 70, innen = b.y + b.h * 0.45, unten = b.y + b.h + 74;
            var qy = rein ? oben : innen, ey = rein ? innen : unten;
            var tt = api.ruhig ? 1 : t;
            for (var k = 0; k < n; k++) {
              var off = (k - (n - 1) / 2) * 54, py = qy + (ey - qy) * tt;
              if (api.ruhig) py = rein ? oben + 20 : unten;
              var sichtbar = api.ruhig || !(rein && tt >= 1);
              if (sichtbar) api.bildMalen(s.src, zx + off - 30, py - 26, 60, 52);
            }
            /* a word and a sign: in or out, never only a colour */
            api.karte(zx - 72, rein ? 104 : b.y + b.h + 112, 144, 42, { fill: rein ? "#DFF2C8" : "#FFF0C2", radius: 12 });
            api.text((rein ? "+ " : "− ") + n + (rein ? " rein" : " raus"), zx, (rein ? 104 : b.y + b.h + 112) + 22, { size: 21, font: "display" });
          });
          return;
        }
        /* the question */
        var frageText = "Wie viele " + sorten[fs].mehr + " sind jetzt in Kiste " + kisten[fk].name + "?";
        api.karte(60, 70, 680, 80, { fill: "#FFFDF5", radius: 18 });
        api.bildMalen(sorten[fs].src, 80, 80, 70, 60);
        api.text(frageText, 440, 110, { size: passend(api, frageText, 560, 26) });
        for (i = 0; i < opts.length; i++) {
          var f = zahlFeld(i), gw = phase === "aufloesung" && gewaehlt === i, richtig = phase === "aufloesung" && opts[i] === loesung;
          api.karte(f.x, f.y, f.w, f.h, { fokus: phase === "frage" && wahl === i, fill: richtig ? "#DFF2C8" : gw ? "#FFF0C2" : "#FFFFFF" });
          api.text(String(opts[i]), f.x + f.w / 2, f.y + f.h / 2 + 3, { size: 48, font: "display" });
          if (richtig) api.form("stern", f.x + f.w - 14, f.y + 12, 13, "#F2B632", { dicke: 3 });
        }
      });

      api.sag(api.hilfe ? "Merk dir, was in der Kiste liegt. Gleich geht der Deckel zu." : "Merk dir, was drin ist …");
      var bereit = false;
      api.mitBildern(sorten, function () { bereit = true; ab = api.jetzt(); api.warte(zeigen, zu); });
      function zu() { phase = "zu"; api.ton("klick"); api.sag(api.hilfe ? "Jetzt zählst du mit: Was kommt rein, was geht raus?" : "Zähl mit!"); api.warte(900, weiter); }
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var meiste = gut.reduce(function (m, r) { return Math.max(m, r.info.ereignisse); }, 0);
      return {
        zeilen: [gut.length + " von " + stats.n + " Inventuren genau richtig."],
        bestes: meiste ? { wert: meiste, text: "Am meisten Lieferungen mitgezählt: " + meiste, hoeher: true } : null
      };
    }
  });
})();
