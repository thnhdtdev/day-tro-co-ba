// Giao diện quán theo khu (KICH-BAN-QUAN.md). Logic: js/systems/quan.js, cảnh trong quán: js/gfx/quan-scene.js.
//   Đứng ở KCN, quán đã sang: bấm mặt tiền quán cơm (lô comBinhDan) → tối dần rồi vào trong (place 'quan', #stage.at-quan).
//   Trong quán: thanh dưới #quan-bar (Ra ngoài · Nhập hàng); nút nhỏ góc trái dưới (#quan-chip): Múc cơm · Thu tiền · Dọn bàn.
//   Bảng #quan: hôm nay bán bao nhiêu, kho từng món, nhập hàng (đặt sáng mai giao / chạy chợ mua liền đắt hơn), gợi ý "Đủ cho ngày mai".
//   Không dừng game (DTC.UI.live). Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Qn = () => DTC.Quan;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const hours = o => o[0] + 'h – ' + Math.floor(o[1]) + 'h' + (o[1] % 1 ? String(Math.round(o[1] % 1 * 60)).padStart(2, '0') : '');
  let busy = false, cart = {}, note = null;

  // ----- Vào / ra quán -----
  const inside = () => DTC.Render.where === 'quan';
  function lot() {
    const Q = Qn().data;
    if (!DTC.Props || DTC.Props.cur !== Q.prop) return null;
    return (DTC.data.house.lots || []).find(L => L.kind === Q.lotKind) || null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-quan', place === 'quan');
      lastChip = '';
      if (place === 'quan') arrive();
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
  function arrive() {
    const p = DTC.state.quan, Q = Qn().data;
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Khách xếp hàng trước tủ cơm: bấm khách (hoặc nút Múc cơm) để múc. Ăn xong ra quầy: bấm đồng xu thu tiền. Bàn dơ thì bấm bàn để dọn.', 8000);
      return;
    }
    if (!Qn().canServe) DTC.UI.toast('Tủ cơm trống trơn! Bấm Nhập hàng: đặt cho sáng mai, hoặc chạy chợ mua liền.', 5000);
    else if (!Qn().open()) DTC.UI.toast('Quán mở ' + hours(Q.open) + '. Giờ này chưa có khách.', 3500);
  }

  // ----- Bảng quán: kho + nhập hàng -----
  function head(card, title) {
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }
  function render() {
    const card = $('quan-card'), p = DTC.state.quan, Q = Qn().data, ST = Q.stock;
    card.innerHTML = '';
    head(card, Q.name);
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Qn().open();
    st.appendChild(el('b', opened && inside() ? 'good' : '', opened ? (inside() ? '● Đang bán' : '● Đóng cửa (mình không đứng quán)') : '● Ngoài giờ (mở ' + hours(Q.open) + ')'));
    st.appendChild(el('span', null, 'Giá ' + k(Q.price) + ' một phần'));
    top.appendChild(st);
    const d = p.day;
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.n + ' phần · thu ' + k(d.rev) + ' · nhập ' + k(d.cost) + (d.lost ? ' · ' + d.lost + ' khách bỏ đi' + (d.het ? ' (' + d.het + ' vì hết món)' : '') : '') + (d.spoil ? ' · hư ' + d.spoil + ' phần' : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' khách gặp cửa đóng' : '')));
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.round(Qn().perDay) + ' khách mỗi ngày nếu đứng bán cả ngày (trưa 11h – 12h30 đông nhất). Người thuê dãy KCN càng đông thì khách càng nhiều.'));
    const low = Qn().low;
    if (!Qn().canServe) top.appendChild(el('div', 'hd-perk sv-warn', 'Hết gạo hoặc hết món mặn: khách tới nhìn tủ trống rồi đi.'));
    else if (low.length) top.appendChild(el('div', 'hd-perk sv-warn', 'Sắp hết: ' + low.map(id => Qn().item(id).name.toLowerCase()).join(', ') + '.'));
    if (p.order) top.appendChild(el('div', 'hd-perk on', 'Chợ đầu mối giao sáng mai ' + ST.deliverAt + ' giờ: ' + Object.entries(p.order.items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + '.'));
    card.appendChild(top);

    card.appendChild(el('div', 'tcard-h', 'Nguyên liệu'));
    card.appendChild(el('p', 'rp-note', 'Mỗi phần cơm: gạo + một món mặn (thịt, cá hoặc trứng) + rau. Khách thích món nào thì lấy món đó, hết thì đổi món; cuối tháng công nhân hết tiền, chọn trứng nhiều. Thiếu rau vẫn bán được mà khách chê.'));
    const list = el('div', 'sh-items');
    for (const id of Qn().items) {
      const x = Qn().item(id), have = Qn().have(id), pend = Qn().pending(id), room = Qn().room(id);
      const maxPk = Math.floor(room / x.n), n = Math.min(cart[id] || 0, maxPk);
      cart[id] = n;
      const row = el('div', 'sh-item');
      row.appendChild(DTC.ShopArt.html(x.art));
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, x.name + (x.dish ? ' · ' + x.dish.toLowerCase() : '')));
      const bar = el('div', 'sh-bar' + (have <= 0 ? ' empty' : have < 5 ? ' low' : ''));
      const fill = el('span'); fill.style.width = Math.round(100 * have / x.max) + '%'; bar.appendChild(fill);
      if (pend) { const pe = el('span', 'pend'); pe.style.left = Math.round(100 * have / x.max) + '%'; pe.style.width = Math.round(100 * pend / x.max) + '%'; bar.appendChild(pe); }
      info.appendChild(bar);
      const stale = have - Qn().fresh(id);
      info.appendChild(el('div', 'sh-sub', 'Còn ' + have + '/' + x.max + ' phần' + (pend ? ' (+' + pend + ' sáng mai)' : '') + ' · ' + x.pack + ' = ' + x.n + ' phần, ' + k(x.price)));
      info.appendChild(el('div', 'sh-sub' + (stale ? ' warn' : ''), x.life ? 'Để được ' + x.life + ' ngày' + (stale ? ' · ' + stale + ' phần mai hư' : '') : 'Không hư'));
      row.appendChild(info);
      const step = el('div', 'sh-step');
      const minus = btn('pill btn', '−', () => { cart[id] = Math.max(0, n - 1); DTC.Sound.play('click'); render(); });
      const plus = btn('pill btn', '+' + (/^\d/.test(x.step) ? '' : '1 ') + x.step, () => { cart[id] = Math.min(maxPk, n + 1); DTC.Sound.play('click'); render(); });
      minus.disabled = n <= 0; plus.disabled = n >= maxPk;
      step.appendChild(minus);
      step.appendChild(el('b', null, String(n)));
      step.appendChild(plus);
      row.appendChild(step);
      list.appendChild(row);
    }
    card.appendChild(list);
    const cost = Qn().cost(cart), rushCost = Qn().cost(cart, true), money = DTC.state.money;
    const acts = el('div', 'tcard-actions sh-acts');
    acts.appendChild(btn('big-btn small alt', 'Đủ cho ngày mai', () => {
      cart = Qn().suggest(); DTC.Sound.play('click');
      note = Object.keys(cart).length ? null : { text: 'Kho còn đủ cho ngày mai rồi.' };
      render();
    }));
    if (cost) acts.appendChild(btn('big-btn small alt', 'Bỏ chọn', () => { cart = {}; DTC.Sound.play('click'); render(); }));
    const order = btn('big-btn small mg-btn green', cost ? 'Đặt giao sáng mai · ' + k(cost) : 'Chọn món để nhập', () => {
      if (Qn().order(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Đã đặt. Sáng mai ' + ST.deliverAt + ' giờ chợ đầu mối giao tới quán.', kind: 'good' }; render(); }
    });
    order.disabled = !cost || money < cost;
    acts.appendChild(order);
    if (cost) {
      const rush = btn('big-btn small mg-btn', 'Chạy chợ mua liền · ' + k(rushCost), () => {
        if (Qn().rush(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Chạy ra chợ gần mua về liền, đắt hơn ' + Math.round((ST.rushMul - 1) * 100) + '%.', kind: 'good' }; render(); }
      });
      rush.disabled = money < rushCost;
      acts.appendChild(rush);
    }
    card.appendChild(acts);
    if (cost && money < cost) card.appendChild(el('p', 'ks-note bad', 'Đang có ' + k(money) + ', không đủ ' + k(cost) + '.'));
    card.appendChild(el('p', 'rp-note', 'Thịt, cá, rau để được 2 ngày, trứng 7 ngày, gạo không hư. Sau này có người làm thì họ tự nhập giùm.'));
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }
  function open() { note = null; render(); $('quan').hidden = false; }
  function close() { $('quan').hidden = true; }

  // ----- Nút nhỏ góc trái dưới: Múc cơm · Thu tiền · Dọn bàn -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'quan-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && Qn().own, c = on ? DTC.QuanScene.counts : { queue: 0, pay: 0, dirty: 0 };
    const key = on + '|' + c.queue + '|' + c.pay + '|' + c.dirty;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    const any = c.queue || c.pay || c.dirty;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Múc cơm', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (c.queue) chip.appendChild(btn('big-btn small mg-btn green', 'Múc cơm · ' + c.queue, () => { DTC.QuanScene.serveAll(); lastChip = ''; }));
    if (c.pay) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Thu tiền · ' + c.pay, () => { DTC.QuanScene.collectAll(); lastChip = ''; }));
    if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.QuanScene.cleanAll(); lastChip = ''; }));
  }
  function barDot() {
    const d = $('quan-dot'); if (!d) return;
    const n = DTC.state && Qn().own ? Qn().low.length : 0;
    d.hidden = !n; d.textContent = n;
  }

  // Trên cảnh KCN: quán của mình đang giờ bán mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên cửa cuốn
  function doorHint(g) {
    if (!DTC.state || !Qn().own || !Qn().open()) return;
    const L = lot(); if (!L) return;
    const fy = DTC.data.house.floorY, cx = L.x + (L.w - 6) / 2, y = fy - 40 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO BÁN', cx + 0.5, y + 7.5);
    const n = Math.floor(DTC.state.quan.day.shut || 0);
    if (n) { const t = n + ' khách gặp cửa đóng'; g.font = '7px "VT323", monospace'; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, cx, y - 3); g.fillStyle = '#fff4d8'; g.fillText(t, cx, y - 3); }
  }

  DTC.module('QuanPanel', {
    // Bấm mặt tiền quán trên cảnh khu (place 'day', đứng ở KCN)
    tap(x, y) {
      if (!DTC.state || !Qn().own) return false;
      const L = lot();
      if (!L) return false;
      const fy = DTC.data.house.floorY;
      if (x < L.x || x > L.x + L.w || y < fy - 44 || y > fy + 2) return false;
      DTC.Sound.play('click');
      go('quan');
      return true;
    },
    init() {
      DTC.Render.layer('quan-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('quan', render, ['day:start', 'money:change', 'quan:stock', 'quan:order', 'quan:deliver', 'quan:spoil', 'quan:sale', 'quan:lost', 'place:change']);
      $('quan').addEventListener('click', e => { if (e.target.id === 'quan') close(); });
      $('btn-quan-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-quan-kho').addEventListener('click', () => { DTC.Sound.play('click'); if ($('quan').hidden) open(); else close(); });
      DTC.on('quan:buy', () => setTimeout(() => DTC.UI.toast('Quán cơm giờ là của mình! Bấm vào quán trên cảnh để vào bán. Mình đứng quán thì quán mới mở cửa.', 6000), 400));
      DTC.on('quan:deliver', ({ items }) => DTC.UI.toast('Chợ đầu mối giao tới quán cơm: ' + Object.entries(items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + '.', 4000));
      DTC.on('quan:spoil', ({ items }) => DTC.UI.toast('Quán cơm: ' + Object.entries(items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + ' để lâu hư, phải bỏ.', 4500));
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); cart = {}; });
    },
    frame() { renderChip(); barDot(); },
    open,
    go,
  });
})();
