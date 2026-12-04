/* =====================================================================
   DARLINGS – «Gold Standard – The Golden Café»: the menus
   The story map with the floor plan of the growing café, the shift card
   (goal, menu, team), the Café-Werkstatt, «Mein Traumcafé», more modes,
   the ribbons and the Feierabend with its café rating. All buttons work
   with the arrow keys and the space bar (see menuKey in the game script).
   ===================================================================== */
(function () {
  "use strict";
  var GOLD = window.GOLD, C = GOLD.core, D = GOLD.D, save = C.save;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stars(n) { return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function coins(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'") + " 🪙"; }
  var PANELS = ["karte", "schicht", "werkstatt", "modi", "traum", "dekowahl", "schleifen", "kapitelende"];
  var current = null, picked = [], backFromShop = "start", lastRes = null;
  var KAP1 = D.CHAPTERS[0];
  /* chapter 1 «Ein perfekter Morgen» is finished once all its shifts have been played */
  function kap1Fertig() { return KAP1.shifts.every(function (s) { return C.isDone(s.key); }); }
  var kap1Vorher = false, kap1Neu = false;   // ?mini=1: was chapter 1 done before this shift / did this shift finish it

  function show(id) { C.show(id); }

  /* ---------- the story map ---------- */
  var PLAN = [
    { room: "cafe", ch: 1, name: "Café" }, { room: "backstube", ch: 2, name: "Backstube" }, { room: "terrasse", ch: 3, name: "Terrasse" },
    { room: "kueche", ch: 4, name: "Küche" }, { room: "vorrat", ch: 5, name: "Vorratskammer" }, { room: "jazz", ch: 6, name: "Jazzclub" },
    { room: "museum", ch: 7, name: "Museum" }, { room: "festplatz", ch: 8, name: "Festplatz" }
  ];
  function roomUrl(room) { return "../images/spiel/gs/" + D.ROOMS[room].img + ".webp"; }
  function fillKarte() {
    $("karte-muenzen").textContent = coins(save.coins);
    if (C.MINI) { fillKarteMini(); return; }
    $("grundriss").innerHTML = PLAN.map(function (p, i) {
      var open = C.chapterOpen(D.CHAPTERS[p.ch - 1]);
      return (i ? "<span class=\"golden__tuer" + (open ? "" : " is-zu") + "\" aria-hidden=\"true\"></span>" : "") +
        "<span class=\"golden__raum" + (open ? "" : " is-zu") + "\" style=\"background-image:url('" + roomUrl(p.room) + "')\"><b>" + (open ? p.name : "?") + "</b></span>";
    }).join("");
    $("kapitel-liste").innerHTML = D.CHAPTERS.map(function (c) {
      var open = C.chapterOpen(c), done = c.shifts.filter(function (s) { return save.done[s.key] || (save.stars[s.key] || 0) > 0; }).length;
      return "<section class=\"golden__kap" + (open ? "" : " is-zu") + "\"><h3><span>Kapitel " + c.id + "</span> " + esc(open ? c.name : "???") + "</h3>" +
        "<p class=\"golden__klein\">" + esc(open ? c.ort + " · " + done + " von 6 geschafft" : "Schaffe zuerst Kapitel " + (c.id - 1) + ".") + "</p>" +
        "<div class=\"golden__schichten\">" + c.shifts.map(function (s) {
          var so = C.shiftOpen(s), st = save.stars[s.key] || 0;
          return "<button type=\"button\" class=\"golden__schichtBtn\" data-schicht=\"" + s.key + "\"" + (so ? "" : " disabled") + "><i>" + c.id + "-" + s.nr + "</i><b>" + esc(so ? s.name : "?") + "</b><small>" + (so ? stars(st) : "zu") + "</small></button>";
        }).join("") + "</div></section>";
    }).join("");
  }
  /* ?mini=1: only chapter 1, without the floor plan of the rooms still to come */
  function fillKarteMini() {
    $("grundriss").hidden = true;
    var c = KAP1, done = c.shifts.filter(function (s) { return C.isDone(s.key); }).length;
    $("kapitel-liste").innerHTML = "<section class=\"golden__kap\"><h3><span>Kapitel 1</span> " + esc(c.name) + "</h3>" +
      "<p class=\"golden__klein\">" + esc(c.ort + " · " + done + " von " + c.shifts.length + " geschafft") + "</p>" +
      "<div class=\"golden__schichten\">" + c.shifts.map(function (s) {
        var so = C.shiftOpen(s), st = save.stars[s.key] || 0;
        return "<button type=\"button\" class=\"golden__schichtBtn\" data-schicht=\"" + s.key + "\"" + (so ? "" : " disabled") + "><i>1-" + s.nr + "</i><b>" + esc(so ? s.name : "?") + "</b><small>" + (so ? stars(st) : "zu") + "</small></button>";
      }).join("") + "</div></section>" +
      (kap1Fertig() ? "<p class=\"golden__kapfertig\">Kapitel 1 ist geschafft! Kapitel 2 wartet in der <a href=\"../welt.html\">DARLINGS World</a>.</p>" : "");
  }
  function nextStory() {
    var all = C.allShifts();
    for (var i = 0; i < all.length; i++) if (!C.isDone(all[i].key) && C.shiftOpen(all[i])) return all[i];
    return all[all.length - 1];
  }
  /* ?mini=1: the next shift of chapter 1 still to play (or the first one again) */
  function nextKap1() {
    for (var i = 0; i < KAP1.shifts.length; i++) if (!C.isDone(KAP1.shifts[i].key) && C.shiftOpen(KAP1.shifts[i])) return KAP1.shifts[i];
    return KAP1.shifts[0];
  }

  /* ---------- the shift card ---------- */
  var GOALS = {
    ruf: function () { return "Ziel: Halte den guten Ruf (mindestens 3 Sterne oben rechts)."; },
    bestellungen: function (z) { return "Ziel: " + z.n + " Bestellungen ganz servieren."; },
    backen: function (z) { return "Ziel: " + z.n + " Cookies backen" + (z.sorten ? ", " + z.sorten + " verschiedene Sorten" : "") + "."; },
    boxen: function (z) { return "Ziel: " + z.n + " Cookie-Boxen an der Theke abgeben."; },
    gruppe: function () { return "Ziel: Die Gruppe ganz bedienen."; },
    catering: function () { return "Ziel: Den Catering-Korb ganz füllen."; },
    sauber: function (z) { return "Ziel: Bei der Inspektion mindestens " + z.n + " % Sauberkeit."; },
    nullabfall: function () { return "Ziel: Nichts wegwerfen (und mindestens 5 Bestellungen)."; },
    team: function (z) { return "Ziel: Dein Team erledigt " + z.n + " Aufgaben."; }
  };
  function goalText(s) { var z = s.ziel; return z && GOALS[z.art] ? GOALS[z.art](z) : s.relaxed ? "Ohne Uhr und ohne Ungeduld." : s.endless ? "So lange wie möglich durchhalten." : ""; }
  var POSE = { "gs-tablett": "gs-tablett", "gs-ruehren": "gs-ruehren", "gs-box": "gs-box", "gs-notiz": "gs-notiz", "gs-teller": "gs-teller" };
  function openShift(s) {
    current = s;
    var ch = s.ch ? D.CHAPTERS[s.ch - 1] : null;
    $("schicht-ober").textContent = ch ? "KAPITEL " + ch.id + " · SCHICHT " + s.nr + " · " + ch.ort.toUpperCase() : s.coop ? "ZUSAMMEN" : "BACKSTUBE";
    $("schicht-name").textContent = s.name;
    $("schicht-text").textContent = s.text || "";
    $("schicht-ziel").textContent = goalText(s);
    $("schicht-bild").src = "../images/spiel/gs/" + (ch ? POSE[ch.bild] : /^z/.test(s.key) ? "gs-tablett" : "gs-ruehren") + ".webp";
    var intro = $("schicht-intro");
    intro.hidden = !(ch && s.nr === 1);
    if (ch) intro.textContent = ch.intro;
    if (s.finale || (s.key === "5-1")) { intro.hidden = false; intro.textContent = (ch ? ch.intro + " " : "") + (s.finale ? D.QUOTE : ""); }
    if (/^z/.test(s.key)) { intro.hidden = false; intro.textContent = "Zu zweit: Spieler 1 spielt Gold Standard mit den Pfeiltasten und der Leertaste (auf dem Tablet mit den Glasknöpfen). Spieler 2 spielt Biscoff Break und tippt oder klickt einfach dorthin, wo er hin soll."; }
    // the menu
    var m = $("schicht-menu"); m.innerHTML = "";
    s.menu.forEach(function (id) {
      var fig = document.createElement("figure"), cv = document.createElement("canvas"), cap = document.createElement("figcaption");
      cv.width = 96; cv.height = 96; C.drawCodeTo(cv, id, 70);
      window.setTimeout(function () { C.drawCodeTo(cv, id, 70); }, 600);
      cap.textContent = D.DISHES[id] ? D.DISHES[id].name : id;
      fig.appendChild(cv); fig.appendChild(cap); m.appendChild(fig);
    });
    wappenAufKarte(m);
    $("schicht-neu").hidden = !s.neu; $("schicht-neu").textContent = s.neu ? "Neu: " + s.neu : "";
    // the team
    var slots = C.slotsFor(s), avail = slots ? C.teamFor(s) : [];
    $("team-box").hidden = !avail.length;
    var last = (save.team[s.key] || save.team.last || []).filter(function (id) { return avail.some(function (t) { return t.id === id; }); });
    picked = (s.team || []).concat(last.filter(function (id) { return (s.team || []).indexOf(id) === -1; })).slice(0, slots);
    fillTeam(s, avail, slots);
    $("schicht-einrichten").hidden = C.MINI || !(s.story || s.traum);
    show("schicht");
    try { $("schicht-los").focus({ preventScroll: true }); } catch (e) {}
  }
  /* ---------- the café crest, painted in Dough Vinci's game ----------
     In «The Art of Chaos» (chapter 7, «Auftrag: Das Café-Wappen») Dough Vinci paints a
     crest for this menu. Once that is done, it heads the menu on every shift card.
     The picture is the one the child finished there (saved as wappen); older saves
     only know that it is done, then the same crown is drawn from its pattern. */
  var WAPPEN_KRONE = ["y...yy...y", "yy..yy..yy", "yyy.yy.yyy", "yyyyyyyyyy", "yryyybyyry", "yyyyyyyyyy", "oooooooooo"];
  var WAPPEN_FARBEN = { y: "#FFDB21", r: "#E3211F", b: "#2161BF", o: "#F29A1F" };
  var wappenBild = null;
  function dvWappen() {
    try {
      var s = JSON.parse(window.localStorage.getItem("darlings-dough-vinci-kunst-v1") || "null");
      if (!s || !((s.done && s.done["7-2"] > 0) || (s.auftraege && s.auftraege.gs))) return null;
      return { bild: typeof s.wappen === "string" && s.wappen.indexOf("data:image/") === 0 ? s.wappen : null };
    } catch (e) { return null; }
  }
  function drawWappen(cv, w) {
    var x = cv.getContext("2d"), W = cv.width, H = cv.height;
    x.clearRect(0, 0, W, H);
    // the shield: Gold Standard's blue with a golden rim
    function shield(inset) {
      x.beginPath(); x.moveTo(W * 0.1 + inset, H * 0.06 + inset); x.lineTo(W * 0.9 - inset, H * 0.06 + inset);
      x.lineTo(W * 0.9 - inset, H * 0.5); x.quadraticCurveTo(W * 0.88 - inset, H * 0.82 - inset, W * 0.5, H * 0.96 - inset);
      x.quadraticCurveTo(W * 0.12 + inset, H * 0.82 - inset, W * 0.1 + inset, H * 0.5); x.closePath();
    }
    shield(0); x.fillStyle = "#3A1D12"; x.fill();
    shield(3); x.fillStyle = "#E8B52E"; x.fill();
    shield(8); x.fillStyle = "#1F3F8F"; x.fill();
    var bw = W * 0.56, bx = (W - bw) / 2, by = H * 0.2;
    if (w.bild && wappenBild && wappenBild.complete && wappenBild.naturalWidth) {
      var bh = bw * wappenBild.naturalHeight / wappenBild.naturalWidth;
      x.imageSmoothingEnabled = false; x.drawImage(wappenBild, bx, by, bw, bh); x.imageSmoothingEnabled = true;
    } else {
      var cell = bw / WAPPEN_KRONE[0].length;
      WAPPEN_KRONE.forEach(function (row, j) {
        for (var i = 0; i < row.length; i++) { var f = WAPPEN_FARBEN[row.charAt(i)]; if (f) { x.fillStyle = f; x.fillRect(bx + i * cell, by + j * cell, cell + 0.5, cell + 0.5); } }
      });
    }
    // a tiny paint splash in the corner: his signature
    x.fillStyle = "#EE5C8F"; x.beginPath(); x.arc(W * 0.7, H * 0.74, W * 0.035, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(W * 0.75, H * 0.7, W * 0.018, 0, Math.PI * 2); x.fill();
  }
  function wappenAufKarte(m) {
    var old = $("schicht-wappen-text"); if (old) old.remove();
    var w = dvWappen(); if (!w) return;
    var fig = document.createElement("figure"), cv = document.createElement("canvas"), cap = document.createElement("figcaption");
    fig.className = "golden__wappen"; cv.width = 96; cv.height = 96;
    cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Das Café-Wappen von Dough Vinci");
    cap.textContent = "Café-Wappen";
    fig.appendChild(cv); fig.appendChild(cap); m.insertBefore(fig, m.firstChild);
    if (w.bild && !wappenBild) { wappenBild = new Image(); wappenBild.src = w.bild; }
    drawWappen(cv, w);
    if (w.bild && wappenBild && !wappenBild.complete) wappenBild.onload = function () { drawWappen(cv, w); };
    var p = document.createElement("p"); p.id = "schicht-wappen-text"; p.className = "golden__klein";
    p.textContent = "Gold Standard: «Unser Wappen hat Dough Vinci gemalt. Perfekt symmetrisch! Und fast keine Kleckse.»";
    m.parentNode.insertBefore(p, m.nextSibling);
  }
  function fillTeam(s, avail, slots) {
    $("team-titel").textContent = "Dein Team für heute (" + picked.length + " von " + slots + ")";
    $("team-liste").innerHTML = avail.map(function (t) {
      var on = picked.indexOf(t.id) !== -1;
      return "<button type=\"button\" class=\"golden__helfer" + (on ? " is-an" : "") + "\" data-helfer=\"" + t.id + "\" aria-pressed=\"" + on + "\" style=\"--farbe:" + t.farbe + "\">" +
        "<img src=\"../images/" + t.id + ".webp\" alt=\"\" width=\"60\" height=\"60\"><span><b>" + esc(t.name) + "</b><i>" + esc(t.rolle) + "</i><small>" + esc(t.text) + "</small></span></button>";
    }).join("");
    $("team-tipp").textContent = teamTip(s);
  }
  function teamTip(s) {
    var m = s.menu, tips = [];
    if (m.filter(function (x) { return D.DISHES[x] && D.DISHES[x].cup; }).length >= 3) tips.push("viele Getränke: Biscoff Break");
    if (s.deko || (s.extra || []).indexOf("kunst") !== -1) tips.push("verzierte Teller: Dough Vinci");
    if (m.some(function (x) { return x.indexOf("keks-") === 0; }) && !s.vitrine || m.indexOf("pancakes") !== -1) tips.push("Ofen und Pfanne: Choc Noir");
    if (s.tables >= 3 || (s.extra || []).indexOf("inspektion") !== -1) tips.push("viel Geschirr: Sweetheart");
    if (s.tpl === "jazz" || s.wellen) tips.push("ungeduldige Wellen: Charming Churro");
    return tips.length ? "Tipp für heute: " + tips.join(" · ") + "." : "";
  }

  /* ---------- the Café-Werkstatt ---------- */
  var ICON = { kaffee: "img:kaffee", kakao: "img:d-kakao", cappuccino: "img:d-cappuccino", tasse: "img:d-togo", ofen: "img:st-ofen-zu", blech: "img:d-blech", mixer: "img:st-mixer",
    gitter: "img:d-blech-roh", teig: "img:d-teigkugel", glas: "img:glas-kekse", uhr: "⏲️", messer: "🔪", pfanne: "img:d-pancakes", spuele: "img:station-spuele", teller: "img:teller-sauber",
    anrichte: "img:st-arbeitstisch", tablett: "img:d-tablett", wagen: "🛒", schuh: "👟", boden: "🧽", tuer: "🚪", stuhl: "img:st-hocker", blume: "img:deko-hortensie", glocke: "🔔",
    licht: "img:deko-lichterkette", musik: "🎵", kasse: "img:deko-kasse", tisch: "img:st-tisch-rund", tafel: "img:deko-tafel" };
  function icon(key) {
    var v = ICON[key] || key;
    if (String(v).indexOf("img:") === 0) return "<img src=\"../images/spiel/gs/dinge/" + v.slice(4) + ".webp\" alt=\"\" width=\"48\" height=\"48\">";
    if (String(v).indexOf("deko-") === 0) return "<img src=\"../images/spiel/gs/dinge/" + v + ".webp\" alt=\"\" width=\"48\" height=\"48\">";
    return "<span class=\"golden__emoji\" aria-hidden=\"true\">" + v + "</span>";
  }
  function fillShop() {
    $("werkstatt-muenzen").textContent = coins(save.coins);
    var groups = {};
    D.UPGRADES.forEach(function (u) { (groups[u.gruppe] = groups[u.gruppe] || []).push(u); });
    $("shop-liste").innerHTML = Object.keys(groups).map(function (g) {
      return "<h4>" + esc(g) + "</h4>" + groups[g].map(function (u) {
        var have = !!save.upg[u.id], need = u.braucht && !save.upg[u.braucht], cant = !have && (save.coins < u.preis || need);
        var btn = have ? (u.schalter ? "<button type=\"button\" class=\"btn btn--plain\" data-schalter=\"" + u.id + "\">" + (save.upgOff[u.id] ? "Aus · einschalten" : "Ein · ausschalten") + "</button>" : "<span class=\"golden__gekauft\">Gekauft ✓</span>")
          : "<button type=\"button\" class=\"btn\" data-kauf=\"" + u.id + "\"" + (cant ? " disabled" : "") + ">" + coins(u.preis) + "</button>";
        return "<div class=\"golden__ware" + (have ? " is-da" : "") + "\">" + icon(u.bild) + "<span><b>" + esc(u.name) + "</b><small>" + esc(u.text) + (need ? " (Zuerst: " + esc(D.UPGRADES.filter(function (x) { return x.id === u.braucht; })[0].name) + ")" : "") + "</small></span>" + btn + "</div>";
      }).join("");
    }).join("");
    $("deko-liste").innerHTML = D.DEKO.map(function (d) {
      var have = !!save.deko[d.id];
      return "<div class=\"golden__ware" + (have ? " is-da" : "") + "\">" + icon(d.bild) + "<span><b>" + esc(d.name) + "</b><small>" + (d.wand ? "für die Wand" : "für den Boden") + "</small></span>" +
        (have ? "<span class=\"golden__gekauft\">Gekauft ✓</span>" : "<button type=\"button\" class=\"btn\" data-deko=\"" + d.id + "\"" + (save.coins < d.preis ? " disabled" : "") + ">" + coins(d.preis) + "</button>") + "</div>";
    }).join("");
  }
  function buy(kind, id) {
    var list = kind === "deko" ? D.DEKO : D.UPGRADES, u = list.filter(function (x) { return x.id === id; })[0];
    if (!u || save.coins < u.preis) return;
    save.coins -= u.preis;
    if (kind === "deko") save.deko[id] = true; else save.upg[id] = true;
    var n = Object.keys(save.upg).length + Object.keys(save.deko).length;
    if (n >= 5 && !save.ribbons.werkstatt) save.ribbons.werkstatt = true;
    C.store(); C.sfx("gut");
    fillShop();
    var b = document.querySelector("[data-" + (kind === "deko" ? "deko" : "kauf") + "]:not([disabled])") || $("werkstatt-zurueck");
    try { b.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ---------- more modes ---------- */
  function fillModi() {
    var M = D.MODES, html = "";
    function btn(s, open, why, extra) {
      var st = save.stars[s.key] || 0;
      return "<button class=\"golden__level" + (s.relaxed ? " golden__level--frei" : "") + "\" type=\"button\" data-modus=\"" + s.key + "\"" + (open ? "" : " disabled") + "><b>" + esc(s.name) + "</b><small>" + esc(open ? s.text : why) + "</small>" +
        (s.relaxed || !open ? "" : "<i>" + stars(st) + "</i>") + (extra || "") + "</button>";
    }
    html += "<h3 class=\"golden__zwischen golden__span\">Café-Klassiker</h3>";
    html += btn(M.endlos, C.ALLE || (save.stars["3"] || 0) >= 2 || C.isDone("1-6"), "Noch zu: Schaffe zuerst 2 Sterne in Schicht 1-3.");
    html += btn(M.frei, true, "");
    html += "<h3 class=\"golden__zwischen golden__span\">Backstube: Back-Challenges</h3>";
    var bOpen = C.ALLE || C.isDone("2-1");
    D.BACKSTUBE.forEach(function (s, i) { html += btn(s, bOpen && (i === 0 || C.ALLE || C.isDone(D.BACKSTUBE[i - 1].key)), bOpen ? "Schaffe zuerst die Challenge davor." : "Noch zu: Spiele zuerst Schicht 2-1."); });
    html += "<h3 class=\"golden__zwischen golden__span\">Zusammen schmeckt's besser (zu zweit)</h3>";
    D.ZUSAMMEN.forEach(function (s, i) {
      var open = C.ALLE || i === 0 || (i === 1 && C.isDone("2-1")) || (i === 2 && C.isDone("7-6"));
      html += btn(s, open, i === 1 ? "Noch zu: Spiele zuerst Schicht 2-1." : "Noch zu: Spiele zuerst Kapitel 7.");
    });
    $("modi-liste").innerHTML = html;
  }

  /* ---------- Mein Traumcafé ---------- */
  var TRAUM_TPL = [["cafe", "1"], ["backstube", "2-1"], ["terrasse", "3-1"], ["brunch", "4-1"], ["gross", "5-1"], ["jazz", "6-1"], ["vernissage", "7-1"], ["nacht", "7-2"], ["fest", "8-1"]];
  var traum = null;
  function traumOpenTpl(t) { var s = C.shiftByKey(t[1]); return C.ALLE || C.shiftOpen(s); }
  function traumKapitel(t) { return t[1].split("-")[0]; }   // the chapter of the café story that brings this room
  function traumDishes() {
    var seen = {};
    C.allShifts().forEach(function (s) { if (C.shiftOpen(s)) s.menu.forEach(function (id) { seen[id] = true; }); });
    return Object.keys(D.DISHES).filter(function (id) { return seen[id]; });
  }
  function fillTraum() {
    var dishes = traumDishes();
    traum = traum || save.traum || { tpl: "cafe", menu: ["kuchen", "kaffee", "saft"], team: [] };
    traum.menu = traum.menu.filter(function (id) { return dishes.indexOf(id) !== -1; });
    if (!traum.menu.length) traum.menu = ["kuchen", "kaffee"];
    $("traum-raeume").innerHTML = TRAUM_TPL.map(function (t) {
      var open = traumOpenTpl(t), on = traum.tpl === t[0], T = D.TEMPLATES[t[0]];
      return "<button type=\"button\" class=\"golden__chip golden__chip--raum" + (on ? " is-an" : "") + "\" data-traum-tpl=\"" + t[0] + "\" aria-pressed=\"" + on + "\"" + (open ? "" : " disabled title=\"" + esc(T.name + ": noch zu. Kommt in Kapitel " + traumKapitel(t) + " der Café-Geschichte.") + "\"") + " style=\"background-image:url('" + roomUrl(T.areas[T.areas.length - 1].room) + "')\"><b>" + esc(open ? T.name : "ab Kapitel " + traumKapitel(t)) + "</b></button>";
    }).join("");
    $("traum-menu").innerHTML = dishes.map(function (id) {
      var on = traum.menu.indexOf(id) !== -1;
      return "<button type=\"button\" class=\"golden__chip" + (on ? " is-an" : "") + "\" data-traum-menu=\"" + id + "\" aria-pressed=\"" + on + "\">" + esc(D.DISHES[id].name) + "</button>";
    }).join("");
    var team = D.TEAM.filter(C.teamOpen);
    $("traum-team").innerHTML = team.length ? team.map(function (t) {
      var on = traum.team.indexOf(t.id) !== -1;
      return "<button type=\"button\" class=\"golden__chip golden__chip--helfer" + (on ? " is-an" : "") + "\" data-traum-team=\"" + t.id + "\" aria-pressed=\"" + on + "\"><img src=\"../images/" + t.id + ".webp\" alt=\"\" width=\"28\" height=\"28\">" + esc(t.name) + "</button>";
    }).join("") : "<p class=\"golden__klein\">Dein Team lernst du in der Café-Geschichte kennen.</p>";
    var zu = TRAUM_TPL.filter(function (t) { return !traumOpenTpl(t); }).length;
    $("traum-zu").hidden = !zu;
    $("traum-optionen").innerHTML = "<p class=\"golden__klein\">Im Traumcafé gibt es keine Uhr, und die Gäste warten geduldig. Feierabend machst du, wann du willst (Pause).</p>";
  }
  function traumCfg() {
    var T = D.TEMPLATES[traum.tpl], isles = [];
    T.areas.forEach(function (a) { isles = isles.concat(a.isle); });
    var cookies = traum.menu.some(function (id) { return id.indexOf("keks-") === 0; });
    var vit = null;
    if (cookies && T.areas.every(function (a) { return a.back.indexOf("backen") === -1; })) { vit = {}; traum.menu.forEach(function (id) { if (id.indexOf("keks-") === 0) vit[id.slice(5)] = 30; }); }
    return { key: "traum", name: "Mein Traumcafé", text: "Dein Café, deine Regeln.", tpl: traum.tpl, time: 0, tables: 4, menu: traum.menu.slice(), gap: [8, 12], maxItems: 2, patience: 0,
      plates: 6, cups: 6, wash: 11, burn: 30, events: 1, relaxed: true, traum: true, vitrine: vit,
      box: isles.indexOf("theke") !== -1 && cookies ? 0.3 : 0, deko: isles.indexOf("deko") !== -1 ? 0.3 : 0, zimt: traum.menu.some(function (x) { return x === "kakao" || x === "cappuccino"; }) ? 0.25 : 0,
      licht: T.areas.some(function (a) { return a.room === "jazz"; }) ? "abend" : traum.tpl === "nacht" ? "nacht" : null };
  }

  /* ---------- ribbons ---------- */
  function fillRibbons() {
    var got = D.RIBBONS.filter(function (r) { return save.ribbons[r.id]; }).length;
    $("schleifen-zahl").textContent = got + " von " + D.RIBBONS.length + " Schleifen gesammelt · " + coins(save.earned || 0) + " verdient";
    $("schleifen-liste").innerHTML = D.RIBBONS.map(function (r) {
      return "<li class=\"" + (save.ribbons[r.id] ? "" : "is-zu") + "\"><span><b>" + esc(r.name) + "</b>" + esc(r.text) + "</span></li>";
    }).join("");
    var rows = [];
    C.allShifts().concat(D.BACKSTUBE, D.ZUSAMMEN, [D.MODES.endlos]).forEach(function (s) { if (save.best[s.key]) rows.push("<li><b>" + esc(s.name) + ":</b> " + save.best[s.key] + " Punkte</li>"); });
    $("best-liste").innerHTML = rows.length ? rows.join("") : "<li>Noch keine Schicht gespielt.</li>";
  }

  /* ---------- Feierabend ---------- */
  var RATE = [["service", "Service"], ["qualitaet", "Qualität"], ["organisation", "Organisation"], ["sauberkeit", "Sauberkeit"], ["teamarbeit", "Teamarbeit"], ["zufriedenheit", "Zufriedenheit der Gäste"]];
  var TEAMNAME = {}; D.TEAM.forEach(function (t) { TEAMNAME[t.id] = t.name; }); TEAMNAME["biscoff-break"] = "Biscoff Break";
  function nextAfter(s) {
    var lists = [C.allShifts(), D.BACKSTUBE, D.ZUSAMMEN];
    for (var i = 0; i < lists.length; i++) {
      var k = lists[i].indexOf(s);
      if (k !== -1) return k + 1 < lists[i].length ? lists[i][k + 1] : null;
    }
    return null;
  }
  function source(cfg) { var s = cfg; while (s && !Object.prototype.hasOwnProperty.call(s, "key") && Object.getPrototypeOf(s)) s = Object.getPrototypeOf(s); return s; }
  function result(res) {
    lastRes = res;
    var s = source(res.cfg), n = res.stars;
    $("erg-titel").textContent = ["", "Morgen läuft's bestimmt noch besser!", "Ganz schön viel los heute!", "Ein richtig guter Service!", "Fast schon perfekt!", "Das ist Gold Standard!"][n];
    $("erg-unter").textContent = "«" + s.name + "»" + (s.ch ? " · Kapitel " + s.ch + "-" + s.nr : "");
    $("erg-sterne").textContent = stars(n);
    $("erg-bild").src = "../images/spiel/gs/" + (n >= 4 ? "gs-teller" : n === 3 ? "gs-tablett" : "gs-notiz") + ".webp";
    var g = res.goal;
    $("erg-ziel").textContent = s.relaxed || s.endless ? "" : (g.ok ? "✓ Ziel geschafft: " : "✗ Ziel verpasst: ") + g.text + (g.ok ? "" : " (Die nächste Schicht ist trotzdem offen.)");
    $("erg-ziel").className = "golden__ziel" + (g.ok ? " is-ok" : " is-nein");
    $("erg-wertung").innerHTML = RATE.map(function (r) {
      var v = res.ratings[r[0]];
      if (v === null || v === undefined) return "<div class=\"is-leer\"><span>" + r[1] + "</span><i>ohne Team</i></div>";
      return "<div><span>" + r[1] + "</span><b style=\"--wert:" + v + "%\"></b><i>" + v + " %</i></div>";
    }).join("");
    $("erg-zahlen").innerHTML = [["Punkte", res.score], ["Bestellungen", res.stat.orders], ["Verdient", "+" + res.coins + " 🪙"]]
      .map(function (z) { return "<div><b>" + z[1] + "</b>" + z[0] + "</div>"; }).join("");
    $("erg-rekord").hidden = !res.record;
    var thanks = (res.teamTasks || []).filter(function (t) { return t.tasks > 0; }).map(function (t) { return (TEAMNAME[t.who] || t.who) + ": " + t.tasks; });
    $("erg-team").hidden = !thanks.length;
    $("erg-team").textContent = thanks.length ? (res.coop ? "Zusammen geschafft! " : "Danke, Team! Erledigte Aufgaben: ") + thanks.join(" · ") : "";
    var quote = s.finale || s.key === "8-6" || (s.ch === 5 && s.nr === 3);
    $("erg-zitat").hidden = !quote;
    $("erg-zitat").textContent = s.finale ? "Alle DARLINGS stehen zusammen auf dem Festplatz. Gold Standard strahlt: " + D.QUOTE : "Gold Standard merkt: Zusammen geht so vieles leichter.";
    $("erg-schleifen").innerHTML = res.ribbons.map(function (id) { var r = D.RIBBONS.filter(function (x) { return x.id === id; })[0]; return "<li><span><b>Neue Schleife: " + esc(r.name) + "</b>" + esc(r.text) + "</span></li>"; }).join("");
    var next = nextAfter(s);
    $("erg-weiter").hidden = !next || !(C.ALLE || next.story ? C.shiftOpen(next) : true) || s.traum;
    $("erg-weiter").textContent = next ? "Weiter: " + next.name : "Nächste Schicht";
    $("erg-nochmal").textContent = s.traum ? "Traumcafé wieder öffnen" : "Nochmals spielen";
    if (C.MINI) miniResult(s, next);
    show("ergebnis");
    try { $("erg-titel").focus({ preventScroll: true }); } catch (e) {}
    if (C.AUTO && window.__gsAutoNext) window.__gsAutoNext(res);
  }

  /* ---------- starting ---------- */
  function start(s, extra) {
    var o = extra || {};
    if (s.story && C.slotsFor(s)) { o.team = picked.slice(); save.team[s.key] = picked.slice(); save.team.last = picked.slice(); C.store(); }
    if (/^z/.test(s.key)) o.coop = true;
    kap1Vorher = kap1Fertig();
    C.start(s, o);
  }
  function openMode(key) {
    var s = C.shiftByKey(key);
    if (!s) return;
    if (/^[bz]/.test(key)) openShift(s); else C.start(s, {});
  }

  /* ---------- clicks (and the space bar on a focused button) ---------- */
  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button, a") : null, id, k;
    if (!t) return;
    if (t.getAttribute("data-zeige")) {
      id = t.getAttribute("data-zeige");
      if (id === "karte") fillKarte();
      if (id === "werkstatt") { backFromShop = "start"; fillShop(); }
      if (id === "modi") fillModi();
      if (id === "schleifen") fillRibbons();
      if (id === "start" && C.MINI) fillStartMini();
      show(id); return;
    }
    if ((id = t.getAttribute("data-schicht"))) { openShift(C.shiftByKey(id)); return; }
    if ((id = t.getAttribute("data-modus"))) { openMode(id); return; }
    if ((id = t.getAttribute("data-helfer"))) {
      var slots = C.slotsFor(current), at = picked.indexOf(id);
      if (at !== -1) picked.splice(at, 1); else { if (picked.length >= slots) picked.shift(); picked.push(id); }
      fillTeam(current, C.teamFor(current), slots);
      var again = document.querySelector("[data-helfer='" + id + "']"); if (again) again.focus({ preventScroll: true });
      C.sfx("tick"); return;
    }
    if ((id = t.getAttribute("data-kauf"))) { buy("upg", id); return; }
    if ((id = t.getAttribute("data-deko"))) { buy("deko", id); return; }
    if ((id = t.getAttribute("data-schalter"))) { save.upgOff[id] = !save.upgOff[id]; C.store(); fillShop(); var b = document.querySelector("[data-schalter='" + id + "']"); if (b) b.focus({ preventScroll: true }); return; }
    if ((id = t.getAttribute("data-traum-tpl"))) { traum.tpl = id; fillTraum(); refocus("[data-traum-tpl='" + id + "']"); return; }
    if ((id = t.getAttribute("data-traum-menu"))) { k = traum.menu.indexOf(id); if (k !== -1) { if (traum.menu.length > 1) traum.menu.splice(k, 1); } else traum.menu.push(id); fillTraum(); refocus("[data-traum-menu='" + id + "']"); return; }
    if ((id = t.getAttribute("data-traum-team"))) { k = traum.team.indexOf(id); if (k !== -1) traum.team.splice(k, 1); else { if (traum.team.length >= 3) traum.team.shift(); traum.team.push(id); } fillTraum(); refocus("[data-traum-team='" + id + "']"); return; }
    if ((id = t.getAttribute("data-dekowahl"))) { C.arrangeAddDeko(id); return; }
    if (C.MINI) {
      if (t.id === "spielen") { openShift(nextKap1()); return; }
      if (t.id === "erg-weiter" && kap1Neu) { C.quit(); show("kapitelende"); try { $("kapitelende-titel").focus({ preventScroll: true }); } catch (e) {} return; }
    }
    switch (t.id) {
      case "spielen": openShift(nextStory()); return;
      case "schicht-los": start(current); return;
      case "schicht-einrichten": C.arrange(current.tpl, function () { openShift(current); }); return;
      case "schicht-zurueck": if (current && current.story) { fillKarte(); show("karte"); } else { fillModi(); show("modi"); } return;
      case "werkstatt-zurueck": if (backFromShop === "ergebnis" && lastRes) show("ergebnis"); else show("start"); return;
      case "traum-knopf": traum = null; fillTraum(); show("traum"); return;
      case "traum-los": save.traum = traum; C.store(); C.start(traumCfg(), { team: traum.team.slice(), traum: true }); return;
      case "traum-einrichten": save.traum = traum; C.store(); C.arrange(traum.tpl, function () { fillTraum(); show("traum"); }); return;
      case "dekowahl-zurueck": C.show(null); return;
      case "aufhoeren": C.quit(); fillKarte(); show("karte"); return;
      case "erg-nochmal": { var s0 = source(lastRes.cfg); if (s0.traum) C.start(traumCfg(), { team: traum ? traum.team.slice() : [], traum: true }); else if (s0.story || /^[bz]/.test(s0.key)) openShift(s0); else C.start(s0, {}); } return;
      case "erg-weiter": { var nx = nextAfter(source(lastRes.cfg)); if (nx) openShift(nx); } return;
      case "erg-werkstatt": backFromShop = "ergebnis"; fillShop(); show("werkstatt"); return;
      case "erg-karte": C.quit(); fillKarte(); show("karte"); return;
    }
  });
  function refocus(sel) { var b = document.querySelector(sel); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }

  /* the decoration chooser while arranging */
  function dekoWahl() {
    var owned = D.DEKO.filter(function (d) { return save.deko[d.id]; });
    $("dekowahl-liste").innerHTML = owned.map(function (d) { return "<button type=\"button\" class=\"golden__chip golden__chip--helfer\" data-dekowahl=\"" + d.id + "\">" + icon(d.bild) + esc(d.name) + "</button>"; }).join("") ||
      "<p class=\"golden__klein\">Kaufe zuerst Dekorationen in der Café-Werkstatt.</p>";
    C.show("dekowahl");
  }

  /* ---------- ?mini=1: chapter 1 «Ein perfekter Morgen», from the cookie card ----------
     The six shifts of chapter 1 exactly as in the story, on the café's real save: whatever
     is played here carries on in the full game, which opens from DARLINGS World. No
     Werkstatt, Traumcafé, «Mehr Spiele», ribbons, festival or treasure. When chapter 1 is
     done, a card points to DARLINGS World, where chapter 2 waits. */
  var START_BTNS = ["traum-knopf"], START_ZEIGE = ["werkstatt", "modi", "schleifen"];
  function miniSetup() {
    document.title = "Gold Standard – Ein perfekter Morgen – DARLINGS Cookies";
    var h1 = document.querySelector(".spiel__title"); if (h1) h1.textContent = "Gold Standard – Ein perfekter Morgen";
    var back = document.querySelector(".spiel__back"); if (back) { back.href = "../index.html#cookies"; back.textContent = "Zurück zu den Cookies"; }
    var st = $("start");
    st.querySelector("h2").textContent = "EIN PERFEKTER MORGEN";
    st.querySelector(".golden__startText > p:not(.golden__ober):not(.golden__kurz):not(.golden__kapfertig)").textContent =
      "«Ein perfektes Café führe ich natürlich ganz allein. Kochen, servieren, abwaschen: alles im Griff!» Kapitel 1 der Café-Geschichte: sechs Schichten im kleinen Café. Die gelben Tipps zeigen dir am Anfang, was als Nächstes dran ist.";
    START_BTNS.forEach(function (id) { $(id).hidden = true; });
    START_ZEIGE.forEach(function (z) { var b = st.querySelector("[data-zeige='" + z + "']"); if (b) b.hidden = true; });
    Array.prototype.forEach.call(document.querySelectorAll("#hilfe [data-voll]"), function (n) { n.hidden = true; });
    $("aufhoeren").textContent = "Zu Kapitel 1";
    $("erg-werkstatt").hidden = true;
    $("erg-karte").textContent = "Kapitel 1";
    $("karte-welt").hidden = true;
    document.querySelector("#karte h2").textContent = "Kapitel 1: Ein perfekter Morgen";
    fillStartMini();
  }
  /* the start card: play on, or (once chapter 1 is done) on to DARLINGS World */
  function fillStartMini() {
    var fertig = kap1Fertig(), angefangen = KAP1.shifts.some(function (s) { return C.isDone(s.key); });
    $("mini-fertig").hidden = !fertig;
    $("mini-fertig").textContent = "Kapitel 1 ist geschafft! Kapitel 2 wartet in der DARLINGS World. Dein Fortschritt ist gespeichert.";
    $("mini-welt").hidden = !fertig;
    $("spielen").hidden = fertig;
    $("spielen").textContent = angefangen ? "Weiter mit Kapitel 1" : "Spielen";
    var g = $("geschichte-knopf");
    g.className = "btn";
    g.textContent = fertig ? "Kapitel 1 nochmals spielen" : "Alle Schichten von Kapitel 1";
  }
  function miniResult(s, next) {
    kap1Neu = s.ch === 1 && !kap1Vorher && kap1Fertig();
    var w = $("erg-weiter");
    if (kap1Neu) { w.hidden = false; w.textContent = "Kapitel 1 geschafft! Weiter"; }
    else if (!next || next.ch !== 1) w.hidden = true;
  }
  if (C.MINI) miniSetup();
  else {
    /* the big café is reached from DARLINGS World: its way back leads there */
    var backW = document.querySelector(".spiel__back"); if (backW) { backW.href = "../welt.html"; backW.textContent = "Zur DARLINGS World"; }
  }

  GOLD.menue = { panels: PANELS, result: result, dekoWahl: dekoWahl, openShift: openShift, fillKarte: fillKarte };
  var erster = $("start").querySelector(".golden__knoepfe .btn--big:not([hidden])");
  try { if (erster) erster.focus({ preventScroll: true }); } catch (e) {}
})();
