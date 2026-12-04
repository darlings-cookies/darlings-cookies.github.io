/* =====================================================================
   DARLINGS – «Sweetheart – Was für ein Mensch möchte ich sein?»
   The adventure book: hub, engine, Herzenskompass and Tagebuch.

   spiele/the-sweetheart.html without ?mini=1 (opened from DARLINGS World)
   starts here: «Sweethearts Abenteuer», a book of chapter cards the child
   may play in ANY order. Kapitel 1 is the festival story «Ein Herz voller
   Mut» (js/spiel-the-sweetheart*.js, its own save). Kapitel 2 and up are
   moral adventures, one file each: js/spiel-the-sweetheart-a<NN>-<name>.js,
   loaded after this file and before js/spiel-the-sweetheart.js.
   With ?mini=1 (the cookie card) this file does nothing.

   ---------------------------------------------------------------------
   HOW TO ADD AN ADVENTURE (one file, nothing else to change except one
   <script> line in spiele/the-sweetheart.html):

   window.SH_ABENTEUER.add({
     id: "draussen",                 // short, unique, never change it (save key)
     nr: 2,                          // «Kapitel 2» on the card (the order is free anyway)
     titel: "Einer bleibt draussen",
     thema: "Zugehörigkeit · Fairness · Mut",       // small line on the card
     frage: "Darf man jemanden auslassen, um zu gewinnen?",   // the question on the card
     bild: "spiel/gs/ort-festplatz.webp",           // card picture (path below images/)
     text: "…",                      // 2–3 sentences for the start card
     dauer: "etwa 12 Minuten",
     start: "anfang",                // the first scene
     szenen: { anfang: [ …steps… ], turnier: [ … ], … },
     spiele: { name: { …challenge… } },             // the interactive challenges (see below)
     auto: { "0": [0, 2, 1], … }     // optional: choice indexes for the ?abauto test run
   });

   A scene is a list of steps. It starts when { szene: "name" } is reached;
   the game saves there, so a child who leaves continues at the start of
   that scene. Steps (texts may be functions (m, g) → text):

     { ort: "spiel/dv/ort-atelier.webp", licht: "tag"|"abend"|"nacht" }   the painted room
     { leute: [ { wer: "gs", x: 560, b: 0, flip: true }, { id: "kiste", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 200, h: 190 } ] }
                                     who stands where (x on 0–800, b = which of the four
                                     poses of the figure strip, h = height, default 250)
                                     { id: "wand", x: 0, male: fn(api, now, entry) } draws something of
                                     the adventure's own (api: ctx, box, text, bild, ready, kopf, figur,
                                     sh, rr, einzel(src,x,y,h,flip), m, g); drawn in list order
     { stelle: { wer: "bb", x: 300, b: 2 } }   change or add one figure; { weg: "bb" } removes it
     { sx: 200 }                     where Sweetheart stands; { pose: "denkt" } (null = normal)
     { w: "gs", m: 0..3, t: "…" }    a line (m = face: 0 calm, 1 happy, 2 surprised, 3 sad);
                                     { w: "sh", p: "besorgt", t } Sweetheart with a pose;
                                     { w: "*", t } the storyteller
     { wahl: [ { t, tun: [steps], wenn: fn(m, g) } ], frage: "…", schleife: true }
                                     a choice; schleife shows the choices again until an
                                     option with raus: true is taken
     { setze: { name: value } }      remember inside this adventure (m.name)
     { merke: { name: value } }      remember for ALL adventures (g.name): later adventures
                                     may refer to it, in any order, always with a fallback
     { wenn: fn(m, g), dann: [steps], sonst: [steps] }
     { szene: "name" }               go on with another scene (and save)
     { inneres: { frage: "…", gedanken: [ { name: "Angst", farbe: "#749CBE", t: "…" }, … ], schluss: "…" } }
                                     «Was geht in Sweetheart vor?»: the child opens every
                                     thought; they can all be true at once
     { augen: { titel: "…", seiten: [ ["gs", 3, "…"], ["bb", 3, "…"], ["sh", "besorgt", "…"] ], schluss: "…" } }
                                     «Mit anderen Augen»: the same moment through others' thoughts
     { erkunden: { ziel: "…", punkte: [ { id, x, name, t: [steps], wenn: fn(m, g) } ], fertig: fn(m, g) → steps | null } }
                                     Sweetheart walks with ← → and uses a spot with the space bar;
                                     after each spot fertig() is asked; its steps carry on
     { spiel: "name" }               an interactive challenge from spiele (below); its result
                                     lands in m["spiel_" + name]
     { wert: "mut", warum: "…" }     Sweetheart discovered something for the Herzenskompass.
                                     Award it for what he EXPERIENCED and UNDERSTOOD, also after a
                                     mistake and its repair, never only for «the right answer».
     { tagebuch: { text: fn(m, g) → "…", auswahl: ["…", "…", "…", "…"] } }
                                     «Liebes Tagebuch …»: the child picks one or two discoveries
     { musik: "spannend" }           the music mood from here on: "froh", "ruhig", "spannend",
                                     "traurig", "nacht" or "fest" (crossfaded). Put one at the start
                                     of each scene. Without one: musik in the definition, else
                                     "nacht" at night and "froh" otherwise. The inner voice,
                                     «Mit anderen Augen», compass and diary play "ruhig" by themselves,
                                     a value "froh", the end "fest" (or "ruhig" after a quiet ending).
     { ende: 1 }                     the adventure is over (after the Tagebuch)
     { tun: fn(m, g) }               anything else

   A challenge (spiele.name) gets an api object:
     start(api)                       once, before the first frame
     zeichne(api, now)                every frame (draw on api.ctx, 800 × 600)
     taste(api, key)                  key = "left" | "right" | "up" | "down" | "space"
     tippen(api, x, y)                a tap (800 × 600 coordinates)
     auto(api)                        for the test run: solve it (call api.fertig)
   api: ctx, W, H, m, g, team (anything you like), box(x,y,w,h,r,fill,line), text(t,x,y,size,colour,display,align),
        bild("spiel/…webp"), ready(img), figur(wer,b,x,y,h,flip), sh(pose,x,y,h,flip), kopf(wer,m,x,y,h),
        raum(path, licht), hinweis("…"), fertig(result), INK
   Pictures: every painted room in images/spiel/** (café, atelier, museum, werkstatt,
   theater, bibliothek, festplatz day and night, promenade, river footbridge, cellar …),
   the friends' figure strips images/spiel/sh/<name>-figur.webp (4 poses), their heads
   (-kopf.webp, 4 faces), Sweetheart's poses in images/spiel/sh/ and the single poses
   in images/spiel/dv, bb, cc, gs.

   Test links: ?abenteuer=<id> starts it at once, &szene=<name> at that scene,
   &abauto=1 plays it by itself (&pfad=0|1|2 picks other answers, &tempo=1..10,
   &halt=wahl|zeile|inneres|augen|spiel|erkunden|tagebuch stops there; with zeile, &nr=3
   stops at the third spoken line with friends on stage), ?zeige=kompass|tagebuch.
   Save: darlings-sweetheart-abenteuer-v1.
   ===================================================================== */
(function () {
  "use strict";

  var KARTE = /[?&]mini=1(?:&|$)/.test(window.location.search);
  var LISTE = [];
  var AB = window.SH_ABENTEUER = {
    add: function (def) { if (def && def.id && !LISTE.some(function (a) { return a.id === def.id; })) LISTE.push(def); },
    liste: LISTE
  };
  if (KARTE) return;                                 // the cookie card: only the festival story

  /* ---------- the sixteen values of the Herzenskompass ---------- */
  var WERTE = [
    { id: "mitgefuehl", name: "Mitgefühl", farbe: "#D97B8A", satz: "Spüren, wie es jemandem geht, und es nicht egal finden." },
    { id: "ehrlichkeit", name: "Ehrlichkeit", farbe: "#86A47C", satz: "Die Wahrheit sagen, auch wenn sie unbequem ist." },
    { id: "fairness", name: "Fairness", farbe: "#DBA946", satz: "Allen eine echte Chance geben." },
    { id: "mut", name: "Mut", farbe: "#749CBE", satz: "Etwas tun, obwohl die Knie zittern." },
    { id: "verantwortung", name: "Verantwortung", farbe: "#8C6BB1", satz: "Zu dem stehen, was man getan hat, und es wiedergutmachen." },
    { id: "respekt", name: "Respekt", farbe: "#B9705A", satz: "Andere ernst nehmen, so wie sie sind." },
    { id: "selbstachtung", name: "Selbstachtung", farbe: "#E08A4A", satz: "Auch die eigenen Wünsche zählen." },
    { id: "verlaesslichkeit", name: "Verlässlichkeit", farbe: "#5E7E8C", satz: "Auf mich kann man zählen." },
    { id: "toleranz", name: "Toleranz", farbe: "#5AA0C8", satz: "Anders ist nicht schlechter." },
    { id: "vergebung", name: "Vergebung", farbe: "#F59AB5", satz: "Einen Fehler nicht für immer festhalten." },
    { id: "geduld", name: "Geduld", farbe: "#8FB84E", satz: "Dingen und Menschen Zeit lassen." },
    { id: "verstaendnis", name: "Verständnis", farbe: "#C5604F", satz: "Eine Sache von mehreren Seiten ansehen." },
    { id: "zivilcourage", name: "Zivilcourage", farbe: "#3D6FD1", satz: "Für jemanden einstehen, wenn es unangenehm ist." },
    { id: "bescheidenheit", name: "Bescheidenheit", farbe: "#A68A64", satz: "Sich freuen, ohne sich grösser zu machen." },
    { id: "dankbarkeit", name: "Dankbarkeit", farbe: "#E5483B", satz: "Merken, was andere für einen tun." },
    { id: "integritaet", name: "Integrität", farbe: "#5E9E9A", satz: "Das tun, was man für richtig hält, auch wenn keiner zuschaut." }
  ];
  var WERT = {}; WERTE.forEach(function (w) { WERT[w.id] = w; });
  AB.WERTE = WERTE;

  var NAMEN = { sh: "Sweetheart", cc: "Charming Churro", cn: "Choc Noir", bb: "Biscoff Break", dv: "Dough Vinci", gs: "Gold Standard" };
  var BILDER = { cc: "charming-churro", cn: "choc-noir", bb: "biscoff-break", dv: "dough-vinci", gs: "golden-standard" };
  var FARBE = { cc: "#F2B632", cn: "#5A3A2E", bb: "#D9903A", dv: "#8FA24B", gs: "#E3A94E", sh: "#F28A3C" };
  var INK = "#3A1D12";

  function $(id) { return document.getElementById(id); }
  function query(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search); return m ? decodeURIComponent(m[1]) : ""; }
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; }

  /* ---------- the save ---------- */
  var KEY = "darlings-sweetheart-abenteuer-v1";
  var AUTO = query("abauto") === "1";
  function leer() { return { v: 1, werte: {}, tagebuch: [], gespielt: {}, merk: {}, laufend: null }; }
  var D = leer();
  try {
    var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
    if (raw && raw.v === 1) { D = raw; D.werte = D.werte || {}; D.tagebuch = D.tagebuch || []; D.gespielt = D.gespielt || {}; D.merk = D.merk || {}; }
  } catch (err) {}
  function speichern() { if (AUTO) return; try { window.localStorage.setItem(KEY, JSON.stringify(D)); } catch (err) {} }
  AB.daten = function () { return D; };
  function festStand() {                               // the festival story (Kapitel 1) has its own save
    try { var s = JSON.parse(window.localStorage.getItem("darlings-sweetheart-2") || "null"); return s && typeof s.k === "number" ? s : null; } catch (err) { return null; }
  }

  /* ---------- pictures ---------- */
  var BILD = {};
  function bild(src) {
    if (!BILD[src]) { var p = new Image(); p.src = "../images/" + src; BILD[src] = p; }
    return BILD[src];
  }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  var POSEN = ["steht", "hoert-zu", "denkt", "spricht", "besorgt", "verwirrt", "traegt", "entschuldigt", "erroetet", "herz", "jubelt", "mutig", "hilft", "sitzt",
    "geht-seite", "geht-seite-2"];

  /* ---------- the page: stage, canvas, dialogue, windows ---------- */
  var stage = $("buehne"), alt = $("wand");
  if (!stage || !alt) return;
  var T = window.DarlingsTasten || { touch: false, zeige: function () {}, aus: function () {}, voll: function () {} };
  var W = 800, H = 600;
  var canvas = el("canvas"); canvas.id = "ab-wand"; canvas.width = 1600; canvas.height = 1200; canvas.tabIndex = 0; canvas.hidden = true;
  canvas.setAttribute("aria-label", "Sweethearts Abenteuer. Mit den Pfeiltasten läuft Sweetheart, mit der Leertaste spricht er jemanden an oder sieht sich etwas an.");
  stage.insertBefore(canvas, alt.nextSibling);
  var ctx = canvas.getContext("2d"), SC = canvas.width / W;

  var dlg = el("div", "sh__dialog ab-dialog"); dlg.id = "ab-dialog"; dlg.hidden = true;
  var kopfC = el("canvas", "sh__kopf"); kopfC.width = 240; kopfC.height = 240; kopfC.setAttribute("aria-hidden", "true");
  var rede = el("div", "sh__rede"); rede.setAttribute("role", "status"); rede.setAttribute("aria-live", "polite");
  var werP = el("p", "sh__wer"), textP = el("p", "sh__text"), wahlD = el("div", "sh__wahl");
  var weiterB = el("button", "sh__weiter"); weiterB.type = "button"; weiterB.tabIndex = -1; weiterB.innerHTML = "weiter ▸ <kbd>Leertaste</kbd>"; weiterB.id = "ab-weiter";
  rede.appendChild(werP); rede.appendChild(textP); rede.appendChild(wahlD); rede.appendChild(weiterB);
  dlg.appendChild(kopfC); dlg.appendChild(rede); stage.appendChild(dlg);

  function layer(id, cls) {
    var l = el("div", "spiel__layer ab-layer"); l.id = id; l.hidden = true;
    var p = el("div", "spiel__panel " + (cls || "")); l.appendChild(p); stage.appendChild(l);
    return p;
  }
  var P = {
    hub: layer("ab-hub", "spiel__panel--start ab-hubpanel"),
    karte: layer("ab-karte", "spiel__panel--wide ab-kartepanel"),
    inneres: layer("ab-inneres", "spiel__panel--start ab-inneres"),
    augen: layer("ab-augen", "spiel__panel--wide ab-augen"),
    wert: layer("ab-wert", "spiel__panel--wide ab-wertpanel"),
    tagebuch: layer("ab-tagebuch", "spiel__panel--start ab-tbpanel"),
    kompass: layer("ab-kompass", "spiel__panel--start ab-kompasspanel"),
    buch: layer("ab-buch", "spiel__panel--start ab-tbpanel"),
    ende: layer("ab-ende", "spiel__panel--wide"),
    pause: layer("ab-pause", "spiel__panel--wide")
  };
  var offen = null;                                     // which of my windows is open
  function zeige(name, fokus) {
    offen = name;
    Object.keys(P).forEach(function (n) { P[n].parentNode.hidden = n !== name; });
    if (name) {
      var b = fokus ? P[name].querySelector(fokus) : knoepfe()[0];
      if (b) b.focus({ preventScroll: true });
      P[name].scrollTop = 0;
      T.aus();
    } else touchTasten();
  }
  function knoepfe() {
    if (!offen) return [];
    return Array.prototype.filter.call(P[offen].querySelectorAll("button, a.btn"), function (b) { return !b.hidden && !b.disabled && b.offsetParent !== null; });
  }
  function knopf(text, cls, fn, id) {
    var b = el("button", "btn " + (cls || ""), text); b.type = "button"; if (id) b.id = id;
    b.addEventListener("click", function (e) { e.stopPropagation(); fn(b); });
    return b;
  }

  /* modes: null (the old game is visible), "hub", "spiel" (an adventure runs) */
  var modus = null;
  function setzeModus(m) {
    modus = m;
    stage.classList.toggle("ab-aktiv", !!m);
    document.body.classList.toggle("ab-modus", !!m);
    canvas.hidden = m !== "spiel";
    if (typeof tonB !== "undefined") tonB.hidden = m !== "spiel";
    if (m !== "spiel") dlg.hidden = true;
  }
  var titelH = $("titel"), altTitel = titelH ? titelH.textContent : "";
  function titel(t) { if (titelH) titelH.textContent = t; document.title = t + " – DARLINGS Cookies"; }

  /* =====================================================================
     The hub: «Sweethearts Abenteuer»
     ===================================================================== */
  function sortiert() { return LISTE.slice().sort(function (a, b) { return a.nr - b.nr; }); }
  function werteZahl() { return WERTE.filter(function (w) { return (D.werte[w.id] || []).length; }).length; }
  function zeigeHub() {
    setzeModus("hub"); titel("Sweethearts Abenteuer");
    if (D.anzahl !== LISTE.length + 1) { D.anzahl = LISTE.length + 1; speichern(); }   // DARLINGS World shows «x von y»
    if (T.touch) { T.aus(); }
    var p = P.hub; p.innerHTML = "";
    var kopf = el("div", "ab-hubkopf");
    var img = el("img", "ab-hubbild"); img.src = "../images/spiel/sh/herz.webp"; img.alt = ""; kopf.appendChild(img);
    var kt = el("div");
    kt.appendChild(el("p", "sh__ober", "SWEETHEART"));
    kt.appendChild(el("h2", "", "Was für ein Mensch möchte ich sein?"));
    kt.appendChild(el("p", "", "Sweetheart hat ein grosses Herz. Das heisst nicht, dass er immer weiss, was richtig ist. Such dir ein Abenteuer aus, in jeder Reihenfolge. Es gibt keine Punkte und kein «guter Keks, böser Keks»: Nur was Sweetheart erlebt und verstanden hat, kommt in seinen Herzenskompass."));
    kopf.appendChild(kt); p.appendChild(kopf);

    var grid = el("div", "ab-karten");
    var fs = festStand(), k1 = el("button", "ab-karte"); k1.type = "button";
    k1.style.backgroundImage = "url(../images/spiel/cn/ort-festplatz.webp)";
    k1.appendChild(el("span", "ab-karte__nr", "Kapitel 1"));
    k1.appendChild(el("span", "ab-karte__titel", "Ein Herz voller Mut"));
    k1.appendChild(el("span", "ab-karte__frage", "Das grosse Fest: Wo findet man die richtigen Worte?"));
    k1.appendChild(el("span", "ab-karte__stand", fs && fs.f && fs.f.ende ? "✓ gespielt" : fs ? "Teil " + Math.min(10, fs.k + 1) + " von 10" : "Neu · 10 Teile"));
    k1.addEventListener("click", function (e) { e.stopPropagation(); zumFest(); });
    grid.appendChild(k1);
    sortiert().forEach(function (a) {
      var b = el("button", "ab-karte"); b.type = "button";
      b.style.backgroundImage = "url(../images/" + a.bild + ")";
      b.appendChild(el("span", "ab-karte__nr", "Kapitel " + a.nr));
      b.appendChild(el("span", "ab-karte__titel", a.titel));
      b.appendChild(el("span", "ab-karte__frage", a.frage));
      var st = D.laufend && D.laufend.a === a.id ? "▸ angefangen" : D.gespielt[a.id] ? "✓ gespielt" : "Neu";
      b.appendChild(el("span", "ab-karte__stand", st));
      b.addEventListener("click", function (e) { e.stopPropagation(); zeigeKarte(a); });
      grid.appendChild(b);
    });
    /* the buttons above the cards: with twenty cards they would sit far below */
    var reihe = el("div", "spiel__actions ab-hubknoepfe");
    reihe.appendChild(knopf("Herzenskompass (" + werteZahl() + " von 16)", "", function () { zeigeKompass("hub"); }));
    reihe.appendChild(knopf("Tagebuch (" + D.tagebuch.length + ")", "", function () { zeigeTagebuchBuch("hub"); }));
    var welt = el("a", "btn btn--plain", "Zur DARLINGS World"); welt.href = "../welt.html"; reihe.appendChild(welt);
    reihe.appendChild(tonKnopf());
    p.appendChild(reihe);
    p.appendChild(grid);
    zeige("hub");
  }
  function zumFest() {                                  // Kapitel 1: hand the stage to the festival story
    zeige(null); setzeModus(null); titel(altTitel.replace(/ – DARLINGS Cookies$/, ""));
    var b = document.querySelector("#start:not([hidden]) button:not([hidden]), #menu:not([hidden]) button:not([hidden]), #ende:not([hidden]) button:not([hidden])");
    if (b) b.focus({ preventScroll: true }); else alt.focus({ preventScroll: true });
  }
  /* buttons in the festival story's windows that lead back here */
  [["start", ".spiel__actions"], ["menu", null], ["ende", ".spiel__actions"]].forEach(function (x) {
    var l = $(x[0]); if (!l) return;
    var wo = x[1] ? l.querySelector(x[1]) : l.querySelector(".spiel__panel");
    if (!wo) return;
    var b = el("button", "btn btn--plain ab-zumhub", "Zu Sweethearts Abenteuern"); b.type = "button";
    b.addEventListener("click", function (e) { e.stopPropagation(); zeigeHub(); });
    wo.appendChild(b);
  });

  /* the start card of an adventure */
  function zeigeKarte(a) {
    var p = P.karte; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Kapitel " + a.nr + " · " + a.thema));
    p.appendChild(el("h2", "", a.titel));
    var bildD = el("div", "ab-kartebild"); bildD.style.backgroundImage = "url(../images/" + a.bild + ")"; p.appendChild(bildD);
    p.appendChild(el("p", "", a.text));
    p.appendChild(el("p", "sh__thema", a.frage + (a.dauer ? " · " + a.dauer : "")));
    var r = el("div", "spiel__actions");
    if (D.laufend && D.laufend.a === a.id) {
      r.appendChild(knopf("Weiterspielen", "btn--big", function () { starte(a, D.laufend); }));
      r.appendChild(knopf("Von vorn beginnen", "btn--plain", function () { starte(a, null); }));
    } else r.appendChild(knopf(D.gespielt[a.id] ? "Nochmals spielen" : "Los geht's", "btn--big", function () { starte(a, null); }));
    r.appendChild(knopf("Zurück", "btn--plain", zeigeHub));
    p.appendChild(r);
    zeige("karte");
  }

  /* =====================================================================
     Running an adventure
     ===================================================================== */
  var A = null;                  // the adventure that runs
  var R = null;                  // its state: { m, szene, neu: [values found this time], ort, licht, leute, sx, pose }
  var stack = [], wait = null, optionen = [], wahlIndex = 0, wahlStep = null, linie = null;
  var erk = null;                // exploring: { def, near }
  var spiel = null, spielDef = null, api = null;
  var held = {}, ziel = null, hinweisT = "", hinweisBis = 0;

  function starte(a, weiterAus) {
    A = a;
    R = { m: {}, szene: a.start, neu: [], ort: "", licht: "tag", leute: [], sx: 140, pose: null, dir: 1, musik: null };
    sicht = { k: 1, ty: 0 }; sichtZiel = { k: 1, ty: 0, frei: H }; lockerSeit = 0;
    if (weiterAus) { R.m = JSON.parse(JSON.stringify(weiterAus.m || {})); R.neu = (weiterAus.neu || []).slice(); R.szene = weiterAus.szene || a.start; }
    setzeModus("spiel"); titel("Sweetheart – " + a.titel);
    zeige(null);
    canvas.focus({ preventScroll: true });
    if (T.touch) { T.voll(stage, true); stage.classList.add("sh--voll"); }
    szene(R.szene);
  }
  function szene(name) {
    if (!A.szenen[name]) { fehler("Szene fehlt: " + name); return; }
    R.szene = name; erk = null; spiel = null;
    D.laufend = { a: A.id, szene: name, m: R.m, neu: R.neu }; speichern();
    stack = [{ steps: A.szenen[name], i: 0 }];
    weiter();
  }
  function val(v) { return typeof v === "function" ? v(R.m, D.merk) : v; }
  function weiter() {
    wait = null;
    var guard = 0;
    while (guard++ < 800) {
      var top = stack[stack.length - 1];
      if (!top) { leerlauf(); return; }
      if (top.i >= top.steps.length) {
        stack.pop();
        if (top.loop) stack.push({ steps: [top.loop], i: 0 });
        continue;
      }
      var s = top.steps[top.i++];
      if (s.t !== undefined && s.w !== undefined) { zeile(s); return; }
      if (s.wahl) {
        optionen = s.wahl.filter(function (o) { return !o.wenn || o.wenn(R.m, D.merk); });
        if (!optionen.length) continue;
        wahlStep = s; wahlIndex = 0; zeigeWahl(); return;
      }
      if (s.musik !== undefined) { R.musik = STIMMUNG[s.musik] ? s.musik : null; continue; }
      if (s.setze) { for (var k in s.setze) R.m[k] = s.setze[k]; continue; }
      if (s.merke) { for (var k2 in s.merke) D.merk[k2] = s.merke[k2]; speichern(); continue; }
      if (s.wenn && (s.dann || s.sonst)) { var br = s.wenn(R.m, D.merk) ? s.dann : s.sonst; if (br && br.length) stack.push({ steps: br, i: 0 }); continue; }
      if (s.ort !== undefined) { R.ort = s.ort; if (s.licht) R.licht = s.licht; continue; }
      if (s.licht) { R.licht = s.licht; continue; }
      if (s.leute) { R.leute = s.leute.map(function (x) { return copy(x); }); continue; }
      if (s.stelle) { stelle(s.stelle); continue; }
      if (s.weg) { R.leute = R.leute.filter(function (x) { return (x.id || x.wer) !== s.weg; }); continue; }
      if (s.sx !== undefined) { R.sx = s.sx; continue; }
      if (s.pose !== undefined) { R.pose = s.pose; continue; }
      if (s.szene) { szene(s.szene); return; }
      if (s.inneres) { zeigeInneres(s.inneres); return; }
      if (s.augen) { zeigeAugen(s.augen, 0); return; }
      if (s.erkunden) { startErkunden(s.erkunden); return; }
      if (s.spiel) { startSpiel(s.spiel); return; }
      if (s.wert) { zeigeWert(s); return; }
      if (s.tagebuch) { zeigeTagebuch(s.tagebuch); return; }
      if (s.ende) { zeigeEnde(); return; }
      if (typeof s.tun === "function") { s.tun(R.m, D.merk); continue; }
    }
    fehler("Endlosschleife in Szene " + R.szene);
  }
  function copy(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  function stelle(x) {
    var id = x.id || x.wer, found = false;
    R.leute.forEach(function (p) { if ((p.id || p.wer) === id) { for (var k in x) p[k] = x[k]; found = true; } });
    if (!found) R.leute.push(copy(x));
  }
  /* steps are over: if Sweetheart is exploring, he walks again; otherwise the scene forgot to lead on */
  function leerlauf() {
    dlg.hidden = true; linie = null;
    if (erk) { wait = "laufen"; touchTasten(); return; }
    fehler("Szene ohne Fortsetzung: " + R.szene);
  }
  function fehler(t) { if (window.console) window.console.error("Abenteuer: " + t); if (AUTO) bericht("AUTO FEHLER " + t); }

  /* ---------- the dialogue ---------- */
  var lastPortrait = null;
  function portrait(who, m, p) {
    lastPortrait = [who, m, p];
    var k = kopfC.getContext("2d"), img, cw;
    k.clearRect(0, 0, kopfC.width, kopfC.height);
    if (who === "sh") {
      img = bild("spiel/sh/" + (p || "spricht") + ".webp");
      if (ready(img)) { var s = Math.min(kopfC.width / img.naturalWidth, kopfC.height / img.naturalHeight); k.drawImage(img, (kopfC.width - img.naturalWidth * s) / 2, kopfC.height - img.naturalHeight * s, img.naturalWidth * s, img.naturalHeight * s); return; }
      else img.onload = again;
    } else if (BILDER[who]) {
      img = bild("spiel/sh/" + BILDER[who] + "-kopf.webp");
      if (ready(img)) { cw = img.naturalWidth / 4; var sc = Math.min(kopfC.width / cw, kopfC.height / img.naturalHeight); k.drawImage(img, Math.round((m || 0) * cw), 0, Math.floor(cw), img.naturalHeight, (kopfC.width - cw * sc) / 2, kopfC.height - img.naturalHeight * sc, cw * sc, img.naturalHeight * sc); return; }
      else img.onload = again;
    }
    k.fillStyle = FARBE[who] || "#E3A94E"; k.beginPath(); k.arc(120, 120, 86, 0, Math.PI * 2); k.fill();
  }
  function again() { if (lastPortrait && !dlg.hidden) portrait(lastPortrait[0], lastPortrait[1], lastPortrait[2]); }
  function zeile(s) {
    var erz = s.w === "*";
    wait = "zeile"; linie = s;
    dlg.hidden = false; dlg.classList.toggle("ist-erzaehler", erz);
    kopfC.hidden = erz; if (!erz) portrait(s.w, s.m, s.p);
    werP.textContent = erz ? "" : NAMEN[s.w] || s.w; werP.hidden = erz;
    textP.textContent = val(s.t);
    wahlD.innerHTML = ""; weiterB.hidden = false;
    touchTasten();
  }
  function zeigeWahl() {
    wait = "wahl"; linie = { w: "sh", p: "denkt" };
    dlg.hidden = false; dlg.classList.remove("ist-erzaehler");
    kopfC.hidden = false; portrait("sh", 0, "denkt");
    werP.hidden = false; werP.textContent = "Sweetheart";
    textP.textContent = val(wahlStep.frage) || "Was machst du?";
    weiterB.hidden = true;
    wahlD.innerHTML = "";
    wahlD.classList.toggle("ab-zwei", optionen.length >= 4 && stage.clientWidth >= 720);   // long lists in two columns: a lower box
    optionen.forEach(function (o, i) {
      var b = el("button", "sh__option", val(o.t)); b.type = "button"; b.tabIndex = -1;
      b.addEventListener("click", function (e) { e.stopPropagation(); wahlIndex = i; waehle(i); });
      wahlD.appendChild(b);
    });
    markiere(); touchTasten();
  }
  function markiere() {
    Array.prototype.forEach.call(wahlD.children, function (b, i) {
      b.classList.toggle("ist-gewaehlt", i === wahlIndex);
      if (i === wahlIndex && b.scrollIntoView) { try { b.scrollIntoView({ block: "nearest" }); } catch (err) {} }
    });
  }
  function waehle(i) {
    if (wait !== "wahl" || !optionen[i]) return;
    var o = optionen[i], entry = { steps: o.tun || [], i: 0 };
    klang("wahl");
    if (wahlStep.schleife && !o.raus) entry.loop = wahlStep;
    stack.push(entry);
    weiter();
  }
  function vor() { if (wait === "zeile") weiter(); else if (wait === "wahl") waehle(wahlIndex); }
  weiterB.addEventListener("click", function (e) { e.stopPropagation(); vor(); });
  dlg.addEventListener("pointerdown", function (e) { if (wait === "zeile" && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); vor(); } });

  /* ---------- «Was geht in Sweetheart vor?» ---------- */
  function zeigeInneres(d) {
    wait = "fenster"; dlg.hidden = true;
    var p = P.inneres; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Was geht in Sweetheart vor?"));
    p.appendChild(el("h2", "", val(d.frage)));
    p.appendChild(el("p", "ab-klein", "Öffne jeden Gedanken. Alle dürfen gleichzeitig da sein."));
    var wrap = el("div", "ab-gedanken"), offenZ = 0, weiterK;
    d.gedanken.forEach(function (g) {
      var b = el("button", "ab-gedanke"); b.type = "button"; b.style.setProperty("--farbe", g.farbe || "#D97B8A");
      b.appendChild(el("span", "ab-gedanke__name", g.name));
      var t = el("span", "ab-gedanke__text", "«" + val(g.t) + "»"); t.hidden = true; b.appendChild(t);
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!t.hidden) return;
        t.hidden = false; b.classList.add("ist-offen"); b.setAttribute("aria-expanded", "true"); offenZ++;
        if (offenZ === d.gedanken.length) { schluss.hidden = false; weiterK.hidden = false; weiterK.focus({ preventScroll: true }); }
      });
      wrap.appendChild(b);
    });
    p.appendChild(wrap);
    var schluss = el("p", "ab-schluss", val(d.schluss) || "Gefühle sind nicht falsch. Wichtig ist, was Sweetheart jetzt damit macht."); schluss.hidden = true; p.appendChild(schluss);
    weiterK = knopf("Weiter", "btn--big", function () { zeige(null); canvas.focus({ preventScroll: true }); weiter(); });
    weiterK.hidden = true; p.appendChild(weiterK);
    zeige("inneres");
  }

  /* ---------- «Mit anderen Augen» ---------- */
  function zeigeAugen(d, i) {
    wait = "fenster"; dlg.hidden = true;
    var p = P.augen; p.innerHTML = "";
    var s = [d.seiten[i][0], val(d.seiten[i][1]), val(d.seiten[i][2])];
    p.appendChild(el("p", "sh__ober", "Mit anderen Augen · " + (i + 1) + " von " + d.seiten.length));
    if (i === 0 && d.titel) p.appendChild(el("p", "ab-klein", val(d.titel)));
    var c = el("canvas", "ab-augenkopf"); c.width = 240; c.height = 240; p.appendChild(c);
    var k = c.getContext("2d");
    function malen() {
      k.clearRect(0, 0, 240, 240);
      var img = s[0] === "sh" ? bild("spiel/sh/" + (s[1] || "denkt") + ".webp") : bild("spiel/sh/" + BILDER[s[0]] + "-kopf.webp");
      if (!ready(img)) { img.onload = malen; return; }
      var cw = s[0] === "sh" ? img.naturalWidth : img.naturalWidth / 4, sc = Math.min(240 / cw, 240 / img.naturalHeight);
      k.drawImage(img, s[0] === "sh" ? 0 : Math.round((s[1] || 0) * cw), 0, Math.floor(cw), img.naturalHeight, (240 - cw * sc) / 2, 240 - img.naturalHeight * sc, cw * sc, img.naturalHeight * sc);
    }
    malen();
    p.appendChild(el("h2", "", NAMEN[s[0]] + (s[0] === "sh" ? "s Gedanken" : "s Gedanken")));
    p.appendChild(el("p", "ab-gedankenblase", "«" + val(s[2]) + "»"));
    var last = i === d.seiten.length - 1;
    if (last) p.appendChild(el("p", "ab-schluss", val(d.schluss) || "Verstehen, warum jemand etwas getan hat, heisst nicht, dass alles in Ordnung war."));
    p.appendChild(knopf(last ? "Weiter" : "Nächste Gedanken", "btn--big", function () {
      if (last) { zeige(null); canvas.focus({ preventScroll: true }); weiter(); } else zeigeAugen(d, i + 1);
    }));
    zeige("augen");
  }

  /* ---------- a value for the Herzenskompass ---------- */
  function zeigeWert(s) {
    var w = WERT[s.wert];
    if (!w) { weiter(); return; }
    var list = D.werte[w.id] || (D.werte[w.id] = []), warum = val(s.warum) || "";
    var schon = list.some(function (x) { return x.a === A.id && x.t === warum; });
    if (!schon) list.push({ a: A.id, t: warum });
    var erstes = list.length === 1 && !schon;
    if (R.neu.indexOf(w.id) === -1) R.neu.push(w.id);
    speichern();
    wait = "fenster"; dlg.hidden = true; klang("wert");
    var p = P.wert; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", erstes ? "Neu im Herzenskompass" : "Herzenskompass"));
    var c = el("canvas", "ab-kompassklein"); c.width = 280; c.height = 280; p.appendChild(c);
    kompassMalen(c, w.id);
    var h = el("h2", "", w.name); h.style.color = w.farbe; p.appendChild(h);
    p.appendChild(el("p", "sh__satz", w.satz));
    var box = el("div", "sh__entdeckt");
    box.appendChild(el("h3", "", "Was Sweetheart erlebt hat"));
    box.appendChild(el("p", "", warum));
    p.appendChild(box);
    p.appendChild(knopf("Weiter", "btn--big", function () { zeige(null); canvas.focus({ preventScroll: true }); weiter(); }));
    zeige("wert");
  }
  /* the compass: sixteen pieces around Sweetheart's heart */
  function kompassMalen(c, glow) {
    var k = c.getContext("2d"), w = c.width, cx = w / 2, cy = c.height / 2, r = w * 0.46, ri = w * 0.2;
    k.clearRect(0, 0, w, c.height);
    WERTE.forEach(function (v, i) {
      var a0 = -Math.PI / 2 + i * Math.PI * 2 / 16 - Math.PI / 16, a1 = a0 + Math.PI * 2 / 16, da = (D.werte[v.id] || []).length > 0;
      k.beginPath(); k.arc(cx, cy, r, a0, a1); k.arc(cx, cy, ri, a1, a0, true); k.closePath();
      k.fillStyle = da ? v.farbe : "#EFE3CF"; k.globalAlpha = glow && glow !== v.id && da ? 0.75 : 1; k.fill(); k.globalAlpha = 1;
      k.strokeStyle = INK; k.lineWidth = glow === v.id ? 5 : 2; k.stroke();
    });
    var herz = bild("spiel/sh/herz.webp");
    if (ready(herz)) { var s = ri * 1.9 / Math.max(herz.naturalWidth, herz.naturalHeight); k.drawImage(herz, cx - herz.naturalWidth * s / 2, cy - herz.naturalHeight * s / 2, herz.naturalWidth * s, herz.naturalHeight * s); }
    else { herz.onload = function () { kompassMalen(c, glow); }; k.fillStyle = "#E5483B"; k.beginPath(); k.arc(cx, cy, ri * 0.7, 0, Math.PI * 2); k.fill(); }
  }
  function zeigeKompass(zurueck) {
    var p = P.kompass; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Sweethearts Herzenskompass"));
    p.appendChild(el("h2", "", werteZahl() + " von 16 entdeckt"));
    p.appendChild(el("p", "ab-klein", "Ein Stück kommt hinein, wenn Sweetheart etwas erlebt und verstanden hat. Manchmal gerade dann, wenn er zuerst einen Fehler gemacht und ihn wiedergutgemacht hat. Es ist kein Zeugnis: Niemand ist «fertig»."));
    var c = el("canvas", "ab-kompassgross"); c.width = 360; c.height = 360; p.appendChild(c); kompassMalen(c, null);
    var liste = el("div", "ab-werteliste");
    WERTE.forEach(function (w) {
      var list = D.werte[w.id] || [], d = el("div", "ab-wert" + (list.length ? " ist-da" : ""));
      d.style.setProperty("--farbe", w.farbe);
      d.appendChild(el("h3", "", w.name));
      d.appendChild(el("p", "ab-klein", w.satz));
      if (!list.length) d.appendChild(el("p", "sh__leer", "Noch nicht entdeckt."));
      list.forEach(function (x) {
        var a = LISTE.filter(function (q) { return q.id === x.a; })[0];
        d.appendChild(el("p", "", (a ? a.titel + ": " : "") + x.t));
      });
      liste.appendChild(d);
    });
    p.appendChild(liste);
    p.appendChild(knopf("Schliessen", "btn--big", function () { if (zurueck === "hub") zeigeHub(); else zeige(null); }));
    zeige("kompass");
  }

  /* ---------- «Liebes Tagebuch …» ---------- */
  function zeigeTagebuch(d) {
    wait = "fenster"; dlg.hidden = true;
    var p = P.tagebuch; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Liebes Tagebuch …"));
    p.appendChild(el("h2", "", "Kapitel " + A.nr + " – " + A.titel));
    var text = val(d.text);
    p.appendChild(el("p", "ab-tagebuchtext", text));
    p.appendChild(el("h3", "", "Was hat Sweetheart heute entdeckt? Wähle eins oder zwei."));
    var wahl = [], wrap = el("div", "ab-entdeckungen"), schreib;
    d.auswahl.forEach(function (t) {
      var b = el("button", "ab-entdeckung", t); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var i = wahl.indexOf(t);
        if (i >= 0) wahl.splice(i, 1); else { if (wahl.length >= 2) return; wahl.push(t); }
        Array.prototype.forEach.call(wrap.children, function (n) { var on = wahl.indexOf(n.textContent) >= 0; n.classList.toggle("ist-gewaehlt", on); n.setAttribute("aria-pressed", on ? "true" : "false"); });
        schreib.hidden = !wahl.length;
      });
      wrap.appendChild(b);
    });
    p.appendChild(wrap);
    p.appendChild(el("p", "ab-klein", "Alle sind richtig. Du entscheidest, was du mitnimmst."));
    schreib = knopf("Ins Tagebuch schreiben", "btn--big", function () {
      D.tagebuch = D.tagebuch.filter(function (e) { return e.a !== A.id; });
      D.tagebuch.push({ a: A.id, nr: A.nr, titel: A.titel, text: text, ich: wahl.slice() });
      speichern(); zeige(null); canvas.focus({ preventScroll: true }); weiter();
    });
    schreib.hidden = true; p.appendChild(schreib);
    zeige("tagebuch");
  }
  function zeigeTagebuchBuch(zurueck) {
    var p = P.buch; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Sweethearts Tagebuch"));
    p.appendChild(el("h2", "", "Liebes Tagebuch …"));
    if (!D.tagebuch.length) p.appendChild(el("p", "sh__leer", "Noch leer. Nach jedem Abenteuer schreibt Sweetheart hier hinein, was er erlebt hat."));
    D.tagebuch.slice().sort(function (a, b) { return a.nr - b.nr; }).forEach(function (e) {
      var d = el("div", "ab-eintrag");
      d.appendChild(el("h3", "", "Kapitel " + e.nr + " – " + e.titel));
      d.appendChild(el("p", "ab-tagebuchtext", e.text));
      e.ich.forEach(function (t) { d.appendChild(el("p", "ab-ich", "♥ " + t)); });
      p.appendChild(d);
    });
    p.appendChild(knopf("Schliessen", "btn--big", function () { if (zurueck === "hub") zeigeHub(); else zeige(null); }));
    zeige("buch");
  }

  /* ---------- the end of an adventure ---------- */
  function zeigeEnde() {
    wait = "fenster"; dlg.hidden = true;
    D.gespielt[A.id] = (D.gespielt[A.id] || 0) + 1; D.laufend = null; speichern();
    var p = P.ende; p.innerHTML = "";
    var still = !R.neu.length;                         // a story that ended heavy: no cheering
    var img = el("img", "sh__endbild"); img.src = "../images/spiel/sh/" + (still ? "denkt" : "jubelt") + ".webp"; img.alt = ""; p.appendChild(img);
    p.appendChild(el("p", "sh__ober", "Kapitel " + A.nr + (still ? " · Ende dieser Geschichte" : " geschafft")));
    p.appendChild(el("h2", "", A.titel));
    if (still) p.appendChild(el("p", "ab-schluss", "Diese Geschichte ist noch nicht fertig erzählt. Sweetheart kann jederzeit zurückkommen und es anders machen."));
    if (R.neu.length) {
      var box = el("div", "sh__entdeckt");
      box.appendChild(el("h3", "", "In Sweethearts Herzenskompass"));
      box.appendChild(el("p", "", R.neu.map(function (id) { return WERT[id].name; }).join(" · ")));
      p.appendChild(box);
    }
    p.appendChild(el("p", "", "Wenn du nochmals spielst und anders entscheidest, erlebt Sweetheart eine andere Geschichte. Und manche Freunde erinnern sich in anderen Abenteuern daran."));
    var r = el("div", "spiel__actions");
    r.appendChild(knopf("Zu Sweethearts Abenteuern", "btn--big", zeigeHub));
    r.appendChild(knopf("Nochmals spielen", "btn--plain", function () { starte(A, null); }));
    p.appendChild(r);
    zeige("ende");
    if (AUTO) bericht("AUTO fertig");
  }
  function zeigePause() {
    var p = P.pause; p.innerHTML = "";
    p.appendChild(el("p", "sh__ober", "Kapitel " + A.nr));
    p.appendChild(el("h2", "", A.titel));
    if (erk && erk.def.ziel) p.appendChild(el("p", "sh__menuziel", val(erk.def.ziel)));
    var r = el("div", "spiel__actions ab-pausenknoepfe");
    r.appendChild(knopf("Weiterspielen", "btn--big", function () { zeige(null); canvas.focus({ preventScroll: true }); }));
    r.appendChild(knopf("Herzenskompass", "", function () { zeigeKompass("spiel"); }));
    r.appendChild(knopf("Tagebuch", "", function () { zeigeTagebuchBuch("spiel"); }));
    r.appendChild(knopf("Zu Sweethearts Abenteuern", "btn--plain", zeigeHub));
    r.appendChild(tonKnopf());
    p.appendChild(r);
    p.appendChild(el("p", "ab-klein", "Das Spiel merkt sich den Anfang dieser Szene."));
    zeige("pause");
  }

  /* ---------- exploring ---------- */
  function startErkunden(d) { erk = { def: d }; wait = "laufen"; dlg.hidden = true; touchTasten(); hinweis(val(d.ziel)); }
  function punkte() { return erk ? erk.def.punkte.filter(function (p) { return !p.wenn || p.wenn(R.m, D.merk); }) : []; }
  function nahePunkt() {
    var best = null, bd = 82;
    punkte().forEach(function (p) { var d = Math.abs(p.x - R.sx); if (d < bd) { bd = d; best = p; } });
    return best;
  }
  function benutze(p) {
    if (!p || !erk) return;
    R.m["_v_" + p.id] = (R.m["_v_" + p.id] || 0) + 1;
    R.dir = p.x >= R.sx ? 1 : -1;
    stack = [{ steps: (p.t || []).concat([{ tun: nachPunkt }]), i: 0 }];
    weiter();
  }
  /* after a spot: is exploring over? fertig() returns the steps (or a scene name) that carry on */
  function nachPunkt() {
    var f = erk && erk.def.fertig ? erk.def.fertig(R.m, D.merk) : null;
    if (f) { erk = null; stack.push({ steps: typeof f === "string" ? [{ szene: f }] : f, i: 0 }); }
  }

  /* ---------- challenges ---------- */
  function startSpiel(name) {
    spielDef = A.spiele && A.spiele[name];
    if (!spielDef) { fehler("Spiel fehlt: " + name); weiter(); return; }
    wait = "spiel"; dlg.hidden = true; erkPause = erk; erk = null;
    spiel = name;
    api = makeApi(name);
    if (spielDef.start) spielDef.start(api);
    touchTasten();
    if (AUTO && query("halt") !== "spiel" && spielDef.auto) setTimeout(function () { if (spiel === name) spielDef.auto(api); }, 600 / tempo());
  }
  var erkPause = null;
  function makeApi(name) {
    var o = {
      ctx: ctx, W: W, H: H, m: R.m, g: D.merk, INK: INK, team: {},
      box: box, text: text, bild: bild, ready: ready, figur: figur, sh: shFigur, kopf: kopfBild, raum: raum, rr: rr,
      hinweis: hinweis,
      fertig: function (result) {
        if (spiel !== name) return;
        R.m["spiel_" + name] = result === undefined ? true : result;
        klang("geschafft");
        spiel = null; spielDef = null; erk = erkPause; erkPause = null;
        canvas.focus({ preventScroll: true });
        weiter();
      }
    };
    return o;
  }

  /* =====================================================================
     Drawing
     ===================================================================== */
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function box(x, y, w, h, r, fill, line) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (line !== 0) { ctx.strokeStyle = INK; ctx.lineWidth = line || 3; ctx.stroke(); } }
  function text(t, x, y, size, colour, display, align) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colour || INK; ctx.fillText(t, x, y);
  }
  function raum(path, licht) {
    var img = path ? bild(path) : null;
    if (!ready(img)) { ctx.fillStyle = "#E6CDAA"; ctx.fillRect(0, 0, W, H); }
    else { var s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
    if (licht === "abend") { ctx.fillStyle = "rgba(120,50,40,0.18)"; ctx.fillRect(0, 0, W, H); }
    if (licht === "nacht") { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(20,20,60,0.55)"); g.addColorStop(1, "rgba(20,20,60,0.3)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  }
  function shadow(x, y, r) { ctx.fillStyle = "rgba(58,29,18,0.22)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
  function figur(wer, b, x, y, h, flip) {
    var img = bild("spiel/sh/" + BILDER[wer] + "-figur.webp");
    shadow(x, y + 2, h * 0.24);
    if (!ready(img)) { ctx.fillStyle = FARBE[wer]; ctx.beginPath(); ctx.arc(x, y - h * 0.55, h * 0.3, 0, Math.PI * 2); ctx.fill(); return; }
    var cw = img.naturalWidth / 4, w = h * cw / img.naturalHeight;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, Math.round((b || 0) * cw), 0, Math.floor(cw), img.naturalHeight, -w / 2, -h, w, h); ctx.restore();
  }
  function shFigur(pose, x, y, h, flip) {
    var img = bild("spiel/sh/" + pose + ".webp");
    shadow(x, y + 2, h * 0.26);
    if (!ready(img)) { ctx.fillStyle = FARBE.sh; ctx.beginPath(); ctx.arc(x, y - h * 0.5, h * 0.32, 0, Math.PI * 2); ctx.fill(); return; }
    var w = h * img.naturalWidth / img.naturalHeight;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  }
  function kopfBild(wer, m, x, y, h) {
    var img = bild("spiel/sh/" + BILDER[wer] + "-kopf.webp");
    if (!ready(img)) return;
    var cw = img.naturalWidth / 4, w = h * cw / img.naturalHeight;
    ctx.drawImage(img, Math.round((m || 0) * cw), 0, Math.floor(cw), img.naturalHeight, x - w / 2, y - h, w, h);
  }
  function einzelbild(src, x, y, h, flip) {
    var img = bild(src);
    if (!ready(img)) return;
    var w = h * img.naturalWidth / img.naturalHeight;
    shadow(x, y + 2, Math.min(w, h) * 0.3);
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  }
  function hinweis(t) { if (!t) return; hinweisT = t; hinweisBis = performance.now() + 4200; }
  /* for { leute: [{ id, x, male: fn(api, now, entry) }] }: something drawn by the adventure itself
     (a chalk drawing on a wall, a poster …), in the order of the list (so put it first to be behind) */
  function malApi() {
    return { ctx: ctx, W: W, H: H, INK: INK, m: R ? R.m : {}, g: D.merk, box: box, text: text, bild: bild, ready: ready,
      figur: figur, sh: shFigur, kopf: kopfBild, rr: rr, einzel: einzelbild };
  }
  function mark(x, y, now) {
    var b = Math.sin(now / 240) * 4;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + b, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(x, y + b, 12, 0, Math.PI * 2); ctx.fill();
    text("!", x, y + b + 1, 18, INK, true);
  }
  var BODEN = 556;
  function sprecher() { return linie && wait === "zeile" ? linie.w : null; }

  /* ---------- the words never hide the friends ----------
     The dialogue box lies over the picture (at the bottom on a computer, at the top on a
     touch screen held sideways). While it is open, the scene moves so that everyone is
     fully visible next to it: first it slides up a little (only sky and ceiling go out
     of view), and if that is not enough it also gets smaller, with a dim copy of the room
     at the sides. It follows the tallest box of a conversation and only relaxes when the
     box has been smaller for a while, so it does not jump with every line. */
  var sicht = { k: 1, ty: 0 }, sichtZiel = { k: 1, ty: 0, frei: H }, lockerSeit = 0;
  var PAN = 120;                                   // how far the room may slide up (picture pixels)
  function figurenOben() {
    var top = BODEN - 150;
    R.leute.forEach(function (p) {
      if (p.male || (!p.wer && !p.bild)) return;
      top = Math.min(top, (p.y || BODEN) - (p.h || (p.bild ? 220 : 180)));
    });
    return top;
  }
  function freiBereich() {                          // the part of the picture the box leaves free (picture pixels)
    if (dlg.hidden || spiel) return null;
    var cr = canvas.getBoundingClientRect(), dr = dlg.getBoundingClientRect();
    if (!cr.height || !dr.height) return null;
    var oben = (dr.top - cr.top) / cr.height * H, unten = (dr.bottom - cr.top) / cr.height * H;
    if (oben >= H - 2 || unten <= 2) return null;  // the box lies under or above the picture: nothing hidden
    if (oben > H * 0.25) return { vt: 0, vb: oben - 10 };
    return { vt: unten + 10, vb: H };
  }
  function berechneSicht(f) {
    if (!f) return { k: 1, ty: 0, frei: H };
    var yA = figurenOben() - 14, yB = BODEN + 16, k, ty;
    if (yA >= f.vt && yB <= f.vb) return { k: 1, ty: 0, frei: f.vb - f.vt };
    if (f.vt === 0) {                               // box below: slide up, then shrink around the top middle
      k = Math.min(1, (f.vb + PAN) / yB);
      ty = Math.max(-PAN, f.vb - yB * k);
      if (yA * k + ty < 4) { k = Math.min(k, (f.vb - 4) / (yB - yA)); ty = f.vb - yB * k; }
    } else {                                        // box above: slide down, shrink if needed
      k = Math.min(1, (H - f.vt) / (yB - yA));
      ty = Math.min(H - yB * k, f.vt - yA * k);
    }
    return { k: Math.max(0.42, k), ty: ty, frei: f.vb - f.vt };
  }
  function folgeSicht(now, dt) {
    var f = freiBereich(), z = berechneSicht(f);
    if (z.frei < sichtZiel.frei - 1 || !f) { sichtZiel = z; lockerSeit = 0; }  // a taller box (or none): follow at once
    else if (z.frei > sichtZiel.frei + 1) {         // a smaller box: wait a moment before relaxing
      if (!lockerSeit) lockerSeit = now;
      if (now - lockerSeit > 1800) { sichtZiel = z; lockerSeit = 0; }
    } else lockerSeit = 0;
    var a = Math.min(1, dt * (sichtZiel.k < sicht.k || sichtZiel.ty < sicht.ty ? 7 : 3.5));
    sicht.k += (sichtZiel.k - sicht.k) * a; sicht.ty += (sichtZiel.ty - sicht.ty) * a;
    if (Math.abs(sicht.k - sichtZiel.k) < 0.002) sicht.k = sichtZiel.k;
    if (Math.abs(sicht.ty - sichtZiel.ty) < 0.3) sicht.ty = sichtZiel.ty;
  }
  function render(now) {
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
    if (spiel && spielDef && spielDef.zeichne) {
      try { spielDef.zeichne(api, now); } catch (err) { fehler("Spiel " + spiel + ": " + err.message); }
    } else {
      var bewegt = sicht.k < 0.999 || Math.abs(sicht.ty) > 0.5;
      if (bewegt) {                                  // the dim room behind, then the scene moved and shrunk
        raum(R.ort, R.licht);
        ctx.fillStyle = "rgba(42, 20, 32, 0.55)"; ctx.fillRect(0, 0, W, H);
        ctx.setTransform(SC * sicht.k, 0, 0, SC * sicht.k, SC * W / 2 * (1 - sicht.k), SC * sicht.ty);
        if (sicht.k < 0.999) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 18 * SC; ctx.fillStyle = "#2A1420"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      }
      raum(R.ort, R.licht);
      var draws = [];
      R.leute.forEach(function (p) {
        draws.push({ x: p.x, f: function () {
          var bob = sprecher() === p.wer ? Math.abs(Math.sin(now / 180)) * 3 : Math.sin(now / 700 + p.x) * 1.2;
          if (p.male) { try { p.male(malApi(), now, p); } catch (err) { fehler("male: " + err.message); } }
          else if (p.bild) einzelbild(p.bild, p.x, (p.y || BODEN) - bob * 0.3, p.h || 220, p.flip);
          else if (p.wer) figur(p.wer, p.b || 0, p.x, (p.y || BODEN) - bob, p.h || 180, p.wer === "bb" ? false : p.flip);
        } });
      });
      var walk = !!held.left !== !!held.right && wait === "laufen";
      var pose = linie && wait === "zeile" && linie.w === "sh" ? (linie.p || "spricht") : wait === "wahl" ? "denkt" : R.pose || (walk ? "geht-seite" + (Math.floor(now / 170) % 2 ? "-2" : "") : wait === "zeile" ? "hoert-zu" : "steht");
      draws.push({ x: R.sx, f: function () {
        var bob = walk ? Math.abs(Math.sin(now / 170 * Math.PI)) * 4 : 0;
        shFigur(pose, R.sx, BODEN - bob, 150, pose.indexOf("geht-seite") === 0 ? R.dir < 0 : false);
      } });
      draws.forEach(function (d) { d.f(); });
      if (erk && wait === "laufen") {
        var near = nahePunkt();
        punkte().forEach(function (p) {
          if (!R.m["_v_" + p.id] || (p.neu && p.neu(R.m, D.merk))) mark(p.x, (p.markY || 330), now);
        });
        if (near) {                                  // the label sits above the heads, never on a face
          var label = (T.touch ? "Los: " : "Leertaste: ") + val(near.name);
          ctx.font = "700 17px Andika, Verdana, sans-serif";
          var lw = ctx.measureText(label).width + 26, lx = Math.max(lw / 2 + 8, Math.min(W - lw / 2 - 8, near.x));
          var ly = Math.max(64, Math.min((near.markY || 330) - 58, figurenOben() - 44));
          box(lx - lw / 2, ly, lw, 34, 14, "#FFF6E1", 3); text(label, lx, ly + 18, 17, INK);
        }
      }
      ctx.setTransform(SC, 0, 0, SC, 0, 0);
    }
    if (hinweisT && performance.now() < hinweisBis) {
      ctx.font = "700 16px Andika, Verdana, sans-serif";
      var words = hinweisT, hw = Math.min(W - 40, ctx.measureText(words).width + 32);
      ctx.globalAlpha = Math.min(1, (hinweisBis - performance.now()) / 500);
      box((W - hw) / 2, 16, hw, 36, 14, "#F2B632", 3); text(words, W / 2, 34, 16, INK);
      ctx.globalAlpha = 1;
    }
  }

  /* =====================================================================
     Music: gentle tunes made on the spot (Web Audio), one per mood
     ===================================================================== */
  /* A mood is four chords played as a quiet broken chord over a soft bass, in the
     family of the festival story's tune. The adventure sets it with { musik: "…" }
     (or musik: "…" in its definition as the default); windows set their own:
     inner voice, «Mit anderen Augen», compass and diary are «ruhig», the end is «fest». */
  var STIMMUNG = {
    froh: { takt: 0.36, typ: "triangle", bass: 0.075, mel: 0.03, muster: [0, 2, 1, 3, 2, 1, 3, 2],
      chords: [[261.63, 329.63, 392, 523.25], [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]] },
    ruhig: { takt: 0.62, typ: "sine", bass: 0.065, mel: 0.026, muster: [0, 2, 3, null, 2, null, 1, null],
      chords: [[174.61, 220, 261.63, 329.63], [233.08, 293.66, 349.23, 440], [196, 246.94, 293.66, 349.23], [174.61, 220, 261.63, 392]] },
    spannend: { takt: 0.46, typ: "sine", bass: 0.07, mel: 0.024, muster: [0, null, 3, null, 1, null, 2, 3], puls: true,
      chords: [[220, 261.63, 329.63, 493.88], [220, 246.94, 329.63, 440], [174.61, 220, 261.63, 329.63], [164.81, 207.65, 246.94, 329.63]] },
    traurig: { takt: 0.6, typ: "sine", bass: 0.065, mel: 0.025, muster: [0, 2, 1, 3, null, 2, 1, null],
      chords: [[146.83, 174.61, 220, 293.66], [116.54, 146.83, 174.61, 233.08], [174.61, 220, 261.63, 349.23], [130.81, 164.81, 196, 261.63]] },
    nacht: { takt: 0.64, typ: "sine", bass: 0.065, mel: 0.024, muster: [0, 2, 1, 3, 2, 1, 3, 2], funkeln: true,
      chords: [[220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [146.83, 174.61, 220, 293.66], [164.81, 207.65, 246.94, 329.63]] },
    fest: { takt: 0.28, typ: "triangle", bass: 0.08, mel: 0.032, muster: [0, 1, 2, 3, 2, 1, 2, 3], hupf: true,
      chords: [[196, 246.94, 293.66, 392], [261.63, 329.63, 392, 523.25], [293.66, 369.99, 440, 587.33], [196, 246.94, 293.66, 392]] }
  };
  AB.STIMMUNGEN = Object.keys(STIMMUNG);
  var ac = null, master = null, duck = null, stimmen = [], duckSoll = 1;
  var tonAn = D.ton !== false;
  function weckeTon() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor();
        master = ac.createGain(); master.gain.value = tonAn ? 0.5 : 0; master.connect(ac.destination);
        duck = ac.createGain(); duck.gain.value = 1; duck.connect(master);
      }
      if (ac.state !== "running" && ac.resume) ac.resume();
    } catch (err) { ac = null; }
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (n) { document.addEventListener(n, weckeTon, true); });
  function ton(f, at, len, typ, vol, out) {
    if (!ac || !(f > 0) || !isFinite(at) || !(len > 0) || !(vol > 0)) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = typ; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(out || duck); o.start(at); o.stop(at + len + 0.05);
  }
  function sollStimmung() {
    if (modus === "hub") return offen === "hub" || offen === "karte" || offen === "kompass" || offen === "buch" ? "ruhig" : null;
    if (modus !== "spiel" || !A || !R) return null;
    if (offen === "inneres" || offen === "augen" || offen === "tagebuch" || offen === "kompass" || offen === "buch" || offen === "pause") return "ruhig";
    if (offen === "wert") return "froh";
    if (offen === "ende") return R.neu.length ? "fest" : "ruhig";
    return R.musik || A.musik || (R.licht === "nacht" ? "nacht" : "froh");
  }
  function musikTakt() {
    if (!ac || ac.state !== "running") return;
    var t = ac.currentTime, soll = tonAn ? sollStimmung() : null;
    var jetzt = stimmen.filter(function (v) { return !v.ende; })[0];
    if ((jetzt ? jetzt.name : null) !== soll) {           // crossfade to the new mood
      if (jetzt) { jetzt.ende = t + 2.2; jetzt.g.gain.cancelScheduledValues(t); jetzt.g.gain.setValueAtTime(jetzt.g.gain.value, t); jetzt.g.gain.setTargetAtTime(0.0001, t, 0.55); }
      if (soll) {
        var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(1, t + 0.05, 0.7); g.connect(duck);
        stimmen.push({ name: soll, g: g, next: t + 0.15, step: 0, ende: 0 });
      }
    }
    stimmen = stimmen.filter(function (v) { if (v.ende && v.ende < t) { try { v.g.disconnect(); } catch (err) {} return false; } return true; });
    stimmen.forEach(function (v) { if (!v.ende || v.next < v.ende) spiele(v, t); });
    var leise = modus === "spiel" && (wait === "zeile" || wait === "wahl") && !offen ? 0.62 : 1;   // softer under the words
    if (leise !== duckSoll) { duckSoll = leise; duck.gain.setTargetAtTime(leise, t, 0.5); }
  }
  function spiele(v, t) {
    var S = STIMMUNG[v.name];
    if (v.next < t - 1) v.next = t + 0.05;
    while (v.next < t + 0.25) {
      var ch = S.chords[Math.floor(v.step / 8) % 4], n = v.step % 8, i = S.muster[n];
      if (n === 0) ton(ch[0] / 2, v.next, S.takt * 7, "sine", S.bass, v.g);
      if (S.hupf && n === 4) ton(ch[2] / 2, v.next, S.takt * 2.5, "sine", S.bass * 0.7, v.g);
      if (S.puls && n % 2 === 0) ton(ch[0] / 4, v.next, S.takt * 1.2, "sine", S.bass * 0.55, v.g);
      if (i !== null && i !== undefined) ton(ch[i], v.next, S.takt * 2.4, S.typ, S.mel, v.g);
      if (S.funkeln && n === 5 && Math.floor(v.step / 8) % 2 === 0) ton(ch[3] * 2, v.next, 1.8, "sine", S.mel * 0.55, v.g);
      v.next += S.takt; v.step++;
    }
  }
  /* small signals: a choice, a solved challenge, a new value in the compass */
  function klang(art) {
    if (!ac || ac.state !== "running" || !tonAn) return;
    var t = ac.currentTime + 0.02;
    try {
      if (art === "wahl") { ton(523.25, t, 0.12, "triangle", 0.05, master); ton(659.25, t + 0.07, 0.16, "triangle", 0.05, master); }
      else if (art === "geschafft") [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { ton(f, t + i * 0.11, 0.5, "triangle", 0.07, master); });
      else if (art === "wert") [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { ton(f, t + i * 0.13, 0.7, "sine", 0.07, master); });
    } catch (err) {}
  }
  function setzeTon(an) {
    tonAn = an; D.ton = an; speichern();
    if (master) master.gain.setTargetAtTime(an ? 0.5 : 0, ac.currentTime, 0.15);
    tonText();
  }
  var tonB = el("button", "sh__hud ab-ton"); tonB.type = "button"; tonB.tabIndex = -1; tonB.hidden = true;
  tonB.addEventListener("click", function (e) { e.stopPropagation(); weckeTon(); setzeTon(!tonAn); canvas.focus({ preventScroll: true }); });
  stage.appendChild(tonB);
  function tonText() { tonB.textContent = tonAn ? "♪ Ton: an" : "♪ Ton: aus"; Array.prototype.forEach.call(document.querySelectorAll(".ab-tontext"), function (b) { b.textContent = tonAn ? "Ton: an" : "Ton: aus"; }); }
  tonText();
  AB.musikStand = function () {                    // for testing: what is playing
    var v = stimmen.filter(function (x) { return !x.ende; })[0];
    return { an: tonAn, audio: ac ? ac.state : "keins", stimmung: v ? v.name : null, soll: sollStimmung(), leise: duckSoll };
  };
  function tonKnopf() { var b = knopf(tonAn ? "Ton: an" : "Ton: aus", "btn--plain ab-tontext", function () { weckeTon(); setzeTon(!tonAn); }); return b; }

  /* =====================================================================
     The loop and the keys
     ===================================================================== */
  var last = 0;
  function tick(now) {
    window.requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    try { musikTakt(); } catch (err4) {}
    if (modus !== "spiel" || !A) return;
    if (wait === "laufen" && !offen) {
      var dx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (ziel !== null) { var d = ziel.x - R.sx; dx = Math.abs(d) < 6 ? 0 : d > 0 ? 1 : -1; if (!dx) { var then = ziel.then; ziel = null; if (then) then(); } }
      if (dx) { R.dir = dx; R.sx = Math.max(40, Math.min(760, R.sx + dx * 260 * dt)); }
    }
    if (AUTO) { try { bot(now); } catch (err) { fehler(err.message); } }
    try { folgeSicht(now, dt); } catch (err3) {}
    try { render(now); } catch (err2) { if (window.console) window.console.error(err2); }
  }
  window.requestAnimationFrame(tick);

  var KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  function isSpace(e) { return e.key === " " || e.key === "Spacebar" || e.code === "Space"; }
  window.addEventListener("keydown", function (e) {
    if (!modus || e.metaKey || e.ctrlKey || e.altKey) return;
    var arrow = KEYS[String(e.key)];
    if (!arrow && !isSpace(e)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (offen) {
      var list = knoepfe(), at = list.indexOf(document.activeElement);
      if (isSpace(e)) { if (!e.repeat && list.length) (at >= 0 ? list[at] : list[0]).click(); return; }
      if (!list.length) return;
      at = at < 0 ? 0 : (at + (arrow === "right" || arrow === "down" ? 1 : list.length - 1)) % list.length;
      list[at].focus();
      return;
    }
    if (modus !== "spiel") return;
    if (spiel && spielDef) { if (spielDef.taste && !(e.repeat && isSpace(e))) spielDef.taste(api, isSpace(e) ? "space" : arrow); return; }
    if (wait === "zeile") { if (isSpace(e) && !e.repeat) vor(); return; }
    if (wait === "wahl") {
      if (isSpace(e)) { if (!e.repeat) vor(); }
      else if (arrow === "up" || arrow === "down") { wahlIndex = (wahlIndex + (arrow === "down" ? 1 : optionen.length - 1)) % optionen.length; markiere(); }
      return;
    }
    if (wait === "laufen") {
      if (arrow) { held[arrow] = true; ziel = null; return; }
      if (e.repeat) return;
      var p = nahePunkt();
      if (p) benutze(p); else zeigePause();
    }
  }, true);
  window.addEventListener("keyup", function (e) {
    if (!modus) return;
    var arrow = KEYS[String(e.key)];
    if (arrow) held[arrow] = false;
    if (arrow || isSpace(e)) { e.stopImmediatePropagation(); if (isSpace(e)) e.preventDefault(); }
  }, true);
  window.addEventListener("blur", function () { held = {}; });
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (modus !== "spiel" || offen) return;
    var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (spiel && spielDef) { if (spielDef.tippen) spielDef.tippen(api, x, y); return; }
    if (wait === "zeile") { vor(); return; }
    if (wait === "laufen") {
      var hit = null, bd = 70;
      punkte().forEach(function (p) { var d = Math.abs(p.x - x); if (d < bd) { bd = d; hit = p; } });
      if (hit) ziel = { x: hit.x - (hit.x > R.sx ? 50 : -50), then: function () { benutze(hit); } };
      else ziel = { x: x };
    }
  });
  function touchTasten() {
    if (!T.touch || modus !== "spiel" || offen) return;
    if (spiel && spielDef) T.zeige({ pfeile: spielDef.pfeile || "alle", leer: true });
    else if (wait === "laufen") T.zeige({ pfeile: "lr", leer: true });
    else if (wait === "wahl") T.zeige({ pfeile: "ud", leer: true });
    else T.zeige({ pfeile: false, leer: true });
  }

  /* =====================================================================
     ?abauto=1: an adventure plays by itself (for testing)
     ===================================================================== */
  function tempo() { return Math.max(1, Math.min(10, Number(query("tempo")) || 6)); }
  var botWait = 0, botLog = [], botDone = false, wahlNr = 0, zeilenZahl = 0;
  var HALT = query("halt"), PFAD = query("pfad") || "0";
  function bericht(kopf) {
    if (botDone) return; botDone = true;
    var werte = Object.keys(D.werte).filter(function (k) { return D.werte[k].length; });
    var o = el("pre"); o.id = "auto-bericht";
    o.textContent = kopf + " | " + (A ? A.id : "") + " | Szene " + (R ? R.szene : "") + " | Werte: " + werte.join(",") + " | merk: " + JSON.stringify(D.merk) + "\n" + botLog.join("\n");
    document.body.appendChild(o); document.title = kopf;
  }
  function bot(now) {
    if (botDone || now < botWait) return;
    botWait = now + 380 / tempo();
    if (HALT && ((HALT === "wahl" && wait === "wahl") || (HALT === "inneres" && offen === "inneres") || (HALT === "augen" && offen === "augen") ||
        (HALT === "spiel" && spiel) || (HALT === "erkunden" && wait === "laufen") ||
        (HALT === "zeile" && wait === "zeile" && linie && linie.w !== "*" && R.leute.length && ++zeilenZahl > Number(query("nr") || 1)) || (HALT === "tagebuch" && offen === "tagebuch") || (HALT === "wert" && offen === "wert"))) { botDone = true; return; }
    if (offen === "inneres") { Array.prototype.forEach.call(P.inneres.querySelectorAll(".ab-gedanke"), function (b) { b.click(); }); knoepfe().slice(-1)[0].click(); return; }
    if (offen === "tagebuch") { P.tagebuch.querySelector(".ab-entdeckung").click(); knoepfe().slice(-1)[0].click(); return; }
    if (offen === "ende") { return; }
    if (offen) { var k = knoepfe(); if (k.length) k[0].click(); return; }
    if (spiel) return;
    if (wait === "zeile") { vor(); return; }
    if (wait === "wahl") {
      var plan = (A.auto && A.auto[PFAD]) || [], want = plan.length ? plan[wahlNr % plan.length] : Number(PFAD);
      var i = Math.min(optionen.length - 1, want);
      botLog.push("  > " + val(optionen[i].t)); wahlNr++;
      wahlIndex = i; waehle(i); return;
    }
    if (wait === "laufen") {
      var offenP = punkte().filter(function (p) { return !R.m["_v_" + p.id]; });
      var p = offenP[0] || punkte()[0];
      if (!p) { fehler("nichts zu erkunden"); return; }
      botLog.push("erkunden: " + p.id); R.sx = p.x - 30; benutze(p);
    }
  }

  /* =====================================================================
     Start
     ===================================================================== */
  AB.hub = zeigeHub;
  document.addEventListener("DOMContentLoaded", function () {
    var direkt = query("abenteuer"), z = query("zeige");
    var a = LISTE.filter(function (q) { return q.id === direkt; })[0];
    if (AUTO) D = leer();
    if (a) { starte(a, query("szene") ? { szene: query("szene"), m: {} } : null); return; }
    if (query("auto") || query("kapitel") !== "" || query("ort") || query("weiter")) return;   // test links of the festival story
    zeigeHub();
    if (z === "kompass") zeigeKompass("hub");
    if (z === "tagebuch") zeigeTagebuchBuch("hub");
  });
})();
