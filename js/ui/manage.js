// Bảng Quản lý dãy trọ (bấm avatar chủ trọ ở góc trái thanh trên). Dừng game khi mở.
//   Tổng quan: thẻ chủ trọ (chân dung, tên, đổi tên) · bảng hiệu dãy trọ (đổi tên, cổng trên cảnh đổi theo) · các ô chỉ số.
//   Ô nào bấm được thì mở bảng liên quan (người thuê → album, danh tiếng → nhóm review, uy tín khu phố → bảng Khu phố).
// Các tab khác (tài sản, thu chi, nhiệm vụ) làm sau.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  let editing = null;          // 'name' | 'house' | null

  // ----- Các ô chỉ số: [{ label, value, sub, cls, open }] -----
  function tiles() {
    const s = DTC.state, L = DTC.Tenants.list(), rooms = s.rooms, out = [];
    const inc = s.ledger.filter(e => e.amount > 0).reduce((a, e) => a + e.amount, 0);
    const spend = s.ledger.filter(e => e.amount < 0).reduce((a, e) => a + e.amount, 0);
    out.push({ label: 'Tiền', value: U.money(s.money), sub: 'Tháng này +' + U.moneyShort(inc) + ' / −' + U.moneyShort(-spend), cls: s.money < 0 ? 'bad' : '' });

    const house = DTC.Profile.houseValue();
    out.push({ label: 'Tổng tài sản', value: U.moneyShort(DTC.Profile.assets()), sub: 'Nhà ~' + U.moneyShort(house) + (s.debt > 0 ? ' · nợ ' + U.moneyShort(s.debt) : ''), cls: 'big' });

    const last = s.history[s.history.length - 1];
    out.push(last
      ? { label: 'Tháng trước', value: (last.income + last.spend >= 0 ? '+' : '−') + U.moneyShort(Math.abs(last.income + last.spend)), sub: 'Thu ' + U.moneyShort(last.income) + ' · chi ' + U.moneyShort(-last.spend), cls: last.income + last.spend < 0 ? 'bad' : 'good' }
      : { label: 'Tháng trước', value: '—', sub: 'Chưa hết tháng đầu' });

    const empty = rooms.filter(r => !r.tenant).length;
    out.push({ label: 'Người thuê', value: L.length + '/' + rooms.length + ' phòng', sub: empty ? empty + ' phòng trống' : 'Kín phòng!', open: () => DTC.Book.open() });

    out.push({ label: 'Danh tiếng', value: s.rep.toFixed(1).replace('.', ',') + '★', sub: s.posts.length + ' bài trên nhóm review', open: () => DTC.ReviewsUI.open() });
    if (DTC.Hood.on) {                                         // V2 Bước 5
      const L = DTC.data.hood.levels, r = DTC.Hood.rep;
      out.push({ label: 'Uy tín khu phố', value: r + '/100', sub: r < L.permit ? 'Từ ' + L.permit + ' chú Bảy ký giấy xây tầng' : r < L.perks ? 'Từ ' + L.perks + ' hàng xóm giúp nhiều hơn' : 'Cả hẻm quý dãy trọ',
        cls: r < L.bad ? 'bad' : r >= L.perks ? 'good' : '', open: () => DTC.HoodPanel.open() });
    }

    if (L.length) {
      const avg = Math.round(L.reduce((a, t) => a + t.happy, 0) / L.length), best = L.slice().sort((a, b) => b.happy - a.happy)[0];
      out.push({ label: 'Hài lòng trung bình', value: String(avg), sub: 'Vui nhất: ' + best.call, cls: avg >= 70 ? 'good' : avg < 40 ? 'bad' : '' });
    } else out.push({ label: 'Hài lòng trung bình', value: '—', sub: 'Chưa có ai ở' });

    const weak = rooms.filter(r => r.durability < DTC.CONFIG.durability.brokenBelow || r.leak).length;
    const broken = rooms.reduce((a, r) => a + (r.broken ? r.broken.length : 0), 0);
    out.push({ label: 'Phòng cần sửa', value: String(weak), sub: broken ? broken + ' đồ hư chờ sửa' : 'Không có đồ hư', cls: weak || broken ? 'bad' : '' });

    out.push(s.debt > 0
      ? { label: 'Nợ ngân hàng', value: U.moneyShort(s.debt), sub: 'Trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + ' mỗi cuối tháng' }
      : { label: 'Nợ ngân hàng', value: 'Hết nợ', sub: 'Nhẹ người!', cls: 'good' });

    const old = L.slice().sort((a, b) => a.since - b.since)[0];
    out.push(old
      ? { label: 'Ở lâu nhất', value: cap(old.call), sub: Math.max(1, s.time.m - old.since + 1) + ' tháng · ' + old.room }
      : { label: 'Ở lâu nhất', value: '—', sub: 'Chưa có ai ở' });

    out.push({ label: 'Người từng ở', value: String(L.length + s.book.length), sub: s.book.length + ' người đã dọn đi', open: () => DTC.Book.open() });

    const ch = DTC.Chapters.data;
    out.push(ch.goals
      ? { label: 'Chương ' + ch.n, value: ch.name, sub: DTC.Chapters.finished ? 'Đã xong, chơi tiếp tự do' : 'Còn ' + DTC.Chapters.monthsLeft + ' tháng' }
      : { label: 'Chương 1', value: ch.name, sub: s.debt > 0 ? 'Trả nợ Cô Ba' : 'Đã trả xong nợ' });

    if (DTC.Tasks.on) {
      const v = DTC.Tasks.view(), mv = DTC.Tasks.monthView(), all = DTC.Tasks.groups().length;
      out.push({ label: 'Nhiệm vụ chương', value: (v && v.finished ? all : (v ? v.index - 1 : 0)) + '/' + all + ' nhóm', sub: mv ? 'Việc tháng ' + mv.done + '/' + mv.total : '' });
    } else {
      const done = Object.keys(s.quests.done).length;
      out.push({ label: 'Nhiệm vụ Cô Ba', value: done + ' việc xong', sub: 'Mỗi việc thưởng 500k' });
    }
    return out;
  }

  // Ô sửa tên: chữ hiện tại + ô nhập khi đang sửa
  function nameField(kind, text, cls, max) {
    if (editing !== kind) return el('div', cls, text);
    const box = el('div', 'mg-edit');
    const input = el('input', 'mg-input');
    input.type = 'text'; input.value = text; input.maxLength = max;
    const save = () => {
      const ok = kind === 'name' ? DTC.Profile.rename(input.value) : DTC.Profile.renameHouse(input.value);
      if (!ok) { DTC.UI.toast('Tên không được để trống'); return; }
      DTC.Sound.play('click'); editing = null; render();
      DTC.UI.toast(kind === 'name' ? 'Đã đổi tên chủ trọ' : 'Đã đổi bảng hiệu: ' + DTC.Profile.house);
    };
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') save(); if (e.key === 'Escape') { editing = null; render(); } });
    box.appendChild(input);
    box.appendChild(btn('pill btn on', 'Lưu', save));
    box.appendChild(btn('pill btn', 'Huỷ', () => { editing = null; render(); }));
    setTimeout(() => { input.focus(); input.select(); }, 0);
    return box;
  }

  function render() {
    const s = DTC.state, card = $('manage-card');
    card.innerHTML = '';
    const head = el('div', 'mg-head');
    head.appendChild(el('h2', null, 'Quản lý dãy trọ'));
    head.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(head);
    card.appendChild(el('div', 'mg-tab', 'Tổng quan'));

    // Thẻ chủ trọ
    const owner = el('div', 'mg-owner');
    const face = el('div', 'mg-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Profile.look, 'binh'), 0.55));
    owner.appendChild(face);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Chủ trọ'));
    info.appendChild(nameField('name', DTC.Profile.name, 'mg-name', DTC.CONFIG.profile.nameMax));
    info.appendChild(el('div', 'mg-sub', DTC.Profile.name === DTC.CONFIG.profile.name && editing !== 'name'
      ? 'Chưa đặt tên. Bấm “Đổi tên” để ghi tên của bạn.' : 'Tiếp quản từ ' + DTC.Clock.label(0) + ' · ' + (s.time.m + 1) + ' tháng làm chủ trọ'));
    owner.appendChild(info);
    if (editing !== 'name') owner.appendChild(btn('big-btn small mg-btn green', 'Đổi tên', () => { DTC.Sound.play('click'); editing = 'name'; render(); }));
    card.appendChild(owner);

    // Bảng hiệu dãy trọ (giống bảng ở cổng)
    const sign = el('div', 'mg-sign');
    if (editing === 'house') sign.appendChild(nameField('house', DTC.Profile.house, '', DTC.CONFIG.profile.houseMax));
    else sign.appendChild(el('div', 'mg-sign-text', DTC.Profile.house.toUpperCase()));
    card.appendChild(sign);
    if (editing !== 'house') card.appendChild(btn('big-btn small mg-btn orange', 'Đổi tên dãy trọ (bảng hiệu ở cổng đổi theo)', () => { DTC.Sound.play('click'); editing = 'house'; render(); }));

    // Ô chỉ số
    const grid = el('div', 'mg-grid');
    for (const x of tiles()) {
      const t = el(x.open ? 'button' : 'div', 'mg-tile' + (x.cls ? ' ' + x.cls : '') + (x.open ? ' link' : ''));
      if (x.open) { t.type = 'button'; t.addEventListener('click', () => { DTC.Sound.play('click'); close(); x.open(); }); }
      t.appendChild(el('div', 'mg-label', x.label + (x.open ? ' ›' : '')));
      t.appendChild(el('div', 'mg-value', x.value));
      if (x.sub) t.appendChild(el('div', 'mg-tsub', x.sub));
      grid.appendChild(t);
    }
    card.appendChild(grid);
  }

  function close() {
    editing = null;
    $('manage').hidden = true;
  }

  // Nút avatar trên thanh trên
  let faceDrawn = false;
  function drawFace() {
    const b = $('btn-profile');
    b.innerHTML = '';
    b.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Profile.look, 'binh'), 0.2));
    faceDrawn = true;
  }

  DTC.module('Manage', {
    init() {
      DTC.UI.live('manage', render, ['day:start', 'money:change', 'tenant:in', 'tenant:out', 'rep:change']);   // bảng không dừng game: có chuyện thì vẽ lại
      $('btn-profile').addEventListener('click', () => { DTC.Sound.play('click'); this.open(); });
      $('manage').addEventListener('click', e => { if (e.target.id === 'manage') close(); });   // bấm ra ngoài thì đóng
      window.addEventListener('resize', () => { faceDrawn = false; });
    },
    frame() { if (!faceDrawn && DTC.state && DTC.Render.view.ui) drawFace(); },
    open() {
      editing = null;
      render();
      $('manage').hidden = false;
    },
    get isOpen() { return !$('manage').hidden; },
  });
})();
