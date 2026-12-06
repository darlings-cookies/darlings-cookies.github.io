/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 12.2: «Blitzcode»
   Choc Noirs Geheimcode: Oben steht der Schlüssel, jedes Zeichen hat
   eine Zahl. Ein Zeichen erscheint, das Kind wählt seine Zahl auf dem
   Zahlenfeld (Pfeiltasten + Leertaste oder tippen). Eine Aufgabe = ein
   Code mit einer festen Anzahl Zeichen (12), nicht «so viele wie möglich».
   (Inspiriert von «symbol–digit substitution», kein Test.)
   Zeichen unterscheiden sich immer in der Form (api.form und gedrehte
   Formen); die Farbe hilft nur auf den unteren Stufen mit, oben haben
   alle Zeichen dieselbe Farbe.
   Falsch: Die richtige Zahl leuchtet im Schlüssel und auf dem Zahlenfeld
   auf, «Das ist die 4.», dann geht es weiter (ohne Zeitdruck: erst nach
   «Weiter»). Am Ende eines Codes mit Fehlern: alle kniffligen Zeichen mit
   ihrer Zahl, bis «Weiter».
   Oberste Stufen: «Geheimer Schlüssel». Zuerst ist der Schlüssel offen
   (Lernzeit, mit «Ich hab's» früher los), dann wird er umgedreht.
   «Schlüssel zeigen» (unter dem Zahlenfeld) deckt ihn 2 Sekunden auf:
   Das kostet nur diese Zeit (die Uhr läuft weiter), sonst nichts; die
   Ergebnisse zählen, wie oft man geschaut hat.
   Eine sanfte Uhr pro Zeichen erst auf höheren Stufen, nie mit «Üben ohne
   Zeitdruck»; läuft sie ab, wird die Zahl gezeigt (zählt als nicht richtig).
   Schwierigkeit (eine Änderung pro Stufe; beim Wechsel auf den geheimen
   Schlüssel wird wieder mit 5 Zeichen, Farben und ohne Uhr begonnen):
   Anzahl Zeichen im Schlüssel (6 → 9), Uhr, ähnliche Paare (Dreieck/
   umgedrehtes Dreieck, Kreuz/schräges Kreuz, Kreis/Ring, Herz/umgedrehtes
   Herz), alle in einer Farbe, geheimer Schlüssel.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var CHOC = "#3A1D12", PAPER = "#FFF6E1";
  var BUERO = "images/spiel/cn/ort-buero.webp", NOTIZ = "images/spiel/dv/cn-notiz.webp";
  var BASIS = ["kreis", "quadrat", "dreieck", "raute", "sechseck", "stern", "herz", "kreuz", "tropfen"];
  var PAARE = [["dreieck", "dreieck-unten"], ["kreuz", "kreuz-x"], ["kreis", "ring"], ["herz", "herz-unten"]];
  var FARBEN = ["#D94B3B", "#4A86C5", "#F2B632", "#5FA04A", "#9B6BC4", "#E8833A", "#3FB3B0", "#C45A8A", "#8A5A3A"];
  var EINFARBIG = "#5A6B8C";
  function sek(ms) { return (Math.round(ms / 100) / 10).toFixed(1).replace(".", ","); }

  /* the key for one code (pure: rnd 0..1): k glyphs, «paare» similar pairs among them, digits 1..k */
  function mische(rnd, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function schluessel(rnd, k, paare) {
    var wahl = [];
    mische(rnd, PAARE).slice(0, paare).forEach(function (pp) { wahl.push(pp[0], pp[1]); });
    mische(rnd, BASIS).forEach(function (g) { if (wahl.length < k && wahl.indexOf(g) === -1) wahl.push(g); });
    return mische(rnd, wahl);                     // position i = digit i + 1
  }
  /* the code: laenge glyph positions (0..k-1), spread evenly, never the same twice in a row */
  function code(rnd, k, laenge) {
    var zahl = [], out = [], i;
    for (i = 0; i < k; i++) zahl.push(0);
    for (i = 0; i < laenge; i++) {
      var min = Infinity, kand = [];
      for (var g = 0; g < k; g++) { if (g === out[i - 1]) continue; if (zahl[g] < min) { min = zahl[g]; kand = [g]; } else if (zahl[g] === min) kand.push(g); }
      var x = kand[Math.floor(rnd() * kand.length)]; out.push(x); zahl[x]++;
    }
    return out;
  }
  window.__blitzcode = { schluessel: schluessel, code: code, PAARE: PAARE, BASIS: BASIS };

  BC.spiel({
    id: "blitzcode",
    bilder: [BUERO, NOTIZ],
    fokus: "Schnell nachschauen und zuordnen",
    intro: ["«Geheime Nachricht. Verschlüsselt. Natürlich.»",
            "«Oben steht der Schlüssel: Jedes Zeichen hat eine Zahl. Du übersetzt. Schnell, aber genau.»"],
    anleitung: ["Schau das Zeichen an und such es oben im Schlüssel. Darunter steht seine Zahl.",
                "Wähle die Zahl: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ k: 6, paare: 0, farbig: true, zeit: 0, versteckt: false, laenge: 12 }, [
      { k: 7 }, { zeit: 6000 }, { paare: 1 }, { k: 8 }, { zeit: 4500 }, { farbig: false }, { paare: 2 }, { k: 9 },
      { zeit: 3500 }, { paare: 3 },
      { versteckt: true, k: 5, paare: 0, farbig: true, zeit: 0 },
      { k: 6 }, { zeit: 6000 }, { k: 7 }, { farbig: false }, { paare: 1 }, { k: 8 }, { zeit: 4500 }, { k: 9 }
    ]),
    runde: { aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var ctx = api.ctx, k = p.k;
      var selbst = !!(api.ohneZeit || api.hilfe);
      var uhr = p.zeit && !selbst ? p.zeit : 0;
      var laenge = api.hilfe ? 5 : p.laenge;
      var key = schluessel(api.rnd, k, p.paare);
      var farbe = {}; var fs = api.mischen(FARBEN);
      key.forEach(function (g, j) { farbe[g] = p.farbig ? fs[j] : EINFARBIG; });
      var folge = code(api.rnd, k, laenge);
      var pos = 0, phase = "start", ab = api.jetzt(), fokus = 0, zeigeFokus = false;
      var antworten = [], gewaehlt = -1, wartet = false, blitz = -1, blitzAb = 0;
      var peekBis = -1, peeks = 0, lernBis = 0, uhrTimer = null;

      /* ---------- layout ---------- */
      var KEY = { x: 20, y: 12, w: 760, h: 140 };
      function keyZelle(j) { var cw = (KEY.w - 20) / k; return { x: KEY.x + 10 + j * cw, y: KEY.y + 10, w: cw, h: KEY.h - 20 }; }
      var PAD = { x: 440, y: 196, w: 96, h: 76, gap: 12 };
      function padZelle(j) { return { x: PAD.x + (j % 3) * (PAD.w + PAD.gap), y: PAD.y + Math.floor(j / 3) * (PAD.h + PAD.gap), w: PAD.w, h: PAD.h }; }
      var reihen = Math.ceil(k / 3);
      var ZEIGE = { x: PAD.x, y: PAD.y + reihen * (PAD.h + PAD.gap) + 4, w: 3 * PAD.w + 2 * PAD.gap, h: 58 };
      var KARTE = { x: 60, y: 190, w: 320, h: 250 };
      var LOS = { x: PAD.x, y: 290, w: ZEIGE.w, h: 76 };

      function glyphe(g, x, y, r, o) {
        o = o || {};
        var c = o.farbe || farbe[g] || EINFARBIG, d = o.dicke || Math.max(3, r / 8);
        if (g === "dreieck-unten") api.form("dreieck", x, y, r, c, { dicke: d, drehen: Math.PI });
        else if (g === "herz-unten") api.form("herz", x, y, r, c, { dicke: d, drehen: Math.PI });
        else if (g === "kreuz-x") api.form("kreuz", x, y, r, c, { dicke: d, drehen: Math.PI / 4 });
        else if (g === "ring") { api.form("kreis", x, y, r, c, { dicke: d }); api.form("kreis", x, y, r * 0.45, o.grund || "#FFFFFF", { dicke: d }); }
        else api.form(g, x, y, r, c, { dicke: d });
      }
      function rueckseite(x, y, w, h) {
        api.karte(x, y, w, h, { fill: "#6B3A26", radius: 12 });
        api.text("?", x + w / 2, y + h / 2 + 2, { size: Math.min(w, h) * 0.5, font: "display", farbe: "#E9C79B" });
      }

      /* ---------- flow ---------- */
      function start() {
        if (p.versteckt) {
          phase = "lernen"; ab = api.jetzt();
          api.sag(api.hilfe ? "Präg dir den Schlüssel ein. Dann drehe ich ihn um." : "Präg dir den Schlüssel ein!");
          if (!selbst) { lernBis = api.jetzt() + 3000 + 1500 * k; api.warte(3000 + 1500 * k, function () { if (phase === "lernen") losGehts(); }); }
          if (api.auto) api.warte(900, function () { if (phase === "lernen") losGehts(); });
          return;
        }
        naechstes();
      }
      function losGehts() { api.ton("klick"); naechstes(); }
      function naechstes() {
        if (pos >= laenge) { ende(); return; }
        phase = "frage"; ab = api.jetzt(); gewaehlt = -1; wartet = false;
        api.tasten({ pfeile: "alle", leer: "Wählen" });
        if (api.hilfe && pos < 2) api.sag("Such dieses Zeichen oben im Schlüssel. Darunter steht seine Zahl: " + (folge[pos] + 1) + ". Wähle die " + (folge[pos] + 1) + "!");
        else if (api.hilfe) api.sag("Jetzt allein. Zeichen oben suchen, Zahl wählen.");
        else api.sag(p.versteckt ? "Welche Zahl hat das Zeichen? Vergessen? «Schlüssel zeigen»." : "Welche Zahl hat das Zeichen?");
        var meinPos = pos;
        if (uhr) uhrTimer = api.warte(uhr, function () { if (phase === "frage" && pos === meinPos) waehle(-1); });
        if (api.auto) api.warte(450, function () {
          if (phase !== "frage" || pos !== meinPos) return;
          var soll = folge[pos], j = api.trifft() ? soll : (soll + 1) % k;
          fokus = j; zeigeFokus = false; waehle(j);
        });
      }
      function waehle(j) {
        if (phase !== "frage") return;
        if (uhrTimer) { api.halt(uhrTimer); uhrTimer = null; }
        var soll = folge[pos], ms = api.jetzt() - ab;
        antworten.push({ g: key[soll], soll: soll, ist: j, ms: ms });
        gewaehlt = j;
        if (j === soll) {
          api.ton("pop"); blitz = j; blitzAb = api.jetzt(); phase = "gut";
          api.warte(260, function () { pos++; naechstes(); });
          return;
        }
        api.ton("sanft"); phase = "fb"; ab = api.jetzt();
        api.sag((j < 0 ? "Die Zeit ist um. " : "") + "Das Zeichen hat die Zahl " + (soll + 1) + "." + (selbst ? " Weiter: Leertaste." : ""));
        if (selbst) api.warte(600, function () { wartet = true; api.tasten({ pfeile: false, leer: "Weiter" }); if (api.auto) api.warte(600, fbWeiter); });
        else api.warte(1600, function () { if (phase === "fb") { pos++; naechstes(); } });
      }
      function fbWeiter() { if (!wartet || phase !== "fb") return; wartet = false; pos++; naechstes(); }
      function zeigen() {
        if (phase !== "frage" || !p.versteckt) return;
        peeks++; peekBis = api.jetzt() + 2000; api.ton("klick");
      }

      var erg = null;
      function ende() {
        phase = "ende";
        var ok = antworten.filter(function (a) { return a.ist === a.soll; }).length;
        var ms = antworten.reduce(function (s, a) { return s + (a.ist < 0 ? uhr : a.ms); }, 0) / antworten.length;
        var falsch = [];
        antworten.forEach(function (a) { if (a.ist !== a.soll && !falsch.some(function (f) { return f.g === a.g; })) falsch.push(a); });
        erg = { ok: ok, ms: ms, falsch: falsch };
        var fehler = laenge - ok;
        api.sag(fehler ? "Diese Zeichen waren knifflig. Schau sie dir noch einmal an." : ok + " von " + laenge + " Zeichen richtig übersetzt.");
        api.tasten({ pfeile: false, leer: "Weiter" });
        fertig({ richtig: fehler === 0, anteil: ok / laenge, wert: ok,
                 info: { ok: ok, n: laenge, ms: ms, k: k, versteckt: !!p.versteckt, peeks: peeks },
                 text: fehler === 0 ? "Code geknackt!" : ok + " von " + laenge + " richtig",
                 weiter: fehler ? true : undefined, pause: fehler ? 300 : 1800,
                 erklaerung: "Lass dir Zeit: zuerst das Zeichen genau anschauen, dann oben suchen, dann die Zahl wählen. Genau ist wichtiger als schnell." });
      }

      /* ---------- keys and taps ---------- */
      function bewege(key) {
        var alt = fokus, altZ = zeigeFokus;
        if (zeigeFokus) { if (key === "ArrowUp") { zeigeFokus = false; fokus = Math.min(k - 1, (reihen - 1) * 3 + (fokus % 3)); } }
        else if (key === "ArrowRight") fokus = Math.min(k - 1, fokus + 1);
        else if (key === "ArrowLeft") fokus = Math.max(0, fokus - 1);
        else if (key === "ArrowUp" && fokus - 3 >= 0) fokus -= 3;
        else if (key === "ArrowDown") { if (fokus + 3 < k) fokus += 3; else if (p.versteckt && Math.floor(fokus / 3) === reihen - 1) zeigeFokus = true; }
        if (alt !== fokus || altZ !== zeigeFokus) api.ton("tick");
      }
      api.taste(function (key, e) {
        if (e && e.repeat) return;
        if (phase === "lernen") { if (key === " ") losGehts(); return; }
        if (phase === "fb") { if (wartet && key === " ") fbWeiter(); return; }
        if (phase !== "frage") return;
        if (key === " ") { if (zeigeFokus) zeigen(); else waehle(fokus); return; }
        bewege(key);
      });
      api.tipp(function (x, y) {
        if (phase === "lernen") { if (api.drin(x, y, LOS.x, LOS.y, LOS.w, LOS.h)) losGehts(); return; }
        if (phase === "fb") { if (wartet) fbWeiter(); return; }
        if (phase !== "frage") return;
        for (var j = 0; j < k; j++) { var c = padZelle(j); if (api.drin(x, y, c.x, c.y, c.w, c.h)) { fokus = j; zeigeFokus = false; waehle(j); return; } }
        if (p.versteckt && api.drin(x, y, ZEIGE.x, ZEIGE.y, ZEIGE.w, ZEIGE.h)) { zeigeFokus = true; zeigen(); }
      });

      /* ---------- drawing ---------- */
      function schluesselMalen(now) {
        var offen = !p.versteckt || phase === "lernen" || phase === "ende" || now < peekBis;
        api.karte(KEY.x, KEY.y, KEY.w, KEY.h, { fill: "#E9D3B0", radius: 20 });
        var soll = pos < laenge ? folge[pos] : -1;
        for (var j = 0; j < k; j++) {
          var c = keyZelle(j), w = c.w - 10, x = c.x + 5;
          var zeigDiese = phase === "fb" && j === soll;
          var hilfePuls = api.hilfe && phase === "frage" && pos < 2 && j === soll;
          if (offen || zeigDiese) {
            api.karte(x, c.y, w, c.h, { fill: zeigDiese ? "#DFF2C8" : "#FFFFFF", radius: 12, dicke: 3, fokus: zeigDiese || hilfePuls });
            glyphe(key[j], x + w / 2, c.y + 38, Math.min(26, w * 0.3));
            ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 10, c.y + 72); ctx.lineTo(x + w - 10, c.y + 72); ctx.stroke(); ctx.restore();
            api.text(String(j + 1), x + w / 2, c.y + 96, { size: 28, font: "display" });
            if (zeigDiese) api.form("stern", x + w - 8, c.y + 8, 11, "#F2B632", { dicke: 3 });
          } else {
            rueckseite(x, c.y, w, 72);
            api.text(String(j + 1), x + w / 2, c.y + 96, { size: 28, font: "display" });
          }
        }
        if (p.versteckt && !offen && phase !== "fb") api.text("Geheimer Schlüssel", 400, KEY.y + KEY.h + 2, { size: 14, platte: true });
        if (p.versteckt && phase === "frage" && now < peekBis) api.text("Schlüssel offen", 400, KEY.y + KEY.h + 2, { size: 14, platte: "#FFE14A" });
      }
      function malen(ctx, now) {
        api.hintergrund(BUERO, 0.5);
        if (phase === "ende") { endeMalen(); return; }
        schluesselMalen(now);
        if (phase === "start") return;
        api.figur("choc-noir", 66, 598, 132, { src: NOTIZ });
        if (phase === "lernen") {
          api.karte(KARTE.x, KARTE.y, KARTE.w, KARTE.h, { fill: PAPER, radius: 22 });
          api.text("Präg dir den Schlüssel ein!", KARTE.x + KARTE.w / 2, KARTE.y + 70, { size: 26, font: "display", max: KARTE.w - 30 });
          api.text("Gleich wird er umgedreht.", KARTE.x + KARTE.w / 2, KARTE.y + 150, { size: 18, max: KARTE.w - 30 });
          if (lernBis) {
            var rest = Math.max(0, (lernBis - now) / (3000 + 1500 * k));
            ctx.fillStyle = CHOC; api.rund(KARTE.x + 30, KARTE.y + 196, KARTE.w - 60, 18, 9); ctx.fill();
            ctx.fillStyle = "#F2B632"; api.rund(KARTE.x + 32, KARTE.y + 198, (KARTE.w - 64) * rest, 14, 7); ctx.fill();
          }
          api.knopf(LOS.x, LOS.y, LOS.w, LOS.h, "Ich hab's ▶", { fokus: true, size: 28, fill: "#FFE14A" });
          api.text("Leertaste", LOS.x + LOS.w / 2, LOS.y + LOS.h + 22, { size: 14, fett: false });
          return;
        }
        var soll = pos < laenge ? folge[pos] : 0, g = key[soll];
        api.text("Zeichen " + Math.min(laenge, pos + 1) + " von " + laenge, KARTE.x, 172, { size: 16, align: "left", platte: true });
        var fill = phase === "fb" ? "#FFF0C2" : phase === "gut" ? "#DFF2C8" : "#FFFFFF";
        api.karte(KARTE.x, KARTE.y, KARTE.w, KARTE.h, { fill: fill, radius: 22 });
        var pop = api.ruhig || phase !== "frage" ? 1 : Math.min(1, (now - ab) / 150);
        glyphe(g, KARTE.x + KARTE.w / 2, KARTE.y + 105, 72 * (0.85 + 0.15 * pop), { grund: fill, dicke: 6 });
        if (phase === "fb") {
          api.text((gewaehlt < 0 ? "Zeit um! " : "") + "Das ist die " + (soll + 1) + ".", KARTE.x + KARTE.w / 2, KARTE.y + 212, { size: 26, font: "display", max: KARTE.w - 20 });
        } else api.text("Welche Zahl?", KARTE.x + KARTE.w / 2, KARTE.y + 212, { size: 24, font: "display" });
        if (uhr && phase === "frage") {
          var r2 = Math.max(0, 1 - (now - ab) / uhr);
          ctx.fillStyle = CHOC; api.rund(KARTE.x + 30, KARTE.y + KARTE.h + 12, KARTE.w - 60, 16, 8); ctx.fill();
          ctx.fillStyle = "#F2B632"; api.rund(KARTE.x + 32, KARTE.y + KARTE.h + 14, (KARTE.w - 64) * r2, 12, 6); ctx.fill();
        }
        /* the number pad */
        for (var j = 0; j < k; j++) {
          var c = padZelle(j), f2 = "#FFFFFF";
          if (phase === "fb" && j === soll) f2 = "#DFF2C8";
          else if (phase === "fb" && j === gewaehlt) f2 = "#FFF0C2";
          else if (j === blitz && now - blitzAb < 260) f2 = "#DFF2C8";
          var fok = phase === "frage" && !zeigeFokus && fokus === j;
          api.karte(c.x, c.y, c.w, c.h, { fill: fok ? "#FFE14A" : f2, fokus: fok, radius: 16 });
          api.text(String(j + 1), c.x + c.w / 2, c.y + c.h / 2 + 2, { size: 40, font: "display" });
          if (phase === "fb" && j === soll) api.form("stern", c.x + c.w - 10, c.y + 10, 12, "#F2B632", { dicke: 3 });
          if (phase === "fb" && j === gewaehlt) api.form("kreis", c.x + c.w - 10, c.y + 10, 10, "#FBE6AE", { dicke: 3 });
        }
        if (p.versteckt) {
          var zf = phase === "frage" && zeigeFokus;
          api.knopf(ZEIGE.x, ZEIGE.y, ZEIGE.w, ZEIGE.h, "Schlüssel zeigen", { fokus: zf, size: 22 });
        }
        if (phase === "fb" && wartet) api.knopf(PAD.x + 6, 534, 300, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
      }
      function endeMalen() {
        var fehler = laenge - erg.ok;
        schluesselMalen(0);
        if (!fehler) {
          api.karte(170, 200, 460, 170, { fill: "#DFF2C8", radius: 24 });
          api.text("Code geknackt!", 400, 245, { size: 34, font: "display" });
          api.text(erg.ok + " von " + laenge + " Zeichen richtig", 400, 295, { size: 22 });
          api.text(sek(erg.ms) + " Sekunden pro Zeichen", 400, 335, { size: 20 });
          api.figur("choc-noir", 400, 598, 190, { src: api.pose("jubelt") });
          return;
        }
        api.karte(40, 176, 720, 340, { fill: PAPER, radius: 24 });
        api.text("Diese Zeichen waren knifflig:", 400, 206, { size: 24, font: "display" });
        var n = erg.falsch.length, cw = Math.min(150, 680 / n), x0 = 400 - n * cw / 2;
        erg.falsch.forEach(function (a, j) {
          var x = x0 + j * cw + 6, w = cw - 12;
          api.karte(x, 236, w, 180, { fill: "#FFFFFF", radius: 16 });
          glyphe(a.g, x + w / 2, 290, Math.min(36, w * 0.3));
          api.text("= " + (a.soll + 1), x + w / 2, 360, { size: 34, font: "display" });
          api.text(a.ist < 0 ? "Zeit um" : "du: " + (a.ist + 1), x + w / 2, 398, { size: 15, fett: false });
        });
        api.text(erg.ok + " von " + laenge + " richtig · " + sek(erg.ms) + " Sekunden pro Zeichen" + (peeks ? " · Schlüssel angeschaut: " + peeks + "-mal" : ""), 400, 460, { size: 17, max: 680 });
      }
      api.zeichne(malen);
      api.mitBildern([BUERO, NOTIZ], function () { api.warte(api.hilfe ? 400 : 500, start); });
      api.sag(api.hilfe ? "Das ist Choc Noirs Geheimcode. Oben steht der Schlüssel." : "Ein neuer Code kommt …");
    },

    auswertung: function (stats) {
      var ok = 0, n = 0, ms = 0, peeks = 0, best = 0;
      stats.versuche.forEach(function (r) {
        var x = r.info || {}; ok += x.ok || 0; n += x.n || 0; ms += (x.ms || 0) * (x.n || 0); peeks += x.peeks || 0;
        if (r.richtig && x.ms && (!best || x.ms < best)) best = x.ms;
      });
      var zeilen = [ok + " von " + n + " Zeichen richtig übersetzt."];
      if (n) zeilen.push("Im Schnitt " + sek(ms / n) + " Sekunden pro Zeichen.");
      if (peeks) zeilen.push("Geheimen Schlüssel angeschaut: " + peeks + "-mal.");
      return { zeilen: zeilen, bestes: best ? { wert: Math.round(best / 100) / 10, text: "Schnellster fehlerfreier Code: " + sek(best) + " Sekunden pro Zeichen", hoeher: false } : null };
    }
  });
})();
