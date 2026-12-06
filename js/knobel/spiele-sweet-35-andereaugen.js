/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 35: «Mit anderen Augen»
   Eine kleine Geschichte in Bildern: Jemand legt etwas in eine Schachtel
   und geht hinaus. Jemand anderes legt es woanders hin. Wer hat was
   gesehen? Wo wird wer suchen? (Inspiriert von Aufgaben zum
   Perspektivenwechsel, kein Test.) Gezählt werden nur Fragen mit einer
   klaren Antwort: was jemand gesehen oder gehört hat und darum glaubt.
   Danach erklärt Sweetheart, warum.
   Die Geschichte wird jedes Mal neu erzeugt (Figuren, Dinge, Behälter).
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Fragen, Behälter,
   Figuren, Umräumen, jemand erzählt etwas weiter, «Was denkt B, wo A
   sucht?».
   Varianten: «Selbst lesen» / «Mit Vorlesen» (eigener Fortschritt).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;
  var D = "images/spiel/";
  var BEH = [
    { id: "karton", name: "Karton", akk: "in den Karton", dat: "im Karton", src: "images/knobel/dinge/karton.webp" },
    { id: "kiste", name: "Kiste", akk: "in die Kiste", dat: "in der Kiste", src: "images/knobel/dinge/kiste.webp" },
    { id: "koffer", name: "Koffer", akk: "in den Koffer", dat: "im Koffer", src: "images/knobel/dinge/koffer.webp" },
    { id: "topf", name: "Blauer Topf", akk: "in den blauen Topf", dat: "im blauen Topf", src: D + "dv/topf-blau.webp" },
    { id: "tasse", name: "Tasse", akk: "in die Tasse", dat: "in der Tasse", src: "images/knobel/dinge/tasse.webp" }
  ];
  var DINGE = [
    { name: "Keks", nom: "der Keks", akk: "den Keks", src: D + "gs/dinge/d-keks.webp" },
    { name: "Pinsel", nom: "der Pinsel", akk: "den Pinsel", src: D + "dv/pinsel-rund.webp" },
    { name: "Gipfeli", nom: "das Gipfeli", akk: "das Gipfeli", src: D + "gs/dinge/d-croissant.webp" },
    { name: "Schere", nom: "die Schere", akk: "die Schere", src: D + "dv/schere.webp" }
  ];
  var ORTE = [KS.RAUM, D + "gs/ort-cafe.webp", D + "cn/ort-atelier.webp", D + "cn/ort-werkstatt.webp"];
  var N = KS.KURZ;

  /* ---------- a story with the knowledge of everyone ---------- */
  function geschichte(api, p) {
    var figs = api.mischen(["gs", "dv", "cn", "bb", "cc", "sh"]).slice(0, p.figuren);
    var A = figs[0], B = figs[1], andere = figs.slice(2);
    var beh = api.mischen(BEH).slice(0, p.behaelter), ding = api.wahl(DINGE);
    var da = {}, glaubt = {}, quelle = {}, ort = null, ev = [];
    figs.forEach(function (f) { da[f] = true; glaubt[f] = null; });
    function anwesend() { return figs.filter(function (f) { return da[f]; }); }
    function lege(wer, b, text) {
      ort = b.id;
      anwesend().forEach(function (f) { glaubt[f] = b.id; quelle[f] = { art: "sah", wer: wer, b: b }; });
      ev.push({ text: text, da: anwesend(), lage: b.id, wer: wer });
    }
    function geht(f) { da[f] = false; ev.push({ text: N[f] + " geht hinaus.", da: anwesend(), lage: ort, raus: f }); }
    function kommt(f) { da[f] = true; ev.push({ text: N[f] + " kommt zurück.", da: anwesend(), lage: ort, rein: f }); }
    function sagt(x, y) {
      var b = BEH.filter(function (q) { return q.id === glaubt[x]; })[0];
      glaubt[y] = glaubt[x]; quelle[y] = { art: "hoerte", wer: x, b: b };
      ev.push({ text: N[x] + " sagt zu " + N[y] + ": «" + KS.gross(ding.nom) + " ist jetzt " + b.dat + ".»", da: anwesend(), lage: ort, sagt: [x, y] });
    }
    var c1 = beh[0], c2 = beh[1], c3 = beh[2] || null;
    lege(A, c1, N[A] + " legt " + ding.akk + " " + c1.akk + ".");
    /* who else is around: with three or four figures, one may leave before the move */
    var zeuge = andere[0] || null, spaeter = andere[1] || null;
    geht(A);
    var cWegVorher = zeuge && api.rnd() < 0.5;
    if (cWegVorher) geht(zeuge);
    var mv1 = ev.length;
    lege(B, c2, N[B] + " legt " + ding.akk + " " + c2.akk + ".");
    var mv2 = -1;
    if (p.umzuege >= 2 && c3) {
      if (spaeter) geht(spaeter);
      else if (zeuge && !cWegVorher) geht(zeuge);
      mv2 = ev.length;
      lege(B, c3, N[B] + " legt " + ding.akk + " jetzt " + c3.akk + ".");
    }
    var erzaehlt = null;
    if (p.erzaehlen) {
      /* someone who was away comes back and is told – or the owner is told */
      var weg = figs.filter(function (f) { return !da[f] && f !== A; });
      var hoerer = weg.length && api.rnd() < 0.6 ? weg[0] : null;
      if (hoerer) { kommt(hoerer); sagt(B, hoerer); erzaehlt = hoerer; }
    }
    figs.forEach(function (f) { if (!da[f] && f !== A) kommt(f); });
    kommt(A);
    return { figs: figs, A: A, B: B, beh: beh, ding: ding, ev: ev, glaubt: glaubt, quelle: quelle, ort: ort, mv1: mv1, mv2: mv2, erzaehlt: erzaehlt, c1: c1 };
  }
  function behName(id) { return BEH.filter(function (b) { return b.id === id; })[0]; }

  function fragen(api, s, p) {
    var l = [], d = s.ding, real = behName(s.ort);
    function warum(f) {
      var q = s.quelle[f], b = behName(s.glaubt[f]);
      if (!q) return N[f] + " weiss gar nichts davon.";
      if (q.art === "hoerte") return N[q.wer] + " hat es " + N[f] + " gesagt: " + KS.gross(d.nom) + " ist " + b.dat + ".";
      if (q.wer === f) return N[f] + " hat " + d.akk + " selbst " + b.akk + " gelegt. Danach war " + KS.ER[f] + " nicht mehr dabei, als " + d.nom + " umgeräumt wurde.";
      return N[f] + " hat zuletzt gesehen, wie " + N[q.wer] + " " + d.akk + " " + b.akk + " gelegt hat.";
    }
    /* the main one: where will the owner look? */
    l.push({ t: "Wo sucht " + N[s.A] + " " + d.akk + "?", opts: s.beh.map(function (b) { return { text: b.name, bild: b.src, id: b.id }; }), soll: s.glaubt[s.A],
             grund: warum(s.A) + " Darum sucht " + KS.ER[s.A] + " " + behName(s.glaubt[s.A]).dat + "." + (s.glaubt[s.A] !== s.ort ? " Dabei ist " + d.nom + " jetzt " + real.dat + "." : "") });
    var extra = [];
    extra.push({ t: "Wo ist " + d.nom + " jetzt wirklich?", opts: s.beh.map(function (b) { return { text: b.name, bild: b.src, id: b.id }; }), soll: s.ort,
                 grund: KS.gross(d.nom) + " ist jetzt " + real.dat + ". Das hat " + N[s.B] + " zuletzt gemacht." });
    s.figs.forEach(function (f) {
      if (f === s.B) return;
      var weiss = s.glaubt[f] === s.ort;
      extra.push({ t: "Weiss " + N[f] + ", wo " + d.nom + " jetzt ist?", opts: [{ text: "Ja", id: "ja" }, { text: "Nein", id: "nein" }], soll: weiss ? "ja" : "nein",
                   grund: warum(f) + (weiss ? " Also weiss " + KS.ER[f] + " es." : " Also weiss " + KS.ER[f] + " es nicht. " + KS.gross(KS.ER[f]) + " glaubt, " + d.nom + " ist " + behName(s.glaubt[f]).dat + ".") });
      var sah = s.ev[s.mv1].da.indexOf(f) !== -1;
      extra.push({ t: "Hat " + N[f] + " gesehen, wie " + N[s.B] + " " + d.akk + " " + behName(s.ev[s.mv1].lage).akk + " gelegt hat?", opts: [{ text: "Ja", id: "ja" }, { text: "Nein", id: "nein" }], soll: sah ? "ja" : "nein",
                   grund: N[f] + (sah ? " war dabei, als " : " war draussen, als ") + N[s.B] + " " + d.akk + " " + behName(s.ev[s.mv1].lage).akk + " gelegt hat." });
      if (s.figs.indexOf(f) >= 2 && f !== s.A) {
        extra.push({ t: "Wo sucht " + N[f] + " " + d.akk + "?", opts: s.beh.map(function (b) { return { text: b.name, bild: b.src, id: b.id }; }), soll: s.glaubt[f],
                     grund: warum(f) + " Darum sucht " + KS.ER[f] + " " + behName(s.glaubt[f]).dat + "." });
      }
    });
    if (p.zweite && s.glaubt[s.A] === s.c1.id) {
      extra.push({ t: "Was denkt " + N[s.B] + ": Wo wird " + N[s.A] + " suchen?", opts: s.beh.map(function (b) { return { text: b.name, bild: b.src, id: b.id }; }), soll: s.c1.id, zweite: true,
                   grund: N[s.B] + " weiss, dass " + N[s.A] + " draussen war, als " + d.nom + " umgeräumt wurde. Darum denkt " + KS.ER[s.B] + ": " + N[s.A] + " sucht " + s.c1.dat + "." });
    }
    extra = api.mischen(extra);
    if (p.zweite) extra.sort(function (a, b) { return (b.zweite ? 1 : 0) - (a.zweite ? 1 : 0); });
    return l.concat(extra).slice(0, p.fragen);
  }

  BC.spiel({
    id: "andereaugen",
    bilder: BEH.concat(DINGE, ORTE),
    fokus: "Sich vorstellen, was andere gesehen haben und darum denken",
    intro: ["«Nicht alle sehen immer das Gleiche. Wer gerade draussen ist, bekommt nicht mit, was drinnen passiert.»",
            "«Schau dir die Geschichte an. Dann überlegen wir zusammen: Wer weiss was?»"],
    anleitung: ["Schau dir die Geschichte Bild für Bild an (Leertaste: weiter).", "Dann beantwortest du Fragen: Wer hat was gesehen? Wo sucht wer?"],
    varianten: KS.varianten(),
    stufen: BC.leiter({ figuren: 2, behaelter: 2, umzuege: 1, fragen: 2, erzaehlen: 0, zweite: 0 }, [
      { fragen: 3 }, { behaelter: 3 }, { figuren: 3 }, { umzuege: 2 }, { erzaehlen: 1 }, { figuren: 4 }, { fragen: 4 }, { zweite: 1 }
    ]),
    runde: { versuche: 4, aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Weiter" },

    versuch: function (api, p, fertig) {
      var hoeren = api.variante === "hoeren";
      var s = geschichte(api, api.hilfe ? { figuren: 2, behaelter: 2, umzuege: 1, erzaehlen: 0 } : p);
      var F = fragen(api, s, api.hilfe ? { fragen: 2, zweite: 0 } : p);
      var hg = api.wahl(ORTE);
      var schritt = 0, phase = "zeigen", k = 0, gewaehlt = -1, richtig = 0, wahl = null, seit = api.jetzt();

      function zeigeSchritt() { seit = api.jetzt(); if (hoeren && !api.auto) KS.vorlesen.sprich(s.ev[schritt].text); }
      function weiter() {
        if (phase === "zeigen") {
          if (schritt < s.ev.length - 1) { schritt++; api.ton("tick"); zeigeSchritt(); return; }
          phase = "frage"; neueFrage(); return;
        }
        if (phase === "grund") {
          k++;
          if (k >= F.length) {
            phase = "ende"; KS.vorlesen.stop();
            fertig({ richtig: richtig === F.length, anteil: richtig / F.length, info: { r: richtig, n: F.length, figuren: s.figs.length }, text: richtig + " von " + F.length + "!", pause: 500, loesungGezeigt: true });   // every reason was shown with «Weiter»
            return;
          }
          phase = "frage"; neueFrage();
        }
      }
      function neueFrage() {
        gewaehlt = -1;
        var f = F[k], ja = f.opts.length === 2 && !f.opts[0].bild;
        wahl = KS.liste(api, { items: f.opts, x: ja ? 220 : 60, y: 404, w: ja ? 360 : 680, h: ja ? 60 : 92, spalten: f.opts.length, size: ja ? 26 : 18,
          aktiv: function () { return phase === "frage"; }, bei: antwort,
          mark: function (i) { if (phase !== "grund") return null; return f.opts[i].id === f.soll ? "gut" : i === gewaehlt ? "falsch" : "aus"; } });
        if (hoeren && !api.auto) KS.vorlesen.sprich(f.t + (ja ? "" : " " + f.opts.map(function (o) { return o.text; }).join(", ")));
        if (api.auto) api.warte(450, function () {
          if (phase !== "frage") return;
          var soll = 0; f.opts.forEach(function (o, i) { if (o.id === f.soll) soll = i; });
          var i = api.trifft() ? soll : (soll + 1) % f.opts.length; wahl.r.i = i; antwort(i);
        });
      }
      function antwort(i) {
        if (phase !== "frage") return;
        var f = F[k]; gewaehlt = i; phase = "grund";
        var gut = f.opts[i].id === f.soll; if (gut) richtig++;
        api.ton(gut ? "gut" : "sanft");
        if (hoeren && !api.auto) KS.vorlesen.sprich((gut ? "Genau. " : "") + f.grund);
        if (api.auto) api.warte(400, weiter);
      }
      function lies() {
        if (phase === "zeigen") KS.vorlesen.sprich(s.ev[schritt].text);
        else KS.vorlesen.sprich(s.ev.map(function (e) { return e.text; }).join(" ") + " " + (F[k] ? F[k].t : ""));
      }
      api.taste(function (key, e) {
        if (phase === "frage") { if (key === "ArrowUp" && hoeren) { lies(); return; } wahl.taste(key, e); return; }
        if (key === " " && !e.repeat) weiter();
        else if (key === "ArrowUp" && hoeren) lies();
      });
      api.tipp(function (x, y) {
        if (hoeren && api.drin(x, y, 640, 8, 150, 40)) { lies(); return; }
        if (phase === "frage") { wahl.tipp(x, y); return; }
        weiter();
      });

      /* drawing: one picture per step, then the questions with the whole story as a list */
      function behaelterReihe(lage, y) {
        var n = s.beh.length, bw = n >= 4 ? 128 : 150, x0 = 400 - (n * bw + (n - 1) * 24) / 2, gross = true;
        s.beh.forEach(function (b, i) {
          var x = x0 + i * (bw + 24);
          api.karte(x, y, bw, bw, { fill: "#FFFFFF", radius: 14 });
          api.bildMalen(b.src, x + 10, y + 8, bw - 20, bw - 40);
          api.text(b.name, x + bw / 2, y + bw - 16, { size: gross ? 18 : 14 });
          if (lage === b.id) { api.karte(x + bw - 46, y - 22, 52, 52, { fill: "#FFF6E1", radius: 26 }); api.bildMalen(s.ding.src, x + bw - 42, y - 18, 44, 44); }
        });
      }
      api.zeichne(function (ctx, now) {
        api.hintergrund(hg, 0.55);
        if (hoeren) api.knopf(640, 8, 150, 40, "Nochmal hören", { size: 15 });
        if (phase === "zeigen") {
          var e = s.ev[schritt];
          KS.textKarte(api, e.text, 60, 56, 680, 70, { size: 25, fill: "#FFF6E1" });
          api.text("Bild " + (schritt + 1) + " von " + s.ev.length, 400, 30, { size: 17, platte: true });
          /* inside: who is in the room */
          var drin = e.da;
          behaelterReihe(e.lage, 146);
          drin.forEach(function (f, i) { api.figur(f, 90 + i * 104, 588, 150, { src: KS.BILD[f] }); });
          /* outside: behind the door */
          var weg = s.figs.filter(function (f) { return drin.indexOf(f) === -1; });
          api.karte(560, 336, 210, 108, { fill: "rgba(255,246,225,0.9)", radius: 16 });
          api.text("draussen", 665, 356, { size: 16, farbe: "#7A5A48" });
          weg.forEach(function (f, i) { KS.kopf(api, f, 596 + i * 46, 404, 20, 0); });
          if (!weg.length) api.text("niemand", 665, 404, { size: 16, farbe: "#7A5A48" });
          if (e.sagt) api.blase("Psst!", 90 + Math.max(0, drin.indexOf(e.sagt[0])) * 104, 432, { size: 18 });
          KS.hinweis(api, schritt < s.ev.length - 1 ? "Leertaste oder tippen: nächstes Bild" : "Leertaste oder tippen: zu den Fragen", { y: 470, x: 450, w: 330, size: 15 });
          return;
        }
        if (phase === "ende") return;
        /* the story as a list, with who was in the room */
        if (phase !== "grund") {
          api.karte(30, 14, 600, s.ev.length * 25 + 18, { fill: "rgba(255,255,255,0.92)", radius: 14, schatten: false });
          s.ev.forEach(function (ev, i) {
            api.text((i + 1) + ". " + ev.text, 46, 34 + i * 25, { size: 15, align: "left", fett: false });
          });
        }
        var f = F[k], yq = Math.max(s.ev.length * 25 + 46, 236);
        KS.textKarte(api, f.t, 60, Math.min(yq, 320), 680, 66, { size: 24, fill: "#FFF6E1" });
        if (phase !== "grund") api.text("Frage " + (k + 1) + " von " + F.length, 712, 30, { size: 15, farbe: "#7A5A48" });
        wahl.male();
        if (phase === "grund") KS.hinweis(api, (F[k].opts[gewaehlt].id === F[k].soll ? "Genau! " : "") + F[k].grund, { gut: F[k].opts[gewaehlt].id === F[k].soll, weiter: true, size: 18, y: 14 });
      });
      api.sag(hoeren ? "Hör und schau zu. Pfeil nach oben: nochmal hören." : "Schau dir die Geschichte an. Leertaste: weiter.");
      zeigeSchritt();
      if (api.auto) (function auto() { if (phase !== "zeigen") return; weiter(); api.warte(250, auto); })();
    },

    auswertung: function (stats) {
      var r = 0, n = 0, max = 0;
      stats.versuche.forEach(function (v) { r += v.info.r; n += v.info.n; if (v.richtig) max = Math.max(max, v.info.figuren); });
      return { zeilen: [r + " von " + n + " Fragen passend beantwortet.", stats.n + " Geschichten angeschaut."],
               bestes: max ? { wert: max, text: "Ganz richtig mit " + max + " Figuren in der Geschichte", hoeher: true } : null };
    }
  });
})();
