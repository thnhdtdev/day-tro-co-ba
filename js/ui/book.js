// Sổ người thuê: ai đang ở, ai từng ở, ở bao lâu, vì sao đi, review để lại.
// Mở bằng nút "Sổ người thuê" ở thanh dưới. Dừng game khi mở.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const REASON = { khongHaiLong: 'không hài lòng', biMoiDi: 'bị mời đi', veQue: 'về quê không quay lại', tronNo: 'trốn nợ' };
  const stars = n => n.toFixed(1).replace('.', ',') + '★';

  function row(look, title, lines) {
    const r = el('div', 'me-row');
    const face = el('div', 'me-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(look, 'binh'), 0.4));
    r.appendChild(face);
    const mid = el('div', 'me-mid');
    mid.appendChild(el('div', 'me-name', title));
    for (const [cls, text] of lines) if (text) mid.appendChild(el('div', cls, text));
    r.appendChild(mid);
    return r;
  }

  function render() {
    const s = DTC.state, card = $('book-card');
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Sổ người thuê'));
    const months = (from, to) => Math.max(1, to - from + 1);

    card.appendChild(el('div', 'me-h', 'Đang ở'));
    const now = DTC.Tenants.list().sort((a, b) => a.room.localeCompare(b.room));
    if (!now.length) card.appendChild(el('p', 'me-note', 'Chưa có ai.'));
    for (const t of now) {
      const type = DTC.Tenants.typeOf(t);
      card.appendChild(row(t.look, t.room + ' · ' + cap(t.call), [
        ['me-sub', type.name + ' · ở từ tháng ' + DTC.Clock.monthOf(t.since) + ' · ' + U.moneyShort(t.rent) + '/tháng · hài lòng ' + t.happy],
        ['me-sub', DTC.Tenants.traitsOf(t).map(x => x.name).join(', ')],
        ['me-sub bad', t.owedAmount ? 'Đang nợ ' + U.money(t.owedAmount) : ''],
        ['me-sub bad', t.leavingAt != null ? 'Sắp dọn đi' : ''],
      ]));
    }

    // Quan hệ trong dãy: mọi cặp đang ở
    if (now.length > 1) {
      card.appendChild(el('div', 'me-h', 'Quan hệ trong dãy'));
      for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
        const a = now[i], b = now[j], rel = DTC.Neighbors.rel(a.id, b.id), near = DTC.Neighbors.adjacent(a.room, b.room);
        const line = el('div', 'me-mood');
        line.appendChild(DTC.Icons.html(DTC.Neighbors.icon(rel)));
        line.appendChild(el('span', null, ' ' + a.room + ' ' + cap(a.call) + ' — ' + b.room + ' ' + b.call + (near ? ' · sát vách' : '')));
        line.appendChild(el('span', 'why', ' · quan hệ ' + (rel > 0 ? '+' : '') + rel));
        card.appendChild(line);
      }
    }

    card.appendChild(el('div', 'me-h', 'Đã dọn đi'));
    if (!s.book.length) card.appendChild(el('p', 'me-note', 'Chưa có ai dọn đi.'));
    for (const b of s.book.slice().reverse()) {
      const type = DTC.data.tenantTypes.find(x => x.id === b.type);
      card.appendChild(row(b.look, cap(b.call) + ' · ' + b.room, [
        ['me-sub', type.name + ' · tháng ' + DTC.Clock.monthOf(b.from) + ' → ' + DTC.Clock.monthOf(b.to) + ' (' + months(b.from, b.to) + ' tháng) · ' + (REASON[b.reason] || b.reason)],
        ['me-sub', b.review ? stars(b.review.stars) + ' “' + b.review.text + '”' : ''],
        ['me-sub bad', b.unpaid ? 'Quỵt ' + U.money(b.unpaid) : ''],
      ]));
    }
    const foot = el('div', 'me-foot');
    const close = el('button', 'big-btn', 'Đóng');
    close.type = 'button';
    close.addEventListener('click', () => { DTC.Sound.play('click'); $('book').hidden = true; DTC.Game.release('book'); });
    foot.appendChild(close);
    card.appendChild(foot);
  }

  DTC.module('Book', {
    open() {
      render();
      $('book').hidden = false;
      DTC.Game.hold('book');
    },
  });
})();
