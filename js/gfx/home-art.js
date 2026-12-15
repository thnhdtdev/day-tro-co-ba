// Hình từng món trong Nhà mình theo cấp (vẽ bằng code, không dùng ảnh). Dùng cho cảnh (js/gfx/home-scene.js)
// và ảnh xem trước trong thẻ món / bảng Mua sắm (js/ui/home-panel.js).
//   ART[id] = { w, h, draw(g, L, x, y, t) }: vẽ món cấp L trong ô w × h, góc trên trái (x, y). Đồ đặt sàn vẽ sát đáy ô.
//   DTC.HomeArt.preview(id, L) → canvas nhỏ (đã có nền tường mờ) cho giao diện.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const blink = (t, k = 1) => Math.floor(t * k) % 2 === 0;
  const hue = t => 'hsl(' + Math.floor((t * 60) % 360) + ', 85%, 68%)';
  const WOOD = ['#c48a58', '#a46b43', '#7d4f30', '#5c3820'];

  // Sàn từng phòng (pk-san, ng-san, bep-san, wc-san). Ảnh xem trước: một mẩu sàn nhìn từ trên (InsideArt.roomFloor).
  //   Cảnh nhìn ngang chỉ thấy mép sàn: fill(g, L, x0, x1, y, h) tô dải màu theo cấp.
  const SAN_COLOR = {
    pk: [i => (((i / 6) | 0) % 2 ? '#c9b48e' : '#b59f7a'), i => (i % 8 === 0 ? '#c9c3b6' : '#ece8e0'), i => (i % 12 === 0 ? '#8a5a3a' : i % 12 < 6 ? '#c48a58' : '#b87e4c'), i => (i % 10 === 0 ? '#5c3820' : i % 5 === 2 ? '#b07a45' : '#9a5a3a'), i => ((i * 5) % 17 === 0 ? '#b8bcc6' : '#f0ece6')],
    ng: [null, null, null, null, i => (i % 3 ? '#ddd3c2' : '#cfc4b0')],
    bep: [null, i => (i % 8 === 0 ? '#b8b4aa' : i % 3 ? '#e4e2dc' : '#d4d0c6'), i => (i % 16 === 0 ? '#8a7a6a' : i % 16 < 8 ? '#b0784a' : '#a46c40'), i => (i % 8 < 2 ? '#2e4a7a' : '#eef0f2'), i => ((i * 7) % 5 === 0 ? '#5a5e68' : '#2a2c32')],
    ham: [i => (i % 9 === 0 ? '#7a7770' : '#8f8c86'), i => (i % 6 === 0 ? '#5a9a8a' : '#4a8a7a'), i => (i % 12 === 0 ? '#e8fbff' : '#c9c6c0')],
    wc: [i => (i % 7 < 3 ? '#9a9a92' : '#8a8a82'), i => (i % 3 === 0 ? '#a8d0e8' : '#e6eef4'), i => (i % 8 === 0 ? '#9a968e' : '#b8b4ac'), i => ['#8a8470', '#a8a090', '#6a6458', '#c4bcaa'][(i * 3 + (i >> 2)) % 4], i => ((i * 5) % 17 === 0 ? '#c8b8ac' : '#f2ebe2')],
  };
  function sanArt(room) {
    return {
      w: 24, h: 14,
      draw(g, L, x, y) {
        if (DTC.InsideArt && DTC.InsideArt.roomFloor) { g.save(); g.beginPath(); g.rect(x, y, 24, 14); g.clip(); DTC.InsideArt.roomFloor(g, room, L, x, y, 24, 14); g.restore(); }
        else this.fill(g, L, x, x + 24, y + 10, 4);
      },
      fill(g, L, x0, x1, y, h) {
        h = h || 2;
        const f = SAN_COLOR[room][L] || SAN_COLOR.pk[L];
        for (let x = x0; x < x1; x++) R(g, x, y, 1, h, f(x - x0));
        R(g, x0, y, x1 - x0, 1, L >= 4 ? 'rgba(255,255,255,0.5)' : L >= 2 ? 'rgba(255,240,210,0.35)' : 'rgba(255,255,255,0.15)');
      },
    };
  }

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
    // ---------- Phòng khách (Bước 3) ----------
    'pk-ghe': {
      w: 30, h: 19,
      draw(g, L, x, y, t) {
        const b = y + 19;
        if (L === 0) {                                                           // salon gỗ mọt Cô Ba để lại
          R(g, x, y + 1, 2, 15, '#7d4f30'); R(g, x, y + 9, 28, 3, '#8a5a3a'); R(g, x, y + 9, 28, 1, '#a46b43'); R(g, x + 26, y + 5, 2, 11, '#7d4f30');
          R(g, x + 2, y + 12, 2, 7, '#5c3820'); R(g, x + 24, y + 12, 2, 7, '#5c3820');
          R(g, x + 3, y + 10, 1, 1, '#5c3820'); R(g, x + 15, y + 9, 1, 1, '#5c3820'); R(g, x + 20, y + 10, 1, 1, '#5c3820'); R(g, x, y + 4, 2, 1, '#a46b43');
        } else if (L === 1) {                                                    // sofa băng nỉ
          R(g, x + 1, y + 4, 28, 7, '#7a8fb0'); R(g, x + 1, y + 4, 28, 1, '#9cb0cc'); R(g, x + 15, y + 5, 1, 6, '#6a7fa0');
          R(g, x + 1, y + 10, 28, 5, '#6a7fa0'); R(g, x + 1, y + 10, 28, 1, '#8aa0c0');
          R(g, x, y + 7, 3, 9, '#5a6f90'); R(g, x + 27, y + 7, 3, 9, '#5a6f90'); R(g, x, y + 7, 3, 1, '#7a8fb0'); R(g, x + 27, y + 7, 3, 1, '#7a8fb0');
          R(g, x + 2, b - 3, 2, 3, '#3a3340'); R(g, x + 26, b - 3, 2, 3, '#3a3340');
        } else if (L === 2) {                                                    // sofa nỉ góc chữ L
          R(g, x, y + 3, 30, 8, '#d8c8a8'); R(g, x, y + 3, 30, 1, '#ece0c4'); R(g, x + 10, y + 4, 1, 7, '#c4b490'); R(g, x + 20, y + 4, 1, 7, '#c4b490');
          R(g, x, y + 10, 30, 6, '#c8b898'); R(g, x, y + 10, 30, 1, '#e0d2b4'); R(g, x + 19, y + 12, 11, 4, '#d8c8a8'); R(g, x + 19, y + 12, 11, 1, '#ece0c4');
          R(g, x + 3, y + 5, 5, 5, '#e8833a'); R(g, x + 3, y + 5, 5, 1, '#f4a35a'); R(g, x + 11, y + 6, 5, 4, '#4fa3a5'); R(g, x + 11, y + 6, 5, 1, '#6cc0c2');
          R(g, x + 1, b - 3, 2, 3, '#7d4f30'); R(g, x + 27, b - 3, 2, 3, '#7d4f30');
        } else if (L === 3) {                                                    // sofa da thật, chần nút
          R(g, x, y + 2, 30, 9, '#7a3f25'); R(g, x, y + 2, 30, 1, '#a0603a');
          for (let i = 3; i < 28; i += 4) for (let j = 4; j < 10; j += 3) R(g, x + i + (j % 2), y + j, 1, 1, '#5c2a18');
          R(g, x, y + 10, 30, 5, '#6b3520'); R(g, x, y + 10, 30, 1, '#8a4a2e');
          R(g, x - 1, y + 6, 4, 10, '#6b3520'); R(g, x - 1, y + 6, 4, 1, '#a0603a'); R(g, x + 27, y + 6, 4, 10, '#6b3520'); R(g, x + 27, y + 6, 4, 1, '#a0603a');
          R(g, x + 1, b - 3, 2, 3, '#e2b54a'); R(g, x + 27, b - 3, 2, 3, '#e2b54a');
        } else {                                                                 // sofa da Ý chỉnh điện
          R(g, x, y + 1, 30, 10, '#ece6dc'); R(g, x, y + 1, 30, 1, '#ffffff'); R(g, x + 10, y + 2, 1, 9, '#d4ccbe'); R(g, x + 20, y + 2, 1, 9, '#d4ccbe');
          R(g, x, y + 10, 30, 6, '#e0d8ca'); R(g, x, y + 10, 30, 1, '#f6f2ea'); R(g, x + 21, y + 8, 9, 3, '#e0d8ca');
          R(g, x - 1, y + 6, 3, 10, '#d4ccbe'); R(g, x + 28, y + 6, 3, 10, '#d4ccbe');
          R(g, x + 1, b - 3, 28, 1, hue(t)); R(g, x + 2, b - 2, 26, 2, '#3a3e48');
        }
      },
    },
    'pk-tv': {
      w: 17, h: 27,
      draw(g, L, x, y, t, on) {
        const b = y + 27, ch = Math.floor(t * 2) % 3;
        const scr = (cl) => on ? cl[ch] : '#2e3640';
        if (L === 0) {                                                           // TV đít bự trên kệ gỗ
          R(g, x, b - 9, 17, 9, '#7d4f30'); R(g, x, b - 9, 17, 1, '#a46b43'); R(g, x + 2, b - 5, 13, 1, '#5c3820');
          R(g, x + 2, y + 6, 13, 12, '#5b5866'); R(g, x + 3, y + 7, 9, 9, scr(['#8fb8d8', '#d9e8a8', '#e8b8a8']));
          R(g, x + 13, y + 8, 1, 6, '#3a3e48'); R(g, x + 6, y + 2, 1, 4, '#3a3340'); R(g, x + 10, y + 1, 1, 5, '#3a3340');
        } else {
          const tv = [null, [1, 11, 15, 9], [-1, 8, 19, 11], [-3, 5, 23, 13]][L];
          const cab = [null, '#e8e4dc', '#a46b43', '#2b2b33'][L];
          R(g, x - (L === 3 ? 1 : 0), b - 5, 17 + (L === 3 ? 2 : 0), 5, cab); R(g, x - (L === 3 ? 1 : 0), b - 5, 17 + (L === 3 ? 2 : 0), 1, L === 2 ? '#c48a58' : L === 3 ? '#4a4f5c' : '#ffffff');
          R(g, x + 7, b - 7, 3, 2, '#2b2b33');
          R(g, x + tv[0], y + tv[1], tv[2], tv[3], '#1e1f26');
          R(g, x + tv[0] + 1, y + tv[1] + 1, tv[2] - 2, tv[3] - 2, scr(['#5bb8f0', '#6cc08b', '#f2b705']));
          if (on) { R(g, x + tv[0] + 2, y + tv[1] + tv[3] - 4, tv[2] - 4, 2, '#3f8f5a'); R(g, x + tv[0] + 3 + ch * 3, y + tv[1] + 3, 2, 2, '#ffffff'); }
          if (L === 3) { R(g, x + 1, b - 8, 15, 2, '#3a3e48'); R(g, x + 2, b - 8, 13, 1, '#5b5f6b'); }
        }
      },
    },
    'pk-ban': {
      w: 16, h: 8,
      draw(g, L, x, y) {
        const b = y + 8;
        if (L === 0) { R(g, x + 2, y + 2, 12, 6, '#c79a5b'); R(g, x + 2, y + 2, 12, 1, '#e0b878'); R(g, x + 2, y + 5, 12, 1, '#a87a40'); R(g, x + 7, y + 2, 1, 6, '#a87a40'); }
        else if (L === 1) { R(g, x, y + 2, 16, 1, '#bfe3f0'); R(g, x, y + 3, 16, 1, '#8fc3d6'); R(g, x + 1, y + 4, 1, 4, '#c9ced6'); R(g, x + 14, y + 4, 1, 4, '#c9ced6'); R(g, x + 2, b - 2, 12, 1, '#bfe3f0'); }
        else if (L === 2) { R(g, x, y + 2, 16, 3, '#b07a45'); R(g, x, y + 2, 16, 1, '#d8a46a'); R(g, x + 3, y + 3, 5, 1, '#8a5a3a'); R(g, x + 2, y + 5, 2, 3, '#7d4f30'); R(g, x + 12, y + 5, 2, 3, '#7d4f30'); }
        else if (L === 3) {
          R(g, x, y + 4, 16, 2, '#dfe3ea'); R(g, x, y + 4, 16, 1, '#ffffff'); R(g, x + 3, y + 5, 4, 1, '#b8bcc6'); R(g, x + 5, y + 6, 6, 2, '#9aa0aa');
          R(g, x + 6, y + 1, 4, 3, '#7a3a2e'); R(g, x + 10, y + 2, 1, 1, '#7a3a2e'); R(g, x + 7, y, 2, 1, '#5c2a20'); R(g, x + 2, y + 3, 2, 1, '#f4f1ea'); R(g, x + 12, y + 3, 2, 1, '#f4f1ea');
        } else {
          R(g, x, y + 4, 16, 2, '#6b2f1f'); R(g, x, y + 4, 16, 1, '#8a4a2e'); R(g, x + 1, y + 6, 2, 2, '#5a2416'); R(g, x + 13, y + 6, 2, 2, '#5a2416'); R(g, x + 3, y + 6, 10, 1, '#e2b54a');
          R(g, x + 5, y + 1, 5, 3, '#8a4a2e'); R(g, x + 10, y + 2, 2, 1, '#8a4a2e'); R(g, x + 6, y, 3, 1, '#6b2f1f'); R(g, x + 1, y + 3, 2, 1, '#c8553d'); R(g, x + 13, y + 3, 2, 1, '#c8553d');
        }
      },
    },
    'pk-tu': {
      w: 16, h: 28,
      draw(g, L, x, y, t) {
        const b = y + 28;
        if (L === 0) {                                                           // kệ trống, bụi
          R(g, x + 2, y + 12, 12, 1, '#a46b43'); R(g, x + 3, y + 13, 1, 2, '#7d4f30'); R(g, x + 12, y + 13, 1, 2, '#7d4f30');
          R(g, x + 4, y + 10, 2, 2, '#c9c6cf'); g.fillStyle = 'rgba(120, 100, 80, 0.25)'; g.fillRect(x + 7, y + 11, 5, 1);
        } else if (L === 1) {                                                    // kệ gỗ 3 tầng
          R(g, x + 1, y + 6, 1, 22, WOOD[2]); R(g, x + 14, y + 6, 1, 22, WOOD[2]);
          for (const k of [6, 13, 20, 27]) R(g, x + 1, y + k, 14, 1, WOOD[1]);
          R(g, x + 3, y + 8, 2, 5, '#e5534b'); R(g, x + 5, y + 9, 2, 4, '#3a7ad0'); R(g, x + 7, y + 8, 1, 5, '#f2b705'); R(g, x + 10, y + 10, 3, 3, '#4f9e6a'); R(g, x + 11, y + 9, 1, 1, '#6cc08b');
          R(g, x + 3, y + 16, 4, 4, '#d8cbb0'); R(g, x + 9, y + 15, 4, 5, '#c8553d'); R(g, x + 4, y + 23, 8, 4, '#c79a5b');
        } else if (L === 2) {                                                    // tủ kính trưng rượu
          R(g, x, y + 2, 16, 26, '#5c3820'); R(g, x, y + 2, 16, 1, '#7d4f30');
          R(g, x + 1, y + 3, 14, 17, '#cfeaf4'); R(g, x + 8, y + 3, 1, 17, '#5c3820');
          for (const k of [9, 15]) R(g, x + 1, y + k, 14, 1, '#9fb8c4');
          const bt = ['#7a2a24', '#3f6f4a', '#c9a24a', '#7a2a24', '#3a2a22', '#8a5a3a'];
          bt.forEach((c, i) => { const bx = x + 2 + (i % 3) * 2 + (i > 2 ? 7 : 0), by = y + (i > 2 ? 10 : 4); R(g, bx, by + 1, 1, 4, c); R(g, bx, by, 1, 1, '#2b2b33'); });
          R(g, x + 2, y + 16, 3, 3, '#f4f1ea'); R(g, x + 10, y + 16, 4, 3, '#e2b54a');
          R(g, x + 1, y + 21, 14, 6, '#7d4f30'); R(g, x + 7, y + 23, 2, 1, '#e2b54a');
        } else if (L === 3) {                                                    // tủ đồ cổ sơn mài
          R(g, x, y + 1, 16, 27, '#8a2f2a'); R(g, x, y + 1, 16, 1, '#b8453a'); R(g, x - 1, y, 18, 1, '#e2b54a');
          R(g, x + 1, y + 3, 14, 15, '#3a1a16'); R(g, x + 1, y + 10, 14, 1, '#8a2f2a');
          R(g, x + 3, y + 5, 3, 5, '#f4f1ea'); R(g, x + 4, y + 4, 1, 1, '#f4f1ea'); R(g, x + 3, y + 7, 3, 1, '#3a7ad0');
          R(g, x + 9, y + 6, 5, 4, '#3f8f5a'); R(g, x + 10, y + 5, 3, 1, '#3f8f5a');
          R(g, x + 3, y + 12, 5, 5, '#f4f1ea'); R(g, x + 4, y + 13, 3, 3, '#3a7ad0'); R(g, x + 10, y + 12, 3, 6, '#c9a24a');
          R(g, x + 2, y + 20, 12, 7, '#7a2a24'); R(g, x + 4, y + 22, 3, 3, '#e2b54a'); R(g, x + 9, y + 22, 3, 3, '#e2b54a');
        } else {                                                                 // tủ rượu vang giữ nhiệt + bình gốm
          R(g, x + 5, y, 6, 6, '#3a7ad0'); R(g, x + 6, y, 4, 1, '#f4f1ea'); R(g, x + 6, y + 3, 4, 1, '#f4f1ea');
          R(g, x, y + 6, 16, 22, '#1e1f26'); R(g, x + 1, y + 7, 14, 19, '#2a3a5a');
          for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) R(g, x + 2 + c * 3, y + 8 + r * 4, 2, 1, (r + c) % 2 ? '#7a2a24' : '#5a1a1a');
          g.fillStyle = 'rgba(120, 180, 255, 0.25)'; g.fillRect(x + 1, y + 7, 14, 19);
          R(g, x + 1, b - 2, 14, 1, '#5bb8f0');
        }
      },
    },
    'pk-den': {
      w: 12, h: 11,
      draw(g, L, x, y, t) {
        if (L === 0) { R(g, x, y + 1, 12, 2, '#f4f6f8'); R(g, x + 1, y, 1, 1, '#9aa0aa'); R(g, x + 10, y, 1, 1, '#9aa0aa'); }
        else if (L === 1) { R(g, x + 2, y, 8, 2, '#f4f6f8'); R(g, x + 3, y + 2, 6, 1, '#dfe3ea'); }
        else if (L === 2) { R(g, x, y, 2, 1, '#fff7dc'); R(g, x + 5, y, 2, 1, '#fff7dc'); R(g, x + 10, y, 2, 1, '#fff7dc'); }
        else {
          const big = L === 4;
          R(g, x + 6, y, 1, big ? 1 : 2, '#c9a24a');
          const rows = big ? [[1, 10], [3, 8], [5, 6]] : [[2, 8], [5, 5]];
          rows.forEach(([dy, w], i) => {
            const ox = x + 6 - Math.floor(w / 2);
            R(g, ox, y + dy, w, 1, '#e2b54a');
            for (let k = 0; k < w; k += 2) R(g, ox + k, y + dy + 1, 1, 2, (blink(t, 2) ^ (k + i) % 2) ? '#ffffff' : '#bfe3f0');
          });
          R(g, x + 6, y + (big ? 9 : 8), 1, 2, '#ffffff');
        }
      },
      glow: (L, t) => [['220, 235, 255', 0.38], ['255, 220, 160', 0.42], ['255, 225, 170', 0.5], ['255, 215, 130', 0.58], ['255, 210, 120', 0.68]][L],
    },
    'pk-san': sanArt('pk'),
    'ng-san': sanArt('ng'),
    'bep-san': sanArt('bep'),
    'wc-san': sanArt('wc'),
    'ham-san': sanArt('ham'),
    'pk-cay': {
      w: 8, h: 16,
      draw(g, L, x, y, t) {
        const b = y + 16, sway = Math.floor(t * 1.2) % 2;
        if (L === 0) return;
        if (L === 1) { R(g, x + 2, b - 4, 4, 4, '#f4f1ea'); R(g, x + 1, b - 8, 3, 3, '#4f9e6a'); R(g, x + 4, b - 9 - sway, 3, 4, '#6cc08b'); R(g, x + 3, b - 6, 1, 2, '#3f8f5a'); }
        else if (L === 2) { R(g, x + 1, b - 4, 6, 4, '#3a3e48'); R(g, x + 1, b - 12, 1, 8, '#4f9e6a'); R(g, x + 2, b - 13, 1, 9, '#3f6f4a'); R(g, x + 4, b - 10, 3, 2, '#6cc08b'); R(g, x + 5, b - 8, 2, 2, '#4f9e6a'); R(g, x + 3, b - 7, 2, 1, '#6cc08b'); }
        else if (L === 3) { R(g, x + 1, b - 4, 6, 4, '#c8553d'); R(g, x + 3, b - 13, 2, 9, '#8a5a3a'); for (let k = 0; k < 4; k++) R(g, x + (k % 2 ? 4 : 0), y + 1 + k * 3, 4, 2, k % 2 ? '#6cc08b' : '#4f9e6a'); }
        else { R(g, x, b - 3, 8, 3, '#5c3820'); R(g, x + 1, b - 5, 6, 2, '#8a8f99'); R(g, x + 3, b - 10, 2, 5, '#7a5a42'); R(g, x + 2, b - 9, 1, 2, '#7a5a42'); R(g, x, b - 13, 5, 3, '#3f6f4a'); R(g, x + 4, b - 11, 4, 2, '#4f9e6a'); R(g, x + 1, b - 14, 3, 1, '#5a8a5a'); }
      },
    },
    'pk-tham': {
      w: 36, h: 3,
      draw(g, L, x, y) {
        if (L === 0) return;
        const c = [null, ['#5bb8f0', '#e8e4dc'], ['#efe6d6', '#ffffff'], ['#8a5a8a', '#d8b07a'], ['#9a2a24', '#e2b54a']][L];
        R(g, x, y + 1, 36, 2, c[0]);
        for (let i = 0; i < 36; i += L === 1 ? 4 : 3) R(g, x + i, y + 1, 1, 2, c[1]);
        if (L >= 3) { R(g, x, y + 1, 36, 1, c[1]); R(g, x + 2, y + 2, 32, 1, L === 4 ? '#1e3a6a' : '#5a3a6a'); }
        if (L === 2) R(g, x, y, 36, 1, '#f6f2ea');
      },
    },
    'pk-dongho': {
      w: 7, h: 12,
      draw(g, L, x, y, t) {
        const sec = Math.floor(t) % 4;
        if (L <= 1) {
          R(g, x, y + 1, 7, 5, L ? '#3a3340' : '#8a8f99'); R(g, x + 1, y, 5, 7, L ? '#3a3340' : '#8a8f99'); R(g, x + 1, y + 1, 5, 5, '#f4f1ea');
          R(g, x + 3, y + 2, 1, 2, '#2b2b33');
          if (L === 0) R(g, x + 4, y + 3, 1, 1, '#2b2b33'); else R(g, x + 3 + (sec === 1 ? 1 : sec === 3 ? -1 : 0), y + 3 + (sec === 2 ? 1 : 0), 1, 1, '#e5534b');
        } else {
          const tall = L === 3, c = tall ? '#5c3820' : '#8a5a3a';
          R(g, x, y, 7, tall ? 12 : 11, c); R(g, x, y, 7, 1, tall ? '#7d4f30' : '#a46b43');
          R(g, x + 1, y + 1, 5, 4, '#f4f1ea'); R(g, x + 3, y + 2, 1, 2, '#2b2b33');
          R(g, x + 1, y + 6, 5, tall ? 5 : 4, '#3a2a22');
          const sw = Math.floor(t * 2) % 2 ? 1 : -1; R(g, x + 3, y + 6, 1, 3, '#e2b54a'); R(g, x + 3 + sw, y + 9, 1, 1, '#ffd166');
        }
      },
    },
    'pk-loa': {
      w: 7, h: 14,
      draw(g, L, x, y, t) {
        const b = y + 14, beat = Math.floor(t * 4) % 2;
        if (L === 0) return;
        if (L === 1) {
          R(g, x + 3, y + 1, 1, 3, '#6d727c'); R(g, x + 2, y + 1, 3, 1, '#6d727c');
          R(g, x, y + 4, 7, 9, '#2b2b33'); R(g, x + 1, y + 5, 5, 4, '#3a3e48'); R(g, x + 2, y + 6, 3, 2, beat ? '#e5534b' : '#5bb8f0');
          R(g, x + 1, y + 10, 5, 2, '#3a3e48'); R(g, x, b - 1, 2, 1, '#8a8f99'); R(g, x + 5, b - 1, 2, 1, '#8a8f99');
        } else if (L === 2) {
          R(g, x, y + 2, 7, 12, '#1e1f26'); R(g, x + 1, y + 3, 5, 4, '#3a3e48'); R(g, x + 2, y + 4, 3, 2, '#6d727c'); R(g, x + 1, y + 8, 5, 5, '#3a3e48'); R(g, x + 2, y + 9, 3, 3, '#6d727c');
          R(g, x + 3, y + 10, 1, 1, beat ? '#ffffff' : '#9aa0aa'); R(g, x + 6, y, 1, 3, '#c9ced6'); R(g, x + 5, y, 2, 1, '#2b2b33');
        } else {
          R(g, x + 1, y, 5, 14, '#7a4a2e'); R(g, x + 1, y, 5, 1, '#a46b43');
          for (const k of [2, 6, 10]) { R(g, x + 2, y + k, 3, 3, '#2b2b33'); R(g, x + 3, y + k + 1, 1, 1, beat ? '#e2b54a' : '#8a8f99'); }
        }
      },
    },
    'pk-ca': {
      w: 14, h: 10,
      draw(g, L, x, y, t) {
        if (L === 0) return;
        const sw = Math.floor(t * 3) % 6;
        if (L === 1) {
          R(g, x + 3, y + 9, 8, 1, '#a46b43');
          R(g, x + 4, y + 3, 6, 6, '#bfe6f4'); R(g, x + 4, y + 3, 6, 1, '#ffffff'); R(g, x + 4, y + 8, 6, 1, '#d8c49a');
          R(g, x + 5 + (sw % 4), y + 5, 1, 1, '#e5534b'); R(g, x + 8 - (sw % 3), y + 6, 1, 1, '#f2b705');
        } else {
          const big = L === 3;
          if (big) { R(g, x - 1, y - 1, 16, 12, '#3a2a22'); }
          R(g, x, y, 14, 10, '#5bb8f0'); R(g, x, y, 14, 1, '#bfe6f4'); R(g, x, y + 8, 14, 2, '#c9b27a');
          R(g, x + 2, y + 4, 1, 4, '#3f8f5a'); R(g, x + 3, y + 3, 1, 5, '#4f9e6a'); R(g, x + 11, y + 5, 1, 3, '#3f8f5a'); R(g, x + 9, y + 6, 2, 2, '#9aa0aa');
          const fish = big ? ['#e5534b', '#f2b705', '#ffffff', '#e8833a'] : ['#e5534b', '#5cff7a', '#f2b705'];
          fish.forEach((c, i) => { const fx = x + 2 + ((sw + i * 3) % 10), fy = y + 2 + i * 2; R(g, fx, fy, big ? 2 : 1, 1, c); });
          g.fillStyle = 'rgba(255, 255, 255, 0.5)'; g.fillRect(x + 12, y + 2 + (Math.floor(t * 4) % 6), 1, 1);
        }
      },
    },
    'pk-massage': {
      w: 14, h: 18,
      draw(g, L, x, y, t) {
        const b = y + 18;
        if (L === 0) return;
        if (L === 1) {
          R(g, x + 3, b - 6, 8, 1, '#a46b43'); R(g, x + 4, b - 5, 1, 5, '#7d4f30'); R(g, x + 9, b - 5, 1, 5, '#7d4f30');
          R(g, x + 3, b - 9, 8, 3, '#7a8fb0'); R(g, x + 3, b - 9, 8, 1, '#9cb0cc'); R(g, x + 5, b - 8, 1, 1, blink(t, 3) ? '#5cff7a' : '#3a7a4a');
        } else if (L === 2) {
          R(g, x + 1, y + 2, 5, 11, '#2b2b33'); R(g, x + 1, y + 2, 5, 1, '#4a4f5c'); R(g, x + 2, y + 4, 3, 7, '#c8443a');
          R(g, x + 4, b - 8, 9, 4, '#2b2b33'); R(g, x + 5, b - 8, 7, 1, '#c8443a'); R(g, x + 11, b - 6, 3, 6, '#2b2b33'); R(g, x + 3, b - 4, 6, 4, '#3a3e48');
          R(g, x + 6, b - 11, 6, 3, '#2b2b33'); R(g, x + 7, b - 10, 2, 1, blink(t, 2) ? '#5bb8f0' : '#3a5a7a');
        } else {
          R(g, x, y + 3, 6, 4, '#f4f1ea'); R(g, x + 2, y + 6, 6, 4, '#f4f1ea'); R(g, x + 5, b - 9, 9, 4, '#f4f1ea'); R(g, x, y + 3, 6, 1, '#ffffff');
          R(g, x + 1, y + 4, 4, 1, '#e2b54a'); R(g, x + 6, b - 9, 7, 1, '#e2b54a'); R(g, x + 6, b - 5, 6, 5, '#c9ced6'); R(g, x + 12, b - 7, 2, 2, '#f4f1ea');
          R(g, x + 6, b - 3, 6, 1, hue(t));
        }
      },
    },
    // ---------- Bếp đủ (Bước 3) ----------
    'bep-tu': {
      w: 32, h: 36,
      // mặt kệ ở y + 22 (bếp nấu, đồ bếp đặt lên); tủ trên ở y .. y + 9
      draw(g, L, x, y, t) {
        const top = y + 22, b = y + 36;
        if (L === 0) {                                                           // kệ sắt V lỗ
          R(g, x + 1, top, 31, 1, '#9aa0aa'); R(g, x + 1, top + 7, 31, 1, '#9aa0aa');
          for (const lx of [x + 1, x + 31]) R(g, lx, top, 1, b - top, '#7d8290');
          R(g, x + 4, top + 2, 3, 5, '#6cc08b'); R(g, x + 9, top + 3, 2, 4, '#e5534b'); R(g, x + 14, top + 3, 5, 4, '#d8cbb0');
          R(g, x + 5, top + 9, 8, 5, '#c8553d'); R(g, x + 20, top + 10, 6, 4, '#3a6fa8');
          return;
        }
        const C = [null,
          { body: '#f4f1ea', line: '#d8d3c8', top: '#c9ced6', up: '#f4f1ea', knob: '#9aa0aa' },
          { body: '#8a5a3a', line: '#6b3f25', top: '#d8d3c8', up: '#a46b43', knob: '#e2b54a' },
          { body: '#d8b07a', line: '#b88a50', top: '#f4f1ea', up: '#d8b07a', knob: '#3a3e48', tile: true },
          { body: '#2b2b33', line: '#1e1f26', top: '#f0ece6', up: '#3a3e48', knob: '#e2b54a', tile: true, vein: true }][L];
        if (C.tile) for (let i = 0; i < 32; i += 3) for (let j = 11; j < 22; j += 3) R(g, x + i, y + j, 3, 3, (i + j) % 2 ? '#e8f0f2' : '#d8e4e8');
        R(g, x, y, 32, 9, C.up); R(g, x, y + 8, 32, 1, C.line); R(g, x + 10, y, 1, 9, C.line); R(g, x + 21, y, 1, 9, C.line);
        R(g, x + 8, y + 6, 1, 1, C.knob); R(g, x + 12, y + 6, 1, 1, C.knob); R(g, x + 19, y + 6, 1, 1, C.knob); R(g, x + 23, y + 6, 1, 1, C.knob);
        R(g, x, top, 32, 2, C.top); R(g, x, top, 32, 1, '#ffffff');
        if (C.vein) { R(g, x + 4, top + 1, 6, 1, '#b8bcc6'); R(g, x + 20, top + 1, 5, 1, '#b8bcc6'); }
        R(g, x, top + 2, 32, b - top - 2, C.body);
        for (const k of [10, 21]) R(g, x + k, top + 2, 1, b - top - 2, C.line);
        R(g, x, b - 1, 32, 1, C.line);
        R(g, x + 8, top + 5, 1, 2, C.knob); R(g, x + 12, top + 5, 1, 2, C.knob); R(g, x + 19, top + 5, 1, 2, C.knob); R(g, x + 23, top + 5, 1, 2, C.knob);
        R(g, x + 25, top - 1, 4, 1, '#9aa0aa'); R(g, x + 27, top - 4, 1, 3, '#c9ced6'); R(g, x + 26, top - 4, 2, 1, '#c9ced6');     // bồn rửa + vòi
      },
    },
    'bep-an': {
      w: 22, h: 14,
      draw(g, L, x, y) {
        const b = y + 14;
        if (L === 0) {                                                           // bàn nhựa đỏ ghế đẩu
          R(g, x + 4, b - 9, 14, 2, '#d9443c'); R(g, x + 4, b - 9, 14, 1, '#f07a6a'); R(g, x + 5, b - 7, 1, 7, '#b8322a'); R(g, x + 16, b - 7, 1, 7, '#b8322a');
          R(g, x, b - 5, 4, 1, '#3a7ad0'); R(g, x + 1, b - 4, 1, 4, '#2a5aa0'); R(g, x + 2, b - 4, 1, 4, '#2a5aa0');
          R(g, x + 18, b - 5, 4, 1, '#3a7ad0'); R(g, x + 19, b - 4, 1, 4, '#2a5aa0'); R(g, x + 20, b - 4, 1, 4, '#2a5aa0');
          return;
        }
        const C = [null, ['#c48a58', '#a46b43', '#d8a46a'], ['#8a5a3a', '#6b3f25', '#a46b43'], ['#f0ece6', '#3a3e48', '#ffffff'], ['#5c2a18', '#3a1a10', '#7a3f25']][L];
        const seat = [null, '#a46b43', '#8a5a3a', '#6b3520', '#e2b54a'][L];
        R(g, x + 3, b - 9, 16, 2, C[0]); R(g, x + 3, b - 9, 16, 1, C[2]);
        R(g, x + 5, b - 7, 2, 7, C[1]); R(g, x + 15, b - 7, 2, 7, C[1]);
        if (L === 3) { R(g, x + 8, b - 7, 6, 1, '#3a3e48'); R(g, x + 10, b - 6, 2, 6, '#3a3e48'); }
        for (const [cx, d] of [[x, 1], [x + 19, -1]]) {                         // hai ghế
          R(g, cx + (d > 0 ? 0 : 2), b - 14 + (L === 1 ? 3 : 0), 1, 14 - (L === 1 ? 3 : 0), C[1]);
          R(g, cx, b - 5, 3, 1, seat); R(g, cx, b - 4, 1, 4, C[1]); R(g, cx + 2, b - 4, 1, 4, C[1]);
          if (L >= 3) R(g, cx + (d > 0 ? 0 : 2), b - 12, 1, 6, seat);
        }
        R(g, x + 7, b - 11, 3, 2, '#f4f1ea'); R(g, x + 12, b - 10, 2, 1, '#e8833a');
      },
    },
    'bep-nuoc': {
      w: 7, h: 13,
      draw(g, L, x, y, t) {
        const b = y + 13;
        if (L === 0) { R(g, x + 1, b - 5, 5, 5, '#8a8f99'); R(g, x + 1, y + 1, 5, 7, '#8fd3ff'); R(g, x + 2, y + 1, 3, 1, '#c8ecff'); R(g, x + 3, y + 8, 1, 1, '#5bb8f0'); R(g, x + 5, b - 3, 1, 1, '#3a7ad0'); }
        else if (L === 1) { R(g, x + 1, y + 2, 5, 5, '#d8b07a'); R(g, x + 1, y + 2, 5, 1, '#ecd0a0'); R(g, x + 1, y + 7, 5, 5, '#c48a58'); R(g, x + 6, y + 9, 1, 1, '#9aa0aa'); R(g, x + 1, b - 1, 5, 1, '#7d4f30'); }
        else if (L === 2) { R(g, x, y + 3, 7, 10, '#e8ecf0'); R(g, x, y + 3, 7, 1, '#ffffff'); R(g, x + 1, y + 5, 2, 1, '#5bb8f0'); R(g, x + 4, y + 5, 2, 1, blink(t, 1) ? '#6cc08b' : '#3a7a4a'); R(g, x + 2, y + 8, 3, 1, '#9aa0aa'); }
        else { R(g, x, y, 7, 13, '#f4f6f8'); R(g, x, y, 7, 1, '#ffffff'); R(g, x + 1, y + 2, 5, 3, '#bfe3f0'); R(g, x + 1, y + 7, 1, 2, '#e5534b'); R(g, x + 5, y + 7, 1, 2, '#3a7ad0'); R(g, x + 2, y + 10, 3, 1, '#9aa0aa'); }
      },
    },
    // ---------- Phòng tắm (Bước 3) ----------
    'wc-tam': {
      w: 7, h: 34,
      draw(g, L, x, y, t) {
        const b = y + 34;
        if (L === 0) {                                                           // khạp nước + thau + gáo
          R(g, x, b - 10, 7, 10, '#8a5a3a'); R(g, x, b - 10, 7, 1, '#a46b43'); R(g, x + 1, b - 9, 5, 1, '#5bb8f0');
          R(g, x + 2, b - 12, 1, 2, '#c9ced6'); R(g, x + 1, b - 13, 3, 1, '#c9ced6');
          return;
        }
        if (L <= 2) {
          R(g, x + 1, y, 5, 7, '#f4f6f8'); R(g, x + 1, y, 5, 1, '#ffffff'); R(g, x + 2, y + 3, 1, 1, blink(t, 1) ? '#e5534b' : '#7a2a24');   // bình nóng lạnh
          R(g, x + 5, y + 7, 1, L === 2 ? 22 : 8, '#c9ced6');
          const hy = L === 2 ? y + 6 : y + 14; R(g, x + 2, hy, 4, 1, '#c9ced6'); R(g, x + 2, hy + 1, 3, 1, '#9aa0aa');
          R(g, x, b - 2, 7, 2, '#dfe3ea'); R(g, x, b - 2, 7, 1, '#ffffff');
          if (L === 2) R(g, x + 4, y + 20, 2, 1, '#9aa0aa');
          return;
        }
        R(g, x + 5, y + 10, 1, 8, '#c9ced6'); R(g, x + 3, y + 10, 3, 1, '#c9ced6');
        R(g, x - 1, b - 7, 8, 7, L === 4 ? '#f4f1ea' : '#ffffff'); R(g, x - 1, b - 7, 8, 1, '#e8ecf0'); R(g, x, b - 6, 6, 2, '#8fd3ff');
        if (L === 4) { for (let k = 0; k < 3; k++) R(g, x + k * 2, b - 7 - (Math.floor(t * 4 + k) % 2), 1, 1, '#ffffff'); R(g, x - 1, b - 1, 8, 1, '#e2b54a'); }
      },
    },
    'wc-bon': {
      w: 7, h: 10,
      draw(g, L, x, y, t) {
        const b = y + 10;
        if (L === 0) { R(g, x, b - 2, 7, 2, '#e8ecf0'); R(g, x + 2, b - 2, 3, 1, '#9aa0aa'); R(g, x + 5, b - 5, 2, 3, '#3a7ad0'); R(g, x + 5, b - 5, 2, 1, '#5bb8f0'); return; }
        const body = L === 1 ? '#f4f6f8' : '#ffffff';
        if (L === 1) { R(g, x + 4, y + 1, 3, 5, body); R(g, x + 4, y + 1, 3, 1, '#dfe3ea'); }
        if (L === 4) { R(g, x + 4, y, 2, 6, '#e8ecf0'); R(g, x + 4, y, 2, 1, '#bfe3f0'); }
        R(g, x, b - 5, 6, 2, body); R(g, x + 1, b - 3, 4, 3, body); R(g, x, b - 5, 6, 1, '#dfe3ea');
        if (L >= 2) R(g, x + 4, b - 8, 3, 3, body);
        if (L >= 3) R(g, x + 5, b - 4, 1, 1, '#5bb8f0');
        if (L === 4) { g.fillStyle = 'rgba(120, 200, 255, 0.35)'; g.fillRect(x, b - 6, 5, 1); }
      },
    },
    'wc-lav': {
      w: 8, h: 28,
      draw(g, L, x, y, t) {
        const b = y + 28;
        if (L === 0) {
          R(g, x + 2, y + 1, 5, 6, '#9aa0aa'); R(g, x + 3, y + 2, 3, 4, '#c9d4da'); R(g, x + 4, y + 3, 1, 1, '#ffffff');
          R(g, x + 1, y + 13, 7, 3, '#e8ecf0'); R(g, x + 3, y + 14, 1, 2, '#8a8f99'); R(g, x + 6, y + 13, 1, 1, '#8a8f99'); R(g, x + 3, y + 16, 2, 12, '#dfe3ea');
          return;
        }
        if (L === 3) { R(g, x + 1, y, 7, 9, '#fff7dc'); R(g, x + 2, y + 1, 5, 7, '#cfe4ec'); }
        else { R(g, x + 1, y, 7, 8, L === 4 ? '#e2b54a' : '#c9ced6'); R(g, x + 2, y + 1, 5, 6, '#cfe4ec'); }
        R(g, x + 3, y + 2, 1, 2, '#ffffff');
        R(g, x, y + 13, 8, 2, L === 4 ? '#f0ece6' : '#ffffff'); R(g, x + 6, y + 11, 1, 2, '#c9ced6');
        if (L === 1) R(g, x + 3, y + 15, 2, 13, '#f4f6f8');
        else { const c = L === 2 ? '#a46b43' : L === 3 ? '#3a3e48' : '#6b3520'; R(g, x, y + 15, 8, 13, c); R(g, x + 4, y + 16, 1, 11, 'rgba(0,0,0,0.25)'); R(g, x + 3, y + 19, 1, 1, '#e2b54a'); }
      },
    },
    'wc-giat': {
      w: 11, h: 14,
      draw(g, L, x, y, t) {
        const b = y + 14, spin = Math.floor(t * 6) % 2;
        if (L === 0) { R(g, x + 1, b - 4, 9, 4, '#3a7ad0'); R(g, x, b - 5, 11, 1, '#5bb8f0'); R(g, x + 2, b - 4, 7, 1, '#f4f1ea'); R(g, x + 7, b - 9, 2, 5, '#c79a5b'); for (let k = 0; k < 4; k++) R(g, x + 7, b - 9 + k, 2, 1, k % 2 ? '#a87a40' : '#c79a5b'); return; }
        if (L === 3) {
          for (const oy of [0, 7]) { R(g, x, y + oy, 11, 7, '#f4f6f8'); R(g, x, y + oy, 11, 1, '#ffffff'); R(g, x + 3, y + oy + 2, 4, 4, '#3a3e48'); R(g, x + 4, y + oy + 3, 2, 2, '#8fd3ff'); }
          return;
        }
        R(g, x, y + 2, 11, 12, '#f4f6f8'); R(g, x, y + 2, 11, 1, '#ffffff'); R(g, x, y + 4, 11, 1, '#dfe3ea'); R(g, x + 8, y + 3, 2, 1, '#5bb8f0');
        if (L === 1) { R(g, x + 1, y + 1, 9, 1, '#c9ced6'); R(g, x + 3, y + 7, 5, 4, '#dfe3ea'); }
        else { R(g, x + 2, y + 6, 7, 7, '#9aa0aa'); R(g, x + 3, y + 7, 5, 5, '#3a5a7a'); R(g, x + 4 + spin, y + 8, 2, 2, '#8fd3ff'); }
      },
    },
    // ---------- Bàn thờ ông bà (treo tường phòng khách) ----------
    'tho-ongba': {
      w: 16, h: 14,
      draw(g, L, x, y, t) {
        const k = Math.floor(t * 2) % 3;
        if (L === 0) {
          R(g, x + 1, y + 8, 14, 2, '#7a2a24'); R(g, x + 2, y + 10, 1, 3, '#5a201c'); R(g, x + 13, y + 10, 1, 3, '#5a201c');
          R(g, x + 3, y + 2, 4, 6, '#3a2a22'); R(g, x + 4, y + 3, 2, 4, '#c9c6cf'); R(g, x + 9, y + 3, 4, 5, '#3a2a22'); R(g, x + 10, y + 4, 2, 3, '#d9cba8');
          R(g, x + 7, y + 6, 2, 2, '#c9a24a');
        } else {
          const body = ['', '#8a4a2e', '#7a2a24', '#6b1f1a'][L], gold = L >= 2 ? '#e2b54a' : '#c9a24a';
          R(g, x, y + 8, 16, 2, body); R(g, x, y + 8, 16, 1, gold); R(g, x + 1, y + 10, 14, 3, body); R(g, x + 1, y + 13, 14, 1, '#3a1a16');
          if (L >= 2) { R(g, x, y, 16, 2, body); R(g, x + 1, y + 1, 14, 1, gold); R(g, x, y + 2, 1, 6, body); R(g, x + 15, y + 2, 1, 6, body); R(g, x + 4, y + 11, 8, 1, gold); }
          R(g, x + 2, y + 3, 4, 5, '#3a2a22'); R(g, x + 3, y + 4, 2, 3, '#c9c6cf'); R(g, x + 10, y + 3, 4, 5, '#3a2a22'); R(g, x + 11, y + 4, 2, 3, '#d9cba8');
          R(g, x + 7, y + 6, 2, 2, gold); R(g, x + 6, y + 7, 1, 1, '#e8833a'); R(g, x + 9, y + 7, 1, 1, '#f2b705');
          R(g, x + 1, y + 6, 1, 2, blink(t, 1) ? '#ff6a5a' : '#ffb3ad'); R(g, x + 14, y + 6, 1, 2, blink(t, 1) ? '#ffb3ad' : '#ff6a5a');
        }
        g.fillStyle = 'rgba(230, 230, 235, 0.55)'; g.fillRect(x + 8, y + 3 - k, 1, 2);       // khói nhang
      },
    },
    // ---------- Mặt tiền (Bước 3) ----------
    'mt-cong': {
      w: 46, h: 27,
      // hàng rào cổng trước sân, vẽ đè lên người (lớp nha-cong)
      draw(g, L, x, y, t) {
        const b = y + 27;
        if (L === 0) {
          for (let i = 2; i < 42; i += 4) R(g, x + i, y + 10, 1, 17, '#6b5a4a');
          R(g, x + 1, y + 10, 40, 1, '#6b5a4a'); R(g, x + 1, y + 18, 40, 1, '#6b5a4a');
          for (let i = 0; i < 6; i++) R(g, x + 4 + ((i * 13) % 36), y + 11 + ((i * 7) % 14), 1, 1, '#a0603a');
          return;
        }
        if (L === 1) {
          for (let i = 2; i < 44; i += 4) { R(g, x + i, y + 9, 1, 18, '#2f7a5a'); R(g, x + i, y + 8, 1, 1, '#4f9e7a'); }
          R(g, x + 1, y + 10, 43, 1, '#2f7a5a'); R(g, x + 1, y + 19, 43, 1, '#2f7a5a'); R(g, x + 1, y + 10, 43, 1, '#4f9e7a');
        } else if (L === 2) {
          R(g, x + 1, y + 8, 43, 1, '#dfe3ea'); R(g, x + 1, b - 1, 43, 1, '#9aa0aa');
          for (let i = 1; i < 44; i += 3) { R(g, x + i, y + 9, 1, 17, '#c9ced6'); }
          for (let i = 1; i < 42; i += 6) for (let j = 0; j < 17; j++) if ((j + (i % 4)) % 8 < 4) R(g, x + i + 1 + (j % 4 < 2 ? 0 : 1), y + 9 + j, 1, 1, '#eef0f2');
        } else if (L === 3) {
          R(g, x + 1, y + 6, 43, 2, '#4a3a2a'); R(g, x + 1, b - 2, 43, 2, '#4a3a2a');
          for (let i = 2; i < 44; i += 3) { R(g, x + i, y + 8, 1, 17, '#5a4636'); R(g, x + i, y + 4, 1, 2, '#c9a24a'); }
          for (let i = 6; i < 42; i += 10) { R(g, x + i, y + 13, 5, 5, '#c9a24a'); R(g, x + i + 1, y + 14, 3, 3, '#5a4636'); R(g, x + i + 2, y + 15, 1, 1, '#e2b54a'); }
        } else {
          R(g, x + 1, y + 8, 43, 19, '#3a3e48');
          for (let j = 9; j < 26; j += 3) R(g, x + 1, y + j, 43, 1, '#4f5462');
          R(g, x + 1, y + 8, 43, 1, '#6d727c'); R(g, x + 38, b - 4, 5, 3, '#1e1f26'); R(g, x + 40, b - 3, 1, 1, blink(t, 1) ? '#5cff7a' : '#2a6a3a');
        }
      },
    },
    'mt-son': {
      w: 20, h: 14,
      // ô xem trước: mảng tường có mái; cảnh vẽ màu sơn lên vách ngoài, viền mái (home-scene.js)
      draw(g, L, x, y) {
        const c = DTC.Home.paintColor(L);
        R(g, x, y, 20, 3, '#b8664a'); R(g, x, y + 3, 20, 11, c);
        if (L === 0) { g.fillStyle = 'rgba(110, 120, 90, 0.35)'; g.fillRect(x + 3, y + 4, 5, 4); g.fillRect(x + 12, y + 6, 4, 6); }
        if (L >= 3) for (let i = 0; i < 20; i += 4) { R(g, x + i, y + 10, 4, 4, (i / 4) % 2 ? '#9a8f80' : '#b8ab9c'); R(g, x + i, y + 10, 4, 1, '#d0c4b4'); }
        R(g, x + 7, y + 5, 6, 5, '#3a2a22'); R(g, x + 8, y + 6, 4, 3, '#a9d6e8');
      },
    },
    'mt-cua': {
      w: 10, h: 28,
      // ô xem trước: cửa nhìn thẳng; trong cảnh cửa nằm ở vách trái, chỉ thấy cạnh (strip)
      draw(g, L, x, y, t) {
        const C = [['#8a8f99', '#6d727c'], ['#c9ced6', '#9aa0aa'], ['#7a3a22', '#5c2a18'], ['#3a2a22', '#2a1e18']][L];
        R(g, x, y, 10, 28, C[1]); R(g, x + 1, y + 1, 8, 27, C[0]);
        if (L === 0) for (let k = 2; k < 28; k += 3) R(g, x + 1, y + k, 8, 1, C[1]);
        if (L === 1) { R(g, x + 2, y + 2, 6, 11, '#bfe3f0'); R(g, x + 2, y + 15, 6, 11, '#bfe3f0'); R(g, x + 3, y + 3, 1, 4, '#ffffff'); }
        if (L === 2) { R(g, x + 2, y + 2, 6, 10, '#8a4a2e'); R(g, x + 2, y + 15, 6, 11, '#8a4a2e'); R(g, x + 3, y + 3, 4, 1, '#a0603a'); }
        if (L === 3) { R(g, x + 2, y + 2, 6, 24, '#4a3a2e'); R(g, x + 7, y + 13, 2, 3, '#1e1f26'); R(g, x + 7, y + 13, 2, 1, blink(t, 1) ? '#5bb8f0' : '#2a4a6a'); }
        R(g, x + 7, y + 15, 1, 2, '#e2b54a');
      },
      strip(g, L, x, y, t) {
        const C = [['#8a8f99', '#6d727c'], ['#c9ced6', '#bfe3f0'], ['#7a3a22', '#5c2a18'], ['#3a2a22', '#4a3a2e']][L];
        R(g, x, y, 4, 28, C[0]); R(g, x + 1, y + 1, 2, 26, C[1]);
        if (L === 0) for (let k = 1; k < 28; k += 3) R(g, x, y + k, 4, 1, '#5b5866');
        if (L === 3) R(g, x + 3, y + 13, 1, 2, blink(t, 1) ? '#5bb8f0' : '#2a4a6a');
        R(g, x + 3, y + 15, 1, 1, '#e2b54a');
      },
    },
    'mt-so': {
      w: 8, h: 7,
      draw(g, L, x, y, t) {
        const dig = (c) => { R(g, x + 2, y + 2, 1, 3, c); R(g, x + 4, y + 2, 2, 1, c); R(g, x + 5, y + 3, 1, 1, c); R(g, x + 4, y + 4, 2, 1, c); };   // "12"
        if (L === 0) { dig('#f4f1ea'); return; }
        if (L === 1) { R(g, x, y + 1, 8, 5, '#2a5aa0'); R(g, x, y + 1, 8, 1, '#3a7ad0'); dig('#ffffff'); }
        else if (L === 2) { R(g, x, y + 1, 8, 5, '#f4f1ea'); dig('#3a2a22'); R(g, x + 2, y - 1, 4, 2, '#fff3c4'); }
        else { R(g, x, y + 1, 8, 5, '#c9a24a'); R(g, x, y + 1, 8, 1, '#ffe27a'); dig('#5c3820'); R(g, x + 3, y - 2, 2, 3, '#fff3c4'); R(g, x + 3, y - 3, 2, 1, '#3a3e48'); }
      },
    },
    'mt-hien': {
      w: 30, h: 8,
      // mái hiên chìa ra sân từ vách trái (bám tường ở mép phải ô)
      draw(g, L, x, y) {
        if (L === 0) return;
        if (L === 1) { for (let i = 0; i < 30; i++) R(g, x + i, y + 3 - Math.floor(i / 10), 1, 2, i % 3 ? '#9fb0c4' : '#7d8ea4'); R(g, x + 1, y + 5, 1, 3, '#6d727c'); }
        else if (L === 2) { for (let i = 0; i < 30; i++) R(g, x + i, y + 3 - Math.floor(i / 10), 1, 3, ((i / 3) | 0) % 2 ? '#e5534b' : '#f4f1ea'); for (let i = 0; i < 30; i += 3) R(g, x + i, y + 6 - Math.floor(i / 10), 2, 1, '#c8443a'); }
        else { for (let i = 0; i < 30; i++) R(g, x + i, y + 3 - Math.floor(i / 10), 1, 1, '#bfe3f0'); R(g, x, y + 4, 30, 1, '#6d727c'); for (let i = 0; i < 30; i += 8) R(g, x + i, y + 1 - Math.floor(i / 10), 1, 4, '#6d727c'); g.fillStyle = 'rgba(190, 230, 245, 0.35)'; g.fillRect(x, y + 1, 30, 3); }
      },
    },
    'mt-nen': {
      w: 20, h: 8,
      // ô xem trước: chân nhà; cảnh vẽ bậc nền (home-scene.js)
      draw(g, L, x, y) {
        R(g, x, y, 20, 4, '#e6d8bb'); R(g, x + 3, y, 5, 4, '#6b5a4a');
        if (L === 0) { R(g, x, y + 4, 20, 2, '#9b8f80'); R(g, x, y + 6, 20, 2, '#5bb8f0'); R(g, x + 2, y + 6, 4, 1, '#bfe6f4'); }
        else { R(g, x, y + 4, 20, 3, '#b8ab9c'); R(g, x, y + 4, 20, 1, '#d0c4b4'); R(g, x + 2, y + 7, 7, 1, '#9b8f80'); }
      },
    },
  };

  function hueRGB(t) {
    const h = (t * 60) % 360 / 60, x = 1 - Math.abs(h % 2 - 1);
    const [r, g, b] = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : h < 5 ? [x, 0, 1] : [1, 0, x];
    return [r, g, b].map(v => Math.round(120 + v * 135)).join(', ');
  }

  // Món chỉ có hình nhìn từ trên (js/gfx/inside-art-more.js): ảnh xem trước vẽ món đó trên một mẩu sàn / tường
  function insidePreview(id, L) {
    const IA = DTC.InsideArt, it = DTC.data.inside.items[id], c = document.createElement('canvas');
    const yard = !!it && it.room === 'san', tier = DTC.state && DTC.state.home ? DTC.state.home.tier : 0;
    if (id === 'v-loi') {                                                // nền sân
      c.width = 52; c.height = 36;
      IA.yardGround(c.getContext('2d'), L, tier, 2, 2, 48, 32, 1, 16);
      return c;
    }
    let kind = it ? (it.kinds ? it.kinds[L] : it.kind) : 'floor';
    let s = it && it.size && it.size[L];
    if (s == null && it && it.size) { s = it.size.find(v => v != null); if (it.kinds) kind = it.kinds[it.size.indexOf(s)]; }   // "Chưa có": khung trống cỡ món
    if (kind === 'wall') {
      const w = (s || 1) * 16;
      c.width = w + 4; c.height = 36;
      const g = c.getContext('2d');
      g.fillStyle = '#efe4cc'; g.fillRect(0, 0, c.width, c.height);
      if (yard) IA.yardBack(g, tier, 0, -2, c.width, 40);
      if (L > 0 || (it.size && it.size[0] != null)) IA.draw(g, id, L, 2, -2, w, 40, { t: 0 });
      return c;
    }
    const w = (s ? s[0] : 1) * 16, d = (s ? s[1] : 1) * 16, h = Math.max(4, IA.height(id, L)), pad = kind === 'rug' ? 2 : 4;
    c.width = w + 4; c.height = d + h + pad + 2;
    const g = c.getContext('2d');
    g.fillStyle = yard ? '#cfe6ee' : '#efe4cc'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = yard ? '#a48c6a' : '#e2d6bc'; g.fillRect(0, c.height - d - 2, c.width, d + 2);
    if (it.size && it.size[L] != null) IA.draw(g, id, L, 2, c.height - d - 2, w, d, { t: 0 });
    return c;
  }

  DTC.HomeArt = {
    ART,
    has(id) { return !!ART[id]; },
    draw(g, id, L, x, y, t, on) { const a = ART[id]; if (a) a.draw(g, L, x, y, t || 0, on); },
    // Ảnh xem trước (canvas): nền tường mờ + món cấp L, chừa viền 1 điểm
    preview(id, L) {
      if (!ART[id]) return insidePreview(id, L);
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
