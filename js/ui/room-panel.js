// Bảng phòng: bấm vào một phòng. Người ở, độ bền, giá hợp lý, sự cố (hư vặt, trần dột) và nâng cấp từng phòng.
// Bảng nâng cấp chung (wifi, camera...) ở js/ui/shared-panel.js. Logic ở js/systems/upkeep.js.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util, UP = DTC.data.upgrades, CD = DTC.CONFIG.durability;
  let openId = null, sure = null;   // sure: nút gộp / tách đang chờ bấm lần hai cho chắc

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function row(name, note, button) {
    const r = el('div', 'rp-row');
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', name));
    if (note) mid.appendChild(el('div', 'rp-note', note));
    r.appendChild(mid);
    if (button) r.appendChild(button);
    return r;
  }

  function render() {
    const box = $('room-panel'), r = DTC.House.get(openId), lay = DTC.House.layout(openId);
    if (!r) return close();
    const t = r.tenant && DTC.Tenants.get(r.tenant), money = DTC.state.money;
    box.innerHTML = '';
    box.appendChild(btn('tcard-x', '✕', close));

    const head = el('div', 'rp-head');
    head.appendChild(el('h3', null, DTC.Apts.get(r.id) ? 'Căn hộ ' + DTC.Apts.short(r.id).slice(1) : 'Phòng ' + r.id.slice(1)));
    if (t) head.appendChild(btn('pill btn', cap(t.call) + ' ›', () => { close(); DTC.TenantCard.open(t.id); }));
    else head.appendChild(el('span', 'rp-note', 'Đang trống'));
    box.appendChild(head);
    if (lay.note) box.appendChild(el('p', 'rp-note', lay.note));
    if (DTC.Ads.promoOn(r.id)) box.appendChild(el('p', 'rp-note next', 'Đang giảm giá tháng đầu −' + Math.round(DTC.data.ads.promo.cut * 100) + '% (Nhóm review → Tìm khách).'));

    // Độ bền
    const db = el('div', 'tcard-happy');
    db.appendChild(el('span', null, 'Độ bền'));
    const bar = el('span', 'bar'), fill = el('span', r.durability >= 65 ? 'good' : r.durability < CD.brokenBelow ? 'bad' : '');
    fill.style.width = r.durability + '%';
    bar.appendChild(fill); db.appendChild(bar);
    db.appendChild(el('span', null, r.durability + '/100'));
    box.appendChild(db);
    const state = r.durability < CD.unrentableBelow ? 'Tồi tàn: không cho thuê được.' : r.durability < CD.brokenBelow ? 'Xuống cấp: hay hư vặt, giá hợp lý bị trừ ' + U.moneyShort(DTC.CONFIG.rent.brokenCut) + '.' : '';
    if (state) box.appendChild(el('p', 'tcard-leave', state));
    box.appendChild(el('p', 'rp-note', 'Giá hợp lý ' + U.money(DTC.House.fairPrice(r.id)) + (t ? ' · đang thuê ' + U.money(t.rent) : '')));
    aptSection(box, r);

    // Sự cố
    box.appendChild(el('div', 'tcard-h', 'Sự cố'));
    const buy = (cost, fn, label) => { const b = btn('big-btn small', label || 'Sửa ' + U.moneyShort(cost), fn); b.disabled = money < cost; return b; };
    if (r.leak) box.appendChild(row('Trần dột', 'Người ở −4 hài lòng mỗi tháng', buy(UP.leakFix, () => act(DTC.Upkeep.fixLeak(r.id), 'Đã sửa trần dột ' + r.id))));
    for (const id of r.broken) {
      const k = UP.breakdowns.find(b => b.id === id);
      box.appendChild(row(k.name, 'Chưa sửa: −' + CD.brokenGrief + ' hài lòng cuối tháng', buy(DTC.Upkeep.breakCost(k), () => act(DTC.Upkeep.fixBreak(r.id, id), 'Đã sửa ' + k.name.toLowerCase()))));
    }
    if (!r.leak && !r.broken.length) box.appendChild(el('p', 'rp-note', 'Không có gì hư.'));

    // Sửa chữa (làm lại được)
    for (const x of UP.repairs) {
      const r2 = el('div', 'up-row'), pic = el('div', 'up-pic');
      pic.appendChild(DTC.UI.pixelImage(DTC.Art.icon(x.id), 0.55));
      r2.appendChild(pic);
      const mid = el('div', 'rp-mid');
      mid.appendChild(el('div', 'rp-name', x.name));
      mid.appendChild(el('div', 'rp-note', x.effect + (r.durability >= x.setDur ? ' (đang ' + r.durability + ', chưa cần)' : '')));
      r2.appendChild(mid);
      const price = DTC.Upkeep.repairPrice(x);                    // có thợ sửa (người làm dãy trọ): rẻ hơn
      const b = buy(price, () => act(DTC.Upkeep.repair(r.id, x.id), x.name + ' ' + r.id), 'Sửa ' + U.moneyShort(price));
      if (r.durability >= x.setDur) b.disabled = true;
      r2.appendChild(b);
      box.appendChild(r2);
    }

    setSection(box, r, t);

    // Nâng cấp theo cấp
    box.appendChild(el('div', 'tcard-h', 'Nâng cấp phòng'));
    for (const line of UP.room) {
      const lv = DTC.Upkeep.level(r.id, line.id);
      const lover = t && (DTC.Tenants.typeOf(t).loves || []).includes(line.id) ? cap(t.call) : null;
      box.appendChild(DTC.UpgradeRow.make(line, lv, () => {
        const nx = line.levels[lv];
        act(DTC.Upkeep.upRoom(r.id, line.id), nx.name + ' cho ' + r.id, true);
      }, { lover }));
    }
  }

  // Bộ nội thất (Chương 3 Bước 6, js/systems/furnish.js): mỗi phòng / căn hộ một bộ. Bấm hai lần cho chắc.
  function setSection(box, r, t) {
    const F = DTC.Furnish, FD = DTC.data.furnish;
    if (!F.on) return;
    box.appendChild(el('div', 'tcard-h', 'Bộ nội thất'));
    const cur = F.of(r.id), apt = DTC.Apts.isApt(r.id);
    box.appendChild(el('p', 'rp-note', (cur ? 'Đang có bộ ' + cur.name + '. ' : 'Chưa có bộ nào. ')
      + 'Người xem hợp gu chịu giá +' + Math.round((FD.viewerMul - 1) * 100) + '%, người ở hợp gu +' + FD.happy + ' mỗi tháng.'
      + (cur ? ' Đổi bộ thì bộ cũ bán ve chai ' + U.moneyShort(F.refundOf(r.id)) + '.' : '') + (apt ? ' Căn hộ: giá ×' + String(FD.aptMul).replace('.', ',') + '.' : '')));
    if (cur && cur.id === 'gaming') box.appendChild(el('p', 'rp-note', 'Gaming: streamer +1 nữa nếu có wifi mesh cả dãy. Hưu trí ở sát vách thì than đèn chớp (−' + FD.gamingOld + ').'));
    const wrap = el('div', 'rp-set');
    for (const x of FD.sets) {
      const on = cur && cur.id === x.id, k = 'bo' + x.id, price = F.priceOf(r.id, x.id), why = F.whyNot(r.id, x.id);
      const love = t && x.likes.includes(t.type) ? ' ♥ ' + cap(t.call) + ' mê' : '';
      const b = btn('pill btn' + (on ? ' on' : ''), '', () => {
        if (on) return;
        if (sure !== k) { sure = k; render(); return; }
        sure = null;
        act(F.buy(r.id, x.id), 'Đã kê bộ ' + x.name.toLowerCase() + ' cho ' + DTC.Apts.short(r.id), true);
      });
      const pic = DTC.UI.pixelImage(DTC.FurnishArt.preview(x.id), 0.42);
      pic.style.display = 'block';
      b.appendChild(pic);
      b.appendChild(document.createTextNode((on ? '✓ ' : '') + (sure === k ? 'Chắc chưa? ' : '') + x.name + (on ? '' : ' · ' + U.moneyShort(price)) + love));
      b.appendChild(el('small', null, 'Hút: ' + F.likeNames(x).toLowerCase()));
      b.title = x.note;
      if (!on && why && why !== 'dangCo') b.disabled = true;
      wrap.appendChild(b);
    }
    box.appendChild(wrap);
  }

  // Căn hộ mini (Chương 3, js/systems/apartments.js): gộp với phòng kề bên / tách lại. Bấm hai lần cho chắc.
  function aptSection(box, r) {
    const A = DTC.Apts, AD = DTC.data.apts, x = A.get(r.id);
    if (!A.on || (!x && !A.partners(r.id).length)) return;
    box.appendChild(el('div', 'tcard-h', 'Căn hộ mini'));
    if (x && x.stage === 'build') { box.appendChild(el('p', 'rp-note', 'Đang đục tường gộp ' + x.a + ' + ' + x.b + '. Xong đầu tháng sau, phòng sát bên than ồn.')); return; }
    if (x && x.stage === 'split') { box.appendChild(el('p', 'rp-note', 'Đang xây lại vách. Đầu tháng sau có lại ' + x.a + ' và ' + x.b + '.')); return; }
    if (x) {
      const miss = AD.needs.filter(n => DTC.Upkeep.level(r.id, n.line) < n.lv).map(n => UP.room.find(l => l.id === n.line).name.toLowerCase());
      box.appendChild(el('p', 'rp-note', 'Người ở: rộng rãi +' + AD.roomy + ', hàng xóm tác động một nửa. '
        + (miss.length ? 'Còn thiếu: ' + miss.join(', ') + ' (−' + AD.needGrief + ' mỗi món).' : 'Đủ máy lạnh, nước nóng.') + (x.cut ? ' Đang giảm 10%.' : '')));
      const why = A.whyNotSplit(r.id), k = 'tach' + r.id;
      const b = btn('big-btn small', sure === k ? 'Chắc chưa? Tách ' + U.moneyShort(AD.splitCost) : 'Tách lại hai phòng (' + U.moneyShort(AD.splitCost) + ')', () => {
        if (sure !== k) { sure = k; render(); return; }
        sure = null;
        act(A.split(r.id), 'Bắt đầu tách ' + A.label(r.id) + ', xong đầu tháng sau');
      });
      b.disabled = !!why;
      box.appendChild(row('Tách căn hộ', why === 'coNguoi' ? 'Đang có người ở: đợi trống mới tách được.' : '1 tháng thi công, phòng B lại cho thuê riêng.', b));
      return;
    }
    for (const o of A.partners(r.id)) {
      const why = A.whyNotMerge(r.id, o), k = 'gop' + o;
      const pair = [r.id, o].sort((p, q) => DTC.data.house.rooms.findIndex(z => z.id === p) - DTC.data.house.rooms.findIndex(z => z.id === q));
      const b = btn('big-btn small', sure === k ? 'Chắc chưa? ' + U.moneyShort(AD.cost) : 'Gộp ' + U.moneyShort(AD.cost), () => {
        if (sure !== k) { sure = k; render(); return; }
        sure = null;
        const ok = A.merge(r.id, o);
        if (ok) { openId = pair[0]; DTC.Scene.selected = pair[0]; }
        act(ok, 'Bắt đầu gộp ' + pair.join(' + ') + ' thành căn hộ', true);
      });
      b.disabled = !!why;
      const note = { max: 'Tối đa ' + AD.max + ' căn hộ.', coNguoi: 'Hai phòng phải cùng trống.', kiot: 'P1 đang là ki-ốt.', tien: 'Chưa đủ tiền.' }[why]
        || 'Thành ' + pair[0] + '–' + pair[1].slice(1) + ': giá ~' + U.moneyShort(DTC.House.fairPrice(r.id) * 2 * AD.priceMul) + ', khách gia đình / văn phòng / nước ngoài / cặp đôi. 1 tháng thi công.';
      box.appendChild(row('Gộp với ' + o, note, b));
    }
  }

  function act(ok, msg, upgrade) {
    if (!ok) return;
    DTC.Sound.play(upgrade ? 'buy' : 'coin');
    DTC.UI.toast(msg);
    render();
  }

  function open(id) {
    openId = id; sure = null;
    DTC.Scene.selected = id;
    $('room-panel').hidden = false;
    render();
  }
  function close() {
    openId = null;
    $('room-panel').hidden = true;
    DTC.Scene.selected = null;
  }

  DTC.module('RoomPanel', {
    init() {
      DTC.on('room:tap', ({ id }) => { DTC.Sound.play('click'); open(id); });
      DTC.on('scene:tap', () => { if (openId) close(); });
      // Căn hộ mini (Chương 3)
      const at = () => (DTC.Props && DTC.Props.sim ? ' (' + DTC.Props.short(DTC.Props.sim) + ')' : '');   // Chương 4: dãy vắng chủ
      DTC.on('apt:ready', ({ apt }) => DTC.UI.toast(DTC.Apts.label(apt.a) + at() + ' làm xong! Dán giấy cho thuê, chờ khách gia đình / văn phòng / nước ngoài.', 5000));
      DTC.on('apt:splitDone', ({ a, b }) => DTC.UI.toast('Tách xong' + at() + ': ' + a + ' và ' + b + ' lại là hai phòng.', 4000));
      DTC.on('apt:visaLeave', ({ tenant }) => DTC.UI.toast(cap(tenant.call) + at() + ' không kịp gia hạn visa, cuối tháng này phải về nước.', 6000));
      // Hư vặt: người ở báo; người biết sửa đồ tự sửa
      DTC.on('room:break', ({ room, kind, tenant }) => {
        DTC.People.say(tenant.id, kind.say, 'than');
        DTC.UI.toast(room + ': ' + kind.name.toLowerCase() + '. Bấm vào phòng để sửa.');
      });
      DTC.on('room:fix', ({ room, kind, by }) => {
        if (!by) return;
        DTC.People.say(by.id, by.room === room ? 'Để em tự sửa cho.' : 'Để em sửa giúp cho!', 'vui');
        DTC.UI.toast(cap(by.call) + ' tự sửa ' + kind.name.toLowerCase() + ' ở ' + room + ', khỏi tốn tiền');
      });
    },
    open,
    frame() {
      if (!openId || $('room-panel').hidden) return;
      const r = DTC.House.get(openId);
      if (!r) { close(); return; }                 // phòng vừa thành ki-ốt (rời state.rooms): đóng bảng
      const x = DTC.Apts.get(openId), k = DTC.state.money + '|' + r.broken.join() + '|' + (x ? x.stage : '') + '|' + !!r.tenant + '|' + (r.set || '');
      if (k !== this.k && !DTC.UI.pressing) { this.k = k; render(); }   // đang bấm dở thì chờ nhả tay
    },
  });
})();
