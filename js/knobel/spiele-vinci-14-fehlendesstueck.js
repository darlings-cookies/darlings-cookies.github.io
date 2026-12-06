/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 14: «Das fehlende Stück»
   In Dough Vincis Musterbild fehlt ein Stück. Zuerst sind es Reihen, die
   sich wiederholen, später Bilder in 3 × 3 Feldern (inspiriert von
   «Matrizen-Aufgaben», kein Test).
   Jedes Feld hat Merkmale: Form, Muster (voll · gestreift · gepunktet ·
   leer, jedes Muster mit eigener Farbe), Anzahl und Drehung. Jedes
   Merkmal folgt einer klaren Regel. Ein Prüfer testet jede Antwort: Nur
   die richtige passt zu allen Regeln, sonst wird neu gewürfelt.
   Schwierigkeit (eine Änderung pro Stufe): Musterlänge, Anzahl
   Antworten, Merkmale pro Bild, 3×3-Bilder, Anzahl Regeln, Lücke an
   beliebiger Stelle, Drehung als Merkmal.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp", CHOC = "#3A1D12";
  var FORMEN = ["kreis", "quadrat", "dreieck", "stern", "herz", "raute"];
  var DREHBAR = ["dreieck", "herz", "tropfen"];
  var MUSTER = [
    { id: "voll", name: "voll", farbe: "#E0533D" },
    { id: "streifen", name: "gestreift", farbe: "#5B9BE0" },
    { id: "punkte", name: "gepunktet", farbe: "#8CC152" },
    { id: "leer", name: "leer", farbe: "#FFFFFF" }
  ];
  var FORMNAME = { kreis: "Kreis", quadrat: "Quadrat", dreieck: "Dreieck", stern: "Stern", herz: "Herz", raute: "Raute", tropfen: "Tropfen" };

  /* ---------- one picture: a few equal shapes with a pattern ---------- */
  function malElement(api, e, cx, cy, groesse) {
    var ctx = api.ctx, n = e.anzahl || 1, r = groesse * (n === 1 ? 0.32 : n === 2 ? 0.22 : 0.17);
    var abst = r * 2.25, x0 = cx - (n - 1) * abst / 2;
    var m = MUSTER[e.muster];
    for (var i = 0; i < n; i++) {
      var x = x0 + i * abst;
      api.form(e.form, x, cy, r, m.farbe, { drehen: (e.dreh || 0) * Math.PI / 180, dicke: 3 });
      if (m.id === "streifen" || m.id === "punkte") {
        ctx.save(); ctx.clip();
        ctx.fillStyle = "#FFFFFF";
        if (m.id === "streifen") { for (var s = -2 * r; s < 2 * r; s += r * 0.42) ctx.fillRect(x + s, cy - r * 1.4, r * 0.18, r * 2.8); }
        else { for (var px = -r; px <= r; px += r * 0.5) for (var py = -r; py <= r; py += r * 0.5) { ctx.beginPath(); ctx.arc(x + px, cy + py, r * 0.1, 0, Math.PI * 2); ctx.fill(); } }
        ctx.restore();
        api.form(e.form, x, cy, r, "rgba(0,0,0,0)", { drehen: (e.dreh || 0) * Math.PI / 180, dicke: 3 });   // the outline again on top
      }
    }
  }
  function gleich(a, b) { return a.form === b.form && a.muster === b.muster && a.anzahl === b.anzahl && (a.dreh || 0) === (b.dreh || 0); }

  /* ---------- the rule checker for a full 3 × 3 matrix ---------- */
  function wert(e, m) { return m === "dreh" ? (e.dreh || 0) : e[m]; }
  function regelOk(M, m) {
    var v = M.map(function (z) { return z.map(function (e) { return wert(e, m); }); }), r, c;
    function alleGleich(l) { return l.every(function (x) { return x === l[0]; }); }
    function verschieden(l) { return l[0] !== l[1] && l[1] !== l[2] && l[0] !== l[2]; }
    var spalten = [0, 1, 2].map(function (j) { return [v[0][j], v[1][j], v[2][j]]; });
    if (alleGleich([].concat(v[0], v[1], v[2]))) return "konst";
    if (v.every(alleGleich) && verschieden([v[0][0], v[1][0], v[2][0]])) return "zeilen";
    if (spalten.every(alleGleich) && verschieden(v[0])) return "spalten";
    var satz = v[0].slice().sort().join(",");
    if (v.every(function (z) { return verschieden(z) && z.slice().sort().join(",") === satz; }) && spalten.every(verschieden)) return "latein";
    if (m === "anzahl" || m === "dreh") {
      var mod = m === "dreh" ? 360 : 0, d = null, ok = true;
      for (r = 0; r < 3; r++) for (c = 1; c < 3; c++) {
        var dd = v[r][c] - v[r][c - 1]; if (mod) dd = ((dd % mod) + mod) % mod;
        if (d === null) d = dd; else if (dd !== d) ok = false;
      }
      if (ok && d) return "plus";
    }
    return null;
  }
  function passt(M, merkmale) { return merkmale.every(function (m) { return !!regelOk(M, m); }); }

  /* ---------- the rule checker for a row: does it repeat? ---------- */
  function periodisch(l) {
    for (var p = 1; p <= Math.floor(l.length / 2); p++) {
      var ok = true;
      for (var i = p; i < l.length; i++) if (!gleich(l[i], l[i - p])) { ok = false; break; }
      if (ok) return p;
    }
    return 0;
  }

  function regelText(art, m) {
    var name = { form: "Form", muster: "Muster", anzahl: "Anzahl", dreh: "Drehung" }[m];
    switch (art) {
      case "konst": return name + ": überall gleich.";
      case "zeilen": return name + ": in jeder Reihe gleich, aber jede Reihe anders.";
      case "spalten": return name + ": in jeder Spalte gleich, aber jede Spalte anders.";
      case "latein": return name + ": in jeder Reihe und jeder Spalte kommt jede Sorte genau einmal vor.";
      case "plus": return m === "anzahl" ? "Anzahl: nach rechts immer eins mehr." : "Drehung: nach rechts dreht es sich immer ein Stück weiter.";
    }
    return "";
  }

  BC.spiel({
    id: "fehlendesstueck",
    fokus: "Regeln in Mustern entdecken",
    intro: ["«Mein Musterbild ist fast fertig. Aber ein Stück fehlt! Skandal!»",
            "«Schau genau, nach welcher Regel die Bilder gemalt sind. Welches Stück gehört in die Lücke?»"],
    anleitung: ["Schau, wie sich die Bilder wiederholen oder verändern.", "Wähl das Stück, das in die Lücke passt: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ art: "reihe", periode: 2, merkmale: 1, optionen: 3, regeln: 1, frei: 0, drehung: 0 }, [
      { periode: 3 }, { optionen: 4 }, { merkmale: 2 }, { art: "matrix" }, { regeln: 2 }, { optionen: 5 },
      { frei: 1 }, { regeln: 3 }, { drehung: 1 }, { optionen: 6 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "lr", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var aufgabe = null;
      for (var t = 0; t < 80 && !aufgabe; t++) aufgabe = p.art === "reihe" ? reihe(api, p) : matrix(api, p);
      if (!aufgabe) aufgabe = reihe(api, { periode: 2, merkmale: 1, optionen: 3 });
      var opt = aufgabe.optionen, r = api.raster(opt.length, opt.length), phase = "wahl", gewaehlt = -1;

      function waehle(i) {
        if (phase !== "wahl") return;
        gewaehlt = i; phase = "aufloesung";
        var gut = gleich(opt[i], aufgabe.loesung);
        api.sag("Die Regel: " + aufgabe.regel);
        fertig({ richtig: gut, info: { stufe: api.stufe }, erklaerung: gut ? "" : "Die Regel: " + aufgabe.regel + " Das richtige Stück ist jetzt in der Lücke.", pause: gut ? 1300 : undefined, weiter: true });   // the rule stays until «Weiter», also after a right answer
      }
      api.taste(function (key, e) {
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      /* the answers end above y 534: the engine's «Weiter» button (bottom right) never covers them */
      var n = opt.length, ow = Math.min(112, 700 / n), ox0 = 400 - n * ow / 2, oy = 430, oh = ow;
      api.tipp(function (x, y) { for (var i = 0; i < n; i++) if (api.drin(x, y, ox0 + i * ow + 5, oy, ow - 10, oh - 10)) { r.i = i; waehle(i); return; } });
      if (api.auto) api.warte(1000, function () {
        var z = 0; opt.forEach(function (o, i) { if (gleich(o, aufgabe.loesung)) z = i; });
        if (!api.trifft()) z = (z + 1) % n; r.i = z; waehle(z);
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(ATELIER, 0.6);
        var zeigeLoesung = phase === "aufloesung";
        if (aufgabe.art === "reihe") {
          var L = aufgabe.felder.length, cw = Math.min(96, 720 / L), x0 = 400 - L * cw / 2, y = 150;
          api.karte(x0 - 16, y - 26, L * cw + 32, cw + 52, { fill: "#FFFDF6", rand: "#B8860B", dicke: 8, radius: 12 });
          for (var i = 0; i < L; i++) {
            var e = aufgabe.felder[i], x = x0 + i * cw;
            if (!e) {
              api.karte(x + 5, y, cw - 10, cw - 10, { fill: zeigeLoesung ? "#DFF2C8" : "#FBE6AE", schatten: false, radius: 12 });
              if (zeigeLoesung) malElement(api, aufgabe.loesung, x + cw / 2, y + cw / 2 - 5, cw - 12);
              else api.text("?", x + cw / 2, y + cw / 2 - 4, { size: 40, font: "display" });
            } else { api.karte(x + 5, y, cw - 10, cw - 10, { fill: "#FFFFFF", schatten: false, radius: 12 }); malElement(api, e, x + cw / 2, y + cw / 2 - 5, cw - 12); }
          }
        } else {
          var cs = 104, mx = 400 - cs * 1.5, my = 40;
          api.karte(mx - 16, my - 14, cs * 3 + 32, cs * 3 + 28, { fill: "#FFFDF6", rand: "#B8860B", dicke: 8, radius: 12 });
          for (var rr = 0; rr < 3; rr++) for (var cc = 0; cc < 3; cc++) {
            var el = aufgabe.M[rr][cc], lx = mx + cc * cs, ly = my + rr * cs;
            var luecke = rr === aufgabe.lr && cc === aufgabe.lc;
            api.karte(lx + 4, ly + 4, cs - 8, cs - 8, { fill: luecke ? (zeigeLoesung ? "#DFF2C8" : "#FBE6AE") : "#FFFFFF", schatten: false, radius: 12 });
            if (luecke && !zeigeLoesung) api.text("?", lx + cs / 2, ly + cs / 2, { size: 44, font: "display" });
            else malElement(api, el, lx + cs / 2, ly + cs / 2, cs - 14);
          }
        }
        api.figur("dough-vinci", 712, aufgabe.art === "reihe" ? 420 : 410,aufgabe.art === "reihe" ? 160 : 210, { src: "images/spiel/dv/dv-palette.webp" });
        api.text(zeigeLoesung ? "Das richtige Stück ist jetzt in der Lücke. Die Regel steht unten." : (api.hilfe ? "Welches Stück passt in die Lücke?" : "Was gehört in die Lücke?"), 360, oy - 30, { size: zeigeLoesung ? 18 : 22, max: 470, platte: true });
        for (var j = 0; j < n; j++) {
          var ox = ox0 + j * ow + 5, f = "#FFFFFF";
          if (zeigeLoesung) { if (gleich(opt[j], aufgabe.loesung)) f = "#DFF2C8"; else if (j === gewaehlt) f = "#FFF0C2"; }
          api.karte(ox, oy, ow - 10, oh - 10, { fill: f, fokus: phase === "wahl" && r.i === j });
          malElement(api, opt[j], ox + (ow - 10) / 2, oy + (oh - 10) / 2, ow - 22);
        }
      });
      api.sag(api.hilfe ? (aufgabe.art === "reihe" ? "Das Muster wiederholt sich. Welches Stück kommt in die Lücke?" : "Schau jede Reihe an: Was bleibt gleich, was ändert sich?") : "Was gehört in die Lücke?");
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var hoechste = gut.reduce(function (m, r) { return Math.max(m, r.stufe + 1); }, 0);
      return {
        zeilen: [gut.length + " von " + stats.n + " fehlenden Stücken gefunden."],
        bestes: hoechste ? { wert: hoechste, text: "Richtig gelöst bis Stufe " + hoechste, hoeher: true } : null
      };
    }
  });

  /* ---------- making a row puzzle ---------- */
  function element(api, merkmale, verwendet) {
    for (var t = 0; t < 40; t++) {
      var e = { form: api.wahl(FORMEN), muster: api.zahl(0, 3), anzahl: 1, dreh: 0 };
      if (!verwendet.some(function (v) { return gleich(v, e); })) return e;
    }
    return { form: "kreis", muster: 0, anzahl: 1, dreh: 0 };
  }
  function reihe(api, p) {
    /* the repeating unit: AB, ABC or AAB */
    var form = api.wahl(FORMEN), muster = api.zahl(0, 3), einheit = [], i;
    var typ = p.periode === 2 ? "ab" : api.wahl(["abc", "aab", "abb"]);
    var verschiedene = typ === "ab" ? 2 : typ === "abc" ? 3 : 2;
    var basis = [];
    for (i = 0; i < verschiedene; i++) {
      var e;
      if (p.merkmale === 1) {
        var welches = api.rnd() < 0.5 ? "form" : "muster";
        do {
          e = { form: form, muster: muster, anzahl: 1, dreh: 0 };
          if (welches === "form") e.form = api.wahl(FORMEN); else e.muster = api.zahl(0, 3);
        } while (basis.some(function (b) { return gleich(b, e); }));
        if (i === 0) { form = e.form; muster = e.muster; }
      } else e = element(api, 2, basis);
      basis.push(e);
    }
    if (p.merkmale === 1) {                  // keep one feature the same for the whole row
      var fest = basis.every(function (b) { return b.form === basis[0].form; }) ? "form" : "muster";
      basis.forEach(function (b) { if (fest === "form") b.form = basis[0].form; else b.muster = basis[0].muster; });
      if (basis.some(function (b, k) { return basis.some(function (c, j) { return j !== k && gleich(b, c); }); })) return null;
    }
    einheit = typ === "ab" ? [basis[0], basis[1]] : typ === "abc" ? [basis[0], basis[1], basis[2]] : typ === "aab" ? [basis[0], basis[0], basis[1]] : [basis[0], basis[1], basis[1]];
    var L = einheit.length === 2 ? 6 : 7, seq = [];
    for (i = 0; i < L; i++) seq.push(einheit[i % einheit.length]);
    var luecke = L - 1, loesung = seq[luecke];
    /* answers: the solution, the other pieces of the unit, then new ones */
    var optionen = [loesung];
    basis.forEach(function (b) { if (!gleich(b, loesung) && optionen.length < p.optionen) optionen.push(b); });
    var schutz = 0;
    while (optionen.length < p.optionen && schutz++ < 60) {
      var neu = { form: loesung.form, muster: loesung.muster, anzahl: 1, dreh: 0 };
      if (api.rnd() < 0.5) neu.form = api.wahl(FORMEN); else neu.muster = api.zahl(0, 3);
      if (!optionen.some(function (o) { return gleich(o, neu); })) optionen.push(neu);
    }
    /* check: only the solution makes a repeating row */
    var richtige = optionen.filter(function (o) { var s = seq.slice(); s[luecke] = o; return periodisch(s) > 0; });
    if (richtige.length !== 1 || !gleich(richtige[0], loesung)) return null;
    var felder = seq.slice(); felder[luecke] = null;
    var regel = typ === "ab" ? "Zwei Bilder wechseln sich immer ab." : typ === "abc" ? "Drei Bilder kommen immer in der gleichen Reihenfolge." : "Das Muster wiederholt sich nach drei Bildern.";
    return { art: "reihe", felder: felder, loesung: loesung, optionen: api.mischen(optionen), regel: regel };
  }

  /* ---------- making a 3 × 3 puzzle ---------- */
  function matrix(api, p) {
    var alle = p.drehung ? ["form", "muster", "anzahl", "dreh"] : ["form", "muster", "anzahl"];
    var aktiv = api.mischen(alle).slice(0, p.regeln);
    if (p.drehung && aktiv.indexOf("dreh") === -1) aktiv[aktiv.length - 1] = "dreh";
    if (aktiv.indexOf("dreh") !== -1 && aktiv.indexOf("form") !== -1) aktiv.splice(aktiv.indexOf("form"), 1);   // turning needs one shape
    var regeln = {};
    function drei(liste) { return api.mischen(liste).slice(0, 3); }
    var formen = drei(aktiv.indexOf("dreh") !== -1 ? DREHBAR : FORMEN), muster = drei([0, 1, 2, 3]);
    var M = [[{}, {}, {}], [{}, {}, {}], [{}, {}, {}]];
    var latein = api.mischen([[0, 1, 2], [1, 2, 0], [2, 0, 1]]);
    var sp = api.mischen([0, 1, 2]);
    function fuellen(m, werte, numerisch) {
      var art = aktiv.indexOf(m) === -1 ? "konst" : api.wahl(numerisch ? ["plus", "latein"] : ["zeilen", "latein", "spalten"]);
      regeln[m] = art;
      var start = numerisch && m === "anzahl" ? 1 : 0;
      var L2 = api.mischen([[0, 1, 2], [1, 2, 0], [2, 0, 1]]);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var w;
        if (art === "konst") w = werte[0];
        else if (art === "zeilen") w = werte[r];
        else if (art === "spalten") w = werte[c];
        else if (art === "latein") w = werte[L2[r][sp[c]]];
        else w = m === "anzahl" ? start + c : (c * 90) % 360;
        M[r][c][m] = w;
      }
    }
    fuellen("form", formen, false);
    fuellen("muster", muster, false);
    fuellen("anzahl", [1, 2, 3], true);
    if (regeln.anzahl === "latein") { /* values 1..3 */ }
    if (p.drehung) fuellen("dreh", [0, 90, 180], true); else for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) M[a][b].dreh = 0;
    void latein;
    var lr = p.frei ? api.zahl(0, 2) : 2, lc = p.frei ? api.zahl(0, 2) : 2;
    var loesung = M[lr][lc];
    var merkmale = alle;
    if (!passt(M, merkmale)) return null;
    /* answers: change one feature of the solution, keep only answers that break a rule */
    var optionen = [loesung], schutz = 0;
    while (optionen.length < p.optionen && schutz++ < 120) {
      var m = api.wahl(aktiv.concat(aktiv, alle)), neu = { form: loesung.form, muster: loesung.muster, anzahl: loesung.anzahl, dreh: loesung.dreh };
      if (m === "form") neu.form = api.wahl(aktiv.indexOf("dreh") !== -1 ? DREHBAR : FORMEN);
      else if (m === "muster") neu.muster = api.zahl(0, 3);
      else if (m === "anzahl") neu.anzahl = api.zahl(1, 3);
      else neu.dreh = api.wahl([0, 90, 180, 270]);
      if (optionen.some(function (o) { return gleich(o, neu); })) continue;
      var test = M.map(function (z) { return z.slice(); }); test[lr][lc] = neu;
      if (passt(test, merkmale)) continue;      // would also fit a rule: not a clear wrong answer
      optionen.push(neu);
    }
    if (optionen.length < p.optionen) return null;
    var regel = aktiv.map(function (m) { return regelText(regelOk(M, m), m); }).join(" ");
    var fest = alle.filter(function (m) { return aktiv.indexOf(m) === -1 && m !== "dreh"; }).map(function (m) { return { form: "Form", muster: "Muster", anzahl: "Anzahl" }[m]; });
    if (fest.length) regel += " " + fest.join(" und ") + ": überall gleich.";
    return { art: "matrix", M: M, lr: lr, lc: lc, loesung: loesung, optionen: api.mischen(optionen), regel: regel };
  }
  void FORMNAME;
  /* for checks (?probe): the makers and the rule checker */
  BC.spiele.fehlendesstueck.test = { reihe: reihe, matrix: matrix, passt: passt, periodisch: periodisch, gleich: gleich };
})();
