// Bảng Khu phố (V2 Bước 5): nút "Khu phố" ở thanh dưới, ô uy tín trên thanh trên, hoặc bấm vào nhà trong hẻm.
//   Tổng quan: uy tín khu phố + các mốc, ba người hàng xóm (thân, ưu đãi, việc đang nhờ), làm tiệc mời cả hẻm, chuyện gần đây.
//   Ghé một nhà: chân dung, câu chào, việc nhờ (nhận / từ chối / tiến độ), việc làm được ở đó.
//   V2 Bước 6: Trọ Xanh (danh tiếng hai bên, quan hệ chú Hai, mời cà phê) · chuyện lớn trong hẻm (metro, ngập, mất điện).
// Logic ở js/systems/hood.js. Dừng game khi mở (lý do 'hood').
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const HD = () => DTC.data.hood;
  let view = null;             // null = tổng quan, id = đang ghé nhà đó
  let greet = {};              // câu chào lúc ghé (giữ nguyên khi vẽ lại)
  let note = null;             // câu vừa nói sau khi bấm việc

  const face = (id, mood, k) => DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed(id), mood), k || 0.4);

  function bar(v, marks, cls) {
    const b = el('div', 'hd-bar' + (cls ? ' ' + cls : ''));
    const f = el('span', 'hd-fill');
    f.style.width = v + '%';
    b.appendChild(f);
    for (const m of marks || []) { const t = el('i', 'hd-mark' + (v >= m ? ' on' : '')); t.style.left = m + '%'; b.appendChild(t); }
    return b;
  }

  function head(card, title, back) {
    const h = el('div', 'mg-head');
    if (back) h.appendChild(btn('pill btn mg-close', '‹', () => { DTC.Sound.play('click'); view = null; note = null; render(); }));
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }

  // Dòng trạng thái việc nhờ của một người
  function jobLine(id) {
    const o = DTC.Hood.offer(id), a = DTC.Hood.active(id);
    if (o) return { cls: 'offer', text: '! Đang nhờ: ' + o.title };
    if (a) { const p = DTC.Hood.progress(id); return { cls: 'busy', text: 'Đang giúp: ' + a.data.title + ' · ' + p.text + ' · còn ' + p.left + ' ngày' }; }
    return { cls: '', text: 'Chưa nhờ gì' };
  }

  // ----- Tổng quan -----
  function overview(card) {
    const h = DTC.state.hood, L = HD().levels;
    head(card, 'Khu phố hẻm 47');
    const top = el('div', 'hd-rep');
    const num = el('div', 'hd-num');
    num.appendChild(el('b', null, String(h.rep)));
    num.appendChild(el('span', null, '/100'));
    top.appendChild(el('div', 'mg-role', 'Uy tín khu phố'));
    top.appendChild(num);
    top.appendChild(bar(h.rep, [L.bad, L.permit, L.perks], h.rep < L.bad ? 'bad' : ''));
    const lv = el('div', 'hd-levels');
    for (const x of HD().levelText) {
      const on = x.at != null ? h.rep >= x.at : h.rep < x.below;
      const r = el('div', 'hd-level' + (on ? ' on' : '') + (x.below != null ? ' warn' : ''));
      r.appendChild(el('b', null, x.at != null ? (on ? '✓ ' : '🔒 ') + 'Từ ' + x.at : (on ? '⚠ ' : '') + 'Dưới ' + x.below));
      r.appendChild(el('span', null, x.text));
      lv.appendChild(r);
    }
    top.appendChild(lv);
    top.appendChild(el('p', 'hd-tip', HD().upText + ' ' + HD().downText));
    card.appendChild(top);

    const list = el('div', 'hd-people');
    for (const p of DTC.Hood.places()) {
      const c = el('div', 'hd-person');
      const f = el('div', 'mg-face');
      f.appendChild(face(p.id, DTC.Hood.close(p.id) >= HD().perkAt ? 'vui' : 'binh'));
      c.appendChild(f);
      const info = el('div', 'mg-info');
      info.appendChild(el('div', 'mg-role', p.role));
      info.appendChild(el('div', 'hd-name', cap(p.call)));
      const cl = DTC.Hood.close(p.id);
      const row = el('div', 'hd-close');
      row.appendChild(el('span', null, 'Thân ' + cl));
      row.appendChild(bar(cl, [HD().perkAt], 'small'));
      info.appendChild(row);
      info.appendChild(el('div', 'hd-perk' + (DTC.Hood.perk(p.id) ? ' on' : ''), (DTC.Hood.perk(p.id) ? '✓ ' : '🔒 Thân ' + HD().perkAt + ': ') + p.perk));
      const j = jobLine(p.id);
      info.appendChild(el('div', 'hd-job ' + j.cls, j.text));
      c.appendChild(info);
      const acts = el('div', 'hd-acts');
      acts.appendChild(btn('big-btn small mg-btn green', 'Ghé', () => { DTC.Sound.play('click'); visit(p.id); }));
      acts.appendChild(btn('big-btn small alt mg-btn', 'Đi tới', () => { DTC.Sound.play('click'); close(); goTo(p.id); }));
      c.appendChild(acts);
      list.appendChild(c);
    }
    card.appendChild(list);
    rivalCard(card);
    newsBox(card);

    // Tiệc mời cả hẻm
    const P = HD().party, ps = DTC.Hood.partyState();
    const party = btn('big-btn small mg-btn orange', P.label + ' (' + U.moneyShort(P.cost) + ' · +' + P.hood + ' uy tín)', () => {
      if (!DTC.Hood.party()) return;
      DTC.Sound.play('buy'); DTC.UI.toast(P.text, 5000); render();
    });
    party.disabled = !ps.ok;
    card.appendChild(party);
    if (ps.wait) card.appendChild(el('p', 'hd-tip', 'Mới làm tiệc. ' + ps.wait + ' tháng nữa mới làm lại được.'));

    if (h.log.length) {
      card.appendChild(el('div', 'tcard-h', 'Gần đây'));
      const lg = el('div', 'hd-log');
      for (const x of h.log.slice(0, 6)) {
        const r = el('div', 'hd-logrow');
        r.appendChild(el('b', x.v > 0 ? 'good' : 'bad', (x.v > 0 ? '+' : '−') + Math.abs(x.v)));
        r.appendChild(el('span', null, x.why));
        lg.appendChild(r);
      }
      card.appendChild(lg);
    }
  }

  // ----- Ghé một nhà -----
  // ----- Trọ Xanh (V2 Bước 6) -----
  const repTxt = n => n.toFixed(1).replace('.', ',') + '★';
  function rivalInfo(box) {
    const R = DTC.Rival, RD = R.data(), s = DTC.state, om = R.om;
    box.appendChild(el('div', 'hd-job', 'Danh tiếng: ' + (om ? RD.short : 'Trọ Xanh') + ' ' + repTxt(R.rep) + ' · dãy mình ' + repTxt(s.rep) + ' · ' + s.rival.full + '/' + RD.rooms + ' phòng có người · '
      + (om ? 'đắt hơn ' + Math.round(RD.priceUp * 100) + '%' : 'rẻ hơn ' + Math.round(RD.priceCut * 100) + '%')));
    box.appendChild(el('div', 'hd-job', cap(R.owner.call) + ': ' + R.relText() + ' (' + (R.rel > 0 ? '+' : '') + R.rel + ') · ' + RD.modeText[R.mode]));
    if (om) {                                                     // Chương 4 Bước 5B: Ổ Mây hút người xem kiểu "sống ảo"
      box.appendChild(el('div', 'hd-perk' + (R.mode === 'hoa' ? ' on' : ''), R.mode === 'hoa'
        ? '✓ Hợp tác: chị Diễm gửi gia đình, hưu trí, công nhân qua. Dân văn phòng, nước ngoài, streamer vẫn hơi chuộng bên đó.'
        : '⚠ Dân văn phòng, nước ngoài, streamer ít tới xem dãy mình hơn. Người kiểu đó đang buồn (dưới ' + RD.poachBelow + ') dễ nhảy qua Ổ Mây.'));
      if (s.rival.poached) box.appendChild(el('div', 'hd-job', 'Đã có ' + s.rival.poached + ' người thuê nhảy sang Ổ Mây.'));
      return;
    }
    box.appendChild(el('div', 'hd-perk' + (R.stealing ? '' : ' on'), R.stealing
      ? '⚠ Trọ Xanh hơn sao: bớt người xem phòng. Người thuê đang buồn (dưới ' + RD.poachBelow + ') dễ nhảy qua bển.'
      : R.mode === 'hoa' ? '✓ Bạn làm ăn: không giành khách, chú Hai hết phòng là dẫn khách qua.'
      : '✓ Dãy mình hơn sao: khách vẫn ghé đông. Người thuê đang buồn vẫn có thể nhảy qua bển.'));
    if (s.rival.poached) box.appendChild(el('div', 'hd-job', 'Đã có ' + s.rival.poached + ' người thuê nhảy sang Trọ Xanh.'));
    // Chương 3: tiệm chú Hai dưới Trọ Xanh, chuyện sang lại
    const k = R.kiot;
    if (k) box.appendChild(el('div', 'hd-perk' + (R.clash ? '' : ' on'), R.clash ? '⚠ Chú Hai mở tiệm ' + k.data.sign.toLowerCase() + ' y chang tiệm ki-ốt mình: tiệm mình bán chậm hơn.'
      : 'Dưới Trọ Xanh có tiệm ' + k.data.sign.toLowerCase() + ' của chú Hai' + (R.mode === 'hoa' && DTC.state.kiosk && DTC.state.kiosk.shop ? ', chú chỉ khách qua tiệm ki-ốt mình.' : '.')));
    const tx = s.flags.troXanh;
    if (tx) box.appendChild(el('div', 'hd-job', tx === 'giu' ? 'Chú Hai giữ Trọ Xanh chờ mình tới đầu năm (giá ' + U.moneyShort(R.sellPrice) + ').' : 'Chú Hai đã tính bán Trọ Xanh cho người khác.'));
  }
  function rivalCard(card) {
    const r = DTC.state.rival;
    const om = DTC.Rival.om;
    if (!DTC.Rival.open) {
      if (DTC.Rival.mine) { card.appendChild(el('p', 'hd-tip', '💚 ' + DTC.Props.title('tx') + ' cuối hẻm giờ là dãy thứ hai của mình. Hết đối thủ trong hẻm.')); return; }
      if (r.teased) card.appendChild(el('p', 'hd-tip', '🏚 Nhà cuối hẻm đang sửa sang. Nghe nói sắp mở dãy trọ mới.'));
      return;
    }
    const c = el('div', 'hd-person hd-rival');
    const f = el('div', 'mg-face');
    f.appendChild(face(DTC.Rival.owner.id, DTC.Rival.rel >= 1 ? 'vui' : DTC.Rival.rel <= -6 ? 'gian' : 'binh'));
    c.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Đối thủ cuối hẻm'));
    info.appendChild(el('div', 'hd-name', om ? DTC.Rival.name + ' · chị Diễm' : 'Trọ Xanh · chú Hai Lúa'));
    rivalInfo(info);
    c.appendChild(info);
    const acts = el('div', 'hd-acts');
    acts.appendChild(btn('big-btn small mg-btn green', 'Ghé', () => { DTC.Sound.play('click'); visit('troXanh'); }));
    acts.appendChild(btn('big-btn small alt mg-btn', 'Đi tới', () => { DTC.Sound.play('click'); close(); goTo('troXanh'); }));
    c.appendChild(acts);
    card.appendChild(c);
  }
  function rivalPlace(card) {
    const om = DTC.Rival.om, O = DTC.Rival.owner;
    head(card, DTC.Rival.name, true);
    const box = el('div', 'mg-owner');
    const f = el('div', 'mg-face');
    f.appendChild(face(O.id, DTC.Rival.rel >= 1 ? 'vui' : DTC.Rival.rel <= -6 ? 'gian' : 'binh', 0.55));
    box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', O.role));
    info.appendChild(el('div', 'mg-name', om ? 'Chị Diễm' : 'Chú Hai Lúa'));
    info.appendChild(el('div', 'hd-say', '“' + (note || greet.troXanh) + '”'));
    box.appendChild(info);
    card.appendChild(box);
    const st = el('div', 'hd-rep');
    rivalInfo(st);
    card.appendChild(st);
    card.appendChild(el('div', 'tcard-h', 'Làm gì ở đây'));
    const acts = el('div', 'hd-actions');
    const cost = 25000, ok = DTC.Rival.canChat && DTC.state.money >= cost;
    const b = btn('hd-act', null, () => {
      const say = DTC.Rival.chat();
      if (!say) return;
      DTC.Economy.add(-cost, om ? 'Mời chị Diễm ly trà sữa' : 'Mời chú Hai ly cà phê', 'khac');
      DTC.Sound.play('click'); note = say; render();
    });
    b.appendChild(el('b', null, om ? 'Mời chị Diễm ly trà sữa (25k)' : 'Mời chú Hai ly cà phê (25k)'));
    b.appendChild(el('span', null, DTC.Rival.canChat ? '+1 quan hệ' : 'Mới mời rồi, vài bữa nữa'));
    b.disabled = !ok;
    acts.appendChild(b);
    if (DTC.Rival.canPeace) {                                   // chú Hai đã mời bắt tay mà mình chưa nhận lời
      const need = DTC.data.rival.peaceRel, can = DTC.Rival.rel >= need;
      const pb = btn('hd-act', null, () => {
        if (!DTC.Rival.makePeace()) return;
        DTC.Sound.play('quest'); note = 'Vậy là bạn làm ăn nghen! Bên chú hết phòng là dẫn khách qua.'; render();
      });
      pb.appendChild(el('b', null, 'Bắt tay làm hoà'));
      pb.appendChild(el('span', null, can ? 'Thôi giành khách, giới thiệu khách cho nhau · +3 uy tín' : 'Chú Hai còn giận: cần quan hệ từ ' + need));
      pb.disabled = !can;
      acts.appendChild(pb);
    }
    const B = DTC.Branch, txs = B.status('tx');                 // Chương 4: chú Hai giữ Trọ Xanh chờ mình sang lại (js/systems/branch.js)
    if (txs === 'sale' || txs === 'buying') {
      const sb = btn('hd-act', null, () => {
        DTC.Sound.play('click'); close();
        if (txs === 'buying' || B.seen('tx')) DTC.BranchCard.open('tx'); else B.visit('tx');
      });
      sb.appendChild(el('b', null, txs === 'buying' ? 'Trọ Xanh đang sang tên' : 'Xem sang lại Trọ Xanh'));
      sb.appendChild(el('span', null, txs === 'buying' ? 'Còn ' + B.daysLeft() + ' ngày' : 'Chú để lại ' + U.moneyShort(B.price('tx')) + ' · 6 phòng, đi bộ là tới'));
      sb.disabled = txs === 'sale' && !B.canGo;
      acts.appendChild(sb);
    }
    card.appendChild(acts);
    card.appendChild(el('p', 'hd-tip', om ? 'Ổ Mây không hạ giá giành khách mà hút người thích phòng “sống ảo”. Giữ người thuê kiểu văn phòng, nước ngoài, streamer vui (từ 40) thì họ không nhảy qua. Thân chị Diễm thì dễ rủ hợp tác.'
      : 'Quan hệ với chú Hai tốt thì nói chuyện dễ (lúc chú câu khách). Giữ danh tiếng cao hơn Trọ Xanh thì khách không bị giành.'));
  }

  // ----- Chuyện lớn trong hẻm (V2 Bước 6) -----
  function newsBox(card) {
    const list = DTC.BigEvents.news();
    if (DTC.BigEvents.flooding) list.unshift('🌊 Hẻm đang ngập, mấy bữa nữa nước mới rút');
    if (DTC.BigEvents.blackout) list.unshift('🔌 Cả hẻm đang mất điện' + (DTC.state.events.gen ? ' (dãy mình chạy máy phát)' : ''));
    if (!list.length) return;
    card.appendChild(el('div', 'tcard-h', 'Chuyện lớn trong hẻm'));
    const box = el('div', 'hd-log');
    for (const x of list) box.appendChild(el('div', 'hd-logrow', x));
    card.appendChild(box);
  }

  function place(card, id) {
    if (id === 'troXanh') return rivalPlace(card);
    const p = DTC.Hood.place(id);
    head(card, p.shop, true);
    const box = el('div', 'mg-owner');
    const f = el('div', 'mg-face');
    f.appendChild(face(id, DTC.Hood.close(id) >= HD().perkAt ? 'vui' : 'binh', 0.55));
    box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', p.role));
    info.appendChild(el('div', 'mg-name', cap(p.call)));
    info.appendChild(el('div', 'hd-say', '“' + (note || greet[id]) + '”'));
    box.appendChild(info);
    card.appendChild(box);
    card.appendChild(el('p', 'hd-tip', p.about));
    const cl = DTC.Hood.close(id), row = el('div', 'hd-close big');
    row.appendChild(el('span', null, 'Thân ' + cl + '/100'));
    row.appendChild(bar(cl, [HD().perkAt]));
    card.appendChild(row);
    card.appendChild(el('div', 'hd-perk' + (DTC.Hood.perk(id) ? ' on' : ''), (DTC.Hood.perk(id) ? '✓ Ưu đãi: ' : '🔒 Thân từ ' + HD().perkAt + ': ') + p.perk));

    // Việc nhờ
    card.appendChild(el('div', 'tcard-h', 'Việc nhờ'));
    const jb = el('div', 'hd-jobbox');
    const o = DTC.Hood.offer(id), a = DTC.Hood.active(id);
    if (o) {
      jb.appendChild(el('div', 'rp-name', o.title));
      jb.appendChild(el('p', 'hd-quote', o.say));
      jb.appendChild(el('div', 'rp-note', 'Cần: ' + DTC.Hood.jobNeed(o) + ' · Thưởng: ' + DTC.Hood.rewardText(o.reward)));
      jb.appendChild(el('div', 'rp-note', 'Không giúp kịp: −' + -HD().fail.hood + ' uy tín, −' + -HD().fail.close + ' thân.'));
      const r = el('div', 'tcard-actions');
      const ok = btn('big-btn small', o.kind === 'pay' ? 'Giúp (' + U.moneyShort(o.cost) + ')' : 'Nhận lời', () => {
        if (!DTC.Hood.accept(id)) return;
        DTC.Sound.play(o.kind === 'pay' ? 'buy' : 'click'); note = o.kind === 'pay' ? null : 'Cảm ơn con nha!'; render();
      });
      ok.disabled = o.kind === 'pay' && DTC.state.money < o.cost;
      r.appendChild(ok);
      r.appendChild(btn('big-btn small alt', 'Từ chối', () => { DTC.Sound.play('click'); DTC.Hood.decline(id); note = 'Ừ, thôi để người khác.'; render(); }));
      jb.appendChild(r);
    } else if (a) {
      const pr = DTC.Hood.progress(id);
      jb.appendChild(el('div', 'rp-name', a.data.title));
      jb.appendChild(el('div', 'rp-note', DTC.Hood.jobNeed(a.data) + ' · ' + pr.text + ' · còn ' + pr.left + ' ngày'));
      jb.appendChild(el('div', 'rp-note', 'Thưởng: ' + DTC.Hood.rewardText(a.data.reward)));
    } else jb.appendChild(el('div', 'rp-note', cap(p.call) + ' chưa nhờ gì. Ghé lại sau nha.'));
    card.appendChild(jb);

    // Việc làm được
    card.appendChild(el('div', 'tcard-h', 'Làm gì ở đây'));
    const acts = el('div', 'hd-actions');
    for (const x of DTC.Hood.actions(id)) {
      const label = x.label + (x.cost ? ' (' + U.moneyShort(x.cost) + ')' : '');
      const sub = !x.needOk ? { empty: 'Cần có phòng trống', unregistered: 'Ai cũng đăng ký rồi', broken: 'Không có đồ hư' }[x.need]
        : x.wait ? (x.every === 'month' ? 'Tháng này góp rồi' : x.every === 1 ? 'Mai ghé lại' : 'Còn ' + x.wait + ' ngày')
        : !x.money ? 'Không đủ tiền' : [x.hood ? '+' + x.hood + ' uy tín' : '', x.close ? '+' + x.close + ' thân' : ''].filter(Boolean).join(' · ');
      const b = btn('hd-act', null, () => {
        const res = DTC.Hood.doAction(id, x.id);
        if (!res) return;
        DTC.Sound.play(x.cost ? 'buy' : 'click');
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
    const C = DTC.Construction, bk = C.next();
    if (id === 'chuBay' && bk && !DTC.state.construction && C.unlocked(bk)) {
      const okP = C.canPermit(bk), t3 = bk === 'tang3';
      card.appendChild(el('div', 'hd-perk' + (okP ? ' on' : ''), okP ? '✓ Chú Bảy chịu ký giấy xây ' + (t3 ? 'tầng 3' : 'tầng') + '. Vô Nâng cấp → Xây dựng.'
        : '🔒 Giấy xây ' + (t3 ? 'tầng 3' : 'tầng') + ': chú Bảy chỉ ký khi uy tín khu phố từ ' + C.permitLevel(bk) + ' (đang ' + DTC.Hood.rep + ')' + (t3 ? '. "Ba tầng rồi đó nha, phải coi kỹ."' : '.')));
    }
  }

  function render() {
    const card = $('hood-card');
    card.innerHTML = '';
    if (view) place(card, view); else overview(card);
  }

  function visit(id) {
    view = id; note = null;
    greet[id] = DTC.Lines.pick([id === 'troXanh' ? DTC.Rival.owner.id : id], 'chao') || 'Chào con!';
    render();
  }

  // Kéo khung nhìn tới nhà đó
  function goTo(id) {
    const v = DTC.Render.view, x = id === 'troXanh' ? DTC.data.rival.x : DTC.Hood.place(id).x;
    DTC.Render.cam = { cx: x, cy: v.top + v.H / 2 };
    DTC.Render.place();
  }

  function open(id) {
    if (!DTC.Hood.on) return;
    view = null; note = null;
    if (id) visit(id); else render();
    $('hood').hidden = false;
  }
  function close() {
    $('hood').hidden = true;
    view = null; note = null;
  }

  // Giới thiệu lần đầu (vài ngày sau khi mở khu phố)
  function intro() {
    const L = HD().levels;
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('chuBay'), 'binh'),
      title: 'Chú Bảy tổ trưởng ghé chơi',
      text: ['“Chủ trọ mới đó hả? Chú là Bảy, tổ trưởng tổ dân phố 5. Hẻm này ai cũng biết mặt nhau hết.”',
        'Uy tín khu phố bắt đầu ở ' + DTC.Hood.rep + '/100. Từ ' + L.permit + ' chú Bảy mới ký giấy xây tầng. Từ ' + L.perks + ' cô Tư báo trước tin xấu, anh Sơn giới thiệu khách. Dưới ' + L.bad + ' là hàng xóm méc phường.',
        'Góp quỹ, giúp hàng xóm việc nhỏ (dấu ! trên đầu họ), đăng ký tạm trú đủ thì uy tín lên. Người thuê ồn khuya, xe chắn lối thì xuống. Bấm nút Khu phố ở thanh dưới để xem.'],
      buttons: [{ label: 'Xem khu phố', onClick: () => open() }, { label: 'Dạ, con biết rồi', kind: 'alt' }],
    });
  }

  let lastHud = '';
  DTC.module('HoodPanel', {
    init() {
      DTC.UI.live('hood', render, ['day:start', 'money:change', 'hood:offer', 'hood:job']);   // bảng không dừng game: có chuyện thì vẽ lại
      $('btn-hood').addEventListener('click', () => { DTC.Sound.play('click'); open(); });
      $('hud-hood-pill').addEventListener('click', () => { DTC.Sound.play('click'); open(); });
      $('hood').addEventListener('click', e => { if (e.target.id === 'hood') close(); });
      DTC.on('hood:tap', ({ id }) => {
        DTC.Sound.play('click');
        if (DTC.Hood.on) { open(id); return; }
        DTC.HoodScene.say(id, DTC.Lines.pick([id], 'chao'));                       // Chương 1: chỉ chào
        DTC.UI.toast('Hàng xóm trong hẻm. Từ Chương 2 mới giao lưu, nhờ vả được.');
      });
      DTC.on('hood:offer', ({ from, job }) => DTC.UI.toast(cap(from.call) + ' có việc muốn nhờ: ' + job.title + '. Bấm vào nhà ' + from.call + ' để xem.', 4500));
      DTC.on('hood:job', ({ from, job, ok, text }) => {
        DTC.Sound.play(ok ? 'quest' : 'click');
        DTC.UI.toast((ok ? '✔ ' : '✘ ') + job.title + ': ' + text + (ok ? ' (' + DTC.Hood.rewardText(job.reward) + ')' : ''), 5000);
      });
      DTC.on('hood:warn', ({ from, text }) => DTC.UI.toast('Cô Tư mách: “' + text + '”', 6000));
      DTC.on('hood:refer', () => DTC.UI.toast('Anh Sơn giới thiệu một người ghé xem phòng.', 4000));
      // V2 Bước 6: Trọ Xanh
      DTC.on('rival:teaser', ({ text }) => DTC.UI.toast('Cô Tư mách: “' + text + '”', 6000));
      DTC.on('rival:open', () => DTC.UI.toast('Trọ Xanh khai trương ở cuối hẻm! Xem trong bảng Khu phố.', 5000));
      DTC.on('rival:news', ({ text }) => DTC.UI.toast(text, 6000));   // Chương 3: chú Hai mở tiệm, đổi tiệm, bán Trọ Xanh
      DTC.on('rival:refer', e => DTC.UI.toast(e && e.text ? e.text : 'Chú Hai giới thiệu khách: “Bên chú hết phòng, qua bên chủ trọ coi nha.”', 4500));
      DTC.on('rival:call', ({ text }) => DTC.UI.toast('📞 Chú Hai gọi từ quê: “' + text + '”', 7000));   // Chương 4 Bước 5B: đã sang lại Trọ Xanh
      DTC.on('rival:mode', ({ mode }) => { lastHud = ''; if (mode === 'canh' && !DTC.Rival.om) DTC.UI.toast('Trọ Xanh tuyên chiến: hạ giá, giành khách dữ hơn!', 4500); });
      DTC.on('hood:change', ({ delta, why }) => { if (Math.abs(delta) >= 3) DTC.UI.toast('Uy tín khu phố ' + (delta > 0 ? '+' : '−') + Math.abs(delta) + ': ' + why, 3500); });
      DTC.on('trait:reveal', ({ by }) => { if (by === 'coTu') lastHud = ''; });
    },
    frame() {
      const s = DTC.state;
      if (!s) return;
      const on = DTC.Hood.on && (!DTC.Props || DTC.Props.atHome), h = s.hood;   // Chương 4: ở dãy khác không có khu phố hẻm 47
      const offers = on ? DTC.Hood.places().filter(p => DTC.Hood.offer(p.id)).length : 0;
      const key = [on, h && h.rep, offers].join('|');
      if (key !== lastHud) {
        lastHud = key;
        $('btn-hood').hidden = !on;
        $('hud-hood-pill').hidden = !on;
        if (on) $('hud-hood').textContent = h.rep;
        $('hud-hood-pill').classList.toggle('bad', on && h.rep < HD().levels.bad);
        const dot = $('hood-dot');
        dot.hidden = !offers; dot.textContent = offers;
      }
      // Lời giới thiệu: vài ngày sau khi mở khu phố, lúc không có hộp nào đang mở
      if (on && h.started && !h.met && s.time.day >= 3 && DTC.Game.running && !DTC.UI.panelOpen) { h.met = true; intro(); }
    },
    open,
    get isOpen() { return !$('hood').hidden; },
  });
})();
