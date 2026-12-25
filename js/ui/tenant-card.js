// Thẻ người thuê: bấm vào một người trong dãy trọ. Không dừng game; số liệu cập nhật liên tục.
// Hiện: chân dung, nghề, giá thuê, nợ, nét riêng đã lộ, hài lòng và lý do tháng này, câu nói gần nhất.
// Nút: giảm / tăng giá 100k (mỗi tháng 1 lần), mời dọn đi (cuối tháng dọn).
// Hàng xóm: điểm hợp với từng người (sát vách tính đủ), quan hệ riêng (tim / bình thường / giận).
// Nút: đổi sang phòng trống (tốn tiền, có thể bị từ chối); riêng bác Sáu: hỏi chuyện hàng xóm.
// Đang báo dọn đi: nút Giữ chân (giảm giá / tặng quà / xoá nợ, hứa ở lâu: Tenants.keep).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  let openId = null, lastKey = '', confirmEvict = false, confirmAt = 0, moveOpen = false, keepOpen = false;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function render() {
    const t = DTC.Tenants.get(openId);
    if (!t) return close();
    const box = $('tenant-card'), type = DTC.Tenants.typeOf(t), H = DTC.CONFIG.happy;
    const mood = DTC.People.mood(openId), line = DTC.People.lastLine(openId);
    box.innerHTML = '';
    box.appendChild(btn('tcard-x', '✕', close));

    const top = el('div', 'tcard-top');
    const face = el('div', 'tcard-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(t.look, mood)));
    top.appendChild(face);
    const info = el('div');
    info.appendChild(el('h3', null, cap(t.call)));
    info.appendChild(el('p', 'tcard-sub', type.name + ' · ' + t.age + ' tuổi · ' + t.room));
    info.appendChild(el('p', 'tcard-sub', U.money(t.rent) + '/tháng' + (t.deposit ? ' · cọc ' + U.moneyShort(t.deposit) : ' · không cọc')));
    if (t.owedAmount) info.appendChild(el('p', 'tcard-owe', 'Đang nợ ' + U.money(t.owedAmount)));
    if (DTC.Contracts.on) info.appendChild(el('p', 'tcard-sub', DTC.Contracts.active(t)
      ? 'Hợp đồng ' + t.contract + ' tháng · còn ' + DTC.Contracts.monthsLeft(t) + ' tháng' : 'Không hợp đồng'));
    const stage = DTC.Life.stageText(t);
    if (stage) info.appendChild(el('p', 'tcard-sub tcard-stage', stage + (DTC.Life.jobless(t) && t.stage.helped ? ' · được cho khất' : '')));
    if (t.married && !stage) info.appendChild(el('p', 'tcard-sub tcard-stage', 'Vợ chồng, cưới từ ' + DTC.Clock.label(t.marriedM)));
    const teaser = DTC.Specials.teaser(t);
    if (teaser) info.appendChild(el('p', 'tcard-sub tcard-special', '★ ' + teaser));
    if (DTC.Utility.on) { const b = DTC.Utility.bill(t); info.appendChild(el('p', 'tcard-sub', 'Điện nước ~' + U.moneyShort(b.amount) + '/tháng · ' + b.kwh + ' số')); }
    top.appendChild(info);
    box.appendChild(top);

    const story = DTC.data.story.tenants.find(s => s.id === openId);
    box.appendChild(el('p', 'tcard-about', story ? story.about : 'Thích: ' + type.likes.toLowerCase() + '. Ghét: ' + type.hates.toLowerCase() + '.'));

    // Nét riêng đã lộ; còn nét chưa biết thì hiện "?"
    const tr = el('div', 'tcard-traits');
    for (const x of DTC.Tenants.traitsOf(t)) tr.appendChild(el('span', 'chip', x.name));
    const unknown = t.traits.length - (t.revealed || []).length;
    if (unknown > 0) tr.appendChild(el('span', 'chip unknown', unknown === 1 ? '1 nét chưa rõ' : unknown + ' nét chưa rõ'));
    if (tr.children.length) box.appendChild(tr);

    // Hài lòng + lý do (dự tính cuối tháng này)
    const hp = el('div', 'tcard-happy');
    hp.appendChild(el('span', null, 'Hài lòng'));
    const bar = el('span', 'bar'), fill = el('span', t.happy >= 70 ? 'good' : t.happy < 40 ? 'bad' : '');
    fill.style.width = t.happy + '%';
    bar.appendChild(fill);
    hp.appendChild(bar);
    hp.appendChild(el('span', null, String(t.happy)));
    box.appendChild(hp);
    const parts = DTC.Happiness.preview(t);
    if (parts.length) box.appendChild(el('p', 'tcard-why', 'Cuối tháng: ' + parts.map(p => p.why + ' ' + (p.v > 0 ? '+' : '−') + Math.abs(p.v)).join(', ')));
    if (t.leavingAt != null) {
      const when = 'Báo dọn đi cuối tháng ' + DTC.Clock.monthOf(t.leavingAt) + '. ', keep = DTC.Tenants.canKeep(t);
      box.appendChild(el('p', 'tcard-leave', t.evicted ? 'Đã mời dọn đi, cuối tháng này đi.'
        : t.sudden ? 'Sẽ dọn đi cuối tháng ' + DTC.Clock.monthOf(t.leavingAt) + (t.leaveReason === 'hetHan' ? ', hết hạn thuê ngắn hạn.' : ', vì chuyện riêng, không giữ được.')
        : !DTC.Tenants.canStay(t) ? when + 'Thi xong về quê' + (keep ? ', bấm Giữ chân thì ở lại.' : ', không giữ được.')
        : t.happy >= H.stayAbove ? when + 'Cuối tháng hài lòng còn từ ' + H.stayAbove + ' thì đổi ý ở lại' + (keep ? ', hoặc bấm Giữ chân.' : '.')
        : when + 'Hài lòng lên ' + H.stayAbove + ' thì ở lại' + (keep ? ', hoặc bấm Giữ chân.' : '.')));
    }

    // Hàng xóm
    const nb = DTC.Neighbors.partFor(t);
    if (nb.items.length) {
      box.appendChild(el('div', 'tcard-h', 'Hàng xóm (' + (nb.total > 0 ? '+' : '') + nb.total + ' mỗi tháng)'));
      const list = el('div', 'tcard-nb');
      for (const x of nb.items.sort((a, b) => a.room.localeCompare(b.room))) {
        const row = el('div', 'nb-row');
        row.appendChild(DTC.Icons.html(DTC.Neighbors.icon(x.rel)));
        row.appendChild(el('span', null, ' ' + x.room + ' ' + x.call + (x.place ? ' · ' + x.place : '')));
        row.appendChild(el('b', x.v > 0 ? 'up' : x.v < 0 ? 'down' : '', (x.v > 0 ? '+' : x.v < 0 ? '−' : '') + String(Math.abs(x.v)).replace('.', ',')));
        list.appendChild(row);
      }
      box.appendChild(list);
    }

    const ocLine = DTC.Oc && DTC.Oc.buddyLine(t);                // quán ốc chú Hai: hay ngồi chung với ai
    if (ocLine) box.appendChild(el('p', 'tcard-oc', '🐌 ' + ocLine));

    const where = DTC.People.sleeping(openId) ? 'Đang ngủ' : DTC.People.isOut(openId) ? 'Đang ra ngoài' : '';
    box.appendChild(el('p', 'tcard-say', line ? '“' + line + '”' : where || '…'));

    // Nút
    const act = el('div', 'tcard-actions');
    const can = DTC.Tenants.canChangePrice(t) && !t.evicted, bound = DTC.Contracts.active(t);
    const down = btn('pill btn', '− ' + U.moneyShort(H.priceChange), () => price(-H.priceChange));
    const up = btn('pill btn', '+ ' + U.moneyShort(H.priceChange), () => price(H.priceChange));
    down.disabled = !can;
    up.disabled = !can || bound;
    down.title = 'Giảm giá: hài lòng +' + H.discountJoy;
    up.title = bound ? 'Đang trong hợp đồng: không tăng giá được' : 'Tăng giá: hài lòng −' + H.raiseGrief;
    act.appendChild(el('span', 'lbl', 'Giá'));
    act.appendChild(down); act.appendChild(up);
    const fine = DTC.Contracts.evictCost(t);
    if (!t.evicted) act.appendChild(btn('pill btn warn' + (confirmEvict ? ' on' : ''), confirmEvict ? (fine ? 'Chắc chưa? Đền ' + U.moneyShort(fine) : 'Chắc chưa?') : 'Mời dọn đi', evict));
    box.appendChild(act);
    keepRow(box, t);
    // Ký hợp đồng với người đang ở (V2)
    if (DTC.Contracts.on && !bound && !t.evicted && t.leavingAt == null) {
      const ct = el('div', 'tcard-actions');
      ct.appendChild(el('span', 'lbl', 'Hợp đồng'));
      for (const n of DTC.CONFIG.contract.options.filter(Boolean)) {
        const b = btn('pill btn', 'Ký ' + n + ' tháng', () => sign(n));
        b.title = 'Hài lòng từ ' + DTC.CONFIG.contract.signHappy + ' mới chịu ký. Có hợp đồng thì ráng ở, nhưng không tăng giá được.';
        ct.appendChild(b);
      }
      box.appendChild(ct);
    }

    const act2 = el('div', 'tcard-actions');
    const empty = DTC.Viewing.emptyRooms('one');   // căn hộ: chỉ qua tình huống ch-chuyen (giá khác hẳn)
    if (empty.length && !t.evicted) act2.appendChild(btn('pill btn' + (moveOpen ? ' on' : ''), 'Đổi phòng (' + U.moneyShort(DTC.CONFIG.neighbors.moveCost) + ')', () => { moveOpen = !moveOpen; lastKey = ''; }));
    else if (!t.evicted) {                         // kín phòng: vẫn hiện nút mờ để người chơi biết vì sao chưa đổi được
      const ruined = DTC.state.rooms.filter(r => !r.tenant && r.durability < DTC.CONFIG.durability.unrentableBelow).map(r => r.id);
      const b = btn('pill btn', ruined.length ? 'Đổi phòng: sửa ' + ruined.join(', ') + ' trước' : 'Đổi phòng: chưa có phòng trống', () => {});
      b.disabled = true;
      b.title = ruined.length ? 'Phòng trống tồi tàn quá, sửa lại mới cho người chuyển vào được' : 'Cần một phòng trống để chuyển qua. Muốn hai người đổi chỗ: chuyển một người sang phòng trống trước';
      act2.appendChild(b);
    }
    if (openId === 'bac-sau') {
      const g = btn('pill btn', 'Hỏi chuyện hàng xóm', gossip);
      g.disabled = !DTC.Neighbors.canGossip();
      g.title = 'Mỗi tháng hỏi được 1 lần';
      act2.appendChild(g);
    }
    if (!t.registered) act2.appendChild(btn('pill btn on', 'Đăng ký tạm trú', () => { DTC.Tenants.register(openId); DTC.Sound.play('click'); DTC.UI.toast('Đã đăng ký tạm trú cho ' + t.call); lastKey = ''; }));
    if (act2.children.length) box.appendChild(act2);
    if (moveOpen) {
      const mv = el('div', 'tcard-actions');
      for (const id of empty) {
        const nbv = DTC.Neighbors.partFor(t, id).total, r = DTC.House.get(id);
        mv.appendChild(btn('pill btn', id + ' · hàng xóm ' + (nbv > 0 ? '+' : '') + nbv + (r.leak ? ' · dột' : ''), () => move(id)));
      }
      box.appendChild(mv);
    }
    if (!can && !t.evicted) box.appendChild(el('p', 'tcard-why', 'Tháng này đã đổi giá rồi.'));
  }

  // Giữ chân người đang báo dọn đi: bấm Giữ chân → hiện các cách, mỗi cách ghi rõ được gì, mất gì
  function keepRow(box, t) {
    if (!DTC.Tenants.canKeep(t)) return;
    const K = DTC.CONFIG.happy.keep;
    const row = el('div', 'tcard-actions');
    row.appendChild(btn('pill btn on', keepOpen ? 'Giữ chân ▴' : 'Giữ chân ▾', () => { keepOpen = !keepOpen; lastKey = ''; }));
    box.appendChild(row);
    if (!keepOpen) return;
    const opts = el('div', 'tcard-keep');
    const add = (how, label, note) => {
      const ok = DTC.Tenants.keepCheck(t, how);
      const b = btn('pill btn', label, () => keep(how));
      b.disabled = !ok;
      opts.appendChild(b);
      opts.appendChild(el('p', 'tcard-why', note));
    };
    add('cut', 'Giảm ' + U.moneyShort(K.cut) + '/tháng, hứa ở ' + K.cutMonths + ' tháng',
      'Ở lại ngay, hài lòng +' + K.cutJoy + '. Giá còn ' + U.moneyShort(t.rent - K.cut) + '/tháng.');
    if (t.owedAmount > 0) add('debt', 'Xoá nợ ' + U.moneyShort(t.owedAmount) + ', hứa ở ' + K.debtMonths + ' tháng',
      'Bỏ luôn tiền đang nợ, ở lại ngay, hài lòng +' + K.debtJoy + '.');
    add('gift', 'Tặng quà ' + U.moneyShort(K.gift) + ', năn nỉ ở ' + K.giftMonths + ' tháng',
      t.happy < K.giftNeed ? 'Cần hài lòng từ ' + K.giftNeed + ': đang buồn quá, quà không đủ giữ.'
        : DTC.state.money < K.gift ? 'Không đủ tiền mua quà.' : 'Ở lại ngay, hài lòng +' + K.giftJoy + '. Giá giữ nguyên.');
    opts.appendChild(el('p', 'tcard-why', 'Đã hứa ở thì không báo đi nữa, trừ khi hài lòng tụt dưới 15.'));
    box.appendChild(opts);
  }

  function keep(how) {
    const t = DTC.Tenants.get(openId);
    if (!DTC.Tenants.keep(openId, how)) return;
    DTC.Sound.play('buy');
    DTC.People.say(openId, DTC.Lines.pick([t.id, t.type], 'giuChan') || DTC.Lines.pick([t.id, t.type], 'oLai'), 'vui');
    DTC.UI.toast(cap(t.call) + ' ở lại rồi!', 3000);
    keepOpen = false; lastKey = '';
  }

  function price(delta) {
    const t = DTC.Tenants.get(openId);
    if (!DTC.Tenants.changeRent(openId, delta)) return;
    DTC.Sound.play(delta < 0 ? 'coin' : 'angry');
    DTC.People.say(openId, DTC.Lines.pick([t.id, t.type], delta < 0 ? 'giamGia' : 'tangGia'), delta < 0 ? 'vui' : 'than');
    lastKey = '';
  }

  function sign(months) {
    const t = DTC.Tenants.get(openId), r = DTC.Contracts.ask(t, months);
    if (!r.text) return;
    DTC.People.say(openId, r.text, r.ok ? 'vui' : 'than');
    DTC.Sound.play(r.ok ? 'buy' : 'click');
    DTC.UI.toast(r.ok ? cap(t.call) + ' ký hợp đồng ' + months + ' tháng' : cap(t.call) + ' chưa chịu ký (cần hài lòng từ ' + DTC.CONFIG.contract.signHappy + ')');
    lastKey = '';
  }

  function evict() {
    if (!confirmEvict) { confirmEvict = true; confirmAt = performance.now(); lastKey = ''; return; }
    if (performance.now() - confirmAt < 400) return;   // bấm đúp: cú thứ hai không tính là "Chắc chưa?"
    const t = DTC.Tenants.get(openId);
    DTC.Tenants.evict(openId);
    DTC.Sound.play('angry');
    DTC.People.say(openId, 'Vậy hả… cuối tháng em dọn.', 'than');
    DTC.UI.toast(cap(t.call) + ' sẽ dọn đi cuối tháng này');
    confirmEvict = false; lastKey = '';
  }

  function move(roomId) {
    const t = DTC.Tenants.get(openId);
    const r = DTC.Neighbors.moveRoom(openId, roomId);
    DTC.People.say(openId, r.text, r.ok ? 'vui' : 'than');
    DTC.Sound.play(r.ok ? 'buy' : 'angry');
    DTC.UI.toast(r.ok ? cap(t.call) + ' chuyển sang ' + roomId : cap(t.call) + ' không chịu đổi phòng');
    moveOpen = false; lastKey = '';
  }

  function gossip() {
    const text = DTC.Neighbors.gossip();
    if (!text) return;
    DTC.Sound.play('coba');
    DTC.People.say('bac-sau', text, 'vui');
    lastKey = '';
  }

  function close() {
    openId = null;
    confirmEvict = false;
    moveOpen = false;
    keepOpen = false;
    $('tenant-card').hidden = true;
  }

  DTC.module('TenantCard', {
    init() {
      DTC.on('person:tap', ({ id }) => this.open(id));
      DTC.on('room:tap', close);
      DTC.on('scene:tap', close);
      DTC.on('tenant:out', ({ tenant }) => { if (tenant.id === openId) close(); });
    },

    open(id) {
      if (!DTC.Tenants.get(id)) return;
      DTC.Sound.play('click');
      openId = id;
      lastKey = '';
      confirmEvict = false;
      moveOpen = false;
      keepOpen = false;
      DTC.Scene.selected = null;
      $('tenant-card').hidden = false;
      this.frame();
    },

    frame() {
      if (!openId) return;
      const t = DTC.Tenants.get(openId);
      if (!t) return close();
      const key = [DTC.People.mood(openId), t.happy, t.rent, t.owedAmount, t.leavingAt, (t.revealed || []).length,
        DTC.People.lastLine(openId), DTC.People.isOut(openId), DTC.People.sleeping(openId), confirmEvict, moveOpen, keepOpen, Math.floor(DTC.state.money / 100000), t.room,
        DTC.Tenants.list().length, DTC.state.gossipM, DTC.state.time.m, t.registered, t.contractUntil, t.type, t.call, t.stage && t.stage.id, t.special && t.special.done, DTC.state.utility && DTC.state.utility.rate].join('|');
      if (key === lastKey || DTC.UI.pressing) return;   // đang bấm dở: chờ nhả tay rồi mới vẽ lại
      lastKey = key;
      render();
    },
  });
})();
