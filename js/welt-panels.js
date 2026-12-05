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
      if (G) reihe.appendChild(knopf(G.FEST.titel, festKarte));
      reihe.appendChild(knopf("Welcher DARLING steckt in dir?", function () { quiz(0, null); }));
      reihe.appendChild(knopf("Figur wählen", figurWahl));
      if (W.gefunden().length === W.SCHAETZE.length) reihe.appendChild(knopf("Die Überraschung", ueberraschung));
      if (G && G.festStand().alle) reihe.appendChild(knopf("Das Fest-Finale", finale));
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

  /* ---------- Welcher DARLING steckt in dir? ---------- */
  var FRAGEN = [
    { f: "Deine Freunde möchten zusammen etwas unternehmen. Was machst du?", a: [
      ["Ich schmiede einen Plan.", "golden-standard", "choc-noir"], ["Ich habe eine verrückte neue Idee!", "dough-vinci", "biscoff-break"],
      ["Ich frage, worauf alle Lust haben.", "the-sweetheart", "golden-standard"], ["Ich schlage vor: Wir tanzen!", "charming-churro", "dough-vinci"]] },
    { f: "Etwas geht kaputt. Was tust du?", a: [
      ["Ich schraube sofort daran herum.", "biscoff-break", "golden-standard"], ["Ich finde heraus, wie es passiert ist.", "choc-noir", "biscoff-break"],
      ["Ich mache etwas Neues daraus.", "dough-vinci", "charming-churro"], ["Ich tröste den, dem es gehört.", "the-sweetheart", "charming-churro"]] },
    { f: "Auf dem Pausenplatz sitzt jemand ganz allein.", a: [
      ["Ich setze mich dazu und höre zu.", "the-sweetheart", "golden-standard"], ["Ich bringe ihn mit einem Witz zum Lachen.", "charming-churro", "biscoff-break"],
      ["Ich frage, ob er bei unserem Spiel mitmacht.", "golden-standard", "charming-churro"], ["Ich schaue erst genau, was los ist.", "choc-noir", "the-sweetheart"]] },
    { f: "Du hast einen freien Nachmittag.", a: [
      ["Ich male, baue oder bastle etwas.", "dough-vinci", "biscoff-break"], ["Ich löse Rätsel oder lese einen Krimi.", "choc-noir", "golden-standard"],
      ["Ich übe einen Tanz oder ein Lied.", "charming-churro", "the-sweetheart"], ["Ich backe etwas für meine Freunde.", "golden-standard", "the-sweetheart"]] },
    { f: "Eure Klasse macht eine Aufführung.", a: [
      ["Ich will ganz vorne auf die Bühne!", "charming-churro", "dough-vinci"], ["Ich male die Kulissen.", "dough-vinci", "the-sweetheart"],
      ["Ich sorge dafür, dass alle wissen, wann sie dran sind.", "golden-standard", "choc-noir"], ["Ich kümmere mich um Licht und Technik.", "biscoff-break", "choc-noir"]] },
    { f: "Ein Plan klappt nicht. Was jetzt?", a: [
      ["Ich probiere einfach etwas anderes.", "biscoff-break", "dough-vinci"], ["Ich überlege genau, woran es lag.", "choc-noir", "golden-standard"],
      ["Ich lache darüber und mache weiter.", "charming-churro", "biscoff-break"], ["Ich frage jemanden um Hilfe.", "the-sweetheart", "golden-standard"]] },
    { f: "Was magst du am liebsten?", a: [
      ["Wenn alles schön ordentlich ist.", "golden-standard", "choc-noir"], ["Wenn es bunt und überraschend ist.", "dough-vinci", "charming-churro"],
      ["Wenn ein Geheimnis gelöst wird.", "choc-noir", "biscoff-break"], ["Wenn sich alle wohlfühlen.", "the-sweetheart", "biscoff-break"]] }
  ];
  var WARUM = {
    "golden-standard": "Wie Gold Standard hast du gern einen Plan und sorgst dafür, dass es allen gut geht.",
    "choc-noir": "Wie Choc Noir schaust du genau hin, bevor du entscheidest.",
    "dough-vinci": "Wie Dough Vinci siehst du überall Ideen, auch in einem Klecks.",
    "charming-churro": "Wie Charming Churro bringst du Schwung und Freude mit.",
    "biscoff-break": "Wie Biscoff Break gibst du nicht auf und findest ungewöhnliche Wege.",
    "the-sweetheart": "Wie Sweetheart merkst du, wie es den anderen geht."
  };
  function quiz(nr, punkte) {
    punkte = punkte || {};
    if (nr >= FRAGEN.length) return quizErgebnis(punkte);
    var q = FRAGEN[nr];
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--quiz";
      box.appendChild(titel("Welcher DARLING steckt in dir?", "Frage " + (nr + 1) + " von " + FRAGEN.length));
      var bilder = el("div", "welt__quizbilder");
      q.a.forEach(function (a) { bilder.appendChild(kopf(a[1], "welt__kopf welt__kopf--klein")); });
      box.appendChild(bilder);
      box.appendChild(el("p", "welt__frage", q.f));
      var reihe = el("div", "welt__knoepfe welt__knoepfe--senkrecht");
      q.a.forEach(function (a, i) {
        reihe.appendChild(knopf(a[0], function () {
          punkte[a[1]] = (punkte[a[1]] || 0) + 2;
          punkte[a[2]] = (punkte[a[2]] || 0) + 1;
          quiz(nr + 1, punkte);
        }, "btn--plain welt__antwort" + (i === 0 ? " is-start" : "")));
      });
      box.appendChild(reihe);
    });
  }
  function quizErgebnis(punkte) {
    var ids = W.FIGUREN.map(function (f) { return f.id; }).sort(function (a, b) { return (punkte[b] || 0) - (punkte[a] || 0); }).slice(0, 3);
    var w = W.lesen(); w.quiz = ids; W.schreiben(w);
    oeffne(function (box) {
      box.className = "welt__karte welt__karte--quiz";
      box.appendChild(titel("Ein bisschen DARLING steckt in uns allen.", "In dir stecken besonders viel von diesen dreien:"));
      var drei = el("ul", "welt__drei");
      ids.forEach(function (id) {
        var f = W.figur(id), li = el("li", "welt__einer");
        li.style.setProperty("--farbe", f.farbe);
        li.appendChild(bild(id, "welt__einer-bild"));
        li.appendChild(el("strong", "", f.name));
        li.appendChild(el("span", "", WARUM[id]));
        drei.appendChild(li);
      });
      box.appendChild(drei);
      box.appendChild(el("p", "welt__klein", "Das ist ein Spiel, kein Test. Morgen antwortest du vielleicht ganz anders, und das ist gut so."));
      var reihe = el("div", "welt__knoepfe");
      ids.forEach(function (id, i) {
        reihe.appendChild(knopf("Als " + W.figur(id).name + " spazieren", function () { waehle(id); }, i === 0 ? "is-start" : "btn--plain"));
      });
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
