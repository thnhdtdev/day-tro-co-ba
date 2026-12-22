// Giao diện căn tin văn phòng (KICH-BAN-QUAN.md mục C). Logic: js/systems/cantin.js, cảnh trong quán: js/gfx/cantin-scene.js.
//   Đứng ở Phố TT, đã thuê: bấm bảng CĂN TIN ở sảnh trái Toà nhà Sao Mai (lô toaVP) → tối dần rồi vào trong (place 'cantin', #stage.at-cantin).
//   Trong quán: thanh dưới #cantin-bar (Ra ngoài · Quán); nút nhỏ góc trái dưới (#cantin-chip): Bán · Dọn bàn.
//   Bảng #cantin: sao căn tin, review mới, hôm nay bán bao nhiêu, khách bỏ đi vì sao, buổi + thực đơn, tiền thuê. Không dừng game (DTC.UI.live).
//   Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Ct = () => DTC.Cantin;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const inside = () => DTC.Render.where === 'cantin';
  const near = () => !!DTC.Props && DTC.Props.cur === Ct().data.prop;
  const hh = v => Math.floor(v) + 'h' + (v % 1 ? String(Math.round(v % 1 * 60)).padStart(2, '0') : '');
  const stars = v => { const f = Math.round(v); return '★'.repeat(f) + '☆'.repeat(5 - f); };
  let busy = false;

  function lot() {
    const Q = Ct().data;
    if (!DTC.Props || DTC.Props.cur !== Q.prop) return null;
    return (DTC.data.house.lots || []).find(L => L.kind === Q.lotKind) || null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-cantin', place === 'cantin');
      lastChip = '';
      if (place === 'cantin') arrive();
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
    const p = DTC.state.cantin;
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Khách văn phòng xếp hàng trước quầy: bấm khách (hoặc nút Bán) để thu tiền rồi làm món. Khách đếm từng giây: nhanh thì khen, chậm thì chê, sao căn tin lên xuống mạnh. Ăn xong để hộp lại trên bàn: bấm bàn để dọn.', 10000);
      return;
    }
    if (!Ct().open()) DTC.UI.toast('Căn tin mở ' + Ct().hours[0] + 'h – ' + Ct().hours[1] + 'h. Giờ này chưa có khách.', 3500);
    else if (Ct().weekend()) DTC.UI.toast('Cuối tuần toà vắng, căn tin gần như không có khách. Thứ Hai đông lại.', 3500);
  }

  // ----- Bảng quán -----
  function render() {
    const card = $('cantin-card'), Q = Ct().data, p = DTC.state.cantin, d = p.day;
    const keep = card.scrollTop;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, Q.name));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Ct().open(), wk = Ct().weekend();
    st.appendChild(el('b', opened && inside() ? 'good' : '', opened ? (inside() ? '● Đang bán' + (wk ? ' (cuối tuần, toà vắng)' : '') : '● Đóng cửa (mình không đứng quán)') : '● Ngoài giờ (mở ' + Ct().hours[0] + 'h – ' + Ct().hours[1] + 'h)'));
    st.appendChild(el('span', null, Ct().seatCount + ' chỗ ngồi · buổi ' + Ct().partInfo().name.toLowerCase()));
    top.appendChild(st);
    // Sao căn tin
    const mul = Ct().starMul;
    top.appendChild(el('div', 'hd-perk' + (p.star >= 4 ? ' on' : p.star < 3 ? ' sv-warn' : ''), '⭐ Sao căn tin: ' + p.star.toFixed(1).replace('.', ',') + ' ' + stars(p.star) + ' · khách ' + (mul >= 1 ? 'đông hơn ' + Math.round((mul - 1) * 100) : 'ít hơn ' + Math.round((1 - mul) * 100)) + '% so với 3,5 sao. Khách khó tính, mỗi bài review kéo sao lên xuống mạnh.'));
    const why = [];
    if (d.wait) why.push(d.wait + ' chờ lâu bỏ về');
    if (d.full) why.push(d.full + ' hết chỗ phải mang đi');
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.guests + ' khách ngồi' + (d.take ? ' · ' + d.take + ' mang đi' : '') + ' · bán ' + d.n + ' món · thu ' + k(d.rev) + ' · vốn ' + k(d.cost)
      + ' · review: ' + (d.khen || 0) + ' khen, ' + ((d.che || 0) + (d.bo || 0) + (d.do || 0)) + ' chê' + (why.length ? ' · ' + why.join(', ') : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' lượt khách gặp cửa đóng' : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Ngày thường khoảng ' + Math.round(Ct().perDay) + ' lượt khách nếu đứng quán cả ngày (sáng 7h–8h30 và trưa 11h30–12h30 đông nhất). Thứ Bảy, Chủ nhật toà vắng. Người thuê dãy Phố TT càng đông, căn tin càng đông.'));
    top.appendChild(el('div', 'hd-perk', '🏢 Thuê mặt bằng ' + k(Q.rent.monthly) + '/tháng (trừ cuối tháng, đứng bán hay không cũng trả) · cọc ' + k(Q.rent.deposit) + ' (tính vào Tài sản).'));
    card.appendChild(top);

    if (p.reviews.length) {
      const rv = el('div', 'build-box');
      rv.appendChild(el('h3', null, 'Review mới'));
      for (const r of p.reviews) rv.appendChild(el('p', 'rp-note' + (r.s < 3 ? ' sv-warn' : ''), stars(r.s) + ' “' + r.text + '” · ngày ' + r.d));
      card.appendChild(rv);
    }

    const how = el('div', 'build-box');
    how.appendChild(el('h3', null, 'Thực đơn theo buổi'));
    const M = Q.menu, pt = Ct().part();
    for (const [id, P] of Object.entries(Q.parts)) {
      const items = Object.values(M).filter(x => x.parts.includes(id)).map(x => x.name + ' ' + k(x.price));
      how.appendChild(el('p', 'rp-note' + (id === pt ? ' hd-perk on' : ''), (id === pt ? '▶ ' : '') + P.name + ' (' + hh(P.from) + '–' + hh(P.to) + ', ' + P.note + '): ' + items.join(' · ') + '.'));
    }
    how.appendChild(el('h3', null, 'Khách khó tính'));
    for (const t of [
      'Mỗi khách đếm giây từ lúc xếp hàng tới lúc nhận món (thanh trên đầu: xanh là nhanh, vàng sắp chê, đỏ là chê).',
      'Nhận món nhanh: có khi khen 5 sao. Chậm: hay chê 2 sao. Chờ lâu quá chưa tới lượt thì bỏ về, có người viết 1 sao.',
      'Khách nước ngoài gấp hơn, khen chê nặng hơn.',
      'Hết chỗ ngồi thì khách mang lên văn phòng; mà có bàn dơ không ai dọn thì hay bị chê bàn dơ.',
      'Bàn cao sát kính: ăn nhanh, quay vòng lẹ. Bàn 2 người: ngồi lâu hơn.',
    ]) how.appendChild(el('p', 'rp-note', '• ' + t));
    card.appendChild(how);
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function open() { render(); $('cantin').hidden = false; }
  function close() { $('cantin').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'cantin-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && Ct().own, c = on ? DTC.CantinScene.counts : { queue: 0, dirty: 0 };
    const key = on + '|' + c.queue + '|' + c.dirty;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    const any = c.queue || c.dirty;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Bán', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (c.queue) chip.appendChild(btn('big-btn small mg-btn green', 'Bán · ' + c.queue, () => { DTC.CantinScene.serveAll(); lastChip = ''; }));
    if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.CantinScene.cleanAll(); lastChip = ''; }));
  }

  // Trên cảnh Phố TT: căn tin của mình đang giờ bán (ngày thường) mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên bảng CĂN TIN
  function doorHint(g) {
    if (!DTC.state || !Ct().own || !Ct().open() || Ct().weekend() || inside()) return;
    const L = lot(); if (!L) return;
    const F = Ct().data.front, fy = DTC.data.house.floorY, cx = L.x + F.x + F.w / 2, y = fy - 46 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO BÁN', cx + 0.5, y + 7.5);
    const n = Math.floor(DTC.state.cantin.day.shut || 0);
    if (n) { const t = n + ' lượt khách gặp cửa đóng'; g.font = '7px "VT323", monospace'; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, cx, y - 3); g.fillStyle = '#fff4d8'; g.fillText(t, cx, y - 3); }
  }

  DTC.module('CantinPanel', {
    // Bấm bảng CĂN TIN ở sảnh trái toà nhà (place 'day', đứng ở Phố TT)
    tap(x, y) {
      if (!DTC.state || !Ct().own) return false;
      const L = lot();
      if (!L) return false;
      const F = Ct().data.front, fy = DTC.data.house.floorY;
      if (x < L.x + F.x - 2 || x > L.x + F.x + F.w + 2 || y < fy - 34 || y > fy + 2) return false;
      DTC.Sound.play('click');
      go('cantin');
      return true;
    },
    init() {
      DTC.Render.layer('cantin-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('cantin', render, ['day:start', 'money:change', 'cantin:sale', 'cantin:lost', 'cantin:review', 'place:change']);
      $('cantin').addEventListener('click', e => { if (e.target.id === 'cantin') close(); });
      $('btn-cantin-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-cantin-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('cantin').hidden) close(); else open(); });
      DTC.on('cantin:rent', () => setTimeout(() => DTC.UI.toast('Căn tin sảnh Toà nhà Sao Mai giờ mình thuê! Bấm bảng CĂN TIN bên trái sảnh để vào bán. Chưa có người làm thì mình phải đứng quán, quán mới mở cửa.', 6500), 400));
      DTC.on('cantin:hint', ({ close: c, need }) => { if (near()) DTC.UI.toast('Chị Trâm nhắn: “Căn tin sảnh toà chị đang trống nè. Để chị hỏi ban quản lý thử.” (Thân chị Trâm ' + Math.round(c) + '/' + need + ': ghé chị thường hơn thì chị giới thiệu.)', 6000); });
      DTC.on('cantin:monthly', ({ cost }) => DTC.UI.toast('🏢 Căn tin: trả tiền thuê mặt bằng ' + k(cost) + '.', 3500));
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); },
    open,
    go,
  });
})();
