// Hình minh hoạ nâng cấp:
//   1. Icon 16×16 cho từng dòng + cấp (hiện trong bảng phòng, bảng nâng cấp chung): DTC.Art.icon(dòng, cấp)
//   2. Vẽ nâng cấp lên cảnh dãy trọ: DTC.Art.room(...) trong phòng, DTC.Art.shared(...) cho cả dãy
// Thêm cấp mới trong data/upgrades.js thì thêm hàm vẽ cùng id + cấp ở ICON và trong room()/shared().
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const ramp = c => DTC.Palette.ramp(c);
  const D = () => DTC.data.house;

  // Hộp có viền theo màu (tông viền của chính màu đó) + mặt sáng phía trên
  function box(g, x, y, w, h, c) {
    const p = ramp(c);
    R(g, x, y, w, h, p[4]); R(g, x + 1, y + 1, w - 2, h - 2, p[2]); R(g, x + 1, y + 1, w - 2, 1, p[1]); R(g, x + 1, y + h - 2, w - 2, 1, p[3]);
  }
  // Sóng wifi: các vòng cung đồng tâm, tâm ở (cx, y) — n vòng
  function waves(g, cx, y, n, c = '#3d6fa8') {
    R(g, cx - 1, y, 2, 1, c);
    for (let k = 1; k <= n; k++) {
      const w = 2 + k * 4;
      R(g, cx - w / 2 + 1, y - k * 2, w - 2, 1, c); R(g, cx - w / 2, y - k * 2 + 1, 1, 1, c); R(g, cx + w / 2 - 1, y - k * 2 + 1, 1, 1, c);
    }
  }
  const WHITE = '#eef2f5', WOOD = '#a8744f', BLUE = '#7fc8f8', GREEN = '#5f9e58', RED = '#e5534b', YEL = '#ffd166', DARK = '#3a3a44';

  // ================= ICON 16×16 =================
  const ICON = {
    'lam-mat': [
      g => { R(g, 7, 0, 2, 4, '#5b4636'); box(g, 5, 3, 6, 3, '#9aa3ad'); R(g, 0, 5, 6, 2, WOOD); R(g, 10, 5, 6, 2, WOOD); R(g, 0, 5, 6, 1, '#c9946a'); R(g, 10, 5, 6, 1, '#c9946a'); R(g, 6, 7, 4, 2, YEL); for (let k = 0; k < 3; k++) R(g, 3 + k * 4, 11 + (k % 2), 2, 1, BLUE); },
      g => { box(g, 1, 3, 14, 7, WHITE); R(g, 2, 7, 12, 1, '#b8c2c9'); R(g, 12, 4, 2, 1, '#6cc08b'); for (let k = 0; k < 4; k++) { R(g, 2 + k * 4, 11, 2, 1, BLUE); R(g, 3 + k * 4, 13, 2, 1, BLUE); } },
      g => { box(g, 0, 3, 16, 7, WHITE); R(g, 1, 8, 14, 1, '#3d6fa8'); R(g, 10, 4, 4, 2, '#2b2b33'); R(g, 11, 4, 1, 1, '#7fe0ff'); R(g, 13, 5, 1, 1, '#7fe0ff'); R(g, 2, 4, 3, 2, '#6cc08b'); R(g, 3, 5, 1, 2, '#2f7a4c'); for (let k = 0; k < 4; k++) R(g, 2 + k * 4, 12, 3, 1, BLUE); },
    ],
    'nuoc-nong': [
      g => { box(g, 4, 1, 8, 11, WHITE); R(g, 6, 4, 4, 2, RED); R(g, 7, 12, 1, 3, '#9aa3ad'); R(g, 9, 12, 1, 3, '#3d6fa8'); },
      g => { box(g, 0, 2, 8, 12, WHITE); R(g, 2, 5, 4, 2, RED); R(g, 8, 3, 5, 1, '#9aa3ad'); R(g, 12, 3, 1, 3, '#9aa3ad'); box(g, 10, 5, 5, 3, '#9aa3ad'); for (let k = 0; k < 3; k++) R(g, 10 + k * 2, 9 + (k % 2) * 2, 1, 2, BLUE); },
      g => { R(g, 12, 0, 3, 3, YEL); R(g, 14, 4, 2, 1, YEL); R(g, 10, 1, 1, 1, YEL); for (let k = 0; k < 4; k++) R(g, 1 + k * 2, 13 - k * 2, 11 - k * 0, 2, k % 2 ? '#3d6fa8' : '#2f4f8a'); R(g, 1, 6, 11, 1, '#9fc6d6'); box(g, 2, 2, 9, 4, WHITE); },
    ],
    'noi-that': [
      g => { box(g, 1, 7, 7, 8, '#9aa3ad'); R(g, 2, 8, 5, 2, '#f28bc0'); R(g, 10, 1, 2, 9, '#6b4430'); box(g, 7, 1, 9, 4, '#f28bc0'); R(g, 3, 11, 3, 1, '#c9d1d8'); },
      g => { R(g, 0, 6, 2, 9, '#8a5a3c'); box(g, 1, 9, 10, 4, '#ece6d8'); R(g, 2, 8, 3, 2, '#ffffff'); R(g, 6, 9, 5, 3, '#5bb8f0'); R(g, 1, 13, 10, 2, '#8a5a3c'); box(g, 11, 2, 5, 13, WOOD); R(g, 13, 7, 1, 2, '#3a2a22'); },
      g => { box(g, 1, 1, 7, 6, '#c9a24a'); R(g, 2, 2, 5, 4, '#7fc8f8'); R(g, 3, 4, 3, 2, '#6cc08b'); const c = [RED, YEL, '#6cf08b', BLUE]; for (let k = 0; k < 4; k++) R(g, 9 + k * 2, 2 + (k % 2), 1, 1, c[k]); R(g, 0, 14, 16, 2, '#b0444f'); R(g, 2, 14, 12, 1, '#d9707a'); R(g, 11, 9, 3, 5, '#b0563c'); R(g, 10, 6, 5, 4, GREEN); },
    ],
    'khong-gian': [
      g => { box(g, 4, 5, 12, 3, '#8a5a3c'); R(g, 4, 2, 12, 1, '#6b4430'); for (let x = 5; x < 16; x += 4) R(g, x, 2, 1, 3, '#6b4430'); R(g, 1, 6, 1, 10, '#6b4430'); R(g, 4, 8, 1, 8, '#6b4430'); for (let y = 9; y < 16; y += 3) R(g, 1, y, 4, 1, '#6b4430'); R(g, 6, 3, 6, 2, '#ece6d8'); },
      g => { R(g, 0, 0, 16, 3, '#93a6b0'); R(g, 5, 0, 7, 3, '#bfe6f5'); R(g, 6, 3, 5, 1, 'rgba(255,240,170,0.9)'); R(g, 5, 4, 7, 1, 'rgba(255,240,170,0.6)'); box(g, 3, 9, 13, 3, '#8a5a3c'); R(g, 1, 10, 1, 6, '#6b4430'); R(g, 3, 12, 1, 4, '#6b4430'); for (let y = 12; y < 16; y += 3) R(g, 1, y, 3, 1, '#6b4430'); R(g, 6, 7, 6, 2, '#ece6d8'); },
    ],
    wifi: [
      g => { box(g, 3, 10, 10, 4, DARK); R(g, 5, 12, 1, 1, '#6cf08b'); R(g, 11, 6, 1, 4, DARK); waves(g, 7, 7, 2); },
      g => { box(g, 2, 9, 12, 4, DARK); R(g, 4, 11, 1, 1, '#6cf08b'); R(g, 6, 11, 1, 1, '#6cf08b'); R(g, 3, 5, 1, 4, DARK); R(g, 12, 5, 1, 4, DARK); R(g, 0, 14, 16, 1, '#e8833a'); waves(g, 8, 7, 3); },
      g => { for (const [x, y] of [[0, 10], [10, 10], [5, 3]]) { box(g, x, y, 6, 4, WHITE); R(g, x + 2, y + 1, 2, 1, '#6cf08b'); } R(g, 6, 9, 1, 2, '#3d6fa8'); R(g, 9, 9, 1, 2, '#3d6fa8'); R(g, 7, 12, 2, 1, '#3d6fa8'); },
    ],
    'an-ninh': [
      g => { R(g, 5, 2, 6, 1, '#9aa3ad'); R(g, 4, 3, 1, 5, '#9aa3ad'); R(g, 11, 3, 1, 5, '#9aa3ad'); box(g, 2, 7, 12, 8, '#e0a43a'); R(g, 7, 10, 2, 3, '#3a2a22'); },
      g => { box(g, 3, 4, 11, 6, WHITE); R(g, 1, 6, 3, 3, DARK); R(g, 2, 7, 1, 1, '#7fe0ff'); R(g, 12, 5, 1, 1, RED); R(g, 11, 10, 2, 4, '#9aa3ad'); R(g, 9, 13, 6, 1, '#9aa3ad'); },
      g => { box(g, 3, 1, 10, 14, '#4b4f5a'); R(g, 5, 3, 6, 3, '#7fe0ff'); for (let y = 8; y < 14; y += 2) R(g, 5, y, 6, 1, '#7fc8f8'); R(g, 6, 9, 4, 1, '#4b4f5a'); R(g, 7, 11, 2, 1, '#4b4f5a'); },
    ],
    'giat-phoi': [
      g => { R(g, 1, 3, 1, 12, '#9aa3ad'); R(g, 14, 3, 1, 12, '#9aa3ad'); R(g, 1, 3, 14, 1, '#9aa3ad'); R(g, 1, 8, 14, 1, '#9aa3ad'); box(g, 3, 4, 4, 4, RED); box(g, 9, 4, 4, 4, BLUE); box(g, 5, 9, 5, 4, YEL); },
      g => { box(g, 2, 1, 12, 14, WHITE); R(g, 3, 2, 10, 2, '#c9d1d8'); R(g, 11, 2, 1, 1, '#6cc08b'); box(g, 4, 6, 8, 7, '#7fa9bd'); R(g, 6, 8, 4, 3, '#bfe6f5'); },
      g => { box(g, 2, 0, 12, 8, WHITE); box(g, 5, 2, 6, 5, '#e8b070'); box(g, 2, 8, 12, 8, WHITE); box(g, 5, 9, 6, 6, '#7fa9bd'); R(g, 0, 2, 1, 1, '#ffb070'); R(g, 15, 4, 1, 1, '#ffb070'); },
    ],
    'cay-xanh': [
      g => { box(g, 4, 10, 8, 6, '#b0563c'); R(g, 3, 4, 10, 6, GREEN); R(g, 5, 2, 6, 3, '#77b86e'); R(g, 6, 5, 2, 2, '#8fd08a'); },
      g => { box(g, 1, 11, 6, 5, '#b0563c'); R(g, 0, 6, 8, 5, GREEN); R(g, 2, 4, 4, 2, '#77b86e'); const c = [RED, YEL, '#6cf08b', BLUE, RED]; R(g, 8, 2, 8, 1, '#3a3a44'); for (let k = 0; k < 5; k++) R(g, 8 + k * 2 - (k > 3 ? 1 : 0), 3, 1, 2, c[k]); },
      g => { R(g, 0, 0, 16, 2, '#8a5a3c'); for (const x of [1, 7, 12]) { R(g, x + 1, 2, 1, 2, '#5b4636'); box(g, x, 4, 4, 3, '#b0563c'); R(g, x, 7, 1, 3, GREEN); R(g, x + 3, 7, 1, 4, GREEN); } box(g, 2, 12, 12, 2, '#9a9aa6'); R(g, 3, 14, 2, 2, '#7a7a86'); R(g, 11, 14, 2, 2, '#7a7a86'); },
    ],
    'mai-che': [
      g => { for (let k = 0; k < 4; k++) { R(g, k * 4, 3, 4, 4, k % 2 ? '#f4f1ea' : '#3f9b5f'); R(g, k * 4 + 1, 7, 2, 1, k % 2 ? '#d9d2c2' : '#2f7a4c'); } R(g, 0, 2, 16, 1, '#5b4636'); for (let k = 0; k < 3; k++) R(g, 3 + k * 5, 10 + (k % 2) * 2, 1, 2, BLUE); },
      g => { R(g, 0, 2, 16, 3, '#5fa8c8'); R(g, 0, 2, 16, 1, '#9fd6ea'); R(g, 1, 5, 1, 11, '#6b6f78'); R(g, 14, 5, 1, 11, '#6b6f78'); R(g, 4, 14, 2, 2, '#2b2b33'); R(g, 9, 14, 2, 2, '#2b2b33'); R(g, 5, 11, 5, 2, '#3f9b5f'); box(g, 10, 7, 4, 4, '#e0a43a'); },
    ],
    'san-thuong': [
      g => { R(g, 0, 2, 16, 1, '#3a3a44'); const c = [RED, YEL, '#6cf08b', BLUE]; for (let k = 0; k < 4; k++) R(g, 1 + k * 4, 3 + (k % 2), 2, 2, c[k]);
        box(g, 1, 10, 6, 3, RED); R(g, 2, 13, 1, 3, '#a8362f'); R(g, 5, 13, 1, 3, '#a8362f'); box(g, 9, 10, 6, 3, '#3d8fd0'); R(g, 10, 13, 1, 3, '#2a6aa0'); R(g, 13, 13, 1, 3, '#2a6aa0'); },
      g => { for (const x of [0, 8]) { box(g, x, 10, 8, 6, WHITE); R(g, x + 1, 6, 6, 4, GREEN); R(g, x + 2, 4, 1, 2, '#77b86e'); R(g, x + 5, 5, 1, 2, '#8fd08a'); } R(g, 3, 2, 10, 1, '#3a3a44'); },
      g => { R(g, 0, 1, 16, 3, '#5fa8c8'); R(g, 0, 1, 16, 1, '#9fd6ea'); R(g, 1, 4, 1, 12, '#6b6f78'); R(g, 14, 4, 1, 12, '#6b6f78');
        box(g, 3, 10, 10, 3, WOOD); R(g, 4, 13, 1, 3, '#7a5236'); R(g, 11, 13, 1, 3, '#7a5236'); R(g, 5, 8, 2, 2, YEL); R(g, 9, 8, 2, 2, '#e8833a'); },
    ],
    // Sửa chữa, trần dột
    'sua-co-ban': [g => { R(g, 2, 9, 9, 3, '#8a5a3c'); R(g, 9, 3, 2, 11, '#8a5a3c'); box(g, 6, 1, 8, 4, '#9aa3ad'); R(g, 1, 13, 7, 2, '#9aa3ad'); R(g, 1, 12, 2, 1, '#9aa3ad'); R(g, 6, 12, 2, 1, '#9aa3ad'); }],
    tran: [g => { R(g, 0, 0, 16, 3, '#a99f82'); R(g, 3, 3, 8, 2, '#b8ae92'); for (const [x, y] of [[5, 7], [9, 9], [6, 12]]) { R(g, x, y, 2, 2, '#6fb3d8'); R(g, x, y - 1, 1, 1, '#9fd0f0'); } }],
  };

  const cache = new Map();

  // ================= Vẽ lên cảnh: trong phòng =================
  // r: bố cục phòng (data/house.js), st: trạng thái phòng, lit: đèn đang bật, now: giây
  function room(g, r, st, lit, now) {
    const L = st.levels || {}, H = D(), x = r.x, top = r.top, fl = r.bottom, cx = x + Math.floor(r.w / 2);   // theo tầng
    const lm = L['lam-mat'] || 0, nn = L['nuoc-nong'] || 0, nt = L['noi-that'] || 0, kg = L['khong-gian'] || 0;

    if (kg >= 2) {                                               // cửa sổ trời: vệt nắng rọi xuống (kính vẽ ở roofItems)
      if (DTC.Clock.night < 0.5) { g.fillStyle = 'rgba(255, 240, 170, 0.18)'; g.fillRect(x + r.w - 20, top, 14, fl - top - 3); }
    }
    if (nt >= 3) {                                               // tranh, đèn dây, thảm
      box(g, x + 5, top + 10, 9, 7, '#c9a24a'); R(g, x + 6, top + 11, 7, 5, '#7fc8f8'); R(g, x + 7, top + 13, 4, 3, '#6cc08b');
      const c = ['#ff6b6b', '#ffd166', '#6cf08b', '#7fc8f8'];
      for (let k = 0; k < r.w - 8; k += 4) R(g, x + 4 + k, top + 3 + (k % 8 ? 1 : 0), 1, 1, c[(k / 4) % 4]);
      R(g, x + 28, fl - 2, 22, 2, '#b0444f'); R(g, x + 30, fl - 2, 18, 1, '#d9707a');
    }
    if (nt >= 2) {                                               // tủ quần áo mới
      box(g, x + 27, fl - 21, 9, 18, '#a8744f'); R(g, x + 31, fl - 21, 1, 18, '#7a4c30'); R(g, x + 30, fl - 13, 1, 2, '#3a2a22'); R(g, x + 32, fl - 13, 1, 2, '#3a2a22');
    }
    if (lm === 1) {                                              // quạt trần quay
      R(g, cx - 1, top + 2, 3, 1, '#6b6f78');
      if (Math.floor(now * 10) % 2) R(g, cx - 6, top + 2, 13, 1, '#8a6a4a');
      else { R(g, cx - 3, top + 1, 7, 1, '#8a6a4a'); R(g, cx - 3, top + 3, 7, 1, '#8a6a4a'); }
    }
    if (lm === 2) {                                              // máy lạnh
      box(g, x + 3, top + 3, 16, 6, WHITE); R(g, x + 4, top + 7, 14, 1, '#b8c2c9');
      R(g, x + 16, top + 4, 2, 1, lit ? '#6cc08b' : '#9aa3ad');
    }
    if (lm === 3) {                                              // máy lạnh inverter + cục nóng trên mái
      box(g, x + 3, top + 3, 19, 6, WHITE); R(g, x + 4, top + 7, 17, 1, '#3d6fa8');
      R(g, x + 15, top + 4, 4, 2, '#2b2b33'); R(g, x + 16, top + 4, 1, 1, lit ? '#7fe0ff' : '#3a5a6a');
    }
    if (nn >= 1) {                                               // máy nước nóng (cấp 2: bình lớn + vòi sen)
      const big = nn >= 2, wx = x + r.w - (big ? 11 : 9);
      box(g, wx, top + 18, big ? 8 : 6, big ? 11 : 9, WHITE); R(g, wx + 2, top + 21, 2, 1, '#e5534b');
      R(g, wx + 2, top + (big ? 29 : 27), 1, 5, '#9aa3ad');
      if (big) { R(g, wx - 6, top + 17, 6, 1, '#9aa3ad'); R(g, wx - 7, top + 17, 1, 3, '#9aa3ad'); R(g, wx - 9, top + 20, 5, 1, '#9aa3ad'); }
    }
    if (kg >= 1) {                                               // gác lửng + thang
      const lx = x + r.w - 25, ly = top + 17;
      R(g, lx, ly, 23, 3, '#8a5a3c'); R(g, lx, ly, 23, 1, '#a8744f');
      R(g, lx, ly - 5, 23, 1, '#6b4430'); for (let k = lx; k < lx + 23; k += 5) R(g, k, ly - 5, 1, 5, '#6b4430');
      R(g, lx + 4, ly - 2, 12, 2, '#ece6d8');
      R(g, lx - 4, ly, 1, fl - ly - 3, '#6b4430'); R(g, lx - 1, ly, 1, fl - ly - 3, '#6b4430');
      for (let k = ly + 3; k < fl - 3; k += 4) R(g, lx - 4, k, 4, 1, '#6b4430');
    }
  }

  // Đồ nằm trên mái (vẽ sau mái tôn): cục nóng máy lạnh inverter, pin mặt trời, kính cửa sổ trời
  function roofItems(g, r, st) {
    const L = st.levels || {}, x = r.x, H = { roofY: DTC.House.roofTop(), fasciaY: DTC.House.roofTop() + 9 };   // mái tầng cao nhất
    if ((L['khong-gian'] || 0) >= 2) { R(g, x + r.w - 18, H.roofY + 1, 12, H.fasciaY - H.roofY - 2, '#bfe6f5'); R(g, x + r.w - 18, H.roofY + 1, 12, 1, '#ffffff'); R(g, x + r.w - 13, H.roofY + 1, 1, H.fasciaY - H.roofY - 2, '#9fc6d6'); }
    if ((L['lam-mat'] || 0) >= 3) { box(g, x + 4, H.roofY - 6, 9, 6, '#c9d1d8'); R(g, x + 6, H.roofY - 5, 4, 4, '#9aa3ad'); R(g, x + 7, H.roofY - 4, 2, 2, '#6b6f78'); }
    if ((L['nuoc-nong'] || 0) >= 3) {
      for (let k = 0; k < 4; k++) R(g, x + 22 + k * 4, H.roofY - 4, 4, 4, k % 2 ? '#3d6fa8' : '#2f4f8a');
      R(g, x + 22, H.roofY - 5, 16, 1, '#9fc6d6'); box(g, x + 24, H.roofY - 11, 12, 6, WHITE); R(g, x + 26, H.roofY - 9, 8, 1, '#c9d1d8');
    }
  }

  // ================= Vẽ lên cảnh: nâng cấp chung =================
  function shared(g, now) {
    const H = D(), U = DTC.Upkeep, top = H.ceilY, fc = H.feet.corridor;
    const X0 = H.rooms[0].x, last = H.rooms[H.rooms.length - 1], X1 = last.x + last.w, G = DTC.Scene && DTC.Scene.gateBox ? DTC.Scene.gateBox() : H.gate, Y = H.yard;
    const lv = id => U.sharedLevel(id);
    const blink = (a, b, sp = 3) => (Math.floor(now * sp) % 2 ? a : b);

    // Wifi: cấp 1 cục phát · cấp 2 hai râu + dây cáp quang cam · cấp 3 thêm cục mesh mỗi phòng
    if (lv('wifi')) {
      const wx = X0 + 3, wy = top + 3;
      R(g, wx, wy, 7, 3, DARK); R(g, wx + 2, wy + 1, 1, 1, blink('#6cf08b', '#2f7a4c'));
      R(g, wx + 1, wy - 3, 1, 3, DARK);
      if (lv('wifi') >= 2) { R(g, wx + 5, wy - 3, 1, 3, DARK); R(g, wx + 4, wy + 1, 1, 1, blink('#2f7a4c', '#6cf08b')); R(g, X0 - 4, top - 1, wx - X0 + 5, 1, '#e8833a'); }
      if (lv('wifi') >= 3) for (const r of H.rooms.slice(1)) { R(g, r.x + 3, top + 3, 5, 3, WHITE); R(g, r.x + 5, top + 4, 1, 1, blink('#6cf08b', '#7fe0ff', 2)); }
    }
    // An ninh: cấp 1 ổ khoá cổng · cấp 2 camera · cấp 3 khoá vân tay trên trụ
    if (lv('an-ninh')) {
      R(g, G.x + 14, top + 20, 5, 4, '#e0a43a'); R(g, G.x + 15, top + 18, 3, 2, '#9aa3ad'); R(g, G.x + 16, top + 21, 1, 2, '#3a2a22');
      if (lv('an-ninh') >= 2) { const cx = G.x + G.w - 7, cy = top - 18; R(g, cx, cy, 6, 3, WHITE); R(g, cx - 1, cy + 1, 1, 1, DARK); R(g, cx + 5, cy - 1, 1, 1, blink(RED, '#7a2a2a', 2)); }
      if (lv('an-ninh') >= 3) { R(g, G.x + G.w - 5, top + 8, 4, 6, '#4b4f5a'); R(g, G.x + G.w - 4, top + 9, 2, 2, blink('#7fe0ff', '#3d6fa8', 1)); }
    }
    // Giặt phơi: cấp 1 giá phơi inox · cấp 2 máy giặt · cấp 3 máy sấy chồng lên
    if (lv('giat-phoi')) {
      const gx = Y.x + 8, gy = fc - 14;
      R(g, gx, gy, 1, 14, '#c9d1d8'); R(g, gx + 14, gy, 1, 14, '#c9d1d8'); R(g, gx, gy, 15, 1, '#c9d1d8'); R(g, gx, gy + 6, 15, 1, '#c9d1d8');
      R(g, gx + 2, gy + 1, 4, 4, '#f28bc0'); R(g, gx + 8, gy + 1, 4, 5, '#7fc8f8');
      if (lv('giat-phoi') >= 2) { const mx = Y.x + 44; box(g, mx, fc - 13, 11, 13, WHITE); R(g, mx + 2, fc - 9, 7, 6, '#7fa9bd'); R(g, mx + 3, fc - 8, 5, 4, '#9fc6d6'); R(g, mx + 8, fc - 12, 2, 1, '#6cc08b'); }
      if (lv('giat-phoi') >= 3) { const mx = Y.x + 44; box(g, mx, fc - 25, 11, 12, WHITE); R(g, mx + 2, fc - 22, 7, 6, '#e8b070'); R(g, mx + 3, fc - 21, 5, 4, '#f4c890'); R(g, mx + 8, fc - 24, 2, 1, blink('#ffb070', '#a86a30', 2)); }
    }
    // Cây xanh: cấp 1 chậu ở cổng + sân · cấp 2 cây giữa các phòng + dây đèn · cấp 3 vườn treo + ghế đá
    if (lv('cay-xanh')) {
      const pot = (px, py, s) => { box(g, px, py - 4 * s, 5 * s, 4 * s, '#b0563c'); R(g, px - s, py - 9 * s, 7 * s, 5 * s, GREEN); R(g, px + s, py - 11 * s, 3 * s, 2 * s, '#77b86e'); };
      pot(G.x + 6, fc, 1); pot(Y.x + 2, fc, 1);
      if (lv('cay-xanh') >= 2) {
        for (const r of H.rooms) pot(r.x - 3, fc, 1);
        const cols = [RED, YEL, '#6cf08b', BLUE];
        for (let x = X0 - 4, k = 0; x < X1 + 4; x += 6, k++) R(g, x, top - 3, 2, 2, cols[k % 4]);
      }
      if (lv('cay-xanh') >= 3) {
        for (let x = Y.x + 2; x < Y.x + Y.w - 2; x += 3) R(g, x, top + 12, 2, 4 + (x % 5), x % 2 ? GREEN : '#77b86e');   // dây leo
        for (const r of H.rooms) { R(g, r.x + 10, top, 1, 3, '#5b4636'); box(g, r.x + 8, top + 3, 5, 3, '#b0563c'); R(g, r.x + 8, top + 6, 1, 3, GREEN); R(g, r.x + 12, top + 6, 1, 4, GREEN); }
        box(g, Y.x + 20, fc - 5, 14, 3, '#9a9aa6'); R(g, Y.x + 21, fc - 2, 2, 2, '#7a7a86'); R(g, Y.x + 31, fc - 2, 2, 2, '#7a7a86');
      }
    }
    roof3(g, now);                                  // sân thượng tầng 3
    // Mái che: cấp 1 bạt sọc · cấp 2 mái tôn nhựa xanh có cột + giá khoá xe ở cổng
    if (lv('mai-che') === 1) {
      for (let x = X0 - 6, k = 0; x < X1 + 6; x += 4, k++) { R(g, x, top, 4, 3, k % 2 ? '#f4f1ea' : '#3f9b5f'); R(g, x + 1, top + 3, 2, 1, k % 2 ? '#d9d2c2' : '#2f7a4c'); }
    }
    if (lv('mai-che') >= 2) {
      R(g, X0 - 6, top, X1 - X0 + 12, 3, '#5fa8c8'); R(g, X0 - 6, top, X1 - X0 + 12, 1, '#9fd6ea');
      g.fillStyle = 'rgba(95, 168, 200, 0.12)'; g.fillRect(X0 - 6, top + 3, X1 - X0 + 12, H.groundY - top - 3);
      R(g, G.x + 9, fc - 7, 14, 1, '#9aa3ad'); for (let k = 0; k < 4; k++) R(g, G.x + 10 + k * 4, fc - 7, 1, 7, '#9aa3ad');
    }
  }

  // ================= Sân thượng (Chương 3, mái tầng 3) =================
  // Dây đèn ban đêm: vẽ ở lớp đèn (trên lớp tối) cho sáng thật (scene.js gọi)
  function roofLights(g, now) {
    const lv = DTC.Upkeep.sharedLevel('san-thuong'), d = DTC.Clock.night;
    if (!lv || d < 0.4 || !DTC.state.built.tang3 || DTC.House.topFloor() !== 2) return;
    const S = DTC.House.roofTop() - 6, ly = lv >= 3 ? S - 21 : S - 18, cols = ['#ff8a80', '#ffe08a', '#a8ffb8', '#9fd8ff'];
    g.fillStyle = 'rgba(255,214,140,' + (0.12 * d).toFixed(3) + ')'; g.fillRect(156, ly - 2, 70, S - ly + 2);   // hắt sáng xuống chỗ ngồi
    for (let x = 158, k = 0; x < 225; x += 4, k++) {
      if (k % 2 || !(Math.floor(now * 1.5 + k) % 5)) continue;
      const u = (x - 157) / 68, y = ly + Math.round(3 * Math.sin(u * Math.PI)) + 1;
      g.fillStyle = 'rgba(255,230,160,0.35)'; g.fillRect(x - 1, y - 1, 3, 4);
      R(g, x, y, 1, 2, cols[(k / 2) % 4]);
    }
  }
  // Chỗ ngồi người thuê đứng: js/systems/people.js ROOF_SEATS (164–212). Mặt mái: mép trên lan can (roofTop − 6)
  function roof3(g, now) {
    const lv = DTC.Upkeep.sharedLevel('san-thuong');
    if (!lv || !DTC.state.built.tang3 || DTC.House.topFloor() !== 2) return;
    const S = DTC.House.roofTop() - 6, night = DTC.Clock.night > 0.4;
    // Cấp 2: thùng xốp trồng rau dưới dây phơi
    if (lv >= 2) for (const x of [58, 80, 102, 124]) {
      box(g, x, S - 5, 14, 5, WHITE); R(g, x + 1, S - 8, 12, 3, GREEN);
      for (let k = 0; k < 4; k++) R(g, x + 2 + k * 3, S - 10 + (k % 2), 1, 2, k % 2 ? '#77b86e' : '#8fd08a');
    }
    // Cấp 3: mái che tôn nhựa + bàn dài
    if (lv >= 3) {
      R(g, 157, S - 22, 1, 22, '#6b6f78'); R(g, 225, S - 22, 1, 22, '#6b6f78');
      R(g, 154, S - 25, 75, 3, '#5fa8c8'); R(g, 154, S - 25, 75, 1, '#9fd6ea');
      box(g, 168, S - 7, 46, 3, WOOD); R(g, 170, S - 4, 1, 4, '#7a5236'); R(g, 211, S - 4, 1, 4, '#7a5236');
      R(g, 176, S - 9, 2, 2, YEL); R(g, 190, S - 9, 3, 2, '#e8833a'); R(g, 203, S - 10, 1, 3, '#6cc08b');   // đĩa mồi, chai nước
    }
    // Cấp 1: ghế nhựa + dây đèn (tối sáng nhấp nháy nhẹ)
    const ly = lv >= 3 ? S - 21 : S - 18;
    if (lv < 3) { R(g, 157, ly - 2, 1, S - ly + 2, '#6b6f78'); R(g, 225, ly - 2, 1, S - ly + 2, '#6b6f78'); }
    const cols = [RED, YEL, '#6cf08b', BLUE];
    for (let x = 158, k = 0; x < 225; x += 4, k++) {
      const u = (x - 157) / 68, y = ly + Math.round(3 * Math.sin(u * Math.PI));
      R(g, x, y, 1, 1, '#3a3a44');
      if (k % 2 === 0) {
        const c = cols[(k / 2) % 4], on = !night || Math.floor(now * 1.5 + k) % 5;
        R(g, x, y + 1, 1, 2, on ? c : ramp(c)[3]);
        if (night && on) { g.fillStyle = 'rgba(255,230,160,0.25)'; g.fillRect(x - 1, y, 3, 4); }
      }
    }
    for (const [x, c] of [[161, RED], [173, '#3d8fd0'], [197, RED], [209, '#3d8fd0'], [219, RED]]) {   // ghế đẩu nhựa
      box(g, x, S - 4, 5, 2, c); R(g, x + 1, S - 2, 1, 2, ramp(c)[3]); R(g, x + 3, S - 2, 1, 2, ramp(c)[3]);
    }
  }

  DTC.Art = {
    // Icon 16×16 của dòng nâng cấp ở cấp lv (1, 2, 3). Dòng không có cấp: id sửa chữa ('sua-co-ban', 'tran').
    icon(id, lv = 1) {
      const key = id + lv;
      if (cache.has(key)) return cache.get(key);
      const fns = ICON[id];
      const c = document.createElement('canvas');
      c.width = 16; c.height = 16;
      if (fns) fns[Math.min(lv, fns.length) - 1](c.getContext('2d'));
      cache.set(key, c);
      return c;
    },
    room, roofItems, shared, roofLights,
  };
})();
