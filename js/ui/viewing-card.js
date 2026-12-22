// Thẻ hồ sơ người xem phòng: chân dung, tên, nghề, ngân sách ước chừng, câu tự giới thiệu.
// Chủ trọ chọn phòng, chỉnh giá, lấy cọc hay không, hợp đồng (V2, Chương 2), rồi: Cho thuê / Từ chối / Để sau.
// Đưa giá cao quá thì người xem mặc cả 1 lần; cao quá nhiều thì bỏ đi.
// Mở bằng: bấm vào người có dấu "!" trong dãy trọ, hoặc nút "Xem phòng" ở thanh dưới.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util, CR = DTC.CONFIG.rent;
  let cur = null;          // { id, v (bản giữ lại để hiện tiếp khi người đó đã thuê / đã đi), room, price, deposit, contract, reply, busy }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function render() {
    const box = $('viewer-card');
    const v = cur && (DTC.Viewing.get(cur.id) || (cur.busy && cur.v));
    if (!v) return close();
    const type = DTC.data.tenantTypes.find(t => t.id === v.type);
    const list = DTC.Viewing.present();
    box.innerHTML = '';

    const head = el('div', 'vc-head');
    const face = el('div', 'vc-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(v.look, cur.mood || 'binh'), 0.6));
    head.appendChild(face);
    const info = el('div', 'vc-info');
    info.appendChild(el('h3', null, cap(v.call)));
    info.appendChild(el('p', 'vc-sub', type.name + ' · ' + v.age + ' tuổi'));
    info.appendChild(el('p', 'vc-sub', 'Ngân sách: khoảng ' + U.moneyShort(v.budgetHint[0]) + '–' + U.moneyShort(v.budgetHint[1])));
    if (v.friendOf) info.appendChild(el('p', 'vc-sub vc-friend', 'Bạn của ' + v.friendOf.call));
    if (v.returning) info.appendChild(el('p', 'vc-sub vc-friend', 'Người cũ, từng ở ' + v.returning.room + ' · chịu giá cao hơn 10%'));
    if (v.special) info.appendChild(el('p', 'vc-sub vc-special', '★ Người đặc biệt · chỉ ghé một lần'));
    if (v.apt) info.appendChild(el('p', 'vc-sub vc-friend', 'Tìm căn hộ: kén chọn, cần máy lạnh + nước nóng'));
    head.appendChild(info);
    if (list.length > 1) {
      const i = list.indexOf(v), nav = el('div', 'vc-nav');
      nav.appendChild(btn('pill btn', '‹', () => open(list[(i - 1 + list.length) % list.length].id)));
      nav.appendChild(el('span', null, (i + 1) + '/' + list.length));
      nav.appendChild(btn('pill btn', '›', () => open(list[(i + 1) % list.length].id)));
      head.appendChild(nav);
    }
    box.appendChild(head);

    box.appendChild(el('p', 'vc-say' + (cur.reply ? ' reply' : ''), '“' + (cur.reply || v.intro) + '”'));
    if (!cur.reply) {
      for (const h of v.hints || []) box.appendChild(el('p', 'vc-trait', '“' + h + '”'));
      if (v.teaser) box.appendChild(el('p', 'vc-trait vc-special', v.teaser));
      if (v.returning && v.traits.length) box.appendChild(el('p', 'vc-trait', 'Đã biết: ' + v.traits.map(id => DTC.data.traits.find(x => x.id === id).name.toLowerCase()).join(', ')));
      box.appendChild(el('p', 'vc-hint', 'Thích: ' + type.likes.toLowerCase() + ' · Ghét: ' + type.hates.toLowerCase()));
    }

    if (cur.busy) return;            // đang chờ người xem trả lời / rời đi

    // Chọn phòng
    const rooms = DTC.Viewing.roomsFor(v);           // người xem căn hộ chỉ xem căn hộ (Chương 3)
    box.appendChild(el('div', 'vc-label', v.apt ? 'Căn hộ' : 'Phòng'));
    const rr = el('div', 'vc-rooms');
    for (const id of rooms) {
      const fair = DTC.House.fairPrice(id), broken = DTC.House.get(id).durability < DTC.CONFIG.durability.brokenBelow;
      const mark = (DTC.Furnish.likes(v.type, id) ? ' ♥' : '') + (DTC.Ads.promoOn(id) ? ' %' : '');   // Chương 3: mê bộ nội thất · giảm giá tháng đầu
      const b = btn('pill btn' + (id === cur.room ? ' on' : ''), DTC.Apts.short(id) + ' · ' + U.moneyShort(fair) + (broken ? ' · dột' : '') + mark, () => {
        cur.room = id; cur.price = DTC.House.fairPrice(id); v.room = id; render();
      });
      b.title = 'Giá hợp lý ' + U.money(fair);
      rr.appendChild(b);
    }
    box.appendChild(rr);
    const love = DTC.Furnish.viewerLine(v, cur.room);
    if (love) box.appendChild(el('p', 'vc-trait vc-special', '♥ ' + love + ' (chịu giá +' + Math.round((DTC.data.furnish.viewerMul - 1) * 100) + '%)'));
    if (DTC.Ads.promoOn(cur.room)) box.appendChild(el('p', 'vc-hint', 'Phòng này đang giảm ' + Math.round(DTC.data.ads.promo.cut * 100) + '% tháng đầu: người xem dễ chốt hơn chút.'));

    // Dự đoán hàng xóm nếu ở phòng này (chỉ tính những gì chủ trọ đã biết)
    const guess = DTC.Neighbors.partFor({ id: v.id, type: v.type, traits: [], revealed: [] }, cur.room, true);
    if (guess.items.length) {
      const nbl = el('p', 'vc-nb');
      nbl.appendChild(el('span', null, 'Hàng xóm ở ' + cur.room + ': '));
      guess.items.sort((a, b) => b.near - a.near || a.room.localeCompare(b.room)).forEach((x, i) => {
        if (i) nbl.appendChild(el('span', null, ' · '));
        nbl.appendChild(el('span', null, x.call + (x.place ? ' (' + x.place + ') ' : ' ')));
        nbl.appendChild(el('b', x.v > 0 ? 'up' : x.v < 0 ? 'down' : '', (x.v > 0 ? '+' : x.v < 0 ? '−' : '') + String(Math.abs(x.v)).replace('.', ',')));
      });
      nbl.appendChild(el('span', null, ' → ' + (guess.total > 0 ? '+' : '') + guess.total + ' hài lòng/tháng'));
      box.appendChild(nbl);
    }

    // Giá thuê
    box.appendChild(el('div', 'vc-label', 'Giá thuê mỗi tháng'));
    const pr = el('div', 'vc-price');
    pr.appendChild(btn('pill btn', '−', () => { cur.price = Math.max(CR.step, cur.price - CR.step); render(); }));
    pr.appendChild(el('span', 'vc-money', U.money(cur.price)));
    pr.appendChild(btn('pill btn', '+', () => { cur.price += CR.step; render(); }));
    const fair = DTC.House.fairPrice(cur.room);
    const diff = cur.price - fair;
    pr.appendChild(el('span', 'vc-fair', diff === 0 ? 'đúng giá hợp lý' : (diff > 0 ? '+' : '−') + U.moneyShort(Math.abs(diff)) + ' so với hợp lý'));
    box.appendChild(pr);

    // Tiền cọc: hai ô chọn (một nút bật / tắt thì người chơi bấm vào tưởng là lấy cọc, hoá ra tắt)
    box.appendChild(el('div', 'vc-label', 'Tiền cọc'));
    const dr = el('div', 'vc-rooms vc-dep');
    for (const on of [true, false]) {
      dr.appendChild(btn('pill btn' + (cur.deposit === on ? ' on' : ''), on ? 'Lấy cọc 1 tháng (' + U.moneyShort(cur.price) + ')' : 'Không cọc', () => { cur.deposit = on; render(); }));
    }
    box.appendChild(dr);
    box.appendChild(el('p', 'vc-hint', cur.deposit ? 'Có tiền cọc ngay. Không lấy cọc thì người ta chịu giá cao hơn chút.' : 'Không cọc: người ta chịu giá cao hơn chút, nhưng có chuyện thì không có gì giữ.'));

    // Hợp đồng (V2)
    if (DTC.Contracts.on) {
      box.appendChild(el('div', 'vc-label', 'Hợp đồng'));
      const cr = el('div', 'vc-rooms');
      for (const n of DTC.CONFIG.contract.options) {
        cr.appendChild(btn('pill btn' + (cur.contract === n ? ' on' : ''), n ? n + ' tháng' : 'Không', () => { cur.contract = n; render(); }));
      }
      box.appendChild(cr);
      const f = DTC.Contracts.priceFactor(cur.contract);
      box.appendChild(el('p', 'vc-hint', cur.contract
        ? 'Người ta chịu giá thấp hơn ' + Math.round((1 - f) * 100) + '%. Buồn cũng ráng ở; bỏ ngang thì mất cọc. Chủ trọ không tăng giá được, mời đi giữa chừng thì đền 1 tháng.'
        : 'Như cũ: muốn đi thì báo trước một tháng, chủ trọ tăng giảm giá tuỳ ý.'));
    }

    const act = el('div', 'vc-actions');
    act.appendChild(btn('big-btn', v.counter && cur.price === v.counter ? 'Chốt ' + U.moneyShort(v.counter) : 'Cho thuê ' + DTC.Apts.short(cur.room), offer));
    act.appendChild(btn('big-btn warn', 'Từ chối', refuse));
    act.appendChild(btn('big-btn alt', 'Để sau', close));
    box.appendChild(act);
  }

  function offer() {
    const v = DTC.Viewing.get(cur.id);
    if (!v) return close();
    // Đánh dấu bận TRƯỚC khi đưa giá: người xem bỏ đi (chê mắc) thì Viewing phát 'viewer:leave' ngay trong lúc này,
    // thẻ chưa bận sẽ tự đóng (cur = null) rồi dòng dưới lỗi "Cannot set properties of null" (người chơi báo, 0.4.3)
    cur.busy = true;
    const r = DTC.Viewing.offer(v, cur.room, cur.price, cur.deposit, cur.contract);
    if (!cur) return;
    if (r.result === 'doiPhong') { moved(); return; }
    cur.reply = r.text;
    cur.busy = r.result !== 'mac';                     // dongY / boDi: người này đã rời danh sách chờ, thẻ dùng bản giữ lại
    DTC.People.say(v.id, r.text, r.result === 'dongY' ? 'vui' : 'than');
    if (r.result === 'dongY') {
      DTC.Sound.play('buy');
      cur.mood = 'vui';
      cur.busy = true;
      render();
      DTC.UI.toast(cap(v.call) + ' thuê ' + DTC.House.label(cur.room) + ' giá ' + U.moneyShort(cur.price) + (cur.deposit ? ', đã nhận cọc' : '')
        + (cur.contract && DTC.Contracts.on ? ', hợp đồng ' + cur.contract + ' tháng' : '') + '. Nhớ đăng ký tạm trú (bấm vào người đó).', 4500);
      setTimeout(next, 1300);
    } else if (r.result === 'mac') {
      DTC.Sound.play('click');
      cur.mood = 'binh';
      cur.price = r.price;
      render();
    } else {
      DTC.Sound.play('angry');
      cur.mood = 'gian';
      cur.busy = true;
      render();
      setTimeout(next, 1300);
    }
  }

  function refuse() {
    const v = DTC.Viewing.get(cur.id);
    if (!v) return close();
    cur.reply = DTC.Lines.pick([v.type], 'tuChoi');
    cur.mood = 'buon';
    cur.busy = true;
    DTC.Viewing.refuse(v, cur.reply);
    render();
    setTimeout(next, 1100);
  }

  // Xong một người: mở người kế tiếp nếu còn, không thì đóng
  function next() {
    const list = DTC.Viewing.present();
    if (list.length && $('viewer-card').hidden === false) open(list[0].id);
    else close();
  }

  function open(id) {
    const v = DTC.Viewing.get(id);
    if (!v) return;
    const fit = DTC.Viewing.roomsFor(v), room = fit.includes(v.room) ? v.room : fit[0];
    if (!room) { DTC.UI.toast('Hết phòng trống rồi'); return; }
    cur = { id, v, room, price: DTC.House.fairPrice(room), deposit: true, contract: 0, reply: null, busy: false, mood: 'binh' };
    if (v.counter) cur.price = v.counter;
    $('viewer-card').hidden = false;
    DTC.Scene.selected = room;
    render();
  }

  // Phòng đang chọn không còn trống (có người vào, thành ki-ốt): báo rồi chọn phòng trống khác, hết phòng thì đóng
  function moved() {
    const was = cur.room;
    DTC.UI.toast('Phòng ' + was + ' không còn trống, chọn phòng khác nha.', 3500);
    const id = cur.id;
    close();
    if (DTC.Viewing.roomsFor(DTC.Viewing.get(id)).length) open(id);
  }

  function close() {
    cur = null;
    $('viewer-card').hidden = true;
    DTC.Scene.selected = null;
  }

  DTC.module('ViewingCard', {
    init() {
      DTC.on('scene:tap', () => { if (cur && !cur.busy) close(); });   // bấm ra ngoài (vào cảnh): đóng
      DTC.on('viewer:tap', ({ id }) => { DTC.Sound.play('click'); open(id); });
      DTC.on('viewer:arrive', ({ viewer }) => !viewer.special && DTC.UI.toast(DTC.Apts.isApt(viewer.room) ? 'Có người đến xem ' + DTC.Apts.label(viewer.room) + '!' : 'Có người đến xem phòng ' + viewer.room + '!'));   // người đặc biệt: coba.js báo riêng
      DTC.on('viewer:leave', ({ viewer, reason, quiet }) => {
        if (!quiet && reason === 'tuChoi' && !(cur && cur.id === viewer.id)) DTC.UI.toast(cap(viewer.call) + ' đợi lâu quá, đi xem chỗ khác rồi');
        if (cur && cur.id === viewer.id && !cur.busy) close();
      });
    },
    frame() { if (cur && !cur.busy && !$('viewer-card').hidden && !DTC.Viewing.roomsFor(cur.v).includes(cur.room)) moved(); },
    openFirst() {
      const list = DTC.Viewing.present();
      if (!list.length) {
        // Phòng trống mà tồi tàn (độ bền dưới mức cho thuê) thì không ai tới xem: nói rõ, đừng báo "kín phòng"
        if (DTC.Ads.on && DTC.Viewing.emptyRooms().length) {      // Chương 3: mở phần Tìm khách trong Nhóm review
          DTC.UI.toast('Chưa có ai đến xem phòng. Thử tìm khách nha!', 3500);
          DTC.ReviewsUI.open(true);
          return;
        }
        const ruined = DTC.state.rooms.filter(r => !r.tenant && r.durability < DTC.CONFIG.durability.unrentableBelow).map(r => r.id);
        DTC.UI.toast(DTC.Viewing.emptyRooms().length ? 'Chưa có ai đến xem phòng'
          : ruined.length ? 'Phòng ' + ruined.join(', ') + ' tồi tàn quá, không ai thuê. Bấm vào phòng để sửa nha.'
          : 'Dãy trọ đang kín phòng', 4000);
        return;
      }
      open(list[0].id);
    },
    get isOpen() { return !!cur; },
  });
})();
