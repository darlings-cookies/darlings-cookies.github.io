/* =====================================================================
   DARLINGS World – shared parts (homepage and welt.html)

   Everything here only READS what the games have saved in this browser
   (localStorage). Nothing is sent anywhere. The world keeps its own small
   record under "darlings-welt-v1": the chosen figure, the last game
   opened, how often a game was opened, the hidden treasures found and the
   last quiz result.

   window.DarlingsWelt = {
     FIGUREN       the six introduced DARLINGS (id, name, game, …)
     lesen()       the world's own record
     schreiben(o)  save it
     fortschritt() what each game has saved, as simple numbers
     staerken()    the nine strengths of the Abenteuerpass
     zuletzt()     the last game opened (or null)
     merkeSpiel(id)  remember that a game is being opened
     SCHAETZE      the six treasures, hidden inside the games (js/darlings-gemeinsam.js)
     schatzIcon(id)  an <svg> string for a treasure
     gefunden()    list of found treasure ids (found in a game, or earlier in the town)
     fest()        how far «Das grosse Fest» is (js/darlings-gemeinsam.js)
     toast(text)   a short message at the bottom of the screen
   }
   ===================================================================== */
(function () {
  "use strict";

  var KEY = "darlings-welt-v1";

  /* base path: the homepage lives in the root, the games in /spiele */
  var IN_SPIELE = /\/spiele\//.test(window.location.pathname);
  var BASE = IN_SPIELE ? "../" : "";

  var FIGUREN = [
    { id: "golden-standard", kurz: "gs", name: "Gold Standard", spiel: "spiele/golden-standard.html", titel: "The Golden Café",
      ort: "Gold Standards Café", farbe: "#F2B632", staerke: "Organisationstalent",
      satz: "«Willkommen im Café! Heute läuft alles nach Plan. Fast alles.»" },
    { id: "choc-noir", kurz: "cn", name: "Choc Noir", spiel: "spiele/choc-noir.html", titel: "Detektiv-Akademie",
      ort: "Kunstmuseum und Detektivbüro", farbe: "#5A3A2E", staerke: "Spürnase",
      satz: "«Ein Fall wartet. Und ich warte nicht gern.»" },
    { id: "dough-vinci", kurz: "dv", name: "Dough Vinci", spiel: "spiele/dough-vinci.html", titel: "Dough Vincis Kunst",
      ort: "Dough Vincis Atelier", farbe: "#8FA24B", staerke: "Kreativer Kopf",
      satz: "«Ein Klecks ist kein Fehler. Ein Klecks ist ein Anfang.»" },
    { id: "charming-churro", kurz: "cc", name: "Charming Churro", spiel: "spiele/charming-churro.html", titel: "Born to Perform",
      ort: "Theater", farbe: "#D94B3B", staerke: "Bühnenstar",
      satz: "«Vorhang auf! Ich tanze, weil ich es liebe.»" },
    { id: "biscoff-break", kurz: "bb", name: "Biscoff Break", spiel: "spiele/biscoff-break.html", titel: "Alles verdreht!",
      ort: "Werkstatt", farbe: "#D9903A", staerke: "Tüftler",
      satz: "«Ich wollte nur kurz etwas reparieren. Jetzt dreht sich alles.»" },
    { id: "the-sweetheart", kurz: "sh", name: "Sweetheart", spiel: "spiele/the-sweetheart.html", titel: "Sweethearts Abenteuer",
      ort: "Festplatz", farbe: "#F28A3C", staerke: "Herzensheld",
      satz: "«Das Fest ist bald. Hilfst du mir, den Mut zu finden?»" }
  ];
  var NACH_ID = {};
  FIGUREN.forEach(function (f) { NACH_ID[f.id] = f; });
  /* The cookie cards (js/katalog.js) now name the small mini games («Minispiel: …»); the World opens
     the big games, so the titles above are kept as they are. */

  /* ---------- the world's own record ---------- */
  function leer() { return { v: 1, avatar: "", zuletzt: null, besuche: {}, schaetze: {}, quiz: [] }; }
  function lesen() {
    var o = leer();
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        if (typeof raw.avatar === "string" && NACH_ID[raw.avatar]) o.avatar = raw.avatar;
        if (raw.zuletzt && NACH_ID[raw.zuletzt.id]) o.zuletzt = { id: raw.zuletzt.id, t: Number(raw.zuletzt.t) || 0 };
        if (raw.besuche && typeof raw.besuche === "object") Object.keys(raw.besuche).forEach(function (k) { if (NACH_ID[k]) o.besuche[k] = Number(raw.besuche[k]) || 0; });
        if (raw.schaetze && typeof raw.schaetze === "object") Object.keys(raw.schaetze).forEach(function (k) { o.schaetze[k] = !!raw.schaetze[k]; });
        if (Array.isArray(raw.quiz)) o.quiz = raw.quiz.filter(function (k) { return !!NACH_ID[k]; }).slice(0, 3);
        if (raw.ueberraschung) o.ueberraschung = true;
      }
    } catch (e) { /* no storage: the world still works, it just forgets */ }
    return o;
  }
  function schreiben(o) { try { window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function merkeSpiel(id) {
    if (!NACH_ID[id]) return;
    var o = lesen();
    o.zuletzt = { id: id, t: Date.now() };
    o.besuche[id] = (o.besuche[id] || 0) + 1;
    schreiben(o);
  }
  function zuletzt() { var z = lesen().zuletzt; return z ? NACH_ID[z.id] : null; }

  /* ---------- what the games have saved (read only) ---------- */
  function json(key) {
    try { var v = JSON.parse(window.localStorage.getItem(key) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; }
  }
  function anzahl(obj, test) {
    if (!obj || typeof obj !== "object") return 0;
    var n = 0;
    Object.keys(obj).forEach(function (k) { try { if (test ? test(obj[k], k) : !!obj[k]) n++; } catch (e) {} });
    return n;
  }
  /* Dough Vinci's game is being rebuilt; its save key is not fixed yet. Any
     key that clearly belongs to him is read, and the first list of finished
     works found in it is counted. */
  function doughVinci() {
    var best = 0;
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i) || "";
        if (!/^darlings-(.*-)?(dough|vinci|dv)/i.test(k)) continue;
        var o = json(k); if (!o) continue;
        ["werke", "bilder", "gemalt", "fertig", "done", "geloest", "sterne", "stars", "best", "kapitel"].some(function (f) {
          var v = o[f];
          var n = Array.isArray(v) ? v.length : (v && typeof v === "object") ? anzahl(v) : 0;
          if (n > 0) { best = Math.max(best, n); return true; }
          return false;
        });
      }
    } catch (e) {}
    return best;
  }

  function fortschritt() {
    var p = { gs: 0, gsTeam: false, cn: 0, cnNochmal: false, cn007: false, bb: 0, cc: 0, ccChoreo: 0, sh: 0, dv: 0 };
    var g = json("darlings-gold-standard");
    if (g) {
      p.gs = anzahl(g.stars, function (v) { return Number(v) > 0; });
      p.gsTeam = !!g.team && Object.keys(g.team).some(function (k) { return Array.isArray(g.team[k]) && g.team[k].length > 0; });
    }
    var n = json("darlings-noir-akten-v1");
    if (n) {
      p.cn = anzahl(n.geloest);
      p.cn007 = !!(n.geloest && n.geloest["007"]);
      p.cnNochmal = !!n.faelle && Object.keys(n.faelle).some(function (k) {
        var f = n.faelle[k]; return f && Number(f.versuche) > 0 && n.geloest && n.geloest[k];
      });
    }
    var b = json("darlings-biscoff-v1");
    if (b) p.bb = anzahl(b.stars, function (v) { return Number(v) > 0; });
    var c = json("darlings-churro-v1");
    if (c) {
      p.cc = Math.max(anzahl(c.kar), anzahl(c.done));
      p.ccChoreo = Array.isArray(c.choreos) ? c.choreos.length : 0;
    }
    var s = json("darlings-sweetheart-2");
    if (s && typeof s.k === "number") p.sh = Math.max(0, Math.floor(s.k));
    /* Sweethearts Abenteuer: Kapitel 1 is the festival story above, the moral adventures have their own save */
    var sa = json("darlings-sweetheart-abenteuer-v1");
    p.shAb = (s && s.f && s.f.ende ? 1 : 0) + (sa && sa.gespielt ? anzahl(sa.gespielt) : 0);
    p.shAlle = sa && sa.anzahl ? Number(sa.anzahl) : 0;
    p.shWerte = sa && sa.werte ? anzahl(sa.werte, function (v) { return Array.isArray(v) && v.length > 0; }) : 0;
    if (p.shAb > 0 && p.sh === 0) p.sh = 1;
    p.dv = doughVinci();
    p.fest = fest();
    return p;
  }

  /* ---------- the Abenteuerpass: nine strengths ---------- */
  function staerken() {
    var p = fortschritt(), w = lesen();
    var oft = Object.keys(w.besuche).some(function (k) { return w.besuche[k] >= 3; });
    var hat = gefunden(), alle = SCHAETZE.every(function (s) { return hat.indexOf(s.id) !== -1; });
    return [
      { id: "orga", name: "Organisationstalent", wer: "golden-standard", da: p.gs > 0,
        text: "Du behältst den Überblick, auch wenn im Café alles gleichzeitig passiert.", wie: "Schliess eine Schicht in Gold Standards Café ab." },
      { id: "kreativ", name: "Kreativer Kopf", wer: "dough-vinci", da: p.dv > 0 || p.ccChoreo > 0,
        text: "Du siehst Möglichkeiten, wo andere nur Kleckse sehen.", wie: "Mal ein Bild mit Dough Vinci oder erfinde einen Tanz im Tanzstudio." },
      { id: "herz", name: "Herzensheld", wer: "the-sweetheart", da: p.sh > 0,
        text: "Du hörst zu und merkst, wie es den anderen geht.", wie: "Erleb das erste Kapitel mit Sweetheart." },
      { id: "spuer", name: "Spürnase", wer: "choc-noir", da: p.cn > 0,
        text: "Dir entgeht keine Spur. Und du urteilst erst, wenn du sicher bist.", wie: "Lös eine Akte mit Choc Noir." },
      { id: "tueftel", name: "Tüftler", wer: "biscoff-break", da: p.bb > 0,
        text: "Wenn etwas klemmt, probierst du einfach einen anderen Weg.", wie: "Bring in Biscoffs Werkstatt eine Maschine zum Laufen." },
      { id: "buehne", name: "Bühnenstar", wer: "charming-churro", da: p.cc > 0,
        text: "Du traust dich, gesehen zu werden, und hast Freude daran.", wie: "Tanz einen Auftritt mit Charming Churro." },
      { id: "nochmal", name: "Nicht-Aufgeber", wer: "", da: p.cnNochmal || oft,
        text: "Nicht geklappt? Dann eben nochmal. Genau so wird man gut.", wie: "Probier etwas nochmal, auch wenn es beim ersten Mal nicht klappt." },
      { id: "team", name: "Teamplayer", wer: "", da: p.gsTeam || p.cn007 || p.fest.wahl.gs === "team",
        text: "Zusammen schafft ihr mehr als jeder allein.", wie: "Arbeite mit einem Team im Café oder hilf Choc Noir und Dough Vinci, zusammenzuarbeiten." },
      { id: "entdecker", name: "Entdecker", wer: "", da: alle,
        text: "Du schaust überall hin, auch in die kleinsten Ecken.", wie: "Find alle sechs Schätze, die in den Spielen versteckt sind." }
    ];
  }

  /* ---------- the six treasures ----------
     They hide inside the games now, each in another friend's game
     (js/darlings-gemeinsam.js). Treasures found earlier in the town or on
     the homepage are kept and still count. */
  var G = window.DarlingsGemeinsam || null;
  function fest() {
    if (G) return G.festStand();
    return { n: 0, alle: false, fertig: [], wahl: {} };
  }
  var SCHAETZE = G ? G.SCHAETZE : [
    { id: "rosette", name: "Golds Rosette", wer: "golden-standard" },
    { id: "tasse", name: "Biscoffs Tasse", wer: "biscoff-break" },
    { id: "lupe", name: "Noirs Lupe", wer: "choc-noir" },
    { id: "pinsel", name: "Vincis Pinsel", wer: "dough-vinci" },
    { id: "herz", name: "Sweethearts Herz", wer: "the-sweetheart" },
    { id: "note", name: "Churros Musiknote", wer: "charming-churro" }
  ];
  var INK = "#3A1D12";
  var ICONS = {
    rosette: '<path d="M22 34 L16 56 L23 52 L27 59 L31 38Z M42 34 L48 56 L41 52 L37 59 L33 38Z" fill="#2F5DA8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="26" r="20" fill="#3D6FD1" stroke="' + INK + '" stroke-width="3.5"/><circle cx="32" cy="26" r="12" fill="#FFF6E1" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="32" y="32" text-anchor="middle" font-family="Bagel Fat One, sans-serif" font-size="16" fill="' + INK + '">1</text>',
    tasse: '<path d="M44 26 h6 a8 8 0 0 1 0 16 h-6" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M12 18 h34 v30 a8 8 0 0 1 -8 8 h-18 a8 8 0 0 1 -8 -8Z" fill="#4E89C9" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="29" cy="19" rx="15" ry="4" fill="#5A3324" stroke="' + INK + '" stroke-width="2.5"/><path d="M22 9 q3 -4 0 -7 M32 10 q3 -4 0 -7" fill="none" stroke="#C9B8A8" stroke-width="2.5" stroke-linecap="round"/>',
    lupe: '<path d="M38 38 L56 56" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M38 38 L56 56" stroke="#7A4A2C" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="26" cy="26" r="17" fill="#CDEBF5" stroke="#E2B13C" stroke-width="5"/><circle cx="26" cy="26" r="19.5" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M18 20 q4 -6 10 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    pinsel: '<path d="M12 54 L36 28" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M12 54 L36 28" stroke="#C8873F" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M34 24 l6 -6 l6 6 l-6 6Z" fill="#B9BEC6" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M42 16 q8 -10 14 -10 q0 7 -10 14Z" fill="#E8508F" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><circle cx="52" cy="22" r="3" fill="#8FC24B"/>',
    herz: '<path d="M32 56 C10 40 6 28 12 18 C18 8 30 10 32 20 C34 10 46 8 52 18 C58 28 54 40 32 56Z" fill="#E34B5A" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M18 22 q2 -6 8 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>',
    note: '<path d="M24 46 V12 L50 6 V40" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M24 14 L50 8" stroke="' + INK + '" stroke-width="7"/>' +
      '<ellipse cx="17" cy="47" rx="9" ry="7" fill="#D94B3B" stroke="' + INK + '" stroke-width="3"/><ellipse cx="43" cy="41" rx="9" ry="7" fill="#D94B3B" stroke="' + INK + '" stroke-width="3"/>'
  };
  function schatzIcon(id) {
    return '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">' + (ICONS[id] || "") + "</svg>";
  }
  function gefunden() {
    var w = lesen(), neu = G ? G.gefundenSchatz() : [];
    return SCHAETZE.filter(function (s) { return w.schaetze[s.id] || neu.indexOf(s.id) !== -1; }).map(function (s) { return s.id; });
  }

  /* ---------- a short message ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(text, icon) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "welt-toast"; toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = (icon && ICONS[icon] ? schatzIcon(icon) : "") + "<span></span>";
    toastEl.lastChild.textContent = text;
    toastEl.classList.add("is-da");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-da"); }, 4200);
  }

  window.DarlingsWelt = {
    BASE: BASE, FIGUREN: FIGUREN, figur: function (id) { return NACH_ID[id] || null; },
    lesen: lesen, schreiben: schreiben, fortschritt: fortschritt, staerken: staerken,
    zuletzt: zuletzt, merkeSpiel: merkeSpiel,
    SCHAETZE: SCHAETZE, schatzIcon: schatzIcon, gefunden: gefunden, fest: fest, toast: toast
  };
})();
