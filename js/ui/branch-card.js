// Thẻ thông tin dãy bán lại (Chương 4, js/systems/branch.js). Mở sau khi Đi xem trên Bản đồ (hoặc Xem lại thông tin khi đã xem).
//   Hình nhỏ khu đó (chủ cũ đứng cổng, BranchScene.preview), chủ cũ (chân dung, lời thật lòng), số phòng, độ bền, người ở sẵn, giá hợp lý, khách hay tới, mùa, tiền phòng nếu kín,
//   cọc người thuê (mình giữ luôn, sau trả lại), giá sang lại. Nút Sang lại (trả đủ) / Sang lại, vay chị Hằng / Về.
//   Bảng không dừng game. Báo tin sang tên / có dãy / bàn giao ở đây (toast).
//   Bán dãy (KICH-BAN-BAN-DAY.md Bước 1): askSell(id) hộp anh Quân báo giá (từ nút Bán dãy trên Bản đồ), ngày giao báo số tiền cầm về.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let cur = null;

  const typeName = id => { const t = DTC.data.tenantTypes.find(x => x.id === id); return t ? t.name.toLowerCase() : id; };

  function row(list, label, value) {
    const r = el('div', 'bc-row');
    r.appendChild(el('span', 'bc-k', label));
    r.appendChild(el('b', 'bc-v', value));
    list.appendChild(r);
  }

  function render() {
    const card = $('branch-card'), B = DTC.Branch, id = cur;
    card.innerHTML = '';
    const f = B.facts(id), st = B.status(id);

    const head = el('div', 'bc-head');
    const look = DTC.data.looks.people[f.sale.owner];
    if (look) head.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(look, 'binh'), 0.6));
    const ht = el('div', 'bc-title');
    ht.appendChild(el('h2', null, f.name));
    ht.appendChild(el('span', null, f.sale.ownerName + ' bán lại · ' + f.sale.why));
    head.appendChild(ht);
    card.appendChild(head);
    const pic = DTC.BranchScene.preview(id);                                   // chủ cũ đứng cổng, bảng SANG LẠI (js/gfx/branch-scene.js)
    pic.className = 'bc-scene';
    card.appendChild(pic);
    card.appendChild(el('p', 'bc-say', '“' + f.sale.line + '”'));

    const list = el('div', 'bc-list');
    row(list, 'Phòng', f.rooms + ' phòng (' + f.floors + ' tầng) · độ bền trung bình ' + f.dur + '%');
    const types = Object.entries(f.types).map(([t, n]) => n + ' ' + typeName(t)).join(', ');
    row(list, 'Đang ở sẵn', f.live + ' người' + (types ? ' (' + types + ')' : '') + (f.poor ? ' · ' + f.poor + ' bạn ở giá rẻ' : '') + (f.owe ? ' · phòng ' + f.owe.room + ' đang nợ 2 tháng' : ''));
    if (f.back) row(list, 'Người quen', f.back + ' người từng ở dãy mình rồi nhảy qua đây');
    if (f.old) row(list, 'Người quen', f.old + ' người thuê hồi mình làm chủ vẫn còn ở');
    if (DTC.Branch.crew.length) row(list, 'Người làm theo', DTC.Branch.crew.map(c => c.p.call + ' (' + DTC.Staff.info(c.role).name.toLowerCase() + ')').join(', ') + ': sang tên xong là về làm');
    if (f.sale.resold) row(list, 'Mua lại', 'Khu mình từng bán: giá cao hơn ' + Math.round((DTC.data.props.resale.rate - 1) * 100) + '%, nâng cấp, quán làm lại từ đầu');
    if (f.sale.needFlag) row(list, 'Danh tiếng', f.rep.toFixed(1).replace('.', ',') + ' sao (giữ nguyên khi sang lại)');
    row(list, 'Giá hợp lý', '~' + U.moneyShort(f.fair) + ' một phòng · kín phòng ~' + U.moneyShort(f.full) + '/tháng');
    row(list, 'Khách hay tới', f.sale.guests);
    row(list, 'Mùa', f.sale.season);
    row(list, 'Cái hay', f.sale.good);
    row(list, 'Cái khó', f.sale.hard);
    if (f.deposits) row(list, 'Cọc người thuê', '~' + U.moneyShort(f.deposits) + ' (mình giữ luôn, ai dọn đi thì trả lại)');
    card.appendChild(list);

    const price = el('div', 'bc-price');
    price.appendChild(el('span', null, 'Giá sang lại'));
    price.appendChild(el('b', null, U.money(f.price)));
    card.appendChild(price);

    const foot = el('div', 'bc-foot');
    if (st === 'sale') {
      const cash = B.check(id, false), borrow = B.loanAmount(id), loan = B.check(id, true);
      const b1 = btn('big-btn', 'Sang lại (trả đủ ' + U.moneyShort(f.price) + ')', () => buy(false));
      b1.disabled = !cash.ok;
      foot.appendChild(b1);
      if (borrow > 0) {
        const b2 = btn('big-btn', 'Sang lại, vay chị Hằng ' + U.moneyShort(borrow), () => buy(true));
        b2.disabled = !loan.ok;
        b2.title = 'Tự bỏ ' + U.moneyShort(f.price - borrow) + ', mỗi tháng trả ngân hàng ' + U.moneyShort(DTC.Chapters.debtPerMonth);
        foot.appendChild(b2);
      }
      if (!cash.ok && !(borrow > 0 && loan.ok)) card.appendChild(el('p', 'bc-note', (borrow > 0 ? loan.why + ' (vay tối đa ' + U.moneyShort(DTC.data.props.buy.loanMax) + ')' : cash.why) + '.'));
      else card.appendChild(el('p', 'bc-hint', 'Sang tên mất ' + DTC.data.props.buy.days + ' ngày. Mỗi ván chỉ sang lại được một dãy.'));
    } else if (st === 'buying') card.appendChild(el('p', 'bc-hint', 'Đang sang tên, còn ' + B.daysLeft() + ' ngày.'));
    else if (st === 'own') card.appendChild(el('p', 'bc-hint', 'Dãy này của mình rồi.'));
    else card.appendChild(el('p', 'bc-note', 'Mình đã có dãy thứ hai, chỗ này không mua được nữa.'));
    foot.appendChild(btn('big-btn alt', 'Về', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  function buy(loan) {
    const r = DTC.Branch.buy(cur, loan);
    if (!r.ok) { DTC.UI.toast(r.why, 3000); return; }
    DTC.Sound.play('levelup');
    const name = DTC.Props.title(cur);
    close();
    DTC.UI.toast('Đã ký giấy sang lại ' + name + (r.borrow ? ' (vay chị Hằng ' + U.moneyShort(r.borrow) + ')' : '') + '. Sang tên mất ' + DTC.data.props.buy.days + ' ngày.', 5000);
  }

  // ----- Bán dãy: hộp anh Quân báo giá -----
  const quanFace = () => { const l = DTC.data.looks.people.anhQuan; return l ? DTC.Sprites.portrait(l, 'vui') : null; };
  function quoteLines(q) {
    const name = DTC.Props.title(q.id), B = DTC.Branch, paid = DTC.state.branch.paid, m = U.moneyShort;
    const L = ['“Dãy ' + name + ' hả chủ trọ? Em có khách chịu mua liền, giá vầy nè:”'];
    L.push('💰 Bán: ' + Math.round(DTC.data.props.sell.rate * 100) + '% tiền sang lại' + (paid ? ' (' + m(paid) + ')' : '') + ' = ' + m(q.price));
    if (q.debt > 0) L.push('➖ Trả nốt nợ chị Hằng vay lúc sang: ' + m(q.debt));
    if (q.deps > 0) L.push('➖ Cọc của ' + q.people + ' người thuê (chủ mới giữ, sau trả họ): ' + m(q.deps));
    if (q.coc > 0) L.push('➕ Ban quản lý toà trả cọc: ' + m(q.coc));
    if (q.shopBack > 0) L.push('➕ Chủ mới mua lại ' + q.shop.name + ': ' + Math.round(DTC.data.props.sell.shopRate * 100) + '% tiền sang quán (' + m(q.shop.buy) + ') = ' + m(q.shopBack));
    if (q.tab > 0) L.push('➕ Chủ mới mua nửa sổ ghi nợ quán: ' + m(q.tab));
    L.push('= Cầm về khoảng ' + m(q.net) + ' (số cuối tính lại lúc giao)');
    const lost = ['nâng cấp dãy ' + (q.invest > 0 ? '~' + m(q.invest) : '(chưa nâng gì)')];
    if (q.shop && q.shop.lost > 0) lost.push((q.shopBack > 0 ? 'nâng cấp ' + q.shop.name.charAt(0).toLowerCase() + q.shop.name.slice(1) + ' + phần còn lại tiền sang' : q.shop.name) + ' ~' + m(q.shop.lost));
    if (q.owed > 0) lost.push('tiền phòng người thuê còn khất ' + m(q.owed));
    L.push('⚠️ Mất hết, chủ mới giữ: ' + lost.join(' · ') + '. Người thuê ở lại với chủ mới.');
    L.push('Giao dãy ngày 1 tháng sau. Tháng này vẫn thu tiền như thường; đổi ý thì bấm Huỷ bán trên Bản đồ.');
    return L;
  }
  function askSell(id) {
    const B = DTC.Branch, c = B.canSell(id);
    if (!c.ok) { DTC.UI.toast(c.why, 3500); return; }
    DTC.UI.modal({
      title: 'Bán ' + DTC.Props.title(id) + '?', face: quanFace(), text: quoteLines(B.quote(id)),
      buttons: [
        { label: 'Bán', kind: 'warn', onClick: () => {
          const r = B.sellAsk(id);                                          // người ở lâu nhất năn nỉ trước (c4-ban-nan-ni)
          if (!r.ok) DTC.UI.toast(r.why, 3500);
        } },
        { label: 'Thôi, để con nghĩ lại', kind: 'alt', onClick: () => {} },
      ],
    });
  }

  // Hẹn bán xong: hỏi từng người làm dãy có theo không (KICH-BAN-BAN-DAY.md Bước 3)
  function followAsk(id) {
    const B = DTC.Branch, FL = DTC.data.props.sell.followLines, H = DTC.Hire;
    for (const x of B.staffOf(id)) {
      DTC.UI.modal({
        title: x.call.charAt(0).toUpperCase() + x.call.slice(1) + ' · ' + x.roleName + ' (' + H.tier(x.tier).name + ')',
        face: x.look ? DTC.Sprites.portrait(x.look, 'buon') : null,
        text: [H.say(x, FL.ask), 'Rủ theo thì ' + x.call + ' chờ ở hẻm 47, có dãy mới là về làm liền, giữ việc và tay nghề (chờ không tốn lương). Để ở lại thì làm cho chủ mới.'],
        buttons: [
          { label: 'Rủ theo về dãy mới', onClick: () => { if (B.selling) B.askFollow(x.role, true); } },
          { label: 'Để ở lại với chủ mới', kind: 'alt', onClick: () => { if (B.selling) B.askFollow(x.role, false); } },
        ],
      });
    }
  }

  function open(id) { cur = id; render(); $('branch').hidden = false; }
  function close() { $('branch').hidden = true; cur = null; }

  // Khu mới có quán sang lại: nói trước khi nào chủ quán hỏi (người chơi đổi khu hay tưởng không mua được)
  const SHOPS = { kcn: ['Quan', 'Quán cơm dì Năm', 'dì Năm'], dh: ['Cafe', 'Tiệm sách ông Khải', 'ông Khải'], tt: ['Cantin', 'Căn tin sảnh toà nhà', 'chị Trâm'] };
  function shopNote(id) {
    const x = SHOPS[id], M = x && DTC[x[0]];
    if (!M || M.own || (DTC.state[x[0].toLowerCase()] || {}).gone) return '';
    return ' ' + x[1] + ' cũng muốn sang lại: tháng sau, từ ngày 4 con có mặt ở khu đó thì ' + x[2] + ' qua hỏi' + (id === 'tt' ? ' (cần thân chị Trâm từ 40)' : '') + '. Bấm vào quán để xem còn bao lâu.';
  }

  DTC.module('BranchCard', {
    init() {
      $('branch').addEventListener('click', e => { if (e.target.id === 'branch') close(); });
      DTC.UI.live('branch', () => { if (cur) render(); }, ['money:change', 'day:start', 'debt:change']);
      DTC.on('branch:visit', ({ id }) => open(id));
      DTC.on('branch:sold', ({ id, q, crew, olds }) => {
        const m = U.moneyShort, name = DTC.data.props.list[id] ? DTC.data.props.list[id].name : id;
        const parts = ['Bán ' + m(q.price)];
        if (q.debt > 0) parts.push('trả nợ chị Hằng ' + m(q.debt));
        if (q.deps > 0) parts.push('giao cọc người thuê ' + m(q.deps));
        if (q.coc > 0) parts.push('nhận lại cọc toà ' + m(q.coc));
        if (q.shopBack > 0) parts.push('chủ mới mua lại quán ' + m(q.shopBack));
        if (q.tab > 0) parts.push('sổ nợ quán ' + m(q.tab));
        DTC.Sound.play('coin');
        DTC.UI.modal({
          title: 'Đã giao ' + name, face: quanFace(),
          text: ['Anh Quân: “Giấy tờ xong hết rồi chủ trọ! Chủ mới nhận dãy sáng nay, người thuê ở lại hết.”',
            parts.join(' · ') + '. Cầm về ' + m(q.net) + '.',
            crew && crew.length ? 'Theo mình: ' + crew.join(', ') + '. Chờ ở hẻm 47, có dãy mới là về làm liền.' : null,
            olds && olds.length ? 'Người làm quán (' + olds.join(', ') + ') nghỉ. Mở quán ở khu khác thì họ tới xin trước, giữ tay nghề cũ.' : null,
            'Muốn qua khu khác thì mở Bản đồ: mấy chỗ đang bán lại vẫn chờ.'].filter(Boolean),
          buttons: [{ label: 'Dạ', onClick: () => DTC.Branch.farewell() }],
        });
      });
      DTC.on('branch:sellAsk', ({ id }) => {
        DTC.Sound.play('coin');
        DTC.UI.toast('Đã hẹn anh Quân. Ngày 1 tháng sau giao ' + DTC.Props.title(id) + ' cho chủ mới.', 5000);
        followAsk(id);
      });
      DTC.on('branch:follow', ({ call, yes, want }) => {
        const FL = DTC.data.props.sell.followLines, x = DTC.Branch.staffOf().find(o => o.call === call) || { call, self: 'em' };
        DTC.UI.toast(DTC.Hire.say(x, want ? (yes ? FL.yes : FL.no) : FL.stay), 4500);
      });
      DTC.on('branch:crew', ({ id, came }) => DTC.UI.toast(came.join(', ') + ' theo về ' + DTC.Props.title(id) + ', làm việc cũ như hồi trước.', 6000));
      DTC.on('branch:askSell', ({ id }) => { if (id) askSell(id); });
      DTC.on('branch:own', ({ id, again }) => {
        DTC.Sound.play('levelup');
        const shop = shopNote(id);
        if (again) { DTC.UI.toast('Sang tên xong! ' + DTC.Props.title(id) + ' lại là của mình. Ghé qua chào người thuê nha' + (DTC.Props.alley(id) ? '.' : ' (Bản đồ).') + shop, shop ? 9000 : 6000); return; }
        DTC.UI.toast('Sang tên xong! ' + DTC.Props.title(id) + ' là của mình rồi. Ghé qua nhận bàn giao nha (' + (DTC.Props.alley(id) ? 'bấm vào dãy cuối hẻm hoặc ' : '') + 'Bản đồ có dấu !).' + shop, shop ? 9000 : 6000);
      });
    },
    open, close, askSell,
    get isOpen() { return !$('branch').hidden; },
  });
})();
