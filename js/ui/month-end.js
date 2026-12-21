// Cuối tháng: bảng "Đi thu tiền" (gõ cửa từng phòng) rồi bảng "Tổng kết tháng".
// Logic ở js/systems/rent.js; file này chỉ vẽ và nhận bấm. Thua (âm tiền 2 tháng) cũng hiện ở đây.
// Bước 6 thêm: nhận xét của Cô Ba, nhiệm vụ tháng.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + U.money(Math.abs(n));

  function render() {
    const me = DTC.state.monthEnd, box = $('monthend');
    if (!me) { box.hidden = true; return; }
    box.hidden = false;
    const card = $('monthend-card');
    card.innerHTML = '';
    if (me.stage === 'rent') rentStage(card, me); else summaryStage(card, me);
  }

  // ----- Đi thu tiền -----
  function rentStage(card, me) {
    card.appendChild(el('h2', null, 'Cuối tháng ' + DTC.Clock.month + ' · Đi thu tiền' + (DTC.Props.many ? ' ' + DTC.Props.title() : '')));
    const others = DTC.Away.ids();                     // Chương 4: dãy vắng chủ thu gọn lúc tổng kết
    const awayEst = others.map(id => awayPreview(card, id));   // mỗi dãy kia một ô: ai thu, mấy phòng, khoảng bao nhiêu
    if (others.length) card.appendChild(el('p', 'me-note', 'Gõ cửa các phòng ' + DTC.Props.title() + ' (dãy đang đứng):'));
    const rooms = DTC.Rent.rooms();
    if (!rooms.length) card.appendChild(el('p', 'me-note', 'Dãy trọ không có ai ở, không thu được đồng nào.'));
    const list = el('div', 'me-rows');
    for (const id of rooms) {
      const t = DTC.Tenants.inRoom(id), r = me.results[id];
      const row = el('div', 'me-row' + (r ? ' done' : ''));
      const face = el('div', 'me-face');
      face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(t.look, !r ? 'binh' : r.status === 'tra' || r.status === 'khat' ? 'vui' : r.status === 'neMat' ? 'ngu' : 'buon'), 0.4));
      row.appendChild(face);
      const mid = el('div', 'me-mid');
      mid.appendChild(el('div', 'me-name', id + ' · ' + cap(t.call)));
      const due = DTC.Rent.due(t), est = DTC.Utility.on ? DTC.Utility.bill(t) : null;
      mid.appendChild(el('div', 'me-sub', r ? (['neMat', 'coc', 'traTruoc', 'mien'].includes(r.status) ? r.text : '“' + r.text + '”')
          + (r.bill && r.bill.amount ? ' · điện nước ' + U.moneyShort(r.bill.amount) + ' (' + r.bill.kwh + ' số)' : '')
          + (r.shopTab ? ' · trả sổ tạp hoá ' + U.moneyShort(r.shopTab) : '')
        : 'Tiền phòng ' + U.money(due) + (est ? ' + điện nước ~' + U.moneyShort(est.amount) : '') + (t.owedAmount ? ' · đang nợ ' + U.moneyShort(t.owedAmount) : '') + (DTC.Shop.tabOf(t.id) ? ' · sổ tạp hoá ' + U.moneyShort(DTC.Shop.tabOf(t.id)) : '')));
      row.appendChild(mid);
      const right = el('div', 'me-right');
      if (!r) right.appendChild(btn('big-btn small', 'Gõ cửa', () => knock(id)));
      else if (r.status === 'xinKhat' || r.status === 'neMat') {
        const pick = c => () => { DTC.Rent.resolve(id, c); DTC.Sound.play(c === 'doi' && me.results[id].status === 'doi' ? 'coin' : 'click'); render(); };
        right.appendChild(btn('big-btn small', r.status === 'neMat' ? 'Ghi nợ' : 'Cho khất', pick('khat')));
        if (r.status === 'xinKhat') right.appendChild(btn('big-btn small warn', 'Đòi bằng được', pick('doi')));
        if (t.deposit > 0) right.appendChild(btn('big-btn small alt', 'Trừ cọc', pick('coc')));
      } else if (r.status === 'tra' || r.status === 'doi') right.appendChild(el('span', 'me-amt', '+' + U.moneyShort(r.amount)));
      else right.appendChild(el('span', 'me-amt muted', { khat: 'Khất', khongCo: 'Không có', coc: 'Trừ cọc', traTruoc: 'Trả trước', mien: 'Miễn' }[r.status]));
      row.appendChild(right);
      list.appendChild(row);
    }
    card.appendChild(list);
    const got = DTC.Rent.totals();
    card.appendChild(el('p', 'me-total', 'Tiền phòng thu được tháng này' + (others.length ? ' ở ' + DTC.Props.title() : '') + ': ' + U.money(got.phong) + (got.diennuoc ? ' · điện nước ' + U.money(got.diennuoc) : '')));
    const est = awayEst.reduce((a, b) => a + b, 0);
    if (others.length) card.appendChild(el('p', 'me-note', 'Cộng thêm ' + others.map(id => DTC.Props.title(id)).join(', ') + ' khoảng ' + U.money(est) + ' lúc tổng kết.'));
    const foot = el('div', 'me-foot');
    const left = rooms.filter(id => !me.results[id]);
    if (left.length > 1) foot.appendChild(btn('big-btn alt', 'Gõ hết các phòng', () => { left.forEach((id, k) => setTimeout(() => knock(id), k * 350)); }));
    const done = DTC.Rent.rentDone;
    const go = btn('big-btn', done ? 'Trả ngân hàng & tổng kết' : 'Gõ cửa hết đã', () => { if (DTC.Rent.rentDone) { DTC.Rent.toSummary(); DTC.Sound.play('summary'); render(); } });
    go.disabled = !done;
    foot.appendChild(go);
    card.appendChild(foot);
  }

  // Ô xem trước một dãy vắng chủ ở bước gõ cửa (người chơi báo: đứng dãy 2 tưởng dãy 1 không thu tiền). Trả số tiền ước
  function awayPreview(card, id) {
    const q = DTC.Away.quick(id);
    if (!q) return 0;
    const est = Math.round(q.rent * q.collect / 10000) * 10000;
    const box = el('div', 'me-away');
    const head = el('div', 'me-away-h');
    if (q.mgr) head.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(q.mgr.look, 'vui'), 0.3));
    head.appendChild(el('b', null, q.name + ' · ' + whoCollects(q.near, q.mgr && q.mgr.call)));
    box.appendChild(head);
    box.appendChild(el('div', 'me-away-r', q.full + '/' + q.rooms + ' phòng có người · tiền phòng khoảng ' + U.moneyShort(est) + (q.owed ? ' · đang nợ ' + U.moneyShort(q.owed) : '') + '.'));
    box.appendChild(el('div', 'me-away-r', q.full ? 'Khỏi gõ cửa: tiền dãy này tự cộng vào lúc bấm Trả ngân hàng & tổng kết.' : 'Không có ai ở, không thu được.'));
    if (!q.mgr && !q.near) box.appendChild(el('div', 'me-away-r', 'Không ai quản lý: chỉ thu được khoảng 60%.'));
    card.appendChild(box);
    return est;
  }
  function whoCollects(near, mgr) { return near ? (mgr ? cap(mgr) + ' thu giùm (cùng hẻm, thu đủ)' : 'mình chạy qua thu (cùng hẻm)') : mgr ? cap(mgr) + ' quản lý thu' : 'không ai quản lý'; }

  function knock(id) {
    if (!DTC.state.monthEnd || DTC.state.monthEnd.results[id]) return;
    DTC.Sound.play('door');
    const r = DTC.Rent.knock(id);
    if (r && r.status === 'tra') setTimeout(() => DTC.Sound.play('coin'), 180);
    render();
  }

  // ----- Tổng kết -----
  function summaryStage(card, me) {
    const s = DTC.state, tot = DTC.Rent.totals();
    card.appendChild(el('h2', null, 'Tổng kết tháng ' + DTC.Clock.month));
    const tb = el('table', 'me-table');
    const row = (label, val, cls) => {
      const tr = el('tr', cls);
      tr.appendChild(el('td', null, label));
      tr.appendChild(el('td', 'num', val));
      tb.appendChild(tr);
    };
    row('Tiền phòng', signed(tot.phong));
    if (me.utility) row('Điện nước (thu − trả)', signed(tot.diennuoc), tot.diennuoc < 0 ? 'bad' : '');
    if (tot.matbang) row('Tiền mặt bằng (ki-ốt)', signed(tot.matbang));
    if (tot.hui) row('Hụi cô Tư (hốt − góp)', signed(tot.hui), tot.hui < 0 ? 'bad' : '');
    if (tot.tiem) row('Tiệm tạp hoá (bán − nhập hàng, lương)', signed(tot.tiem), tot.tiem < 0 ? 'bad' : '');
    if (tot.chothue) row('Cho thuê chỗ (biển, xe, ăng-ten)', signed(tot.chothue), tot.chothue < 0 ? 'bad' : '');
    if (tot.coc) row('Tiền cọc', signed(tot.coc));
    if (tot.sua) row('Sửa chữa', signed(tot.sua), 'bad');
    if (tot.nangcap) row('Nâng cấp, wifi', signed(tot.nangcap), 'bad');
    if (tot.nguoiLam) row('Người làm dãy trọ (lương)', signed(tot.nguoiLam), tot.nguoiLam < 0 ? 'bad' : '');
    if (tot.quangCao) row('Tìm khách (bảng, đăng nhóm)', signed(tot.quangCao), tot.quangCao < 0 ? 'bad' : '');
    if (tot.tinhhuong) row('Tình huống', signed(tot.tinhhuong), tot.tinhhuong < 0 ? 'bad' : '');
    if (tot.nha) row('Nhà mình', signed(tot.nha), tot.nha < 0 ? 'bad' : '');
    if (tot.khac) row('Thu chi khác', signed(tot.khac));
    row('Trả ngân hàng', signed(tot.no), 'bad');
    row('Tiền trong túi', U.money(s.money), 'sum' + (s.money < 0 ? ' bad' : ''));
    row('Nợ còn lại', U.money(s.debt), 'sum');
    card.appendChild(tb);
    if (me.away && me.away.length) card.appendChild(el('p', 'me-info', 'Các dòng trên đã gồm cả ' + me.away.map(b => b.name).join(', ') + '.'));
    for (const b of me.away || []) awayBlock(card, b);

    report(card, me.report);
    if (me.quest) card.appendChild(el('p', 'me-good', 'Xong nhiệm vụ Cô Ba: ' + me.quest.title.toLowerCase() + '. Bấm Nhận 500k ở khung Cô Ba giao nha.'));
    if (me.tasks && me.tasks.month) card.appendChild(el('p', 'me-good', 'Làm đủ việc trong tháng: thưởng ' + U.moneyShort(me.tasks.month) + '.'));
    for (const x of me.extra || []) card.appendChild(el('p', 'me-info', x.label + ': +' + U.moneyShort(x.amount)));
    if (me.utility && me.utility.cost) card.appendChild(el('p', 'me-info', 'Điện nước: thu ' + U.moneyShort(me.utility.got) + ', trả công ty ' + U.moneyShort(me.utility.cost)
      + ' (' + me.utility.kwh + ' số · ' + (me.utility.rate === 'cao' ? 'thu giá cao' : 'thu giá nhà nước') + ').'));
    // Cô Ba nhận xét
    const d = me.report ? me.report.repTo - me.report.repFrom : 0;
    const kind = s.money < 0 ? 'nhanXetXau' : d > 0.05 || (s.money > 3000000 && d >= 0) ? 'nhanXetTot' : d < -0.1 ? 'nhanXetXau' : 'nhanXetVua';
    const cb = el('div', 'me-coba');
    cb.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), kind === 'nhanXetXau' ? 'buon' : 'vui'), 0.3));
    cb.appendChild(el('span', null, 'Cô Ba: “' + DTC.Lines.pick(['coBa'], kind) + '”'));
    card.appendChild(cb);
    if (me.upkeep && me.upkeep.wear.length) {
      const w = el('p', 'me-info');
      w.textContent = 'Độ bền sau tháng này: ' + me.upkeep.wear.map(x => x.room + ' ' + x.to + (x.to < DTC.CONFIG.durability.brokenBelow ? '!' : '')).join(' · ');
      card.appendChild(w);
    }

    const who = el('div', 'me-who');
    for (const r of s.rooms) {
      const t = r.tenant && DTC.Tenants.get(r.tenant);
      who.appendChild(el('div', null, r.id + ': ' + (t ? cap(t.call) + ' · ' + U.moneyShort(t.rent) + (t.owedAmount ? ' · nợ ' + U.moneyShort(t.owedAmount) : '') + (t.leavingAt != null ? ' · sắp dọn đi' : '') : 'trống')));
    }
    card.appendChild(who);

    if (s.money < 0 && s.debt > 0) card.appendChild(el('p', 'me-warn', s.negMonths >= 1
      ? 'Âm tiền tháng thứ hai liền! Sang tháng là ngân hàng siết nhà.'
      : 'Đang âm tiền! Tháng sau còn âm nữa là ngân hàng siết nhà.'));
    // Nhà mình (Bước 6): âm tiền thì bán bớt đồ trong nhà, món đắt nhất được nửa giá. Không ép.
    const sell = s.money < 0 && DTC.HomeStory.sellOffer;
    if (sell) {
      const box = el('div', 'me-extra');
      box.appendChild(el('span', null, 'Kẹt tiền?'));
      box.appendChild(btn('pill btn', 'Bán bớt đồ: ' + sell.name.toLowerCase() + ' (+' + U.moneyShort(sell.back) + ')', () => {
        const o = DTC.HomeStory.sellBest();
        if (o) { DTC.Sound.play('coin'); DTC.UI.toast('Bán ' + o.name.toLowerCase() + ' được ' + U.moneyShort(o.back) + '.'); render(); }
      }));
      card.appendChild(box);
    }

    if (s.debt > 0 && s.money > 0) {
      const extra = el('div', 'me-extra');
      extra.appendChild(el('span', null, 'Trả thêm nợ:'));
      for (const n of [1000000, 5000000]) {
        const b = btn('pill btn', '+' + U.moneyShort(n), () => { if (DTC.Rent.payExtra(n)) { DTC.Sound.play('coin'); render(); } });
        b.disabled = n > s.money || s.debt <= 0;
        extra.appendChild(b);
      }
      card.appendChild(extra);
    }
    const foot = el('div', 'me-foot');
    const nextMonth = (DTC.CONFIG.time.startMonth + s.time.m) % 12 + 1;
    foot.appendChild(btn('big-btn', 'Sang tháng ' + nextMonth, () => { DTC.Sound.play('click'); DTC.Rent.finish(); render(); }));
    card.appendChild(foot);
  }

  const stars = n => n.toFixed(1).replace('.', ',') + '★';

  // Chương 4: khối "Quản lý thu" của dãy vắng chủ (js/systems/away.js month)
  function awayBlock(card, b) {
    const box = el('div', 'me-away');
    const head = el('div', 'me-away-h');
    if (b.mgrLook) head.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(b.mgrLook, 'vui'), 0.3));
    head.appendChild(el('b', null, b.name + ' · ' + whoCollects(b.near, b.mgr)));
    box.appendChild(head);
    const lines = [
      b.full + '/' + b.rooms + ' phòng có người · thu ' + U.moneyShort(b.got) + (b.owed ? ' · khất ' + U.moneyShort(b.owed) : '') + ' · ' + stars(b.repFrom) + (Math.abs(b.repTo - b.repFrom) >= 0.05 ? ' → ' + stars(b.repTo) : ''),
    ];
    if (b.newIn.length) lines.push('Dọn vào: ' + b.newIn.map(x => cap(x.call) + ' (' + x.room + ', ' + U.moneyShort(x.rent) + ')').join(', '));
    if (b.notices.length) lines.push('Báo dọn đi: ' + b.notices.map(cap).join(', '));
    if (b.stays.length) lines.push('Đổi ý ở lại: ' + b.stays.map(cap).join(', '));
    if (b.left.length) lines.push('Đã dọn đi: ' + b.left.map(cap).join(', '));
    const costs = [];
    if (b.fix) costs.push('thợ sửa ' + U.moneyShort(b.fix));
    if (b.wage) costs.push('lương người làm ' + U.moneyShort(b.wage));
    if (b.bills) costs.push((b.bills > 0 ? 'thu thêm ' : 'wifi, máy giặt ') + U.moneyShort(Math.abs(b.bills)));
    if (costs.length) lines.push('Chi: ' + costs.join(' · '));
    if (b.broke) lines.push('⚠ Còn ' + b.broke + ' món hư chưa sửa' + (b.mgr ? '' : ' (không ai coi, để đó)') + '.');
    if (!b.mgr && !b.near) lines.push('Không ai quản lý: chỉ thu được 60%, ít người thuê mới, người thuê buồn "chủ trọ bỏ bê".');
    for (const x of lines) box.appendChild(el('div', 'me-away-r', x));
    card.appendChild(box);
  }

  // Ai vui ai buồn, nét riêng lộ ra, ai báo đi / ở lại / đã đi, danh tiếng
  function report(card, rp) {
    if (!rp) return;
    if (rp.changes.length) {
      card.appendChild(el('div', 'me-h', 'Người thuê tháng này'));
      for (const c of rp.changes) {
        const d = c.to - c.from, line = el('div', 'me-mood');
        line.appendChild(el('span', null, cap(c.call) + ' '));
        line.appendChild(el('b', d > 0 ? 'up' : d < 0 ? 'down' : '', c.from + ' → ' + c.to + (d ? (d > 0 ? ' ▲' : ' ▼') : '')));
        if (c.why.length) line.appendChild(el('span', 'why', ' · ' + c.why.join(', ')));
        card.appendChild(line);
      }
    }
    for (const r of rp.revealed) card.appendChild(el('p', 'me-info', 'Lộ ra: ' + r.call + ' — ' + r.trait.toLowerCase() + '.'));
    for (const r of rp.rels || []) {
      const line = el('p', r.icon === 'tim' ? 'me-good' : 'me-warn small');
      line.appendChild(DTC.Icons.html(r.icon));
      line.appendChild(el('span', null, ' ' + cap(r.a) + ' và ' + r.b + (r.icon === 'tim' ? ' thân nhau rồi.' : ' ghét nhau ra mặt.')));
      card.appendChild(line);
    }
    for (const n of rp.notices) card.appendChild(el('p', 'me-warn small', cap(n.call) + ' báo cuối tháng sau dọn đi: “' + n.text + '”' + (n.broke ? ' (bỏ ngang hợp đồng: mất cọc)' : '')));
    for (const n of rp.held || []) card.appendChild(el('p', 'me-warn small', cap(n.call) + ' buồn lắm, muốn đi mà còn hợp đồng ' + n.left + ' tháng nên ráng ở.'));
    for (const n of DTC.state.monthEnd.life || []) card.appendChild(el('p', n.good ? 'me-good' : 'me-info', '✦ ' + n.text));
    for (const n of rp.contracts || []) card.appendChild(el('p', 'me-info', 'Hợp đồng ' + n.months + ' tháng của ' + n.call + ' hết hạn. Muốn ký lại thì bấm vào người đó.'));
    for (const n of rp.stays) card.appendChild(el('p', 'me-good', cap(n.call) + ' đổi ý, ở lại: “' + n.text + '”'));
    for (const l of rp.left) {
      card.appendChild(el('p', 'me-left', cap(l.call) + ' (' + l.room + ') đã dọn đi, để lại ' + stars(l.stars) + ': “' + l.text + '”'
        + (l.refund ? ' · trả cọc ' + U.moneyShort(l.refund) : '') + (l.kept ? ' · giữ cọc ' + U.moneyShort(l.kept) + ' (bỏ ngang hợp đồng)' : '') + (l.unpaid ? ' · quỵt ' + U.moneyShort(l.unpaid) : '')));
    }
    const d = rp.repTo - rp.repFrom;
    card.appendChild(el('p', 'me-info', 'Danh tiếng: ' + stars(rp.repFrom) + ' → ' + stars(rp.repTo) + (Math.abs(d) >= 0.05 ? (d > 0 ? ' ▲' : ' ▼') : '')));
  }

  DTC.module('MonthEnd', {
    // Ván đã thua (tắt trang lúc đang hiện bảng "Ngân hàng siết nhà"): mở lại thì hiện lại bảng đó, sau màn hình đầu
    afterLoad(s) {
      if (!s.lost) return;
      const show = () => DTC.emit('game:lose', { reason: s.lost });
      setTimeout(() => {
        if (!(DTC.Title && DTC.Title.isOpen)) { show(); return; }
        const off = DTC.on('title:close', () => { off(); setTimeout(() => { if (DTC.state === s) show(); }, 0); });   // bấm Chơi tiếp (Ván mới thì ván đã thay, thôi)
      }, 0);
    },
    init() {
      DTC.on('monthEnd:open', () => { DTC.UI.closePanels(); DTC.Sound.play('summary'); render(); });   // bảng không dừng game: tới cuối tháng thì đóng cho gọn
      DTC.on('game:new', render);
      DTC.on('month:start', render);           // sang tháng bằng cách nào cũng đóng bảng
      DTC.on('game:lose', ({ reason }) => {
        DTC.state.lost = reason;                 // ghi vào ván: tải lại trang thì hiện lại bảng này, không tính lại cuối tháng
        DTC.Save.save();
        DTC.UI.closePanels();
        $('monthend').hidden = true;
        DTC.Sound.play('lose');
        DTC.Game.hold('lose');
        // Thua từ Chương 2: chơi lại từ đầu chương (bản lưu đầu chương), hoặc từ đầu game
        const ch = DTC.Save.checkpointChapter();
        const buttons = [];
        if (ch >= 2) buttons.push({ label: 'Chơi lại từ đầu Chương ' + ch, onClick: () => { DTC.Game.release('lose'); if (DTC.Game.restartChapter()) DTC.Save.save(); else { DTC.Save.clear(); DTC.Game.newGame(); DTC.Save.save(); } } });
        buttons.push({ label: 'Chơi lại từ đầu', kind: ch >= 2 ? 'alt' : '', onClick: () => { DTC.Game.release('lose'); DTC.Save.clear(); DTC.Game.newGame(); DTC.Save.save(); } });
        DTC.UI.modal({
          face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'buon'),
          title: 'Ngân hàng siết nhà',
          text: [reason === 'het-han' ? 'Hết 12 tháng mà còn nợ ' + U.money(DTC.state.debt) + ', ngân hàng lấy lại dãy trọ rồi con ơi.' : 'Âm tiền hai tháng liền, ngân hàng lấy lại dãy trọ rồi con ơi.',
            ch >= 2 ? 'Thôi không sao, mình làm lại từ đầu chương nha. Cô tin con mà.' : 'Thôi không sao, làm lại từ đầu nha. Cô tin con mà.'],
          buttons,
        });
      });
    },
  });
})();
