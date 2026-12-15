// Hình đồ trong nhà nhìn từ trên xuống, xéo 3/4 (bản thử: phòng khách). Dùng ở js/gfx/inside-scene.js.
//   Cách vẽ: mỗi món là vài khối hộp. Khối có chỗ đứng trên sàn (x, y, rộng w, sâu d) và cao h:
//     mặt trên lùi lên h điểm (x, y − h, w, d), mặt trước đứng (x, y + d − h, w, h). Đáy món = y + d (để xếp trước sau).
//   Màu mỗi khối có 5 tông như nhân vật: lóe, sáng ngả vàng ấm, giữa, tối ngả tím lạnh, viền (viền theo màu, không viền đen).
//   draw(g, id, L, x, y, w, d, o): x, y = góc trên trái ô sàn (điểm), w, d = cỡ theo điểm; o = { r: 'up' | 'down', t, on }
//   Món treo tường: x = mép trái trên tường, y = mép trên tường (wallTop), d = chiều cao tường.
//   Sofa có hai phần: base (nệm ngồi) và over (lưng ghế khi quay lên) để vẽ người ngồi xen giữa.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- Màu: 5 tông ----------
  const ramps = {};
  function mix(hex, to, k) {
    const a = parseInt(hex.slice(1), 16), r = (a >> 16) & 255, g = (a >> 8) & 255, b = a & 255;
    const c = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + [c(r + (to[0] - r) * k), c(g + (to[1] - g) * k), c(b + (to[2] - b) * k)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function ramp(c) {
    return ramps[c] || (ramps[c] = {
      hi: mix(c, [255, 246, 220], 0.45), lt: mix(c, [255, 236, 190], 0.2), c,
      dk: mix(c, [52, 36, 74], 0.3), ln: mix(c, [34, 22, 46], 0.58),
    });
  }

  // Bóng đổ dưới chân món: ánh sáng từ trên trái nên bóng ngả xuống dưới và sang phải
  function shadow(g, x, y, w, h) {
    g.fillStyle = 'rgba(30, 18, 40, 0.26)'; g.fillRect(x, y, w + 1, 1);
    g.fillStyle = 'rgba(30, 18, 40, 0.12)'; g.fillRect(x + 1, y + 1, w + 1, 1);
    if (h > 2) { g.fillStyle = 'rgba(30, 18, 40, 0.14)'; g.fillRect(x + w + 1, y - h + 3, 1, h - 2); }
  }
  // Vân gỗ: vệt ngang ngắn tông tối / sáng
  function grain(g, x, y, w, h, c, seed) {
    const a = mix(c, [52, 36, 74], 0.17), b = mix(c, [255, 236, 190], 0.12);
    for (let j = 1; j < h - 1; j += 2) for (let i = Math.floor(hash(seed + j) * 4); i < w;) {
      const n = hash(seed * 13 + j * 7 + i * 3), len = 3 + Math.floor(n * 8);
      if (n > 0.4) R(g, x + i, y + j, Math.min(len, w - i), 1, n > 0.86 ? b : a);
      i += len + 1 + Math.floor(hash(n * 97 + j) * 5);
    }
  }
  // Vải: chấm lấm tấm
  function fabric(g, x, y, w, h, c, seed) {
    const a = mix(c, [52, 36, 74], 0.12), b = mix(c, [255, 246, 220], 0.12);
    for (let j = 0; j < h; j++) for (let i = (j * 3 + seed) % 4; i < w; i += 4) if (hash(seed + i * 5 + j * 11) > 0.5) R(g, x + i, y + j, 1, 1, (i + j) % 3 ? a : b);
  }
  // Khối hộp có viền theo màu (góc bo 1 điểm), bóng đổ dưới chân. c: màu mặt trên; front: màu mặt trước (mặc định tông tối)
  //   opt: true = không bóng (đồ đặt trên món khác); { flat, grain: số (vân gỗ), soft (vải) }
  //   Mặt trên: mép trên lóe, mép trái và mép trước sáng (bắt sáng). Mặt trước: hàng dưới cùng tối (sát sàn), cột trái sáng hơn.
  function box(g, x, y, w, d, h, c, front, opt) {
    const o = opt === true ? { flat: true } : opt || {};
    const k = ramp(c), f = front ? ramp(front) : null;
    const fc = f ? f.c : k.dk, flo = mix(fc, [34, 22, 46], 0.3), fhi = mix(fc, [255, 236, 190], 0.14);
    if (!o.flat) shadow(g, x, y + d, w, h);
    const top = y - h, bot = y + d;
    R(g, x - 1, top, w + 2, d + h, k.ln); R(g, x, top - 1, w, d + h + 2, k.ln);
    R(g, x, top, w, d, k.c);
    if (o.grain) grain(g, x, top, w, d, c, o.grain);
    if (o.soft) fabric(g, x, top, w, d, c, o.soft);
    R(g, x, top, w, 1, k.hi);
    if (d > 2) { R(g, x, top + 1, 1, d - 1, k.lt); R(g, x + 1, top + d - 1, w - 1, 1, k.lt); }
    if (h > 0) {
      R(g, x, bot - h, w, h, fc);
      if (o.grain && h > 3) grain(g, x, bot - h + 1, w, h - 2, fc, o.grain + 7);
      if (o.soft && h > 2) fabric(g, x, bot - h, w, h, fc, o.soft + 3);
      if (h > 2) { R(g, x, bot - h, w, 1, mix(fc, [34, 22, 46], 0.12)); if (w > 3) R(g, x, bot - h + 1, 1, h - 2, fhi); }
      if (h > 1) R(g, x, bot - 1, w, 1, flo);
    }
  }
  // Mặt nệm nhìn từ trên (không cao): bo góc, lóe trên trái, tối dưới phải
  function cushion(g, x, y, w, h, c, tuft) {
    const k = ramp(c);
    R(g, x + 1, y, w - 2, h, k.dk); R(g, x, y + 1, w, h - 2, k.dk);
    R(g, x + 1, y + 1, w - 2, h - 2, k.c);
    R(g, x + 2, y + 1, w - 4, 1, k.hi); R(g, x + 1, y + 2, 1, h - 4, k.lt);
    R(g, x + 2, y + h - 2, w - 3, 1, mix(c, [52, 36, 74], 0.16));
    if (tuft && w > 6 && h > 5) R(g, x + Math.floor(w / 2), y + Math.floor(h / 2), 1, 1, k.dk);
  }
  // Tay nắm nhỏ
  function knob(g, x, y, c) { R(g, x, y, 2, 1, c || '#d8dce4'); R(g, x, y + 1, 2, 1, mix(c || '#d8dce4', [34, 22, 46], 0.45)); }
  // Hình tròn điểm ảnh
  function disc(g, cx, cy, r, c) {
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.floor(Math.sqrt(r * r - dy * dy + 0.5));
      R(g, cx - w, cy + dy, w * 2 + 1, 1, c);
    }
  }
  // Đám lá: chấm tròn chồng nhau
  function leaves(g, cx, cy, w, h, c, seed) {
    const k = ramp(c);
    for (let i = 0; i < 9; i++) {
      const x = cx + (hash(seed + i) - 0.5) * w, y = cy + (hash(seed + i + 40) - 0.5) * h, r = 2 + Math.floor(hash(seed + i + 80) * 2);
      disc(g, Math.round(x), Math.round(y) + 1, r, k.ln);
    }
    for (let i = 0; i < 9; i++) {
      const x = cx + (hash(seed + i) - 0.5) * w, y = cy + (hash(seed + i + 40) - 0.5) * h, r = 2 + Math.floor(hash(seed + i + 80) * 2);
      disc(g, Math.round(x), Math.round(y), r, i % 3 ? k.c : k.dk);
      R(g, Math.round(x) - 1, Math.round(y) - r + 1, 2, 1, k.hi);
    }
  }
  const glass = (g, x, y, w, h, a) => { g.fillStyle = 'rgba(190, 230, 245, ' + (a || 0.45) + ')'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255, 255, 255, 0.55)'; for (let i = 0; i < Math.min(w, h); i++) if (i % 5 < 2) g.fillRect(x + i + 1, y + h - 1 - i, 1, 1); };

  // ---------- Sàn (phủ cả phòng) ----------
  function floor(g, L, x0, y0, W, H) {
    if (L === 0) {                                                         // gạch bông cũ, bể góc
      R(g, x0, y0, W, H, '#a89878');
      for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
        const n = x * 7 + y * 13, X = x0 + x, Y = y0 + y;
        R(g, X, Y, 15, 15, '#d2c4a4');
        R(g, X + 6, Y + 2, 3, 11, '#8a5a4a'); R(g, X + 2, Y + 6, 11, 3, '#8a5a4a'); R(g, X + 7, Y + 7, 1, 1, '#e8d8b0');
        R(g, X, Y, 3, 3, '#4a6a6a'); R(g, X + 12, Y, 3, 3, '#4a6a6a'); R(g, X, Y + 12, 3, 3, '#4a6a6a'); R(g, X + 12, Y + 12, 3, 3, '#4a6a6a');
        R(g, X, Y, 15, 1, '#e2d6ba');
        if (hash(n) > 0.8) { R(g, X + 9, Y + 9, 6, 6, '#9a8a6a'); R(g, X + 10, Y + 10, 4, 4, '#8a7a5c'); }
        if (hash(n + 3) > 0.85) R(g, X + 2, Y + 10, 5, 1, '#7a6a50');
      }
    } else if (L === 1) {                                                  // gạch men
      R(g, x0, y0, W, H, '#c9c6bd');
      for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
        R(g, x0 + x, y0 + y, 15, 15, '#e8e6e0'); R(g, x0 + x, y0 + y, 15, 1, '#f6f5f1'); R(g, x0 + x, y0 + y, 1, 15, '#f2f0ea');
        if (hash(x + y * 3) > 0.7) R(g, x0 + x + 9, y0 + y + 4, 3, 1, '#ffffff');
      }
    } else if (L === 2 || L === 3) {                                       // ván gỗ
      const base = L === 2 ? '#d0aa7e' : '#9a5c34', k = ramp(base), ph = L === 2 ? 4 : 5;
      R(g, x0, y0, W, H, k.dk);
      for (let y = 0, row = 0; y < H; y += ph, row++) {
        const off = (row * 13) % 32;
        for (let x = -off; x < W; x += 32) {
          const n = row * 31 + x, c = hash(n) > 0.66 ? k.lt : hash(n) < 0.25 ? mix(base, [60, 40, 70], 0.12) : base;
          const xa = Math.max(0, x), xb = Math.min(W, x + 31);
          R(g, x0 + xa, y0 + y, xb - xa, ph - 1, c);
          if (L === 3 && xb - xa > 10) R(g, x0 + xa + 3 + Math.floor(hash(n + 5) * 12), y0 + y + 1, 6, 1, k.dk);
        }
      }
    } else {                                                               // đá cẩm thạch
      R(g, x0, y0, W, H, '#d6d0c8');
      for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) {
        R(g, x0 + x, y0 + y, 31, 31, '#efebe5'); R(g, x0 + x, y0 + y, 31, 1, '#ffffff');
        let vx = x + Math.floor(hash(x + y) * 20), vy = y;
        for (let i = 0; i < 30; i++) {
          vx += hash(i + x * 3 + y) > 0.5 ? 1 : 0; vy += 1;
          if (vx - x < 31 && vy - y < 31) R(g, x0 + vx, y0 + vy, 1, 1, i % 4 ? '#c9c2b8' : '#b8b0a6');
        }
      }
    }
  }

  // ---------- Thảm ----------
  function rug(g, L, x, y, w, d) {
    x += 2; y += 2; w -= 4; d -= 4;
    if (L === 1) {                                                         // thảm nhựa ô caro
      R(g, x, y, w, d, '#e8d070');
      for (let i = 0; i < w; i += 6) R(g, x + i, y, 2, d, '#d0473a');
      for (let j = 0; j < d; j += 6) R(g, x, y + j, w, 2, 'rgba(58, 118, 184, 0.8)');
      R(g, x, y, w, 1, '#b89a40'); R(g, x, y + d - 1, w, 1, '#b89a40');
    } else if (L === 2) {                                                  // thảm lông
      R(g, x, y, w, d, '#e9e4dc');
      for (let i = 0; i < w * d / 6; i++) R(g, x + Math.floor(hash(i) * w), y + Math.floor(hash(i + 99) * d), 1, 1, i % 2 ? '#d6d0c6' : '#f6f4ef');
      for (let i = 0; i < w; i += 2) { R(g, x + i, y - 1, 1, 1, '#e9e4dc'); R(g, x + i + 1, y + d, 1, 1, '#d6d0c6'); }
    } else if (L === 3) {                                                  // thảm len hoa văn
      R(g, x, y, w, d, '#3e5f70'); R(g, x + 2, y + 2, w - 4, d - 4, '#5a7a8a');
      for (let i = 4; i < w - 4; i += 4) { R(g, x + i, y + 1, 2, 1, '#e8dcc0'); R(g, x + i, y + d - 2, 2, 1, '#e8dcc0'); }
      for (let j = 6; j < d - 6; j += 6) for (let i = 8; i < w - 8; i += 8) { R(g, x + i, y + j, 3, 1, '#e8dcc0'); R(g, x + i + 1, y + j - 1, 1, 3, '#e8dcc0'); }
    } else if (L >= 4) {                                                   // thảm Ba Tư
      R(g, x, y, w, d, '#e8c070'); R(g, x + 1, y + 1, w - 2, d - 2, '#9a2a2a'); R(g, x + 4, y + 3, w - 8, d - 6, '#e8c070'); R(g, x + 5, y + 4, w - 10, d - 8, '#7a1e24');
      for (let i = 6; i < w - 6; i += 3) R(g, x + i, y + 2, 1, 1, '#2a3a6a');
      const cx = x + Math.floor(w / 2), cy = y + Math.floor(d / 2);
      R(g, cx - 8, cy - 1, 17, 3, '#2a3a6a'); R(g, cx - 4, cy - 4, 9, 9, '#2a3a6a'); R(g, cx - 2, cy - 2, 5, 5, '#e8c070'); R(g, cx, cy, 1, 1, '#9a2a2a');
      for (let j = 0; j < d; j += 2) { R(g, x - 2, y + j, 2, 1, '#f4ead4'); R(g, x + w, y + j, 2, 1, '#f4ead4'); }
    }
  }

  // ---------- TV và kệ ----------
  // vệt lóe chéo trên mặt kính
  function glare(g, x, y, w, h, a) {
    g.fillStyle = 'rgba(255, 255, 255, ' + (a || 0.08) + ')';
    for (let i = 0; i < h; i++) { const xx = x + Math.floor(w * 0.62) - i; if (xx >= x && xx + 3 <= x + w) g.fillRect(xx, y + i, 3, 1); const x2 = xx + 5; if (x2 >= x && x2 < x + w) g.fillRect(x2, y + i, 1, 1); }
  }
  function screen(g, x, y, w, h, on, t) {
    if (!on) { R(g, x, y, w, h, '#1a1f2c'); R(g, x, y, w, Math.floor(h / 2), '#20283a'); glare(g, x, y, w, h); return; }
    for (let i = 0; i < w; i += 4) R(g, x + i, y, Math.min(2, w - i), h, '#3f8f4a');                 // sân cỏ sọc
    for (let i = 2; i < w; i += 4) R(g, x + i, y, Math.min(2, w - i), h, '#48994f');
    const sky = Math.max(1, Math.floor(h / 3));
    R(g, x, y, w, sky, '#6fb7e6'); for (let i = 0; i < w; i += 3) R(g, x + i, y + sky - 1, 2, 1, hash(i) > 0.5 ? '#e8d0b0' : '#c95a4a');   // khán đài
    R(g, x, y + sky, w, 1, '#e8e4d8');
    R(g, x + Math.floor(w / 2), y + sky + 1, 1, h - sky - 1, '#cfe8cf');
    const bx = x + 2 + Math.floor(((t * 7) % (w - 4) + (w - 4)) % (w - 4)), by = y + Math.floor(h / 2) + Math.round(Math.sin(t * 3) * (h / 5));
    R(g, bx, by, 1, 1, '#ffffff');
    R(g, x + 2 + Math.floor((t * 5) % (w - 6)), y + h - 3, 1, 2, '#e5534b'); R(g, x + 3 + Math.floor((t * 4 + 9) % (w - 6)), y + h - 4, 1, 2, '#3a76b8');
    if (w > 10) { R(g, x + 1, y + 1, 6, 2, '#14161c'); R(g, x + 2, y + 1, 1, 1, '#ffffff'); R(g, x + 5, y + 1, 1, 1, '#e8c040'); }   // tỉ số
  }
  function tv(g, L, x, y, w, d, o) {
    const on = o.on, t = o.t || 0;
    if (L === 0) {
      const wd = '#9a7048', kw = ramp(wd);
      box(g, x + 3, y + 6, w - 6, 8, 9, wd, null, { grain: 3 });
      R(g, x + 5, y + 9, w - 10, 1, kw.ln); knob(g, x + Math.floor(w / 2) - 1, y + 10, '#c9a060');
      R(g, x + 4, y + 14, 2, 2, kw.ln); R(g, x + w - 6, y + 14, 2, 2, kw.ln);
      box(g, x + 7, y - 6, 18, 9, 13, '#cfc6b0', '#bdb39a', true);                         // TV đít bự
      R(g, x + 9, y - 18, 14, 2, '#f4f1ea'); for (let i = 0; i < 14; i += 2) R(g, x + 9 + i, y - 16, 1, 1, '#f4f1ea');   // khăn ren
      R(g, x + 8, y - 8, 13, 10, '#5a5446'); R(g, x + 8, y - 8, 13, 1, '#3a3630');
      screen(g, x + 9, y - 7, 11, 8, on, t);
      R(g, x + 22, y - 8, 2, 2, '#5b5866'); R(g, x + 22, y - 8, 1, 1, '#8a8f99'); R(g, x + 22, y - 4, 2, 2, '#5b5866'); R(g, x + 22, y - 4, 1, 1, '#8a8f99');
      for (let j = 0; j < 3; j++) R(g, x + 22, y - 1 + j, 2, 1, j % 2 ? '#9a9280' : '#6d6656');
      for (let k = 0; k < 7; k++) { R(g, x + 19 - Math.floor(k / 2), y - 20 - k, 1, 1, '#5b5866'); R(g, x + 21 + Math.floor(k / 1.5), y - 20 - k, 1, 1, '#5b5866'); }   // ăng-ten râu
      R(g, x + 15, y - 28, 2, 2, '#8a8f99'); R(g, x + 25, y - 28, 2, 2, '#8a8f99');
      return;
    }
    const cab = L === 1 ? '#7a5236' : L === 2 ? '#c9a27a' : '#3a3e48', kc = ramp(cab);
    box(g, x + 1, y + 6, w - 2, 9, 8, cab, null, { grain: 11 + L });
    const n = L === 1 ? 2 : 3, fy = y + 7;
    for (let i = 1; i < n; i++) R(g, x + 1 + Math.round(i * (w - 2) / n), fy + 1, 1, 6, kc.ln);
    for (let i = 0; i < n; i++) knob(g, x + Math.round((i + 0.5) * (w - 2) / n), fy + 3, L === 3 ? '#8a8f99' : '#e8c060');
    R(g, x + 3, y + 15, 2, 1, kc.ln); R(g, x + w - 5, y + 15, 2, 1, kc.ln);
    if (L === 3) { g.fillStyle = 'rgba(120, 200, 255, 0.55)'; g.fillRect(x + 2, y + 15, w - 4, 1); g.fillStyle = 'rgba(120, 200, 255, 0.18)'; g.fillRect(x + 1, y + 16, w - 2, 2); }
    const sw = L === 1 ? w - 18 : L === 2 ? w - 10 : w - 8, sh = L === 1 ? 13 : L === 2 ? 17 : 21, sx = x + Math.floor((w - sw) / 2), sy = y + 4 - sh;
    if (L === 1) { R(g, sx + 2, y + 2, 4, 2, '#2b2b33'); R(g, sx + sw - 6, y + 2, 4, 2, '#2b2b33'); }
    else { R(g, sx + Math.floor(sw / 2) - 5, y + 2, 11, 2, '#23252c'); R(g, sx + Math.floor(sw / 2) - 5, y + 2, 11, 1, '#4a4e5a'); }
    R(g, sx - 1, sy - 1, sw + 2, sh + 2, '#101218'); R(g, sx, sy, sw, sh, '#2b2f3a'); R(g, sx, sy, sw, 1, '#4a4e5a'); R(g, sx, sy, 1, sh, '#3a3e4a');
    screen(g, sx + 1, sy + 1, sw - 2, sh - 2, on, t);
    R(g, sx + Math.floor(sw / 2), sy + sh, 1, 1, on ? '#5cff7a' : '#e5534b');
    if (L === 1) {                                                       // chậu cây nhỏ, đầu thu
      R(g, x + 3, y - 1, 4, 4, '#c86a3a'); R(g, x + 3, y - 1, 4, 1, '#e08a5a'); leaves(g, x + 5, y - 4, 5, 3, '#5aa84a', 31);
      R(g, x + w - 8, y, 6, 3, '#2b2b33'); R(g, x + w - 8, y, 6, 1, '#4a4e5a'); R(g, x + w - 4, y + 1, 1, 1, '#5cff7a');
    }
    if (L === 3) { R(g, sx + 4, y + 5, sw - 8, 2, '#23252c'); R(g, sx + 4, y + 5, sw - 8, 1, '#4a4e5a'); for (let i = sx + 6; i < sx + sw - 6; i += 3) R(g, i, y + 6, 1, 1, '#3a3e48'); }
  }

  // ---------- Tủ trưng bày ----------
  const BOOK = ['#d0473a', '#3a76b8', '#e8c040', '#4f9e6a', '#e8e0d0', '#8a5ab8', '#c86a3a'];
  function books(g, x, y, w, seed) {                                     // y = mặt kệ
    for (let i = 0; i < w - 1;) {
      const n = hash(seed + i * 3), bw = n > 0.8 ? 3 : 2, bh = 4 + Math.floor(n * 3), c = BOOK[Math.floor(hash(seed + i) * 7)];
      if (n < 0.14 && i < w - 5) { R(g, x + i, y - 2, 4, 2, c); R(g, x + i, y - 3, 4, 1, BOOK[(i + 2) % 7]); i += 5; continue; }   // sách nằm
      R(g, x + i, y - bh, bw, bh, c); R(g, x + i, y - bh, bw, 1, mix(c, [255, 246, 220], 0.4)); R(g, x + i + bw - 1, y - bh + 1, 1, bh - 1, mix(c, [52, 36, 74], 0.3));
      i += bw + (hash(seed + i + 50) > 0.8 ? 2 : 0);
    }
  }
  function shelf(g, L, x, y, w, d) {
    const H = 30;
    if (L === 0) {
      box(g, x + 2, y + 4, w - 4, 8, H, '#9aa0aa');
      R(g, x + 4, y + 12 - H + 2, w - 8, H - 4, '#4a4f5a'); R(g, x + 4, y + 12 - H + 2, w - 8, 2, '#3a3e48');
      for (let k = 0; k < 3; k++) { R(g, x + 3, y + 12 - H + 9 + k * 8, w - 6, 1, '#c9ced6'); R(g, x + 3, y + 12 - H + 10 + k * 8, w - 6, 1, '#6a6e78'); for (let i = x + 5; i < x + w - 5; i += 4) R(g, i, y + 12 - H + 9 + k * 8, 1, 1, '#5b5866'); }
      R(g, x + 5, y + 12 - H + 3, 3, 1, '#dcdcdc'); R(g, x + 6, y + 12 - H + 4, 1, 2, '#dcdcdc'); R(g, x + 5, y + 12 - H + 5, 1, 1, '#dcdcdc');   // mạng nhện
      R(g, x + w - 12, y + 12 - H + 6, 6, 3, '#c8a070'); R(g, x + w - 12, y + 12 - H + 6, 6, 1, '#e0c090');        // thùng giấy cũ
      return;
    }
    if (L === 4) {                                                       // tủ rượu vang giữ nhiệt + bình gốm
      box(g, x + 1, y + 4, 22, 8, 34, '#26282e');
      R(g, x + 3, y + 12 - 34 + 2, 18, 30, '#14161c');
      for (let r = 0; r < 6; r++) { R(g, x + 3, y + 12 - 34 + 7 + r * 5, 18, 1, '#3a3e48'); for (let c = 0; c < 4; c++) { const bc = r % 2 ? '#6a1e2a' : '#3a5a2a'; disc(g, x + 5 + c * 4, y + 12 - 34 + 5 + r * 5, 1, bc); R(g, x + 5 + c * 4, y + 12 - 34 + 4 + r * 5, 1, 1, '#e8dcc0'); } }
      g.fillStyle = 'rgba(90, 160, 255, 0.22)'; g.fillRect(x + 3, y + 12 - 34 + 2, 18, 30); glare(g, x + 3, y + 12 - 34 + 2, 18, 30, 0.1);
      R(g, x + 20, y - 12, 1, 8, '#8a8f99'); R(g, x + 3, y + 12 - 34 + 2, 18, 1, '#7ad0ff');
      shelf(g, 3, x + 22, y, w - 22, d);
      return;
    }
    const wood = L === 1 ? '#a46b43' : L === 2 ? '#4a2e22' : '#5a2a1e', kw = ramp(wood);
    box(g, x + 2, y + 4, w - 4, 8, H, wood, null, { grain: 21 + L });
    const ix = x + 4, iy = y + 12 - H + 2, iw = w - 8, ih = H - 4;
    R(g, ix, iy, iw, ih, mix(wood, [34, 22, 46], 0.45)); R(g, ix, iy, iw, 2, mix(wood, [20, 12, 24], 0.6)); R(g, ix, iy, 1, ih, mix(wood, [20, 12, 24], 0.55));
    for (let k = 0; k < 3; k++) {
      const sy = iy + 8 + k * 8;
      R(g, ix, sy, iw, 1, kw.lt); R(g, ix, sy + 1, iw, 1, kw.ln);
      if (L === 1) {                                                     // sách, chậu cây, khung ảnh
        if (k === 1) { books(g, ix + 1, sy, iw - 8, 7); R(g, ix + iw - 6, sy - 3, 4, 3, '#c86a3a'); R(g, ix + iw - 6, sy - 3, 4, 1, '#e08a5a'); for (const [a, b2] of [[-1, -5], [1, -6], [3, -5], [0, -4], [2, -4]]) R(g, ix + iw - 5 + a, sy + b2, 2, 1, a % 2 ? '#6cc08b' : '#4f9e3a'); }
        else if (k === 2) { R(g, ix + 2, sy - 6, 6, 6, '#e8d8b0'); R(g, ix + 3, sy - 5, 4, 4, '#8fc3e6'); R(g, ix + 3, sy - 3, 4, 2, '#6cc08b'); books(g, ix + 10, sy, iw - 11, 19); }
        else books(g, ix + 1, sy, iw - 2, 3 + k);
      } else if (L === 2) {                                              // chai rượu, ly
        for (let i = 1; i < iw - 2; i += 4) {
          const bc = (i + k) % 3 ? '#3a5a2a' : '#6a1e2a';
          R(g, ix + i, sy - 6, 3, 6, bc); R(g, ix + i + 1, sy - 8, 1, 2, '#2a2a2a'); R(g, ix + i, sy - 4, 3, 2, '#e8dcc0'); R(g, ix + i, sy - 6, 1, 5, mix(bc, [255, 246, 220], 0.35));
        }
      } else {                                                           // bình gốm men lam
        for (let i = 2; i < iw - 4; i += 7) {
          R(g, ix + i, sy - 6, 5, 6, '#eef0f4'); R(g, ix + i + 1, sy - 7, 3, 1, '#eef0f4'); R(g, ix + i + 1, sy - 8, 3, 1, '#d8dce4');
          R(g, ix + i + 1, sy - 4, 3, 2, '#3a5aa8'); R(g, ix + i + 2, sy - 5, 1, 1, '#3a5aa8'); R(g, ix + i, sy - 6, 1, 5, '#ffffff'); R(g, ix + i + 4, sy - 5, 1, 5, '#c9ced6');
        }
      }
    }
    if (L >= 2) { g.fillStyle = 'rgba(200, 230, 245, 0.14)'; g.fillRect(ix, iy, iw, ih); glare(g, ix, iy, iw, ih, 0.12); R(g, ix + Math.floor(iw / 2), iy, 1, ih, kw.c); }
    if (L === 1) { R(g, x + 6, y - 25, 5, 4, '#e8e2d6'); R(g, x + 6, y - 25, 5, 1, '#ffffff'); for (const [a, b2] of [[-2, -3], [0, -4], [2, -3], [-1, -2], [3, -2], [1, -5]]) R(g, x + 8 + a, y - 25 + b2, 2, 1, a % 2 ? '#4f9e3a' : '#6cc08b'); }   // chậu cây trên nóc
    if (L >= 2) { R(g, x + 1, y + 12 - H - 2, w - 2, 2, kw.ln); R(g, x + 1, y + 12 - H - 2, w - 2, 1, kw.lt); }                      // phào nóc tủ
    if (L === 3) { R(g, x + 1, y + 12 - H - 4, w - 2, 2, '#d8b040'); R(g, x + 1, y + 12 - H - 4, w - 2, 1, '#f4dc80'); R(g, x + Math.floor(w / 2) - 3, y + 12 - H - 6, 7, 2, '#d8b040'); }
  }

  // ---------- Sofa ----------
  const SOFA = [
    { c: '#c9b28a', fr: '#6a3a22', lattice: true, pil: '#d0473a' },       // salon gỗ cũ
    { c: '#6d8fb0', pil: '#e8c040' },                                     // sofa nỉ
    { c: '#8a8f99', pil: '#e8a060' },                                     // nỉ góc chữ L
    { c: '#8a4a2a', shine: true, pil: '#e8dcc4' },                        // da thật
    { c: '#e8dcc4', shine: true, chrome: true, pil: '#8a6a4a' },          // da Ý chỉnh điện
  ];
  const cushRow = (g, x, y, w, h, c, n) => { for (let i = 0; i < n; i++) { const a = x + Math.round(i * w / n), b = x + Math.round((i + 1) * w / n); cushion(g, a, y, b - a, h, c, true); } };
  // phần dưới: nệm, tay vịn (và lưng ghế khi quay xuống)
  function sofaBase(g, L, x, y, w, d, r) {
    const S = SOFA[L], c = S.c, arm = S.fr || mix(c, [40, 30, 60], 0.12), Lsh = L === 2 || L === 4, soft = S.shine ? 0 : 5;
    const D2 = Lsh ? 32 : d, n = Math.max(2, Math.round((w - 8) / 16));
    if (r === 'down') {
      if (S.lattice) {
        box(g, x + 1, y + 1, w - 2, 4, 14, S.fr, null, { grain: 5 });
        for (let i = x + 4; i < x + w - 4; i += 4) { R(g, i, y - 5, 2, 8, ramp(S.fr).ln); R(g, i, y - 5, 1, 1, ramp(S.fr).lt); }
      } else { box(g, x, y + 1, w, 5, 14, c, null, { soft }); cushRow(g, x + 4, y - 7, w - 8, 12, c, n); }
      if (Lsh) { box(g, x + w - 28, y + 6, 24, d - 7, 6, c, null, { soft }); cushion(g, x + w - 27, y + 1 + Math.floor((d - 7) / 2) - 2, 22, Math.ceil((d - 7) / 2) + 1, c, true); }
      box(g, x + 4, y + 6, w - 8, D2 - 7, 6, c, null, { soft });
      if (!S.lattice) cushRow(g, x + 4, y + 1, w - 8, D2 - 8, c, n);
      else cushRow(g, x + 4, y + 1, w - 8, D2 - 8, c, n);
      R(g, x + 5, y - 2, 6, 7, ramp(S.pil).ln); cushion(g, x + 5, y - 2, 6, 7, S.pil); R(g, x + w - 11, y - 2, 6, 7, ramp(S.pil).ln); cushion(g, x + w - 11, y - 2, 6, 7, S.pil);   // gối ôm
      box(g, x, y + 4, 4, (Lsh ? d : D2) - 5, 9, arm, null, { grain: S.fr ? 9 : 0, soft: S.fr ? 0 : soft }); box(g, x + w - 4, y + 4, 4, (Lsh ? d : D2) - 5, 9, arm, null, { grain: S.fr ? 9 : 0, soft: S.fr ? 0 : soft });
      if (S.shine) { R(g, x + 6, y - 11, 6, 1, ramp(c).hi); R(g, x + 1, y - 4, 1, 4, ramp(arm).hi); R(g, x + w - 3, y - 4, 1, 4, ramp(arm).hi); }
    } else {
      const top = y + d - D2;
      if (Lsh) { box(g, x + w - 28, y + 1, 24, d - 7, 6, c, null, { soft }); cushion(g, x + w - 27, y - 5, 22, d - 8, c, true); }
      box(g, x + 4, top + 1, w - 8, D2 - 7, 6, c, null, { soft });
      cushRow(g, x + 4, top - 5, w - 8, D2 - 8, c, n);
      cushion(g, x + 5, y + d - 23, 6, 6, S.pil); cushion(g, x + w - (Lsh ? 33 : 11), y + d - 23, 6, 6, S.pil);   // gối ôm sát lưng ghế
      box(g, x, top + 1, 4, D2 - 4, 9, arm, null, { grain: S.fr ? 9 : 0, soft: S.fr ? 0 : soft }); box(g, x + w - 4, (Lsh ? y : top) + 1, 4, (Lsh ? d : D2) - 4, 9, arm, null, { grain: S.fr ? 9 : 0, soft: S.fr ? 0 : soft });
    }
    if (S.chrome) { R(g, x + 1, y + d - 1, 2, 1, '#e6ecf2'); R(g, x + w - 3, y + d - 1, 2, 1, '#e6ecf2'); }
    else if (!S.lattice) { R(g, x + 1, y + d - 1, 2, 1, '#3a2a22'); R(g, x + w - 3, y + d - 1, 2, 1, '#3a2a22'); }
  }
  // phần trên: lưng ghế khi quay lên (che người ngồi)
  function sofaOver(g, L, x, y, w, d, r) {
    if (r === 'down') return;
    const S = SOFA[L], c = S.c, k = ramp(c);
    if (S.lattice) {
      box(g, x + 1, y + d - 5, w - 2, 4, 13, S.fr, null, { grain: 5 });
      for (let i = x + 4; i < x + w - 4; i += 4) { R(g, i, y + d - 13, 2, 8, ramp(S.fr).ln); R(g, i, y + d - 13, 1, 1, ramp(S.fr).lt); }
      return;
    }
    box(g, x, y + d - 6, w, 5, 13, c, null, { soft: S.shine ? 0 : 5 });
    R(g, x + 1, y + d - 15, w - 2, 1, k.dk);                                // đường viền may
    const n = Math.max(2, Math.round((w - 8) / 16));
    for (let i = 1; i < n; i++) R(g, x + Math.round(i * w / n), y + d - 14, 1, 11, k.dk);
    if (S.shine) { R(g, x + 3, y + d - 19, 8, 1, k.hi); R(g, x + 3, y + d - 13, 1, 6, k.lt); for (let j = y + d - 11; j < y + d - 3; j += 4) for (let i = x + 4 + ((j - y) % 8 ? 4 : 0); i < x + w - 3; i += 8) R(g, i, j, 1, 1, k.ln); }
    R(g, x + 2, y + d - 1, 2, 1, ramp(c).ln); R(g, x + w - 4, y + d - 1, 2, 1, ramp(c).ln);
  }
  // chỗ người ngồi trên sofa (gốc chân nhân vật)
  function sofaSeat(L, x, y, w, d, r, k) {
    const Lsh = L === 2 || L === 4, D2 = Lsh ? 32 : d, cx = x + 4 + Math.round((w - 8) * (k == null ? 0.5 : k));
    return r === 'down' ? { x: cx, y: y + D2 - 3, dir: 'down' } : { x: cx, y: y + d - 6, dir: 'up' };
  }

  // ---------- Bàn trà ----------
  function teaSet(g, x, y, clay) {
    const pot = clay ? '#8a4a2a' : '#eef0f4', kp = ramp(pot);
    R(g, x - 1, y + 1, 18, 4, clay ? '#4a2a1a' : '#a0683a'); R(g, x - 1, y + 1, 18, 1, clay ? '#6a3a22' : '#c08850');   // khay
    R(g, x + 2, y - 3, 5, 4, kp.ln); R(g, x + 3, y - 3, 3, 3, pot); R(g, x + 3, y - 3, 1, 1, kp.hi); R(g, x + 3, y - 4, 2, 1, kp.dk); R(g, x + 7, y - 2, 2, 1, pot); R(g, x + 1, y - 2, 1, 2, kp.ln);
    for (let i = 0; i < 3; i++) { R(g, x + 10 + i * 3, y - 1, 2, 2, pot); R(g, x + 10 + i * 3, y - 1, 2, 1, '#c9a060'); }
  }
  function table(g, L, x, y, w, d) {
    if (L === 0) {                                                       // thùng gỗ đóng hàng
      box(g, x + 7, y + 4, 18, 10, 9, '#c49a5a', null, { grain: 2 });
      for (let i = 0; i < 3; i++) R(g, x + 7, y + 4 - 9 + 3 + i * 3, 18, 1, '#8a6a3a');
      R(g, x + 7, y + 6, 18, 1, '#8a6a3a'); R(g, x + 10, y + 7, 9, 1, '#5c3820'); R(g, x + 8, y + 9, 1, 1, '#5b5866'); R(g, x + 23, y + 9, 1, 1, '#5b5866');
      R(g, x + 11, y - 6, 4, 3, '#f4f1ea'); R(g, x + 11, y - 6, 4, 1, '#ffffff'); R(g, x + 17, y - 5, 3, 3, '#5aa0c8');   // ly, ấm nhựa
      return;
    }
    if (L === 1) {                                                       // bàn kính chân sắt
      for (const [lx, ly] of [[x + 5, y + 4], [x + w - 6, y + 4], [x + 5, y + 12], [x + w - 6, y + 12]]) R(g, lx, ly - 7, 1, 8, '#3a3e48');
      R(g, x + 4, y + 9, w - 8, 1, '#5a5e68'); R(g, x + 6, y + 10, w - 12, 1, 'rgba(30, 18, 40, 0.15)');
      g.fillStyle = 'rgba(150, 210, 230, 0.55)'; g.fillRect(x + 3, y - 4, w - 6, 10);
      R(g, x + 3, y - 4, w - 6, 1, '#e6f6fa'); R(g, x + 3, y + 6, w - 6, 1, '#8ab8c8'); R(g, x + 3, y - 3, 1, 9, '#c8e8f0'); glare(g, x + 3, y - 4, w - 6, 10, 0.25);
      R(g, x + 12, y - 2, 4, 3, '#e5534b'); R(g, x + 12, y - 2, 4, 1, '#f28b84');                      // ly nước
      R(g, x + 18, y - 1, 6, 3, '#e8e0d0'); R(g, x + 18, y - 1, 6, 1, '#ffffff');                     // báo
      return;
    }
    const top = L === 2 ? '#a0683a' : L === 3 ? '#9aa0a6' : '#6a2e1e', kt = ramp(top);
    box(g, x + 2, y + 3, w - 4, 11, 9, top, null, { grain: L === 3 ? 0 : 30 + L });
    R(g, x + 3, y + 13, 2, 2, kt.ln); R(g, x + w - 5, y + 13, 2, 2, kt.ln);
    if (L === 3) for (let i = 0; i < 22; i++) R(g, x + 3 + Math.floor(hash(i) * (w - 6)), y - 6 + Math.floor(hash(i + 7) * 10), 1 + (i % 4 === 0), 1, i % 2 ? '#7a8086' : '#c4c8cc');
    if (L === 4) { for (let i = x + 4; i < x + w - 4; i += 6) { R(g, i, y + 8, 3, 1, '#d8b040'); R(g, i + 1, y + 7, 1, 3, '#d8b040'); } R(g, x + 2, y + 5, w - 4, 1, '#d8b040'); }
    if (L >= 3) teaSet(g, x + Math.floor(w / 2) - 8, y - 2, L === 4);
    else { R(g, x + 7, y - 3, 8, 3, '#f4f1ea'); R(g, x + 8, y - 4, 2, 2, '#e8c040'); R(g, x + 10, y - 4, 2, 2, '#e5534b'); R(g, x + 12, y - 4, 2, 2, '#6cc08b'); R(g, x + w - 16, y - 3, 7, 4, '#3a76b8'); R(g, x + w - 16, y - 3, 7, 1, '#5bb8f0'); }   // đĩa trái cây, sách
    if (L === 4) { R(g, x + 6, y - 4, 2, 3, '#e8e2d6'); R(g, x + 6, y - 6, 1, 2, '#4f9e3a'); R(g, x + 7, y - 7, 2, 1, '#e8a0d0'); }   // lọ hoa
  }

  // ---------- Cây ----------
  function pot(g, x, y, w, h, c) {                                       // chậu: y = đáy
    const k = ramp(c);
    box(g, x, y - 5, w, 5, h, c);
    R(g, x - 1, y - 5 - h - 1, w + 2, 2, k.ln); R(g, x - 1, y - 5 - h - 1, w + 2, 1, k.hi);               // miệng chậu
    R(g, x + 1, y - 5 - h + 1, w - 2, 2, '#4a3426'); R(g, x + 2, y - 5 - h + 1, 2, 1, '#6a4a32');          // đất
  }
  function plant(g, L, x, y) {
    if (L === 4) {                                                       // bonsai
      box(g, x + 1, y + 9, 14, 5, 4, '#3a5a8a'); R(g, x + 1, y + 4, 14, 1, '#6a8ab8'); R(g, x + 2, y + 6, 12, 2, '#4a3426');
      R(g, x + 7, y - 3, 2, 9, '#6a4a2a'); R(g, x + 6, y + 1, 1, 4, '#8a6a4a'); R(g, x + 5, y - 6, 2, 4, '#6a4a2a'); R(g, x + 9, y - 1, 3, 2, '#6a4a2a'); R(g, x + 7, y + 4, 3, 1, '#8a6a4a');
      leaves(g, x + 4, y - 8, 7, 4, '#4f7a3a', 3); leaves(g, x + 12, y - 3, 6, 3, '#4f7a3a', 7); leaves(g, x + 9, y - 12, 7, 3, '#5a8a42', 11);
      R(g, x + 4, y + 5, 2, 1, '#8a8f99'); R(g, x + 11, y + 6, 1, 1, '#c9ced6');                         // sỏi
      return;
    }
    const c = L === 1 ? '#c86a3a' : L === 2 ? '#e8e2d6' : '#2e3440';
    pot(g, x + 4, y + 13, 8, 8, c);
    if (L === 1) {                                                       // trầu bà: dây rủ
      leaves(g, x + 8, y - 3, 13, 7, '#5aa84a', 1);
      for (const [lx, n] of [[x + 3, 6], [x + 13, 5]]) for (let j = 0; j < n; j++) { R(g, lx + (j % 2), y + j * 2, 2, 2, j % 2 ? '#4f9e3a' : '#6cc08b'); }
      R(g, x + 6, y - 6, 2, 1, '#e8e4a0');
    } else if (L === 2) {
      for (let i = 0; i < 4; i++) R(g, x + 5 + i * 2, y - 10 + (i % 2) * 3, 1, 10, '#3a6a2a');
      for (let i = 0; i < 8; i++) { const lx = x + 3 + Math.floor(hash(i + 2) * 10), ly = y - 13 + i * 2; R(g, lx, ly, 3, 2, '#2e7a3a'); R(g, lx, ly, 2, 1, '#6cc08b'); }
      R(g, x + 11, y - 8, 2, 8, '#7a9a3a'); R(g, x + 11, y - 8, 1, 8, '#c8d060'); R(g, x + 12, y - 6, 1, 1, '#3a6a2a'); R(g, x + 12, y - 3, 1, 1, '#3a6a2a');   // lưỡi hổ
    } else {                                                             // phát tài lớn
      for (const [tx, top] of [[6, 18], [9, 13], [4, 9]]) { R(g, x + tx, y - top, 2, top + 1, '#8a7a4a'); for (let j = y - top + 2; j < y; j += 3) R(g, x + tx, j, 2, 1, '#6a5a32'); R(g, x + tx, y - top, 1, top, '#a89a6a'); }
      leaves(g, x + 7, y - 22, 9, 5, '#3f8f3a', 5); leaves(g, x + 11, y - 16, 7, 4, '#4f9e3a', 9); leaves(g, x + 4, y - 12, 7, 4, '#3f8f3a', 13);
      R(g, x + 9, y + 1, 1, 1, '#d0473a'); R(g, x + 9, y + 2, 1, 2, '#e8c040');                          // nơ đỏ
    }
  }

  // ---------- Loa ----------
  function cone(g, cx, cy, r) { disc(g, cx, cy, r, '#14161c'); disc(g, cx, cy, Math.max(1, r - 1), '#3a3e48'); if (r > 2) R(g, cx - 1, cy - r + 1, 2, 1, '#5b5f6a'); R(g, cx, cy, 1, 1, '#8a8f99'); }
  function speaker(g, L, x, y, w, d, o) {
    const t = o.t || 0, beat = Math.floor(t * 4) % 2;
    if (L === 1) {                                                       // loa kéo
      box(g, x + 3, y + 6, 10, 6, 19, '#2b2b33');
      cone(g, x + 8, y + 3 - beat * 0, 3); R(g, x + 6, y - 5, 4, 2, '#3a3e48'); R(g, x + 5, y - 2, 6, 1, '#14161c');
      R(g, x + 5, y - 15, 6, 1, '#8a8f99'); R(g, x + 5, y - 15, 1, 3, '#8a8f99'); R(g, x + 10, y - 15, 1, 3, '#8a8f99');   // tay kéo
      R(g, x + 4, y + 11, 2, 2, '#14161c'); R(g, x + 10, y + 11, 2, 2, '#14161c'); R(g, x + 4, y + 11, 1, 1, '#5b5866'); R(g, x + 10, y + 11, 1, 1, '#5b5866');
      R(g, x + 4, y - 1, 8, 1, ['#e5534b', '#5bb8f0', '#6cc08b', '#e8c040'][Math.floor(t * 3) % 4]);
      R(g, x + 4, y + 8, 8, 1, ['#6cc08b', '#e8c040', '#e5534b', '#5bb8f0'][Math.floor(t * 3) % 4]);
      return;
    }
    if (L === 2) {                                                       // dàn karaoke
      box(g, x + 1, y + 6, w - 2, 8, 9, '#3a2a22', null, { grain: 7 });
      box(g, x + 1, y + 6, 8, 8, 17, '#2b2b33'); box(g, x + w - 9, y + 6, 8, 8, 17, '#2b2b33');
      cone(g, x + 5, y + 1, 2); cone(g, x + 5, y + 8, 2); cone(g, x + w - 5, y + 1, 2); cone(g, x + w - 5, y + 8, 2);
      R(g, x + 11, y - 2, 10, 4, '#14161c'); for (let i = 0; i < 4; i++) R(g, x + 12 + i * 2, y - 1, 1, 1 + ((i + beat) % 2), i % 2 ? '#e8c040' : '#6cc08b');
      R(g, x + 11, y + 4, 10, 1, '#5b5866'); knob(g, x + 12, y + 6, '#8a8f99'); knob(g, x + 18, y + 6, '#8a8f99');
      R(g, x + 22, y - 2, 1, 4, '#8a8f99'); R(g, x + 21, y - 5, 3, 3, '#3a3e48'); R(g, x + 21, y - 5, 1, 1, '#8a8f99');   // micro
      return;
    }
    box(g, x + 1, y + 7, 6, 6, 27, '#1e2026'); box(g, x + w - 7, y + 7, 6, 6, 27, '#1e2026');           // loa tháp
    for (const sx of [x + 4, x + w - 4]) { cone(g, sx, y - 10, 1); cone(g, sx, y - 2, 2); cone(g, sx, y + 6, 2); R(g, sx - 2, y - 14, 4, 1, '#c9a040'); }
    box(g, x + 11, y + 4, 10, 9, 9, '#2b2b33'); cone(g, x + 16, y + 9, 3);
    g.fillStyle = 'rgba(120, 200, 255, ' + (0.4 + beat * 0.2) + ')'; g.fillRect(x + 11, y + 12, 10, 1);
  }

  // ---------- Bể cá ----------
  function tank(g, L, x, y, w, d, o) {
    const t = o.t || 0, standH = L === 3 ? 10 : 8, th = L === 1 ? 10 : L === 2 ? 13 : 17;
    const stand = L === 3 ? '#2e3440' : '#8a5a3a';
    box(g, x + 2, y + 6, w - 4, 8, standH, stand, null, { grain: L === 3 ? 0 : 17 });
    knob(g, x + Math.floor(w / 2) - 4, y + 9, '#c9a060'); knob(g, x + Math.floor(w / 2) + 2, y + 9, '#c9a060');
    const tx = x + 3, tw = w - 6, ty = y + 14 - standH - th;
    R(g, tx - 1, ty - 1, tw + 2, th + 2, '#5a6a72');
    g.fillStyle = 'rgba(70, 150, 210, 0.75)'; g.fillRect(tx, ty, tw, th);
    g.fillStyle = 'rgba(40, 110, 170, 0.35)'; g.fillRect(tx, ty + Math.floor(th / 2), tw, Math.ceil(th / 2));
    g.fillStyle = 'rgba(170, 220, 245, 0.8)'; g.fillRect(tx, ty, tw, 2);
    R(g, tx, ty + th - 2, tw, 2, '#d8c49a'); for (let i = 0; i < tw; i += 2) R(g, tx + i, ty + th - 2 + (i % 4 ? 1 : 0), 1, 1, i % 3 ? '#b8a478' : '#efe0c0');   // sỏi
    if (L >= 2) for (let i = 2; i < tw - 2; i += 5) { const ph = 4 + Math.floor(hash(i) * (th - 6)), sway = Math.round(Math.sin(t * 1.5 + i) * 0.6); R(g, tx + i + sway, ty + th - 2 - ph, 1, ph, '#3f8f3a'); R(g, tx + i + 1, ty + th - 2 - Math.floor(ph / 2), 1, Math.floor(ph / 2), '#6cc08b'); }
    if (L === 3) { R(g, tx + 4, ty + th - 5, 5, 3, '#e5735b'); R(g, tx + 5, ty + th - 6, 2, 1, '#f2a08a'); R(g, tx + tw - 9, ty + th - 6, 4, 4, '#e8a0c0'); R(g, tx + Math.floor(tw / 2), ty + th - 5, 4, 3, '#8a8f99'); }
    const n = L === 1 ? 4 : L === 2 ? 6 : 7;
    for (let i = 0; i < n; i++) {
      const sp = 0.6 + hash(i) * 0.8, fx = tx + 1 + Math.floor(((t * sp * 6 + hash(i + 3) * tw) % (tw * 2)));
      const back = fx >= tx + tw - 1, xx = !back ? fx : tx + (tw * 2 - (fx - tx)) - 2, yy = ty + 3 + Math.floor(hash(i + 9) * (th - 7)) + Math.round(Math.sin(t + i) * 0.6);
      const big = L === 3 && i < 2, fc = ['#f28b3a', '#5bb8f0', '#e5534b', '#e8c040', '#c070e0', '#ffffff', '#6cc08b'][i % 7];
      const X = Math.max(tx, Math.min(tx + tw - 4, xx));
      R(g, X, yy, big ? 3 : 2, big ? 2 : 1, fc); R(g, back ? X + (big ? 3 : 2) : X - 1, yy, 1, 1, mix(fc, [52, 36, 74], 0.3));   // đuôi
    }
    if (L === 3 && (o.rong != null ? o.rong : !!(DTC.state && DTC.state.home && DTC.Pets && DTC.Pets.has('ca-rong')))) {   // cá rồng đỏ (Thú cưng, Bước 5C)
      const span = tw - 12, u = (t * 0.12) % 2, dirR = u < 1, fx = tx + 2 + Math.round((dirR ? u : 2 - u) * span), fy = ty + Math.floor(th / 2) - 2 + Math.round(Math.sin(t * 0.8));
      R(g, fx, fy, 9, 3, '#d84a3a'); R(g, fx + 1, fy, 7, 1, '#f8a080'); R(g, fx, fy + 2, 9, 1, '#8a2a22');
      for (let i = 2; i < 8; i += 2) R(g, fx + i, fy + 1, 1, 1, '#8a2a22');
      if (dirR) { R(g, fx - 2, fy, 2, 3, '#e8702a'); R(g, fx + 9, fy + 1, 1, 1, '#1a1418'); R(g, fx + 9, fy + 2, 1, 1, '#f8a080'); }
      else { R(g, fx + 9, fy, 2, 3, '#e8702a'); R(g, fx - 1, fy + 1, 1, 1, '#1a1418'); R(g, fx - 1, fy + 2, 1, 1, '#f8a080'); }
    }
    for (let k = 0; k < 2; k++) { const by = ty + th - 3 - Math.floor(((t * 5 + k * 3) % (th - 3))); R(g, tx + tw - 4 - k * 2, by, 1, 1, '#e6f6fa'); }   // bọt
    glare(g, tx, ty, tw, th, 0.12);
    R(g, tx - 1, ty - 3, tw + 2, 2, L === 3 ? '#2e3440' : '#5a6a72'); R(g, tx - 1, ty - 3, tw + 2, 1, L === 3 ? '#4a5260' : '#8a9aa2');   // nắp
    g.fillStyle = 'rgba(200, 240, 255, 0.5)'; g.fillRect(tx, ty - 1, tw, 1);
  }

  // ---------- Ghế massage ----------
  function massage(g, L, x, y, w, d, r) {
    if (L === 1) { box(g, x + 3, y + 5, 10, 7, 4, '#4a4f5a', null, { soft: 3 }); for (let i = 0; i < 4; i++) R(g, x + 4 + i * 2, y + 2, 1, 1, '#8a8f99'); R(g, x + 11, y + 6, 1, 1, '#5cff7a'); return; }
    const c = L === 2 ? '#5a3a2a' : '#e8e8ec', acc = L === 2 ? '#2b2226' : '#2b2f3a', k = ramp(c);
    if (r === 'down') {
      box(g, x + 7, y + 2, 18, 7, 20, c);
      for (let j = 0; j < 3; j++) R(g, x + 9, y - 14 + j * 5, 14, 1, k.dk);
      box(g, x + 10, y - 12, 12, 3, 6, acc, null, true); R(g, x + 11, y - 18, 10, 1, ramp(acc).hi);   // gối tựa đầu
      box(g, x + 7, y + 9, 18, 12, 7, c); cushion(g, x + 8, y + 3, 16, 10, c);
      box(g, x + 2, y + 6, 6, 16, 11, acc); box(g, x + 24, y + 6, 6, 16, 11, acc);
      R(g, x + 3, y - 4, 4, 1, ramp(acc).hi); R(g, x + 25, y - 4, 4, 1, ramp(acc).hi);
      box(g, x + 9, y + 23, 14, 8, 5, c); R(g, x + 11, y + 22, 4, 4, k.dk); R(g, x + 17, y + 22, 4, 4, k.dk);   // chỗ để chân
      if (L === 3) { g.fillStyle = 'rgba(120, 200, 255, 0.7)'; g.fillRect(x + 25, y - 4, 4, 2); R(g, x + 26, y - 3, 1, 1, '#ffffff'); }
    } else {
      box(g, x + 9, y + 1, 14, 8, 5, c);                                   // để chân ở phía sau
      box(g, x + 7, y + 9, 18, 12, 7, c); cushion(g, x + 8, y + 3, 16, 9, c);
      box(g, x + 2, y + 8, 6, 16, 11, acc); box(g, x + 24, y + 8, 6, 16, 11, acc);
      box(g, x + 7, y + 23, 18, 7, 20, c);
      box(g, x + 10, y + 5, 12, 4, 6, acc, null, true); R(g, x + 11, y - 1, 10, 1, ramp(acc).hi);    // gối tựa đầu
      for (let k2 = 0; k2 < 3; k2++) R(g, x + 9, y + 16 + k2 * 4, 14, 1, k.dk);   // đường may lưng ghế
      R(g, x + 15, y + 16, 1, 12, k.dk);
      if (L === 3) { g.fillStyle = 'rgba(120, 200, 255, 0.7)'; g.fillRect(x + 8, y + 27, 16, 1); }
    }
  }

  // ---------- Bàn thờ ông bà ----------
  function altar(g, L, x, y, w, d, o) {
    const t = o.t || 0, flick = Math.floor(t * 4) % 2;
    const wood = L === 0 ? '#6a3a22' : L === 1 ? '#8a4a2a' : L === 2 ? '#6a2418' : '#7a1e14', kw = ramp(wood);
    const H = L >= 2 ? 18 : 15;
    if (L === 3) {                                                       // hoành phi, câu đối trên tường
      R(g, x + 6, y - 40, w - 12, 8, '#3a120c'); R(g, x + 7, y - 39, w - 14, 6, '#5a1e14'); R(g, x + 7, y - 39, w - 14, 1, '#7a2e1e');
      for (let i = x + 12; i < x + w - 12; i += 6) { R(g, i, y - 37, 3, 2, '#e8c040'); R(g, i, y - 37, 1, 1, '#fff0a0'); }
      for (const cx of [x + 1, x + w - 5]) { R(g, cx, y - 36, 4, 26, '#3a120c'); R(g, cx + 1, y - 35, 2, 24, '#7a1e14'); for (let j = 0; j < 5; j++) R(g, cx + 1, y - 33 + j * 5, 2, 2, '#e8c040'); }
    }
    box(g, x + 2, y + 5, w - 4, 8, H, wood, null, { grain: 40 + L });
    const top = y + 13 - H, front = top + 8;
    if (L === 0) { R(g, x + 5, front + 4, 3, 1, kw.ln); R(g, x + w - 9, front + 7, 4, 1, kw.ln); R(g, x + 4, front + 2, w - 8, 1, kw.ln); knob(g, x + Math.floor(w / 2) - 1, front + 4, '#c9a060'); }
    if (L >= 1) {                                                        // khăn đỏ phủ bàn
      R(g, x + 4, front, w - 8, 7, '#b0302a'); R(g, x + 4, front, w - 8, 1, '#d04a3a'); R(g, x + 4, front + 7, w - 8, 1, '#e8c040');
      for (let i = x + 6; i < x + w - 6; i += 4) { R(g, i, front + 3, 2, 2, '#e8c040'); R(g, i, front + 3, 1, 1, '#fff0a0'); }
      for (let i = x + 5; i < x + w - 5; i += 2) R(g, i, front + 8, 1, 1, '#e8c040');                // tua rua
    }
    if (L >= 2) for (let i = x + 4; i < x + w - 4; i += 5) { R(g, i, front + 10, 3, 1, '#d8b040'); R(g, i + 1, front + 11, 1, 2, '#a88020'); }
    // trên mặt bàn: di ảnh, bát nhang, bình hoa, mâm trái cây, đèn
    const mid = x + Math.floor(w / 2);
    const photo = (px) => { R(g, px, top - 9, 7, 9, '#3a2a22'); R(g, px, top - 9, 7, 1, '#6a4a3a'); R(g, px + 1, top - 8, 5, 7, '#d8d0c0'); R(g, px + 2, top - 7, 3, 3, '#8a7a6a'); R(g, px + 2, top - 4, 3, 2, '#4a4a5a'); R(g, px + 3, top - 6, 1, 1, '#c8b8a0'); };
    photo(mid - 9); photo(mid + 2);
    R(g, mid - 2, top + 1, 5, 3, '#c9a040'); R(g, mid - 1, top + 1, 3, 1, '#e8c860'); R(g, mid - 2, top + 3, 5, 1, '#a07828');   // bát nhang
    for (let i = 0; i < 3; i++) { R(g, mid - 1 + i, top - 4, 1, 5, '#a04030'); if (flick || i === 1) R(g, mid - 1 + i, top - 5, 1, 1, '#ff7a3a'); }
    g.fillStyle = 'rgba(220, 220, 230, 0.45)'; g.fillRect(mid + Math.round(Math.sin(t * 1.3) * 1), top - 9 - Math.floor((t * 3) % 4), 1, 2);   // khói nhang
    g.fillStyle = 'rgba(220, 220, 230, 0.25)'; g.fillRect(mid + Math.round(Math.sin(t * 1.3 + 1) * 1.5), top - 13 - Math.floor((t * 3) % 4), 1, 2);
    R(g, x + 4, top, 3, 4, '#3a76b8'); R(g, x + 4, top, 1, 3, '#6aa0d8'); R(g, x + 3, top - 3, 5, 3, L === 0 ? '#c8a060' : '#f2b705'); R(g, x + 4, top - 4, 1, 1, '#e5534b'); R(g, x + 6, top - 4, 1, 1, '#4f9e3a');  // bình hoa
    if (L >= 1) { R(g, x + w - 11, top + 2, 8, 2, '#c9a040'); R(g, x + w - 10, top, 2, 2, '#e8c040'); R(g, x + w - 8, top - 1, 2, 2, '#4f9e3a'); R(g, x + w - 6, top, 2, 2, '#e5534b'); R(g, x + w - 9, top - 2, 2, 2, '#f28b3a'); }
    if (L >= 1) for (const lx of [x + 3, x + w - 5]) { R(g, lx, top - 6, 2, 6, '#c03030'); R(g, lx, top - 6, 1, 6, '#e05050'); R(g, lx, top - 7, 2, 1, flick ? '#ffd060' : '#ffb040'); }
  }

  // ---------- Thần Tài – Ông Địa ----------
  function shrine(g, L, x, y, w, d, o) {
    const t = o.t || 0;
    const body = L === 1 ? '#a0482a' : L === 2 ? '#9aa0a6' : '#8a1e14', H = L === 4 ? 20 : 15, kb = ramp(body);
    box(g, x + 1, y + 6, 14, 7, H, body, null, { grain: L === 2 ? 0 : 50 });
    const fy = y + 13 - H;
    R(g, x, fy - 4, 16, 3, kb.ln); R(g, x + 1, fy - 5, 14, 2, L >= 3 ? '#d8b040' : kb.lt); R(g, x + 3, fy - 7, 10, 2, kb.c); R(g, x + 3, fy - 7, 10, 1, kb.hi);   // mái
    R(g, x, fy - 3, 1, 2, L >= 3 ? '#d8b040' : kb.lt); R(g, x + 15, fy - 3, 1, 2, L >= 3 ? '#d8b040' : kb.lt);                    // đầu đao
    if (L === 4) { R(g, x - 1, fy - 6, 2, H + 4, '#d8b040'); R(g, x + 15, fy - 6, 2, H + 4, '#d8b040'); R(g, x + 6, fy - 10, 4, 3, '#d8b040'); R(g, x + 7, fy - 10, 1, 1, '#fff0a0'); }
    R(g, x + 3, fy + 4, 10, 8, kb.ln); R(g, x + 3, fy + 4, 10, 1, '#1a0a08');
    const gold = L >= 3;
    R(g, x + 4, fy + 6, 3, 6, gold ? '#e8c040' : '#c8a060'); R(g, x + 4, fy + 5, 3, 2, gold ? '#f4dc80' : '#e8c8a0'); R(g, x + 4, fy + 4, 3, 1, '#2b2226');   // Thần Tài
    R(g, x + 9, fy + 7, 3, 5, gold ? '#e8c040' : '#8a6a4a'); R(g, x + 9, fy + 6, 3, 2, gold ? '#f4dc80' : '#e8c8a0'); R(g, x + 10, fy + 8, 1, 1, '#e5534b'); // Ông Địa
    if (L >= 2) { g.fillStyle = 'rgba(255, 70, 50, ' + (0.35 + 0.15 * Math.sin(t * 3)) + ')'; g.fillRect(x + 3, fy + 4, 10, 8); }
    R(g, x + 6, y + 8, 4, 2, '#c9a040'); R(g, x + 6, y + 8, 4, 1, '#e8c860');
    R(g, x + 2, y + 9, 2, 2, '#e5534b'); R(g, x + 12, y + 9, 2, 2, '#e8c040');                          // trái cây cúng
  }

  // ---------- Đồng hồ (treo tường) ----------
  function clock(g, L, x, y, w, H, o) {
    const hr = o.hour == null ? 9 : o.hour, run = L >= 1;
    const hands = (cx, cy, r) => {
      const a1 = (run ? hr : 3.3) / 12 * Math.PI * 2, a2 = (run ? (hr % 1) : 0.62) * Math.PI * 2;
      for (let k = 1; k <= r - 2; k++) R(g, Math.round(cx + Math.sin(a1) * k * 0.7), Math.round(cy - Math.cos(a1) * k * 0.7), 1, 1, '#2b2226');
      for (let k = 1; k <= r - 1; k++) R(g, Math.round(cx + Math.sin(a2) * k), Math.round(cy - Math.cos(a2) * k), 1, 1, '#4a4a5a');
      R(g, cx, cy, 1, 1, '#c03030');
    };
    const cx = x + Math.floor(w / 2);
    if (L <= 1) {
      g.fillStyle = 'rgba(30, 18, 40, 0.15)'; g.fillRect(cx - 5, y + 19, 11, 1);
      disc(g, cx, y + 12, 6, L ? '#3a76b8' : '#8a7a6a'); disc(g, cx, y + 12, 5, L ? '#ffffff' : '#e8e2d0'); R(g, cx - 4, y + 9, 2, 1, '#ffffff');
      for (const [dx, dy] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) R(g, cx + dx, y + 12 + dy, 1, 1, '#8a8f99');
      hands(cx, y + 12, 5);
      if (!L) { R(g, cx + 1, y + 8, 1, 3, '#a89a80'); R(g, cx + 2, y + 11, 1, 2, '#a89a80'); }
      return;
    }
    if (L === 2) {                                                       // đồng hồ quả lắc treo tường
      g.fillStyle = 'rgba(30, 18, 40, 0.15)'; g.fillRect(cx + 6, y + 6, 1, 27);
      R(g, cx - 6, y + 4, 12, 28, '#3a1e14'); R(g, cx - 5, y + 5, 10, 26, '#6a3a22'); R(g, cx - 5, y + 5, 10, 1, '#9a6a42'); R(g, cx - 5, y + 5, 1, 26, '#8a5232');
      R(g, cx - 3, y + 2, 7, 2, '#3a1e14'); R(g, cx - 1, y + 1, 3, 1, '#6a3a22');
      disc(g, cx, y + 11, 4, '#f4ead4'); hands(cx, y + 11, 4);
      R(g, cx - 3, y + 17, 7, 12, '#2b1a14'); glass(g, cx - 3, y + 17, 7, 12, 0.2);
      const sw = Math.round(Math.sin((o.t || 0) * 3) * 2);
      R(g, cx, y + 17, 1, 8, '#c9a040'); R(g, cx - 1 + sw, y + 24, 3, 3, '#e8c040'); R(g, cx - 1 + sw, y + 24, 1, 1, '#fff0a0');
      return;
    }
    // đồng hồ cây gỗ: đứng từ sàn
    const top = y + 2, bot = y + H + 6;
    g.fillStyle = 'rgba(30, 18, 40, 0.2)'; g.fillRect(cx - 6, bot, 14, 2);
    R(g, cx - 6, top, 13, bot - top, '#2b1610'); R(g, cx - 5, top + 1, 11, bot - top - 2, '#5a2a1a'); R(g, cx - 5, top + 1, 11, 1, '#8a5a3a'); R(g, cx - 5, top + 1, 1, bot - top - 2, '#7a4028');
    grain(g, cx - 4, top + 2, 9, bot - top - 4, '#5a2a1a', 61);
    R(g, cx - 7, top - 2, 15, 3, '#2b1610'); R(g, cx - 4, top - 4, 9, 2, '#5a2a1a'); R(g, cx - 1, top - 6, 3, 2, '#d8b040');
    disc(g, cx, top + 8, 4, '#d8b040'); disc(g, cx, top + 8, 3, '#f4ead4'); hands(cx, top + 8, 3);
    R(g, cx - 3, top + 15, 7, bot - top - 22, '#1a0e0a'); glass(g, cx - 3, top + 15, 7, bot - top - 22, 0.18);
    const sw = Math.round(Math.sin((o.t || 0) * 2.5) * 2);
    R(g, cx, top + 15, 1, 12, '#c9a040'); R(g, cx - 1 + sw, top + 26, 3, 3, '#e8c040'); R(g, cx - 1 + sw, top + 26, 1, 1, '#fff0a0');
    R(g, cx - 6, bot - 3, 13, 1, '#d8b040');
  }

  // ---------- Đèn phòng khách (trên tường sau, sát trần) ----------
  function lamp(g, L, x, y, w, H, o) {
    const cx = x + Math.floor(w / 2), t = o.t || 0;
    if (L === 0) {                                                       // bóng tuýp
      R(g, x + 3, y + 6, w - 6, 3, '#c9ced6'); R(g, x + 3, y + 8, w - 6, 1, '#9aa0aa'); R(g, x + 4, y + 5, w - 8, 2, '#f4f8ff');
      R(g, x + 3, y + 5, 1, 3, '#8a8f99'); R(g, x + w - 4, y + 5, 1, 3, '#8a8f99');
      if (Math.floor(t * 7) % 23 === 0) R(g, x + 4, y + 5, w - 8, 2, '#bfc6d0');       // chập chờn
      R(g, x + 8, y + 10, 1, 1, '#2b2226');                                              // con muỗi
      return;
    }
    if (L === 1) { R(g, cx - 9, y - 1, 18, 3, '#c9c6bd'); R(g, cx - 9, y + 1, 18, 1, '#a8a49a'); R(g, cx - 8, y + 2, 16, 2, '#fffbea'); R(g, cx - 6, y + 4, 12, 1, '#f4ead4'); R(g, cx - 5, y + 2, 3, 1, '#ffffff'); return; }
    if (L === 2) { for (let i = 0; i < 3; i++) { const sx = x + 4 + i * Math.floor((w - 8) / 2.5); R(g, sx, y, 5, 2, '#9aa0aa'); R(g, sx + 1, y + 1, 3, 1, '#fffbe0'); g.fillStyle = 'rgba(255, 250, 220, 0.25)'; g.fillRect(sx, y + 2, 5, 2); } return; }
    const tiers = L === 3 ? 2 : 3, gold = '#d8b040';
    R(g, cx, y - 2, 1, 4, gold);
    for (let k = 0; k < tiers; k++) {
      const ww = (L === 3 ? 20 : 30) - k * 7, yy = y + 3 + k * 6;
      R(g, cx - Math.floor(ww / 2), yy, ww, 1, gold); R(g, cx - Math.floor(ww / 2), yy, Math.floor(ww / 3), 1, '#f4dc80');
      for (let i = 0; i <= ww; i += 3) {
        const dx = cx - Math.floor(ww / 2) + i, len = 2 + ((i + k) % 2);
        R(g, dx, yy + 1, 1, len, (i + Math.floor(t * 2)) % 6 === 0 ? '#ffffff' : '#bfe6f4'); R(g, dx, yy + 1 + len, 1, 1, '#e6f6fa');
      }
      R(g, cx - Math.floor(ww / 2) - 1, yy - 2, 2, 2, '#fff4c0'); R(g, cx + Math.floor(ww / 2), yy - 2, 2, 2, '#fff4c0');
    }
    R(g, cx - 1, y + 3 + tiers * 6, 3, 3, gold); R(g, cx, y + 6 + tiers * 6, 1, 1, '#bfe6f4');
  }

  // ---------- Danh sách ----------
  // h: món cao bao nhiêu điểm trên mặt sàn (để bấm trúng)
  const ART = {
    'pk-tv':      { draw: tv, h: [20, 22, 26, 30] },
    'pk-tu':      { draw: shelf, h: [32, 32, 32, 34, 36] },
    'pk-ghe':     { draw: (g, L, x, y, w, d, o) => { sofaBase(g, L, x, y, w, d, o.r); sofaOver(g, L, x, y, w, d, o.r); }, h: [14, 14, 14, 14, 14],
                    base: (g, L, x, y, w, d, o) => sofaBase(g, L, x, y, w, d, o.r), over: (g, L, x, y, w, d, o) => sofaOver(g, L, x, y, w, d, o.r), seat: (L, x, y, w, d, o) => sofaSeat(L, x, y, w, d, o.r, o.k) },
    'pk-ban':     { draw: table, h: [10, 10, 12, 14, 14] },
    'pk-cay':     { draw: (g, L, x, y) => plant(g, L, x, y), h: [0, 14, 18, 26, 18] },
    'pk-loa':     { draw: speaker, h: [0, 20, 18, 28] },
    'pk-ca':      { draw: tank, h: [0, 20, 22, 28] },
    'pk-massage': { draw: (g, L, x, y, w, d, o) => massage(g, L, x, y, w, d, o.r), h: [0, 5, 20, 20] },
    'tho-ongba':  { draw: altar, h: [26, 26, 30, 40] },
    'tho-thantai': { draw: shrine, h: [0, 22, 22, 22, 28] },
    'pk-tham':    { draw: (g, L, x, y, w, d) => rug(g, L, x, y, w, d), h: [0, 0, 0, 0, 0] },
    'pk-den':     { draw: lamp, wall: true },
    'pk-dongho':  { draw: clock, wall: true },
  };

  DTC.InsideArt = {
    ART, R, hash, mix, box, disc, ramp, glass, leaves, screen, shadow, grain, fabric, cushion, knob, glare, books, pot, lamp, floor, rug, sofaBase, sofaOver, sofaSeat,
    has(id) { return !!ART[id]; },
    draw(g, id, L, x, y, w, d, o) { const a = ART[id]; if (a) a.draw(g, L, x, y, w, d, o || {}); },
    // món có người ngồi / nằm: base (vẽ trước người), over (vẽ sau người, che), seat (chỗ người: gốc chân, hướng)
    base(g, id, L, x, y, w, d, o) { const a = ART[id]; if (a && a.base) a.base(g, L, x, y, w, d, o || {}); else this.draw(g, id, L, x, y, w, d, o); },
    over(g, id, L, x, y, w, d, o) { const a = ART[id]; if (a && a.over) a.over(g, L, x, y, w, d, o || {}); },
    seat(id, L, x, y, w, d, o) { const a = ART[id]; return a && a.seat ? a.seat(L, x, y, w, d, o || {}) : null; },
    height(id, L) { const a = ART[id]; return a && a.h ? a.h[L] || 0 : 0; },
  };
})();
