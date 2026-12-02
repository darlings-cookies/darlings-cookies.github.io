/* =====================================================================
   DARLINGS – «Gold Standard – The Golden Café»: pictures
   Loads the painted rooms and things (images/spiel/gs/), draws a room as
   the background of one part of the café, the evening and night light,
   and the six DARLINGS cookies (each its own look, so they are easy to
   tell apart even without colours).
   ===================================================================== */
(function () {
  "use strict";
  var GOLD = window.GOLD = window.GOLD || {};
  var cache = {};
  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  function pic(name) { if (!cache[name]) cache[name] = picture("../images/spiel/gs/dinge/" + name + ".webp"); return cache[name]; }
  function roomPic(name) { var k = "ort:" + name; if (!cache[k]) cache[k] = picture("../images/spiel/gs/" + name + ".webp"); return cache[k]; }
  function any(path) { if (!cache[path]) cache[path] = picture(path); return cache[path]; }

  /* Draw a picture so it fits into w × h (keeps its shape), standing on (cx, bottom). */
  function stand(ctx, img, cx, bottom, w, h) {
    if (!ready(img)) return false;
    var k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    ctx.drawImage(img, cx - dw / 2, bottom - dh, dw, dh);
    return true;
  }
  /* Draw a picture centred on (cx, cy), the longer side = size. */
  function centre(ctx, img, cx, cy, size) {
    if (!ready(img)) return false;
    var k = size / Math.max(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, cx - img.naturalWidth * k / 2, cy - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
    return true;
  }

  /* ---------- a room as the background of one part of the café ----------
     The upper part of the painting (wall and ceiling) keeps its shape; the floor
     below the line where wall and floor meet is stretched down to the bottom,
     so there is room to walk. PW = how wide the painting is drawn. */
  var PW = 900;
  function drawArea(ctx, area, FLOOR, W, H) {
    var R = GOLD.D.ROOMS[area.room], img = roomPic(R.img), A = area.x1 - area.x0;
    ctx.save();
    ctx.beginPath(); ctx.rect(area.x0, 0, A, H); ctx.clip();
    if (!ready(img)) {
      ctx.fillStyle = "#F3DDB4"; ctx.fillRect(area.x0, 0, A, H);
      ctx.fillStyle = "#FFF3D6"; ctx.fillRect(area.x0, 0, A, FLOOR);
      ctx.restore(); return;
    }
    var IW = img.naturalWidth, IH = img.naturalHeight, ph = PW * IH / IW;
    var cx = (area.x0 + area.x1) / 2, left = cx - R.fx * PW;
    left = Math.min(area.x0, Math.max(area.x1 - PW, left));
    var top = FLOOR - R.fl * ph;
    ctx.drawImage(img, 0, 0, IW, R.fl * IH, left, top, PW, R.fl * ph);
    if (R.boden) {                       // a clean piece of floor, stretched over the whole width
      var sx = R.boden[0] * IW, sw = (R.boden[1] - R.boden[0]) * IW;
      ctx.drawImage(img, sx, R.fl * IH, sw, IH * (1 - R.fl), area.x0, FLOOR, A, H - FLOOR);
    } else {
      ctx.drawImage(img, 0, R.fl * IH, IW, IH * (1 - R.fl), left, FLOOR, PW, H - FLOOR);
    }
    // a soft shadow where the wall meets the floor, and a little darker at the bottom edge
    var g = ctx.createLinearGradient(0, FLOOR - 6, 0, FLOOR + 26);
    g.addColorStop(0, "rgba(58,29,18,0)"); g.addColorStop(0.3, "rgba(58,29,18,0.22)"); g.addColorStop(1, "rgba(58,29,18,0)");
    ctx.fillStyle = g; ctx.fillRect(area.x0, FLOOR - 6, A, 32);
    ctx.restore();
  }

  /* The wall between two rooms, with its doors (y ranges that are open). */
  function divider(ctx, x, doors, FLOOR, H) {
    var y = 0, i, w = 14;
    ctx.save();
    var parts = [], from = 74;
    doors.slice().sort(function (a, b) { return a[0] - b[0]; }).forEach(function (d) { parts.push([from, d[0]]); from = d[1]; });
    parts.push([from, H]);
    for (i = 0; i < parts.length; i++) {
      var a = parts[i][0], b = parts[i][1];
      if (b - a < 2) continue;
      var g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, "#8A5A33"); g.addColorStop(0.45, "#D9A867"); g.addColorStop(1, "#6B4426");
      ctx.fillStyle = g; ctx.fillRect(x - w / 2, a, w, b - a);
      ctx.fillStyle = "#3A1D12"; ctx.fillRect(x - w / 2 - 1, a, 2, b - a); ctx.fillRect(x + w / 2 - 1, a, 2, b - a);
      if (a > FLOOR - 10) { ctx.fillStyle = "#C98B4D"; ctx.fillRect(x - w / 2 - 3, a, w + 6, 6); ctx.fillStyle = "#3A1D12"; ctx.fillRect(x - w / 2 - 3, a + 5, w + 6, 2); }
      if (b < H) { ctx.fillStyle = "#C98B4D"; ctx.fillRect(x - w / 2 - 3, b - 6, w + 6, 6); ctx.fillStyle = "#3A1D12"; ctx.fillRect(x - w / 2 - 3, b - 7, w + 6, 2); }
    }
    // the door sills: a light strip on the floor
    doors.forEach(function (d) { ctx.fillStyle = "rgba(255,243,214,0.35)"; ctx.fillRect(x - 9, d[0], 18, d[1] - d[0]); });
    ctx.restore();
  }

  /* ---------- evening and night ----------
     Colour layers over the painted rooms (not ctx.filter, which Safari does not do on a canvas),
     then the painted lamps glow again. */
  function drawLight(ctx, areas, licht, now, W, H, FLOOR) {
    if (!licht) return;
    var night = licht === "nacht";
    ctx.save();
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (night) { g.addColorStop(0, "rgba(18,12,48,0.58)"); g.addColorStop(0.5, "rgba(26,14,46,0.46)"); g.addColorStop(1, "rgba(20,10,30,0.52)"); }
    else { g.addColorStop(0, "rgba(120,52,90,0.30)"); g.addColorStop(0.5, "rgba(90,40,60,0.22)"); g.addColorStop(1, "rgba(60,26,40,0.28)"); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    areas.forEach(function (a) {
      var R = GOLD.D.ROOMS[a.room], img = roomPic(R.img);
      if (!ready(img)) return;
      var ph = PW * img.naturalHeight / img.naturalWidth, cx = (a.x0 + a.x1) / 2;
      var left = Math.min(a.x0, Math.max(a.x1 - PW, cx - R.fx * PW)), top = FLOOR - R.fl * ph;
      ctx.save(); ctx.beginPath(); ctx.rect(a.x0, 0, a.x1 - a.x0, H); ctx.clip();
      (R.lamps || []).forEach(function (l, i) {
        var x = left + l[0] * PW, y = top + l[1] * ph;
        if (y > FLOOR) return;
        var r = 46 + 6 * Math.sin(now / 900 + i), lg = ctx.createRadialGradient(x, y, 2, x, y, r);
        lg.addColorStop(0, night ? "rgba(255,200,110,0.55)" : "rgba(255,190,110,0.38)"); lg.addColorStop(1, "rgba(255,170,80,0)");
        ctx.fillStyle = lg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        // a warm pool of light on the floor below the lamp
        var fy = FLOOR + 70, fg = ctx.createRadialGradient(x, fy, 4, x, fy, 90);
        fg.addColorStop(0, night ? "rgba(255,180,90,0.16)" : "rgba(255,180,90,0.10)"); fg.addColorStop(1, "rgba(255,180,90,0)");
        ctx.fillStyle = fg; ctx.fillRect(x - 90, fy - 90, 180, 180);
      });
      ctx.restore();
    });
    ctx.restore();
  }

  /* ---------- the six cookies ----------
     Made once from the painted cookie (d-keks), each with its own colour AND pattern:
     gs golden with chocolate chips, bb light speculoos with a stamped grid, cn almost black
     with white chips, dv black-and-white sandwich (Oreo), sh golden with caramel drizzle and
     salt, cc cinnamon with a swirl and sugar sparkles. */
  var made = {}, S = 96;
  function makeSort(id) {
    var base = pic("d-keks");
    if (!ready(base)) return null;
    var c = document.createElement("canvas"); c.width = S; c.height = S;
    var x = c.getContext("2d"), k = S * 0.92 / Math.max(base.naturalWidth, base.naturalHeight);
    var w = base.naturalWidth * k, h = base.naturalHeight * k, ox = (S - w) / 2, oy = (S - h) / 2, cx = S / 2, cy = S / 2;
    x.drawImage(base, ox, oy, w, h);
    function tint(col) { x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = col; x.fillRect(0, 0, S, S); x.restore(); }
    function dots(col, n, r, seed) { x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = col; for (var i = 0; i < n; i++) { var a = i * 2.399 + seed, d = (0.2 + 0.7 * ((i * 0.618 + seed) % 1)) * w * 0.36; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, r, 0, Math.PI * 2); x.fill(); } x.restore(); }
    if (id === "bb") {
      tint("rgba(214,150,80,0.45)");
      x.save(); x.globalCompositeOperation = "source-atop"; x.strokeStyle = "rgba(120,60,20,0.55)"; x.lineWidth = 2;
      for (var i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx + i * 11 - 30, cy - 30); x.lineTo(cx + i * 11 + 30, cy + 30); x.stroke(); x.beginPath(); x.moveTo(cx + i * 11 + 30, cy - 30); x.lineTo(cx + i * 11 - 30, cy + 30); x.stroke(); }
      x.restore();
    } else if (id === "cn") {
      tint("rgba(40,18,10,0.72)"); dots("#FFF6E8", 9, 3.2, 0.3);
    } else if (id === "dv") {
      tint("rgba(28,22,22,0.86)");
      x.save(); x.globalCompositeOperation = "source-atop"; x.strokeStyle = "rgba(255,255,255,0.22)"; x.lineWidth = 2;
      x.beginPath(); x.ellipse(cx, cy, w * 0.3, h * 0.28, 0, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.ellipse(cx, cy, w * 0.17, h * 0.16, 0, 0, Math.PI * 2); x.stroke();
      x.fillStyle = "#FFFDF6"; x.fillRect(0, cy + h * 0.18, S, 5);
      x.restore();
    } else if (id === "sh") {
      tint("rgba(255,190,90,0.25)");
      x.save(); x.globalCompositeOperation = "source-atop"; x.strokeStyle = "#B8651E"; x.lineWidth = 3.2; x.lineCap = "round";
      x.beginPath(); for (var j = 0; j < 5; j++) { x.moveTo(cx - 30, cy - 22 + j * 11); x.quadraticCurveTo(cx, cy - 30 + j * 11, cx + 30, cy - 18 + j * 11); } x.stroke(); x.restore();
      dots("#FFFFFF", 10, 1.6, 0.7);
    } else if (id === "cc") {
      tint("rgba(200,110,40,0.42)");
      x.save(); x.globalCompositeOperation = "source-atop"; x.strokeStyle = "#7A3A12"; x.lineWidth = 3; x.beginPath();
      for (var t = 0; t < 18; t++) { var r = 3 + t * 1.6, an = t * 0.7; if (t) x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.85); else x.moveTo(cx + r, cy); }
      x.stroke(); x.restore();
      dots("#FFF3D6", 14, 1.5, 0.15);
    }
    return c;
  }
  function deko(ctx, cx, cy, s) {          // Dough Vinci's decoration: icing zigzag and sprinkles
    ctx.save();
    ctx.strokeStyle = "#FF6FAE"; ctx.lineWidth = Math.max(1.5, s * 0.07); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); for (var i = 0; i <= 6; i++) ctx.lineTo(cx - s * 0.3 + i * s * 0.1, cy - s * 0.05 + (i % 2 ? -1 : 1) * s * 0.09); ctx.stroke();
    ["#4FC3F7", "#FFE14A", "#7ED957", "#FFFFFF"].forEach(function (col, n) { ctx.fillStyle = col; ctx.fillRect(cx - s * 0.22 + n * s * 0.13, cy + s * 0.14 - (n % 2) * s * 0.07, s * 0.06, s * 0.03); });
    ctx.restore();
  }
  function keks(ctx, id, cx, cy, size, opts) {
    if (!made[id]) made[id] = id === "gs" ? null : makeSort(id);
    var c = id === "gs" ? pic("d-keks") : made[id];
    if (id === "gs" && !ready(c)) c = null;
    if (c) {
      var k = size / Math.max(c.width || c.naturalWidth, c.height || c.naturalHeight);
      var w = (c.width || c.naturalWidth) * k, h = (c.height || c.naturalHeight) * k;
      ctx.drawImage(c, cx - w / 2, cy - h / 2, w, h);
    } else {                               // the picture is not there yet: a simple round cookie
      var s0 = GOLD.D.SORTS.filter(function (s) { return s.id === id; })[0];
      ctx.fillStyle = s0 ? s0.farbe : "#DFA043"; ctx.beginPath(); ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
    }
    if (opts && opts.deko) deko(ctx, cx, cy, size);
  }

  GOLD.B = { pic: pic, roomPic: roomPic, any: any, ready: ready, stand: stand, centre: centre, drawArea: drawArea, divider: divider, drawLight: drawLight, keks: keks, deko: deko };
})();
