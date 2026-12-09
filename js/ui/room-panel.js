// Bảng phòng: bấm vào một phòng. Người ở, độ bền, giá hợp lý, sự cố (hư vặt, trần dột) và nâng cấp từng phòng.
// Bảng nâng cấp chung (wifi, camera...) ở js/ui/shared-panel.js. Logic ở js/systems/upkeep.js.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util, UP = DTC.data.upgrades, CD = DTC.CONFIG.durability;
  let openId = null;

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
    head.appendChild(el('h3', null, 'Phòng ' + r.id.slice(1)));
    if (t) head.appendChild(btn('pill btn', cap(t.call) + ' ›', () => { close(); DTC.TenantCard.open(t.id); }));
    else head.appendChild(el('span', 'rp-note', 'Đang trống'));
    box.appendChild(head);
    if (lay.note) box.appendChild(el('p', 'rp-note', lay.note));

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
      const b = buy(x.price, () => act(DTC.Upkeep.repair(r.id, x.id), x.name + ' ' + r.id), 'Sửa ' + U.moneyShort(x.price));
      if (r.durability >= x.setDur) b.disabled = true;
      r2.appendChild(b);
      box.appendChild(r2);
    }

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

  function act(ok, msg, upgrade) {
    if (!ok) return;
    DTC.Sound.play(upgrade ? 'buy' : 'coin');
    DTC.UI.toast(msg);
    render();
  }

  function open(id) {
    openId = id;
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
      const k = DTC.state.money + '|' + r.broken.join();
      if (k !== this.k && !DTC.UI.pressing) { this.k = k; render(); }   // đang bấm dở thì chờ nhả tay
    },
  });
})();
