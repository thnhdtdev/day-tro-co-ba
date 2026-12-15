// Bảng Xe ở Nhà mình (logic js/systems/garage.js, hình js/gfx/xe-art.js). Nút "Xe" ở thanh dưới khi đang ở nhà, hoặc bấm vào xe
// trong sân / xe chở hàng đầu xóm. Mục: xe đang chạy (tiền xăng, Sang, biển, xe cũ giữ lại, tiền cho mượn), đổi xe máy, xe chở hàng,
// phụ kiện (khoá, mũ, dán / độ), cái giá của xe xịn. Bảng không dừng game (DTC.UI.live).
// Thông báo: người thuê thấy xe mới (xe:new), tăng giá khi đi xe xịn (tenant:price), độ pô ồn, người mượn trả / khất (xe:loan).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const G = () => DTC.Garage;
  const D = () => DTC.data.garage;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = v => U.moneyShort(v);

  function vehicleRow(kind, i, x, cur, check, cost, buy) {
    const r = el('div', 'up-row'), pic = el('div', 'up-pic hm-pic');
    pic.appendChild(DTC.UI.pixelImage(DTC.XeArt.icon(kind, i), 0.7));
    r.appendChild(pic);
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', x.name + (x.price ? ' · ' + k(x.price) : '')));
    if (x.note) mid.appendChild(el('div', 'rp-note', x.note));
    const tags = [];
    if (x.month) tags.push('xăng ' + k(x.month) + '/tháng'); else if (kind === 'moto') tags.push('không tính xăng');
    if (x.sang) tags.push('+' + x.sang + ' Sang');
    if (x.rush) tags.push('chạy đi lấy hàng được');
    if (x.disc) tags.push('giá nhập −' + Math.round(x.disc * 100) + '%');
    if (x.fancy) tags.push('xe xịn');
    mid.appendChild(el('div', 'rp-note next', tags.join(' · ')));
    r.appendChild(mid);
    if (i === cur) r.appendChild(el('span', 'rp-note pt-wait', kind === 'moto' ? 'Đang chạy' : 'Đang có'));
    else if (kind === 'cargo' && i < cur) r.appendChild(el('span', 'rp-note pt-wait', 'Có xe lớn hơn'));
    else {
      const c = check(i), back = cost(i);
      const b = btn('big-btn small', cur ? 'Đổi · ' + k(back) : 'Mua', () => {
        if (buy(i).ok) { DTC.Sound.play('party'); DTC.UI.toast('Xe mới về sân: ' + x.name.toLowerCase() + '!'); render(); }
      });
      b.disabled = !c.ok;
      if (!c.ok) { b.title = c.why; if (c.lock) mid.appendChild(el('div', 'rp-note sv-warn', c.why)); }
      r.appendChild(b);
    }
    return r;
  }

  // Chỗ đậu ô tô (Bước 7C): bãi đầu xóm 1 chiếc, biệt thự mái che 2, hầm siêu VIP 4
  function parkName() { const t = DTC.state.home.tier; return t >= 5 ? 'tầng hầm' : t >= 4 ? 'mái che trong vườn' : 'bãi đầu xóm'; }
  function carRow(i, x) {
    const r = el('div', 'up-row'), pic = el('div', 'up-pic hm-pic');
    pic.appendChild(DTC.UI.pixelImage(DTC.XeArt.icon('car', i), 0.7));
    r.appendChild(pic);
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', x.name + ' · ' + k(x.price)));
    if (x.note) mid.appendChild(el('div', 'rp-note', x.note));
    mid.appendChild(el('div', 'rp-note next', 'xăng ' + k(x.month) + '/tháng · +' + x.sang + ' Sang'));
    r.appendChild(mid);
    if (G().owns(i)) {
      r.appendChild(btn('big-btn small alt', 'Bán · ' + k(G().refund(D().car, i)), () => {
        const quit = G().cars.length === 1 && DTC.Helpers.hired('tai-xe');     // bán chiếc cuối: tài xế nghỉ
        if (!G().sellCar(i)) return;
        DTC.Sound.play('click');
        DTC.UI.toast('Bán ' + x.name.toLowerCase() + ' rồi.' + (quit ? ' Hết ô tô, anh Tài trả chìa khoá xin nghỉ.' : ''), quit ? 4500 : 2500);
        render();
      }));
      return r;
    }
    const c = G().carCheck(i), sw = c.ok ? c.swap : G().carSwap(i);
    if (!c.ok && !c.lock && !c.poor) { r.appendChild(el('span', 'rp-note pt-wait', c.why)); return r; }   // hết chỗ đậu / có xe tốt hơn
    const b = btn('big-btn small', sw ? 'Đổi · ' + k(G().carCost(i)) : 'Mua', () => {
      const res = G().buyCar(i);
      if (!res.ok) return;
      DTC.Sound.play('party');
      DTC.UI.toast(x.name + ' về đậu ở ' + parkName() + '!' + (res.swap ? ' (Bán lại ' + D().car[res.swap].name.toLowerCase() + '.)' : ''));
      render();
    });
    b.disabled = !c.ok;
    if (!c.ok) { b.title = c.why; if (c.lock) mid.appendChild(el('div', 'rp-note sv-warn', c.why)); }
    else if (sw) mid.appendChild(el('div', 'rp-note', 'Hết chỗ đậu: bán lại ' + D().car[sw].name.toLowerCase() + ' (' + k(G().refund(D().car, sw)) + ').'));
    r.appendChild(b);
    return r;
  }

  function render() {
    const card = $('xe-card'), X = DTC.state.home.xe, m = G().moto;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, 'Xe'));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    // xe đang chạy
    const lines = ['Đang chạy ' + m.name.toLowerCase() + (X.cargo ? ', có ' + G().cargo.name.toLowerCase() : '') + (X.car ? ', ' + X.cars.map(i => D().car[i].name.toLowerCase()).join(', ') + (G().parking ? ' gửi bãi đầu xóm' : DTC.Home.garage ? ' đậu ở ' + parkName() : ' anh Tài đậu xa') : '') + '. Xăng, bảo dưỡng ' + k(G().monthly) + '/tháng (trừ cuối tháng). Sang từ xe: ' + G().sang + '.'];
    if (X.plate) lines.push('Biển ' + X.plate.text + ' (' + X.plate.name.toLowerCase() + ', +' + X.plate.sang + ' Sang).');
    if (X.oldKept) lines.push('Xe số cũ phủ bạt sau hè làm kỷ niệm (+' + D().old.keepSang + ' Sang).');
    for (const l of X.loans) lines.push(l.call + ' còn nợ ' + k(l.rest != null ? l.rest : l.per * l.left) + (l.warned ? ' (khất hoài, chắc không trả)' : ', trả ' + k(l.per) + ' mỗi cuối tháng') + '.');
    card.appendChild(el('p', 'rp-note', lines.join(' ')));
    if (m.fancy) card.appendChild(el('p', 'rp-note sv-warn', 'Cái giá của xe xịn: tăng giá phòng thì người bị tăng giận thêm ' + D().fancy.raise + ' vui; thỉnh thoảng có người thuê hỏi mượn tiền. Bù lại Dân văn phòng, Người nước ngoài tin chủ trọ, mặc cả ít hơn.'));

    card.appendChild(el('div', 'tcard-h', 'Xe máy'));
    card.appendChild(el('p', 'rp-note', 'Đổi xe thì xe đang chạy bán lại ' + Math.round(D().resell * 100) + '% giá. Dán / độ và biển số đi theo xe cũ.'));
    D().moto.forEach((x, i) => { if (i === 0 && X.moto !== 0) return; card.appendChild(vehicleRow('moto', i, x, X.moto, i => G().motoCheck(i), i => G().motoCost(i), i => G().buyMoto(i))); });

    card.appendChild(el('div', 'tcard-h', 'Xe chở hàng cho tiệm'));
    D().cargo.forEach((x, i) => { if (i) card.appendChild(vehicleRow('cargo', i, x, X.cargo, i => G().cargoCheck(i), i => G().cargoCost(i), i => G().buyCargo(i))); });

    card.appendChild(el('div', 'tcard-h', 'Ô tô (' + X.cars.length + '/' + G().carSlots + ' chỗ đậu)'));
    const slots = G().carSlots;
    card.appendChild(el('p', 'rp-note', (DTC.Home.garage ? 'Đậu ở ' + parkName() + ', ' + slots + ' chỗ, khỏi gửi bãi.' : 'Hẻm nhỏ, ô tô không vào được: gửi bãi đầu xóm ' + k(D().park) + '/tháng, chỉ 1 chỗ (biệt thự có mái che 2 chiếc, siêu VIP hầm 4 chiếc; có tài xế thì khỏi gửi bãi).')
      + ' Hết chỗ mà mua xe mới thì bán lại xe rẻ nhất ' + Math.round(D().resell * 100) + '% giá. Có ô tô thì Cô Ba về được lái ra sân bay đón, người thuê ốm thì chở đi viện, cũng tính là xe xịn.'));
    D().car.forEach((x, i) => { if (i) card.appendChild(carRow(i, x)); });

    card.appendChild(el('div', 'tcard-h', 'Phụ kiện'));
    for (const [slot, A] of Object.entries(D().acc)) {
      const cur = X.acc[slot] || 0, r = el('div', 'rp-row'), mid = el('div', 'rp-mid');
      mid.appendChild(el('div', 'rp-name', A.name + ': ' + A.lv[cur].name));
      mid.appendChild(el('div', 'rp-note', A.note + ' Mỗi cấp +' + A.sang + ' Sang.'));
      r.appendChild(mid);
      const ups = el('div', 'pt-ups');
      for (let L = cur + 1; L < A.lv.length; L++) {
        const c = G().accCheck(slot, L);
        const b = btn('big-btn small' + (L > cur + 1 ? ' alt' : ''), A.lv[L].name + ' · ' + k(G().accCost(slot, L)), () => {
          const res = G().accBuy(slot, L);
          if (!res.ok) return;
          DTC.Sound.play('buy');
          DTC.UI.toast(res.noise ? 'Pô nổ giòn. Ông Tám đi ngang than: “Ồn quá con ơi!” (Thân xóm ' + A.noise + ')' : 'Có ' + A.lv[L].name.toLowerCase() + '!', res.noise ? 4500 : 2500);
          render();
        });
        b.disabled = !c.ok;
        if (!c.ok) b.title = c.why;
        ups.appendChild(b);
      }
      if (cur + 1 >= A.lv.length) ups.appendChild(el('span', 'rp-note', 'Tốt nhất rồi'));
      r.appendChild(ups);
      card.appendChild(r);
    }
    card.appendChild(el('p', 'rp-note', 'Mua xe mới có khi bốc được biển số đẹp. Ngập lịch sử thì xe số cũ hay chết máy.'));
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }
  function open() {
    if (DTC.PetPanel) DTC.PetPanel.close();
    if (DTC.HomePanel) DTC.HomePanel.closeAll();
    render(); $('xe').hidden = false;
  }
  function close() { $('xe').hidden = true; }

  // câu người thuê nói (lấy một người đang ở)
  function tenantSay(lines) {
    const L = DTC.Tenants.list().filter(t => t.leavingAt == null);
    if (!L.length) return;
    const t = U.pick(L);
    DTC.UI.toast(t.call + ': “' + U.pick(lines) + '”', 4500);
  }

  DTC.module('XePanel', {
    init() {
      $('btn-xe').addEventListener('click', () => { DTC.Sound.play('click'); if ($('xe').hidden) open(); else close(); });
      $('xe').addEventListener('click', e => { if (e.target.id === 'xe') close(); });
      DTC.UI.live('xe', render, ['day:start', 'money:change', 'xe:change', 'shop:open']);
      DTC.on('xe:tap', () => { DTC.Sound.play('click'); open(); });
      DTC.on('xe:new', ({ moto }) => { if (moto.price) setTimeout(() => tenantSay(D().newBike), 1500); });
      DTC.on('xe:car', ({ more }) => { if (!more) setTimeout(() => tenantSay(D().carNews), 1500); });
      DTC.on('tenant:price', ({ tenant, delta }) => { if (delta > 0 && G().fancy) DTC.UI.toast(tenant.call + ': “' + U.pick(G().hasCar ? D().carRaise : D().fancyRaise) + '” (giận thêm vì chủ đi xe xịn)', 4500); });
      DTC.on('xe:loan', ({ loan, kind }) => {
        if (kind === 'done') DTC.UI.toast(loan.call + ' trả đủ tiền mượn rồi. “Cảm ơn chủ trọ nhiều nha!”', 4000);
        else if (kind === 'bad') DTC.UI.toast(loan.call + ' xin khất tiền mượn: “Tháng này em kẹt quá…” Chắc khó đòi rồi.', 4500);
        else if (kind === 'gone') DTC.UI.toast(loan.call + ' dọn đi rồi, tiền mượn coi như mất.', 4500);
      });
      DTC.on('place:change', close);
      window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || DTC.UI.modalOpen || DTC.UI.typing(e)) return;
        if (!$('xe').hidden) close();
      });
    },
    open,
    close,
  });
})();
