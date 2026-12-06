/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 4: «Die geheime Rezeptur»
   Gold Standard zeigt Zutaten nacheinander. Das Kind legt sie danach in
   der gleichen Reihenfolge in die Schüssel (Vorwärts-Spanne, inspiriert
   von «forward span», kein Test).
   Schwierigkeit (eine Änderung pro Stufe): Länge, Zeigezeit, Auswahl im
   Regal, Zutaten dürfen doppelt vorkommen.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var ZUTATEN = [
    { id: "mehl", name: "Mehl", src: D + "glas-mehl.webp" },
    { id: "zucker", name: "Zucker", src: D + "glas-zucker.webp" },
    { id: "ei", name: "Ei", src: D + "ei.webp" },
    { id: "puderzucker", name: "Puderzucker", src: D + "glas-butter.webp" },   // the jar shows a fine white powder, not butter
    { id: "schoko", name: "Schokolade", src: D + "glas-schoko.webp" },
    { id: "erdbeere", name: "Erdbeere", src: D + "erdbeere.webp" },
    { id: "zimt", name: "Zimt", src: D + "glas-zimt.webp" },
    { id: "milch", name: "Milch", src: D + "d-milch.webp" },
    { id: "kakao", name: "Kakao", src: D + "glas-kakao.webp" },
    { id: "blaubeeren", name: "Heidelbeeren", src: D + "blaubeeren.webp" },
    { id: "karamell", name: "Sirup", src: D + "glas-karamell.webp" },
    { id: "kekse", name: "Kekse", src: D + "glas-kekse.webp" }
  ];
  var BILDER = ZUTATEN.concat(["images/spiel/gs/ort-backstube.webp"]);   // loaded when the game is opened
  var SPALTEN = { 6: 6, 8: 4, 10: 5, 12: 6 };
  /* a font size that fits the name into the card (long names like «Schokolade» get smaller) */
  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }

  BC.spiel({
    id: "rezeptur",
    bilder: BILDER,
    fokus: "Reihenfolgen merken",
    intro: ["«Psst! Mein geheimes Keksrezept. Ich zeige dir die Zutaten nur einmal.»",
            "«Leg sie danach genau in der gleichen Reihenfolge in die Schüssel. Alles nach Plan!»"],
    anleitung: ["Schau gut zu, welche Zutaten nacheinander kommen.", "Dann wählst du sie in der gleichen Reihenfolge: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ laenge: 2, zeigen: 1500, auswahl: 6, doppelt: 0 }, [
      { laenge: 3 }, { zeigen: 1300 }, { auswahl: 8 }, { laenge: 4 }, { zeigen: 1100 }, { doppelt: 1 },
      { laenge: 5 }, { auswahl: 10 }, { zeigen: 950 }, { laenge: 6 }, { auswahl: 12 }, { zeigen: 850 },
      { laenge: 7 }, { zeigen: 750 }, { laenge: 8 }, { laenge: 9 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Nehmen" },

    versuch: function (api, p, fertig) {
      var pool = api.mischen(ZUTATEN).slice(0, p.auswahl);
      var folge = [], i;
      for (i = 0; i < p.laenge; i++) {
        var z;
        do { z = api.wahl(pool); } while ((!p.doppelt && folge.indexOf(z) !== -1) || (folge.length && folge[folge.length - 1] === z));
        folge.push(z);
      }
      var regal = pool.slice().sort(function (a, b) { return ZUTATEN.indexOf(a) - ZUTATEN.indexOf(b); });
      var zeigen = p.zeigen * (api.hilfe ? 1.4 : 1) * (api.ohneZeit ? 1.3 : 1);
      var phase = "zeigen", k = -1, gewaehlt = [], ergebnis = null;
      var spalten = SPALTEN[p.auswahl] || 6, r = api.raster(regal.length + 1, spalten);
      var ab = api.jetzt();

      /* show one ingredient after the other */
      function zeigeNaechste() {
        k++;
        if (k >= folge.length) { phase = "luecke"; api.warte(500, startWahl); return; }
        api.ton("pop"); ab = api.jetzt();
        api.warte(zeigen, function () { phase = "pause"; api.warte(api.hilfe ? 500 : 320, function () { phase = "zeigen"; zeigeNaechste(); }); });
      }
      function startWahl() {
        phase = "wahl";
        api.sag(api.hilfe ? "Jetzt du: Wähl die erste Zutat. Dann die zweite. Und so weiter." : "Welche Zutaten kamen? In der gleichen Reihenfolge!");
        if (api.auto) autoSpielen();
      }
      function nimm(i) {
        if (phase !== "wahl") return;
        if (i === regal.length) { if (gewaehlt.length) { gewaehlt.pop(); api.ton("klick"); } return; }
        gewaehlt.push(regal[i]); api.ton("pop");
        if (gewaehlt.length === folge.length) { phase = "warten"; api.warte(350, pruefe); }
      }
      function pruefe() {
        var ok = 0;
        folge.forEach(function (z, j) { if (gewaehlt[j] === z) ok++; });
        ergebnis = ok;
        phase = "aufloesung";
        var alles = ok === folge.length;
        var fast = !alles && ok / folge.length >= 0.85;   // counts as right, so the engine would go on by itself
        function melden() {
          fertig({
            richtig: alles, anteil: ok / folge.length, wert: folge.length,
            info: { laenge: folge.length, richtigePlaetze: ok },
            text: fast ? "Fast alles richtig!" : undefined, loesungGezeigt: fast, pause: fast ? 300 : undefined,
            erklaerung: alles ? "" : "Gold Standards Reihenfolge war: " + folge.map(function (z) { return z.name; }).join(", ") + ". " +
              (ok ? ok + " von " + folge.length + " Zutaten hattest du am richtigen Platz." : "Tipp: Sag die Zutaten leise mit, während sie kommen.")
          });
        }
        /* a mistake: both recipes stay until the child goes on. Under 85 % the engine waits with its
           «Weiter»; nearly right the game waits itself, the same way */
        if (fast) aufWeiterWarten(melden); else melden();
      }
      var weiterWarten = null;
      function aufWeiterWarten(fn) {
        api.sag("Fast alles richtig! Schau, was anders war. Weiter: Leertaste oder tippen.");
        api.warte(600, function () {             // a short moment first: no skipping by a double tap
          api.tasten({ pfeile: false, leer: "Weiter" });
          weiterWarten = function () { weiterWarten = null; fn(); };
          if (api.auto) api.warte(600, function () { if (weiterWarten) weiterWarten(); });
        });
      }
      function autoSpielen() {
        var j = 0;
        (function weiter() {
          if (phase !== "wahl") return;
          var soll = folge[j], ziel = api.trifft() ? regal.indexOf(soll) : (regal.indexOf(soll) + 1) % regal.length;
          r.i = ziel; nimm(ziel); j++;
          if (j < folge.length) api.warte(260, weiter);
        })();
      }

      api.taste(function (key, e) {
        if (weiterWarten) { if (key === " " && !e.repeat) weiterWarten(); return; }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) nimm(r.i); return; }
        r.bewege(key);
      });

      /* layout of the shelf */
      var zeilen = Math.ceil(regal.length / spalten), fw = Math.min(118, 640 / spalten), fh = 112;
      var gx = 400 - spalten * fw / 2, gy = 250;
      function feld(i) { return { x: gx + (i % spalten) * fw, y: gy + Math.floor(i / spalten) * (fh + 8), w: fw - 10, h: fh }; }
      var zur = { x: 400 - 90, y: gy + zeilen * (fh + 8) + 8, w: 180, h: 50 };
      api.tipp(function (x, y) {
        if (weiterWarten) { weiterWarten(); return; }
        if (phase !== "wahl") return;
        for (var i = 0; i < regal.length; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i; nimm(i); return; } }
        if (api.drin(x, y, zur.x, zur.y, zur.w, zur.h)) { r.i = regal.length; nimm(regal.length); }
      });

      function zutatKarte(z, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 14 });
        api.bildMalen(z.src, x + 8, y + 6, w - 16, h - (o.name === false ? 12 : 36));
        if (o.name !== false) api.text(z.name, x + w / 2, y + h - 16, { size: passend(api, z.name, w - 14, 18) });
      }
      function slots(y, liste, vergleich) {
        var n = folge.length, sw = Math.min(86, 680 / n), x0 = 400 - n * sw / 2;
        for (var j = 0; j < n; j++) {
          var x = x0 + j * sw, z = liste[j];
          if (z) {
            var gut = vergleich ? vergleich[j] === z : null;
            zutatKarte(z, x + 3, y, sw - 6, sw * 0.95, { name: false, fill: gut === null ? "#FFFFFF" : gut ? "#DFF2C8" : "#FFF0C2" });
            if (gut !== null) api.form(gut ? "stern" : "kreis", x + sw - 14, y + 6, 11, gut ? "#F2B632" : "#FBE6AE", { dicke: 3 });
          } else {
            api.karte(x + 3, y, sw - 6, sw * 0.95, { fill: "rgba(255,246,225,0.7)", schatten: false, radius: 14 });
            api.text(String(j + 1), x + sw / 2, y + sw * 0.47, { size: 24, farbe: "#B79A86", font: "display" });
          }
        }
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund("images/spiel/gs/ort-backstube.webp", 0.6);
        if (phase === "zeigen" || phase === "pause" || phase === "luecke") {
          api.figur("golden-standard", 130, 560, 300, { pose: "auto" });
          if (phase === "zeigen" && folge[k]) {
            var t = Math.min(1, (now - ab) / 160), s = api.ruhig ? 1 : 0.85 + 0.15 * t;
            var w = 260 * s, h = 270 * s;
            zutatKarte(folge[k], 430 - w / 2, 270 - h / 2, w, h, { fill: "#FFFFFF" });
          } else {
            api.karte(300, 135, 260, 270, { fill: "rgba(255,255,255,0.55)", schatten: false });
            api.text(phase === "luecke" ? "Jetzt du!" : "…", 430, 270, { size: 34, font: "display" });
          }
          for (var j = 0; j < folge.length; j++) api.form("kreis", 430 - (folge.length - 1) * 14 + j * 28, 440, 9, j < k || (j === k && phase !== "zeigen") ? "#3A1D12" : j === k ? "#F2B632" : "#FFF6E1", { dicke: 3 });
          api.text(api.hilfe ? "Schau gut zu!" : "Zutat " + Math.max(1, Math.min(folge.length, k + 1)) + " von " + folge.length, 430, 485, { size: 22, platte: true });
          return;
        }
        /* choosing, and the solution afterwards */
        var aufl = phase === "aufloesung", oy = aufl ? 70 : 0;   // the solution a bit lower: the feedback word sits at the top
        api.text(aufl ? "Dein Rezept" : "Deine Schüssel", 400, 26 + oy, { size: 22 });
        slots(44 + oy, gewaehlt, aufl ? folge : null);
        if (aufl) {
          api.text("Gold Standards Rezept", 400, 180 + oy, { size: 22 });
          slots(196 + oy, folge, null);
          api.figur("golden-standard", 110, 590, 170, { pose: "auto" });   // left: the «Weiter» button sits bottom right
          if (weiterWarten) api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
          return;
        }
        api.karte(gx - 16, gy - 16, spalten * fw + 22, zeilen * (fh + 8) + 20, { fill: "#C98A4B", radius: 18 });
        for (var i = 0; i < regal.length; i++) { var f = feld(i); zutatKarte(regal[i], f.x, f.y, f.w, f.h, { fokus: r.i === i }); }
        api.knopf(zur.x, zur.y, zur.w, zur.h, "Eins zurück", { fokus: r.i === regal.length, size: 20 });
      });

      api.sag(api.hilfe ? "Schau gut zu: Gold Standard zeigt dir die Zutaten nacheinander." : "Schau gut zu …");
      api.mitBildern(folge, function () { api.warte(api.hilfe ? 900 : 600, zeigeNaechste); });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var plaetze = 0, alle = 0;
      stats.versuche.forEach(function (r) { plaetze += r.info.richtigePlaetze; alle += r.info.laenge; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.laenge); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " Rezepten ganz richtig.", plaetze + " von " + alle + " Zutaten am richtigen Platz."],
        bestes: laengste ? { wert: laengste, text: "Längstes Rezept ganz richtig: " + laengste + " Zutaten", hoeher: true } : null
      };
    }
  });
})();
