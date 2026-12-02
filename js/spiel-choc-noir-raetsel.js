/* =====================================================================
   DARLINGS – Choc Noir, Detektiv-Akademie: the detective toolkit

   Every puzzle of the case files and of the academy is one of these
   modules. A module gets an empty element, its settings and a small
   helper object, and builds itself inside the element:

     NoirAkte.raetsel[typ](el, p, api) → { loesen(), tipp(), tasten, taste(name) }

       api.fertig()        the puzzle is solved
       api.fehler(text)    a wrong try (no penalty, Choc Noir comments)
       api.sag(text)       a short line under the puzzle
       api.ton(name)       a sound ("klick", "gut", "falsch", "ton0" … "ton3")

   The generators (NoirAkte.gen) make academy puzzles from a number (the
   seed), and every generated logic grid and timeline is checked to have
   exactly one solution before it is used.

   Only the arrow keys and the space bar are used. Everything that can be
   chosen carries data-nav, so the arrows move between them and the space
   bar presses the marked one (see spiel-choc-noir-kern.js).
   ===================================================================== */
(function () {
  "use strict";

  var N = window.NoirAkte = window.NoirAkte || {};

  /* ---------- small helpers ---------- */

  function rng(seed) {                       // mulberry32: the same seed gives the same puzzle
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function shuffle(r, list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function perms(n) {                        // all orders of 0 … n-1 (n ≤ 6)
    var out = [];
    (function go(cur, used) {
      if (cur.length === n) { out.push(cur.slice()); return; }
      for (var i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); go(cur, used); cur.pop(); used[i] = false; }
    })([], []);
    return out;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function knopf(cls, text, fn) {
    var b = el("button", "nk " + (cls || ""), text);
    b.type = "button";
    b.setAttribute("data-nav", "");
    b.addEventListener("click", function (ev) { ev.preventDefault(); fn(ev); });
    return b;
  }
  function leinwand(w, h) {
    var c = el("canvas", "nr-bild");
    c.width = w * 2; c.height = h * 2;
    var x = c.getContext("2d"); x.scale(2, 2);
    return { c: c, x: x };
  }

  N.util = { rng: rng, pick: pick, shuffle: shuffle, perms: perms, el: el, knopf: knopf, leinwand: leinwand };

  /* ---------- the people and places of the town (only introduced DARLINGS) ---------- */

  var LEUTE = [
    { id: "golden-standard", name: "Gold Standard", kurz: "GS" },
    { id: "dough-vinci", name: "Dough Vinci", kurz: "DV" },
    { id: "biscoff-break", name: "Biscoff Break", kurz: "BB" },
    { id: "charming-churro", name: "Charming Churro", kurz: "CC" },
    { id: "the-sweetheart", name: "Sweetheart", kurz: "SH" }
  ];
  var ORTE = [
    { name: "Café", in: "im Café" },
    { name: "Museum", in: "im Museum" },
    { name: "Atelier", in: "im Atelier" },
    { name: "Theater", in: "im Theater" },
    { name: "Bibliothek", in: "in der Bibliothek" },
    { name: "Werkstatt", in: "in der Werkstatt" },
    { name: "Festplatz", in: "auf dem Festplatz" },
    { name: "Promenade", in: "auf der Promenade" }
  ];
  var ZEITEN = ["14 Uhr", "15 Uhr", "16 Uhr", "17 Uhr", "18 Uhr"];
  var DINGE = [
    { name: "Pinsel", mit: "den Pinsel" }, { name: "Kaffeetasse", mit: "die Kaffeetasse" },
    { name: "Notenblatt", mit: "das Notenblatt" }, { name: "Rosette", mit: "die Rosette" },
    { name: "Schlüssel", mit: "den Schlüssel" }
  ];
  N.LEUTE = LEUTE; N.ORTE = ORTE;

  /* =====================================================================
     GENERATORS (academy, case of the day)
     ===================================================================== */

  /* --- logic grid: who was where (or: who came when / who had what) --- */
  function genGitter(seed, n, art) {
    var r = rng(seed);
    var leute = shuffle(r, LEUTE).slice(0, n);
    var spalten, kat;
    if (art === "zeit") { var s0 = Math.floor(r() * (ZEITEN.length - n + 1)); spalten = ZEITEN.slice(s0, s0 + n).map(function (z) { return { name: z, in: "um " + z }; }); kat = "Uhrzeit"; }
    else if (art === "ding") { spalten = shuffle(r, DINGE).slice(0, n).map(function (d) { return { name: d.name, in: d.mit }; }); kat = "Gegenstand"; }
    else { spalten = shuffle(r, ORTE).slice(0, n); kat = "Ort"; }
    var loesung = shuffle(r, leute.map(function (x, i) { return i; }));      // person i → column loesung[i]
    var pool = [];
    function satz(i, txt) { return leute[i].name + " " + txt; }
    for (var i = 0; i < n; i++) {
      for (var c = 0; c < n; c++) {
        if (loesung[i] === c) {
          pool.push({ w: 3, t: art === "zeit" ? satz(i, "kam " + spalten[c].in + ".") : art === "ding" ? satz(i, "hatte " + spalten[c].in + ".") : satz(i, "war " + spalten[c].in + "."), f: (function (i, c) { return function (p) { return p[i] === c; }; })(i, c) });
        } else {
          pool.push({ w: 1, t: art === "zeit" ? satz(i, "kam nicht " + spalten[c].in + ".") : art === "ding" ? satz(i, "hatte nicht " + spalten[c].in + ".") : satz(i, "war nicht " + spalten[c].in + "."), f: (function (i, c) { return function (p) { return p[i] !== c; }; })(i, c) });
          var c2 = loesung[i];
          var a = Math.min(c, c2), b = Math.max(c, c2);
          if (art !== "zeit") pool.push({ w: 1, t: art === "ding" ? satz(i, "hatte " + spalten[a].in + " oder " + spalten[b].in + ".") : satz(i, "war " + spalten[a].in + " oder " + spalten[b].in + "."), f: (function (i, a, b) { return function (p) { return p[i] === a || p[i] === b; }; })(i, a, b) });
        }
      }
      if (art === "zeit") {
        for (var j = 0; j < n; j++) if (j !== i) {
          if (loesung[i] < loesung[j]) pool.push({ w: 2, t: leute[i].name + " kam früher als " + leute[j].name + ".", f: (function (i, j) { return function (p) { return p[i] < p[j]; }; })(i, j) });
          if (loesung[i] === loesung[j] + 1) pool.push({ w: 2, t: leute[i].name + " kam genau eine Stunde nach " + leute[j].name + ".", f: (function (i, j) { return function (p) { return p[i] === p[j] + 1; }; })(i, j) });
        }
      }
    }
    var alle = perms(n);
    function zahl(hs) { var k = 0; for (var q = 0; q < alle.length; q++) { var ok = true; for (var h = 0; h < hs.length; h++) if (!hs[h].f(alle[q])) { ok = false; break; } if (ok) k++; } return k; }
    // harder puzzles prefer weak clues; build up until one solution is left, then drop what is not needed
    var sorted = shuffle(r, pool).sort(function (x, y) { return (n >= 4 ? x.w - y.w : y.w - x.w) * (r() < 0.75 ? 1 : 0); });
    var hs = [];
    for (var k = 0; k < sorted.length && zahl(hs) > 1; k++) hs.push(sorted[k]);
    for (var d = hs.length - 1; d >= 0; d--) { var ohne = hs.slice(0, d).concat(hs.slice(d + 1)); if (zahl(ohne) === 1) hs = ohne; }
    return {
      typ: "gitter", kat: kat, zeilen: leute.map(function (x) { return x.name; }), spalten: spalten.map(function (x) { return x.name; }),
      hinweise: shuffle(r, hs).map(function (h) { return h.t; }), loesung: loesung, eindeutig: zahl(hs) === 1
    };
  }

  /* --- timeline: put events in order --- */
  var EREIGNISSE = [
    "Gold Standard schliesst das Café auf.", "Biscoff Break verschüttet seinen Kaffee.", "Dough Vinci holt neue Farbe.",
    "Charming Churro probt ihren Tanz.", "Sweetheart giesst die Blumen.", "Der Postbote bringt ein Paket.",
    "Die Kirchenglocke schlägt.", "Ein Fenster geht kaputt.", "Jemand pfeift ein Lied.", "Das Licht im Museum geht aus.",
    "Die Brücke wird gefegt.", "Ein Hund bellt am Fluss."
  ];
  function genZeit(seed, n) {
    var r = rng(seed);
    var ev = shuffle(r, EREIGNISSE).slice(0, n);   // ev[k] happens at position k
    var pool = [];
    function kurz(i) { return "«" + ev[i].replace(/\.$/, "") + "»"; }
    for (var i = 0; i < n; i++) {
      if (i === 0) pool.push({ t: "Ganz zuerst: " + kurz(i) + ".", f: function (p) { return p[0] === 0; } });
      if (i === n - 1) pool.push({ t: "Ganz zuletzt: " + kurz(i) + ".", f: (function (i) { return function (p) { return p[n - 1] === i; }; })(i) });
      for (var j = 0; j < n; j++) if (i !== j) {
        if (i < j) pool.push({ t: kurz(i) + " passiert vor " + kurz(j) + ".", f: (function (i, j) { return function (p) { return p.indexOf(i) < p.indexOf(j); }; })(i, j) });
        if (j === i + 1) pool.push({ t: "Direkt nach " + kurz(i) + " kommt " + kurz(j) + ".", f: (function (i, j) { return function (p) { return p.indexOf(j) === p.indexOf(i) + 1; }; })(i, j) });
      }
    }
    var alle = perms(n);
    function zahl(hs) { var k = 0; for (var q = 0; q < alle.length; q++) { var ok = true; for (var h = 0; h < hs.length; h++) if (!hs[h].f(alle[q])) { ok = false; break; } if (ok) k++; } return k; }
    var s = shuffle(r, pool), hs = [];
    for (var k = 0; k < s.length && zahl(hs) > 1; k++) hs.push(s[k]);
    for (var d = hs.length - 1; d >= 0; d--) { var ohne = hs.slice(0, d).concat(hs.slice(d + 1)); if (zahl(ohne) === 1) hs = ohne; }
    return { typ: "zeitstrahl", karten: ev.slice(), hinweise: shuffle(r, hs).map(function (h) { return h.t; }), eindeutig: zahl(hs) === 1, start: shuffle(r, ev.map(function (x, i) { return i; })) };
  }

  /* --- secret writing --- */
  var WOERTER = ["KEKS", "PINSEL", "KAFFEE", "ROSETTE", "MASKE", "SPUR", "TATORT", "LUPE", "FARBE", "BRIEF", "BUEHNE", "ZIMT", "MUSEUM", "SCHATZ", "RAETSEL", "DETEKTIV", "KAKAO", "BRUECKE", "LATERNE", "GEHEIM"];
  var SYMBOLE = ["★", "♥", "♦", "♣", "♠", "●", "▲", "■", "◆", "☀", "☂", "☾", "✿", "✚", "✦", "⬟", "♪", "⚑", "✈", "☘", "⌘", "✪", "⬢", "❖", "✧", "☁"];
  function genCode(seed, stufe) {
    var r = rng(seed);
    var art = ["zahl", "spiegel", "verschiebung", "symbol"][Math.min(3, Math.floor(stufe / 3))];
    if (stufe >= 9) art = pick(r, ["zahl", "spiegel", "verschiebung", "symbol"]);
    var wort = pick(r, WOERTER.filter(function (w) { return w.length <= 4 + Math.floor(stufe / 2); }));
    var p = { typ: "code", art: art, wort: wort };
    if (art === "verschiebung") p.schritt = 1 + Math.floor(r() * Math.min(3, 1 + Math.floor(stufe / 3)));
    if (art === "symbol") {
      var abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), sym = shuffle(r, SYMBOLE);
      p.schluessel = {}; abc.forEach(function (b, i) { p.schluessel[b] = sym[i]; });
      p.vorgabe = stufe >= 11 ? 1 : 0;           // hardest: one letter is not in the key, guess it from the word
    }
    return p;
  }

  /* --- matching prints --- */
  function genSpur(seed, stufe, art) {
    var r = rng(seed);
    art = art || (stufe % 2 ? "schuh" : "finger");
    var n = Math.min(6, 3 + Math.floor(stufe / 3));
    var dims = art === "finger" ? [3, 4, 4, 3] : [2, 3, 4, 2];          // possible values per feature
    function zufall() { return dims.map(function (d) { return Math.floor(r() * d); }); }
    var ziel = zufall(), kand = [], gleich = function (a, b) { return a.join() === b.join(); };
    var abw = stufe >= 6 ? 1 : 2;                                          // harder: differs in only one detail
    while (kand.length < n - 1) {
      var k = ziel.slice(), idx = shuffle(r, [0, 1, 2, 3]).slice(0, abw);
      idx.forEach(function (q) { k[q] = (k[q] + 1 + Math.floor(r() * (dims[q] - 1))) % dims[q]; });
      if (!gleich(k, ziel) && !kand.some(function (x) { return gleich(x, k); })) kand.push(k);
    }
    var richtig = Math.floor(r() * n);
    kand.splice(richtig, 0, ziel.slice());
    var treffer = kand.filter(function (x) { return gleich(x, ziel); }).length;
    return { typ: "spur", art: art, ziel: ziel, kandidaten: kand, richtig: richtig, eindeutig: treffer === 1 };
  }

  /* --- find the original (described in words) --- */
  var ORIGINAL = {
    rosette: { dims: [["blau", "rot", "grün"], ["1", "2", "3"], ["8 Zacken", "12 Zacken"], ["Goldrand", "Silberrand"]],
      satz: function (v) { return ["Das Band ist " + v[0] + ".", "In der Mitte steht eine " + v[1] + ".", "Sie hat " + v[2] + ".", "Sie hat einen " + v[3] + "."]; } },
    kiste: { dims: [["Herz", "Stern", "Tasse"], ["rote", "blaue"], ["3", "5", "8"], ["offen", "zugeklebt"]],
      satz: function (v) { return ["Der Stempel zeigt ein" + (v[0] === "Tasse" ? "e " : "en ") + v[0] + ".", "Sie ist mit " + v[1] + " Schnur verschnürt.", "Auf der Seite steht die Nummer " + v[2] + ".", "Der Deckel ist " + v[3] + "."]; } },
    signatur: { dims: [["DV", "D.V.", "Dv"], ["mit Kringel", "ohne Kringel"], ["rosa", "grün", "gelb"], ["unterstrichen", "nicht unterstrichen"]],
      satz: function (v) { return ["Er schreibt «" + v[0] + "».", "Unterschrift " + v[1] + ".", "Der Farbtropfen ist " + v[2] + ".", "Sie ist " + v[3] + "."]; } },
    brief: { dims: [["Herz", "Punkt", "Kreis"], ["schräg", "gerade"], ["rot", "blau", "schwarz"], ["mit Schnörkel", "ohne Schnörkel"]],
      satz: function (v) { return ["Auf dem i sitzt ein " + v[0] + ".", "Die Schrift steht " + v[1] + ".", "Die Tinte ist " + v[2] + ".", "Die Buchstaben sind " + v[3] + "."]; } },
    pinsel: { dims: [["rot", "blau", "gelb"], ["lang", "kurz"], ["Holz", "Metall"], ["sauber", "voller Farbe"]],
      satz: function (v) { return ["Der Griff ist " + v[0] + ".", "Die Haare sind " + v[1] + ".", "Die Zwinge ist aus " + v[2] + ".", "Er ist " + v[3] + "."]; } }
  };
  function genOriginal(seed, stufe, art) {
    var r = rng(seed);
    art = art || pick(r, ["rosette", "kiste", "signatur", "pinsel"]);
    var D = ORIGINAL[art], dims = D.dims.map(function (d) { return d.length; });
    var n = Math.min(6, 3 + Math.floor(stufe / 3));
    var ziel = dims.map(function (d) { return Math.floor(r() * d); });
    var kand = [], gleich = function (a, b) { return a.join() === b.join(); };
    while (kand.length < n - 1) {
      var k = ziel.slice(), q = Math.floor(r() * 4);
      k[q] = (k[q] + 1 + Math.floor(r() * (dims[q] - 1))) % dims[q];
      if (stufe < 4) { var q2 = (q + 1 + Math.floor(r() * 3)) % 4; k[q2] = (k[q2] + 1 + Math.floor(r() * (dims[q2] - 1))) % dims[q2]; }
      if (!gleich(k, ziel) && !kand.some(function (x) { return gleich(x, k); })) kand.push(k);
    }
    var richtig = Math.floor(r() * n);
    kand.splice(richtig, 0, ziel);
    return { typ: "original", art: art, ziel: ziel, kandidaten: kand, richtig: richtig,
      beschreibung: D.satz(ziel.map(function (v, i) { return D.dims[i][v]; })) };
  }

  /* --- spot the difference on a painted room --- */
  var SZENEN = ["ort-terrasse", "ort-theater", "ort-promenade", "ort-zimmer"];
  var DINGSYM = ["☕", "🖌️", "📚", "🎨", "🔑", "🍪", "🎀", "🕯️", "🌷", "🧦", "🎩", "📯", "⏰", "🧸", "🍋", "🪁"];
  function genFehler(seed, stufe, bild) {
    var r = rng(seed);
    var anzahl = Math.min(7, 3 + Math.floor(stufe / 2)), n = anzahl + 4;
    var syms = shuffle(r, DINGSYM), obj = [];
    for (var tries = 0; obj.length < n && tries < 500; tries++) {
      var o = { e: syms[obj.length % syms.length], x: 8 + r() * 84, y: 18 + r() * 70, s: 1 };
      if (obj.every(function (q) { return Math.hypot(q.x - o.x, (q.y - o.y) * 0.56) > 11; })) obj.push(o);
    }
    var arten = ["weg", "anders", "verschoben", "gross"];
    var diff = shuffle(r, obj.map(function (o, i) { return i; })).slice(0, anzahl).map(function (i) {
      var a = pick(r, arten), d = { i: i, art: a };
      if (a === "anders") d.e2 = syms[(n + i) % syms.length];
      if (a === "verschoben") { d.dx = (r() < 0.5 ? -1 : 1) * (5 + r() * 4); d.dy = (r() < 0.5 ? -1 : 1) * (4 + r() * 4); }
      return d;
    });
    return { typ: "fehler", bild: bild || pick(r, SZENEN), objekte: obj, unterschiede: diff };
  }

  /* --- sound memory --- */
  function genTon(seed, stufe) {
    var r = rng(seed), folge = [];
    for (var i = 0; i < 3 + Math.floor(stufe / 2); i++) folge.push(Math.floor(r() * 4));
    return { typ: "ton", folge: folge };
  }

  /* --- watching people move --- */
  function genBeobachten(seed, stufe) {
    var r = rng(seed);
    var leute = shuffle(r, LEUTE).slice(0, Math.min(4, 2 + Math.floor(stufe / 3)));
    var orte = shuffle(r, ORTE).slice(0, 4);
    var schritte = 3 + Math.floor(stufe / 3), pos = [];
    var jetzt = leute.map(function () { return Math.floor(r() * 4); });
    pos.push(jetzt.slice());
    for (var s = 1; s < schritte; s++) {
      var wer = Math.floor(r() * leute.length), wohin = (jetzt[wer] + 1 + Math.floor(r() * 3)) % 4;
      jetzt[wer] = wohin; pos.push(jetzt.slice());
    }
    var letzte = pos[pos.length - 1];
    // question: where is X at the end? (choices: the four places)
    var w = Math.floor(r() * leute.length);
    return { typ: "beobachten", leute: leute.map(function (x) { return x.id; }), namen: leute.map(function (x) { return x.name; }),
      orte: orte.map(function (o) { return o.name; }), schritte: pos,
      frage: "Wo ist " + leute[w].name + " am Schluss?", optionen: orte.map(function (o) { return o.name; }), richtig: letzte[w] };
  }

  /* --- torn note --- */
  var ZETTEL = [
    ["Treffpunkt:", "Brücke beim", "Museum, 18 Uhr"], ["Nicht vergessen:", "Schneebesen", "polieren!"], ["Geheim!", "Der Schlüssel", "liegt im Buch"],
    ["Einkauf:", "Zimt, Zucker,", "Kakao, Mehl"], ["Liebe Grüsse", "aus der", "Werkstatt"], ["Der Code", "ist", "4 – 7 – 2"]
  ];
  function genZettel(seed, stufe) {
    var r = rng(seed);
    var rast = stufe < 3 ? [2, 2] : stufe < 6 ? [3, 2] : stufe < 9 ? [3, 3] : [4, 3];
    return { typ: "zettel", zeilen: pick(r, ZETTEL), spalten: rast[0], reihen: rast[1], seed: seed };
  }

  N.gen = { gitter: genGitter, zeitstrahl: genZeit, code: genCode, spur: genSpur, original: genOriginal, fehler: genFehler, ton: genTon, beobachten: genBeobachten, zettel: genZettel };

  /* =====================================================================
     MODULES
     ===================================================================== */
  var R = N.raetsel = {};

  /* ---------- logic grid ---------- */
  R.gitter = function (host, p, api) {
    var n = p.zeilen.length, m = p.spalten.length, wert = [];
    for (var i = 0; i < n; i++) { wert.push([]); for (var j = 0; j < m; j++) wert[i].push(0); }
    var box = el("div", "nr-gitter-wrap");
    var hin = el("ul", "nr-hinweise");
    p.hinweise.forEach(function (h) { hin.appendChild(el("li", "", h)); });
    var tab = el("div", "nr-gitter");
    tab.style.gridTemplateColumns = "minmax(5.5em, auto) repeat(" + m + ", minmax(2.6em, 1fr))";
    tab.appendChild(el("div", "nr-gk", p.kat || ""));
    p.spalten.forEach(function (s) { tab.appendChild(el("div", "nr-gk nr-gk--oben", s)); });
    var zellen = [];
    for (var a = 0; a < n; a++) {
      tab.appendChild(el("div", "nr-gk nr-gk--links", p.zeilen[a]));
      zellen.push([]);
      for (var b = 0; b < m; b++) {
        (function (a, b) {
          var z = knopf("nr-zelle", "", function () { wert[a][b] = (wert[a][b] + 1) % 3; zeichne(); api.ton("klick"); pruefe(false); });
          z.setAttribute("aria-label", p.zeilen[a] + ", " + p.spalten[b]);
          zellen[a].push(z); tab.appendChild(z);
        })(a, b);
      }
    }
    function zeichne() {
      for (var a = 0; a < n; a++) for (var b = 0; b < m; b++) {
        var z = zellen[a][b]; z.textContent = ["", "✓", "×"][wert[a][b]];
        z.classList.toggle("is-ja", wert[a][b] === 1); z.classList.toggle("is-nein", wert[a][b] === 2);
      }
    }
    var fertig = false;
    function pruefe(laut) {
      if (fertig) return;
      var ja = 0, falsch = 0;
      for (var a = 0; a < n; a++) for (var b = 0; b < m; b++) if (wert[a][b] === 1) { ja++; if (p.loesung[a] !== b) falsch++; }
      if (ja === n && falsch === 0) { fertig = true; api.fertig(); return; }
      if (laut) {
        if (falsch) api.fehler(falsch === 1 ? "Ein Häkchen passt noch nicht zu den Hinweisen." : falsch + " Häkchen passen noch nicht zu den Hinweisen.");
        else api.fehler("Es fehlen noch Häkchen. In jede Zeile gehört genau eins.");
      }
    }
    box.appendChild(hin); box.appendChild(tab);
    var zeile = el("div", "nr-reihe");
    zeile.appendChild(knopf("nk--haupt", "Prüfen", function () { pruefe(true); }));
    box.appendChild(zeile);
    box.appendChild(el("p", "nr-klein", "Feld antippen oder Leertaste: ✓ heisst «ja», × heisst «nein», nochmal: leer."));
    host.appendChild(box);
    return {
      loesen: function () { for (var a = 0; a < n; a++) for (var b = 0; b < m; b++) wert[a][b] = p.loesung[a] === b ? 1 : 2; zeichne(); pruefe(false); },
      tipp: function () {
        for (var a = 0; a < n; a++) { var b = p.loesung[a]; if (wert[a][b] !== 1) return "Schau dir " + p.zeilen[a] + " genau an. Streiche zuerst alles, was nicht geht."; }
        return "Jede Zeile braucht genau ein Häkchen, jede Spalte auch.";
      },
      erstes: zellen[0][0]
    };
  };

  /* ---------- timeline: swap cards until the order is right ---------- */
  function tauschListe(host, p, api, opt) {
    var ordnung = (p.start || p.karten.map(function (x, i) { return i; }).reverse()).slice();
    var gewaehlt = -1, fertig = false;
    var liste = el("ol", "nr-tausch " + (opt.cls || ""));
    function zeichne() {
      liste.textContent = "";
      ordnung.forEach(function (k, pos) {
        var li = el("li");
        var b = knopf("nr-karte" + (pos === gewaehlt ? " is-gewaehlt" : ""), "", function () { waehle(pos); });
        if (opt.zeit) b.appendChild(el("span", "nr-karte-nr", opt.zeit(pos)));
        b.appendChild(el("span", "", p.karten[k]));
        li.appendChild(b); liste.appendChild(li);
      });
    }
    function waehle(pos) {
      if (fertig) return;
      if (gewaehlt < 0) { gewaehlt = pos; api.ton("klick"); api.sag("Jetzt die Karte wählen, mit der sie den Platz tauschen soll."); }
      else if (gewaehlt === pos) { gewaehlt = -1; api.sag(""); }
      else { var t = ordnung[gewaehlt]; ordnung[gewaehlt] = ordnung[pos]; ordnung[pos] = t; gewaehlt = -1; api.ton("klick"); api.sag(""); }
      var fokus = pos;
      zeichne();
      if (api.fokus) api.fokus(liste.querySelectorAll(".nr-karte")[fokus]);
    }
    function richtig() { return ordnung.every(function (k, i) { return k === i; }); }
    host.appendChild(liste);
    var zeile = el("div", "nr-reihe");
    zeile.appendChild(knopf("nk--haupt", "Prüfen", function () {
      if (fertig) return;
      if (richtig()) { fertig = true; api.fertig(); }
      else { var falsch = ordnung.filter(function (k, i) { return k !== i; }).length; api.fehler(falsch + " Karten liegen noch am falschen Platz."); }
    }));
    host.appendChild(zeile);
    zeichne();
    return {
      loesen: function () { ordnung = p.karten.map(function (x, i) { return i; }); gewaehlt = -1; zeichne(); fertig = true; api.fertig(); },
      tipp: function () {
        for (var i = 0; i < ordnung.length; i++) if (ordnung[i] !== i) return "An Platz " + (i + 1) + " gehört: «" + p.karten[i] + "».";
        return "Alles liegt richtig. Jetzt «Prüfen».";
      }
    };
  }
  R.zeitstrahl = function (host, p, api) {
    if (p.hinweise && p.hinweise.length) {
      var hin = el("ul", "nr-hinweise");
      p.hinweise.forEach(function (h) { hin.appendChild(el("li", "", h)); });
      host.appendChild(hin);
    }
    host.appendChild(el("p", "nr-klein", "Karte wählen, dann die Karte, mit der sie tauschen soll. Oben ist das Erste."));
    return tauschListe(host, p, api, { cls: "nr-tausch--zeit", zeit: function (pos) { return p.uhr ? p.uhr[pos] : String(pos + 1); } });
  };

  /* ---------- secret writing ---------- */
  var ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  R.code = function (host, p, api) {
    var wort = p.wort, n = wort.length, ein = [];
    for (var i = 0; i < n; i++) ein.push(-1);
    var anzeige = el("div", "nr-geheim");
    if (p.art === "zahl") anzeige.textContent = wort.split("").map(function (b) { return ABC.indexOf(b) + 1; }).join(" – ");
    else if (p.art === "verschiebung") anzeige.textContent = wort.split("").map(function (b) { return ABC[(ABC.indexOf(b) + p.schritt) % 26]; }).join(" ");
    else if (p.art === "spiegel") { anzeige.textContent = wort; anzeige.classList.add("is-spiegel"); }
    else anzeige.textContent = wort.split("").map(function (b) { return p.schluessel[b]; }).join(" ");
    host.appendChild(anzeige);
    var hilfe = el("div", "nr-schluessel");
    if (p.art === "zahl") hilfe.textContent = "A = 1, B = 2, C = 3 … Z = 26";
    else if (p.art === "verschiebung") hilfe.textContent = "Jeder Buchstabe ist " + p.schritt + (p.schritt === 1 ? " Platz" : " Plätze") + " weiter hinten im ABC. Geh zurück!";
    else if (p.art === "spiegel") hilfe.textContent = "Spiegelschrift: Halte sie in Gedanken vor einen Spiegel.";
    if (p.art === "zahl" || p.art === "verschiebung") {
      var reihe = el("div", "nr-abc");
      ABC.split("").forEach(function (b, i) { var s = el("span", "", b); s.appendChild(el("small", "", String(i + 1))); reihe.appendChild(s); });
      hilfe.appendChild(reihe);
    }
    if (p.art === "symbol") {
      var fehlt = {};
      if (p.vorgabe) { var mitte = wort[Math.floor(n / 2)]; fehlt[mitte] = true; }
      if (p.ohne) p.ohne.split("").forEach(function (b) { fehlt[b] = true; });
      var tafel = el("div", "nr-abc nr-abc--sym");
      ABC.split("").forEach(function (b) {
        var s = el("span", "", fehlt[b] ? "?" : p.schluessel[b]);
        s.appendChild(el("small", "", b)); tafel.appendChild(s);
      });
      hilfe.appendChild(tafel);
    }
    if (p.extra) hilfe.appendChild(el("p", "nr-klein", p.extra));
    host.appendChild(hilfe);
    var slots = el("div", "nr-slots"), kn = [];
    function zeige() { kn.forEach(function (k, i) { k.b.textContent = ein[i] < 0 ? "_" : ABC[ein[i]]; }); }
    for (var s = 0; s < n; s++) {
      (function (s) {
        var spalte = el("div", "nr-slot");
        var auf = knopf("nr-pfeil", "▲", function () { dreh(s, -1); });
        var b = knopf("nr-buchstabe", "_", function () { dreh(s, 1); });
        b.setAttribute("data-slot", String(s));
        var ab = knopf("nr-pfeil", "▼", function () { dreh(s, 1); });
        auf.removeAttribute("data-nav"); ab.removeAttribute("data-nav");
        spalte.appendChild(auf); spalte.appendChild(b); spalte.appendChild(ab);
        slots.appendChild(spalte); kn.push({ b: b });
      })(s);
    }
    var fertig = false;
    function dreh(s, d) {
      if (fertig) return;
      ein[s] = ein[s] < 0 ? (d > 0 ? 0 : 25) : (ein[s] + d + 26) % 26;
      zeige(); api.ton("klick");
      if (ein.every(function (v, i) { return v >= 0 && ABC[v] === wort[i]; })) { fertig = true; slots.classList.add("is-richtig"); api.fertig(); }
      else if (ein.every(function (v) { return v >= 0; })) api.sag("Das Schloss ist anderer Meinung.");
    }
    host.appendChild(slots);
    host.appendChild(el("p", "nr-klein", "Buchstaben wählen und mit ↑ ↓ drehen (oder ▲ ▼ antippen). Stimmt das Wort, geht es von selbst weiter."));
    zeige();
    return {
      loesen: function () { for (var i = 0; i < n; i++) ein[i] = ABC.indexOf(wort[i]); zeige(); fertig = true; api.fertig(); },
      tipp: function () {
        for (var i = 0; i < n; i++) if (ein[i] < 0 || ABC[ein[i]] !== wort[i]) return "Der " + (i + 1) + ". Buchstabe ist ein «" + wort[i] + "».";
        return "";
      },
      taste: function (name, fokus) {
        if ((name === "up" || name === "down") && fokus && fokus.hasAttribute("data-slot")) { dreh(Number(fokus.getAttribute("data-slot")), name === "up" ? -1 : 1); return true; }
        return false;
      }
    };
  };

  /* ---------- drawing prints and objects ---------- */
  var FARBEN = { rot: "#D8463B", blau: "#3D6FD1", "grün": "#3F9B57", gelb: "#E8B52E", rosa: "#E46FA6", schwarz: "#2A1A14" };
  function zeichneSpur(x, art, f, w, h) {
    x.save();
    x.fillStyle = "#F6EAD2"; x.fillRect(0, 0, w, h);
    x.translate(w / 2, h / 2);
    if (art === "finger") {
      x.strokeStyle = "#3A1D12"; x.lineWidth = 1.6;
      var muster = f[0], linien = 5 + f[1], punkt = f[2], gabel = f[3];
      for (var i = 0; i < linien; i++) {
        var rr = 6 + i * 5;
        x.beginPath();
        if (muster === 0) x.arc(0, 18, rr + 6, Math.PI * 1.08, Math.PI * 1.92);
        else if (muster === 1) { x.ellipse(-4 + i * 0.4, 0, rr * 0.8, rr, 0.35, Math.PI * 0.15, Math.PI * 1.75); }
        else x.ellipse(0, 0, rr * 0.75, rr, 0, 0, Math.PI * 2);
        x.stroke();
      }
      x.fillStyle = "#C8392D";
      if (punkt < 3) { var a = [0.6, 2.2, 4.0][punkt]; x.beginPath(); x.arc(Math.cos(a) * 18, Math.sin(a) * 22, 3.2, 0, Math.PI * 2); x.fill(); }
      x.strokeStyle = "#C8392D"; x.lineWidth = 2.4;
      var ga = [-0.6, 1.2, 2.8][gabel];
      x.beginPath(); x.moveTo(Math.cos(ga) * 14, Math.sin(ga) * 16); x.lineTo(Math.cos(ga) * 26, Math.sin(ga) * 30); x.stroke();
      x.beginPath(); x.moveTo(Math.cos(ga) * 20, Math.sin(ga) * 23); x.lineTo(Math.cos(ga + 0.35) * 28, Math.sin(ga + 0.35) * 31); x.stroke();
    } else {
      x.fillStyle = "#3A1D12";
      var rund = f[0] === 0;
      x.beginPath();
      if (rund) x.ellipse(0, -8, 17, 26, 0, 0, Math.PI * 2); else { x.moveTo(-15, -36); x.lineTo(15, -36); x.lineTo(18, 12); x.lineTo(-18, 12); x.closePath(); }
      x.fill();
      if (f[3] === 0) { x.beginPath(); x.ellipse(0, 30, 13, 9, 0, 0, Math.PI * 2); x.fill(); }
      else { x.fillRect(-4, 20, 8, 18); }
      x.strokeStyle = "#F6EAD2"; x.lineWidth = 2;
      var st = f[1];
      for (var k = -3; k <= 3; k++) {
        x.beginPath();
        if (st === 0) { x.moveTo(-14, k * 6 - 8); x.lineTo(14, k * 6 - 8); }
        else if (st === 1) { x.moveTo(k * 4, -30); x.lineTo(k * 4, 8); }
        else { x.moveTo(-14, k * 6 - 8); x.lineTo(-5, k * 6 - 4); x.lineTo(5, k * 6 - 8); x.lineTo(14, k * 6 - 4); }
        x.stroke();
      }
      x.fillStyle = "#F2B632";
      for (var d = 0; d < f[2]; d++) { x.beginPath(); x.arc(-9 + d * 6, 4, 2.4, 0, Math.PI * 2); x.fill(); }
    }
    x.restore();
  }
  function zeichneDing(x, art, f, w, h) {
    var D = ORIGINAL[art], v = f.map(function (q, i) { return D.dims[i][q]; });
    x.save(); x.fillStyle = "#F6EAD2"; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2);
    if (art === "rosette") {
      var zack = v[2] === "8 Zacken" ? 8 : 12, band = FARBEN[v[0] === "grün" ? "grün" : v[0]];
      x.fillStyle = band; x.beginPath(); x.moveTo(-10, 6); x.lineTo(-18, 40); x.lineTo(-8, 34); x.lineTo(-2, 42); x.lineTo(0, 8); x.fill();
      x.beginPath(); x.moveTo(10, 6); x.lineTo(18, 40); x.lineTo(8, 34); x.lineTo(2, 42); x.lineTo(0, 8); x.fill();
      x.beginPath();
      for (var i = 0; i < zack * 2; i++) { var a = i / (zack * 2) * Math.PI * 2, rr = i % 2 ? 22 : 28; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr - 6); }
      x.closePath(); x.fill();
      x.strokeStyle = v[3] === "Goldrand" ? "#E8B52E" : "#B9BEC6"; x.lineWidth = 4; x.stroke();
      x.fillStyle = "#FFF6E1"; x.beginPath(); x.arc(0, -6, 13, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#3A1D12"; x.font = "bold 16px Andika, Verdana, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(v[1], 0, -5);
    } else if (art === "kiste") {
      x.fillStyle = "#C08A55"; x.fillRect(-30, -24, 60, 46);
      x.strokeStyle = "#6B4426"; x.lineWidth = 2; x.strokeRect(-30, -24, 60, 46);
      if (v[3] === "offen") { x.fillStyle = "#8A5C34"; x.beginPath(); x.moveTo(-30, -24); x.lineTo(-38, -36); x.lineTo(22, -36); x.lineTo(30, -24); x.fill(); }
      else { x.fillStyle = "#E8D9B0"; x.fillRect(-30, -27, 60, 6); }
      x.strokeStyle = v[1] === "rote" ? "#D8463B" : "#3D6FD1"; x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, -24); x.lineTo(0, 22); x.moveTo(-30, 0); x.lineTo(30, 0); x.stroke();
      x.fillStyle = "#3A1D12"; x.font = "bold 13px Andika, Verdana, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(v[0] === "Herz" ? "♥" : v[0] === "Stern" ? "★" : "☕", -16, -12);
      x.fillText(v[2], 17, 12);
    } else if (art === "signatur") {
      x.fillStyle = FARBEN[v[2]]; x.beginPath(); x.arc(30, 10, 5, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#2A1A14"; x.font = "34px 'Londrina Solid', 'Bagel Fat One', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.save(); x.rotate(-0.12); x.fillText(v[0], -4, -4); x.restore();
      if (v[1] === "mit Kringel") { x.strokeStyle = "#2A1A14"; x.lineWidth = 2; x.beginPath(); x.arc(-34, -14, 7, 0, Math.PI * 1.7); x.stroke(); }
      if (v[3] === "unterstrichen") { x.strokeStyle = "#2A1A14"; x.lineWidth = 3; x.beginPath(); x.moveTo(-34, 22); x.quadraticCurveTo(0, 30, 30, 18); x.stroke(); }
    } else if (art === "brief") {
      x.strokeStyle = FARBEN[v[2]]; x.fillStyle = FARBEN[v[2]]; x.lineWidth = 2.2;
      x.save(); if (v[1] === "schräg") x.transform(1, 0, -0.3, 1, 0, 0);
      x.font = (v[3] === "mit Schnörkel" ? "italic " : "") + "26px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText("Lieb", -6, 4);
      x.beginPath(); x.moveTo(24, 14); x.lineTo(24, -2); x.stroke();
      if (v[0] === "Herz") { x.beginPath(); x.moveTo(24, -6); x.bezierCurveTo(18, -14, 14, -6, 24, 0); x.bezierCurveTo(34, -6, 30, -14, 24, -6); x.fill(); }
      else if (v[0] === "Punkt") { x.beginPath(); x.arc(24, -8, 2.6, 0, Math.PI * 2); x.fill(); }
      else { x.beginPath(); x.arc(24, -9, 4, 0, Math.PI * 2); x.stroke(); }
      if (v[3] === "mit Schnörkel") { x.beginPath(); x.moveTo(-40, 18); x.bezierCurveTo(-20, 30, 10, 6, 34, 22); x.stroke(); }
      x.restore();
    } else if (art === "pinsel") {
      x.save(); x.rotate(-0.6);
      x.fillStyle = FARBEN[v[0]]; x.fillRect(-4, -4, 8, 44);
      x.fillStyle = v[2] === "Holz" ? "#A0703F" : "#B9BEC6"; x.fillRect(-5, -14, 10, 12);
      x.fillStyle = v[3] === "sauber" ? "#E8D9B0" : "#C8392D";
      var lang = v[1] === "lang" ? 22 : 12;
      x.beginPath(); x.moveTo(-5, -14); x.quadraticCurveTo(0, -14 - lang * 1.6, 5, -14); x.fill();
      if (v[3] !== "sauber") { x.fillStyle = "#3D6FD1"; x.beginPath(); x.arc(2, -16 - lang * 0.5, 3, 0, Math.PI * 2); x.fill(); }
      x.restore();
    }
    x.restore();
  }
  N.zeichneSpur = zeichneSpur; N.zeichneDing = zeichneDing;

  function bildWahl(host, p, api, zeichner, art) {
    var reihe = el("div", "nr-wahl"), fertig = false;
    if (p.ziel && art === "spur") {
      var probe = el("div", "nr-probe");
      probe.appendChild(el("span", "nr-klein", p.probeText || "Die Spur vom Tatort:"));
      var lw = leinwand(96, 96); zeichner(lw.x, p.art, p.ziel, 96, 96); probe.appendChild(lw.c);
      host.appendChild(probe);
    }
    if (p.beschreibung) {
      var bes = el("ul", "nr-hinweise");
      p.beschreibung.forEach(function (s) { bes.appendChild(el("li", "", s)); });
      host.appendChild(bes);
    }
    var kn = [];
    p.kandidaten.forEach(function (k, i) {
      var b = knopf("nr-bildknopf", "", function () {
        if (fertig) return;
        if (i === p.richtig) { fertig = true; b.classList.add("is-richtig"); api.fertig(); }
        else { b.classList.add("is-falsch"); api.fehler(p.falschText || "Fast. Aber ein Detail ist anders."); }
      });
      var lw = leinwand(88, 88); zeichner(lw.x, p.art, k, 88, 88);
      b.appendChild(lw.c);
      if (p.namen) b.appendChild(el("span", "nr-name", p.namen[i]));
      b.setAttribute("aria-label", p.namen ? p.namen[i] : "Möglichkeit " + (i + 1));
      kn.push(b); reihe.appendChild(b);
    });
    host.appendChild(reihe);
    return {
      loesen: function () { fertig = true; kn[p.richtig].classList.add("is-richtig"); api.fertig(); },
      tipp: function () { return p.tipp || "Vergleiche ein Detail nach dem anderen: zuerst die Form, dann die Muster, dann die Farben."; }
    };
  }
  R.spur = function (host, p, api) { return bildWahl(host, p, api, zeichneSpur, "spur"); };
  R.original = function (host, p, api) { return bildWahl(host, p, api, zeichneDing, "original"); };

  /* ---------- spot the difference (a pointer moves over the picture) ---------- */
  R.fehler = function (host, p, api) {
    var wrap = el("div", "nr-fehler");
    function bild(titel, nachher) {
      var f = el("figure", "nr-fbild");
      f.appendChild(el("figcaption", "", titel));
      var b = el("div", "nr-fflaeche");
      var img = el("img"); img.src = "../images/spiel/sh/" + p.bild + ".webp"; img.alt = ""; img.draggable = false;
      b.appendChild(img);
      p.objekte.forEach(function (o, i) {
        var d = null;
        p.unterschiede.forEach(function (u) { if (u.i === i) d = u; });
        if (nachher && d && d.art === "weg") return;
        var s = el("span", "nr-ding", nachher && d && d.art === "anders" ? d.e2 : o.e);
        var x = o.x, y = o.y;
        if (nachher && d && d.art === "verschoben") { x += d.dx; y += d.dy; }
        s.style.left = x + "%"; s.style.top = y + "%";
        if (nachher && d && d.art === "gross") s.style.fontSize = "1.9em";
        b.appendChild(s);
      });
      f.appendChild(b);
      return { f: f, b: b };
    }
    var vor = bild(p.titelVor || "Vorher (Foto)", false), nach = bild(p.titelNach || "Jetzt", true);
    wrap.appendChild(vor.f); wrap.appendChild(nach.f);
    host.appendChild(wrap);
    var stand = el("p", "nr-klein");
    host.appendChild(stand);
    var gefunden = [];
    function zeigeStand() { stand.textContent = "Gefunden: " + gefunden.length + " von " + p.unterschiede.length + ". Zeiger mit den Pfeilen bewegen, Leertaste markiert (oder direkt antippen)."; }
    zeigeStand();
    var fertig = false;
    function ort(u) { var o = p.objekte[u.i]; return { x: o.x + (u.art === "verschoben" ? u.dx / 2 : 0), y: o.y + (u.art === "verschoben" ? u.dy / 2 : 0) }; }
    function markiere(px, py) {
      if (fertig) return;
      var best = -1, bd = 1e9;
      p.unterschiede.forEach(function (u, k) {
        if (gefunden.indexOf(k) >= 0) return;
        var o = p.objekte[u.i];
        var d1 = Math.hypot(px - o.x, (py - o.y) * 0.56), d2 = u.art === "verschoben" ? Math.hypot(px - o.x - u.dx, (py - o.y - u.dy) * 0.56) : 1e9;
        var d = Math.min(d1, d2);
        if (d < bd) { bd = d; best = k; }
      });
      if (best >= 0 && bd < 7) {
        gefunden.push(best); api.ton("gut");
        var u = p.unterschiede[best], o = p.objekte[u.i];
        [vor.b, nach.b].forEach(function (b, w) {
          var k = el("span", "nr-kreis");
          var x = o.x + (w && u.art === "verschoben" ? u.dx : 0), y = o.y + (w && u.art === "verschoben" ? u.dy : 0);
          k.style.left = x + "%"; k.style.top = y + "%"; b.appendChild(k);
        });
        zeigeStand();
        if (gefunden.length === p.unterschiede.length) { fertig = true; api.fertig(); }
      } else api.fehler("Hm. Da ist alles wie vorher.");
    }
    var zeiger = api.zeiger(nach.b, function (x, y) { markiere(x, y); });
    return {
      zeiger: zeiger,
      loesen: function () { p.unterschiede.forEach(function (u, k) { if (gefunden.indexOf(k) < 0) { var q = ort(u); markiere(p.objekte[u.i].x, p.objekte[u.i].y); } }); },
      tipp: function () {
        for (var k = 0; k < p.unterschiede.length; k++) if (gefunden.indexOf(k) < 0) {
          var o = p.objekte[p.unterschiede[k].i];
          return "Schau mal " + (o.y < 45 ? "oben" : "unten") + " " + (o.x < 35 ? "links" : o.x > 65 ? "rechts" : "in der Mitte") + ".";
        }
        return "";
      }
    };
  };

  /* ---------- sound memory: four sounds on the four arrows ---------- */
  R.ton = function (host, p, api) {
    var NAMEN = [{ s: "↑", t: "Glocke" }, { s: "→", t: "Tür" }, { s: "↓", t: "Schritte" }, { s: "←", t: "Pfiff" }];
    var PFEIL = { up: 0, right: 1, down: 2, left: 3 };
    var feld = el("div", "nr-toene"), kn = [];
    NAMEN.forEach(function (n, i) {
      var b = knopf("nr-ton nr-ton--" + i, "", function () { druck(i); });
      b.appendChild(el("b", "", n.s)); b.appendChild(el("span", "", n.t));
      b.removeAttribute("data-nav");
      kn.push(b); feld.appendChild(b);
    });
    host.appendChild(feld);
    var info = el("p", "nr-klein", p.text || "Hör gut zu. Dann spiel die Geräusche in der gleichen Reihenfolge nach: mit den Pfeiltasten oder durch Antippen.");
    host.appendChild(info);
    var nochmal = knopf("", "Nochmal anhören", function () { vorspielen(); });
    var reihe = el("div", "nr-reihe"); reihe.appendChild(nochmal); host.appendChild(reihe);
    var eingabe = [], laeuft = false, fertig = false, timer = [];
    function leucht(i) { kn[i].classList.add("is-an"); api.ton("ton" + i); setTimeout(function () { kn[i].classList.remove("is-an"); }, 380); }
    function vorspielen() {
      timer.forEach(clearTimeout); timer = [];
      laeuft = true; eingabe = []; api.sag("Hör zu …");
      p.folge.forEach(function (t, k) { timer.push(setTimeout(function () { leucht(t); }, 600 + k * 650)); });
      timer.push(setTimeout(function () { laeuft = false; api.sag("Jetzt du!"); }, 600 + p.folge.length * 650));
    }
    function druck(i) {
      if (laeuft || fertig) return;
      leucht(i); eingabe.push(i);
      var k = eingabe.length - 1;
      if (eingabe[k] !== p.folge[k]) { api.fehler("Das klang anders. Nochmal hinhören."); setTimeout(vorspielen, 900); return; }
      if (eingabe.length === p.folge.length) { fertig = true; api.fertig(); }
    }
    setTimeout(vorspielen, 400);
    return {
      tasten: { pfeile: "alle", leer: "Nochmal" },
      taste: function (name) { if (PFEIL[name] !== undefined) { druck(PFEIL[name]); return true; } if (name === "space") { vorspielen(); return true; } return false; },
      loesen: function () { timer.forEach(clearTimeout); fertig = true; api.fertig(); },
      tipp: function () { return "Die Reihenfolge: " + p.folge.map(function (t) { return NAMEN[t].t; }).join(", ") + "."; },
      weg: function () { timer.forEach(clearTimeout); }
    };
  };

  /* ---------- choose the one statement that cannot be true (or the broken alibi) ---------- */
  R.widerspruch = function (host, p, api) {
    if (p.fakten) {
      var f = el("div", "nr-fakten");
      f.appendChild(el("b", "", p.faktenTitel || "Das wissen wir sicher:"));
      var ul = el("ul"); p.fakten.forEach(function (t) { ul.appendChild(el("li", "", t)); }); f.appendChild(ul);
      host.appendChild(f);
    }
    if (p.tabelle) {
      var t = el("div", "nr-alibi");
      p.tabelle.forEach(function (z) { var r = el("div", "nr-alibi-z"); z.forEach(function (c) { r.appendChild(el("span", "", c)); }); t.appendChild(r); });
      host.appendChild(t);
    }
    host.appendChild(el("p", "nr-frage", p.frage || "Welche Aussage kann nicht stimmen?"));
    var liste = el("div", "nr-liste"), fertig = false, kn = [];
    p.aussagen.forEach(function (a, i) {
      var b = knopf("nr-aussage", "", function () {
        if (fertig) return;
        if (i === p.richtig) { fertig = true; b.classList.add("is-richtig"); api.fertig(); }
        else { b.classList.add("is-falsch"); api.fehler(p.falschText || "Das passt zu dem, was wir wissen. Such weiter."); }
      });
      if (a.wer) b.appendChild(el("b", "", a.wer + ": "));
      b.appendChild(el("span", "", a.text || a));
      kn.push(b); liste.appendChild(b);
    });
    host.appendChild(liste);
    return {
      loesen: function () { fertig = true; kn[p.richtig].classList.add("is-richtig"); api.fertig(); },
      tipp: function () { return p.tipp || "Lies jede Aussage und frag dich: Passt das zu den sicheren Fakten oben?"; }
    };
  };

  /* ---------- route on the town map ---------- */
  /* pins on the painted town map images/spiel/cn/stadt.webp (in %) */
  var KARTE = {
    museum: { x: 36, y: 17, name: "Museum" }, cafe: { x: 77, y: 18, name: "Café" }, atelier: { x: 32, y: 43, name: "Atelier" },
    theater: { x: 74, y: 42, name: "Theater" }, festplatz: { x: 50, y: 64, name: "Festplatz" }, bibliothek: { x: 21, y: 80, name: "Bibliothek" },
    werkstatt: { x: 78, y: 81, name: "Werkstatt" }, promenade: { x: 11, y: 60, name: "Promenade" }, bruecke: { x: 9, y: 26, name: "Brücke" },
    sweetheart: { x: 50, y: 91, name: "Sweethearts Haus" }
  };
  N.KARTE = KARTE;
  R.route = function (host, p, api) {
    var hin = el("ul", "nr-hinweise"); p.hinweise.forEach(function (h) { hin.appendChild(el("li", "", h)); }); host.appendChild(hin);
    var karte = el("div", "nr-stadt");
    var img = el("img"); img.src = "../images/spiel/cn/stadt.webp"; img.alt = "Karte der Stadt"; img.draggable = false; karte.appendChild(img);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("class", "nr-weg");
    var linie = document.createElementNS("http://www.w3.org/2000/svg", "polyline"); svg.appendChild(linie); karte.appendChild(svg);
    var weg = [p.start], fertig = false, pins = {};
    var stand = el("p", "nr-klein");
    function zeichne() {
      linie.setAttribute("points", weg.map(function (k) { return KARTE[k].x + "," + KARTE[k].y; }).join(" "));
      Object.keys(pins).forEach(function (k) { pins[k].classList.toggle("is-weg", weg.indexOf(k) >= 0); pins[k].setAttribute("data-n", weg.indexOf(k) >= 0 ? String(weg.indexOf(k)) : ""); });
      stand.textContent = "Weg: " + weg.map(function (k) { return KARTE[k].name; }).join(" → ");
    }
    p.orte.forEach(function (k) {
      var b = knopf("nr-pin", KARTE[k].name, function () {
        if (fertig) return;
        if (weg[weg.length - 1] === k) return;
        weg.push(k); api.ton("klick"); zeichne();
        if (weg.length === p.loesung.length) {
          if (weg.join() === p.loesung.join()) { fertig = true; api.fertig(); }
          else { api.fehler("Dieser Weg passt nicht zu allen Hinweisen. Wir fangen nochmal beim Start an."); weg = [p.start]; setTimeout(zeichne, 600); }
        }
      });
      b.style.left = KARTE[k].x + "%"; b.style.top = KARTE[k].y + "%";
      if (k === p.start) { b.classList.add("is-start"); b.removeAttribute("data-nav"); }
      pins[k] = b; karte.appendChild(b);
    });
    host.appendChild(karte); host.appendChild(stand);
    var reihe = el("div", "nr-reihe");
    reihe.appendChild(knopf("", "Letzten Schritt zurück", function () { if (weg.length > 1 && !fertig) { weg.pop(); zeichne(); } }));
    host.appendChild(reihe);
    zeichne();
    return {
      loesen: function () { weg = p.loesung.slice(); zeichne(); fertig = true; api.fertig(); },
      tipp: function () { var n = weg.length; return n < p.loesung.length ? "Als Nächstes: " + KARTE[p.loesung[n]].name + "." : ""; }
    };
  };

  /* ---------- watch who goes where ---------- */
  R.beobachten = function (host, p, api) {
    var plan = el("div", "nr-plan");
    var raeume = p.orte.map(function (o, i) { var r = el("div", "nr-raum nr-raum--" + i); r.appendChild(el("span", "", o)); plan.appendChild(r); return r; });
    var koepfe = p.leute.map(function (id) {
      var k = el("span", "nr-kopf"); k.style.backgroundImage = "url(../images/spiel/sh/" + id + "-kopf.webp)"; plan.appendChild(k); return k;
    });
    host.appendChild(plan);
    var info = el("p", "nr-klein", "Schau genau hin, wer wohin geht. Danach kommt eine Frage.");
    host.appendChild(info);
    var frage = el("div", "nr-liste"); frage.hidden = true; host.appendChild(frage);
    var reihe = el("div", "nr-reihe"); var nochmal = knopf("", "Nochmal ansehen", function () { abspielen(); }); reihe.appendChild(nochmal); host.appendChild(reihe);
    var timer = [], fertig = false;
    var ECKEN = [[25, 28], [75, 28], [25, 76], [75, 76]];
    function setze(pos) {
      var zaehl = [0, 0, 0, 0];
      pos.forEach(function (r, i) {
        var c = ECKEN[r], off = (zaehl[r]++ - 1) * 11;
        koepfe[i].style.left = (c[0] + off) + "%"; koepfe[i].style.top = c[1] + "%";
      });
    }
    function abspielen() {
      timer.forEach(clearTimeout); timer = []; frage.hidden = true;
      setze(p.schritte[0]);
      p.schritte.forEach(function (pos, s) { if (s) timer.push(setTimeout(function () { setze(pos); api.ton("klick"); }, s * 1500)); });
      timer.push(setTimeout(function () { koepfe.forEach(function (k) { k.style.opacity = "0"; }); zeigeFrage(); }, p.schritte.length * 1500 + 300));
      koepfe.forEach(function (k) { k.style.opacity = "1"; });
    }
    function zeigeFrage() {
      frage.textContent = ""; frage.hidden = false;
      frage.appendChild(el("p", "nr-frage", p.frage));
      p.optionen.forEach(function (o, i) {
        frage.appendChild(knopf("nr-aussage", o, function () {
          if (fertig) return;
          if (i === p.richtig) { fertig = true; api.fertig(); } else api.fehler("Hm. Ich glaube, da war es anders. Schau es nochmal an.");
        }));
      });
      if (api.fokus) api.fokus(frage.querySelector(".nk"));
    }
    setTimeout(abspielen, 300);
    return {
      loesen: function () { timer.forEach(clearTimeout); fertig = true; api.fertig(); },
      tipp: function () { return "Konzentrier dich nur auf " + (p.frage.replace(/^Wo ist (.*) am Schluss\?$/, "$1")) + " und zähl leise mit, wohin er oder sie geht."; },
      weg: function () { timer.forEach(clearTimeout); }
    };
  };

  /* ---------- torn note / sketch: swap the pieces back ---------- */
  R.zettel = function (host, p, api) {
    var sp = p.spalten, re = p.reihen, W = 320, H = 210;
    var voll = document.createElement("canvas"); voll.width = W * 2; voll.height = H * 2;
    var x = voll.getContext("2d"); x.scale(2, 2);
    if (p.zeichnung) p.zeichnung(x, W, H);
    else {
      x.fillStyle = "#FBF3DE"; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(61,111,209,0.25)"; x.lineWidth = 1;
      for (var l = 30; l < H; l += 26) { x.beginPath(); x.moveTo(10, l); x.lineTo(W - 10, l); x.stroke(); }
      x.fillStyle = p.tinte || "#2A1A14"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = "bold 30px Georgia, serif";
      p.zeilen.forEach(function (z, i) { x.fillText(z, W / 2, 44 + i * (H - 60) / Math.max(1, p.zeilen.length - 1) * 0.9); });
      x.strokeStyle = "rgba(200,57,45,0.35)"; x.beginPath(); x.moveTo(24, 0); x.lineTo(24, H); x.stroke();
    }
    var r = rng(p.seed || 7);
    var n = sp * re, ordnung = shuffle(r, Array.apply(null, Array(n)).map(function (a, i) { return i; }));
    if (ordnung.every(function (k, i) { return k === i; })) ordnung.reverse();
    var gewaehlt = -1, fertig = false;
    var raster = el("div", "nr-zettel"); raster.style.gridTemplateColumns = "repeat(" + sp + ", 1fr)";
    var teile = [];
    for (var t = 0; t < n; t++) {
      var c = document.createElement("canvas"); c.width = W * 2 / sp; c.height = H * 2 / re;
      c.getContext("2d").drawImage(voll, (t % sp) * W * 2 / sp, Math.floor(t / sp) * H * 2 / re, W * 2 / sp, H * 2 / re, 0, 0, W * 2 / sp, H * 2 / re);
      teile.push(c);
    }
    function zeichne() {
      raster.textContent = "";
      ordnung.forEach(function (k, pos) {
        var b = knopf("nr-teil" + (pos === gewaehlt ? " is-gewaehlt" : ""), "", function () { waehle(pos); });
        var c = document.createElement("canvas"); c.width = teile[k].width; c.height = teile[k].height;
        c.getContext("2d").drawImage(teile[k], 0, 0);
        b.appendChild(c); b.setAttribute("aria-label", "Stück " + (pos + 1)); raster.appendChild(b);
      });
    }
    function waehle(pos) {
      if (fertig) return;
      if (gewaehlt < 0) gewaehlt = pos;
      else if (gewaehlt === pos) gewaehlt = -1;
      else { var tt = ordnung[gewaehlt]; ordnung[gewaehlt] = ordnung[pos]; ordnung[pos] = tt; gewaehlt = -1; }
      api.ton("klick"); zeichne();
      if (api.fokus) api.fokus(raster.children[pos]);
      if (ordnung.every(function (k, i) { return k === i; })) { fertig = true; raster.classList.add("is-ganz"); api.fertig(); }
    }
    host.appendChild(raster);
    host.appendChild(el("p", "nr-klein", "Ein Stück wählen, dann das Stück, mit dem es tauschen soll."));
    zeichne();
    return {
      loesen: function () { ordnung = ordnung.map(function (k, i) { return i; }); zeichne(); fertig = true; api.fertig(); },
      tipp: function () { for (var i = 0; i < n; i++) if (ordnung[i] !== i) return "Das Stück " + (i % sp === 0 ? "ganz links " : "") + (i < sp ? "oben" : "weiter unten") + " gehört an Platz " + (i + 1) + ". Fang oben links an."; return ""; }
    };
  };

  /* ---------- following someone without being seen (hold the space bar) ---------- */
  R.beschatten = function (host, p, api) {
    var lw = leinwand(480, 220); host.appendChild(lw.c); lw.c.classList.add("nr-beschatten");
    var info = el("p", "nr-klein", "Leertaste halten (oder auf das Bild drücken und halten): Choc Noir schleicht hinterher. Schaut " + (p.wer || "er") + " sich um: loslassen!");
    host.appendChild(info);
    var bg = new Image(); bg.src = "../images/spiel/sh/" + (p.bild || "ort-promenade") + ".webp";
    var fig = new Image(); fig.src = "../images/spiel/" + (p.figur || "dough-vinci-seite") + ".webp";
    var noir = new Image(); noir.src = "../images/spiel/choc-noir-seite.webp";
    var weg = 0, ziel = p.laenge || 100, halten = false, zustand = "geht", seit = performance.now(), bis = seit + 1800, gesehen = 0, fertig = false, sicher = 0, raf = 0;
    function neu(z, ms) { zustand = z; seit = performance.now(); bis = seit + ms; }
    var last = performance.now();
    function schritt() {
      raf = requestAnimationFrame(schritt);
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!fertig) {
        if (zustand === "geht" && now > bis) neu("zuckt", 520 + Math.random() * 300 - (p.schwer ? 200 : 0));
        else if (zustand === "zuckt" && now > bis) neu("schaut", 1100 + Math.random() * 600);
        else if (zustand === "schaut" && now > bis) neu("geht", 1300 + Math.random() * 1700);
        if (halten) {
          if (zustand === "schaut") {
            gesehen++; halten = false; weg = sicher; api.fehler("Ich nenne das eine taktische Verlängerung der Ermittlungen."); neu("geht", 1600);
          } else { weg += dt * 9; if (weg >= ziel) { fertig = true; api.fertig({ ohneGesehen: gesehen === 0 }); } }
        }
        if (weg - sicher > ziel / 3) sicher = Math.floor(weg / (ziel / 3)) * (ziel / 3);
      }
      var x = lw.x, W = 480, H = 220;
      x.clearRect(0, 0, W, H);
      if (bg.complete && bg.naturalWidth) {
        var sw = bg.naturalWidth, sh = sw * H / W, off = (bg.naturalWidth * 0.0);
        x.drawImage(bg, off, bg.naturalHeight - sh, sw, sh, 0, 0, W, H);
      }
      x.fillStyle = "rgba(20,24,52,0.35)"; x.fillRect(0, 0, W, H);
      var vx = 300 + (zustand === "geht" ? Math.sin(now / 200) * 2 : 0);
      if (fig.complete && fig.naturalWidth) {
        var fh = 120, fw = fh * fig.naturalWidth / fig.naturalHeight;
        x.save(); x.translate(vx, H - 14 - fh);
        if (zustand === "schaut") { x.translate(fw, 0); x.scale(-1, 1); }
        x.drawImage(fig, 0, zustand === "zuckt" ? Math.sin(now / 30) * 2 : 0, fw, fh); x.restore();
        if (zustand === "zuckt") { x.fillStyle = "#F2B632"; x.font = "bold 26px Andika, sans-serif"; x.fillText("?", vx + fw / 2 - 6, H - 140); }
      }
      if (noir.complete && noir.naturalWidth) {
        var nh = 104, nw = nh * noir.naturalWidth / noir.naturalHeight, nx = 30 + weg / ziel * 200;
        x.drawImage(noir, nx, H - 12 - nh + (halten ? Math.sin(now / 90) * 2 : 0), nw, nh);
      }
      x.fillStyle = "rgba(0,0,0,0.45)"; x.fillRect(16, 12, W - 32, 10);
      x.fillStyle = "#F2B632"; x.fillRect(16, 12, (W - 32) * Math.min(1, weg / ziel), 10);
      if (zustand === "schaut") { x.fillStyle = "rgba(200,57,45,0.18)"; x.fillRect(0, 0, W, H); }
    }
    raf = requestAnimationFrame(schritt);
    lw.c.addEventListener("pointerdown", function (e) { e.preventDefault(); halten = true; });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { lw.c.addEventListener(n, function () { halten = false; }); });
    return {
      tasten: { leer: "Schleichen" },
      taste: function (name, f, unten) { if (name === "space") { halten = unten !== false; return true; } return false; },
      loesen: function () { fertig = true; api.fertig({ ohneGesehen: true }); },
      tipp: function () { return "Schau auf das Fragezeichen: Wenn es erscheint, sofort loslassen."; },
      weg: function () { cancelAnimationFrame(raf); }
    };
  };

  /* ---------- catch it! (timing, used in flashbacks) ---------- */
  R.fangen = function (host, p, api) {
    var lw = leinwand(360, 90); host.appendChild(lw.c); lw.c.classList.add("nr-fangen");
    host.appendChild(el("p", "nr-klein", p.text || "Leertaste drücken (oder antippen), wenn der Zeiger im grünen Feld ist!"));
    var t0 = performance.now(), fertig = false, raf = 0, versuche = 0, pos = 0;
    var zone = [0.42, 0.6];
    function schritt() {
      raf = requestAnimationFrame(schritt);
      var now = performance.now(); pos = (Math.sin((now - t0) / 380) + 1) / 2;
      var x = lw.x; x.clearRect(0, 0, 360, 90);
      x.fillStyle = "#3A1D12"; x.fillRect(10, 36, 340, 20);
      x.fillStyle = "#3F9B57"; x.fillRect(10 + 340 * zone[0], 36, 340 * (zone[1] - zone[0]), 20);
      x.fillStyle = "#F2B632"; x.beginPath(); x.arc(10 + 340 * pos, 46, 13, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#FFF6E1"; x.font = "22px sans-serif"; x.textAlign = "center"; x.fillText(p.symbol || "🪣", 10 + 340 * pos, 26);
    }
    raf = requestAnimationFrame(schritt);
    function druck() {
      if (fertig) return;
      versuche++;
      if (pos >= zone[0] && pos <= zone[1]) { fertig = true; api.fertig({ gefangen: true }); }
      else if (versuche >= 3) { fertig = true; api.fertig({ gefangen: false }); }
      else api.fehler(p.daneben || "Daneben! Nochmal.");
    }
    lw.c.addEventListener("pointerdown", function (e) { e.preventDefault(); druck(); });
    return {
      tasten: { leer: p.leer || "Fangen!" },
      taste: function (name, f, unten) { if (name === "space" && unten !== false) { druck(); return true; } return name === "space"; },
      loesen: function () { fertig = true; api.fertig({ gefangen: true }); },
      tipp: function () { return "Nicht zu früh drücken. Warte, bis der Kreis ins grüne Feld rutscht."; },
      weg: function () { cancelAnimationFrame(raf); }
    };
  };

  /* ---------- simple choice (who / what), used for small questions ---------- */
  R.auswahl = function (host, p, api) { return R.widerspruch(host, { aussagen: p.optionen, richtig: p.richtig, frage: p.frage, fakten: p.fakten, falschText: p.falschText, tipp: p.tipp }, api); };
})();
