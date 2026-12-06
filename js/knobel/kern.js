/* =====================================================================
   Knobelfabrik – the engine (knobelfabrik.html)

   Runs one game at a time in a full-screen window: the host's intro, a
   short interactive tutorial, a practice round that does not count, the
   main round (about 1–3 minutes), kind feedback after every task and a
   results card. It keeps one difficulty level per game (and variant) and
   changes it slowly from the child's recent answers. Everything is saved
   in this browser only, under "darlings-knobelfabrik-v1".

   Knobelfabrik rules (please keep them in every game):
   - Arrow keys and the space bar only (plus tapping / clicking). On touch
     screens js/spiel-tasten.js shows glass buttons that send those keys.
   - Swiss Standard German (ss, «», no ß), short sentences for ages 8–12.
   - Kind feedback: no shaming sounds or words, explain the reasoning.
   - Never a score about the child (no IQ, age, ranking, percentile,
     diagnosis). Per game: level, rounds played, a personal best.
   - Do not claim that a game makes anyone smarter or helps at school.
   - Only the six introduced DARLINGS appear.

   ---------------------------------------------------------------------
   ADDING A GAME (for the room files)
   One file js/knobel/spiele-<raum>-<nr>-<name>.js, loaded in
   knobelfabrik.html after js/knobel/kern.js and before js/knobel/club.js:

   Knobelfabrik.spiel({
     id: "rezeptur",                  // the id from js/knobel/katalog.js (SPIELE)
     fokus: "Reihenfolgen merken",     // neutral, what the game is about
     intro: ["«…»", "«…»"],           // 1–3 lines in the host's voice
     anleitung: ["Schau zu.", "Jetzt du: …"],   // very short, shown during the tutorial
     varianten: [{ id: "bild", name: "Mit Bildern" }, { id: "ton", name: "Mit Tönen" }],
                                      // optional; progress is saved per variant
     stufen: Knobelfabrik.leiter({ laenge: 2, zeigen: 1400 }, [{ laenge: 3 }, { zeigen: 1200 }, …]),
                                      // the difficulty ladder: each step changes ONE parameter
     runde: { versuche: 8 },          // main round: a number of tasks …
                                      // … or { sekunden: 90 } (ends after the task running then)
     ueben: { versuche: 1 },          // practice: always exactly one task (asked once after «Spielen»)
     tasten: { pfeile: "alle", leer: "Wählen" },  // glass buttons (only shown on touch screens with touch: true;
                                      // everything else is tapped directly, user 2026-12-06)
     format: "frei",                  // optional: on phones and tablets the canvas takes the shape of the
                                      // screen (upright or wide); the game reads api.W / api.H
     tutorial: function (api, fertig) { … fertig(); },   // optional; default:
                                      // one task at level 0 with api.hilfe = true
     versuch: function (api, p, fertig) {
       // ONE task with the parameters p (= api.p, a step of «stufen»).
       // Draw with api.zeichne(fn), listen with api.taste(fn) / api.tipp(fn),
       // wait with api.warte(ms, fn). When the task is over:
       fertig({
         richtig: true,                // fully right?
         anteil: 0.75,                 // optional 0..1 (partly right); default 1 or 0
         wert: 6,                      // optional number for the results (e.g. length)
         info: { … },                  // optional, collected for «auswertung»
         text: "…",                    // optional own feedback word instead of «Richtig!»
         erklaerung: "…",              // optional tip card with «Weiter»; only after 5 tasks in a row under 60 %
         stumm: true                   // optional: no feedback word (the game showed it)
         loesung: true | false,        // not right: the game shows the solution in its picture, so it stays
                                       // until the child presses «Weiter» (default: true when erklaerung is set)
         loesungGezeigt: true,         // the game already showed the solution and waited for the child itself
         weiter: true,                 // the game shows an explanation after every answer (right ones too): wait for «Weiter»
         pause: 900                    // ms before the next task (when nothing waits for «Weiter»)
       });
     },
     auswertung: function (stats, api) {
       // stats = { versuche: [results], n, richtig, anteil, stufeStart, stufeEnde }
       return { zeilen: ["7 von 8 Rezepten ganz richtig"],
                bestes: { wert: 6, text: "Längstes Rezept: 6 Zutaten", hoeher: true } };
     }
   });

   THE api (one object per game window; reset for every task)
     api.p, api.stufe        parameters and level (0-based) of this task
     api.hilfe               true in the tutorial (show extra hints, go slowly)
     api.ueben               true in the practice round (nothing is recorded)
     api.ohneZeit            true when «Ohne Zeitdruck» is on (practice) or the variant is untimed
     api.ruhig               reduced motion (setting or system): fewer moving effects
     api.variante            the chosen variant id ("" if the game has none)
     api.auto, api.trifft()  test mode (?auto=1): play by yourself; trifft() says whether
                             this answer should be right (about 90 %)
     api.W, api.H            the canvas is 800 × 600 logical pixels (4:3), scaled to fit; with
                             format: "frei" on a touch screen 600 wide and 630–1100 high when
                             upright, or 600 high and 800–1100 wide when sideways
     api.zeichne(fn)         fn(ctx, now, dt) every frame (now = game clock in ms)
     api.taste(fn)           fn(key, event) for "ArrowLeft/Right/Up/Down" and " "
     api.tasteHoch(fn)       fn(key) when a key is let go
     api.ziffern()           this task also receives the digit keys, "Backspace" and "Enter" (number pads)
     api.tipp(fn)            fn(x, y) taps/clicks in logical pixels
     api.warte(ms, fn)       a timer on the game clock (stops during pause)
     api.mehr()              one more task in the counted round (at most as many as the round has)
     api.frisch(liste)       one item of a fixed list, not repeating the last ones (for stories, scenes)
     def.runde.aufgaben      optional: fewer tasks per round for games with long tasks (default 10)
     def.rundeStart(o)       optional: called when a round of tasks starts (o.zaehlt = the main round,
                             o.anzahl = its number of tasks; a game with rundeStart keeps
                             def.runde.versuche, every other game has RUNDE_AUFGABEN = 10)
     def.startExtra(hilfe)   optional: an element for the start card; hilfe.neu() rebuilds the card
                             in place (no jump), hilfe.karte(bauen) shows another card, hilfe.zurueck()
     api.jetzt()             the game clock in ms
     api.sag(text)           a line from the host under the picture
     api.ton(name)           "klick" "gut" "sanft" "tick" "tusch" "pop"
     api.note(hz, ms, art)   a tone (for rhythm games); art "sine" | "triangle" | "square"
     api.tasten(cfg)         change the touch glass buttons (like «tasten» above)
     api.rnd(), api.zahl(a, b), api.wahl(liste), api.mischen(liste)   random (seeded: ?seed=)
     drawing in the DARLINGS style (choc outlines, cream cards):
     api.rund(x, y, w, h, r)                 a rounded-rect path
     api.karte(x, y, w, h, o)                card; o: fill, rand, dicke, radius, schatten, fokus, alpha
     api.text(s, x, y, o)                    o: size, farbe, align, base, font "body"|"display", max, fett
     api.knopf(x, y, w, h, text, o)          o: fokus, fill, size
     api.mitBildern(liste, fn)               fn once these pictures are loaded (max 4 s); use before a «look and remember» phase
     Knobelfabrik.vorladen(liste)            start loading pictures when the game file loads
     def.bilder: [...]                       paths or {src}: loading starts when the game is opened (not on page load)
     api.blase(text, x, y, o)                speech bubble with a tail pointing down to (x, y)
     api.bild(src) / api.bildMalen(src, x, y, w, h, o)   o: fit "contain"|"cover", alpha
     api.figur(id, x, y, h, o)               a DARLING (feet at x, y); o: spiegeln, src, pose
                                             (pose: "denkt" "erklaert" "jubelt" "ermutigt" "wartet",
                                             or "auto" = the host's live mood: thinks, then cheers or
                                             encourages for a moment after each answer)
     api.hostFigur(x, y, h, o)               the host in the live mood (= figur(host, …, {pose: "auto"}))
     api.pose(name, wer)                     path of a painted pose or face ("neugierig" "staunt" "stolz")
     api.gesicht(name, x, y, groesse, wer)   a painted face, centred at x, y
     api.hintergrund(src, schleier)          a painted room behind everything (schleier 0..1)
     api.form(art, x, y, r, farbe, o)        "kreis" "quadrat" "dreieck" "stern" "herz" "raute"
                                             "sechseck" "kreuz" "tropfen": shapes, so that
                                             nothing depends on colour alone
     api.raster(n, spalten)                  focus helper: r.i, r.bewege(key) → true if moved
     api.drin(px, py, x, y, w, h)            point in rectangle

   The difficulty (Knobelfabrik.CONFIG): every result counts with «anteil».
   First play: calibration (two clear results in a row move one step).
   Then a rolling window: above 85 % one step up, below 65 % one step
   down, 65–85 % stay. Never on one answer; after a change it waits for
   new results; a back-and-forth makes it wait longer. The child can
   always choose «leichter» / «schwerer» by hand.

   Test links: knobelfabrik.html?spiel=<id>[&variante=…][&stufe=N][&phase=tutorial|ueben|haupt]
               [&auto=1][&treffer=0.9][&tempo=4][&seed=7][&versuche=3]
               (auto=1 plays by itself and clicks the cards; versuche=3 shortens the main round;
               window.__knobel.lauf() / .save() for checks)
   ===================================================================== */
(function () {
  "use strict";
  var K = window.KnobelKatalog, T = window.DarlingsTasten || null;
  var tastenJetzt = null;                 // the glass buttons of the running task (they come back after a pause)
  /* on phones and tablets every choice is tapped directly, so no glass arrows or «Wählen» cover the
     game (user 2026-12-06); a game can still ask for them with touch: true */
  function tastenZeigen(cfg) {
    tastenJetzt = cfg; if (!T) return;
    if (T.touch && !(cfg && cfg.touch)) T.aus(); else T.zeige(cfg);
  }
  var Q = location.search;
  function q(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(Q); return m ? decodeURIComponent(m[1]) : ""; }

  var RUNDE_AUFGABEN = 10;    // tasks in a counted round, in every game
  var CONFIG = {
    fenster: 8,          // how many recent results count
    mindest: 6,          // at least this many before a change
    hoch: 0.85,          // above: one step harder
    tief: 0.65,          // below: one step easier
    kalibrieren: 6,      // first results of a new game: faster steps
    nachWechsel: 4,      // results to wait after a change
    nachPendeln: 4       // extra wait after a back-and-forth
  };

  /* ---------- the save ---------- */
  var save = K.lesen();
  function speichern() { try { window.localStorage.setItem(K.KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }
  var E = save.einst = save.einst || {};
  if (E.ton === undefined) E.ton = true;
  if (E.laut === undefined) E.laut = 0.7;
  var mqRuhig = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function ruhig() { return !!E.ruhig || !!(mqRuhig && mqRuhig.matches); }
  function anwenden() { document.documentElement.classList.toggle("bc-gross", !!E.gross); }
  anwenden();
  function heute() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  /* ---------- sound (Web Audio, starts after the first key or tap) ---------- */
  var ac = null;
  function audio() {
    if (!ac) { var C = window.AudioContext || window.webkitAudioContext; if (C) try { ac = new C(); } catch (e) { ac = null; } }
    if (ac && ac.state === "suspended") ac.resume();
    return ac;
  }
  document.addEventListener("keydown", audio, true);
  document.addEventListener("pointerdown", audio, true);
  function note(hz, ms, art, laut, wann) {
    if (!E.ton || !E.laut) return;
    var a = audio(); if (!a) return;
    var t = a.currentTime + (wann || 0) / 1000, o = a.createOscillator(), g = a.createGain();
    o.type = art || "sine"; o.frequency.value = hz;
    var v = (laut === undefined ? 0.22 : laut) * E.laut;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, ms / 1000));
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + ms / 1000 + 0.05);
  }
  function ton(name) {
    switch (name) {
      case "klick": note(880, 60, "triangle", 0.12); break;
      case "tick": note(1200, 40, "sine", 0.08); break;
      case "pop": note(660, 90, "triangle", 0.16); break;
      case "gut": note(660, 120, "triangle", 0.18); note(990, 180, "triangle", 0.18, 110); break;
      case "sanft": note(392, 220, "sine", 0.14); break;        // gentle, never a buzzer
      case "tusch": [523, 659, 784, 1047].forEach(function (f, i) { note(f, 220, "triangle", 0.16, i * 110); }); break;
    }
  }

  /* ---------- random numbers that can be repeated (?seed=) ---------- */
  function zufall(seed) {
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    return {
      rnd: rnd,
      zahl: function (a, b) { return a + Math.floor(rnd() * (b - a + 1)); },
      wahl: function (l) { return l[Math.floor(rnd() * l.length)]; },
      mischen: function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
    };
  }
  var Z = zufall(Number(q("seed")) || (Date.now() & 0xffffffff));

  /* ---------- the games ---------- */
  var SPIELE = {};
  function spiel(def) {
    var k = K.spiel(def.id);
    if (!k) { if (window.console) console.warn("Knobelfabrik: unbekanntes Spiel", def.id); return; }
    def.katalog = k; def.raum = K.raum(k.raum);
    if (!def.varianten || !def.varianten.length) def.varianten = [{ id: "", name: "" }];
    if (!def.stufen || !def.stufen.length) def.stufen = [{}];
    SPIELE[def.id] = def;
  }
  /* a ladder from a start and a list of single changes: [{ laenge: 3 }, { zeigen: 1200 }, …] */
  function leiter(basis, aenderungen) {
    var out = [basis], cur = basis;
    aenderungen.forEach(function (a) {
      var n = {}; Object.keys(cur).forEach(function (k) { n[k] = cur[k]; });
      Object.keys(a).forEach(function (k) { n[k] = a[k]; });
      out.push(n); cur = n;
    });
    return out;
  }
  function eintrag(def, variante) {
    var key = def.id + (variante ? "/" + variante : "");
    var g = save.spiele[key];
    if (!g) g = save.spiele[key] = { stufe: 0, kal: 0, fenster: [], seit: 0, wechsel: [], warten: 0, runden: 0, versuche: 0, bestes: null, verlauf: [], letzte: null, zeit: 0 };
    g.stufe = Math.max(0, Math.min(def.stufen.length - 1, g.stufe || 0));
    return g;
  }
  function stand(id, variante) {          // for the board: what the child needs to know
    var def = SPIELE[id]; if (!def) return null;
    var keys = Object.keys(save.spiele).filter(function (k) { return k.split("/")[0] === id; });
    if (!keys.length) return { gespielt: false };
    var v = variante !== undefined ? (id + (variante ? "/" + variante : "")) : keys.sort(function (a, b) { return (save.spiele[b].zeit || 0) - (save.spiele[a].zeit || 0); })[0];
    var g = save.spiele[v]; if (!g) return { gespielt: false };
    var runden = keys.reduce(function (n, k) { return n + (save.spiele[k].runden || 0); }, 0);
    return { gespielt: runden > 0, stufe: g.stufe + 1, stufen: def.stufen.length, runden: runden, bestes: g.bestes };
  }

  /* ---------- adaptive difficulty ---------- */
  function mittel(l) { return l.length ? l.reduce(function (a, b) { return a + b; }, 0) / l.length : 0; }
  function anpassen(def, g, anteil) {
    var max = def.stufen.length - 1, alt = g.stufe;
    g.fenster.push(anteil); if (g.fenster.length > CONFIG.fenster) g.fenster.shift();
    g.seit++;
    var richtung = 0;
    if (g.kal < CONFIG.kalibrieren) {                         // calibration: the first results of a new game
      g.kal++;
      var f = g.fenster, n = f.length;
      if (n >= 2 && f[n - 1] >= CONFIG.hoch && f[n - 2] >= CONFIG.hoch && g.seit >= 2) richtung = 1;
      else if (n >= 2 && f[n - 1] < 0.5 && f[n - 2] < 0.5 && g.seit >= 2) richtung = -1;
    } else if (g.seit >= Math.max(CONFIG.nachWechsel + (g.warten || 0), 1) && g.fenster.length >= CONFIG.mindest) {
      var m = mittel(g.fenster);
      if (m > CONFIG.hoch) richtung = 1; else if (m < CONFIG.tief) richtung = -1;
    }
    if (richtung) {
      g.stufe = Math.max(0, Math.min(max, g.stufe + richtung));
      if (g.stufe !== alt) {
        var w = g.wechsel; w.push(richtung); if (w.length > 4) w.shift();
        g.warten = (w.length >= 2 && w[w.length - 1] === -w[w.length - 2]) ? CONFIG.nachPendeln : 0;   // back and forth: wait longer
        g.fenster = []; g.seit = 0;
      }
    }
    return g.stufe - alt;
  }

  /* ---------- keys: one listener, the top handler gets them ---------- */
  var PFEILE = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
  var basis = null, basisHoch = null;      // the club (walking) when nothing else is open
  document.addEventListener("keydown", function (e) {
    /* digits, Backspace and Enter only for a task that asked for them (api.ziffern(), number games) */
    var ziffer = !!(lauf && lauf.ziffern && lauf.taster && /^([0-9]|Backspace|Delete|Enter)$/.test(e.key));
    if (e.key !== " " && !PFEILE[e.key] && !ziffer) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault();
    if (lauf) { lauf.tasteRein(e.key, e); return; }
    if (ui.offen()) { if (!(e.repeat && e.key === " ")) ui.nav(e.key); return; }
    if (basis) basis(e.key, e);
  });
  document.addEventListener("keyup", function (e) {
    if (e.key === " ") e.preventDefault();
    if (!PFEILE[e.key] && e.key !== " ") return;
    if (lauf) { if (lauf.hoch) lauf.hoch(e.key); return; }
    if (basisHoch) basisHoch(e.key, e);
  });

  /* ---------- cards over the club (board, settings): arrows move, space presses ---------- */
  var ui = (function () {
    var layer = document.getElementById("bc-panel"), inhalt = document.getElementById("bc-panel-inhalt"), aufZu = null;
    function waehlbar(box) {
      return Array.prototype.slice.call(box.querySelectorAll("button, a.btn, a.bc-wahl")).filter(function (b) { return !b.disabled && b.offsetParent !== null; });
    }
    /* move to the nearest button in the direction of the arrow */
    function navIn(box, key) {
      var l = waehlbar(box); if (!l.length) return;
      var akt = document.activeElement, i = l.indexOf(akt);
      if (key === " ") { (i >= 0 ? l[i] : l[0]).click(); return; }
      if (i < 0) { l[0].focus({ preventScroll: true }); return; }
      var a = akt.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
      l.forEach(function (b) {
        if (b === akt) return;
        var r = b.getBoundingClientRect(), bx = r.left + r.width / 2, by = r.top + r.height / 2, dx = bx - ax, dy = by - ay, d;
        if (key === "ArrowRight" && dx <= 4) return; if (key === "ArrowLeft" && dx >= -4) return;
        if (key === "ArrowDown" && dy <= 4) return; if (key === "ArrowUp" && dy >= -4) return;
        d = (key === "ArrowRight" || key === "ArrowLeft") ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 0.6;
        if (d < bd) { bd = d; best = b; }
      });
      if (!best) best = (key === "ArrowRight" || key === "ArrowDown") ? l[(i + 1) % l.length] : l[(i - 1 + l.length) % l.length];
      best.focus({ preventScroll: true }); best.scrollIntoView({ block: "nearest" });
    }
    function oeffne(bauen, zu) {
      inhalt.textContent = ""; inhalt.className = "bc-karte"; bauen(inhalt);
      layer.hidden = false; inhalt.scrollTop = 0; aufZu = zu || null;
      var erst = inhalt.querySelector(".is-start") || waehlbar(inhalt)[0];
      if (erst) erst.focus({ preventScroll: true });
      if (T) T.aus();                    // a card is tapped directly: no glass buttons over it
    }
    function schliesse() { if (layer.hidden) return; layer.hidden = true; inhalt.textContent = ""; var f = aufZu; aufZu = null; if (f) f(); }
    layer.addEventListener("pointerdown", function (e) { if (e.target === layer) schliesse(); });
    return { oeffne: oeffne, zu: schliesse, offen: function () { return !layer.hidden; }, nav: function (k) { navIn(inhalt, k); }, navIn: navIn, waehlbar: waehlbar };
  })();

  /* rebuild a card where it is: the scroll position and the focused button stay (no jump to the top on phones) */
  function anOrt(box, bauen) {
    var y = box.scrollTop, alle = function () { return Array.prototype.slice.call(box.querySelectorAll("button, a.btn")); };
    var i = alle().indexOf(document.activeElement);
    bauen();
    box.scrollTop = y;
    var b = alle()[i];
    if (i >= 0 && b && !b.disabled) b.focus({ preventScroll: true });
    box.scrollTop = y;
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function knopf(text, fn, cls) { var b = el("button", "btn bc-wahl" + (cls ? " " + cls : ""), text); b.type = "button"; b.addEventListener("click", fn); return b; }
  /* «Gold Standard: » before a line, or nothing in a room without a host character */
  function wer(raum) { return raum && raum.hostName ? raum.hostName + ": " : ""; }
  /* the host in the cards; pose = a painted pose (js/knobel/katalog.js pose()), falls back to the portrait */
  function hostBild(id, cls, pose) {
    var i = el("img", cls || "bc-hostbild"); i.alt = "";
    i.src = pose && K.pose ? K.pose(id, pose) : "images/" + id + ".webp";
    if (pose) i.onerror = function () { i.onerror = null; i.src = "images/" + id + ".webp"; };
    return i;
  }

  /* ---------- the game window ---------- */
  var fenster = document.getElementById("bc-spiel"), canvas = document.getElementById("bc-wand"), ctx = canvas.getContext("2d");
  var buehne = document.getElementById("bc-spiel-buehne"), decke = document.getElementById("bc-decke"), deckeIn = document.getElementById("bc-decke-inhalt");
  var sagEl = document.getElementById("bc-sag");
  var W = 800, H = 600, skala = 1;
  var lauf = null;                 // the game that is open
  var nachZu = null;               // what the club does when the window closes

  /* the logical size for the next task: 800 × 600, or (format "frei" on a touch screen) the shape of the stage */
  function formatFuer(def) {
    var w = 800, h = 600;
    if (def && def.format === "frei" && T && T.touch) {
      var r = buehne.getBoundingClientRect(), bw = r.width || window.innerWidth, bh = r.height || window.innerHeight * 0.8;
      if (bh > bw * 1.05) { w = 600; h = Math.round(Math.max(630, Math.min(1100, 600 * bh / bw))); }
      else { h = 600; w = Math.round(Math.max(800, Math.min(1100, 600 * bw / bh))); }
    }
    if (w !== W || h !== H) { W = w; H = h; groesse(); }
  }
  function groesse() {
    if (fenster.hidden) return;
    var r = buehne.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), v = W / H;
    var cw = Math.max(200, Math.min(r.width, r.height * v)), ch = cw / v;
    canvas.style.width = Math.floor(cw) + "px"; canvas.style.height = Math.floor(ch) + "px";
    var bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    skala = bw / W;
  }
  window.addEventListener("resize", function () { setTimeout(groesse, 30); });
  window.addEventListener("orientationchange", function () { setTimeout(groesse, 300); });
  /* the stage also changes size when the glass buttons come and go (touch screens) */
  if (window.ResizeObserver) new window.ResizeObserver(function () { groesse(); }).observe(buehne);

  /* images */
  var BILDER = {};
  function bild(src) { var b = BILDER[src]; if (!b) { b = BILDER[src] = new Image(); b.src = src; } return b; }
  function bereit(b) { return !!b && b.complete && b.naturalWidth > 0; }

  /* the drawing helpers (logical 800 × 600) */
  var CHOC = "#3A1D12", PAPER = "#FFF6E1";
  function gross() { return E.gross ? 1.12 : 1; }
  function rund(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  /* the Schulzimmer keeps its colours for meanings (Nomen brown, Verb blue, Adjektiv yellow):
     there the keyboard focus is a neutral white ring with a dark line, never yellow */
  function neutral() { return !!(lauf && lauf.def.raum && lauf.def.raum.fokusNeutral); }
  function karte(x, y, w, h, o) {
    o = o || {};
    var r = o.radius === undefined ? 16 : o.radius;
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (o.schatten !== false) { ctx.fillStyle = "rgba(58,29,18,0.85)"; rund(x + 4, y + 5, w, h, r); ctx.fill(); }
    if (o.fokus && neutral()) {           // a room that keeps colours for meanings (Schulzimmer): a white ring with a dark line
      ctx.fillStyle = "#FFFFFF"; rund(x - 10, y - 10, w + 20, h + 20, r + 8); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = CHOC; rund(x - 8, y - 8, w + 16, h + 16, r + 7); ctx.stroke();
    } else if (o.fokus) { ctx.fillStyle = "#FFE14A"; rund(x - 7, y - 7, w + 14, h + 14, r + 6); ctx.fill(); }
    ctx.fillStyle = o.fill || PAPER; rund(x, y, w, h, r); ctx.fill();
    ctx.lineWidth = o.dicke || 4; ctx.strokeStyle = o.rand || CHOC; ctx.stroke();
    ctx.restore();
  }
  function text(s, x, y, o) {
    o = o || {};
    var size = (o.size || 26) * gross(), font = o.font === "display" ? "\"Bagel Fat One\", \"Arial Rounded MT Bold\", sans-serif" : "Andika, Verdana, sans-serif";
    ctx.save();
    ctx.font = (o.font === "display" ? "400 " : (o.fett === false ? "400 " : "700 ")) + size + "px " + font;
    ctx.fillStyle = o.farbe || CHOC; ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "middle";
    var zeilen = [String(s)];
    if (o.max) {
      zeilen = [];
      String(s).split("\n").forEach(function (absatz) {
        var worte = absatz.split(" "), z = "";
        worte.forEach(function (w) { var t = z ? z + " " + w : w; if (ctx.measureText(t).width > o.max && z) { zeilen.push(z); z = w; } else z = t; });
        zeilen.push(z);
      });
    }
    var lh = size * (o.zeilen || 1.25), y0 = y - (zeilen.length - 1) * lh / 2;
    if (o.base === "top") y0 = y;
    if (o.platte) {                                  // a solid card behind the text, so it reads on any background
      var bw = 0; zeilen.forEach(function (z) { bw = Math.max(bw, ctx.measureText(z).width); });
      var pad = 14, ph = zeilen.length * lh + 12, al = ctx.textAlign;
      var px = al === "left" ? x - pad : al === "right" ? x - bw - pad : x - bw / 2 - pad;
      var py = (o.base === "top" ? y0 : y0 - lh / 2) - 6;
      ctx.restore(); karte(px, py, bw + pad * 2, ph, { fill: o.platte === true ? PAPER : o.platte, radius: 14, dicke: 3 }); ctx.save();
      ctx.font = (o.font === "display" ? "400 " : (o.fett === false ? "400 " : "700 ")) + size + "px " + font;
      ctx.fillStyle = o.farbe || CHOC; ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "middle";
    }
    /* a soft halo in the opposite brightness: text stays readable on painted backgrounds and figures */
    if (o.halo !== false) {
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(3, size * 0.2);
      ctx.strokeStyle = istHell(ctx.fillStyle) ? "rgba(42,20,12,0.75)" : "rgba(255,248,232,0.9)";
      zeilen.forEach(function (z, i) { ctx.strokeText(z, x, y0 + i * lh); });
    }
    zeilen.forEach(function (z, i) { ctx.fillText(z, x, y0 + i * lh); });
    ctx.restore();
    return zeilen.length * lh;
  }
  function istHell(farbe) {
    var f = String(farbe || ""), m = /^#([0-9a-f]{6})$/i.exec(f), r, g, b;
    if (m) { var n = parseInt(m[1], 16); r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255; }
    else { var q = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(f); if (!q) return false; r = +q[1]; g = +q[2]; b = +q[3]; }
    return 0.299 * r + 0.587 * g + 0.114 * b > 150;
  }
  function knopfMalen(x, y, w, h, s, o) {
    o = o || {};
    karte(x, y, w, h, { fill: o.fill || (o.fokus && !neutral() ? "#FFE14A" : "#FFFFFF"), fokus: o.fokus, radius: h / 2.2 });
    text(s, x + w / 2, y + h / 2 + 1, { size: o.size || 22, font: "display" });
  }
  function blase(s, x, y, o) {
    o = o || {};
    var size = (o.size || 22) * gross(), maxW = o.max || 420;
    ctx.save(); ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    var worte = String(s).split(" "), zeilen = [], z = "";
    worte.forEach(function (w) { var t = z ? z + " " + w : w; if (ctx.measureText(t).width > maxW && z) { zeilen.push(z); z = w; } else z = t; });
    zeilen.push(z);
    var bw = Math.max.apply(null, zeilen.map(function (t) { return ctx.measureText(t).width; })) + 32, lh = size * 1.25, bh = zeilen.length * lh + 20;
    var bx = Math.max(8, Math.min(W - bw - 8, x - bw / 2)), by = y - bh - 16;
    ctx.restore();
    karte(bx, by, bw, bh, { fill: "#FFFFFF", radius: 18 });
    ctx.save(); ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = CHOC; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 12, by + bh - 2); ctx.lineTo(x, y); ctx.lineTo(x + 12, by + bh - 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 10, by + bh - 6, 20, 6); ctx.restore();
    zeilen.forEach(function (t, i) { text(t, bx + bw / 2, by + 10 + lh / 2 + i * lh, { size: o.size || 22 }); });
  }
  function bildMalen(src, x, y, w, h, o) {
    o = o || {};
    var b = typeof src === "string" ? bild(src) : src; if (!bereit(b)) return false;
    var r = b.naturalWidth / b.naturalHeight, dw = w, dh = h;
    if (o.fit === "cover") { if (w / h > r) dh = w / r; else dw = h * r; }
    else { if (w / h > r) dw = h * r; else dh = w / r; }
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (o.fit === "cover") { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }
    ctx.drawImage(b, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
    return true;
  }
  /* the host's mood in the game picture: «denkt» while the child thinks, «jubelt» / «ermutigt»
     for a moment after an answer (set in runde()) */
  function livePose() { var L = lauf; return L && L.stimmung && L.stimmung.bis > L.uhr ? L.stimmung.pose : "denkt"; }
  function figur(id, x, y, h, o) {
    o = o || {};
    var src = o.src;
    if (!src && o.pose && K.pose) src = K.pose(id, o.pose === "auto" ? livePose() : o.pose);
    var b = bild(src || ("images/" + id + ".webp"));
    if (!bereit(b) && src && b.complete) b = bild("images/" + id + ".webp");   // a missing pose: the portrait
    if (!bereit(b)) return;
    var w = h * b.naturalWidth / b.naturalHeight;
    ctx.save(); ctx.fillStyle = "rgba(40,20,10,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.32, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(x, y); if (o.spiegeln) ctx.scale(-1, 1);
    ctx.drawImage(b, -w / 2, -h, w, h); ctx.restore();
  }
  function hintergrund(src, schleier) {
    bildMalen(src, 0, 0, W, H, { fit: "cover" });
    if (schleier) { ctx.fillStyle = "rgba(255,246,225," + schleier + ")"; ctx.fillRect(0, 0, W, H); }
  }
  function form(art, x, y, r, farbe, o) {
    o = o || {};
    ctx.save(); ctx.translate(x, y); if (o.drehen) ctx.rotate(o.drehen);
    ctx.beginPath();
    var i, a;
    switch (art) {
      case "kreis": ctx.arc(0, 0, r, 0, Math.PI * 2); break;
      case "quadrat": ctx.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7); break;
      case "dreieck": ctx.moveTo(0, -r); ctx.lineTo(r * 0.95, r * 0.75); ctx.lineTo(-r * 0.95, r * 0.75); ctx.closePath(); break;
      case "raute": ctx.moveTo(0, -r); ctx.lineTo(r * 0.8, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.8, 0); ctx.closePath(); break;
      case "sechseck": for (i = 0; i < 6; i++) { a = i / 6 * Math.PI * 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); break;
      case "stern": for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i / 10 * Math.PI * 2; var rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); break;
      case "herz": ctx.moveTo(0, r * 0.85); ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.1, 0, -r * 0.35); ctx.bezierCurveTo(r * 0.8, -r * 1.1, r * 1.5, -r * 0.1, 0, r * 0.85); break;
      case "kreuz": var d = r * 0.36; ctx.moveTo(-d, -r); ctx.lineTo(d, -r); ctx.lineTo(d, -d); ctx.lineTo(r, -d); ctx.lineTo(r, d); ctx.lineTo(d, d); ctx.lineTo(d, r); ctx.lineTo(-d, r); ctx.lineTo(-d, d); ctx.lineTo(-r, d); ctx.lineTo(-r, -d); ctx.lineTo(-d, -d); ctx.closePath(); break;
      case "tropfen": ctx.moveTo(0, -r); ctx.bezierCurveTo(r * 0.9, -r * 0.1, r * 0.9, r * 0.9, 0, r * 0.9); ctx.bezierCurveTo(-r * 0.9, r * 0.9, -r * 0.9, -r * 0.1, 0, -r); break;
      default: ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.fillStyle = farbe || "#F2B632"; ctx.fill();
    ctx.lineWidth = o.dicke || 4; ctx.strokeStyle = o.rand || CHOC; ctx.stroke();
    ctx.restore();
  }
  function raster(n, spalten) {
    var r = { i: 0, n: n, spalten: spalten || n };
    r.bewege = function (key) {
      var alt = r.i, s = r.spalten;
      if (key === "ArrowRight") r.i = Math.min(r.n - 1, r.i + 1);
      else if (key === "ArrowLeft") r.i = Math.max(0, r.i - 1);
      else if (key === "ArrowDown" && r.i + s < r.n) r.i += s;
      else if (key === "ArrowUp" && r.i - s >= 0) r.i -= s;
      if (r.i !== alt) ton("tick");
      return r.i !== alt;
    };
    return r;
  }
  function drin(px, py, x, y, w, h) { return px >= x && px <= x + w && py >= y && py <= y + h; }

  /* the kind words after a task */
  var LOB = ["Richtig!", "Genau!", "Super!", "Stimmt!", "Bravo!", "Perfekt!"];
  var FAST = ["Fast!", "Knapp daneben.", "Nicht ganz.", "Beim nächsten Mal!", "Weiter so!"];

  /* ---------- one game window ---------- */
  function Lauf(def, opts) {
    var L = this;
    L.def = def; L.opts = opts || {};
    L.variante = def.varianten.some(function (v) { return v.id === L.opts.variante; }) ? L.opts.variante : def.varianten[0].id;
    L.timer = []; L.uhr = 0; L.pausiert = false; L.zeichner = null; L.taster = null; L.hoch = null; L.tipper = null;
    L.phase = "intro"; L.auto = !!L.opts.auto; L.treffer = Number(q("treffer")) || 0.9; L.tempo = Number(q("tempo")) || 1;
    L.toast = null; L.besetzt = false;
    L.g = eintrag(def, L.variante);
    if (L.opts.stufe !== undefined && L.opts.stufe !== "") L.g.stufe = Math.max(0, Math.min(def.stufen.length - 1, Number(L.opts.stufe) - 1));
  }
  Lauf.prototype.api = function () {
    var L = this, def = L.def;
    var a = {
      W: W, H: H, ctx: ctx, variante: L.variante, auto: L.auto, ruhig: ruhig(), gross: !!E.gross, neutral: !!def.raum.fokusNeutral,
      trifft: function () { return Z.rnd() < L.treffer; },
      zeichne: function (fn) { L.zeichner = fn; },
      taste: function (fn) { L.taster = fn; },
      ziffern: function (an) { L.ziffern = an !== false; },   // this task also gets "0"–"9", "Backspace", "Enter" in api.taste
      tasteHoch: function (fn) { L.hoch = fn; },
      tipp: function (fn) { L.tipper = fn; },
      warte: function (ms, fn) { var t = { bei: L.uhr + ms, fn: fn, lauf: L.nr }; L.timer.push(t); return t; },
      mehr: function () { L.extra = (L.extra || 0) + 1; },   // one more task in this round (e.g. a card comes back)
      /* one item from a fixed list, not one of the last ones picked while this game is open
         (so a round of 10 does not show the same story twice) */
      frisch: function (liste) {
        var alt = L.frisch || (L.frisch = []);
        var neu = liste.filter(function (x) { return alt.indexOf(x) === -1; });
        var x = Z.wahl(neu.length ? neu : liste);
        alt.push(x); while (alt.length > Math.min(10, Math.max(0, liste.length - 1))) alt.shift();
        return x;
      },
      halt: function (t) { var i = L.timer.indexOf(t); if (i >= 0) L.timer.splice(i, 1); },
      jetzt: function () { return L.uhr; },
      sag: function (s) { sagEl.textContent = s || ""; },
      ton: ton, note: function (hz, ms, art, laut) { note(hz, ms, art, laut); },
      tasten: function (cfg) { tastenZeigen(cfg); },
      rnd: Z.rnd, zahl: Z.zahl, wahl: Z.wahl, mischen: Z.mischen,
      rund: rund, karte: karte, text: text, knopf: knopfMalen, blase: blase, bild: bild, bereit: bereit, bildMalen: bildMalen,
      figur: figur, hintergrund: hintergrund, form: form, raster: raster, drin: drin,
      host: def.raum.host,
      pose: function (name, wer) { return K.pose ? K.pose(wer || def.raum.host, name) : "images/" + (wer || def.raum.host) + ".webp"; },
      hostFigur: function (x, y, h, o) { o = o || {}; o.pose = o.pose || "auto"; figur(def.raum.host, x, y, h, o); },
      gesicht: function (name, x, y, groesse, wer) { bildMalen(a.pose(name, wer), x - groesse / 2, y - groesse / 2, groesse, groesse); },
      /* wait until these pictures are loaded (at most 4 s), then fn: so a «look and remember» phase
         never starts with missing pictures. liste: paths or objects with .src */
      mitBildern: function (liste, fn) {
        var srcs = (liste || []).map(function (x) { return x && x.src || x; }).filter(Boolean), bis = L.uhr + 4000;
        (function pruefen() {
          if (L.uhr >= bis || srcs.every(function (s) { return bereit(bild(s)); })) fn();
          else a.warte(60, pruefen);
        })();
      }
    };
    return a;
  };
  Lauf.prototype.tasteRein = function (key, e) {
    var L = this;
    if (!decke.hidden) { if (!(e.repeat && key === " ")) ui.navIn(deckeIn, key); return; }
    if (L.pausiert) return;
    if (L.taster) L.taster(key, e);
  };
  Lauf.prototype.leeren = function () { this.timer = []; this.zeichner = null; this.taster = null; this.hoch = null; this.tipper = null; this.ziffern = false; this.weiterKnopf = null; };

  /* the frame loop */
  var vorher = 0;
  /* the game clock and its timers; also driven between frames, so timers stay on time when frames are slow */
  var zuletztTakt = 0;
  function takt(now) {
    var L = lauf; if (!L) return 0;
    var echt = Math.min(0.25, Math.max(0, (now - (zuletztTakt || now)) / 1000)); zuletztTakt = now;
    if (!L.pausiert) {
      L.uhr += echt * 1000 * L.tempo;
      var faellig = L.timer.filter(function (t) { return t.bei <= L.uhr; });
      faellig.forEach(function (t) { var i = L.timer.indexOf(t); if (i >= 0) { L.timer.splice(i, 1); try { t.fn(); } catch (err) { if (window.console) console.error(err); } } });
    }
    return echt;
  }
  setInterval(function () { if (lauf) takt(performance.now()); }, 30);
  function rahmen(now) {
    if (!lauf) return;
    window.requestAnimationFrame(rahmen);
    var dt = Math.min(0.05, Math.max(0, (now - (vorher || now)) / 1000)); vorher = now;
    var L = lauf;
    takt(performance.now());
    if (lauf !== L) return;
    ctx.setTransform(skala, 0, 0, skala, 0, 0);
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    try {
      if (L.zeichner) L.zeichner(ctx, L.uhr, dt);
      else hintergrund(L.def.raum.bild, 0.55);
    } catch (err) { if (window.console) console.error(err); }
    if (L.weiterKnopf) {                 // the solution is on screen: the child goes on when ready
      ctx.save(); ctx.globalAlpha = 0.97;
      knopfMalen(W - 204, H - 66, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
      ctx.restore();
    }
    if (!L.toast && L.spaeter && L.uhr >= L.spaeter.ab) {
      var sp = L.spaeter; L.spaeter = null;
      if (L.phase === "haupt") { L.toast = { text: sp.text, gut: true, ab: L.uhr, dauer: 1700 }; ton("gut"); }
    }
    if (L.toast) {
      var t = L.toast, alt = L.uhr - t.ab;
      if (alt > t.dauer) L.toast = null;
      else {
        var k = ruhig() ? 1 : Math.min(1, alt / 140), y = 16 + (1 - k) * -40;
        ctx.save(); ctx.globalAlpha = Math.min(1, (t.dauer - alt) / 200);
        ctx.font = "400 " + 34 * gross() + "px \"Bagel Fat One\", sans-serif";
        var w = ctx.measureText(t.text).width + 150;
        karte(W / 2 - w / 2, y, w, 62, { fill: t.gut ? "#DFF2C8" : "#FFF0C2", radius: 31 });
        form(t.gut ? "stern" : "kreis", W / 2 - w / 2 + 34, y + 31, 16, t.gut ? "#F2B632" : "#FBE6AE");
        if (K.pose && !lauf.def.raum.ohneHost) bildMalen(K.pose(lauf.def.raum.host, t.gut ? "stolz" : "neugierig"), W / 2 + w / 2 - 70, y - 6, 74, 74);   // the host's face
        text(t.text, W / 2 - 6, y + 33, { size: 34, font: "display" });
        ctx.restore();
      }
    }
  }
  function zeigeToast(textS, gut, dauer) { if (lauf) lauf.toast = { text: textS, gut: gut, ab: lauf.uhr, dauer: dauer || 1100 }; }

  /* the cards inside the game window */
  function karteZeigen(bauen) {
    deckeIn.textContent = ""; bauen(deckeIn); decke.hidden = false; deckeIn.scrollTop = 0;
    var erst = deckeIn.querySelector(".is-start") || ui.waehlbar(deckeIn)[0];
    if (erst) erst.focus({ preventScroll: true });
    if (T) T.aus();                      // cards are tapped directly; the game's own buttons come back with the next task
    if (lauf && lauf.auto && erst && lauf.phase !== "ergebnis") setTimeout(function () { if (!decke.hidden && document.activeElement === erst) erst.click(); }, 700 / lauf.tempo);
  }
  function karteWeg() { decke.hidden = true; deckeIn.textContent = ""; }

  function kopfzeile() {
    var L = lauf, def = L.def;
    document.getElementById("bc-spiel-raum").textContent = (def.raum.hostName ? def.raum.hostName + " · " : "") + def.raum.titel;
    document.getElementById("bc-spiel-name").textContent = def.katalog.titel;
    var kopf = document.getElementById("bc-spiel-host"); kopf.style.backgroundImage = "url(images/" + def.raum.host + ".webp)";
    stufeAnzeigen();
  }
  function stufeAnzeigen() {
    var L = lauf; if (!L) return;
    document.getElementById("bc-spiel-stufe").textContent = "Stufe " + (L.g.stufe + 1);
    var ph = document.getElementById("bc-spiel-phase");
    ph.textContent = "";
    ph.classList.remove("bc-chip--fortschritt");
    ph.removeAttribute("aria-label");
    if (L.phase === "tutorial" || L.phase === "ueben") ph.textContent = "Übungsrunde";
    else if (L.phase === "haupt" && L.rundeO && L.rundeO.zaehlt && L.rundeO.anzahl) {
      /* «Aufgabe 3 von 6» with one dot per task (filled = done) */
      var o = L.rundeO, gesamt = o.anzahl + Math.min(L.extra || 0, o.anzahl), fertigN = (L.liste || []).length;
      var jetzt = Math.max(1, Math.min(gesamt, fertigN + (L.zwischen ? 0 : 1)));
      ph.classList.add("bc-chip--fortschritt");
      ph.appendChild(el("span", "bc-fw", "Aufgabe "));
      ph.appendChild(document.createTextNode(jetzt + " von " + gesamt));
      var dots = el("span", "bc-punkte"); dots.setAttribute("aria-hidden", "true");
      if (gesamt <= 20) {                // a long round (e.g. a whole English unit): the numbers only
        for (var i = 0; i < gesamt; i++) dots.appendChild(el("i", i < fertigN ? "is-fertig" : ""));
        ph.appendChild(dots);
      }
      ph.setAttribute("aria-label", "Aufgabe " + jetzt + " von " + gesamt);
    }
    ph.hidden = !ph.textContent;
  }

  /* open a game */
  function starte(id, opts) {
    var def = SPIELE[id]; if (!def) return false;
    if (lauf) schliessen(null, true);
    ui.zu();
    lauf = new Lauf(def, opts);
    if (def.bilder) window.Knobelfabrik.vorladen(def.bilder);      // the game's pictures load while the start card is read
    save.entdeckt[id] = save.entdeckt[id] || Date.now(); speichern();
    fenster.hidden = false; document.documentElement.classList.add("bc-spielt");
    if (T) T.voll(fenster, false);
    groesse(); formatFuer(def); kopfzeile(); sagEl.textContent = "";
    vorher = 0; zuletztTakt = 0; window.requestAnimationFrame(rahmen);
    var ph = lauf.opts.phase;
    if (ph === "tutorial") tutorial(); else if (ph === "ueben") ueben(); else if (ph === "haupt") haupt();
    else intro();
    return true;
  }
  function schliessen(was, still) {
    if (!lauf) return;
    lauf.leeren(); lauf = null; karteWeg();
    fenster.hidden = true; document.documentElement.classList.remove("bc-spielt");
    speichern();
    if (!still && nachZu) nachZu(was || null);
  }

  /* ---------- the flow ---------- */
  function intro() {
    var L = lauf, def = L.def; L.phase = "intro"; L.leeren(); stufeAnzeigen();
    sagEl.textContent = wer(def.raum) + (def.intro && def.intro[0] || "");
    karteZeigen(function (box) {
      box.className = "bc-karte bc-karte--intro";
      var kopf = el("div", "bc-intro");
      kopf.appendChild(hostBild(def.raum.host, "bc-intro__bild", "erklaert"));
      var t = el("div", "bc-intro__text");
      t.appendChild(el("p", "bc-ober", "Raum " + def.raum.nr + " · " + (def.raum.hostName || def.raum.titel)));
      var h = el("h2", "bc-titel", def.katalog.titel); t.appendChild(h);
      (def.intro || []).forEach(function (z) { t.appendChild(el("p", "bc-sprech", z)); });
      if (def.fokus) t.appendChild(el("p", "bc-fokus", "Hier übst du: " + def.fokus));
      kopf.appendChild(t); box.appendChild(kopf);
      if (def.varianten.length > 1) {
        var vr = el("div", "bc-varianten"); vr.appendChild(el("span", "bc-klein", "So spielst du:"));
        def.varianten.forEach(function (v) {
          var b = knopf(v.name, function () { anOrt(deckeIn, function () { L.variante = v.id; L.g = eintrag(def, v.id); intro(); }); }, "btn--plain bc-chipknopf" + (v.id === L.variante ? " is-an" : ""));
          b.setAttribute("aria-pressed", v.id === L.variante ? "true" : "false");
          vr.appendChild(b);
        });
        box.appendChild(vr);
      }
      /* a game's own choice on the start card (e.g. which cards); hilfe.neu() rebuilds the card in place */
      if (def.startExtra) box.appendChild(def.startExtra({ neu: function () { anOrt(deckeIn, intro); }, karte: karteZeigen, zurueck: intro, el: el, knopf: knopf }));
      box.appendChild(stufenZeile());
      var st = stand(def.id, L.variante);
      if (st && st.gespielt) box.appendChild(el("p", "bc-klein", "Gespielte Runden: " + st.runden + (st.bestes ? " · Deine Bestleistung: " + st.bestes.text : "")));
      var r = el("div", "bc-knoepfe");
      r.appendChild(knopf("Spielen", frage, "is-start"));
      r.appendChild(knopf("So geht's", tutorial, "btn--plain"));
      r.appendChild(knopf("Zurück", function () { schliessen("raum"); }, "btn--plain"));
      box.appendChild(r);
    });
  }
  function stufenZeile() {
    var L = lauf, def = L.def, max = def.stufen.length;
    var z = el("div", "bc-stufen");
    var zahl = el("b", "", "");
    function zeigen() {            // only the number and the two buttons change: the card does not move
      zahl.textContent = "Stufe " + (L.g.stufe + 1);
      minus.disabled = L.g.stufe <= 0; plus.disabled = L.g.stufe >= max - 1;
      if (document.activeElement === minus && minus.disabled) plus.focus({ preventScroll: true });
      if (document.activeElement === plus && plus.disabled) minus.focus({ preventScroll: true });
    }
    /* def.stufeOhneSatz: the levels are not «harder» (e.g. other English words): plain arrows */
    var minus = knopf(def.stufeOhneSatz ? "◀" : "leichter", function () { stufeVon(-1); zeigen(); }, "btn--plain bc-chipknopf");
    var plus = knopf(def.stufeOhneSatz ? "▶" : "schwerer", function () { stufeVon(1); zeigen(); }, "btn--plain bc-chipknopf");
    if (def.stufeOhneSatz) { minus.setAttribute("aria-label", "eine Stufe zurück"); plus.setAttribute("aria-label", "eine Stufe weiter"); }
    z.appendChild(minus);
    var s = el("span", "bc-stufe"); s.appendChild(zahl); s.appendChild(el("span", "", " von " + max)); z.appendChild(s);
    z.appendChild(plus);
    zeigen();
    z.appendChild(el("span", "bc-klein bc-stufen__satz", "Das Spiel passt sich dir an. Du kannst es auch selbst einstellen."));
    return z;
  }
  function stufeVon(d) {
    var L = lauf, max = L.def.stufen.length - 1, alt = L.g.stufe;
    L.g.stufe = Math.max(0, Math.min(max, L.g.stufe + d));
    if (L.g.stufe !== alt) { L.g.fenster = []; L.g.seit = 0; L.g.kal = CONFIG.kalibrieren; save.selbst = (save.selbst || 0) + 1; speichern(); ton("klick"); }
    stufeAnzeigen();
  }

  function zwischenkarte(titel, satz, weiter, knopfText, pose) {
    karteZeigen(function (box) {
      box.className = "bc-karte bc-karte--klein";
      box.appendChild(hostBild(lauf.def.raum.host, "bc-zwischen__bild", pose || "ermutigt"));
      box.appendChild(el("h2", "bc-titel", titel));
      if (satz) box.appendChild(el("p", "bc-sprech", satz));
      var r = el("div", "bc-knoepfe"); r.appendChild(knopf(knopfText || "Weiter", function () { karteWeg(); weiter(); }, "is-start"));
      box.appendChild(r);
    });
  }

  /* «Spielen»: one question, then the game. Ja = exactly one practice task (the guided one on the
     very first play), then straight into the round. Nein = the round starts at once. */
  function frage() {
    var L = lauf, neu = !L.g.runden && !L.g.tutorial;
    karteZeigen(function (box) {
      box.className = "bc-karte bc-karte--klein";
      box.appendChild(hostBild(L.def.raum.host, "bc-zwischen__bild", "erklaert"));
      box.appendChild(el("h2", "bc-titel", "Möchtest du zuerst eine Übungsrunde?"));
      box.appendChild(el("p", "bc-sprech", neu ? "Du spielst das zum ersten Mal. Eine Aufgabe zum Ausprobieren, sie zählt noch nicht." : "Eine Aufgabe zum Ausprobieren. Sie zählt noch nicht."));
      var r = el("div", "bc-knoepfe");
      r.appendChild(knopf("Ja, einmal üben", function () { karteWeg(); if (neu) tutorial(); else ueben(); }, neu ? "is-start" : "btn--plain"));
      r.appendChild(knopf("Nein, los geht's", function () { karteWeg(); haupt(); }, neu ? "btn--plain" : "is-start"));
      box.appendChild(r);
    });
  }
  /* after the practice task: a short «Jetzt gilt's!», no extra card */
  function losGehts() {
    var L = lauf; if (!L) return;
    L.leeren(); L.zeichner = null; L.phase = "haupt"; stufeAnzeigen();
    sagEl.textContent = "Jetzt gilt's!";
    zeigeToast("Jetzt gilt's!", true, 1100);
    setTimeout(function () { if (lauf === L) haupt(); }, 1150 / (L.tempo || 1));
  }
  function tutorial() {
    var L = lauf, def = L.def; karteWeg(); L.phase = "tutorial"; stufeAnzeigen(); L.leeren();
    sagEl.textContent = (def.anleitung || []).join(" ");
    function fertig() {
      L.g.tutorial = true; save.geuebt = (save.geuebt || 0) + 1; speichern();
      losGehts();
    }
    if (def.tutorial) { L.nr = (L.nr || 0) + 1; formatFuer(def); var api = L.api(); api.hilfe = true; api.ueben = true; api.stufe = 0; api.p = def.stufen[0]; api.ohneZeit = true; tastenZeigen(def.tasten || { pfeile: "alle", leer: "Wählen" }); def.tutorial(api, function () { if (lauf === L) fertig(); }); }
    else runde({ hilfe: true, ueben: true, anzahl: 1, stufe: 0 }, fertig);
  }
  function ueben() {
    var L = lauf, def = L.def; karteWeg(); L.phase = "ueben"; stufeAnzeigen();
    sagEl.textContent = "Zum Ausprobieren: Das zählt noch nicht.";
    runde({ ueben: true, anzahl: 1 }, function () {
      save.geuebt = (save.geuebt || 0) + 1; speichern();
      losGehts();
    });
  }
  function haupt() {
    var L = lauf, def = L.def; karteWeg(); L.phase = "haupt"; stufeAnzeigen();
    sagEl.textContent = (def.anleitung || []).slice(-1)[0] || "";
    var r = def.runde || { versuche: RUNDE_AUFGABEN };
    L.stufeStart = L.g.stufe;
    if (L.g.letzte !== null && L.g.letzte < CONFIG.tief) save.nochmalSchwer[def.id] = 1;   // back to a game that was tricky last time
    var test = Number(q("versuche")) || 0;            // ?versuche=3: a short round for testing
    /* every round has RUNDE_AUFGABEN tasks; only a game that prepares its own fixed list of
       tasks (def.rundeStart) keeps its own number (def.runde.versuche) */
    var anzahl = def.rundeStart ? (r.versuche || RUNDE_AUFGABEN) : (r.aufgaben || RUNDE_AUFGABEN);   // runde.aufgaben: a shorter round for games with long tasks
    runde({ anzahl: test || anzahl, sekunden: 0, zaehlt: true }, ergebnis);
  }

  /* a series of tasks */
  function runde(o, danach) {
    var L = lauf, def = L.def;
    L.leeren(); L.liste = []; L.rundeStart = L.uhr; L.rundeO = o; L.extra = 0; L.spaeter = null; L.zwischen = false;
    if (def.rundeStart) def.rundeStart(o);            // a game can prepare its own list of tasks
    function naechster() {
      if (lauf !== L) return;
      var genug = o.anzahl ? L.liste.length >= o.anzahl + (o.zaehlt ? Math.min(L.extra, o.anzahl) : 0) :(o.sekunden && (L.uhr - L.rundeStart) / 1000 >= o.sekunden);
      if (genug) { L.leeren(); danach(); return; }
      L.leeren(); L.nr = (L.nr || 0) + 1; L.zwischen = false;
      if (o.zaehlt) stufeAnzeigen();
      var stufe = o.stufe !== undefined ? o.stufe : L.g.stufe;
      formatFuer(def);
      var api = L.api(); api.hilfe = !!o.hilfe; api.ueben = !!o.ueben; api.stufe = stufe; api.p = def.stufen[stufe];
      api.ohneZeit = (!!o.ueben && !!E.ohneZeit) || !!o.hilfe;
      L.aktuell = api;
      tastenZeigen(def.tasten || { pfeile: "alle", leer: "Wählen" });
      var schon = false, meinNr = L.nr;
      def.versuch(api, api.p, function (r) {
        if (schon || lauf !== L || L.nr !== meinNr) return; schon = true;
        r = r || {};
        var anteil = r.anteil !== undefined ? Math.max(0, Math.min(1, r.anteil)) : (r.richtig ? 1 : 0);
        r.anteil = anteil; r.stufe = stufe;
        L.liste.push(r); L.zwischen = true;
        if (o.zaehlt) {
          L.g.versuche++;
          var d = anpassen(def, L.g, anteil);
          /* one Stufe up: a short message right after the task's own feedback (going down: no message) */
          if (d > 0) L.spaeter = { text: "Stufe " + (L.g.stufe + 1) + "!" + (def.stufeOhneSatz ? "" : " Jetzt wird's kniffliger."), ab: L.uhr + 1150 };
          stufeAnzeigen();
          speichern();
        }
        var gut = r.richtig || anteil >= 0.85;
        /* tips («So geht's» card) only after 5 tasks in a row under 60 %, then the count starts again */
        L.g.schwach = anteil < 0.6 ? (L.g.schwach || 0) + 1 : 0;
        var tippZeigen = !gut && r.erklaerung && L.g.schwach >= 5;
        if (tippZeigen) L.g.schwach = 0;
        speichern();
        if (!r.stumm) zeigeToast(r.text || (gut ? Z.wahl(LOB) : (anteil >= 0.5 ? "Teilweise richtig!" : Z.wahl(FAST))), gut);
        ton(gut ? "gut" : "sanft");
        L.stimmung = { pose: gut ? "jubelt" : "ermutigt", bis: L.uhr + 1500 };
        L.taster = null; L.tipper = null;
        if (tippZeigen) {
          L.timer = []; var z = L.zeichner;
          setTimeout(function () {
            if (lauf !== L) return;
            karteZeigen(function (box) {
              box.className = "bc-karte bc-karte--erklaerung";
              var ek = el("div", "bc-intro");
              ek.appendChild(hostBild(def.raum.host, "bc-zwischen__bild", "ermutigt"));
              var et = el("div", "bc-intro__text");
              et.appendChild(el("p", "bc-ober", "So geht's"));
              et.appendChild(el("p", "bc-sprech", r.erklaerung));
              ek.appendChild(et); box.appendChild(ek);
              var rr = el("div", "bc-knoepfe"); rr.appendChild(knopf("Weiter", function () { karteWeg(); naechster(); }, "is-start")); box.appendChild(rr);
            });
            L.zeichner = z;
          }, 650);
        } else {
          L.timer = [];
          var warte = r.pause !== undefined ? r.pause : 900;
          /* r.frage: { titel, satz, knopf }: the game waits for the child before the next task
             (e.g. after a whole memory board); also after the practice task, not after the last one */
          var voll = o.anzahl && L.liste.length >= o.anzahl + (o.zaehlt ? Math.min(L.extra, o.anzahl) : 0);
          var danach = function () {
            if (lauf !== L) return;
            if (r.frage && (!voll || o.ueben)) zwischenkarte(r.frage.titel, r.frage.satz, naechster, r.frage.knopf || "Ja, los!", "ermutigt");
            else naechster();
          };
          /* the solution stays until the child goes on («Weiter», space or a tap anywhere): a child who
             needs time gets it, the others skip at once. Used when the answer was not right and the game
             shows the solution in its picture: r.loesung true, or by default when it gives an
             explanation. r.loesung false: nothing to look at (e.g. a missed beat). r.loesungGezeigt: the
             game already showed the solution and waited for the child itself. */
          var loesungWarten = !r.loesungGezeigt && (r.weiter === true || (!gut && (r.loesung !== undefined ? !!r.loesung : !!r.erklaerung)));
          /* r.weiter: the game shows an explanation after every answer (also a right one), e.g. the rule */
          if (loesungWarten) {
            var weg = false;
            var weiterNach = function () {
              if (weg || lauf !== L) return; weg = true;
              L.weiterKnopf = null; L.taster = null; L.tipper = null;
              danach();
            };
            L.timer.push({ bei: L.uhr + 600, fn: function () {        // a short moment first: no skipping by a double tap
              if (lauf !== L) return;
              L.weiterKnopf = true;
              if (!r.weiter || !gut) sagEl.textContent = "Schau dir die Lösung in Ruhe an. Weiter: Leertaste oder tippen.";
              L.taster = function (key, e) { if (key === " " && !(e && e.repeat)) weiterNach(); };
              L.tipper = function () { weiterNach(); };
              tastenZeigen({ pfeile: false, leer: "Weiter" });
              if (L.auto) L.timer.push({ bei: L.uhr + 700, fn: weiterNach });
            } });
          } else L.timer.push({ bei: L.uhr + warte, fn: danach });
        }
      });
    }
    naechster();
  }

  function ergebnis() {
    var L = lauf, def = L.def; L.phase = "ergebnis"; stufeAnzeigen(); L.leeren();
    var liste = L.liste || [];
    var stats = { versuche: liste, n: liste.length, richtig: liste.filter(function (r) { return r.richtig; }).length,
      anteil: mittel(liste.map(function (r) { return r.anteil; })), stufeStart: L.stufeStart, stufeEnde: L.g.stufe };
    var aus = def.auswertung ? def.auswertung(stats, L.aktuell) : { zeilen: [stats.richtig + " von " + stats.n + " Aufgaben richtig"] };
    var vorher = K.sticker(save).filter(function (s) { return s.da; }).map(function (s) { return s.id; });
    L.g.runden++; L.g.zeit = Date.now(); L.g.letzte = stats.anteil;
    L.g.verlauf.push({ t: Date.now(), s: L.g.stufe, a: Math.round(stats.anteil * 100) }); if (L.g.verlauf.length > 40) L.g.verlauf.shift();
    var neuBest = false;
    if (aus.bestes && aus.bestes.wert !== undefined) {
      var hoeher = aus.bestes.hoeher !== false, alt = L.g.bestes;
      if (!alt || (hoeher ? aus.bestes.wert > alt.wert : aus.bestes.wert < alt.wert)) { neuBest = !!alt; L.g.bestes = { wert: aus.bestes.wert, text: aus.bestes.text }; }
    }
    save.tage[heute()] = 1;
    save.zuletzt = [def.id].concat((save.zuletzt || []).filter(function (x) { return x !== def.id; })).slice(0, 8);
    var jetzt = K.sticker(save), neu = jetzt.filter(function (s) { return s.da && vorher.indexOf(s.id) === -1; });
    neu.forEach(function (s) { save.sticker[s.id] = Date.now(); });
    speichern(); ton("tusch");
    sagEl.textContent = wer(def.raum) + Z.wahl(["«Schön gemacht!»", "«Das war eine gute Runde.»", "«Danke fürs Mitdenken!»", "«Toll, dass du dranbleibst!»"]);
    karteZeigen(function (box) {
      box.className = "bc-karte bc-karte--ergebnis";
      var kopf = el("div", "bc-intro");
      kopf.appendChild(hostBild(def.raum.host, "bc-intro__bild", "jubelt"));
      var t = el("div", "bc-intro__text");
      t.appendChild(el("p", "bc-ober", def.katalog.titel));
      t.appendChild(el("h2", "bc-titel", "Geschafft!"));
      (aus.zeilen || []).forEach(function (z) { t.appendChild(el("p", "bc-zeile", z)); });
      if (aus.bestes && aus.bestes.text) t.appendChild(el("p", "bc-zeile" + (neuBest ? " is-neu" : ""), (neuBest ? "Neue persönliche Bestleistung! " : "Deine Bestleistung: ") + (neuBest ? aus.bestes.text : (L.g.bestes ? L.g.bestes.text : aus.bestes.text))));
      var d = L.g.stufe - L.stufeStart;
      t.appendChild(el("p", "bc-zeile" + (d > 0 ? " is-neu" : ""), d > 0 ? "Du bist von Stufe " + (L.stufeStart + 1) + " auf Stufe " + (L.g.stufe + 1) + " gestiegen."
        : d < 0 ? "Wir üben noch etwas auf Stufe " + (L.g.stufe + 1) + ". So übst du in deinem Tempo." : "Stufe " + (L.g.stufe + 1) + ". Genau richtig für dich."));
      kopf.appendChild(t); box.appendChild(kopf);
      /* the buttons right under the result, so «Nochmal» is on screen without scrolling */
      var r = el("div", "bc-knoepfe"); r.id = "bc-ergebnis-knoepfe"; box.appendChild(r);
      ergebnisKnoepfe();
      if (neu.length) {
        var st = el("div", "bc-neusticker");
        neu.forEach(function (s) { var p = el("p", "bc-sticker"); p.appendChild(el("b", "", "Neuer Sticker: " + s.name)); p.appendChild(el("span", "", " " + s.text)); st.appendChild(p); });
        st.appendChild(el("p", "bc-klein", "Deine Sticker findest du im Abenteuerpass in der DARLINGS World."));
        box.appendChild(st);
      }
      box.appendChild(stufenZeile());
    });
  }
  function ergebnisKnoepfe() {
    var r = document.getElementById("bc-ergebnis-knoepfe"); if (!r) return;
    r.textContent = "";
    r.appendChild(knopf("Nochmal", haupt, "is-start"));
    r.appendChild(knopf("Anderes Spiel", function () { schliessen("brett"); }, "btn--plain"));
    r.appendChild(knopf("Zum Raum", function () { schliessen("raum"); }, "btn--plain"));
    var w = el("a", "btn btn--plain bc-wahl", "Zur DARLINGS World"); w.href = "welt.html"; r.appendChild(w);
  }

  /* pause, sound, end */
  function pause() {
    var L = lauf; if (!L || L.phase === "intro" || L.phase === "ergebnis" || !decke.hidden) return;
    L.pausiert = true; ton("klick");
    karteZeigen(function (box) {
      box.className = "bc-karte bc-karte--klein";
      box.appendChild(el("h2", "bc-titel", "Pause"));
      box.appendChild(el("p", "bc-sprech", "Alles wartet auf dich."));
      var r = el("div", "bc-knoepfe");
      r.appendChild(knopf("Weiterspielen", function () { karteWeg(); L.pausiert = false; tastenZeigen(tastenJetzt || L.def.tasten || { pfeile: "alle", leer: "Wählen" }); }, "is-start"));
      r.appendChild(knopf("Nochmal von vorn", function () { L.pausiert = false; karteWeg(); intro(); }, "btn--plain"));
      r.appendChild(knopf("Spiel beenden", function () { schliessen("raum"); }, "btn--plain"));
      box.appendChild(r);
    });
  }
  function tonKnopf() { var b = document.getElementById("bc-ton"); b.textContent = E.ton ? "♪ Ton an" : "♪ Ton aus"; b.setAttribute("aria-pressed", E.ton ? "true" : "false"); }
  document.getElementById("bc-ton").addEventListener("click", function () { E.ton = !E.ton; speichern(); tonKnopf(); if (E.ton) ton("klick"); });
  document.getElementById("bc-pause").addEventListener("click", pause);
  document.getElementById("bc-ende").addEventListener("click", function () { schliessen("raum"); });
  tonKnopf();
  canvas.addEventListener("pointerdown", function (e) {
    if (!lauf || lauf.pausiert || !decke.hidden) return;
    e.preventDefault();
    var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (lauf.tipper) lauf.tipper(x, y);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && lauf && lauf.phase !== "intro" && lauf.phase !== "ergebnis" && decke.hidden) pause(); });

  /* ---------- settings (opened from the club) ---------- */
  var einstInhalt = document.getElementById("bc-panel-inhalt");
  function einstellungen(zu) {
    ui.oeffne(function (box) {
      box.className = "bc-karte bc-karte--einst";
      box.appendChild(el("h2", "bc-titel", "Einstellungen"));
      function zeile(name, satz, an, fn) {
        var z = el("div", "bc-einst");
        var t = el("div", "bc-einst__text"); t.appendChild(el("b", "", name)); if (satz) t.appendChild(el("span", "bc-klein", satz)); z.appendChild(t);
        var b = knopf(an ? "an" : "aus", function () { fn(); speichern(); anwenden(); tonKnopf(); anOrt(einstInhalt, function () { einstellungen(zu); }); }, "btn--plain bc-chipknopf" + (an ? " is-an" : ""));
        b.setAttribute("aria-pressed", an ? "true" : "false"); z.appendChild(b); return z;
      }
      box.appendChild(zeile("Ton", "Klänge und Musik in den Spielen.", E.ton, function () { E.ton = !E.ton; }));
      var lz = el("div", "bc-einst");
      var lt = el("div", "bc-einst__text"); lt.appendChild(el("b", "", "Lautstärke")); lt.appendChild(el("span", "bc-klein", Math.round(E.laut * 10) + " von 10")); lz.appendChild(lt);
      lz.appendChild(knopf("leiser", function () { E.laut = Math.max(0, Math.round(E.laut * 10 - 1) / 10); speichern(); anOrt(einstInhalt, function () { einstellungen(zu); }); ton("klick"); }, "btn--plain bc-chipknopf"));
      lz.appendChild(knopf("lauter", function () { E.laut = Math.min(1, Math.round(E.laut * 10 + 1) / 10); speichern(); anOrt(einstInhalt, function () { einstellungen(zu); }); ton("klick"); }, "btn--plain bc-chipknopf"));
      box.appendChild(lz);
      box.appendChild(zeile("Weniger Bewegung", "Ruhigere Bilder, weniger Wackeln.", !!E.ruhig, function () { E.ruhig = !E.ruhig; }));
      box.appendChild(zeile("Grosse Schrift", "Alle Texte etwas grösser.", !!E.gross, function () { E.gross = !E.gross; }));
      box.appendChild(zeile("Üben ohne Zeitdruck", "In Übungsrunden läuft keine Uhr, wo das möglich ist.", !!E.ohneZeit, function () { E.ohneZeit = !E.ohneZeit; }));
      var r = el("div", "bc-knoepfe"); r.appendChild(knopf("Fertig", function () { ui.zu(); }, "is-start")); box.appendChild(r);
    }, zu);
  }

  window.Knobelfabrik = {
    CONFIG: CONFIG, spiel: spiel, leiter: leiter, spiele: SPIELE, starte: starte, stand: stand,
    save: function () { return save; }, speichern: speichern, einst: E, einstellungen: einstellungen, ui: ui, ton: ton, el: el, knopf: knopf,
    basis: function (fn, hoch) { basis = fn; basisHoch = hoch || null; },
    beiZu: function (fn) { nachZu = fn; },
    offen: function () { return !!lauf; },
    vorladen: function (liste) { (liste || []).forEach(function (x) { var s = x && x.src || x; if (s) bild(s); }); },   // start loading a game's pictures early
    q: q
  };
  if (/[?&]probe=1/.test(Q) || q("auto")) window.__knobel = { lauf: function () { return lauf; }, save: function () { return save; }, config: CONFIG, anpassen: anpassen };
})();
