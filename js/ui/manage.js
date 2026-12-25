// Bảng Quản lý dãy trọ (bấm avatar chủ trọ ở góc trái thanh trên). Không dừng game (DTC.UI.live vẽ lại).
//   Tổng quan: thẻ chủ trọ (chân dung, tên, đổi tên) · bảng hiệu dãy trọ (đổi tên, cổng trên cảnh đổi theo) · các ô chỉ số.
//   Ô nào bấm được thì mở bảng liên quan (người thuê → album, danh tiếng → nhóm review, uy tín khu phố → bảng Khu phố).
//   Thu chi: biểu đồ các tháng (bấm cột để xem tháng đó) · thu / chi / còn · lời lỗ theo nguồn · sổ chi tiết tháng này.
//   Tài sản: tổng tài sản đã trừ nợ · đang có / đang nợ (Profile.balance) · từng phòng (bấm để mở bảng phòng) · cả dãy (tầng, nâng cấp chung, kiếm thêm)
//            · Nhà mình (Bước 8A: cấp nhà, hạng, đồ, xe, thú cưng, người làm, tiền mỗi tháng, Thân xóm; bấm mở bảng).
//   Thu chi: dòng Nhà mình có các nhóm nhỏ bên dưới (NHA_SUB, Economy.subBreakdown; tháng cũ ghi từ Bước 8A).
//   Nhiệm vụ: thưởng chờ nhận (nút Nhận dùng chung task-card.js) · mục tiêu chương · nhiệm vụ chương / nhiệm vụ mùa Chương 1
//             (đã xong / đang làm / sắp tới) · việc trong tháng · việc Cô Ba giao thêm (đổi việc) · đã làm được bao nhiêu.
//   Thành tựu (Bước 8C): js/ui/achieve-ui.js vẽ (AchieveUI.render); tab có chấm khi có thành tựu mới chưa xem.
//   Chương 4 Bước 7A (có từ hai dãy, Props.many): Tổng quan có nút chọn Cả các dãy / từng dãy (view). Cả các dãy: ô chung (tiền, tài sản, nợ, chương…)
//   + mỗi dãy một thẻ (bấm để xem dãy đó). Một dãy: ô của dãy đó tính trong Props.run (người thuê, sao, hài lòng, cần sửa, thu chi tháng này).
//   Thu chi có mục Theo dãy (Economy.breakdownProp, history[].byProp). Tài sản: từng phòng + Cả dãy theo dãy chọn (dãy mình không đứng thì không bấm mở phòng).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const low1 = s => s.charAt(0).toLowerCase() + s.slice(1);     // chỉ hạ chữ đầu (giữ tên riêng: Cô Ba)
  let editing = null;          // 'name' | 'house' | null
  let tab = 'tong';            // 'tong' | 'thuchi' | 'taisan' | 'nhiemvu' | 'thanhtuu'
  let pick = null;             // tab Thu chi: null = tháng này, số = chỉ số trong state.history
  let view = 'all';
  let hereId = null;           // dãy mình đang đứng (ghi trước khi Props.run đổi chỗ tạm)            // Chương 4 (Bước 7A, có từ hai dãy): 'all' = cả các dãy, hoặc mã dãy (Props) đang xem

  // Tên các nguồn tiền (Economy.source)
  const SRC = {
    phong: 'Tiền phòng', diennuoc: 'Điện nước', tiem: 'Tiệm tạp hoá', matbang: 'Mặt bằng ki-ốt', chothue: 'Cho thuê chỗ',
    hui: 'Hụi cô Tư', coc: 'Tiền cọc', coba: 'Cô Ba thưởng, gửi', tinhhuong: 'Tình huống', sua: 'Sửa chữa',
    nangcap: 'Nâng cấp', day2: 'Sang lại dãy thứ hai', nguoiLam: 'Người làm dãy trọ', quangCao: 'Tìm khách (quảng cáo)', get quan() { const n = [DTC.Quan && DTC.Quan.own && 'Quán cơm', DTC.Cafe && DTC.Cafe.own && 'Cà phê sách', DTC.Cantin && DTC.Cantin.own && 'Căn tin', DTC.Oc && DTC.Oc.hun && 'Quán ốc'].filter(Boolean); return n.length > 1 ? 'Quán' : n[0] || 'Quán cơm'; }, nha: 'Nhà mình', no: 'Trả nợ ngân hàng', khac: 'Khác',
  };
  // Nhóm nhỏ của tiền Nhà mình (Economy.add cat 'nha.xxx')
  const NHA_SUB = { xay: 'Xây sửa nhà, đất', do: 'Sắm đồ, bán đồ cũ', xe: 'Xe cộ', thu: 'Thú cưng', nguoi: 'Người làm', song: 'Điện nước, chăm vườn', vui: 'Tiệc, Cô Ba, chuyện nhà', khac: 'Khác' };
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + U.moneyShort(Math.abs(n));

  // ----- Các ô chỉ số: [{ label, value, sub, cls, open }] -----
  // mode: 'one' (một dãy: như cũ) · 'all' (có nhiều dãy: chỉ ô chung + uy tín khu phố) · 'day' (một dãy trong nhiều dãy: chạy trong Props.run(id))
  function tiles(mode = 'one', id = null) {
    const s = DTC.state, L = DTC.Tenants.list(), rooms = s.rooms, out = [];
    const want = k => mode === 'one' || (mode === 'all' ? k !== 'd' : k === 'd' || (k === 'hood' && id === DTC.Props.home));
    const here = mode !== 'day' || id === hereId;          // dãy đang đứng: mới mở được bảng của dãy (nhóm review…)
    const inc = s.ledger.filter(e => e.amount > 0).reduce((a, e) => a + e.amount, 0);
    const spend = s.ledger.filter(e => e.amount < 0).reduce((a, e) => a + e.amount, 0);
    if (want('g')) {
      out.push({ label: 'Tiền', value: U.money(s.money), sub: 'Tháng này +' + U.moneyShort(inc) + ' / −' + U.moneyShort(-spend), cls: s.money < 0 ? 'bad' : '', tab: 'thuchi' });
      const B = DTC.Profile.balance(), house = B.have.filter(x => /^nha(-|$)/.test(x.id)).reduce((a, x) => a + x.value, 0);
      out.push({ label: 'Tổng tài sản', value: U.moneyShort(B.net), sub: (mode === 'all' ? 'Các dãy ~' : 'Nhà ~') + U.moneyShort(house) + (s.debt > 0 ? ' · nợ ' + U.moneyShort(s.debt) : ''), cls: 'big', tab: 'taisan' });
      const last = s.history[s.history.length - 1];
      out.push(last
        ? { label: 'Tháng trước', value: (last.income + last.spend >= 0 ? '+' : '−') + U.moneyShort(Math.abs(last.income + last.spend)), sub: 'Thu ' + U.moneyShort(last.income) + ' · chi ' + U.moneyShort(-last.spend), cls: last.income + last.spend < 0 ? 'bad' : 'good', tab: 'thuchi', pick: s.history.length - 1 }
        : { label: 'Tháng trước', value: '—', sub: 'Chưa hết tháng đầu' });
    }
    if (mode === 'day') {                                        // thu chi tháng này của riêng dãy này
      const [a, b] = DTC.Economy.breakdownProp(s.ledger)[id] || [0, 0];
      out.push({ label: 'Dãy này tháng này', value: signed(a + b), sub: 'Thu ' + U.moneyShort(a) + ' · chi ' + U.moneyShort(-b), cls: a + b < 0 ? 'bad' : 'good', tab: 'thuchi' });
    }

    if (want('d')) {
      const empty = rooms.filter(r => !r.tenant).length;
      out.push({ label: 'Người thuê', value: L.length + '/' + rooms.length + ' phòng', sub: empty ? empty + ' phòng trống' : 'Kín phòng!', open: () => DTC.Book.open(id) });
      out.push({ label: 'Danh tiếng', value: s.rep.toFixed(1).replace('.', ',') + '★', sub: s.posts.length + ' bài trên nhóm review', open: here ? () => DTC.ReviewsUI.open() : null });
    }
    if (want('hood') && DTC.Hood.on) {                          // V2 Bước 5
      const L = DTC.data.hood.levels, r = DTC.Hood.rep;
      out.push({ label: 'Uy tín khu phố', value: r + '/100', sub: r < L.permit ? 'Từ ' + L.permit + ' chú Bảy ký giấy xây tầng' : r < L.perks ? 'Từ ' + L.perks + ' hàng xóm giúp nhiều hơn' : 'Cả hẻm quý dãy trọ',
        cls: r < L.bad ? 'bad' : r >= L.perks ? 'good' : '', open: () => DTC.HoodPanel.open() });
    }

    if (want('d')) {
      if (L.length) {
        const avg = Math.round(L.reduce((a, t) => a + t.happy, 0) / L.length), best = L.slice().sort((a, b) => b.happy - a.happy)[0];
        out.push({ label: 'Hài lòng trung bình', value: String(avg), sub: 'Vui nhất: ' + best.call, cls: avg >= 70 ? 'good' : avg < 40 ? 'bad' : '' });
      } else out.push({ label: 'Hài lòng trung bình', value: '—', sub: 'Chưa có ai ở' });
      const weak = rooms.filter(r => r.durability < DTC.CONFIG.durability.brokenBelow || r.leak).length;
      const broken = rooms.reduce((a, r) => a + (r.broken ? r.broken.length : 0), 0);
      out.push({ label: 'Phòng cần sửa', value: String(weak), sub: broken ? broken + ' đồ hư chờ sửa' : 'Không có đồ hư', cls: weak || broken ? 'bad' : '' });
    }

    if (want('g')) out.push(s.debt > 0
      ? { label: 'Nợ ngân hàng', value: U.moneyShort(s.debt), sub: 'Trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + ' mỗi cuối tháng' }
      : { label: 'Nợ ngân hàng', value: 'Hết nợ', sub: 'Nhẹ người!', cls: 'good' });

    if (mode === 'day' && DTC.Staff.on) {
      const ids = DTC.Staff.ids(), q = DTC.Staff.get('quanly');
      out.push({ label: 'Người làm', value: ids.length ? ids.length + ' người' : 'Chưa thuê', sub: q ? 'Quản lý: ' + q.call : id !== DTC.Props.home ? 'Chưa có quản lý: vắng chủ thì ít ai lo' : ids.map(x => DTC.Staff.callOf(x)).join(', ') });
    }
    if (want('d')) {
      const old = L.slice().sort((a, b) => a.since - b.since)[0];
      out.push(old
        ? { label: 'Ở lâu nhất', value: cap(old.call), sub: Math.max(1, s.time.m - old.since + 1) + ' tháng · ' + old.room }
        : { label: 'Ở lâu nhất', value: '—', sub: 'Chưa có ai ở' });
      out.push({ label: 'Người từng ở', value: String(L.length + s.book.length), sub: s.book.length + ' người đã dọn đi', open: () => DTC.Book.open(id, 'left') });
    }
    if (!want('g')) return out;
    const A = DTC.Achieve, fr = A.fresh.length;
    out.push({ label: 'Thành tựu', value: A.count + '/' + A.total, sub: fr ? fr + ' thành tựu mới!' : A.count ? 'Bấm để xem huy hiệu' : 'Về Nhà mình để bắt đầu', cls: fr ? 'good' : '', tab: 'thanhtuu' });

    const hm = s.home;
    if (hm && hm.met) {                                        // Nhà mình (Bước 8A)
      const Hm = DTC.Home, b = hm.build;
      out.push({ label: 'Nhà mình', value: Hm.rank.name, sub: 'Sang ' + Hm.sang + ' · ' + (b ? 'đang xây ' + low1(DTC.data.home.tiers[b.to].name) : low1(Hm.tier.name)) + ' · tốn ' + U.moneyShort(Hm.monthly) + '/tháng', tab: 'taisan' });
    }

    const ch = DTC.Chapters.data;
    out.push(ch.goals
      ? { label: 'Chương ' + ch.n, value: ch.name, sub: DTC.Chapters.finished ? 'Đã xong, chơi tiếp tự do' : 'Còn ' + DTC.Chapters.monthsLeft + ' tháng' }
      : { label: 'Chương 1', value: ch.name, sub: s.debt > 0 ? 'Trả nợ Cô Ba' : 'Đã trả xong nợ' });

    if (DTC.Tasks.on) {
      const v = DTC.Tasks.view(), mv = DTC.Tasks.monthView(), all = DTC.Tasks.groups().length;
      out.push({ label: 'Nhiệm vụ chương', value: (v && v.finished ? all : (v ? v.index - 1 : 0)) + '/' + all + ' nhóm', sub: mv ? 'Việc tháng ' + mv.done + '/' + mv.total : '', tab: 'nhiemvu' });
    } else {
      const done = Object.keys(s.quests.done).length;
      out.push({ label: 'Nhiệm vụ Cô Ba', value: done + ' việc xong', sub: 'Mỗi việc thưởng 500k', tab: 'nhiemvu' });
    }
    return out;
  }

  // ----- Chương 4 (Bước 7A): xem theo dãy -----
  const many = () => DTC.Props && DTC.Props.many;
  const dayName = id => id === DTC.Props.home ? 'Hẻm 47' : DTC.Props.title(id);
  // Dãy đang xem ('all' chỉ ở Tổng quan; tab khác thì 'all' = dãy đang đứng)
  function viewId(allowAll) {
    if (view !== 'all' && !DTC.Props.has(view)) view = 'all';
    return view === 'all' && !allowAll ? DTC.Props.cur : view;
  }
  // Nút chọn dãy: [Cả các dãy] Hẻm 47 · dãy hai (dấu 📍 ở dãy đang đứng)
  function dayChips(card, allowAll) {
    const cur = viewId(allowAll), row = el('div', 'tcard-actions mg-days');
    const ids = (allowAll ? ['all'] : []).concat(DTC.Props.owned);
    for (const id of ids) {
      const label = id === 'all' ? 'Cả ' + DTC.Props.owned.length + ' dãy' : (id === DTC.Props.cur ? '📍 ' : '') + dayName(id);
      row.appendChild(btn('pill btn' + (cur === id ? ' on' : ''), label, () => { if (cur === id) return; DTC.Sound.play('click'); view = id; render(); }));
    }
    card.appendChild(row);
  }
  // Tóm tắt một dãy (chạy trong Props.run(id)): thẻ ở Tổng quan · Cả các dãy
  function daySummary(id) {
    const s = DTC.state, L = DTC.Tenants.list(), rooms = s.rooms;
    const [a, b] = DTC.Economy.breakdownProp(s.ledger)[id] || [0, 0];
    const q = DTC.Staff.on ? DTC.Staff.get('quanly') : null;
    return {
      id, name: dayName(id), people: L.length, rooms: rooms.length, rep: s.rep, net: a + b,
      happy: L.length ? Math.round(L.reduce((x, t) => x + t.happy, 0) / L.length) : null,
      weak: rooms.filter(r => r.durability < DTC.CONFIG.durability.brokenBelow || r.leak || (r.broken && r.broken.length)).length,
      owe: L.filter(t => t.owedAmount > 0).length, leaving: L.filter(t => t.leavingAt != null).length,
      mgr: q ? q.call : null,
    };
  }
  function dayCards(card) {
    card.appendChild(el('div', 'tc-title', 'Các dãy (bấm để xem từng dãy)'));
    const g = el('div', 'mg-days-grid');
    for (const id of DTC.Props.owned) {
      const x = DTC.Props.run(id, () => daySummary(id)), here = id === DTC.Props.cur;
      const t = btn('mg-tile link mg-day' + (here ? ' here' : ''), null, () => { DTC.Sound.play('click'); view = id; render(); });
      const h = el('div', 'mg-day-head');
      h.appendChild(el('b', null, x.name + ' ›'));
      h.appendChild(el('span', null, here ? '📍 Đang ở đây' : id === DTC.Props.home ? 'Nhà Cô Ba giao' : x.mgr ? 'Quản lý: ' + x.mgr : 'Vắng chủ, chưa có quản lý'));
      t.appendChild(h);
      const nums = el('div', 'mg-day-nums');
      const num = (label, value, cls) => { const n = el('div', 'mg-day-n' + (cls ? ' ' + cls : '')); n.appendChild(el('b', null, value)); n.appendChild(el('span', null, label)); nums.appendChild(n); };
      num('người ở', x.people + '/' + x.rooms, x.people === x.rooms ? 'good' : '');
      num('sao', x.rep.toFixed(1).replace('.', ',') + '★', x.rep >= 4 ? 'good' : x.rep < 3 ? 'bad' : '');
      num('hài lòng', x.happy == null ? '—' : String(x.happy), x.happy == null ? '' : x.happy >= 70 ? 'good' : x.happy < 40 ? 'bad' : '');
      num('tháng này', signed(x.net), x.net < 0 ? 'bad' : 'good');
      t.appendChild(nums);
      const warn = [x.weak ? x.weak + ' phòng cần sửa' : '', x.owe ? x.owe + ' người nợ tiền' : '', x.leaving ? x.leaving + ' người sắp dọn đi' : ''].filter(Boolean);
      t.appendChild(el('div', 'mg-tsub' + (warn.length ? ' bad' : ''), warn.length ? warn.join(' · ') : 'Mọi chuyện êm'));
      g.appendChild(t);
    }
    card.appendChild(g);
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

  // ----- Tab Thu chi -----
  // Một tháng: { m, now, inc, out, by } (by null: ván cũ chưa ghi theo nguồn)
  function monthOf(i) {
    const s = DTC.state;
    if (i == null) {
      const inc = s.ledger.filter(e => e.amount > 0).reduce((a, e) => a + e.amount, 0);
      return { m: s.time.m, now: true, inc, out: s.ledger.reduce((a, e) => a + Math.min(0, e.amount), 0), by: DTC.Economy.breakdown(s.ledger), nha: DTC.Economy.subBreakdown(s.ledger), byProp: DTC.Economy.breakdownProp(s.ledger) };
    }
    const h = s.history[i];
    return { m: h.m, now: false, inc: h.income, out: h.spend, by: h.by || null, nha: h.nha || null, byProp: h.byProp || null };
  }

  function renderMoney(card) {
    const s = DTC.state, H = s.history;
    if (pick != null && !H[pick]) pick = null;
    const cur = monthOf(pick), mName = m => 'T' + DTC.Clock.monthOf(m);

    // Biểu đồ: 6 tháng trước + tháng này. Cột xanh thu, cột đỏ chi; bấm cột để xem tháng đó.
    const cols = [];
    for (let i = Math.max(0, H.length - 6); i < H.length; i++) cols.push(i);
    cols.push(null);
    const ms = cols.map(monthOf), top = Math.max(1, ...ms.map(x => Math.max(x.inc, -x.out)));
    const chart = el('div', 'tc-chart');
    cols.forEach((i, k) => {
      const x = ms[k], net = x.inc + x.out;
      const col = btn('tc-col' + (i === pick ? ' on' : ''), null, () => { DTC.Sound.play('click'); pick = i; render(); });
      const bars = el('div', 'tc-bars');
      const bar = (v, cls) => { const b = el('div', 'tc-bar ' + cls); b.style.height = Math.max(2, Math.round(v / top * 100)) + '%'; return b; };
      bars.appendChild(bar(x.inc, 'in'));
      bars.appendChild(bar(-x.out, 'out'));
      col.appendChild(bars);
      col.appendChild(el('div', 'tc-net ' + (net < 0 ? 'bad' : 'good'), signed(net)));
      col.appendChild(el('div', 'tc-m', x.now ? 'Tháng này' : mName(x.m)));
      chart.appendChild(col);
    });
    card.appendChild(el('div', 'tc-title', 'Các tháng (bấm cột để xem)'));
    card.appendChild(chart);

    // Thu · chi · còn của tháng đang xem
    const net = cur.inc + cur.out;
    const yr = DTC.Clock.label(cur.m).replace(/^T(\d+) · năm (\d+)$/, 'tháng $1 năm $2');
    card.appendChild(el('div', 'tc-title', cur.now ? 'Tháng này (' + yr + ', tới ngày ' + s.time.day + ')' : cap(yr)));
    const sum = el('div', 'tc-sum');
    for (const [label, v, cls] of [['Thu', cur.inc, 'good'], ['Chi', cur.out, 'bad'], [net >= 0 ? 'Dư ra' : 'Hụt', net, net < 0 ? 'bad' : 'good']]) {
      const b = el('div', 'tc-box ' + cls);
      b.appendChild(el('div', 'mg-label', label));
      b.appendChild(el('div', 'mg-value', signed(v)));
      sum.appendChild(b);
    }
    card.appendChild(sum);

    // Theo dãy (Chương 4 Bước 7A): mỗi dãy thu / chi / lời lỗ, tiền chung (nhà mình, nợ, hụi, Cô Ba…) một dòng riêng
    if (many()) {
      card.appendChild(el('div', 'tc-title', 'Theo dãy'));
      if (!cur.byProp) card.appendChild(el('p', 'tc-note', 'Tháng này chưa có dãy thứ hai nên chưa tách theo dãy.'));
      else {
        const ids = DTC.Props.owned.concat(Object.keys(cur.byProp).filter(k => k !== 'chung' && !DTC.Props.owned.includes(k)), ['chung']);
        const list = el('div', 'tc-src');
        const hdr = el('div', 'tc-row tc-hdr');
        for (const t of ['Dãy', 'Thu', 'Chi', 'Lời / lỗ']) hdr.appendChild(el('span', t === 'Dãy' ? 'tc-name' : null, t));
        list.appendChild(hdr);
        const rows = ids.map(k => { const [a, b] = cur.byProp[k] || [0, 0]; return { k, a, b, n: a + b }; }).filter(r => r.a || r.b || r.k !== 'chung');
        const big = Math.max(1, ...rows.map(r => Math.abs(r.n)));
        for (const r of rows) {
          const row = el('div', 'tc-row');
          row.appendChild(el('span', 'tc-name', r.k === 'chung' ? 'Chung (nhà mình, nợ, hụi…)' : dayName(r.k)));
          row.appendChild(el('span', 'tc-in', r.a ? '+' + U.moneyShort(r.a) : ''));
          row.appendChild(el('span', 'tc-out', r.b ? '−' + U.moneyShort(-r.b) : ''));
          const nb = el('span', 'tc-n ' + (r.n < 0 ? 'bad' : 'good'));
          const fill = el('i'); fill.style.width = Math.round(Math.abs(r.n) / big * 100) + '%';
          nb.appendChild(fill); nb.appendChild(el('b', null, signed(r.n)));
          row.appendChild(nb);
          list.appendChild(row);
        }
        card.appendChild(list);
        card.appendChild(el('p', 'tc-note', 'Tiệm tạp hoá, ki-ốt, cho thuê chỗ tính vào hẻm 47. Tiền sang lại dãy tính vào dãy mới mua.'));
      }
    }

    // Lời lỗ theo nguồn
    card.appendChild(el('div', 'tc-title', 'Theo nguồn'));
    if (!cur.by) { card.appendChild(el('p', 'tc-note', 'Tháng này chơi ở bản cũ nên chưa ghi theo nguồn.')); }
    else {
      const rows = Object.entries(cur.by).map(([k, [a, b]]) => ({ k, a, b, n: a + b })).sort((x, y) => y.n - x.n);
      if (!rows.length) card.appendChild(el('p', 'tc-note', 'Chưa có đồng nào ra vô.'));
      else {
        const best = rows[0], worst = rows.filter(r => r.k !== 'no').pop() || best;   // tốn nhất: bỏ qua trả nợ (khoản bắt buộc)
        const tips = [];
        if (best.n > 0) tips.push('Lời nhất: ' + SRC[best.k] + ' ' + signed(best.n));
        if (worst.n < 0 && worst !== best) tips.push('Tốn nhất: ' + SRC[worst.k] + ' ' + signed(worst.n));
        if (tips.length) card.appendChild(el('p', 'tc-note', tips.join(' · ')));
        const big = Math.max(1, ...rows.map(r => Math.abs(r.n)));
        const list = el('div', 'tc-src');
        const hdr = el('div', 'tc-row tc-hdr');
        for (const t of ['Nguồn', 'Thu', 'Chi', 'Lời / lỗ']) hdr.appendChild(el('span', t === 'Nguồn' ? 'tc-name' : null, t));
        list.appendChild(hdr);
        for (const r of rows) {
          const row = el('div', 'tc-row');
          row.appendChild(el('span', 'tc-name', SRC[r.k] || r.k));
          row.appendChild(el('span', 'tc-in', r.a ? '+' + U.moneyShort(r.a) : ''));
          row.appendChild(el('span', 'tc-out', r.b ? '−' + U.moneyShort(-r.b) : ''));
          const nb = el('span', 'tc-n ' + (r.n < 0 ? 'bad' : 'good'));
          const fill = el('i'); fill.style.width = Math.round(Math.abs(r.n) / big * 100) + '%';
          nb.appendChild(fill); nb.appendChild(el('b', null, signed(r.n)));
          row.appendChild(nb);
          list.appendChild(row);
          if (r.k === 'nha' && cur.nha) {                                   // nhóm nhỏ của Nhà mình
            const subs = Object.entries(cur.nha).map(([k, [a, b]]) => ({ k, a, b, n: a + b })).sort((x, y) => x.n - y.n);
            if (subs.length > 1 || (subs[0] && subs[0].k !== 'khac')) for (const x of subs) {
              const sr = el('div', 'tc-row tc-sub');
              sr.appendChild(el('span', 'tc-name', '· ' + (NHA_SUB[x.k] || x.k)));
              sr.appendChild(el('span', 'tc-in', x.a ? '+' + U.moneyShort(x.a) : ''));
              sr.appendChild(el('span', 'tc-out', x.b ? '−' + U.moneyShort(-x.b) : ''));
              sr.appendChild(el('span', 'tc-n ' + (x.n < 0 ? 'bad' : 'good'), signed(x.n)));
              list.appendChild(sr);
            }
          }
        }
        card.appendChild(list);
      }
    }

    // Sổ chi tiết: chỉ tháng này (tháng cũ chỉ giữ tổng để bản lưu nhẹ)
    if (cur.now) {
      card.appendChild(el('div', 'tc-title', 'Sổ thu chi tháng này'));
      const L = s.ledger.slice().reverse(), MAX = 40;
      if (!L.length) card.appendChild(el('p', 'tc-note', 'Sổ còn trống.'));
      const book = el('div', 'tc-book');
      for (const e of L.slice(0, MAX)) {
        const r = el('div', 'tc-line');
        r.appendChild(el('span', 'tc-day', 'Ngày ' + e.day + (many() && e.p && DTC.Economy.propOf(e) !== 'chung' ? ' · ' + DTC.Props.short(e.p) : '')));
        r.appendChild(el('span', 'tc-why', e.reason));
        r.appendChild(el('span', e.amount < 0 ? 'tc-out' : 'tc-in', signed(e.amount)));
        book.appendChild(r);
      }
      if (L.length) card.appendChild(book);
      if (L.length > MAX) card.appendChild(el('p', 'tc-note', '… và ' + (L.length - MAX) + ' dòng cũ hơn.'));
    } else card.appendChild(el('p', 'tc-note', 'Tháng cũ chỉ giữ số tổng. Sổ từng dòng chỉ có ở tháng này.'));
  }

  // ----- Tab Tài sản -----
  function renderAssets(card) {
    const s = DTC.state, B = DTC.Profile.balance();

    const hero = el('div', 'ts-hero' + (B.net < 0 ? ' bad' : ''));
    hero.appendChild(el('div', 'mg-label', 'Tổng tài sản (đã trừ nợ)'));
    hero.appendChild(el('div', 'ts-net', (B.net < 0 ? '−' : '') + U.money(Math.abs(B.net))));
    hero.appendChild(el('div', 'mg-tsub', 'Đang có ' + U.moneyShort(B.haveSum) + ' · đang nợ ' + U.moneyShort(B.oweSum)));
    card.appendChild(hero);

    // Đang có / đang nợ
    const two = el('div', 'ts-two');
    for (const [title, L, cls, total] of [['Đang có', B.have, 'good', B.haveSum], ['Đang nợ', B.owe, 'bad', B.oweSum]]) {
      const box = el('div', 'ts-side ' + cls);
      const h = el('div', 'ts-side-head');
      h.appendChild(el('span', null, title));
      h.appendChild(el('b', null, U.moneyShort(total)));
      box.appendChild(h);
      if (!L.length) box.appendChild(el('p', 'tc-note', cls === 'bad' ? 'Không nợ ai đồng nào!' : 'Chưa có gì.'));
      for (const x of L) {
        const r = el('div', 'ts-item');
        const t = el('div', 'ts-item-text');
        t.appendChild(el('div', 'ts-item-name', x.label));
        if (x.sub) t.appendChild(el('div', 'mg-tsub', x.sub));
        r.appendChild(t);
        r.appendChild(el('div', 'ts-item-v', U.moneyShort(x.value)));
        box.appendChild(r);
      }
      two.appendChild(box);
    }
    card.appendChild(two);

    // Từng phòng + cả dãy: theo dãy chọn (Chương 4). Dãy mình không đứng: chỉ xem, không mở bảng phòng
    const M = many(), vid = M ? viewId(false) : null, here = !M || vid === DTC.Props.cur;
    if (M) { card.appendChild(el('div', 'tc-title', 'Xem từng dãy')); dayChips(card, false); }
    if (M) DTC.Props.run(vid, () => dayAssets(card, here, vid));
    else dayAssets(card, true, null);
    card.appendChild(el('p', 'tc-note', 'Giá trị nhà và phòng là ước tính theo giá thuê hợp lý: phòng tốt, nâng cấp nhiều, danh tiếng cao thì đáng giá hơn.'));
    if (s.home && s.home.met) homeTiles(card);
  }

  // Từng phòng + Cả dãy của dãy đang tính (Props.run). here: dãy mình đang đứng (bấm phòng mở bảng phòng)
  function dayAssets(card, here, vid) {
    const s = DTC.state, UP = DTC.data.upgrades, home = !vid || vid === DTC.Props.home;
    card.appendChild(el('div', 'tc-title', here ? 'Từng phòng (bấm để mở)' : 'Từng phòng (tới ' + dayName(vid) + ' mới mở được)'));
    const list = el('div', 'ts-rooms');
    const brokenBelow = DTC.CONFIG.durability.brokenBelow;
    for (const r of s.rooms) {
      const t = r.tenant && DTC.Tenants.get(r.tenant), fair = DTC.House.fairPrice(r.id);
      const row = here ? btn('ts-room', null, () => { DTC.Sound.play('click'); close(); DTC.emit('room:tap', { id: r.id }); }) : el('div', 'ts-room off');
      const id = el('div', 'ts-room-id');
      id.appendChild(el('b', null, DTC.Apts.isApt(r.id) ? DTC.Apts.short(r.id) : r.id));
      id.appendChild(el('span', null, 'Tầng ' + (DTC.House.floorOf(r.id) + 1)));
      row.appendChild(id);
      const mid = el('div', 'ts-room-mid');
      mid.appendChild(el('div', 'ts-room-who', t ? cap(t.call) + ' · ' + U.moneyShort(t.rent) + '/tháng' : 'Phòng trống · giá hợp lý ' + U.moneyShort(fair)));
      const ups = UP.room.map(line => { const c = DTC.Upkeep.current(line, DTC.Upkeep.level(r.id, line.id)); return c ? c.name : null; }).filter(Boolean);
      const set = DTC.Furnish.of(r.id);
      if (set) ups.push('bộ ' + set.name.toLowerCase());
      mid.appendChild(el('div', 'mg-tsub', (DTC.Apts.isApt(r.id) ? 'Căn hộ mini · ' : '') + (ups.length ? ups.join(' · ') : 'Chưa nâng cấp gì')));
      const dur = el('div', 'ts-dur' + (r.durability < brokenBelow ? ' bad' : r.durability >= 70 ? ' good' : ''));
      const fill = el('i'); fill.style.width = Math.max(0, Math.min(100, r.durability)) + '%';
      dur.appendChild(fill);
      dur.appendChild(el('span', null, 'Độ bền ' + Math.round(r.durability) + (r.leak ? ' · dột' : '') + (r.broken && r.broken.length ? ' · ' + r.broken.length + ' đồ hư' : '')));
      mid.appendChild(dur);
      row.appendChild(mid);
      const v = el('div', 'ts-room-v');
      v.appendChild(el('b', null, U.moneyShort(fair * DTC.CONFIG.profile.roomMonths)));
      v.appendChild(el('span', null, 'giá trị'));
      row.appendChild(v);
      list.appendChild(row);
    }
    card.appendChild(list);

    // Cả dãy: tầng, nâng cấp chung, các nguồn kiếm thêm (tiệm, ki-ốt, cho thuê chỗ, hụi chỉ ở hẻm 47)
    card.appendChild(el('div', 'tc-title', vid ? 'Cả dãy ' + (home ? 'hẻm 47' : dayName(vid)) : 'Cả dãy'));
    const g = el('div', 'mg-grid ts-grid');
    const tile = (label, value, sub, cls) => {
      const t = el('div', 'mg-tile' + (cls ? ' ' + cls : ''));
      t.appendChild(el('div', 'mg-label', label));
      t.appendChild(el('div', 'mg-value', value));
      if (sub) t.appendChild(el('div', 'mg-tsub', sub));
      g.appendChild(t);
    };
    const floors = DTC.House.topFloor() + 1;
    tile('Nhà', floors + ' tầng', s.rooms.length + ' phòng' + (s.construction ? ' · đang xây thêm' : ''));
    const has = DTC.Upkeep.sharedLines().map(line => DTC.Upkeep.sharedInfo(line.id)).filter(Boolean);   // nâng cấp chung: gộp một ô
    tile('Nâng cấp chung', has.length + '/' + DTC.Upkeep.sharedLines().length + ' món', has.length ? has.map(c => c.name + (c.monthly ? ' (' + U.moneyShort(c.price) + '/tháng)' : '')).join(' · ') : 'Chưa có. Làm ở Nâng cấp → Cả dãy', has.length ? 'good' : '');
    // Chương 3 (Bước 8A): căn hộ, người làm dãy trọ, bộ nội thất, tìm khách
    if (DTC.Apts.on) {
      const L = DTC.Apts.list(), done = L.filter(x => x.stage === 'done'), work = L.filter(x => x.stage !== 'done');
      const sub = done.map(x => DTC.Apts.label(x.a) + (DTC.House.get(x.a) && DTC.House.get(x.a).tenant ? ' (có người)' : ' (trống)'))
        .concat(work.map(x => DTC.Apts.label(x.a) + (x.stage === 'split' ? ' đang tách' : ' đang làm'))).join(' · ');
      tile('Căn hộ mini', done.length + '/' + DTC.data.apts.max + ' căn', sub || 'Chưa có. Bấm hai phòng trống kề nhau cùng tầng để gộp', done.length ? 'good' : '');
    }
    if (DTC.Staff.on) {
      const ids = DTC.Staff.ids();
      tile('Người làm dãy trọ', ids.length + '/' + DTC.data.staff.roles.length + ' người', ids.length ? ids.map(id => DTC.Staff.callOf(id)).join(', ') + ' · lương ' + U.moneyShort(DTC.Staff.monthly) + '/tháng' : 'Chưa thuê. Làm ở Nâng cấp → Người làm', ids.length ? 'good' : '');
    }
    if (DTC.Furnish.on) {
      const n = DTC.Furnish.count;
      tile('Bộ nội thất', n + '/' + s.rooms.length + ' phòng', n ? 'Đáng ~' + U.moneyShort(DTC.Furnish.value) + ' (tính 50% tiền đã mua)' : 'Chưa có. Bấm vào phòng → Bộ nội thất', n ? 'good' : '');
    }
    if (DTC.Ads.on) {
      const promo = Object.keys(s.ads.promo);
      tile('Tìm khách', s.ads.sign ? (DTC.Ads.signUp ? 'Bảng đang treo' : 'Bảng đã gỡ') : 'Chưa treo bảng', (s.ads.posts ? 'Đã đăng nhóm ' + s.ads.posts + ' lần' : 'Chưa đăng nhóm') + (promo.length ? ' · giảm giá tháng đầu: ' + promo.map(id => DTC.Apts.short(id)).join(', ') : ''), s.ads.sign ? 'good' : '');
    }
    if (!home) { card.appendChild(g); return; }
    if (DTC.Shop.opened) {
      const st = DTC.Shop.staff;
      tile('Tiệm tạp hoá', 'Cấp ' + s.shop.lvl + '/' + DTC.data.shop.tiers.length, DTC.Shop.tier.name + (st ? ' · ' + st.call + ' trông tiệm' : ''), 'good');
    } else tile('Tiệm tạp hoá', 'Chưa mở', 'Bấm vào tiệm sát cổng để mở');
    const k = s.kiosk && s.kiosk.shop;
    if (DTC.Kiosk.active) tile('Ki-ốt P1', k ? DTC.Kiosk.shopData(k.type).name : 'Đang trống', k ? U.moneyShort(k.rent) + '/tháng · hết hạn ' + DTC.Clock.label(k.endM) : 'Chờ người hỏi thuê', k ? 'good' : '');
    for (const d of DTC.data.spots.list) {
      const cur = DTC.Spots.cur(d.id), info = cur && DTC.Spots.info(d.id);
      if (cur) tile(cap(d.short), U.moneyShort(cur.price) + '/tháng', (info ? info.who : '') + ' · tới ' + DTC.Clock.label(cur.endM), 'good');
    }
    const l = DTC.Hui.line;
    if (l) tile('Hụi cô Tư', U.moneyShort(l.size) + '/tháng', 'Góp ' + l.paid + '/' + DTC.data.hui.parts + (l.took != null ? ' · đã hốt ' + U.moneyShort(l.got) : ' · chưa hốt'));
    card.appendChild(g);
  }

  // Nhà mình (Bước 8A): mỗi ô bấm mở bảng tương ứng
  function homeTiles(card) {
    const s = DTC.state, h = s.home, Hm = DTC.Home, D = DTC.data.home;
    card.appendChild(el('div', 'tc-title', 'Nhà mình ở ' + D.place));
    const g = el('div', 'mg-grid ts-grid');
    const tile = (label, value, sub, open, cls) => {
      const t = el(open ? 'button' : 'div', 'mg-tile' + (cls ? ' ' + cls : '') + (open ? ' link' : ''));
      if (open) { t.type = 'button'; t.addEventListener('click', () => { DTC.Sound.play('click'); close(); open(); }); }
      t.appendChild(el('div', 'mg-label', label + (open ? ' ›' : '')));
      t.appendChild(el('div', 'mg-value', value));
      if (sub) t.appendChild(el('div', 'mg-tsub', sub));
      g.appendChild(t);
    };
    const shop = () => DTC.HomePanel.openShop();
    const b = h.build && D.tiers[h.build.to];
    tile('Căn nhà', Hm.tier.name, b ? 'Đang xây ' + low1(b.name) + ', xong ' + DTC.Clock.label(h.build.doneM) : h.owned ? 'Đã sang tên · giá trị ~' + U.moneyShort(Hm.houseValue) : 'Nhà Cô Ba, chưa sang tên', shop, b ? '' : 'good');
    const nx = Hm.nextRank;
    tile('Hạng nhà', Hm.rank.name, 'Sang ' + Hm.sang + (nx ? ' · còn ' + (nx.min - Hm.sang) + ' lên ' + nx.name : ' · hạng cao nhất'), shop);
    const own = D.slots.filter(x => Hm.level(x.id) > 0).length;
    tile('Đồ trong nhà', own + '/' + D.slots.length + ' món', 'Đồ đang dùng đáng ~' + U.moneyShort(Hm.value) + ' (bán lại)', shop);
    const G = DTC.Garage, cars = G.cars.length;
    tile('Xe', G.moto.name, (cars ? cars + ' ô tô · ' : '') + (h.xe.cargo ? G.cargo.name.toLowerCase() + ' · ' : '') + 'xăng ' + U.moneyShort(G.monthly) + '/tháng', () => DTC.XePanel.open());
    const P = DTC.Pets.list;
    const A = DTC.Pets.away, fee = DTC.Pets.fee;
    tile('Thú cưng', P.length || A.length ? P.length + ' con' + (A.length ? ' · gửi ' + A.length : '') : 'Chưa nuôi', P.length || A.length ? P.concat(A).map(p => p.name).join(', ') + ' · ăn ' + U.moneyShort(DTC.Pets.food + fee) + '/tháng' : 'Mua ở nút Thú cưng khi ở nhà', () => DTC.PetPanel.openList());
    const HL = Object.keys(h.helpers || {});
    tile('Người làm', HL.length ? HL.length + ' người' : 'Chưa thuê', HL.length ? HL.map(id => DTC.Helpers.info(id).call).join(', ') + ' · lương ' + U.moneyShort(DTC.Helpers.monthly) + '/tháng' : h.tier >= 2 ? 'Thuê ở nút Người làm' : 'Có từ nhà phố', h.tier >= 2 ? () => DTC.HelperPanel.open() : null);
    const parts = [['đồ dùng', Hm.itemsMonthly + Hm.care], ['xe', DTC.Garage.monthly], ['thú', DTC.Pets.food], ['người làm', DTC.Helpers.monthly]].filter(x => x[1] > 0);
    tile('Tiền nhà mỗi tháng', U.moneyShort(Hm.monthly), parts.length ? parts.map(x => x[0] + ' ' + U.moneyShort(x[1])).join(' · ') : 'Chưa tốn gì', null, Hm.monthly > 0 ? 'bad' : '');
    tile('Thân xóm', Hm.xom + '/' + D.xom.max, 'Hàng xóm ' + D.place.charAt(0).toLowerCase() + D.place.slice(1) + ' quý mình cỡ nào');
    card.appendChild(g);
  }

  // ----- Tab Nhiệm vụ -----
  // Một dòng nhiệm vụ: trạng thái (done / now / later / miss), chữ, số bên phải, dòng phụ
  function taskRow(state, text, right, sub) {
    const r = el('div', 'nv-row ' + state);
    r.appendChild(el('span', 'nv-mark', { done: '✔', now: '▶', later: '·', miss: '✕' }[state]));
    const mid = el('div', 'nv-text');
    mid.appendChild(el('div', null, text));
    if (sub) mid.appendChild(el('div', 'mg-tsub', sub));
    r.appendChild(mid);
    if (right) r.appendChild(el('span', 'nv-num', right));
    return r;
  }
  const box = (title, right) => {
    const b = el('div', 'nv-box'), h = el('div', 'nv-head');
    h.appendChild(el('b', null, title));
    if (right) h.appendChild(el('span', null, right));
    b.appendChild(h);
    return b;
  };

  // Nhiệm vụ mùa Chương 1 (data/months.js quest): mỗi nhiệm vụ một dòng, theo thứ tự trong năm
  function seasonQuests() {
    const s = DTC.state, M = DTC.data.months, out = [];
    for (let m = 0; m < 12; m++) {
      const q = M[m % M.length].quest;
      if (!q) continue;
      const last = out[out.length - 1];
      if (last && last.id === q.id) { last.to = m; continue; }
      out.push({ id: q.id, title: q.text, from: m, to: m });
    }
    const cur = DTC.Quests.current();
    return out.map(x => {
      const doneM = s.quests.done[x.id];
      const state = doneM != null ? 'done' : cur && cur.id === x.id ? 'now' : x.to < s.time.m ? 'miss' : 'later';
      const when = 'T' + DTC.Clock.monthOf(x.from) + (x.to > x.from ? '–T' + DTC.Clock.monthOf(x.to) : '');
      return { x, state, when, cur: state === 'now' ? cur : null };
    });
  }

  function renderTasks(card) {
    const s = DTC.state, TK = DTC.Tasks, ch = DTC.Chapters, d = ch.data, TC = DTC.TaskCard;

    // Thưởng chờ nhận
    const wait = TC.pending();
    if (wait.length) {
      const w = el('div', 'nv-claims');
      for (const c of wait) {
        const b = el('button', 'tk-claim');
        b.type = 'button';
        b.appendChild(el('span', 'tk-claim-text', '✔ ' + c.text));
        b.appendChild(el('b', 'tk-claim-gift', 'Nhận ' + c.gift));
        b.addEventListener('click', () => { TC.claim(c, b); render(); });
        w.appendChild(b);
      }
      card.appendChild(w);
    }

    // Mục tiêu chương
    const head = box('Chương ' + d.n + ' · ' + d.name, ch.finished ? 'Đã xong' : 'Còn ' + Math.max(0, ch.monthsLeft) + ' tháng');
    if (d.goals) {
      const done = s.chapter.done[d.n];
      for (const g of ch.goals()) head.appendChild(taskRow(g.ok ? 'done' : 'now', g.title, g.text));
      head.appendChild(el('div', 'nv-foot', done ? (done.ok ? 'Đạt hết mục tiêu, đã nhận ' + U.moneyShort(d.reward) + '.' : 'Hết chương, chơi tiếp tự do.') : 'Đạt hết khi hết chương: Cô Ba thưởng ' + U.moneyShort(d.reward) + '.'));
    } else {
      const total = DTC.CONFIG.money.debt, paid = Math.max(0, total - s.debt);
      head.appendChild(taskRow(s.debt <= 0 ? 'done' : 'now', 'Trả hết ' + U.moneyShort(total) + ' nợ ngân hàng', U.moneyShort(paid) + '/' + U.moneyShort(total)));
      const bar = el('div', 'ts-dur good'), fill = el('i');
      fill.style.width = Math.round(paid / total * 100) + '%';
      bar.appendChild(fill);
      head.appendChild(bar);
      head.appendChild(el('div', 'nv-foot', s.debt > 0 ? 'Cuối mỗi tháng ngân hàng tự trừ ' + U.moneyShort(d.debtPerMonth) + '. Trả xong thì tháng sau vào Chương 2.' : 'Trả xong nợ rồi! Tháng sau vào Chương 2.'));
    }
    card.appendChild(head);

    // Nhiệm vụ chương (Chương 2+) hoặc nhiệm vụ mùa (Chương 1)
    if (TK.on) {
      const all = TK.groups(), t = s.tasks, v = TK.view();
      const doneN = v && v.finished ? all.length : t.g;
      const b = box('Nhiệm vụ chương', doneN + '/' + all.length + ' nhóm');
      all.forEach((g, i) => {
        const rw = TC.rewardText(g.reward || {});
        if (i < t.g || (v && v.finished)) {
          const log = t.log.find(x => x.id === g.id);
          b.appendChild(taskRow('done', g.title, rw, log ? 'Xong ' + DTC.Clock.label(log.m) : ''));
        } else if (i === t.g) {
          b.appendChild(taskRow('now', g.title, rw, v.ready ? 'Xong hết, bấm Nhận ở trên' : 'Đang làm'));
          const sub = el('div', 'nv-goals');
          for (const p of v.goals) sub.appendChild(taskRow(p.done ? 'done' : 'later', p.text + (p.streak && !p.done ? ' (cuối tháng tính)' : ''), p.show));
          b.appendChild(sub);
        } else b.appendChild(taskRow('later', g.title, rw));
      });
      b.appendChild(el('div', 'nv-foot', 'Làm lần lượt: xong một nhóm, bấm Nhận thưởng thì mở nhóm kế.'));
      card.appendChild(b);

      const mo = TK.monthView();
      if (mo) {
        const m = box('Việc trong tháng', mo.done + '/' + mo.total);
        for (const x of mo.items) m.appendChild(taskRow(x.done ? 'done' : 'now', x.text, x.show));
        m.appendChild(el('div', 'nv-foot', mo.paid ? 'Đã nhận thưởng ' + U.moneyShort(mo.reward) + '.' : 'Làm đủ ' + mo.total + ' việc: cuối tháng thưởng ' + U.moneyShort(mo.reward) + '. Đầu tháng sau có việc mới.'));
        card.appendChild(m);
      }
    } else {
      const L = seasonQuests(), n = L.filter(x => x.state === 'done').length;
      const b = box('Nhiệm vụ mùa của Cô Ba', n + '/' + L.length + ' việc');
      for (const q of L) {
        const sub = q.state === 'done' ? 'Xong ' + DTC.Clock.label(s.quests.done[q.x.id]) : q.state === 'now' ? 'Đang làm · ' + q.cur.text : q.state === 'miss' ? 'Lỡ mất (' + q.when + ')' : 'Mở vào ' + q.when;
        b.appendChild(taskRow(q.state, q.x.title, U.moneyShort(DTC.Quests.reward), sub));
      }
      b.appendChild(el('div', 'nv-foot', 'Mỗi giai đoạn trong năm Cô Ba giao một việc. Qua giai đoạn mà chưa xong thì lỡ.'));
      card.appendChild(b);
    }

    // Việc ở quán (Quán theo khu Bước 8A)
    const STk = DTC.ShopTasks;
    for (const lane of [undefined, 'oc']) {                // quán theo khu, quán ốc chú Hai
      const shv = STk.view(lane), shL = STk.all(lane);
      if (!shL.length) continue;
      const q = box('Việc ở ' + STk.nameOf(lane), shL.filter(x => x.state === 'done').length + '/' + shL.length + ' việc');
      for (const x of shL) {
        const now = x.state === 'now';
        const sub = x.state === 'done' ? 'Đã nhận' : now ? (shv && shv.ready ? 'Xong, bấm Nhận ở trên' : 'Đang làm' + (shv && shv.show ? ' · ' + shv.show : '')) : x.need ? 'Chưa làm được lúc này, để sau' : '';
        q.appendChild(taskRow(x.state, x.text, U.moneyShort(x.reward), sub));
      }
      q.appendChild(el('div', 'nv-foot', 'Làm song song với nhiệm vụ chương: xong một việc, bấm Nhận thì Cô Ba giao việc kế.'));
      card.appendChild(q);
    }

    // Việc Cô Ba giao thêm
    const sv = TK.sideView(), sd = s.tasks.side;
    const b = box('Cô Ba giao thêm', sd.k ? 'Đã xong ' + sd.k + ' việc' : '');
    if (sv) {
      b.appendChild(taskRow(sv.ready ? 'done' : 'now', sv.text, sv.show, sv.ready ? 'Xong, bấm Nhận ' + U.moneyShort(sv.reward) + ' ở trên' : 'Thưởng ' + U.moneyShort(sv.reward)));
      if (sv.swap) b.appendChild(btn('pill btn nv-swap', 'Đổi việc khác (mỗi ngày 1 lần)', () => { DTC.Sound.play('click'); TK.swapSide(); render(); }));
      b.appendChild(el('div', 'nv-foot', 'Xong việc này Cô Ba giao việc khác, không bao giờ hết.'));
    } else b.appendChild(el('p', 'tc-note', 'Tạm nghỉ: làm xong nhiệm vụ chương rồi Cô Ba giao tiếp.'));
    card.appendChild(b);
  }

  function render() {
    const s = DTC.state, card = $('manage-card');
    card.innerHTML = '';
    const head = el('div', 'mg-head');
    head.appendChild(el('h2', null, 'Quản lý dãy trọ'));
    head.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(head);
    const tabs = el('div', 'mg-tabs');
    for (const [id, label] of [['tong', 'Tổng quan'], ['thuchi', 'Thu chi'], ['taisan', 'Tài sản'], ['nhiemvu', 'Nhiệm vụ'], ['thanhtuu', 'Thành tựu']]) {
      const t = btn('mg-tab' + (tab === id ? ' on' : ''), label, () => { if (tab === id) return; DTC.Sound.play('click'); tab = id; editing = null; pick = null; DTC.AchieveUI.reset(); render(); });
      if (id === 'thanhtuu' && tab !== id && DTC.Achieve.fresh.length) t.appendChild(el('span', 'mg-dot', String(DTC.Achieve.fresh.length)));
      tabs.appendChild(t);
    }
    card.appendChild(tabs);
    if (tab === 'thuchi') { renderMoney(card); return; }
    if (tab === 'taisan') { renderAssets(card); return; }
    if (tab === 'nhiemvu') { renderTasks(card); return; }
    if (tab === 'thanhtuu') { DTC.AchieveUI.render(card); return; }

    // Thẻ chủ trọ
    const owner = el('div', 'mg-owner');
    const face = el('div', 'mg-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Profile.look, 'binh'), 0.55));
    owner.appendChild(face);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Chủ trọ' + (DTC.Milestone.title ? ' · 🏅 ' + DTC.Milestone.title : '')));   // Chương 4: danh hiệu cột mốc
    info.appendChild(nameField('name', DTC.Profile.name, 'mg-name', DTC.CONFIG.profile.nameMax));
    info.appendChild(el('div', 'mg-sub', DTC.Profile.name === DTC.CONFIG.profile.name && editing !== 'name'
      ? 'Chưa đặt tên. Bấm “Đổi tên” để ghi tên của bạn.' : 'Tiếp quản từ ' + DTC.Clock.label(0) + ' · ' + (s.time.m + 1) + ' tháng làm chủ trọ'));
    owner.appendChild(info);
    if (editing !== 'name') owner.appendChild(btn('big-btn small mg-btn green', 'Đổi tên', () => { DTC.Sound.play('click'); editing = 'name'; render(); }));
    card.appendChild(owner);

    // Chương 4: có từ hai dãy thì chọn xem cả các dãy hay từng dãy
    const M = many(), vid = M ? viewId(true) : null, home = !M || vid === 'all' || vid === DTC.Props.home;
    if (M) dayChips(card, true);

    // Bảng hiệu dãy trọ (giống bảng ở cổng). Dãy thứ hai: tên dãy, không đổi ở đây
    const sign = el('div', 'mg-sign');
    if (!home) sign.appendChild(el('div', 'mg-sign-text', DTC.Props.title(vid).toUpperCase()));
    else if (editing === 'house') sign.appendChild(nameField('house', DTC.Profile.house, '', DTC.CONFIG.profile.houseMax));
    else sign.appendChild(el('div', 'mg-sign-text', DTC.Profile.house.toUpperCase()));
    card.appendChild(sign);
    if (home && editing !== 'house') card.appendChild(btn('big-btn small mg-btn orange', 'Đổi tên dãy trọ' + (M ? ' hẻm 47' : '') + ' (bảng hiệu ở cổng đổi theo)', () => { DTC.Sound.play('click'); editing = 'house'; render(); }));

    // Ô chỉ số
    hereId = DTC.Props.cur;
    const list = !M ? tiles() : vid === 'all' ? tiles('all') : DTC.Props.run(vid, () => tiles('day', vid));
    if (M && vid === 'all') dayCards(card);
    if (M) card.appendChild(el('div', 'tc-title', vid === 'all' ? 'Chung cả các dãy' : vid === DTC.Props.home ? 'Dãy hẻm 47' : 'Dãy ' + dayName(vid)));
    const grid = el('div', 'mg-grid');
    for (const x of list) {
      const t = el(x.open || x.tab ? 'button' : 'div', 'mg-tile' + (x.cls ? ' ' + x.cls : '') + (x.open || x.tab ? ' link' : ''));
      const go = x.open ? () => { close(); x.open(); } : x.tab ? () => { tab = x.tab; pick = x.pick == null ? null : x.pick; render(); } : null;
      if (go) { t.type = 'button'; t.addEventListener('click', () => { DTC.Sound.play('click'); go(); }); }
      t.appendChild(el('div', 'mg-label', x.label + (go ? ' ›' : '')));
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
      DTC.UI.live('manage', render, ['day:start', 'money:change', 'tenant:in', 'tenant:out', 'rep:change', 'room:break', 'tenant:move', 'task:count', 'task:goal', 'task:groupReady', 'task:group', 'task:sideReady', 'task:side', 'task:sideSwap', 'quest:ready', 'quest:done', 'shopTask:ready', 'shopTask:claim', 'home:buy', 'home:tier', 'xe:change', 'pet:new', 'helper:change', 'ach:new', 'prop:change', 'prop:add']);   // bảng không dừng game: có chuyện thì vẽ lại
      $('btn-profile').addEventListener('click', () => { DTC.Sound.play('click'); this.open(); });
      $('manage').addEventListener('click', e => { if (e.target.id === 'manage') close(); });   // bấm ra ngoài thì đóng
      window.addEventListener('resize', () => { faceDrawn = false; });
    },
    frame() { if (!faceDrawn && DTC.state && DTC.Render.view.ui) drawFace(); },
    // prop (Chương 4): mở sẵn dãy đó; bỏ trống thì Tổng quan xem Cả các dãy
    open(which, prop) {
      editing = null; tab = which || 'tong'; pick = null; view = prop || 'all';
      DTC.AchieveUI.reset();
      render();
      $('manage').hidden = false;
    },
    get isOpen() { return !$('manage').hidden; },
  });
})();
