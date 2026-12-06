/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 1: «Bestellung bitte!»
   Gäste bestellen im Café. Die Bestellung ist kurz zu sehen, dann wird
   sie zugedeckt, und das Kind stellt sie aus der Karte wieder zusammen:
   welche Sachen und wie viele davon (Arbeitsgedächtnis, kein Test).
   Schwierigkeit (eine Änderung pro Stufe): Anzahl verschiedener Sachen,
   Mengen bis 2 oder 3, zwei Gäste gleichzeitig, Zeigezeit, grössere Karte,
   eine kleine Zwischenaufgabe vor dem Erinnern.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var KARTE = [
    { id: "gipfeli", name: "Gipfeli", mehr: "Gipfeli", src: D + "d-croissant.webp" },
    { id: "cappuccino", name: "Cappuccino", mehr: "Cappuccinos", src: D + "d-cappuccino.webp" },
    { id: "kakao", name: "Kakao", mehr: "Kakaos", src: D + "d-kakao.webp" },
    { id: "limonade", name: "Limonade", mehr: "Limonaden", src: D + "d-limonade.webp" },
    { id: "kuchen", name: "Kuchen", eins: "Stück Kuchen", mehr: "Stück Kuchen", src: D + "kuchen.webp" },
    { id: "pancakes", name: "Pancakes", eins: "Teller Pancakes", mehr: "Teller Pancakes", src: D + "d-pancakes.webp" },
    { id: "keks", name: "Keks", mehr: "Kekse", src: D + "d-keks.webp" },
    { id: "saft", name: "Orangensaft", mehr: "Orangensäfte", src: D + "saft.webp" },
    { id: "smoothie", name: "Smoothie", mehr: "Smoothies", src: D + "smoothie.webp" },
    { id: "suppe", name: "Suppe", mehr: "Suppen", src: D + "suppe.webp" },
    { id: "broetchen", name: "Brötchen", mehr: "Brötchen", src: D + "broetchen.webp" },
    { id: "salat", name: "Salat", mehr: "Salate", src: D + "salat.webp" }
  ];
  var GAST_KOEPFE = ["choc-noir", "dough-vinci", "biscoff-break", "charming-churro"].map(function (id) { return "images/spiel/sh/" + id + "-kopf.webp"; });
  var BILDER = KARTE.concat(GAST_KOEPFE, ["images/the-sweetheart.webp", "images/spiel/gs/ort-cafe.webp"]);   // loaded when the game is opened
  var GAESTE = [
    { id: "choc-noir", name: "Choc Noir" }, { id: "dough-vinci", name: "Dough Vinci" },
    { id: "biscoff-break", name: "Biscoff" }, { id: "the-sweetheart", name: "Sweetheart" },
    { id: "charming-churro", name: "Charming Churro" }
  ];
  var CAFE = "images/spiel/gs/ort-cafe.webp";

  /* the first picture of a guest's head strip (images/spiel/sh/<id>-kopf.webp, 4 pictures side by side) */
  function kopf(api, id, x, y, h) {
    if (id === "the-sweetheart") { api.bildMalen("images/the-sweetheart.webp", x - h / 2, y - h / 2, h, h); return; }   // he has no head strip
    var b = api.bild("images/spiel/sh/" + id + "-kopf.webp"); if (!api.bereit(b)) return;
    var fw = b.naturalWidth / 4, w = h * fw / b.naturalHeight;
    api.ctx.drawImage(b, 0, 0, fw, b.naturalHeight, x - w / 2, y - h / 2, w, h);
  }
  /* a font size that fits a word into a width */
  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }
  /* cards in a grid, then a row of buttons: arrows move, also between the two */
  function nav(api, n, sp, nk) {
    var o = { i: 0 };
    o.bewege = function (k) {
      var a = o.i, rows = Math.ceil(n / sp);
      if (o.i < n) {
        var r = Math.floor(o.i / sp), c = o.i % sp;
        if (k === "ArrowRight" && c < sp - 1 && o.i + 1 < n) o.i++;
        else if (k === "ArrowLeft" && c > 0) o.i--;
        else if (k === "ArrowUp" && r > 0) o.i -= sp;
        else if (k === "ArrowDown") o.i = o.i + sp < n ? o.i + sp : n;
      } else {
        var j = o.i - n;
        if (k === "ArrowRight" && j < nk - 1) o.i++;
        else if (k === "ArrowLeft" && j > 0) o.i--;
        else if (k === "ArrowUp") o.i = Math.min(n - 1, (rows - 1) * sp + Math.min(j, sp - 1));
      }
      if (o.i !== a) api.ton("tick");
      return o.i !== a;
    };
    return o;
  }
  function anzahl(liste) { return liste.reduce(function (s, p) { return s + p.n; }, 0); }
  function textBestellung(b) { return b.map(function (p) { return p.n + " " + (p.n === 1 ? p.ding.eins || p.ding.name : p.ding.mehr || p.ding.name); }).join(", "); }

  BC.spiel({
    id: "bestellung",
    bilder: BILDER,
    fokus: "Mehrere Dinge gleichzeitig im Kopf behalten",
    intro: ["«Hochbetrieb im Café! Meine Gäste bestellen, und ich schreibe nichts auf. Alles im Kopf!»",
            "«Schau dir die Bestellung gut an. Dann stellst du sie aus der Karte zusammen: was und wie viel.»"],
    anleitung: ["Schau dir die Bestellung gut an.", "Dann wählst du aus der Karte: Pfeiltasten und Leertaste, oder tippen. Zweimal tippen heisst zwei Stück."],
    stufen: BC.leiter({ posten: 2, menge: 1, kunden: 1, zeigen: 3200, auswahl: 6, ablenkung: 0 }, [
      { posten: 3 }, { menge: 2 }, { zeigen: 2800 }, { auswahl: 8 }, { kunden: 2 }, { zeigen: 2400 },
      { ablenkung: 1 }, { posten: 4 }, { menge: 3 }, { auswahl: 10 }, { zeigen: 2000 }, { auswahl: 12 }, { zeigen: 1700 }
    ]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      /* the orders */
      var gaeste = api.mischen(GAESTE).slice(0, p.kunden);
      var pool = api.mischen(KARTE), frei = pool.slice();
      var bestellungen = gaeste.map(function () {
        var b = [];
        for (var i = 0; i < p.posten; i++) b.push({ ding: frei.shift(), n: api.zahl(1, p.menge) });
        return b;
      });
      /* the menu: everything ordered plus some more, in a fixed order */
      var karte = [];
      bestellungen.forEach(function (b) { b.forEach(function (x) { karte.push(x.ding); }); });
      var soll = Math.min(KARTE.length, Math.max(p.auswahl, karte.length + 2));
      while (karte.length < soll && frei.length) karte.push(frei.shift());
      karte.sort(function (a, b) { return KARTE.indexOf(a) - KARTE.indexOf(b); });
      var zeigen = (p.zeigen + 650 * anzahl([].concat.apply([], bestellungen))) * (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.4 : 1);

      var phase = "zeigen", wer = 0, gewaehlt = [], antworten = [], ab = api.jetzt();
      var sp = karte.length <= 6 ? 3 : karte.length <= 8 ? 4 : karte.length <= 10 ? 5 : 6;
      var KN = ["Eins weg", "Fertig"], N = nav(api, karte.length, sp, KN.length);
      var ablenkung = null;

      function verdecken() {
        api.ton("pop");
        if (p.ablenkung) { phase = "ablenkung"; starteAblenkung(); }
        else { phase = "luecke"; api.warte(500, starteWahl); }
      }
      /* a small task in between: which cup is different? */
      function starteAblenkung() {
        var tassen = ["kaffee", "kaffee", "kaffee", "kaffee"], anders = api.zahl(0, 3);
        ablenkung = { anders: anders, i: 0, fertig: false };
        tassen[anders] = "kakao";
        ablenkung.bilder = tassen.map(function (t) { return t === "kakao" ? D + "d-kakao.webp" : D + "kaffee.webp"; });
        api.sag("Kurz dazwischen: Welche Tasse ist anders?");
        if (api.auto) api.warte(700, function () { waehleTasse(anders); });
      }
      function waehleTasse(i) {
        if (phase !== "ablenkung" || ablenkung.fertig) return;
        ablenkung.fertig = true; ablenkung.i = i; ablenkung.gut = i === ablenkung.anders;
        api.ton(ablenkung.gut ? "pop" : "klick");
        api.warte(650, function () { phase = "luecke"; api.warte(300, starteWahl); });
      }
      function starteWahl() {
        phase = "wahl"; gewaehlt = []; N.i = 0;
        var g = gaeste[wer];
        api.sag((p.kunden > 1 ? "Was hat " + g.name + " bestellt?" : "Was wurde bestellt?") + (api.hilfe ? " Wähl jede Sache so oft, wie sie bestellt wurde. Dann «Fertig»." : ""));
        if (api.auto) autoSpielen();
      }
      function zahlVon(ding) { return gewaehlt.filter(function (d) { return d === ding; }).length; }
      function druecke(i) {
        if (phase !== "wahl") return;
        if (i < karte.length) { if (gewaehlt.length < 12) { gewaehlt.push(karte[i]); api.ton("pop"); } return; }
        if (i === karte.length) { if (gewaehlt.length) { gewaehlt.pop(); api.ton("klick"); } return; }
        antworten.push(gewaehlt.slice()); wer++;
        if (wer < gaeste.length) { phase = "luecke"; api.ton("klick"); api.warte(350, starteWahl); }
        else { phase = "warten"; api.warte(300, pruefe); }
      }
      function wertung(b, gew) {
        var gut = 0;
        b.forEach(function (x) { gut += Math.min(x.n, gew.filter(function (d) { return d === x.ding; }).length); });
        return gut / Math.max(anzahl(b), gew.length);
      }
      function pruefe() {
        phase = "aufloesung";
        var anteile = bestellungen.map(function (b, i) { return wertung(b, antworten[i]); });
        var anteil = anteile.reduce(function (s, a) { return s + a; }, 0) / anteile.length;
        var alles = anteile.every(function (a) { return a === 1; });
        var fast = !alles && anteil >= 0.85;       // counts as right, so the engine would go on by itself
        function melden() {
          fertig({
            richtig: alles, anteil: anteil, wert: anzahl([].concat.apply([], bestellungen)),
            info: { sachen: anzahl([].concat.apply([], bestellungen)), gaeste: p.kunden, ganz: alles },
            text: fast ? "Fast alles richtig!" : undefined, loesungGezeigt: fast, pause: fast ? 300 : undefined,
            erklaerung: alles ? "" : bestellungen.map(function (b, i) { return gaeste[i].name + " wollte: " + textBestellung(b) + "."; }).join(" ") +
              (anteil >= 0.5 ? " Vieles hattest du richtig!" : " Tipp: Sag die Bestellung leise mit, zum Beispiel «zwei Gipfeli, ein Kakao».")
          });
        }
        /* a mistake: the solution (ordered / served) stays until the child goes on. Under 85 % the
           engine waits with its «Weiter»; nearly right the game waits itself, the same way */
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
        var b = bestellungen[wer], folge = [];
        b.forEach(function (x) { for (var k = 0; k < x.n; k++) folge.push(karte.indexOf(x.ding)); });
        if (!api.trifft()) folge[0] = (folge[0] + 1) % karte.length;
        var j = 0;
        (function weiter() {
          if (phase !== "wahl") return;
          if (j < folge.length) { N.i = folge[j]; druecke(folge[j]); j++; api.warte(220, weiter); }
          else { N.i = karte.length + 1; api.warte(250, function () { druecke(karte.length + 1); }); }
        })();
      }

      api.taste(function (key, e) {
        if (weiterWarten) { if (key === " " && !e.repeat) weiterWarten(); return; }
        if (phase === "ablenkung") {
          if (key === "ArrowLeft") { ablenkung.i = Math.max(0, ablenkung.i - 1); api.ton("tick"); }
          else if (key === "ArrowRight") { ablenkung.i = Math.min(3, ablenkung.i + 1); api.ton("tick"); }
          else if (key === " " && !e.repeat) waehleTasse(ablenkung.i);
          return;
        }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) druecke(N.i); return; }
        N.bewege(key);
      });

      /* layout of the menu */
      var rows = Math.ceil(karte.length / sp), fw = sp === 3 ? 150 : sp === 4 ? 140 : sp === 5 ? 128 : 118, fh = rows > 2 ? 112 : 132;
      var gx = 400 - sp * fw / 2, gy = 130;
      function feld(i) { return { x: gx + (i % sp) * fw + 5, y: gy + Math.floor(i / sp) * (fh + 10), w: fw - 10, h: fh }; }
      var ky = gy + rows * (fh + 10) + 8;
      function knopfFeld(j) { return { x: 400 - 210 + j * 220, y: Math.min(ky, 528), w: 200, h: 54 }; }
      function tasse(i) { return { x: 130 + i * 140, y: 250, w: 120, h: 130 }; }

      api.tipp(function (x, y) {
        if (weiterWarten) { weiterWarten(); return; }
        if (phase === "ablenkung") { for (var t = 0; t < 4; t++) { var f0 = tasse(t); if (api.drin(x, y, f0.x, f0.y, f0.w, f0.h)) { ablenkung.i = t; waehleTasse(t); } } return; }
        if (phase !== "wahl") return;
        for (var i = 0; i < karte.length; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { N.i = i; druecke(i); return; } }
        for (var j = 0; j < KN.length; j++) { var k = knopfFeld(j); if (api.drin(x, y, k.x, k.y, k.w, k.h)) { N.i = karte.length + j; druecke(karte.length + j); return; } }
      });

      function dingKarte(d, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 14 });
        api.bildMalen(d.src, x + 8, y + 6, w - 16, h - 40);
        api.text(d.name, x + w / 2, y + h - 17, { size: passend(api, d.name, w - 12, 18) });
        if (o.n) {
          api.form("kreis", x + w - 16, y + 16, 19, "#F2B632", { dicke: 3 });
          api.text(o.n + "×", x + w - 16, y + 17, { size: 18, font: "display" });
        }
      }
      /* an order on a note: the guest and the things, with how many */
      function bestellZettel(b, g, x, y, w) {
        var h = 70 + Math.ceil(b.length / 2) * 104;
        api.karte(x, y, w, h, { fill: "#FFFDF5", radius: 18 });
        kopf(api, g.id, x + 44, y + 36, 62);
        api.text(g.name, x + 86, y + 36, { size: passend(api, g.name, w - 100, 22), align: "left" });
        b.forEach(function (it, i) {
          var cx = x + 14 + (i % 2) * ((w - 28) / 2), cy = y + 70 + Math.floor(i / 2) * 104, cw = (w - 28) / 2 - 8;
          dingKarte(it.ding, cx, cy, cw, 96, { n: it.n });
        });
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(CAFE, 0.62);
        if (phase === "zeigen") {
          var rest = Math.max(0, 1 - (now - ab) / zeigen);
          if (p.kunden === 1) bestellZettel(bestellungen[0], gaeste[0], 230, 70, 340);
          else { bestellZettel(bestellungen[0], gaeste[0], 50, 70, 340); bestellZettel(bestellungen[1], gaeste[1], 410, 70, 340); }
          /* a bar that shows how long the note stays (no numbers, no stress) */
          api.karte(250, 560, 300, 18, { fill: "#FFF6E1", schatten: false, radius: 9, dicke: 3 });
          if (rest > 0) { api.rund(252, 562, 296 * rest, 14, 7); ctx.fillStyle = "#F2B632"; ctx.fill(); }
          return;
        }
        if (phase === "ablenkung") {
          api.figur("golden-standard", 690, 590, 220, { pose: "auto" });
          api.text("Kurz dazwischen:", 400, 130, { size: 28, font: "display" });
          api.text("Welche Tasse ist anders?", 400, 175, { size: 24 });
          for (var t = 0; t < 4; t++) {
            var f0 = tasse(t), gewaehltT = ablenkung.fertig && ablenkung.i === t;
            api.karte(f0.x, f0.y, f0.w, f0.h, { fokus: !ablenkung.fertig && ablenkung.i === t, fill: gewaehltT ? (ablenkung.gut ? "#DFF2C8" : "#FFF0C2") : "#FFFFFF" });
            api.bildMalen(ablenkung.bilder[t], f0.x + 10, f0.y + 10, f0.w - 20, f0.h - 20);
          }
          return;
        }
        if (phase === "luecke") {
          api.figur("golden-standard", 400, 520, 300, { pose: "auto" });
          api.text(wer > 0 ? "Und jetzt der nächste Gast …" : "Zugedeckt! Was wurde bestellt?", 400, 120, { size: 28, font: "display" });
          return;
        }
        if (phase === "wahl") {
          var g = gaeste[wer];
          api.karte(40, 18, 720, 92, { fill: "#FFFDF5", radius: 18 });
          kopf(api, g.id, 98, 64, 70);
          api.bildMalen("images/knobel/dinge/tablett.webp", 640, 26, 108, 76);   // the serving tray
          if (gewaehlt.length) api.text(String(gewaehlt.length), 694, 64, { size: 30, font: "display" });
          api.text(p.kunden > 1 ? "Was hat " + g.name + " bestellt?" : "Was hat " + g.name + " bestellt?", 150, 52, { size: passend(api, "Was hat " + g.name + " bestellt?", 480, 26), align: "left" });
          api.text(gewaehlt.length ? "Auf dem Tablett: " + gewaehlt.length + (gewaehlt.length === 1 ? " Sache" : " Sachen") : "Das Tablett ist noch leer.", 150, 86, { size: 18, align: "left", farbe: "#6B4A3A", fett: false });
          for (var i = 0; i < karte.length; i++) { var f = feld(i); dingKarte(karte[i], f.x, f.y, f.w, f.h, { fokus: N.i === i, n: zahlVon(karte[i]) }); }
          KN.forEach(function (s, j) { var k = knopfFeld(j); api.knopf(k.x, k.y, k.w, k.h, s, { fokus: N.i === karte.length + j, fill: j === 1 ? "#F2B632" : undefined }); });
          return;
        }
        /* the solution: what was ordered and what was served */
        bestellungen.forEach(function (b, bi) {
          var x = p.kunden === 1 ? 140 : 30 + bi * 380, w = p.kunden === 1 ? 520 : 360, y = 30;
          api.karte(x, y, w, 120 + b.length * 58, { fill: "#FFFDF5", radius: 18 });
          kopf(api, gaeste[bi].id, x + 40, y + 36, 56);
          api.text(gaeste[bi].name, x + 78, y + 36, { size: 22, align: "left" });
          api.text("bestellt", x + w * 0.42, y + 82, { size: 18, farbe: "#6B4A3A" });
          api.text("serviert", x + w * 0.8, y + 82, { size: 18, farbe: "#6B4A3A" });
          b.forEach(function (it, j) {
            var yy = y + 108 + j * 58, serviert = (antworten[bi] || []).filter(function (d) { return d === it.ding; }).length;
            api.bildMalen(it.ding.src, x + 16, yy - 4, 52, 46);
            api.text(it.ding.name, x + 76, yy + 19, { size: passend(api, it.ding.name, w * 0.42 - 90, 18), align: "left" });
            api.text(it.n + "×", x + w * 0.42 + 30, yy + 19, { size: 22, font: "display" });
            api.form(serviert === it.n ? "stern" : "kreis", x + w * 0.8 - 34, yy + 19, 13, serviert === it.n ? "#F2B632" : "#FBE6AE", { dicke: 3 });
            api.text(serviert + "×", x + w * 0.8 + 6, yy + 19, { size: 22, font: "display" });
          });
        });
        /* the same «Weiter» as the engine's, while the game itself waits */
        if (weiterWarten) api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
      });

      api.sag(api.hilfe ? "Schau dir die Bestellung gut an: Was ist es, und wie viele?" : "Schau gut hin …");
      /* the note only starts to count once its pictures are there */
      api.mitBildern(KARTE.concat(GAST_KOEPFE), function () { ab = api.jetzt(); api.warte(zeigen, verdecken); });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var groesste = ganz.reduce(function (m, r) { return Math.max(m, r.info.sachen); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " Bestellungen ganz richtig serviert.",
                 "Zusammen " + stats.versuche.reduce(function (s, r) { return s + r.info.sachen; }, 0) + " Sachen bestellt."],
        bestes: groesste ? { wert: groesste, text: "Grösste Bestellung ganz richtig: " + groesste + " Sachen", hoeher: true } : null
      };
    }
  });
})();
