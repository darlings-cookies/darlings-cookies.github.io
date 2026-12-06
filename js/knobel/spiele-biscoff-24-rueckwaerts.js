/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 24: «Rückwärtsgang»
   Biscoffs Maschine schluckt Dinge, eins nach dem anderen. Dann legt
   Biscoff den Rückwärtsgang ein: Alles muss in umgekehrter Reihenfolge
   wieder heraus. Das Kind wählt die Dinge von hinten nach vorn.
   (Inspiriert von «backward span», kein Test.)
   Drei Varianten mit eigenem Fortschritt:
     «teile»  Werkstatt-Dinge; später ist manchmal ein kaputtes Teil
              dabei (mit ✕ markiert): das lässt man weg
     «zahlen» Zahlenkarten; später heisst es manchmal stattdessen:
              «von klein nach gross»
     «toene»  Lampen, die leuchten und klingen; später manchmal:
              «von tief nach hoch» (die Lampen stehen von tief nach hoch)
   Nach der Eingabe läuft die Maschine wirklich rückwärts: Ein Ding nach
   dem anderen fährt in der richtigen Reihenfolge heraus und legt sich in
   die Reihe «So kommt es heraus», während oben die eigene Reihe Platz für
   Platz verglichen wird. Bei Fehlern langsam, und danach wartet das Spiel
   auf «Weiter», damit man die Lösung in Ruhe ansehen kann.
   Schwierigkeit (eine Änderung pro Stufe): Länge, Zeigezeit, Auswahl,
   doppelte Dinge, Umsortier-Regel.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var V = "images/spiel/dv/", G = "images/spiel/gs/dinge/";
  var TEILE = [
    { name: "Malkiste", src: V + "kiste.webp" }, { name: "Koffer", src: V + "koffer.webp" }, { name: "Leiter", src: V + "leiter.webp" },
    { name: "Palette", src: V + "palette.webp" }, { name: "Pinsel", src: V + "pinsel-rund.webp" }, { name: "Roller", src: V + "roller-gross.webp" },
    { name: "Pinselglas", src: V + "pinselglas.webp" }, { name: "Becher", src: G + "d-togo.webp" }, { name: "Päckchen", src: G + "d-box.webp" },
    { name: "Tresor", src: "images/knobel/dinge/tresor.webp" }
  ];
  var LAMPEN = [
    { f: "kreis", c: "#4A86C5", hz: 262 }, { f: "quadrat", c: "#5FA04A", hz: 294 }, { f: "dreieck", c: "#F2B632", hz: 330 },
    { f: "stern", c: "#E8833A", hz: 392 }, { f: "herz", c: "#D94B3B", hz: 440 }, { f: "raute", c: "#9B6BC4", hz: 523 },
    { f: "sechseck", c: "#3FB3B0", hz: 587 }, { f: "tropfen", c: "#C45A8A", hz: 659 }
  ];
  var RAUM = "images/spiel/cn/ort-werkstatt.webp", MASCHINE = "images/spiel/bb/maschine.webp";
  var BILDER = TEILE.concat([RAUM, MASCHINE]);   // loaded when the game is opened

  BC.spiel({
    id: "rueckwaerts",
    bilder: BILDER,
    fokus: "Etwas im Kopf behalten und umdrehen",
    intro: ["«Meine Maschine schluckt alles. Und dann: Rückwärtsgang! Alles muss andersherum wieder raus.»",
            "«Das Letzte zuerst, das Erste zuletzt. Klingt komisch? Ist es auch. Aber du schaffst das!»"],
    anleitung: ["Schau zu, was in die Maschine fährt.", "Dann wählst du alles rückwärts: das Letzte zuerst. Pfeile und Leertaste, oder tippen."],
    varianten: [{ id: "teile", name: "Werkstatt-Dinge" }, { id: "zahlen", name: "Zahlen" }, { id: "toene", name: "Lampen und Töne" }],
    stufen: BC.leiter({ laenge: 2, zeigen: 1300, auswahl: 6, doppelt: 0, regel: 0 }, [
      { laenge: 3 }, { zeigen: 1100 }, { auswahl: 8 }, { laenge: 4 }, { doppelt: 1 }, { zeigen: 950 },
      { laenge: 5 }, { regel: 1 }, { auswahl: 10 }, { laenge: 6 }, { zeigen: 800 }, { laenge: 7 }, { laenge: 8 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Nehmen" },

    versuch: function (api, p, fertig) {
      var art = api.variante || "teile";
      /* what can come */
      var pool;
      if (art === "zahlen") pool = api.mischen([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, Math.min(9, p.auswahl)).sort(function (a, b) { return a - b; }).map(function (z) { return { zahl: z, name: String(z) }; });
      else if (art === "toene") pool = LAMPEN.slice(0, Math.min(8, p.auswahl)).map(function (l, i) { return { lampe: l, nr: i, name: "Lampe " + (i + 1) }; });
      else pool = api.mischen(TEILE).slice(0, Math.min(10, p.auswahl));
      /* the sequence */
      var folge = [], i, z;
      var sortieren = p.regel && art !== "teile" && api.rnd() < 0.5;
      for (i = 0; i < p.laenge; i++) {
        do { z = api.wahl(pool); } while ((!(p.doppelt && !sortieren) && folge.indexOf(z) !== -1) || (folge.length && folge[folge.length - 1] === z));
        folge.push(z);
      }
      var kaputt = -1;
      if (p.regel && art === "teile" && p.laenge >= 3 && api.rnd() < 0.5) kaputt = api.zahl(0, folge.length - 1);
      var soll;
      if (sortieren) soll = folge.slice().sort(function (a, b) { return pool.indexOf(a) - pool.indexOf(b); });
      else soll = folge.filter(function (x, k) { return k !== kaputt; }).reverse();
      var auftrag = sortieren ? (art === "zahlen" ? "Von klein nach gross!" : "Von tief nach hoch!") : kaputt >= 0 ? "Rückwärts, ohne das kaputte Teil!" : "Rückwärts!";

      var zeigen = p.zeigen * (api.hilfe ? 1.4 : 1) * (api.ohneZeit ? 1.3 : 1);
      var phase = "zeigen", k = -1, ab = api.jetzt(), gewaehlt = [];
      var spalten = pool.length <= 6 ? pool.length : Math.ceil(pool.length / 2), r = api.raster(pool.length + 1, spalten);

      function naechstes() {
        k++;
        if (k >= folge.length) { phase = "hebel"; ab = api.jetzt(); api.ton("klick"); api.warte(api.hilfe ? 1400 : 900, startWahl); return; }
        ab = api.jetzt();
        if (art === "toene") api.note(folge[k].lampe.hz, Math.min(600, zeigen * 0.6), "triangle", 0.2); else api.ton("pop");
        api.warte(zeigen, function () { phase = "pause"; api.warte(api.hilfe ? 450 : 280, function () { phase = "zeigen"; naechstes(); }); });
      }
      function startWahl() {
        phase = "wahl";
        api.sag((sortieren ? "Neue Regel: " : "") + auftrag + (api.hilfe && !sortieren ? " Zuerst das, was zuletzt hineinfuhr." : ""));
        if (api.auto) autoSpielen();
      }
      function nimm(i2) {
        if (phase !== "wahl") return;
        if (i2 === pool.length) { if (gewaehlt.length) { gewaehlt.pop(); api.ton("klick"); } return; }
        gewaehlt.push(pool[i2]);
        if (art === "toene") api.note(pool[i2].lampe.hz, 260, "triangle", 0.18); else api.ton("pop");
        if (gewaehlt.length === soll.length) { phase = "warten"; api.warte(350, pruefe); }
      }
      /* the machine plays it backwards: one thing after the other comes out in the right order */
      var rk = -1, gezeigt = 0, rAb = 0, D = 1000, okN = 0, alles = false;
      function pruefe() {
        okN = 0; soll.forEach(function (x, j) { if (gewaehlt[j] === x) okN++; });
        alles = okN === soll.length;
        D = (alles ? 700 : 1200) * (api.hilfe ? 1.2 : 1);
        phase = "rueck"; rk = -1; gezeigt = 0;
        api.sag(sortieren ? "Die Maschine zeigt es dir: " + auftrag : "Rückwärtsgang! Die Maschine spielt alles rückwärts ab.");
        api.ton("klick");
        api.warte(api.ruhig ? 300 : 700, rueckNaechstes);
      }
      function rueckNaechstes() {
        rk++;
        if (rk >= soll.length) { rueckEnde(); return; }
        rAb = api.jetzt();
        var d = soll[rk];
        if (art === "toene") api.note(d.lampe.hz, Math.min(600, D * 0.6), "triangle", 0.2); else api.ton("pop");
        api.warte(api.ruhig ? 0 : D * 0.65, function () {
          gezeigt = rk + 1;
          api.warte(api.ruhig ? D : D * 0.35, rueckNaechstes);
        });
      }
      function rueckEnde() {
        if (alles) { phase = "rueckFertig"; api.warte(1200, abschluss); return; }
        phase = "warten";
        api.sag("So kommt es heraus. Schau es dir in Ruhe an. Weiter: Leertaste oder tippen.");
        if (api.auto) api.warte(600, abschluss);
      }
      function abschluss() {
        if (phase !== "warten" && phase !== "rueckFertig") return;
        phase = "aufloesung";
        var ok = okN;
        fertig({
          loesungGezeigt: true, pause: 300,
          richtig: alles, anteil: ok / soll.length, wert: folge.length,
          info: { laenge: folge.length, plaetze: ok, n: soll.length, regel: sortieren || kaputt >= 0 },
          erklaerung: alles ? "" : (sortieren ? (art === "zahlen" ? "Von klein nach gross wäre: " : "Von tief nach hoch wäre: ") : "Rückwärts wäre: ") +
            soll.map(function (x) { return x.name; }).join(", ") + ". " + (sortieren ? (art === "zahlen" ? "Tipp: Such zuerst die kleinste Zahl von allen, die kamen." : "Tipp: Such zuerst die tiefste Lampe von allen, die leuchteten.") : "Tipp: Sag die Reihe leise mit und fang beim Letzten an.")
        });
      }
      function autoSpielen() {
        var j = 0;
        (function weiter() {
          if (phase !== "wahl") return;
          var x = soll[j], ziel = api.trifft() ? pool.indexOf(x) : (pool.indexOf(x) + 1) % pool.length;
          r.i = ziel; nimm(ziel); j++;
          if (j < soll.length) api.warte(240, weiter);
        })();
      }

      api.taste(function (key, e) {
        if (phase === "warten") { if (key === " " && !e.repeat) abschluss(); return; }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) nimm(r.i); return; }
        r.bewege(key);
      });
      var zeilen = Math.ceil(pool.length / spalten), fw = Math.min(118, 660 / spalten), fh = art === "zahlen" ? 92 : 104;
      var gx = 400 - spalten * fw / 2, gy = 280;
      function feld(i3) { return { x: gx + (i3 % spalten) * fw, y: gy + Math.floor(i3 / spalten) * (fh + 10), w: fw - 10, h: fh }; }
      var zur = { x: 310, y: gy + zeilen * (fh + 10) + 6, w: 180, h: 48 };
      api.tipp(function (x, y) {
        if (phase === "warten") { abschluss(); return; }
        if (phase !== "wahl") return;
        for (var i4 = 0; i4 < pool.length; i4++) { var f = feld(i4); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i4; nimm(i4); return; } }
        if (api.drin(x, y, zur.x, zur.y, zur.w, zur.h)) { r.i = pool.length; nimm(pool.length); }
      });

      var ctx = api.ctx;
      function ding(x, d, x0, y0, w, h, o) {
        o = o || {};
        api.karte(x0, y0, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 12, schatten: o.schatten });
        if (d.zahl) api.text(String(d.zahl), x0 + w / 2, y0 + h / 2 + 2, { size: Math.min(48, h * 0.55), font: "display" });
        else if (d.lampe) {
          var an = o.an;
          if (an) { ctx.save(); ctx.globalAlpha = 0.45; api.form("kreis", x0 + w / 2, y0 + h / 2, Math.min(w, h) * 0.46, d.lampe.c, { dicke: 0, rand: "rgba(0,0,0,0)" }); ctx.restore(); }
          api.form(d.lampe.f, x0 + w / 2, y0 + h / 2, Math.min(w, h) * 0.28, an || !o.matt ? d.lampe.c : "#D8CCBB", { dicke: 3 });
        } else api.bildMalen(d.src, x0 + 6, y0 + 6, w - 12, h - 12);
      }
      function slots(y, liste, vergleich, bis) {
        var n = soll.length, sw = Math.min(80, 680 / n), x0 = 400 - n * sw / 2;
        for (var j = 0; j < n; j++) {
          var x = x0 + j * sw, d = liste[j];
          if (d) {
            var gut = vergleich && (bis === undefined || j < bis) ? vergleich[j] === d : null;
            ding(null, d, x + 3, y, sw - 6, sw * 0.9, { fill: gut === null ? "#FFFFFF" : gut ? "#DFF2C8" : "#FFF0C2", schatten: false, an: true });
            if (gut !== null) api.form(gut ? "stern" : "kreis", x + sw - 12, y + 6, 10, gut ? "#F2B632" : "#FBE6AE", { dicke: 3 });
          } else {
            api.karte(x + 3, y, sw - 6, sw * 0.9, { fill: "rgba(255,246,225,0.7)", schatten: false, radius: 12 });
            api.text(String(j + 1), x + sw / 2, y + sw * 0.45, { size: 22, farbe: "#B79A86", font: "display" });
          }
        }
      }

      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.5);
        if (phase === "zeigen" || phase === "pause" || phase === "hebel") {
          /* the belt and the machine */
          api.bildMalen(MASCHINE, 520, 120, 250, 260);
          ctx.fillStyle = "#6B4A35"; api.rund(40, 330, 520, 40, 10); ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.stroke();
          var off = api.ruhig ? 0 : (now / 10) % 30;
          ctx.strokeStyle = "rgba(255,246,225,0.3)"; ctx.lineWidth = 3;
          for (var xx = 44 + off; xx < 556; xx += 30) { ctx.beginPath(); ctx.moveTo(xx, 334); ctx.lineTo(xx, 366); ctx.stroke(); }
          /* the reverse lever: it waits at the side, then Biscoff pulls it */
          if (phase === "hebel") { if (!api.bildMalen("images/knobel/figuren/bb-hebel.webp", 20, 410, 224, 182)) api.bildMalen("images/spiel/bb/biscoff-kurbelt.webp", 30, 420, 190, 172); }
          else { api.bildMalen("images/spiel/bb/biscoff-kurbelt.webp", 30, 420, 190, 172); api.bildMalen("images/knobel/dinge/hebel.webp", 620, 420, 116, 124); }
          if (art === "toene") {
            /* the lamps on the machine: the one that sounds lights up */
            pool.forEach(function (d, j) {
              var lx = 120 + j * (360 / Math.max(1, pool.length - 1)), an = phase === "zeigen" && folge[k] === d;
              ding(null, d, lx - 30, 200, 60, 60, { an: an, matt: true, schatten: false });
            });
          } else if (phase === "zeigen" && folge[k]) {
            var t = Math.min(1, (now - ab) / Math.max(1, zeigen)), x = 60 + 380 * (api.ruhig ? 0.5 : t);
            var d = folge[k], w = 150, h = art === "zahlen" ? 120 : 140;
            ding(null, d, x, 330 - h + 6, w, h, {});
            if (kaputt === k) { api.form("kreis", x + w - 16, 330 - h + 22, 18, "#FFF0C2", { dicke: 3 }); api.text("✕", x + w - 16, 330 - h + 23, { size: 22, farbe: "#D94B3B" }); api.text("kaputt", x + w / 2, 352, { size: 18, farbe: "#FFF6E1" }); }
          }
          for (var j2 = 0; j2 < folge.length; j2++) api.form("kreis", 300 - (folge.length - 1) * 14 + j2 * 28, 410, 9, j2 < k || (j2 === k && phase !== "zeigen") ? "#3A1D12" : j2 === k ? "#F2B632" : "#FFF6E1", { dicke: 3 });
          if (phase === "hebel") {
            api.karte(220, 60, 360, 110, { fill: "#FFE14A", radius: 22 });
            api.text("Rückwärtsgang!", 400, 98, { size: 30, font: "display" });
            api.text(auftrag, 400, 140, { size: 20 });
          } else api.text(api.hilfe ? "Schau gut zu!" : "Was fährt hinein?", 300, 90, { size: 26, font: "display" });
          return;
        }
        /* the machine plays it backwards: your row on top (compared place by place), the right row below */
        if (phase === "rueck" || phase === "warten" || phase === "rueckFertig") {
          api.text("Deine Reihe", 400, 20, { size: 20 });
          slots(38, gewaehlt, soll, gezeigt);
          api.bildMalen(MASCHINE, 556, 128, 220, 228);
          ctx.fillStyle = "#6B4A35"; api.rund(40, 300, 540, 38, 10); ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.stroke();
          var laeuft = phase === "rueck" && !api.ruhig, off2 = laeuft ? 30 - (now / 10) % 30 : 0;      // the belt runs the other way
          ctx.strokeStyle = "rgba(255,246,225,0.3)"; ctx.lineWidth = 3;
          for (var xb = 44 + off2; xb < 576; xb += 30) { ctx.beginPath(); ctx.moveTo(xb, 304); ctx.lineTo(xb, 334); ctx.stroke(); }
          api.text(sortieren ? auftrag : "Rückwärtsgang!", 290, 150, { size: 30, font: "display" });
          var akt = phase === "rueck" && rk >= 0 && rk < soll.length && gezeigt <= rk ? soll[rk] : null;
          if (art === "toene") {
            pool.forEach(function (d2, j3) {
              var lx = 110 + j3 * (360 / Math.max(1, pool.length - 1));
              ding(null, d2, lx - 28, 200, 56, 56, { an: phase === "rueck" && soll[rk] === d2 && api.jetzt() - rAb < D * 0.8, matt: true, schatten: false });
            });
          } else if (akt) {
            var t2 = Math.min(1, (now - rAb) / Math.max(1, D * 0.65)), w2 = 120, h2 = art === "zahlen" ? 96 : 112;
            var x2 = 450 - 390 * t2;
            ding(null, akt, x2, 300 - h2 + 6, w2, h2, {});
          }
          api.text("So kommt es heraus", 400, 384, { size: 20 });
          slots(402, soll.slice(0, gezeigt), null);
          if (phase === "warten") {
            api.text(okN + " von " + soll.length + " am richtigen Platz", 400, 494, { size: 19, platte: true });
            api.knopf(300, 522, 200, 52, "Weiter", { fokus: true, size: 22, fill: "#F2B632" });
          } else if (phase === "rueckFertig") api.text("Alles richtig!", 400, 500, { size: 26, font: "display", platte: "#DFF2C8" });
          return;
        }
        /* choosing and the solution */
        api.text(phase === "aufloesung" ? "Deine Reihe" : auftrag, 400, 26, { size: 22, font: phase === "aufloesung" ? "body" : "display" });
        slots(44, gewaehlt, phase === "aufloesung" ? soll : null);
        if (phase === "aufloesung") {
          api.text("So wäre es richtig", 400, 168, { size: 22 });
          slots(192, soll, null);
          api.bildMalen("images/spiel/bb/biscoff-kurbelt.webp", 560, 400, 210, 190);
          return;
        }
        api.karte(gx - 16, gy - 16, spalten * fw + 22, zeilen * (fh + 10) + 18, { fill: "#C98A4B", radius: 18 });
        for (var i5 = 0; i5 < pool.length; i5++) { var f = feld(i5); ding(null, pool[i5], f.x, f.y, f.w, f.h, { fokus: r.i === i5, an: true }); }
        api.knopf(zur.x, zur.y, zur.w, zur.h, "Eins zurück", { fokus: r.i === pool.length, size: 20 });
        if (art === "toene") api.text("tief  →  hoch", 400, gy - 34, { size: 18 });
      });

      api.sag(api.hilfe ? "Schau gut zu, was in die Maschine fährt. Danach geht alles rückwärts wieder raus." : "Schau gut zu …");
      api.mitBildern(folge.filter(function (x) { return x.src; }), function () { api.warte(api.hilfe ? 900 : 600, naechstes); });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.laenge); }, 0);
      var regel = stats.versuche.filter(function (r) { return r.info.regel; }).length;
      var z = [ganz.length + " von " + stats.n + " Reihen ganz richtig."];
      if (regel) z.push(regel + " Mal galt eine Extra-Regel. Umdenken!");
      return { zeilen: z, bestes: laengste ? { wert: laengste, text: "Längste Reihe ganz richtig: " + laengste, hoeher: true } : null };
    }
  });
})();
