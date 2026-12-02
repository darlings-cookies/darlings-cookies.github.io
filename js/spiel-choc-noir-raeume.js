/* =====================================================================
   DARLINGS – Choc Noir, Detektiv-Akademie: the painted rooms

   Museum, Bibliothek, Atelier, Werkstatt and Festplatz are painted
   pictures (images/spiel/cn/ort-*.webp, 16:9, 1600 × 900). The evidence
   spots in js/spiel-choc-noir-akten.js sit on things in these paintings.
   The flat drawings below are only a fallback for when a picture cannot
   be loaded.

     NoirAkte.raeume.foto(id)       address of the painted picture
     NoirAkte.raeume.bild(id)       the drawn fallback (data URL)
     NoirAkte.raeume.lampen[id]     where the lamps are (glow at night)
   ===================================================================== */
(function () {
  "use strict";
  var N = window.NoirAkte = window.NoirAkte || {};
  var W = 1600, H = 900, L = "#3A1D12";
  function X(p) { return p * W / 100; }
  function Y(p) { return p * H / 100; }

  var bilder = {};
  function lade(name) {
    if (bilder[name]) return bilder[name];
    var i = new Image(); i.src = "../images/spiel/" + name + ".webp";
    i.onload = function () { delete cache.museum; melde(); };
    bilder[name] = i; return i;
  }
  var wartende = [];
  function melde() { wartende.forEach(function (f) { try { f(); } catch (e) {} }); }

  /* ---------- drawing helpers ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, fill, r, lw) { rr(c, x, y, w, h, r || 0); c.fillStyle = fill; c.fill(); c.lineWidth = lw || 5; c.strokeStyle = L; c.stroke(); }
  function wand(c, farbe, streifen, unten) {
    c.fillStyle = farbe; c.fillRect(0, 0, W, unten);
    c.fillStyle = streifen;
    for (var x = 40; x < W; x += 150) c.fillRect(x, 0, 60, unten);
  }
  function sockel(c, y, h, farbe) { c.fillStyle = farbe; c.fillRect(0, y, W, h); c.fillStyle = L; c.fillRect(0, y, W, 5); c.fillRect(0, y + h - 3, W, 5); }
  function boden(c, oben, a, b, fluchtY) {
    var g = c.createLinearGradient(0, oben, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, oben, W, H - oben);
    c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = 3;
    var vx = W / 2, vy = oben - (fluchtY || 420);
    for (var i = -14; i <= 14; i++) { var bx = W / 2 + i * 140; c.beginPath(); c.moveTo(vx + (bx - vx) * ((oben - vy) / (H - vy)), oben); c.lineTo(bx, H); c.stroke(); }
    for (var k = 1; k < 7; k++) { var y = oben + (H - oben) * Math.pow(k / 7, 1.6); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = L; c.fillRect(0, oben - 3, W, 6);
  }
  function fenster(c, x, y, w, h, bogen) {
    c.save();
    rr(c, x, y, w, h, bogen ? w / 2 : 10);
    var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#8FC3EA"); g.addColorStop(1, "#DDEFF8");
    c.fillStyle = g; c.fill(); c.clip();
    c.fillStyle = "#F4E2C4"; for (var i = 0; i < 5; i++) { var hx = x + i * w / 4 - 20, hh = h * (0.25 + (i % 3) * 0.08); c.fillRect(hx, y + h - hh, w / 5, hh); }
    c.fillStyle = "#C8573F"; for (var j = 0; j < 5; j++) { var rx = x + j * w / 4 - 20, rh = h * (0.25 + (j % 3) * 0.08); c.beginPath(); c.moveTo(rx - 8, y + h - rh); c.lineTo(rx + w / 10, y + h - rh - 30); c.lineTo(rx + w / 5 + 8, y + h - rh); c.fill(); }
    c.restore();
    rr(c, x, y, w, h, bogen ? w / 2 : 10); c.lineWidth = 10; c.strokeStyle = "#7A4E2E"; c.stroke(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
    c.strokeStyle = "#7A4E2E"; c.lineWidth = 8; c.beginPath(); c.moveTo(x + w / 2, y + (bogen ? w * 0.2 : 0)); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.55); c.lineTo(x + w, y + h * 0.55); c.stroke();
  }
  function rahmen(c, x, y, w, h, img) {
    box(c, x - 14, y - 14, w + 28, h + 28, "#D9A520", 6, 5);
    c.strokeStyle = "#F7D27A"; c.lineWidth = 3; c.strokeRect(x - 7, y - 7, w + 14, h + 14);
    if (img && img.complete && img.naturalWidth) {
      var s = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / s, sh = h / s;
      c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
    } else { var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#2B4C7E"); g.addColorStop(1, "#C9A35B"); c.fillStyle = g; c.fillRect(x, y, w, h); }
    c.lineWidth = 4; c.strokeStyle = L; c.strokeRect(x, y, w, h);
  }
  function wandlampe(c, x, y) {
    c.fillStyle = "#C9971C"; c.fillRect(x - 6, y, 12, 40);
    c.beginPath(); c.moveTo(x - 30, y + 4); c.lineTo(x + 30, y + 4); c.lineTo(x + 18, y - 36); c.lineTo(x - 18, y - 36); c.closePath();
    c.fillStyle = "#FFE3A0"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
  }
  function haengelampe(c, x, y, farbe) {
    c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - 30); c.stroke();
    c.beginPath(); c.moveTo(x - 46, y); c.quadraticCurveTo(x, y - 60, x + 46, y); c.closePath(); c.fillStyle = farbe || "#3F7F7A"; c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y + 4, 14, 0, Math.PI); c.fillStyle = "#FFE9A6"; c.fill(); c.stroke();
  }
  function buecher(c, x, y, w, h) {
    var farben = ["#C8573F", "#3D6FD1", "#E8B52E", "#3F9B57", "#8E5AA8", "#D98C5F", "#2F5F8E", "#B8423B"], px = x + 4, n = 0;
    while (px < x + w - 14) {
      var bw = 16 + (n * 7) % 14, bh = h * (0.7 + ((n * 13) % 5) * 0.06);
      if (px + bw > x + w - 4) break;
      c.fillStyle = farben[n % farben.length]; c.fillRect(px, y + h - bh, bw, bh);
      c.lineWidth = 2; c.strokeStyle = L; c.strokeRect(px, y + h - bh, bw, bh);
      c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(px + 3, y + h - bh + 10, bw - 6, 4);
      px += bw + 2; n++;
    }
  }
  function regal(c, x, y, w, h, faecher) {
    box(c, x, y, w, h, "#7A4E2E", 4, 5);
    var fh = (h - 20) / faecher;
    for (var i = 0; i < faecher; i++) {
      var fy = y + 10 + i * fh;
      c.fillStyle = "#4E301D"; c.fillRect(x + 12, fy, w - 24, fh - 14);
      buecher(c, x + 14, fy + 6, w - 28, fh - 22);
      c.fillStyle = "#A0703F"; c.fillRect(x + 6, fy + fh - 14, w - 12, 12); c.strokeStyle = L; c.lineWidth = 3; c.strokeRect(x + 6, fy + fh - 14, w - 12, 12);
    }
  }
  function topf(c, x, y, r, farbe) { box(c, x - r, y - r * 1.6, r * 2, r * 1.6, farbe, 6, 4); c.fillStyle = "#EDE3CF"; c.fillRect(x - r + 4, y - r * 1.6 + 4, r * 2 - 8, 8); }
  function pflanze(c, x, y, s) {
    c.fillStyle = "#3F9B57"; c.strokeStyle = L; c.lineWidth = 3;
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(x + i * 14 * s, y - 40 * s - Math.abs(i) * -6, 16 * s, 30 * s, i * 0.4, 0, Math.PI * 2); c.fill(); c.stroke(); }
    box(c, x - 30 * s, y - 20 * s, 60 * s, 46 * s, "#C8734F", 6, 4);
  }

  /* ---------- the rooms ---------- */
  var RAEUME = {
    museum: function (c) {
      wand(c, "#2F6E6C", "#2A6361", Y(60));
      sockel(c, Y(52), Y(8), "#24504F");
      c.fillStyle = "#1F3E3D"; c.fillRect(0, 0, W, 40); c.fillStyle = L; c.fillRect(0, 36, W, 5);
      boden(c, Y(60), "#B98552", "#8A5A33", 380);
      // doorway to the next hall
      c.save(); rr(c, X(44), Y(10), X(14), Y(50), X(7)); var g = c.createLinearGradient(0, Y(10), 0, Y(60)); g.addColorStop(0, "#1A2A2E"); g.addColorStop(1, "#0D1416"); c.fillStyle = g; c.fill(); c.lineWidth = 12; c.strokeStyle = "#D9C9A6"; c.stroke(); c.lineWidth = 4; c.strokeStyle = L; c.stroke(); c.restore();
      rahmen(c, X(24), Y(14), X(12), Y(24), lade("mona-lisa"));
      rahmen(c, X(78.6), Y(33), X(8.8), Y(10.8), lade("sternennacht"));
      rahmen(c, X(90), Y(10), X(7), Y(12), lade("die-welle"));
      wandlampe(c, X(40), Y(22)); wandlampe(c, X(64), Y(22));
      // bust on a column
      box(c, X(2.2), Y(36), X(7.6), Y(28), "#E8E1D2", 4, 5);
      box(c, X(1.4), Y(34), X(9.2), Y(3), "#D7CFBE", 3, 4);
      c.beginPath(); c.moveTo(X(2.4), Y(34)); c.quadraticCurveTo(X(6.2), Y(26), X(10), Y(34)); c.closePath(); c.fillStyle = "#EFE9DD"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      c.beginPath(); c.arc(X(6.2), Y(24.6), 44, 0, Math.PI * 2); c.fillStyle = "#F2ECE0"; c.fill(); c.stroke();
      c.beginPath(); c.arc(X(6.2), Y(21), 46, Math.PI * 1.05, Math.PI * 1.95); c.fillStyle = "#E3DACA"; c.fill(); c.stroke();
      c.fillStyle = L; c.beginPath(); c.arc(X(5.4), Y(23.6), 4, 0, 7); c.arc(X(7.2), Y(23.6), 4, 0, 7); c.fill();
      // red bench
      box(c, X(23), Y(56), X(17), Y(4), "#B8423B", 8, 5);
      c.fillStyle = "#C9971C"; c.fillRect(X(24), Y(60), 14, Y(8)); c.fillRect(X(38.6), Y(60), 14, Y(8));
      // display case with a book
      box(c, X(1), Y(70), X(19), Y(28), "#7A4E2E", 6, 5);
      c.fillStyle = "rgba(200,230,255,0.45)"; rr(c, X(1.6), Y(60), X(17.8), Y(10), 4); c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      box(c, X(4), Y(66), X(10), Y(3.2), "#F6EAD2", 3, 3);
      // crystal on a pedestal with the security plaque
      box(c, X(70.6), Y(48), X(7), Y(20), "#7A4E2E", 4, 5);
      c.beginPath(); c.moveTo(X(74), Y(38)); c.lineTo(X(75.6), Y(43)); c.lineTo(X(74), Y(47.6)); c.lineTo(X(72.4), Y(43)); c.closePath(); c.fillStyle = "#9C6BD3"; c.fill(); c.lineWidth = 3; c.strokeStyle = L; c.stroke();
      c.beginPath(); c.moveTo(X(71.2), Y(48)); c.lineTo(X(71.2), Y(40)); c.arc(X(74), Y(40), X(2.8), Math.PI, 0); c.lineTo(X(76.8), Y(48)); c.fillStyle = "rgba(210,235,255,0.4)"; c.fill(); c.stroke();
      box(c, X(72), Y(53.4), X(4), Y(3.4), "#D9A520", 3, 3);
      c.beginPath(); c.arc(X(77), Y(55), 9, 0, 7); c.fillStyle = "#D8463B"; c.fill(); c.stroke();
      // rope posts
      [X(66), X(90)].forEach(function (px) { c.fillStyle = "#C9971C"; c.fillRect(px - 6, Y(62), 12, Y(14)); c.beginPath(); c.arc(px, Y(62), 12, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = L; c.stroke(); });
      c.strokeStyle = "#B8423B"; c.lineWidth = 8; c.beginPath(); c.moveTo(X(66), Y(64)); c.quadraticCurveTo(X(78), Y(70), X(90), Y(64)); c.stroke();
      pflanze(c, X(96), Y(64), 1.2);
    },
    bibliothek: function (c) {
      wand(c, "#E9D8B4", "#E2CFA6", Y(62));
      boden(c, Y(62), "#C99A68", "#9C6C40", 400);
      fenster(c, X(32), Y(8), X(24), Y(42), true);
      regal(c, X(0), Y(2), X(22), Y(64), 4);
      regal(c, X(79), Y(2), X(21), Y(64), 4);
      // the bust in the right shelf
      c.fillStyle = "#4E301D"; c.fillRect(X(80.4), Y(24), X(18.2), Y(14));
      c.beginPath(); c.arc(X(84), Y(30), 26, 0, 7); c.fillStyle = "#F2ECE0"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      box(c, X(82), Y(33), X(4), Y(4.6), "#E8E1D2", 4, 4);
      // ladder
      c.strokeStyle = "#A0703F"; c.lineWidth = 12; c.beginPath(); c.moveTo(X(12), Y(4)); c.lineTo(X(17), Y(66)); c.moveTo(X(18), Y(4)); c.lineTo(X(23), Y(66)); c.stroke();
      for (var s = 0; s < 8; s++) { var t = s / 8; c.beginPath(); c.moveTo(X(12 + t * 5), Y(8 + t * 58)); c.lineTo(X(18 + t * 5), Y(8 + t * 58)); c.stroke(); }
      // globe on a little cabinet
      box(c, X(70), Y(44), X(8), Y(20), "#8A5A33", 4, 5);
      c.fillStyle = "#C9971C"; c.fillRect(X(73.6), Y(42), 14, Y(3));
      c.beginPath(); c.arc(X(74), Y(36), X(3.4), 0, 7); c.fillStyle = "#7DB6D9"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      c.fillStyle = "#8BBF6A"; c.beginPath(); c.ellipse(X(73), Y(34.5), 22, 16, 0.4, 0, 7); c.fill(); c.beginPath(); c.ellipse(X(75.4), Y(38), 14, 10, -0.3, 0, 7); c.fill();
      c.strokeStyle = "#C9971C"; c.lineWidth = 5; c.beginPath(); c.arc(X(74), Y(36), X(3.4) + 8, Math.PI * 0.6, Math.PI * 2.1); c.stroke();
      // rug and round table
      c.beginPath(); c.ellipse(X(50), Y(84), X(26), Y(10), 0, 0, 7); c.fillStyle = "#B8423B"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      c.beginPath(); c.ellipse(X(50), Y(84), X(21), Y(7.6), 0, 0, 7); c.strokeStyle = "#E8B52E"; c.lineWidth = 6; c.stroke();
      c.fillStyle = "#7A4E2E"; [X(38), X(62), X(46), X(54)].forEach(function (lx) { c.fillRect(lx - 9, Y(58), 18, Y(20)); c.strokeStyle = L; c.lineWidth = 3; c.strokeRect(lx - 9, Y(58), 18, Y(20)); });
      c.beginPath(); c.ellipse(X(50), Y(57), X(17), Y(4.4), 0, 0, 7); c.fillStyle = "#A0703F"; c.fill(); c.lineWidth = 5; c.strokeStyle = L; c.stroke();
      box(c, X(39), Y(51.6), X(6), Y(3.2), "#3D6FD1", 3, 3); box(c, X(39.6), Y(48.8), X(5), Y(3), "#C8573F", 3, 3);
      // banker's lamp
      c.fillStyle = "#C9971C"; c.fillRect(X(58), Y(48), 10, Y(6));
      c.beginPath(); c.ellipse(X(58.4), Y(47), 46, 18, 0, Math.PI, 0); c.fillStyle = "#3F9B57"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      // armchair and side table
      box(c, X(0), Y(64), X(13), Y(28), "#B8423B", 18, 5); box(c, X(1), Y(76), X(14), Y(10), "#C9574C", 10, 4);
      c.beginPath(); c.ellipse(X(12), Y(84), X(4.6), Y(2), 0, 0, 7); c.fillStyle = "#A0703F"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      c.fillStyle = "#7A4E2E"; c.fillRect(X(11.6), Y(84), 12, Y(12));
      haengelampe(c, X(40), Y(8), "#C9971C"); haengelampe(c, X(62), Y(8), "#C9971C");
    },
    atelier: function (c) {
      wand(c, "#F2D9CC", "#EDD0C2", Y(66));
      boden(c, Y(66), "#D69A6A", "#A86B42", 380);
      fenster(c, X(28), Y(10), X(12), Y(34), true); fenster(c, X(43), Y(10), X(12), Y(34), true);
      // shelf with paint jars
      box(c, X(1), Y(12), X(20), Y(36), "#A0703F", 4, 5);
      [Y(22), Y(34), Y(46)].forEach(function (sy, r) {
        c.fillStyle = "#7A4E2E"; c.fillRect(X(1.5), sy, X(19), 10);
        ["#D8463B", "#3D6FD1", "#E8B52E", "#3F9B57", "#E46FA6"].forEach(function (f, k) { if ((k + r) % 4 !== 3) topf(c, X(4 + k * 3.7), sy, 18, f); });
      });
      // drawings pinned to the wall
      [[72, 14, -4], [82, 18, 5], [91, 12, -2]].forEach(function (d) {
        c.save(); c.translate(X(d[0]), Y(d[1])); c.rotate(d[2] * Math.PI / 180);
        box(c, -60, -44, 120, 88, "#FBF3DE", 3, 4);
        c.strokeStyle = ["#3D6FD1", "#D8463B", "#3F9B57"][d[2] > 0 ? 1 : d[0] % 3]; c.lineWidth = 5; c.beginPath(); c.arc(-10, 0, 22, 0, 7); c.moveTo(16, -20); c.lineTo(40, 24); c.stroke();
        c.restore();
      });
      // table with brush jug and palette
      box(c, X(0), Y(60), X(36), Y(5), "#A0703F", 4, 5);
      c.fillStyle = "#7A4E2E"; c.fillRect(X(3), Y(65), 22, Y(28)); c.fillRect(X(32), Y(65), 22, Y(28));
      c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(X(6), Y(60.6), X(10), 10);
      box(c, X(15), Y(52), X(4.4), Y(8), "#EDE3CF", 10, 4);
      ["#D8463B", "#3D6FD1", "#E8B52E", "#3F9B57"].forEach(function (f, k) { c.strokeStyle = "#8A5A33"; c.lineWidth = 6; c.beginPath(); c.moveTo(X(16 + k * 0.8), Y(52)); c.lineTo(X(15.4 + k * 1.2), Y(44)); c.stroke(); c.fillStyle = f; c.beginPath(); c.arc(X(15.4 + k * 1.2), Y(43.4), 8, 0, 7); c.fill(); });
      c.beginPath(); c.ellipse(X(27), Y(59.4), X(5), Y(2.4), 0, 0, 7); c.fillStyle = "#D9A86C"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      ["#D8463B", "#3D6FD1", "#E8B52E", "#3F9B57", "#E46FA6"].forEach(function (f, k) { c.fillStyle = f; c.beginPath(); c.arc(X(24.4 + k * 1.3), Y(58.8 + (k % 2)), 8, 0, 7); c.fill(); });
      // easel with a canvas
      c.strokeStyle = "#8A5A33"; c.lineWidth = 14; c.beginPath(); c.moveTo(X(61), Y(18)); c.lineTo(X(57), Y(88)); c.moveTo(X(61), Y(18)); c.lineTo(X(66), Y(88)); c.moveTo(X(61), Y(18)); c.lineTo(X(61.6), Y(84)); c.stroke();
      box(c, X(54), Y(22), X(14), Y(30), "#FBF3DE", 4, 5);
      c.fillStyle = "#8FC3EA"; c.fillRect(X(55), Y(23.4), X(12), Y(14)); c.fillStyle = "#8BBF6A"; c.fillRect(X(55), Y(37.4), X(12), Y(13));
      c.fillStyle = "#E8B52E"; c.beginPath(); c.arc(X(64), Y(29), 18, 0, 7); c.fill();
      c.fillStyle = "#A0703F"; c.fillRect(X(53), Y(52), X(16), 14);
      // paint cart
      box(c, X(72), Y(56), X(12), Y(3), "#E46FA6", 3, 4); box(c, X(72), Y(68), X(12), Y(3), "#E46FA6", 3, 4);
      c.fillStyle = "#8A5A33"; c.fillRect(X(72.6), Y(56), 8, Y(16)); c.fillRect(X(83), Y(56), 8, Y(16));
      ["#3D6FD1", "#E8B52E", "#D8463B"].forEach(function (f, k) { topf(c, X(75 + k * 3.2), Y(56), 16, f); });
      [X(73.6), X(82.6)].forEach(function (wx) { c.beginPath(); c.arc(wx, Y(74), 10, 0, 7); c.fillStyle = L; c.fill(); });
      // dresser
      box(c, X(86), Y(42), X(14), Y(26), "#A0703F", 4, 5);
      for (var d = 0; d < 3; d++) { c.strokeStyle = L; c.lineWidth = 3; c.strokeRect(X(87), Y(45 + d * 7.6), X(12), Y(6.4)); c.fillStyle = "#C9971C"; c.beginPath(); c.arc(X(93), Y(48.2 + d * 7.6), 6, 0, 7); c.fill(); }
      c.beginPath(); c.ellipse(X(57), Y(86), X(10), Y(4), 0, 0, 7); c.fillStyle = "#D9B36A"; c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      wandlampe(c, X(90), Y(14)); haengelampe(c, X(40), Y(6), "#E46FA6");
    },
    werkstatt: function (c) {
      c.fillStyle = "#B9875A"; c.fillRect(0, 0, W, Y(64));
      c.strokeStyle = "rgba(58,29,18,0.4)"; c.lineWidth = 3; for (var x = 0; x < W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, Y(64)); c.stroke(); }
      c.fillStyle = "#6B4426"; c.fillRect(0, Y(6), W, 22); c.fillRect(X(30), 0, 26, Y(64)); c.fillRect(X(69), 0, 26, Y(64));
      boden(c, Y(64), "#B07A4A", "#7A4E2E", 360);
      fenster(c, X(3), Y(10), X(22), Y(30), false);
      // pegboard with tools and one empty outline
      box(c, X(41), Y(14), X(27), Y(31), "#3F7F7A", 4, 5);
      c.fillStyle = "rgba(0,0,0,0.25)"; for (var py = Y(17); py < Y(44); py += 24) for (var px = X(42); px < X(67.6); px += 24) { c.beginPath(); c.arc(px, py, 3, 0, 7); c.fill(); }
      c.strokeStyle = "#D7DCE2"; c.lineWidth = 10;
      [[44, 18, 44, 34], [47, 18, 47, 30], [50, 18, 50, 36]].forEach(function (t) { c.beginPath(); c.moveTo(X(t[0]), Y(t[1])); c.lineTo(X(t[2]), Y(t[3])); c.stroke(); });
      c.fillStyle = "#8A5A33"; c.fillRect(X(53), Y(18), 14, Y(18)); c.fillStyle = "#9AA3AD"; c.fillRect(X(51.6), Y(17), 60, 26);
      c.setLineDash([8, 6]); c.strokeStyle = "#F6EAD2"; c.lineWidth = 3; c.strokeRect(X(58), Y(18), 34, Y(18)); c.setLineDash([]);
      c.fillStyle = "#C9971C"; c.beginPath(); c.moveTo(X(62), Y(36)); c.lineTo(X(66), Y(20)); c.lineTo(X(67), Y(36)); c.fill();
      // gears on the wall
      [[90, 18, 54], [95, 30, 34]].forEach(function (g) {
        c.save(); c.translate(X(g[0]), Y(g[1])); c.fillStyle = "#C9971C"; c.strokeStyle = L; c.lineWidth = 4;
        c.beginPath(); for (var k = 0; k < 16; k++) { var a = k / 16 * Math.PI * 2, r = k % 2 ? g[2] : g[2] * 0.82; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.arc(0, 0, g[2] * 0.3, 0, 7); c.fillStyle = "#B9875A"; c.fill(); c.stroke(); c.restore();
      });
      // open door
      box(c, X(70), Y(14), X(12), Y(50), "#FFF1C9", 4, 5);
      c.fillStyle = "#6FA26A"; c.beginPath(); c.moveTo(X(70), Y(14)); c.lineTo(X(65), Y(10)); c.lineTo(X(65), Y(68)); c.lineTo(X(70), Y(64)); c.fill(); c.lineWidth = 4; c.strokeStyle = L; c.stroke();
      // workbench with a vice
      box(c, X(3), Y(49), X(38), Y(5), "#A0703F", 4, 5);
      c.fillStyle = "#7A4E2E"; c.fillRect(X(5), Y(54), 24, Y(30)); c.fillRect(X(37), Y(54), 24, Y(30));
      box(c, X(34), Y(43), X(5), Y(6), "#3D6FD1", 4, 4);
      box(c, X(8), Y(46), X(9), Y(3), "#F6EAD2", 2, 3);
      // crates
      [[82, 64, 10, 14], [91, 64, 9, 14], [84, 78, 10, 15], [92, 79, 8, 14], [86, 52, 9, 12]].forEach(function (k) {
        box(c, X(k[0]), Y(k[1]), X(k[2]), Y(k[3]), "#C08A55", 3, 4);
        c.strokeStyle = "#6B4426"; c.lineWidth = 3; c.beginPath(); c.moveTo(X(k[0]), Y(k[1])); c.lineTo(X(k[0] + k[2]), Y(k[1] + k[3])); c.stroke();
      });
      // paint cans
      [[7, 86, "#E46FA6"], [12, 88, "#E8B52E"]].forEach(function (p) { box(c, X(p[0]) - 30, Y(p[1]) - 50, 60, 60, "#D7DCE2", 6, 4); c.fillStyle = p[2]; c.fillRect(X(p[0]) - 28, Y(p[1]) - 48, 56, 12); });
      haengelampe(c, X(22), Y(6), "#3F7F7A"); haengelampe(c, X(56), Y(6), "#3F7F7A");
    },
    festplatz: function (c) {
      var g = c.createLinearGradient(0, 0, 0, Y(60)); g.addColorStop(0, "#7DB6E8"); g.addColorStop(1, "#CFE6F2"); c.fillStyle = g; c.fillRect(0, 0, W, Y(66));
      c.fillStyle = "#FFFFFF"; [[10, 12], [30, 6], [88, 8]].forEach(function (k) { c.beginPath(); c.ellipse(X(k[0]), Y(k[1]), 70, 22, 0, 0, 7); c.ellipse(X(k[0]) + 50, Y(k[1]) - 12, 46, 20, 0, 0, 7); c.fill(); });
      // houses at the sides
      box(c, X(-2), Y(14), X(17), Y(56), "#F2DDB6", 2, 5); box(c, X(85), Y(16), X(17), Y(54), "#EFD3A8", 2, 5);
      c.fillStyle = "#C8573F"; c.beginPath(); c.moveTo(X(-3), Y(16)); c.lineTo(X(8), Y(4)); c.lineTo(X(16), Y(16)); c.fill(); c.beginPath(); c.moveTo(X(84), Y(18)); c.lineTo(X(93), Y(6)); c.lineTo(X(103), Y(18)); c.fill();
      fenster(c, X(3), Y(24), X(7), Y(12), false); fenster(c, X(89), Y(26), X(7), Y(12), false);
      c.fillStyle = "#D8463B"; c.fillRect(X(-1), Y(40), X(15), Y(5)); c.fillStyle = "#FFF"; for (var s = 0; s < 5; s++) c.fillRect(X(-1 + s * 3.2), Y(40), X(1.6), Y(5));
      // the big blank wall with a gable
      c.beginPath(); c.moveTo(X(18), Y(66)); c.lineTo(X(18), Y(16)); c.lineTo(X(50), Y(4)); c.lineTo(X(82), Y(16)); c.lineTo(X(82), Y(66)); c.closePath();
      c.fillStyle = "#F4DFB8"; c.fill(); c.lineWidth = 5; c.strokeStyle = L; c.stroke();
      c.strokeStyle = "#B8423B"; c.lineWidth = 16; c.beginPath(); c.moveTo(X(16.6), Y(17.4)); c.lineTo(X(50), Y(3.4)); c.lineTo(X(83.4), Y(17.4)); c.stroke();
      c.fillStyle = "#D8C49A"; c.fillRect(X(18), Y(62), X(64), Y(4)); c.strokeStyle = L; c.lineWidth = 3; c.strokeRect(X(18), Y(62), X(64), Y(4));
      // banner
      c.fillStyle = "#D8463B"; c.beginPath(); c.moveTo(X(84.6), Y(24)); c.lineTo(X(88.6), Y(24)); c.lineTo(X(88.6), Y(40)); c.lineTo(X(86.6), Y(37)); c.lineTo(X(84.6), Y(40)); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = L; c.stroke();
      // string lights
      c.strokeStyle = L; c.lineWidth = 3; c.beginPath(); c.moveTo(X(6), Y(14)); c.quadraticCurveTo(X(28), Y(26), X(50), Y(10)); c.quadraticCurveTo(X(72), Y(26), X(94), Y(14)); c.stroke();
      LICHTER.forEach(function (p) { c.beginPath(); c.arc(X(p[0]), Y(p[1]) + 10, 11, 0, 7); c.fillStyle = "#FFE9A6"; c.fill(); c.lineWidth = 3; c.stroke(); });
      // cobblestones
      c.fillStyle = "#D9B98E"; c.fillRect(0, Y(66), W, Y(34));
      c.strokeStyle = "rgba(58,29,18,0.3)"; c.lineWidth = 3;
      for (var r = 0; r < 9; r++) { var yy = Y(67) + r * r * 4.6 + r * 18; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); for (var q = 0; q < 26; q++) { var xx = (q + (r % 2) * 0.5) * W / 24; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 18 + r * 9); c.stroke(); } }
      c.beginPath(); c.ellipse(X(50), Y(84), X(18), Y(7), 0, 0, 7); c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = 5; c.stroke();
      c.fillStyle = L; c.fillRect(0, Y(66) - 3, W, 6);
      // flower barrel and planter
      box(c, X(80.6), Y(58), X(7), Y(10), "#A0703F", 8, 5); pflanze(c, X(84), Y(58), 1.1);
      box(c, X(0), Y(72), X(12), Y(9), "#A0703F", 4, 5); pflanze(c, X(6), Y(72), 1);
    }
  };
  var LICHTER = [[10, 16.4], [17, 19.6], [24, 21.4], [31, 20.6], [38, 17.6], [44, 13.4], [56, 13.4], [62, 17.6], [69, 20.6], [76, 21.4], [83, 19.6], [90, 16.4]];

  /* lamps in the paintings, [x %, y %, strength] (only lit in the evening and at night) */
  var LAMPEN = {
    museum: [[36, 11], [73.4, 16], [18, 13.6, 0.7], [90.6, 12.4, 0.7], [34.6, 29.6, 0.5], [73, 24.6, 0.5]],
    bibliothek: [[30, 9.6], [70.6, 9.6], [38.6, 34], [61.4, 34], [7.6, 38.4, 0.8], [50, 30.4, 0.5], [52.6, 40.8, 0.6]],
    atelier: [[39, 9], [68.6, 12.6], [6.6, 38.4, 0.8]],
    werkstatt: [[25.6, 9], [64, 14.4], [83, 14], [50.6, 22.4, 0.5], [14.4, 13.4, 0.5], [44, 10, 0.35], [49, 10.6, 0.35], [53.6, 8, 0.35], [57, 7, 0.35], [66.4, 1.8, 0.35], [70, 2.8, 0.35], [74, 1, 0.35]],
    festplatz: [[19.6, 10.6, 0.5], [22, 8.4, 0.5], [25, 6.4, 0.5], [28.4, 1.6, 0.5], [37, 9.4, 0.5], [41, 10.6, 0.5], [45.8, 10, 0.5], [48.6, 7.8, 0.5], [51.2, 5.6, 0.5], [54, 3.4, 0.5], [57.2, 1.2, 0.5],
      [96.4, 9.6], [93, 31.4, 0.8], [68.4, 34.6, 0.6], [76.4, 38.4, 0.6], [13.8, 31.6, 0.45], [16.8, 31.6, 0.45], [19.6, 31.6, 0.45]],
    cafe: [[40, 22], [72, 52, 0.7], [85, 30]],
    promenade: [[58, 30], [82, 30, 0.7]],
    theater: [[3, 6], [9, 7], [16, 9], [24, 10], [40, 4], [58, 2], [76, 4]],
    zimmer: [[88, 26], [10, 2, 0.6], [30, 2, 0.6], [44, 4, 0.6]]
  };

  var cache = {};
  function bild(id) {
    if (cache[id]) return cache[id];
    if (!RAEUME[id]) return "";
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    c.lineJoin = "round"; c.lineCap = "round";
    try { RAEUME[id](c); } catch (e) { /* draw what we have */ }
    var url = "";
    try { url = cv.toDataURL("image/jpeg", 0.88); } catch (e) { url = ""; }
    cache[id] = url;
    return url;
  }
  function foto(id) { return "../images/spiel/cn/ort-" + id + ".webp"; }
  N.raeume = { foto: foto, bild: bild, lampen: LAMPEN, gemalt: RAEUME, beiNeu: function (f) { wartende.push(f); } };
})();
