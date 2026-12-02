/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: studio and Tanzbuch

   Churros Tanzstudio: a timeline of 8 or 16 beats. For every beat the
   child picks one of the moves she has already learned. Then Charming
   Churro dances it to a song («Ansehen»), or it becomes a level to play
   («Selbst tanzen»), or two children dance it in a duel. Up to six
   choreographies are kept in this browser; «Link kopieren» makes an
   address that opens the same choreography on another device.

   The Tanzbuch shows every move: the ones learned dance in the little
   picture, the others are still a secret.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.ChurroSpiel, T = window.ChurroTanz, M = window.ChurroMusik, save = C.save;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

  var LICHT = [["gold", "Gold"], ["rosa", "Rosa"], ["blau", "Blau"], ["regenbogen", "Regenbogen"]];
  var VORHANG = [["rot", "Rot"], ["blau", "Blau"], ["gold", "Gold"], ["lila", "Lila"]];
  function openSongs() { return C.SONGS.filter(function (s) { return C.songOpen(s) && (s.meter || 4) === 4; }); }
  var ch = { song: "erste", len: 8, licht: "gold", vorhang: "rot", moves: ["schritt-l", "schritt-r", "dreh", "pose", "", "", "", ""] };
  if (!C.SONG[ch.song] || !C.songOpen(C.SONG[ch.song])) ch.song = openSongs()[0].id;
  var slot = 0, geteilt = false;

  /* ---------- the song for the studio: the chosen music on the studio stage ---------- */
  var cache = {};
  function studioSong() {
    var s = C.SONG[ch.song] || C.SONGS[0];
    return cache[s.id] || (cache[s.id] = { id: "studio-" + s.id, title: s.title, parts: M.partsOf(s), marks: {}, stage: "studio", licht: "", spotFill: 0.5 });
  }
  /* the notes: every move on its beat becomes one or two notes (or a long one), four rounds of 8 beats or two of 16 */
  function choreoNoten(diff) {
    var song = studioSong(), built = M.build(song), beats = built.beats, b0 = built.bars[0].beats, lanes = diff === 0 ? 3 : 4;
    var total = Math.min(ch.len * (ch.len === 8 ? 4 : 2), beats.length - b0 - 2), notes = [], i;
    for (i = 0; i < total; i++) {
      var id = ch.moves[i % ch.len], z = C.ZUG[id], bt = beats[b0 + i];
      if (!z) continue;
      var spb = built.bars[bt.bar].spb, star = i % ch.len === ch.len - 1, base = { bar: bt.bar, sec: -1, zug: id, star: star, phrase: star ? 100 + Math.floor(i / ch.len) : -1 };
      if (Array.isArray(z.noten)) {
        var used = {};
        z.noten.forEach(function (l) {
          var lane = Math.min(lanes - 1, l); if (used[lane]) return; used[lane] = true;
          var n = { t: bt.t, lane: lane, end: 0 }; for (var k in base) n[k] = base[k]; notes.push(n);
        });
      } else {
        var span = 1;
        while (span < z.noten.lang && i + span < total && !C.ZUG[ch.moves[(i + span) % ch.len]]) span++;
        var endBeat = beats[b0 + i + span], n2 = { t: bt.t, lane: Math.min(lanes - 1, 1), end: span > 1 || z.noten.lang ? endBeat.t - 0.18 * spb : 0 };
        if (n2.end - n2.t < 0.35) n2.end = 0;
        for (var k2 in base) n2[k2] = base[k2]; notes.push(n2);
      }
    }
    var endAt = beats[b0 + total] ? beats[b0 + total].t + 0.6 : built.duration;
    return { notes: notes, endAt: endAt, song: song };
  }
  function kopie() { return { song: ch.song, len: ch.len, licht: ch.licht, vorhang: ch.vorhang, moves: ch.moves.slice() }; }
  function leer() { return !ch.moves.some(function (m) { return !!m; }); }
  function meldung(txt) { $("st-meldung").textContent = txt; }

  /* ---------- the studio screen ---------- */
  C.FILL.studio = function () {
    var s = C.SONG[ch.song];
    $("st-song").textContent = "Song: «" + s.title + "» ▸";
    $("st-laenge").textContent = ch.len + " Taktschläge ▸";
    $("st-licht").textContent = "Licht: " + LICHT.filter(function (l) { return l[0] === ch.licht; })[0][1] + " ▸";
    $("st-vorhang").textContent = "Vorhang: " + VORHANG.filter(function (v) { return v[0] === ch.vorhang; })[0][1] + " ▸";
    var box = $("st-zeit"); box.innerHTML = "";
    box.classList.toggle("is-lang", ch.len === 16);
    for (var i = 0; i < ch.len; i++) {
      var z = C.ZUG[ch.moves[i]], b = el("button", "st__schlag" + (z ? "" : " is-leer"));
      b.type = "button"; b.setAttribute("data-slot", String(i));
      b.setAttribute("aria-label", "Taktschlag " + (i + 1) + ": " + (z ? z.name : ch.moves[i] === "pause" ? "Pause" : "leer"));
      b.appendChild(el("span", "st__nr", String(i + 1)));
      b.appendChild(el("span", "st__zeichen", z ? z.zeichen : ch.moves[i] === "pause" ? "–" : "+"));
      b.appendChild(el("span", "st__name", z ? z.name : ch.moves[i] === "pause" ? "Pause" : "Leer"));
      box.appendChild(b);
    }
    ["st-ansehen", "st-spielen", "st-duell", "st-speichern", "st-link"].forEach(function (id) { $(id).disabled = leer(); });
    $("st-laden").disabled = !save.choreos.length;
  };
  function cycle(list, cur) { var i = list.indexOf(cur); return list[(i + 1) % list.length]; }

  /* picking a move for one beat */
  C.FILL["studio-wahl"] = function () {
    $("sw-titel").textContent = "Bewegung für Taktschlag " + (slot + 1);
    var box = $("sw-liste"); box.innerHTML = "";
    C.ZUEGE.forEach(function (z) {
      if (!C.hasMove(z.id)) return;
      var b = el("button", "st__zug" + (ch.moves[slot] === z.id ? " is-an" : ""));
      b.type = "button"; b.setAttribute("data-zug", z.id);
      b.appendChild(el("span", "st__zeichen", z.zeichen)); b.appendChild(el("span", "st__name", z.name));
      box.appendChild(b);
    });
    [["pause", "–", "Pause"], ["", "+", "Leer lassen"]].forEach(function (x) {
      var b = el("button", "st__zug st__zug--leer"); b.type = "button"; b.setAttribute("data-zug", x[0] || "leer");
      b.appendChild(el("span", "st__zeichen", x[1])); b.appendChild(el("span", "st__name", x[2])); box.appendChild(b);
    });
    vorschau = ch.moves[slot] || "dreh"; zeigeText("sw-text", vorschau);
    window.setTimeout(function () { var on = box.querySelector(".is-an") || box.querySelector("button"); if (on) on.focus({ preventScroll: true }); }, 0);
  };

  C.FILL["studio-liste"] = function () {
    var box = $("sl-liste"); box.innerHTML = "";
    save.choreos.forEach(function (c, i) {
      var row = el("div", "sl__zeile"), s = C.SONG[c.song];
      var b = el("button", "btn", (i + 1) + ". «" + (s ? s.title : "?") + "», " + c.len + " Schläge: " + c.moves.map(function (m) { return C.ZUG[m] ? C.ZUG[m].zeichen : "·"; }).join(" "));
      b.type = "button"; b.setAttribute("data-laden", String(i));
      var x = el("button", "btn btn--plain", "Löschen"); x.type = "button"; x.setAttribute("data-loeschen", String(i));
      row.appendChild(b); row.appendChild(x); box.appendChild(row);
    });
    if (!save.choreos.length) box.appendChild(el("p", "", "Noch nichts gespeichert."));
  };

  /* ---------- the Tanzbuch ---------- */
  C.FILL.tanzbuch = function () {
    var box = $("tb-liste"), n = 0; box.innerHTML = "";
    C.ZUEGE.forEach(function (z) {
      var has = C.hasMove(z.id), b = el("button", "st__zug" + (has ? "" : " is-zu"));
      if (has) n++;
      b.type = "button"; b.setAttribute("data-buch", z.id);
      b.appendChild(el("span", "st__zeichen", has ? z.zeichen : "?"));
      b.appendChild(el("span", "st__name", has ? z.name : "???"));
      if (!has) b.appendChild(el("span", "st__wo", "Kapitel " + z.kap));
      box.appendChild(b);
    });
    $("tb-zahl").textContent = n + " von " + C.ZUEGE.length + " Tänzen entdeckt. Jeder Tanz kann im Studio verwendet werden.";
    vorschau = "dreh"; zeigeText("tb-text", "dreh");
  };
  function zeigeText(id, zid) {
    var z = C.ZUG[zid];
    if (!z || !C.hasMove(zid)) { $(id).textContent = z ? "Noch geheim. Er kommt in Kapitel " + z.kap + " der Karriere." : ""; return; }
    $(id).textContent = z.name + ": " + z.text;
  }

  /* the little stage where the chosen move dances in a loop */
  var vorschau = "dreh", fx = new T.Effekte(), loopAt = 0;
  function zeichneVorschau(now) {
    window.requestAnimationFrame(zeichneVorschau);
    var c = !$("studio-wahl").hidden ? $("sw-buehne") : !$("tanzbuch").hidden ? $("tb-buehne") : null;
    if (!c) return;
    var x = c.getContext("2d"), W = c.width, H = c.height, id = C.hasMove(vorschau) ? vorschau : null;
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3B0F1B"); g.addColorStop(1, "#6E1F2E");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    T.glow(x, W / 2, 0, W * 0.7, "255,220,140", 0.35);
    x.fillStyle = "#8A5A2E"; x.fillRect(0, H - 36, W, 36); x.fillStyle = "#E3B341"; x.fillRect(0, H - 36, W, 5);
    var period = 1300, k = (now % period) / period;
    if (Math.floor(now / period) !== loopAt) { loopAt = Math.floor(now / period); if (id) { var f0 = T.zugForm(id, 0.5); if (f0.fx) fx.emit(f0.fx, W / 2, H * 0.45, 6, 0.6); } }
    var f = id ? T.zugForm(id, k) : T.ruheForm(now / 600, false);
    if (!id) f.alpha = 0.25;
    T.zeichneChurro(x, W / 2, H - 30, H * 0.78, f, false);
    fx.draw(x, now);
    if (!id) { x.fillStyle = "#FFF6E1"; x.font = "400 54px 'Bagel Fat One', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", W / 2, H * 0.45); }
  }
  window.requestAnimationFrame(zeichneVorschau);
  function onFocusPreview(e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-zug], [data-buch]") : null;
    if (!t) return;
    var id = t.getAttribute("data-zug") || t.getAttribute("data-buch");
    if (id === "leer" || id === "pause") return;
    vorschau = id; zeigeText(t.hasAttribute("data-buch") ? "tb-text" : "sw-text", id);
  }
  document.addEventListener("focusin", onFocusPreview);
  document.addEventListener("pointerover", onFocusPreview);

  /* ---------- sharing: a short code in the address ---------- */
  var B62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function encode() {
    var moves = ch.moves.map(function (m) { return m === "pause" ? "-" : C.ZUG[m] ? B62[C.ZUG[m].nr + 1] : "0"; }).join("");
    return [C.SONGS.indexOf(C.SONG[ch.song]).toString(36), ch.len, LICHT.map(function (l) { return l[0]; }).indexOf(ch.licht), VORHANG.map(function (v) { return v[0]; }).indexOf(ch.vorhang), moves].join(".");
  }
  function decode(code) {
    var p = String(code || "").split(".");
    if (p.length !== 5) return null;
    var s = C.SONGS[parseInt(p[0], 36)], len = Number(p[1]);
    if (!s || (len !== 8 && len !== 16) || (s.meter || 4) !== 4) return null;
    var moves = p[4].split("").slice(0, len).map(function (c) { if (c === "-") return "pause"; var i = B62.indexOf(c) - 1; return i >= 0 && C.ZUEGE[i] ? C.ZUEGE[i].id : ""; });
    while (moves.length < len) moves.push("");
    return { song: s.id, len: len, licht: (LICHT[Number(p[2])] || LICHT[0])[0], vorhang: (VORHANG[Number(p[3])] || VORHANG[0])[0], moves: moves };
  }
  function linkKopieren() {
    var url = location.origin + location.pathname + "?choreo=" + encode();
    var done = function () { meldung("Link kopiert! Schick ihn einer Freundin oder einem Freund."); };
    var fail = function () { meldung("Dieser Link öffnet deine Choreografie: " + url); };
    try { navigator.clipboard.writeText(url).then(done, fail); } catch (err) { fail(); }
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button") : null;
    if (!t) return;
    if (t.hasAttribute("data-slot")) { slot = Number(t.getAttribute("data-slot")); C.showLayer("studio-wahl"); return; }
    if (t.hasAttribute("data-zug")) {
      var z = t.getAttribute("data-zug");
      ch.moves[slot] = z === "leer" ? "" : z;
      slot = Math.min(ch.len - 1, slot + 1);
      C.showLayer("studio");
      var nb = document.querySelector('[data-slot="' + slot + '"]'); if (nb) nb.focus({ preventScroll: true });
      return;
    }
    if (t.hasAttribute("data-buch")) { vorschau = t.getAttribute("data-buch"); zeigeText("tb-text", vorschau); return; }
    if (t.hasAttribute("data-laden")) { var c = save.choreos[Number(t.getAttribute("data-laden"))]; if (c) { ch = JSON.parse(JSON.stringify(c)); if (!C.SONG[ch.song]) ch.song = "erste"; } C.showLayer("studio"); meldung("Geladen."); return; }
    if (t.hasAttribute("data-loeschen")) { save.choreos.splice(Number(t.getAttribute("data-loeschen")), 1); C.store(); C.FILL["studio-liste"](); var f = C.menuItems($("studio-liste"))[0]; if (f) f.focus(); return; }
    var songs, i, cd;
    switch (t.id) {
      case "st-song": songs = openSongs().map(function (s) { return s.id; }); ch.song = cycle(songs, ch.song); C.FILL.studio(); t.focus(); return;
      case "st-laenge":
        ch.len = ch.len === 8 ? 16 : 8;
        while (ch.moves.length < ch.len) ch.moves.push(ch.moves[ch.moves.length - 8] || "");
        ch.moves = ch.moves.slice(0, ch.len); slot = Math.min(slot, ch.len - 1); C.FILL.studio(); t.focus(); return;
      case "st-licht": ch.licht = cycle(LICHT.map(function (l) { return l[0]; }), ch.licht); C.FILL.studio(); t.focus(); return;
      case "st-vorhang": ch.vorhang = cycle(VORHANG.map(function (v) { return v[0]; }), ch.vorhang); C.FILL.studio(); t.focus(); return;
      case "st-zufall":
        var own = C.ZUEGE.filter(function (z) { return C.hasMove(z.id); });
        for (i = 0; i < ch.len; i++) ch.moves[i] = own[Math.floor(Math.random() * own.length)].id;
        C.FILL.studio(); t.focus(); meldung("Eine Überraschung! Gefällt sie dir?"); return;
      case "st-leeren": ch.moves = ch.moves.map(function () { return ""; }); C.FILL.studio(); t.focus(); meldung(""); return;
      case "st-speichern":
        save.choreos.unshift(kopie()); save.choreos = save.choreos.slice(0, 6); C.store(); C.FILL.studio(); t.focus();
        meldung("Gespeichert (in diesem Browser, höchstens sechs)."); return;
      case "st-laden": C.showLayer("studio-liste"); return;
      case "st-link": linkKopieren(); return;
      case "st-ansehen": cd = choreoNoten(save.stufe); C.start({ song: cd.song, diff: save.stufe, modus: "show", choreo: kopie(), endAt: cd.endAt }); return;
      case "st-spielen": cd = choreoNoten(save.stufe); C.start({ song: cd.song, diff: save.stufe, modus: "studio", choreo: kopie(), notes: cd.notes, endAt: cd.endAt }); return;
      case "st-duell": cd = choreoNoten(save.stufe); C.ui.duell({ song: cd.song, diff: save.stufe, titel: "Deine Choreografie", notes: cd.notes, endAt: cd.endAt, choreo: kopie() }); return;
      case "sw-zurueck": C.showLayer("studio"); return;
    }
  });

  /* a choreography from a link */
  var code = C.query("choreo");
  if (code) { var got = decode(code); if (got) { ch = got; if (!C.songOpen(C.SONG[ch.song])) save.heard[ch.song] = true; geteilt = true; } }
  if (!$("studio").hidden) { C.FILL.studio(); if (geteilt) meldung("Eine Choreografie für dich! Schau sie an oder tanz sie selbst."); var f0 = $("st-ansehen"); if (f0 && !f0.disabled) f0.focus(); }
  if (!$("tanzbuch").hidden) C.FILL.tanzbuch();
  C.studio = { encode: encode, decode: decode, choreo: function () { return ch; }, noten: choreoNoten };
})();
