/* =====================================================================
   DARLINGS – Biscoff Break: Alles verdreht!
   The rules of the cookie machine, the levels and the solver.

   The machine
   - Wheels have pockets (n positions, some without a pocket). Turning a
     wheel moves every cookie in it one position on.
   - Wooden chutes join two fixed points: a pocket position of one wheel
     and a pocket position of another wheel (or a hopper at the top, or a
     box at the bottom). After every move, a cookie whose pocket sits at
     the upper end of a chute slides down it, but only if a free pocket
     (or a box that wants exactly this cookie) waits at the lower end.
   - Extras per world: coupled gears (turn together, meshed ones the other
     way), switches (Weichen) that send a chute to one of two ends, paint
     nozzles on chutes, locked wheels opened by a key, and wheels that turn
     by themselves after every move.

   Level data ("raw" form, see LEVELS below)
     w     wheels [x, y, pockets, startTurn, {r, off, lock, auto}]
           pockets: "1111" = four pockets, "1010" = two opposite ones …
           position d of a wheel lies at angle -90° + off + d·360°/n
           (0 = top, then clockwise)
     items cookies as tokens: "b" Biscoff, "s" Schoko, "w" weisse Schoggi,
           "d" dunkel, "k" Kaffee, "m" Milch, "c" Karamell, "i" Zuckerguss,
           "K" key. A number gives the order label ("s2"), "^1" the duel owner.
     in    hoppers [target, [item indices]]  target like "w0.0"
     ex    boxes [source, accepts]  accepts: null | "s" | {seq:true, k}
           | {c:"o"} | {key:[wheels to open]}
     ch    chutes [from, to, paint]   from/to like "w0.2", "w1.0", "e1"
     sw    switches [from, [toA, toB]]
     gear  [[a, b, sign]]  sign -1: meshed (other way), +1: belt (same way)
     start {wheel: [item or -1 per pocket]}
   ===================================================================== */
(function (root) {
  "use strict";

  /* ---------- the cookies ---------- */
  var SORTS = {
    b: { name: "Biscoff-Cookie", kurz: "Biscoff", form: "dreieck" },
    s: { name: "Schoko-Cookie", kurz: "Schoko", form: "kreis" },
    w: { name: "Weisse-Schoggi-Cookie", kurz: "weisse Schoggi", form: "stern" },
    d: { name: "Dunkler Cookie", kurz: "dunkel", form: "quadrat" },
    k: { name: "Kaffee", kurz: "Kaffee", form: "quadrat", drink: true },
    m: { name: "Milch", kurz: "Milch", form: "kreis", drink: true },
    c: { name: "Karamell", kurz: "Karamell", form: "dreieck", drink: true },
    i: { name: "Zuckerguss-Cookie", kurz: "Zuckerguss", form: "kreis" },
    K: { name: "Schlüssel", kurz: "Schlüssel", form: "schluessel" }
  };
  var COLOURS = {
    r: { name: "rot", form: "kreis" }, y: { name: "gelb", form: "dreieck" }, u: { name: "blau", form: "quadrat" },
    o: { name: "orange", form: "raute" }, g: { name: "grün", form: "kreuz" }, v: { name: "violett", form: "stern" }
  };
  function mix(c, p) {
    if (!c) return p;
    if (c === p) return c;
    var pair = [c, p].sort().join("");
    if (pair === "ry") return "o";
    if (pair === "ru") return "v";
    if (pair === "uy") return "g";
    return c;                       // a mixed colour stays as it is
  }

  /* ---------- preparing a level ---------- */
  function ep(s) {
    var m = /^([wie])(\d+)(?:\.(\d+))?$/.exec(s);
    if (!m) throw new Error("Endpunkt? " + s);
    return { t: m[1], i: +m[2], d: m[3] == null ? -1 : +m[3] };
  }
  function item(tok) {
    var m = /^([bswdkmciK])(\d*)(?:\^(\d))?$/.exec(tok);
    if (!m) throw new Error("Keks? " + tok);
    return { k: m[1], n: m[2] ? +m[2] : 0, own: m[3] ? +m[3] : -1 };
  }

  function prepare(raw) {
    var L = { raw: raw, wheels: [], items: [], inputs: [], exits: [], chutes: [], gears: raw.gear || [], switches: [] };
    raw.w.forEach(function (w) {
      var o = w[4] || {};
      L.wheels.push({ x: w[0], y: w[1], pat: w[2], n: w[2].length, rot0: w[3] || 0, r: o.r || 52, off: o.off || 0,
        lock: !!o.lock, auto: !!o.auto });
    });
    (typeof raw.items === "string" ? raw.items.split(/\s+/) : raw.items).forEach(function (t) { L.items.push(item(t)); });
    /* cookies that look the same are the same for the search */
    L.sig = L.items.map(function (I) { return I.k + I.n + (I.own >= 0 ? "^" + I.own : ""); });
    (raw.ex || []).forEach(function (e, i) {
      var a = e[1], ex = { src: e[0] ? ep(e[0]) : null, k: null, seq: false, c: null, key: null, x: e[2], label: e[3] };
      if (typeof a === "string") ex.k = a;
      else if (a) { ex.k = a.k || null; ex.seq = !!a.seq; ex.c = a.c || null; ex.key = a.key || null; }
      L.exits.push(ex);
      if (e[0]) L.chutes.push({ from: ep(e[0]), to: [{ t: "e", i: i, d: -1 }], paint: e[4] || null, kind: "exit" });
    });
    (raw.ch || []).forEach(function (c) { L.chutes.push({ from: ep(c[0]), to: [ep(c[1])], paint: c[2] || null, kind: "ch" }); });
    (raw.sw || []).forEach(function (s) {
      L.switches.push(L.chutes.length);
      L.chutes.push({ from: ep(s[0]), to: [ep(s[1][0]), ep(s[1][1])], paint: s[2] || null, kind: "sw", sw: L.switches.length - 1 });
    });
    (raw.in || []).forEach(function (n, i) {
      L.inputs.push({ to: ep(n[0]), q: n[1].slice() });
      L.chutes.push({ from: { t: "i", i: i, d: -1 }, to: [ep(n[0])], paint: n[2] || null, kind: "in" });
    });
    /* lower chutes first, so space frees up from the bottom; hoppers last */
    var rank = { exit: 0, ch: 1, sw: 1, "in": 2 };
    L.chutes.forEach(function (c, i) { c.ord = i; c.y = c.from.t === "w" ? pointOf(L, c.from).y : -99; });
    L.order = L.chutes.map(function (c, i) { return i; }).sort(function (a, b) {
      var A = L.chutes[a], B = L.chutes[b];
      return rank[A.kind] - rank[B.kind] || B.y - A.y || a - b;
    });
    /* what a wheel turn drags along */
    L.groups = L.wheels.map(function (w, i) { return gearSet(L, i); });
    L.selectable = [];
    L.wheels.forEach(function (w, i) { if (!w.auto) L.selectable.push({ t: "w", i: i }); });
    L.switches.forEach(function (c, i) { L.selectable.push({ t: "s", i: i }); });
    L.moves = [];
    L.wheels.forEach(function (w, i) {
      if (w.auto) return;
      L.moves.push({ t: "w", w: i, d: 1 });
      if (w.n > 2) L.moves.push({ t: "w", w: i, d: -1 });
    });
    L.switches.forEach(function (c, i) { L.moves.push({ t: "s", s: i }); });
    return L;
  }

  function gearSet(L, start) {
    var out = [[start, 1]], seen = {};
    seen[start] = 1;
    for (var k = 0; k < out.length; k++) {
      var a = out[k][0], sa = out[k][1];
      L.gears.forEach(function (g) {
        var other = g[0] === a ? g[1] : g[1] === a ? g[0] : -1;
        if (other < 0 || seen[other]) return;
        seen[other] = 1;
        out.push([other, sa * g[2]]);
      });
    }
    return out;
  }

  function angleOf(w, d) { return (-90 + w.off + d * 360 / w.n) * Math.PI / 180; }
  function pointOf(L, e, scale) {
    var w = L.wheels[e.i], a = angleOf(w, e.d), r = w.r * (scale || 1);
    return { x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r };
  }

  /* ---------- state ---------- */
  function initial(L) {
    var S = { rot: [], pk: [], inq: L.inputs.map(function () { return 0; }), sw: L.switches.map(function () { return 0; }),
      lock: L.wheels.map(function (w) { return w.lock ? 1 : 0; }), col: L.items.map(function () { return ""; }),
      done: L.items.map(function () { return 0; }) };
    var tuned = (root.BB_TUNED || {})[L.raw.id];
    L.wheels.forEach(function (w, i) {
      S.rot.push(tuned && tuned.rot ? tuned.rot[i] : w.rot0);
      var p = [];
      for (var k = 0; k < w.n; k++) p.push(w.pat.charAt(k) === "1" ? -1 : -2);
      var st = L.raw.start && L.raw.start[i];
      if (st) st.forEach(function (v, k) { if (v >= 0 && p[k] === -1) p[k] = v; });
      S.pk.push(p);
    });
    return S;
  }
  function clone(S) {
    return { rot: S.rot.slice(), pk: S.pk.map(function (p) { return p.slice(); }), inq: S.inq.slice(), sw: S.sw.slice(),
      lock: S.lock.slice(), col: S.col.slice(), done: S.done.slice() };
  }
  /* what matters is what sits at each position, not how far a wheel has turned:
     an empty wheel with four pockets looks the same after every turn */
  function key(L, S) {
    var out = "";
    for (var w = 0; w < S.pk.length; w++) {
      var n = L.wheels[w].n;
      for (var d = 0; d < n; d++) {
        var it = S.pk[w][((d - S.rot[w]) % n + n) % n];
        out += (it >= 0 ? L.sig[it] + S.col[it] : it) + ",";
      }
      out += "/";
    }
    return out + "|" + S.inq.join("") + "|" + S.sw.join("") + S.lock.join("");
  }
  function pocketAt(L, S, w, d) { var W = L.wheels[w]; return ((d - S.rot[w]) % W.n + W.n) % W.n; }
  function dirOf(L, S, w, p) { var W = L.wheels[w]; return (p + S.rot[w]) % W.n; }

  function colourOf(L, S, it) { return S.col[it]; }
  function accepts(L, S, e, it, col) {
    var I = L.items[it], E = L.exits[e];
    if (col == null) col = S.col[it];
    if (E.key) return I.k === "K";
    if (I.k === "K") return false;
    if (E.k && I.k !== E.k) return false;
    if (E.c && col !== (E.c === "-" ? "" : E.c)) return false;
    if (E.seq) {
      var best = -1;
      L.items.forEach(function (J, j) {
        if (S.done[j] || J.k === "K" || (E.k && J.k !== E.k)) return;
        if (best < 0 || J.n < L.items[best].n) best = j;
      });
      return best === it;
    }
    return true;
  }

  /* one round of sliding: every cookie moves at most once */
  function tick(L, S, used) {
    var moved = {}, out = [];
    L.order.forEach(function (ci) {
      var c = L.chutes[ci], f = c.from, it, p = -1;
      if (f.t === "i") { var q = L.inputs[f.i].q; it = S.inq[f.i] < q.length ? q[S.inq[f.i]] : -1; }
      else { p = pocketAt(L, S, f.i, f.d); it = S.pk[f.i][p]; }
      if (it < 0 || moved[it]) return;
      var to = c.to[c.kind === "sw" ? S.sw[c.sw] : 0], tp = -1;
      /* a cookie never slides straight back over the slide it just came down */
      if (used && to.t === "w" && f.t === "w" && used[it + ":" + to.i + "." + to.d + ">" + f.i + "." + f.d]) return;
      if (to.t === "w") {
        tp = pocketAt(L, S, to.i, to.d);
        if (S.pk[to.i][tp] !== -1) return;
      } else if (to.t === "e") {
        /* a paint nozzle on the way to the box counts: the box sees the new colour */
        if (!accepts(L, S, to.i, it, c.paint ? mix(S.col[it], c.paint) : S.col[it])) return;
      } else return;
      if (f.t === "i") S.inq[f.i]++; else S.pk[f.i][p] = -1;
      if (c.paint) S.col[it] = mix(S.col[it], c.paint);
      if (to.t === "w") S.pk[to.i][tp] = it;
      else {
        S.done[it] = 1;
        var E = L.exits[to.i];
        if (E.key) E.key.forEach(function (w) { S.lock[w] = 0; });
      }
      moved[it] = 1;
      if (used && to.t === "w" && f.t === "w") used[it + ":" + f.i + "." + f.d + ">" + to.i + "." + to.d] = 1;
      out.push({ it: it, chute: ci, to: to, tp: tp, from: f, p: p });
    });
    return out;
  }
  function settle(L, S) {
    var ticks = [], t, guard = 0, used = {};
    while ((t = tick(L, S, used)).length && guard++ < 60) ticks.push(t);
    return ticks;
  }

  /* apply a move; returns null if it is not allowed */
  function apply(L, S0, mv) {
    var S = clone(S0), turned = [];
    if (mv.t === "w") {
      var g = L.groups[mv.w];
      for (var k = 0; k < g.length; k++) if (S.lock[g[k][0]] || L.wheels[g[k][0]].auto) return null;
      g.forEach(function (x) {
        var W = L.wheels[x[0]], d = mv.d * x[1];
        S.rot[x[0]] = ((S.rot[x[0]] + d) % W.n + W.n) % W.n;
        turned.push([x[0], d]);
      });
    } else {
      S.sw[mv.s] = 1 - S.sw[mv.s];
    }
    L.wheels.forEach(function (W, i) {
      if (!W.auto || S.lock[i]) return;
      S.rot[i] = (S.rot[i] + 1) % W.n;
      turned.push([i, 1]);
    });
    var ticks = settle(L, S);
    return { S: S, turned: turned, ticks: ticks };
  }
  /* the same as apply, but keeps every in-between picture for the animation */
  function steps(L, S0, mv) {
    var S = clone(S0), turned = [];
    if (mv.t === "w") {
      var g = L.groups[mv.w];
      for (var k = 0; k < g.length; k++) if (S.lock[g[k][0]] || L.wheels[g[k][0]].auto) return null;
      g.forEach(function (x) {
        var W = L.wheels[x[0]], d = mv.d * x[1];
        S.rot[x[0]] = ((S.rot[x[0]] + d) % W.n + W.n) % W.n;
        turned.push([x[0], d]);
      });
    } else if (mv.t === "s") {
      S.sw[mv.s] = 1 - S.sw[mv.s];
    }
    if (mv.t !== "start") {
      L.wheels.forEach(function (W, i) {
        if (!W.auto || S.lock[i]) return;
        S.rot[i] = (S.rot[i] + 1) % W.n;
        turned.push([i, 1]);
      });
    }
    var pre = clone(S), snaps = [], guard = 0, used = {};
    for (;;) {
      var before = clone(S), t = tick(L, S, used);
      if (!t.length || guard++ > 60) break;
      snaps.push({ before: before, moves: t });
    }
    return { from: S0, pre: pre, snaps: snaps, S: S, turned: turned };
  }

  function solved(L, S) { for (var i = 0; i < S.done.length; i++) if (!S.done[i]) return false; return true; }
  function canMove(L, S, mv) {
    if (mv.t !== "w") return true;
    var g = L.groups[mv.w];
    for (var k = 0; k < g.length; k++) if (S.lock[g[k][0]] || L.wheels[g[k][0]].auto) return false;
    return true;
  }

  function mvStr(m) { return m.t === "w" ? m.w + (m.d > 0 ? "+" : "-") : "s" + m.s; }
  function strMv(s) { return s.charAt(0) === "s" ? { t: "s", s: +s.slice(1) } : { t: "w", w: +s.slice(0, -1), d: s.slice(-1) === "+" ? 1 : -1 }; }

  /* breadth-first search: the shortest way to the goal (null if none within the limit) */
  function solve(L, S0, limit) {
    limit = limit || 300000;
    if (solved(L, S0)) return { path: [], states: 1 };
    var seen = {}, q = [S0], par = [-1], via = [null], k0 = key(L, S0), head = 0;
    seen[k0] = 1;
    while (head < q.length) {
      var S = q[head];
      for (var m = 0; m < L.moves.length; m++) {
        var mv = L.moves[m];
        if (!canMove(L, S, mv)) continue;
        var r = apply(L, S, mv), k = key(L, r.S);
        if (seen[k]) continue;
        seen[k] = 1;
        q.push(r.S); par.push(head); via.push(mv);
        if (solved(L, r.S)) {
          var path = [], j = q.length - 1;
          while (j > 0) { path.unshift(via[j]); j = par[j]; }
          return { path: path, states: q.length };
        }
        if (q.length > limit) return null;
      }
      head++;
    }
    return { path: null, states: q.length };
  }

  /* stars: 3 = shortest way, 2 = a little more, 1 = solved */
  function starsFor(opt, used) {
    if (used <= opt) return 3;
    if (used <= opt + Math.max(2, Math.ceil(opt * 0.4))) return 2;
    return 1;
  }

  /* ---------- the levels ---------- */
  var R = 50;     // usual wheel size
  var WORLDS = [
    { id: 1, name: "Die Keksmaschine", neu: "Drehen und rutschen lassen",
      text: "Oh! Eine Maschine voller Räder! Wenn ich hier drehe … rutscht der Keks da runter? Probieren wir es aus!" },
    { id: 2, name: "Alles am falschen Platz", neu: "Verschiedene Sorten und die richtige Reihenfolge",
      text: "Jede Sorte will in ihre eigene Schachtel. Und die mit Nummern bitte schön der Reihe nach. Ups, das wird kniffliger!" },
    { id: 3, name: "Alles hängt zusammen", neu: "Zahnräder und Riemen drehen mit",
      text: "Hoppla, ich drehe eines und zwei bewegen sich! Zahnräder drehen andersrum, Riemen gleich herum." },
    { id: 4, name: "Die Kaffeekatastrophe", neu: "Weichen lenken Kaffee, Milch und Karamell",
      text: "Mein Kaffee! Die Maschine kann auch Getränke. Mit den Weichen schickst du jede Tasse dorthin, wo sie hingehört." },
    { id: 5, name: "Dough Vincis Experiment", neu: "Farbdüsen und Farben mischen",
      text: "Dough Vinci hat Farbdüsen eingebaut! Rot und gelb gibt orange, gelb und blau gibt grün, rot und blau gibt violett." },
    { id: 6, name: "Choc Noirs Geheimmaschine", neu: "Schlösser und Schlüssel",
      text: "Choc Noir hat Räder abgeschlossen. Der goldene Schlüssel muss zuerst ins Schlüsselloch. Dann geht es weiter." },
    { id: 7, name: "Der verrückte Automat", neu: "Räder, die sich von selbst drehen",
      text: "Die Räder mit Motor drehen sich bei jedem Zug von selbst ein Stück weiter. Gut aufpassen, wann du drehst!" }
  ];

  var LEVELS = [
    /* ---------- Welt 1: Die Keksmaschine ---------- */
    { id: "1-1", welt: 1, name: "Die erste Drehung", t: "Dreh das Rad, bis der Keks unten ist. Dann rutscht er in die Schachtel.",
      w: [[280, 250, "1111", 0, { r: 62 }]], items: "b b", in: [["w0.0", [0, 1]]], ex: [["w0.2", null]] },
    { id: "1-2", welt: 1, name: "Zwei Räder", t: "Ein Keks rutscht nur, wenn unten ein leeres Fach wartet.",
      w: [[280, 175, "1111", 0], [280, 345, "1111", 1]], items: "b b", in: [["w0.0", [0, 1]]],
      ch: [["w0.2", "w1.0"]], ex: [["w1.2", null]] },
    { id: "1-3", welt: 1, name: "Nebeneinander", t: "Rutschen gehen auch zur Seite.",
      w: [[190, 230, "1111", 0], [370, 260, "1100", 0]], items: "b b b", in: [["w0.0", [0, 1, 2]]],
      ch: [["w0.1", "w1.3"]], ex: [["w1.2", null]] },
    { id: "1-4", welt: 1, name: "Löcher im Rad", t: "Nicht jedes Rad hat vier Fächer. Schau genau hin!",
      w: [[280, 170, "1100", 0], [280, 340, "1010", 0]], items: "b b", in: [["w0.0", [0, 1]]],
      ch: [["w0.2", "w1.0"]], ex: [["w1.2", null]] },
    { id: "1-5", welt: 1, name: "Zwei Trichter", t: "Zwei Trichter, ein Rad in der Mitte.",
      w: [[185, 170, "1111", 0, { off: 45 }], [375, 170, "1111", 0, { off: 45 }], [280, 330, "1111", 0, { off: 45 }]],
      items: "b b b", in: [["w0.3", [0, 1]], ["w1.0", [2]]],
      ch: [["w0.1", "w2.3"], ["w1.2", "w2.0"]], ex: [["w2.2", null], ["w2.1", null]] },
    { id: "1-6", welt: 1, name: "Die Treppe", t: "Stufe für Stufe nach unten.",
      w: [[140, 160, "1010", 0], [280, 260, "1100", 0], [420, 360, "1110", 0]], items: "b b",
      in: [["w0.0", [0, 1]]], ch: [["w0.1", "w1.3"], ["w1.1", "w2.3"]], ex: [["w2.2", null]] },
    { id: "1-7", welt: 1, name: "Die grosse Maschine", t: "Fünf Räder! So hat die Maschine ausgesehen, als ich sie gefunden habe.",
      w: [[185, 165, "1111", 0, { off: 45 }], [375, 165, "1111", 0, { off: 45 }], [280, 300, "1010", 0, { off: 45 }],
        [185, 435, "1100", 0, { off: 45 }], [375, 435, "1100", 0, { off: 45 }]],
      items: "b b b", in: [["w0.3", [0, 1]], ["w1.0", [2]]],
      ch: [["w0.1", "w2.3"], ["w1.2", "w2.0"], ["w2.2", "w3.0"], ["w2.1", "w4.3"]],
      ex: [["w3.2", null], ["w4.2", null]] },
    { id: "1-8", welt: 1, name: "Ein Fach zu wenig", t: "Manchmal muss ein Keks warten, bis unten Platz ist.",
      w: [[200, 175, "1110", 0], [360, 175, "1000", 0], [280, 345, "1100", 0, { off: 45 }]], items: "b b b b",
      in: [["w0.0", [0, 1, 2, 3]]], ch: [["w0.1", "w1.3"], ["w0.2", "w2.3"], ["w1.2", "w2.0"]], ex: [["w2.2", null]] },

    /* ---------- Welt 2: Alles am falschen Platz ---------- */
    { id: "2-1", welt: 2, name: "Zwei Sorten", t: "Schoko in die Schoko-Schachtel, Biscoff in die Biscoff-Schachtel.",
      w: [[280, 230, "1111", 0, { r: 60, off: 45 }]], items: "s b s b", in: [["w0.3", [0, 1, 2, 3]]],
      ex: [["w0.2", "s"], ["w0.1", "b"]] },
    { id: "2-2", welt: 2, name: "Der Reihe nach", t: "Die Nummern müssen in der richtigen Reihenfolge ankommen: 1, 2, 3.",
      w: [[190, 190, "1111", 0], [370, 190, "1111", 0], [280, 360, "1111", 0, { off: 45 }]], items: "b3 b1 b2",
      in: [["w0.0", [0, 1]], ["w1.0", [2]]], ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"]], ex: [["w2.2", { seq: true }]] },
    { id: "2-3", welt: 2, name: "Sortiermaschine", t: "Drei Sorten, drei Schachteln.",
      w: [[200, 180, "1111", 0], [360, 180, "1111", 0, { off: 45 }], [200, 360, "1010", 0], [380, 360, "1100", 0]],
      items: "s w b s", in: [["w0.0", [0, 1, 2, 3]]],
      ch: [["w0.1", "w1.3"], ["w0.2", "w2.0"], ["w1.1", "w3.0"]], ex: [["w2.2", "s"], ["w3.1", "w"], ["w1.2", "b"]] },
    { id: "2-4", welt: 2, name: "Parkplatz", t: "Die 1 kommt zuletzt. Wo parkst du die anderen so lange?",
      w: [[190, 190, "1111", 0], [370, 190, "1111", 0], [280, 360, "1111", 0]], items: "s3 s2 s1",
      in: [["w0.0", [0, 1, 2]]], ch: [["w0.1", "w1.3"], ["w1.3", "w0.1"], ["w0.2", "w2.3"], ["w1.2", "w2.1"]],
      ex: [["w2.2", { seq: true }]] },
    { id: "2-5", welt: 2, name: "Wie auf der Skizze", t: "Kekse mit Nummern. Unten müssen sie der Reihe nach ankommen: 1, 2, 3, 4.",
      w: [[185, 165, "1111", 0, { off: 45 }], [375, 165, "1111", 0, { off: 45 }], [280, 300, "1111", 0],
        [185, 435, "1111", 0, { off: 45 }], [375, 435, "1111", 0, { off: 45 }]],
      items: "b3 b1 b4 b2", in: [["w0.3", [0, 1]], ["w1.0", [2, 3]]],
      ch: [["w0.1", "w2.3"], ["w1.2", "w2.1"], ["w2.3", "w3.0"], ["w2.1", "w4.3"]],
      ex: [["w3.2", { seq: true }], ["w4.2", { seq: true }]] },
    { id: "2-6", welt: 2, name: "Vier Sorten", t: "Jede Sorte hat ihre Form: Kreis, Dreieck, Stern und Quadrat.",
      w: [[185, 185, "1111", 0, { off: 45 }], [375, 185, "1111", 0, { off: 45 }], [185, 375, "1111", 0, { off: 45 }],
        [375, 375, "1111", 0, { off: 45 }]],
      items: "s d b w", in: [["w0.3", [0, 1]], ["w1.0", [2, 3]]],
      ch: [["w0.1", "w1.3"], ["w0.2", "w2.0"], ["w1.2", "w3.0"]],
      ex: [["w2.2", "s"], ["w2.1", "d"], ["w3.2", "b"], ["w3.1", "w"]] },
    { id: "2-7", welt: 2, name: "Alles am falschen Platz", t: "Die Kekse stecken schon in der Maschine. Und zwar überall falsch!",
      w: [[190, 200, "1111", 0], [370, 200, "1111", 0], [280, 370, "1111", 0, { off: 45 }]],
      items: "s1 s2 b1 b2", start: { 0: [3, -1, 0, -1], 1: [-1, 1, -1, 2] },
      ch: [["w0.1", "w1.3"], ["w1.3", "w0.1"], ["w0.2", "w2.3"], ["w1.2", "w2.0"]],
      ex: [["w2.2", { seq: true, k: "s" }], ["w2.1", { seq: true, k: "b" }]] },

    /* ---------- Welt 3: Alles hängt zusammen ---------- */
    { id: "3-1", welt: 3, name: "Zahnräder", t: "Zwei Zahnräder greifen ineinander. Drehst du eines, dreht das andere andersrum.",
      w: [[222, 230, "1111", 0, { r: 56 }], [338, 230, "1010", 0, { r: 56 }]], gear: [[0, 1, -1]], items: "b s b s",
      in: [["w0.0", [0, 1, 2, 3]]], ex: [["w0.2", "b"], ["w1.2", "s"]],
      ch: [["w0.1", "w1.3"]] },
    { id: "3-2", welt: 3, name: "Der Riemen", t: "Ein Riemen dreht beide Räder in die gleiche Richtung.",
      w: [[170, 190, "1111", 0], [390, 190, "1111", 0], [280, 370, "1010", 0]], gear: [[0, 1, 1]], items: "b b b b",
      in: [["w0.0", [0, 1]], ["w1.0", [2, 3]]], ch: [["w0.2", "w2.3"], ["w1.2", "w2.1"]], ex: [["w2.2", null]] },
    { id: "3-3", welt: 3, name: "Drei im Bund", t: "Drei Zahnräder in einer Reihe. Das mittlere dreht andersrum.",
      w: [[160, 200, "1010", 0, { r: 54 }], [280, 200, "1111", 0, { r: 54 }], [400, 200, "0101", 0, { r: 54 }],
        [280, 380, "1100", 0]], gear: [[0, 1, -1], [1, 2, -1]], items: "s b w", in: [["w1.0", [0, 1, 2]]],
      ch: [["w1.3", "w0.1"], ["w1.1", "w2.3"], ["w1.2", "w3.0"]],
      ex: [["w0.2", "b"], ["w2.2", "w"], ["w3.1", "s"]] },
    { id: "3-4", welt: 3, name: "Halb und halb", t: "Nur zwei Räder sind verbunden. Das dritte dreht allein.",
      w: [[190, 180, "1111", 0, { r: 56 }], [306, 180, "1111", 0, { r: 56 }], [250, 370, "1111", 0, { off: 45 }]],
      gear: [[0, 1, -1]], items: "b2 b1 b3", in: [["w0.0", [0, 1]], ["w1.0", [2]]],
      ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"]], ex: [["w2.2", { seq: true }]] },
    { id: "3-5", welt: 3, name: "Gegenläufig", t: "Zahnrad und Riemen zusammen. Wer dreht wohin?",
      w: [[150, 180, "1111", 0, { r: 50 }], [260, 180, "1111", 0, { r: 50 }], [420, 180, "1111", 0],
        [205, 370, "1100", 0, { off: 45 }], [400, 370, "1010", 0]],
      gear: [[0, 1, -1], [1, 2, 1]], items: "s s b b", in: [["w0.0", [0, 1]], ["w2.0", [2, 3]]],
      ch: [["w0.2", "w3.0"], ["w1.2", "w3.1"], ["w2.2", "w4.0"]], ex: [["w3.2", "s"], ["w4.2", "b"]] },
    { id: "3-6", welt: 3, name: "Das Getriebe", t: "Zwei Paare Zahnräder. Plan zuerst, dann drehen!",
      w: [[160, 175, "1110", 0, { r: 50 }], [264, 175, "1101", 0, { r: 50 }], [296, 360, "1011", 0, { r: 50 }],
        [400, 360, "1110", 0, { r: 50 }]],
      gear: [[0, 1, -1], [2, 3, -1]], items: "b1 b2 s1 s2", in: [["w0.0", [0, 1]], ["w1.0", [2, 3]]],
      ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"], ["w1.1", "w3.0"]],
      ex: [["w2.2", { seq: true, k: "b" }], ["w3.2", { seq: true, k: "s" }]] },
    { id: "3-7", welt: 3, name: "Alles hängt zusammen", t: "Jedes Rad bewegt ein anderes. Biscoffs Lieblingschaos!",
      w: [[170, 190, "1111", 0, { r: 50 }], [274, 190, "1111", 0, { r: 50 }], [378, 190, "1111", 0, { r: 50 }],
        [222, 380, "1111", 0, { r: 50 }], [326, 380, "1111", 0, { r: 50 }]],
      gear: [[0, 1, -1], [3, 4, -1], [2, 4, 1]], items: "b1 b2 b3 s s",
      in: [["w0.0", [0, 1, 2]], ["w2.0", [3, 4]]],
      ch: [["w0.2", "w3.0"], ["w1.2", "w3.1"], ["w2.2", "w4.0"]], ex: [["w3.2", { seq: true, k: "b" }], ["w4.2", "s"]] },

    /* ---------- Welt 4: Die Kaffeekatastrophe ---------- */
    { id: "4-1", welt: 4, name: "Die Weiche", t: "Eine Weiche schickt alles nach links oder nach rechts. Wähle sie aus und stell sie um!",
      w: [[280, 200, "1111", 0, { r: 58 }]], items: "k m k m", in: [["w0.0", [0, 1, 2, 3]]],
      sw: [["w0.2", ["e0", "e1"]]], ex: [[null, "k", 180], [null, "m", 380]] },
    { id: "4-2", welt: 4, name: "Kaffee mit Milch", t: "Kaffee und Milch kommen durcheinander. Rad und Weiche zusammen!",
      w: [[200, 180, "1111", 0], [360, 330, "1100", 0]], items: "k k m k m", in: [["w0.0", [0, 1, 2, 3, 4]]],
      ch: [["w0.1", "w1.0"]], sw: [["w0.2", ["e0", "e1"]]], ex: [[null, "k", 120], [null, "m", 270], ["w1.2", "k"]] },
    { id: "4-3", welt: 4, name: "Karamell dazu", t: "Drei Getränke, drei Tassen.",
      w: [[280, 180, "1111", 0, { off: 45 }]], items: "c k m k c m", in: [["w0.3", [0, 1, 2, 3, 4, 5]]],
      sw: [["w0.2", ["e0", "e1"]], ["w0.1", ["e1", "e2"]]], ex: [[null, "k", 130], [null, "c", 280], [null, "m", 430]] },
    { id: "4-4", welt: 4, name: "Zwei Weichen", t: "Zwei Weichen, zwei Räder. Wer kommt zuerst?",
      w: [[180, 180, "1111", 0], [380, 180, "1111", 0]], items: "k m k m c c",
      in: [["w0.0", [0, 1, 2]], ["w1.0", [3, 4, 5]]], sw: [["w0.2", ["e0", "e1"]], ["w1.2", ["e1", "e2"]]],
      ex: [[null, "k", 110], [null, "m", 280], [null, "c", 450]] },
    { id: "4-5", welt: 4, name: "Weiche und Zahnrad", t: "Die Zahnräder drehen zusammen, die Weiche entscheidet.",
      w: [[222, 190, "1111", 0, { r: 56 }], [338, 190, "1111", 0, { r: 56 }]], gear: [[0, 1, -1]], items: "k c k m c m",
      in: [["w0.0", [0, 1, 2]], ["w1.0", [3, 4, 5]]], sw: [["w0.2", ["e0", "e1"]], ["w1.2", ["e1", "e2"]]],
      ex: [[null, "k", 120], [null, "c", 280], [null, "m", 440]] },
    { id: "4-6", welt: 4, name: "Die Kaffeekatastrophe", t: "Alles läuft über! Bring Kaffee, Milch und Karamell in die richtigen Tassen.",
      w: [[170, 170, "1111", 0], [390, 170, "1111", 0], [280, 330, "1111", 0, { off: 45 }]],
      items: "m k c k c", in: [["w0.0", [0, 1]], ["w1.0", [2, 3, 4]]],
      ch: [["w0.1", "w2.3"]], sw: [["w1.2", ["w2.0", "e2"]], ["w2.2", ["e0", "e1"]]],
      ex: [[null, "k", 150], [null, "m", 300], [null, "c", 450]] },

    /* ---------- Welt 5: Dough Vincis Experiment ---------- */
    { id: "5-1", welt: 5, name: "Rot!", t: "Wer durch die rote Düse rutscht, wird rot. Die Schachtel will nur rote Kekse.",
      w: [[200, 200, "1111", 0], [380, 340, "1111", 0]], items: "i i i", in: [["w0.0", [0, 1, 2]]],
      ch: [["w0.1", "w1.0", "r"], ["w0.2", "e1"]], ex: [["w1.2", { c: "r" }], [null, { c: "-" }, 200]] },
    { id: "5-2", welt: 5, name: "Orange", t: "Rot und gelb gibt orange.",
      w: [[200, 180, "1111", 0], [340, 340, "1111", 0]], items: "i i i", in: [["w0.0", [0, 1, 2]], ],
      ch: [["w0.2", "w1.3", "r"], ["w0.1", "w1.0", "y"]], ex: [["w1.2", { c: "o" }], ["w1.1", { c: "y" }]] },
    { id: "5-3", welt: 5, name: "Grün und Violett", t: "Blau mit gelb oder blau mit rot. Welcher Weg macht welche Farbe?",
      w: [[280, 160, "1111", 0, { off: 45 }], [180, 330, "1111", 0, { off: 45 }], [380, 330, "1111", 0, { off: 45 }]],
      items: "i i i i", in: [["w0.3", [0, 1, 2, 3]], ],
      ch: [["w0.2", "w1.0", "u"], ["w0.1", "w2.3", "u"], ["w1.1", "w2.2", "y"]],
      ex: [["w1.2", { c: "v" }, null, null, "r"], ["w2.1", { c: "g" }, null, null, "y"]] },
    { id: "5-4", welt: 5, name: "Achtung, frische Farbe!", t: "Einmal zu viel gemalt, und die Farbe stimmt nicht mehr. Zum Glück gibt es «Zurück».",
      w: [[190, 180, "1111", 0], [370, 180, "1111", 0], [280, 360, "1111", 0, { off: 45 }]], items: "i i i i",
      in: [["w0.0", [0, 1]], ["w1.0", [2, 3]]],
      ch: [["w0.1", "w1.3", "y"], ["w1.3", "w0.1", "u"], ["w0.2", "w2.3", "r"], ["w1.2", "w2.0"]],
      ex: [["w2.2", { c: "o" }], ["w2.1", { c: "g" }]] },
    { id: "5-5", welt: 5, name: "Malen mit Weiche", t: "Die Weiche hat eine gelbe Düse. Und vor den Schachteln sitzen noch mehr Düsen!",
      w: [[280, 170, "1111", 0], [180, 350, "1010", 0], [380, 350, "1010", 0]], items: "i i i i",
      in: [["w0.0", [0, 1, 2, 3]]], sw: [["w0.2", ["w1.0", "w2.0"], "y"]], ch: [["w0.3", "w1.1"], ["w0.1", "w2.3"]],
      ex: [["w1.2", { c: "o" }, null, null, "r"], ["w2.2", { c: "g" }, null, null, "u"], ["w1.3", { c: "y" }]] },
    { id: "5-6", welt: 5, name: "Dough Vincis Experiment", t: "Gelb, orange, grün und violett. Dough Vinci sagt: «Kunst kennt keine Regeln.» Die Schachteln schon!",
      w: [[170, 170, "1111", 0, { off: 45 }], [390, 170, "1111", 0, { off: 45 }], [280, 330, "1111", 0, { off: 45 }]],
      items: "i i i i i i", in: [["w0.3", [0, 1, 2]], ["w1.0", [3, 4, 5], "u"]],
      ch: [["w0.1", "w2.3", "r"], ["w1.2", "w2.0"], ["w0.2", "e1", "y"]],
      ex: [["w2.2", { c: "g" }, null, null, "y"], [null, { c: "y" }, 120], ["w2.1", { c: "o" }, null, null, "y"], ["w1.1", { c: "v" }, null, null, "r"]] },

    /* ---------- Welt 6: Choc Noirs Geheimmaschine ---------- */
    { id: "6-1", welt: 6, name: "Das Schloss", t: "Das untere Rad ist abgeschlossen. Erst der Schlüssel ins Schlüsselloch!",
      w: [[200, 180, "1111", 0], [360, 340, "1100", 0, { lock: 1 }]], items: "K b b", in: [["w0.0", [1, 0, 2]]],
      ch: [["w0.1", "w1.0"]], ex: [["w0.2", { key: [1] }], ["w1.2", "b"]] },
    { id: "6-2", welt: 6, name: "Zwei Schlösser", t: "Ein Schlüssel für jedes Schloss. Der zweite muss durch das erste Schloss hindurch.",
      w: [[280, 160, "1111", 0, { off: 45 }], [180, 340, "1111", 0, { lock: 1 }], [380, 340, "1111", 0, { lock: 1 }]],
      items: "K K s b s b", in: [["w0.0", [0, 2, 3, 1, 4, 5]]],
      ch: [["w0.2", "w1.0"], ["w0.1", "w2.0"]], ex: [["w0.3", { key: [1] }, null, "Schloss 1"], ["w1.1", { key: [2] }], ["w1.2", "s"], ["w2.2", "b"]] },
    { id: "6-3", welt: 6, name: "Der versteckte Schlüssel", t: "Der Schlüssel steckt schon in der Maschine. Aber wo?",
      w: [[190, 180, "1111", 0], [370, 180, "1111", 0, { lock: 1 }], [280, 360, "1111", 0, { off: 45 }]],
      items: "K s1 s2 s3", start: { 0: [-1, 0, -1, -1] }, in: [["w1.0", [1, 2, 3]]],
      ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"], ["w1.3", "w0.1"]], ex: [["w0.3", { key: [1] }], ["w2.2", { seq: true }]] },
    { id: "6-4", welt: 6, name: "Schlüssel und Zahnrad", t: "Das Zahnrad hängt am verschlossenen Rad. Solange es zu ist, klemmt beides.",
      w: [[222, 190, "1111", 0, { r: 56 }], [338, 190, "1111", 0, { r: 56, lock: 1 }], [280, 370, "1111", 0, { off: 45 }]],
      gear: [[0, 1, -1]], items: "K b b d", start: { 2: [0, -1, -1, -1] }, in: [["w0.0", [1, 2]], ["w1.0", [3]]],
      ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"], ["w1.3", "w0.1"]], ex: [["w2.1", { key: [1] }], ["w2.2", "b"], ["w0.3", "d"]] },
    { id: "6-5", welt: 6, name: "Schritt für Schritt", t: "Ein Schlüssel öffnet das nächste Schloss, und dort wartet der nächste Schlüssel.",
      w: [[160, 180, "1111", 0], [320, 180, "1111", 0, { lock: 1 }], [240, 370, "1111", 0, { lock: 1 }],
        [410, 370, "1100", 0]],
      items: "K K s b", in: [["w0.0", [0, 2]]], start: { 1: [-1, -1, 1, -1], 3: [3, -1, -1, -1] },
      ch: [["w0.1", "w1.3"], ["w1.2", "w2.0"], ["w0.2", "w2.3"], ["w2.1", "w3.3"]],
      ex: [["w0.3", { key: [1] }], ["w1.1", { key: [2] }], ["w2.2", "s"], ["w3.2", "b"]] },
    { id: "6-6", welt: 6, name: "Choc Noirs Geheimmaschine", t: "«Interessant. Du hast also einen Plan.» Zeig Choc Noir, dass Chaos auch funktioniert!",
      w: [[170, 175, "1111", 0], [290, 175, "1111", 0, { lock: 1 }], [230, 370, "1111", 0], [395, 370, "1111", 0, { lock: 1 }]],
      items: "K K d1 d2 b", in: [["w0.0", [0, 2, 3]], ["w1.0", [4, 1]]],
      ch: [["w0.1", "w1.3"], ["w1.3", "w0.1"], ["w0.2", "w2.0"], ["w1.2", "w3.0"]],
      ex: [["w0.3", { key: [1] }], ["w2.3", { key: [3] }], ["w2.2", { seq: true, k: "d" }], ["w3.2", "b"]] },

    /* ---------- Welt 7: Der verrückte Automat ---------- */
    { id: "7-1", welt: 7, name: "Von selbst", t: "Das Rad mit Motor dreht sich bei jedem Zug ein Stück. Du kannst es nicht anhalten!",
      w: [[200, 180, "1111", 0], [360, 340, "1100", 0, { auto: 1 }]], items: "b b b", in: [["w0.0", [0, 1, 2]]],
      ch: [["w0.1", "w1.3"]], ex: [["w1.1", null]] },
    { id: "7-2", welt: 7, name: "Im Takt", t: "Warte auf den richtigen Moment. Eine Weiche hilft beim Warten.",
      w: [[280, 160, "1111", 0, { auto: 1, off: 45 }], [180, 340, "1111", 0], [380, 340, "1010", 0]], items: "s b s b",
      in: [["w0.3", [0, 1, 2, 3]]], ch: [["w0.2", "w1.0"], ["w0.1", "w2.0"]], sw: [["w1.2", ["e0", "e1"]]],
      ex: [[null, "s", 120], [null, "b", 260], ["w2.2", "b"]] },
    { id: "7-3", welt: 7, name: "Zwei Motoren", t: "Zwei Räder drehen von selbst. Das mittlere gehört dir.",
      w: [[160, 190, "1100", 0, { auto: 1 }], [280, 300, "1111", 0], [400, 190, "1010", 0, { auto: 1 }]],
      items: "b b s s", in: [["w0.0", [0, 1]], ["w2.0", [2, 3]]],
      ch: [["w0.1", "w1.3"], ["w2.3", "w1.1"]], ex: [["w1.2", { seq: false, k: "b" }], ["w1.3", "s"]] },
    { id: "7-4", welt: 7, name: "Motor mit Zahnrad", t: "Du drehst die Zahnräder, der Motor dreht dazwischen.",
      w: [[200, 180, "1111", 0, { r: 56 }], [316, 180, "1111", 0, { r: 56 }], [280, 370, "1111", 0, { auto: 1, off: 45 }]],
      gear: [[0, 1, -1]], items: "b1 b2 s1 s2", in: [["w0.0", [0, 1]], ["w1.0", [2, 3]]],
      ch: [["w0.2", "w2.3"], ["w1.2", "w2.0"]], ex: [["w2.2", { seq: true, k: "b" }], ["w2.1", { seq: true, k: "s" }]] },
    { id: "7-5", welt: 7, name: "Der verrückte Automat", t: "Motoren, Zahnräder, Weichen und ein Schloss. Alles, was du gelernt hast!",
      w: [[170, 175, "1111", 0, { r: 50 }], [274, 175, "1111", 0, { r: 50 }], [410, 175, "1100", 0, { auto: 1 }],
        [222, 370, "1111", 0, { lock: 1 }], [390, 370, "1111", 0, { off: 45 }]],
      gear: [[0, 1, -1]], items: "K s s b b", in: [["w0.0", [0, 1, 2]], ["w2.0", [3, 4]]],
      ch: [["w0.2", "w3.0"], ["w0.1", "w1.3"], ["w1.2", "w3.1"], ["w2.2", "w4.3"]], sw: [["w1.1", ["w4.0", "e0"]]],
      ex: [[null, { key: [3] }, 470], ["w3.2", "s"], ["w4.2", "b"], ["w3.3", "s"]] }
  ];

  /* the duel machines: your Biscoff cookies (^0) against the friend's (^1) */
  var DUELS = [
    { id: "d1", name: "Die Doppelmühle",
      w: [[185, 170, "1111", 0, { off: 45 }], [375, 170, "1111", 0, { off: 45 }], [280, 300, "1111", 0],
        [185, 440, "1111", 0, { off: 45 }], [375, 440, "1111", 0, { off: 45 }]],
      items: "b^0 b^0 b^0 s^1 s^1 s^1", in: [["w0.3", [0, 1, 2]], ["w1.0", [3, 4, 5]]],
      ch: [["w0.1", "w2.3"], ["w1.2", "w2.1"], ["w2.3", "w3.0"], ["w2.1", "w4.3"], ["w0.2", "w3.3"], ["w1.1", "w4.0"]],
      ex: [["w3.2", null], ["w4.2", null]] },
    { id: "d2", name: "Das Zahnradduell",
      w: [[170, 180, "1111", 0, { r: 50 }], [274, 180, "1111", 0, { r: 50 }], [386, 180, "1111", 0, { r: 50 }],
        [222, 380, "1111", 0, { off: 45 }], [380, 380, "1111", 0, { off: 45 }]],
      gear: [[0, 1, -1]], items: "b^0 b^0 b^0 s^1 s^1 s^1", in: [["w0.0", [0, 1, 2]], ["w2.0", [3, 4, 5]]],
      ch: [["w0.2", "w3.0"], ["w1.2", "w3.1"], ["w2.2", "w4.0"], ["w2.3", "w1.1"], ["w1.3", "w0.1"]],
      ex: [["w3.2", null], ["w4.2", null], ["w3.3", null]] }
  ];

  var api = {
    SORTS: SORTS, COLOURS: COLOURS, WORLDS: WORLDS, LEVELS: LEVELS, DUELS: DUELS,
    prepare: prepare, initial: initial, clone: clone, key: key, apply: apply, settle: settle, solved: solved,
    solve: solve, canMove: canMove, steps: steps, tick: tick, starsFor: starsFor, pointOf: pointOf, angleOf: angleOf, pocketAt: pocketAt,
    dirOf: dirOf, accepts: accepts, mvStr: mvStr, strMv: strMv, mix: mix
  };
  root.BB = api;
})(typeof window !== "undefined" ? window : this);

/* ---------- generated by the level solver: for every level the start position of the wheels,
   the shortest number of moves and one shortest solution (used for the stars, the hint and ?auto=1).
   Made with a breadth-first search over all states; do not edit by hand. ---------- */
(typeof window !== "undefined" ? window : this).BB_TUNED = {
  "1-1": {"rot": [0], "opt": 3, "sol": "0+ 0+ 0+"},
  "1-2": {"rot": [0, 0], "opt": 6, "sol": "0+ 0+ 0+ 1+ 1+ 1+"},
  "1-3": {"rot": [0, 3], "opt": 7, "sol": "0+ 0+ 1- 0+ 1+ 1- 1-"},
  "1-4": {"rot": [0, 0], "opt": 7, "sol": "0- 0- 0- 1+ 1+ 1+ 1+"},
  "1-5": {"rot": [0, 2, 1], "opt": 8, "sol": "0+ 0+ 0+ 1+ 1+ 2+ 2+ 2+"},
  "1-6": {"rot": [0, 3, 2], "opt": 8, "sol": "0+ 0+ 0+ 1- 1- 1- 2- 2-"},
  "1-7": {"rot": [3, 2, 3, 3, 3], "opt": 12, "sol": "0+ 0+ 0+ 1+ 1+ 2- 2+ 2- 3+ 3+ 3+ 4-"},
  "1-8": {"rot": [3, 3, 3], "opt": 12, "sol": "0+ 0- 0- 0- 1- 2+ 2+ 2+ 0- 2+ 2- 2-"},
  "2-1": {"rot": [0], "opt": 5, "sol": "0+ 0+ 0+ 0+ 0+"},
  "2-2": {"rot": [0, 2, 1], "opt": 9, "sol": "0+ 0- 0- 0- 1+ 1+ 2- 2- 2-"},
  "2-3": {"rot": [0, 3, 2, 3], "opt": 12, "sol": "0- 0- 0- 0- 0- 1- 1- 2+ 2+ 2+ 2+ 3+"},
  "2-4": {"rot": [0, 2, 1], "opt": 9, "sol": "0+ 0+ 0+ 0+ 2+ 1- 2- 2- 2-"},
  "2-5": {"rot": [0, 2, 1, 1, 2], "opt": 13, "sol": "0+ 0+ 0+ 1+ 1+ 1+ 3+ 3+ 3+ 3- 4+ 4- 4-"},
  "2-6": {"rot": [0, 2, 1, 1], "opt": 9, "sol": "0- 0- 1+ 1+ 1+ 2+ 2+ 3+ 3+"},
  "2-7": {"rot": [2, 1, 2], "opt": 9, "sol": "0+ 1- 0+ 2+ 2+ 2+ 2+ 2+ 2+"},
  "3-1": {"rot": [0, 1], "opt": 5, "sol": "0+ 0+ 0+ 0+ 0+"},
  "3-2": {"rot": [0, 2, 1], "opt": 10, "sol": "0+ 0+ 0+ 2+ 2+ 2+ 2+ 2+ 2+ 2+"},
  "3-3": {"rot": [3, 1, 2, 1], "opt": 7, "sol": "0- 0+ 0- 0- 3- 0- 3+"},
  "3-4": {"rot": [0, 2, 1], "opt": 7, "sol": "0+ 0+ 0+ 2+ 2- 2- 2-"},
  "3-5": {"rot": [2, 3, 0, 0, 0], "opt": 10, "sol": "0+ 0+ 0+ 3- 3- 3- 4+ 4+ 4+ 4+"},
  "3-6": {"rot": [2, 2, 3, 1], "opt": 8, "sol": "0- 0- 2- 0- 2- 0- 2- 2-"},
  "3-7": {"rot": [0, 2, 1, 1, 2], "opt": 9, "sol": "0+ 0+ 0+ 2+ 0+ 2+ 2+ 2+ 2+"},
  "4-1": {"rot": [0], "opt": 7, "sol": "0+ 0+ 0- 0- 0- s0 0-"},
  "4-2": {"rot": [0, 1], "opt": 8, "sol": "0+ 0+ 0+ 0- 0- 0- s0 0-"},
  "4-3": {"rot": [0], "opt": 9, "sol": "0+ 0+ 0+ 0+ 0+ 0+ 0+ s1 0+"},
  "4-4": {"rot": [0, 0], "opt": 11, "sol": "0+ 0+ 0+ 0+ 0- 1+ 1+ 1+ s0 s1 1+"},
  "4-5": {"rot": [0, 0], "opt": 8, "sol": "0+ 0+ 0+ 0+ s0 s1 0- 0-"},
  "4-6": {"rot": [0, 2, 1], "opt": 13, "sol": "0+ 0+ 1+ 1- 1- 1- s0 1- 2- s1 2- s1 2-"},
  "5-1": {"rot": [0, 0], "opt": 4, "sol": "0- 0- 0- 0-"},
  "5-2": {"rot": [0, 0], "opt": 6, "sol": "0+ 0+ 1+ 0+ 1+ 1+"},
  "5-3": {"rot": [0, 2, 1], "opt": 9, "sol": "0- 0- 1- 0- 1- 0- 1- 1- 1-"},
  "5-4": {"rot": [0, 2, 1], "opt": 11, "sol": "0+ 2+ 0+ 2+ 2+ 1- 2+ 1- 2+ 1- 2+"},
  "5-5": {"rot": [1, 2, 0], "opt": 12, "sol": "0+ 0+ 0+ 1+ 1+ 0+ 1+ 1+ 0+ 1+ 1+ 1-"},
  "5-6": {"rot": [0, 2, 1], "opt": 6, "sol": "0- 0- 0- 1+ 1+ 1+"},
  "6-1": {"rot": [0, 0], "opt": 6, "sol": "0+ 0+ 0+ 1- 1- 1-"},
  "6-2": {"rot": [0, 2, 1], "opt": 14, "sol": "0- 0- 0+ 0+ 0+ 0+ 1+ 0+ 1+ 1+ 1+ 2+ 2+ 2+"},
  "6-3": {"rot": [2, 2, 1], "opt": 8, "sol": "1+ 1+ 1+ 2+ 1+ 2+ 2+ 2+"},
  "6-4": {"rot": [0, 2, 1], "opt": 10, "sol": "0+ 0- 0- 2+ 0- 0- 0+ 0+ 2- 2-"},
  "6-5": {"rot": [3, 1, 3, 0], "opt": 8, "sol": "0+ 0- 0- 1+ 1+ 2- 3+ 3+"},
  "6-6": {"rot": [0, 2, 1, 1], "opt": 12, "sol": "0+ 0- 0- 0- 1- 2- 1- 0+ 2- 2- 3+ 3+"},
  "7-1": {"rot": [0, 2], "opt": 7, "sol": "0+ 0+ 0+ 0- 0+ 0+ 0+"},
  "7-2": {"rot": [1, 2, 0], "opt": 10, "sol": "1+ 2+ 2+ 1+ 2+ 1+ 1+ 1+ 2+ s0"},
  "7-3": {"rot": [0, 0, 0], "opt": 7, "sol": "1+ 1+ 1- 1- 1- 1+ 1+"},
  "7-4": {"rot": [0, 2, 1], "opt": 6, "sol": "0+ 0+ 0+ 0+ 0- 0+"},
  "7-5": {"rot": [2, 2, 0, 0, 1], "opt": 9, "sol": "0+ 0- 4- s0 0- 0- 3- 3- 4-"}
};
