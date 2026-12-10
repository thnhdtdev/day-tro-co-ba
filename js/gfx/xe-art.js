// Hình xe ở Nhà mình (vẽ bằng code, không dùng hình hãng thật). Xe nhìn ngang, đầu xe bên phải.
//   DTC.XeArt.moto(g, i, x, y, o)    xe máy loại i (data/garage.js moto), (x, y) = góc dưới trái, mặt đất.
//                                    o = { lock, helmet, mod, plate (có biển đẹp), t } → khoá, mũ treo tay lái, decal / độ, biển số
//   DTC.XeArt.cargo(g, i, x, y)      xe chở hàng (1 ba gác máy, 2 xe tải nhỏ), góc dưới trái
//   DTC.XeArt.size(i) / cargoSize(i) → { w, h } để bấm vào
//   DTC.XeArt.icon(kind, i)          canvas nhỏ cho bảng Xe
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const TIRE = '#2b2b33', RIM = '#8a8f99', CHROME = '#c9ced6', DARK = '#3a3e48', SEAT = '#2e2a30', LIGHT = '#fff4c0';

  // bánh xe s × s (5 hoặc 6), góc dưới trái
  function wheel(g, x, y, s) {
    R(g, x + 1, y - s, s - 2, s, TIRE); R(g, x, y - s + 1, s, s - 2, TIRE);
    R(g, x + 1, y - s + 2, s - 2, s - 4, RIM); R(g, x + Math.floor(s / 2) - (s % 2 ? 0 : 1), y - Math.ceil(s / 2) - 1, s % 2 ? 1 : 2, s % 2 ? 1 : 2, DARK);
  }

  // Mỗi xe: vẽ thân, trả về điểm gắn đồ: hand (tay lái), front (x bánh trước), body [x, y, w] (chỗ dán decal), rear (biển số), light (đèn)
  const BIKES = [
    // 0 xe số cũ đời 2005: đỏ phai, tróc sơn, rỉ
    (g, x, y) => {
      const C = '#c8553d', D = '#9a3e2c';
      wheel(g, x, y, 5); wheel(g, x + 15, y, 5);
      R(g, x + 1, y - 6, 6, 1, '#a46b43');                                       // pô rỉ
      R(g, x + 6, y - 6, 5, 3, '#6d727c');                                       // máy
      R(g, x + 2, y - 9, 10, 3, C); R(g, x + 2, y - 7, 10, 1, D);                // thân sau
      R(g, x + 10, y - 8, 6, 2, C);                                              // sườn
      R(g, x + 4, y - 11, 8, 2, '#4a3a32'); R(g, x + 5, y - 11, 2, 1, '#a07a5a'); // yên rách
      R(g, x + 16, y - 12, 1, 7, '#6d727c'); R(g, x + 15, y - 6, 5, 1, D);       // phuộc, chắn bùn
      R(g, x + 14, y - 13, 5, 1, TIRE); R(g, x + 18, y - 12, 2, 2, '#d8cfa8');   // tay lái, đèn vàng đục
      R(g, x + 4, y - 9, 1, 1, '#a46b43'); R(g, x + 9, y - 8, 1, 1, '#a46b43'); R(g, x + 12, y - 8, 1, 1, '#e8a08a');   // rỉ, tróc
      return { hand: [x + 14, y - 13], front: x + 15, body: [x + 3, y - 9, 8], rear: [x, y - 9], light: [x + 18, y - 12] };
    },
    // 1 xe số mới: xanh dương bóng, mạ crôm
    (g, x, y) => {
      const C = '#3a7ad0', L = '#6aa6f0', D = '#2a5aa0';
      wheel(g, x, y, 5); wheel(g, x + 15, y, 5);
      R(g, x + 1, y - 6, 7, 1, CHROME); R(g, x + 6, y - 6, 5, 3, '#8a8f99');
      R(g, x + 2, y - 9, 10, 3, C); R(g, x + 2, y - 9, 10, 1, L); R(g, x + 2, y - 7, 10, 1, D);
      R(g, x + 10, y - 8, 6, 2, C); R(g, x + 11, y - 8, 4, 1, L);
      R(g, x + 4, y - 11, 8, 2, SEAT); R(g, x + 1, y - 10, 3, 1, CHROME);       // yên, baga
      R(g, x + 16, y - 12, 1, 7, CHROME); R(g, x + 15, y - 6, 5, 1, C);
      R(g, x + 14, y - 13, 5, 1, TIRE); R(g, x + 17, y - 12, 3, 2, C); R(g, x + 19, y - 12, 1, 2, LIGHT);
      return { hand: [x + 14, y - 13], front: x + 15, body: [x + 3, y - 9, 8], rear: [x, y - 9], light: [x + 19, y - 12] };
    },
    // 2 xe tay ga phổ thông: trắng sữa, sàn để chân
    (g, x, y) => {
      const C = '#f2efe8', D = '#cfcac0', A = '#d9534f';
      wheel(g, x + 1, y, 5); wheel(g, x + 15, y, 5);
      R(g, x + 1, y - 6, 4, 1, '#8a8f99');
      R(g, x + 1, y - 10, 10, 5, C); R(g, x + 1, y - 6, 10, 1, D); R(g, x + 2, y - 9, 6, 1, A);   // đuôi xe, sọc
      R(g, x + 7, y - 6, 8, 2, C); R(g, x + 7, y - 5, 8, 1, D);                // sàn
      R(g, x + 13, y - 13, 3, 8, C); R(g, x + 15, y - 12, 1, 6, D);            // yếm
      R(g, x + 15, y - 8, 5, 2, C);                                            // chắn bùn trước
      R(g, x + 2, y - 12, 9, 2, SEAT);
      R(g, x + 12, y - 16, 6, 1, DARK); R(g, x + 14, y - 15, 2, 2, C); R(g, x + 16, y - 15, 2, 2, LIGHT);
      return { hand: [x + 12, y - 16], front: x + 15, body: [x + 2, y - 8, 7], rear: [x, y - 10], light: [x + 17, y - 15] };
    },
    // 3 xe ga "quốc dân" cao cấp: trắng ngọc, viền crôm, to bề thế
    (g, x, y) => {
      const C = '#f6f2ea', D = '#d8d0c2', G = '#d8b46a';
      wheel(g, x + 1, y, 6); wheel(g, x + 17, y, 6);
      R(g, x, y - 7, 5, 2, CHROME);
      R(g, x, y - 12, 13, 6, C); R(g, x, y - 7, 13, 1, D); R(g, x + 1, y - 11, 10, 1, G);   // đuôi, chỉ vàng
      R(g, x + 8, y - 7, 9, 2, C); R(g, x + 8, y - 6, 9, 1, D);
      R(g, x + 15, y - 15, 4, 9, C); R(g, x + 18, y - 14, 1, 7, D); R(g, x + 16, y - 13, 2, 1, CHROME);
      R(g, x + 17, y - 9, 6, 2, C);
      R(g, x + 1, y - 14, 11, 2, '#4a2a2a'); R(g, x + 1, y - 14, 11, 1, '#6a3e3a');   // yên da nâu
      R(g, x + 14, y - 18, 7, 1, DARK); R(g, x + 16, y - 17, 3, 2, C); R(g, x + 19, y - 17, 2, 2, '#e8f6ff');   // đèn LED
      R(g, x + 13, y - 19, 1, 2, CHROME); R(g, x + 20, y - 19, 1, 2, CHROME);   // gương
      return { hand: [x + 14, y - 18], front: x + 17, body: [x + 1, y - 10, 10], rear: [x - 1, y - 12], light: [x + 19, y - 17] };
    },
    // 4 xe máy điện cao cấp: xanh bạc hà, gọn, không pô
    (g, x, y) => {
      const C = '#7fd1c0', L = '#b0ece0', D = '#4fa392';
      wheel(g, x + 1, y, 5); wheel(g, x + 15, y, 5);
      R(g, x + 1, y - 10, 11, 4, C); R(g, x + 1, y - 10, 11, 1, L); R(g, x + 1, y - 7, 11, 1, D);
      R(g, x + 6, y - 6, 9, 2, '#e8ece8'); R(g, x + 6, y - 5, 9, 1, '#b8c0bc');   // pin dưới sàn
      R(g, x + 13, y - 13, 3, 8, C); R(g, x + 13, y - 13, 1, 8, L);
      R(g, x + 15, y - 8, 5, 2, C);
      R(g, x + 2, y - 12, 9, 2, SEAT);
      R(g, x + 12, y - 16, 6, 1, DARK); R(g, x + 14, y - 15, 4, 1, '#8ff0ff');    // đèn LED ngang
      R(g, x + 3, y - 8, 1, 1, '#8ff0ff');
      return { hand: [x + 12, y - 16], front: x + 15, body: [x + 2, y - 9, 8], rear: [x, y - 10], light: [x + 16, y - 15] };
    },
    // 5 mô tô phân khối lớn: đen đỏ, bình xăng to, bánh béo
    (g, x, y) => {
      const C = '#c8362b', L = '#ec5a4a', K = '#2b2b33';
      wheel(g, x, y, 6); wheel(g, x + 21, y, 6);
      R(g, x + 2, y - 8, 7, 2, CHROME); R(g, x + 8, y - 7, 2, 1, CHROME);        // pô
      R(g, x + 9, y - 10, 9, 4, DARK); R(g, x + 10, y - 8, 7, 1, '#5b5866');     // máy
      R(g, x + 1, y - 15, 6, 2, C); R(g, x + 1, y - 15, 6, 1, L);                // đuôi vểnh
      R(g, x + 6, y - 14, 6, 2, K);                                              // yên
      R(g, x + 11, y - 15, 8, 5, C); R(g, x + 12, y - 15, 6, 1, L); R(g, x + 11, y - 11, 8, 1, '#8a2420');   // bình xăng
      R(g, x + 22, y - 14, 1, 8, CHROME); R(g, x + 21, y - 8, 6, 1, K);
      R(g, x + 20, y - 16, 4, 1, K); R(g, x + 22, y - 15, 4, 4, C); R(g, x + 25, y - 14, 1, 2, LIGHT);   // đầu đèn
      R(g, x + 6, y - 9, 4, 1, K);
      return { hand: [x + 20, y - 16], front: x + 21, body: [x + 11, y - 13, 7], rear: [x, y - 15], light: [x + 25, y - 14] };
    },
  ];
  const SIZES = [[20, 14], [20, 14], [21, 17], [24, 20], [21, 17], [27, 17]];

  function moto(g, i, x, y, o = {}) {
    x = Math.round(x); y = Math.round(y);
    const P = (BIKES[i] || BIKES[0])(g, x, y);
    // dán decal / độ: sọc vàng; độ: đèn sáng chói + đèn led gầm tím
    if (o.mod >= 1) R(g, P.body[0], P.body[1], P.body[2], 1, o.mod >= 2 ? '#a24ad8' : '#f2b705');
    if (o.mod >= 2) {
      R(g, P.light[0] + 1, P.light[1], 2, 2, '#ffffff');
      g.globalAlpha = 0.35 + 0.15 * Math.sin((o.t || 0) * 4); R(g, x + 3, y - 1, (SIZES[i] || SIZES[0])[0] - 6, 1, '#c86cff'); g.globalAlpha = 1;
    }
    // khoá: đĩa vàng / khoá còi đỏ ở bánh trước; GPS: chấm xanh nháy
    if (o.lock === 1) R(g, P.front + 1, y - 3, 2, 2, '#f2c94c');
    if (o.lock >= 2) R(g, P.front + 1, y - 3, 2, 2, '#e5534b');
    if (o.lock >= 3 && Math.floor((o.t || 0) * 2) % 2) R(g, P.body[0] + 1, P.body[1] + 1, 1, 1, '#5cff7a');
    // biển số sau đuôi (biển đẹp thì lấp lánh)
    R(g, P.rear[0] - 1, P.rear[1] + 2, 2, 2, '#f4f1ea');
    if (o.plate && Math.floor((o.t || 0) * 1.5) % 3 === 0) R(g, P.rear[0] - 2, P.rear[1] + 1, 1, 1, '#fff27a');
    // mũ bảo hiểm treo tay lái
    const HC = DTC.data.garage.helmetColor[o.helmet];
    if (HC) { R(g, P.hand[0] - 1, P.hand[1] + 1, 3, 3, HC); R(g, P.hand[0] - 1, P.hand[1] + 1, 3, 1, o.helmet >= 2 ? '#5b5866' : '#ffe27a'); if (o.helmet >= 2) R(g, P.hand[0] + 1, P.hand[1] + 2, 1, 1, '#8fd3ff'); }
  }

  function cargo(g, i, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (i === 1) {                                     // ba gác máy: thùng gỗ phía sau, đầu xe máy phía trước
      const W = '#b07a45', WD = '#8a5a30', B = '#3a6fa8';
      wheel(g, x + 2, y, 5); wheel(g, x + 11, y, 5);
      R(g, x, y - 9, 19, 3, W); R(g, x, y - 7, 19, 1, WD);
      R(g, x, y - 13, 19, 1, W); R(g, x, y - 13, 1, 5, W); R(g, x + 18, y - 13, 1, 5, W); for (let k = 3; k < 18; k += 4) R(g, x + k, y - 12, 1, 3, WD);
      R(g, x + 3, y - 12, 5, 3, '#d8c49a'); R(g, x + 9, y - 11, 4, 2, '#c8553d');   // vài thùng hàng
      wheel(g, x + 25, y, 5);
      R(g, x + 19, y - 9, 8, 3, B); R(g, x + 19, y - 11, 5, 2, SEAT);
      R(g, x + 26, y - 12, 1, 7, '#6d727c'); R(g, x + 24, y - 13, 5, 1, TIRE); R(g, x + 28, y - 12, 2, 2, LIGHT);
      return;
    }
    if (i === 2) {                                     // xe tải nhỏ 1 tấn: thùng trắng, cabin xanh
      R(g, x, y - 18, 22, 13, '#eae6dc'); R(g, x, y - 18, 22, 1, '#ffffff'); R(g, x, y - 9, 22, 1, '#c9c2b4');
      R(g, x + 2, y - 13, 18, 2, '#3a6fa8');
      R(g, x + 4, y - 17, 14, 3, '#e5534b'); R(g, x + 5, y - 16, 12, 1, '#ffd166');   // bảng hiệu tiệm
      R(g, x + 22, y - 15, 11, 10, '#3a6fa8'); R(g, x + 22, y - 15, 11, 1, '#5a8fc8'); R(g, x + 27, y - 14, 5, 5, '#a9d6e8'); R(g, x + 32, y - 8, 1, 2, LIGHT);
      R(g, x, y - 5, 33, 2, DARK);
      wheel(g, x + 3, y, 6); wheel(g, x + 24, y, 6);
    }
  }

  DTC.XeArt = {
    moto, cargo,
    size(i) { const s = SIZES[i] || SIZES[0]; return { w: s[0], h: s[1] }; },
    cargoSize(i) { return i === 2 ? { w: 33, h: 18 } : { w: 30, h: 13 }; },
    icon(kind, i) {
      const big = kind === 'cargo';
      const c = document.createElement('canvas');
      c.width = big ? 36 : 30; c.height = 22;
      const g = c.getContext('2d');
      g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#d6c4a0'; g.fillRect(0, 20, c.width, 2);
      if (big) cargo(g, i, 1, 20); else moto(g, i, 2, 20, {});
      return c;
    },
  };
})();
