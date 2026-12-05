/* =====================================================================
   DARLINGS World – the cards that open over the town
   (a building, the library, the Abenteuerpass, the quiz, choosing a
   figure, «Das grosse Fest» and the surprise for finding all six
   treasures).
   Arrow keys move between the buttons, the space bar presses one;
   everything can also be tapped.
   ===================================================================== */
(function () {
  "use strict";
  var W = window.DarlingsWelt;
  var panel = document.getElementById("panel"), inhalt = document.getElementById("panel-inhalt");
  var aufZu = null;          // called when a card closes (the town takes over again)
  var aufAvatar = null;      // called when another figure is chosen

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function knopf(text, fn, cls) {
    var b = el("button", "btn welt__wahl" + (cls ? " " + cls : ""), text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function link(text, href, fn, cls) {
    var a = el("a", "btn welt__wahl" + (cls ? " " + cls : ""), text);
    a.href = href;
    if (fn) a.addEventListener("click", fn);
    return a;
  }
  function bild(id, cls) {
    var i = el("img", cls || "welt__bild");
    i.src = "images/" + id + ".webp"; i.alt = ""; i.loading = "lazy";
    return i;
  }
  function kopf(id, cls) {           // first face of a portrait strip
    var d = el("span", cls || "welt__kopf");
    if (id === "the-sweetheart") d.style.backgroundImage = "url(images/the-sweetheart.webp)", d.classList.add("is-ganz");
    else { d.style.backgroundImage = "url(images/spiel/sh/" + id + "-kopf.webp)"; }
    d.setAttribute("aria-hidden", "true");
    return d;
  }

  function oeffne(bauen) {
    inhalt.textContent = "";
    bauen(inhalt);
    panel.hidden = false;
    inhalt.scrollTop = 0;
    var erst = inhalt.querySelector(".welt__wahl.is-start") || inhalt.querySelector(".welt__wahl");
    if (erst) erst.focus({ preventScroll: true });
    if (window.DarlingsTasten) window.DarlingsTasten.zeige({ pfeile: "alle", leer: "Wählen" });
  }
  function zu() {
    panel.hidden = true;
    inhalt.textContent = "";
    if (aufZu) aufZu();
  }
  function offen() { return !panel.hidden; }

  /* arrows move the focus, space presses */
  function taste(key) {
    var liste = Array.prototype.slice.call(inhalt.querySelectorAll(".welt__wahl")).filter(function (b) { return !b.disabled && b.offsetParent !== null; });
    if (!liste.length) return;
    var i = liste.indexOf(document.activeElement);
    if (key === " ") { (i >= 0 ? liste[i] : liste[0]).click(); return; }
    var vor = key === "ArrowDown" || key === "ArrowRight";
    i = i < 0 ? 0 : (i + (vor ? 1 : -1) + liste.length) % liste.length;
    liste[i].focus({ preventScroll: true });
    liste[i].scrollIntoView({ block: "nearest" });
  }

  function titel(text, sub) {
    var h = el("h2", "welt__titel", text); h.id = "panel-titel";
    var frag = document.createDocumentFragment(); frag.appendChild(h);
    if (sub) frag.appendChild(el("p", "welt__unter", sub));
    return frag;
  }
  function zurueck(box, text) {
    box.appendChild(knopf(text || "Zurück in die Stadt", zu, "btn--plain"));
  }

  /* ---------- a building ---------- */
  function fortschrittText(f, p) {
    switch (f.id) {
      case "golden-standard": return p.gs ? p.gs + (p.gs === 1 ? " Schicht" : " Schichten") + " geschafft. Das Café wächst." : "Das Café wartet auf seine erste Schicht.";
      case "choc-noir": return p.cn ? p.cn + (p.cn === 1 ? " Akte" : " Akten") + " gelöst." : "Auf dem Schreibtisch liegen ungelöste Akten.";
      case "dough-vinci": return p.dv ? p.dv + (p.dv === 1 ? " Kunstwerk" : " Kunstwerke") + " im Atelier." : "Die Leinwand ist noch leer. Noch.";
      case "charming-churro": return p.cc ? p.cc + (p.cc === 1 ? " Auftritt" : " Auftritte") + " getanzt. Die Plakate hängen schon." : "Die Bühne ist frei.";
      case "biscoff-break": return p.bb ? p.bb + (p.bb === 1 ? " Maschine" : " Maschinen") + " läuft wieder. Irgendwie." : "In der Werkstatt dreht sich noch nichts.";
      case "the-sweetheart":
        if (p.shAb) return p.shAb + " von " + Math.max(p.shAb, p.shAlle || 4) + (p.shAb === 1 ? " Abenteuer" : " Abenteuern") + " erlebt" + (p.shWerte ? ", " + p.shWerte + " von 16 im Herzenskompass." : ".") + " Du wählst, welches als Nächstes kommt.";
        return p.sh ? "Das Fest: Teil " + Math.min(10, p.sh + 1) + " von 10 wartet. Und neue Abenteuer warten in Sweethearts Buch." : "Sweethearts Abenteuerbuch: Such dir aus, wo du anfängst.";
    }
    return "";
  }
  function gebaeude(f) {
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--haus";
      box.style.setProperty("--farbe", f.farbe);
      var kopfzeile = el("div", "welt__haus");
      kopfzeile.appendChild(bild(f.id, "welt__haus-bild"));
      var t = el("div", "welt__haus-text");
      t.appendChild(el("p", "welt__ort", f.ort));
      var h = el("h2", "welt__titel", f.titel); h.id = "panel-titel"; t.appendChild(h);
      t.appendChild(el("p", "welt__satz", f.satz));
      t.appendChild(el("p", "welt__stand", fortschrittText(f, W.fortschritt())));
      kopfzeile.appendChild(t);
      box.appendChild(kopfzeile);
      var teil = G ? G.FEST.teile.filter(function (x) { return x.wer === f.id; })[0] : null;
      if (teil) {
        var fest = el("p", "welt__festzeile" + (G.festFertig(teil.id) ? " is-da" : ""));
        fest.appendChild(el("b", "", G.FEST.titel + ", Teil " + teil.nr + ": «" + teil.titel + "» "));
        fest.appendChild(document.createTextNode(G.festFertig(teil.id) ? "✓ erlebt." : "wartet in diesem Spiel."));
        box.appendChild(fest);
      }
      var reihe = el("div", "welt__knoepfe");
      reihe.appendChild(link("Spiel starten", f.spiel, function () { W.merkeSpiel(f.id); }, "is-start"));
      if (G && f.id === "the-sweetheart") reihe.appendChild(knopf(G.FEST.titel, festKarte, "btn--plain"));
      zurueck(reihe);
      box.appendChild(reihe);
    });
  }

  /* ---------- the library ---------- */
  function bibliothek() {
    oeffne(function (box) {
      box.className = "welt__karte";
      box.appendChild(titel("Die Bibliothek", "Hier steht alles über dich und die DARLINGS."));
      var reihe = el("div", "welt__knoepfe welt__knoepfe--senkrecht");
      reihe.appendChild(knopf("Mein Abenteuerpass", pass, "is-start"));
      reihe.appendChild(knopf("Welcher DARLING steckt in dir?", function () { quiz(0, null); }));
      reihe.appendChild(knopf("Figur wählen", figurWahl));
      zurueck(reihe);
      box.appendChild(reihe);
    });
  }

  /* ---------- the Abenteuerpass ---------- */
  function pass() {
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--pass";
      var liste = W.staerken(), n = liste.filter(function (s) { return s.da; }).length;
      /* painted header: Sweetheart, the title banner and Churro (decoration; the heading stays text) */
      var deko = el("div", "welt__passkopf"); deko.setAttribute("aria-hidden", "true");
      ["kopf-sweetheart", "titel-pass", "kopf-churro"].forEach(function (n) { var b = el("img", "welt__passkopf-" + (n === "titel-pass" ? "titel" : "kopf")); b.src = "images/knobel/sticker/" + n + ".webp"; b.alt = ""; deko.appendChild(b); });
      box.appendChild(deko);
      box.appendChild(titel("Mein Abenteuerpass"));
      box.appendChild(el("p", "welt__motto", "A little different. A lot to love.")).lang = "en";
      var zahl = el("p", "welt__zahl"); zahl.appendChild(el("span", "", "Entdeckte Stärken ")); zahl.appendChild(el("strong", "", n + "/9"));
      box.appendChild(zahl);
      var gitter = el("ul", "welt__staerken");
      liste.forEach(function (s) {
        var li = el("li", "welt__staerke" + (s.da ? " is-da" : ""));
        if (s.wer) li.appendChild(kopf(s.wer)); else li.appendChild(el("span", "welt__kopf welt__kopf--stern", s.da ? "★" : "☆"));
        var t = el("div", "welt__staerke-text");
        t.appendChild(el("strong", "", s.name));
        t.appendChild(el("span", "", s.da ? s.text : "Noch zu entdecken: " + s.wie));
        li.appendChild(t);
        gitter.appendChild(li);
      });
      box.appendChild(gitter);

      /* the treasures, and one of them hides right here */
      var schatz = el("div", "welt__schaetze");
      schatz.appendChild(el("p", "welt__schaetze-titel", "Versteckte Schätze: " + W.gefunden().length + " von " + W.SCHAETZE.length));
      var reihe = el("ul", "welt__schatzreihe");
      var hat = W.gefunden();
      W.SCHAETZE.forEach(function (s) {
        var li = el("li", "welt__schatz" + (hat.indexOf(s.id) !== -1 ? " is-da" : ""));
        if (hat.indexOf(s.id) !== -1) { li.innerHTML = W.schatzIcon(s.id); li.title = s.name; li.setAttribute("aria-label", s.name); }
        else { li.textContent = "?"; li.setAttribute("aria-label", "noch nicht gefunden"); }
        reihe.appendChild(li);
      });
      schatz.appendChild(reihe);
      var fehlt = W.SCHAETZE.filter(function (s) { return hat.indexOf(s.id) === -1; });
      if (fehlt.length) {
        schatz.appendChild(el("p", "welt__klein", "Jeder Schatz hat sich im Spiel eines anderen DARLINGS versteckt. Schau genau hin!"));
        var wo = el("ul", "welt__schatzwo");
        fehlt.forEach(function (s) { if (s.spiel) wo.appendChild(el("li", "", s.name + ": irgendwo in " + s.spiel + ".")); });
        schatz.appendChild(wo);
      } else {
        /* all six found: the surprise is opened right here in the pass */
        schatz.appendChild(el("p", "welt__klein", "Alle sechs Schätze gefunden! Dafür gibt es eine Überraschung."));
        var uk = el("div", "welt__knoepfe");
        uk.appendChild(knopf("Die Überraschung ansehen", ueberraschung));
        schatz.appendChild(uk);
      }
      box.appendChild(schatz);

      /* the Knobelfabrik stickers (js/knobel/katalog.js reads the Knobelfabrik save) */
      var BK = window.KnobelKatalog;
      if (BK) {
        var st = BK.sticker(), da = st.filter(function (x) { return x.da; }).length;
        var bc = el("div", "welt__schaetze welt__knobelfabrik");
        bc.appendChild(el("p", "welt__schaetze-titel", "Knobelfabrik: Sticker " + da + " von " + st.length));
        bc.appendChild(el("p", "welt__klein", "Für Ausprobieren, Entdecken und Wiederkommen. Kein Test, keine Punkte."));
        var bl = el("ul", "welt__sticker");
        st.forEach(function (s) {
          var li = el("li", "welt__stickerkarte" + (s.da ? " is-da" : ""));
          if (s.bild) {
            var im = el("img", "welt__stickerbild"); im.src = s.bild; im.alt = ""; im.loading = "lazy"; li.appendChild(im);
          } else li.appendChild(el("span", "welt__kopf welt__kopf--stern", s.da ? "★" : "☆"));
          var t = el("div", "welt__staerke-text");
          t.appendChild(el("strong", "", s.name));
          t.appendChild(el("span", "", s.da ? s.text : "Noch zu entdecken: " + s.wie));
          li.appendChild(t); bl.appendChild(li);
        });
        bc.appendChild(bl);
        box.appendChild(bc);
      }

      box.appendChild(el("p", "welt__motto-lang", "Jeder hat seine Stärken. Jeder hat seine Eigenheiten. Und genau diese machen ihn zu einem DARLING."));
      box.appendChild(el("p", "welt__klein", "Dein Pass bleibt nur auf diesem Gerät. Es gibt keine Rangliste."));
      var k = el("div", "welt__knoepfe");
      zurueck(k);
      k.firstChild.classList.add("is-start");
      box.appendChild(k);
    });
  }

  /* ---------- Welcher DARLING steckt in dir? ----------
     Twelve everyday situations. Every answer counts 2 points for one DARLING and 1 point for
     another; the wording never names a DARLING's hobby, so the answers don't give away who they
     belong to. The order of the answers is shuffled every time. Every DARLING is the main answer
     exactly 8 times and the second answer exactly 8 times, so nobody is favoured.
     g = Gold Standard, n = Choc Noir, v = Dough Vinci, c = Charming Churro, b = Biscoff Break,
     s = Sweetheart. */
  var KURZ = { g: "golden-standard", n: "choc-noir", v: "dough-vinci", c: "charming-churro", b: "biscoff-break", s: "the-sweetheart" };
  var FRAGEN = [
    { f: "Ihr baut zusammen ein Lager im Wald. Was machst du zuerst?", a: [
      ["Ich schaue mir den Platz genau an.", "n", "g"], ["Ich sage, wer was holt.", "g", "s"],
      ["Ich fange einfach an und probiere, was hält.", "b", "v"], ["Ich überlege, wie es am Ende aussehen soll.", "v", "n"]] },
    { f: "Ein neues Kind kommt in deine Klasse.", a: [
      ["Ich zeige ihm, wo alles ist.", "g", "s"], ["Ich frage, was es gerne macht.", "s", "c"],
      ["Ich mache etwas Lustiges, damit es lacht.", "c", "b"], ["Ich warte zuerst ab und schaue, wie es so ist.", "n", "b"]] },
    { f: "Du bekommst ein Geschenk, das du noch nicht kennst.", a: [
      ["Ich lese zuerst die Anleitung.", "g", "n"], ["Ich drehe es hin und her, bis ich weiss, wie es geht.", "b", "n"],
      ["Ich überlege, was man noch alles daraus machen könnte.", "v", "b"], ["Ich zeige es sofort allen.", "c", "v"]] },
    { f: "Im Schulzimmer wird es plötzlich ganz laut.", a: [
      ["Ich merke, wer gerade traurig oder wütend ist.", "s", "n"], ["Ich schlage vor, wie es wieder ruhig wird.", "g", "s"],
      ["Ich will wissen, wie es angefangen hat.", "n", "g"], ["Ich mache ein bisschen mit, es ist ja auch lustig.", "c", "b"]] },
    { f: "Es regnet den ganzen Samstag.", a: [
      ["Ich erfinde ein neues Spiel.", "v", "c"], ["Ich mache es mir gemütlich und lade jemanden ein.", "s", "c"],
      ["Ich nehme mir etwas vor, an dem ich lange tüfteln kann.", "b", "g"], ["Ich male mir aus, was man im Regen alles erleben könnte.", "v", "n"]] },
    { f: "Ihr verliert ein Spiel ganz knapp.", a: [
      ["Ich sage: «Nochmal! Ich habe schon eine Idee.»", "b", "c"], ["Ich schaue, ob es allen im Team gut geht.", "s", "g"],
      ["Ich überlege, was wir das nächste Mal anders machen.", "g", "n"], ["Ich finde: Hauptsache, es war lustig!", "c", "v"]] },
    { f: "Du darfst eine Wand im Schulhaus gestalten.", a: [
      ["Etwas, das noch niemand gesehen hat.", "v", "c"], ["Etwas, das allen ein gutes Gefühl gibt.", "s", "v"],
      ["Etwas mit versteckten Dingen zum Suchen.", "n", "v"], ["Etwas, das sich bewegt oder leuchtet.", "b", "c"]] },
    { f: "Was würden deine Freunde über dich sagen?", a: [
      ["Auf mich kann man sich verlassen.", "g", "s"], ["Mit mir wird es nie langweilig.", "c", "v"],
      ["Mir fällt auf, wenn etwas nicht stimmt.", "n", "s"], ["Ich gebe nicht so schnell auf.", "b", "g"]] },
    { f: "Ihr plant ein Fest.", a: [
      ["Ich schreibe die Liste, damit nichts fehlt.", "g", "n"], ["Ich sorge für gute Stimmung.", "c", "s"],
      ["Ich achte darauf, dass niemand allein herumsteht.", "s", "c"], ["Ich mache die Dekoration selbst.", "v", "b"]] },
    { f: "Dir ist etwas schiefgegangen.", a: [
      ["Ich sage es gleich und entschuldige mich.", "s", "g"], ["Ich will verstehen, wie das passiert ist.", "n", "b"],
      ["Ich probiere es nochmal, diesmal ganz anders.", "b", "v"], ["Ich rede mit jemandem darüber, dem ich vertraue.", "s", "n"]] },
    { f: "Auf dem Schulweg findest du einen geheimnisvollen Zettel.", a: [
      ["Ich versuche herauszufinden, wem er gehört.", "n", "g"], ["Ich denke mir eine Geschichte dazu aus.", "v", "c"],
      ["Ich lese ihn den anderen vor, mit verstellter Stimme.", "c", "v"], ["Ich bringe ihn dorthin, wo man ihn sucht.", "g", "s"]] },
    { f: "Was macht dich so richtig froh?", a: [
      ["Wenn ich etwas ganz Eigenes gemacht habe.", "v", "b"], ["Wenn andere mit mir lachen.", "c", "s"],
      ["Wenn endlich etwas klappt, an dem ich lange gewerkelt habe.", "b", "g"], ["Wenn ich etwas herausgefunden habe.", "n", "b"]] }
  ];
  /* The result: one DARLING, described so that the player can be proud of it. */
  var STAERKEN = {
    "golden-standard": { text: "Du behältst den Überblick, auch wenn es drunter und drüber geht. Du machst einen Plan, packst mit an und denkst daran, dass am Ende alle dabei sind. Auf dich kann man sich verlassen, und das merken die anderen.",
      chips: ["Verlässlich", "Organisiert", "Packt mit an"] },
    "choc-noir": { text: "Du schaust genau hin, wo andere schnell vorbeigehen. Du willst wissen, wie Dinge wirklich zusammenhängen, und denkst nach, bevor du entscheidest. Mit deinem scharfen Blick findest du Lösungen, die anderen entgehen.",
      chips: ["Aufmerksam", "Klug", "Ruhig"] },
    "dough-vinci": { text: "In deinem Kopf steckt eine ganze Welt voller Ideen. Du siehst Möglichkeiten, wo andere nur einen Klecks sehen, und traust dich, Dinge anders zu machen. Mit dir wird die Welt ein bisschen bunter.",
      chips: ["Fantasievoll", "Mutig", "Kreativ"] },
    "charming-churro": { text: "Wo du bist, wird gelacht. Du bringst Schwung mit, traust dich, Dinge zu zeigen, und steckst andere mit deiner Freude an. Du machst aus einem gewöhnlichen Tag etwas Besonderes.",
      chips: ["Fröhlich", "Selbstbewusst", "Steckt andere an"] },
    "biscoff-break": { text: "Du gibst nicht auf, wenn etwas nicht gleich klappt. Du probierst, tüftelst und findest Wege, an die vorher niemand gedacht hat. Und wenn etwas schiefgeht, lachst du darüber und versuchst es nochmal.",
      chips: ["Erfinderisch", "Dranbleiber", "Gelassen"] },
    "the-sweetheart": { text: "Du merkst, wie es den anderen geht, oft schon, bevor sie etwas sagen. Du hörst zu, bist freundlich und sorgst dafür, dass sich niemand allein fühlt. Ein grosses Herz ist eine grosse Stärke.",
      chips: ["Einfühlsam", "Freundlich", "Hört zu"] }
  };
  function mischen(liste) {
    var a = liste.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quiz(nr, punkte) {
    punkte = punkte || {};
    if (nr >= FRAGEN.length) return quizErgebnis(punkte);
    var q = FRAGEN[nr];
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--quiz";
      box.appendChild(titel("Welcher DARLING steckt in dir?", "Frage " + (nr + 1) + " von " + FRAGEN.length));
      if (nr === 0) box.appendChild(el("p", "welt__klein", "Es gibt keine richtigen und keine falschen Antworten. Wähl einfach, was am ehesten zu dir passt."));
      box.appendChild(el("p", "welt__frage", q.f));
      var reihe = el("div", "welt__knoepfe welt__knoepfe--senkrecht");
      mischen(q.a).forEach(function (a, i) {
        reihe.appendChild(knopf(a[0], function () {
          var haupt = KURZ[a[1]], neben = KURZ[a[2]];
          punkte[haupt] = (punkte[haupt] || 0) + 2;
          punkte[neben] = (punkte[neben] || 0) + 1;
          punkte["_" + haupt] = (punkte["_" + haupt] || 0) + 1;      // how often it was the main answer
          quiz(nr + 1, punkte);
        }, "btn--plain welt__antwort" + (i === 0 ? " is-start" : "")));
      });
      box.appendChild(reihe);
    });
  }
  function quizErgebnis(punkte) {
    var los = {};
    var ids = W.FIGUREN.map(function (f) { los[f.id] = Math.random(); return f.id; }).sort(function (a, b) {
      return (punkte[b] || 0) - (punkte[a] || 0) || (punkte["_" + b] || 0) - (punkte["_" + a] || 0) || los[a] - los[b];
    });
    var id = ids[0], f = W.figur(id), st = STAERKEN[id];
    var w = W.lesen(); w.quiz = [id]; W.schreiben(w);
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--quiz";
      box.appendChild(titel("Ein bisschen DARLING steckt in uns allen.", "Von allen DARLINGS steckt etwas in dir. Am meisten teilst du mit:"));
      var einer = el("div", "welt__ergebnis");
      einer.style.setProperty("--farbe", f.farbe);
      einer.appendChild(bild(id, "welt__ergebnis-bild"));
      var t = el("div", "welt__ergebnis-text");
      t.appendChild(el("strong", "welt__ergebnis-name", f.name));
      t.appendChild(el("p", "", st.text));
      var chips = el("ul", "welt__chips");
      st.chips.forEach(function (c) { chips.appendChild(el("li", "", c)); });
      t.appendChild(chips);
      einer.appendChild(t);
      box.appendChild(einer);
      box.appendChild(el("p", "welt__klein", "Das ist ein Spiel, kein Test. Morgen antwortest du vielleicht ganz anders, und das ist gut so."));
      var reihe = el("div", "welt__knoepfe");
      reihe.appendChild(knopf("Als " + f.name + " spazieren", function () { waehle(id); }, "is-start"));
      reihe.appendChild(knopf("Nochmal spielen", function () { quiz(0, null); }, "btn--plain"));
      zurueck(reihe);
      box.appendChild(reihe);
    });
  }

  /* ---------- choosing a figure ---------- */
  function waehle(id) {
    var w = W.lesen(); w.avatar = id; W.schreiben(w);
    if (aufAvatar) aufAvatar(id);
    W.toast("Du spazierst jetzt als " + W.figur(id).name + " durch die Stadt.");
    zu();
  }
  function figurWahl() {
    var jetzt = W.lesen().avatar || "the-sweetheart";
    oeffne(function (box) {
      box.className = "welt__karte";
      box.appendChild(titel("Figur wählen", "Mit wem möchtest du durch die Stadt spazieren?"));
      var gitter = el("div", "welt__figuren");
      W.FIGUREN.forEach(function (f) {
        var b = el("button", "welt__wahl welt__figur" + (f.id === jetzt ? " is-start is-jetzt" : ""));
        b.type = "button"; b.style.setProperty("--farbe", f.farbe);
        b.appendChild(bild(f.id, "welt__figur-bild"));
        b.appendChild(el("span", "", f.name));
        b.addEventListener("click", function () { waehle(f.id); });
        gitter.appendChild(b);
      });
      box.appendChild(gitter);
      var reihe = el("div", "welt__knoepfe");
      zurueck(reihe);
      box.appendChild(reihe);
    });
  }

  /* ---------- «Das grosse Fest» ---------- */
  var G = window.DarlingsGemeinsam || null;
  function festKarte() {
    if (!G) return;
    var F = G.FEST, st = G.festStand();
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--fest";
      box.appendChild(titel(F.titel + ": " + F.untertitel, "Teil " + st.n + " von " + F.teile.length + " erlebt"));
      box.appendChild(el("p", "welt__festtext", F.text));
      var liste = el("ol", "welt__festliste");
      F.teile.forEach(function (t) {
        var da = st.fertig.indexOf(t.id) !== -1, f = W.figur(t.wer);
        var li = el("li", "welt__festteil" + (da ? " is-da" : ""));
        li.style.setProperty("--farbe", f ? f.farbe : "#F2B632");
        li.appendChild(kopf(t.wer));
        var d = el("div", "welt__festteil-text");
        d.appendChild(el("strong", "", t.nr + ". " + t.titel + (da ? " ✓" : "")));
        d.appendChild(el("span", "", da ? t.kurz : t.offen));
        if (!da) d.appendChild(el("small", "", "Wo? " + t.wo));
        li.appendChild(d);
        if (!da && f) li.appendChild(link("Hin!", f.spiel, function () { W.merkeSpiel(f.id); }, "btn--plain welt__festlos"));
        liste.appendChild(li);
      });
      box.appendChild(liste);
      box.appendChild(el("p", "welt__klein", st.alle ? "Alle sechs Teile sind erlebt. Das Fest kann beginnen!" :
        "Du kannst die Teile in jeder Reihenfolge spielen. Jeder erzählt etwas, das die anderen nicht wissen. Auf dem Festplatz siehst du, was schon da ist."));
      var reihe = el("div", "welt__knoepfe");
      if (st.alle) reihe.appendChild(knopf("Das Fest beginnt!", finale, "is-start"));
      zurueck(reihe);
      if (!st.alle) reihe.firstChild.classList.add("is-start");
      box.appendChild(reihe);
    });
  }
  function finale() {
    if (!G || !G.festStand().alle) return;
    zu();
    G.festFinale(function () { festKarte(); });
  }

  /* ---------- the surprise for all six treasures ---------- */
  var COMIC = [
    ["golden-standard", "«Meine Rosette! Ich hatte sie nur kurz zum Polieren hingelegt …»"],
    ["biscoff-break", "«Und meine Tasse! Ich habe sie überall gesucht. Ausser dort, wo sie war.»"],
    ["choc-noir", "«Meine Lupe. Gut gemacht. Du wärst eine ausgezeichnete Detektivin. Oder ein ausgezeichneter Detektiv.»"],
    ["dough-vinci", "«Mein Lieblingspinsel! Jetzt male ich dir ein Bild. Ein grosses. Ein sehr buntes.»"],
    ["charming-churro", "«Meine Musiknote! Ohne sie war mein Lied ganz still.»"],
    ["the-sweetheart", "«Du hast alles gefunden. Danke, dass du so genau hingeschaut hast.»"]
  ];
  function ueberraschung() {
    var w = W.lesen(); w.ueberraschung = true; W.schreiben(w);
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--comic";
      box.appendChild(titel("Die DARLINGS sagen Danke!", "Du hast alle sechs Schätze gefunden."));
      var comic = el("ol", "welt__comic");
      COMIC.forEach(function (c, i) {
        var f = W.figur(c[0]), li = el("li", "welt__bildchen");
        li.style.setProperty("--farbe", f.farbe); li.style.animationDelay = (i * 0.25) + "s";
        var schatz = el("span", "welt__bildchen-schatz"), sz = W.SCHAETZE.filter(function (x) { return x.wer === c[0]; })[0]; schatz.innerHTML = sz ? W.schatzIcon(sz.id) : "";
        li.appendChild(schatz);
        li.appendChild(bild(c[0], "welt__bildchen-bild"));
        li.appendChild(el("p", "", c[1]));
        comic.appendChild(li);
      });
      box.appendChild(comic);
      box.appendChild(el("p", "welt__motto-lang", "Verschiedene Stärken. Eine Stadt. Lauter DARLINGS."));
      var reihe = el("div", "welt__knoepfe");
      zurueck(reihe);
      reihe.firstChild.classList.add("is-start");
      box.appendChild(reihe);
    });
  }

  window.WeltPanels = {
    gebaeude: gebaeude, bibliothek: bibliothek, pass: pass, quiz: function () { quiz(0, null); }, figur: figurWahl, fest: festKarte, finale: finale,
    ueberraschung: ueberraschung, zu: zu, offen: offen, taste: taste,
    beiZu: function (fn) { aufZu = fn; }, beiAvatar: function (fn) { aufAvatar = fn; }
  };
})();
