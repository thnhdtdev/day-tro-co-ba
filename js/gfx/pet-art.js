// Hình thú cưng ở Nhà mình (vẽ bằng code, cùng kiểu viền theo màu như người): mèo nhìn ngang 5 dáng, chim chào mào,
// lồng chim (cấp lồng, cầu đậu, áo lồng), ổ ngủ và đồ chơi của mèo theo cấp. Màu lông theo loài (data/pets.js kinds.body).
//   DTC.PetArt.cat(g, p, x, y, pose, dir, t)   x = giữa, y = mặt đất (chân chạm y). pose: stand, walk0, walk1, sit, loaf, sleep
//   DTC.PetArt.bird(g, p, x, y, t, hop)        chim nhỏ 6 × 6, chân chạm y
//   DTC.PetArt.cage(g, p, x, y, t, covered)    lồng 13 × 16 góc trên trái (x, y), có chim bên trong
//   DTC.PetArt.bed(g, L, x, y) / toy(g, L, x, y, small)   ổ mèo / đồ chơi mèo, góc dưới trái (x, y = mặt sàn)
//   DTC.PetArt.portrait(p) → canvas cho thẻ thú cưng
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const EYE = '#2b2b33', NOSE = '#e88a9a';
  const WEAR = [null, { c: '#d9534f', b: '#f2c94c' }, { c: '#c8443a', k: '#f4f1ea' }, { c: '#7a3a8a', b: '#e2b54a' }];

  // Vẽ danh sách hình chữ nhật [dx, dy, w, h, màu, viền?] quanh (x, y), dir = 1 nhìn phải, -1 nhìn trái (lật).
  // Lượt 1: viền (nở 1 điểm, màu line) cho hình có cờ viền; lượt 2: tô màu.
  function shape(g, x, y, dir, parts, line) {
    const put = (dx, dy, w, h, c) => R(g, dir > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
    for (const p of parts) if (p[5]) put(p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2, line);
    for (const p of parts) put(p[0], p[1], p[2], p[3], p[4]);
  }

  // ---------- Mèo ----------
  function catParts(p, pose, t) {
    const B = DTC.data.pets.kinds[p.kind].body, F = B.fur, M = B.mark, W = B.belly;
    const fat = p.kind === 'meo-cam' && p.bond >= 100 ? 1 : 0, wear = WEAR[p.gear.wear] || null;
    const L = [];
    const ear = (dx, dy) => { L.push([dx, dy, 1, 1, F, 1]); };
    if (pose === 'sleep') {
      L.push([-4 - fat, -4 - fat, 9 + fat * 2, 4 + fat, F, 1], [-3 - fat, -5 - fat, 7 + fat * 2, 1, F, 1]);
      L.push([1, -4, 4, 3, F, 1]); ear(2, -5 - fat); ear(4, -5 - fat);
      L.push([-3, -1, 7, 1, M], [-2, -4 - fat, 1, 1, M], [0, -5 - fat, 1, 1, M], [2, -3, 2, 1, B.line]);
      if (wear) L.push([0, -2, 1, 1, wear.c]);
      return L;
    }
    if (pose === 'loaf') {
      const k = Math.floor(t * 0.7) % 5 === 0 ? 1 : 0;              // đuôi phẩy nhẹ
      L.push([-8, -1 - k, 3, 1, F, 1]);
      L.push([-5 - fat, -4 - fat, 9 + fat, 4 + fat, F, 1]);
      L.push([2, -7, 5, 4, F, 1]); ear(2, -8); ear(5, -8);
      L.push([-3, -4 - fat, 1, 2, M], [-1, -4 - fat, 1, 2, M], [3, -7, 1, 1, M], [-8, -1 - k, 1, 1, M]);
      L.push([5, -5, 1, 1, EYE], [6, -4, 1, 1, NOSE], [3, -3, 4, 1, W], [-4, -1, 7, 1, W]);
      if (wear) { L.push([1, -4, 1, 2, wear.c]); if (wear.b) L.push([1, -2, 1, 1, wear.b]); if (wear.k) L.push([-3, -3, 4, 1, wear.c], [-2, -3, 1, 1, wear.k]); }
      return L;
    }
    if (pose === 'sit') {
      const k = Math.floor(t * 1.2) % 4 === 0 ? 1 : 0;
      L.push([-6, -1, 4, 1, F, 1], [-7, -2 - k, 1, 1, F, 1]);
      L.push([-3 - fat, -6 - fat, 6 + fat, 6 + fat, F, 1], [1, -8, 3, 8, F, 1]);
      L.push([0, -12, 5, 5, F, 1]); ear(0, -13); ear(4, -13);
      L.push([-2, -5 - fat, 1, 1, M], [-1, -3, 1, 1, M], [2, -12, 1, 1, M], [-7, -2 - k, 1, 1, M]);
      L.push([3, -10, 1, 1, EYE], [4, -9, 1, 1, NOSE], [2, -7, 2, 3, W], [2, -1, 2, 1, W]);
      if (wear) { L.push([1, -7, 3, 1, wear.c]); if (wear.b) L.push([3, -6, 1, 1, wear.b]); if (wear.k) L.push([-2, -5, 5, 2, wear.c], [0, -5, 1, 1, wear.k]); }
      return L;
    }
    // đứng / đi
    const st = pose === 'walk0' ? 1 : pose === 'walk1' ? -1 : 0;
    L.push([-7, -9, 1, 4, F, 1], [-8, -10, 1, 1, F, 1]);
    L.push([-5 - fat, -7 - fat, 9 + fat, 4 + fat, F, 1]);
    for (const [dx, s] of [[-4, st], [-2, -st], [1, -st], [3, st]]) L.push([dx + (s > 0 ? 1 : 0), -3, 1, 3, F, 1]);
    L.push([3, -11, 5, 5, F, 1]); ear(3, -12); ear(6, -12);
    L.push([-3, -7 - fat, 1, 2, M], [-1, -7 - fat, 1, 2, M], [1, -7 - fat, 1, 1, M], [4, -11, 1, 1, M], [-8, -10, 1, 1, M]);
    L.push([6, -9, 1, 1, EYE], [7, -8, 1, 1, NOSE], [5, -7, 2, 1, W], [-3, -3 + fat * 0, 6, 1, W]);
    if (wear) { L.push([3, -6, 1, 2, wear.c]); if (wear.b) L.push([4, -5, 1, 1, wear.b]); if (wear.k) L.push([-4, -7 - fat, 7, 3, wear.c], [-2, -6 - fat, 1, 1, wear.k], [1, -6 - fat, 1, 1, wear.k]); }
    return L;
  }
  function cat(g, p, x, y, pose, dir, t) {
    shape(g, Math.round(x), Math.round(y), dir, catParts(p, pose, t || 0), DTC.data.pets.kinds[p.kind].body.line);
  }

  // ---------- Chim chào mào ----------
  function bird(g, p, x, y, t, hop) {
    const B = DTC.data.pets.kinds[p.kind].body, dir = Math.floor((t || 0) * 0.5) % 3 === 0 ? -1 : 1, up = hop ? 1 : 0;
    shape(g, Math.round(x), Math.round(y) - up, dir, [
      [-3, -3, 2, 1, B.fur, 1],                                  // đuôi
      [-2, -4, 4, 3, B.fur, 1], [0, -6, 3, 3, B.fur, 1], [1, -8, 1, 2, B.mark, 1],   // mình, đầu, mào
      [-1, -2, 3, 1, B.belly], [2, -5, 1, 1, EYE], [3, -4, 1, 1, '#d9a441'], [1, -4, 1, 1, '#e5534b'], [-3, -2, 1, 1, '#e5534b'],
      [-1, 0, 1, 1, '#5b5866'], [1, 0, 1, 1, '#5b5866'],
    ], B.line);
  }
  const CAGE = [null, { bar: '#c9a25a', dark: '#9a7838' }, { bar: '#8a5a3a', dark: '#5c3820' }, { bar: '#a0603a', dark: '#5c3820', gold: '#e2b54a' }];
  const COVER = [null, { c: '#4a6fa5', d: '#3a5784' }, { c: '#a8362f', d: '#7e2822', e: '#f2c94c' }, { c: '#7a3a8a', d: '#5a2a68', e: '#e2b54a' }];
  function cage(g, p, x, y, t, covered) {
    const L = Math.max(1, p.gear.bed), C = CAGE[L], toy = p.gear.toy;
    R(g, x + 6, y, 1, 2, '#5b5866');                                         // móc
    if (covered && p.gear.wear) {
      const V = COVER[p.gear.wear];
      R(g, x + 1, y + 2, 11, 2, V.c); R(g, x, y + 4, 13, 12, V.c); R(g, x, y + 15, 13, 1, V.d);
      for (let i = 1; i < 13; i += 3) R(g, x + i, y + 5, 1, 10, V.d);
      if (V.e) { R(g, x + 3, y + 8, 1, 1, V.e); R(g, x + 9, y + 10, 1, 1, V.e); R(g, x + 6, y + 6, 1, 1, V.e); }
      return;
    }
    R(g, x + 3, y + 2, 7, 1, C.bar); R(g, x + 1, y + 3, 11, 1, C.bar);         // mái vòm
    for (let i = 1; i < 12; i += 2) R(g, x + i, y + 4, 1, 10, C.bar);         // nan lồng
    R(g, x, y + 14, 13, 2, C.dark); R(g, x, y + 14, 13, 1, C.bar);           // đế
    if (C.gold) { R(g, x + 1, y + 3, 11, 1, C.gold); R(g, x, y + 14, 13, 1, C.gold); R(g, x + 6, y + 2, 1, 1, C.gold); }
    // cầu đậu
    const perch = toy >= 1 ? '#a46b43' : '#c9b27a';
    if (toy >= 2) { R(g, x + 3, y + 5, 1, 5, '#6d727c'); R(g, x + 9, y + 5, 1, 5, '#6d727c'); R(g, x + 3, y + 10, 7, 1, perch); R(g, x + 10, y + 5, 1, 2, '#bfe6f4'); }
    else R(g, x + 2, y + 10, 9, 1, perch);
    if (toy >= 3) { R(g, x + 2, y + 12, 3, 2, '#8fd3ff'); R(g, x + 8, y + 7, 3, 1, '#c48a58'); }
    R(g, x + 9, y + 12, 2, 2, '#e8c45a');                                    // cóng thức ăn
    const hop = Math.floor(t * 3) % 7 === 0;
    bird(g, p, x + 6, y + 10, t, hop);
  }

  // ---------- Ổ và đồ chơi của mèo ----------
  function bed(g, L, x, y) {
    if (L === 0) {                                                          // đống quần áo
      R(g, x, y - 3, 10, 3, '#6d8fc0'); R(g, x + 2, y - 4, 6, 1, '#e5534b'); R(g, x + 1, y - 3, 3, 1, '#f2b705'); R(g, x + 6, y - 2, 4, 1, '#4f9e6a');
    } else if (L === 1) {
      R(g, x, y - 3, 11, 3, '#5bb8f0'); R(g, x, y - 3, 11, 1, '#8fd3ff'); R(g, x + 2, y - 2, 7, 1, '#d4ecf8');
    } else if (L === 2) {
      R(g, x, y - 6, 11, 6, '#e59ab8'); R(g, x + 1, y - 7, 9, 1, '#f2c4d2'); R(g, x + 3, y - 8, 5, 1, '#f2c4d2');
      R(g, x + 3, y - 5, 5, 5, '#6b3f4f'); R(g, x + 2, y - 1, 7, 1, '#f6f3ea');
    } else {
      R(g, x, y - 8, 12, 8, '#c48a58'); R(g, x, y - 8, 12, 1, '#d8b07a');
      R(g, x - 1, y - 10, 14, 2, '#8a5a3a'); R(g, x + 1, y - 11, 10, 1, '#8a5a3a'); R(g, x + 3, y - 12, 6, 1, '#a46b43');
      R(g, x + 4, y - 6, 4, 6, '#4a3a32'); R(g, x + 5, y - 7, 2, 1, '#4a3a32'); R(g, x + 9, y - 6, 2, 2, '#f2c94c');
    }
  }
  function toy(g, L, x, y, small) {
    if (L <= 0) return;
    if (L === 1) {                                                          // cần câu mèo dựng tường
      for (let k = 0; k < 9; k++) R(g, x + Math.floor(k / 3), y - 1 - k, 1, 1, '#c9a25a');
      R(g, x + 3, y - 10, 1, 4, '#9aa0aa'); R(g, x + 3, y - 6, 2, 2, '#e5534b'); R(g, x + 4, y - 7, 1, 1, '#f2b705');
    } else if (L === 2 || small) {                                          // cây cào móng
      R(g, x, y - 1, 7, 1, '#a46b43'); R(g, x + 2, y - 10, 3, 9, '#d8c49a');
      for (let k = 0; k < 9; k += 2) R(g, x + 2, y - 10 + k, 3, 1, '#bfa877');
      R(g, x + 1, y - 11, 5, 1, '#a46b43'); R(g, x + 3, y - 13, 1, 2, '#e5534b');
    } else {                                                                // nhà cây mèo 5 tầng
      R(g, x + 5, y - 30, 3, 30, '#d8c49a'); for (let k = 0; k < 30; k += 2) R(g, x + 5, y - 30 + k, 3, 1, '#bfa877');
      for (const [dy, w, dx] of [[-1, 13, 0], [-8, 9, 0], [-15, 9, 4], [-22, 9, 0], [-29, 11, 1]]) { R(g, x + dx, y + dy, w, 2, '#a46b43'); R(g, x + dx, y + dy, w, 1, '#c48a58'); }
      R(g, x + 1, y - 13, 5, 5, '#c48a58'); R(g, x + 2, y - 12, 3, 4, '#4a3a32');
      R(g, x + 10, y - 21, 1, 4, '#9aa0aa'); R(g, x + 10, y - 17, 2, 2, '#e5534b');
    }
  }

  DTC.PetArt = {
    cat, bird, cage, bed, toy,
    // ổ cao bao nhiêu (để đặt mèo nằm lên trên ổ)
    bedTop: [3, 3, 0, 0],
    portrait(p) {
      const c = document.createElement('canvas');
      const kind = DTC.data.pets.kinds[p.kind].kind;
      c.width = 24; c.height = 22;
      const g = c.getContext('2d');
      g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 24, 22);
      g.fillStyle = '#d6c4a0'; g.fillRect(0, 19, 24, 3);
      if (kind === 'meo') cat(g, p, 11, 19, 'sit', 1, 0);
      else cage(g, p, 5, 3, 0, false);
      return c;
    },
  };
})();
