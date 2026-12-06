/* =====================================================================
   DARLINGS – glass buttons for touch screens (shared by all mini games)

   On a phone or tablet the game fills the screen and see-through buttons
   lie on top of it. A button does exactly what the key of the same name
   does: it sends a real "keydown" when pressed and "keyup" when let go,
   so a game only has to listen to the keyboard.

   DarlingsTasten.touch            true on touch devices (or with ?tasten=1)
   DarlingsTasten.zeige(config)    show buttons (does nothing without touch)
       config.pfeile   "alle" | "lr" | "ud" | false   arrow keys
       config.leer     label for the space bar button, or false
       config.extra    [{ key: "1", label: "1", farbe: "#e33" }, …]
                       (key is what event.key reports; letters lower case)
       config.ziel     element the key events are sent to (default: body)
   DarlingsTasten.aus()            hide the buttons (menus, text panels)
   DarlingsTasten.voll(el, on)     let the stage element fill the screen
   DarlingsTasten.nurTippen()      this page is played by tapping (a town map,
                                   a house to walk through): zeige() then shows
                                   nothing, so no glass button covers the picture
   ===================================================================== */
(function () {
  "use strict";

  var forced = /[?&]tasten=1/.test(location.search);
  /* A finger is the main pointer (phone, tablet). A laptop that merely has a
     touch screen keeps the normal view with keyboard and mouse. */
  var mq = window.matchMedia ? function (q) { return window.matchMedia(q).matches; } : function () { return false; };
  var touch = forced || mq("(pointer: coarse)") ||
    ((("ontouchstart" in window) || navigator.maxTouchPoints > 0) && !mq("(pointer: fine)"));

  var ARROWS = {
    up:    { key: "ArrowUp",    code: "ArrowUp",    keyCode: 38, label: "↑", name: "Pfeil nach oben" },
    left:  { key: "ArrowLeft",  code: "ArrowLeft",  keyCode: 37, label: "←", name: "Pfeil nach links" },
    down:  { key: "ArrowDown",  code: "ArrowDown",  keyCode: 40, label: "↓", name: "Pfeil nach unten" },
    right: { key: "ArrowRight", code: "ArrowRight", keyCode: 39, label: "→", name: "Pfeil nach rechts" }
  };
  var SPACE = { key: " ", code: "Space", keyCode: 32 };

  var root = null;
  var signature = "";
  var nurTipp = false;      // the page is played by tapping only (see nurTippen)
  var target = null;
  var held = [];            // keys that are down right now

  function describe(extra) {
    var key = String(extra.key);
    var code = extra.code;
    var keyCode = extra.keyCode;
    if (!code) {
      if (/^[0-9]$/.test(key)) code = "Digit" + key;
      else if (/^[a-z]$/i.test(key)) code = "Key" + key.toUpperCase();
      else code = key;
    }
    if (!keyCode) keyCode = /^[a-z0-9]$/i.test(key) ? key.toUpperCase().charCodeAt(0) : 0;
    return { key: key, code: code, keyCode: keyCode };
  }

  function send(type, k) {
    var event;
    try {
      event = new KeyboardEvent(type, { key: k.key, code: k.code, bubbles: true, cancelable: true });
      Object.defineProperty(event, "keyCode", { get: function () { return k.keyCode; } });
      Object.defineProperty(event, "which", { get: function () { return k.keyCode; } });
    } catch (e) {
      return;
    }
    (target || document.body).dispatchEvent(event);
  }

  function press(k, node) {
    if (held.indexOf(k) < 0) held.push(k);
    node.classList.add("is-down");
    send("keydown", k);
  }

  function release(k, node) {
    var i = held.indexOf(k);
    if (i < 0) return;
    held.splice(i, 1);
    if (node) node.classList.remove("is-down");
    send("keyup", k);
  }

  function releaseAll() {
    held.slice().forEach(function (k) { release(k, null); });
    if (root) {
      Array.prototype.forEach.call(root.querySelectorAll(".is-down"), function (n) { n.classList.remove("is-down"); });
    }
  }

  function button(k, label, cls, name) {
    var node = document.createElement("button");
    node.type = "button";
    node.className = "taste " + (cls || "");
    node.textContent = label;
    node.setAttribute("aria-label", name || label);
    node.tabIndex = -1;
    node.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      try { node.setPointerCapture(event.pointerId); } catch (e) { /* older browsers */ }
      press(k, node);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
      node.addEventListener(type, function () { release(k, node); });
    });
    node.addEventListener("contextmenu", function (event) { event.preventDefault(); });
    return node;
  }

  function build(config) {
    if (!root) {
      root = document.createElement("div");
      root.className = "tasten";
      document.body.appendChild(root);
    }
    root.textContent = "";

    var left = document.createElement("div");
    left.className = "tasten__links";
    var right = document.createElement("div");
    right.className = "tasten__rechts";

    var which = config.pfeile === true ? "alle" : config.pfeile;
    if (which) {
      var pad = document.createElement("div");
      pad.className = "tasten__pfeile tasten__pfeile--" + which;
      var names = which === "lr" ? ["left", "right"] : which === "ud" ? ["up", "down"] : ["up", "left", "down", "right"];
      names.forEach(function (n) {
        pad.appendChild(button(ARROWS[n], ARROWS[n].label, "taste--pfeil taste--" + n, ARROWS[n].name));
      });
      left.appendChild(pad);
    }

    if (config.extra && config.extra.length) {
      var row = document.createElement("div");
      row.className = "tasten__extra";
      config.extra.forEach(function (extra) {
        var node = button(describe(extra), extra.label || String(extra.key).toUpperCase(), "taste--extra", extra.name);
        if (extra.farbe) node.style.setProperty("--taste-farbe", extra.farbe);
        if (extra.text) {
          var small = document.createElement("small");
          small.textContent = extra.text;
          node.appendChild(small);
        }
        row.appendChild(node);
      });
      right.appendChild(row);
    }

    if (config.leer) {
      right.appendChild(button(SPACE, config.leer === true ? "Leertaste" : config.leer, "taste--leer", "Leertaste"));
    }

    root.appendChild(left);
    root.appendChild(right);
  }

  function zeige(config) {
    if (!touch) return;
    if (nurTipp) { aus(); return; }
    config = config || {};
    target = config.ziel || null;
    var sig = JSON.stringify([config.pfeile || false, config.leer || false,
      (config.extra || []).map(function (x) { return [x.key, x.label, x.text, x.farbe]; })]);
    if (sig !== signature) {
      releaseAll();
      build(config);
      signature = sig;
    }
    root.hidden = false;
    document.documentElement.classList.add("tasten-an");
  }

  function aus() {
    releaseAll();
    if (root) root.hidden = true;
    document.documentElement.classList.remove("tasten-an");
  }

  /* Let one element (the stage with the canvas) fill the whole screen.
     The canvas is sized in pixels here, because viewport units are not
     reliable inside min() in every browser. */
  var fullEl = null;

  function fit() {
    if (!fullEl) return;
    var canvas = fullEl.querySelector("canvas");
    if (!canvas) return;
    var ratio = (canvas.width && canvas.height) ? canvas.width / canvas.height : 4 / 3;
    var w = window.innerWidth, h = window.innerHeight;
    var cw = Math.min(w, h * ratio);
    canvas.style.setProperty("width", Math.floor(cw) + "px", "important");
    canvas.style.setProperty("height", Math.floor(cw / ratio) + "px", "important");
  }

  function voll(el, on) {
    if (!el) return;
    if (on === false || !touch) {
      el.classList.remove("tasten-voll");
      document.documentElement.classList.remove("tasten-vollbild");
      if (fullEl === el) {
        var canvas = el.querySelector("canvas");
        if (canvas) { canvas.style.removeProperty("width"); canvas.style.removeProperty("height"); }
        fullEl = null;
      }
      return;
    }
    el.classList.add("tasten-voll");
    document.documentElement.classList.add("tasten-vollbild");
    fullEl = el;
    fit();
  }

  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", function () { setTimeout(fit, 250); });

  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", function () { if (document.hidden) releaseAll(); });

  if (touch) document.documentElement.classList.add("tasten-touch");

  function nurTippen(an) { nurTipp = an !== false; if (nurTipp) aus(); }

  window.DarlingsTasten = { touch: touch, zeige: zeige, aus: aus, voll: voll, nurTippen: nurTippen };

  /* The header's back link («Startseite» / «Zur DARLINGS World») sits behind the dimmed start
     menu where nobody can tap it. So every game page gets the same link as a button in its start
     menu (#start), and the header link is hidden while a menu covers the page (css/spiel.css). */
  function heimKnopf() {
    var kopf = document.querySelector(".spiel__back"), start = document.getElementById("start");
    if (!kopf || !start) return;
    var reihe = start.querySelector(".spiel__actions, [class*=\"knoepfe\"]"); if (!reihe) return;
    var ziel = kopf.getAttribute("href");
    if (Array.prototype.some.call(start.querySelectorAll("a[href]"), function (x) { return x.getAttribute("href") === ziel && !x.classList.contains("spiel__heim") && !x.hidden && getComputedStyle(x).display !== "none"; })) return;
    var alt = reihe.querySelector("a.spiel__heim");
    var a = alt || document.createElement("a");
    a.className = "btn btn--plain spiel__heim"; a.href = kopf.getAttribute("href"); a.textContent = kopf.textContent;
    if (!alt) reihe.appendChild(a);
  }
  if (document.readyState === "complete") setTimeout(heimKnopf, 0);
  else window.addEventListener("load", function () { setTimeout(heimKnopf, 0); });

  /* Remember the last place a child was in, so DARLINGS World can put them back at its door. */
  try { if (/knobelfabrik[\w-]*\.html/.test(location.pathname)) sessionStorage.setItem("darlings-zuletzt-ort", "knobelfabrik"); } catch (e) { /* only a convenience */ }
})();
