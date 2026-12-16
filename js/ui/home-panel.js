// Giao diện Nhà mình (KICH-BAN-NHA.md Bước 0). Logic ở js/systems/home.js, cảnh ở js/gfx/home-scene.js.
//   Nút "Nhà mình" ở thanh dưới → chuyển cảnh (tối dần rồi sáng lại) sang xóm Hoa Sứ. Ở nhà: thanh dưới đổi thành
//     "Về dãy trọ" (chấm đỏ = người chờ xem phòng + khách chờ tính tiền) và "Mua sắm". #stage có class at-home để CSS ẩn / hiện.
//   Lần đầu về: bà Chín qua chào (Home.meet). Lên hạng nhà: Cô Ba gọi.
//   Bấm một món trong cảnh → thẻ món #home-item (các cấp, giá, tiền mỗi tháng, tác dụng, +Sang, nút Mua).
//   Nút Mua sắm ở thanh dưới mở ngăn kéo Sắm đồ (js/ui/home-build.js); bảng đầy đủ #home-shop mở từ nút "Nhà & hạng" trong đó hoặc bấm mái nhà:
//     tiền, tiền mỗi tháng, hạng + thanh Sang, Thân xóm; tab theo khu; lọc "Mua được ngay" / "Lên hạng nhanh".
//   Bước 3: mục Nhà trong Mua sắm (cấp nhà, sửa nhà, đang thi công; bấm mái nhà cũng mở), chọn màu sơn ở thẻ Sơn nhà,
//     thông báo sang tên / xong sửa nhà / Tết cúng ông bà.
//   Trong nhà (4 phòng, js/gfx/inside-scene.js): nút Vào nhà / Ra sân đổi giữa 'home' và 'trong' (#stage.inside), nút Bố trí bật kéo đồ.
//   Bước 5: xây nhà phố (nút Xây hoặc Vay chị Hằng phần thiếu), đang xây thì không vào nhà được, nút Lên lầu / Xuống (#stage.multi khi nhà nhiều tầng).
//   Bảng không dừng game (DTC.UI.live). Cuối tháng, ván mới, tải ván: tự về dãy trọ.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const D = () => DTC.data.home;
  const H = () => DTC.Home;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  let itemId = null, tab = 'all', filter = 'all', busy = false, enterFloor = 1;

  // ---------- Chuyển cảnh ----------
  const atHome = () => DTC.Render.where === 'home' || DTC.Render.where === 'trong';
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    if (place !== 'day' && DTC.Tutorial && DTC.Tutorial.active) { DTC.UI.toast('Làm xong hướng dẫn tháng đầu rồi hãy về nhà nha.'); return; }
    if (place === 'trong' && H().rebuilding) { DTC.UI.toast(D().pho.stay, 3500); return; }
    const swap = () => {
      DTC.UI.closePanels();
      closeItem();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-home', place !== 'day');
      $('stage').classList.toggle('inside', place === 'trong');
      arrange(false);
      if (place === 'trong' && enterFloor > 1 && DTC.InsideScene.floors.length >= enterFloor) DTC.InsideScene.setFloor(enterFloor);
      enterFloor = 1;
      floorBtn();
      if (place !== 'day') arrive();
    };
    if (quick) { swap(); return; }
    busy = true;
    const f = $('place-fade');
    f.hidden = false;
    requestAnimationFrame(() => f.classList.add('on'));
    setTimeout(() => {
      swap();
      f.classList.remove('on');
      setTimeout(() => { f.hidden = true; busy = false; }, 260);
    }, 260);
  }
  // Bố trí đồ trong nhà (js/gfx/inside-scene.js): bật thì kéo món đổi chỗ, nút đổi thành "Xong"
  function arrange(on) {
    if (!DTC.InsideScene) return;
    DTC.InsideScene.arrange = !!on;
    const b = $('btn-arrange');
    b.classList.toggle('on', !!on);
    b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
    if (on) { closeItem(); closeShop(); DTC.UI.toast(DTC.data.inside.hint, 4000); }
  }
  // Nút Lên lầu / Xuống: chỉ hiện khi nhà nhiều tầng. Thứ tự: trệt → lầu → … → (hầm) → trệt. Có thang máy (Bước 7B): nút Thang máy, chọn tầng.
  function nextFloor() {
    const IS = DTC.InsideScene, ns = IS.floors.map(f => f.n), top = Math.max(...ns), cur = IS.floor;
    if (cur >= 1 && cur < top) return cur + 1;
    if (cur === top && ns.includes(0)) return 0;
    return 1;
  }
  function floorBtn() {
    const IS = DTC.InsideScene;
    if (!IS) return;
    const multi = IS.floors.length > 1;
    $('stage').classList.toggle('multi', multi);
    if (!multi) return;
    const nx = nextFloor(), cur = IS.floor;
    $('btn-floor').querySelector('.nav-label').textContent = H().lift ? D().vip.lift : nx === 0 ? 'Xuống hầm' : cur === 0 ? 'Lên trệt' : nx > cur ? 'Lên lầu' : IS.floors.length > 2 ? 'Xuống trệt' : 'Xuống';
  }
  // Hộp chọn tầng của thang máy (không dừng game): nút từng tầng, tầng đang đứng tô sáng
  function liftPop() {
    const IS = DTC.InsideScene;
    let el = $('lift-pop');
    if (el && !el.hidden) { liftClose(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'lift-pop'; el.className = 'lift-pop'; $('stage').appendChild(el); }
    el.innerHTML = '';
    const head = document.createElement('div'); head.className = 'lift-head'; head.textContent = D().vip.lift; el.appendChild(head);
    for (const f of IS.floors.slice().sort((a, b) => b.n - a.n)) {
      const b = document.createElement('button');
      b.className = 'lift-btn' + (f.n === IS.floor ? ' on' : '');
      b.textContent = (f.n === 0 ? 'H' : f.n === 1 ? 'T' : f.n - 1) + ' · ' + f.name;
      b.addEventListener('click', e => { e.stopPropagation(); DTC.Sound.play('click'); liftClose(); if (f.n !== IS.floor) IS.setFloor(f.n); });
      el.appendChild(b);
    }
    el.hidden = false;
  }
  function liftClose() { const el = $('lift-pop'); if (el) el.hidden = true; }
  function arrive() {
    const h = DTC.state.home;
    if (h.met) return;
    const d = D().hello;
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('baChin'), 'vui'),
      title: d.title,
      text: d.text,
      buttons: [
        { label: d.yes, onClick: () => { H().meet(true); DTC.Sound.play('party'); DTC.UI.toast(d.yesToast, 4500); } },
        { label: d.no, kind: 'alt', onClick: () => H().meet(false) },
      ],
    });
  }

  // ---------- Một dòng món (dùng ở thẻ món và bảng Mua sắm) ----------
  function costText(id, L) {
    const x = H().slot(id), it = x.lv[L], back = H().refund(id);
    return U.moneyShort(it.price) + (back ? ' (bán đồ cũ được ' + U.moneyShort(back) + ')' : '');
  }
  function buyBtn(id, L, label) {
    const c = H().check(id, L);
    const b = btn('big-btn small', c.ok ? (label || 'Mua') + ' ' + U.moneyShort(H().cost(id, L)) : c.lock ? 'Khoá' : (label || 'Mua') + ' ' + U.moneyShort(H().cost(id, L)), () => buy(id, L));
    b.disabled = !c.ok;
    if (!c.ok) b.title = c.why;
    return b;
  }
  function buy(id, L) {
    const x = H().slot(id), r = H().buy(id, L);
    if (!r.ok) { DTC.UI.toast(r.why); return; }
    DTC.Sound.play('buy');
    DTC.UI.toast('Nhà mình có ' + x.lv[L].name.toLowerCase() + '!');
    if (itemId) renderItem();
    if (!$('home-shop').hidden) renderShop();
  }
  const pic = (id, L, k) => { const p = el('div', 'up-pic hm-pic'); p.appendChild(DTC.UI.pixelImage(DTC.HomeArt.preview(id, L), k || 0.5)); return p; };

  // ---------- Thẻ món ----------
  function renderItem() {
    const box = $('home-item'), x = H().slot(itemId);
    if (!x) return closeItem();
    const cur = H().level(itemId);
    box.innerHTML = '';
    box.appendChild(btn('tcard-x', '✕', closeItem));
    const head = el('div', 'rp-head');
    head.appendChild(el('h3', null, x.name));
    head.appendChild(el('span', 'rp-note', D().rooms.find(r => r.id === x.room).name));
    box.appendChild(head);
    const now = el('div', 'up-row hm-now');
    now.appendChild(pic(itemId, cur, 0.6));
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', 'Đang dùng: ' + x.lv[cur].name));
    const it = x.lv[cur];
    mid.appendChild(el('div', 'rp-note', (it.monthly ? 'Tốn ' + U.moneyShort(it.monthly) + '/tháng. ' : '') + (it.fx || '') + ' Sang ' + x.w * cur + '.'));
    now.appendChild(mid);
    box.appendChild(now);
    if (itemId === 'mt-son' && cur >= 2) box.appendChild(paintPicker());
    if (H().inYard(x)) box.appendChild(el('div', 'rp-note', 'Sân: đã dùng ' + H().yardUsed + '/' + H().yardCap + ' chỗ (cây, rau, hoa, mai, hồ cá, chỗ ngồi, chuồng gà).'
      + (x.care ? ' Món vườn tốn ' + U.moneyShort(D().yard.care) + '/tháng tiền chăm (nước, phân).' : '')));
    if (itemId === 'v-rau' || itemId === 'v-ga') produceBox(box, itemId === 'v-rau' ? 'raunha' : 'trungta');
    if (x.spot && cur >= 1) {                                              // dẹp bỏ món vườn: bấm hai lần cho chắc
      const back = H().refund(itemId), id = itemId;
      const b = btn('big-btn small alt hm-remove', 'Dẹp bỏ' + (back ? ' (bán ve chai ' + U.moneyShort(back) + ')' : ''), () => {
        if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Bấm lần nữa để dẹp ' + x.lv[cur].name.toLowerCase(); return; }
        if (H().removeSpot(id)) { DTC.Sound.play('click'); DTC.UI.toast('Đã dẹp ' + x.lv[cur].name.toLowerCase() + '. Sân trống thêm một chỗ.'); renderItem(); }
      });
      box.appendChild(b);
    }
    if (cur + 1 < x.lv.length) box.appendChild(el('div', 'tcard-h', 'Nâng lên'));
    for (let L = cur + 1; L < x.lv.length; L++) box.appendChild(levelRow(itemId, L));
    if (cur + 1 >= x.lv.length) box.appendChild(el('p', 'rp-note', 'Món này đã tốt nhất rồi.'));
  }
  // Rau / trứng nhà trồng: lên kệ tiệm tạp hoá, chưa mở tiệm thì để trong giỏ, biếu người thuê
  function produceBox(box, id) {
    const n = H().produce[id], it = DTC.Shop.item(id);
    if (!n) return;
    if (DTC.Shop.opened) { box.appendChild(el('div', 'rp-note next', 'Mỗi sáng ' + n + ' ' + it.unit + ' ' + it.name.toLowerCase() + ' lên kệ tiệm tạp hoá (đang có ' + DTC.Shop.stock(id) + ' ' + it.unit + ').')); return; }
    const b = DTC.state.home.yard.basket[id] || 0;
    box.appendChild(el('div', 'rp-note next', 'Chưa mở tiệm tạp hoá: ' + it.name.toLowerCase() + ' để trong giỏ (đang có ' + b + '/' + n * D().yard.basketDays + ' ' + it.unit + '). Mở tiệm thì tự lên kệ bán.'));
    if (H().basketN) box.appendChild(btn('big-btn small alt', 'Biếu cả dãy trọ giỏ rau trứng', () => { if (H().giveBasket()) { DTC.Sound.play('buy'); renderItem(); } }));
  }
  // Chọn màu nhà (Sơn nhà cấp 2 trở lên)
  function paintPicker() {
    const wrap = el('div', 'hm-paint'), P = D().paint, cur = DTC.state.home.color, cost = H().paintCost;
    wrap.appendChild(el('div', 'tcard-h', 'Màu nhà' + (cost ? ' (đổi màu ' + U.moneyShort(cost) + ')' : ' (chọn lần đầu miễn phí)')));
    const row = el('div', 'hm-swatches');
    for (const c of P.colors) {
      const b = btn('hm-swatch' + (cur === c.id || (!cur && c.id === P.colors[0].id) ? ' on' : ''), '', () => {
        if (!H().setPaint(c.id)) { if (cur !== c.id) DTC.UI.toast('Còn thiếu ' + U.money(cost - DTC.state.money)); return; }
        DTC.Sound.play('buy'); DTC.UI.toast('Sơn lại nhà màu ' + c.name.toLowerCase() + '!'); renderItem();
      });
      b.style.background = c.c; b.title = c.name;
      row.appendChild(b);
    }
    wrap.appendChild(row);
    return wrap;
  }
  function levelRow(id, L) {
    const x = H().slot(id), it = x.lv[L], cur = H().level(id), c = H().check(id, L);
    const r = el('div', 'up-row' + (c.lock ? ' hm-lock' : ''));
    r.appendChild(pic(id, L));
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', it.name));
    const bits = ['Giá ' + costText(id, L), '+' + x.w * (L - cur) + ' Sang'];
    if (it.monthly) bits.push('tốn ' + U.moneyShort(it.monthly) + '/tháng');
    mid.appendChild(el('div', 'rp-note', bits.join(' · ')));
    if (it.fx) mid.appendChild(el('div', 'rp-note next', it.fx));
    if (!c.ok && (c.lock || c.poor)) mid.appendChild(el('div', 'rp-note sv-warn', c.why));
    r.appendChild(mid);
    r.appendChild(buyBtn(id, L));
    return r;
  }
  function openItem(id) {
    if (DTC.PetPanel) DTC.PetPanel.close(); if (DTC.XePanel) DTC.XePanel.close();
    itemId = id;
    DTC.HomeScene.selected = id;
    $('home-shop').hidden = true;
    $('home-item').hidden = false;
    renderItem();
  }
  function closeItem() {
    itemId = null;
    if (DTC.HomeScene) DTC.HomeScene.selected = null;
    $('home-item').hidden = true;
  }

  // ---------- Bảng Mua sắm ----------
  function summary(card) {
    const r = H().rank, nx = H().nextRank, sang = H().sang;
    const box = el('div', 'hm-sum');
    const top = el('div', 'hm-sum-row');
    top.appendChild(el('span', 'hm-rank', 'Hạng nhà: ' + r.name));
    top.appendChild(el('span', 'rp-note', 'Sang ' + sang + (nx ? ' / ' + nx.min + ' lên ' + nx.name : ' · hạng cao nhất')));
    box.appendChild(top);
    const bar = el('div', 'tcard-happy'), b = el('span', 'bar'), f = el('span', 'good');
    f.style.width = (nx ? 100 * (sang - r.min) / (nx.min - r.min) : 100) + '%';
    b.appendChild(f); bar.appendChild(b);
    box.appendChild(bar);
    box.appendChild(el('div', 'rp-note', D().tiers[DTC.state.home.tier].name + ' · Tiền: ' + U.money(DTC.state.money)
      + ' · Đồ trong nhà, thú cưng tốn ' + U.moneyShort(H().monthly) + '/tháng (trừ cuối tháng)'));
    if (DTC.HomeStory.titles.length) box.appendChild(el('div', 'rp-note', 'Danh hiệu: ' + DTC.HomeStory.titles.join(', ')));   // Bước 6
    const ach = el('button', 'hm-ach', '🏆 Thành tựu nhà mình ' + DTC.Achieve.view('nha').filter(v => v.got).length + '/' + DTC.Achieve.view('nha').length + ' ›');   // Bước 8C
    ach.type = 'button';
    ach.addEventListener('click', () => { DTC.Sound.play('click'); DTC.UI.closePanels(); DTC.Manage.open('thanhtuu'); });
    box.appendChild(ach);
    box.appendChild(houseRow());
    // Thân xóm: mở được gì
    const xm = el('div', 'hm-xom');
    xm.appendChild(el('span', 'rp-name', 'Thân xóm ' + H().xom));
    for (const p of H().perks) xm.appendChild(el('span', 'hm-perk' + (p.on ? ' on' : ''), (p.on ? '✓ ' : p.at + ': ') + p.name));
    box.appendChild(xm);
    box.appendChild(el('div', 'rp-note', D().xomHow));
    card.appendChild(box);
  }
  // Cấp nhà: đang ở đâu, sửa / xây cấp sau
  function houseRow() {
    const h = DTC.state.home, T = D().tiers, nx = h.tier + 1, r = el('div', 'up-row hm-house');
    const mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', 'Nhà: ' + T[h.tier].name + (h.owned ? '' : ' (còn đứng tên Cô Ba)')));
    if (h.build) {
      const left = h.build.doneM - DTC.state.time.m;
      mid.appendChild(el('div', 'rp-note next', 'Đang thi công: ' + T[h.build.to].name.toLowerCase() + '. Xong đầu ' + (left <= 1 ? 'tháng sau' : left + ' tháng nữa') + '.'));
      r.appendChild(mid);
      return r;
    }
    if (!T[nx]) { mid.appendChild(el('div', 'rp-note', 'Nhà đẹp nhất rồi.')); r.appendChild(mid); return r; }
    const c = H().buildCheck(nx);
    mid.appendChild(el('div', 'rp-note', 'Kế tiếp: ' + T[nx].name + ' · ' + (T[nx].lot ? 'lô đất ' + U.moneyShort(T[nx].lot) + ' + xây ' : '') + U.moneyShort(T[nx].price) + ' · ' + T[nx].months + ' tháng · +' + (T[nx].sang - T[h.tier].sang) + ' Sang'));
    mid.appendChild(el('div', 'rp-note next', T[nx].note));
    const lotFirst = T[nx].lot && H().lotState !== 'own';                // biệt thự: mua lô đất bên cạnh trước (Bước 7A)
    if (!c.ok && c.lock && !lotFirst) mid.appendChild(el('div', 'rp-note sv-warn', c.why));
    r.appendChild(mid);
    if (lotFirst) { r.appendChild(lotRow(nx)); return r; }
    if (T[nx].ready) {
      const act = el('div', 'hm-act');
      const b = btn('big-btn small', (nx === 1 ? 'Sửa nhà ' : 'Xây ') + U.moneyShort(T[nx].price), () => startBuild(nx, false));
      b.disabled = !c.ok; if (!c.ok) b.title = c.why;
      act.appendChild(b);
      if (H().canLoan(nx) && !c.lock && !c.ok) {                     // thiếu tiền: vay chị Hằng phần còn lại
        const cl = H().buildCheck(nx, true);
        const v = btn('big-btn small alt', 'Vay chị Hằng', () => loanAsk(nx));
        v.disabled = !cl.ok; if (!cl.ok) v.title = cl.why;
        act.appendChild(v);
        if (!cl.ok) mid.appendChild(el('div', 'rp-note sv-warn', cl.why));
      }
      r.appendChild(act);
    }
    return r;
  }
  // Lô đất trống bên cạnh (biệt thự): mua → sang tên vài ngày → mới xây được
  function lotRow(nx) {
    const T = D().tiers[nx], B = D().biet, act = el('div', 'hm-act');
    if (H().lotState === 'wait') { act.appendChild(el('div', 'rp-note next', B.lotWait.replace('{n}', H().lotDaysLeft))); return act; }
    const c = H().lotCheck();
    const b = btn('big-btn small', 'Mua lô đất ' + U.moneyShort(T.lot), () => buyLot(false));
    b.disabled = !c.ok; if (!c.ok) b.title = c.why;
    act.appendChild(b);
    if (!c.ok && !c.lock) {
      const cl = H().lotCheck(true);
      const v = btn('big-btn small alt', 'Vay chị Hằng', () => lotLoanAsk());
      v.disabled = !cl.ok; if (!cl.ok) v.title = cl.why;
      act.appendChild(v);
    }
    if (!c.ok) act.appendChild(el('div', 'rp-note sv-warn', c.why));
    return act;
  }
  function buyLot(loan) {
    const res = H().buyLot(loan);
    if (!res.ok) { DTC.UI.toast(res.why); return; }
    DTC.Sound.play('buy');
    DTC.UI.toast(D().biet.lotBuy.replace('{n}', D().tiers[4].lotDays), 6000);
    if (!$('home-shop').hidden) renderShop();
  }
  function lotLoanAsk() {
    const T = D().tiers[4], borrow = H().lotLoanAmount();
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('chiHang'), 'vui'),
      title: 'Chị Hằng, nhân viên tín dụng',
      text: [D().biet.lotLoan.replace('{gia}', U.money(T.lot)).replace('{tu}', U.money(T.lot - borrow)).replace('{vay}', U.money(borrow)),
        'Cộng vào khoản nợ, mỗi cuối tháng trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + '. Âm tiền hai tháng liền là ngân hàng siết nha.'],
      buttons: [
        { label: 'Ký vay, mua đất', onClick: () => buyLot(true) },
        { label: 'Để suy nghĩ thêm', kind: 'alt' },
      ],
    });
  }
  function startBuild(n, loan) {
    const res = H().build(n, loan);
    if (!res.ok) { DTC.UI.toast(res.why); return; }
    DTC.Sound.play('buy');
    const T = D().tiers[n];
    DTC.UI.toast(n === 1 ? D().repair.start : n === 5 ? D().vip.start : n === 4 ? D().biet.start : T.rebuild ? D().pho.start : D().pho3.start, 6000);
    if (!$('home-shop').hidden) renderShop();
    if (T.rebuild && DTC.Render.where === 'trong') go('home');
  }
  // Vay chị Hằng: tự bỏ phần có, vay phần thiếu, trả mỗi tháng như nợ cũ
  function loanAsk(n) {
    const T = D().tiers[n], borrow = H().loanAmount(n);
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('chiHang'), 'vui'),
      title: 'Chị Hằng, nhân viên tín dụng',
      text: ['Xây ' + T.name.toLowerCase() + ' hết ' + U.money(T.price) + '. Chủ trọ bỏ ra ' + U.money(T.price - borrow) + ', ngân hàng cho vay ' + U.money(borrow) + '.',
        'Cộng vào khoản nợ, mỗi cuối tháng trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + '. Âm tiền hai tháng liền là ngân hàng siết nha.'],
      buttons: [
        { label: 'Ký vay, xây luôn', onClick: () => startBuild(n, true) },
        { label: 'Để suy nghĩ thêm', kind: 'alt' },
      ],
    });
  }
  function renderShop() {
    const card = $('home-shop-card');
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, 'Mua sắm cho nhà'));
    h.appendChild(btn('pill btn mg-close', '✕', closeShop));
    card.appendChild(h);
    summary(card);
    const tabs = el('div', 'mg-tabs');
    const tb = (id, name) => { const b = btn('mg-tab' + (tab === id ? ' on' : ''), name, () => { DTC.Sound.play('click'); tab = id; renderShop(); }); tabs.appendChild(b); };
    tb('all', 'Tất cả');
    for (const r of D().rooms) if (D().slots.some(x => x.room === r.id)) tb(r.id, r.name);
    card.appendChild(tabs);
    const fl = el('div', 'mg-tabs hm-filter');
    for (const [id, name] of [['all', 'Mọi món'], ['ok', 'Mua được ngay'], ['fast', 'Lên hạng nhanh']]) fl.appendChild(btn('mg-tab' + (filter === id ? ' on' : ''), name, () => { DTC.Sound.play('click'); filter = id; renderShop(); }));
    card.appendChild(fl);

    // mỗi món: cấp kế tiếp
    let rows = D().slots.filter(x => tab === 'all' || x.room === tab).map(x => {
      const L = H().level(x.id) + 1;
      return { x, L, max: L >= x.lv.length };
    });
    if (filter === 'ok') rows = rows.filter(r => !r.max && H().check(r.x.id, r.L).ok);
    if (filter === 'fast') rows = rows.filter(r => !r.max && !H().check(r.x.id, r.L).lock).sort((a, b) => H().cost(a.x.id, a.L) / a.x.w - H().cost(b.x.id, b.L) / b.x.w);
    const list = el('div', 'hm-list');
    for (const { x, L, max } of rows) {
      const cur = H().level(x.id);
      const r = el('div', 'up-row' + (max ? ' max' : ''));
      r.appendChild(pic(x.id, max ? cur : L, 0.45));
      const mid = el('div', 'rp-mid');
      mid.appendChild(el('div', 'rp-name', x.name + ': ' + (max ? x.lv[cur].name : x.lv[L].name)));
      if (max) mid.appendChild(el('div', 'rp-note', 'Tốt nhất rồi.'));
      else {
        const it = x.lv[L], c = H().check(x.id, L);
        mid.appendChild(el('div', 'rp-note', 'Đang: ' + x.lv[cur].name + ' · +' + x.w + ' Sang' + (it.monthly ? ' · tốn ' + U.moneyShort(it.monthly) + '/tháng' : '')));
        if (it.fx) mid.appendChild(el('div', 'rp-note next', it.fx));
        if (c.lock) mid.appendChild(el('div', 'rp-note sv-warn', c.why));
      }
      r.appendChild(mid);
      const act = el('div', 'hm-act');
      act.appendChild(btn('big-btn small alt', 'Xem', () => { DTC.Sound.play('click'); closeShop(); openItem(x.id); }));
      if (!max) act.appendChild(buyBtn(x.id, L, 'Nâng'));
      r.appendChild(act);
      list.appendChild(r);
    }
    if (!rows.length) list.appendChild(el('p', 'rp-note', filter === 'ok' ? 'Chưa đủ tiền mua món nào. Cuối tháng thu tiền phòng rồi quay lại nha.' : 'Không có món nào.'));
    card.appendChild(list);
    if (DTC.state.home.log.length) {
      card.appendChild(el('div', 'tcard-h', 'Đã sắm gần đây'));
      for (const g of DTC.state.home.log.slice(0, 4)) { const x = H().slot(g.id); if (x) card.appendChild(el('div', 'rp-note', DTC.Clock.label(g.m) + ': ' + x.lv[g.lv].name)); }
    }
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); closeShop(); }));
    card.appendChild(foot);
  }
  function openShop() { if (DTC.InsideScene && DTC.InsideScene.arrange) arrange(false); closeItem(); if (DTC.PetPanel) DTC.PetPanel.close(); if (DTC.XePanel) DTC.XePanel.close(); renderShop(); $('home-shop').hidden = false; }
  function closeShop() { $('home-shop').hidden = true; }

  // ---------- Câu bà Chín nói khi bấm ----------
  const CHIN = [
    'Xôi nóng nè con, bà để dành cho con một gói.',
    'Hồi đó Cô Ba ở đây, sáng nào cũng ngồi đây uống trà với bà.',
    'Mưa là mái nhà con dột chỗ phòng khách đó, nhớ để cái xô. Sửa nhà rồi mới hết.',
    'Thằng Lộc bên kia chạy xe tới khuya, con ngủ có nghe ồn hông?',
    'Ông Tám đầu hẻm khoe con chào mào mới, hót nghe cũng được.',
    'Sắm đồ từ từ thôi con, tiền để trả nợ cho Cô Ba trước.',
  ];

  const TAM = [
    'Ông ra quán cà phê chim đầu xóm. Con nuôi một con chào mào đi, chiều ra ngồi với ông.',
    'Chào mào phải tắm nắng sáng, cho ăn chuối, vậy nó mới lửa.',
    'Trà ông mới mua ngoài Thái Nguyên, bữa nào qua uống.',
  ];
  const TAM_BIRD = [
    'Con {ten} nhà con hót nghe được đó, ráng nuôi cho nó lửa.',
    'Sáng nay ông nghe con {ten} hót bên nhà con, tiếng trong ghê.',
    'Hội thi chim quý này nhớ đem con {ten} ra nha.',
  ];

  DTC.module('HomePanel', {
    init() {
      $('btn-home').addEventListener('click', () => { DTC.Sound.play('click'); go('home'); });
      $('btn-back').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-inside').addEventListener('click', () => { DTC.Sound.play('click'); go('trong'); });
      $('btn-outside').addEventListener('click', () => { DTC.Sound.play('click'); go('home'); });
      $('btn-arrange').addEventListener('click', () => { DTC.Sound.play('click'); arrange(!DTC.InsideScene.arrange); });
      $('btn-home-shop').addEventListener('click', () => { DTC.Sound.play('click'); DTC.HomeBuild.toggle(); });   // ngăn kéo Sắm đồ (js/ui/home-build.js)
      $('home-shop').addEventListener('click', e => { if (e.target.id === 'home-shop') closeShop(); });
      DTC.UI.live('home-shop', renderShop, ['day:start', 'money:change', 'home:buy', 'home:xom', 'home:tier', 'home:build', 'home:owned', 'home:lot']);
      DTC.on('home:lot', ({ done }) => { if (done) { DTC.Sound.play('levelup'); DTC.UI.toast(D().biet.lotDone, 6000); } });
      DTC.UI.live('home-item', () => { if (itemId) renderItem(); }, ['money:change', 'home:buy', 'home:tier', 'home:paint', 'day:start']);
      DTC.on('home:slotTap', ({ id }) => { if (DTC.HomeBuild.pickSlot(id)) return; DTC.Sound.play('click'); if (itemId === id) closeItem(); else openItem(id); });
      DTC.on('home:tap', () => closeItem());
      DTC.on('trong:tap', () => closeItem());
      DTC.on('home:roofTap', () => { DTC.Sound.play('click'); openShop(); });
      DTC.on('home:owned', () => { if (!$('home-shop').hidden) renderShop(); });
      $('btn-floor').addEventListener('click', () => { DTC.Sound.play('click'); if (H().lift) liftPop(); else DTC.InsideScene.setFloor(nextFloor()); });
      DTC.on('trong:floor', () => { floorBtn(); liftClose(); });
      DTC.on('trong:lift', () => liftPop());
      DTC.on('place:change', () => liftClose());
      DTC.on('home:enter', ({ floor }) => { DTC.Sound.play('click'); enterFloor = floor; go('trong'); });
      DTC.on('home:tier', ({ tier }) => {
        floorBtn();
        if (tier >= 2) {
          DTC.Sound.play('levelup');
          DTC.UI.modal({
            face: DTC.Sprites.portrait(DTC.Looks.fixed('baChin'), 'vui'),
            title: tier === 5 ? 'Nâng cấp siêu VIP xong!' : D().tiers[tier].name + ' xây xong!',
            text: tier === 2 ? [D().pho.done, D().pho.rooms] : tier === 4 ? [D().biet.done, D().biet.rooms] : tier === 5 ? [D().vip.done, D().vip.rooms] : [D().pho3.done, D().pho3.rooms],
            buttons: [{ label: 'Vào coi nhà mới', onClick: () => go('trong') }, { label: 'Để sau', kind: 'alt' }],
          });
          return;
        }
        if (tier !== 1) return;
        DTC.Sound.play('levelup');
        DTC.UI.modal({
          face: DTC.Sprites.portrait(DTC.Looks.fixed('baChin'), 'vui'),
          title: 'Sửa nhà xong!',
          text: [D().repair.done, 'Giờ mua được đồ gắn vào nhà: sàn, tủ bếp, phòng tắm, cổng, cửa, sơn nhà. Góc làm việc dời lên gác lửng.'],
          buttons: [{ label: 'Dạ, con cảm ơn bà' }],
        });
      });
      DTC.on('home:tet', ({ lv }) => {
        const t = lv >= 2 ? 'Mùng 1 Tết, thắp nhang trên tủ thờ mới. Cô Ba gọi video: “Bàn thờ đàng hoàng quá, ông bà vui lắm con.”'
          : lv === 1 ? 'Mùng 1 Tết, bày mâm ngũ quả lên bàn thờ gỗ mới, thắp nhang cho ông bà.'
          : 'Mùng 1 Tết, thắp nhang trên bàn thờ cũ của Cô Ba. Cô dặn: “Nhớ lau bàn thờ, cắm bình hoa cho ông bà nha con.”';
        setTimeout(() => DTC.UI.toast(t, 5000), 1500);
      });
      // Sân vườn: Tết mai nở, trả chậu mai thuê, biếu giỏ rau trứng
      DTC.on('home:mai', ({ lv, lat }) => {
        const t = lv === 1 ? 'Mùng 1 Tết, chậu mai thuê nở vàng rực trước sân. Ai đi ngang cũng khen.'
          : lat === 'dung' ? 'Mùng 1 Tết, mai nhà mình nở vàng rực, cả xóm qua chụp hình (Thân xóm +5). Cô Ba gọi video: “Mai nở đúng mùng 1, đẹp y như hồi cô còn ở đó. Giỏi quá con!”'
          : lat === 'som' ? 'Mai nở bung từ hai mươi mấy tháng Chạp, tới mùng 1 rụng gần hết cánh. Ông Tám: “Lần sau đừng tưới phân kích nha con.”'
          : 'Mùng 1 mai mới lú nụ, qua mùng 5 mới nở. Ông Tám cười: “Mai nở trễ là lộc tới trễ, không sao.”';
        setTimeout(() => { if (lat === 'dung' && lv >= 2) DTC.Sound.play('party'); DTC.UI.toast(t, 7000); }, 3500);
      });
      DTC.on('home:maiBack', () => setTimeout(() => DTC.UI.toast('Qua Tết, người ta tới chở chậu mai thuê về. Sân trống một chỗ.', 4500), 2000));
      DTC.on('home:basket', ({ joy, what }) => DTC.UI.toast('Biếu cả dãy ' + what.join(', ') + (joy ? ': ai cũng vui (+1 hài lòng).' : ': mới biếu hôm trước, lần này người ta nhận thôi.'), 4000));
      DTC.on('home:soon', ({ name }) => { DTC.Sound.play('click'); closeItem(); DTC.UI.toast(name + ': sắp có. Sau này sang tên, sửa nhà rồi mới sắm lại được.', 3500); });
      DTC.on('home:neighbor', ({ id }) => {
        DTC.Sound.play('click');
        const r = a => a[Math.floor(Math.random() * a.length)];
        if (id === 'ongTam') {
          const b = DTC.Pets.bird;
          DTC.UI.toast('Ông Tám: “' + (b ? r(TAM_BIRD).replace('{ten}', b.name) : r(TAM)) + '”', 4000);
          return;
        }
        const h = DTC.Clock.hour, xoi = H().xom >= 60 && h < 9.5;
        DTC.UI.toast('Bà Chín: “' + (xoi ? 'Gói xôi bà để dành cho con nè, ăn đi rồi đi làm.' : r(CHIN)) + '”', 4000);
      });
      DTC.on('home:rank', ({ rank, index }) => {
        if (!index) return;
        DTC.Sound.play('levelup');
        DTC.UI.modal({
          face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
          title: 'Nhà lên hạng: ' + rank.name,
          text: ['Cô Ba gọi: “' + rank.coba + '”'].concat(rank.xom ? ['Thân xóm +' + rank.xom + '.'] : [], DTC.data.homeStory.rumor[index] ? [DTC.data.homeStory.rumor[index]] : []),
          buttons: [{ label: 'Dạ, con cảm ơn cô' }],
        });
      });
      // Cuối tháng đi thu tiền, ván mới, tải ván: về dãy trọ ngay
      DTC.on('month:end', () => { if (atHome()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { if (atHome()) go('day', true); });
      // Esc ở nhà: đóng thẻ món / bảng mua sắm
      window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || DTC.UI.modalOpen || !atHome()) return;
        if (!$('home-shop').hidden) closeShop(); else if (itemId) closeItem();
        else if (DTC.HomeBuild.open) DTC.HomeBuild.close();
        else if (DTC.InsideScene && DTC.InsideScene.arrange) arrange(false);
      });
    },
    frame() {
      if (!atHome() || !DTC.state) return;
      const n = DTC.Viewing.present().length + (DTC.state.shop && DTC.state.shop.open ? DTC.ShopScene.waiting : 0);
      const dot = $('back-dot');
      if (dot.textContent !== String(n)) { dot.textContent = n; dot.hidden = !n; }
      const pill = $('hud-sang'), txt = H().rank.name + ' · ' + H().sang;
      if (pill.textContent !== txt) pill.textContent = txt;
    },
    get open() { return atHome(); },
    go,
    openShop,
    arrange,
    openItem,
    closeAll() { closeItem(); closeShop(); if (DTC.XePanel) DTC.XePanel.close(); },
  });
})();
