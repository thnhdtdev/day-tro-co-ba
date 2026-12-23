// Cây trồng chậu (quán cà phê sách tầng trệt, tầng 2…): DTC.PlantArt.draw(g, kiểu, x, y, chậu, lật) vẽ cây có chậu, (x, y) = giữa đáy chậu, bóng dưới chậu.
//   kiểu: lato (phát tài lá to) · cao (bàng Singapore thân gỗ) · bui (trầu bà rủ) · luoiho (lưỡi hổ viền vàng) · nho (sen đá chậu nhỏ) · buinho (trầu bà chậu nhỏ, mặt tiền)
//   chậu: dat (đất nung) · trang (sứ) · xam (xi măng) · may (giỏ mây).
//   Lá vẽ theo hình giọt (leaf): viền tối, phía trên-trái sáng, vệt bóng, gân giữa; cây dựng một lần rồi nhớ canvas (cache).
(function () {
  // Màu lá: o viền · d tối · m giữa · l sáng · h bóng · y viền vàng (lưỡi hổ) · s cuống
  const LEAF = { o: '#1c3a1e', d: '#2e6b2c', m: '#4a9a36', l: '#78c444', h: '#b8ea62', y: '#e6ef86', s: '#3a7a2e', T: '#6b4a2e', t: '#8a6440' };
  const POT = {
    dat:   ['#f0a07a', '#d0704e', '#b5523b', '#8a3626', '#c8604a'],   // vành sáng, vành tối, thân, thân tối, thân sáng
    trang: ['#ffffff', '#d4d0c8', '#ece8e0', '#b4aea4', '#fbf9f4'],
    xam:   ['#b4bcc4', '#7a828c', '#8e969f', '#5e666e', '#a4acb4'],
    may:   ['#e8c888', '#a8844c', '#c49c5c', '#8a6838', '#d8b474'],
  };
  // Một lá hình giọt (gốc ở bx, by; ang độ: 0 hướng lên, dương nghiêng phải), ghi mã màu vào lưới
  function leaf(G, bx, by, ang, len, wid, o = {}) {
    const a = ang * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
    const lit = (nx * -0.6 + ny * -0.8) > 0 ? 1 : -1;            // phía across nào hướng lên-trái thì sáng
    const ins = [];
    const R = Math.ceil(len + wid);
    for (let y = Math.floor(by - R); y <= by + R; y++) for (let x = Math.floor(bx - R); x <= bx + R; x++) {
      const px = x + 0.5 - bx, py = y + 0.5 - by, u = (px * dx + py * dy) / len, v = px * nx + py * ny;
      if (u < 0 || u > 1) continue;
      const half = wid / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, u * (o.round ? 0.9 : 1.05))), o.round ? 0.5 : 0.75) + 0.15;
      if (Math.abs(v) > half) continue;
      ins.push([x, y, u, v / half]);
    }
    const key = (x, y) => x + ',' + y, set = new Set(ins.map(p => key(p[0], p[1])));
    for (const [x, y, u, vv] of ins) {
      const edge = !set.has(key(x + 1, y)) || !set.has(key(x - 1, y)) || !set.has(key(x, y + 1)) || !set.has(key(x, y - 1));
      let c;
      const s = vv * lit;                                        // > 0 phía sáng
      if (edge) c = 'o';
      else if (o.band) c = Math.abs(vv) > 0.42 ? 'y' : Math.floor(u * 9 + vv) % 2 ? (s > 0 ? 'l' : 'm') : 'd';   // lưỡi hổ: viền vàng, vằn ngang
      else if (Math.abs(vv) < 0.16 && u < 0.85 && !o.band) c = s > -0.5 ? 'm' : 'd';
      else if (s > 0.25 && s < 0.85 && u > 0.25 && u < 0.75) c = 'h';
      else if (s > 0) c = 'l';
      else if (s < -0.55) c = 'd';
      else c = 'm';
      if (o.dark && c !== 'o') c = { h: 'l', l: 'm', m: 'd', d: 'd', y: 'y' }[c];
      G.set(x, y, c);
    }
  }
  function stem(G, x0, y0, x1, y1, c = 's') {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) G.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }
  function grid() { const m = new Map(); return { set: (x, y, c) => m.set(x + ',' + y, [x, y, c]), all: () => [...m.values()] }; }
  // Chậu: miệng ở y 0 (rộng tw), cao h, đáy rộng bw; vành 2 hàng, sọc trang trí
  function pot(G, tw, bw, h) {
    const rows = [];
    for (let j = 0; j < h; j++) {
      const w = j < 2 ? tw + 2 : Math.round(tw - (tw - bw) * (j - 2) / Math.max(1, h - 3));
      const x0 = -Math.floor(w / 2);
      for (let i = 0; i < w; i++) {
        let c;
        if (j === 0) c = 'R0'; else if (j === 1) c = 'R1';
        else if (j === h - 1) c = 'R3';
        else if (j === Math.floor(h / 2)) c = i < 2 ? 'R2' : 'R1';
        else c = i === 0 || i === 1 ? 'R4' : i >= w - 2 ? 'R3' : 'R2';
        G.set(x0 + i, j, c);
      }
    }
  }
  // Kiểu cây: hàm vẽ vào lưới (gốc 0,0 = giữa miệng chậu), pot [miệng, đáy, cao]
  const KIND = {
    // Phát tài lá to (vài lá to bóng), chậu vừa
    lato: { pot: [10, 7, 8], draw(G) {
      const L = [[-2, -5, -62, 9, 6], [2, -6, 58, 9, 6], [-1, -10, -28, 10, 7], [1, -11, 24, 10, 7], [0, -15, 2, 9, 6]];
      for (const [x, y] of L) stem(G, 0, 0, x, y);
      for (const [x, y, a, l, w] of L) leaf(G, x, y, a, l, w);
    } },
    // Bàng Singapore cao: thân gỗ, lá tròn to so le
    cao: { pot: [12, 9, 9], draw(G) {
      stem(G, 0, 0, 0, -22, 'T'); stem(G, 1, 0, 1, -18, 't');
      const L = [[0, -6, -70, 7, 6, 1], [1, -8, 68, 7, 6, 1], [0, -12, -55, 8, 7], [1, -14, 60, 8, 7], [0, -18, -35, 8, 7], [1, -20, 38, 8, 7], [0, -22, 0, 8, 7]];
      for (const [x, y, a, l, w, d] of L) leaf(G, x, y, a, l, w, { round: true, dark: !!d });
    } },
    // Trầu bà rủ: lá tim nhỏ, vài dây thòng qua miệng chậu
    bui: { pot: [9, 7, 7], draw(G) {
      const L = [[-1, 0, -35, 8, 7, 1], [1, 0, 35, 8, 7, 1], [0, 0, 0, 7, 7, 1], [-5, 1, -158, 5, 4, 1], [5, 2, 160, 5, 4, 1], [-4, -1, -100, 6, 5], [4, -1, 98, 6, 5], [-2, -2, -55, 6, 5], [2, -2, 52, 6, 5], [-1, -4, -20, 6, 5], [1, -4, 22, 6, 5], [0, -6, 0, 6, 5]];
      for (const [x, y, a, l, w, d] of L) leaf(G, x, y, a, l, w, { round: true, dark: !!d });
    } },
    // Sen đá chậu nhỏ (bậu cửa sổ)
    nho: { pot: [5, 4, 4], draw(G) {
      for (const [x, y, a, l, w] of [[-1, 0, -50, 4, 3], [1, 0, 50, 4, 3], [0, 0, 0, 5, 4]]) leaf(G, x, y, a, l, w, { round: true });
    } },
    // Trầu bà chậu nhỏ (mặt tiền nhìn xa, bậu ban công): như bui mà nhỏ cỡ một nửa
    buinho: { pot: [5, 4, 4], draw(G) {
      const L = [[-1, 0, -40, 4, 4, 1], [1, 0, 40, 4, 4, 1], [-3, 1, -150, 3, 3, 1], [3, 1, 150, 3, 3, 1], [-1, -2, -25, 4, 3], [1, -2, 28, 4, 3], [0, -3, 0, 4, 3]];
      for (const [x, y, a, l, w, d] of L) leaf(G, x, y, a, l, w, { round: true, dark: !!d });
    } },
    // Lưỡi hổ: lá thẳng dài nhọn viền vàng
    luoiho: { pot: [9, 7, 7], draw(G) {
      const L = [[-3, 0, -14, 13, 3.6], [3, 0, 12, 14, 3.6], [-1, 0, -4, 18, 4], [1, 0, 6, 16, 3.8], [0, 0, -22, 10, 3.4]];
      for (const [x, y, a, l, w] of L) leaf(G, x, y, a, l, w, { band: true });
    } },
  };
  const cache = {};
  function build(kind, pk, flip) {
    const K = KIND[kind], G = grid(); K.draw(G);
    const P = grid(); pot(P, ...K.pot);
    const all = G.all().concat(P.all());
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of all) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const cv = document.createElement('canvas'); cv.width = x1 - x0 + 1; cv.height = y1 - y0 + 1;
    const g = cv.getContext('2d'), PC = POT[pk];
    const put = ([x, y, c]) => { g.fillStyle = c[0] === 'R' ? PC[+c[1]] : LEAF[c]; g.fillRect(flip ? x1 - x : x - x0, y - y0, 1, 1); };
    P.all().forEach(put);                                       // chậu trước, lá đè lên (lá rủ thòng qua miệng chậu)
    G.all().forEach(put);
    return { cv, ox: flip ? x1 : -x0, oy: -y0, bot: y1 };
  }
  function draw(g, kind, x, y, pk = 'dat', flip = false) {
    const k = kind + pk + flip, c = cache[k] || (cache[k] = build(kind, pk, flip));
    const K = KIND[kind], bw = K.pot[1];
    g.fillStyle = 'rgba(40, 24, 16, 0.22)'; g.fillRect(Math.round(x - bw / 2 - 1), y - 1, bw + 2, 2); g.fillRect(Math.round(x - bw / 2), y + 1, bw, 1);
    const potH = K.pot[2];
    g.drawImage(c.cv, Math.round(x) - (flip ? c.cv.width - 1 - c.ox : c.ox), y - potH - c.oy);
  }
  DTC.PlantArt = { draw };
})();
