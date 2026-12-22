// Giao diện quán cà phê sách (KICH-BAN-QUAN.md mục B). Logic: js/systems/cafe.js, cảnh trong quán: js/gfx/cafe-scene.js.
//   Đứng ở Làng ĐH, quán đã sang: bấm mặt tiền quán (lô sachCu) → tối dần rồi vào trong (place 'cafe', #stage.at-cafe).
//   Trong quán: thanh dưới #cafe-bar (Ra ngoài · Quán); nút nhỏ góc trái dưới (#cafe-chip): Pha nước · Mang ra · Dọn bàn.
//   Bảng #cafe: hôm nay bán bao nhiêu, khách bỏ đi vì sao, thực đơn, chỗ ngồi, cách chơi. Không dừng game (DTC.UI.live).
//   Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Cf = () => DTC.Cafe;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const inside = () => DTC.Render.where === 'cafe';
  let busy = false;

  function lot() {
    const Q = Cf().data;
    if (!DTC.Props || DTC.Props.cur !== Q.prop) return null;
    return (DTC.data.house.lots || []).find(L => L.kind === Q.lotKind) || null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-cafe', place === 'cafe');
      lastChip = '';
      if (place === 'cafe') arrive();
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
    const p = DTC.state.cafe;
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Khách xếp hàng trước quầy: bấm khách (hoặc nút Pha nước) để pha, khách trả tiền rồi tự tìm chỗ. Khách gọi thêm thì bấm để mang ra. Ngồi lâu mà chưa gọi thêm có dấu đồng hồ: bấm để nhắc khéo. Ly dơ trên bàn: bấm bàn để dọn.', 10000);
      return;
    }
    if (!Cf().open()) DTC.UI.toast('Quán mở ' + Cf().hours[0] + 'h – ' + Cf().hours[1] + 'h. Giờ này chưa có khách.', 3500);
  }

  // ----- Bảng quán -----
  function render() {
    const card = $('cafe-card'), Q = Cf().data, p = DTC.state.cafe, d = p.day;
    const keep = card.scrollTop;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, Q.name));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Cf().open();
    st.appendChild(el('b', opened && inside() ? 'good' : '', opened ? (inside() ? '● Đang bán' : '● Đóng cửa (mình không đứng quán)') : '● Ngoài giờ (mở ' + Cf().hours[0] + 'h – ' + Cf().hours[1] + 'h)'));
    st.appendChild(el('span', null, Cf().seatCount + ' chỗ ngồi · ' + Cf().outlets + ' bàn có ổ điện'));
    top.appendChild(st);
    const why = [];
    if (d.full) why.push(d.full + ' bỏ đi vì kín chỗ');
    if (d.wait) why.push(d.wait + ' chờ gọi món lâu quá');
    if (d.pin) why.push(d.pin + ' về sớm vì hết pin');
    if (d.on) why.push(d.on + ' bị ồn');
    if (d.nhacBuc) why.push(d.nhacBuc + ' bực vì bị nhắc');
    if (d.moreMiss) why.push(d.moreMiss + ' gọi thêm mà chờ lâu thôi luôn');
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.guests + ' khách ngồi' + (d.take ? ' · ' + d.take + ' mua mang đi' : '') + ' · bán ' + d.n + ' món · thu ' + k(d.rev) + ' · vốn ' + k(d.cost)
      + (d.more || d.nhacOk ? ' · gọi thêm ' + (d.more + d.nhacOk) + (d.nhacOk ? ' (nhắc khéo ' + d.nhacOk + ')' : '') : '') + (why.length ? ' · ' + why.join(', ') : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' lượt khách gặp cửa đóng' : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.round(Cf().perDay) + ' lượt khách mỗi ngày nếu đứng quán cả ngày (chiều và tối đông nhất). Khách ngồi lâu nên cái khó là chỗ ngồi, không phải pha cho kịp. Người thuê dãy Làng ĐH càng đông, quán càng đông.'));
    top.appendChild(el('div', 'hd-perk on', p.shelf ? '📚 Giữ kệ sách cho ông Khải: góc đọc sách hai ghế bành, có khách tới đọc sách (ngồi yên, gọi ít).' : '🪑 Đã dẹp kệ sách lấy chỗ: thêm hai bàn đơn sát tường.'));
    card.appendChild(top);

    const how = el('div', 'build-box');
    how.appendChild(el('h3', null, 'Thực đơn'));
    const M = Q.menu;
    how.appendChild(el('p', 'rp-note', Object.values(M).filter(x => !x.food).map(x => x.name + ' ' + k(x.price)).join(' · ') + '. Gọi thêm: ' + Object.values(M).filter(x => x.food).map(x => x.name + ' ' + k(x.price)).join(' · ') + '. Vốn pha chế trừ lúc bán, khỏi nhập hàng.'));
    how.appendChild(el('h3', null, 'Chỗ ngồi là tiền'));
    for (const t of [
      'Học bài: ngồi bàn đơn, thích bàn có ổ điện. Bàn không có ổ thì laptop hết pin, về sớm.',
      'Nhóm 2–4 người: ngồi bàn nhóm, nói chuyện ồn. Khách học bài, đọc sách ngồi gần thì về sớm, chê.',
      'Kín chỗ thì khách tới ngó rồi đi, có người mua mang đi.',
      'Khách ngồi lâu mà chưa gọi thêm có dấu đồng hồ. Bấm để nhắc khéo: hơn nửa gọi thêm, còn lại bực bỏ về (trả chỗ cho khách mới).',
      'Ly dơ để lại trên bàn: dọn rồi mới có người ngồi.',
    ]) how.appendChild(el('p', 'rp-note', '• ' + t));
    card.appendChild(how);
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function open() { render(); $('cafe').hidden = false; }
  function close() { $('cafe').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'cafe-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && Cf().own, c = on ? DTC.CafeScene.counts : { queue: 0, want: 0, dirty: 0 };
    const key = on + '|' + c.queue + '|' + c.want + '|' + c.dirty;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    const any = c.queue || c.want || c.dirty;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Pha nước', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (c.queue) chip.appendChild(btn('big-btn small mg-btn green', 'Pha nước · ' + c.queue, () => { DTC.CafeScene.serveAll(); lastChip = ''; }));
    if (c.want) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Mang ra · ' + c.want, () => { DTC.CafeScene.moreAll(); lastChip = ''; }));
    if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.CafeScene.cleanAll(); lastChip = ''; }));
  }

  // Trên cảnh Làng ĐH: quán của mình đang giờ bán mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên cửa cuốn
  function doorHint(g) {
    if (!DTC.state || !Cf().own || !Cf().open() || inside()) return;
    const L = lot(); if (!L) return;
    const fy = DTC.data.house.floorY, cx = L.x + (L.w - 6) / 2, y = fy - 40 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO BÁN', cx + 0.5, y + 7.5);
    const n = Math.floor(DTC.state.cafe.day.shut || 0);
    if (n) { const t = n + ' lượt khách gặp cửa đóng'; g.font = '7px "VT323", monospace'; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, cx, y - 3); g.fillStyle = '#fff4d8'; g.fillText(t, cx, y - 3); }
  }

  DTC.module('CafePanel', {
    // Bấm mặt tiền quán trên cảnh khu (place 'day', đứng ở Làng ĐH)
    tap(x, y) {
      if (!DTC.state || !Cf().own) return false;
      const L = lot();
      if (!L) return false;
      const fy = DTC.data.house.floorY;
      if (x < L.x || x > L.x + L.w || y < fy - 44 || y > fy + 2) return false;
      DTC.Sound.play('click');
      go('cafe');
      return true;
    },
    init() {
      DTC.Render.layer('cafe-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('cafe', render, ['day:start', 'money:change', 'cafe:sale', 'cafe:lost', 'place:change']);
      $('cafe').addEventListener('click', e => { if (e.target.id === 'cafe') close(); });
      $('btn-cafe-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-cafe-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('cafe').hidden) close(); else open(); });
      DTC.on('cafe:buy', ({ shelf }) => setTimeout(() => DTC.UI.toast('Cà phê sách giờ là của mình' + (shelf ? ', kệ sách ông Khải vẫn giữ nguyên' : '') + '! Bấm vào quán trên cảnh để vào bán. Chưa có người làm thì mình phải đứng quán, quán mới mở cửa.', 6500), 400));
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); },
    open,
    go,
  });
})();
