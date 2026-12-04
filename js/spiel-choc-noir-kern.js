/* =====================================================================
   DARLINGS – Choc Noir, Detektiv-Akademie: the engine

   Choc Noir's office is the start screen. From there:
     · Die DARLINGS-Akte   the case files 001–008 (001 is the museum chase
                           in js/spiel-choc-noir.js, the others are in
                           js/spiel-choc-noir-akten.js)
     · Detektivakademie    generated puzzles with rising difficulty
     · Der Fall des Tages  a short case made from today's date
     · Auf frischer Tat    the museum chase against the clock

   A case is played in painted rooms of the town: move the magnifying
   glass with the arrow keys (or tap), press the space bar to look at
   something, talk to the others, collect evidence in the notebook, link
   two pieces of evidence on the evidence wall, solve the puzzles of
   js/spiel-choc-noir-raetsel.js, and at the end name what happened and
   show the evidence. Nothing is ever punished; only the museum chase has
   a clock.

   Controls: the arrow keys and the space bar, nothing else (or tapping).

   Test options: ?akte=3 opens case 003, ?abschnitt=2 starts at its
   third step, ?alle=1 unlocks everything, ?auto=1 lets the computer
   solve (with ?akte=N only that case, without it all cases one after
   the other), ?tag=1 opens the case of the day, ?akademie=1 the academy,
   ?test=gen checks many generated puzzles for a single solution.
   ===================================================================== */
(function () {
  "use strict";

  var N = window.NoirAkte || {};
  var U = N.util, R = N.raetsel, G = N.gen;
  var Q = window.location.search;
  function opt(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(Q); return m ? decodeURIComponent(m[1]) : null; }
  var AUTO = opt("auto") === "1";
  var T = window.DarlingsTasten || null;
  function $(id) { return document.getElementById(id); }
  /* ?mini=1: the small game from the cookie card. Only the museum chase
     «Auf frischer Tat», without the office, case files, academy or Fest, and
     nothing is saved. The full Detektiv-Akademie is opened from DARLINGS World. */
  var MINI = opt("mini") === "1";
  (function () {
    var back = document.querySelector(".spiel__back"), zurueck = $("schluss-zurueck");
    if (MINI) {
      document.body.classList.add("cn--mini");
      document.title = "Choc Noir – Auf frischer Tat – DARLINGS Cookies";
      if (back) { back.href = "../index.html#cookies"; back.textContent = "Zurück zu den Cookies"; }
      if (zurueck) { zurueck.href = "../index.html#cookies"; zurueck.textContent = "Zurück zu den Cookies"; }
    } else {
      if (back) { back.href = "../welt.html"; back.textContent = "Zur DARLINGS World"; }
      if (zurueck) { zurueck.href = "../welt.html"; zurueck.textContent = "Zur DARLINGS World"; }
    }
  })();
  var el = U.el;

  /* ---------- people and pictures ---------- */
  var PERSONEN = {
    noir: { name: "Choc Noir", kopf: "choc-noir", fig: "choc-noir" },
    gs: { name: "Gold Standard", kopf: "golden-standard", fig: "golden-standard" },
    dv: { name: "Dough Vinci", kopf: "dough-vinci", fig: "dough-vinci" },
    bb: { name: "Biscoff Break", kopf: "biscoff-break", fig: "biscoff-break" },
    cc: { name: "Charming Churro", kopf: "charming-churro", fig: "charming-churro" },
    sh: { name: "Sweetheart", posen: ["steht", "erroetet", "besorgt", "verwirrt"] },
    erz: { name: "" }
  };
  var LEUTE_ID = { "golden-standard": "gs", "dough-vinci": "dv", "biscoff-break": "bb", "charming-churro": "cc", "the-sweetheart": "sh" };
  var FIG = { "golden-standard": [278, 320], "dough-vinci": [266, 320], "biscoff-break": [286, 320], "charming-churro": [220, 320], "choc-noir": [217, 320] };
  var EINZEL = {
    "sh/steht": [264, 300], "sh/erroetet": [263, 300], "sh/besorgt": [264, 294], "sh/verwirrt": [272, 292],
    "sh/biscoff-mikro": [714, 700], "sh/biscoff-mikro-tasse": [586, 700], "sh/churro-heiser": [497, 700], "sh/churro-erschoepft": [477, 700],
    "sh/choc-noir-sitzt": [488, 700], "gs/theke": [868, 900], "choc-noir-vorn": [499, 640], "dough-vinci-seite": [399, 640], "choc-noir-seite": [314, 640],
    "cn/dough-vinci-lacht": [492, 640], "cn/dough-vinci-empoert": [429, 640]
  };
  var ORTE = {
    buero: { name: "Choc Noirs Büro" },
    cafe: { name: "Café-Terrasse", bild: "ort-terrasse", karte: "cafe", vier: true },
    promenade: { name: "Promenade", bild: "ort-promenade", karte: "promenade", vier: true },
    museum: { name: "Kunstmuseum", gemalt: "museum", karte: "museum" },
    bibliothek: { name: "Bibliothek", gemalt: "bibliothek", karte: "bibliothek" },
    atelier: { name: "Atelier", gemalt: "atelier", karte: "atelier" },
    werkstatt: { name: "Werkstatt", gemalt: "werkstatt", karte: "werkstatt" },
    festplatz: { name: "Festplatz", gemalt: "festplatz", karte: "festplatz" },
    theater: { name: "Theater", bild: "ort-theater", karte: "theater", vier: true },
    zimmer: { name: "Sweethearts Zimmer", bild: "ort-zimmer", karte: "sweetheart", vier: true, kartenName: "Sweethearts Haus" }
  };
  function ortBild(o) { return o.gemalt ? N.raeume.foto(o.gemalt) : "../images/spiel/sh/" + o.bild + ".webp"; }
  var WERKZEUGE = [
    { id: "lupe", name: "Lupe", icon: "🔍", text: "Kleine Details entdecken." },
    { id: "notizbuch", name: "Notizbuch", icon: "📓", text: "Aussagen und Beweise sammeln." },
    { id: "kamera", name: "Kamera", icon: "📷", text: "Tatorte vergleichen: vorher und nachher." },
    { id: "spurenscanner", name: "Spurenscanner", icon: "🧪", text: "Spuren vergleichen." },
    { id: "uv", name: "UV-Lampe", icon: "🔦", text: "Unsichtbare Markierungen sichtbar machen." },
    { id: "codeknacker", name: "Codeknacker", icon: "🗝️", text: "Geheimschriften entschlüsseln." },
    { id: "karte", name: "Ermittlungskarte", icon: "🗺️", text: "Wege und Bewegungen nachzeichnen." },
    { id: "geraeusch", name: "Geräuschdetektor", icon: "🎧", text: "Versteckte Geräusche erkennen." }
  ];
  var RAENGE = [
    { name: "Spurensucher", text: "Die ersten Hinweise entdeckt." },
    { name: "Junior-Detektiv", text: "Die ersten Fälle gelöst." },
    { name: "Codeknacker", text: "Geheime Nachrichten entschlüsselt." },
    { name: "Meister der Logik", text: "Komplexe Schlussfolgerungen gezogen." },
    { name: "Chef-Ermittler", text: "Anspruchsvolle Fälle abgeschlossen." },
    { name: "Meisterdetektiv", text: "Die schwierigsten DARLINGS-Fälle gelöst." }
  ];
  var ERFOLGE = [
    { id: "adlerauge", name: "Adlerauge", text: "In einem Fall alle Hinweise gefunden, auch die freiwilligen." },
    { id: "kombinationsgenie", name: "Kombinationsgenie", text: "Ein grosses Logikgitter (5 × 5) gelöst." },
    { id: "schattenmeister", name: "Schattenmeister", text: "Jemanden beschattet, ohne gesehen zu werden." },
    { id: "hartnaeckig", name: "Hartnäckig", text: "Ein Rätsel nach mehreren Versuchen doch noch gelöst." },
    { id: "unvoreingenommen", name: "Unvoreingenommen", text: "Einen ersten Verdacht wegen neuer Beweise geändert." },
    { id: "teamplayer", name: "Teamplayer", text: "Einen Fall mit Dough Vincis Hilfe gelöst." }
  ];
  var NICHTS = [
    "Nichts. Verdächtig unverdächtig.", "Hier ist nichts. Das notiere ich trotzdem nicht.", "Staub. Ganz normaler Staub.",
    "Nein. Weiter suchen.", "Interessant. Nein, doch nicht.", "Auch Meisterdetektive finden manchmal nichts."
  ];
  var FALSCH_LINK = [
    "Eine interessante Theorie. Jetzt fehlen nur noch die Beweise.", "Diese zwei Dinge haben nichts miteinander zu tun. Glaube ich.",
    "Nein. Das passt nicht zusammen.", "Hm. Das ergibt keinen Sinn. Noch nicht."
  ];

  /* ---------- saving ---------- */
  var KEY = "darlings-noir-akten-v1";
  var save = { offen: { "001": true }, geloest: {}, faelle: {}, werkzeuge: [], akademie: {}, tage: {}, erfolge: [], geheim: {} };
  function laden() {
    try {
      var s = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") Object.keys(save).forEach(function (k) { if (s[k] && typeof s[k] === typeof save[k]) save[k] = s[k]; });
    } catch (e) { /* no storage: play without saving */ }
    if (!Array.isArray(save.werkzeuge)) save.werkzeuge = [];
    if (!Array.isArray(save.erfolge)) save.erfolge = [];
  }
  var speicherTimer = 0;
  function speichern() {
    clearTimeout(speicherTimer);
    speicherTimer = setTimeout(function () { try { window.localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }, 150);
  }
  laden();
  N.faelle.forEach(function (f) { if (f.immerOffen) save.offen[f.id] = true; });   // Akte FEST (js/fest-choc-noir.js)
  if (opt("alle") === "1") {
    ["001", "002", "003", "004", "005", "006", "007", "008"].forEach(function (k) { save.offen[k] = true; });
    WERKZEUGE.forEach(function (w) { if (save.werkzeuge.indexOf(w.id) < 0) save.werkzeuge.push(w.id); });
  }
  function hat(w) { return save.werkzeuge.indexOf(w) >= 0; }
  function gibWerkzeug(w) {
    if (!w || hat(w)) return;
    save.werkzeuge.push(w); speichern();
    var d = WERKZEUGE.filter(function (x) { return x.id === w; })[0];
    if (d) toast(d.icon, "Neues Werkzeug: " + d.name, d.text);
  }
  function erfolg(id) {
    if (save.erfolge.indexOf(id) >= 0) return;
    save.erfolge.push(id); speichern();
    var e = ERFOLGE.filter(function (x) { return x.id === id; })[0];
    if (e) toast("🏅", "Auszeichnung: " + e.name, e.text);
  }
  function rang() {
    var n = Object.keys(save.geloest).length;
    if (n >= 8) return 5;
    if (n >= 7) return 4;
    if (n >= 5) return 3;
    if (n >= 3) return 2;
    if (n >= 1) return 1;
    return 0;
  }

  /* ---------- sound (small, made by the browser) ---------- */
  var ac = null, master = null;
  function weckeTon() {
    if (ac) { if (ac.state === "suspended") { try { ac.resume(); } catch (e) {} } return; }
    try {
      var A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ac = new A(); master = ac.createGain(); master.gain.value = 0.22; master.connect(ac.destination);
    } catch (e) { ac = null; }
  }
  ["pointerdown", "keydown", "touchend"].forEach(function (n) { document.addEventListener(n, weckeTon, true); });
  function piep(freq, dauer, typ, laut, start) {
    if (!ac || !isFinite(freq) || !isFinite(dauer)) return;
    try {
      var t = ac.currentTime + (start || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = typ || "sine"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, laut || 0.3), t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dauer + 0.05);
    } catch (e) {}
  }
  function ton(name) {
    try {
      if (name === "klick") piep(660, 0.06, "triangle", 0.15);
      else if (name === "gut") { piep(523, 0.12, "triangle", 0.25); piep(784, 0.18, "triangle", 0.25, 0.1); }
      else if (name === "falsch") piep(180, 0.22, "sawtooth", 0.12);
      else if (name === "fund") { piep(880, 0.1, "sine", 0.25); piep(1175, 0.2, "sine", 0.22, 0.09); }
      else if (name === "fertig") [392, 494, 587, 784].forEach(function (f, i) { piep(f, 0.3, "triangle", 0.22, i * 0.12); });
      else if (name === "ton0") piep(1046, 0.5, "sine", 0.3);
      else if (name === "ton1") { piep(220, 0.08, "square", 0.2); piep(160, 0.12, "square", 0.2, 0.09); }
      else if (name === "ton2") { piep(120, 0.07, "triangle", 0.35); piep(120, 0.07, "triangle", 0.35, 0.18); }
      else if (name === "ton3") { piep(1400, 0.12, "sine", 0.22); piep(1800, 0.2, "sine", 0.22, 0.1); }
    } catch (e) {}
  }

  /* =====================================================================
     NAVIGATION: arrows move a marker between everything with data-nav,
     the space bar presses it
     ===================================================================== */
  var root = $("akte");
  var ebenen = [];             // open layers (the top one gets the arrows)
  var fokus = null;
  var zeigerListe = [];        // movable pointers (magnifying glass, spot the difference)
  var held = {};
  var modul = null;            // the puzzle that is open right now
  var modus = "buero";         // "buero", "fall", "museum"

  function oben() { return ebenen.length ? ebenen[ebenen.length - 1] : root; }
  function sichtbar(e) {
    if (!e || e.hidden || e.closest("[hidden]")) return false;
    var r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function ziele() { return Array.prototype.filter.call(oben().querySelectorAll("[data-nav]"), function (e) { return sichtbar(e) && !e.disabled; }); }
  function setzeFokus(e, ruhig) {
    if (fokus && fokus !== e) fokus.classList.remove("is-fokus");
    fokus = e || null;
    if (!fokus) return;
    fokus.classList.add("is-fokus");
    if (!ruhig && fokus.scrollIntoView) { try { fokus.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (x) {} }
  }
  function ersterFokus(pref) {
    var z = ziele();
    if (pref && z.indexOf(pref) >= 0) { setzeFokus(pref, true); return; }
    var w = oben().querySelector("[data-nav].is-start-fokus");
    setzeFokus(w && sichtbar(w) ? w : z[0] || null, true);
  }
  function bewege(dir, ohneSelbst) {
    var z = ziele();
    if (!z.length) return;
    if (!fokus || z.indexOf(fokus) < 0) { setzeFokus(z[0]); return; }
    var a = fokus.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    var best = null, bs = 1e9;
    z.forEach(function (e) {
      if (e === fokus) return;
      var b = e.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
      var dx = bx - ax, dy = by - ay, haupt, neben;
      if (dir === "left") { if (b.right > a.left + 4 && bx >= ax - 4) return; haupt = -dx; neben = Math.abs(dy); }
      else if (dir === "right") { if (b.left < a.right - 4 && bx <= ax + 4) return; haupt = dx; neben = Math.abs(dy); }
      else if (dir === "up") { if (b.bottom > a.top + 4 && by >= ay - 4) return; haupt = -dy; neben = Math.abs(dx); }
      else { if (b.top < a.bottom - 4 && by <= ay + 4) return; haupt = dy; neben = Math.abs(dx); }
      var score = Math.max(0, haupt) + neben * 2.2;
      if (score < bs) { bs = score; best = e; }
    });
    if (best) { setzeFokus(best); ton("klick"); }
  }
  function oeffneEbene(e, pref) {
    ebenen.push(e);
    setTimeout(glasTasten, 0);
    setTimeout(function () { ersterFokus(pref); }, 0);
  }
  function schliesseEbene(e) {
    var i = ebenen.indexOf(e);
    if (i >= 0) ebenen.splice(i, 1);
    if (e && e.parentNode) e.parentNode.removeChild(e);
    if (fokus && !document.body.contains(fokus)) fokus = null;
    setTimeout(function () { if (!fokus || !sichtbar(fokus) || !oben().contains(fokus)) ersterFokus(); }, 0);
    glasTasten();
  }

  /* --- a pointer that moves freely over a picture (magnifying glass) --- */
  function machZeiger(flaeche, beiDruck, opts) {
    opts = opts || {};
    var z = { x: opts.x || 50, y: opts.y || 50, flaeche: flaeche, druck: beiDruck, el: el("button", "ak-zeiger" + (opts.cls ? " " + opts.cls : "")) };
    z.el.type = "button"; z.el.setAttribute("data-nav", ""); z.el.setAttribute("data-zeiger", "");
    z.el.setAttribute("aria-label", opts.label || "Lupe. Mit den Pfeiltasten bewegen, Leertaste: ansehen.");
    z.el.addEventListener("click", function (ev) { ev.preventDefault(); if (ev.detail === 0) z.druck(z.x, z.y); });
    flaeche.appendChild(z.el);
    z.setze = function (x, y) { z.x = Math.max(1, Math.min(99, x)); z.y = Math.max(2, Math.min(98, y)); z.el.style.left = z.x + "%"; z.el.style.top = z.y + "%"; if (opts.bewegt) opts.bewegt(z); };
    z.setze(z.x, z.y);
    flaeche.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest("[data-nav]") && !ev.target.closest("[data-zeiger]")) return;
      var r = flaeche.getBoundingClientRect();
      z.setze((ev.clientX - r.left) / r.width * 100, (ev.clientY - r.top) / r.height * 100);
      setzeFokus(z.el, true);
      ev.preventDefault();
      z.druck(z.x, z.y);
    });
    zeigerListe.push(z);
    return z;
  }
  function zeigerVon(e) { for (var i = 0; i < zeigerListe.length; i++) if (zeigerListe[i].el === e) return zeigerListe[i]; return null; }

  /* ---------- keyboard: arrows and space only ---------- */
  var PF = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  var randSeit = {};
  function istLeer(e) { return e.key === " " || e.key === "Spacebar" || e.code === "Space"; }
  document.addEventListener("keydown", function (e) {
    if (modus === "museum") return;
    var p = PF[e.key];
    if (!p && !istLeer(e)) return;
    e.preventDefault();
    document.documentElement.classList.add("ak-tasten");
    if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
    if (istLeer(e)) {
      if (e.repeat) return;
      if (modul && modul.taste && modul.taste("space", fokus, true)) return;
      if (dialogWeiter && (!fokus || !oben().contains(fokus) || fokus.classList.contains("ak-dlg-weiter"))) { dialogWeiter(); return; }
      var z = zeigerVon(fokus);
      if (z) { z.druck(z.x, z.y); return; }
      if (fokus && oben().contains(fokus)) fokus.click();
      else ersterFokus();
      return;
    }
    if (modul && modul.taste && modul.taste(p, fokus, true)) return;
    var zg = zeigerVon(fokus);
    if (zg) {
      // already at the edge: leave the picture towards the buttons
      if ((p === "left" && zg.x <= 1.5) || (p === "right" && zg.x >= 98.5) || (p === "up" && zg.y <= 2.5) || (p === "down" && zg.y >= 97.5)) { if (!e.repeat) { held = {}; bewege(p); } return; }
      if (!held[p] && !e.repeat) zg.setze(zg.x + (p === "left" ? -1.5 : p === "right" ? 1.5 : 0), zg.y + (p === "up" ? -2.5 : p === "down" ? 2.5 : 0));
      held[p] = true; return;
    }
    if (!e.repeat || true) bewege(p);
  });
  document.addEventListener("keyup", function (e) {
    if (modus === "museum") return;
    var p = PF[e.key];
    if (p) { held[p] = false; randSeit[p] = 0; }
    if (istLeer(e)) { e.preventDefault(); if (modul && modul.taste) modul.taste("space", fokus, false); }
  });
  document.addEventListener("pointerdown", function () { document.documentElement.classList.remove("ak-tasten"); }, true);
  window.addEventListener("blur", function () { held = {}; });

  /* the loop: move pointers while an arrow is held */
  var letzt = performance.now();
  function schleife() {
    window.requestAnimationFrame(schleife);
    var now = performance.now(), dt = Math.min(0.05, (now - letzt) / 1000 || 0); letzt = now;
    if (modus === "museum") return;
    var z = zeigerVon(fokus);
    if (z && document.body.contains(z.el)) {
      var v = 38 * dt, dx = 0, dy = 0;
      if (held.left) dx -= v; if (held.right) dx += v; if (held.up) dy -= v * 1.6; if (held.down) dy += v * 1.6;
      if (dx || dy) {
        var nx = z.x + dx, ny = z.y + dy;
        // pushing against an edge for a moment leaves the picture (to the buttons)
        ["left", "right", "up", "down"].forEach(function (d) {
          var amRand = (d === "left" && nx <= 1) || (d === "right" && nx >= 99) || (d === "up" && ny <= 2) || (d === "down" && ny >= 98);
          if (held[d] && amRand) { randSeit[d] = (randSeit[d] || 0) + dt; if (randSeit[d] > 0.35) { randSeit[d] = 0; held = {}; bewege(d); } }
          else randSeit[d] = 0;
        });
        z.setze(nx, ny);
      }
    }
    if (szene && szene.tick) szene.tick(now);
  }

  /* glass buttons on touch screens */
  function glasTasten() {
    if (!T || !T.touch) return;
    if (modus === "museum") return;
    var voll = modus === "fall" || modus === "akademie-spiel";
    T.voll(root, voll);
    if (!voll) { T.aus(); return; }
    if (modul && modul.tasten) { T.zeige(modul.tasten); return; }
    if (ebenen.some(function (e) { return e.classList.contains("ak-dialog"); })) { T.zeige({ leer: "Weiter" }); return; }
    if (modul) { T.zeige({ pfeile: "alle", leer: "Leertaste" }); return; }
    if (ebenen.length) { T.aus(); return; }
    T.zeige({ pfeile: "alle", leer: "Ansehen" });
  }

  /* ---------- toasts ---------- */
  var toastBox = el("div", "ak-toasts"); root.appendChild(toastBox);
  function toast(icon, titel, text) {
    var t = el("div", "ak-toast");
    t.appendChild(el("span", "ak-toast-i", icon));
    var d = el("div"); d.appendChild(el("b", "", titel)); if (text) d.appendChild(el("span", "", text)); t.appendChild(d);
    toastBox.appendChild(t);
    setTimeout(function () { t.classList.add("is-weg"); }, AUTO ? 600 : 3600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, AUTO ? 900 : 4200);
  }

  /* =====================================================================
     PORTRAITS AND FIGURES
     ===================================================================== */
  function portrait(wer, frame) {
    var p = PERSONEN[wer] || {}, d = el("span", "ak-portrait");
    if (wer === "dv" && frame >= 4) { d.style.backgroundImage = "url(../images/spiel/cn/dough-vinci-kopf2.webp)"; d.style.backgroundSize = "200% 100%"; d.style.backgroundPosition = ((frame - 4) * 100) + "% 0"; }
    else if (p.kopf) { d.style.backgroundImage = "url(../images/spiel/sh/" + p.kopf + "-kopf.webp)"; d.style.backgroundSize = "400% 100%"; d.style.backgroundPosition = ((frame || 0) * 100 / 3) + "% 0"; }
    else if (p.posen) { d.style.backgroundImage = "url(../images/spiel/sh/" + p.posen[(frame || 0) % 4] + ".webp)"; d.classList.add("is-pose"); }
    else d.classList.add("is-leer");
    return d;
  }
  function figur(def) {
    var d = el("div", "ak-person"), wer = PERSONEN[def.wer] || {};
    var bild = def.bild, masse;
    if (bild) { masse = EINZEL[bild] || [1, 1]; d.style.backgroundImage = "url(../images/spiel/" + bild + ".webp)"; d.style.backgroundSize = "contain"; }
    else if (wer.fig) { masse = FIG[wer.fig]; d.style.backgroundImage = "url(../images/spiel/sh/" + wer.fig + "-figur.webp)"; d.style.backgroundSize = "400% 100%"; d.style.backgroundPosition = ((def.frame || 0) * 100 / 3) + "% 0"; }
    else if (wer.posen) { var pz = "sh/" + wer.posen[(def.frame || 0) % 4]; masse = EINZEL[pz]; d.style.backgroundImage = "url(../images/spiel/" + pz + ".webp)"; d.style.backgroundSize = "contain"; }
    masse = masse || [1, 1];
    d.style.left = def.x + "%"; d.style.top = (def.y - def.h * 16 / 9 * 0) + "%";
    d.style.height = def.h + "%"; d.style.aspectRatio = masse[0] + " / " + masse[1];
    d.style.transform = "translate(-50%, -100%)" + (def.spiegel ? " scaleX(-1)" : "");
    d.setAttribute("aria-label", wer.name || "");
    return d;
  }

  /* =====================================================================
     DIALOGUES
     ===================================================================== */
  var dialogWeiter = null;
  // zeilen: [[wer, frame, text], …]; a line can also be { wenn: "flag", z: [...] }
  function dialog(zeilen, fertig, optionen) {
    zeilen = (zeilen || []).filter(function (z) { return z && (!z.wenn || flagGesetzt(z.wenn)) && (!z.nicht || !flagGesetzt(z.nicht)); }).map(function (z) { return z.z || z; });
    if (!zeilen.length) { if (optionen) waehle(optionen, fertig); else if (fertig) fertig(); return; }
    var box = el("div", "ak-dialog");
    var por = el("div", "ak-dlg-por"), name = el("b", "ak-dlg-name"), text = el("p", "ak-dlg-text");
    var weiter = U.knopf("ak-dlg-weiter", "weiter ▸", function () { nächste(); });
    var inhalt = el("div", "ak-dlg-inhalt"); inhalt.appendChild(name); inhalt.appendChild(text); inhalt.appendChild(weiter);
    box.appendChild(por); box.appendChild(inhalt);
    box.addEventListener("click", function (ev) { if (!ev.target.closest(".nk")) nächste(); });
    dialogPlatz().appendChild(box);
    var i = -1;
    function nächste() {
      i++;
      if (i >= zeilen.length) {
        dialogWeiter = null; schliesseEbene(box);
        if (optionen) waehle(optionen, fertig); else if (fertig) fertig();
        return;
      }
      var z = zeilen[i], wer = z[0];
      por.textContent = ""; por.appendChild(portrait(wer, z[1]));
      name.textContent = (PERSONEN[wer] || {}).name || "";
      box.classList.toggle("is-erz", wer === "erz");
      box.classList.toggle("is-noir", wer === "noir");
      text.textContent = z[2];
      if (AUTO) setTimeout(function () { if (dialogWeiter === nächste) nächste(); }, 30);
    }
    dialogWeiter = nächste;
    oeffneEbene(box, weiter);
    glasTasten();
    nächste();
  }
  // a choice: [{ t: "text", f: function }]
  function waehle(optionen, fertig) {
    var box = el("div", "ak-dialog ak-wahl");
    box.appendChild(el("p", "ak-wahl-titel", optionen.titel || "Was fragst du?"));
    var liste = el("div", "ak-wahl-liste");
    optionen.liste.forEach(function (o) {
      o.knopf = liste.appendChild(U.knopf("ak-wahl-k" + (o.neu ? " is-neu" : "") + (o.weg ? " is-weg" : ""), o.t, function () { schliesseEbene(box); o.f(); }));
    });
    box.appendChild(liste);
    dialogPlatz().appendChild(box);
    oeffneEbene(box);
    glasTasten();
    if (AUTO) autoWahl(optionen);
  }
  function dialogPlatz() {
    if (!szene || !document.body.contains(szene.buehne) || ebenen.some(function (e) { return e.classList.contains("ak-panel"); })) return root;
    return szene.buehne;
  }

  /* =====================================================================
     A CASE IN PLAY
     ===================================================================== */
  var fall = null;    // { def, st }
  var szene = null;   // the room on screen

  function flagGesetzt(f) {
    if (!fall) return false;
    if (Array.isArray(f)) return f.every(flagGesetzt);
    if (f.charAt(0) === "!") return !flagGesetzt(f.slice(1));
    if (f.indexOf("w:") === 0) return hat(f.slice(2));
    return !!fall.st.flags[f];
  }
  function setze(f) {
    if (!f || !fall) return;
    (Array.isArray(f) ? f : [f]).forEach(function (x) { fall.st.flags[x] = true; });
    speichern();
  }
  function aktiv(o) {
    var s = fall.st.schritt;
    if (o.ab !== undefined && s < o.ab) return false;
    if (o.bis !== undefined && s > o.bis) return false;
    if (o.wenn && !flagGesetzt(o.wenn)) return false;
    if (o.nicht && flagGesetzt(o.nicht)) return false;
    return true;
  }
  function beweisDef(id) { return fall.def.beweise[id]; }
  function gibBeweis(id, still) {
    if (!id || !fall) return;
    (Array.isArray(id) ? id : [id]).forEach(function (b) {
      if (fall.st.beweise.indexOf(b) >= 0) return;
      var d = beweisDef(b);
      if (!d) { console.warn("Beweis fehlt:", b); return; }
      fall.st.beweise.push(b);
      fall.st.flags["b:" + b] = true;
      fall.st.neu = (fall.st.neu || 0) + 1;
      if (!still) { toast(d.icon || "📎", "Neu im Notizbuch: " + d.name, ""); ton("fund"); }
    });
    speichern(); zeigeLeiste();
  }

  function starteFall(def) {
    modus = "fall";
    var st = save.faelle[def.id];
    if (!st || typeof st !== "object" || !st.flags) st = { schritt: 0, flags: {}, beweise: [], gefunden: {}, versuche: 0 };
    if (opt("abschnitt") !== null && opt("akte") && Number(opt("akte")) === Number(def.id)) {
      var ziel = Math.max(0, Math.min(def.schritte.length - 1, Number(opt("abschnitt"))));
      if (ziel > st.schritt) { st = { schritt: 0, flags: {}, beweise: [], gefunden: {}, versuche: 0 }; vorspulen(def, st, ziel); }
    }
    save.faelle[def.id] = st;
    fall = { def: def, st: st };
    (def.werkzeuge || []).forEach(gibWerkzeug);
    speichern();
    zeigeFallAnsicht();
    var start = function () { geheZu(st.ort || def.schritte[st.schritt].ort || def.start); };
    if (!st.gesehen) { st.gesehen = true; speichern(); karteFall(def, function () { dialog(def.intro, start); }); }
    else start();
  }
  // test option ?abschnitt=N: set everything that the steps before need
  function vorspulen(def, st, ziel) {
    for (var s = 0; s < ziel; s++) {
      (def.schritte[s].fertig || []).forEach(function (f) { st.flags[f] = true; if (f.indexOf("b:") === 0 && st.beweise.indexOf(f.slice(2)) < 0) st.beweise.push(f.slice(2)); });
    }
    st.schritt = ziel; st.gesehen = true;
  }
  function karteFall(def, weiter) {
    var box = el("div", "ak-panel ak-aktenkarte");
    var d = el("div", "ak-akte-deckel");
    d.appendChild(el("span", "ak-stempel-klein", "Vertraulich"));
    d.appendChild(el("p", "ak-akte-nr", "AKTE " + def.id));
    d.appendChild(el("h2", "", def.titel));
    d.appendChild(el("p", "ak-akte-sub", def.untertitel || ""));
    d.appendChild(el("p", "ak-akte-ab", def.schritte.length + " Ermittlungsabschnitte"));
    var k = U.knopf("nk--haupt", "Akte öffnen", function () { schliesseEbene(box); weiter(); });
    d.appendChild(k);
    box.appendChild(d);
    root.appendChild(box);
    oeffneEbene(box, k);
    if (AUTO) setTimeout(function () { k.click(); }, 20);
  }

  /* --- the case screen --- */
  var fallEl = null;
  function zeigeFallAnsicht() {
    leere();
    fallEl = el("section", "ak-fall");
    var kopf = el("header", "ak-fall-kopf");
    kopf.appendChild(el("p", "ak-fall-akte", "Akte " + fall.def.id + " · " + fall.def.titel));
    kopf.appendChild(el("p", "ak-fall-ziel"));
    fallEl.appendChild(kopf);
    var buehne = el("div", "ak-buehne"); fallEl.appendChild(buehne);
    fallEl.appendChild(el("p", "ak-meldung"));
    fallEl.appendChild(el("nav", "ak-leiste"));
    root.appendChild(fallEl);
    glasTasten();
  }
  function meldung(t) { var m = fallEl && fallEl.querySelector(".ak-meldung"); if (m) m.textContent = t || ""; }
  function zeigeZiel() {
    var s = fall.def.schritte[fall.st.schritt], z = fallEl.querySelector(".ak-fall-ziel");
    z.textContent = "";
    z.appendChild(el("b", "", "Abschnitt " + (fall.st.schritt + 1) + " von " + fall.def.schritte.length + ": " + s.titel));
    z.appendChild(el("span", "", " " + s.ziel));
  }
  function zeigeLeiste() {
    if (!fallEl) return;
    var l = fallEl.querySelector(".ak-leiste"); l.textContent = "";
    var s = fall.def.schritte[fall.st.schritt];
    function k(icon, text, fn, cls) { var b = U.knopf("ak-lk " + (cls || ""), "", fn); b.appendChild(el("span", "ak-lk-i", icon)); b.appendChild(el("span", "ak-lk-t", text)); l.appendChild(b); return b; }
    k("🗺️", "Karte", oeffneKarte);
    var nb = k("📓", "Notizbuch", oeffneNotizbuch);
    if (fall.st.neu) nb.appendChild(el("span", "ak-lk-neu", String(fall.st.neu)));
    k("🧶", "Wand", oeffneWand);
    if (hat("uv")) k("🔦", szene && szene.uv ? "UV aus" : "UV-Lampe", function () { if (szene) { szene.uv = !szene.uv; szene.el.classList.toggle("is-uv", szene.uv); zeigeLeiste(); meldung(szene.uv ? "UV-Licht an. Unsichtbares wird sichtbar." : ""); } }, szene && szene.uv ? "is-an" : "");
    k("💡", "Tipp", tipp);
    if (s.anklage && flagGesetzt(s.anklageWenn || [])) k("⚖️", "Auflösen", oeffneAnklage, "is-haupt");
    k("🏠", "Büro", function () { zuBuero(); });
  }
  function tipp() {
    var s = fall.def.schritte[fall.st.schritt];
    var t = s.tipp;
    if (typeof t === "function") t = t(flagGesetzt);
    if (Array.isArray(t)) { for (var i = 0; i < t.length; i++) if (!t[i].wenn || !flagGesetzt(t[i].wenn)) { t = t[i].t; break; } if (Array.isArray(t)) t = s.ziel; }
    dialog([["noir", 2, "Auch Meisterdetektive konsultieren gelegentlich ihre Unterlagen."], ["noir", 0, t || s.ziel]]);
  }

  /* --- moving between places --- */
  function geheZu(ortId) {
    if (!ORTE[ortId]) ortId = fall.def.start;
    fall.st.ort = ortId; speichern();
    baueSzene(ortId);
    zeigeZiel(); zeigeLeiste();
    pruefeSchritt();
  }
  function orteImFall() {
    var liste = [];
    fall.def.schritte.forEach(function (s, i) { if (i <= fall.st.schritt) (s.orte || [s.ort]).forEach(function (o) { if (o && liste.indexOf(o) < 0) liste.push(o); }); });
    if (fall.def.start && liste.indexOf(fall.def.start) < 0) liste.unshift(fall.def.start);
    return liste;
  }
  function oeffneKarte() {
    var box = panel("Karte der Stadt", "Wohin gehst du?");
    var karte = el("div", "ak-stadtkarte");
    var img = el("img"); img.src = "../images/spiel/cn/stadt.webp"; img.alt = "Karte der Stadt"; karte.appendChild(img);
    var ziel = fall.def.schritte[fall.st.schritt].ort, erst = null;
    orteImFall().forEach(function (o) {
      var d = ORTE[o], k = N.KARTE[d.karte];
      var b = U.knopf("ak-pin" + (o === fall.st.ort ? " is-hier" : "") + (o === ziel ? " is-ziel" : ""), d.kartenName || d.name, function () { schliesseEbene(box); geheZu(o); });
      b.style.left = k.x + "%"; b.style.top = k.y + "%";
      karte.appendChild(b);
      if (o === ziel) erst = b;
    });
    box.querySelector(".ak-panel-body").appendChild(karte);
    oeffneEbene(box, erst);
  }

  /* --- the room --- */
  function baueSzene(ortId) {
    var b = fallEl.querySelector(".ak-buehne");
    b.textContent = "";
    zeigerListe = zeigerListe.filter(function (z) { return document.body.contains(z.el) && !b.contains(z.el); });
    var o = ORTE[ortId];
    var zeit = fall.def.zeit || "tag";
    var s = el("div", "ak-szene zeit-" + zeit + (o.vier ? " is-vier" : ""));
    var img = el("img", "ak-hg"); img.alt = o.name; img.draggable = false;
    // a painted room that cannot be loaded falls back to the drawn one
    if (o.gemalt) img.onerror = function () { img.onerror = null; img.dataset.gezeichnet = "1"; img.src = N.raeume.bild(o.gemalt); };
    img.src = ortBild(o);
    s.appendChild(img);
    var ebeneDinge = el("div", "ak-dinge"); s.appendChild(ebeneDinge);
    s.appendChild(el("div", "ak-licht"));
    var lampen = el("div", "ak-lampen");
    if (zeit !== "tag") (N.raeume.lampen[o.gemalt || ortId] || []).forEach(function (l) {
      var g = el("span", "ak-lampe"); g.style.left = l[0] + "%"; g.style.top = l[1] + "%"; if (l[2]) g.style.setProperty("--g", l[2]); lampen.appendChild(g);
    });
    s.appendChild(lampen);
    var ebeneUv = el("div", "ak-uvebene"); s.appendChild(ebeneUv);
    s.appendChild(el("div", "ak-dunkel"));
    s.appendChild(el("p", "ak-ortname", o.name));
    b.appendChild(s);
    szene = { ort: ortId, el: s, buehne: b, dinge: ebeneDinge, uvEbene: ebeneUv, bild: img, uv: false, spots: [], personen: [] };
    zeichneDinge();
    var z = machZeiger(s, untersuche, { x: 50, y: 60, bewegt: function (zz) { s.style.setProperty("--lx", zz.x + "%"); s.style.setProperty("--ly", zz.y + "%"); waerme(zz); } });
    szene.zeiger = z;
    setTimeout(function () { if (!ebenen.length) setzeFokus(z.el, true); }, 0);
    glasTasten();
  }
  function zeichneDinge() {
    if (!szene) return;
    var d = szene.dinge; d.textContent = ""; szene.uvEbene.textContent = "";
    szene.spots = []; szene.personen = [];
    (fall.def.deko || []).forEach(function (k) {
      if (k.ort !== szene.ort || !aktiv(k)) return;
      var e = el("div", "ak-deko"); e.innerHTML = k.html;
      e.style.left = k.x + "%"; e.style.top = k.y + "%"; e.style.width = k.w + "%";
      d.appendChild(e);
    });
    (fall.def.personen || []).forEach(function (p) {
      if (p.ort !== szene.ort || !aktiv(p)) return;
      var f = figur(p); d.appendChild(f);
      szene.personen.push({ def: p, el: f });
    });
    (fall.def.spots || []).forEach(function (sp) {
      if (sp.ort !== szene.ort || !aktiv(sp)) return;
      if (sp.braucht && !hat(sp.braucht)) return;
      var gef = !!fall.st.gefunden[sp.id];
      if (gef && sp.nimmt) return;
      var e = null;
      if (sp.bild) {                         // a painted thing instead of an icon (e.g. Biscoff's confetti cannon)
        e = document.createElement("img"); e.className = "ak-ding ak-dingbild" + (gef ? " is-gefunden" : "");
        e.src = "../images/" + sp.bild; e.alt = "";
        e.style.left = sp.x + "%"; e.style.top = sp.y + "%"; e.style.width = (sp.breite || 10) + "cqw";
        d.appendChild(e);
      } else if (sp.icon || sp.uv) {
        e = el("span", "ak-ding" + (sp.uv ? " is-uvding" : "") + (gef ? " is-gefunden" : ""), sp.icon || sp.uv);
        e.style.left = sp.x + "%"; e.style.top = sp.y + "%";
        if (sp.gr) e.style.fontSize = sp.gr + "cqw";
        if (sp.dreh) e.style.transform = "translate(-50%,-50%) rotate(" + sp.dreh + "deg)";
        (sp.uv ? szene.uvEbene : d).appendChild(e);
      } else if (gef) {
        e = el("span", "ak-ding is-gefunden is-haken", "✓"); e.style.left = sp.x + "%"; e.style.top = sp.y + "%"; d.appendChild(e);
      }
      szene.spots.push({ def: sp, el: e });
    });
  }
  function abstand(x, y, sx, sy) { return Math.hypot(x - sx, (y - sy) * 0.5625); }
  function treffer(x, y) {
    var best = null, bd = 1e9;
    szene.personen.forEach(function (p) {
      var d = abstand(x, y, p.def.x, p.def.y - p.def.h * 0.45), r = Math.max(6, p.def.h * 0.22);
      if (d < r && d < bd) { bd = d; best = { art: "person", p: p.def }; }
    });
    szene.spots.forEach(function (s) {
      if (s.def.uv && !szene.uv) return;
      var d = abstand(x, y, s.def.x, s.def.y);
      if (d < (s.def.r || 5) && d - 1 < bd) { bd = d; best = { art: "spot", s: s.def }; }
    });
    return best;
  }
  function waerme(z) {
    if (!szene) return;
    var warm = false;
    szene.spots.forEach(function (s) {
      if (fall.st.gefunden[s.def.id] || (s.def.uv && !szene.uv)) return;
      if (abstand(z.x, z.y, s.def.x, s.def.y) < (s.def.r || 5) * 1.9) warm = true;
    });
    var heiss = !!treffer(z.x, z.y);
    z.el.classList.toggle("is-warm", warm && !heiss);
    z.el.classList.toggle("is-heiss", heiss);
  }
  function untersuche(x, y) {
    if (ebenen.length) return;
    var t = treffer(x, y);
    if (!t) { meldung(NICHTS[Math.floor(Math.random() * NICHTS.length)]); ton("klick"); return; }
    if (t.art === "person") gespraech(t.p);
    else oeffneSpot(t.s);
  }

  /* --- looking at something --- */
  function oeffneSpot(sp) {
    var erstes = !fall.st.gefunden[sp.id];
    var fertigMachen = function (ergebnis) {
      fall.st.gefunden[sp.id] = true;
      if (sp.geheim && erstes) { save.geheim[fall.def.id + ":" + sp.id] = true; toast("✨", "Geheimnis entdeckt!", "Manche Dinge sieht man erst mit dem richtigen Werkzeug."); }
      setze(sp.setzt); gibBeweis(sp.gibt);
      if (sp.werkzeug) gibWerkzeug(sp.werkzeug);
      var nach = sp.nachher;
      if (ergebnis && ergebnis.gefangen === false && sp.nachherDaneben) nach = sp.nachherDaneben;
      zeichneDinge(); speichern();
      pruefeAdlerauge();
      dialog(nach, function () { if (sp.rueckblick) rueckblick(fall.def.rueckblicke[sp.rueckblick], function () { pruefeSchritt(); }); else pruefeSchritt(); });
    };
    if (sp.raetsel && (erstes || !fall.st.gefunden[sp.id])) {
      dialog(sp.text, function () { oeffneRaetsel(sp.raetsel, fertigMachen); });
      return;
    }
    if (!erstes) { dialog(sp.wieder ? sp.wieder : sp.text); return; }
    dialog(sp.text, function () {
      if (sp.rueckblick && !sp.nachher) { fall.st.gefunden[sp.id] = true; setze(sp.setzt); gibBeweis(sp.gibt); rueckblick(fall.def.rueckblicke[sp.rueckblick], function () { zeichneDinge(); pruefeSchritt(); }); return; }
      fertigMachen();
    });
  }

  /* --- talking --- */
  function gespraech(p) {
    var teile = (p.gespraech || []).filter(aktiv);
    var g = teile[0];
    if (!g) { dialog([["noir", 0, "Ich glaube, " + (PERSONEN[p.wer] || {}).name + " hat gerade nichts Neues zu erzählen."]]); return; }
    var gk = p.id + ":" + teile.length + ":" + (p.gespraech || []).indexOf(g);
    var schonGehoert = fall.st.flags["g:" + gk];
    var zeilen = schonGehoert && g.wieder ? g.wieder : g.zeilen;
    dialog(zeilen, function () {
      fall.st.flags["g:" + gk] = true;
      setze(g.setzt); gibBeweis(g.gibt); speichern();
      fragen(p, g);
    });
  }
  function fragen(p, g) {
    var liste = (g.fragen || []).filter(function (f) { return aktiv(f) && !(f.einmal !== false && f.id && fall.st.flags["f:" + f.id] && !f.wiederholbar); });
    if (!liste.length) { zeichneDinge(); pruefeSchritt(); return; }
    var opts = { titel: "Was fragst du " + (PERSONEN[p.wer] || {}).name + "?", liste: [] };
    liste.forEach(function (f) {
      opts.liste.push({ t: f.t, neu: !fall.st.flags["f:" + f.id], f: function () {
        var weiter = function (ergebnis) {
          fall.st.flags["f:" + f.id] = true; setze(f.setzt); gibBeweis(f.gibt); speichern();
          dialog(f.danach || [], function () {
            if (f.rueckblick) rueckblick(fall.def.rueckblicke[f.rueckblick], function () { pruefeSchritt(function () { fragen(p, g); }); });
            else pruefeSchritt(function () { fragen(p, g); });
          });
        };
        dialog(f.zeilen, function () {
          if (f.raetsel) oeffneRaetsel(f.raetsel, weiter, function () { fragen(p, g); });
          else weiter();
        });
      } });
    });
    opts.liste.push({ t: "Danke. Das war alles.", weg: true, f: function () { zeichneDinge(); pruefeSchritt(); } });
    waehle(opts);
  }

  /* --- moving on to the next step --- */
  function pruefeSchritt(danach) {
    if (!fall) return;
    var s = fall.def.schritte[fall.st.schritt];
    var fertig = (s.fertig || []).every(flagGesetzt);
    if (!fertig || s.anklage) { zeigeLeiste(); if (danach) danach(); return; }
    if (fall.st.schritt >= fall.def.schritte.length - 1) { if (danach) danach(); return; }
    fall.st.schritt++;
    speichern();
    var neu = fall.def.schritte[fall.st.schritt];
    zeigeZiel(); zeigeLeiste();
    ton("gut");
    var box = el("div", "ak-panel ak-abschnitt");
    var d = el("div", "ak-abschnitt-karte");
    d.appendChild(el("p", "ak-klein", "Abschnitt " + fall.st.schritt + " geschafft"));
    d.appendChild(el("h2", "", "Abschnitt " + (fall.st.schritt + 1) + ": " + neu.titel));
    d.appendChild(el("p", "", neu.ziel));
    var k = U.knopf("nk--haupt", "Weiter ermitteln", function () {
      schliesseEbene(box);
      var los = function () {
        if (neu.ort && neu.ort !== fall.st.ort && neu.hinGehen !== false) geheZu(neu.ort); else { zeichneDinge(); pruefeSchritt(); }
      };
      if (neu.start) dialog(neu.start, los); else los();
    });
    d.appendChild(k); box.appendChild(d); root.appendChild(box);
    oeffneEbene(box, k);
    if (AUTO) setTimeout(function () { if (document.body.contains(k)) k.click(); }, 20);
  }
  function pruefeAdlerauge() {
    var extra = (fall.def.spots || []).filter(function (s) { return s.extra; });
    if (extra.length && extra.every(function (s) { return fall.st.gefunden[s.id]; })) erfolg("adlerauge");
  }

  /* =====================================================================
     NOTEBOOK, EVIDENCE WALL, ACCUSATION
     ===================================================================== */
  function panel(titel, unter, cls) {
    var box = el("div", "ak-panel " + (cls || ""));
    var inner = el("div", "ak-panel-inner");
    var kopf = el("div", "ak-panel-kopf");
    var h = el("div"); h.appendChild(el("h2", "", titel)); if (unter) h.appendChild(el("p", "ak-klein", unter));
    kopf.appendChild(h);
    kopf.appendChild(U.knopf("ak-zu", "Zurück", function () { schliesseEbene(box); if (box._zu) box._zu(); }));
    inner.appendChild(kopf);
    inner.appendChild(el("div", "ak-panel-body"));
    box.appendChild(inner);
    root.appendChild(box);
    return box;
  }
  var ARTNAME = { objekt: "Beweisstücke", aussage: "Aussagen", schluss: "Schlussfolgerungen", foto: "Fotos und Rätsel" };
  function karteBeweis(id, klick, cls) {
    var d = beweisDef(id);
    var b = klick ? U.knopf("ak-karte " + (cls || ""), "", klick) : el("div", "ak-karte " + (cls || ""));
    b.classList.add("art-" + (d.art || "objekt"));
    b.appendChild(el("span", "ak-karte-i", d.icon || "📎"));
    var t = el("span", "ak-karte-t"); t.appendChild(el("b", "", d.name)); t.appendChild(el("span", "", d.text)); b.appendChild(t);
    b.setAttribute("data-beweis", id);
    return b;
  }
  function oeffneNotizbuch() {
    fall.st.neu = 0; speichern(); zeigeLeiste();
    var box = panel("Notizbuch", "Akte " + fall.def.id + " · " + fall.def.titel, "ak-notiz");
    var body = box.querySelector(".ak-panel-body");
    var s = fall.def.schritte[fall.st.schritt];
    var ziel = el("p", "ak-notiz-ziel"); ziel.appendChild(el("b", "", "Jetzt: ")); ziel.appendChild(document.createTextNode(s.ziel)); body.appendChild(ziel);
    ["objekt", "foto", "aussage", "schluss"].forEach(function (art) {
      var ids = fall.st.beweise.filter(function (b) { return (beweisDef(b) || {}).art === art || (!(beweisDef(b) || {}).art && art === "objekt"); });
      if (!ids.length) return;
      body.appendChild(el("h3", "", ARTNAME[art]));
      var g = el("div", "ak-karten");
      ids.forEach(function (b) { var k = karteBeweis(b); k.setAttribute("data-nav", ""); k.tabIndex = -1; g.appendChild(k); });
      body.appendChild(g);
    });
    if (!fall.st.beweise.length) body.appendChild(el("p", "", "Noch leer. Schau dich mit der Lupe um und sprich mit den anderen."));
    oeffneEbene(box);
  }

  function oeffneWand() {
    var box = panel("Die Ermittlungswand", "Wähle zwei Karten, die zusammenpassen. Passt es, entsteht eine Schlussfolgerung.", "ak-wand");
    var body = box.querySelector(".ak-panel-body");
    var links = (fall.def.links || []), gemacht = links.filter(function (l) { return fall.st.flags["l:" + l.a + "+" + l.b]; }).length;
    var info = el("p", "ak-wand-info", "Verbindungen gefunden: " + gemacht);
    body.appendChild(info);
    var brett = el("div", "ak-brett");
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "ak-faeden");
    brett.appendChild(svg);
    var gewaehlt = null, karten = {};
    fall.st.beweise.forEach(function (id, i) {
      var k = karteBeweis(id, function () {
        if (gewaehlt === id) { gewaehlt = null; k.classList.remove("is-gewaehlt"); return; }
        if (!gewaehlt) { gewaehlt = id; k.classList.add("is-gewaehlt"); ton("klick"); return; }
        var a = gewaehlt; gewaehlt = null;
        Array.prototype.forEach.call(brett.querySelectorAll(".is-gewaehlt"), function (x) { x.classList.remove("is-gewaehlt"); });
        verbinde(a, id, box);
      }, "is-pin");
      k.style.setProperty("--dreh", ((i * 37) % 7 - 3) * 0.6 + "deg");
      karten[id] = k; brett.appendChild(k);
    });
    body.appendChild(brett);
    if (!fall.st.beweise.length) body.appendChild(el("p", "", "Die Wand ist noch leer."));
    function faeden() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var br = brett.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + br.width + " " + br.height);
      links.forEach(function (l) {
        if (!fall.st.flags["l:" + l.a + "+" + l.b] || !karten[l.a] || !karten[l.b]) return;
        [[l.a, l.b], [l.a, l.gibt], [l.b, l.gibt]].forEach(function (pr, n) {
          if (n && !karten[pr[1]]) return;
          if (n) return;
          var A = karten[pr[0]].getBoundingClientRect(), B = karten[pr[1]].getBoundingClientRect();
          var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
          line.setAttribute("x1", A.left - br.left + A.width / 2); line.setAttribute("y1", A.top - br.top + 8);
          line.setAttribute("x2", B.left - br.left + B.width / 2); line.setAttribute("y2", B.top - br.top + 8);
          svg.appendChild(line);
        });
      });
    }
    setTimeout(faeden, 30);
    box._faeden = faeden;
    oeffneEbene(box);
    if (AUTO) autoWand(box);
  }
  function verbinde(a, b, box) {
    var l = (fall.def.links || []).filter(function (x) { return (x.a === a && x.b === b) || (x.a === b && x.b === a); })[0];
    if (!l) {
      var spezial = (fall.def.falschLinks || []).filter(function (x) { return (x.a === a && x.b === b) || (x.a === b && x.b === a); })[0];
      ton("falsch");
      dialog([["noir", 2, spezial ? spezial.text : FALSCH_LINK[Math.floor(Math.random() * FALSCH_LINK.length)]]]);
      return;
    }
    var key = "l:" + l.a + "+" + l.b;
    if (fall.st.flags[key]) { dialog([["noir", 0, "Diese Verbindung habe ich schon. Gründlich bin ich trotzdem gern."]]); return; }
    fall.st.flags[key] = true;
    setze(l.setzt); ton("gut");
    if (l.erfolg) erfolg(l.erfolg);
    dialog(l.text, function () {
      gibBeweis(l.gibt);
      schliesseEbene(box);
      if (!AUTO) oeffneWand();
      pruefeSchritt();
    });
  }

  function oeffneAnklage() {
    var a = fall.def.anklage;
    var box = panel("Die Auflösung", "Alle sind da. Jetzt erklärst du, was passiert ist.", "ak-anklage");
    var body = box.querySelector(".ak-panel-body");
    body.appendChild(el("p", "ak-frage", a.frage));
    var liste = el("div", "ak-wahl-liste");
    a.optionen.forEach(function (o, i) {
      liste.appendChild(U.knopf("ak-wahl-k", o.t, function () {
        if (i !== a.richtig) { ton("falsch"); fall.st.versuche++; speichern(); dialog([["noir", 2, o.f || "Eine interessante Theorie. Jetzt fehlen nur noch die Beweise."]]); return; }
        schliesseEbene(box); beweiseZeigen();
      }));
    });
    body.appendChild(liste);
    oeffneEbene(box);
    if (AUTO) setTimeout(function () { liste.children[a.richtig].click(); }, 30);
  }
  function beweiseZeigen() {
    var a = fall.def.anklage, n = a.anzahl || 2;
    var box = panel("Zeig die Beweise", "Wähle " + n + " Karten aus dem Notizbuch, die das beweisen.", "ak-anklage");
    var body = box.querySelector(".ak-panel-body");
    var wahl = [];
    var g = el("div", "ak-karten");
    fall.st.beweise.forEach(function (id) {
      var k = karteBeweis(id, function () {
        var i = wahl.indexOf(id);
        if (i >= 0) { wahl.splice(i, 1); k.classList.remove("is-gewaehlt"); }
        else if (wahl.length < n) { wahl.push(id); k.classList.add("is-gewaehlt"); }
        ton("klick"); stand();
      });
      g.appendChild(k);
    });
    body.appendChild(g);
    var zeile = el("div", "ak-reihe");
    var los = U.knopf("nk--haupt", "Das ist mein Beweis!", function () {
      if (wahl.length < n) { dialog([["noir", 0, "Ich brauche " + n + " Karten. Ein Detektiv zeigt immer genug Beweise."]]); return; }
      var ok = (a.alle || []).every(function (x) { return wahl.indexOf(x) >= 0; }) && (!a.eins || wahl.some(function (x) { return a.eins.indexOf(x) >= 0; }));
      if (!ok) { ton("falsch"); fall.st.versuche++; speichern(); dialog([["noir", 2, a.falsch || "Das beweist es noch nicht ganz. Welche Karte zeigt es wirklich?"]]); return; }
      schliesseEbene(box); fallGeloest();
    });
    var info = el("p", "ak-klein");
    function stand() { info.textContent = wahl.length + " von " + n + " gewählt."; }
    stand();
    zeile.appendChild(info); zeile.appendChild(los); body.appendChild(zeile);
    oeffneEbene(box);
    if (AUTO) setTimeout(function () {
      var want = (a.alle || []).slice(); if (a.eins) want.push(a.eins.filter(function (x) { return fall.st.beweise.indexOf(x) >= 0; })[0]);
      Array.prototype.forEach.call(g.children, function (k) { if (want.indexOf(k.getAttribute("data-beweis")) >= 0 && wahl.length < n) k.click(); });
      Array.prototype.forEach.call(g.children, function (k) { if (wahl.length < n && wahl.indexOf(k.getAttribute("data-beweis")) < 0) k.click(); });
      los.click();
    }, 30);
  }
  function fallGeloest() {
    var def = fall.def;
    ton("fertig");
    if (def.ende && def.ende.ort && def.ende.ort !== fall.st.ort) geheZu(def.ende.ort);
    if (def.ende && def.ende.deko) setze(def.ende.deko);
    zeichneDinge();
    dialog(def.ende.zeilen, function () {
      var neu = !save.geloest[def.id];
      if (def.tag) { save.tage[def.tag] = true; }
      else {
        save.geloest[def.id] = true;
        var nr = ("00" + (Number(def.id) + 1)).slice(-3);
        if (Number(def.id) < 8) save.offen[nr] = true;
      }
      if (fall.st.versuche >= 3) erfolg("hartnaeckig");
      (def.ende.erfolge || []).forEach(erfolg);
      gibWerkzeug(def.ende.werkzeug);
      fall.st.fertig = true; speichern();
      abschluss(def, neu);
      if (def.fest && window.DarlingsGemeinsam) window.DarlingsGemeinsam.festEnde(def.fest);   // «Das grosse Fest» (js/darlings-gemeinsam.js)
    });
  }
  function abschluss(def, neu) {
    var box = el("div", "ak-panel ak-geloest");
    var d = el("div", "ak-akte-deckel");
    d.appendChild(el("p", "ak-akte-nr", def.tag ? "FALL DES TAGES" : "AKTE " + def.id));
    d.appendChild(el("h2", "", def.titel));
    d.appendChild(el("span", "ak-stempel", "Gelöst"));
    d.appendChild(el("p", "", def.ende.fazit || "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."));
    d.appendChild(el("p", "ak-klein", "Dein Rang: " + RAENGE[rang()].name + " – " + RAENGE[rang()].text));
    var k = U.knopf("nk--haupt", "Zurück ins Büro", function () { schliesseEbene(box); zuBuero(); });
    d.appendChild(k); box.appendChild(d); root.appendChild(box);
    oeffneEbene(box, k);
    if (AUTO) setTimeout(function () { autoWeiter(); }, 60);
  }

  /* =====================================================================
     PUZZLES (in a panel)
     ===================================================================== */
  var KOPF = { gitter: "Wo waren die DARLINGS?", zeitstrahl: "Zeitstrahl", code: "Geheimschrift", spur: "Spurenvergleich", original: "Das Original finden",
    fehler: "Fotovergleich", ton: "Geräusche merken", widerspruch: "Widerspruch?", route: "Ermittlungskarte", beobachten: "Beobachten",
    zettel: "Zerrissenes Papier", beschatten: "Beschatten", fangen: "Schnell!", auswahl: "Eine Frage" };
  function oeffneRaetsel(def, geloest, abbruch, opts) {
    opts = opts || {};
    var p = def;
    if (def.gen) { p = G[def.gen.typ].apply(null, def.gen.args); Object.keys(def).forEach(function (k) { if (k !== "gen") p[k] = def[k]; }); }
    var typ = p.typ;
    var box = panel(p.titel || KOPF[typ] || "Rätsel", p.aufgabe || "", "ak-raetsel ak-r-" + typ);
    var body = box.querySelector(".ak-panel-body");
    var zeile = el("p", "ak-raetsel-zeile");
    var fehler = 0, fertig = false;
    var api = {
      fertig: function (erg) {
        if (fertig) return; fertig = true;
        ton("fertig");
        if (fehler >= 3) erfolg("hartnaeckig");
        if (typ === "gitter" && p.zeilen.length >= 5) erfolg("kombinationsgenie");
        if (typ === "beschatten" && erg && erg.ohneGesehen) erfolg("schattenmeister");
        zeile.textContent = p.geschafft || "Aha. Wie verdächtig unverdächtig. Gelöst!";
        setTimeout(function () { zu(); geloest(erg || {}); }, AUTO ? 30 : 900);
      },
      fehler: function (t) { fehler++; ton("falsch"); zeile.textContent = t || "Das Schloss ist anderer Meinung."; },
      sag: function (t) { zeile.textContent = t || ""; },
      ton: ton,
      fokus: function (e) { if (e) setzeFokus(e, true); },
      zeiger: function (fl, druck) { return machZeiger(fl, druck, { cls: "is-klein", label: "Zeiger. Mit den Pfeiltasten bewegen, Leertaste: markieren." }); }
    };
    function zu() {
      if (modul && modul.weg) modul.weg();
      modul = null;
      schliesseEbene(box);
      glasTasten();
    }
    box._zu = function () { if (modul && modul.weg) modul.weg(); modul = null; glasTasten(); if (abbruch) abbruch(); };
    var t = box.querySelector(".ak-zu"); t.textContent = "Später";
    var hilfe = U.knopf("ak-tipp", "💡 Tipp", function () { var x = modul && modul.tipp ? modul.tipp() : ""; zeile.textContent = x ? "Tipp: " + x : "Auch Meisterdetektive konsultieren gelegentlich ihre Unterlagen."; });
    box.querySelector(".ak-panel-kopf").insertBefore(hilfe, t);
    if (p.einleitung) body.appendChild(el("p", "ak-einleitung", p.einleitung));
    var host = el("div", "nr nr-" + typ); body.appendChild(host);
    body.appendChild(zeile);
    modul = R[typ](host, p, api);
    oeffneEbene(box, modul.zeiger ? modul.zeiger.el : (modul.erstes || null));
    glasTasten();
    if (AUTO) setTimeout(function () { if (!fertig && modul) modul.loesen(); }, 60);
    return box;
  }

  /* =====================================================================
     DOUGH VINCI'S PERSPECTIVE (flashback)
     ===================================================================== */
  function rueckblick(def, fertig) {
    var box = el("div", "ak-panel ak-rueck");
    var inner = el("div", "ak-rueck-inner");
    inner.appendChild(el("p", "ak-rueck-titel", "Dough Vincis Perspektive"));
    var bild = el("div", "ak-rueck-bild");
    var img = el("img"); img.src = ortBild(ORTE[def.ort]); img.alt = ""; bild.appendChild(img);
    var fig = figur({ wer: "dv", bild: "dough-vinci-seite", x: 30, y: 96, h: 62 }); bild.appendChild(fig);
    var uhr = el("span", "ak-rueck-uhr"); bild.appendChild(uhr);
    inner.appendChild(bild);
    var text = el("p", "ak-rueck-text"); inner.appendChild(text);
    var platz = el("div", "ak-rueck-aktion"); inner.appendChild(platz);
    var k = U.knopf("nk--haupt ak-rueck-weiter", "Weiter ▸", function () { schritt(); });
    inner.appendChild(k);
    box.appendChild(inner); root.appendChild(box);
    oeffneEbene(box, k);
    var i = -1, gefangen = true;
    function schritt() {
      i++;
      if (i >= def.bilder.length) { schliesseEbene(box); setze(def.setzt); gibBeweis(def.gibt); dialog(def.danach || [], fertig); return; }
      var b = def.bilder[i];
      uhr.textContent = b.zeit || "";
      fig.style.left = (b.x || 30) + "%";
      if (b.aktion) {
        k.hidden = true; text.textContent = b.text;
        var host = el("div", "nr nr-fangen"); platz.textContent = ""; platz.appendChild(host);
        var api = { fertig: function (erg) { gefangen = !(erg && erg.gefangen === false); if (modul && modul.weg) modul.weg(); modul = null; platz.textContent = ""; k.hidden = false; setzeFokus(k, true); glasTasten(); schritt(); },
          fehler: function (t) { ton("falsch"); text.textContent = t; }, sag: function () {}, ton: ton };
        modul = R.fangen(host, b.aktion, api);
        glasTasten();
        if (AUTO) setTimeout(function () { if (modul) modul.loesen(); }, 40);
        return;
      }
      text.textContent = gefangen || !b.textDaneben ? b.text : b.textDaneben;
      if (AUTO) setTimeout(function () { if (document.body.contains(k) && !k.hidden) k.click(); }, 20);
    }
    schritt();
    glasTasten();
  }

  /* =====================================================================
     THE OFFICE
     ===================================================================== */
  function leere() {
    ebenen.slice().forEach(function (e) { schliesseEbene(e); });
    ebenen = []; dialogWeiter = null;
    if (modul && modul.weg) modul.weg();
    modul = null; szene = null; fallEl = null;
    Array.prototype.slice.call(root.children).forEach(function (c) { if (c !== toastBox) root.removeChild(c); });
    zeigerListe = [];
  }
  function zuBuero() {
    modus = "buero"; fall = null;
    $("museum").hidden = true; root.hidden = false;
    document.querySelector(".spiel__title").textContent = "Choc Noir – Detektiv-Akademie";
    leere();
    var b = el("section", "ak-buero");
    var bild = el("div", "ak-buero-bild");
    var bszene = el("div", "ak-buero-szene"); bild.appendChild(bszene);
    var hg = el("img", "ak-buero-hg"); hg.src = "../images/spiel/cn/ort-buero.webp"; hg.alt = ""; hg.draggable = false; bszene.appendChild(hg);
    var fig = el("img", "ak-buero-figur"); fig.src = "../images/spiel/choc-noir-vorn.webp"; fig.alt = "Choc Noir"; fig.draggable = false; bszene.appendChild(fig);
    b.appendChild(bild);
    var kopf = el("header", "ak-buero-kopf");
    var t = el("div");
    t.appendChild(el("h2", "", "Choc Noirs Ermittlungsbüro"));
    t.appendChild(el("p", "ak-vertraulich", "Vertraulich · DARLINGS-Spezialeinheit"));
    var r = RAENGE[rang()];
    var rg = el("p", "ak-rang"); rg.appendChild(el("b", "", "Rang: " + r.name)); rg.appendChild(document.createTextNode(" – " + r.text)); t.appendChild(rg);
    kopf.appendChild(t);
    bild.appendChild(kopf);

    var raster = el("div", "ak-buero-raster");
    var schrank = el("div", "ak-schrank");
    schrank.appendChild(el("h3", "", "Die DARLINGS-Akte"));
    var faecher = el("div", "ak-faecher");
    var alle = [{ id: "001", titel: "Nachts im Museum", n: 5, museum: true }].concat(N.faelle.map(function (f) { return { id: f.id, titel: f.titel, n: f.schritte.length, def: f }; }));
    var erst = null;
    alle.forEach(function (f) {
      var offen = !!save.offen[f.id], geloest = !!save.geloest[f.id];
      var st = save.faelle[f.id];
      var k = U.knopf("ak-mappe" + (geloest ? " is-geloest" : "") + (offen ? "" : " is-zu"), "", function () {
        if (!offen) { dialog([["noir", 0, "Diese Akte ist noch versiegelt. Erst den vorherigen Fall lösen."]]); return; }
        if (f.museum) oeffneMuseum("akte");
        else starteFall(f.def);
      });
      k.appendChild(el("span", "ak-mappe-nr", "AKTE " + f.id));
      k.appendChild(el("b", "", offen ? f.titel : "Versiegelt"));
      k.appendChild(el("span", "ak-mappe-ab", f.n + " Ermittlungsabschnitte"));
      var status = geloest ? "Gelöst" : !offen ? "Verschlossen" : st && st.schritt ? "Abschnitt " + (st.schritt + 1) + " von " + f.n : "Offen";
      k.appendChild(el("span", "ak-mappe-st", status));
      if (geloest) k.appendChild(el("span", "ak-stempel", "Gelöst"));
      if (offen && !geloest && !erst) erst = k;
      faecher.appendChild(k);
    });
    schrank.appendChild(faecher);
    raster.appendChild(schrank);

    var seite = el("div", "ak-buero-seite");
    var modi = el("div", "ak-modi");
    function modusK(icon, titel, text, fn) { var k = U.knopf("ak-modus", "", fn); k.appendChild(el("span", "ak-modus-i", icon)); var d = el("span"); d.appendChild(el("b", "", titel)); d.appendChild(el("span", "", text)); k.appendChild(d); modi.appendChild(k); return k; }
    modusK("🎓", "Detektivakademie", "Einzelne Rätsel, die immer schwieriger werden.", zeigeAkademie);
    var heute = tagesNummer();
    modusK("📰", "Der Fall des Tages", save.tage[heute] ? "Heute schon gelöst. Morgen gibt es einen neuen." : "Ein kurzer Fall, jeden Tag ein anderer.", function () { starteFall(fallDesTages()); });
    modusK("⏱️", "Auf frischer Tat", "Die Jagd durchs Museum gegen die Uhr.", function () { oeffneMuseum("jagd"); });
    seite.appendChild(modi);

    var werk = el("div", "ak-regal");
    werk.appendChild(el("h3", "", "Ausrüstung"));
    var wl = el("div", "ak-werkzeuge");
    WERKZEUGE.forEach(function (w) {
      var da = hat(w.id);
      var k = U.knopf("ak-werkzeug" + (da ? "" : " is-zu"), "", function () { dialog([["noir", 0, da ? w.name + ": " + w.text : "Dieses Werkzeug bekomme ich in einem späteren Fall."]]); });
      k.appendChild(el("span", "ak-werkzeug-i", da ? w.icon : "?"));
      k.appendChild(el("span", "", da ? w.name : "???"));
      wl.appendChild(k);
    });
    werk.appendChild(wl); seite.appendChild(werk);

    var erf = el("div", "ak-erfolge");
    erf.appendChild(el("h3", "", "Auszeichnungen"));
    var el2 = el("div", "ak-orden");
    ERFOLGE.forEach(function (e) {
      var da = save.erfolge.indexOf(e.id) >= 0;
      var k = U.knopf("ak-orden-k" + (da ? " is-da" : ""), da ? "🏅 " + e.name : "◯ " + e.name, function () { dialog([["noir", da ? 1 : 0, (da ? "Verdient. " : "Noch nicht. ") + e.text]]); });
      el2.appendChild(k);
    });
    erf.appendChild(el2);
    var gz = Object.keys(save.geheim).length;
    erf.appendChild(el("p", "ak-klein", "Geheimnisse entdeckt: " + gz + (gz ? " ✨" : " (manche sieht man erst mit späteren Werkzeugen)")));
    seite.appendChild(erf);
    raster.appendChild(seite);
    b.appendChild(raster);
    root.appendChild(b);
    glasTasten();
    setTimeout(function () { setzeFokus(erst || faecher.firstChild, true); }, 0);
  }

  /* ---------- the museum chase (case 001 and "Auf frischer Tat") ---------- */
  var museumModus = "jagd";
  function oeffneMuseum(was) {
    leere();
    museumModus = was;
    modus = "museum";
    if (T) { T.aus(); T.voll(root, false); }
    root.hidden = true;
    $("museum").hidden = false;
    document.querySelector(".spiel__title").textContent = was === "akte" ? "Akte 001 – Nachts im Museum" : "Choc Noir – Auf frischer Tat";
    if (window.NoirMuseum) window.NoirMuseum.zeigeStart(was);
  }
  window.addEventListener("noir:museum", function (ev) {
    var d = ev.detail || {};
    if (d.was === "buero") { zuBuero(); return; }
    if (museumModus !== "akte") return;
    save.offen["002"] = true;
    (["lupe", "notizbuch"]).forEach(function (w) { if (!hat(w)) save.werkzeuge.push(w); });
    if (d.ergebnis === "gewonnen") save.geloest["001"] = true;
    speichern();
  });

  /* =====================================================================
     ACADEMY
     ===================================================================== */
  var FAECHER = [
    { typ: "gitter", name: "Logikgitter", icon: "▦", text: "Wer war wo? Kombiniere die Hinweise." },
    { typ: "code", name: "Geheimschrift", icon: "🗝️", text: "Zahlen, Spiegel, Verschiebung, Symbole." },
    { typ: "zeitstrahl", name: "Zeitstrahl", icon: "⏳", text: "Bring die Ereignisse in die richtige Reihenfolge." },
    { typ: "fehler", name: "Fotovergleich", icon: "📷", text: "Was ist anders als auf dem Foto?" },
    { typ: "spur", name: "Spurenvergleich", icon: "👣", text: "Welche Spur passt genau?" },
    { typ: "original", name: "Das Original", icon: "🎖️", text: "Finde das Original anhand der Beschreibung." },
    { typ: "ton", name: "Geräusche", icon: "🎧", text: "Merk dir die Reihenfolge der Geräusche." },
    { typ: "beobachten", name: "Beobachten", icon: "👀", text: "Wer geht wohin?" },
    { typ: "zettel", name: "Zerrissene Zettel", icon: "🧩", text: "Setz das Papier wieder zusammen." }
  ];
  var STUFEN = 12;
  function akademieRaetsel(typ, stufe, seedExtra) {
    var seed = (FAECHER.map(function (f) { return f.typ; }).indexOf(typ) + 1) * 1000 + stufe * 17 + (seedExtra || 0);
    var s = stufe - 1, p;
    for (var tries = 0; tries < 40; tries++, seed += 7919) {
      if (typ === "gitter") {
        var n = stufe <= 3 ? 3 : stufe <= 9 ? 4 : 5;
        var art = stufe <= 4 ? "ort" : stufe <= 6 ? "ding" : stufe <= 9 ? "zeit" : ["ort", "ding", "zeit"][stufe % 3];
        p = G.gitter(seed, n, art);
      } else if (typ === "zeitstrahl") p = G.zeitstrahl(seed, Math.min(6, 3 + Math.floor(s / 3)));
      else p = G[typ](seed, s);
      if (p.eindeutig !== false) break;
    }
    p.titel = (FAECHER.filter(function (f) { return f.typ === typ; })[0] || {}).name + " · Level " + stufe;
    return p;
  }
  function zeigeAkademie() {
    leere(); modus = "akademie";
    var b = el("section", "ak-akademie");
    var kopf = el("header", "ak-buero-kopf");
    kopf.appendChild(portrait("noir", 2));
    var t = el("div"); t.appendChild(el("h2", "", "Detektivakademie")); t.appendChild(el("p", "ak-klein", "Jedes Fach hat 12 Level. Danach gibt es unendlich viele Zufallsrätsel. Kein Zeitdruck.")); kopf.appendChild(t);
    var zurueck = U.knopf("ak-zu", "Zurück ins Büro", zuBuero); kopf.appendChild(zurueck);
    b.appendChild(kopf);
    var g = el("div", "ak-faecher ak-faecher--akademie");
    FAECHER.forEach(function (f) {
      var stand = save.akademie[f.typ] || 0;
      var k = U.knopf("ak-fach", "", function () { waehleStufe(f); });
      k.appendChild(el("span", "ak-fach-i", f.icon));
      k.appendChild(el("b", "", f.name));
      k.appendChild(el("span", "", f.text));
      var bar = el("span", "ak-fach-bar"); var fill = el("i"); fill.style.width = Math.min(100, stand / STUFEN * 100) + "%"; bar.appendChild(fill); k.appendChild(bar);
      k.appendChild(el("span", "ak-klein", stand >= STUFEN ? "Alle 12 Level geschafft!" : "Level " + (stand + 1) + " von 12"));
      g.appendChild(k);
    });
    b.appendChild(g);
    root.appendChild(b);
    glasTasten();
    setTimeout(function () { setzeFokus(g.firstChild, true); }, 0);
  }
  function waehleStufe(f) {
    var box = panel(f.name, f.text);
    var body = box.querySelector(".ak-panel-body");
    var stand = save.akademie[f.typ] || 0, liste = el("div", "ak-stufen"), erst = null;
    for (var i = 1; i <= STUFEN; i++) {
      (function (i) {
        var frei = i <= stand + 1;
        var k = U.knopf("ak-stufe" + (i <= stand ? " is-geschafft" : "") + (frei ? "" : " is-zu"), i <= stand ? "✓ " + i : String(i), function () {
          if (!frei) { dialog([["noir", 0, "Erst das Level davor. Ordnung muss sein."]]); return; }
          schliesseEbene(box); spieleAkademie(f, i);
        });
        if (i === Math.min(STUFEN, stand + 1)) erst = k;
        liste.appendChild(k);
      })(i);
    }
    body.appendChild(liste);
    if (stand >= STUFEN) {
      var z = U.knopf("nk--haupt", "Zufallsrätsel (schwer)", function () { schliesseEbene(box); spieleAkademie(f, STUFEN, Math.floor(Math.random() * 1e6)); });
      body.appendChild(z); erst = z;
    }
    oeffneEbene(box, erst);
  }
  function spieleAkademie(f, stufe, extra) {
    modus = "akademie-spiel";
    var p = akademieRaetsel(f.typ, stufe, extra);
    oeffneRaetsel(p, function () {
      if (!extra) save.akademie[f.typ] = Math.max(save.akademie[f.typ] || 0, stufe);
      speichern();
      modus = "akademie";
      toast("🎓", "Level " + stufe + " geschafft!", "");
      zeigeAkademie();
    }, function () { modus = "akademie"; glasTasten(); });
  }

  /* =====================================================================
     CASE OF THE DAY (made from the date, the same for everyone)
     ===================================================================== */
  function tagesNummer() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  var TAGESORTE = [
    { ort: "cafe", name: "Café", plaetze: [[7, 93], [62, 50], [88, 88]], leute: [[23, 99], [43, 99]] },
    { ort: "museum", name: "Museum", plaetze: [[46, 80], [20.6, 55.6], [93.4, 58]], leute: [[36, 94], [70, 94]] },
    { ort: "atelier", name: "Atelier", plaetze: [[30, 76], [66, 55], [92.6, 74]], leute: [[44, 96], [70, 96]] },
    { ort: "theater", name: "Theater", plaetze: [[35, 30], [90, 66], [55, 86]], leute: [[30, 96], [68, 96]] },
    { ort: "bibliothek", name: "Bibliothek", plaetze: [[40, 80], [51, 41], [87, 56]], leute: [[30, 98], [72, 98]] },
    { ort: "werkstatt", name: "Werkstatt", plaetze: [[44, 74], [26, 31], [92, 82]], leute: [[42, 96], [68, 96]] }
  ];
  var TAGESDINGE = [
    { name: "Notenblatt", der: "das Notenblatt", icon: "🎼", versteck: "KISTE" }, { name: "Pinsel", der: "der Lieblingspinsel", icon: "🖌️", versteck: "REGAL" },
    { name: "Schlüssel", der: "der Ersatzschlüssel", icon: "🔑", versteck: "TOPF" }, { name: "Kochbuch", der: "das Kochbuch", icon: "📕", versteck: "BANK" },
    { name: "Kaffeetasse", der: "die Glückstasse", icon: "☕", versteck: "KORB" }, { name: "Schleife", der: "die Ersatzschleife", icon: "🎀", versteck: "TRUHE" }
  ];
  function fallDesTages(nummer) {
    var tag = nummer || tagesNummer(), r = U.rng(tag);
    var o = TAGESORTE[Math.floor(r() * TAGESORTE.length)], ding = TAGESDINGE[Math.floor(r() * TAGESDINGE.length)];
    var gitter = null;
    for (var k = 0; k < 200; k++) { var g = G.gitter(tag * 31 + k, 4, "ort"); if (g.eindeutig && g.spalten.indexOf(o.name) >= 0) { gitter = g; break; } }
    var spalte = gitter.spalten.indexOf(o.name), taeter = gitter.loesung.indexOf(spalte);
    var leute = gitter.zeilen.map(function (n) { var x = N.LEUTE.filter(function (q) { return q.name === n; })[0]; return LEUTE_ID[x.id]; });
    var tWer = leute[taeter];
    var zeugen = leute.filter(function (x, i) { return i !== taeter; }).slice(0, 2);
    var code = G.code(tag * 7 + 3, 3 + (tag % 6)); code.wort = ding.versteck;
    var spurIcon = { gs: "✨", dv: "🎨", bb: "☕", cc: "💃", sh: "💗" }[tWer];
    var spurText = { gs: "Goldglitzer. Sehr ordentlich verstreut.", dv: "Ein bunter Farbklecks.", bb: "Ein Kaffeefleck in Tassenform.", cc: "Zimtzucker-Glitzer und ein Abdruck von hohen Absätzen.", sh: "Ein kleines, gemaltes Herz." }[tWer];
    var def = {
      id: "T" + tag, tag: tag, titel: "Wo ist " + ding.der + "?", untertitel: "Der Fall des Tages", zeit: "tag", start: o.ort,
      intro: [["noir", 0, "Der Fall des Tages: " + ding.der.charAt(0).toUpperCase() + ding.der.slice(1) + " ist " + (o.name === "Café" ? "im Café" : "im " + o.name).replace("im Bibliothek", "in der Bibliothek").replace("im Werkstatt", "in der Werkstatt") + " verschwunden."], ["noir", 2, "Vier DARLINGS waren heute unterwegs. Einer weiss mehr."]],
      beweise: {
        spur_tag: { name: "Spur am Tatort", icon: spurIcon, text: spurText, art: "objekt" },
        notiz_tag: { name: "Liste der Wege", icon: "📝", text: "Ein Zettel mit Hinweisen, wer heute wo war.", art: "objekt" },
        gitter_tag: { name: "Wer war wo?", icon: "▦", text: gitter.zeilen.map(function (n, i) { return n + ": " + gitter.spalten[gitter.loesung[i]]; }).join(" · "), art: "schluss" },
        versteck: { name: "Geheime Nachricht", icon: "🗝️", text: "Entschlüsselt: Das Versteck heisst «" + ding.versteck + "».", art: "foto" }
      },
      personen: zeugen.map(function (w, i) {
        return { id: "z" + i, wer: w, ort: o.ort, x: o.leute[i][0], y: o.leute[i][1], h: 44, frame: 0,
          gespraech: [{ zeilen: [[w, 0, ["Ich habe nichts genommen! Aber ich habe etwas gesehen.", "Hallo Choc Noir. Ich war heute gar nicht lange hier."][i % 2]], [w, 2, "Frag doch mal, wer heute alles " + o.name.replace("Café", "im Café").replace(/^(Museum|Atelier|Theater)$/, "im $1").replace("Bibliothek", "in der Bibliothek").replace("Werkstatt", "in der Werkstatt") + " war."]], setzt: "zeuge" + i }] };
      }),
      spots: [
        { id: "spur", ort: o.ort, x: o.plaetze[0][0], y: o.plaetze[0][1], r: 5, icon: spurIcon, gr: 2.6, gibt: "spur_tag", text: [["noir", 2, spurText + " Notiert."]] },
        { id: "notiz", ort: o.ort, x: o.plaetze[1][0], y: o.plaetze[1][1], r: 5, icon: "📝", gr: 2.6, gibt: "notiz_tag", text: [["noir", 0, "Ein Zettel. Darauf: lauter Hinweise, wer heute wo war."]] },
        { id: "gitter", ort: o.ort, ab: 1, x: o.plaetze[1][0], y: o.plaetze[1][1] + 6, r: 6, icon: "▦", gr: 2.4, gibt: "gitter_tag", text: [["noir", 2, "Jetzt sortiere ich die Hinweise."]], raetsel: gitter },
        { id: "code", ort: o.ort, ab: 2, x: o.plaetze[2][0], y: o.plaetze[2][1], r: 5, icon: "✉️", gr: 2.6, gibt: "versteck", text: [["noir", 0, "Eine Nachricht in Geheimschrift. Darin steht wohl das Versteck."]], raetsel: code }
      ],
      schritte: [
        { titel: "Am Tatort", ort: o.ort, ziel: "Sprich mit den Zeugen und such mit der Lupe nach Spuren.", fertig: ["zeuge0", "zeuge1", "b:spur_tag", "b:notiz_tag"], tipp: "Zwei Zeugen, zwei Spuren. Die Lupe glänzt golden, wenn du nah dran bist." },
        { titel: "Wer war wo?", ort: o.ort, ziel: "Löse das Logikgitter auf dem Zettel.", fertig: ["b:gitter_tag"], tipp: "Unter dem Zettel liegt jetzt das Logikgitter." },
        { titel: "Das Versteck", ort: o.ort, ziel: "Entschlüssle die Nachricht.", fertig: ["b:versteck"], tipp: "Die Nachricht liegt da, wo vorher nichts war." },
        { titel: "Auflösung", ort: o.ort, ziel: "Wer hat " + ding.der + " ausgeliehen? Zeig die Beweise.", anklage: true, tipp: "Wer war laut Gitter " + (o.name === "Café" ? "im Café" : "am Tatort") + "?" }
      ],
      links: [], rueckblicke: {},
      anklage: {
        frage: "Wer hat " + ding.der + " genommen?",
        optionen: gitter.zeilen.map(function (n, i) { return { t: n, f: i === taeter ? "" : "Eine interessante Theorie. Aber " + n + " war gar nicht dort." }; }).concat([{ t: "Niemand. Es ist einfach verschwunden.", f: "Dinge verschwinden nicht einfach. Sie werden verschoben, verlegt oder ausgeliehen." }]),
        richtig: taeter, alle: ["gitter_tag"], eins: ["spur_tag", "versteck"]
      },
      ende: { zeilen: [[tWer, 2, "Oh! Das habe ich mir nur kurz ausgeliehen. Es liegt in der " + ding.versteck.charAt(0) + ding.versteck.slice(1).toLowerCase() + "."], [tWer, 3, "Ich hätte fragen sollen. Entschuldigung."], ["noir", 1, "Fall des Tages: gelöst. Morgen gibt es einen neuen."]], fazit: "Morgen wartet ein neuer Fall des Tages." }
    };
    return def;
  }

  /* =====================================================================
     AUTOMATIC SOLVING (tests only: ?auto=1)
     ===================================================================== */
  var autoLog = window.__noirLog = [];
  var autoListe = [];
  function autoWahl(optionen) {
    setTimeout(function () {
      var l = optionen.liste;
      var neu = l.filter(function (o) { return o.neu; });
      (neu[0] || l[l.length - 1]).knopf.click();
    }, 25);
  }
  function autoWand(box) {
    setTimeout(function () {
      var l = (fall.def.links || []).filter(function (x) { return !fall.st.flags["l:" + x.a + "+" + x.b] && fall.st.beweise.indexOf(x.a) >= 0 && fall.st.beweise.indexOf(x.b) >= 0; })[0];
      if (!l) { schliesseEbene(box); autoSchritt(); return; }
      verbinde(l.a, l.b, box);
    }, 25);
  }
  var autoGleich = 0, autoLetzt = "";
  function autoSchritt() {
    if (!AUTO || !fall || fall.st.fertig) return;
    if (ebenen.length || dialogWeiter || modul) { setTimeout(autoSchritt, 60); return; }
    var s = fall.def.schritte[fall.st.schritt];
    var sig = fall.st.schritt + "|" + Object.keys(fall.st.flags).length + "|" + fall.st.ort;
    if (sig === autoLetzt) autoGleich++; else { autoGleich = 0; autoLetzt = sig; }
    if (autoGleich > 40) { autoLog.push("FEST in Akte " + fall.def.id + ", Abschnitt " + (fall.st.schritt + 1)); document.title = "AUTO FEST " + fall.def.id + " " + (fall.st.schritt + 1); return; }
    if (s.anklage && flagGesetzt(s.anklageWenn || []) && (s.fertig || []).every(flagGesetzt)) { oeffneAnklage(); return; }
    // 1. links on the wall
    var l = (fall.def.links || []).filter(function (x) { return !fall.st.flags["l:" + x.a + "+" + x.b] && fall.st.beweise.indexOf(x.a) >= 0 && fall.st.beweise.indexOf(x.b) >= 0; })[0];
    if (l) { oeffneWand(); setTimeout(autoSchritt, 80); return; }
    // 2. something to do in this room?
    var orte = orteImFall();
    for (var oi = 0; oi < orte.length; oi++) {
      var o = orte[(orte.indexOf(fall.st.ort) + oi) % orte.length];
      var p = (fall.def.personen || []).filter(function (q) { return q.ort === o && aktiv(q) && hatNeues(q); })[0];
      var sp = (fall.def.spots || []).filter(function (q) { return q.ort === o && aktiv(q) && !fall.st.gefunden[q.id] && (!q.braucht || hat(q.braucht)); })[0];
      if (!p && !sp) continue;
      if (o !== fall.st.ort) { geheZu(o); setTimeout(autoSchritt, 60); return; }
      if (p) { gespraech(p); setTimeout(autoSchritt, 80); return; }
      if (sp.uv && !szene.uv) { szene.uv = true; szene.el.classList.add("is-uv"); }
      oeffneSpot(sp); setTimeout(autoSchritt, 80); return;
    }
    if (s.anklage) { oeffneAnklage(); return; }
    setTimeout(autoSchritt, 80);
  }
  function hatNeues(p) {
    var g = (p.gespraech || []).filter(aktiv)[0];
    if (!g) return false;
    var gk = p.id + ":" + (p.gespraech || []).filter(aktiv).length + ":" + (p.gespraech || []).indexOf(g);
    if (!fall.st.flags["g:" + gk]) return true;
    return (g.fragen || []).some(function (f) { return aktiv(f) && !fall.st.flags["f:" + f.id]; });
  }
  function autoWeiter() {
    if (fall) autoLog.push("GELÖST " + fall.def.id);
    var naechste = autoListe.shift();
    if (!naechste) { document.title = "AUTO FERTIG " + autoLog.join(", "); zuBuero(); return; }
    starteFall(naechste);
    setTimeout(autoSchritt, 200);
  }

  /* =====================================================================
     START
     ===================================================================== */
  window.requestAnimationFrame(schleife);
  N.raeume.beiNeu(function () { if (szene && ORTE[szene.ort].gemalt && szene.bild && szene.bild.dataset.gezeichnet) szene.bild.src = N.raeume.bild(ORTE[szene.ort].gemalt); });
  window.__noir = function () { return { modus: modus, fall: fall && { id: fall.def.id, schritt: fall.st.schritt, flags: fall.st.flags, beweise: fall.st.beweise, ort: fall.st.ort }, ebenen: ebenen.map(function (e) { return e.className; }).join("|"), modul: !!modul, dlg: !!dialogWeiter, fokus: fokus && (fokus.textContent || fokus.className), save: save, log: autoLog }; };
  window.__noirTest = { fallDesTages: fallDesTages, akademie: akademieRaetsel, FAECHER: FAECHER };

  if (opt("test") === "gen") {
    // check many generated puzzles: exactly one solution for every logic grid and timeline
    var fehler = 0, gezaehlt = 0;
    for (var sd = 1; sd <= 400; sd++) {
      [3, 4, 5].forEach(function (n) { ["ort", "ding", "zeit"].forEach(function (a) { var g = G.gitter(sd * 13 + n, n, a); gezaehlt++; if (!g.eindeutig) fehler++; }); });
      [3, 4, 5, 6].forEach(function (n) { var z = G.zeitstrahl(sd * 7 + n, n); gezaehlt++; if (!z.eindeutig) fehler++; });
      var sp = G.spur(sd, sd % 12); gezaehlt++; if (!sp.eindeutig) fehler++;
    }
    var tagFehler = 0;
    for (var d = 0; d < 120; d++) { try { var f = fallDesTages(20260101 + d); if (!f.anklage || f.anklage.richtig < 0) tagFehler++; } catch (e) { tagFehler++; } }
    var akFehler = 0;
    FAECHER.forEach(function (f) { for (var st = 1; st <= STUFEN; st++) { var q = akademieRaetsel(f.typ, st); if (q.eindeutig === false) akFehler++; } });
    document.title = "GEN " + gezaehlt + " geprüft, " + fehler + " mehrdeutig (verworfen), Tagesfälle-Fehler " + tagFehler + ", Akademie-Fehler " + akFehler;
  }

  var akte = opt("akte");
  if (MINI) oeffneMuseum("jagd");
  else if (opt("tag") === "1") { var heuteFall = fallDesTages(opt("tagnr") ? Number(opt("tagnr")) : null); if (AUTO) delete save.faelle[heuteFall.id]; starteFall(heuteFall); if (AUTO) setTimeout(autoSchritt, 300); }
  else if (opt("akademie") === "1") zeigeAkademie();
  else if (akte === "1") { save.offen["001"] = true; oeffneMuseum("akte"); }
  else if (akte) {
    var def = N.faelle.filter(function (f) { return f.id === akte || Number(f.id) === Number(akte); })[0];   // also ?akte=FEST
    if (def) {
      if (AUTO && opt("abschnitt") === null) { delete save.faelle[def.id]; }
      (def.vorWerkzeuge || []).forEach(function (w) { if (!hat(w)) save.werkzeuge.push(w); });
      starteFall(def); if (AUTO) setTimeout(autoSchritt, 300);
    } else zuBuero();
  }
  else if (AUTO) {
    save.faelle = {};
    autoListe = N.faelle.slice().concat([fallDesTages()]);
    WERKZEUGE.forEach(function (w) { if (!hat(w.id)) save.werkzeuge.push(w.id); });
    autoWeiter();
  }
  else if (/[?&](saal|zeit|probe)=/.test(Q)) oeffneMuseum("jagd");
  else zuBuero();
})();
