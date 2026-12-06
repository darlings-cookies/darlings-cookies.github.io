/* =====================================================================
   Schulzimmer · Deutsch · Spiel 39: «Satz-Detektiv»
   Ein kurzer Satz. Der Auftrag: «Finde alle Verben» (oder Nomen,
   Adjektive). Das Kind tippt die Wörter an (gewählt = dicker Rand und
   ein Stern, keine Farbe), dann «Prüfen». Erst dann bekommen die richtigen
   Wörter die Farbe ihrer Wortart (Nomen braun, Verb blau, Adjektiv gelb).
   Keine Zeichen (Hut, Beine, Pinsel). Auf höheren Stufen werden im selben Satz
   nacheinander zwei oder alle drei Wortarten gesucht, und die Sätze
   werden länger.
   Begleiter, Fürwörter, Vorwörter, Bindewörter, «sehr», «heute» …
   sind «andere Wörter» und zählen nicht. Sätze mit trennbaren Verben
   («steht … auf») und Adjektiven, die wie «schnell» beim Verb stehen,
   kommen absichtlich nicht vor. Hilfsverben (ist, hat, sind) sind Verben.
   Schwierigkeit (eine Änderung pro Stufe): welche Wortarten, wie viele
   Durchgänge pro Satz, Satzlänge.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KD = window.KnobelDeutsch;
  if (!BC || !KD) return;
  var AR = KD.ARTEN;

  /* Tags: /N Nomen, /V Verb, /A Adjektiv; ohne Tag = anderes Wort. Satzzeichen hängen am Wort. */
  var SAETZE = {
    1: [
      "Der Hund/N bellt/V.", "Die Katze/N schläft/V.", "Die Sonne/N ist/V warm/A.", "Lina/N malt/V ein Bild/N.",
      "Der Ball/N ist/V rot/A.", "Tim/N trinkt/V Milch/N.", "Das Velo/N ist/V neu/A.", "Wir singen/V ein Lied/N.",
      "Der kleine/A Vogel/N pfeift/V.", "Die Kinder/N lachen/V.", "Mama/N kocht/V Suppe/N.", "Das Wasser/N ist/V kalt/A.",
      "Ich lese/V ein Buch/N.", "Der Zug/N kommt/V.", "Die Blume/N ist/V gelb/A.", "Opa/N backt/V Brot/N.",
      "Der Schnee/N ist/V weiss/A.", "Du hast/V einen Hund/N.", "Die Maus/N frisst/V Käse/N.", "Der Tee/N ist/V heiss/A.",
      "Wir spielen/V Fussball/N.", "Das Pferd/N ist/V stark/A.", "Die Lehrerin/N schreibt/V.", "Mein Zimmer/N ist/V klein/A.",
      "Der Fisch/N schwimmt/V.", "Die alte/A Uhr/N tickt/V.", "Ben/N isst/V einen Apfel/N.", "Das Baby/N weint/V.",
      "Der Himmel/N ist/V blau/A.", "Die Ente/N watschelt/V.", "Ich baue/V eine Burg/N.", "Der Kuchen/N ist/V süss/A.",
      "Die Kuh/N gibt/V Milch/N.", "Sara/N hat/V Hunger/N.", "Der lustige/A Clown/N tanzt/V.", "Das Heft/N ist/V voll/A.",
      "Wir besuchen/V den Zoo/N.", "Die grüne/A Raupe/N frisst/V.", "Der Regen/N ist/V nass/A.", "Papa/N liest/V die Zeitung/N."
    ],
    2: [
      "Die kleine/A Katze/N spielt/V mit dem Wollknäuel/N.", "Am Morgen/N trinke/V ich warmen/A Kakao/N.",
      "Der grosse/A Hund/N rennt/V über die Wiese/N.", "Lena/N packt/V ihre Schultasche/N für die Schule/N.",
      "Im Garten/N wachsen/V rote/A Tomaten/N.", "Der Bäcker/N backt/V frische/A Gipfeli/N.",
      "Die Kinder/N bauen/V einen grossen/A Schneemann/N.", "Mein Bruder/N fährt/V mit dem Velo/N zur Schule/N.",
      "Der Vogel/N sitzt/V auf dem hohen/A Baum/N.", "Wir essen/V zum Znüni/N einen Apfel/N.",
      "Die müde/A Lehrerin/N trinkt/V einen Tee/N.", "Der Igel/N sucht/V Futter/N im Laub/N.",
      "Das neue/A Buch/N liegt/V auf dem Tisch/N.", "Oma/N strickt/V eine warme/A Mütze/N.",
      "In der Pause/N spielen/V wir mit dem Ball/N.", "Der Bus/N hält/V vor dem Schulhaus/N.",
      "Die bunten/A Blätter/N fallen/V vom Baum/N.", "Tom/N zeichnet/V ein lustiges/A Bild/N.",
      "Die Sonne/N scheint/V auf den kalten/A See/N.", "Der Koch/N rührt/V die heisse/A Suppe/N.",
      "Wir wandern/V auf einen hohen/A Berg/N.", "Die Biene/N fliegt/V zur gelben/A Blume/N.",
      "Mia/N findet/V einen schönen/A Stein/N.", "Der Hase/N hoppelt/V über das nasse/A Gras/N.",
      "Am Abend/N lese/V ich eine spannende/A Geschichte/N.", "Die Feuerwehr/N löscht/V das Feuer/N.",
      "Unser Lehrer/N erzählt/V eine Geschichte/N.", "Der dicke/A Kater/N schläft/V auf dem Sofa/N.",
      "Die Klasse/N singt/V ein fröhliches/A Lied/N.", "Ich trage/V heute meine blaue/A Jacke/N.",
      "Das Eichhörnchen/N versteckt/V Samen/N für den Winter/N.", "Der Wind/N ist/V heute sehr stark/A.",
      "Meine Schwester/N hat/V lange/A Haare/N.", "Die Kuh/N steht/V auf der grünen/A Weide/N.",
      "Wir kaufen/V Brot/N und Käse/N.", "Das kleine/A Kind/N lacht/V über den Clown/N.",
      "Der Pilot/N fliegt/V das grosse/A Flugzeug/N.", "Die Schnecke/N ist/V langsam/A und leise/A.",
      "Nach der Schule/N mache/V ich meine Aufgaben/N.", "Der Postbote/N bringt/V einen dicken/A Brief/N.",
      "Die Ente/N schwimmt/V im kalten/A Teich/N.", "Wir feiern/V den Geburtstag/N von Nina/N.",
      "Der Bauer/N füttert/V die hungrigen/A Schweine/N.", "Im Winter/N ist/V es draussen kalt/A."
    ],
    3: [
      "Die mutige/A Feuerwehrfrau/N klettert/V auf die hohe/A Leiter/N.",
      "Am Wochenende/N fahren/V wir mit dem Zug/N in die Berge/N.",
      "Der freundliche/A Bäcker/N schenkt/V dem kleinen/A Mädchen/N ein Gipfeli/N.",
      "Weil es regnet/V, spielen/V die Kinder/N in der Turnhalle/N.",
      "Lea/N und Noah/N bauen/V im Wald/N eine kleine/A Hütte/N.",
      "Der schlaue/A Fuchs/N schleicht/V um den alten/A Hühnerstall/N.",
      "Im Herbst/N sammeln/V wir bunte/A Blätter/N und malen/V damit ein Bild/N.",
      "Die Katze/N ist/V müde/A und legt/V sich auf das warme/A Kissen/N.",
      "Unsere Lehrerin/N erzählt/V uns jeden Tag/N eine spannende/A Geschichte/N.",
      "Der Zug/N ist/V voll/A, darum nehmen/V wir den Bus/N.",
      "Nach dem Regen/N springen/V die Kinder/N in die grossen/A Pfützen/N.",
      "Mein Opa/N erzählt/V gern lustige/A Geschichten/N aus seiner Kindheit/N.",
      "Die hungrige/A Raupe/N frisst/V ein grosses/A Loch/N in das Blatt/N.",
      "Am Sporttag/N rennen/V alle Kinder/N um die Wette/N.",
      "Der kleine/A Hund/N bellt/V, wenn jemand an der Tür/N klingelt/V.",
      "Im Sommer/N baden/V wir in der Badi/N und essen/V eine kühle/A Melone/N.",
      "Die alte/A Brücke/N ist/V schmal/A, aber sie ist/V sehr stabil/A.",
      "Die Tänzerin/N tanzt/V auf der hellen/A Bühne/N.",
      "Der Igel/N versteckt/V sich, weil er Angst/N hat/V.",
      "Wir pflanzen/V im Frühling/N kleine/A Samen/N in unseren Garten/N.",
      "Die Kinder/N sind/V aufgeregt/A, denn morgen beginnt/V die Schulreise/N.",
      "Der grüne/A Frosch/N sitzt/V auf einem grossen/A Seerosenblatt/N.",
      "Im dunklen/A Wald/N hört/V man eine Eule/N rufen/V.",
      "Meine Freundin/N und ich teilen/V unser Znüni/N in der Pause/N.",
      "Der Wind/N weht/V die trockenen/A Blätter/N über den Platz/N.",
      "Am Abend/N leuchten/V die Sterne/N am klaren/A Himmel/N.",
      "Der Bäcker/N beginnt/V seine Arbeit/N mitten in der Nacht/N.",
      "Die Schüler/N schreiben/V einen langen/A Brief/N an ihre Partnerklasse/N.",
      "Das kleine/A Kätzchen/N trinkt/V Milch/N aus einer flachen/A Schale/N.",
      "Wenn es schneit/V, bauen/V wir einen dicken/A Schneemann/N.",
      "Der Fischer/N fährt/V mit seinem Boot/N auf den ruhigen/A See/N.",
      "Lukas/N hat/V Durst/N und trinkt/V ein grosses/A Glas/N Wasser/N.",
      "Die fleissigen/A Bienen/N fliegen/V von Blüte/N zu Blüte/N.",
      "In der Bibliothek/N ist/V es still/A, und alle lesen/V.",
      "Der Clown/N trägt/V eine rote/A Nase/N und riesige/A Schuhe/N."
    ]
  };
  /* parse: [{ w (as shown, with punctuation), kern (the word), t: "N"|"V"|"A"|"" }] */
  function zerlege(s) {
    return s.split(" ").map(function (tok) {
      var m = /^([^/.,!?]+)(?:\/([NVA]))?([.,!?]*)$/.exec(tok);
      if (!m) return { w: tok, kern: tok, t: "" };
      return { w: m[1] + m[3], kern: m[1], t: m[2] || "" };
    });
  }
  var ALLE = { 1: [], 2: [], 3: [] };
  [1, 2, 3].forEach(function (st) { SAETZE[st].forEach(function (s) { ALLE[st].push({ roh: s, worte: zerlege(s) }); }); });
  /* the hint in the plural, for «Finde alle …» */
  var MERK = { N: "Nomen schreibt man gross. Davor passt der, die, das oder ein, eine.", V: "Verben sagen, was jemand tut oder was geschieht.", A: "Adjektive sagen, wie etwas ist." };
  function hat(satz, t) { return satz.worte.some(function (x) { return x.t === t; }); }
  var zuletzt = [];

  BC.spiel({
    id: "satzdetektiv",
    fokus: "Wortarten im Satz finden",
    intro: ["Achtung, Detektivinnen und Detektive! In jedem Satz verstecken sich Nomen, Verben und Adjektive.",
            "Der Auftrag sagt dir, was du suchst. Tipp alle passenden Wörter an, dann «Prüfen»."],
    anleitung: ["Lies den Auftrag: Welche Wortart suchst du?", "Wähl die Wörter mit Pfeiltasten und Leertaste oder tipp sie an. Dann «Prüfen»."],
    bilder: [KD.RAUM],
    stufen: BC.leiter({ typen: "N", arten: 1, satz: 1 }, [
      { typen: "NV" }, { typen: "NVA" }, { satz: 2 }, { arten: 2 }, { satz: 3 }, { arten: 3 }
    ]),
    runde: { versuche: 10 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      /* the sentence and the passes */
      var stufe = api.hilfe ? 1 : p.satz, arten = api.hilfe ? 1 : p.arten;
      var pool = ALLE[stufe].concat(stufe > 1 ? ALLE[stufe - 1].filter(function () { return api.rnd() < 0.25; }) : []);
      var durchgaenge, satz;
      for (var v = 0; v < 40; v++) {
        satz = api.wahl(pool);
        if (zuletzt.indexOf(satz.roh) !== -1 && v < 30) continue;
        if (arten === 1) {
          var moegl = p.typen.split("").filter(function (t) { return hat(satz, t); });
          if (!moegl.length) continue;
          durchgaenge = [api.wahl(moegl)];
        } else {
          var da = ["N", "V", "A"].filter(function (t) { return hat(satz, t); });
          if (da.length < arten) continue;
          durchgaenge = arten === 3 ? ["N", "V", "A"] : api.mischen(da).slice(0, 2).sort(function (a, b) { return "NVA".indexOf(a) - "NVA".indexOf(b); });
        }
        break;
      }
      zuletzt.push(satz.roh); while (zuletzt.length > 30) zuletzt.shift();

      var worte = satz.worte, n = worte.length;
      var gw = [];            // per word: the type the child gave it (in this or an earlier pass), "" = none
      var fest = [];          // per word: confirmed type from an earlier pass
      worte.forEach(function () { gw.push(""); fest.push(""); });
      var dg = 0, phase = "suchen", fokus = 0, ergebnisse = [], pruef = null;
      var wartet = false;     // after a check with mistakes: it stays until space or a tap

      /* layout: word chips in rows, then the button */
      var SIZE = n > 10 ? 28 : 32, CH = 62, GAP = 12;
      var felder = [];
      (function setzen() {
        var ctx = api.ctx;
        ctx.save(); ctx.font = "700 " + SIZE * (api.gross ? 1.12 : 1) + "px Andika, Verdana, sans-serif";
        var zeilen = [[]], breite = [0], MAXW = 720;
        worte.forEach(function (w, i) {
          var bw = Math.max(54, ctx.measureText(w.w).width + 30);
          var z = zeilen.length - 1;
          if (breite[z] + bw + (zeilen[z].length ? GAP : 0) > MAXW && zeilen[z].length) { zeilen.push([]); breite.push(0); z++; }
          zeilen[z].push({ i: i, bw: bw }); breite[z] += bw + (zeilen[z].length > 1 ? GAP : 0);
        });
        ctx.restore();
        var y0 = zeilen.length > 2 ? 186 : 210;
        zeilen.forEach(function (z, zi) {
          var x = 400 - breite[zi] / 2;
          z.forEach(function (c) { felder[c.i] = { x: x, y: y0 + zi * (CH + 34), w: c.bw, h: CH }; x += c.bw + GAP; });
        });
        felder.push({ x: 290, y: 492, w: 220, h: 58, knopf: true });
      })();

      function auftrag() { var t = durchgaenge[Math.min(dg, durchgaenge.length - 1)]; return "Finde alle " + AR[t].mehr + "!"; }
      function ansagen() {
        var t = durchgaenge[dg];
        api.sag(auftrag() + (api.hilfe ? " " + MERK[t] : "") + (durchgaenge.length > 1 ? " (Auftrag " + (dg + 1) + " von " + durchgaenge.length + ")" : ""));
        if (api.auto) api.warte(500, autoSpiel);
      }
      function autoSpiel() {
        if (phase !== "suchen") return;
        var t = durchgaenge[dg], plan = [];
        worte.forEach(function (w, i) { if (w.t === t && !fest[i]) plan.push(i); });
        if (!api.trifft()) { if (plan.length > 1) plan.pop(); else { var x = worte.map(function (w, i) { return i; }).filter(function (i) { return worte[i].t !== t && !fest[i]; })[0]; if (x !== undefined) plan.push(x); } }
        var k = 0;
        (function weiter() {
          if (phase !== "suchen") return;
          if (k < plan.length) { fokus = plan[k]; waehle(plan[k]); k++; api.warte(160, weiter); }
          else api.warte(200, pruefe);
        })();
      }
      function waehle(i) {
        if (phase !== "suchen") return;
        if (i === n) { pruefe(); return; }
        if (fest[i]) { api.ton("tick"); return; }         // found in an earlier pass: stays
        var t = durchgaenge[dg];
        gw[i] = gw[i] === t ? "" : t; api.ton(gw[i] ? "pop" : "klick");
      }
      function pruefe() {
        if (phase !== "suchen") return;
        var t = durchgaenge[dg], ziele = 0, treffer = 0, falsch = 0, fehlt = 0;
        worte.forEach(function (w, i) {
          if (fest[i]) return;
          var gewaehlt = gw[i] === t, soll = w.t === t;
          if (soll) ziele++;
          if (gewaehlt && soll) treffer++;
          else if (gewaehlt && !soll) falsch++;
          else if (!gewaehlt && soll) fehlt++;
        });
        if (!treffer && !falsch && ziele) { api.sag("Wähl zuerst die " + AR[t].mehr + " aus. " + MERK[t]); api.ton("tick"); return; }
        var anteil = ziele + falsch ? treffer / (ziele + falsch) : 1;
        ergebnisse.push(anteil);
        pruef = { t: t, gut: falsch === 0 && fehlt === 0, falsch: falsch, fehlt: fehlt };
        phase = "zeigen"; api.ton(pruef.gut ? "gut" : "sanft");
        api.sag(pruef.gut ? api.wahl(["Alle gefunden!", "Super, Detektiv-Auge!", "Genau!"]) :
          (fehlt ? "Ein paar " + AR[t].mehr + " haben sich versteckt (gestrichelt). " : "") + (falsch ? "Rot: Das Wort ist kein " + AR[t].name + ". " : "") + MERK[t]);
        /* all right: on by itself. Mistakes: the check stays until the child goes on (a short moment first) */
        if (pruef.gut) api.warte(1100, naechsterDurchgang);
        else if (api.auto) api.warte(600, naechsterDurchgang);
        else api.warte(600, function () {
          if (phase !== "zeigen") return;
          wartet = true; api.tasten({ pfeile: false, leer: "Weiter" });
        });
      }
      function weiterNachPruefen() {
        if (!wartet) return;
        wartet = false; api.tasten({ pfeile: "alle", leer: "Wählen" });
        naechsterDurchgang();
      }
      function naechsterDurchgang() {
        var t = durchgaenge[dg];
        worte.forEach(function (w, i) { if (w.t === t) fest[i] = t; if (gw[i] === t && w.t !== t) gw[i] = ""; });
        pruef = null; dg++;
        if (dg < durchgaenge.length) { phase = "suchen"; fokus = 0; ansagen(); return; }
        phase = "fertig";
        var a = ergebnisse.reduce(function (s, x) { return s + x; }, 0) / ergebnisse.length;
        fertig({
          richtig: a >= 0.999, anteil: a, wert: durchgaenge.length,
          text: a >= 0.999 ? api.wahl(["Fall gelöst!", "Alles gefunden!"]) : "Gut gesucht!",
          info: { arten: durchgaenge.length, a: a },
          erklaerung: a >= 0.999 ? "" : "So erkennst du sie: Nomen schreibt man gross, davor passt der, die, das oder ein, eine. Verben sagen, was jemand tut (auch «ist» und «hat»). Adjektive sagen, wie etwas ist. «der», «ein», «mit», «und», «sehr» sind andere Wörter.",
          stumm: true, pause: 300, loesungGezeigt: true      // every check with mistakes waited for the child: no second «Weiter»
        });
      }

      api.taste(function (key, e) {
        if (wartet) { if (key === " " && !e.repeat) weiterNachPruefen(); return; }
        if (phase !== "suchen") return;
        if (key === " ") { if (!e.repeat) waehle(fokus); return; }
        var neu = KD.nav(felder, fokus, key);
        if (neu !== fokus) { fokus = neu; api.ton("tick"); }
        else if (key === "ArrowDown" && fokus < n) { fokus = n; api.ton("tick"); }
      });
      api.tipp(function (x, y) {
        if (wartet) { weiterNachPruefen(); return; }
        if (phase !== "suchen") return;
        for (var i = 0; i <= n; i++) { var f = felder[i]; if (api.drin(x, y, f.x - 4, f.y - 4, f.w + 8, f.h + 8)) { fokus = i; waehle(i); return; } }
      });

      /* ---------- drawing ---------- */
      api.zeichne(function (ctx, now) {
        api.hintergrund(KD.RAUM, 0.6);
        var t = durchgaenge[Math.min(dg, durchgaenge.length - 1)], a = AR[t];
        /* the order: words only, on a neutral card (the colour of the word type only shows after «Prüfen») */
        api.karte(110, 22, 580, 92, { fill: "#FFFDF5", radius: 22 });
        api.text(auftrag(), 400, 56, { size: 34, font: "display", halo: false });
        api.text(t === "N" ? "Davor passt der, die, das oder ein, eine." : t === "V" ? "Tun-Wörter: Was tut jemand? Was geschieht?" : "Wie-Wörter: Wie ist etwas?", 400, 94, { size: 17, fett: false, halo: false });
        if (durchgaenge.length > 1) api.text("Auftrag " + (Math.min(dg, durchgaenge.length - 1) + 1) + " von " + durchgaenge.length, 774, 140, { size: 17, align: "right", platte: true });

        worte.forEach(function (w, i) {
          /* chosen (not yet checked): white with a thick dark line and a star. The colour of the word type
             only after «Prüfen», on the words that really are of that type (and from earlier passes) */
          var f = felder[i], gewaehlt = gw[i] && !fest[i], richtigGeprueft = pruef && gw[i] === pruef.t && w.t === pruef.t;
          var typ = fest[i] || (richtigGeprueft ? pruef.t : ""), fill = "#FFFFFF", rand = "#3A1D12", dicke = gewaehlt ? 7 : 4;
          if (typ) { fill = AR[typ].hell; rand = AR[typ].dunkel; dicke = 5; }
          var falschGewaehlt = pruef && gw[i] === pruef.t && w.t !== pruef.t;
          var uebersehen = pruef && !fest[i] && w.t === pruef.t && gw[i] !== pruef.t;
          if (falschGewaehlt) { fill = "#F8D3CC"; rand = "#B8452F"; dicke = 5; }
          api.karte(f.x, f.y, f.w, f.h, { fill: fill, rand: rand, dicke: dicke, radius: 14, fokus: phase === "suchen" && fokus === i, schatten: !fest[i] });
          if (uebersehen) {
            ctx.save(); ctx.setLineDash([8, 6]); ctx.lineWidth = 4; ctx.strokeStyle = AR[pruef.t].farbe; api.rund(f.x - 7, f.y - 7, f.w + 14, f.h + 14, 18); ctx.stroke(); ctx.restore();
          }
          api.text(w.w, f.x + f.w / 2, f.y + f.h / 2 + 2, { size: SIZE, halo: false });
          if (gewaehlt && !pruef) api.form("stern", f.x + f.w - 4, f.y + 2, 11, "#FFFFFF", { dicke: 2.5 });
          /* after «Prüfen»: what was right, what was missing, what it really is */
          if (pruef) {
            if (gw[i] === pruef.t && w.t === pruef.t) api.form("stern", f.x + 10, f.y + 6, 10, "#F2B632", { dicke: 2 });
            if (falschGewaehlt || uebersehen) api.text(w.t ? AR[w.t].name : "anderes Wort", f.x + f.w / 2, f.y + f.h + 15, { size: 15, platte: falschGewaehlt ? "#FFE3C4" : "#FFFFFF" });
          }
        });
        var kn = felder[n];
        if (phase === "suchen") api.knopf(kn.x, kn.y, kn.w, kn.h, "Prüfen", { fokus: fokus === n, size: 24 });
        else if (pruef) {
          api.karte(170, kn.y - 4, 460, wartet ? 84 : 62, { fill: pruef.gut ? "#DFF2C8" : "#FFF0C2", radius: 18 });
          api.text(pruef.gut ? "Alle " + AR[pruef.t].mehr + " gefunden!" : "Gestrichelt: übersehen · Rot: ist keins", 400, kn.y + (wartet ? 22 : 27), { size: 20, halo: false });
          if (wartet) api.text("Weiter: Leertaste oder tippen", 400, kn.y + 56, { size: 15, farbe: "#7A5A48", halo: false });
        }
      });

      ansagen();
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; }).length, drei = 0;
      stats.versuche.forEach(function (r) { if (r.richtig && r.info && r.info.arten === 3) drei++; });
      var z = [ganz + " von " + stats.n + " Sätzen ganz gelöst."];
      if (drei) z.push(drei + (drei === 1 ? " Satz" : " Sätze") + " mit allen drei Wortarten geknackt.");
      return { zeilen: z, bestes: null };
    }
  });

  window.__satzdetektiv = { ALLE: ALLE, zerlege: zerlege };
})();
