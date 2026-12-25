// Bản đồ (Chương 4, KICH-BAN-CHUONG-4.md mục Bản đồ và đi lại).
//   Nút Bản đồ ở thanh dưới chỉ hiện khi có từ hai dãy trở lên (Props.many); lúc đó nút Nhà mình ẩn đi (về nhà bằng Bản đồ). Bảng không dừng game.
//   Bản đồ pixel nhìn từ trên xuống (canvas W×H, CSS phóng to): phố, sông, đường lớn, tuyến metro có tàu chạy,
//   mỗi nơi là một căn nhà nhỏ (dãy trọ: dãy dài nhiều cửa · Nhà mình: nhà mái đỏ), mũi tên vàng nhún nhảy chỗ đang đứng.
//   Tên từng nơi là nút HTML đè lên canvas (chữ tiếng Việt rõ nét). Bấm một nơi → ô dưới bản đồ: tên, số phòng có người, sao,
//   nút Đi tới (mất mấy giờ, js/systems/props.js travel) / Về dãy / Về nhà. Lúc đi: xe máy chạy theo đường lớn rồi mới tới.
//   Toạ độ từng nơi: data/props.js `map` (Nhà mình: DTC.data.props.homeMap). Nền vẽ một lần vào canvas phụ (bg), mỗi khung vẽ lại tàu, mũi tên, xe.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const hoursText = h => (h === 0 ? 'đi bộ là tới' : 'mất ' + String(h).replace('.', ',') + ' giờ');
  const W = 200, H = 120, HOME = 'nha';
  const ROAD_Y = 50, ROAD_X = 84;          // đường lớn ngang / dọc (xe máy chạy theo đường ngang)
  const RIDE_MS = 1500;                    // xe chạy trên bản đồ bao lâu (giây thật) rồi mới tới
  let going = null;            // { to, t0, path } đang chạy xe
  let sel = null;              // nơi đang chọn (bấm vào nhà trên bản đồ); null = chỗ đang đứng
  let bg = null, raf = 0;

  // ----- Hình pixel nhỏ: mỗi chữ một ô, '.' trong suốt -----
  const DAY = [               // dãy trọ: mái dài, nhiều cửa
    '.KKKKKKKKKKK.',
    'KRRRRRRRRRRRK',
    'KLLLLLLLLLLLK',
    'KKKKKKKKKKKKK',
    'KWDWWDWWDWWDK',
    'KWDWWDWWDWWDK',
    'KKKKKKKKKKKKK',
  ];
  const HOUSE = [             // Nhà mình
    '....K....',
    '...KRK...',
    '..KRRRK..',
    '.KRRRRRK.',
    'KRRRRRRRK',
    '.KWWWWWK.',
    '.KWBWDWK.',
    '.KWBWDWK.',
    '.KKKKKKK.',
  ];
  const PIN = ['.KKK.', 'KYYYK', 'KYYYK', '.KYK.', '..K..'];
  const BANG = ['.KKK.', 'KRRRK', 'KRRRK', 'KRRRK', '.KRK.', '.KKK.', '.KRK.', '.KKK.'];   // dấu "!" đỏ: có chuyện chờ mình tới
  const FLAG = ['KYYYY', 'KYYYY', 'K....', 'K....', 'K....'];                            // cờ vàng "Bán lại" cắm cạnh nhà
  const MOTO = ['....KK.', '.KKRRK.', 'KRRRRRK', 'KKKKKKK', '.K...K.'];
  const PAL = { K: '#3a2a22', W: '#f6ead2', D: '#8a5a3a', B: '#7fc8f8', Y: '#ffd166', R: '#c8503a', L: '#e07a5a' };
  const ROOF = { hem47: ['#c8503a', '#e07a5a'], dh: ['#3a7ad0', '#6fa3e6'], kcn: ['#6b7d3a', '#93a85a'], tt: ['#8a4fb0', '#b37fd6'], tx: ['#2f9a6a', '#5cc48f'] };
  function stamp(g, rows, x, y, pal) {
    for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === '.') continue;
      g.fillStyle = pal[ch] || PAL[ch];
      g.fillRect(x + c, y + r, 1, 1);
    }
  }

  // ----- Các nơi trên bản đồ -----
  function places() {
    const P = DTC.Props, D = DTC.data.props, out = [];
    for (const id of P.owned) {
      const m = (D.list[id] && D.list[id].map) || { x: 100, y: 60 };
      out.push({ id, x: m.x, y: m.y, side: m.side, name: P.title(id), short: P.short(id), kind: 'day' });
    }
    // Chương 4: chỗ bán lại / đang sang tên (js/systems/branch.js)
    const B = DTC.Branch, sale = B.forSale().concat(B.buying ? [B.buying.id] : []);
    for (const id of sale) {
      if (P.has(id)) continue;
      const m = D.list[id].map;
      out.push({ id, x: m.x, y: m.y, side: m.side, name: P.title(id), short: P.short(id), kind: 'sale' });
    }
    const h = D.homeMap || { x: 46, y: 34 };
    out.push({ id: HOME, x: h.x, y: h.y, name: 'Nhà mình', short: 'Nhà mình', kind: 'home' });
    return out;
  }
  const hereId = () => (DTC.Render.where === 'day' ? DTC.Props.cur : HOME);
  const placeOf = id => places().find(p => p.id === id);

  // ----- Nền: vẽ một lần -----
  function rng(seed) { let s = seed; return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); }
  // Sông uốn qua góc phải dưới · tuyến metro chéo qua giữa (Chương 3 metro về hẻm 47: có ga gần hẻm)
  const RIVER = [[200, 56], [184, 60], [170, 70], [168, 84], [158, 100], [142, 110], [126, 120]];
  const METRO = [[0, 98], [56, 98], [80, 84], [122, 84], [150, 64], [200, 42]];
  const STATIONS = [[104, 84], [178, 51], [30, 98]];
  function along(path, step, fn) {        // đi dọc đường gấp khúc, mỗi `step` px gọi fn(x, y)
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, y0] = path[i], [x1, y1] = path[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let k = 0; k < n; k++) fn(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n);
    }
  }
  function pathLen(path) { let L = 0; for (let i = 0; i < path.length - 1; i++) L += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]); return L; }
  function pointAt(path, d) {             // điểm cách đầu đường d px
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, y0] = path[i], [x1, y1] = path[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
      if (d <= L) return [x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L];
      d -= L;
    }
    return path[path.length - 1];
  }
  function drawBg() {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d'), rnd = rng(47);
    g.fillStyle = '#d9cfbd'; g.fillRect(0, 0, W, H);                 // hẻm nhỏ giữa các khu
    const roofs = ['#c9805a', '#d9a36a', '#b8c4cf', '#e0b48a', '#a9b98a', '#cf9d7a'];
    for (let by = 1; by < H; by += 10) for (let bx = 1; bx < W; bx += 12) {
      const park = rnd() < 0.12;
      g.fillStyle = park ? '#a5d17f' : '#efe6d2'; g.fillRect(bx, by, 10, 8);
      if (park) {
        for (let k = 0; k < 3; k++) { const tx = bx + 1 + Math.floor(rnd() * 7), ty = by + 1 + Math.floor(rnd() * 5); g.fillStyle = '#5f9e4a'; g.fillRect(tx, ty, 2, 2); g.fillStyle = '#86c065'; g.fillRect(tx, ty, 1, 1); }
      } else {
        for (let k = 0; k < 3; k++) {
          const w = 3 + Math.floor(rnd() * 2), tx = bx + Math.floor(rnd() * (10 - w)), ty = by + Math.floor(rnd() * 5);
          g.fillStyle = roofs[Math.floor(rnd() * roofs.length)]; g.fillRect(tx, ty, w, 2);
          g.fillStyle = 'rgba(58,42,34,0.25)'; g.fillRect(tx, ty + 2, w, 1);
        }
      }
    }
    // Sông: bờ cát rồi nước, vệt sáng giữa dòng
    const disc = (x, y, r, col) => { g.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); } };
    along(RIVER, 1, (x, y) => disc(x, y, 7, '#cdb88a'));
    along(RIVER, 1, (x, y) => disc(x, y, 6, '#6fb8e8'));
    along(RIVER, 1, (x, y) => disc(x, y, 3, '#86c8f0'));
    along(RIVER, 9, (x, y) => { g.fillStyle = '#d4eefc'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); });
    // Đường lớn: viền sẫm, mặt nhựa, vạch vàng giữa đường (đè lên sông thành cầu)
    const road = (x, y, w, h) => { g.fillStyle = '#5f5c5a'; g.fillRect(x, y, w, h); };
    road(0, ROAD_Y - 3, W, 7); road(ROAD_X - 3, 0, 7, H);
    g.fillStyle = '#86827e'; g.fillRect(0, ROAD_Y - 2, W, 5); g.fillRect(ROAD_X - 2, 0, 5, H);
    g.fillStyle = '#f2d36b';
    for (let x = 0; x < W; x += 5) if (Math.abs(x - ROAD_X) > 4) g.fillRect(x, ROAD_Y, 3, 1);
    for (let y = 0; y < H; y += 5) if (Math.abs(y - ROAD_Y) > 4) g.fillRect(ROAD_X, y, 1, 3);
    // Metro trên cao: bóng đổ, đường ray xám, ga trắng mái xanh
    along(METRO, 1, (x, y) => { g.fillStyle = 'rgba(58,42,34,0.3)'; g.fillRect(Math.round(x) - 1, Math.round(y) + 2, 3, 1); });
    along(METRO, 1, (x, y) => { g.fillStyle = '#9aa0a8'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); });
    along(METRO, 1, (x, y) => { g.fillStyle = '#c7ccd2'; g.fillRect(Math.round(x), Math.round(y), 1, 1); });
    for (const [x, y] of STATIONS) {
      g.fillStyle = '#3a2a22'; g.fillRect(x - 4, y - 3, 9, 6);
      g.fillStyle = '#f6f6f6'; g.fillRect(x - 3, y - 2, 7, 4);
      g.fillStyle = '#3a7ad0'; g.fillRect(x - 3, y - 2, 7, 1);
    }
    return c;
  }

  // ----- Mỗi khung: nền + nhà + tàu + mũi tên + xe -----
  function draw(now) {
    const cv = $('map-canvas');
    if (!cv) return;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    if (!bg) bg = drawBg();
    g.drawImage(bg, 0, 0);
    const here = hereId(), list = places(), pick = sel || here;
    for (const p of list) {
      const rows = p.kind === 'home' ? HOUSE : DAY, w = rows[0].length, h = rows.length;
      const x = Math.round(p.x - w / 2), y = Math.round(p.y - h);
      g.fillStyle = '#efe6d2'; g.fillRect(x - 2, y - 1, w + 4, h + 3);     // khoảng sân quanh nhà
      if (p.id === pick) { g.fillStyle = '#ffd166'; g.fillRect(x - 2, y - 1, w + 4, 1); g.fillRect(x - 2, y + h + 1, w + 4, 1); g.fillRect(x - 2, y - 1, 1, h + 3); g.fillRect(x + w + 1, y - 1, 1, h + 3); }
      const roof = p.kind === 'sale' ? ['#9a8f86', '#bdb3a8'] : ROOF[p.id] || ROOF.dh;
      stamp(g, rows, x, y, p.kind === 'home' ? {} : { R: roof[0], L: roof[1] });
      if (p.kind === 'sale') stamp(g, FLAG, x + w + 1, y - 3, {});
      if (DTC.Branch.alert(p.id) || DTC.Away.alerts(p.id)) stamp(g, BANG, Math.round(p.x - 2), y - 10 + Math.round(Math.sin(now / 150)), {});
    }
    // Tàu metro: 3 toa trắng sọc xanh chạy vòng
    const L = pathLen(METRO), head = (now / 40) % (L + 30);
    for (let s = 0; s < 21; s++) {
      if (s % 7 === 6) continue;
      const d = head - s;
      if (d < 0 || d > L) continue;
      const [x, y] = pointAt(METRO, d);
      g.fillStyle = '#f6f6f6'; g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 3, 3);
      g.fillStyle = '#3a7ad0'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
    }
    // Mũi tên vàng nhún trên chỗ đang đứng (lúc đang đi thì thôi)
    const me = list.find(p => p.id === here);
    if (me && !going) {
      const h = (me.kind === 'home' ? HOUSE : DAY).length, bob = Math.round(Math.sin(now / 180) * 1.5);
      stamp(g, PIN, Math.round(me.x - 2), Math.round(me.y - h - 8 + bob), {});
    }
    // Xe máy chạy theo đường lớn
    if (going) {
      const t = Math.min(1, (now - going.t0) / RIDE_MS), Lp = pathLen(going.path);
      const [x, y] = pointAt(going.path, Lp * t);
      along(going.path, 4, (px, py) => { g.fillStyle = '#e5534b'; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); });   // đường đi: chấm đỏ
      stamp(g, MOTO, Math.round(x - 3), Math.round(y - 4), { R: '#e5534b' });
    }
  }
  function loop(now) {
    if ($('map').hidden) { raf = 0; return; }
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  // ----- Bảng -----
  function stats(id) {
    const s = DTC.Props.of(id);
    const rooms = s.rooms.length, full = s.rooms.filter(r => r.tenant).length;
    const ss = DTC.Areas.seasons(id).map(x => x.name);           // Bước 4A: mùa của khu
    return full + '/' + rooms + ' phòng có người · ' + s.rep.toFixed(1).replace('.', ',') + '★' + (ss.length ? ' · ' + ss.join(', ') : '');
  }

  function render() {
    const card = $('map-card');
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Bản đồ 🗺️'));
    const P = DTC.Props, here = hereId(), list = places();
    if (sel && !list.some(p => p.id === sel)) sel = null;
    const pick = sel || here;

    // Bản đồ + tên các nơi
    const board = el('div', 'map-board');
    const cv = el('canvas'); cv.id = 'map-canvas'; cv.width = W; cv.height = H;
    board.appendChild(cv);
    // Bấm thẳng vào căn nhà trên hình (không cần trúng tên): chọn nơi gần nhất trong vòng 14 px bản đồ
    cv.addEventListener('click', e => {
      if (going) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      let best = null, bd = 14;
      for (const p of list) { const d = Math.hypot(p.x - x, p.y - 4 - y); if (d < bd) { bd = d; best = p; } }
      if (best && best.id !== (sel || here)) { DTC.Sound.play('click'); sel = best.id; render(); }
    });
    for (const p of list) {
      const b = btn('map-pin' + (p.side ? ' ' + p.side : '') + (p.id === pick ? ' sel' : '') + (p.id === here ? ' here' : '') + (p.kind === 'sale' ? ' sale' : '') + (DTC.Branch.alert(p.id) || DTC.Away.alerts(p.id) ? ' alert' : ''),
        p.kind === 'sale' ? p.short + ' · ' + (DTC.Branch.status(p.id) === 'buying' ? 'đang sang tên' : 'bán lại') : p.short, () => {
        if (going) return;
        DTC.Sound.play('click');
        sel = p.id;
        render();
      });
      b.style.left = ((p.side === 'right' ? p.x + 9 : p.x) / W * 100) + '%';
      b.style.top = ((p.side === 'right' ? p.y - 4 : p.y + 2) / H * 100) + '%';
      b.disabled = !!going;
      board.appendChild(b);
    }
    card.appendChild(board);

    // Ô thông tin nơi đang chọn
    const info = el('div', 'map-row' + (pick === here ? ' here' : ''));
    const words = el('div', 'map-words');
    if (going) {
      words.appendChild(el('b', null, '🛵 Đang chạy qua ' + (placeOf(going.to) || {}).name + '…'));
      words.appendChild(el('span', null, going.to === HOME ? 'Về xóm Hoa Sứ' : placeOf(going.to).kind === 'sale' ? 'Đi xem, ' + hoursText(DTC.Branch.visitHours(going.to)) : hoursText(P.hours(going.to))));
      info.appendChild(words);
    } else if (placeOf(pick).kind === 'sale') {
      // Chỗ bán lại: Đi xem (mất giờ) lần đầu, xem rồi thì mở lại thẻ thông tin
      const B = DTC.Branch, x = B.sale(pick), st = B.status(pick), seen = B.seen(pick);
      words.appendChild(el('b', null, P.title(pick)));
      words.appendChild(el('span', null, st === 'buying' ? 'Đang sang tên, còn ' + B.daysLeft() + ' ngày'
        : x.ownerName + ' bán lại · ' + DTC.util.moneyShort(B.price(pick)) + ' · ' + DTC.data.props.list[pick].house.rooms.length + ' phòng' + (seen ? ' · đã xem' : '')));
      info.appendChild(words);
      if (seen || st === 'buying') info.appendChild(btn('big-btn', 'Xem thông tin', () => { DTC.Sound.play('click'); close(); DTC.BranchCard.open(pick); }));
      else {
        const go = btn('big-btn', 'Đi xem (' + hoursText(B.visitHours(pick)) + ')', () => ride(pick, () => DTC.Branch.visit(pick)));
        go.disabled = !B.canGo;
        info.appendChild(go);
      }
    } else {
      const p = placeOf(pick);
      words.appendChild(el('b', null, p.name));
      words.appendChild(el('span', null, pick === HOME ? 'Xóm Hoa Sứ' : DTC.Branch.alert(pick) ? 'Chủ cũ đang chờ bàn giao! · ' + stats(pick) : stats(pick)));
      info.appendChild(words);
      if (pick === here) info.appendChild(el('span', 'map-here', 'Đang ở đây'));
      else if (pick === HOME) info.appendChild(btn('big-btn alt', 'Về nhà', () => ride(HOME, () => $('btn-home').click())));
      else if (pick === P.cur) info.appendChild(btn('big-btn', 'Về dãy', () => ride(pick, () => $('btn-back').click())));
      else {
        const go = btn('big-btn', 'Đi tới (' + hoursText(P.hours(pick)) + ')', () => ride(pick, () => {
          if (DTC.Props.travel(pick)) DTC.UI.toast('Tới ' + DTC.Props.title(pick) + ' rồi.', 2500);
        }));
        go.disabled = !P.canTravel(pick);
        info.appendChild(go);
      }
    }
    card.appendChild(info);
    if (!going && pick === DTC.Branch.own && placeOf(pick).kind !== 'sale') card.appendChild(sellBox(pick));     // Bán dãy (KICH-BAN-BAN-DAY.md)
    // Bước 3C: xem nhanh dãy mình không đứng (dãy đang đứng thì nhìn ngay trên cảnh)
    if (!going && pick !== HOME && pick !== here && pick !== P.cur && placeOf(pick).kind !== 'sale' && P.has(pick)) card.appendChild(quick(pick));
    if (!going && pick !== here && pick !== HOME && pick !== P.cur && placeOf(pick).kind !== 'sale' && !P.canTravel(pick)) card.appendChild(el('p', 'map-note', 'Xong việc đang chờ (hộp thoại, thu tiền cuối tháng) rồi mới đi được.'));
    if (!going) card.appendChild(el('p', 'map-hint', 'Bấm vào một nơi trên bản đồ để xem và đi tới.'));
    const foot = el('div', 'map-foot');
    const shut = btn('big-btn alt', 'Đóng', () => { DTC.Sound.play('click'); close(); });
    shut.disabled = !!going;
    foot.appendChild(shut);
    card.appendChild(foot);
    draw(performance.now());
  }

  // ----- Bán dãy thứ hai: giữ đủ 6 tháng mới bán; đã hẹn thì Huỷ bán (KICH-BAN-BAN-DAY.md Bước 1) -----
  function sellBox(id) {
    const B = DTC.Branch, sl = B.selling, box = el('div', 'map-sell');
    if (sl && sl.id === id) {
      box.classList.add('on');
      box.appendChild(el('span', null, '🤝 Đã hẹn anh Quân bán. Ngày 1 tháng sau giao cho chủ mới (tháng này vẫn thu tiền như thường).'));
      box.appendChild(btn('big-btn small alt', 'Huỷ bán', () => {
        DTC.Sound.play('click');
        if (B.cancelSell()) DTC.UI.toast('Anh Quân cười: “Dạ, em biết mà. Chủ trọ thương dãy này lắm.”', 3500);
        render();
      }));
      return box;
    }
    const c = B.canSell(id);
    box.appendChild(el('span', null, c.ok ? 'Muốn thử khu khác? Bán dãy này cho chủ mới (tiền nâng cấp mất hết).' : '🔒 ' + c.why + '.'));
    const b = btn('big-btn small alt', 'Bán dãy', () => { DTC.Sound.play('click'); close(); DTC.BranchCard.askSell(id); });
    b.disabled = !c.ok;
    box.appendChild(b);
    return box;
  }

  // ----- Xem nhanh một dãy (js/systems/away.js quick): phòng, tiền, quản lý, chuyện chờ, tin, đồ hư (sửa từ xa), người báo đi (giữ chân từ xa) -----
  const money = n => DTC.util.moneyShort(n);
  function quick(id) {
    const A = DTC.Away, q = A.quick(id), box = el('div', 'map-quick'), K = DTC.CONFIG.happy.keep;
    const line = (icon, text, cls) => { const d = el('div', 'mq-line' + (cls ? ' ' + cls : '')); d.appendChild(el('span', 'mq-ic', icon)); d.appendChild(el('span', null, text)); box.appendChild(d); return d; };
    const head = (text) => box.appendChild(el('div', 'mq-h', text));
    const ssn = DTC.Areas.seasonText(id);
    if (ssn) line('📅', ssn + '.');
    if (q.newIn) line('🏠', 'Tháng này ' + q.newIn + ' người mới dọn vào' + (q.full < q.rooms ? ', còn ' + (q.rooms - q.full) + ' phòng trống' : ', kín phòng') + '.');   // số phòng, sao: ô bên trên
    line('💰', 'Tiền phòng tháng này: ' + money(q.rent) + (q.collect < 1 ? ' (không ai quản lý: thu được chừng ' + Math.round(q.collect * 100) + '%)' : q.near ? ' (cùng hẻm, mình tự thu)' : ' (quản lý thu cuối tháng)') + (q.owed ? ' · đang nợ ' + money(q.owed) : ''));
    if (q.mgr) line('👤', 'Quản lý: ' + q.mgr.call + ' (' + q.mgr.tier + ') · đã gọi ' + q.calls + '/' + A.C.calls + ' cuộc tháng này');
    else if (q.near) line('🚶', 'Cùng hẻm 47: mình đi qua lại coi được, khỏi cần quản lý.');
    else line('⚠️', 'Chưa có quản lý: người thuê buồn thêm (chủ trọ bỏ bê), phòng trống lâu có người, chuyện gì cũng tự chọn cách lười. Qua đó mở Nâng cấp → Người làm để tìm người.', 'warn');
    if (q.sad) line('😟', q.sad + ' người đang không vui (dưới 40).');
    // Chuyện chờ mình tới
    if (q.handover || q.waits.length || q.special) {
      head('❗ Chờ bạn tới');
      if (q.handover) line('•', 'Chủ cũ đang chờ bàn giao.', 'alert');
      if (q.special) line('•', q.special.call.charAt(0).toUpperCase() + q.special.call.slice(1) + ' muốn hỏi thuê phòng (người đặc biệt): tới dãy là gặp.', 'alert');
      for (const w of q.waits) line('•', w.title + (q.mgr ? ' · còn ' + w.days + ' ngày rồi ' + q.mgr.call + ' tự xử' : ' · còn ' + w.days + ' ngày rồi tự xong'), 'alert');
    }
    // Tin tháng này (quản lý tự xử / báo tin)
    if (q.news.length) {
      head('📞 Tin tháng này');
      for (const n of q.news) line('•', n.title + (n.choice ? ' → ' + n.choice : '') + (n.by ? ' (' + n.by + ')' : ''));
    }
    // Đồ hư: sửa từ xa
    if (q.broke.length) {
      head('🔧 Đồ hư (' + q.broke.length + ')');
      line('•', q.broke.slice(0, 6).map(b => b.label + ' ' + b.name.toLowerCase()).join(', ') + (q.broke.length > 6 ? '…' : ''));
      if (q.watched) {
        const b = btn('big-btn small', 'Sửa hết từ xa (' + money(q.fixCost) + ')', () => {
          const r = A.fixAll(id);
          DTC.Sound.play(r.n ? 'coin' : 'click');
          DTC.UI.toast(r.n ? 'Thợ tới sửa ' + r.n + ' món ở ' + q.short + ': ' + money(r.cost) + '.' : r.why, 3000);
          render();
        });
        b.disabled = DTC.state.money < q.fixCost;
        box.appendChild(b);
      } else line('', 'Không ai ở đó mở cửa cho thợ: tới tận nơi mà sửa, hoặc tìm quản lý.', 'warn');
    } else if (q.fixed) line('🔧', 'Thợ đã tự sửa vặt tháng này: ' + money(q.fixed) + '.');
    // Người báo dọn đi: giữ chân từ xa
    if (q.leaving.length) {
      head('🚪 Báo dọn đi (' + q.leaving.length + ')');
      for (const t of q.leaving) {
        line('•', t.call + ' (' + t.room + ') · hài lòng ' + t.happy + (t.sudden ? ' · đi vì chuyện riêng, không giữ được' : ''));
        if (!t.keep) continue;
        const row = el('div', 'mq-keep');
        const opts = [['cut', 'Giảm ' + money(K.cut) + '/tháng'], ['debt', 'Xoá nợ'], ['gift', 'Tặng quà ' + money(K.gift)]];
        for (const [how, label] of opts) {
          if (how === 'debt' && !t.ok.debt) continue;
          const b = btn('pill btn', label, () => {
            if (A.keep(id, t.id, how)) { DTC.Sound.play('coin'); DTC.UI.toast((q.mgr ? cap(q.mgr.call) + ' nói giùm: ' : '') + t.call + ' ở lại rồi!', 3000); }
            render();
          });
          b.disabled = !t.ok[how];
          row.appendChild(b);
        }
        box.appendChild(row);
      }
      if (!q.watched) line('', 'Không ai ở đó nói giùm: muốn giữ thì tới tận nơi.', 'warn');
    }
    return box;
  }
  const cap = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);

  // Xe chạy từ chỗ đang đứng ra đường lớn, dọc đường tới chỗ cần tới, rồi mới đi thật (done)
  function ride(to, done) {
    if (going) return;
    const a = placeOf(hereId()), b = placeOf(to);
    DTC.Sound.play('click');
    const near = to !== HOME && a.id !== HOME && DTC.Props.alley(a.id) && DTC.Props.alley(to);   // hẻm 47 ↔ Trọ Xanh: đi bộ trong hẻm
    going = { to, t0: performance.now(), path: near ? [[a.x, a.y], [b.x, b.y]] : [[a.x, a.y], [a.x, ROAD_Y], [b.x, ROAD_Y], [b.x, b.y]] };
    DTC.Game.hold('ride');                 // xe chạy trên bản đồ (1,5 giây thật): giờ game đứng, để "mất X giờ" đúng như ghi
    render();
    setTimeout(() => {
      DTC.Game.release('ride');
      going = null;
      sel = null;
      close();
      done();
    }, RIDE_MS + 250);
  }

  function open(id) {
    sel = id || null;                       // mở sẵn ô của dãy id (thử nhanh, chỉ dẫn)
    render();
    $('map').hidden = false;
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function close() { $('map').hidden = true; }

  let dotTick = 0;
  DTC.module('Map', {
    init() {
      $('btn-map').addEventListener('click', () => { DTC.Sound.play('click'); open(); });
      $('map').addEventListener('click', e => { if (e.target.id === 'map' && !going) close(); });
      DTC.UI.live('map', () => { if (!going) render(); }, ['day:start', 'prop:change', 'prop:add', 'month:start', 'branch:buy', 'branch:own', 'branch:handover', 'branch:sellAsk', 'branch:sellCancel', 'branch:sold', 'prop:remove', 'away:wait', 'away:news', 'away:rent', 'away:fix', 'away:keep']);
      // Bước 4A: mùa mới của khu, ngày lương Khu Công Nghiệp
      DTC.on('area:season', ({ id, season }) => DTC.UI.toast('📅 ' + DTC.Props.title(id) + ': ' + season.name.toLowerCase() + ', ' + season.note + '.', 5000));
      DTC.on('area:news', ({ id, kind, n }) => { if (kind === 'veQue') DTC.UI.toast('🧳 ' + DTC.Props.short(id) + ': ra Giêng ' + n + ' người không lên lại, mất cọc.', 5000); });
      DTC.on('area:payday', ({ id, n, amount }) => DTC.UI.toast('💵 ' + DTC.Props.short(id) + ': lương về, ' + n + ' người trả tiền khất ' + DTC.util.moneyShort(amount) + '.', 4500));
      // Đổi dãy: đóng bảng đang mở (bảng phòng, thẻ người thuê… là của dãy cũ), dựng lại người, tính lại khung nhìn
      DTC.on('prop:change', () => {
        DTC.UI.closePanels();
        DTC.People.rebuild();
        DTC.Render.cam = null;
        DTC.Render.resize();
      });
    },
    // Có Bản đồ (từ hai dãy) thì bỏ nút Nhà mình ở thanh dưới: về nhà bằng Bản đồ (người dùng chốt 17/12/2026)
    frame() {
      const on = DTC.Branch.mapOn, b = $('btn-map'), h = $('btn-home');
      if (b.hidden === on) b.hidden = !on;
      if (h.hidden !== on) h.hidden = on;
      // Chấm đỏ: việc đang chờ ở dãy mình không đứng (chuyện chờ mình tới, bàn giao, người báo đi giữ được)
      if (on && ++dotTick % 20 === 0) {
        const n = DTC.Away.alertCount, d = $('map-dot');
        if (d && d.textContent !== String(n)) { d.textContent = n; d.hidden = !n; }
      }
    },
    open, close,
    get isOpen() { return !$('map').hidden; },
  });
})();
