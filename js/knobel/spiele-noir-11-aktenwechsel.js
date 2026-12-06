/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 11: «Aktenwechsel»
   Beweiskarten kommen nacheinander. Sie zeigen Zeichen in einer Farbe,
   einer Form und einer Anzahl. Das Schild oben sagt, wonach sortiert
   wird: nach Farbe, Form oder Anzahl. Drei Ordner (Pfeil links, unten,
   rechts oder tippen). Mitten in der Runde wechselt die Regel.
   Inspiriert von «task switching», kein Test. Farben haben immer auch
   ein eigenes Muster (rot = Punkte, blau = Streifen, gelb = Zickzack),
   damit niemand nur auf die Farbe angewiesen ist.
   Schwierigkeit (eine Änderung pro Stufe): Wechsel nach weniger Karten,
   mehr Karten mit Widerspruch, die Anzahl kommt dazu, unvorhersehbare
   Wechsel, das Schild wird kleiner (bleibt aber immer sichtbar).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var FARBEN = [{ c: "#D94B3B", name: "rot", muster: "punkte" }, { c: "#4A86C8", name: "blau", muster: "streifen" }, { c: "#F2B632", name: "gelb", muster: "zickzack" }];
  var FORMEN = [{ f: "kreis", name: "Kreis", mehr: "Kreise" }, { f: "dreieck", name: "Dreieck", mehr: "Dreiecke" }, { f: "stern", name: "Stern", mehr: "Sterne" }];
  var REGELN = { farbe: "Farbe", form: "Form", anzahl: "Anzahl" };
  var BUERO = "images/spiel/cn/ort-buero.webp";
  var ORDNER = [{ x: 60 }, { x: 300 }, { x: 540 }];

  BC.spiel({
    id: "aktenwechsel",
    fokus: "Umdenken, wenn die Regel wechselt",
    intro: ["«Akten sortieren. Klingt langweilig. Ist es auch. Ausser, die Regel ändert sich ständig.»",
            "«Schau aufs Schild: Es sagt dir, wonach du sortierst. Und wenn es wechselt … wechselst du mit.»"],
    anleitung: ["Schau aufs Schild: Farbe, Form oder Anzahl?", "Leg die Karte in den passenden Ordner: Pfeil links, unten oder rechts. Oder tippen."],
    stufen: BC.leiter({ dims: 2, wechsel: 6, konflikt: 0.5, zufall: 0, klein: 0 }, [
      { wechsel: 5 }, { konflikt: 0.7 }, { dims: 3 }, { wechsel: 4 }, { konflikt: 0.85 }, { zufall: 1 },
      { wechsel: 3 }, { klein: 1 }, { konflikt: 1 }, { wechsel: 2 }
    ]),
    runde: { versuche: 4 },          // four piles of cards
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: false },

    versuch: function (api, p, fertig) {
      var n = api.hilfe ? 6 : api.ueben ? 8 : 12;
      var regeln = p.dims >= 3 ? ["farbe", "form", "anzahl"] : ["farbe", "form"];
      if (api.hilfe) regeln = ["farbe", "form"];
      /* the cards and the rule for each card */
      var folge = [], regel = api.wahl(regeln), bisWechsel = api.hilfe ? 3 : naechsterWechsel(), i;
      function naechsterWechsel() { return p.zufall ? api.zahl(Math.max(2, p.wechsel - 1), p.wechsel + 2) : p.wechsel; }
      for (i = 0; i < n; i++) {
        var wechselt = false;
        if (i > 0 && bisWechsel <= 0) { regel = api.wahl(regeln.filter(function (x) { return x !== regel; })); bisWechsel = naechsterWechsel(); wechselt = true; }
        bisWechsel--;
        var karte;
        if (api.rnd() < p.konflikt) {
          do { karte = { farbe: api.zahl(0, 2), form: api.zahl(0, 2), anzahl: p.dims >= 3 ? api.zahl(0, 2) : 0 }; }
          while (regeln.every(function (d) { return karte[d] === karte[regeln[0]]; }));
        } else { var v = api.zahl(0, 2); karte = { farbe: v, form: v, anzahl: p.dims >= 3 ? v : 0 }; }
        if (p.dims < 3) karte.anzahl = 0;
        karte.regel = regel; karte.wechsel = wechselt;
        folge.push(karte);
      }
      var k = 0, phase = "karte", flug = null, meldung = "", meldungAb = 0, wechselAb = -9999;
      var stats = { richtig: 0, n: n, nachWechsel: 0, wechsel: 0 };
      var r = { i: 1 };

      function ordnerFuer(c) { return c[c.regel]; }
      function lege(o) {
        if (phase !== "karte") return;
        var c = folge[k], soll = ordnerFuer(c), ok = o === soll;
        if (ok) { stats.richtig++; if (c.wechsel) stats.nachWechsel++; api.ton("tick"); meldung = ""; }
        else {
          api.ton("sanft");
          meldung = "Nach " + REGELN[c.regel] + ": " + wort(c) + " → Ordner " + (soll + 1);
          meldungAb = api.jetzt();
        }
        if (c.wechsel) stats.wechsel++;
        phase = "flug"; flug = { von: api.jetzt(), nach: soll, ok: ok };
        if (ok) { api.warte(380, weiter); return; }
        /* a slip: the card flies into the right folder and the reason stays until the child goes on
           (space or a tap), so a child who needs time to read it gets that time */
        api.warte(650, function () {
          if (phase !== "flug") return;
          phase = "erkl"; api.tasten({ pfeile: false, leer: "Weiter" });
          if (api.auto) api.warte(600, erklWeiter);
        });
      }
      function erklWeiter() {
        if (phase !== "erkl") return;
        meldung = ""; api.tasten({ pfeile: "alle", leer: false });
        weiter();
      }
      function wort(c) {
        if (c.regel === "farbe") return FARBEN[c.farbe].name;
        if (c.regel === "form") return (c.anzahl ? FORMEN[c.form].mehr : FORMEN[c.form].name);
        return (c.anzahl + 1) + " Zeichen";
      }
      function weiter() {
        k++; flug = null;
        if (k >= n) { phase = "ende"; ende(); return; }
        phase = "karte";
        if (folge[k].wechsel) { wechselAb = api.jetzt(); api.ton("pop"); api.sag("Neue Regel: Jetzt nach " + REGELN[folge[k].regel] + "!"); }
        if (api.auto) autoLeg();
      }
      function ende() {
        fertig({
          richtig: stats.richtig === n, anteil: stats.richtig / n, info: stats,
          loesung: false,            // every slip already showed the right folder and waited for the child
          text: stats.richtig + " von " + n + " richtig sortiert!",
          erklaerung: stats.richtig / n >= 0.65 ? "" : "Schau vor jeder Karte kurz aufs Schild. Es sagt, ob Farbe, Form oder Anzahl zählt. Wechselt das Schild, gilt sofort die neue Regel."
        });
      }
      function autoLeg() { api.warte(420, function () { if (phase !== "karte") return; var soll = ordnerFuer(folge[k]); lege(api.trifft() ? soll : (soll + 1) % 3); }); }

      api.taste(function (key, e) {
        if (e.repeat) return;
        if (phase === "erkl") { if (key === " ") erklWeiter(); return; }
        if (key === "ArrowLeft") lege(0); else if (key === "ArrowDown") lege(1); else if (key === "ArrowRight") lege(2);
      });
      api.tipp(function (x, y) { if (phase === "erkl") { erklWeiter(); return; } for (var o = 0; o < 3; o++) if (api.drin(x, y, ORDNER[o].x, 380, 200, 200)) { lege(o); return; } });

      /* drawing */
      function zeichen(c, cx, cy, s) {
        var anzahl = c.anzahl + 1, abst = s * 1.08;
        for (var j = 0; j < anzahl; j++) api.form(FORMEN[c.form].f, cx + (j - (anzahl - 1) / 2) * abst, cy, s * 0.5, FARBEN[c.farbe].c, { dicke: 3 });
      }
      function muster(f, x, y, w, h) {
        var ctx = api.ctx; ctx.save(); api.rund(x, y, w, h, 8); ctx.clip();
        ctx.fillStyle = f.c; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
        var i2;
        if (f.muster === "punkte") for (i2 = x + 8; i2 < x + w; i2 += 16) for (var j2 = y + 7; j2 < y + h; j2 += 12) { ctx.beginPath(); ctx.arc(i2, j2, 2.6, 0, Math.PI * 2); ctx.fill(); }
        else if (f.muster === "streifen") for (i2 = x - h; i2 < x + w; i2 += 14) { ctx.beginPath(); ctx.moveTo(i2, y + h); ctx.lineTo(i2 + h, y); ctx.stroke(); }
        else { ctx.beginPath(); for (i2 = x; i2 <= x + w; i2 += 10) ctx.lineTo(i2, y + h / 2 + ((i2 - x) / 10 % 2 ? -5 : 5)); ctx.stroke(); }
        ctx.restore();
      }
      function karteMalen(c, x, y, w, h, o) {
        api.karte(x, y, w, h, { fill: "#FFFFFF", radius: 14, fokus: o && o.fokus });
        muster(FARBEN[c.farbe], x + 10, y + 10, w - 20, 18);
        zeichen(c, x + w / 2, y + h / 2 + 12, Math.min(52, (w - 24) / 3.4));
      }
      function schild(cx, cy, s, regelId, blink) {
        var w = 300 * s, h = 92 * s;
        api.karte(cx - w / 2, cy - h / 2, w, h, { fill: blink ? "#FFE14A" : "#FFF6E1", radius: 18 * s });
        api.text("Sortiere nach", cx - w * 0.17, cy - h * 0.2, { size: 17 * s });
        api.text(REGELN[regelId], cx - w * 0.17, cy + h * 0.18, { size: 30 * s, font: "display" });
        var ix = cx + w * 0.3, iy = cy;
        if (regelId === "farbe") { muster(FARBEN[0], ix - 34 * s, iy - 22 * s, 20 * s, 44 * s); muster(FARBEN[1], ix - 10 * s, iy - 22 * s, 20 * s, 44 * s); muster(FARBEN[2], ix + 14 * s, iy - 22 * s, 20 * s, 44 * s); }
        else if (regelId === "form") { api.form("kreis", ix - 30 * s, iy, 12 * s, "#FFFFFF", { dicke: 3 }); api.form("dreieck", ix, iy, 12 * s, "#FFFFFF", { dicke: 3 }); api.form("stern", ix + 30 * s, iy, 13 * s, "#FFFFFF", { dicke: 3 }); }
        else { api.text("1 2 3", ix, iy, { size: 26 * s, font: "display" }); }
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(BUERO, 0.55);
        var c = folge[Math.min(k, n - 1)];
        var blink = now - wechselAb < 1600 && !api.ruhig ? Math.floor((now - wechselAb) / 200) % 2 === 0 : now - wechselAb < 1600;
        if (p.klein && !api.hilfe) schild(120, 56, 0.62, c.regel, blink); else schild(400, 70, 1, c.regel, blink);
        if (now - wechselAb < 1600) { api.karte(470, 30, 300, 50, { fill: "#FFF0C2", radius: 25 }); api.text("Neue Regel!", 620, 56, { size: 24, font: "display" }); }
        api.text("Karte " + Math.min(n, k + 1) + " von " + n, 700, p.klein && !api.hilfe ? 56 : 150, { size: 16, platte: true });
        /* the folders with their example cards */
        for (var o = 0; o < 3; o++) {
          var ox = ORDNER[o].x, oy = 380;
          /* painted folders: open while a card flies into it */
          var offenJetzt = flug && flug.nach === o;
          if (!api.bildMalen("images/knobel/dinge/ordner-" + (offenJetzt ? "offen" : "zu") + ".webp", ox - 8, oy + 24, 216, 182)) api.karte(ox, oy + 40, 200, 160, { fill: "#C98A4B", radius: 14 });
          var proto = { farbe: o, form: o, anzahl: p.dims >= 3 && !api.hilfe ? o : 0 };
          karteMalen(proto, ox + 20, oy, 160, 110);
          api.karte(ox + 30, oy + 134, 140, 34, { fill: "#FFF6E1", radius: 14, dicke: 3, schatten: false });
          api.text("Ordner " + (o + 1) + "  " + ["←", "↓", "→"][o], ox + 100, oy + 152, { size: 18 });
        }
        /* the card to sort, or flying */
        if (phase === "karte" || phase === "flug" || phase === "erkl") {
          var x = 320, y = 180, w = 160, h = 130;
          if (flug) { var t = api.ruhig ? 1 : Math.min(1, (now - flug.von) / 300); x = x + (ORDNER[flug.nach].x + 20 - x) * t; y = y + (380 - y) * t; }
          karteMalen(c, x, y, w, h);
        }
        if (api.hilfe && phase === "karte") {
          var tipp = "Diese Karte: " + FARBEN[c.farbe].name + ", " + FORMEN[c.form].name + ". Nach " + REGELN[c.regel] + " gehört sie in Ordner " + (ordnerFuer(c) + 1) + ".";
          api.text(tipp, 400, 340, { size: 18, max: 700 });
        }
        if (meldung && (phase === "flug" || phase === "erkl")) {
          api.karte(150, 304, 500, phase === "erkl" ? 72 : 52, { fill: "#FFF0C2", radius: 26 }); api.text(meldung, 400, 330, { size: 18, max: 480 });
          if (phase === "erkl") api.text("Weiter: Leertaste oder tippen", 400, 360, { size: 14, farbe: "#7A5A48" });
        }
      });
      api.sag(api.hilfe ? "Das Schild sagt: Sortiere nach " + REGELN[folge[0].regel] + ". Pfeil links, unten oder rechts." : "Sortiere nach " + REGELN[folge[0].regel] + "!");
      if (api.auto) autoLeg();
    },

    auswertung: function (stats) {
      var s = { richtig: 0, n: 0, nachWechsel: 0, wechsel: 0 };
      stats.versuche.forEach(function (r) { Object.keys(s).forEach(function (k) { s[k] += r.info[k] || 0; }); });
      return {
        zeilen: [s.richtig + " von " + s.n + " Karten richtig sortiert.", s.wechsel ? "Gleich nach einem Regelwechsel: " + s.nachWechsel + " von " + s.wechsel + " richtig." : ""].filter(Boolean),
        bestes: s.n ? { wert: Math.round(s.richtig / s.n * 100), text: s.richtig + " von " + s.n + " Karten richtig sortiert", hoeher: true } : null
      };
    }
  });
})();
