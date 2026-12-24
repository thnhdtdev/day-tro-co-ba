// Giao diện quán ốc chú Hai (KICH-BAN-QUAN-OC.md). Logic: js/systems/oc.js, cảnh vỉa hè: js/gfx/oc-scene.js.
//   Ngoài hẻm (hẻm 47 trước lô Trọ Xanh, hoặc đứng ở Trọ Xanh: mặt hẻm trước dãy): quán nhỏ nhìn ngang (OcArt.outside, lớp 'ngo'),
//   từ 16h30 bày bàn ghế, tối sáng dây đèn, khói bốc. Bấm vào → tối dần rồi vào cảnh vỉa hè (place 'oc', #stage.at-oc).
//   Hùn, quán đang mở mà mình chưa vào: bảng "VÀO PHỤ" nhấp nhô.
//   Trong cảnh: thanh dưới #oc-bar (Ra ngoài · Quán); nút nhỏ góc trái dưới (#oc-chip): Bưng ốc · Tính tiền · Dọn bàn · Quét vỏ.
//   Bảng #oc: hùn hay cho thuê, giờ đóng cửa (22 / 23 / 24h, xem trước ai vui ai than), hôm nay, tháng này, phần chú Hai, tiếng quán, chú Bảy.
//   Không dừng game (DTC.UI.live). Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const O = () => DTC.Oc;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const inside = () => DTC.Render.where === 'oc';
  const near = () => !!DTC.Props && DTC.Props.inAlley;
  let busy = false, note = null;

  // Vùng quán ngoài hẻm: { x, w, gy } theo dãy đang đứng (null: không thấy quán)
  function spot() {
    if (!DTC.state || !O().own || DTC.Render.where !== 'day' || !DTC.Props) return null;
    const S = O().data.outside;
    if (DTC.Props.atHome) return { x: S.hem.x, w: S.hem.w, gy: 174 };
    if (DTC.Props.cur === 'tx') return { x: S.tx.x, w: S.tx.w, gy: 194 };   // cảnh Trọ Xanh: bày dưới mặt hẻm, khỏi che phòng X1
    return null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-oc', place === 'oc');
      lastChip = '';
      if (place === 'oc') arrive();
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
    const p = O().st;
    if (O().thue) { DTC.UI.toast('Chú Hai thuê chỗ, chú tự bán hết. Mình ghé ngồi xem thôi. Muốn phụ bán, chia lời thì bấm Quán → Rủ chú hùn.', 5000); return; }
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Chú Hai đứng bếp, mình chạy bàn: dĩa ốc nấu xong để trên kệ xe đẩy (bấm kệ hoặc nút Bưng ốc), bàn giơ tờ tiền thì bấm bàn để tính tiền, bàn còn vỏ thì bấm để dọn, vỏ rơi dưới đất thì Quét vỏ. Chậm quá chú Hai bỏ bếp làm giùm, tiếng quán tụt.', 11000);
      return;
    }
    if (O().shut) DTC.UI.toast('Quán nghỉ mấy đêm vì chú Bảy nhắc mở khuya quá.', 3500);
    else if (!O().open()) DTC.UI.toast('Quán ốc bán ' + O().hours[0] + 'h – ' + O().hours[1] + 'h. Giờ này chú Hai còn đi chợ mối lấy ốc.', 3500);
  }

  // ----- Bảng quán -----
  function render() {
    const card = $('oc-card'), Q = O().data;
    if (!O().own) { close(); return; }
    const keep = card.scrollTop;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, Q.name));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const p = O().st, d = p.day, m = p.mon, hun = O().hun;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = O().open();
    st.appendChild(el('b', opened ? 'good' : '', O().shut ? '● Quán nghỉ (chú Bảy nhắc)' : opened ? (inside() ? '● Đang bán, mình đứng phụ' : hun ? '● Chú Hai bán một mình (khách ít hơn ' + Math.round((1 - Q.away.mul) * 100) + '%)' : '● Chú Hai đang bán') : '● Ngoài giờ (bán ' + O().hours[0] + 'h – ' + O().hours[1] + 'h)'));
    st.appendChild(el('span', null, hun ? 'Hùn với chú Hai · lời chia đôi' : 'Cho chú Hai thuê chỗ · ' + k(Q.rent) + '/tháng'));
    top.appendChild(st);
    // Tiếng quán
    const rep = Math.round(p.rep), mul = O().repMul;
    top.appendChild(el('div', 'hd-perk' + (rep >= 65 ? ' on' : rep < 35 ? ' sv-warn' : ''), '🐌 Tiếng quán: ' + rep + '/100 · khách ' + (mul >= 1 ? 'đông hơn ' + Math.round((mul - 1) * 100) : 'ít hơn ' + Math.round((1 - mul) * 100)) + '%. Món ra nhanh thì lên; chờ món, chờ tính tiền lâu, vỏ ốc đầy đất, chú Hai phải bỏ bếp làm giùm thì xuống.'));
    const why = [];
    if (d.lost) why.push(d.lost + ' khách hết bàn bỏ về');
    if (d.help) why.push('chú Hai làm giùm ' + d.help + ' lần');
    if (d.dirty) why.push(d.dirty + ' lần bị chê dơ');
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.groups + ' bàn · ' + d.n + ' dĩa · thu ' + k(d.rev) + ' · vốn ' + k(d.cost) + (d.away ? ' (' + d.away + ' bàn chú bán một mình)' : '') + (why.length ? ' · ' + why.join(', ') : '') + '.'));
    const net = m.rev - m.cost;
    top.appendChild(el('div', 'rp-note', 'Tháng này: ' + m.days + ' tối bán · ' + m.groups + ' bàn · thu ' + k(m.rev) + ' · lời ' + k(net)
      + (hun ? ' · phần chú Hai cuối tháng ' + k(O().share) + ', phần mình ' + k(net - O().share) : ' (tiền của chú, mình nhận tiền chỗ ' + k(Q.rent) + ')') + '.'));
    if (p.last) top.appendChild(el('div', 'rp-note', 'Tháng trước: ' + p.last.days + ' tối · ' + p.last.n + ' dĩa' + (p.last.share ? ' · chia chú Hai ' + k(p.last.share) : '') + (p.last.rent ? ' · chú trả tiền chỗ ' + k(p.last.rent) : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Mỗi tối khoảng ' + Math.round(O().perNight) + ' bàn nếu mình đứng phụ từ lúc mở tới lúc dọn. Đông nhất 19h – 21h.'));
    card.appendChild(top);

    // Giờ đóng cửa (hùn: mình chọn)
    const box = el('div', 'build-box');
    box.appendChild(el('b', null, '🕙 Giờ dọn hàng'));
    if (hun) {
      const row = el('div', 'q-rules');
      for (const hh of Q.closes) {
        const b = btn('big-btn small mg-btn' + (p.close === hh ? ' green' : ''), hh + 'h', () => { if (O().setClose(hh)) { DTC.Sound.play('click'); note = { text: 'Từ tối nay chú Hai dọn hàng lúc ' + hh + 'h.' }; render(); } });
        row.appendChild(b);
      }
      box.appendChild(row);
    } else box.appendChild(el('div', 'rp-note', 'Chú Hai tự quyết: bán tới ' + Q.rentClose + 'h. Hùn với chú thì mình mới chọn giờ được.'));
    const H = O().closeHour, fx = Q.closeFx[H] || {}, pv = O().preview(H);
    const plus = pv.filter(x => x.v > 0), minus = pv.filter(x => x.v < 0);
    const nm = x => x.t.name + (x.prop !== DTC.Props.home ? ' (' + DTC.Props.title(x.prop) + ')' : '');
    let txt = H <= 22 ? 'Dọn lúc 22h: hẻm yên, không ai than. Khách khuya (nhóm nhậu, người ca đêm) thì mất.'
      : H === 23 ? 'Bán tới 23h: thêm khách khuya. Người già, nhà có con nhỏ hai dãy than ồn (−2 mỗi tháng).'
        : 'Bán tới 24h: lời nhất. Cả hai dãy hơi ồn (−2), người già than nhiều (−4), uy tín khu phố −4 mỗi tháng. Ba tháng liền chú Bảy bắt nghỉ ' + Q.chuBay.shutDays + ' đêm.';
    box.appendChild(el('div', 'rp-note', txt));
    if (plus.length) box.appendChild(el('div', 'hd-perk on', '😊 Thích (+' + Q.late + '): ' + plus.map(nm).join(', ') + ' (đi ca đêm, khuya có chỗ ăn).'));
    if (minus.length) box.appendChild(el('div', 'hd-perk sv-warn', '😠 Than ồn: ' + minus.map(x => nm(x) + ' ' + x.v).join(', ') + '.'));
    if (fx.hood) box.appendChild(el('div', 'rp-note', 'Uy tín khu phố ' + fx.hood + ' mỗi tháng có mở quán.'));
    if (p.c24 >= Q.chuBay.warnAt - 1 && H >= 24) box.appendChild(el('div', 'hd-perk sv-warn', '👮 Đã ' + p.c24 + ' tháng liền mở tới 24h. Tới ' + Q.chuBay.shutAt + ' tháng là chú Bảy bắt quán nghỉ ' + Q.chuBay.shutDays + ' đêm.'));
    card.appendChild(box);

    // Cho thuê → rủ hùn
    if (O().thue) {
      const b2 = el('div', 'build-box');
      b2.appendChild(el('b', null, '🤝 Rủ chú Hai hùn'));
      b2.appendChild(el('div', 'rp-note', 'Hùn ' + k(O().hunPrice) + ': lời chia đôi, mình chọn giờ dọn hàng, ra phụ bưng được. Mình không đứng thì chú bán một mình (khách ít hơn). Thôi nhận tiền chỗ.'));
      b2.appendChild(btn('big-btn small mg-btn green', 'Hùn ' + k(O().hunPrice), () => {
        if (O().start('hun')) { DTC.Sound.play('buy'); note = { text: 'Chú Hai cười tít mắt: “Vậy từ nay chú con mình chung quán!”' }; }
        else { DTC.Sound.play('angry'); note = { text: 'Chưa đủ ' + k(O().hunPrice) + '.', kind: 'bad' }; }
        render();
      }));
      card.appendChild(b2);
    }
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    if (!inside() && spot()) foot.appendChild(btn('big-btn small green', 'Ra quán', () => { DTC.Sound.play('click'); go('oc'); }));
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function open() { note = null; render(); $('oc').hidden = false; }
  function close() { $('oc').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'oc-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && O().hun, c = on ? DTC.OcScene.counts : { ready: 0, bill: 0, dirty: 0, ground: 0 };
    const key = on + '|' + c.ready + '|' + c.bill + '|' + c.dirty + '|' + (c.ground >= 3 ? c.ground : 0);
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    const any = c.ready || c.bill || c.dirty || c.ground >= 3;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Bưng ốc', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (c.ready) chip.appendChild(btn('big-btn small mg-btn green', 'Bưng ốc · ' + c.ready, () => { DTC.OcScene.serveAll(); lastChip = ''; }));
    if (c.bill) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Tính tiền · ' + c.bill, () => { DTC.OcScene.payAll(); lastChip = ''; }));
    if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.OcScene.cleanAll(); lastChip = ''; }));
    if (c.ground >= 3) chip.appendChild(btn('big-btn small mg-btn q-trash', 'Quét vỏ', () => { DTC.OcScene.sweepAll(); lastChip = ''; }));
  }

  // ----- Quán nhỏ ngoài hẻm -----
  const SEED = 7;
  let busyLv = 0;
  function outsideLayer(g) {
    const s = spot(); if (!s) return;
    const h = DTC.Clock.hour, Q = O().data;
    const f = Q.flow.find(x => h >= x[0] && h < x[1]), want = O().open() ? Math.min(1, (f ? f[2] : 0) / 1.5 * (O().hun ? 0.9 : 0.8)) : 0;
    busyLv += (want - busyLv) * 0.01;
    const people = PEOPLE || (PEOPLE = ['sinh-vien', 'van-phong', 'cong-nhan', 'shipper', 'cap-doi', 'sinh-vien', 'van-phong'].map((t, i) => DTC.Looks.random(t, mul(i + 3))));
    DTC.OcArt.outside(g, s.x, s.gy, s.w, { setup: O().setup(), lit: DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout, t: performance.now() / 1000, busy: busyLv, chu: DTC.Looks.fixed('chuHai'), people, seed: SEED });
  }
  let PEOPLE = null;
  function mul(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  // Hùn, quán đang mở, mình chưa vào: "VÀO PHỤ" nhấp nhô trên xe đẩy
  function doorHint(g) {
    const s = spot(); if (!s || !O().hun || !O().open()) return;
    const cx = s.x + 14, y = s.gy - 52 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO PHỤ', cx + 0.5, y + 7.5);
  }

  DTC.module('OcPanel', {
    // Bấm quán ngoài hẻm (place 'day', hẻm 47 hoặc Trọ Xanh)
    tap(x, y) {
      const s = spot(); if (!s) return false;
      if (x < s.x - 2 || x > s.x + s.w + 2 || y < s.gy - 28 || y > s.gy + 6) return false;
      DTC.Sound.play('click');
      go('oc');
      return true;
    },
    init() {
      DTC.Render.layer('oc-ngoai', 18.5, outsideLayer, 'ngo');
      DTC.Render.layer('oc-vao', 50.6, doorHint, 'ngo');
      DTC.UI.live('oc', render, ['day:start', 'money:change', 'oc:sale', 'oc:close', 'oc:start', 'oc:month', 'oc:rep', 'oc:chuBay', 'place:change', 'tenant:in', 'tenant:out']);
      $('oc').addEventListener('click', e => { if (e.target.id === 'oc') close(); });
      $('btn-oc-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-oc-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('oc').hidden) close(); else open(); });
      DTC.on('oc:call', ({ text }) => DTC.UI.toast('📞 Chú Hai gọi từ quê: “' + text + '” Mấy hôm nữa chú lên chơi.', 7000));
      DTC.on('oc:start', ({ mode, was }) => setTimeout(() => DTC.UI.toast(mode === 'hun'
        ? (was ? '🤝 Hùn với chú Hai rồi! Giờ mình chọn giờ dọn hàng, ra phụ bưng được (bấm quán ốc trước Trọ Xanh).' : '🐌 Quán ốc chú Hai mở từ tối nay, 17h bàn ghế ra vỉa hè trước Trọ Xanh. Bấm quán để vào phụ bán; không vào thì chú bán một mình.')
        : '🐌 Chú Hai thuê chỗ trước Trọ Xanh bán ốc, tự lo hết. Cuối tháng chú gửi ' + k(O().data.rent) + '.', 6500), 400));
      DTC.on('oc:month', e => {
        if (!e.days) return;
        if (e.share) DTC.UI.toast('🐌 Quán ốc tháng này lời ' + k(e.net) + ', chia chú Hai nửa: ' + k(e.share) + '.', 5000);
        else if (e.rent) DTC.UI.toast('🐌 Chú Hai gửi tiền chỗ quán ốc: ' + k(e.rent) + '.', 3500);
      });
      DTC.on('oc:chuBay', ({ kind, days }) => {
        if (kind === 'warn') DTC.UI.toast('👮 Chú Bảy ghé: “Quán ốc bán tới nửa đêm hai tháng rồi, hàng xóm than quá. Tháng sau còn vậy là chú phải cho nghỉ vài bữa đó nghen.”', 7500);
        else if (kind === 'shut') DTC.UI.toast('👮 Chú Bảy cho quán ốc nghỉ ' + days + ' đêm vì ba tháng liền bán tới nửa đêm. Dời giờ dọn hàng sớm lại nha.', 7500);
        else if (kind === 'reopen') DTC.UI.toast('🐌 Quán ốc bán lại từ tối nay.', 3500);
      });
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); },
    open,
    go,
  });
})();
