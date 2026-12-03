// Bảng Nâng cấp (nút "Nâng cấp" ở thanh dưới): nút vào từng phòng P1–P4 (mở bảng phòng) + nâng cấp chung cả dãy.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util, UP = DTC.data.upgrades;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function render() {
    const card = $('shared-card'), s = DTC.state;
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Nâng cấp'));

    // Xây dựng (V2): tầng 2...
    build(card);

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
    for (const line of UP.shared) {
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
    } else if (!C.unlocked()) {
      box.appendChild(el('div', 'rp-note', 'Mở khi trả xong nợ năm đầu (Chương 2).'));
    } else {
      box.appendChild(el('div', 'rp-note', U.money(b.price) + ' · ' + b.permitMonths + ' tháng xin giấy + ' + b.buildMonths + ' tháng thi công. Tầng 2 giá cao hơn 10%, không ngập. Lúc thi công cả dãy than ồn.'));
      const row = el('div', 'tcard-actions');
      row.appendChild(btn('big-btn small', 'Vay ' + U.moneyShort(b.price) + ' (trả 5tr/tháng)', () => loan(key, b)));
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
        'Mỗi tháng trả 5 triệu như khoản nợ cũ. Âm tiền hai tháng liền là ngân hàng siết nhà nha.'],
      buttons: [
        { label: 'Ký vay, xây luôn', onClick: () => { if (DTC.Construction.start(key, true)) DTC.Sound.play('buy'); } },
        { label: 'Để suy nghĩ thêm', kind: 'alt' },
      ],
    });
  }

  function close() { $('shared').hidden = true; DTC.Game.release('shared'); }

  DTC.module('SharedPanel', {
    open() { render(); $('shared').hidden = false; DTC.Game.hold('shared'); },
  });
})();
