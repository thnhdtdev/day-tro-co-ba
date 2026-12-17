// Vẽ người làm dãy trọ (Chương 3 Bước 5, js/systems/staff.js) theo giờ làm (id = vị trí):
//   quản lý đứng bàn nhựa ở sân phơi (sổ sách) · thợ sửa đứng trước phòng đang sửa (thùng đồ nghề), rảnh thì ngồi sân
//   · dọn vệ sinh cầm chổi quét hành lang (có tầng 2 thì nửa sau quét ban công) · bảo vệ ngồi ghế nhựa cạnh cổng, rọi đèn pin.
// Bấm vào người làm: họ nói một câu (data/staff.js talk).
(function () {
  const D = DTC.data.house, FL = D.floors;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ST = () => DTC.Staff;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const talk = {};                                   // { id: { text, until (giờ thật, giây) } }

  // Vị trí từng người lúc này: { id, x, y, dir, frame, prop }
  function spots() {
    const out = [], h = DTC.Clock.hour, t = performance.now() / 1000;
    if (!ST() || !ST().on) return out;
    if (ST().here('quanly')) out.push({ id: 'quanly', x: 284, y: FL[0].walk, dir: 'down', frame: 0, prop: 'ban' });
    if (ST().here('tho')) {
      const job = DTC.state.staff.bonJob, l = job && now() < job.until && DTC.House.layout(job.room);
      if (l && DTC.House.get(job.room)) out.push({ id: 'tho', x: l.x + Math.min(l.w - 10, 42), y: FL[l.floor].walk, dir: 'up', frame: 0, prop: 'thung' });
      else out.push({ id: 'tho', x: 328, y: FL[0].walk, dir: 'left', frame: 0, prop: 'thung' });
    }
    if (ST().here('don')) {
      const k = (h - 7) / 3, up = DTC.state.built.tang2 && k >= 0.5, kk = up ? (k - 0.5) * 2 : DTC.state.built.tang2 ? k * 2 : k;
      const ph = (kk * 3) % 1, tri = ph < 0.5 ? ph * 2 : 2 - ph * 2, x0 = 40, x1 = 268;
      out.push({ id: 'don', x: x0 + tri * (x1 - x0), y: FL[up ? 1 : 0].walk, dir: ph < 0.5 ? 'right' : 'left', frame: [1, 0, 2, 0][Math.floor(t * 4) % 4], prop: 'choi' });
    }
    if (ST().here('baove')) {
      const nap = ST().mood('baove') === 'bieng' && h >= 1 && h < 4;
      out.push({ id: 'baove', x: 46, y: FL[0].walk, dir: nap ? 'down' : 'right', frame: 0, prop: 'ghe', nap });
    }
    return out;
  }

  function drawProp(g, p, t) {
    const x = p.x, y = p.y;
    if (p.prop === 'ban') {                          // bàn nhựa xanh + sổ + ly cà phê
      R(g, x + 6, y - 10, 14, 2, '#3d8fc4'); R(g, x + 7, y - 8, 1, 8, '#2f6f9a'); R(g, x + 18, y - 8, 1, 8, '#2f6f9a');
      R(g, x + 8, y - 12, 6, 2, '#f4f1ea'); R(g, x + 8, y - 12, 6, 1, '#d94c3d'); R(g, x + 16, y - 13, 2, 3, '#6b4430');
    } else if (p.prop === 'thung') {                 // thùng đồ nghề đỏ
      const bx = p.dir === 'left' ? x - 14 : x + 6;
      R(g, bx, y - 6, 9, 6, '#c8362b'); R(g, bx, y - 6, 9, 1, '#e5534b'); R(g, bx + 3, y - 8, 3, 2, '#3a2a22');
      if (p.dir === 'up' && Math.floor(t * 3) % 2) R(g, x - 3, y - 24, 2, 2, '#ffd166');   // tia lửa / ánh đèn
    } else if (p.prop === 'choi') {                  // cây chổi
      const d = p.dir === 'right' ? 1 : -1, sx = x + d * 5;
      for (let k = 0; k < 9; k++) R(g, sx + d * Math.floor(k / 3), y - 14 + k, 1, 1, '#a8744f');
      R(g, sx + d * 3 - 2, y - 5, 5, 4, '#d9b45a'); R(g, sx + d * 3 - 2, y - 2, 5, 1, '#b8923a');
      if (Math.floor(t * 4) % 2) R(g, sx + d * 6, y - 2, 1, 1, '#c9bfa8');   // bụi
    } else if (p.prop === 'ghe') {                   // ghế nhựa đỏ
      R(g, x - 10, y - 9, 8, 2, '#d94c3d'); R(g, x - 10, y - 16, 2, 7, '#d94c3d'); R(g, x - 10, y - 7, 1, 7, '#b8362b'); R(g, x - 3, y - 7, 1, 7, '#b8362b');
    }
  }

  function bubble(g, text, x, y) {
    g.save();
    g.font = '6px "VT323", monospace'; g.textAlign = 'center';
    const w = Math.ceil(g.measureText(text).width) + 6;
    R(g, x - w / 2, y - 9, w, 9, '#ffffff'); R(g, x - w / 2, y, w, 1, '#c9c2b0'); R(g, x - 1, y, 2, 2, '#ffffff');
    g.fillStyle = '#2b2b33'; g.fillText(text, x, y - 2);
    g.restore();
  }

  function draw(g) {
    const t = performance.now() / 1000;
    for (const p of spots()) {
      if (p.prop !== 'thung' && p.prop !== 'choi') drawProp(g, p, t);
      DTC.Sprites.draw(g, ST().lookOf(p.id), p.x, p.y, p.dir, p.frame, p.nap ? 'buon' : 'binh');
      if (p.prop === 'thung' || p.prop === 'choi') drawProp(g, p, t);
      if (p.nap) { g.save(); g.font = '6px "VT323", monospace'; g.fillStyle = '#ffffff'; g.fillText('z', p.x + 6 + (t % 2) * 2, p.y - 28 - (t % 2) * 3); g.restore(); }
      const b = talk[p.id];
      if (b && b.until > t) bubble(g, b.text, p.x, p.y - 28);
    }
  }

  // Đèn pin bảo vệ (lớp sáng ban đêm)
  function glow(g) {
    if (!ST() || !ST().on || !ST().here('baove') || DTC.Clock.night < 0.3) return;
    const p = spots().find(x => x.id === 'baove');
    if (!p || p.nap) return;
    const t = performance.now() / 1000, sw = Math.sin(t * 0.8) * 10;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(120, 110, 60, ' + 0.45 * DTC.Clock.night + ')';
    g.beginPath(); g.moveTo(p.x + 4, p.y - 14); g.lineTo(p.x - 40 + sw, p.y + 6); g.lineTo(p.x - 18 + sw, p.y + 10); g.closePath(); g.fill();
    g.restore();
  }

  DTC.module('StaffScene', {
    init() {
      DTC.Render.layer('nguoi-lam', 20.6, draw);
      DTC.Render.layer('nguoi-lam-den', 45.8, glow);
      const say = (id, text) => { talk[id] = { text, until: performance.now() / 1000 + 2.5 }; };
      DTC.on('staff:rent', () => say('quanly', 'Để làm giấy tờ liền!'));
      DTC.on('staff:fix', () => say('tho', 'Xong rồi nha!'));
    },
    // Bấm trúng người làm: nói một câu
    tap(x, y) {
      if (DTC.Render.where !== 'day') return false;
      const p = spots().find(a => Math.abs(x - a.x) <= 7 && y >= a.y - 26 && y <= a.y + 1);
      if (!p) return false;
      const S = DTC.data.staff, line = DTC.Hire.say(ST().get(p.id), DTC.util.pick(S.talk[p.id]));
      talk[p.id] = { text: line.replace(/[“”]/g, '').slice(0, 34), until: performance.now() / 1000 + 3 };
      DTC.Sound.play('click');
      DTC.UI.toast(ST().callOf(p.id).replace(/^./, c => c.toUpperCase()) + ': ' + line, 3500);
      return true;
    },
  });
})();
