// Người xin việc trên cảnh (KICH-BAN-TUYEN-NGUOI.md Bước 2, logic js/systems/hire.js).
//   Người tới đi bộ từ đầu hẻm vào đứng chờ: xin làm dãy trọ thì đứng ở cổng, xin trông tiệm thì đứng trước tiệm tạp hoá.
//   Trên đầu có cái cặp nhỏ (khác dấu "!" của người xem phòng); người quen có thêm ngôi sao. Bấm vào: mở thẻ phỏng vấn (js/ui/hire-card.js).
//   Tối (20g30–6g30) thì về, sáng quay lại như người xem phòng. Cho về / đợi lâu bỏ đi: đi ra đầu hẻm. Nhận làm: biến mất (đi làm theo giờ).
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const HD = DTC.data.house;
  const SPEED = 34;
  const walkers = {};                               // pid → { x, y, to, dir, frame, walkT, out (đang đi về), look, known }

  const night = () => { const h = DTC.Clock.hour; return h >= 20.5 || h < 6.5; };
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  // Chỗ đứng: thứ tự trong hàng của từng nơi (cổng dãy trọ / trước tiệm)
  function spot(c, list) {
    const shop = c.role === 'tiem', same = list.filter(o => (o.role === 'tiem') === shop), i = Math.max(0, same.indexOf(c));
    return shop ? { x: -26 - i * 13, y: 183 } : { x: 10 + i * 12, y: HD.feet.corridor };   // trông tiệm: đứng mép hẻm trước tiệm, khỏi lẫn hàng khách
  }

  function update(dt) {
    if (!DTC.Hire || !DTC.Hire.ready) return;
    const list = DTC.Hire.present, away = night();   // Chương 4: chỉ người xin việc của dãy đang đứng
    for (const c of list) {
      const s = spot(c, list);
      let w = walkers[c.pid];
      if (!w) w = walkers[c.pid] = { x: HD.outX, y: s.y, to: s.x, dir: 'right', frame: 0, walkT: 0, out: false, look: c.look, known: !!c.known };
      w.out = false;
      w.to = away ? HD.outX : s.x;
      w.y = s.y;
    }
    for (const [pid, w] of Object.entries(walkers)) {
      if (!list.some(c => c.pid === pid)) { w.out = true; w.to = HD.outX; }
      const dx = w.to - w.x;
      if (Math.abs(dx) < 0.5) {
        w.x = w.to; w.frame = 0; w.dir = w.out || away ? 'left' : 'down';
        if (w.out && w.x <= HD.outX + 1) delete walkers[pid];
        continue;
      }
      w.dir = dx > 0 ? 'right' : 'left';
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * WM() * dt);
      w.walkT += dt * WM(); w.frame = [1, 0, 2, 0][Math.floor(w.walkT / 0.14) % 4];
    }
  }

  // Cái cặp nhỏ (nâu, quai đen), người quen thêm ngôi sao vàng bên cạnh
  function badge(g, x, y, known) {
    R(g, x + 1, y, 4, 1, '#3a2a22'); R(g, x + 1, y + 1, 1, 1, '#3a2a22'); R(g, x + 4, y + 1, 1, 1, '#3a2a22');
    R(g, x - 1, y + 2, 8, 6, '#3a2a22'); R(g, x, y + 3, 6, 4, '#b5713a'); R(g, x, y + 3, 6, 1, '#d99a5a'); R(g, x + 2, y + 4, 2, 1, '#ffd166');
    if (known) { R(g, x + 9, y + 1, 1, 5, '#ffd166'); R(g, x + 7, y + 3, 5, 1, '#ffd166'); R(g, x + 8, y + 2, 3, 3, '#ffd166'); }
  }

  function draw(g) {
    const t = performance.now() / 1000;
    for (const w of Object.values(walkers).sort((a, b) => a.y - b.y)) {
      if (w.x <= HD.outX + 1) continue;
      DTC.Sprites.draw(g, w.look, w.x, w.y, w.dir, w.frame, 'binh');
      if (!w.out && Math.abs(w.to - w.x) < 0.5 && !night()) badge(g, Math.round(w.x) - 3, Math.round(w.y) - 38 + Math.round(Math.sin(t * 4 + w.x)), w.known);
    }
  }

  DTC.module('HireScene', {
    init() {
      DTC.Render.layer('xin-viec', 20.7, draw);
      DTC.on('hire:take', ({ cand }) => { delete walkers[cand.pid]; });
      DTC.on('prop:change', () => { for (const k of Object.keys(walkers)) delete walkers[k]; });   // Chương 4: qua dãy khác, người chờ ở dãy cũ không đi ra   // nhận làm: đi làm theo giờ (staff-scene / quầy tiệm)
    },
    update(dt) { update(dt); },
    // Bấm trúng người đang đứng chờ: mở thẻ phỏng vấn
    tap(x, y) {
      if (DTC.Render.where !== 'day') return false;
      for (const [pid, w] of Object.entries(walkers).sort((a, b) => b[1].y - a[1].y)) {
        if (w.out || Math.abs(w.to - w.x) > 0.5) continue;
        if (Math.abs(x - w.x) <= 7 && y >= w.y - 30 && y <= w.y + 1) { DTC.Sound.play('click'); DTC.HireCard.open(pid); return true; }
      }
      return false;
    },
    badge,                                   // cái cặp trên đầu (quán theo khu cũng dùng: js/gfx/quan-scene.js)
    // Vị trí người đang đứng (để kéo khung nhìn tới)
    where(pid) { const w = walkers[pid]; return w ? { x: w.x, y: w.y } : null; },
  });
})();
