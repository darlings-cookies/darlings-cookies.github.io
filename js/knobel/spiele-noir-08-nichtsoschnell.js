/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 8: «Nicht so schnell!»
   Nachts im Museum erscheinen Gestalten im Durchgang. Nur wenn Dough
   Vinci schleicht, drückt man die Leertaste. Bei Freunden (und später bei
   Dough Vinci, der nur herumsteht) wartet man.
   Inspiriert vom Go/No-Go-Paradigma, kein Test. Verpasste und zu früh
   gedrückte Signale werden getrennt gezählt.
   Zwei Varianten mit eigenem Fortschritt:
     «tempo»  die Gestalt ist nur kurz da
     «ruhig»  ohne Zeitdruck: die Gestalt bleibt, bis man entscheidet
              (Leertaste = erwischen, Pfeil nach unten = gehen lassen)
   Dough Vinci schleicht nur selten (gut ein Drittel der Gestalten, nie
   zweimal hintereinander); dazwischen kommen Freunde und von Anfang an
   auch Dough Vinci, der nur steht, jubelt oder malt.
   Schwierigkeit (eine Änderung pro Stufe): Anzeigezeit, Pausen, Anteil
   der Dough-Vinci-Signale, mehr ähnliche Ablenker.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ZIEL = { id: "dv", src: "images/spiel/dv/dv-schleicht.webp", name: "Dough Vinci schleicht" };
  var FREUNDE = [
    { id: "gs", src: "images/golden-standard.webp", name: "Gold Standard" },
    { id: "bb", src: "images/biscoff-break.webp", name: "Biscoff" },
    { id: "cc", src: "images/charming-churro.webp", name: "Charming Churro" },
    { id: "sh", src: "images/the-sweetheart.webp", name: "Sweetheart" }
  ];
  var AEHNLICH = [   // Dough Vinci, but not sneaking: wait!
    { id: "dv-steht", src: "images/spiel/dv/dv-steht.webp", name: "Dough Vinci steht nur da" },
    { id: "dv-jubelt", src: "images/spiel/dv/dv-jubelt.webp", name: "Dough Vinci jubelt nur" },
    { id: "dv-malt", src: "images/spiel/dv/dv-malt.webp", name: "Dough Vinci malt nur" }
  ];
  var MUSEUM = "images/spiel/cn/ort-museum.webp", LAMPE = "images/spiel/dv/cn-lampe.webp";
  var TUER = { x: 300, y: 110, w: 280, h: 360 };

  BC.spiel({
    id: "nichtsoschnell",
    bilder: [ZIEL].concat(FREUNDE, AEHNLICH, [MUSEUM, LAMPE]),
    fokus: "Abwarten und nur beim richtigen Signal reagieren",
    intro: ["«Nachts im Museum. Irgendwo schleicht ein gewisser Künstler herum.»",
            "«Wenn Dough Vinci schleicht: Leertaste! Bei allen anderen: nichts tun. Nicht so schnell, Partner.»"],
    anleitung: ["Schleicht Dough Vinci durch den Durchgang? Dann Leertaste.", "Kommt jemand anderes? Dann einfach warten."],
    varianten: [{ id: "tempo", name: "Mit Tempo" }, { id: "ruhig", name: "Ohne Zeitdruck" }],
    stufen: BC.leiter({ anzeige: 1400, isiMin: 650, isiMax: 1300, go: 0.4, aehnlich: 1 }, [
      { anzeige: 1200 }, { go: 0.35 }, { aehnlich: 2 }, { isiMin: 520 }, { anzeige: 1000 }, { go: 0.3 },
      { isiMax: 1100 }, { anzeige: 850 }, { isiMin: 420 }, { anzeige: 720 }, { isiMax: 950 }, { anzeige: 620 }
    ]),
    runde: { versuche: 6, aufgaben: 6 },          // six blocks of ten
    ueben: { versuche: 1 },
    tasten: { pfeile: false, leer: "Erwischt!" },

    tutorial: function (api, fertig) {
      var schritte = [
        { wer: ZIEL, go: true, satz: "Das ist Dough Vinci. Er schleicht! Drück die Leertaste." },
        { wer: FREUNDE[1], go: false, satz: "Das ist Biscoff, ein Freund. Nicht drücken, einfach warten." },
        { wer: ZIEL, go: true, satz: "Und wieder Dough Vinci. Erwisch ihn!" },
        { wer: FREUNDE[0], go: false, satz: "Gold Standard. Warten …" }
      ];
      var i = 0, zeigt = null, meldung = "";
      function schritt() {
        if (i >= schritte.length) { meldung = "Super! Du hast es verstanden."; api.warte(1200, fertig); zeigt = null; return; }
        var s = schritte[i]; zeigt = s; meldung = ""; api.sag(s.satz);
        if (!s.go) api.warte(2600, function () { if (zeigt === s) { meldung = "Gut gewartet!"; api.ton("gut"); zeigt = null; i++; api.warte(900, schritt); } });
        if (api.auto) api.warte(700, function () { if (zeigt === s && s.go) druecke(); });
      }
      function druecke() {
        var s = zeigt; if (!s) return;
        if (s.go) { meldung = "Erwischt!"; api.ton("gut"); zeigt = null; i++; api.warte(900, schritt); }
        else { meldung = "Oh, das war ein Freund. Bei Freunden wartest du."; api.ton("sanft"); }
      }
      api.taste(function (key, e) { if (key === " " && !e.repeat) druecke(); });
      api.tipp(function () { druecke(); });
      api.zeichne(function (ctx, now) { szene(api, now, zeigt ? zeigt.wer : null, 1, meldung, null); });
      api.warte(500, schritt);
    },

    versuch: function (api, p, fertig) {
      var ruhig = api.variante === "ruhig";
      var n = api.ueben ? 6 : 10, folge = [], i;
      var nGo = Math.max(2, Math.round(n * p.go));
      for (i = 0; i < n; i++) folge.push(i < nGo);
      /* Dough Vinci never sneaks twice in a row, and never as the very first figure */
      function verteilt(f) { return !f[0] && f.every(function (g, j) { return !g || !f[j - 1]; }); }
      for (var v = 0; v < 300; v++) { folge = api.mischen(folge); if (verteilt(folge)) break; }
      var stats = { treffer: 0, verpasst: 0, fehl: 0, gewartet: 0, go: nGo, nogo: n - nGo };
      var zeigtZuletzt = null, k = -1, zeigt = null, seit = 0, entschieden = false, meldung = "", meldungGut = true, timer = null;

      function wer(go) {
        if (go) return ZIEL;
        /* friends and Dough Vinci who only stands, cheers or paints; later more of the look-alikes */
        var l = FREUNDE.slice(); if (p.aehnlich) l = l.concat(AEHNLICH); if (p.aehnlich >= 2) l = l.concat(AEHNLICH, AEHNLICH);
        var w; do { w = api.wahl(l); } while (zeigtZuletzt && w === zeigtZuletzt && l.length > 1);
        return w;
      }
      function naechste() {
        k++; zeigt = null;
        if (k >= n) { ende(); return; }
        var isi = p.isiMin + api.rnd() * (p.isiMax - p.isiMin);
        if (ruhig) isi = 600;
        timer = api.warte(isi, function () {
          zeigt = { go: folge[k], wer: wer(folge[k]) }; zeigtZuletzt = zeigt.wer; seit = api.jetzt(); entschieden = false;
          if (!ruhig) timer = api.warte(p.anzeige, vorbei);
          if (api.auto) api.warte(ruhig ? 600 : Math.min(450, p.anzeige * 0.5), function () {
            if (!zeigt || entschieden) return;
            var soll = zeigt.go ? api.trifft() : !api.trifft();
            if (soll) druecke(); else if (ruhig) gehenLassen();
          });
        });
      }
      function vorbei() {                       // the figure is gone without a press
        if (!zeigt || entschieden) return;
        entschieden = true;
        if (zeigt.go) { stats.verpasst++; melde("Entwischt …", false); }
        else { stats.gewartet++; melde("Gut gewartet!", true, true); }
        zeigt = null; api.warte(200, naechste);
      }
      function druecke() {
        if (!zeigt || entschieden) return;
        entschieden = true; if (timer) api.halt(timer);
        if (zeigt.go) { stats.treffer++; melde("Erwischt!", true); api.ton("pop"); }
        else { stats.fehl++; melde("Oh, das war " + (zeigt.wer.id.indexOf("dv-") === 0 ? "Dough Vinci, aber er schlich nicht." : zeigt.wer.name + "."), false); api.ton("sanft"); }
        var w = zeigt; api.warte(ruhig && !w.go ? 1300 : 450, function () { if (zeigt === w) { zeigt = null; naechste(); } });
      }
      function gehenLassen() {                  // only without time pressure
        if (!zeigt || entschieden) return;
        entschieden = true;
        if (zeigt.go) { stats.verpasst++; melde("Das war er! Den hättest du erwischen können.", false); }
        else { stats.gewartet++; melde("Richtig, laufen lassen.", true); }
        var w = zeigt; api.warte(w.go ? 1300 : 450, function () { if (zeigt === w) { zeigt = null; naechste(); } });   // a slip: a moment longer to read why
      }
      /* without time pressure a slip's message stays a little longer (it is a reaction game: no «Weiter» after every slip) */
      function melde(t, gut, leise) { meldung = leise ? "" : t; meldungGut = gut; if (!leise) api.warte(ruhig && !gut ? 1700 : 700, function () { if (meldung === t) meldung = ""; }); }
      function ende() {
        var ok = stats.treffer + stats.gewartet;
        fertig({
          richtig: ok === n, anteil: ok / n, info: stats, text: ok + " von " + n + "!",
          loesung: false,            // a reaction game: no solution to look at after the block
          erklaerung: ok >= n * 0.65 ? "" : (stats.fehl > stats.verpasst
            ? "Du hast oft gedrückt, obwohl Freunde kamen. Tipp: Erst genau hinschauen, dann drücken. Nicht so schnell!"
            : "Dough Vinci ist ein paar Mal entwischt. Tipp: Halte den Finger bereit und drück, sobald er schleicht.")
        });
      }

      api.taste(function (key, e) {
        if (e.repeat) return;
        if (key === " ") druecke();
        else if (ruhig && key === "ArrowDown") gehenLassen();
      });
      api.tipp(function (x, y) {
        if (ruhig && api.drin(x, y, 520, 500, 230, 64)) { gehenLassen(); return; }
        druecke();
      });
      api.tasten(ruhig ? { pfeile: "ud", leer: "Erwischt!" } : { pfeile: false, leer: "Erwischt!" });
      api.sag(ruhig ? "Leertaste: erwischen. Pfeil nach unten: gehen lassen." : "Nur wenn Dough Vinci schleicht: Leertaste!");
      api.zeichne(function (ctx, now) {
        var auf = zeigt ? Math.min(1, (now - seit) / 140) : 0;
        szene(api, now, zeigt ? zeigt.wer : null, api.ruhig ? (zeigt ? 1 : 0) : auf, meldung, meldungGut);
        api.text((k + 1 > n ? n : Math.max(0, k + 1)) + " / " + n, 740, 30, { size: 20, platte: true });
        if (ruhig) {
          api.knopf(50, 500, 230, 64, "Erwischt! (Leertaste)", { size: 18 });
          api.knopf(520, 500, 230, 64, "Gehen lassen (↓)", { size: 18 });
        }
      });
      api.mitBildern([ZIEL].concat(FREUNDE, p.aehnlich ? AEHNLICH : []), function () { api.warte(700, naechste); });
    },

    auswertung: function (stats) {
      var s = { treffer: 0, verpasst: 0, fehl: 0, gewartet: 0, go: 0, nogo: 0 };
      stats.versuche.forEach(function (r) { Object.keys(s).forEach(function (k) { s[k] += r.info[k] || 0; }); });
      var ok = s.treffer + s.gewartet, alle = s.go + s.nogo;
      return {
        zeilen: ["Dough Vinci erwischt: " + s.treffer + " von " + s.go + ".",
                 "Freunde in Ruhe gelassen: " + s.gewartet + " von " + s.nogo + ".",
                 "Entwischt: " + s.verpasst + " · Zu schnell gedrückt: " + s.fehl + "."],
        bestes: alle ? { wert: Math.round(ok / alle * 100), text: "Beste Runde: " + ok + " von " + alle + " richtig entschieden", hoeher: true } : null
      };
    }
  });

  /* the museum at night with the doorway */
  function szene(api, now, wer, auf, meldung, gut) {
    var ctx = api.ctx;
    api.hintergrund(MUSEUM, 0);
    ctx.fillStyle = "rgba(20, 12, 40, 0.62)"; ctx.fillRect(0, 0, api.W, api.H);
    /* Choc Noir with his lamp, and its beam on the doorway */
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = "#FFE9A8";
    ctx.beginPath(); ctx.moveTo(190, 330); ctx.lineTo(TUER.x + TUER.w, TUER.y); ctx.lineTo(TUER.x + TUER.w, TUER.y + TUER.h); ctx.closePath(); ctx.fill(); ctx.restore();
    api.bildMalen(LAMPE, 20, 250, 210, 260);
    /* the doorway */
    api.karte(TUER.x - 14, TUER.y - 14, TUER.w + 28, TUER.h + 28, { fill: "#C98A4B", radius: 20 });
    ctx.save(); api.rund(TUER.x, TUER.y, TUER.w, TUER.h, 14); ctx.fillStyle = "#1E1430"; ctx.fill(); ctx.clip();
    if (wer && auf > 0) {
      var b = api.bild(wer.src);
      if (api.bereit(b)) {
        var h = TUER.h * 0.86, w = h * b.naturalWidth / b.naturalHeight;
        if (w > TUER.w * 0.95) { w = TUER.w * 0.95; h = w * b.naturalHeight / b.naturalWidth; }
        var y = TUER.y + TUER.h - h * auf - 6;
        ctx.drawImage(b, TUER.x + TUER.w / 2 - w / 2, y, w, h);
      }
    }
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = "#3A1D12"; api.rund(TUER.x, TUER.y, TUER.w, TUER.h, 14); ctx.stroke();
    /* the feedback as a plain text card above the doorway (not a speech bubble: nobody is speaking) */
    if (meldung) api.text(meldung, TUER.x + TUER.w / 2, 58, { size: 22, max: 400, platte: true });
  }
})();
