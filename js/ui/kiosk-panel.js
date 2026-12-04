// Bảng Ki-ốt mặt bằng (bấm vào ô P1 khi đã là ki-ốt, hoặc Nâng cấp → Ki-ốt). Logic ở js/systems/kiosk.js.
//   Chưa cải tạo: giới thiệu, 6 loại tiệm, nút cải tạo P1 (15tr).
//   Đang thi công: còn bao lâu.
//   Trống: người hỏi thuê (chọn một người: lời giới thiệu, gợi ý tính cách, tiệm này làm người đang ở vui / buồn ra sao, chịu giá
//          khoảng bao nhiêu) → chỉnh giá, chọn 6 / 12 tháng → Cho thuê (có thể mặc cả) / Từ chối. Đổi lại thành phòng.
//   Có tiệm: chủ tiệm, tính cách, tiền mặt bằng, còn mấy tháng, cọc, ảnh hưởng tới từng người thuê.
// Dừng game khi mở (lý do 'kiosk'). Lời giới thiệu lần đầu: cô Tư kể (Chương 2).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const KD = () => DTC.data.kiosk;
  const KS = () => DTC.Kiosk;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const face = (look, mood, k) => DTC.UI.pixelImage(DTC.Sprites.portrait(look, mood || 'binh'), k || 0.4);
  const hh = h => Math.floor(h) + ':' + (h % 1 ? '30' : '00');
  let sel = null, price = 0, months = 6, note = null;

  function head(card, title) {
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }
  // "Anh Tuấn +2 · bác Sáu −2" — tiệm này với người đang ở
  function effectLine(type, trait) {
    const list = KS().preview(type, trait);
    if (!list.length) return 'Không ảnh hưởng ai đang ở.';
    const sg = v => (v > 0 ? '+' : '−') + Math.abs(v);
    return list.map(x => {
      const parts = KS().effect(type, trait, x.t);
      return cap(x.t.call) + ' ' + sg(x.v) + (parts.length > 1 ? ' (' + parts.map(p => p.why + ' ' + sg(p.v)).join(', ') + ')' : '');
    }).join(' · ') + ' hài lòng mỗi tháng';
  }

  function render() {
    const card = $('kiosk-card'), k = DTC.state.kiosk;
    card.innerHTML = '';
    head(card, 'Ki-ốt mặt bằng ' + KD().room);
    if (k.stage === 'none') intro(card);
    else if (k.stage === 'build') {
      const box = el('div', 'build-box');
      box.appendChild(el('div', 'rp-name', 'Đang đục tường, lắp cửa cuốn'));
      box.appendChild(el('div', 'rp-note', 'Xong đầu tháng sau. Lúc này phòng sát vách và phòng ngay trên than ồn, bụi (−' + KD().buildGrief + ' hài lòng).'));
      card.appendChild(box);
    } else if (k.stage === 'empty') empty(card);
    else shop(card);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    if (k.log.length) {
      card.appendChild(el('div', 'tcard-h', 'Chuyện gần đây'));
      for (const x of k.log.slice(0, 4)) card.appendChild(el('div', 'rp-note', DTC.Clock.label(x.m) + ': ' + x.text));
    }
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  // ----- Chưa cải tạo -----
  function intro(card) {
    const d = KD(), why = KS().whyNotBuild();
    card.appendChild(el('p', 'hd-quote', 'Đục tường ' + d.room + ' (phòng sát hẻm) lắp cửa cuốn, cho người ta thuê mở tiệm. Mình chỉ làm chủ mặt bằng: chọn ai thuê, giá bao nhiêu, ký mấy tháng. Mỗi loại tiệm làm người thuê phòng vui hay buồn khác nhau.'));
    const list = el('div', 'ks-types');
    for (const sh of d.shops) {
      const r = el('div', 'ks-type');
      const b = el('b', null, sh.name);
      b.style.borderColor = sh.color;
      r.appendChild(b);
      r.appendChild(el('span', null, sh.likeText));
      list.appendChild(r);
    }
    card.appendChild(list);
    const box = el('div', 'build-box');
    box.appendChild(el('div', 'rp-note', 'Cải tạo ' + U.moneyShort(d.cost) + ', thi công ' + d.buildMonths + ' tháng. Tiền mặt bằng khoảng ' + U.moneyShort(KS().fair()) + '/tháng (hẻm càng có tiếng càng cao), cọc ' + d.depositMonths + ' tháng. Đổi lại thành phòng: ' + U.moneyShort(d.revert) + '.'));
    const msg = { khoa: 'Mở từ Chương 2.', coNguoi: d.room + ' đang có người ở: đợi phòng trống mới cải tạo được.', tien: 'Chưa đủ tiền.' }[why];
    if (msg) box.appendChild(el('div', 'rp-note sv-warn', msg));
    const row = el('div', 'tcard-actions');
    const b = btn('big-btn small', 'Cải tạo ' + d.room + ' thành ki-ốt · ' + U.moneyShort(d.cost), () => {
      if (KS().build()) { DTC.Sound.play('buy'); note = { text: 'Thợ bắt đầu đục tường. Đầu tháng sau ki-ốt xong.', kind: 'good' }; render(); }
    });
    b.disabled = !!why;
    row.appendChild(b);
    box.appendChild(row);
    card.appendChild(box);
  }

  // ----- Ki-ốt trống: người hỏi thuê -----
  function empty(card) {
    const apps = KS().apps(), d = KD();
    card.appendChild(el('p', 'rp-note', 'Ki-ốt trống, cửa cuốn dán giấy cho thuê. Giá hợp lý tháng này khoảng ' + U.moneyShort(KS().fair()) + '/tháng.'));
    if (!apps.length) card.appendChild(el('p', 'hd-quote', 'Chưa ai hỏi thuê. Đầu tháng thường có 1–3 người ghé, giữa tháng thỉnh thoảng có người hỏi.'));
    let cur = apps.find(a => a.id === sel) || apps[0];
    if (cur && cur.id !== sel) { sel = cur.id; price = Math.min(cur.counter || Infinity, KS().fair() * KS().shopData(cur.type).rentMul); price = Math.round(price / d.step) * d.step; months = cur.months; }
    const list = el('div', 'hd-people');
    for (const a of apps) {
      const sh = KS().shopData(a.type), on = cur && a.id === cur.id;
      const c = el('div', 'hd-person ks-app' + (on ? ' on' : ''));
      const f = el('div', 'mg-face'); f.appendChild(face(a.look)); c.appendChild(f);
      const info = el('div', 'mg-info');
      info.appendChild(el('div', 'mg-role', 'Muốn mở: ' + sh.name));
      info.appendChild(el('div', 'hd-name', cap(a.call)));
      if (on) {
        info.appendChild(el('div', 'hd-say', '“' + a.intro + '”'));
        info.appendChild(el('div', 'hd-perk', 'Để ý thấy: ' + a.hint));
        info.appendChild(el('div', 'hd-perk', 'Tiệm ' + sh.name.toLowerCase() + ': ' + sh.likeText + '. Mở cửa ' + hh(sh.open[0]) + '–' + hh(sh.open[1]) + '.'));
        info.appendChild(el('div', 'hd-perk on', 'Với người đang ở: ' + effectLine(a.type, null)));
        info.appendChild(el('div', 'hd-perk', 'Muốn ký ' + a.months + ' tháng. Đợi tới ngày ' + Math.min(30, Math.floor(a.leave)) + '.'));
        if (sh.rival) info.appendChild(el('div', 'hd-perk sv-warn', 'Trùng nghề ' + (sh.rival === 'coTu' ? 'tạp hoá cô Tư' : 'cà phê anh Sơn') + ': ' + (sh.rival === 'coTu' ? 'cô Tư' : 'anh Sơn') + ' sẽ giận (uy tín khu phố −' + KD().rival.hood + ', thân −' + KD().rival.close + '), tiệm cũng khó đắt hơn.'));
        else if (DTC.Hood.on) info.appendChild(el('div', 'hd-perk', 'Khác nghề hàng xóm: cô Tư, anh Sơn vui (thân +' + KD().rival.otherJoy + ').'));
        info.appendChild(offerBox(a));
      } else info.appendChild(btn('big-btn small alt mg-btn', 'Xem', () => { DTC.Sound.play('click'); sel = a.id; note = null; render(); }));
      c.appendChild(info);
      list.appendChild(c);
    }
    card.appendChild(list);
    const row = el('div', 'tcard-actions');
    const rv = btn('big-btn small alt', 'Đổi lại thành phòng · ' + U.moneyShort(d.revert), () => { if (KS().revert()) { DTC.Sound.play('buy'); DTC.UI.toast(d.room + ' lại là phòng cho thuê.'); close(); } });
    rv.disabled = !KS().canRevert;
    row.appendChild(rv);
    card.appendChild(row);
  }

  function offerBox(a) {
    const d = KD(), box = el('div', 'ks-offer');
    const pr = el('div', 'ks-price');
    pr.appendChild(btn('pill btn', '−', () => { price = Math.max(d.step, price - d.step); DTC.Sound.play('click'); render(); }));
    pr.appendChild(el('b', null, U.moneyShort(price) + '/tháng'));
    pr.appendChild(btn('pill btn', '+', () => { price += d.step; DTC.Sound.play('click'); render(); }));
    box.appendChild(pr);
    const mo = el('div', 'ks-months');
    for (const n of d.months) mo.appendChild(btn('pill btn' + (months === n ? ' on' : ''), n + ' tháng' + (n === a.months ? ' (họ muốn)' : ''), () => { months = n; DTC.Sound.play('click'); render(); }));
    box.appendChild(mo);
    box.appendChild(el('div', 'rp-note', 'Cọc ' + d.depositMonths + ' tháng: nhận ' + U.moneyShort(price * d.depositMonths) + ' ngay, hết hợp đồng trả lại.' + (a.counter ? ' Họ trả giá ' + U.moneyShort(a.counter) + '.' : '')));
    const row = el('div', 'tcard-actions');
    row.appendChild(btn('big-btn small', 'Cho thuê', () => {
      const r = KS().offer(a, price, months), sh = KS().shopData(a.type);
      if (r.result === 'dongY') { DTC.Sound.play('buy'); note = { text: '“' + r.text + '” ' + cap(a.call) + ' thuê mở tiệm ' + sh.name.toLowerCase() + '.', kind: 'good' }; sel = null; }
      else if (r.result === 'mac') { DTC.Sound.play('click'); price = r.price; note = { text: '“' + r.text + '”' }; }
      else { DTC.Sound.play('angry'); note = { text: '“' + r.text + '”', kind: 'warn' }; sel = null; }
      render();
    }));
    row.appendChild(btn('big-btn small alt', 'Từ chối', () => { KS().refuse(a); DTC.Sound.play('click'); note = null; sel = null; render(); }));
    box.appendChild(row);
    return box;
  }

  // ----- Có tiệm -----
  function shop(card) {
    const s = DTC.state, sh = KS().shop, d = KS().shopData(sh.type), tr = KS().traitData(sh.trait);
    const c = el('div', 'hd-person ks-app on');
    const f = el('div', 'mg-face'); f.appendChild(face(sh.look, 'vui')); c.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Tiệm ' + d.name));
    info.appendChild(el('div', 'hd-name', cap(sh.call)));
    info.appendChild(el('div', 'hd-perk' + (tr.good ? ' on' : tr.bad ? ' sv-warn' : ''), 'Tính: ' + tr.name + ' — ' + tr.text));
    const left = sh.endM - s.time.m;
    info.appendChild(el('div', 'hd-perk', 'Tiền mặt bằng ' + U.moneyShort(sh.rent) + '/tháng · còn ' + left + ' tháng (hết hợp đồng đầu tháng ' + DTC.Clock.monthOf(sh.endM) + ') · đang giữ cọc ' + U.moneyShort(sh.deposit)
      + (sh.owed ? ' · đang nợ ' + U.moneyShort(sh.owed) : '')));
    info.appendChild(el('div', 'hd-perk', 'Mở cửa ' + hh(d.open[0]) + '–' + hh(d.open[1]) + '. ' + d.likeText + '.'));
    info.appendChild(el('div', 'hd-perk on', 'Với người đang ở: ' + effectLine(sh.type, sh.trait)));
    if (sh.sidewalk) info.appendChild(el('div', 'hd-perk sv-warn', 'Đang kê bàn ra hẻm: khách đông hơn, mỗi tháng uy tín khu phố −' + KD().sidewalkHood + '.'));
    if (sh.calmUntil != null && s.time.m < sh.calmUntil) info.appendChild(el('div', 'hd-perk', 'Đã nhắc tiệm làm gọn: phòng sát vách bớt khó chịu tới đầu tháng ' + DTC.Clock.monthOf(sh.calmUntil) + '.'));
    if (d.rival && DTC.Hood.on) info.appendChild(el('div', 'hd-perk sv-warn', 'Trùng nghề ' + (d.rival === 'coTu' ? 'cô Tư' : 'anh Sơn') + ': mỗi tháng thân −' + KD().rival.monthly + '.'));
    c.appendChild(info);
    card.appendChild(c);
    // Buôn bán tháng này
    if (sh.biz) {
      const b = el('div', 'build-box ks-biz ' + sh.biz);
      b.appendChild(el('div', 'rp-name', 'Tháng này: ' + KD().bizText[sh.biz] + (sh.bizHist && sh.bizHist.length > 1 ? '  ·  mấy tháng qua: ' + sh.bizHist.map(x => KD().bizText[x].split(' ')[0]).join(', ') : '')));
      const why = (sh.bizWhy || []).filter(p => p.v).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
      b.appendChild(el('div', 'rp-note', why.map(p => p.why + ' ' + (p.v > 0 ? '+' : '−') + String(Math.abs(p.v)).replace('.', ',')).join(' · ')));
      b.appendChild(el('div', 'rp-note', sh.biz === 'dat' ? 'Tiệm đắt: dễ xin gia hạn, chịu tăng giá, khách quen hay hỏi phòng.' : sh.biz === 'e' ? 'Tiệm ế: có thể xin giảm giá, trả tiền trễ, hoặc bỏ ngang.' : 'Buôn bán đều đều.'));
      card.appendChild(b);
    }
  }

  function open(appId) {
    if (!KS().on) return;
    note = null;
    if (appId) sel = appId;
    render();
    $('kiosk').hidden = false;
  }
  function close() { $('kiosk').hidden = true; }

  // Cô Tư kể lần đầu (Chương 2, sau khi đã quen khu phố)
  function introModal() {
    const d = KD();
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('coTu'), 'vui'),
      title: 'Cô Tư tạp hoá ghé chơi',
      text: ['“Dạo này nhiều người hỏi cô có mặt bằng nào trong hẻm cho thuê mở tiệm không. Phòng ' + d.room + ' nhà con sát hẻm, đục tường ra làm ki-ốt là có người giành liền đó!”',
        'Cải tạo ' + d.room + ' thành ki-ốt: ' + U.moneyShort(d.cost) + ', thi công 1 tháng (' + d.room + ' phải đang trống). Xong thì người ta tới hỏi thuê mở tiệm: bánh mì, cà phê, sửa xe, tạp hoá…',
        'Mỗi tiệm làm người thuê phòng vui hay buồn khác nhau, chọn cho khéo. Vào Nâng cấp → Ki-ốt mặt bằng để xem.'],
      buttons: [{ label: 'Xem ki-ốt', onClick: () => open() }, { label: 'Để con tính', kind: 'alt' }],
    });
  }

  DTC.module('KioskPanel', {
    init() {
      DTC.UI.live('kiosk', render, ['day:start', 'money:change', 'kiosk:change', 'kiosk:arrive', 'kiosk:gone']);   // bảng không dừng game: có chuyện thì vẽ lại
      $('kiosk').addEventListener('click', e => { if (e.target.id === 'kiosk') close(); });
      DTC.on('kiosk:tap', ({ app }) => { DTC.Sound.play('click'); open(app); });
      DTC.on('kiosk:ready', () => DTC.UI.toast('Ki-ốt ' + KD().room + ' làm xong! Dán giấy cho thuê mặt bằng, chờ người tới hỏi.', 5000));
      DTC.on('kiosk:arrive', ({ app }) => DTC.UI.toast(cap(app.call) + ' hỏi thuê mặt bằng mở tiệm ' + KS().shopData(app.type).name.toLowerCase() + '. Bấm vào ki-ốt để xem.', 5000));
      DTC.on('kiosk:pay', ({ shop, late }) => { if (late) DTC.UI.toast(cap(shop.call) + ' xin trả trễ tiền mặt bằng tháng này, tháng sau trả gộp.', 5000); });
      DTC.on('kiosk:leave', ({ shop, refund, quit }) => DTC.UI.toast(quit ? cap(shop.call) + ' bỏ ngang tiệm ' + KS().shopData(shop.type).name.toLowerCase() + ', mình giữ tiền cọc. Ki-ốt trống lại.'
        : 'Hết hợp đồng: ' + shop.call + ' dọn tiệm ' + KS().shopData(shop.type).name.toLowerCase() + (refund ? ', trả lại cọc ' + U.moneyShort(refund) : '') + '.', 6000));
      DTC.on('kiosk:refer', ({ shop }) => DTC.UI.toast('Khách quen tiệm ' + KS().shopName + ' hỏi phòng, sắp ghé xem.', 4500));
      DTC.on('kiosk:biz', ({ shop, biz }) => { if (biz !== 'tb') DTC.UI.toast('Tiệm ' + KS().shopName + ' tháng này ' + KD().bizText[biz].toLowerCase() + (biz === 'dat' ? '!' : '.'), 4000); });
      DTC.on('kiosk:rival', ({ shop, who }) => {
        const p = DTC.Hood.place(who), sh = KS().shopData(shop.type);
        DTC.UI.modal({
          face: DTC.Sprites.portrait(DTC.Looks.fixed(who), 'gian'),
          title: cap(p.call) + ' giận',
          text: [who === 'coTu' ? '“Trời đất, cho người ta mở tạp hoá ngay đầu hẻm, giành mối của cô hả con? Cô bán ở đây hai chục năm rồi đó!”'
            : '“Mở cà phê sát bên quán anh vậy là giành khách rồi còn gì. Thôi được, mạnh ai nấy bán.”',
            'Uy tín khu phố −' + KD().rival.hood + ', thân với ' + p.call + ' −' + KD().rival.close + '. Tiệm ' + sh.name.toLowerCase() + ' còn mở thì mỗi tháng thân −' + KD().rival.monthly + '.'],
          buttons: [{ label: who === 'coTu' ? 'Dạ, con xin lỗi cô' : 'Dạ, em hiểu rồi anh' }],
        });
      });
      DTC.on('kiosk:gone', ({ app, why }) => { if (why === 'het' && !$('kiosk').hidden) render(); });
    },
    frame() {
      const s = DTC.state;
      if (!s || !s.kiosk || !KS().on) return;
      const k = s.kiosk;
      if (!k.met && DTC.Game.running && !DTC.UI.panelOpen && (!s.hood || s.hood.met) && (s.time.m > s.chapter.startM || s.time.day >= 6)) { k.met = true; introModal(); }
    },
    open,
    get isOpen() { return !$('kiosk').hidden; },
  });
})();
