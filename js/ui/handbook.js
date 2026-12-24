// Sổ tay chủ trọ (nút ? trên thanh trên): các mục ngắn về cách chơi, lời ở data/tips.js (book).
//   Máy tính: danh sách mục bên trái, nội dung bên phải. Điện thoại: hàng mục ở trên (cuộn ngang), nội dung dưới.
//   Mục của tính năng chưa mở (Chương 2, Trọ Xanh, Nhà mình chưa về lần nào, quán khu chưa có dãy ở đó) thì khoá. Đang ở Nhà mình thì mở Sổ tay vào mục Nhà mình, đang trong quán thì mục quán đó. Nút xem lại hướng dẫn tháng đầu.
//   Mở từ chỉ dẫn (tips.js) thì mở đúng mục. Đang mở thì thời gian đứng yên (lý do 'handbook').
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const icon = name => { const s = el('span', 'px-icon ' + name); s.setAttribute('aria-hidden', 'true'); return s; };
  let cur = null;
  const SHOP_BOOK = { quan: 'quan-com', cafe: 'cafe-sach', cantin: 'can-tin', oc: 'quan-oc' };   // cảnh trong quán (Render.where) → mục Sổ tay

  const homeMet = () => !!(DTC.state && DTC.state.home && DTC.state.home.met);
  // lockProp: mục của quán theo khu (Chương 4) khoá tới khi có dãy ở khu đó (lockWhy: lời khi khoá)
  const ownsProp = id => !!(DTC.Props && DTC.Props.has(id));
  const locked = x => (x.lock && !DTC.Chapters.has(x.lock)) || (x.lockRival && !(DTC.Rival && DTC.Rival.open) && !(DTC.state && DTC.state.rival && DTC.state.rival.sold) && DTC.Chapters.n < 3) || (x.lockHome && !homeMet())
    || (x.lockProp && !ownsProp(x.lockProp));
  const lockCh = x => { const c = DTC.data.chapters.find(c => (c.unlocks || []).includes(x.lock)); return c ? c.n : 2; };   // chương mở tính năng
  const lockText = x => (x.lockProp && (!x.lock || DTC.Chapters.has(x.lock)) ? x.lockWhy : x.lockRival ? 'Mở khi Trọ Xanh khai trương (giữa Chương 2).' : x.lockHome ? 'Mở khi về Nhà mình lần đầu (nút Nhà mình ở thanh dưới).' : 'Mở ở Chương ' + lockCh(x) + '.');

  function render() {
    const card = $('handbook-card'), list = DTC.data.tips.book;
    if (!list.some(x => x.id === cur)) cur = list[0].id;
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Sổ tay chủ trọ'));
    const wrap = el('div', 'hb-wrap');
    const nav = el('div', 'hb-nav');
    for (const x of list) {
      const lk = locked(x);
      const b = btn('hb-tab' + (x.id === cur ? ' on' : '') + (lk ? ' locked' : ''), '', () => { DTC.Sound.play('click'); cur = x.id; render(); });
      b.appendChild(icon(x.icon));
      b.appendChild(el('span', null, x.title));
      if (lk) b.appendChild(el('span', 'hb-lock', '🔒'));
      nav.appendChild(b);
    }
    wrap.appendChild(nav);
    const x = list.find(y => y.id === cur), body = el('div', 'hb-body');
    const h = el('div', 'hb-h'); h.appendChild(icon(x.icon)); h.appendChild(el('b', null, x.title));
    body.appendChild(h);
    if (locked(x)) body.appendChild(el('p', 'hb-locked', '🔒 ' + lockText(x)));
    else {
      const ul = el('ul', 'hb-lines');
      for (const line of x.lines) ul.appendChild(el('li', null, line));
      body.appendChild(ul);
    }
    wrap.appendChild(body);
    card.appendChild(wrap);
    const foot = el('div', 'hb-foot');
    foot.appendChild(btn('big-btn small alt', 'Xem lại hướng dẫn', () => { close(); DTC.Tutorial.start(); }));
    foot.appendChild(btn('big-btn small alt', 'Góp ý / báo lỗi', () => { DTC.Sound.play('click'); close(); DTC.Feedback.open(); }));
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    const on = nav.querySelector('.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function close() { $('handbook').hidden = true; }

  DTC.module('Handbook', {
    init() {
      $('btn-help').addEventListener('click', () => { DTC.Sound.play('click'); this.open(); });
      $('handbook').addEventListener('click', e => { if (e.target.id === 'handbook') close(); });   // bấm ra ngoài: đóng
    },
    open(id) {
      if (id) cur = id;
      else if (DTC.Render && (DTC.Render.where === 'home' || DTC.Render.where === 'trong') && !/^nha-/.test(cur || '')) cur = 'nha-minh';
      else if (DTC.Render && SHOP_BOOK[DTC.Render.where]) cur = DTC.Render.where === 'quan' && DTC.QuanLauScene && DTC.QuanLauScene.on ? 'lau-ghep' : DTC.Render.where === 'cantin' && DTC.CantinRoofScene && DTC.CantinRoofScene.on ? 'san-toi' : SHOP_BOOK[DTC.Render.where];   // đang trong quán: mở mục quán đó (trên lầu ở ghép: mục lầu · trên sân thượng: mục Sân thượng tối)
      render();
      $('handbook').hidden = false;
      const on = document.querySelector('#handbook .hb-tab.on');                 // lúc render chưa hiện nên chưa cuộn được: cuộn lại tới mục đang mở
      if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    },
    close,
  });
})();
