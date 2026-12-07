// Bảng tiệm tạp hoá (bấm vào tiệm sát cổng, hoặc Nâng cấp → Kiếm thêm). Logic: js/systems/shop.js, khách: js/gfx/shop-scene.js.
//   Chưa mở: cô Tư kể, nút Mở tiệm.
//   Đã mở: khách đang chờ + Tính hết, sổ hôm nay / tháng này, hàng đang chờ giao, nhập hàng (chọn số lượng từng món, Nhập đầy kệ, Đặt hàng).
// Không dừng game (bảng nào cũng vậy): có chuyện thì vẽ lại (DTC.UI.live).
// Nút nhỏ trong khung góc trái dưới (#shop-chip): có khách chờ thì hiện "N khách chờ tính tiền" + Tính hết, bấm chữ thì kéo khung nhìn tới tiệm.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const SD = () => DTC.data.shop;
  const SH = () => DTC.Shop;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));   // 4.500 → 4,5k
  let cart = {}, note = null;

  function head(card, title) {
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }
  const bookLine = (label, b) => label + ': ' + b.n + ' khách mua · thu ' + k(b.rev) + ' · lời ' + k(b.gain) + (b.lost ? ' · ' + b.lost + ' khách bỏ đi' : '');

  function render() {
    const card = $('shop-card'), sh = DTC.state.shop;
    card.innerHTML = '';
    head(card, 'Tiệm tạp hoá Hẻm 47');
    if (!sh.open) closedView(card); else openView(card, sh);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small alt', 'Đi tới tiệm', () => { DTC.Sound.play('click'); close(); goTo(); }));
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  // ----- Chưa mở -----
  function closedView(card) {
    const box = el('div', 'hd-person');
    const f = el('div', 'mg-face'); f.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coTu'), 'vui'), 0.4)); box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Cô Tư sang tiệm'));
    info.appendChild(el('div', 'hd-say', '“Cô bán tạp hoá hai chục năm rồi, giờ già, mỏi lưng lắm. Tiệm này cô sang lại cho con. Hàng còn ít cô để lại luôn, khách quen cô dặn ghé con mua hết rồi.”'));
    box.appendChild(info);
    card.appendChild(box);
    const ul = el('ul', 'sh-list');
    for (const t of [
      'Bán ' + SD().items.length + ' món: ' + SD().items.map(x => x.name.toLowerCase()).join(', ') + '.',
      'Khách (người qua đường, người thuê đi làm về) tới quầy, trên đầu có đồng xu. Bấm vào khách để tính tiền, tiền vào liền. Đông thì bấm Tính hết.',
      'Để khách chờ lâu thì người ta bỏ đi. Hết hàng thì khách hỏi không có cũng đi.',
      'Hàng hết thì nhập thêm: trả tiền liền, sáng mai xe giao tới.',
      'Mở cửa ' + SD().open[0] + ':00 – ' + SD().open[1] + ':00.',
    ]) ul.appendChild(el('li', null, t));
    card.appendChild(ul);
    const can = DTC.state.money >= SD().openCost;
    const b = btn('big-btn mg-btn orange', 'Mở tiệm (' + k(SD().openCost) + ': dọn dẹp, sơn lại, mua cân)', () => {
      if (!SH().open()) { note = { text: 'Chưa đủ tiền mở tiệm.', kind: 'bad' }; render(); return; }
      DTC.Sound.play('buy'); note = null; render();
    });
    b.disabled = !can;
    card.appendChild(b);
  }

  // ----- Đã mở -----
  function openView(card, sh) {
    const top = el('div', 'build-box sh-top');
    const w = DTC.ShopScene.waiting;
    const st = el('div', 'sh-status');
    st.appendChild(el('b', SH().selling ? 'good' : '', SH().selling ? '● Đang mở cửa' : '● Đã đóng cửa (mở ' + SD().open[0] + ':00 – ' + SD().open[1] + ':00)'));
    st.appendChild(el('span', null, w ? w + ' khách đang chờ tính tiền' : 'Không ai đang chờ'));
    if (w) st.appendChild(btn('big-btn small mg-btn green', w > 1 ? 'Tính hết' : 'Tính tiền', () => { all(); render(); }));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', bookLine('Hôm nay', sh.today)));
    top.appendChild(el('div', 'rp-note', bookLine('Tháng này', sh.month) + ' · nhập hàng ' + k(sh.month.buy)));
    if (sh.last) top.appendChild(el('div', 'rp-note', 'Tháng trước: thu ' + k(sh.last.rev) + ', nhập ' + k(sh.last.buy) + ', lời ' + k(sh.last.gain) + '.'));
    const r = SH().rate;
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.max(1, Math.round(r)) + ' khách mỗi ngày (nhiều người thuê thì đông khách, kệ trống thì vắng).'));
    const emp = SH().empties;
    if (emp.length) top.appendChild(el('div', 'hd-perk sv-warn', 'Hết hàng: ' + emp.map(x => x.name.toLowerCase()).join(', ') + '. Khách hỏi không có thì bỏ đi.'));
    if (SH().kioskRival) top.appendChild(el('div', 'hd-perk sv-warn', 'Ki-ốt P1 cũng bán tạp hoá: bị giành bớt khách.'));
    if (sh.order) top.appendChild(el('div', 'hd-perk on', 'Đang chờ giao (sáng mai ' + SD().deliverAt + ' giờ): ' + Object.entries(sh.order.items).map(([id, n]) => SH().item(id).name.toLowerCase() + ' ×' + n).join(', ') + '.'));
    card.appendChild(top);

    // Nhập hàng
    card.appendChild(el('div', 'tcard-h', 'Nhập hàng'));
    const list = el('div', 'sh-items');
    for (const x of SD().items) {
      const row = el('div', 'sh-item'), have = SH().stock(x.id), room = SH().room(x.id), n = Math.min(cart[x.id] || 0, room);
      cart[x.id] = n;
      row.appendChild(DTC.ShopArt.html(x.id));                                   // hình pixel món hàng (js/gfx/shop-art.js)
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, x.name));
      const bar = el('div', 'sh-bar' + (have <= 0 ? ' empty' : have < x.cap * 0.25 ? ' low' : ''));
      const fill = el('span'); fill.style.width = Math.round(100 * have / x.cap) + '%'; bar.appendChild(fill);
      const pend = SH().pending(x.id);
      if (pend) { const p = el('span', 'pend'); p.style.left = Math.round(100 * have / x.cap) + '%'; p.style.width = Math.round(100 * pend / x.cap) + '%'; bar.appendChild(p); }
      info.appendChild(bar);
      info.appendChild(el('div', 'sh-sub', 'Còn ' + have + '/' + x.cap + ' ' + x.unit + (pend ? ' (+' + pend + ' sắp giao)' : '') + ' · nhập ' + k(x.buy) + ', bán ' + k(x.sell) + ' (lời ' + k(x.sell - x.buy) + ')'));
      row.appendChild(info);
      const step = el('div', 'sh-step');
      const minus = btn('pill btn', '−', () => { cart[x.id] = Math.max(0, n - x.pack); DTC.Sound.play('click'); render(); });
      const plus = btn('pill btn', '+' + x.pack, () => { cart[x.id] = Math.min(room, n + x.pack); DTC.Sound.play('click'); render(); });
      minus.disabled = n <= 0; plus.disabled = n >= room;
      step.appendChild(minus);
      step.appendChild(el('b', null, String(n)));
      step.appendChild(plus);
      row.appendChild(step);
      list.appendChild(row);
    }
    card.appendChild(list);
    const cost = SH().cost(cart);
    const acts = el('div', 'tcard-actions sh-acts');
    acts.appendChild(btn('big-btn small alt', 'Nhập đầy kệ', () => { cart = SH().fillUp(); DTC.Sound.play('click'); note = null; render(); }));
    if (cost) acts.appendChild(btn('big-btn small alt', 'Bỏ chọn', () => { cart = {}; DTC.Sound.play('click'); render(); }));
    const order = btn('big-btn small mg-btn green', cost ? 'Đặt hàng · ' + k(cost) : 'Chọn hàng để nhập', () => {
      if (DTC.state.money < cost) { note = { text: 'Không đủ tiền. Bớt lại hàng đi con.', kind: 'bad' }; render(); return; }
      if (SH().order(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Đã đặt hàng. Sáng mai ' + SD().deliverAt + ' giờ xe giao tới.' }; render(); }
    });
    order.disabled = !cost || DTC.state.money < cost;
    acts.appendChild(order);
    card.appendChild(acts);
    if (cost && DTC.state.money < cost) card.appendChild(el('p', 'ks-note bad', 'Đang có ' + k(DTC.state.money) + ', không đủ ' + k(cost) + '.'));
  }

  function all() {
    const r = DTC.ShopScene.checkoutAll();
    if (r.n) DTC.UI.toast('Tính tiền ' + r.n + ' khách: +' + k(r.sum), 2200);
  }
  function goTo() {
    const v = DTC.Render.view, L = DTC.data.house.lots[DTC.data.house.shopLot];
    DTC.Render.cam = { cx: L.x + L.w / 2, cy: v.top + v.H / 2 };
    DTC.Render.place();
  }
  function open() { note = null; render(); $('shop').hidden = false; }
  function close() { $('shop').hidden = true; }

  // ----- Nút "khách chờ" trong khung góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip'); chip.id = 'shop-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const s = DTC.state, w = s && s.shop && s.shop.open ? DTC.ShopScene.waiting : 0;
    const key = w + '|' + (DTC.Title && DTC.Title.isOpen);
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !w || (DTC.Title && DTC.Title.isOpen);
    chip.innerHTML = '';
    if (!w) return;
    const go = btn('shop-chip-go', '', () => { DTC.Sound.play('click'); goTo(); });
    const ic = el('span', 'px-icon coin'); ic.setAttribute('aria-hidden', 'true');
    go.appendChild(ic);
    go.appendChild(el('span', null, w + ' khách chờ tính tiền'));
    chip.appendChild(go);
    chip.appendChild(btn('big-btn small mg-btn green', w > 1 ? 'Tính hết' : 'Tính tiền', () => { all(); lastChip = ''; }));
  }

  DTC.module('ShopPanel', {
    init() {
      DTC.UI.live('shop', render, ['day:start', 'money:change', 'shop:sale', 'shop:lost', 'shop:deliver', 'shop:checkout']);
      $('shop').addEventListener('click', e => { if (e.target.id === 'shop') close(); });
      DTC.on('shop:open', () => DTC.UI.toast('Tiệm tạp hoá mở cửa rồi! Khách tới quầy thì bấm vào khách để tính tiền.', 4500));
      DTC.on('shop:deliver', ({ items }) => DTC.UI.toast('Xe giao hàng tới tiệm: ' + Object.entries(items).map(([id, n]) => DTC.Shop.item(id).name.toLowerCase() + ' ×' + n).join(', ') + '.', 4000));
      DTC.on('shop:day', ({ day }) => {
        if (!day.n && !day.lost) return;
        DTC.UI.toast('Tiệm hôm qua: ' + day.n + ' khách, thu ' + k(day.rev) + ', lời ' + k(day.gain) + (day.lost ? ', ' + day.lost + ' khách bỏ đi' : '') + '.', 3200);
      });
    },
    frame() { renderChip(); },
    open,
    close,
    goTo,
  });
})();
