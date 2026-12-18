// Bảng Người làm ở Nhà mình (logic js/systems/helpers.js, Bước 5C). Nút "Người làm" ở thanh dưới khi đã có nhà phố (cấp 2).
//   Mỗi người: chân dung, lương, giờ làm, tác dụng, Thuê / Cho nghỉ (bấm hai lần). Bảng không dừng game (DTC.UI.live).
//   Bước 7C: anh Tài tài xế (cần ô tô), chú Hùng bảo vệ (biệt thự).
//   Bấm vào người làm trong cảnh ('helper:tap') thì họ nói một câu.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const HP = () => DTC.Helpers;
  const D = () => DTC.data.helpers;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let confirmFire = null;
  const hh = h => Math.floor(h) + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0');
  // [[18, 24], [0, 6]] → 18:00–6:00 (ca đêm qua nửa đêm)
  function hours(list) {
    const L = list.map(x => x.slice()), i = L.findIndex(x => x[1] === 24), j = L.findIndex(x => x[0] === 0);
    if (i >= 0 && j >= 0 && i !== j) { L[i][1] = L[j][1]; L.splice(j, 1); }
    return L.map(([a, b]) => hh(a) + '–' + hh(b)).join(', ');
  }

  function render() {
    const card = $('helpers-card'), S = DTC.state.home.helpers || {};
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, 'Người làm'));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    card.appendChild(el('p', 'rp-note', 'Lương trả cuối tháng theo số ngày làm (như người trông tiệm). Đang trả ' + U.moneyShort(HP().monthly) + '/tháng. Tài xế cần có ô tô, bảo vệ cần biệt thự.'));
    for (const x of D().list) {
      const r = el('div', 'up-row'), pic = el('div', 'up-pic hm-pic');
      pic.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed(x.look), 'vui'), 0.9));
      r.appendChild(pic);
      const mid = el('div', 'rp-mid'), st = S[x.id];
      mid.appendChild(el('div', 'rp-name', x.name + ' · ' + U.moneyShort(x.wage) + '/tháng'));
      mid.appendChild(el('div', 'rp-note', x.note + ' Giờ làm: ' + hours(x.hours) + '.'));
      mid.appendChild(el('div', 'rp-note next', x.fx.join(' · ')));
      if (st) {
        const bits = ['Làm ' + st.days + ' ngày tháng này (lương ' + U.moneyShort(HP().wageFor(x.id, st.days)) + ')'];
        if (st.off > 0) bits.push('đang nghỉ phép còn ' + st.off + ' ngày');
        if (st.adv > 0) bits.push('còn trừ ứng ' + U.moneyShort(st.adv));
        mid.appendChild(el('div', 'rp-note', bits.join(' · ') + '.'));
      }
      r.appendChild(mid);
      if (st) {
        const sure = confirmFire === x.id;
        r.appendChild(btn('big-btn small alt', sure ? 'Bấm lần nữa để cho nghỉ' : 'Cho nghỉ', () => {
          if (!sure) { confirmFire = x.id; DTC.Sound.play('click'); render(); return; }
          confirmFire = null;
          if (HP().fire(x.id)) { DTC.Sound.play('click'); DTC.UI.toast(D().fire[x.id], 4500); render(); }
        }));
      } else {
        const c = HP().hireCheck(x.id);
        const b = btn('big-btn small', 'Thuê', () => {
          if (!HP().hire(x.id).ok) return;
          DTC.Sound.play('party');
          DTC.UI.toast(x.call.charAt(0).toUpperCase() + x.call.slice(1) + ': ' + D().hire[x.id], 5000);
          render();
        });
        b.disabled = !c.ok;
        if (!c.ok) { b.title = c.why; if (c.lock) mid.appendChild(el('div', 'rp-note sv-warn', c.why)); }
        r.appendChild(b);
      }
      card.appendChild(r);
    }
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }
  function open() {
    if (DTC.PetPanel) DTC.PetPanel.close();
    if (DTC.XePanel) DTC.XePanel.close();
    if (DTC.HomePanel) DTC.HomePanel.closeAll();
    confirmFire = null; render(); $('helpers').hidden = false;
  }
  function close() { $('helpers').hidden = true; confirmFire = null; }
  // nút chỉ hiện từ nhà phố
  function sync() { const b = $('btn-helpers'); if (b) b.style.display = DTC.state && DTC.state.home && DTC.state.home.tier >= 2 ? '' : 'none'; }

  DTC.module('HelperPanel', {
    init() {
      $('btn-helpers').addEventListener('click', () => { DTC.Sound.play('click'); if ($('helpers').hidden) open(); else close(); });
      $('helpers').addEventListener('click', e => { if (e.target.id === 'helpers') close(); });
      DTC.UI.live('helpers', render, ['day:start', 'money:change', 'helper:change', 'home:tier', 'xe:change']);
      DTC.on('helper:tap', ({ id }) => {
        const x = HP().info(id);
        if (!x) return;
        DTC.Sound.play('click');
        DTC.UI.toast(x.call.charAt(0).toUpperCase() + x.call.slice(1) + ': ' + U.pick(D().talk[id]), 3500);
      });
      DTC.on('helper:back', ({ id }) => { if (id === 'giup-viec') DTC.UI.toast('Dì Hai về lại rồi, xách theo mứt dừa với bánh tét Bến Tre.', 4500); });
      for (const ev of ['game:new', 'game:loaded', 'home:tier', 'place:change']) DTC.on(ev, sync);
      DTC.on('place:change', close);
      window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || DTC.UI.modalOpen || DTC.UI.typing(e)) return;
        if (!$('helpers').hidden) close();
      });
    },
    open,
    close,
    sync,
  });
})();
