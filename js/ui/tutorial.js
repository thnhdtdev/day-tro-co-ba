// Hướng dẫn tháng đầu: Cô Ba dẫn từng bước ngay sau intro (ván mới). Xem lại: Cài đặt → Hướng dẫn.
//   Mỗi bước: làm tối màn hình, chừa một ô sáng đúng chỗ cần bấm (nút HTML hoặc người / phòng trong cảnh) + mũi tên + lời Cô Ba.
//   Phải bấm đúng chỗ mới sang bước sau (bước giải thích thì bấm Tiếp). Khi đang mở bảng (thẻ người xem, thẻ người thuê, bảng phòng…)
//   thì không che, chỉ hiện lời Cô Ba ở trên. Có nút Bỏ qua hướng dẫn. Thời gian đứng yên suốt lúc hướng dẫn (lý do 'tut').
// state.tut = { done } — ván cũ (nâng bản lưu) coi như đã xem.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let active = false, idx = -1, pending = false, pendingAt = 0, root = null, parts = {}, faceImg = null, lastKey = '', leftCard = 0;

  // ----- Chỗ cần chỉ: phần tử HTML, hoặc hình chữ nhật trong cảnh (toạ độ cảnh) -----
  const domRect = sels => {
    let r = null;
    for (const s of [].concat(sels)) {
      const e = document.querySelector(s);
      if (!e || e.offsetParent === null) continue;
      const b = e.getBoundingClientRect();
      r = r ? { l: Math.min(r.l, b.left), t: Math.min(r.t, b.top), r: Math.max(r.r, b.right), b: Math.max(r.b, b.bottom) } : { l: b.left, t: b.top, r: b.right, b: b.bottom };
    }
    return r;
  };
  function worldRect(x0, y0, x1, y1) {
    const c = $('game').getBoundingClientRect(), v = DTC.Render.view;
    return { l: c.left + (x0 - v.left) * v.u, t: c.top + (y0 - v.top) * v.u, r: c.left + (x1 - v.left) * v.u, b: c.top + (y1 - v.top) * v.u };
  }
  // Kéo khung nhìn tới chỗ cần chỉ nếu đang khuất (điện thoại chỉ thấy vài phòng)
  function focus(x0, x1) {
    const v = DTC.Render.view;
    if (x0 >= v.left + 4 && x1 <= v.right - 4) return;
    DTC.Render.cam = { cx: (x0 + x1) / 2, cy: v.top + v.H / 2 };
    DTC.Render.place();
  }
  const actorRect = id => {
    const a = DTC.People.get(id);
    if (!a || a.out) return null;
    focus(a.x - 12, a.x + 12);
    return worldRect(a.x - 10, a.y - 40, a.x + 10, a.y + 3);
  };
  const viewer = () => DTC.Viewing.present().find(v => DTC.People.get(v.id) && !DTC.People.get(v.id).out);

  // Cho một người xem phòng tới ngay, đứng sẵn trước phòng (khỏi chờ)
  function ensureViewer() {
    const s = DTC.state, now = s.time.day + s.time.t;
    if (viewer()) return;
    let v = s.viewing.list.find(x => x.room === 'P1') || s.viewing.list[0];
    if (!v) { DTC.Viewing.batch(); v = s.viewing.list[0]; }
    if (!v) return;
    v.arrive = now; v.arrived = true; v.leave = Math.max(v.leave, now + 6);
    DTC.People.rebuild();
  }
  const closePanels = () => { DTC.UI.reset(); DTC.Game.hold('tut'); };

  // ----- Các bước -----
  // target: () => hình chữ nhật trên màn hình | null (không che) · on: sự kiện để sang bước sau · match(payload) · btn: chữ nút (bước giải thích)
  const STEPS = [
    { text: 'Con nè, cô chỉ nhanh cách làm chủ trọ nha! Đây là tiền con đang có, còn đây là nợ ngân hàng: 60 triệu, mỗi tháng trả 5 triệu. Tiền phòng là nguồn chính để trả nợ.',
      target: () => domRect(['#hud .money', '#hud .debt']), btn: 'Dạ, con hiểu' },
    { text: 'Có người tới xem phòng rồi kìa! Bấm vào người có dấu ! trên đầu để xem hồ sơ.',
      skip: () => !DTC.Viewing.emptyRooms().length, before: ensureViewer, target: () => { const v = viewer(); return v ? actorRect(v.id) : null; }, on: 'viewer:tap' },
    { text: 'Đây là hồ sơ người xem: làm nghề gì, tính sao, chịu giá bao nhiêu. Chỉnh giá cho vừa (đắt quá người ta mặc cả hoặc bỏ đi), chọn lấy cọc hay không, rồi bấm Cho thuê.',
      skip: () => !DTC.Viewing.emptyRooms().length || !viewer(), free: true, on: ['viewer:accepted', 'viewer:leave'], back: () => $('viewer-card').hidden && !!viewer() },
    { text: 'Giờ bấm vào anh Tuấn coi ảnh có vui không. Anh làm shipper, đang nợ tiền phòng đó con.',
      skip: () => !DTC.People.get('tuan') || DTC.People.get('tuan').out, target: () => actorRect('tuan'), on: 'person:tap', match: p => p.id === 'tuan' },
    { text: 'Đây là thẻ người thuê. Thanh hài lòng mà xuống dưới 30 là người ta báo dọn đi. Giá vừa túi, phòng tốt, hàng xóm hợp thì người ta vui, ở lâu.',
      skip: () => $('tenant-card').hidden, free: true, btn: 'Tiếp', after: closePanels },
    { text: 'Phòng 3 trần bị dột, người xem chê, người ở buồn. Bấm vào phòng 3 để sửa.',
      skip: () => !(DTC.House.get('P3') || {}).leak,
      target: () => { const l = DTC.House.layout('P3'); focus(l.x, l.x + l.w); return worldRect(l.x, l.top, l.x + l.w, l.bottom); }, on: 'room:tap', match: p => p.id === 'P3' },
    { text: 'Bấm "Sửa trần dột". Phòng có hư thì cứ vào đây sửa, độ bền thấp quá là khó cho thuê.',
      skip: () => !(DTC.House.get('P3') || {}).leak, free: true, on: 'room:fix', match: p => p.room === 'P3', btn: 'Để sau', after: () => setTimeout(closePanels, 500) },
    { text: 'Muốn sắm quạt, máy lạnh, wifi cho phòng, hay kiếm thêm tiền ngoài tiền phòng, thì vào Nâng cấp.',
      target: () => domRect('#btn-shared'), on: 'click:btn-shared' },
    { text: 'Phần "Kiếm thêm" ở trên cùng: tiệm tạp hoá cô Tư sang lại cho con (có tiền mỗi ngày), vài tháng nữa có người hỏi thuê chỗ treo biển, cô Tư rủ chơi hụi. Dưới là nâng cấp từng phòng và cả dãy.',
      free: true, btn: 'Tiếp', after: closePanels },
    { text: 'Thời gian tự trôi: một ngày 20 giây, hết ngày 30 là đi gõ cửa thu tiền. Bấm đây để chạy nhanh ×2. Nút II bên cạnh để tạm dừng.',
      target: () => domRect('#btn-speed'), on: 'click:btn-speed' },
    { text: 'Vậy là con biết cơ bản rồi! Trong tháng có chuyện gì cô sẽ gọi, có việc cô giao ở góc trái dưới, làm xong thì bấm Nhận để lấy thưởng, rồi cô giao việc khác. Mục tiêu: trả hết nợ trong 12 tháng. Cố lên nghen con!',
      btn: 'Bắt đầu chơi' },
  ];
  const cur = () => STEPS[idx];

  // ----- Khung che, ô sáng, mũi tên, lời Cô Ba -----
  function build() {
    root = $('tut');
    root.innerHTML = '';
    for (const k of ['top', 'bottom', 'left', 'right']) { parts[k] = el('div', 'tut-block'); root.appendChild(parts[k]); }
    parts.hole = el('div', 'tut-hole'); root.appendChild(parts.hole);
    parts.arrow = el('div', 'tut-arrow', '▼'); root.appendChild(parts.arrow);
    const b = parts.bubble = el('div', 'tut-bubble');
    const face = el('div', 'tut-face');
    faceImg = DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'), 0.5);
    face.appendChild(faceImg);
    b.appendChild(face);
    const mid = el('div', 'tut-mid');
    mid.appendChild(el('b', 'tut-who', 'Cô Ba'));
    parts.text = el('p', 'tut-text'); mid.appendChild(parts.text);
    const row = el('div', 'tut-row');
    parts.step = el('span', 'tut-step'); row.appendChild(parts.step);
    parts.skip = el('button', 'tut-skip', 'Bỏ qua hướng dẫn'); parts.skip.type = 'button';
    parts.skip.addEventListener('click', () => { DTC.Sound.play('click'); finish(); });
    row.appendChild(parts.skip);
    parts.next = el('button', 'big-btn small tut-next'); parts.next.type = 'button';
    parts.next.addEventListener('click', () => { DTC.Sound.play('click'); advance(); });
    row.appendChild(parts.next);
    mid.appendChild(row);
    b.appendChild(mid);
    root.appendChild(b);
  }

  function show() {
    const st = cur();
    parts.text.textContent = st.text;
    parts.step.textContent = (idx + 1) + '/' + STEPS.length;
    parts.next.hidden = !st.btn;
    parts.next.textContent = st.btn || '';
    parts.skip.hidden = idx === STEPS.length - 1;
    lastKey = '';
    place();
  }
  // Mỗi khung hình: đặt khung che quanh ô sáng (người, phòng có thể di chuyển, khung nhìn có thể đổi)
  function place() {
    if (!active) return;
    const st = cur(), r = !st.free && st.target ? st.target() : null, W = window.innerWidth, H = window.innerHeight;
    const pad = 6, key = r ? [r.l, r.t, r.r, r.b].map(Math.round).join() : st.free ? 'free' : 'none';
    if (key === lastKey) return;
    lastKey = key;
    const set = (e, l, t, w, h) => { e.style.left = l + 'px'; e.style.top = t + 'px'; e.style.width = Math.max(0, w) + 'px'; e.style.height = Math.max(0, h) + 'px'; };
    const shade = !st.free;
    for (const k of ['top', 'bottom', 'left', 'right']) parts[k].hidden = !shade;
    parts.hole.hidden = parts.arrow.hidden = !r;
    parts.bubble.classList.remove('side');
    if (shade && r) {
      const l = r.l - pad, t = r.t - pad, rr = r.r + pad, b = r.b + pad;
      set(parts.top, 0, 0, W, t); set(parts.bottom, 0, b, W, H - b); set(parts.left, 0, t, l, b - t); set(parts.right, rr, t, W - rr, b - t);
      set(parts.hole, l, t, rr - l, b - t);
      parts.arrow.style.left = (l + rr) / 2 - 10 + 'px';
      const below = t < 90;                                                      // sát mép trên (nút trên thanh trên): mũi tên chỉ lên từ dưới
      parts.arrow.textContent = below ? '▲' : '▼';
      parts.arrow.style.top = (below ? b + 4 : t - 30) + 'px';
      const bub = parts.bubble, bh = bub.offsetHeight || 120;
      const top = (t + b) / 2 > H * 0.5 ? Math.max(8, t - bh - 40) : Math.min(H - bh - 8, b + 40);
      bub.style.top = top + 'px'; bub.style.bottom = 'auto';
    } else if (shade) {
      set(parts.top, 0, 0, W, H); set(parts.bottom, 0, 0, 0, 0); set(parts.left, 0, 0, 0, 0); set(parts.right, 0, 0, 0, 0);
      parts.bubble.style.top = Math.max(8, H / 2 - 80) + 'px';
    }
    const side = !shade && W >= 1100;                                                // đang mở bảng: màn rộng để lời Cô Ba bên trái, khỏi đè bảng
    parts.bubble.classList.toggle('side', side);
    if (!shade) parts.bubble.style.top = side ? '72px' : '8px';
  }

  function go(i) {
    idx = i;
    while (idx < STEPS.length && STEPS[idx].skip && STEPS[idx].skip()) idx++;
    if (idx >= STEPS.length) return finish();
    if (cur().before) cur().before();
    show();
  }
  function advance() {
    const st = cur();
    if (st.after) st.after();
    go(idx + 1);
  }
  function signal(name, payload) {
    if (!active) return;
    const st = cur();
    if (!st.on || ![].concat(st.on).includes(name) || (st.match && !st.match(payload || {}))) return;
    DTC.Sound.play('quest');
    const at = idx;
    setTimeout(() => { if (active && idx === at) advance(); }, 150);               // để bảng vừa bấm kịp mở; bấm đúp không nhảy 2 bước
  }

  function start() {
    if (active) return;
    pending = false;
    const s = DTC.state;
    if (DTC.Clock.hour < 7) { s.time.t = (7 - DTC.CONFIG.time.dayFrom) / (DTC.CONFIG.time.dayTo - DTC.CONFIG.time.dayFrom); DTC.People.rebuild(); }   // 7 giờ sáng: mọi người đã dậy
    DTC.UI.reset();
    DTC.Game.hold('tut');
    active = true;
    build();
    root.hidden = false;
    go(0);
  }
  function finish() {
    active = false;
    if (root) root.hidden = true;
    if (DTC.state && DTC.state.tut) DTC.state.tut.done = true;
    DTC.Game.release('tut');
    DTC.Save.save();
  }

  DTC.module('Tutorial', {
    newGame(s) { s.tut = { done: !!(DTC.Dev && DTC.Dev.testing) }; },          // chơi thử bằng tham số: khỏi hướng dẫn
    init() {
      DTC.on('game:new', () => { if (DTC.state.tut && !DTC.state.tut.done) { pending = true; pendingAt = 0; } });
      // Tắt trang giữa hướng dẫn: còn tháng đầu thì mở lại chạy lại từ đầu; qua tháng rồi thì coi như xong (chỉ dẫn Cô Ba bật lại)
      DTC.on('game:loaded', s => {
        if (!s.tut || s.tut.done || (DTC.Dev && DTC.Dev.testing)) return;
        if (s.time.m === 0) { pending = true; pendingAt = 0; } else s.tut.done = true;
      });
      for (const ev of ['viewer:tap', 'viewer:accepted', 'viewer:leave', 'person:tap', 'room:tap', 'room:fix']) DTC.on(ev, p => signal(ev, p));
      for (const id of ['btn-shared', 'btn-speed']) $(id).addEventListener('click', () => signal('click:' + id));
      window.addEventListener('resize', () => { lastKey = ''; });
    },
    frame() {
      // Bắt đầu khi đã vào game: màn hình đầu đóng, intro xong, Cô Ba gọi xong
      if (pending && !active && DTC.state && !(DTC.Title && DTC.Title.isOpen) && !(DTC.Intro && DTC.Intro.playing)) {
        if (!pendingAt) pendingAt = performance.now();                                 // chờ Cô Ba gọi video (hiện sau ~0,4 giây) và được đóng
        if (!DTC.UI.modalOpen && performance.now() - pendingAt > 1500) start();
      }
      if (!active) return;
      const st = cur();
      if (st.back && st.back()) { if (++leftCard > 20) { leftCard = 0; go(idx - 1); } } else leftCard = 0;   // đóng thẻ người xem mà chưa cho thuê: chỉ lại
      place();
    },
    start() { DTC.state.tut = DTC.state.tut || {}; start(); },
    get active() { return active; },
  });
})();
