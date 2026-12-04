/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: the screens

   Start, career (chapters and levels), what the others say, free play
   (with record ghost, duel and duet), results, records and settings.
   In every screen the arrow keys walk through the buttons and the space
   bar presses one; tapping works too.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.ChurroSpiel, M = window.ChurroMusik, save = C.save;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

  var LAYERS = ["start", "karriere", "szene", "songs", "duell", "hilfe", "einstellungen", "rekorde", "pause", "ergebnis", "studio", "studio-wahl", "studio-liste", "tanzbuch"];
  var FILL = {};
  var pickSong = 0, modus = "frei", kapitel = 0, last = null;   // last: what was played last (for «Nochmals»)

  function showLayer(name) {
    LAYERS.forEach(function (id) { var e = $(id); if (e) e.hidden = id !== name; });
    if (name && FILL[name]) FILL[name]();
    if (name) {
      var layer = $(name), first = name === "ergebnis" ? $("erg-titel") : layer.querySelector("[data-haupt]:not([hidden])") || menuItems(layer)[0];
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
    }
  }
  function openLayer() { for (var i = 0; i < LAYERS.length; i++) { var e = $(LAYERS[i]); if (e && !e.hidden) return e; } return null; }
  function menuItems(layer) {
    return Array.prototype.filter.call(layer.querySelectorAll("button, a.btn"), function (b) { return !b.disabled && !b.hidden && b.getClientRects().length > 0; });
  }
  function stars(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function seconds(song) { var d = Math.round(M.build(song).duration); return Math.floor(d / 60) + ":" + ("0" + (d % 60)).slice(-2); }

  /* ---------- career ---------- */
  FILL.karriere = function () {
    var K = C.KAPITEL[kapitel], levels = C.LEVEL.filter(function (l) { return l.kap === K.nr; });
    $("kar-nr").textContent = "KAPITEL " + K.nr + " VON " + C.KAPITEL.length;
    $("kar-titel").textContent = K.titel;
    $("kar-ort").textContent = K.ort;
    $("kar-text").textContent = K.text;
    var B = window.ChurroTanz.BUEHNEN[K.buehne];
    $("kar-kopf").style.backgroundImage = B && B.bild ? "linear-gradient(90deg, rgba(255,246,225,0.96) 45%, rgba(255,246,225,0.55)), url(../images/" + B.bild + ")" : "";
    Array.prototype.forEach.call(document.querySelectorAll("[data-kstufe]"), function (b) {
      var on = Number(b.getAttribute("data-kstufe")) === save.stufe; b.classList.toggle("is-an", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var box = $("kar-level"); box.innerHTML = "";
    levels.forEach(function (l) {
      var open = C.levelOpen(l.nr), best = save.kar[l.id], b = el("button", "kar__karte" + (open ? "" : " is-zu") + (best ? " is-da" : ""));
      b.type = "button"; b.setAttribute("data-level", l.id); if (!open) b.disabled = true;
      b.appendChild(el("span", "kar__nr", l.id));
      b.appendChild(el("span", "kar__name", open ? l.titel : "???"));
      var info = open ? (l.medley ? "Medley" : "«" + C.SONG[l.song].title + "»") + (l.partner ? " · mit " + (l.partner === "alle" ? "allen" : C.LEUTE[l.partner].name) : "") : "Spiel zuerst das Level davor.";
      b.appendChild(el("span", "kar__info", info));
      if (open && l.neu) b.appendChild(el("span", "kar__neu", "Neu: " + l.neu.titel));
      b.appendChild(el("span", "kar__sterne", best ? stars(best.stars) : open ? "☆☆☆☆☆" : ""));
      box.appendChild(b);
    });
    $("kar-vorher").disabled = kapitel === 0;
    var nextOpen = kapitel < C.KAPITEL.length - 1 && (C.ALLE || C.levelOpen(C.LEVEL.filter(function (l) { return l.kap === kapitel + 2; })[0].nr));
    $("kar-nachher").disabled = !nextOpen;
  };
  function openChapterOf(levelId) { kapitel = C.LVL[levelId] ? C.LVL[levelId].kap - 1 : 0; }

  /* what is said before and after: lines one by one, «Weiter» with the space bar */
  var szene = null;
  function kopfStil(e, who, mood) {
    var p = C.LEUTE[who] || {};
    e.className = "szene__kopf szene__kopf--" + who;
    if (who === "sh") { e.style.backgroundImage = "url(../images/spiel/sh/" + p.posen[mood || 0] + ".webp)"; e.style.backgroundSize = "contain"; e.style.backgroundPosition = "center bottom"; }
    else if (p.kopf) { e.style.backgroundImage = "url(../images/spiel/sh/" + p.kopf + "-kopf.webp)"; e.style.backgroundSize = "400% 100%"; e.style.backgroundPosition = ((mood || 0) * 100 / 3) + "% 0"; }
    else e.style.backgroundImage = "";
  }
  function zeigeSzene(lines, neu, done) {
    szene = { lines: lines.slice(), neu: neu, done: done, i: 0 };
    showLayer("szene");
    zeile();
  }
  function zeile() {
    var s = szene, line = s.lines[s.i];
    $("szene-neu").hidden = true; document.querySelector(".szene__zeile").hidden = false;
    if (!line && s.neu) {
      $("szene-neu").hidden = false; document.querySelector(".szene__zeile").hidden = true; $("szene-neu-titel").textContent = s.neu.titel; $("szene-neu-text").textContent = s.neu.text;
      $("szene-kopf").style.backgroundImage = ""; $("szene-name").textContent = ""; $("szene-text").textContent = "";
      $("szene-weiter").textContent = "Los geht's!"; s.neuShown = true; return;
    }
    if (!line) { var d = s.done; szene = null; d(); return; }
    kopfStil($("szene-kopf"), line[0], line[1]);
    $("szene-name").textContent = line[0] === "erz" ? "" : C.LEUTE[line[0]].name;
    $("szene-text").textContent = line[0] === "erz" ? line[2] : "«" + line[2] + "»";
    $("szene-text").classList.toggle("is-erz", line[0] === "erz");
    $("szene-weiter").textContent = s.i === s.lines.length - 1 && !s.neu ? "Los geht's!" : "Weiter";
  }
  function szeneWeiter() {
    if (!szene) return;
    if (szene.neuShown) { var d = szene.done; szene = null; d(); return; }
    szene.i++; zeile();
  }

  function playLevel(l, ohneSzene) {
    var go = function () { last = { modus: "karriere", level: l }; C.start({ song: C.levelSong(l), diff: save.stufe, modus: "karriere", level: l }); };
    if (ohneSzene || C.query("szene") === "0") go();
    else zeigeSzene(l.vorher || [], l.neu && !save.kar[l.id] ? l.neu : l.neu, go);
  }
  function playZugabe(l) { last = { modus: "zugabe", level: l }; C.start({ song: C.zugabeSong(l), diff: save.stufe, modus: "zugabe", level: l }); }

  /* ---------- free play ---------- */
  var MODUS_TEXT = { frei: "Einfach tanzen und Punkte sammeln.", geist: "Der Rekord-Geist zeigt, ob du gerade vor oder hinter deinem Rekord bist.",
    duell: "Zwei Kinder, ein Gerät: Spieler 1 tanzt den Song, dann Spieler 2. Wer hat mehr Punkte?",
    duett: "Zu zweit zusammen tanzen: Spieler 1 drückt 1 und 2, Spieler 2 drückt 3 und 4. Ihr sammelt gemeinsam." };
  FILL.songs = function () {
    var list = $("song-liste"); list.innerHTML = "";
    Array.prototype.forEach.call(document.querySelectorAll("[data-stufe]"), function (b) { var on = Number(b.getAttribute("data-stufe")) === save.stufe; b.classList.toggle("is-an", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-modus]"), function (b) { var on = b.getAttribute("data-modus") === modus; b.classList.toggle("is-an", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    $("modus-text").textContent = MODUS_TEXT[modus];
    if (!C.songOpen(C.SONGS[pickSong])) pickSong = 0;
    C.ALBEN.forEach(function (a) {
      var songs = C.SONGS.filter(function (s) { return s.album === a.id; });
      var h = el("p", "songs__album", a.name); h.setAttribute("lang", "en"); list.appendChild(h);
      songs.forEach(function (s) {
        var i = C.SONGS.indexOf(s), open = C.songOpen(s), best = save.best[s.id + "-" + save.stufe], b = el("button", "songkarte" + (i === pickSong ? " is-an" : "") + (open ? "" : " is-zu"));
        b.type = "button"; b.setAttribute("data-song", String(i)); b.setAttribute("aria-pressed", i === pickSong ? "true" : "false");
        if (!open) b.disabled = true;
        b.appendChild(el("span", "songkarte__nr", open ? String(i + 1) : "?"));
        b.appendChild(el("span", "songkarte__titel", open ? s.title : "Noch geheim"));
        b.appendChild(el("span", "songkarte__stil", open ? s.style + " · " + s.bpm + " BPM · " + seconds(s) + " Min." : "Kommt in der Karriere dazu."));
        b.appendChild(el("span", "songkarte__best", open ? (best ? stars(best.stars) + "  Rekord: " + best.score.toLocaleString("de-CH") : "☆☆☆☆☆  noch kein Rekord") : ""));
        list.appendChild(b);
      });
    });
    $("song-start").textContent = "«" + C.SONGS[pickSong].title + "» " + (modus === "duell" ? "im Duell" : modus === "duett" ? "im Duett" : "spielen");
  };
  /* ?mini=1: «Bühne frei!», the simple mini game from the cookie card: four songs, two levels,
     alone. No career, Tanzbuch, studio, duel or duet (they are in the big game in DARLINGS World). */
  var MINI_SONGS = ["erste", "swing", "chacha", "serenade"];
  if (C.MINI) FILL.songs = function () {
    var list = $("song-liste"); list.innerHTML = "";
    Array.prototype.forEach.call(document.querySelectorAll("[data-stufe]"), function (b) { var on = Number(b.getAttribute("data-stufe")) === save.stufe; b.classList.toggle("is-an", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    if (MINI_SONGS.indexOf(C.SONGS[pickSong].id) === -1) pickSong = C.SONGS.indexOf(C.SONG[MINI_SONGS[0]]);
    MINI_SONGS.forEach(function (id, n) {
      var s = C.SONG[id], i = C.SONGS.indexOf(s), best = save.best[s.id + "-" + save.stufe], b = el("button", "songkarte" + (i === pickSong ? " is-an" : ""));
      b.type = "button"; b.setAttribute("data-song", String(i)); b.setAttribute("aria-pressed", i === pickSong ? "true" : "false");
      b.appendChild(el("span", "songkarte__nr", String(n + 1)));
      b.appendChild(el("span", "songkarte__titel", s.title));
      b.appendChild(el("span", "songkarte__stil", s.style + " · " + s.level + " · " + seconds(s) + " Min."));
      b.appendChild(el("span", "songkarte__best", best ? stars(best.stars) + "  Rekord: " + best.score.toLocaleString("de-CH") : "☆☆☆☆☆  noch kein Rekord"));
      list.appendChild(b);
    });
    $("song-start").textContent = "«" + C.SONGS[pickSong].title + "» spielen";
  };
  function miniNext() {
    var n = MINI_SONGS.indexOf(C.SONGS[pickSong].id);
    return n >= 0 && n + 1 < MINI_SONGS.length ? C.SONGS.indexOf(C.SONG[MINI_SONGS[n + 1]]) : -1;
  }
  function miniSetup() {
    modus = "frei"; pickSong = C.SONGS.indexOf(C.SONG[MINI_SONGS[0]]);
    document.title = "Charming Churro – Bühne frei! – DARLINGS Cookies";
    var h1 = document.querySelector(".spiel__title"); if (h1) h1.textContent = "Charming Churro – Bühne frei!";
    var back = document.querySelector(".spiel__back"); if (back) { back.href = "../index.html#cookies"; back.textContent = "Zurück zu den Cookies"; }
    var st = $("start"), h2 = st.querySelector("h2");
    h2.textContent = "BÜHNE FREI!"; h2.removeAttribute("lang");
    st.querySelector(".churro__startText > p:not(.churro__ober):not(.churro__kurz)").textContent =
      "«Die Bühne gehört dir, Darling! Such dir einen von vier Songs aus und tanz mit mir. Es muss nicht perfekt sein, Hauptsache, wir haben Spass!»";
    Array.prototype.forEach.call(st.querySelectorAll(".churro__knoepfe .btn"), function (b) {
      var z = b.getAttribute("data-zeige");
      b.hidden = !(z === "songs" || z === "hilfe" || b.id === "probe");
      if (z === "songs") { b.textContent = "Spielen"; b.className = "btn btn--big"; b.setAttribute("data-haupt", ""); }
    });
    var songs = $("songs");
    songs.querySelector("h2").textContent = "Such dir einen Song aus";
    var vier = songs.querySelector(".churro__stufen--vier"); if (vier) vier.hidden = true;
    $("modus-text").hidden = true;
    var schwer = songs.querySelector("[data-stufe='2']"); if (schwer) schwer.hidden = true;
    Array.prototype.forEach.call(songs.querySelectorAll(".churro__klein"), function (p) { if (p.id !== "modus-text") p.textContent = "Wählst du einen Song, wird er kurz angespielt."; });
    var probe2 = $("probe-2"); if (probe2) probe2.removeAttribute("data-haupt");
    // the end screen: back to the cookies, and a hint at the big game
    var knoepfe = $("ergebnis").querySelector(".churro__knoepfe");
    var heim = document.createElement("a"); heim.className = "btn btn--plain"; heim.href = "../index.html#cookies"; heim.textContent = "Zurück zu den Cookies";
    knoepfe.appendChild(heim);
    var welt = document.createElement("p"); welt.className = "churro__klein churro__welt";
    welt.innerHTML = "Mehr Abenteuer mit Charming Churro gibt es in der <a href=\"../welt.html\">DARLINGS World</a>.";
    knoepfe.parentNode.appendChild(welt);
  }

  function preview(s) {
    M.unlockAudio();
    var a = M.ctx();
    if (!a || a.state !== "running") return;
    M.newBus();
    try {
      var built = M.build(s), b0 = built.bars[0], start = a.currentTime + 0.08 - b0.beats * b0.spb, stop = b0.beats * b0.spb + 10;
      built.events.forEach(function (e) { if (e.t >= b0.beats * b0.spb && e.t < stop) M.playEvent(e, start + e.t); });
    } catch (err) {}
  }
  function playFree() {
    var s = C.SONGS[pickSong];
    if (modus === "geist" && !save.geist[s.id + "-" + save.stufe]) { $("modus-text").textContent = "Für diesen Song gibt es noch keinen Rekord. Tanz ihn zuerst einmal allein!"; return; }
    if (modus === "duell") { duellStart({ song: C.freiSong(s), diff: save.stufe, titel: "«" + s.title + "»" }); return; }
    last = { modus: modus, song: s };
    C.start({ song: C.freiSong(s), diff: save.stufe, modus: modus });
  }

  /* ---------- the duel: player 1, then player 2 ---------- */
  var duell = null;
  function duellStart(d) {
    duell = { song: d.song, diff: d.diff, titel: d.titel, notes: d.notes, endAt: d.endAt, choreo: d.choreo, p: 1, res: [] };
    duellZeige();
  }
  function duellZeige() {
    var d = duell, list = $("duell-liste"); list.innerHTML = "";
    $("duell-ende").textContent = "Zurück";
    if (d.p <= 2) {
      $("duell-titel").textContent = "Spieler " + d.p + " ist dran!";
      $("duell-text").textContent = d.p === 1 ? d.titel + ": Spieler 1 tanzt zuerst, dann Spieler 2. Gebt das Gerät dann weiter." : "Spieler 1 hat " + d.res[0].score.toLocaleString("de-CH") + " Punkte. Jetzt Spieler 2!";
      $("duell-los").textContent = "Spieler " + d.p + ": Los!";
    } else {
      var a = d.res[0].score, b = d.res[1].score;
      $("duell-titel").textContent = a === b ? "Unentschieden!" : "Spieler " + (a > b ? 1 : 2) + " gewinnt!";
      $("duell-text").textContent = "Ihr habt beide getanzt. Das ist das Wichtigste!";
      d.res.forEach(function (r, i) { list.appendChild(el("li", "", "Spieler " + (i + 1) + ": " + r.score.toLocaleString("de-CH") + " Punkte, " + stars(r.stars) + ", " + r.acc + " % getroffen")); });
      $("duell-los").textContent = "Revanche";
    }
    showLayer("duell");
  }
  function duellLos() {
    var d = duell;
    if (d.p > 2) { d.p = 1; d.res = []; duellZeige(); return; }
    C.start({ song: d.song, diff: d.diff, modus: "duell", spieler: d.p, notes: d.notes, endAt: d.endAt, choreo: d.choreo });
  }

  /* ---------- results ---------- */
  C.ui = {
    zeige: showLayer,
    szene: zeigeSzene,
    duell: duellStart,
    ende: function (res) {
      var cfg = res.cfg;
      if (res.show) { C.quit(); showLayer("studio"); return; }
      if (cfg.modus === "duell") { duell.res.push(res); duell.p++; C.quit(); duellZeige(); return; }
      var l = cfg.level, title = res.line, weiter = "", zurueck = "Zurück";
      if (cfg.song.probe) title = "Probe geschafft!";
      if (cfg.modus === "zugabe") title = "Zugabe geschafft!";
      if (cfg.modus === "duett") title = "Was für ein Duett!";
      $("erg-titel").textContent = title;
      $("erg-song").textContent = (cfg.modus === "karriere" ? "Level " + l.id + ": " : "") + "«" + cfg.song.title + "»" + (cfg.song.probe ? "" : " · " + C.DIFFS[cfg.diff].name);
      $("erg-sterne").textContent = cfg.song.probe ? "" : stars(res.stars);
      // her picture: a happy spin for a great show, a relieved «puh» when it was hard
      var bild = document.querySelector(".churro__tanz");
      if (bild) bild.src = "../images/spiel/" + (cfg.song.probe || res.stars === 3 ? "sh/churro-tanzt.webp" : res.stars >= 4 ? "cc/churro-wirbel.webp" : "cc/churro-puh.webp");
      $("erg-sterne").setAttribute("aria-label", res.stars + " von 5 Sternen");
      $("erg-punkte").textContent = res.score.toLocaleString("de-CH");
      $("erg-genau").textContent = res.acc + " %";
      $("erg-combo").textContent = String(res.combo);
      var c = res.counts;
      $("erg-zahlen").textContent = (cfg.modus === "duett" ? "Gemeinsam! " : "") + "Perfekt " + c[0] + " · Super " + c[1] + " · Gut " + c[2] + " · Verpasst " + c[3];
      $("erg-rekord").hidden = !res.record && !res.ghostBeaten;
      $("erg-rekord").textContent = res.ghostBeaten ? "Du hast deinen Rekord-Geist geschlagen!" : res.full ? "Neuer Rekord, und keine einzige Note verpasst!" : "Neuer persönlicher Rekord!";
      var neu = $("erg-neu"); neu.innerHTML = ""; neu.hidden = !res.neuerZug;
      if (res.neuerZug) { neu.appendChild(el("span", "erg__zeichen", res.neuerZug.zeichen)); neu.appendChild(el("strong", "", "Neuer Tanzschritt: «" + res.neuerZug.name + "»")); neu.appendChild(el("span", "", res.neuerZug.text + " Jetzt im Tanzbuch und im Studio.")); }
      var sagen = $("erg-sagen"); sagen.innerHTML = "";
      if (cfg.modus === "karriere") {
        (l.nachher || []).forEach(function (s) { sagen.appendChild(el("li", "", (s[0] === "erz" ? "" : C.LEUTE[s[0]].name + ": ") + (s[0] === "erz" ? s[2] : "«" + s[2] + "»"))); });
        if (res.stars <= 2) sagen.appendChild(el("li", "", "Charming Churro: «Ein paar Schritte daneben? Egal! Ich tanze, weil ich es liebe.»"));
        if (res.zugabeOk) sagen.appendChild(el("li", "is-zugabe", "Das Publikum ruft: «Zugabe! Zugabe!»"));
      }
      var fe = $("erg-erfolge"); fe.innerHTML = "";
      res.fresh.forEach(function (a) { if (a) fe.appendChild(el("li", "", "Neuer Erfolg: " + a.name + " – " + a.text)); });
      $("erg-zugabe").hidden = !res.zugabeOk || cfg.modus !== "karriere";
      var next = l ? C.LEVEL[l.nr + 1] : null;
      if (cfg.modus === "karriere" || cfg.modus === "zugabe") { weiter = next ? "Weiter: Level " + next.id : "Zur Karriere"; zurueck = "Zur Karriere"; }
      else if (cfg.song.probe) { weiter = "Zur Karriere"; zurueck = "Zum Start"; }
      else if (cfg.modus === "studio") { weiter = ""; zurueck = "Zum Studio"; }
      else { var ns = C.SONGS[pickSong + 1]; weiter = ns && C.songOpen(ns) ? "Nächster Song" : ""; zurueck = "Song auswählen"; }
      if (C.MINI) { weiter = cfg.song.probe || miniNext() < 0 ? "" : "Nächster Song"; zurueck = cfg.song.probe ? "Zum Start" : "Song auswählen"; fe.innerHTML = ""; if (!res.score) $("erg-rekord").hidden = true; }
      $("erg-weiter").hidden = !weiter; $("erg-weiter").textContent = weiter;
      $("erg-nochmal").hidden = cfg.modus === "zugabe";
      $("erg-zurueck").textContent = zurueck;
      ergebnis = res;
      showLayer("ergebnis");
      if (cfg.modus === "karriere" && l.id === "7-5" && res.erstesMal) $("erg-titel").textContent = "Queen of the Stage!";
    }
  };
  var ergebnis = null;
  function ergWeiter() {
    var cfg = ergebnis.cfg, l = cfg.level; C.quit();
    if (cfg.modus === "karriere" || cfg.modus === "zugabe") { var next = C.LEVEL[l.nr + 1]; if (next) { openChapterOf(next.id); playLevel(next); } else { showLayer("karriere"); } return; }
    if (cfg.song.probe) { showLayer(C.MINI ? "start" : "karriere"); return; }
    if (C.MINI) { var nm = miniNext(); if (nm >= 0) { pickSong = nm; playFree(); } else showLayer("songs"); return; }
    pickSong = Math.min(C.SONGS.length - 1, pickSong + 1); playFree();
  }
  function ergNochmal() {
    var cfg = ergebnis.cfg; C.quit();
    C.start({ song: cfg.song, diff: cfg.diff, modus: cfg.modus, level: cfg.level, notes: cfg.notes, endAt: cfg.endAt, choreo: cfg.choreo });
  }
  function ergZurueck() {
    var cfg = ergebnis.cfg; C.quit();
    if (cfg.modus === "karriere" || cfg.modus === "zugabe") { openChapterOf(cfg.level.id); showLayer("karriere"); }
    else if (cfg.modus === "studio") showLayer("studio");
    else if (cfg.song.probe) showLayer("start");
    else showLayer("songs");
  }

  /* ---------- records and settings ---------- */
  FILL.rekorde = function () {
    var box = $("rekord-liste"), any = false; box.innerHTML = "";
    C.LEVEL.forEach(function (l) {
      var k = save.kar[l.id]; if (!k) return; any = true;
      box.appendChild(el("li", "", "Level " + l.id + " «" + l.titel + "»: " + stars(k.stars) + ", " + k.score.toLocaleString("de-CH") + " Punkte"));
    });
    C.SONGS.forEach(function (s) {
      C.DIFFS.forEach(function (d, di) {
        var best = save.best[s.id + "-" + di]; if (!best) return; any = true;
        box.appendChild(el("li", "", "«" + s.title + "», " + d.name + ": " + best.score.toLocaleString("de-CH") + " Punkte, " + best.stars + " von 5 Sternen, " + best.acc + " % getroffen" + (best.full ? ", makellos" : "")));
      });
    });
    if (!any) box.appendChild(el("li", "", "Noch keine Bestleistung. Der erste Auftritt wartet!"));
    var ach = $("erfolg-liste"); ach.innerHTML = "";
    C.ACHIEVEMENTS.forEach(function (a) { ach.appendChild(el("li", save.ach[a.id] ? "is-da" : "", (save.ach[a.id] ? "★ " : "☆ ") + a.name + ": " + a.text)); });
  };
  FILL.einstellungen = function () { $("latenz-wert").textContent = (save.latency > 0 ? "+" : "") + save.latency + " ms"; };

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button, a") : null;
    if (!t) return;
    M.unlockAudio();
    var go = t.getAttribute("data-zeige"), ph = C.phase();
    if (go) { if (ph !== "pause") { if (C.run() && ph !== "play") C.quit(); showLayer(go); } M.blip(); return; }
    if (t.hasAttribute("data-kstufe")) { save.stufe = Number(t.getAttribute("data-kstufe")); C.store(); FILL.karriere(); M.blip(); return; }
    if (t.hasAttribute("data-stufe")) { save.stufe = Number(t.getAttribute("data-stufe")); C.store(); FILL.songs(); M.blip(); return; }
    if (t.hasAttribute("data-modus")) { modus = t.getAttribute("data-modus"); FILL.songs(); M.blip(); var again0 = document.querySelector('[data-modus="' + modus + '"]'); if (again0) again0.focus({ preventScroll: true }); return; }
    if (t.hasAttribute("data-level")) { playLevel(C.LVL[t.getAttribute("data-level")]); return; }
    if (t.hasAttribute("data-song")) {
      pickSong = Number(t.getAttribute("data-song")); FILL.songs(); preview(C.SONGS[pickSong]);
      var again = document.querySelector('[data-song="' + pickSong + '"]'); if (again) again.focus({ preventScroll: true });
      return;
    }
    switch (t.id) {
      case "kar-vorher": kapitel = Math.max(0, kapitel - 1); FILL.karriere(); $("kar-vorher").disabled ? $("kar-nachher").focus() : $("kar-vorher").focus(); return;
      case "kar-nachher": kapitel = Math.min(C.KAPITEL.length - 1, kapitel + 1); FILL.karriere(); $("kar-nachher").disabled ? $("kar-vorher").focus() : $("kar-nachher").focus(); return;
      case "szene-weiter": szeneWeiter(); return;
      case "szene-los": if (szene) { var d = szene.done; szene = null; d(); } return;
      case "song-start": playFree(); return;
      case "probe": case "probe-2": last = { modus: "probe" }; C.start({ song: C.freiSong(C.PROBE), diff: 1, modus: "probe" }); return;
      case "duell-los": duellLos(); return;
      case "duell-ende": duell && duell.choreo ? showLayer("studio") : showLayer("songs"); return;
      case "pause-knopf": if (ph === "play") C.pause(); else if (ph === "pause") C.resume(); return;
      case "weiter": C.resume(); return;
      case "neu": var r = C.run(); if (r) { var cfg = r.cfg; C.quit(); C.start(cfg); } return;
      case "aufhoeren": var r2 = C.run(); C.quit(); if (r2 && r2.cfg.level) { openChapterOf(r2.cfg.level.id); showLayer("karriere"); } else if (r2 && (r2.cfg.modus === "studio" || r2.cfg.choreo)) showLayer("studio"); else showLayer("songs"); return;
      case "erg-weiter": ergWeiter(); return;
      case "erg-nochmal": ergNochmal(); return;
      case "erg-zurueck": ergZurueck(); return;
      case "erg-zugabe": C.quit(); playZugabe(ergebnis.cfg.level); return;
    }
    if (t.hasAttribute("data-latenz")) { save.latency = Math.max(-300, Math.min(300, save.latency + Number(t.getAttribute("data-latenz")))); C.store(); FILL.einstellungen(); }
  });

  /* ---------- the arrows and the space bar in the screens ---------- */
  var ARROW = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    var ph = C.phase();
    if (ph === "play" || ph === "show") return;
    var layer = openLayer();
    if (!layer) return;
    var items = menuItems(layer), at = items.indexOf(document.activeElement), dir = ARROW[event.key];
    if (dir) {
      event.preventDefault();
      if (!items.length) return;
      var next = items[at < 0 ? (dir > 0 ? 0 : items.length - 1) : (at + dir + items.length) % items.length];
      next.focus(); M.blip();
      if (C.onFokus) C.onFokus(next);
    } else if (event.key === " " || event.code === "Space") {
      event.preventDefault();
      if (event.repeat) return;
      if (at >= 0) items[at].click(); else if (items.length) items[0].focus();
    }
  });
  document.addEventListener("keyup", function (event) { if (event.key === " " || event.code === "Space") event.preventDefault(); });

  C.showLayer = showLayer; C.FILL = FILL; C.menuItems = menuItems; C.playLevel = playLevel;   // playLevel: also for «Das grosse Fest» (js/fest-charming-churro.js)

  /* ---------- start ---------- */
  var q = C.query;
  if (C.MINI) { miniSetup(); showLayer("start"); }
  else {
    /* the big game is reached from DARLINGS World: its way back leads there */
    var backW = document.querySelector(".spiel__back"); if (backW) { backW.href = "../welt.html"; backW.textContent = "Zur DARLINGS World"; }
  }
  if (C.MINI) { /* the mini game always starts at its own start screen */ }
  else if (q("kapitel")) { kapitel = Math.max(0, Math.min(C.KAPITEL.length - 1, Number(q("kapitel")) - 1)); showLayer("karriere"); }
  else if (q("level") && C.LVL[q("level")]) { openChapterOf(q("level")); playLevel(C.LVL[q("level")]); }
  else if (q("song") !== null) {
    var want = q("song"), d0 = Number(q("stufe"));
    if (d0 >= 0 && d0 <= 2) save.stufe = d0;
    if (want === "probe") C.start({ song: C.freiSong(C.PROBE), diff: 1, modus: "probe" });
    else {
      pickSong = Math.max(0, Math.min(C.SONGS.length - 1, Number(want) || 0)); modus = q("modus") || "frei";
      if (modus === "duell") { FILL.songs(); duellStart({ song: C.freiSong(C.SONGS[pickSong]), diff: save.stufe, titel: "«" + C.SONGS[pickSong].title + "»" }); }
      else C.start({ song: C.freiSong(C.SONGS[pickSong]), diff: save.stufe, modus: modus });
    }
  }
  else if (q("studio") || q("choreo")) showLayer("studio");
  else if (q("tanzbuch")) showLayer("tanzbuch");
  else showLayer("start");
})();
