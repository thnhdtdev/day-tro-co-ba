// Bảng Nâng cấp (nút "Nâng cấp" ở thanh dưới): Kiếm thêm (cho thuê chỗ trống, ki-ốt) · xây dựng · điện nước · từng phòng · nâng cấp chung cả dãy.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util, UP = DTC.data.upgrades;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function render() {
    const card = $('shared-card'), s = DTC.state;
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Nâng cấp'));

    earn(card);                                       // Kiếm thêm: cho thuê chỗ trống quanh dãy, ki-ốt (Chương 2)
    // Xây dựng (V2): tầng 2...
    build(card);
    utility(card);
    staff(card);                                      // Chương 3: người làm cho dãy trọ

    // Từng phòng: mỗi phòng một nút, hiện số cấp đã nâng; bấm là mở bảng phòng đó
    card.appendChild(el('div', 'tcard-h', 'Từng phòng'));
    const rooms = el('div', 'sp-rooms');
    for (const r of s.rooms) {
      const lv = DTC.data.upgrades.room.reduce((a, l) => a + (r.levels[l.id] || 0), 0);
      const max = DTC.data.upgrades.room.reduce((a, l) => a + l.levels.length, 0);
      const t = r.tenant && DTC.Tenants.get(r.tenant);
      const b = btn('pill btn sp-room', '', () => { DTC.Sound.play('click'); close(); DTC.RoomPanel.open(r.id); });
      b.appendChild(el('b', null, r.id));
      b.appendChild(el('span', null, (t ? t.call : 'trống') + ' · cấp ' + lv + '/' + max + (r.broken.length || r.leak ? ' · có hư' : '')));
      rooms.appendChild(b);
    }
    card.appendChild(rooms);
    card.appendChild(el('div', 'tcard-h', 'Chung cả dãy'));
    for (const line of DTC.Upkeep.sharedLines()) {             // dòng có requires (Sân thượng cần tầng 3) chỉ hiện khi đã xây
      const lv = DTC.Upkeep.sharedLevel(line.id);
      const stop = line.levels[0].monthly && lv ? () => { DTC.Upkeep.stopShared(line.id); DTC.Sound.play('click'); render(); } : null;
      card.appendChild(DTC.UpgradeRow.make(line, lv, () => {
        const nx = line.levels[lv];
        if (DTC.Upkeep.upShared(line.id)) { DTC.Sound.play('buy'); DTC.UI.toast('Đã có ' + nx.name.toLowerCase() + '!'); render(); }
      }, { stop }));
    }
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  // Ki-ốt mặt bằng (V2, Chương 2): tình hình ngắn + nút mở bảng Ki-ốt
  // Kiếm thêm ngoài tiền phòng: biển quảng cáo, xe bánh mì, cột ăng-ten (người ta tự tới hỏi thuê), ki-ốt
  function earn(card) {
    const SP = DTC.Spots, m = DTC.state.time.m, sg = v => (v > 0 ? '+' : '−') + Math.abs(v);
    card.appendChild(el('div', 'tcard-h', 'Kiếm thêm ngoài tiền phòng'));
    shop(card);
    for (const d of DTC.data.spots.list) {
      const x = SP.get(d.id), cur = x.cur, box = el('div', 'build-box sp-spot' + (cur ? ' on' : ''));
      box.appendChild(el('div', 'rp-name', d.name));
      if (cur) {
        const k = SP.kindOf(d.id, cur.kind), left = cur.endM - m;
        box.appendChild(el('div', 'rp-note', 'Đang cho ' + k.who + ' thuê · ' + U.moneyShort(cur.price) + '/tháng · còn ' + left + ' tháng' + (cur.night ? ' · bán cả buổi tối' : '') + (cur.torn ? ' · biển đang rách' : '')));
        const eff = SP.preview(d.id, cur.kind);
        box.appendChild(el('div', 'rp-note', k.effect + (eff.length ? '. Người đang ở: ' + eff.map(e => e.t.call + ' ' + sg(e.v)).join(', ') : '') + '.'));
        const fee = SP.cancelFee(d.id), row = el('div', 'tcard-actions');
        row.appendChild(btn('big-btn small alt', 'Chấm dứt' + (fee ? ' (phạt ' + U.moneyShort(fee) + ')' : ''), () => {
          if (fee && DTC.state.money < fee) { DTC.UI.toast('Không đủ tiền phạt.'); return; }
          SP.end(d.id, true); DTC.Sound.play('click'); DTC.UI.toast('Đã chấm dứt cho thuê ' + d.short + '.'); render();
        }));
        box.appendChild(row);
      } else if (x.offer) box.appendChild(el('div', 'rp-note', 'Đang có người hỏi thuê, sắp ghé nói chuyện.'));
      else box.appendChild(el('div', 'rp-note', m < x.next ? 'Chưa ai hỏi. Khoảng ' + (x.next - m) + ' tháng nữa sẽ có người tới hỏi thuê.' : 'Đang chờ người tới hỏi thuê.'));
      card.appendChild(box);
    }
    hui(card);
    kiosk(card);
  }

  // Tiệm tạp hoá của mình (nhà sát cổng): tình hình ngắn + nút mở bảng tiệm
  function shop(card) {
    const sh = DTC.state.shop, box = el('div', 'build-box sp-spot' + (sh.open ? ' on' : ''));
    box.appendChild(el('div', 'rp-name', 'Tiệm tạp hoá Hẻm 47'));
    if (!sh.open) box.appendChild(el('div', 'rp-note', 'Cô Tư sang lại tiệm sát cổng. Mở tiệm ' + U.moneyShort(DTC.data.shop.openCost) + ', bán hàng có tiền mỗi ngày.'));
    else {
      const t = sh.month;
      box.appendChild(el('div', 'rp-note', 'Tháng này: ' + t.n + ' khách, thu ' + U.moneyShort(t.rev) + ', lời ' + U.moneyShort(t.gain) + (DTC.Shop.empties.length ? ' · hết ' + DTC.Shop.empties.length + ' món' : '') + '.'));
    }
    const row = el('div', 'tcard-actions');
    row.appendChild(btn('big-btn small', sh.open ? 'Vào tiệm' : 'Xem tiệm', () => { DTC.Sound.play('click'); close(); DTC.ShopPanel.open(); }));
    box.appendChild(row);
    card.appendChild(box);
  }

  // Hụi cô Tư: đang góp bao nhiêu, hốt bây giờ được bao nhiêu, nút hốt
  function hui(card) {
    const H = DTC.Hui, h = DTC.state.hui, l = h.line, m = DTC.state.time.m, P = DTC.data.hui.parts;
    const box = el('div', 'build-box sp-spot' + (l ? ' on' : ''));
    box.appendChild(el('div', 'rp-name', 'Chơi hụi với cô Tư'));
    if (!l) {
      box.appendChild(el('div', 'rp-note', h.next > m + 50 ? 'Cô Tư đang rủ, sắp ghé nói chuyện.' : m < h.next ? 'Khoảng ' + (h.next - m) + ' tháng nữa cô Tư rủ chơi hụi.' : 'Cô Tư sắp ghé rủ chơi hụi.'));
      box.appendChild(el('div', 'rp-note', 'Mỗi tháng góp một ít, cần tiền thì hốt trước một cục. Hốt càng trễ càng lời, nhưng có thể bể hụi.'));
      card.appendChild(box);
      return;
    }
    box.appendChild(el('div', 'rp-note', 'Dây ' + U.moneyShort(l.size) + '/tháng · đã góp ' + l.paid + '/' + P + ' tháng (' + U.moneyShort(l.size * l.paid) + ')'));
    if (l.took != null) box.appendChild(el('div', 'rp-note', 'Đã hốt tháng ' + l.took + ', nhận ' + U.moneyShort(l.got) + ' · còn góp ' + (P - l.paid) + ' tháng nữa (bể hụi thì khỏi góp).'));
    else {
      box.appendChild(el('div', 'rp-note', 'Hốt bây giờ (tháng ' + H.k + ') nhận ' + U.moneyShort(H.takeNow()) + ' · ráng đợi hốt cuối nhận ' + U.moneyShort(H.takeLast()) + '. Bể hụi mà chưa hốt thì mất tiền đã góp.'));
      const row = el('div', 'tcard-actions');
      row.appendChild(btn('big-btn small', 'Hốt hụi ngay · nhận ' + U.moneyShort(H.takeNow()), () => {
        close();
        DTC.UI.modal({
          face: DTC.Sprites.portrait(DTC.Looks.fixed('coTu'), 'vui'), title: 'Hốt hụi',
          text: ['Hốt bây giờ nhận ' + U.moneyShort(H.takeNow()) + '. Hốt rồi vẫn góp ' + U.moneyShort(l.size) + ' mỗi tháng tới hết dây (còn ' + (P - l.paid) + ' tháng).'],
          buttons: [{ label: 'Hốt luôn', onClick: () => { const a = H.take(); DTC.Sound.play('coin'); DTC.UI.toast('Cô Tư đưa ' + U.moneyShort(a) + '. “Tiêu cho khéo nha con!”', 4000); } }, { label: 'Để suy nghĩ', kind: 'alt' }],
        });
      }));
      box.appendChild(row);
    }
    if (l.rumored) box.appendChild(el('div', 'rp-note sv-warn', 'Đang có tin đồn: ' + DTC.Hui.text('tin')));
    card.appendChild(box);
  }

  function kiosk(card) {
    if (!DTC.Kiosk.on) return;
    const K = DTC.Kiosk, d = DTC.data.kiosk, sh = K.shop;
    const box = el('div', 'build-box');
    box.appendChild(el('div', 'rp-name', 'Ki-ốt mặt bằng ' + d.room));
    const text = { none: 'Đục tường ' + d.room + ' làm ki-ốt cho người ta thuê mở tiệm (' + U.moneyShort(d.cost) + ').',
      build: 'Đang thi công ki-ốt, xong đầu tháng sau.',
      empty: 'Ki-ốt trống' + (K.apps().length ? ': ' + K.apps().length + ' người đang hỏi thuê.' : ', đang chờ người hỏi thuê.'),
      shop: sh ? 'Tiệm ' + K.shopData(sh.type).name.toLowerCase() + ' của ' + sh.call + ', ' + U.moneyShort(sh.rent) + '/tháng.' : '' }[K.stage];
    box.appendChild(el('div', 'rp-note', text));
    const row = el('div', 'tcard-actions');
    row.appendChild(btn('big-btn small', 'Xem ki-ốt', () => { DTC.Sound.play('click'); close(); DTC.KioskPanel.open(); }));
    box.appendChild(row);
    card.appendChild(box);
  }

  // Điện nước theo đồng hồ (V2, Chương 2): chọn giá thu
  function utility(card) {
    if (!DTC.Utility.on) return;
    const C = DTC.CONFIG.utility, rate = DTC.Utility.rate, est = DTC.Utility.estimate();
    card.appendChild(el('div', 'tcard-h', 'Điện nước'));
    const box = el('div', 'build-box');
    const row = el('div', 'tcard-actions');
    row.appendChild(btn('pill btn' + (rate === 'nhaNuoc' ? ' on' : ''), 'Giá nhà nước · ' + U.money(C.rates.nhaNuoc) + '/số', () => { DTC.Utility.setRate('nhaNuoc'); DTC.Sound.play('click'); render(); }));
    row.appendChild(btn('pill btn' + (rate === 'cao' ? ' on' : ''), 'Giá cao · ' + U.money(C.rates.cao) + '/số', () => { DTC.Utility.setRate('cao'); DTC.Sound.play('click'); render(); }));
    box.appendChild(row);
    box.appendChild(el('div', 'rp-note', rate === 'cao'
      ? 'Thu cao hơn giá gốc: dư tiền, nhưng ai cũng than (−' + C.caoGrief + ' hài lòng mỗi tháng).'
      : 'Thu đúng giá nhà nước: lời chút đỉnh, người thuê không than.'));
    box.appendChild(el('div', 'rp-note', 'Tháng này ước thu ' + U.moneyShort(est.got) + ', trả công ty ' + U.moneyShort(est.cost)
      + ' (' + (est.got - est.cost >= 0 ? 'lời ' : 'lỗ ') + U.moneyShort(Math.abs(est.got - est.cost)) + ').'));
    card.appendChild(box);
  }

  function build(card) {
    const C = DTC.Construction, s = DTC.state, c = s.construction, key = c ? c.key : C.next();
    if (!key) return;
    const b = DTC.data.house.builds[key];
    card.appendChild(el('div', 'tcard-h', 'Xây dựng'));
    const box = el('div', 'build-box');
    box.appendChild(el('div', 'rp-name', b.name));
    if (c) {
      const left = c.untilM - s.time.m;
      box.appendChild(el('div', 'rp-note', c.stage === 'giayPhep' ? 'Đang xin giấy phép xây dựng · còn ' + left + ' tháng' : 'Đang thi công: cả dãy ồn, bụi · còn ' + left + ' tháng'));
    } else if (!C.unlocked(key)) {
      box.appendChild(el('div', 'rp-note', key === 'tang2' ? 'Mở khi trả xong nợ năm đầu (Chương 2).' : 'Mở ở Chương 3, khi đã có tầng 2.'));
    } else if (!C.canPermit(key)) {                           // chú Bảy chưa chịu ký giấy (tầng 3 khó hơn)
      box.appendChild(el('div', 'rp-note', 'Chú Bảy tổ trưởng chưa chịu ký giấy xây ' + (key === 'tang3' ? 'tầng 3 ("Ba tầng rồi đó nha, phải coi kỹ")' : 'tầng')
        + ': cần uy tín khu phố từ ' + C.permitLevel(key) + ' (đang ' + DTC.Hood.rep + '). Góp quỹ, giúp hàng xóm, đăng ký tạm trú đủ để lên uy tín.'));
      const row = el('div', 'tcard-actions');
      row.appendChild(btn('big-btn small', 'Ghé chú Bảy', () => { close(); DTC.HoodPanel.open('chuBay'); }));
      box.appendChild(row);
    } else {
      box.appendChild(el('div', 'rp-note', U.money(b.price) + ' · ' + b.permitMonths + ' tháng xin giấy + ' + b.buildMonths + ' tháng thi công. ' + b.note));
      if (DTC.BigEvents.metroWork) box.appendChild(el('div', 'rp-note sv-warn', 'Metro đang đào: xây lúc này người thuê khổ gấp đôi.'));
      const row = el('div', 'tcard-actions');
      row.appendChild(btn('big-btn small', 'Vay ' + U.moneyShort(b.price) + ' (trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + '/tháng)', () => loan(key, b)));
      const own = btn('big-btn small alt', 'Tự bỏ ' + U.moneyShort(b.price), () => { if (C.start(key, false)) { DTC.Sound.play('buy'); render(); } });
      own.disabled = s.money < b.price;
      row.appendChild(own);
      box.appendChild(row);
    }
    card.appendChild(box);
  }

  // Vay: chị Hằng ngân hàng giải thích rồi mới ký
  function loan(key, b) {
    close();
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('chiHang'), 'vui'),
      title: 'Chị Hằng, nhân viên tín dụng',
      text: ['Chào chủ trọ! Ngân hàng cho vay ' + U.money(b.price) + ' để xây ' + b.name.toLowerCase() + '.',
        'Mỗi tháng trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + ' như khoản nợ cũ. Âm tiền hai tháng liền là ngân hàng siết nhà nha.'],
      buttons: [
        { label: 'Ký vay, xây luôn', onClick: () => { if (DTC.Construction.start(key, true)) DTC.Sound.play('buy'); } },
        { label: 'Để suy nghĩ thêm', kind: 'alt' },
      ],
    });
  }

  // ----- Người làm cho dãy trọ (Chương 3 Bước 5, js/systems/staff.js) -----
  let fireSure = null;
  const hh = h => Math.floor(h) + 'g' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : '');
  function hours(list) {   // [[21, 24], [0, 6]] → 21g–6g
    const L = list.map(x => x.slice()), i = L.findIndex(x => x[1] === 24), j = L.findIndex(x => x[0] === 0);
    if (i >= 0 && j >= 0 && i !== j) { L[i][1] = L[j][1]; L.splice(j, 1); }
    return L.map(([a, b]) => hh(a) + '–' + hh(b)).join(', ');
  }
  function staff(card) {
    const ST = DTC.Staff, SD = DTC.data.staff;
    if (!ST.on) return;
    card.appendChild(el('div', 'tcard-h', 'Người làm'));
    card.appendChild(el('p', 'rp-note', 'Lương trả cuối tháng theo ngày làm' + (ST.monthly ? ', đang trả ' + U.moneyShort(ST.monthly) + '/tháng' : '') + '. Tính cách biết khi thuê: chăm chỉ làm tốt hơn, làm biếng có bữa nghỉ ngang.'));
    for (const x of SD.list) {
      const st = ST.get(x.id), r = el('div', 'up-row'), pic = el('div', 'up-pic hm-pic');
      pic.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(st ? ST.lookOf(x.id) : DTC.Looks.fixed(x.look), 'vui'), 0.9));
      r.appendChild(pic);
      const mid = el('div', 'rp-mid'), nam = st && st.nam;
      mid.appendChild(el('div', 'rp-name', (nam ? 'Ông Năm (làm thay chú Bốn)' : x.name) + ' · ' + x.role + ' · ' + U.moneyShort(st ? st.wage : x.wage) + '/tháng'));
      mid.appendChild(el('div', 'rp-note', (nam ? 'Ông Năm thương chủ trọ, nhận lương 800k.' : x.note + ' ' + x.age + ' tuổi.') + ' Giờ làm ' + hours(x.hours) + '.'));
      mid.appendChild(el('div', 'rp-note next', x.fx.join(' · ')));
      if (st) {
        const md = ST.moodData(x.id), bits = [md.name, 'làm ' + st.days + ' ngày tháng này (' + U.moneyShort(ST.wageFor(x.id, st.days)) + ')'];
        if (st.skipDay === DTC.state.time.day) bits.push('hôm nay nghỉ ngang');
        if (st.quitAt != null) bits.push('cuối tháng nghỉ');
        mid.appendChild(el('div', 'rp-note', bits.join(' · ') + '.'));
      }
      r.appendChild(mid);
      if (st) {
        const sure = fireSure === x.id;
        r.appendChild(btn('big-btn small alt', sure ? 'Bấm lần nữa để cho nghỉ' : 'Cho nghỉ', () => {
          if (!sure) { fireSure = x.id; DTC.Sound.play('click'); render(); return; }
          fireSure = null;
          const was = st.nam;
          if (ST.fire(x.id)) { DTC.Sound.play('click'); DTC.UI.toast(was ? 'Ông Năm: “Ừ, có gì hư cứ kêu tui.”' : SD.fire[x.id], 4500); render(); }
        }));
      } else {
        const b = btn('big-btn small', 'Thuê', () => {
          const res = ST.hire(x.id);
          if (!res.ok) return;
          DTC.Sound.play('party');
          const md = ST.moodData(x.id);
          DTC.UI.toast((res.nam ? 'Ông Năm: ' + SD.hire.nam : x.name + ': ' + SD.hire[x.id]) + ' (' + md.name.toLowerCase() + ')', 5500);
          render();
        });
        r.appendChild(b);
      }
      card.appendChild(r);
    }
  }

  function close() { $('shared').hidden = true; fireSure = null; }

  DTC.module('SharedPanel', {
    init() {
      $('shared').addEventListener('click', e => { if (e.target.id === 'shared') close(); });   // bấm ra ngoài: đóng
      DTC.UI.live('shared', render, ['day:start', 'money:change', 'tenant:in', 'tenant:out', 'room:break', 'room:fix', 'spot:rent', 'spot:end', 'hui:join', 'hui:take', 'hui:end', 'kiosk:change', 'staff:change']);
      // Người làm dãy trọ (Chương 3): báo việc họ tự làm
      const capf = s => s.charAt(0).toUpperCase() + s.slice(1);
      DTC.on('staff:rent', ({ tenant, price, room }) => DTC.UI.toast('Anh Phát cho ' + tenant.call + ' thuê ' + DTC.House.label(room) + ' giá ' + U.moneyShort(price) + ', đã nhận cọc.', 5000));
      DTC.on('staff:fix', ({ room, kind, cost, who }) => DTC.UI.toast(capf(who) + ' sửa ' + kind.name.toLowerCase() + ' ở ' + room + ' (' + U.moneyShort(cost) + ')', 3500));
      DTC.on('staff:skip', ({ id }) => DTC.UI.toast(capf(DTC.Staff.callOf(id)) + ' nay nghỉ ngang không báo.', 3500));
      DTC.on('staff:quit', ({ call, why }) => DTC.UI.toast(why === 'namDi' ? 'Ông Năm dọn đi, không còn ai sửa đồ giùm.' : capf(call) + ' nghỉ làm rồi.', 5000));   // bảng không dừng game: có chuyện thì vẽ lại
    },
    open() { render(); $('shared').hidden = false; },
  });
})();
