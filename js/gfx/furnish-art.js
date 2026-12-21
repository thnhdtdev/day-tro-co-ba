// Vẽ bộ nội thất (Chương 3 Bước 6, js/systems/furnish.js) + bảng "CÒN PHÒNG" ở cổng (js/systems/ads.js).
//   Vẽ lại kỹ + 4 bộ mới (17/12/2026): mỗi bộ có tường (giấy dán / sơn), ốp chân tường, sàn riêng và đồ đạc chi tiết hơn.
//   FurnishArt.back(g, r, setId): tường + ốp chân tường (scene.js gọi ngay sau khi sơn tường, trước cửa sổ, nâng cấp, tường bong tróc).
//   FurnishArt.floor(g, r, setId): sàn riêng của bộ (thay sàn gạch thường).
//   FurnishArt.draw(g, r, setId, t, lit, now): đồ đạc, scene.js gọi trong room() và apt() (nửa phòng ngủ), sau nâng cấp, trước giường.
//     r: { x, w, top, bottom } khung phòng (rộng 60, cao 46). Giường do scene.js vẽ sát vách trái (x+4…x+26), màu theo bộ: FurnishArt.bed.
//     Chỗ trống để kê: sàn x+27…x+58, tường phải x+42…x+58 dưới lịch (top+17 trở xuống), tường trái trên giường (top+11…top+28).
//   Lớp 'bang-con-phong' 10.5: bảng treo ở cổng · lớp 'den-bo' 45.9: ánh đèn ban đêm (LED gaming, đèn vòng livestream, đèn lồng Đông Dương).
//   FurnishArt.preview(setId): ảnh nhỏ một phòng có bộ đó, cho bảng phòng. Xem hết các bộ: tools/bo-noi-that.html.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const P = c => DTC.Palette.ramp(c);
  // Hộp có viền sẫm cùng màu, mép trên sáng
  const box = (g, x, y, w, h, c) => { const p = P(c); R(g, x, y, w, h, p[4]); R(g, x + 1, y + 1, w - 2, h - 2, c); R(g, x + 1, y + 1, w - 2, 1, p[1]); };
  const TEXT = '"VT323", monospace';
  const LED = ['#8a5cff', '#4f8cff', '#c05cff', '#38c8ff'];

  // Màu giường theo bộ: { wood (khung), sheet (mền) }
  const BED = {
    'toi-gian': { wood: '#d9b382', sheet: '#dfe6ec' },
    vintage: { wood: '#6b4430', sheet: '#b5543c' },
    pastel: { wood: '#f2b8c6', sheet: '#a8e0cf' },
    gaming: { wood: '#2b2b38', sheet: '#5b4fc4' },
    'gia-dinh': { wood: '#a8744f', sheet: '#f2c14e' },
    'tien-loi': { wood: '#6f8aa0', sheet: '#5b8fc9' },
    livestream: { wood: '#e9d6c6', sheet: '#e9a3c8' },
    'cay-xanh': { wood: '#c9a46a', sheet: '#8fbf7a' },
    'dong-duong': { wood: '#4a2c1e', sheet: '#2f5d4f' },
  };

  // ---------- Tường, ốp chân tường, sàn ----------
  // Sơn nền tường (từ top+2 tới nẹp), bóng trần, nẹp + ốp chân tường (fl−10…fl−4)
  function wallBase(g, x, top, fl, w, c, wains) {
    const p = P(c), q = P(wains);
    R(g, x, top, w, 2, p[3]); R(g, x, top + 2, w, fl - top - 12, c);
    R(g, x, fl - 10, w, 1, q[4]); R(g, x, fl - 9, w, 6, wains); R(g, x, fl - 9, w, 1, q[1]); R(g, x, fl - 4, w, 1, q[3]);
  }
  // Sàn ván gỗ: 3 hàng, mạch nối so le
  function planks(g, x, fl, w, c, step) {
    const p = P(c);
    R(g, x, fl - 3, w, 3, c); R(g, x, fl - 3, w, 1, p[1]);
    for (let row = 0; row < 3; row++) for (let k = row % 2 ? step >> 1 : 0; k < w; k += step) R(g, x + k, fl - 3 + row, 1, 1, p[3]);
  }
  // Sàn gạch ô vuông hai màu
  function tiles(g, x, fl, w, a, b, s) {
    for (let k = 0; k < w; k += s) R(g, x + k, fl - 3, Math.min(s, w - k), 3, (k / s) % 2 ? b : a);
    R(g, x, fl - 3, w, 1, P(a)[1]);
    for (let k = s; k < w; k += s) R(g, x + k, fl - 3, 1, 3, P(a)[3]);
  }

  const ROOM = {
    // Trắng ngà, vạch ván tường mảnh; ốp gỗ sồi sáng; sàn sồi sáng
    'toi-gian': {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#f1ede4', '#d9b382');
        for (let k = 8; k < w; k += 10) R(g, x + k, top + 2, 1, fl - top - 12, '#e6e0d3');
      },
      floor(g, x, fl, w) { planks(g, x, fl, w, '#d8b486', 12); },
    },
    // Giấy dán tường vàng kem hoa văn thoi, nẹp treo tranh; ốp gỗ nâu sẫm có ô; sàn gỗ xương cá
    vintage: {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#ead2a4', '#6b4430');
        for (let y = top + 9, r = 0; y < fl - 11; y += 5, r++) for (let k = r % 2 ? 3 : 0; k < w; k += 6) {
          R(g, x + k + 1, y, 1, 1, '#c9a46a'); R(g, x + k, y + 1, 3, 1, '#d6b27a'); R(g, x + k + 1, y + 2, 1, 1, '#c9a46a');
        }
        R(g, x, top + 6, w, 1, '#a8744f'); R(g, x, top + 7, w, 1, '#c99a68');
        for (let k = 3; k < w; k += 10) { R(g, x + k, fl - 8, 7, 3, '#7a5038'); R(g, x + k, fl - 8, 7, 1, '#5b3a24'); }
      },
      floor(g, x, fl, w) {
        R(g, x, fl - 3, w, 3, '#7a4c30');
        for (let k = 0; k < w; k += 4) { R(g, x + k, fl - 3 + ((k >> 2) % 2), 3, 1, '#956040'); R(g, x + k + 1, fl - 1 - ((k >> 2) % 2), 3, 1, '#643c25'); }
        R(g, x, fl - 3, w, 1, '#a8744f');
      },
    },
    // Hồng phấn sọc trắng, viền ren; ốp xanh mint; sàn gỗ sáng
    pastel: {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#f6d3dc', '#bfe8d8');
        for (let k = 2; k < w; k += 6) R(g, x + k, top + 2, 2, fl - top - 12, '#fae4ea');
        for (let k = 0; k < w; k += 3) R(g, x + k, fl - 11, 2, 1, '#ffffff');
        for (let k = 4; k < w; k += 8) R(g, x + k, fl - 7, 2, 2, '#f6d3dc');
      },
      floor(g, x, fl, w) { planks(g, x, fl, w, '#ecd0ae', 10); },
    },
    // Tường xanh đen, ô tiêu âm; ốp đen; sàn xám sẫm
    gaming: {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#262636', '#17171f');
        for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
          const px = x + 43 + k * 5 + (r % 2 ? 2 : 0), py = top + 17 + r * 4;
          if (px + 4 > x + w - 1) continue;
          R(g, px, py, 4, 3, (r + k) % 2 ? '#3a3352' : '#30304a'); R(g, px, py, 4, 1, '#4a4466');
        }
        R(g, x, fl - 6, w, 1, '#2e2e40');
      },
      floor(g, x, fl, w) { tiles(g, x, fl, w, '#34343f', '#2c2c36', 10); },
    },
    // Vàng bơ chấm sao; ốp trắng; sàn gỗ
    'gia-dinh': {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#f6e5b4', '#f4f1ea');
        for (let y = top + 22, r = 0; y < fl - 12; y += 5, r++) for (let k = r % 2 ? 4 : 1; k < w; k += 8) {
          R(g, x + k + 1, y, 1, 3, '#f2cf7a'); R(g, x + k, y + 1, 3, 1, '#f2cf7a');
        }
        R(g, x, top + 21, w, 1, '#e9cf8a');
      },
      floor(g, x, fl, w) { planks(g, x, fl, w, '#c99a68', 11); },
    },
    // Sơn xám trắng; ốp gạch men xanh (kiểu nhà phố); sàn gạch men
    'tien-loi': {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#e2e5e6', '#9cc3d9');
        for (let k = 0; k < w; k += 4) R(g, x + k, fl - 9, 1, 6, '#7fa9c2');
        R(g, x, fl - 6, w, 1, '#7fa9c2');
      },
      floor(g, x, fl, w) { tiles(g, x, fl, w, '#ddd6c6', '#d2cab8', 6); },
    },
    // Be ấm, màn phông hồng tím có nếp ở tường phải; ốp kem; sàn gỗ
    livestream: {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#f1e4d8', '#e6d3c3');
        const bx = x + 42, bw = w - 43, c = ['#e9b8d4', '#dca2c4'];
        R(g, bx, top + 11, bw, 1, '#9a8f86');
        for (let k = 0; k < bw; k += 3) R(g, bx + k, top + 12, Math.min(3, bw - k), fl - top - 22, c[(k / 3) % 2]);
        for (let k = 1; k < bw; k += 3) R(g, bx + k, fl - 11, 1, 1, '#c98ab0');
      },
      floor(g, x, fl, w) { planks(g, x, fl, w, '#c9a27a', 9); },
    },
    // Xanh xô thơm, hoạ tiết lá; ốp tre đứng; sàn tre
    'cay-xanh': {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#cfe0c4', '#c9b27a');
        for (let y = top + 6, r = 0; y < fl - 13; y += 7, r++) for (let k = r % 2 ? 5 : 1; k < w; k += 10) {
          R(g, x + k, y + 1, 2, 1, '#b5cfa8'); R(g, x + k + 1, y, 2, 1, '#b5cfa8'); R(g, x + k + 3, y + 2, 1, 1, '#a9c49a');
        }
        for (let k = 1; k < w; k += 3) R(g, x + k, fl - 9, 1, 6, '#a8915a');
      },
      floor(g, x, fl, w) {
        planks(g, x, fl, w, '#d9bd84', 14);
        for (let k = 6; k < w; k += 14) R(g, x + k, fl - 2, 2, 1, '#c4a66a');
      },
    },
    // Kem, ốp gỗ xanh rêu đóng khung kiểu Đông Dương; sàn gạch bông
    'dong-duong': {
      back(g, x, top, fl, w) {
        wallBase(g, x, top, fl, w, '#efe3c6', '#2f5d4f');
        R(g, x, fl - 12, w, 1, '#c9b48a');
        for (let k = 2; k < w - 4; k += 9) { R(g, x + k, fl - 8, 7, 1, '#4a7a69'); R(g, x + k, fl - 8, 1, 4, '#4a7a69'); R(g, x + k, fl - 5, 7, 1, '#1f4238'); R(g, x + k + 6, fl - 8, 1, 4, '#1f4238'); }
      },
      floor(g, x, fl, w) {
        R(g, x, fl - 3, w, 3, '#e8dcc0');
        for (let k = 0; k < w; k += 6) {
          R(g, x + k + 2, fl - 3, 2, 1, '#3d6b8f'); R(g, x + k + 1, fl - 2, 4, 1, '#b5543c'); R(g, x + k + 2, fl - 1, 2, 1, '#3d6b8f');
          R(g, x + k, fl - 2, 1, 1, '#3d6b8f');
        }
      },
    },
  };

  // ---------- Đồ đạc ----------
  const ART = {
    // Tranh nét mảnh trên giường; kệ treo tường (sách, bình cành khô); tủ thấp trắng + đèn bàn; cây trầu bà; thảm xám
    'toi-gian'(g, x, top, fl, lit) {
      box(g, x + 6, top + 14, 11, 10, '#2b2b33'); R(g, x + 7, top + 15, 9, 8, '#ffffff');                                   // tranh nét
      R(g, x + 9, top + 20, 2, 1, '#2b2b33'); R(g, x + 11, top + 19, 2, 1, '#2b2b33'); R(g, x + 13, top + 18, 1, 1, '#2b2b33'); R(g, x + 12, top + 17, 2, 2, '#e5a08a');
      for (const sy of [top + 20, top + 26]) { R(g, x + 44, sy, 14, 2, '#f7f5ef'); R(g, x + 44, sy + 2, 14, 1, '#c9c2b0'); }    // 2 kệ treo
      R(g, x + 45, top + 15, 2, 5, '#3d6fa8'); R(g, x + 47, top + 16, 2, 4, '#e8d9b0'); R(g, x + 49, top + 17, 1, 3, '#9aa3ad'); R(g, x + 50, top + 15, 2, 5, '#c9a46a');
      R(g, x + 54, top + 17, 3, 3, '#e9e2cf'); R(g, x + 54, top + 17, 3, 1, '#ffffff'); R(g, x + 55, top + 13, 1, 4, '#8a6a4a'); R(g, x + 53, top + 14, 1, 1, '#8a6a4a'); R(g, x + 56, top + 14, 1, 1, '#8a6a4a');
      R(g, x + 45, top + 23, 4, 3, '#9aa3ad'); R(g, x + 45, top + 23, 4, 1, '#c9d1d8'); R(g, x + 51, top + 22, 5, 4, '#6cc08b'); R(g, x + 52, top + 21, 3, 1, '#8fd6a6');
      box(g, x + 40, fl - 10, 18, 7, '#f4f1ea'); R(g, x + 41, fl - 7, 16, 1, '#d9d2c2'); R(g, x + 48, fl - 9, 1, 5, '#d9d2c2');   // tủ thấp
      R(g, x + 44, fl - 8, 2, 1, '#c9a46a'); R(g, x + 51, fl - 8, 2, 1, '#c9a46a'); R(g, x + 41, fl - 3, 1, 1, '#a8744f'); R(g, x + 56, fl - 3, 1, 1, '#a8744f');
      R(g, x + 54, fl - 13, 1, 3, '#2b2b33'); R(g, x + 53, fl - 13, 3, 1, '#2b2b33'); R(g, x + 52, fl - 16, 5, 3, lit ? '#fff4d6' : '#f4f1ea'); R(g, x + 52, fl - 16, 5, 1, '#ffffff');   // đèn bàn
      R(g, x + 42, fl - 12, 4, 2, '#e8d9b0'); R(g, x + 43, fl - 13, 2, 1, '#c9a46a');                                     // bát gốm
      R(g, x + 26, fl - 3, 13, 1, '#b8bcc0'); R(g, x + 27, fl - 2, 11, 1, '#a3a8ad');                                    // thảm
      box(g, x + 30, fl - 8, 6, 5, '#f4f1ea'); R(g, x + 31, fl - 6, 4, 1, '#d9d2c2');                                      // chậu trắng
      const lf = '#4f8f4a', lh = '#77b86e';
      R(g, x + 32, fl - 13, 1, 5, '#3f7a3a');
      R(g, x + 28, fl - 14, 4, 3, lf); R(g, x + 29, fl - 14, 2, 1, lh); R(g, x + 33, fl - 17, 4, 4, lf); R(g, x + 34, fl - 17, 2, 1, lh);
      R(g, x + 30, fl - 19, 3, 3, lf); R(g, x + 31, fl - 19, 1, 1, lh); R(g, x + 34, fl - 12, 3, 2, lf);
      R(g, x + 35, fl - 15, 1, 1, '#f1ede4');                                                                              // lỗ lá trầu bà
    },
    // Tranh khung vàng chạm; bàn gỗ chân tiện + radio cũ; thùng đĩa than; đèn cây chao tua rua; thảm đỏ có tua
    vintage(g, x, top, fl, lit) {
      R(g, x + 6, top + 12, 13, 11, '#c9a24a'); R(g, x + 6, top + 12, 13, 1, '#f2d27a'); R(g, x + 6, top + 22, 13, 1, '#8a6a2a');   // khung vàng
      R(g, x + 6, top + 12, 1, 1, '#f2d27a'); R(g, x + 18, top + 12, 1, 1, '#f2d27a');
      R(g, x + 8, top + 14, 9, 7, '#a9c9d8'); R(g, x + 8, top + 18, 9, 3, '#6b8f5a'); R(g, x + 11, top + 17, 4, 1, '#7a9a62');
      R(g, x + 14, top + 15, 2, 2, '#f2c14e'); R(g, x + 9, top + 19, 1, 2, '#5b3a24');
      R(g, x + 26, fl - 3, 26, 1, '#9a3a30'); R(g, x + 27, fl - 2, 24, 1, '#7a2a24');                                     // thảm đỏ
      for (let k = 0; k < 24; k += 2) R(g, x + 27 + k, fl - 1, 1, 1, '#c9a46a');
      R(g, x + 30, fl - 3, 18, 1, '#b5543c');
      box(g, x + 36, fl - 12, 15, 3, '#7a4c30'); R(g, x + 37, fl - 9, 1, 6, '#5b3a24'); R(g, x + 49, fl - 9, 1, 6, '#5b3a24');   // bàn gỗ
      R(g, x + 37, fl - 6, 1, 1, '#8a5a3c'); R(g, x + 49, fl - 6, 1, 1, '#8a5a3c'); R(g, x + 38, fl - 5, 11, 1, '#5b3a24');
      box(g, x + 38, fl - 19, 11, 7, '#8a5a3c'); R(g, x + 39, fl - 18, 9, 1, '#c99a68');                                  // radio
      for (let k = 0; k < 4; k++) R(g, x + 39, fl - 17 + k, 4, 1, k % 2 ? '#5b3a24' : '#d9c39a');                         // lưới loa
      R(g, x + 44, fl - 17, 4, 2, lit ? '#ffe08a' : '#e8d9b0'); R(g, x + 45, fl - 16, 1, 1, '#c8362b');                  // mặt số
      R(g, x + 44, fl - 14, 1, 1, '#c9a24a'); R(g, x + 47, fl - 14, 1, 1, '#c9a24a');
      R(g, x + 46, fl - 22, 1, 3, '#3a2a22'); R(g, x + 47, fl - 23, 1, 1, '#3a2a22');                                      // ăng-ten
      const sleeve = ['#2f5d8f', '#c8362b', '#e0b04a', '#2b2b33', '#6b8f5a'];                                             // thùng đĩa than, bìa màu
      for (let k = 0; k < 5; k++) { R(g, x + 29 + k, fl - 11 + (k % 2), 1, 3, sleeve[k]); }
      box(g, x + 28, fl - 9, 7, 6, '#a8744f'); R(g, x + 30, fl - 7, 3, 1, '#7a4c30');
      R(g, x + 55, fl - 26, 1, 23, '#5b4636'); R(g, x + 53, fl - 4, 5, 1, '#3a2a22'); R(g, x + 54, fl - 5, 3, 1, '#5b4636');   // đèn cây
      R(g, x + 51, fl - 31, 9, 1, '#a8744f'); R(g, x + 52, fl - 30, 7, 3, lit ? '#ffd98a' : '#e0b45a'); R(g, x + 51, fl - 27, 9, 1, lit ? '#f2c14e' : '#c9963a');
      for (let k = 0; k < 9; k += 2) R(g, x + 51 + k, fl - 26, 1, 1, '#c9a24a');                                         // tua rua
    },
    // Dây đèn; ảnh polaroid kẹp dây trên giường; mây dán tường; tủ mint + đèn hồng + đồng hồ; gấu bông to; thảm tròn lông
    pastel(g, x, top, fl, lit, now, w) {
      const c = ['#f2b8c6', '#a8e0cf', '#ffe08a'], blink = Math.floor(now * 2);
      for (let k = 0; k < w - 8; k += 4) R(g, x + 4 + k, top + 4 + (k % 8 ? 1 : 0), 1, 1, (k / 4 + blink) % 3 === 0 && lit ? '#ffffff' : c[(k / 4) % 3]);
      for (let k = 0; k < 15; k++) R(g, x + 5 + k, top + 13 + (k > 3 && k < 11 ? 1 : 0), 1, 1, '#c9a4ae');               // dây kẹp ảnh
      for (let k = 0; k < 3; k++) { const px = x + 6 + k * 5, py = top + 14 + (k === 1 ? 1 : 0); R(g, px, py, 4, 5, '#ffffff'); R(g, px + 1, py + 1, 2, 2, c[k]); R(g, px + 1, py - 1, 1, 1, '#c98a5a'); }
      R(g, x + 46, top + 19, 8, 3, '#ffffff'); R(g, x + 47, top + 18, 3, 1, '#ffffff'); R(g, x + 51, top + 17, 2, 2, '#ffffff'); R(g, x + 46, top + 21, 8, 1, '#e4eef2');   // mây
      R(g, x + 56, top + 24, 1, 1, '#f2b8c6'); R(g, x + 55, top + 23, 3, 1, '#f2b8c6'); R(g, x + 43, top + 26, 2, 1, '#f2b8c6'); R(g, x + 43, top + 25, 1, 1, '#f2b8c6');   // tim
      R(g, x + 27, fl - 3, 18, 1, '#f9e0e8'); R(g, x + 28, fl - 2, 16, 1, '#f2c8d4'); for (let k = 0; k < 16; k += 2) R(g, x + 28 + k, fl - 4, 1, 1, '#f9e0e8');   // thảm lông
      box(g, x + 46, fl - 12, 11, 9, '#a8e0cf'); R(g, x + 47, fl - 8, 9, 1, '#86c4b0');                                   // tủ mint
      R(g, x + 50, fl - 10, 3, 1, '#f2b8c6'); R(g, x + 50, fl - 6, 3, 1, '#f2b8c6'); R(g, x + 47, fl - 3, 1, 1, '#86c4b0'); R(g, x + 55, fl - 3, 1, 1, '#86c4b0');
      R(g, x + 48, fl - 18, 5, 3, lit ? '#ffd6e0' : '#f2b8c6'); R(g, x + 48, fl - 15, 5, 1, '#e9a3b8'); R(g, x + 50, fl - 14, 1, 2, '#e9a3b8');   // đèn ngủ
      for (let k = 0; k < 5; k += 2) R(g, x + 48 + k, fl - 15, 1, 1, '#ffffff');
      R(g, x + 54, fl - 15, 3, 3, '#ffffff'); R(g, x + 55, fl - 14, 1, 1, '#e5534b'); R(g, x + 54, fl - 16, 1, 1, '#ffd166'); R(g, x + 56, fl - 16, 1, 1, '#ffd166');   // đồng hồ
      const b = '#c98a5a', bl = '#d9a070';                                                                                  // gấu bông to
      R(g, x + 35, fl - 9, 9, 6, b); R(g, x + 36, fl - 9, 7, 1, bl); R(g, x + 37, fl - 8, 5, 4, '#e8c09a');
      R(g, x + 36, fl - 15, 7, 6, bl); R(g, x + 35, fl - 16, 3, 3, b); R(g, x + 41, fl - 16, 3, 3, b); R(g, x + 36, fl - 15, 1, 1, '#e8c09a'); R(g, x + 42, fl - 15, 1, 1, '#e8c09a');
      R(g, x + 37, fl - 12, 1, 1, '#2b2b33'); R(g, x + 41, fl - 12, 1, 1, '#2b2b33'); R(g, x + 39, fl - 11, 1, 1, '#5b3a24'); R(g, x + 36, fl - 11, 1, 1, '#f2a0b0'); R(g, x + 42, fl - 11, 1, 1, '#f2a0b0');
      R(g, x + 38, fl - 10, 3, 1, '#f2b8c6'); R(g, x + 39, fl - 9, 1, 1, '#e9a3b8');                                     // nơ
      R(g, x + 29, fl - 7, 4, 3, '#f2b8c6'); R(g, x + 29, fl - 8, 1, 1, '#f2b8c6'); R(g, x + 32, fl - 8, 1, 1, '#f2b8c6'); R(g, x + 30, fl - 4, 2, 1, '#f2b8c6');   // gối tim
    },
    // Ô tiêu âm trên giường; đèn neon tia chớp + GG; bàn dài 2 màn hình, phím RGB; ghế gaming nhìn nghiêng; thùng máy quạt RGB; tai nghe treo; dải LED trần
    gaming(g, x, top, fl, lit, now, w) {
      const k = Math.floor(now * 1.5) % 4;
      for (let i = 0; i < w - 4; i += 2) R(g, x + 2 + i, top + 2, 2, 1, lit ? LED[(Math.floor(i / 6) + k) % 4] : '#3a3a52');   // dải LED trần
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {                                                             // ô tiêu âm
        const px = x + 5 + c * 5 + (r % 2 ? 2 : 0), py = top + 12 + r * 4;
        R(g, px, py, 4, 3, (r + c) % 2 ? '#3a3352' : '#30304a'); R(g, px, py, 4, 1, '#4a4466'); R(g, px + 3, py + 1, 1, 2, '#22222e');
      }
      const nc = lit ? '#ff5ce1' : '#6a3a66', nb = lit ? '#5ce8ff' : '#2f5a66', nx = x + 44, ny = top + 17;                  // neon
      R(g, nx + 2, ny, 2, 1, nc); R(g, nx + 1, ny + 1, 2, 1, nc); R(g, nx, ny + 2, 4, 1, nc); R(g, nx + 2, ny + 3, 2, 1, nc); R(g, nx + 1, ny + 4, 2, 1, nc);
      for (const gx of [nx + 6, nx + 11]) { R(g, gx, ny, 4, 1, nb); R(g, gx, ny + 1, 1, 3, nb); R(g, gx, ny + 4, 4, 1, nb); R(g, gx + 3, ny + 2, 1, 2, nb); R(g, gx + 2, ny + 2, 1, 1, nb); }   // chữ G
      box(g, x + 38, fl - 14, 17, 3, '#2b2b38'); R(g, x + 39, fl - 11, 1, 8, '#1a1a22'); R(g, x + 53, fl - 11, 1, 8, '#1a1a22');   // bàn
      R(g, x + 40, fl - 7, 13, 1, '#22222c');
      box(g, x + 39, fl - 23, 8, 7, '#1a1a22'); box(g, x + 47, fl - 23, 8, 7, '#1a1a22');                                // 2 màn hình
      R(g, x + 40, fl - 22, 6, 5, lit ? LED[k] : '#30304a'); R(g, x + 48, fl - 22, 6, 5, lit ? LED[(k + 2) % 4] : '#30304a');
      if (lit) { R(g, x + 41, fl - 21, 3, 1, '#ffffff'); R(g, x + 41, fl - 19, 4, 1, '#d6ccff'); R(g, x + 49, fl - 21, 2, 2, '#ffd166'); R(g, x + 49, fl - 18, 4, 1, '#e5534b'); }
      R(g, x + 42, fl - 16, 2, 2, '#1a1a22'); R(g, x + 50, fl - 16, 2, 2, '#1a1a22');
      for (let i = 0; i < 8; i++) R(g, x + 40 + i, fl - 15, 1, 1, lit ? LED[(i + k) % 4] : '#4b4b5e');                   // phím RGB
      R(g, x + 50, fl - 15, 2, 1, lit ? '#38c8ff' : '#4b4b5e');                                                           // chuột
      R(g, x + 47, fl - 25, 5, 1, '#22252b'); R(g, x + 47, fl - 24, 1, 2, '#22252b'); R(g, x + 51, fl - 24, 1, 2, '#22252b');   // tai nghe treo màn hình
      R(g, x + 47, fl - 22, 1, 1, lit ? '#5ce8ff' : '#3a3a52');
      R(g, x + 30, fl - 25, 5, 14, '#8a2420'); R(g, x + 31, fl - 25, 3, 13, '#c8362b'); R(g, x + 31, fl - 25, 3, 1, '#e5534b');   // ghế nghiêng: lưng ghế
      R(g, x + 32, fl - 23, 1, 10, '#22252b'); R(g, x + 31, fl - 21, 3, 1, '#22252b');
      R(g, x + 31, fl - 12, 9, 2, '#22252b'); R(g, x + 32, fl - 12, 7, 1, '#3a3d48'); R(g, x + 38, fl - 12, 2, 1, '#c8362b');   // nệm ngồi
      R(g, x + 35, fl - 14, 4, 1, '#3a3d48'); R(g, x + 38, fl - 14, 1, 2, '#3a3d48');                                     // tay vịn
      R(g, x + 35, fl - 10, 2, 5, '#4b4f5a'); R(g, x + 32, fl - 5, 8, 1, '#4b4f5a'); R(g, x + 32, fl - 4, 1, 1, '#1a1a22'); R(g, x + 39, fl - 4, 1, 1, '#1a1a22');   // chân ghế
      box(g, x + 55, fl - 18, 5, 15, '#1f1f28'); R(g, x + 56, fl - 17, 1, 13, '#3a3a52');                                // thùng máy
      for (const fy of [fl - 15, fl - 10]) R(g, x + 57, fy, 2, 2, lit ? LED[(k + (fy & 1)) % 4] : '#4b4b5e');
    },
    // Thước đo chiều cao; ảnh gia đình; thảm xốp ghép; thùng đồ chơi; cũi + chuông treo; bàn ăn nhỏ + ghế ăn dặm
    'gia-dinh'(g, x, top, fl, lit, now) {
      box(g, x + 7, top + 13, 11, 9, '#a8744f'); R(g, x + 8, top + 14, 9, 7, '#bfe0f0');                                // ảnh gia đình
      R(g, x + 9, top + 17, 2, 4, '#3d6fa8'); R(g, x + 9, top + 16, 2, 1, '#e8b896'); R(g, x + 12, top + 18, 2, 3, '#e5534b'); R(g, x + 12, top + 17, 2, 1, '#e8b896');
      R(g, x + 15, top + 19, 1, 2, '#ffd166'); R(g, x + 15, top + 18, 1, 1, '#e8b896');
      R(g, x + 57, top + 14, 2, fl - top - 24, '#ffffff'); for (let k = top + 15; k < fl - 10; k += 3) R(g, x + 57, k, 1, 1, '#e5534b');   // thước đo
      R(g, x + 56, top + 22, 1, 1, '#3d6fa8'); R(g, x + 56, top + 27, 1, 1, '#3d6fa8');
      const mat = ['#e5534b', '#6cc08b', '#7fc8f8', '#ffd166'];                                                            // thảm xốp
      for (let k = 0; k < 6; k++) { R(g, x + 27 + k * 4, fl - 3, 4, 2, mat[k % 4]); R(g, x + 27 + k * 4, fl - 3, 4, 1, P(mat[k % 4])[1]); R(g, x + 28 + k * 4, fl - 3, 1, 1, P(mat[k % 4])[3]); }
      box(g, x + 28, fl - 9, 8, 6, '#7fc8f8'); R(g, x + 29, fl - 7, 6, 1, '#5aa8d8');                                     // thùng đồ chơi
      R(g, x + 29, fl - 11, 3, 2, '#e5534b'); R(g, x + 29, fl - 11, 1, 1, '#ff8a80'); R(g, x + 33, fl - 12, 2, 3, '#ffd166'); R(g, x + 34, fl - 13, 2, 1, '#ffd166'); R(g, x + 35, fl - 12, 1, 1, '#f28a3a');   // bóng, vịt
      R(g, x + 38, fl - 16, 13, 1, '#f4f1ea'); R(g, x + 38, fl - 6, 13, 1, '#f4f1ea'); R(g, x + 38, fl - 16, 13, 1, '#ffffff');   // cũi
      for (let i = 0; i <= 12; i += 2) R(g, x + 38 + i, fl - 16, 1, 13, '#f4f1ea');
      R(g, x + 38, fl - 3, 1, 1, '#c9c2b0'); R(g, x + 50, fl - 3, 1, 1, '#c9c2b0');
      R(g, x + 39, fl - 10, 11, 4, '#9fd0f0'); R(g, x + 39, fl - 10, 11, 1, '#c4e4f6'); R(g, x + 41, fl - 12, 3, 2, '#ffe0c8'); R(g, x + 42, fl - 11, 1, 1, '#2b2b33');   // mền, em bé
      R(g, x + 44, top + 14, 1, fl - top - 33, '#c9c2b0'); R(g, x + 40, fl - 19, 9, 1, '#c9c2b0');                       // chuông treo
      const sw = Math.round(Math.sin(now * 1.5));
      R(g, x + 40 + sw, fl - 18, 2, 2, '#f2b8c6'); R(g, x + 43 + sw, fl - 18, 2, 2, '#ffd166'); R(g, x + 47 + sw, fl - 18, 2, 2, '#a8e0cf');
      box(g, x + 52, fl - 11, 7, 2, '#a8744f'); R(g, x + 53, fl - 9, 1, 6, '#7a4c30'); R(g, x + 57, fl - 9, 1, 6, '#7a4c30');   // bàn ăn nhỏ
      R(g, x + 53, fl - 13, 2, 2, '#f4f1ea'); R(g, x + 56, fl - 12, 2, 1, '#e5534b'); R(g, x + 55, fl - 14, 1, 2, '#9aa3ad');
    },
    // Tủ sắt 2 cánh; móc treo mũ bảo hiểm, áo mưa, nón; quạt đứng quay; ghế nhựa đỏ + nồi cơm điện; bình nước 20 lít; đồng hồ treo
    'tien-loi'(g, x, top, fl, lit, now) {
      R(g, x + 10, top + 12, 5, 1, '#c8362b'); R(g, x + 9, top + 13, 7, 5, '#c8362b'); R(g, x + 10, top + 18, 5, 1, '#c8362b');   // đồng hồ tròn
      R(g, x + 10, top + 13, 5, 5, '#ffffff'); R(g, x + 12, top + 14, 1, 2, '#2b2b33'); R(g, x + 13, top + 15, 1, 1, '#2b2b33');
      R(g, x + 28, top + 20, 18, 1, '#8a6a4a'); for (const hx of [30, 36, 42]) R(g, x + hx, top + 21, 1, 2, '#4b4f5a');   // thanh móc
      R(g, x + 28, top + 23, 5, 3, '#f2b705'); R(g, x + 29, top + 22, 3, 1, '#ffd166'); R(g, x + 27, top + 26, 6, 1, '#b5880a'); R(g, x + 29, top + 24, 3, 1, '#2b2b33');   // mũ bảo hiểm
      R(g, x + 34, top + 23, 5, 9, '#3d7fc4'); R(g, x + 35, top + 23, 3, 1, '#7fb8e8'); R(g, x + 34, top + 31, 5, 1, '#2f5f9a'); R(g, x + 36, top + 25, 1, 5, '#2f5f9a');   // áo mưa
      R(g, x + 40, top + 23, 5, 2, '#e8d9b0'); R(g, x + 39, top + 25, 7, 1, '#c9b27a');                                   // nón lá
      box(g, x + 46, fl - 25, 12, 22, '#6f8aa0'); R(g, x + 52, fl - 24, 1, 20, '#4f6a80');                               // tủ sắt
      for (let k = 0; k < 3; k++) { R(g, x + 48, fl - 22 + k * 2, 3, 1, '#4f6a80'); R(g, x + 54, fl - 22 + k * 2, 3, 1, '#4f6a80'); }
      R(g, x + 51, fl - 14, 1, 2, '#d9e1ec'); R(g, x + 53, fl - 14, 1, 2, '#d9e1ec'); R(g, x + 47, fl - 3, 1, 1, '#3a4a58'); R(g, x + 56, fl - 3, 1, 1, '#3a4a58');
      R(g, x + 48, fl - 28, 5, 3, '#9fc6d6'); R(g, x + 49, fl - 29, 3, 1, '#7fb0c6'); R(g, x + 54, fl - 27, 3, 2, '#e5534b');   // hộp trên tủ
      R(g, x + 41, fl - 4, 5, 1, '#9aa3ad'); R(g, x + 43, fl - 15, 1, 11, '#c9d1d8');                                    // quạt đứng
      box(g, x + 39, fl - 22, 9, 8, '#e9edf0'); R(g, x + 43, fl - 19, 1, 1, '#3d7fc4');
      if (Math.floor(now * 8) % 2) { R(g, x + 41, fl - 19, 5, 1, '#9fc6d6'); R(g, x + 43, fl - 21, 1, 5, '#9fc6d6'); }
      else { R(g, x + 41, fl - 21, 1, 1, '#9fc6d6'); R(g, x + 45, fl - 17, 1, 1, '#9fc6d6'); R(g, x + 45, fl - 21, 1, 1, '#9fc6d6'); R(g, x + 41, fl - 17, 1, 1, '#9fc6d6'); R(g, x + 42, fl - 20, 3, 3, '#c4dde8'); }
      R(g, x + 28, fl - 9, 9, 2, '#d94c3d'); R(g, x + 28, fl - 9, 9, 1, '#ef7a6a'); R(g, x + 29, fl - 7, 1, 4, '#b23a2e'); R(g, x + 35, fl - 7, 1, 4, '#b23a2e');   // ghế nhựa
      R(g, x + 30, fl - 6, 5, 1, '#b23a2e');
      box(g, x + 29, fl - 15, 7, 6, '#f4f1ea'); R(g, x + 30, fl - 15, 5, 1, '#c9c2b0'); R(g, x + 31, fl - 12, 2, 1, lit ? '#e5534b' : '#c9c2b0'); R(g, x + 32, fl - 16, 1, 1, '#9aa3ad');   // nồi cơm
      R(g, x + 37, fl - 11, 4, 8, '#9fd0f0'); R(g, x + 37, fl - 11, 4, 1, '#c4e4f6'); R(g, x + 38, fl - 13, 2, 2, '#3d7fc4'); R(g, x + 37, fl - 7, 4, 1, '#7fb8e8');   // bình nước 20 lít
    },
    // Màn phông (tường), đèn chữ LIVE; đèn vòng + điện thoại trên chân; bàn bày hàng; thùng các-tông đơn hàng; kệ hũ mỹ phẩm trên giường
    livestream(g, x, top, fl, lit, now) {
      const on = lit && Math.floor(now * 1.2) % 3 !== 2, lc = on ? '#ff4d5e' : '#8a3a48', lx = x + 45, ly = top + 15;   // đèn chữ LIVE
      R(g, lx - 1, ly - 1, 15, 7, '#2b2b33'); R(g, lx - 1, ly - 1, 15, 1, '#4b4b5e');
      R(g, lx, ly, 1, 5, lc); R(g, lx, ly + 4, 3, 1, lc);                                                                  // L
      R(g, lx + 4, ly, 1, 5, lc);                                                                                           // I
      R(g, lx + 6, ly, 1, 3, lc); R(g, lx + 8, ly, 1, 3, lc); R(g, lx + 7, ly + 3, 1, 2, lc);                              // V
      R(g, lx + 10, ly, 1, 5, lc); R(g, lx + 10, ly, 3, 1, lc); R(g, lx + 10, ly + 2, 2, 1, lc); R(g, lx + 10, ly + 4, 3, 1, lc);   // E
      R(g, x + 6, top + 17, 15, 2, '#f4f1ea'); R(g, x + 6, top + 19, 15, 1, '#c9c2b0');                                  // kệ hũ trên giường
      const jar = ['#f2b8c6', '#a8e0cf', '#ffd166', '#c9b8f0', '#7fc8f8'];
      for (let k = 0; k < 5; k++) { R(g, x + 7 + k * 3, top + 13 + (k % 2), 2, 4 - (k % 2), jar[k]); R(g, x + 7 + k * 3, top + 13 + (k % 2), 2, 1, '#ffffff'); }
      box(g, x + 27, fl - 9, 8, 6, '#c9a46a'); box(g, x + 28, fl - 14, 7, 5, '#d6b27a'); box(g, x + 29, fl - 18, 5, 4, '#c9a46a');   // thùng đơn hàng
      R(g, x + 30, fl - 9, 1, 6, '#e8d9b0'); R(g, x + 31, fl - 14, 1, 5, '#e8d9b0'); R(g, x + 28, fl - 7, 3, 2, '#f4f1ea');
      R(g, x + 38, fl - 4, 7, 1, '#3a3a48'); R(g, x + 41, fl - 20, 1, 16, '#3a3a48'); R(g, x + 39, fl - 5, 1, 1, '#3a3a48'); R(g, x + 44, fl - 5, 1, 1, '#3a3a48');   // chân đèn
      const ring = lit ? '#fff8e8' : '#d9d2c2', rc = lit ? '#ffffff' : '#bfb8a8';                                         // đèn vòng
      R(g, x + 38, fl - 30, 7, 1, ring); R(g, x + 38, fl - 22, 7, 1, ring); R(g, x + 37, fl - 29, 1, 7, ring); R(g, x + 45, fl - 29, 1, 7, ring);
      R(g, x + 38, fl - 29, 1, 1, rc); R(g, x + 44, fl - 23, 1, 1, rc);
      R(g, x + 40, fl - 28, 3, 5, '#22252b'); R(g, x + 41, fl - 27, 1, 3, lit ? '#7fc8f8' : '#3a3d48');                  // điện thoại
      box(g, x + 46, fl - 11, 13, 3, '#f4f1ea'); R(g, x + 47, fl - 8, 1, 5, '#c9c2b0'); R(g, x + 57, fl - 8, 1, 5, '#c9c2b0');   // bàn bày hàng
      R(g, x + 48, fl - 15, 2, 4, '#f2b8c6'); R(g, x + 48, fl - 16, 2, 1, '#2b2b33'); R(g, x + 51, fl - 14, 3, 3, '#ffd166'); R(g, x + 51, fl - 14, 3, 1, '#fff1b0');
      R(g, x + 55, fl - 16, 2, 5, '#a8e0cf'); R(g, x + 55, fl - 17, 2, 1, '#f4f1ea'); R(g, x + 49, fl - 8, 6, 2, '#e9a3c8');
    },
    // Chậu treo dây macrame từ trần, dây leo; kệ sen đá trên giường; ghế mây; cây cau trong giỏ cói; bình tưới
    'cay-xanh'(g, x, top, fl, lit, now) {
      for (const [hx, len] of [[31, 14], [50, 10]]) {                                                                     // chậu treo
        R(g, x + hx, top + 2, 1, len, '#c9b27a'); R(g, x + hx - 2, top + 2 + len, 5, 1, '#c9b27a');
        R(g, x + hx - 2, top + 3 + len, 5, 3, '#b0563c'); R(g, x + hx - 2, top + 3 + len, 5, 1, '#d07a5a');
        R(g, x + hx - 4, top + len, 9, 3, '#5f9e58'); R(g, x + hx - 3, top + len - 1, 3, 1, '#77b86e');
        for (let k = 0; k < 7; k += 2) R(g, x + hx - 3, top + 6 + len + k, 1, 2, '#5f9e58');
        for (let k = 0; k < 5; k += 2) R(g, x + hx + 3, top + 6 + len + k, 1, 2, '#4f8f4a');
      }
      R(g, x + 6, top + 19, 15, 2, '#c9a46a'); R(g, x + 6, top + 21, 15, 1, '#8a6a4a');                                  // kệ sen đá
      for (let k = 0; k < 4; k++) { R(g, x + 7 + k * 4, top + 16, 3, 3, ['#d07a5a', '#f4f1ea', '#c9a46a', '#d07a5a'][k]); R(g, x + 7 + k * 4, top + 14, 3, 2, ['#8fbf7a', '#a9c99a', '#6cc08b', '#b5d19a'][k]); }
      const ra = '#c9a46a', rd = '#a8844a';                                                                                 // ghế mây
      R(g, x + 35, fl - 20, 11, 2, ra); R(g, x + 34, fl - 18, 2, 9, ra); R(g, x + 45, fl - 18, 2, 9, ra);
      for (let k = 0; k < 9; k += 2) R(g, x + 36 + k, fl - 18, 1, 6, rd);
      R(g, x + 36, fl - 18, 9, 6, '#d9bd84'); for (let k = 0; k < 9; k += 2) R(g, x + 36 + k, fl - 17 + (k % 4 ? 1 : 0), 1, 1, rd);
      R(g, x + 34, fl - 11, 13, 3, ra); R(g, x + 35, fl - 11, 11, 1, '#e0c48a'); R(g, x + 36, fl - 10, 9, 1, '#f4f1ea');   // nệm ngồi
      R(g, x + 35, fl - 8, 1, 5, rd); R(g, x + 45, fl - 8, 1, 5, rd); R(g, x + 38, fl - 14, 4, 3, '#8fbf7a');
      box(g, x + 50, fl - 9, 8, 6, '#c9a46a'); for (let k = 0; k < 6; k += 2) R(g, x + 51 + k, fl - 7, 1, 3, '#a8844a');    // giỏ cói + cây cau
      R(g, x + 53, fl - 22, 1, 13, '#7a6a3a');
      for (const [dx, dy, l] of [[-5, -24, 5], [1, -25, 5], [-4, -19, 4], [1, -20, 5], [-3, -14, 3], [1, -15, 4]]) {
        R(g, x + 53 + dx, fl + dy, l, 1, '#4f8f4a'); R(g, x + 53 + dx + (dx < 0 ? 0 : l - 1), fl + dy + 1, 1, 1, '#4f8f4a');
      }
      R(g, x + 52, fl - 25, 3, 1, '#77b86e');
      R(g, x + 28, fl - 7, 5, 4, '#6cc08b'); R(g, x + 28, fl - 7, 5, 1, '#8fd6a6'); R(g, x + 33, fl - 7, 2, 1, '#6cc08b'); R(g, x + 26, fl - 6, 2, 1, '#4f9e6a');   // bình tưới
    },
    // Đèn lồng lụa đỏ treo trần; tranh sơn mài trên giường; ghế bành gỗ + gối; bình gốm xanh trắng cắm sen; bình phong gỗ sơn mài
    'dong-duong'(g, x, top, fl, lit, now) {
      const sw = Math.round(Math.sin(now * 0.8) * 0.6);
      R(g, x + 48, top, 1, 8, '#5b3a24');                                                                                  // đèn lồng
      R(g, x + 45 + sw, top + 8, 7, 1, '#c9a24a'); R(g, x + 44 + sw, top + 9, 9, 6, lit ? '#ff6a4a' : '#c8362b'); R(g, x + 45 + sw, top + 9, 2, 6, lit ? '#ff9a6a' : '#e5534b');
      R(g, x + 44 + sw, top + 11, 9, 1, '#a82a22'); R(g, x + 44 + sw, top + 13, 9, 1, '#a82a22'); R(g, x + 45 + sw, top + 15, 7, 1, '#c9a24a');
      R(g, x + 48 + sw, top + 16, 1, 3, '#c9a24a'); R(g, x + 47 + sw, top + 19, 3, 1, '#c8362b');
      box(g, x + 6, top + 12, 14, 10, '#1a1a22'); R(g, x + 7, top + 13, 12, 8, '#2a1a14');                                // tranh sơn mài
      R(g, x + 8, top + 18, 10, 3, '#3a2a1a'); R(g, x + 9, top + 15, 2, 2, '#e0b04a'); R(g, x + 13, top + 16, 3, 1, '#c8362b'); R(g, x + 12, top + 17, 5, 1, '#8a2a1a');
      R(g, x + 15, top + 14, 1, 2, '#f2d27a'); R(g, x + 16, top + 13, 1, 1, '#f2d27a'); R(g, x + 9, top + 19, 1, 2, '#c9a24a');
      box(g, x + 51, fl - 26, 8, 23, '#4a2c1e');                                                                          // bình phong
      for (const py of [fl - 24, fl - 15]) { R(g, x + 52, py, 6, 8, '#2a1a14'); R(g, x + 53, py + 2, 3, 3, '#c9a24a'); R(g, x + 54, py + 5, 2, 2, '#8a2a1a'); }
      R(g, x + 54, fl - 25, 1, 22, '#3a2016');
      const wd = '#5b3424';                                                                                                // ghế bành
      R(g, x + 35, fl - 21, 12, 2, wd); R(g, x + 35, fl - 21, 12, 1, '#7a4c30'); R(g, x + 35, fl - 19, 2, 9, wd); R(g, x + 45, fl - 19, 2, 9, wd);
      R(g, x + 37, fl - 19, 8, 7, '#d9c39a'); for (let k = 0; k < 8; k += 2) R(g, x + 37 + k, fl - 18 + (k % 4 ? 1 : 0), 1, 5, '#c9ad7a');   // lưng mây
      R(g, x + 34, fl - 12, 14, 3, wd); R(g, x + 35, fl - 12, 12, 1, '#7a4c30'); R(g, x + 36, fl - 14, 10, 2, '#2f5d4f'); R(g, x + 36, fl - 14, 10, 1, '#4a7a69');   // nệm xanh rêu
      R(g, x + 39, fl - 17, 4, 3, '#c8362b'); R(g, x + 40, fl - 16, 2, 1, '#e0b04a');                                     // gối thêu
      R(g, x + 35, fl - 9, 1, 6, wd); R(g, x + 46, fl - 9, 1, 6, wd); R(g, x + 34, fl - 4, 2, 1, wd); R(g, x + 45, fl - 4, 2, 1, wd);
      R(g, x + 28, fl - 12, 6, 9, '#f4f1ea'); R(g, x + 29, fl - 13, 4, 1, '#f4f1ea'); R(g, x + 28, fl - 12, 1, 9, '#d9d2c2');   // bình gốm xanh trắng
      R(g, x + 29, fl - 10, 4, 1, '#3d6b8f'); R(g, x + 30, fl - 8, 2, 2, '#3d6b8f'); R(g, x + 29, fl - 5, 4, 1, '#3d6b8f');
      R(g, x + 30, fl - 18, 1, 5, '#4f8f4a'); R(g, x + 32, fl - 20, 1, 7, '#4f8f4a');                                     // sen
      R(g, x + 29, fl - 20, 3, 2, '#f2b8c6'); R(g, x + 30, fl - 21, 1, 1, '#ffffff'); R(g, x + 31, fl - 23, 3, 3, '#f2a0b8'); R(g, x + 32, fl - 24, 1, 1, '#ffd6e0');
      R(g, x + 33, fl - 16, 3, 2, '#5f9e58');
    },
  };

  function back(g, r, setId) { const f = ROOM[setId]; if (f) f.back(g, r.x, r.top, r.bottom, r.w); return !!f; }
  function floor(g, r, setId) { const f = ROOM[setId]; if (f) f.floor(g, r.x, r.bottom, r.w); return !!f; }
  function draw(g, r, setId, t, lit, now) {
    const f = ART[setId];
    if (f) f(g, r.x, r.top, r.bottom, !!lit, now || performance.now() / 1000, r.w);
  }

  // Ánh đèn ban đêm (người ở đang ở nhà, đèn bật): Gaming tím xanh khắp phòng; livestream đèn vòng trắng; Đông Dương đèn lồng đỏ cam
  const GLOW = {
    gaming(g, x, top, fl, w, n, now) {
      const k = Math.floor(now * 1.5) % 4, c = k % 2 ? 'rgba(110, 70, 255, ' : 'rgba(60, 130, 255, ';
      g.fillStyle = c + 0.16 * n + ')'; g.fillRect(x, top, w, fl - top);
      g.fillStyle = c + 0.4 * n + ')'; g.fillRect(x + 22, top + 8, 18, 12);                                                 // cửa sổ
    },
    livestream(g, x, top, fl, w, n) {
      g.fillStyle = 'rgba(255, 246, 225, ' + 0.22 * n + ')'; g.fillRect(x + 30, fl - 34, 24, 31);
      g.fillStyle = 'rgba(255, 246, 225, ' + 0.2 * n + ')'; g.fillRect(x + 22, top + 8, 18, 12);
    },
    'dong-duong'(g, x, top, fl, w, n) {
      g.fillStyle = 'rgba(255, 120, 60, ' + 0.14 * n + ')'; g.fillRect(x + 36, top, 24, fl - top);
      g.fillStyle = 'rgba(255, 140, 70, ' + 0.22 * n + ')'; g.fillRect(x + 42, top + 6, 13, 12);
    },
  };
  function glow(g) {
    if (!DTC.Furnish || !DTC.Furnish.on || DTC.Clock.night < 0.3 || DTC.BigEvents.blackout) return;
    const now = performance.now() / 1000, P2 = DTC.People, n = DTC.Clock.night;
    for (const L of DTC.House.builtLayouts()) {
      const st = DTC.House.get(L.id), f = st && GLOW[st.set];
      if (!f || !st.tenant || (L.apt && DTC.Apts.closed(L.id)) || !(P2 && P2.lampOn(L.id))) continue;
      g.save();
      g.globalCompositeOperation = 'lighter';
      f(g, L.apt ? L.x + L.half : L.x, L.top, L.bottom, L.apt ? L.half : L.w, n, now);
      g.restore();
    }
  }

  // Bảng "CÒN PHÒNG" treo trên song cổng (có phòng trống). Metro chạy: thêm dòng "GẦN GA 5 PHÚT"
  function sign(g) {
    if (!DTC.Ads || !DTC.Ads.signUp) return;
    const D = DTC.data.house, G = DTC.Scene && DTC.Scene.gateBox ? DTC.Scene.gateBox() : D.gate, ga = DTC.Ads.signGa;
    const w = Math.max(G.w - 8, 26), x = Math.round(G.x + G.w / 2 - w / 2), y = D.ceilY + 18, h = ga ? 14 : 9;   // cổng hẹp (mở rộng đường): bảng vẫn đủ chữ
    R(g, x + 3, y - 3, 1, 3, '#4b4f5a'); R(g, x + w - 4, y - 3, 1, 3, '#4b4f5a');           // dây treo
    R(g, x, y, w, h, '#f4f1ea'); R(g, x, y, w, 1, '#ffffff'); R(g, x, y + h - 1, w, 1, '#c9c2b0');
    R(g, x, y, 1, h, '#c8362b'); R(g, x + w - 1, y, 1, h, '#c8362b');
    g.save();
    g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8362b';
    g.fillText('CÒN PHÒNG', x + w / 2, y + 6.5);
    if (ga) { g.fillStyle = '#2f6e5a'; g.fillText('GẦN GA 5\'', x + w / 2, y + 12); }
    g.restore();
  }

  // Ảnh xem trước cho bảng phòng: một phòng trống có bộ này (tường, sàn, cửa sổ, bóng đèn, giường, đồ đạc)
  const cache = {};
  function preview(setId, lit) {
    const key = setId + (lit ? ':on' : '');
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = 60; c.height = 46;
    const g = c.getContext('2d'), fl = 46, b = BED[setId], r = { x: 0, w: 60, top: 0, bottom: fl };
    if (!back(g, r, setId)) { R(g, 0, 0, 60, 46, '#efe4cf'); R(g, 0, 0, 60, 2, '#d9c9aa'); R(g, 0, fl - 10, 60, 1, '#d9c9aa'); R(g, 0, fl - 9, 60, 6, '#e6d8bc'); }
    if (!floor(g, r, setId)) { R(g, 0, fl - 3, 60, 3, '#b58f6a'); R(g, 0, fl - 3, 60, 1, '#c9a47e'); }
    R(g, 21, 7, 20, 14, '#7a5a40'); R(g, 22, 8, 18, 12, lit ? '#34406a' : '#aad6e6');                         // cửa sổ
    for (let k = 3; k < 19; k += 3) R(g, 21 + k, 8, 1, 12, '#4b4f5a');
    R(g, 30, 0, 1, 3, '#5b4636'); R(g, 29, 3, 3, 2, lit ? '#fff1b0' : '#d8d2c0');                              // bóng đèn
    draw(g, r, setId, null, !!lit, 0);
    if (b) {                                                                                                      // giường
      const wr = P(b.wood), sh = P(b.sheet);
      R(g, 4, fl - 7, 22, 4, b.wood); R(g, 4, fl - 4, 2, 1, wr[3]); R(g, 24, fl - 4, 2, 1, wr[3]); R(g, 4, fl - 13, 2, 8, b.wood);
      R(g, 5, fl - 10, 21, 3, '#ece6d8'); R(g, 5, fl - 10, 21, 1, '#f8f4ea'); R(g, 6, fl - 12, 6, 3, '#ffffff'); R(g, 6, fl - 10, 6, 1, '#d9d2c2');
      R(g, 18, fl - 12, 7, 3, sh[2]); R(g, 18, fl - 12, 7, 1, sh[1]);
    }
    if (lit) { g.fillStyle = 'rgba(20, 24, 50, 0.25)'; g.globalCompositeOperation = 'multiply'; g.fillRect(0, 0, 60, 46); g.globalCompositeOperation = 'source-over'; }
    return (cache[key] = c);
  }

  DTC.FurnishArt = { back, floor, draw, preview, bed: id => BED[id] || null };

  DTC.module('FurnishScene', {
    init() {
      DTC.Render.layer('bang-con-phong', 10.5, sign);
      DTC.Render.layer('den-bo', 45.9, glow);
    },
  });
})();
