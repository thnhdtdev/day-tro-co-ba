// Giao diện quán ốc chú Hai (KICH-BAN-QUAN-OC.md). Logic: js/systems/oc.js, cảnh vỉa hè: js/gfx/oc-scene.js.
//   Ngoài hẻm (hẻm 47 trước lô Trọ Xanh, hoặc đứng ở Trọ Xanh: mặt hẻm trước dãy): quán nhỏ nhìn ngang (OcArt.outside, lớp 'ngo'),
//   từ 16h30 bày bàn ghế, tối sáng dây đèn, khói bốc. Bấm vào → tối dần rồi vào cảnh vỉa hè (place 'oc', #stage.at-oc).
//   Hùn, quán đang mở mà mình chưa vào: bảng "VÀO PHỤ" nhấp nhô.
//   Trong cảnh: thanh dưới #oc-bar (Ra ngoài · Quán · Bố trí · Người làm (Bước 3, chấm đỏ = người xin việc đang đợi)); nút nhỏ góc trái dưới (#oc-chip): Bưng ốc · Tính tiền · Dọn bàn · Quét vỏ.
//   Bảng #oc: ba tab Quán (hùn hay cho thuê, giờ đóng cửa (22 / 23 / 24h, xem trước ai vui ai than), hôm nay, tháng này, phần chú Hai, tiếng quán, chú Bảy)
//   · Thực đơn (Bước 2: chọn món theo chỗ của Bếp, mức nhập ốc, thau còn bao nhiêu, hết ốc / ốc chết, mùa) · Nâng cấp (Bước 1B: 10 món, hạng quán; bấm đồ trong quán lúc rảnh cũng mở ra đây: 'oc:itemTap'; cho thuê thì chỉ xem, chú tự nâng).
//   Bước 4: tab Quán có ô Luật quán (lấn hẻm, ghi sổ, nhạc; sổ ghi nợ đang có, tiệm tạp hoá, anh Sơn). Toast: người thuê nhắc quán nghỉ lâu ('oc:nhac'), thu sổ ('oc:settle').
//   Bước 5: tab Quán có dòng "Đang có chuyện" (Oc.mods: còn mấy đêm), bé vé số, chú Hai về quê (crewBox thay thanh mệt); đóng quán thì ngoài hẻm còn cái chảo treo.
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
  let busy = false, note = null, tab = 'quan', focus = null, scrollTo = false;
  const pct = v => Math.round(v * 100) + '%';

  // Vùng quán ngoài hẻm: { x, w, gy } theo dãy đang đứng (null: không thấy quán)
  function spot() {
    if (!DTC.state || !(O().own || O().other || (O().ready && O().st.ended)) || DTC.Render.where !== 'day' || !DTC.Props) return null;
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
    else if (O().chuClosed) DTC.UI.toast('Tối nay chú Hai nghỉ mệt, chưa có phụ bếp đứng thay nên quán đóng.', 3500);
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
    const tabs = el('div', 'mg-tabs');
    for (const [id, name] of [['quan', 'Quán'], ['menu', 'Thực đơn · ' + O().menuIds.length + '/' + O().menuSlots], ['up', 'Nâng cấp · ' + O().upCount + '/' + O().upMax]]) {
      tabs.appendChild(btn('mg-tab' + (tab === id ? ' on' : ''), name, () => { if (tab === id) return; DTC.Sound.play('click'); tab = id; note = null; focus = null; render(); $('oc-card').scrollTop = 0; }));
    }
    card.appendChild(tabs);
    if (tab === 'up') renderUp(card); else if (tab === 'menu') renderMenu(card); else renderQuan(card);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    if (!inside() && spot()) foot.appendChild(btn('big-btn small green', 'Ra quán', () => { DTC.Sound.play('click'); go('oc'); }));
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function renderQuan(card) {
    const Q = O().data, p = O().st, d = p.day, m = p.mon, hun = O().hun;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = O().open();
    const crewN = hun && DTC.OcStaff ? DTC.OcStaff.ids().filter(id => DTC.OcStaff.has(id)).length : 0;
    const awayK = hun && opened && !inside() ? O().awayRate() / Math.max(0.01, O().rate()) : 1;
    const shutMod = O().mods.find(x => x.shut);
    st.appendChild(el('b', opened ? 'good' : '', O().shut ? '● Quán nghỉ (chú Bảy nhắc)' : shutMod ? '● Tối nay quán nghỉ: ' + shutMod.name.toLowerCase() : O().chuGone && O().chuClosed ? '● Chưa có phụ bếp đứng chảo, quán nghỉ (Người làm)' : O().chuClosed ? '● Tối nay chú Hai nghỉ, quán đóng (chưa có phụ bếp)'
      : opened ? (inside() ? '● Đang bán, mình đứng phụ' : hun ? (O().chuOff ? '● Phụ bếp đứng thay chú Hai' : crewN ? '● Chú Hai + ' + crewN + ' người làm bán' : '● Chú Hai bán một mình') + ' (khách ' + (awayK >= 0.995 ? 'đủ' : 'ít hơn ' + Math.round((1 - awayK) * 100) + '%') + ' so với mình đứng)' : '● Chú Hai đang bán') : '● Ngoài giờ (bán ' + O().hours[0] + 'h – ' + O().hours[1] + 'h)'));
    st.appendChild(el('span', null, O().chuGone ? 'Quán của mình · chú Hai đã về quê' : hun ? 'Hùn với chú Hai · lời chia đôi' : 'Cho chú Hai thuê chỗ · ' + k(Q.rent) + '/tháng'));
    top.appendChild(st);
    // Tiếng quán
    const rep = Math.round(p.rep), mul = O().repMul;
    top.appendChild(el('div', 'hd-perk' + (rep >= 65 ? ' on' : rep < 35 ? ' sv-warn' : ''), '🐌 Tiếng quán: ' + rep + '/100 · khách ' + (mul >= 1 ? 'đông hơn ' + Math.round((mul - 1) * 100) : 'ít hơn ' + Math.round((1 - mul) * 100)) + '%. Món ra nhanh thì lên; chờ món, chờ tính tiền lâu, vỏ ốc đầy đất, chú Hai phải bỏ bếp làm giùm thì xuống.'));
    const why = [];
    if (d.lost) why.push(d.lost + ' khách hết bàn bỏ về');
    if (d.help) why.push('chú Hai làm giùm ' + d.help + ' lần');
    if (d.dirty) why.push(d.dirty + ' lần bị chê dơ');
    if (d.het) why.push(d.het + ' bàn bỏ về vì hết ốc');
    if (d.wet) why.push(d.wet + ' bàn bị mưa tạt');
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.groups + ' bàn · ' + d.n + ' dĩa' + (d.drinks ? ' · ' + d.drinks + ' lon bia, nước' : '') + ' · thu ' + k(d.rev) + ' · vốn ' + k(d.cost) + (d.away ? ' (' + d.away + ' bàn chú bán một mình)' : '') + (why.length ? ' · ' + why.join(', ') : '') + '.'));
    const net = O().monNet, elec = hun && m.days ? O().monthly : 0;
    top.appendChild(el('div', 'rp-note', 'Tháng này: ' + m.days + ' tối bán · ' + m.groups + ' bàn · thu ' + k(m.rev) + (elec ? ' · tiền điện ' + k(elec) : '') + ' · lời ' + k(net)
      + (O().chuGone ? ', lời về mình hết' : hun ? ' · phần chú Hai cuối tháng ' + k(O().share) + ', phần mình ' + k(net - O().share) : ' (tiền của chú, mình nhận tiền chỗ ' + k(Q.rent) + ')') + '.'));
    const ex = [];
    if (O().raining) ex.push('🌧️ Trời mưa: ' + (O().rainMul >= 1 ? 'có mái che, khách vẫn đông' : 'khách còn ' + pct(O().rainMul) + ' (nâng Bạt che giữ khách)'));
    if (O().hotMonth && O().fx.hot) ex.push('☀️ Tháng nóng, có tủ bia: khách ×' + String(O().fx.hot).replace('.', ','));
    if (O().seasons.length) ex.push(O().seasons.map(x => x.icon + ' ' + x.name).join(' · ') + ' (xem tab Thực đơn)');
    if (hun && O().seaLeft < 1 && opened) ex.push('🈳 Hết ốc rồi: món ốc ngưng, khách mới tới hay bỏ về. Tab Thực đơn chọn nhập nhiều hơn.');
    if (O().fx.cart) ex.push('🛒 Xe đẩy bán đầu hẻm ' + Q.open + 'h – ' + Q.cart.back + 'h' + (O().cartOut() ? ' (đang ở đầu hẻm)' : ''));
    if (O().smoke && O().own) ex.push('💨 Khói ' + (O().smoke === 'lo' ? 'lò nướng' : 'bếp') + ' bay vô phòng Trọ Xanh: người thuê Trọ Xanh ' + Q.smoke.v + ' mỗi tháng (nâng ' + (O().smoke === 'lo' ? 'Lò nướng có hút khói' : 'Bếp lên Chụp hút khói') + ')');
    for (const t of ex) top.appendChild(el('div', 'rp-note', t));
    // Bước 5: chuyện đang diễn ra (tình huống), bé vé số, chú Hai về quê
    const mods = O().mods.filter(x => !x.shut);
    if (mods.length) top.appendChild(el('div', 'hd-perk sv-warn', '📌 Đang có chuyện: ' + mods.map(x => x.name + ' (' + (O().modLeft(x) <= 1 ? 'tối nay' : 'còn ' + O().modLeft(x) + ' đêm') + ')').join(' · ') + '.'));
    const soon = (p.mods || []).filter(x => x.from != null && x.from > DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day);
    if (soon.length) top.appendChild(el('div', 'rp-note', '⏳ Sắp tới: ' + soon.map(x => x.name).join(' · ') + '.'));
    if (hun && p.veSo) top.appendChild(el('div', 'hd-perk on', '📒 Bé ' + Q.sits.veSo.name + ' ăn cơm tối ở quán' + (p.veSo.lon === 'lam' ? ', giờ phụ quán' : '') + ' (' + k(Q.sits.veSo.month) + '/tháng trừ vào lời).' + (p.veSo.khen ? ' Giấy khen của bé dán trên xe đẩy.' : '')));
    if (O().chuGone) top.appendChild(el('div', 'hd-perk', '🍳 Chú Hai đã về quê. Quán là của mình: hết chia lời, phụ bếp đứng chảo, khách ít hơn ' + Math.round((1 - Q.sits.conGai.goneRate) * 100) + '% (khách quen nhớ chú).'));
    const quenN = Object.keys(p.quen || {}).length;
    if (quenN) top.appendChild(el('div', 'rp-note', '🧓 ' + quenN + ' người lớn tuổi thành khách quen, không than giờ dọn hàng.'));
    if (p.last) top.appendChild(el('div', 'rp-note', 'Tháng trước: ' + p.last.days + ' tối · ' + p.last.n + ' dĩa' + (p.last.share ? ' · chia chú Hai ' + k(p.last.share) : '') + (p.last.rent ? ' · chú trả tiền chỗ ' + k(p.last.rent) : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Mỗi tối khoảng ' + Math.round(O().perNight) + ' bàn nếu mình đứng phụ từ lúc mở tới lúc dọn (' + O().tableCount + ' bàn). Đông nhất 19h – 21h.'));
    top.appendChild(rankBox());
    card.appendChild(top);
    if (hun) card.appendChild(crewBox());

    // Giờ đóng cửa (hùn: mình chọn)
    const box = el('div', 'build-box');
    box.appendChild(el('b', null, '🕙 Giờ dọn hàng'));
    if (hun) {
      const row = el('div', 'q-rules');
      for (const hh of Q.closes) {
        const b = btn('pill btn' + (p.close === hh ? ' on' : ''), hh + 'h', () => { if (O().setClose(hh)) { DTC.Sound.play('click'); note = { text: 'Từ tối nay chú Hai dọn hàng lúc ' + hh + 'h.' }; render(); } });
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
    card.appendChild(rulesBox());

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
  }
  // ----- Luật quán (Bước 4): lấn hẻm, ghi sổ, nhạc · sổ ghi nợ · tạp hoá · anh Sơn -----
  const RULES = [['lan', 'Bàn ghế'], ['so', 'Ghi sổ'], ['nhac', 'Nhạc']];
  const sg = v => (v < 0 ? '−' + -v : '+' + v);
  function rulesBox() {
    const Q = O().data, R = Q.rules, p = O().st, m = p.mon, hun = O().hun;
    const box = el('div', 'build-box');
    box.appendChild(el('b', null, '📜 Luật quán'));
    const q = el('div', 'hd-perk q-tab');
    if (!hun) q.appendChild(el('span', 'q-rule-note', 'Cho thuê: chú Hai tự lo (bàn gọn trên vỉa hè, không ghi sổ, mở bolero nhỏ). Hùn thì mình đặt luật.'));
    for (const [key, name] of RULES) {
      const cur = O().rule(key), row = el('div', 'q-rules');
      row.appendChild(el('span', 'q-rule-name', name));
      for (const v of R[key].opts) {
        const why = O().ruleOk(key, v);
        const b = btn('pill btn' + (cur === v ? ' on' : ''), R[key].names[v], () => {
          if (cur === v) return;
          if (why) {
            DTC.Sound.play('angry');
            DTC.UI.toast(why === 'loa' ? 'Karaoke cần Loa cấp ' + Q.nhac.karaokeLv + ' (' + O().upItem('loa').levels[Q.nhac.karaokeLv].name.toLowerCase() + '). Tab Nâng cấp.' : why === 'thue' ? 'Cho chú thuê chỗ thì chú tự lo. Hùn với chú mới đặt luật được.' : 'Chưa chọn được.', 3500);
            return;
          }
          DTC.Sound.play('click'); O().setRule(key, v); render();
        });
        if (why) b.classList.add('off');
        row.appendChild(b);
      }
      q.appendChild(row);
      q.appendChild(el('span', 'q-rule-note', R[key].note[cur] + extraNote(key)));
    }
    box.appendChild(q);
    // Sổ ghi nợ đang có
    if (O().tabTotal || (p.last && (p.last.tabPaid || p.last.tabBad))) {
      const L = O().tabList(), names = L.slice(0, 4).map(x => x.call + ' ' + k(x.v)).join(', ') + (L.length > 4 ? '…' : '');
      if (O().tabTotal) box.appendChild(el('div', 'rp-note', '📒 Sổ đang ghi ' + k(O().tabTotal) + (L.length ? ': ' + names : '') + (p.tabOut ? (L.length ? ' · ' : ': ') + 'khách quen ngoài ' + k(p.tabOut) : '') + '. Thu cuối tháng.'));
      if (p.last && (p.last.tabPaid || p.last.tabBad)) box.appendChild(el('div', 'rp-note', 'Tháng trước thu sổ ' + k(p.last.tabPaid || 0) + (p.last.tabBad ? ', bị quỵt ' + k(p.last.tabBad) : '') + '.'));
    }
    if (m.tabBad) box.appendChild(el('div', 'hd-perk sv-warn', '😤 Tháng này bị quỵt ' + k(m.tabBad) + ' (người dọn đi không trả sổ), trừ vào lời.'));
    // Tạp hoá của mình, anh Sơn
    if (DTC.Shop && DTC.Shop.opened) {
      const T = Q.tiem;
      box.appendChild(el('div', 'rp-note', '🏪 Tiệm tạp hoá: quán ốc mở thì nước suối, nước ngọt ở tiệm bán chạy hơn ' + Math.round((T.boost.ngot - 1) * 100) + '%.'
        + (O().siOn ? ' Quán lấy bia, nước sỉ ở tiệm: tháng này ' + m.si + ' lon, tiệm lời ' + k(m.si * T.siLai) + '.' : hun ? ' Nâng Thùng đá có bia thì quán lấy sỉ ở tiệm, tiệm lời thêm.' : '')));
    }
    if (hun && DTC.Hood && DTC.Hood.on) {
      const Z = Q.son;
      box.appendChild(el('div', 'rp-note', p.son === 'chung' ? '☕ Bán chung với anh Sơn: khách cà phê qua ăn ốc (khách ×' + String(Z.rate).replace('.', ',') + '), khách ốc gọi nước bên anh (bia, nước của quán ×' + String(Z.drink).replace('.', ',') + ').'
        : '☕ Anh Sơn (thân ' + DTC.Hood.close('anhSon') + '): tháng nào quán ốc mở từ ' + Z.minDays + ' tối thì cà phê tối vắng, thân ' + sg(Z.close) + '.' + (p.son === 'khong' ? ' Mình đã từ chối bán chung.' : '')));
    }
    return box;
  }
  function extraNote(key) {
    const Q = O().data, p = O().st;
    if (key === 'lan' && O().lanOn) {
      const k2 = O().gateCut ? Q.lan.gateK : 1;
      return ' Đang kê ' + O().roadCount + ' bàn dưới hẻm (Bàn ghế cấp cao kê được nhiều, tối đa ' + Q.lan.road.length + '). Người thuê hai dãy ' + sg(Q.lan.tenant * k2) + ', uy tín khu phố ' + sg(Q.lan.hood * k2) + ' mỗi tháng' + (O().gateCut ? ' (cổng hẻm đã hẹp, than gấp đôi)' : '') + '.' + (p.lanRun ? ' Đã lấn hẻm ' + p.lanRun + ' tháng liền.' : '');
    }
    if (key === 'so' && O().rule('so') !== 'khong') return ' Ai ghi sổ trong tháng vui +' + Q.so.happy + '.';
    if (key === 'nhac' && O().rule('nhac') === 'karaoke') return ' Khách ×' + String(Q.nhac.rate).replace('.', ',') + '. Người thuê ' + sg(Q.nhac.tenant) + ' (người già ' + sg(Q.nhac.old) + ', người trẻ không sao), uy tín khu phố ' + sg(Q.nhac.hood) + ' mỗi tháng.';
    if (key === 'nhac' && O().rule('nhac') === 'bolero' && O().hun) return ' Người già, nhà có con nhỏ +' + Q.nhac.bolero + '.';
    return '';
  }
  // ----- Người làm + chú Hai mệt (Bước 3) -----
  function crewBox() {
    const Q = O().data, C = Q.chuMet, p = O().st, St = DTC.OcStaff, box = el('div', 'build-box');
    box.appendChild(el('b', null, O().chuGone ? '👥 Người làm' : '👥 Người làm · chú Hai'));
    if (O().chuGone) box.appendChild(el('div', 'rp-note' + (St && St.get('o-bep') ? '' : ' sv-warn'), St && St.get('o-bep') ? 'Chú Hai về quê rồi, ' + St.get('o-bep').call + ' đứng chảo thay chú.' : 'Chú Hai về quê rồi. Chưa có phụ bếp thì quán nghỉ: tìm Phụ bếp ở Người làm.'));
    else {
    // Chú Hai mệt
    const t = Math.round(O().tired), lv = O().tiredLevel;
    const line = el('div', 'rp-note' + (t >= C.slow ? ' sv-warn' : ''));
    line.appendChild(el('span', null, 'Chú Hai mệt ' + t + '%'));
    const bar = el('span', 'hr-tired' + (t >= C.ask ? ' bad' : t >= C.slow ? ' warn' : '')), fill = el('span'); fill.style.width = t + '%'; bar.appendChild(fill);
    line.appendChild(bar);
    line.appendChild(el('span', null, { khoe: 'còn khoẻ', thuong: 'bình thường', duoi: 'hơi đuối, xào chậm lại', met: 'mệt lắm, có đêm xin nghỉ' }[lv]));
    box.appendChild(line);
    box.appendChild(el('div', 'rp-note', 'Dọn 22h thì chú hồi lại, 23h mệt chậm, 24h mệt nhanh. Đông khách mà ít người phụ (mình đứng, chạy bàn, dọn rửa, phụ bếp) thì mệt thêm.'
      + ' Từ ' + C.slow + '% chú xào chậm, từ ' + C.ask + '% có đêm xin nghỉ' + (St && St.get('o-bep') ? ' (có phụ bếp đứng thay).' : ' (không có phụ bếp thì quán đóng đêm đó).')));
    if (p.tiredHist && p.tiredHist.length) box.appendChild(el('div', 'rp-note', 'Mệt trung bình mấy tháng gần đây: ' + p.tiredHist.slice(-3).join('% · ') + '%.'));
    const tomorrow = p.chuOff === DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day + 1;
    if (O().chuOff) box.appendChild(el('div', 'hd-perk', '😴 Tối nay chú Hai nằm nghỉ' + (O().chuClosed ? ', quán đóng.' : ', phụ bếp đứng thay.')));
    else if (tomorrow) box.appendChild(el('div', 'hd-perk', '😴 Tối mai chú Hai nghỉ' + (St && St.get('o-bep') ? ', phụ bếp đứng thay.' : ', quán đóng (chưa có phụ bếp).')));
    else {
      const before = DTC.Clock.hour < Q.open - 0.5;
      box.appendChild(btn('big-btn small mg-btn', before ? 'Cho chú nghỉ tối nay' : 'Cho chú nghỉ tối mai', () => {
        const d = O().restChu();
        if (d != null) { DTC.Sound.play('click'); note = { text: 'Chú Hai cười: “Vậy chú nằm nghỉ một bữa. Mai chú khoẻ re.”' + (!(St && St.get('o-bep')) ? ' Không có phụ bếp nên quán đóng đêm đó.' : '') }; }
        render();
      }));
    }
    }
    // Người làm
    const crew = el('div', 'oc-crew');
    for (const r of Q.staff.roles) {
      const x = St && St.get(r.id), open = St && St.roleOpen(r.id);
      const why = x && St.away(r.id);
      crew.appendChild(el('span', x && !why ? '' : 'off', (x ? '✔ ' : '· ') + r.name + ': ' + (x ? x.call + ' ' + DTC.Hire.stars(x.tier) + (why ? ' (' + St.awayText(r.id) + ')' : '') : open ? 'trống' : 'cần lò nướng')));
    }
    box.appendChild(crew);
    const waitN = DTC.Hire.ready ? DTC.Hire.ocCands.length : 0;
    const wage = St ? St.monthlyWork : 0;
    box.appendChild(el('div', 'rp-note', (wage ? 'Lương khoảng ' + k(wage) + '/tháng, trừ vào lời trước khi chia đôi (mình chịu nửa). ' : '')
      + 'Mình đi vắng: chú bán một mình ×' + String(Q.away.mul).replace('.', ',') + '; có chạy bàn ×0,85, thêm dọn rửa ×0,9; không ai dọn thì vỏ ốc đọng, khách vãn dần.'));
    box.appendChild(btn('big-btn small mg-btn green', waitN ? 'Người làm · ' + waitN + ' người đang đợi' : 'Người làm', () => { DTC.Sound.play('click'); close(); DTC.HirePanel.open('oc'); }));
    return box;
  }
  // ----- Tab Thực đơn (Bước 2): chọn món, nhập ốc, mùa -----
  const typeName = id => { const t = DTC.data.tenantTypes.find(x => x.id === id); return t ? t.name.toLowerCase() : id; };
  const hm = h => { const H = Math.floor(h), M = Math.round((h - H) * 60 / 5) * 5; return H + 'h' + (M ? String(M).padStart(2, '0') : ''); };
  function seasonBox() {
    const box = el('div', 'build-box');
    const L = O().seasons;
    box.appendChild(el('b', null, L.length ? L.map(x => x.icon + ' ' + x.name).join(' · ') : '🗓️ Mùa thường'));
    if (!L.length) box.appendChild(el('div', 'rp-note', 'Tháng ' + DTC.Clock.month + ' không có mùa gì đặc biệt. Mùa nóng (tháng 3–5) bán bia chạy · mùa mưa (5–10) nghêu, lẩu ăn chạy · hè (6–7) khách ngoài đông, người thuê ít ra ăn · gió chướng (12–1) ốc đắt · Tết chợ nghỉ ngày 1–3.'));
    for (const x of L) box.appendChild(el('div', 'rp-note', x.icon + ' ' + x.note));
    if (O().raining) box.appendChild(el('div', 'hd-perk', '🌧️ Đêm nay mưa: nghêu, lẩu được gọi gấp đôi. Bàn không che kịp thì khách ăn vội về sớm' + (O().fx.rain >= 1 ? ' (mái tôn che hết rồi).' : ' (nâng Bạt che).')));
    return box;
  }
  function renderMenu(card) {
    const Q = O().data, p = O().st, M = Q.menu, hun = O().hun;
    card.appendChild(seasonBox());
    if (!hun) {
      const b = el('div', 'build-box');
      b.appendChild(el('b', null, '📋 Thực đơn: ' + O().menuIds.map(id => M[id].name).join(', ')));
      b.appendChild(el('div', 'rp-note', 'Cho chú Hai thuê chỗ: chú tự chọn món, tự đi chợ nhập ốc. Hùn với chú (tab Quán) thì mình mới lo phần này.'));
      card.appendChild(b);
      return;
    }
    // Nhập ốc
    const sb = el('div', 'build-box sh-top');
    const left = O().seaLeft, old = O().seaOld, tg = O().buyTarget();
    const st = el('div', 'sh-status');
    st.appendChild(el('b', left ? 'good' : 'warn', '🐚 Trong thau: ' + left + ' dĩa ốc sống'));
    st.appendChild(el('span', null, 'Mỗi sáng chú nhập cho đủ ' + tg + ' dĩa'));
    sb.appendChild(st);
    sb.appendChild(el('div', 'rp-note', '4 giờ sáng chú Hai chạy chợ đầu mối. Mình chỉ chọn mức, ngày nào chú cũng nhập vậy. Ốc dư qua đêm mỗi sáng chết ' + pct(O().fx.night) + ', để quá ' + O().alive + ' ngày chết ' + pct(O().dieShare) + ' (mất vốn ' + k(Math.round(Q.stock.deadCost * O().seaCostMul)) + ' mỗi dĩa). Hết ốc thì món ốc ngưng, khách mới tới hay bỏ về. Bắp xào, hột vịt không cần ốc.'));
    const row = el('div', 'q-rules');
    for (const lv of Object.keys(Q.stock.per)) {
      row.appendChild(btn('pill btn' + (p.buy === lv ? ' on' : ''), Q.stock.names[lv] + ' · ' + O().buyTarget(lv) + ' dĩa', () => {
        if (O().setBuy(lv)) { DTC.Sound.play('click'); note = { text: 'Từ sáng mai chú nhập cho thau đủ ' + O().buyTarget(lv) + ' dĩa.' }; render(); }
      }));
    }
    sb.appendChild(row);
    const soon = O().deadSoon;
    if (old) sb.appendChild(el('div', 'hd-perk sv-warn', '⚠️ ' + old + ' dĩa ốc để lâu. Bán không hết thì sáng mai chết khoảng ' + soon + ' dĩa.'));
    else if (soon) sb.appendChild(el('div', 'rp-note', 'Bán không hết thì sáng mai chết khoảng ' + soon + ' dĩa.'));
    if (O().marketOff(DTC.state.time.day + 1)) sb.appendChild(el('div', 'hd-perk sv-warn', '🧧 Sáng mai chợ đầu mối nghỉ Tết, chú không nhập được. Ốc trong thau phải để dành.'));
    const d = p.day, pv = p.prev, hints = [];
    if (d.market === 'off') hints.push('🧧 Sáng nay chợ nghỉ, không nhập được ốc.');
    if (d.dead) hints.push('💀 Sáng nay ốc chết ' + d.dead + ' dĩa (mất ' + k(d.deadCost || 0) + ').' + (p.buy !== 'it' ? ' Nhập ít lại' : ' Bán đắt hơn') + (O().lv('be') < 3 ? ' hoặc nâng Bể ốc (sục khí thì ốc sống lâu).' : '.'));
    if (d.outAt != null) hints.push('🈳 Tối nay hết ốc lúc ' + hm(d.outAt) + (d.het ? ', ' + d.het + ' bàn bỏ về' : '') + '.');
    if (pv && pv.outAt != null) hints.push('🈳 Tối qua hết ốc lúc ' + hm(pv.outAt) + (pv.het ? ', ' + pv.het + ' bàn bỏ về' : '') + '.' + (p.buy !== 'nhieu' ? ' Mai nhập nhiều hơn?' : ' Đã nhập mức Nhiều; thêm bàn thì chú nhập thêm.'));
    else if (pv && pv.left > tg * 0.6 && p.buy !== 'it') hints.push('🐚 Tối qua còn dư ' + pv.left + ' dĩa ốc. Ít khách thì nhập ít lại kẻo ốc chết.');
    if (pv) sb.appendChild(el('div', 'rp-note', 'Tối qua: bán ' + pv.sea + ' dĩa ốc · ' + pv.groups + ' bàn' + (pv.dead ? ' · sáng đó chết ' + pv.dead + ' dĩa' : '') + '.'));
    for (const h of hints) sb.appendChild(el('div', 'hd-perk', h));
    card.appendChild(sb);

    // Thực đơn
    const mb = el('div', 'build-box');
    const ids = O().menuIds, slots = O().menuSlots;
    const head = el('div', 'sh-status');
    head.appendChild(el('b', null, '📋 Thực đơn ' + ids.length + '/' + slots + ' món'));
    head.appendChild(el('span', null, O().menuAuto ? 'Chú Hai tự chọn' : 'Mình chọn'));
    mb.appendChild(head);
    mb.appendChild(el('div', 'rp-note', 'Bếp nhỏ chỉ nấu được ' + slots + ' món một tối (nâng Bếp thêm món). Món hấp dẫn kéo thêm khách; người thuê thấy món mê thì khen. Bia không tính vào thực đơn. Đang kéo thêm ' + pct(O().drawMul(20) - 1) + ' khách' + (ids.includes('hotVit') ? ' (sau 22h thêm ' + Q.lateDraw + '% nhờ hột vịt lộn)' : '') + '.'));
    if (!O().menuAuto) mb.appendChild(btn('big-btn small mg-btn', 'Để chú Hai tự chọn', () => { O().setMenuAuto(); DTC.Sound.play('click'); note = { text: 'Chú Hai chọn: ' + O().menuIds.map(id => M[id].name.toLowerCase()).join(', ') + '.' }; render(); }));
    const list = el('div', 'sh-items qu-list');
    const fans = {};
    for (const [ty, L] of Object.entries(Q.gu)) for (const id of L) (fans[id] = fans[id] || []).push(typeName(ty));
    for (const id of Object.keys(M)) {
      const x = M[id], on = ids.includes(id), open = O().menuOn(id);
      const row = el('div', 'sh-item qu-item' + (on ? ' on' : '') + (open ? '' : ' max'));
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, (x.sea ? '🐚 ' : '🌽 ') + x.name + ' · ' + k(x.price)));
      const sub = ['vốn ' + k(O().costOf(id)) + (O().costOf(id) !== x.cost ? (O().costOf(id) < x.cost ? ' (mùa này rẻ)' : ' (mùa này đắt)') : '')];
      if (x.draw) sub.push('kéo khách +' + x.draw + '%');
      if (x.minN) sub.push('nhóm ' + x.minN + ' người trở lên, mỗi bàn một nồi');
      const lm = O().likeMul(id);
      if (lm > 1) sub.push((O().raining ? 'đêm mưa' : 'mùa này') + ' ăn chạy ×' + String(Math.round(lm * 10) / 10).replace('.', ','));
      info.appendChild(el('div', 'sh-sub', sub.join(' · ') + '.'));
      if (fans[id]) info.appendChild(el('div', 'sh-sub', 'Người thuê mê: ' + fans[id].join(', ') + '.'));
      if (!open) {
        const it = O().upItem(x.from[0]);
        info.appendChild(el('div', 'sh-sub warn', 'Nâng ' + it.name + ' lên ' + it.levels[x.from[1]].name.toLowerCase() + ' mới nấu được.'));
      }
      row.appendChild(info);
      if (open) {
        const b = btn('pill btn q-dish' + (on ? ' on' : ids.length >= slots ? ' off' : ''), on ? '✓ Đang bán' : 'Thêm', () => {
          const r = O().toggleMenu(id);
          if (r === 'full') { DTC.Sound.play('angry'); note = { text: 'Thực đơn đã đủ ' + slots + ' món. Bỏ bớt một món trước, hoặc nâng Bếp.', kind: 'bad' }; }
          else if (!r) { note = { text: 'Phải còn ít nhất một món.', kind: 'bad' }; }
          else { DTC.Sound.play('click'); note = null; }
          render();
        });
        row.appendChild(b);
      } else row.appendChild(el('span', 'qu-max', '🔒'));
      list.appendChild(row);
    }
    mb.appendChild(list);
    card.appendChild(mb);
  }

  // ----- Tab Nâng cấp -----
  function dots(n, max) { const w = el('span', 'qu-dots'); for (let i = 1; i <= max; i++) w.appendChild(el('i', i <= n ? 'on' : '')); return w; }
  // Lên cấp kế được gì
  function fxText(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, nx = it.levels[n + 1] || {}, out = [], Q = O().data;
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('tables') > 0) out.push(b.tables + ' bàn');
    if (d('fame') > 0) out.push('+' + d('fame') + '% khách');
    if (d('rain') > 0) out.push(b.rain >= 1 ? 'đêm mưa không mất khách' : 'đêm mưa giữ thêm ' + pct(d('rain') * (1 - Q.rain.keep)) + ' khách');
    if (b.cook && a.cook && b.cook < a.cook) out.push('ra món nhanh hơn ' + pct(1 - b.cook / a.cook));
    if (d('batch') > 0) out.push('một chảo ' + b.batch + ' dĩa');
    if (d('hood') > 0) out.push('hết khói bay vô phòng Trọ Xanh');
    if (d('grill') > 0) out.push('lò hết khói');
    if (d('drink') > 0) out.push(a.drink ? 'bán bia nhiều hơn' : 'bán bia, nước ngọt (' + k(Q.drink.price) + '/lon)');
    if (d('hot') > 0) out.push('tháng nóng khách ×' + String(b.hot).replace('.', ','));
    if (d('more') > 0) out.push('gọi thêm +' + pct(d('more')));
    if (b.sit && b.sit > (a.sit || 1)) out.push('ngồi lâu hơn');
    if (d('fast') > 0) out.push('khách khen nhiều hơn');
    if (b.night && (a.night || O().data.stock.night) > b.night) out.push('ốc ít chết hơn' + (b.alive && b.alive > (a.alive || O().data.stock.alive) ? ', sống ' + b.alive + ' ngày' : ''));
    if (b.menu && b.menu > (a.menu || 3)) out.push('thực đơn ' + b.menu + ' món');
    if (d('cart') > 0) out.push(a.cart ? 'đầu hẻm kéo khách mạnh hơn' : 'khách ' + Q.open + 'h – ' + Q.cart.back + 'h +' + pct(b.cart));
    const unlock = Object.values(Q.menu).filter(x => x.from && x.from[0] === it.id && x.from[1] === n + 1).map(x => x.name.toLowerCase());
    if (unlock.length) out.push('mở món ' + unlock.join(', '));
    const cm = (it.levels[n] || {}).monthly || 0;
    if (nx.monthly) out.push(cm ? 'tiền điện ' + k(nx.monthly) + '/tháng' : 'tốn ' + k(nx.monthly) + '/tháng tiền điện');
    return out.join(', ');
  }
  function rankBox() {
    const r = O().rank, R = O().data.rank, nx = R[r], up = O().upCount, n = O().st.total.n;
    const box = el('div', 'hd-perk on q-rank');
    box.appendChild(el('b', null, 'Hạng ' + r + ' ' + '★'.repeat(r) + '☆'.repeat(R.length - r) + ' · ' + R[r - 1].name + (R[r - 1].mul > 1 ? ' (khách +' + pct(R[r - 1].mul - 1) + ')' : '')));
    if (nx) {
      const opens = O().ups.filter(x => x.levels.some(l => l.rank === r + 1)).map(x => x.levels.find(l => l.rank === r + 1).name.replace(/ \(.*\)$/, '').toLowerCase());
      box.appendChild(el('span', null, ' · Lên hạng ' + (r + 1) + ' (' + nx.name + '): nâng đủ ' + nx.up + ' cấp (đang ' + up + ')' + (n < nx.n ? ', bán đủ ' + nx.n + ' dĩa (đang ' + n + ')' : '') + '.' + (opens.length ? ' Mở: ' + opens.join(', ') + '.' : '')));
    } else box.appendChild(el('span', null, ' · Hạng cao nhất rồi.'));
    return box;
  }
  function renderUp(card) {
    const fx = O().fx, money = DTC.state.money, Q = O().data;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    st.appendChild(el('b', 'good', 'Đèn, bể, bảng: +' + fx.fame + '% khách'));
    st.appendChild(el('span', null, 'Đã bán ' + O().st.total.n + ' dĩa'));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', O().tableCount + ' bàn · ' + O().menuIds.length + ' món' + (fx.drink ? ' + bia' : '') + ' · một chảo ' + fx.batch + ' dĩa' + (O().monthly ? ' · tiền điện ' + k(O().monthly) + '/tháng (trừ vào lời trước khi chia)' : '') + '.'));
    top.appendChild(el('div', 'rp-note', O().thue
      ? 'Đang cho chú Hai thuê chỗ: chú tự nâng một món mỗi ' + Q.chuThue.every + ' tháng, mình chỉ xem. Hùn với chú (tab Quán) thì mình nâng được.'
      : 'Mình trả hết tiền nâng, lời vẫn chia đôi như cũ. Nâng nhiều, bán nhiều thì quán lên hạng, mở đồ xịn hơn. Bấm xe đẩy, thau ốc, lò, tủ bia, loa, bàn trống trong quán cũng mở ra đây.'));
    top.appendChild(rankBox());
    card.appendChild(top);
    const list = el('div', 'sh-items qu-list');
    let focusRow = null;
    for (const it of O().ups) {
      const n = O().lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = O().canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (focus === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (focus === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.OcArt.preview(it.id, next && c.ok ? n + 1 : n);
      pic.appendChild(DTC.UI.pixelImage(src, Math.min(26 / src.width, 20 / src.height)));
      row.appendChild(pic);
      const info = el('div', 'sh-info');
      const nm = el('b', null, it.name + ' ');
      nm.appendChild(dots(n, max));
      info.appendChild(nm);
      info.appendChild(el('div', 'sh-sub', 'Đang có: ' + cur.name + '.'));
      if (next) {
        const fxs = fxText(it, n);
        info.appendChild(el('div', 'sh-sub qu-next', 'Lên: ' + next.name + (fxs ? ' (' + fxs + ')' : '') + '.'));
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Quán lên hạng ' + c.rank + ' (' + O().rankInfo(c.rank).name + ') mới mở.'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next && !O().thue) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), c.why === 'rank' ? '🔒 ' + k(next.price) : 'Nâng · ' + k(next.price), () => {
          if (!O().upgrade(it.id)) return;
          DTC.Sound.play('buy');
          focus = it.id;
          const fxs = fxText(it, n);
          note = { text: it.name + ': ' + next.name.toLowerCase() + '.' + (fxs ? ' ' + fxs.charAt(0).toUpperCase() + fxs.slice(1) + '.' : ''), kind: 'good' };
          render();
        });
        b.disabled = !c.ok;
        b.title = c.why === 'money' ? 'Đang có ' + k(money) + ', thiếu ' + k(next.price - money) : '';
        row.appendChild(b);
      } else if (!next) row.appendChild(el('span', 'qu-max', 'Tối đa'));
      list.appendChild(row);
    }
    card.appendChild(list);
    if (focusRow && scrollTo) { const r = focusRow; scrollTo = false; requestAnimationFrame(() => r.scrollIntoView({ block: 'center' })); }
  }
  function open(t) { note = null; if (t) tab = t; render(); $('oc').hidden = false; }
  function openUp(id) { note = null; tab = 'up'; focus = id || null; scrollTo = !!id; render(); $('oc').hidden = false; }
  function close() { $('oc').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'oc-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && O().hun, c = on ? DTC.OcScene.counts : { ready: 0, bill: 0, dirty: 0, ground: 0, pick: 0 };
    const bo = on && DTC.OcScene.arrange, moved = bo && O().layoutChanged;
    // Có người làm thì chỉ hiện khi họ làm không xuể: chạy bàn lo bưng, tính tiền · dọn rửa lo dọn bàn, quét vỏ
    if (c.ban) { if (c.ready < 4) c.ready = 0; if (c.bill < 2) c.bill = 0; }
    if (c.don) { if (c.dirty < 2) c.dirty = 0; if (c.ground < 6) c.ground = 0; }
    const key = on + '|' + c.ready + '|' + c.bill + '|' + c.dirty + '|' + (c.ground >= 3 ? c.ground : 0) + '|' + c.pick + '|' + bo + '|' + moved;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    chip.innerHTML = '';
    if (bo) {                                       // đang bố trí: chỉ còn Xếp như cũ
      chip.classList.toggle('empty', !moved);
      chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => { if (O().resetLayout()) DTC.Sound.play('click'); lastChip = ''; }));
      return;
    }
    const any = c.ready || c.bill || c.dirty || c.ground >= 3 || c.pick;
    chip.classList.toggle('empty', !any);
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Bưng ốc', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (c.pick) chip.appendChild(btn('big-btn small mg-btn q-seat', 'Xếp chỗ · ' + c.pick, () => { const n = DTC.OcScene.pickNext(); if (n) DTC.UI.toast('Xếp chỗ cho ' + n + ': bấm bàn trống hoặc bàn có người thuê (♥ thân · ✖ ghét).', 3000); lastChip = ''; }));
    if (c.ready) chip.appendChild(btn('big-btn small mg-btn green', 'Bưng ốc · ' + c.ready, () => { DTC.OcScene.serveAll(); lastChip = ''; }));
    if (c.bill) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Tính tiền · ' + c.bill, () => { DTC.OcScene.payAll(); lastChip = ''; }));
    if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.OcScene.cleanAll(); lastChip = ''; }));
    if (c.ground >= 3) chip.appendChild(btn('big-btn small mg-btn q-trash', 'Quét vỏ', () => { DTC.OcScene.sweepAll(); lastChip = ''; }));
  }

  // Chấm đỏ nút Người làm: người xin làm đang đợi trên vỉa hè
  function barDot() {
    const d = $('oc-nguoi-dot'); if (!d) return;
    const n = DTC.state && O().hun && DTC.Hire.ready ? DTC.Hire.ocCands.length : 0;
    if (+d.textContent !== n || d.hidden !== !n) { d.hidden = !n; d.textContent = n; }
  }

  // ----- Quán nhỏ ngoài hẻm -----
  const SEED = 7;
  let busyLv = 0;
  function outsideLayer(g) {
    const s = spot(); if (!s) return;
    if (O().other) {                                // Bán dãy Bước 2: chú Hai bán cho chủ mới Trọ Xanh (cấp 0, mình hết phần)
      const on = O().otherSetup();
      busyLv += ((on ? 0.45 : 0) - busyLv) * 0.01;
      const people = PEOPLE || (PEOPLE = ['sinh-vien', 'van-phong', 'cong-nhan', 'shipper', 'cap-doi', 'sinh-vien', 'van-phong'].map((t, i) => DTC.Looks.random(t, mul(i + 3))));
      DTC.OcArt.outside(g, s.x, s.gy, s.w, { setup: on, lit: DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout, t: performance.now() / 1000, busy: busyLv, chu: DTC.Looks.fixed('chuHai'), people, seed: SEED, L: {} });
      return;
    }
    if (!O().own) { DTC.OcArt.hungPan(g, s.x, s.gy); return; }   // Bước 5: đóng quán, chú treo cái chảo trước Trọ Xanh
    const h = DTC.Clock.hour, Q = O().data;
    const f = Q.flow.find(x => h >= x[0] && h < x[1]), want = O().open() ? Math.min(1, (f ? f[2] : 0) / 1.5 * (O().hun ? 0.9 : 0.8)) : 0;
    busyLv += (want - busyLv) * 0.01;
    const people = PEOPLE || (PEOPLE = ['sinh-vien', 'van-phong', 'cong-nhan', 'shipper', 'cap-doi', 'sinh-vien', 'van-phong'].map((t, i) => DTC.Looks.random(t, mul(i + 3))));
    DTC.OcArt.outside(g, s.x, s.gy, s.w, { setup: O().setup(), lit: DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout, t: performance.now() / 1000, busy: busyLv, chu: DTC.Looks.fixed('chuHai'), people, seed: SEED, L: O().st.up });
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
      const s = spot(); if (!s || !(O().own || O().other)) return false;
      if (x < s.x - 2 || x > s.x + s.w + 2 || y < s.gy - 28 || y > s.gy + 6) return false;
      DTC.Sound.play('click');
      if (O().other) { DTC.UI.toast('Chú Hai: “Quán giờ chú bán với chủ mới bên kia. Con ghé ăn dĩa ốc thì chú đãi, chứ phần hùn hết rồi nghen!”', 4500); return true; }
      go('oc');
      return true;
    },
    init() {
      DTC.Render.layer('oc-ngoai', 18.5, outsideLayer, 'ngo');
      DTC.Render.layer('oc-vao', 50.6, doorHint, 'ngo');
      DTC.UI.live('oc', render, ['day:start', 'money:change', 'oc:sale', 'oc:close', 'oc:start', 'oc:month', 'oc:rep', 'oc:chuBay', 'oc:upgrade', 'oc:rank', 'oc:menu', 'oc:buy', 'oc:het', 'oc:dead', 'oc:chuNghi', 'oc:tired', 'ocStaff:change', 'hire:change', 'place:change', 'tenant:in', 'tenant:out', 'oc:rule', 'oc:tab', 'oc:settle', 'oc:son', 'oc:mod', 'oc:sit', 'oc:end', 'oc:conGai']);
      DTC.on('oc:itemTap', ({ id }) => { DTC.Sound.play('click'); openUp(id); });
      DTC.on('oc:rank', ({ rank, name }) => setTimeout(() => DTC.UI.toast('🐌 Quán ốc lên hạng ' + rank + ': ' + name + '!' + (rank >= 5 ? ' Cô Tư chạy qua: “Nghe nói quán ốc trước Trọ Xanh lên báo kìa!”' : ' Khách ngoài tới đông hơn, mở thêm đồ nâng cấp.'), 6000), 300));
      DTC.on('oc:upgrade', ({ by, name }) => { if (by === 'chu') DTC.UI.toast('🐌 Chú Hai tự sắm: ' + name.toLowerCase() + '. “Quán chú thuê chỗ thì chú tự lo, con khỏi tốn.”', 5500); });
      $('oc').addEventListener('click', e => { if (e.target.id === 'oc') close(); });
      $('btn-oc-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-oc-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('oc').hidden) close(); else open(); });
      $('btn-oc-bo').addEventListener('click', () => {
        DTC.Sound.play('click');
        if (!O().hun) { DTC.UI.toast('Cho chú Hai thuê chỗ thì chú tự kê bàn. Hùn với chú mới bố trí được.', 3500); return; }
        DTC.OcScene.arrange = !DTC.OcScene.arrange;
      });
      DTC.on('oc:arrange', ({ on }) => {
        const b = $('btn-oc-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo bàn qua ô khác (ô có bàn thì đổi chỗ). BẾP: món ra nhanh, bếp chưa hút khói thì khách bị khói · HẺM: mùa nóng thoáng, xe chạy ngang bụi · ĐÈN: khách chụp hình khoe. Chừa lối vô cổng.', 7000); }
      });
      DTC.on('oc:layout', () => { lastChip = ''; });
      $('btn-oc-nguoi').addEventListener('click', () => {
        DTC.Sound.play('click');
        if (!O().hun) { DTC.UI.toast('Cho chú Hai thuê chỗ thì chú tự lo người làm. Hùn với chú mới thuê người được.', 3500); return; }
        close(); DTC.HirePanel.open('oc');
      });
      // Bước 3: chú Hai mệt xin nghỉ, người làm mệt / nghỉ ngang
      DTC.on('oc:chuNghi', ({ why, bep }) => {
        if (why !== 'ask' || !(near() || inside())) return;
        DTC.UI.toast('😴 Chú Hai: “' + (bep ? 'Tối nay chú nằm nghỉ, để đứa nhỏ đứng bếp.' : 'Lưng chú mỏi quá, tối nay chú nghỉ một bữa nghen con.') + '”' + (bep ? '' : ' Không có phụ bếp nên quán ốc đóng tối nay.'), 6000);
      });
      const nm = id => { const x = DTC.OcStaff.get(id); return x ? x.call.charAt(0).toUpperCase() + x.call.slice(1) : 'Người làm'; };
      DTC.on('ocStaff:sick', ({ id }) => { if (near() || inside()) DTC.UI.toast('🤒 ' + nm(id) + ' (' + DTC.OcStaff.info(id).name.toLowerCase() + ' quán ốc) mệt quá xin nghỉ hôm nay.', 4000); });
      DTC.on('ocStaff:skip', ({ id }) => { if (near() || inside()) DTC.UI.toast('😒 ' + nm(id) + ' (' + DTC.OcStaff.info(id).name.toLowerCase() + ' quán ốc) nghỉ ngang hôm nay, không báo.', 4000); });
      DTC.on('ocStaff:quitTired', ({ call }) => DTC.UI.toast('😩 ' + call.charAt(0).toUpperCase() + call.slice(1) + ' xin nghỉ làm quán ốc vì mệt quá. Lần sau cho nghỉ tuần, đừng bán tới khuya hoài.', 6000));
      DTC.on('oc:het', ({ h }) => { if (inside()) DTC.UI.toast('🈳 Hết ốc rồi (' + hm(h) + ')! Món ốc ngưng, khách mới tới hay bỏ về. Mai nhập nhiều hơn: Quán → Thực đơn.', 5500); });
      DTC.on('oc:dead', ({ n, cost }) => { if (near() || inside()) DTC.UI.toast('💀 Sáng nay ốc trong thau chết ' + n + ' dĩa (mất ' + k(cost) + '). Nhập ít lại hoặc nâng Bể ốc.', 4500); });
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
      // Bước 5
      DTC.on('oc:veSo', ({ kind, name }) => { if (kind === 'khen') DTC.UI.toast('📜 Bé ' + name + ' chạy tới quán khoe giấy khen học sinh tiên tiến. Chú Hai quay mặt đi, lau cái chảo hoài không xong.', 7000); });
      DTC.on('oc:end', () => { if (inside()) go('day', true); });
      DTC.on('oc:nhac', ({ call, line, days }) => DTC.UI.toast('🐌 ' + call + ': “' + line + '” (quán ốc nghỉ ' + days + ' tối rồi)', 5500));
      DTC.on('oc:settle', ({ paid, bad, who }) => {
        if (who) DTC.UI.toast(bad ? '😤 ' + who + ' dọn đi, quỵt sổ quán ốc ' + k(bad) + '.' : '📒 ' + who + ' dọn đi, trả sổ quán ốc ' + k(paid) + '.', 4500);
        else DTC.UI.toast('📒 Thu sổ ghi nợ quán ốc: ' + k(paid) + (bad ? ', bị quỵt ' + k(bad) + ' (trừ vào lời)' : '') + '.', 5000);
      });
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); barDot(); },
    open,
    openUp,
    go,
  });
})();
