// Album người thuê (nút "Sổ người thuê" ở thanh dưới). Dừng game khi mở.
//   Đang ở · Đã dọn đi · Quan hệ trong dãy.
//   Mỗi người có dòng thời gian (V2 Bước 3, js/systems/life.js): dọn vào, ký hợp đồng, ra trường, yêu, cưới, có con, dọn đi…
//   Mốc nào đổi ngoại hình thì có ảnh chân dung lúc đó (đổi trang phục, địu em bé…).
//   Chương 4 (Bước 7A, có từ hai dãy): nút chọn dãy ở trên, cả bảng vẽ trong Props.run(dãy chọn) (người thuê, sổ đã dọn đi, quan hệ là của từng dãy).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const REASON = { khongHaiLong: 'không hài lòng', biMoiDi: 'bị mời đi', veQue: 'về quê không quay lại', tronNo: 'trốn nợ', oChung: 'dọn sang ở chung với người yêu',
    vanPhongMoi: 'dọn sang văn phòng lớn', chuyenDi: 'chuyển đi gần chỗ làm', troXanh: 'nhảy sang Trọ Xanh', hetHan: 'hết hạn thuê ngắn hạn', thiXong: 'thi xong về quê',
    nghiHe: 'trả phòng về quê nghỉ hè', matViec: 'mất việc, về quê', raTruong: 'ra trường đi làm', oMay: 'nhảy sang Ổ Mây', boHoc: 'bỏ học về quê' };
  const stars = n => n.toFixed(1).replace('.', ',') + '★';
  let tab = 'now';

  function row(look, title, lines, life) {
    const r = el('div', 'me-row album-row');
    const face = el('div', 'me-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(look, 'binh'), 0.4));
    r.appendChild(face);
    const mid = el('div', 'me-mid');
    mid.appendChild(el('div', 'me-name', title));
    for (const [cls, text] of lines) if (text) mid.appendChild(el('div', cls, text));
    if (life && life.length) mid.appendChild(timeline(life));
    r.appendChild(mid);
    return r;
  }

  // Dòng thời gian: mốc có ngoại hình thì kèm ảnh nhỏ
  function timeline(life) {
    const tl = el('div', 'tl');
    for (const x of life) {
      const it = el('div', 'tl-item' + (x.look ? ' pic' : ''));
      if (x.look) it.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(x.look, 'vui'), 0.28));
      const tx = el('span', null);
      tx.appendChild(el('b', null, DTC.Clock.label(x.m) + ' '));
      tx.appendChild(el('span', null, x.text));
      it.appendChild(tx);
      tl.appendChild(it);
    }
    return tl;
  }

  let prop = null;             // Chương 4: dãy đang xem (null = dãy đang đứng)
  function render() {
    const P = DTC.Props, card = $('book-card');
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Album người thuê'));
    if (!P.many) { body(card); return; }
    if (!prop || !P.has(prop)) prop = P.cur;
    const days = el('div', 'tcard-actions mg-days');
    for (const id of P.owned) {
      const label = (id === P.cur ? '📍 ' : '') + (id === P.home ? 'Hẻm 47' : P.title(id));
      days.appendChild(btn('pill btn' + (prop === id ? ' on' : ''), label, () => { if (prop === id) return; DTC.Sound.play('click'); prop = id; render(); }));
    }
    card.appendChild(days);
    P.run(prop, () => body(card));
  }

  function body(card) {
    const s = DTC.state;
    const months = (from, to) => Math.max(1, to - from + 1);
    const now = DTC.Tenants.list().sort((a, b) => a.room.localeCompare(b.room));

    const tabs = el('div', 'tcard-actions album-tabs');
    for (const [id, label] of [['now', 'Đang ở (' + now.length + ')'], ['left', 'Đã dọn đi (' + s.book.length + ')'], ['rel', 'Quan hệ']]) {
      tabs.appendChild(btn('pill btn' + (tab === id ? ' on' : ''), label, () => { DTC.Sound.play('click'); tab = id; render(); }));
    }
    card.appendChild(tabs);

    if (tab === 'now') {
      if (!now.length) card.appendChild(el('p', 'me-note', 'Chưa có ai.'));
      for (const t of now) {
        const type = DTC.Tenants.typeOf(t);
        card.appendChild(row(t.look, t.room + ' · ' + cap(t.call), [
          ['me-sub', type.name + ' · ở từ ' + DTC.Clock.label(t.since) + ' · ' + U.moneyShort(t.rent) + '/tháng · hài lòng ' + t.happy],
          ['me-sub', DTC.Life.stageText(t) || ''],
          ['me-sub', DTC.Tenants.traitsOf(t).map(x => x.name).join(', ')],
          ['me-sub bad', t.owedAmount ? 'Đang nợ ' + U.money(t.owedAmount) : ''],
          ['me-sub bad', t.leavingAt != null ? 'Sắp dọn đi' : ''],
        ], t.life));
      }
    } else if (tab === 'left') {
      if (!s.book.length) card.appendChild(el('p', 'me-note', 'Chưa có ai dọn đi.'));
      for (const b of s.book.slice().reverse()) {
        const type = DTC.data.tenantTypes.find(x => x.id === b.type);
        card.appendChild(row(b.look, cap(b.call) + ' · ' + b.room, [
          ['me-sub', type.name + ' · ' + DTC.Clock.label(b.from) + ' → ' + DTC.Clock.label(b.to) + ' (' + months(b.from, b.to) + ' tháng) · ' + (REASON[b.reason] || b.reason)],
          ['me-sub', b.review ? stars(b.review.stars) + ' “' + b.review.text + '”' : ''],
          ['me-sub bad', b.unpaid ? 'Quỵt ' + U.money(b.unpaid) : ''],
          ['me-sub', b.returned === true ? 'Đã quay lại xem phòng' : ''],
        ], b.life));
      }
    } else {
      if (now.length < 2) card.appendChild(el('p', 'me-note', 'Cần ít nhất hai người ở.'));
      for (let i = 0; i < now.length; i++) for (let j = i + 1; j < now.length; j++) {
        const a = now[i], b = now[j], rel = DTC.Neighbors.rel(a.id, b.id), place = DTC.Neighbors.where(a.room, b.room);
        const line = el('div', 'me-mood');
        line.appendChild(DTC.Icons.html(DTC.Neighbors.icon(rel)));
        line.appendChild(el('span', null, ' ' + a.room + ' ' + cap(a.call) + ' — ' + b.room + ' ' + b.call + (place ? ' · ' + place : '')));
        line.appendChild(el('span', 'why', ' · quan hệ ' + (rel > 0 ? '+' : '') + rel + (rel >= 8 && DTC.Life.on ? ' · sắp thành đôi?' : '')));
        card.appendChild(line);
      }
    }

    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); $('book').hidden = true; }));
    card.appendChild(foot);
  }

  DTC.module('Book', {
    init() {
      $('book').addEventListener('click', e => { if (e.target.id === 'book') $('book').hidden = true; });   // bấm ra ngoài: đóng
      DTC.UI.live('book', render, ['day:start', 'tenant:in', 'tenant:out', 'rel:change', 'trait:reveal', 'prop:change']);   // bảng không dừng game: có chuyện thì vẽ lại
    },
    // id (Chương 4): mở sẵn dãy đó (mặc định dãy đang đứng) · which: 'now' | 'left' | 'rel'
    open(id, which) {
      prop = id || null;
      if (which) tab = which;
      render();
      $('book').hidden = false;
    },
  });
})();
