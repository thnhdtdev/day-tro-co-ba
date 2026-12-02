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

  function close() { $('shared').hidden = true; DTC.Game.release('shared'); }

  DTC.module('SharedPanel', {
    open() { render(); $('shared').hidden = false; DTC.Game.hold('shared'); },
  });
})();
