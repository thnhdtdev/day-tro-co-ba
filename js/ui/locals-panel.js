// Bảng ghé hàng xóm chính ở khu mới (Chương 4 Bước 4C): bấm vào cô Hoa / chú Lâm / chị Trâm đứng trước nhà ở cảnh khu đó
// (js/gfx/branch-scene.js tap). Chân dung, câu chào, thân + mốc ưu đãi, việc làm được ở đó. Logic: js/systems/locals.js.
// Bảng không dừng game (DTC.UI.live). Lần đầu tới dãy đó: nhắc bấm vào hàng xóm để ghé.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const D = () => DTC.data.locals;
  const Lc = () => DTC.Locals;
  let cur = null, greet = '', note = null;

  const face = (id, mood, k) => DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed(id), mood), k || 0.55);
  function bar(v, marks) {
    const b = el('div', 'hd-bar');
    const f = el('span', 'hd-fill');
    f.style.width = v + '%';
    b.appendChild(f);
    for (const m of marks) { const t = el('i', 'hd-mark' + (v >= m ? ' on' : '')); t.style.left = m + '%'; b.appendChild(t); }
    return b;
  }

  function render() {
    const card = $('locals-card');
    if (!cur || !Lc().met(cur)) { close(); return; }
    card.innerHTML = '';
    const p = Lc().info(cur), cl = Lc().close(cur), perk = Lc().perk(cur);
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, p.shop));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);

    const box = el('div', 'mg-owner');
    const f = el('div', 'mg-face');
    f.appendChild(face(cur, perk ? 'vui' : 'binh'));
    box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', p.role + ' · ' + DTC.Props.title(p.prop)));
    info.appendChild(el('div', 'mg-name', cap(p.call)));
    info.appendChild(el('div', 'hd-say', '“' + (note || greet) + '”'));
    box.appendChild(info);
    card.appendChild(box);
    card.appendChild(el('p', 'hd-tip', p.about));

    const row = el('div', 'hd-close big');
    row.appendChild(el('span', null, 'Thân ' + cl + '/100'));
    row.appendChild(bar(cl, [D().tipAt, D().perkAt]));
    card.appendChild(row);
    card.appendChild(el('div', 'hd-perk' + (cl >= D().tipAt ? ' on' : ''), (cl >= D().tipAt ? '✓ ' : '🔒 Thân từ ' + D().tipAt + ': ') + 'Hỏi chuyện có khi được mách nét riêng của người thuê'));
    card.appendChild(el('div', 'hd-perk' + (perk ? ' on' : ''), (perk ? '✓ Ưu đãi: ' : '🔒 Thân từ ' + D().perkAt + ': ') + p.perk + ' · vắng chủ thì phòng trống mau có người'));

    card.appendChild(el('div', 'tcard-h', 'Làm gì ở đây'));
    const acts = el('div', 'hd-actions');
    for (const x of Lc().actions(cur)) {
      const label = x.label + (x.cost ? ' (' + U.moneyShort(x.cost) + ')' : '');
      const sub = !x.needOk ? (x.need === 'empty' ? 'Cần có phòng trống ở dãy này' : 'Dãy này chưa có ' + DTC.data.tenantTypes.find(t => 'type:' + t.id === x.need).name.toLowerCase())
        : x.wait ? (x.wait === 1 ? 'Mai ghé lại' : 'Còn ' + x.wait + ' ngày')
        : !x.money ? 'Không đủ tiền' : '+' + (cl >= D().slowAbove ? Math.max(1, Math.round(x.close / 2)) : x.close) + ' thân · ' + (x.note || (x.op === 'tip' ? 'nghe mách tin' : ''));
      const b = btn('hd-act', null, () => {
        const res = Lc().doAction(cur, x.id);
        if (!res) return;
        DTC.Sound.play(x.cost >= 100000 ? 'buy' : 'click');
        note = res.say || null;
        if (res.text) DTC.UI.toast(res.text, 4200);
        render();
      });
      b.appendChild(el('b', null, label));
      b.appendChild(el('span', null, sub));
      b.disabled = !x.ok;
      acts.appendChild(b);
    }
    card.appendChild(acts);
    card.appendChild(el('p', 'hd-tip', 'Khu này không có uy tín khu phố như hẻm 47, chỉ có ' + p.call + '. Lâu không ghé thì thân tụt ' + D().fade + ' mỗi tháng. ' + cap(p.call) + ' có việc nhờ thì giúp, thân lên nhanh hơn.'));
  }

  function open(id) {
    if (!Lc().met(id)) return;
    cur = id; note = null; greet = Lc().greet(id);
    DTC.state.locals.hi = DTC.state.locals.hi || {};
    DTC.state.locals.hi[id] = true;
    render();
    $('locals').hidden = false;
  }
  function close() { $('locals').hidden = true; cur = null; note = null; }

  DTC.module('LocalsPanel', {
    init() {
      DTC.UI.live('locals', render, ['day:start', 'money:change', 'local:change', 'viewer:arrive']);
      $('locals').addEventListener('click', e => { if (e.target.id === 'locals') close(); });
      DTC.on('local:tip', ({ id, text }) => DTC.UI.toast(cap(Lc().info(id).call) + ' mách: “' + text + '”', 7000));
      DTC.on('local:refer', ({ id, n }) => DTC.UI.toast(cap(Lc().info(id).call) + ' giới thiệu ' + (n > 1 ? n + ' người' : 'một người') + ' ghé xem phòng.', 4000));
      DTC.on('prop:change', () => close());
      DTC.on('special:waiting', ({ id, prop }) => {                      // Chương 4 Bước 5A: người đặc biệt khu mới chờ mình tới
        const d = DTC.Specials.data(id), n = Lc().of(prop), who = n ? cap(Lc().info(n).call) + ' nhắn' : 'Tin từ ' + DTC.Props.title(prop);
        DTC.UI.toast(who + ': “Có ' + d.call + ' hỏi thuê phòng bên ' + DTC.Props.title(prop) + ' đó. Ghé qua gặp nghen.” (Bản đồ có dấu !)', 7000);
      });
    },
    // Lần đầu đứng ở dãy có hàng xóm chính: nhắc bấm vào họ (lúc không có hộp nào)
    frame() {
      const s = DTC.state;
      if (!s || !s.locals || !DTC.Props.ready || DTC.Props.atHome || !DTC.Game.running || DTC.UI.modalOpen || DTC.UI.panelOpen) return;
      const id = Lc().of(DTC.Props.cur);
      if (!id || !Lc().met(id)) return;
      s.locals.hi = s.locals.hi || {};
      if (s.locals.hi[id]) return;
      s.locals.hi[id] = true;
      const p = Lc().info(id);
      DTC.UI.toast(cap(p.call) + ' (' + p.role.toLowerCase() + ') là hàng xóm chính ở đây. Bấm vào ' + p.call + ' để ghé chơi, thân rồi có ưu đãi.', 7000);
    },
    open,
    close,
    get isOpen() { return !$('locals').hidden; },
  });
})();
