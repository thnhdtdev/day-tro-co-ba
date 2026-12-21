// Vẽ ki-ốt mặt bằng ở ô P1 (js/systems/kiosk.js). Chỉ để nhìn, KHÔNG lưu, dùng Math.random.
//   - Đang thi công: ván ép che, bảng "Đang thi công", bụi.
//   - Trống: cửa cuốn kéo xuống, dán giấy "Cho thuê mặt bằng"; người hỏi thuê đứng trước có dấu "!".
//   - Có tiệm: bảng hiệu trên diềm mái; giờ mở cửa thì cửa cuốn kéo lên, thấy quầy, đồ theo loại tiệm, chủ tiệm đứng bán,
//     thỉnh thoảng có khách ngoài hẻm ghé mua. Đóng cửa thì cửa cuốn xuống. Tối có đèn.
// Bấm vào ki-ốt (hoặc người hỏi thuê): mở bảng Ki-ốt (js/ui/kiosk-panel.js).
// Lớp vẽ: 10.3 ki-ốt (sau nhà, trước người) · 20.4 người hỏi thuê, khách mua · 45 đèn tiệm · 50 dấu "!", bong bóng
(function () {
  const H = DTC.data.house;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a);
  const TEXT = '"VT323", monospace';
  const KD = () => DTC.data.kiosk;
  const L = () => DTC.House.layout(KD().room);
  const ramp = c => DTC.Palette.ramp(c);
  const hour = () => DTC.Clock.hour;
  const buyers = [];
  let nextBuyer = 4;

  const isOpen = () => {
    const sh = DTC.Kiosk.shop;
    if (!sh || DTC.Kiosk.stage !== 'shop') return false;
    const o = DTC.Kiosk.shopData(sh.type).open;
    return hour() >= o[0] && hour() < o[1] && !DTC.BigEvents.flooding;
  };

  // ---------- Từng phần ----------
  function shutter(g, x, top, w, h) {
    R(g, x, top, w, h, '#a3acb6');
    for (let y = top + 1; y < top + h; y += 3) R(g, x, y, w, 1, '#8a939e');
    R(g, x, top + h - 3, w, 3, '#6f7782'); R(g, x + (w >> 1) - 4, top + h - 6, 8, 2, '#4b4f5a');
  }
  function paper(g, cx, y, lines, ink) {
    const w = 34, h = 6 + lines.length * 6;
    R(g, cx - w / 2, y, w, h, '#f4f1ea'); R(g, cx - w / 2, y, w, 1, '#d9d2c2');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = ink || '#c8362b';
    lines.forEach((t, i) => g.fillText(t, cx, y + 6 + i * 6));
  }
  function signBoard(g, text, color) {
    const r = L(), y = r.top - 7, c = ramp(color);
    R(g, r.x + 1, y, r.w - 2, 7, c[4]); R(g, r.x + 2, y + 1, r.w - 4, 5, c[2]); R(g, r.x + 2, y + 1, r.w - 4, 1, c[1]);
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffffff';
    g.fillText(text, r.x + r.w / 2, y + 5.5);
  }

  // Đồ trong tiệm theo loại (x, top, fl: mép trái, trần, sàn của ô)
  const GOODS = {
    'giat-say'(g, x, top, fl) {
      for (const mx of [x + 4, x + 45]) {
        R(g, mx, fl - 17, 11, 14, '#eef2f5'); R(g, mx, fl - 17, 11, 1, '#ffffff'); R(g, mx + 2, fl - 13, 7, 7, '#7fa9bd'); R(g, mx + 3, fl - 12, 5, 5, '#bfe6f5');
        R(g, mx + 8, fl - 16, 2, 1, '#6cc08b');
      }
      R(g, x + 16, fl - 6, 7, 4, '#a8744f'); R(g, x + 17, fl - 7, 5, 1, '#f28bc0');   // giỏ đồ
      R(g, x + 8, top + 6, 44, 2, '#c9d1d8');                                          // sào phơi
      for (let k = 0; k < 5; k++) R(g, x + 10 + k * 9, top + 8, 5, 6, ['#f28bc0', '#7fc8f8', '#f4f1ea', '#ffd166', '#6cc08b'][k]);
    },
    'ca-phe'(g, x, top, fl) {
      R(g, x + 6, top + 6, 22, 14, '#3a2a22'); g.font = '5px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#f4f1ea';
      g.fillText('ĐEN 15K', x + 8, top + 12); g.fillText('SỮA 20K', x + 8, top + 18);                 // bảng giá
      R(g, x + 38, fl - 24, 12, 10, '#9aa3ad'); R(g, x + 39, fl - 23, 10, 3, '#c9d1d8'); R(g, x + 42, fl - 15, 2, 2, '#3a2a22');   // máy pha
      for (let k = 0; k < 4; k++) R(g, x + 32 + k * 4, top + 12, 3, 3, '#f4f1ea');                   // ly
    },
    'banh-mi'(g, x, top, fl) {
      R(g, x + 3, fl - 22, 18, 12, '#dfeef5'); R(g, x + 3, fl - 22, 18, 1, '#ffffff'); R(g, x + 2, fl - 23, 20, 1, '#c8362b');   // tủ kính
      R(g, x + 4, fl - 10, 1, 8, '#8a8f99'); R(g, x + 19, fl - 10, 1, 8, '#8a8f99'); R(g, x + 3, fl - 4, 4, 4, '#2b2b33'); R(g, x + 17, fl - 4, 4, 4, '#2b2b33');   // xe đẩy
      for (let k = 0; k < 2; k++) { R(g, x + 5 + k * 8, fl - 15, 6, 3, '#e8b070'); R(g, x + 6 + k * 8, fl - 16, 4, 1, '#f4c890'); }   // ổ bánh mì
      R(g, x + 44, fl - 20, 8, 6, '#f4f1ea'); R(g, x + 45, fl - 21, 6, 1, '#e9dcc0');                // nồi xôi
      const t = performance.now() / 1000;
      for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k * 0.33) % 1; g.fillStyle = 'rgba(255,255,255,' + (0.6 - ph * 0.6) + ')'; g.fillRect(x + 46 + k * 2, fl - 23 - ph * 8, 1, 2); }
      R(g, x + 8, top + 5, 40, 6, '#c8362b'); g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText('BÁNH MÌ PATE', x + 28, top + 10);
    },
    'sua-xe'(g, x, top, fl) {
      for (let k = 0; k < 3; k++) { R(g, x + 6 + k * 9, top + 5, 7, 7, '#2b2b33'); R(g, x + 8 + k * 9, top + 7, 3, 3, '#6b6f78'); }   // vỏ xe treo
      R(g, x + 36, top + 6, 18, 2, '#6b4430'); for (let k = 0; k < 5; k++) R(g, x + 37 + k * 3, top + 8, 1, 4, '#9aa3ad');            // đồ nghề
      R(g, x + 8, fl - 4, 14, 2, '#3a3a44'); R(g, x + 10, fl - 5, 6, 1, '#1f1f24');                   // vệt nhớt
    },
    'tap-hoa'(g, x, top, fl) {
      const cols = ['#e5534b', '#f2b705', '#5bb8f0', '#6cc08b', '#f28bc0', '#e8833a', '#9b7fe0'];
      for (let row = 0; row < 3; row++) {
        R(g, x + 4, top + 12 + row * 9, 34, 1, '#8a5a3c');
        for (let k = 0; k < 8; k++) R(g, x + 5 + k * 4, top + 7 + row * 9, 3, 5, cols[(k + row * 3) % cols.length]);
      }
      R(g, x + 42, fl - 26, 13, 23, '#dfeef5'); R(g, x + 42, fl - 26, 13, 2, '#c8362b'); for (let k = 0; k < 3; k++) R(g, x + 44, fl - 22 + k * 6, 9, 3, cols[k]);   // tủ nước
    },
    'toc-nail'(g, x, top, fl) {
      R(g, x + 8, top + 5, 14, 18, '#c9a24a'); R(g, x + 9, top + 6, 12, 16, '#bfe6f5'); R(g, x + 10, top + 7, 4, 8, '#e6f6fc');   // gương
      R(g, x + 9, fl - 12, 12, 3, '#3a2a22'); R(g, x + 14, fl - 9, 2, 6, '#5b5f68'); R(g, x + 10, fl - 18, 2, 6, '#3a2a22');       // ghế
      R(g, x + 38, fl - 12, 16, 2, '#f4f1ea'); R(g, x + 39, fl - 10, 1, 7, '#c9a24a'); R(g, x + 52, fl - 10, 1, 7, '#c9a24a');    // bàn nail
      for (let k = 0; k < 4; k++) R(g, x + 40 + k * 3, fl - 14, 2, 2, ['#e5534b', '#f28bc0', '#9b7fe0', '#ffd166'][k]);
    },
  };

  function drawKiosk(g) {
    const s = DTC.state;
    if (!s || !DTC.Kiosk.active) return;
    const r = L(), x = r.x, top = r.top, fl = r.bottom, w = r.w, st = DTC.Kiosk.stage;
    R(g, x, top, w, fl - top, '#cfc4ad');                                    // nền tường ô ki-ốt
    R(g, x - 1, top, 3, fl - top, '#cdb592'); R(g, x + 1, top, 1, fl - top, '#b39a76');   // vách trái
    R(g, x, fl - 3, w, 3, '#9a9488');                                         // sàn xi măng
    if (st === 'build') {
      for (let k = 0; k < 4; k++) { R(g, x + 1 + k * 15, top + 2, 14, fl - top - 2, k % 2 ? '#c9a46a' : '#d4b27a'); R(g, x + 1 + k * 15, top + 2, 1, fl - top - 2, '#a8844f'); }
      paper(g, x + w / 2, top + 12, ['ĐANG', 'THI CÔNG'], '#b0302a');
      R(g, x + 6, fl - 22, 2, 22, '#8a8f99'); R(g, x + 14, fl - 22, 2, 22, '#8a8f99'); for (let y = fl - 20; y < fl; y += 5) R(g, x + 6, y, 10, 1, '#8a8f99');   // thang
      const t = performance.now() / 1000;
      g.fillStyle = 'rgba(210, 200, 180, 0.7)';
      for (let k = 0; k < 6; k++) g.fillRect(Math.round(x + 4 + ((k * 13 + t * 9) % (w - 8))), Math.round(fl - ((t * 7 + k * 11) % 30)), 2, 2);
      signBoard(g, 'KI-ỐT', '#8a8f99');
      return;
    }
    if (st === 'empty') {
      shutter(g, x + 1, top, w - 1, fl - top);
      paper(g, x + w / 2, top + 10, ['CHO THUÊ', 'MẶT BẰNG', '09xx.47.47']);
      signBoard(g, 'KI-ỐT P1', '#8a8f99');
      return;
    }
    const sh = DTC.Kiosk.shop, d = DTC.Kiosk.shopData(sh.type), c = ramp(d.color);
    signBoard(g, d.sign, d.color);
    if (!isOpen()) { shutter(g, x + 1, top, w - 1, fl - top); paper(g, x + w / 2, top + 16, ['NGHỈ'], '#3a2a22'); return; }
    R(g, x + 1, top, w - 1, fl - top, c[0]); R(g, x + 1, top + 4, w - 1, fl - top - 4, '#f3ead6');   // tường trong tiệm
    R(g, x + 1, top, w - 1, 4, '#8a939e'); R(g, x + 1, top + 3, w - 1, 1, '#6f7782');                // cửa cuốn kéo lên
    R(g, x, fl - 3, w, 3, '#c9b894');
    GOODS[sh.type](g, x, top, fl);
    if (sh.type === 'sua-xe') {                                              // tiệm sửa xe: không quầy, thợ ngồi sửa chiếc xe phía trước
      DTC.Sprites.draw(g, sh.look, x + 24, fl - 1, 'right', 0, 'vui');
      R(g, x + 31, fl - 5, 5, 5, '#2b2b33'); R(g, x + 32, fl - 4, 3, 3, '#6b6f78'); R(g, x + 45, fl - 5, 5, 5, '#2b2b33'); R(g, x + 46, fl - 4, 3, 3, '#6b6f78');
      R(g, x + 33, fl - 9, 14, 3, '#e5534b'); R(g, x + 33, fl - 9, 14, 1, '#f07a6a'); R(g, x + 34, fl - 11, 6, 2, '#3a2a22'); R(g, x + 46, fl - 14, 1, 6, '#5b5f68'); R(g, x + 45, fl - 14, 3, 1, '#2b2b33');
    } else {
      DTC.Sprites.draw(g, sh.look, x + 30, fl - 1, 'down', 0, 'vui');        // chủ tiệm đứng sau quầy
      R(g, x + 20, fl - 10, 21, 8, c[2]); R(g, x + 20, fl - 10, 21, 1, c[1]); R(g, x + 20, fl - 3, 21, 1, c[3]);   // quầy nhỏ ở giữa
    }
    for (let k = 0; k * 4 < w - 8; k++) R(g, x + 4 + k * 4, top + 4, 4, 3, k % 2 ? '#f4f1ea' : d.color);   // mái hiên sọc
  }

  // ---------- Người hỏi thuê, khách mua ----------
  const appSpots = [12, 32, 48];
  function drawPeople(g) {
    if (!DTC.state || !DTC.Kiosk.active) return;
    const r = L();
    if (DTC.Kiosk.stage === 'empty') DTC.Kiosk.apps().slice(0, 3).forEach((a, i) => DTC.Sprites.draw(g, a.look, r.x + appSpots[i], r.walk, 'up', 0, 'binh'));
    // Bàn ghế nhựa kê ra hẻm (Bước B: cho tiệm lấn hẻm), chỉ lúc mở cửa
    if (DTC.Kiosk.stage === 'shop' && DTC.Kiosk.shop.sidewalk && isOpen()) {
      for (const tx of [r.x + 12, r.x + 38]) {
        const y = H.groundY + 4;
        R(g, tx + 4, y - 7, 12, 2, '#e5534b'); R(g, tx + 5, y - 5, 1, 5, '#b0302a'); R(g, tx + 14, y - 5, 1, 5, '#b0302a');   // bàn
        R(g, tx, y - 4, 4, 2, '#3d8fd0'); R(g, tx, y - 2, 1, 2, '#2f6ea8'); R(g, tx + 3, y - 2, 1, 2, '#2f6ea8');            // ghế
        R(g, tx + 16, y - 4, 4, 2, '#3d8fd0'); R(g, tx + 16, y - 2, 1, 2, '#2f6ea8'); R(g, tx + 19, y - 2, 1, 2, '#2f6ea8');
        R(g, tx + 8, y - 9, 2, 2, '#f4f1ea');                                                                                   // ly
      }
    }
    for (const b of buyers) DTC.Sprites.draw(g, b.look, b.x, b.y, b.dir, b.frame, 'vui');
  }
  function drawTop(g, v) {
    if (!DTC.state || !DTC.Kiosk.active) return;
    const r = L(), zz = performance.now() / 1000, placed = [];
    if (DTC.Kiosk.stage === 'empty') DTC.Kiosk.apps().slice(0, 3).forEach((a, i) => {
      const bob = Math.round(Math.sin(zz * 4 + i) * 1), x = r.x + appSpots[i] - 2, y = r.walk - 37 + bob;
      R(g, x, y, 5, 8, '#3a2a22'); R(g, x + 1, y + 1, 3, 6, '#ffd166'); R(g, x + 2, y + 2, 1, 2, '#3a2a22'); R(g, x + 2, y + 5, 1, 1, '#3a2a22');
    });
    for (const b of buyers) if (b.bubble) DTC.People.drawBubble(g, b.bubble.text, b.x, b.y - 27, v, placed);
  }
  function glow(g) {
    if (!DTC.state || !DTC.Kiosk.active || !isOpen() || DTC.BigEvents.lightsOut) return;
    const d = DTC.Clock.night;
    if (d <= 0.15) return;
    const r = L();
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(130, 95, 35, ' + 0.55 * d + ')'; g.fillRect(r.x + 1, r.top, r.w - 2, r.bottom - r.top);
    g.fillStyle = 'rgba(100, 70, 25, ' + 0.4 * d + ')'; g.fillRect(r.x - 4, r.bottom, r.w + 8, 14);
    g.restore();
  }

  // Khách ngoài hẻm ghé mua: đi tới trước tiệm, đứng mua một lúc, rồi đi
  const BUY = {
    'giat-say': ['Gửi giặt giỏ đồ nha!', 'Chiều lấy được hông?'], 'ca-phe': ['Một ly đen đá!', 'Cho ly bạc xỉu nha.'],
    'banh-mi': ['Một ổ đầy đủ nha!', 'Cho gói xôi gà.'], 'sua-xe': ['Vá giùm cái vỏ!', 'Thay nhớt nha anh.'],
    'tap-hoa': ['Cô ơi, gói mì!', 'Bán chai nước suối.'], 'toc-nail': ['Cắt tóc ngắn nha!', 'Sơn móng màu hồng.'],
  };
  function update(dt) {
    // Ki-ốt ở hẻm 47: đứng dãy khác (Chương 4) thì không có ô P1, bỏ khách ghé mua (trước đây lỗi 'x' → đen màn hình)
    if (DTC.Props && !DTC.Props.atHome) { buyers.length = 0; return; }
    const r = L();
    if (!r) return;
    const biz = (DTC.Kiosk.shop && DTC.Kiosk.shop.biz) || 'tb', RATE = { dat: [2.5, 6, 3], tb: [6, 12, 2], e: [16, 32, 1] }[biz];   // đắt: khách ghé liên tục
    if (isOpen() && buyers.length < RATE[2] && (nextBuyer -= dt) <= 0) {
      nextBuyer = rr(RATE[0], RATE[1]);
      const left = rnd() < 0.5, types = ['sinh-vien', 'van-phong', 'shipper', 'huu-tri', 'cong-nhan', 'ban-online'];
      buyers.push({ look: DTC.Looks.random(types[Math.floor(rnd() * types.length)], rnd), x: left ? H.outX : r.x + 200, y: H.groundY + 6,
        to: r.x + 12 + rr(0, 36), stay: rr(2, 3.5), dir: 'right', frame: 0, walkT: 0, bubble: null, done: false });
    }
    for (const b of buyers.slice()) {
      if (b.bubble && (b.bubble.t -= dt) <= 0) b.bubble = null;
      const dx = b.to - b.x;
      if (Math.abs(dx) < 0.5) {
        b.frame = 0;
        if (b.done) { buyers.splice(buyers.indexOf(b), 1); continue; }
        b.dir = 'up';
        if (b.stay === undefined || (b.stay -= dt) > 0) { if (!b.said) { b.said = true; const sh = DTC.Kiosk.shop; if (sh) b.bubble = { text: BUY[sh.type][Math.floor(rnd() * 2)], t: 2.2 }; } continue; }
        b.done = true; b.to = rnd() < 0.5 ? H.outX : r.x + 220;
        continue;
      }
      b.dir = dx > 0 ? 'right' : 'left';
      const wm = DTC.CONFIG.people.walkMul || 1;                     // tốc độ đi chung (config.js)
      b.x += Math.sign(dx) * Math.min(Math.abs(dx), 40 * wm * dt);
      b.walkT += dt * wm; b.frame = [1, 0, 2, 0][Math.floor(b.walkT / 0.14) % 4];
    }
  }

  DTC.module('KioskScene', {
    hem: true,                // chỉ bấm được khi đứng dãy hẻm 47 (main.js; Chương 4 nhiều dãy)
    init() {
      DTC.Render.layer('ki-ot', 10.3, drawKiosk, 'hem');
      DTC.Render.layer('ki-ot-nguoi', 20.4, drawPeople, 'hem');
      DTC.Render.layer('ki-ot-den', 45.5, glow, 'hem');
      DTC.Render.layer('ki-ot-noi', 50, drawTop, 'hem');
      DTC.on('kiosk:leave', () => { buyers.length = 0; });
    },
    newGame() { buyers.length = 0; },
    afterLoad() { buyers.length = 0; },
    update,
    // Bấm vào ki-ốt hoặc người hỏi thuê: mở bảng Ki-ốt (kèm người được bấm)
    tap(x, y) {
      if (!DTC.state || !DTC.Kiosk.active) return false;
      const r = L();
      if (DTC.Kiosk.stage === 'empty') {
        const list = DTC.Kiosk.apps().slice(0, 3);
        for (let i = 0; i < list.length; i++) {
          const ax = r.x + appSpots[i];
          if (Math.abs(x - ax) <= 7 && y >= r.walk - 38 && y <= r.walk + 1) { DTC.emit('kiosk:tap', { app: list[i].id }); return true; }
        }
      }
      if (x >= r.x && x < r.x + r.w && y >= r.top - 8 && y <= r.bottom) { DTC.emit('kiosk:tap', {}); return true; }
      return false;
    },
  });
})();
