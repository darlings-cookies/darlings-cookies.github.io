/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 34: «Die verlorene Geschichte»
   Sweetheart hat eine Geschichte fallen lassen, die Sätze sind
   durcheinander. Das Kind bringt sie in eine sinnvolle Reihenfolge.
   Wo zwei Sätze in beiden Reihenfolgen Sinn ergeben, zählen beide
   (jede Geschichte hat eine Liste «was muss vor was passieren»).
   Steuerung: Pfeile hoch/runter wählen, Leertaste nimmt eine Karte auf,
   Pfeile verschieben sie, Leertaste legt sie ab. Oder antippen.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Karten, Zeitwörter als
   Hilfe («Zuerst», «Dann» …), Geschichten mit Ursache und Folge.
   Varianten: «Selbst lesen» / «Mit Vorlesen» (eigener Fortschritt).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;

  /* s: sentences [who, text, picture]; vor: [a, b] = a must come before b (missing = strictly in order); kausal: harder stories.
     With a picture, the card shows the painted story card instead of a head. */
  var KB = "images/knobel/dinge/karte-";
  var GESCHICHTEN = [
    { titel: "Der freundliche Drache", s: [["sh", "Drei kleine Helden machen sich auf den Weg.", KB + "helden.webp"], ["sh", "Sie wandern zu einer alten Burg auf dem Hügel.", KB + "burg.webp"],
      ["sh", "Vor dem Tor der Burg schläft ein grüner Drache.", KB + "drache.webp"], ["sh", "Der Drache wacht auf und lächelt freundlich.", KB + "drache.webp"],
      ["sh", "Er führt die Helden zu einer Truhe voller Gold.", KB + "schatz.webp"], ["sh", "Die Helden teilen den Schatz mit dem ganzen Dorf.", KB + "helden.webp"]] },
    { titel: "Kekse für das Café", s: [["gs", "Gold Standard holt Mehl, Zucker und Butter aus dem Regal."], ["gs", "Er rührt alles in einer Schüssel zu einem Teig."], ["gs", "Er formt kleine Kugeln und legt sie aufs Blech."], ["gs", "Das Blech kommt in den heissen Ofen."], ["gs", "Bald duftet das ganze Café nach Keksen."], ["gs", "Gold Standard verteilt die warmen Kekse an seine Gäste."]] },
    { titel: "Ein grünes Bild", s: [["dv", "Dough Vinci stellt eine leere Leinwand auf die Staffelei."], ["dv", "Er mischt Blau und Gelb. So entsteht Grün."], ["dv", "Er malt mit dem Grün eine Wiese."], ["dv", "Er wartet, bis die Farbe trocken ist."], ["dv", "Er malt rote Blumen auf die trockene Wiese."], ["dv", "Zuletzt schreibt er seinen Namen in die Ecke."]] },
    { titel: "Der platte Reifen", kausal: 1, s: [["bb", "Biscoff fährt mit dem Velo über einen spitzen Stein."], ["bb", "Pfff! Der Reifen ist plötzlich platt."], ["bb", "Biscoff schiebt das Velo nach Hause."], ["bb", "Er sucht das Loch im Reifen."], ["bb", "Er klebt einen Flicken auf das Loch."], ["bb", "Er pumpt den Reifen auf und fährt wieder los."]] },
    { titel: "Charming Churros grosser Abend", s: [["cc", "Charming Churro übt ihren neuen Tanz jeden Tag."], ["cc", "Am Abend zieht sie ihr rotes Kleid an."], ["cc", "Der Vorhang geht auf."], ["cc", "Charming Churro tanzt auf der Bühne."], ["cc", "Das Publikum klatscht laut."], ["cc", "Charming Churro verbeugt sich und lächelt."]] },
    { titel: "Die verschwundene Lupe", kausal: 1, s: [["cn", "Choc Noir merkt: Seine Lupe ist weg!"], ["cn", "Er sucht unter dem Tisch."], ["cn", "Er entdeckt Farbspuren auf dem Boden."], ["cn", "Er folgt den Farbspuren bis ins Atelier."], ["cn", "Dort liegt die Lupe neben Dough Vincis Pinseln."], ["dv", "Dough Vinci gibt sie zurück und entschuldigt sich."]],
      vor: [[0, 1], [0, 2], [2, 3], [1, 4], [3, 4], [4, 5]] },
    { titel: "Ein Brief für Charming Churro", s: [["sh", "Sweetheart möchte Charming Churro Danke sagen."], ["sh", "Er holt Papier und einen Stift."], ["sh", "Er schreibt einen Brief."], ["sh", "Er steckt den Brief in einen Umschlag."], ["sh", "Er bringt den Brief zum Briefkasten."], ["cc", "Charming Churro liest den Brief und freut sich."]] },
    { titel: "Der Schneemann", s: [["bb", "In der Nacht schneit es sehr viel."], ["gs", "Am Morgen ist die ganze Stadt weiss."], ["bb", "Biscoff rollt eine grosse Schneekugel."], ["gs", "Gold Standard rollt eine kleinere Kugel."], ["bb", "Sie setzen die kleine Kugel auf die grosse."], ["dv", "Dough Vinci steckt eine Karotte als Nase hinein."]],
      vor: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]] },
    { titel: "Das Picknick", s: [["sh", "Sweetheart und Biscoff planen ein Picknick."], ["bb", "Sie packen Brote, Äpfel und Saft in einen Korb."], ["sh", "Sie gehen zur Wiese am See."], ["bb", "Sie breiten eine Decke aus."], ["sh", "Sie essen und lachen zusammen."], ["bb", "Am Abend gehen sie müde nach Hause."]] },
    { titel: "Die Sonnenblume", kausal: 1, s: [["cc", "Charming Churro steckt einen Samen in die Erde."], ["cc", "Sie giesst ihn jeden Tag."], ["cc", "Ein kleines grünes Blatt wächst heraus."], ["cc", "Die Pflanze wird grösser und grösser."], ["cc", "Oben erscheint eine Knospe."], ["cc", "Eine gelbe Sonnenblume blüht."]] },
    { titel: "Ohne Schirm", kausal: 1, s: [["cn", "Choc Noir geht ohne Schirm spazieren."], ["cn", "Dunkle Wolken ziehen auf."], ["cn", "Es fängt an zu regnen."], ["cn", "Choc Noir wird ganz nass."], ["cn", "Er stellt sich unter das Dach vom Café."], ["gs", "Gold Standard bringt ihm ein Handtuch und einen Tee."]],
      vor: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5]] },
    { titel: "Ein Geschenk", s: [["gs", "Gold Standard kauft ein Buch für Sweetheart."], ["gs", "Er wickelt das Buch in buntes Papier."], ["gs", "Er bindet eine Schleife darum."], ["gs", "Er schreibt eine kleine Karte dazu."], ["gs", "Er gibt Sweetheart das Geschenk."], ["sh", "Sweetheart packt es aus und strahlt."]],
      vor: [[0, 1], [1, 2], [0, 3], [2, 4], [3, 4], [4, 5]] },
    { titel: "Die Kaffeemaschine", kausal: 1, s: [["bb", "Biscoff hat eine Idee für eine Kaffeemaschine."], ["bb", "Er zeichnet einen Plan."], ["bb", "Er schraubt die Teile zusammen."], ["bb", "Er drückt auf den grossen Knopf."], ["bb", "Die Maschine brummt und zischt."], ["bb", "Eine Tasse füllt sich mit Kaffee."]] },
    { titel: "Im Theater", s: [["cc", "Charming Churro schenkt Sweetheart zwei Karten fürs Theater."], ["sh", "Sweetheart lädt Choc Noir ein."], ["cn", "Am Abend treffen sie sich vor dem Theater."], ["sh", "Sie suchen ihre Plätze."], ["cn", "Das Licht geht aus, und das Stück beginnt."], ["sh", "Nach dem Stück klatschen sie lange."]] },
    { titel: "Ein Bild für das Café", s: [["dv", "Dough Vinci schenkt Gold Standard ein Bild."], ["gs", "Gold Standard sucht einen guten Platz im Café."], ["gs", "Er holt Hammer und Nagel."], ["gs", "Er schlägt den Nagel in die Wand."], ["gs", "Er hängt das Bild auf."], ["gs", "Alle Gäste schauen das Bild an."]],
      vor: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]] },
    { titel: "Der Drachen", kausal: 1, s: [["sh", "Der Wind bläst kräftig über die Wiese."], ["sh", "Sweetheart lässt seinen Drachen steigen."], ["sh", "Plötzlich reisst die Schnur."], ["sh", "Der Drachen fliegt davon und bleibt in einem Baum hängen."], ["bb", "Biscoff holt eine Leiter."], ["sh", "Sweetheart klettert hinauf und holt den Drachen herunter."]] },
    { titel: "Die Sandburg", s: [["cn", "Choc Noir und Charming Churro gehen an den Strand."], ["cc", "Sie bauen eine grosse Sandburg."], ["cn", "Choc Noir steckt eine Fahne auf den Turm."], ["cc", "Eine grosse Welle kommt."], ["cc", "Die Sandburg ist weg."], ["cn", "Sie lachen und bauen gleich eine neue."]] }
  ];
  var CUES = ["Zuerst", "Dann", "Danach", "Später", "Noch später", "Zum Schluss"];

  /* «a before b» for every pair, also the indirect ones */
  function huelle(g) {
    var n = g.s.length, v = [], i, j, k;
    for (i = 0; i < n; i++) { v.push([]); for (j = 0; j < n; j++) v[i].push(false); }
    (g.vor || g.s.slice(1).map(function (x, idx) { return [idx, idx + 1]; })).forEach(function (p) { v[p[0]][p[1]] = true; });
    for (k = 0; k < n; k++) for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (v[i][k] && v[k][j]) v[i][j] = true;
    return v;
  }

  BC.spiel({
    id: "geschichte",
    bilder: [].concat.apply([], GESCHICHTEN.map(function (g) { return g.s.map(function (x) { return x[2]; }).filter(Boolean); })),
    fokus: "Eine Geschichte in eine sinnvolle Reihenfolge bringen",
    intro: ["«Oh nein, mir ist eine Geschichte heruntergefallen! Jetzt sind die Sätze ganz durcheinander.»",
            "«Hilfst du mir, sie zu ordnen? Was passiert zuerst, was danach? Manchmal passen auch zwei Reihenfolgen.»"],
    anleitung: ["Leertaste: Karte aufnehmen. Pfeile: verschieben. Leertaste: ablegen.", "Oder tippe eine Karte an und dann den Platz, wo sie hin soll. Dann «Fertig»."],
    varianten: KS.varianten(),
    stufen: BC.leiter({ karten: 3, hilfe: 2, kausal: 0 }, [
      { karten: 4 }, { hilfe: 1 }, { karten: 5 }, { hilfe: 0 }, { karten: 6 }, { kausal: 1 }
    ]),
    runde: { versuche: 4, aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "ud", leer: "Nehmen" },

    versuch: function (api, p, fertig) {
      var hoeren = api.variante === "hoeren";
      var pool = GESCHICHTEN.filter(function (g) { return p.kausal || !g.kausal; });
      var g = api.frisch(pool), v = huelle(g);
      var k = Math.min(api.hilfe ? 3 : p.karten, g.s.length), start = api.zahl(0, g.s.length - k);
      var teil = []; for (var i = 0; i < k; i++) teil.push(start + i);
      var reihe = api.mischen(teil);
      for (var tries = 0; gueltig(reihe) && k > 1 && tries < 30; tries++) reihe = api.mischen(teil);            // never start already in order
      var fokus = 0, gehalten = -1, phase = "ordnen", fehler = null;

      function cue(idx) {                                     // the time word for a sentence, by its place in the story
        var pos = teil.indexOf(idx);
        if (p.hilfe >= 2 || api.hilfe) return pos === 0 ? CUES[0] : pos === k - 1 ? CUES[5] : CUES[Math.min(4, pos)];
        if (p.hilfe === 1) return pos === 0 ? CUES[0] : pos === k - 1 ? CUES[5] : "";
        return "";
      }
      function gueltig(r) { for (var a = 0; a < r.length; a++) for (var b = a + 1; b < r.length; b++) if (v[r[b]][r[a]]) return false; return true; }
      function paare(r) {
        var gut = 0, alle = 0, erster = null;
        for (var a = 0; a < r.length; a++) for (var b = a + 1; b < r.length; b++) {
          if (v[r[a]][r[b]] || v[r[b]][r[a]]) { alle++; if (v[r[a]][r[b]]) gut++; else if (!erster) erster = [r[b], r[a]]; }
        }
        return { gut: gut, alle: alle, erster: erster };
      }
      function richtigeReihe() {                              // one valid order, as close as possible to the child's
        var rest = reihe.slice(), out = [];
        while (rest.length) {
          for (var a = 0; a < rest.length; a++) {
            var frei = rest.every(function (b) { return !v[b][rest[a]]; });
            if (frei) { out.push(rest[a]); rest.splice(a, 1); break; }
          }
        }
        return out;
      }
      function bewege(d) {
        var ziel = gehalten + d; if (ziel < 0 || ziel >= k) return;
        var x = reihe[gehalten]; reihe[gehalten] = reihe[ziel]; reihe[ziel] = x;
        gehalten = ziel; fokus = ziel; api.ton("tick");
      }
      function pruefe() {
        if (phase !== "ordnen") return;
        var pp = paare(reihe), ok = gueltig(reihe);
        if (ok) {
          phase = "ende"; api.ton("gut");
          fertig({ richtig: true, wert: k, info: { k: k }, text: "Die Geschichte stimmt!", pause: 1300 });
          return;
        }
        fehler = { pp: pp, kind: reihe.slice() }; phase = "loesung"; reihe = richtigeReihe(); gehalten = -1; api.ton("sanft");
        if (hoeren && !api.auto) KS.vorlesen.sprich(grund());
        if (api.auto) api.warte(500, abschliessen);
      }
      function grund() {
        var e = fehler.pp.erster;
        return e ? "«" + g.s[e[1]][1] + "» kann erst passieren, wenn «" + g.s[e[0]][1] + "» schon passiert ist. So passt die Geschichte zusammen."
                 : "So passt die Geschichte zusammen.";
      }
      function abschliessen() {
        if (phase !== "loesung") return;
        phase = "ende"; KS.vorlesen.stop();
        fertig({ richtig: false, anteil: fehler.pp.alle ? fehler.pp.gut / fehler.pp.alle : 0, info: { k: k }, stumm: true, pause: 200, loesungGezeigt: true });   // the right order was shown with «Weiter»
      }
      function lies() { KS.vorlesen.sprich(reihe.map(function (idx) { return g.s[idx][1]; }).join(" ")); }

      api.taste(function (key, e) {
        if (phase === "loesung") { if (key === " " && !e.repeat) abschliessen(); return; }
        if (phase !== "ordnen") return;
        if (key === " ") {
          if (e.repeat) return;
          if (fokus === k) { pruefe(); return; }
          if (gehalten === fokus) { gehalten = -1; api.ton("pop"); } else { gehalten = fokus; api.ton("klick"); }
          return;
        }
        if (key === "ArrowUp") { if (gehalten >= 0) bewege(-1); else if (fokus > 0) { fokus--; api.ton("tick"); } else if (hoeren) lies(); }
        else if (key === "ArrowDown") { if (gehalten >= 0) bewege(1); else if (fokus < k) { fokus++; api.ton("tick"); } }
      });
      /* layout */
      var kh = k <= 4 ? 78 : k === 5 ? 70 : 62, ab = 8, y0 = 64, kx = 70, kw = 660;
      var khLos = kh, hinH = 0;
      function feld(j) { var h = phase === "loesung" ? khLos : kh; return { x: kx, y: y0 + j * (h + ab), w: kw, h: h }; }
      var fertigF = { x: 300, y: y0 + k * (kh + ab) + 6, w: 200, h: 52 };
      api.tipp(function (x, y) {
        if (phase === "loesung") { abschliessen(); return; }
        if (phase !== "ordnen") return;
        if (hoeren && api.drin(x, y, 640, 8, 150, 40)) { lies(); return; }
        if (api.drin(x, y, fertigF.x, fertigF.y, fertigF.w, fertigF.h)) { fokus = k; pruefe(); return; }
        for (var j = 0; j < k; j++) {
          var f = feld(j);
          if (!api.drin(x, y, f.x, f.y, f.w, f.h)) continue;
          if (gehalten < 0) { gehalten = j; fokus = j; api.ton("klick"); }
          else if (gehalten === j) { gehalten = -1; api.ton("pop"); }
          else { var it = reihe.splice(gehalten, 1)[0]; reihe.splice(j, 0, it); gehalten = -1; fokus = j; api.ton("pop"); }
          return;
        }
      });

      api.zeichne(function () {
        api.hintergrund(KS.RAUM, 0.68);
        if (phase === "loesung" && !hinH) {
          var lz = KS.umbruch(api, "So passt es: " + grund(), 640, 18);
          hinH = lz.length * 18 * (api.gross ? 1.12 : 1) * 1.24 + 30 + 44;
          khLos = Math.max(44, Math.min(kh, Math.floor((600 - hinH - 24 - y0) / k) - ab));
        }
        api.text("«" + g.titel + "»", hoeren ? 330 : 400, 32, { size: 26, font: "display", platte: true });
        if (hoeren) api.knopf(640, 8, 150, 40, "Nochmal hören", { size: 15 });
        for (var j = 0; j < k; j++) {
          var f = feld(j), idx = reihe[j], s = g.s[idx], hoch = gehalten === j;
          var war = phase === "loesung" ? fehler.kind.indexOf(idx) !== j : false;
          var dx = hoch && !api.ruhig ? -10 : 0;
          api.karte(f.x + dx, f.y, f.w, f.h, { fill: hoch ? "#FFE9A8" : war ? "#FFF0C2" : "#FFFFFF", fokus: phase === "ordnen" && fokus === j && !hoch, radius: 14, dicke: hoch ? 6 : 4 });
          api.text(String(j + 1), f.x + dx + 22, f.y + f.h / 2, { size: 22, font: "display", farbe: "#B79A86" });
          if (s[2] && api.bereit(api.bild(s[2]))) api.bildMalen(s[2], f.x + dx + 34, f.y + 5, 64, f.h - 10);
          else KS.kopf(api, s[0], f.x + dx + 66, f.y + f.h / 2, f.h / 2 - 8, 0);
          var c = phase === "ordnen" ? cue(idx) : "";
          if (c) {
            api.karte(f.x + dx + 100, f.y - 8, 118, 24, { fill: "#F2B632", radius: 12, schatten: false, dicke: 2 });
            api.text(c, f.x + dx + 159, f.y + 4, { size: 14 });
          }
          KS.textKarte(api, s[1], f.x + dx + 100, f.y + 4, f.w - 112, f.h - 8, { size: 21, mitte: false, fill: "rgba(0,0,0,0)", schatten: false, rand: "rgba(0,0,0,0)", dicke: 0.01 });
          if (hoch) { api.text("▲", f.x + f.w + 2, f.y + 14, { size: 16 }); api.text("▼", f.x + f.w + 2, f.y + f.h - 12, { size: 16 }); }
          if (war) api.form("kreis", f.x + f.w - 18, f.y + f.h / 2, 10, "#FBE6AE", { dicke: 3 });
        }
        if (phase === "ordnen") api.knopf(fertigF.x, fertigF.y, fertigF.w, fertigF.h, "Fertig", { fokus: fokus === k, fill: "#F2B632", size: 22 });
        if (phase === "loesung") KS.hinweis(api, "So passt es: " + grund(), { gut: false, weiter: true, size: 18 });
        else if (api.hilfe && phase === "ordnen") KS.hinweis(api, "Die gelben Zettel helfen: «Zuerst» kommt nach oben, «Zum Schluss» nach unten.", { y: fertigF.y + 60, size: 17 });
      });
      api.sag(hoeren ? "Hör die Sätze (Pfeil nach oben ganz oben: nochmal hören) und ordne sie." : "Bring die Sätze in eine sinnvolle Reihenfolge.");
      if (hoeren && !api.auto) api.warte(250, lies);

      if (api.auto) api.warte(600, function () {
        if (api.trifft()) reihe = richtigeReihe();
        api.warte(400, function () { fokus = k; pruefe(); });
      });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.k); }, 0);
      return { zeilen: [ganz.length + " von " + stats.n + " Geschichten ganz geordnet."],
               bestes: laengste ? { wert: laengste, text: "Längste Geschichte ganz geordnet: " + laengste + " Sätze", hoeher: true } : null };
    }
  });
})();
