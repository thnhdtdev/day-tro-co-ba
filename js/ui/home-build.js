// Bảng Sắm đồ ở Nhà mình: ngăn kéo dưới màn hình, vừa nhìn nhà vừa mua (người dùng thấy kiểu này dễ nhìn hơn bảng giữa màn hình).
//   Mở bằng nút "Sắm đồ" ở thanh dưới khi ở nhà (ngoài xóm hay trong nhà). #stage.building ẩn thanh dưới, khung nhiệm vụ;
//   DTC.Render.pad chừa đáy bằng chiều cao ngăn kéo; mở thì tự thu nhỏ cho cả nhà nằm gọn phía trên (đóng thì trả nấc cũ).
//   Trên: tên bảng + nút Di chuyển (trong nhà: kéo đồ đổi chỗ, như Bố trí), Nhà & hạng (bảng Mua sắm đầy đủ: hạng nhà, sửa / xây nhà,
//     Thân xóm, lọc), Xong. Dưới đó: tab theo khu (số món, chấm xanh = có món mua được ngay).
//   Hàng thẻ (cuộn ngang, nút ‹ ›): mỗi món một thẻ: hình cấp kế tiếp, tên, giá (đỏ nếu thiếu tiền, Khoá nếu chưa đủ cấp nhà), +Sang.
//   Bấm thẻ (hay bấm món trong cảnh khi bảng đang mở) → hàng các cấp của món đó: đang dùng, mua thẳng cấp nào cũng được.
//     Món đó sáng lên trong cảnh; trong nhà thì khung nhìn dời qua phòng có món (InsideScene.focus).
//   Bảng không dừng game (DTC.UI.live vẽ lại khi tiền đổi, mua đồ…).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const D = () => DTC.data.home;
  const H = () => DTC.Home;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let tab = 'pk', pick = null, scroll = 0, first = false;   // first: lần vẽ đầu sau khi mở / đổi cảnh thì canh lại khung nhìn

  const box = () => $('home-build');
  const isOpen = () => !box().hidden;
  const rooms = () => D().rooms.filter(r => D().slots.some(x => x.room === r.id));
  const slots = id => D().slots.filter(x => x.room === id);
  const next = x => { const cur = H().level(x.id); return cur + 1 < x.lv.length ? cur + 1 : -1; };
  const canBuy = x => { const L = next(x); return L > 0 && H().check(x.id, L).ok; };

  // Hình món: phóng theo số nguyên cho vừa khung (khung cao khoảng 18 đơn vị giao diện)
  function pic(id, L) {
    const src = DTC.HomeArt.preview(id, L), p = el('div', 'sd-pic');
    p.appendChild(DTC.UI.pixelImage(src, Math.min(1, 28 / src.width, 18.5 / src.height)));
    return p;
  }

  // ---------- Hàng thẻ các món trong tab ----------
  function card(x) {
    const cur = H().level(x.id), L = next(x), max = L < 0, c = max ? null : H().check(x.id, L);
    const st = max ? 'max' : c.lock ? 'lock' : c.ok ? 'ok' : 'poor';
    const b = btn('sd-card ' + st + (pick === x.id ? ' on' : ''), null, () => { DTC.Sound.play('click'); choose(x.id); });
    b.appendChild(pic(x.id, max ? cur : L));
    b.appendChild(el('div', 'sd-name', max ? x.lv[cur].name : x.lv[L].name));
    b.appendChild(el('div', 'sd-sub', x.name + (cur ? ' · đang cấp ' + cur : '')));
    b.appendChild(el('div', 'sd-price', max ? 'Tốt nhất rồi' : c.lock ? 'Khoá' : U.moneyShort(H().cost(x.id, L))));
    if (!max) b.appendChild(el('div', 'sd-sang', c.lock ? c.why : '+' + x.w + ' Sang' + (x.lv[L].monthly ? ' · ' + U.moneyShort(x.lv[L].monthly) + '/tháng' : '')));
    if (!max && !c.ok) b.title = c.why;
    return b;
  }
  // ---------- Hàng các cấp của một món ----------
  function levelCard(x, L) {
    const cur = H().level(x.id), it = x.lv[L], c = L > cur ? H().check(x.id, L) : null;
    const st = L === cur ? 'cur' : L < cur ? 'past' : c.lock ? 'lock' : c.ok ? 'ok' : 'poor';
    const d = el('div', 'sd-card sd-lv ' + st);
    d.appendChild(el('div', 'sd-tag', L === cur ? 'Đang dùng' : 'Cấp ' + L));
    d.appendChild(pic(x.id, L));
    d.appendChild(el('div', 'sd-name', it.name));
    if (L > cur) {
      d.appendChild(el('div', 'sd-sang', '+' + x.w * (L - cur) + ' Sang' + (it.monthly ? ' · ' + U.moneyShort(it.monthly) + '/tháng' : '')));
      const b = btn('big-btn small sd-buy', c.lock ? 'Khoá' : 'Mua ' + U.moneyShort(H().cost(x.id, L)), () => buy(x, L));
      b.disabled = !c.ok;
      if (!c.ok) d.appendChild(el('div', 'sd-why', c.why));
      d.appendChild(b);
    } else d.appendChild(el('div', 'sd-sub', L === cur ? (it.monthly ? 'Tốn ' + U.moneyShort(it.monthly) + '/tháng' : 'Sang ' + x.w * L) : 'Đã có đồ tốt hơn'));
    if (it.fx) d.title = it.fx;
    return d;
  }
  function buy(x, L) {
    const r = H().buy(x.id, L);
    if (!r.ok) { DTC.UI.toast(r.why); return; }
    DTC.Sound.play('buy');
    DTC.UI.toast('Nhà mình có ' + x.lv[L].name.toLowerCase() + '!');
    render();
  }

  function render() {
    const b = box();
    const old = b.querySelector('.sd-strip');
    if (old) scroll = old.scrollLeft;
    b.innerHTML = '';
    // trên: tên + nút
    const top = el('div', 'sd-top');
    const t = el('div', 'sd-title'); t.appendChild(el('span', 'px-icon hammer')); t.appendChild(el('span', null, 'SẮM ĐỒ'));
    t.appendChild(el('span', 'sd-money', U.money(DTC.state.money)));
    top.appendChild(t);
    const acts = el('div', 'sd-acts');
    if (DTC.Render.where === 'trong') {
      const on = DTC.InsideScene.arrange;
      acts.appendChild(btn('pill btn sd-act' + (on ? ' on' : ''), on ? 'Đang dời đồ' : 'Di chuyển', () => { DTC.Sound.play('click'); DTC.HomePanel.arrange(!DTC.InsideScene.arrange); render(); }));
    }
    acts.appendChild(btn('pill btn sd-act', 'Nhà & hạng', () => { DTC.Sound.play('click'); DTC.HomePanel.openShop(); }));
    acts.appendChild(btn('big-btn small sd-done', 'XONG', () => { DTC.Sound.play('click'); close(); }));
    top.appendChild(acts);
    b.appendChild(top);
    // tab
    const tabs = el('div', 'sd-tabs');
    for (const r of rooms()) {
      const list = slots(r.id), n = list.filter(canBuy).length;
      const tb = btn('sd-tab' + (tab === r.id && !pick ? ' on' : ''), null, () => { DTC.Sound.play('click'); tab = r.id; pick = null; scroll = 0; select(null); render(); });
      tb.appendChild(el('span', null, r.name));
      tb.appendChild(el('span', 'sd-count' + (n ? ' can' : ''), String(list.length)));
      if (n) tb.title = n + ' món mua được ngay';
      tabs.appendChild(tb);
    }
    b.appendChild(tabs);
    // hàng thẻ
    const row = el('div', 'sd-row');
    const strip = el('div', 'sd-strip');
    if (pick) {
      const x = H().slot(pick);
      const back = btn('sd-card sd-back', null, () => { DTC.Sound.play('click'); pick = null; scroll = 0; select(null); render(); });
      back.appendChild(el('div', 'sd-arrow'));
      back.appendChild(el('div', 'sd-name', x.name));
      back.appendChild(el('div', 'sd-sub', 'Về ' + D().rooms.find(r => r.id === x.room).name.toLowerCase()));
      if (pick === 'mt-son' && H().level(pick) >= 2) back.appendChild(btn('pill btn sd-mini', 'Chọn màu', () => DTC.HomePanel.openItem(pick)));
      strip.appendChild(back);
      for (let L = 0; L < x.lv.length; L++) strip.appendChild(levelCard(x, L));
    } else for (const x of slots(tab)) strip.appendChild(card(x));
    const nav = (d, txt) => btn('sd-nav ' + txt, '', () => strip.scrollBy({ left: d * strip.clientWidth * 0.8, behavior: 'smooth' }));
    row.appendChild(nav(-1, 'left'));
    row.appendChild(strip);
    row.appendChild(nav(1, 'right'));
    b.appendChild(row);
    const px = pick && H().slot(pick), nL = px ? next(px) : -1;
    b.appendChild(el('div', 'sd-hint', px
      ? (px.lv[nL > 0 ? nL : H().level(pick)].fx || 'Mua thẳng cấp nào cũng được, đồ cũ bán ve chai trừ vào giá.')
      : 'Bấm vào món để xem các cấp và mua' + (DTC.Render.where === 'trong' ? ' · bấm đồ trong nhà cũng được · Di chuyển để kéo đồ đổi chỗ' : ' · bấm đồ trong cảnh cũng được')));
    strip.scrollLeft = scroll;
    requestAnimationFrame(() => { strip.scrollLeft = scroll; fit(first); first = false; });
  }

  // Món đang chọn sáng lên trong cảnh; trong nhà thì dời khung nhìn tới phòng đó
  function select(id) {
    if (DTC.HomeScene) DTC.HomeScene.selected = id;
    if (id && DTC.InsideScene && DTC.InsideScene.focus) DTC.InsideScene.focus(id);
  }
  function choose(id) {
    const x = H().slot(id);
    if (!x) return;
    pick = id; tab = x.room; scroll = 0;
    select(id);
    render();
  }

  // Chừa đáy cho cảnh bằng chiều cao ngăn kéo (đổi ra điểm cảnh). auto: lúc mở / đổi cảnh thì tự thu nhỏ từng nấc
  //   tới khi cả nhà vừa phần trên ngăn kéo (nhớ nấc cũ, đóng bảng thì trả lại), rồi canh nhà vào giữa chỗ còn thấy.
  let saved = null;
  function fit(auto) {
    const R = DTC.Render, st = $('stage');
    if (!isOpen()) {
      st.style.setProperty('--hb-h', '0px');
      if (saved === null && !R.pad) return;
      R.pad = 0;
      if (saved !== null && R.zoom !== saved) { R.zoom = saved; R.resize(); } else R.place();
      saved = null;
      return;
    }
    const px = st.clientHeight - box().offsetTop;
    st.style.setProperty('--hb-h', box().offsetHeight + 'px');
    const padAt = () => Math.ceil(px / R.view.u);
    if (auto) {
      if (saved === null) saved = R.zoom;
      // phần cần thấy: trong nhà cả mặt bằng; ngoài xóm từ mái tới mép hẻm (bỏ bớt mặt đường)
      const b = R.where === 'trong' ? DTC.data.inside.bounds : { top: DTC.data.home.bounds.top + 10, bottom: 182 }, need = b.bottom - b.top;
      const hud = () => $('hud').offsetHeight / R.view.u;   // thanh trên cũng che
      for (let z = saved; z >= R.zoomRange.min; z--) {
        if (R.zoom !== z) { R.zoom = z; R.resize(); }
        if (R.view.H - padAt() - hud() >= need) break;
      }
      R.pad = padAt();
      // nhà nằm giữa khoảng thấy được (dưới thanh trên, trên ngăn kéo)
      const top = (b.top + b.bottom) / 2 - (hud() + R.view.H - R.pad) / 2;
      R.cam = { cx: R.view.left + R.view.W / 2, cy: top + R.view.H / 2 };
      R.place();
      return;
    }
    if (R.pad !== padAt()) { R.pad = padAt(); R.place(); }
  }

  function open(id) {
    if (DTC.HomePanel) DTC.HomePanel.closeAll();
    if (DTC.PetPanel) DTC.PetPanel.close();
    box().hidden = false;
    $('stage').classList.add('building');
    first = true;
    if (id) choose(id); else render();
  }
  function close() {
    if (!isOpen()) return;
    box().hidden = true;
    pick = null;
    select(null);
    $('stage').classList.remove('building');
    if (DTC.InsideScene && DTC.InsideScene.arrange) DTC.HomePanel.arrange(false);
    fit();
  }

  DTC.module('HomeBuild', {
    init() {
      DTC.UI.live('home-build', render, ['day:start', 'money:change', 'home:buy', 'home:tier', 'home:build', 'home:owned']);
      // Đổi cảnh khi bảng đang mở: nơi cũ nhớ lại nấc phóng trước khi mở bảng, nơi mới canh lại từ đầu
      DTC.on('place:change', ({ place, from }) => {
        if (!isOpen()) return;
        const R = DTC.Render;
        if (saved !== null && R.saved[from]) R.saved[from].zoom = saved;
        saved = null; R.pad = 0; R.place();
        if (place === 'day') { close(); return; }
        first = true; render();
      });
      window.addEventListener('resize', () => { if (isOpen()) requestAnimationFrame(() => fit(false)); });
      DTC.on('view:zoom', () => { if (isOpen()) fit(false); });
    },
    get open() { return isOpen(); },
    show: open,
    close,
    toggle() { if (isOpen()) close(); else open(); },
    // Bấm món trong cảnh khi bảng đang mở: hiện các cấp của món đó ngay trong bảng
    pickSlot(id) { if (!isOpen()) return false; DTC.Sound.play('click'); choose(id); return true; },
    refresh() { if (isOpen()) render(); },
  });
})();
