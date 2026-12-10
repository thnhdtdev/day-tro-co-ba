// Hình từng món trong Nhà mình theo cấp (vẽ bằng code, không dùng ảnh). Dùng cho cảnh (js/gfx/home-scene.js)
// và ảnh xem trước trong thẻ món / bảng Mua sắm (js/ui/home-panel.js).
//   ART[id] = { w, h, draw(g, L, x, y, t) }: vẽ món cấp L trong ô w × h, góc trên trái (x, y). Đồ đặt sàn vẽ sát đáy ô.
//   DTC.HomeArt.preview(id, L) → canvas nhỏ (đã có nền tường mờ) cho giao diện.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const blink = (t, k = 1) => Math.floor(t * k) % 2 === 0;
  const hue = t => 'hsl(' + Math.floor((t * 60) % 360) + ', 85%, 68%)';
  const WOOD = ['#c48a58', '#a46b43', '#7d4f30', '#5c3820'];

  const ART = {
    // ---------- Phòng ngủ ----------
    'ng-giuong': {
      w: 27, h: 22,
      // y của đầu người nằm (tính từ đáy ô) theo cấp
      head: [3, 6, 9, 10, 10],
      draw(g, L, x, y, t) {
        const b = y + 22;
        if (L === 0) {
          for (let i = 0; i < 25; i += 3) R(g, x + i, b - 2, 3, 2, i % 6 ? '#d9c27a' : '#c6aa62');
          R(g, x, b - 1, 25, 1, '#a88f50'); R(g, x + 1, b - 4, 7, 2, '#e8e4d8'); R(g, x + 1, b - 4, 7, 1, '#f6f3ea');
        } else if (L === 1) {
          R(g, x, b - 5, 25, 5, '#f0ede4'); R(g, x, b - 1, 25, 1, '#cfc8b8');
          for (let i = 3; i < 25; i += 4) R(g, x + i, b - 5, 1, 4, '#d4e1ee');
          R(g, x + 1, b - 8, 7, 3, '#ffffff'); R(g, x + 1, b - 6, 7, 1, '#e2ddd0');
          R(g, x + 9, b - 7, 16, 2, '#7aa6d6'); R(g, x + 9, b - 7, 16, 1, '#9cc0e6');
        } else if (L === 2) {
          R(g, x, b - 13, 3, 13, WOOD[2]); R(g, x, b - 14, 3, 1, WOOD[1]);
          R(g, x + 3, b - 5, 22, 3, WOOD[1]); R(g, x + 3, b - 5, 22, 1, WOOD[0]); R(g, x + 23, b - 2, 2, 2, WOOD[2]); R(g, x + 3, b - 2, 2, 2, WOOD[2]);
          R(g, x + 3, b - 8, 22, 3, '#f4f1ea');
          R(g, x + 4, b - 10, 6, 2, '#ffffff');
          R(g, x + 11, b - 9, 14, 3, '#6cc08b'); R(g, x + 11, b - 9, 14, 1, '#8fd8a6'); R(g, x + 11, b - 9, 1, 3, '#4f9e6a');
        } else if (L === 3) {
          R(g, x, b - 17, 4, 17, '#b07a45'); R(g, x, b - 18, 4, 1, '#d8b07a'); R(g, x + 1, b - 15, 2, 6, '#8a5a3a');
          R(g, x + 4, b - 6, 23, 4, '#d8b07a'); R(g, x + 4, b - 6, 23, 1, '#ecd0a0'); R(g, x + 24, b - 2, 3, 2, '#8a5a3a'); R(g, x + 4, b - 2, 3, 2, '#8a5a3a');
          R(g, x + 4, b - 10, 23, 4, '#fbf8f0');
          R(g, x + 5, b - 12, 6, 2, '#ffffff'); R(g, x + 5, b - 13, 6, 1, '#f0ebe0');
          R(g, x + 12, b - 11, 15, 4, '#e0a1b6'); R(g, x + 12, b - 11, 15, 1, '#f2c4d2');
          for (let i = 14; i < 27; i += 4) R(g, x + i, b - 9, 1, 1, '#c47a94');
        } else {
          R(g, x + 1, y, 1, b - y - 2, '#cfd3dc'); R(g, x + 25, y, 1, b - y - 2, '#cfd3dc'); R(g, x + 1, y, 25, 1, '#cfd3dc');
          g.fillStyle = 'rgba(232, 228, 244, 0.6)'; g.fillRect(x + 2, y + 1, 4, b - y - 8); g.fillRect(x + 21, y + 1, 4, b - y - 8);
          R(g, x, b - 6, 27, 4, '#4a4f5c'); R(g, x + 2, b - 2, 23, 2, '#3a3e48');
          R(g, x + 2, b - 3, 23, 1, hue(t));
          R(g, x + 2, b - 10, 24, 4, '#f6f4ff');
          R(g, x + 3, b - 12, 6, 2, '#ffffff');
          R(g, x + 11, b - 11, 15, 4, '#7c6fd6'); R(g, x + 11, b - 11, 15, 1, '#a59cf0');
        }
      },
    },
    'ng-mat': {
      w: 16, h: 44,
      draw(g, L, x, y, t) {
        const b = y + 44, spin = Math.floor(t * 10) % 2;
        if (L === 0) {
          R(g, x + 4, b - 2, 8, 2, '#7d8290'); R(g, x + 7, b - 8, 2, 6, '#8a8f99');
          R(g, x + 3, b - 16, 10, 8, '#b8bcc6'); R(g, x + 4, b - 15, 8, 6, '#d7dbe2');
          R(g, x + 7, b - 13, 2, 2, '#6d727c'); R(g, x + (spin ? 5 : 9), b - 14, 2, 4, '#9aa0aa');
          R(g, x + 3, b - 10, 2, 1, '#a0603a'); R(g, x + 11, b - 15, 1, 2, '#a0603a');
        } else if (L === 1) {
          R(g, x + 3, b - 2, 10, 2, '#dfe3ea'); R(g, x + 7, b - 22, 2, 20, '#eef1f5');
          R(g, x + 2, b - 33, 12, 11, '#9fd3f0'); R(g, x + 3, b - 32, 10, 9, '#cdeafa');
          R(g, x + 7, b - 28, 2, 2, '#4a7fa8'); R(g, x + (spin ? 4 : 10), b - 30, 2, 5, '#7fb8dc');
          R(g, x + 2, b - 28, 12, 1, '#7fb8dc');
        } else if (L === 2 || L === 3) {
          const w = L === 3 ? 16 : 14, c = L === 3 ? '#ffffff' : '#f4f6f8';
          R(g, x, y + 2, w, 6, c); R(g, x, y + 7, w, 1, '#c9ced6'); R(g, x + 1, y + 6, w - 2, 1, '#dfe3ea');
          if (L === 3) R(g, x + 1, y + 3, 5, 1, '#5bb8f0'); else R(g, x + w - 2, y + 4, 1, 1, '#6cc08b');
          g.fillStyle = 'rgba(200, 235, 255, 0.5)';
          for (let k = 0; k < 3; k++) g.fillRect(x + 2 + k * 4, y + 9 + ((Math.floor(t * 3) + k) % 3), 2, 1);
        } else {
          R(g, x + 1, y, 14, 2, '#f4f6f8'); R(g, x + 3, y + 2, 10, 1, '#c9ced6');
          R(g, x + 4, b - 13, 8, 13, '#eef0f2'); R(g, x + 4, b - 13, 8, 2, '#c9ced6'); R(g, x + 7, b - 9, 2, 1, '#6cc08b');
          for (let k = 0; k < 3; k++) R(g, x + 5, b - 7 + k * 2, 6, 1, '#dfe3ea');
        }
      },
    },
    'ng-tu': {
      w: 14, h: 28,
      draw(g, L, x, y) {
        const b = y + 28;
        if (L === 0) {
          R(g, x + 1, y + 6, 12, 1, '#6b5a4a'); R(g, x + 2, y + 5, 1, 1, '#3a3340'); R(g, x + 11, y + 5, 1, 1, '#3a3340');
          R(g, x + 2, y + 7, 4, 8, '#4fa3a5'); R(g, x + 3, y + 7, 2, 1, '#3a8587');
          R(g, x + 7, y + 7, 5, 10, '#d9715e'); R(g, x + 8, y + 7, 3, 1, '#b8574a');
          R(g, x + 1, b - 4, 12, 4, '#c79a5b'); R(g, x + 1, b - 4, 12, 1, '#e0b878');   // thùng giấy đựng đồ
        } else if (L === 1) {
          R(g, x + 1, y + 4, 12, 1, '#8a8f99'); R(g, x + 1, y + 5, 12, b - y - 7, '#d8cbb0'); R(g, x + 1, y + 5, 12, 2, '#c4b594');
          R(g, x + 7, y + 7, 1, b - y - 10, '#a59577'); R(g, x + 1, b - 2, 1, 2, '#8a8f99'); R(g, x + 12, b - 2, 1, 2, '#8a8f99');
          for (let k = y + 9; k < b - 4; k += 5) R(g, x + 2, k, 10, 1, '#cbbd9e');
        } else if (L === 2) {
          R(g, x, y + 1, 14, 2, WOOD[2]); R(g, x, y + 3, 14, b - y - 3, WOOD[1]);
          R(g, x + 4, y + 4, 1, b - y - 6, WOOD[3]); R(g, x + 9, y + 4, 1, b - y - 6, WOOD[3]);
          R(g, x + 1, y + 4, 2, b - y - 6, WOOD[0]);
          R(g, x + 3, y + 14, 1, 2, '#ffd166'); R(g, x + 5, y + 14, 1, 2, '#ffd166'); R(g, x + 10, y + 14, 1, 2, '#ffd166');
        } else {
          R(g, x, y, 14, 28, L === 4 ? '#3a3340' : '#e8e4dc');
          R(g, x + 1, y + 1, 6, 26, '#bfe3f0'); R(g, x + 7, y + 1, 6, 26, '#cfeaf4');
          const cl = ['#4fa3a5', '#d9715e', '#f2b705', '#7c6fd6', '#3d4a66'];
          for (let k = 0; k < 5; k++) R(g, x + 2 + k * 2, y + 4, 2, 9, cl[k]);
          R(g, x + 1, y + 16, 12, 1, '#9fb8c4');
          for (let k = 0; k < 3; k++) R(g, x + 2 + k * 4, y + 18, 3, 3, ['#e0a1b6', '#c48a58', '#8a8f99'][k]);
          if (L === 4) { R(g, x, y, 14, 1, '#ffe9a8'); R(g, x, y + 27, 14, 1, '#ffe9a8'); }
        }
      },
    },
    'ng-den': {
      w: 12, h: 11,
      draw(g, L, x, y, t) {
        if (L === 0) { R(g, x + 6, y, 1, 5, '#3a3340'); R(g, x + 5, y + 5, 3, 3, '#fff3c4'); R(g, x + 5, y + 5, 3, 1, '#e8d79a'); }
        else if (L === 1) { R(g, x, y + 1, 12, 2, '#f4f6f8'); R(g, x, y + 1, 1, 2, '#a5aab4'); R(g, x + 11, y + 1, 1, 2, '#a5aab4'); }
        else if (L === 2) { R(g, x + 2, y, 8, 2, '#fff7dc'); R(g, x + 3, y + 2, 6, 1, '#efe2b8'); }
        else if (L === 3) { R(g, x + 3, y, 6, 2, '#f4f6f8'); R(g, x + 3, y + 2, 6, 1, hue(t)); }
        else {
          R(g, x + 6, y, 1, 2, '#c9a24a'); R(g, x + 2, y + 2, 9, 1, '#e2b54a'); R(g, x + 3, y + 5, 7, 1, '#e2b54a');
          for (let k = 0; k < 5; k++) R(g, x + 2 + k * 2, y + 3, 1, 2 + (k % 2), (blink(t, 2) ^ k % 2) ? '#ffffff' : '#bfe3f0');
          for (let k = 0; k < 3; k++) R(g, x + 4 + k * 2, y + 6, 1, 3, k % 2 ? '#e8f6ff' : '#bfe3f0');
          R(g, x + 6, y + 9, 1, 2, '#ffffff');
        }
      },
      // Ánh đèn ban đêm theo cấp: [màu, độ sáng]
      glow: (L, t) => L === 3 ? [hueRGB(t), 0.5] : [['255, 190, 90', 0.32], ['220, 235, 255', 0.42], ['255, 205, 120', 0.48], null, ['255, 215, 130', 0.6]][L],
    },
    'ng-tranh': {
      w: 14, h: 11,
      draw(g, L, x, y) {
        if (L === 0) {
          R(g, x + 4, y + 1, 7, 9, '#ffffff'); R(g, x + 4, y + 1, 7, 2, '#e5534b'); R(g, x + 7, y, 1, 1, '#3a3340');
          R(g, x + 6, y + 4, 3, 3, '#e5534b'); R(g, x + 5, y + 8, 5, 1, '#c9c6cf');
        } else if (L === 1) {
          R(g, x + 3, y, 9, 11, '#2b2b33'); R(g, x + 4, y + 1, 7, 6, '#e8833a'); R(g, x + 6, y + 3, 3, 4, '#2b2b33');
          R(g, x + 4, y + 8, 7, 1, '#ffd166'); R(g, x + 5, y + 9, 5, 1, '#c9c6cf');
        } else if (L === 2) {
          R(g, x + 1, y + 1, 12, 9, '#f4f1ea'); R(g, x + 2, y + 2, 10, 4, '#9fd3e8'); R(g, x + 2, y + 6, 10, 3, '#6cc08b');
          R(g, x + 5, y + 5, 4, 2, '#4f9e6a'); R(g, x + 9, y + 3, 2, 2, '#ffd166');
        } else if (L === 3) {
          R(g, x, y, 14, 11, '#3a2a22'); R(g, x + 1, y + 1, 12, 9, '#1e1a1f');
          R(g, x + 3, y + 6, 8, 1, '#e2b54a'); R(g, x + 5, y + 3, 4, 3, '#b8322a'); R(g, x + 6, y + 2, 2, 1, '#e2b54a');
          R(g, x + 2, y + 7, 1, 2, '#3f8f5a'); R(g, x + 11, y + 7, 1, 2, '#3f8f5a');
        } else {
          R(g, x, y, 14, 11, '#e2b54a'); R(g, x, y, 14, 1, '#ffe27a'); R(g, x + 1, y + 1, 12, 9, '#5a7ca8');
          R(g, x + 1, y + 6, 12, 4, '#c87a44'); R(g, x + 3, y + 3, 3, 3, '#ffd166'); R(g, x + 8, y + 4, 3, 4, '#3f6f4a'); R(g, x + 9, y + 2, 1, 2, '#3f6f4a');
        }
      },
    },
    // ---------- Bếp (đặt trên kệ: đáy ô = mặt kệ) ----------
    'bep-nau': {
      w: 14, h: 22,
      draw(g, L, x, y, t) {
        const b = y + 22, fl = Math.floor(t * 8) % 2;
        if (L === 0) {
          R(g, x + 4, b - 3, 5, 3, '#c9ced6'); R(g, x + 4, b - 3, 5, 1, '#e3e6ec');
          R(g, x + 5, b - 5, 3, 2, fl ? '#5bb8f0' : '#8fd3ff'); R(g, x + 6, b - 6, 1, 1, '#c8e8ff');
          R(g, x + 3, b - 10, 7, 4, '#9aa0aa'); R(g, x + 3, b - 10, 7, 1, '#c9ced6');
        } else if (L === 1) {
          R(g, x + 1, b - 4, 12, 4, '#d8d3c8'); R(g, x + 1, b - 4, 12, 1, '#ece8de'); R(g, x + 10, b - 2, 2, 1, '#e5534b');
          R(g, x + 4, b - 5, 5, 1, '#2b2b33'); R(g, x + 3, b - 9, 7, 4, '#b8bcc6'); R(g, x + 3, b - 9, 7, 1, '#dfe3ea');
        } else if (L === 2) {
          R(g, x, b - 3, 14, 3, '#4a4f5c'); R(g, x, b - 3, 14, 1, '#6d727c');
          R(g, x + 2, b - 4, 4, 1, '#2b2b33'); R(g, x + 8, b - 4, 4, 1, '#2b2b33');
          R(g, x + 1, b - 8, 6, 4, '#b8bcc6'); R(g, x + 8, b - 7, 5, 3, '#2b2b33'); R(g, x + 13, b - 6, 2, 1, '#2b2b33');
        } else {
          R(g, x, b - 2, 14, 2, '#1e1f26'); R(g, x + 1, b - 2, 12, 1, '#3a3e48');
          R(g, x + 2, b - 2, 3, 1, '#e5534b'); R(g, x + 9, b - 2, 3, 1, '#e5534b');
          R(g, x + 1, b - 6, 6, 4, '#8a8f99'); R(g, x + 1, b - 6, 6, 1, '#c9ced6');
          if (L === 4) { R(g, x + 1, y, 12, 2, '#8a8f99'); R(g, x + 3, y + 2, 8, 4, '#9fd3e8'); R(g, x + 3, y + 2, 8, 1, '#dff3fb'); R(g, x + 5, y + 6, 4, 1, '#6d727c'); }
        }
      },
    },
    'bep-do': {
      w: 12, h: 12,
      draw(g, L, x, y, t) {
        const b = y + 12;
        if (L === 0) { R(g, x + 3, b - 5, 7, 5, '#b8bcc6'); R(g, x + 3, b - 5, 7, 1, '#dfe3ea'); R(g, x + 5, b - 3, 2, 2, '#8a8f99'); R(g, x + 2, b - 4, 1, 1, '#8a8f99'); }
        else if (L === 1) {
          R(g, x + 1, b - 6, 6, 6, '#f4f6f8'); R(g, x + 2, b - 7, 4, 1, '#e5534b'); R(g, x + 3, b - 3, 2, 1, '#6cc08b');
          R(g, x + 8, b - 5, 3, 5, '#c9ced6'); R(g, x + 11, b - 4, 1, 2, '#8a8f99');
        } else if (L === 2) {
          R(g, x, b - 7, 8, 7, '#2b2b33'); R(g, x + 1, b - 6, 5, 4, '#8fd3ff'); R(g, x + 7, b - 5, 1, 3, '#6cc08b');
          R(g, x + 9, b - 5, 3, 5, '#1e1f26'); R(g, x + 9, b - 5, 3, 1, '#4a4f5c');
        } else if (L === 3) {
          R(g, x + 1, b - 8, 5, 8, '#e8e4dc'); R(g, x + 2, b - 7, 3, 2, '#3a3e48'); R(g, x + 2, b - 4, 3, 1, '#5bb8f0');
          R(g, x + 7, b - 6, 5, 6, '#c9ced6'); R(g, x + 8, b - 5, 3, 1, '#6cc08b');
        } else {
          R(g, x, b - 9, 6, 9, '#8a8f99'); R(g, x, b - 9, 6, 2, '#dfe3ea'); R(g, x + 2, b - 5, 2, 2, '#3a2a22'); R(g, x + 1, b - 1, 4, 1, '#c9ced6');
          R(g, x + 7, b - 4, 5, 4, '#c87a44'); R(g, x + 7, b - 4, 5, 1, '#e8a06a'); R(g, x + 8, b - 6, 3, 2, '#d88a50');
          if (blink(t, 0.5)) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 2, b - 11, 1, 2); }
        }
      },
    },
    'bep-lanh': {
      w: 13, h: 24,
      draw(g, L, x, y) {
        const b = y + 24;
        if (L === 0) { R(g, x + 1, b - 7, 11, 7, '#f4f6f8'); R(g, x, b - 8, 13, 2, '#e3e6ec'); R(g, x + 3, b - 4, 7, 1, '#5bb8f0'); }
        else if (L === 1) { R(g, x + 1, b - 13, 11, 13, '#e8ecf0'); R(g, x + 1, b - 13, 11, 1, '#ffffff'); R(g, x + 10, b - 10, 1, 4, '#9aa0aa'); R(g, x + 1, b - 1, 11, 1, '#c9ced6'); }
        else if (L === 2) {
          R(g, x + 1, b - 22, 11, 22, '#dfe3ea'); R(g, x + 1, b - 22, 11, 1, '#f4f6f8'); R(g, x + 1, b - 15, 11, 1, '#b8bcc6');
          R(g, x + 10, b - 20, 1, 3, '#8a8f99'); R(g, x + 10, b - 12, 1, 5, '#8a8f99');
        } else {
          const c = L === 4 ? '#8a8f99' : '#c9ced6';
          R(g, x, b - 24, 13, 24, c); R(g, x, b - 24, 13, 1, '#eef0f2'); R(g, x + 6, b - 23, 1, 23, '#6d727c');
          R(g, x + 4, b - 16, 1, 6, '#3a3e48'); R(g, x + 8, b - 16, 1, 6, '#3a3e48');
          if (L === 4) { R(g, x + 8, b - 21, 4, 4, '#8fd3ff'); R(g, x + 1, b - 9, 12, 1, '#6d727c'); }
          else { R(g, x + 1, b - 20, 4, 3, '#9aa0aa'); }
        }
      },
    },
    // ---------- Góc làm việc ----------
    'lv-ban': {
      w: 22, h: 13,
      top: [4, 4, 3, 3],                      // mặt bàn cách đỉnh ô bao nhiêu (máy tính đặt lên đó)
      draw(g, L, x, y) {
        if (L === 0) {
          R(g, x, y + 4, 21, 1, '#d8cbb0'); R(g, x, y + 5, 21, 1, '#b8ab90');
          for (let k = 0; k < 7; k++) { R(g, x + 3 + k, y + 6 + k, 1, 1, '#6d727c'); R(g, x + 17 - k, y + 6 + k, 1, 1, '#6d727c'); }
        } else if (L === 1) {
          R(g, x, y + 4, 21, 2, WOOD[1]); R(g, x, y + 4, 21, 1, WOOD[0]);
          R(g, x + 1, y + 6, 2, 7, WOOD[2]); R(g, x + 18, y + 6, 2, 7, WOOD[2]); R(g, x + 12, y + 6, 6, 3, WOOD[1]); R(g, x + 14, y + 7, 2, 1, '#ffd166');
        } else if (L === 2) {
          R(g, x, y + 3, 22, 2, '#f4f1ea'); R(g, x, y + 4, 22, 1, '#d8d3c8');
          R(g, x + 3, y + 5, 2, 7, '#2b2b33'); R(g, x + 17, y + 5, 2, 7, '#2b2b33'); R(g, x + 1, y + 12, 6, 1, '#2b2b33'); R(g, x + 15, y + 12, 6, 1, '#2b2b33');
          R(g, x + 5, y + 6, 2, 1, '#6cc08b');
        } else {
          R(g, x - 1, y + 3, 23, 10, '#6b3f25'); R(g, x - 1, y + 3, 23, 2, '#8a5a3a'); R(g, x + 1, y + 6, 19, 1, '#e2b54a'); R(g, x + 9, y + 8, 3, 3, '#5c3820');
        }
      },
    },
    'lv-may': {
      w: 14, h: 9,
      draw(g, L, x, y, t, on) {
        const scr = on ? (L >= 2 ? '#8fd3ff' : '#a9d8f0') : '#3a4a5c';
        if (L === 0) { R(g, x + 2, y + 1, 9, 7, '#5b5866'); R(g, x + 3, y + 2, 7, 5, on ? '#6f9cc0' : '#3a4a5c'); R(g, x + 1, y + 8, 11, 1, '#4a4652'); }
        else if (L === 1) { R(g, x + 3, y + 2, 8, 6, '#c9ced6'); R(g, x + 4, y + 3, 6, 4, scr); R(g, x + 2, y + 8, 10, 1, '#dfe3ea'); }
        else if (L === 2) {
          for (const ox of [0, 7]) { R(g, x + ox, y, 7, 6, '#2b2b33'); R(g, x + ox + 1, y + 1, 5, 4, scr); R(g, x + ox + 3, y + 6, 1, 2, '#2b2b33'); }
          R(g, x + 2, y + 8, 10, 1, '#4a4f5c');
        } else {
          for (const ox of [-3, 3, 9]) { R(g, x + ox, y, 6, 5, '#2b2b33'); R(g, x + ox + 1, y + 1, 4, 3, scr); R(g, x + ox + 2, y + 5, 1, 3, '#2b2b33'); }
          R(g, x + 2, y + 8, 10, 1, '#4a4f5c');
        }
        if (on && blink(t, 3)) R(g, x + 5, y + 4, 2, 1, '#ffffff');
      },
    },
    // ---------- Thờ cúng (đặt sàn) ----------
    'tho-thantai': {
      w: 12, h: 13,
      draw(g, L, x, y, t) {
        const b = y + 13;
        if (L === 0) { g.fillStyle = 'rgba(90, 70, 50, 0.25)'; g.fillRect(x + 2, b - 1, 8, 1); return; }
        const body = ['', '#a46b43', '#d8d3c8', '#8a2f2a', '#5c1f1a'][L], roof = ['', '#7d4f30', '#b8b2a4', '#e2b54a', '#e2b54a'][L];
        const top = L === 4 ? b - 13 : b - 10;
        R(g, x + 1, top + 2, 10, b - top - 2, body); R(g, x, top + 1, 12, 1, roof); R(g, x + 2, top, 8, 1, roof);
        R(g, x + 2, top + 3, 8, b - top - 5, '#b8322a');
        const gold = L >= 3 ? '#ffd166' : '#e2b54a';
        R(g, x + 3, b - 5, 2, 3, gold); R(g, x + 7, b - 5, 2, 3, gold); R(g, x + 3, b - 6, 2, 1, '#efc39f'); R(g, x + 7, b - 6, 2, 1, '#efc39f');
        R(g, x + 5, b - 3, 2, 1, '#e8833a');                                      // đĩa trái cây
        if (L >= 2) { R(g, x + 1, top + 3, 1, 1, blink(t, 1) ? '#ff6a5a' : '#ffb3ad'); R(g, x + 10, top + 3, 1, 1, blink(t, 1) ? '#ffb3ad' : '#ff6a5a'); }
        if (L === 4) { R(g, x, top + 4, 1, b - top - 4, '#e2b54a'); R(g, x + 11, top + 4, 1, b - top - 4, '#e2b54a'); R(g, x + 4, top + 1, 4, 1, '#ffe27a'); }
        g.fillStyle = 'rgba(230, 230, 235, 0.55)';                                // khói nhang
        const k = Math.floor(t * 2) % 3; g.fillRect(x + 6, top - 2 - k, 1, 2);
      },
    },
    // ---------- Mặt tiền: khoá / camera ở cửa ----------
    'mt-an': {
      w: 9, h: 30,
      draw(g, L, x, y, t) {
        if (L <= 1) {
          if (L === 0) { R(g, x + 6, y + 24, 2, 2, '#c9a24a'); R(g, x + 6, y + 23, 2, 1, '#8a8f99'); }
          else { R(g, x + 5, y + 23, 4, 4, '#3a3340'); R(g, x + 6, y + 22, 2, 1, '#9aa0aa'); R(g, x + 6, y + 25, 1, 1, '#ffd166'); }
          return;
        }
        R(g, x + 1, y + 1, 6, 3, '#f4f6f8'); R(g, x + 1, y + 1, 1, 3, '#c9ced6'); R(g, x, y + 2, 2, 2, '#2b2b33');
        R(g, x + 5, y + 2, 1, 1, blink(t, 1) ? '#e5392b' : '#7a1f2a');
        if (L >= 3) { R(g, x + 6, y + 17, 2, 4, '#2b2b33'); R(g, x + 6, y + 18, 2, 1, '#8fd3ff'); R(g, x + 6, y + 5, 3, 2, '#f4f6f8'); }
        if (L === 4) { R(g, x + 1, y + 8, 4, 3, '#e5534b'); if (blink(t, 2)) R(g, x + 2, y + 7, 2, 1, '#ffb3ad'); }
      },
    },
    // ---------- Chậu cửa sổ (trên bậu cửa sổ phòng ngủ: đáy ô = bậu) ----------
    'v-chau': {
      w: 14, h: 9,
      draw(g, L, x, y, t) {
        const b = y + 9, sway = Math.floor(t * 1.5) % 2;
        if (L === 0) {
          R(g, x + 5, b - 4, 4, 4, '#c9ced6'); R(g, x + 5, b - 3, 4, 1, '#e5534b');
          R(g, x + 6, b - 7, 1, 3, '#6cc08b'); R(g, x + 8, b - 6 - sway, 1, 2 + sway, '#6cc08b');
        } else if (L === 1) {
          for (const ox of [1, 8]) {
            R(g, x + ox, b - 3, 5, 3, '#c8553d'); R(g, x + ox, b - 3, 5, 1, '#e07a5f');
            R(g, x + ox, b - 6, 5, 3, '#4f9e6a'); R(g, x + ox + 1, b - 7 - (ox === 8 ? sway : 0), 3, 1, '#6cc08b');
          }
        } else if (L === 2) {
          R(g, x + 1, b - 3, 5, 3, '#d8b07a'); R(g, x + 1, b - 5, 5, 2, '#9fd0a8'); R(g, x + 2, b - 6, 3, 1, '#c4e8cc');
          R(g, x + 8, b - 3, 5, 3, '#c8553d'); R(g, x + 9, b - 9, 3, 6, '#3f8f5a'); R(g, x + 8, b - 7, 1, 2, '#3f8f5a'); R(g, x + 10, b - 9, 1, 1, '#f28bc0');
        } else {
          R(g, x + 4, b - 3, 6, 3, '#f4f1ea'); R(g, x + 6, b - 8, 1, 5, '#4f9e6a'); R(g, x + 7, b - 9, 4, 1, '#4f9e6a');
          for (let k = 0; k < 3; k++) { R(g, x + 6 + k * 2, b - 8 + k, 2, 2, k % 2 ? '#ffffff' : '#f28bc0'); }
          R(g, x + 3, b - 4, 3, 1, '#3f8f5a'); R(g, x + 8, b - 4, 3, 1, '#3f8f5a');
        }
      },
    },
  };

  function hueRGB(t) {
    const h = (t * 60) % 360 / 60, x = 1 - Math.abs(h % 2 - 1);
    const [r, g, b] = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : h < 5 ? [x, 0, 1] : [1, 0, x];
    return [r, g, b].map(v => Math.round(120 + v * 135)).join(', ');
  }

  DTC.HomeArt = {
    ART,
    has(id) { return !!ART[id]; },
    draw(g, id, L, x, y, t, on) { const a = ART[id]; if (a) a.draw(g, L, x, y, t || 0, on); },
    // Ảnh xem trước (canvas): nền tường mờ + món cấp L, chừa viền 1 điểm
    preview(id, L) {
      const a = ART[id], c = document.createElement('canvas');
      c.width = a.w + 4; c.height = a.h + 4;
      const g = c.getContext('2d');
      g.fillStyle = '#efe4cc'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#d9c9a8'; g.fillRect(0, c.height - 2, c.width, 2);
      a.draw(g, L, 2, 2, 0, true);
      return c;
    },
  };
})();
