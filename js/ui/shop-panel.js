// Bảng tiệm tạp hoá (bấm vào tiệm sát cổng, hoặc Nâng cấp → Kiếm thêm). Logic: js/systems/shop.js, khách: js/gfx/shop-scene.js.
//   Chưa mở: cô Tư kể, nút Mở tiệm.
//   Đã mở: khách đang chờ + Tính hết / Hỏi ý, sổ hôm nay / tháng này, sổ ghi nợ, hàng đang chờ giao, giá bán (rẻ / giá chợ / mắc),
//          nhập hàng (chọn số lượng từng món, Nhập đầy kệ, Đặt hàng), trứng sắp hư thì biếu người thuê.
//          Bước C: cấp tiệm (nâng cấp kế: cần bán cho đủ khách + tiền, mở món gì), người trông tiệm (thuê / cho nghỉ, dặn ghi sổ, mặc cả, tự nhập hàng).
//          Bước D: hàng theo mùa (seasonView: mùa đang có, mùa sắp tới; món mùa trong danh sách nhập hàng ghi bán tới khi nào), cô Tư mách lúc sắp vào mùa.
// Không dừng game (bảng nào cũng vậy): có chuyện thì vẽ lại (DTC.UI.live).
// Nút nhỏ trong khung góc trái dưới (#shop-chip): có khách chờ thì hiện "N khách chờ tính tiền" + Tính hết, bấm chữ thì kéo khung nhìn tới tiệm.
//   Tiệm đã mở mà không có khách: nút vẫn giữ chỗ (ẩn, .empty) để khung Cô Ba giao phía trên khỏi nhảy.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const SD = () => DTC.data.shop;
  const SH = () => DTC.Shop;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));   // 4.500 → 4,5k
  let cart = {}, note = null;
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

  function head(card, title) {
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }
  const bookLine = (label, b) => label + ': ' + b.n + ' khách mua · thu ' + k(b.rev) + ' · lời ' + k(b.gain) + (b.lost ? ' · ' + b.lost + ' khách bỏ đi' : '');

  function render() {
    const card = $('shop-card'), sh = DTC.state.shop;
    card.innerHTML = '';
    head(card, 'Tiệm tạp hoá Hẻm 47');
    if (!sh.open) closedView(card); else openView(card, sh);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small alt', 'Đi tới tiệm', () => { DTC.Sound.play('click'); close(); goTo(); }));
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  // ----- Hàng theo mùa (Bước D) -----
  const MN = m => 'tháng ' + m;
  const lastMonth = z => z.months[z.months.length - 1];
  // Món mùa trong danh sách nhập hàng: bán tới khi nào / đặt trước / ế
  function seasonNote(x) {
    const z = SH().season(x.season);
    if (SH().seasonPre(x.season)) return el('div', 'sh-sub sea', 'Hàng ' + z.name + ': đặt trước, sang ' + MN(z.months[0]) + ' mới bán.');
    if (SH().seasonLate(x.season)) return el('div', 'sh-sub warn', 'Qua ngày ' + z.until + ' rồi, ít ai mua. Cuối tháng còn dư thì xả cho mối, thu lại ' + Math.round(SD().seasonRule.clear * 100) + '% tiền nhập.');
    return el('div', 'sh-sub sea', 'Hàng ' + z.name + ': bán tới hết ' + MN(lastMonth(z)) + (z.until ? ', bán chạy nhất trước ngày ' + z.until : '') + '. Hết mùa còn dư thì xả nửa giá nhập.');
  }
  function seasonView(card, sh) {
    const on = SH().seasonsOn, soon = Object.keys(SD().seasons).filter(id => !on.includes(id) && SH().season(id).months.includes(DTC.Clock.month % 12 + 1));
    if (!on.length && !soon.length) return;
    const box = el('div', 'build-box sh-sea');
    for (const id of on) {
      const z = SH().season(id), its = SH().seasonItems(id), late = SH().seasonLate(id);
      const boost = Object.keys(z.boost || {}).filter(i => SH().has(i)).map(i => SH().item(i).name.toLowerCase());
      const has = its.some(x => SH().stock(x.id) > 0);
      const bits = [];
      if (its.length) bits.push('bán ' + its.map(x => x.name.toLowerCase()).join(', '));
      if (boost.length) bits.push(boost.join(', ') + ' bán chạy hơn');
      if (z.cust) bits.push(has ? 'thêm khách ghé mua hàng mùa' : 'kệ chưa có hàng mùa, nhập về thì thêm khách');
      box.appendChild(el('div', 'hd-perk ' + (late ? 'sv-warn' : has ? 'on' : ''), '● Đang ' + z.name + (late ? ' (qua ngày ' + z.until + ', hàng mùa ế)' : '') + ': ' + bits.join(' · ') + '.'));
    }
    for (const id of soon) {
      const z = SH().season(id), pre = SH().seasonPre(id), d = DTC.CONFIG.time.daysPerMonth - SD().seasonRule.pre + 1;
      box.appendChild(el('div', 'hd-perk', '○ Tháng sau vào ' + z.name + ': ' + SH().seasonItems(id).map(x => x.name.toLowerCase()).join(', ') + '. ' + (pre ? 'Đặt trước được rồi.' : 'Từ ngày ' + d + ' đặt trước được.')));
    }
    card.appendChild(box);
  }

  // ----- Hàng nhà trồng (Nhà mình, sân vườn): rau, trứng mỗi sáng tự lên kệ, không tốn tiền nhập -----
  function homeView(card) {
    const P = DTC.Home.produce, list = SH().homeItems.filter(x => P[x.id] || SH().stock(x.id) > 0);
    if (!list.length) return;
    card.appendChild(el('div', 'tcard-h', 'Hàng nhà trồng'));
    const box = el('div', 'sh-items');
    for (const x of list) {
      const row = el('div', 'sh-item'), have = SH().stock(x.id), xc = SH().capOf(x.id);
      row.appendChild(DTC.ShopArt.html(x.id));
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, x.name));
      info.appendChild(el('div', 'sh-sub', 'Còn ' + have + '/' + xc + ' ' + x.unit + ' · bán ' + k(SH().priceOf(x.id)) + ' (lời trọn, không tốn tiền nhập)'
        + (P[x.id] ? ' · mỗi sáng thêm ' + P[x.id] + ' ' + x.unit : ' · vườn không còn cho ra')));
      const dl = SH().daysLeft(x.id), ex = SH().expiring(x.id);
      info.appendChild(el('div', 'sh-sub' + (ex ? ' warn' : ''), 'Để được ' + x.life + ' ngày' + (dl != null && have ? ' · lô cũ nhất còn ' + Math.max(0, dl) + ' ngày' : '') + (ex ? ' · ' + ex + ' ' + x.unit + ' mai hư' : '')));
      if (ex) info.appendChild(btn('big-btn small alt sh-give', 'Biếu người thuê ' + ex + ' ' + x.unit + ' (cả dãy vui)', () => {
        const n = SH().give(x.id); if (n) { DTC.Sound.play('buy'); note = { text: 'Đã biếu cả dãy ' + n + ' ' + x.unit + ' ' + x.name.toLowerCase() + '. Ai cũng vui.', kind: 'good' }; render(); }
      }));
      row.appendChild(info);
      box.appendChild(row);
    }
    card.appendChild(box);
  }

  // ----- Chưa mở -----
  function closedView(card) {
    const box = el('div', 'hd-person');
    const f = el('div', 'mg-face'); f.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coTu'), 'vui'), 0.4)); box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', 'Cô Tư sang tiệm'));
    info.appendChild(el('div', 'hd-say', '“Cô bán tạp hoá hai chục năm rồi, giờ già, mỏi lưng lắm. Tiệm này cô sang lại cho con. Hàng còn ít cô để lại luôn, khách quen cô dặn ghé con mua hết rồi.”'));
    box.appendChild(info);
    card.appendChild(box);
    const ul = el('ul', 'sh-list');
    for (const t of [
      'Bán ' + SH().items.length + ' món: ' + SH().items.map(x => x.name.toLowerCase()).join(', ') + '. Nâng cấp tiệm thì bán thêm món, thuê được người trông.',
      'Khách (người qua đường, người thuê đi làm về) tới quầy, trên đầu có đồng xu. Bấm vào khách để tính tiền, tiền vào liền. Đông thì bấm Tính hết.',
      'Để khách chờ lâu thì người ta bỏ đi. Hết hàng thì khách hỏi không có cũng đi.',
      'Hàng hết thì nhập thêm: trả tiền liền, sáng mai xe giao tới.',
      'Mở cửa ' + SD().open[0] + ':00 – ' + SD().open[1] + ':00.',
    ]) ul.appendChild(el('li', null, t));
    card.appendChild(ul);
    const can = DTC.state.money >= SD().openCost;
    const b = btn('big-btn mg-btn orange', 'Mở tiệm (' + k(SD().openCost) + ': dọn dẹp, sơn lại, mua cân)', () => {
      if (!SH().open()) { note = { text: 'Chưa đủ tiền mở tiệm.', kind: 'bad' }; render(); return; }
      DTC.Sound.play('buy'); note = null; render();
    });
    b.disabled = !can;
    card.appendChild(b);
  }

  // ----- Đã mở -----
  function openView(card, sh) {
    const top = el('div', 'build-box sh-top');
    const w = DTC.ShopScene.waiting;
    const st = el('div', 'sh-status');
    st.appendChild(el('b', SH().selling ? 'good' : '', SH().selling ? '● Đang mở cửa' : '● Đã đóng cửa (mở ' + SD().open[0] + ':00 – ' + SD().open[1] + ':00)'));
    const ask = DTC.ShopScene.asking, plainN = w - ask;
    st.appendChild(el('span', null, w ? w + ' khách đang chờ' + (ask ? ' (' + ask + ' người cần hỏi ý)' : '') : 'Không ai đang chờ'));
    if (plainN) st.appendChild(btn('big-btn small mg-btn green', plainN > 1 ? 'Tính hết' : 'Tính tiền', () => { all(); render(); }));
    if (ask) st.appendChild(btn('big-btn small mg-btn orange sh-ask', 'Hỏi ý', () => { DTC.Sound.play('click'); DTC.ShopScene.askFirst(); }));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', bookLine('Hôm nay', sh.today)));
    top.appendChild(el('div', 'rp-note', bookLine('Tháng này', sh.month) + ' · nhập hàng ' + k(sh.month.buy)
      + (sh.month.spoil ? ' · hư, biếu ' + k(sh.month.spoil) : '') + (sh.month.clear ? ' · lỗ xả hàng mùa ' + k(sh.month.clear) : '') + (sh.month.stolen ? ' · mất trộm ' + k(sh.month.stolen) : '') + (sh.month.wage ? ' · lương ' + k(sh.month.wage) : '')));
    if (sh.last) top.appendChild(el('div', 'rp-note', 'Tháng trước: thu ' + k(sh.last.rev) + ', nhập ' + k(sh.last.buy) + ', lời ' + k(sh.last.gain) + (sh.last.wage ? ', trả lương ' + k(sh.last.wage) : '') + '.'));
    const r = SH().rate;
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.max(1, Math.round(r)) + ' khách mỗi ngày (nhiều người thuê thì đông khách, kệ trống thì vắng).'));
    const emp = SH().empties;
    if (emp.length) top.appendChild(el('div', 'hd-perk sv-warn', 'Hết hàng: ' + emp.map(x => x.name.toLowerCase()).join(', ') + '. Khách hỏi không có thì bỏ đi.'));
    if (SH().kioskRival) top.appendChild(el('div', 'hd-perk sv-warn', 'Ki-ốt P1 cũng bán tạp hoá: bị giành bớt khách.'));
    const tabs = Object.entries(sh.tab).filter(([id]) => DTC.Tenants.get(id));
    if (tabs.length) top.appendChild(el('div', 'hd-perk', 'Sổ ghi nợ: ' + tabs.map(([id, a]) => DTC.Tenants.get(id).call + ' ' + k(a)).join(' · ') + '. Cuối tháng gõ cửa thu tiền phòng, ai trả đủ là trả luôn sổ.'));
    if (sh.order) top.appendChild(el('div', 'hd-perk on', 'Đang chờ giao (sáng mai ' + SD().deliverAt + ' giờ): ' + Object.entries(sh.order.items).map(([id, n]) => SH().item(id).name.toLowerCase() + ' ×' + n).join(', ') + '.'));
    card.appendChild(top);
    seasonView(card, sh);
    tierView(card, sh);
    staffView(card, sh);
    homeView(card);

    // Mức giá
    card.appendChild(el('div', 'tcard-h', 'Giá bán'));
    const pr = el('div', 'sh-prices');
    for (const [id, p] of Object.entries(SD().prices)) {
      const b = btn('sh-price' + (sh.price === id ? ' on' : ''), '', () => { DTC.Sound.play('click'); SH().setPrice(id); render(); });
      b.appendChild(el('b', null, p.name + (p.mul !== 1 ? ' (' + (p.mul > 1 ? '+' : '−') + Math.round(Math.abs(p.mul - 1) * 100) + '%)' : '')));
      b.appendChild(el('span', null, p.text));
      pr.appendChild(b);
    }
    card.appendChild(pr);

    // Nhập hàng
    card.appendChild(el('div', 'tcard-h', 'Nhập hàng'));
    const list = el('div', 'sh-items');
    for (const id of Object.keys(cart)) if (!SH().orderable.some(x => x.id === id)) delete cart[id];   // hết mùa / hết đặt trước: bỏ khỏi giỏ
    for (const x of SH().orderable) {
      const row = el('div', 'sh-item'), have = SH().stock(x.id), room = SH().room(x.id), n = Math.min(cart[x.id] || 0, room), xc = SH().capOf(x.id);
      cart[x.id] = n;
      row.appendChild(DTC.ShopArt.html(x.id));                                   // hình pixel món hàng (js/gfx/shop-art.js)
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, x.name));
      const bar = el('div', 'sh-bar' + (have <= 0 ? ' empty' : have < xc * 0.25 ? ' low' : ''));
      const fill = el('span'); fill.style.width = Math.round(100 * have / xc) + '%'; bar.appendChild(fill);
      const pend = SH().pending(x.id);
      if (pend) { const p = el('span', 'pend'); p.style.left = Math.round(100 * have / xc) + '%'; p.style.width = Math.round(100 * pend / xc) + '%'; bar.appendChild(p); }
      info.appendChild(bar);
      const sell = SH().priceOf(x.id);
      info.appendChild(el('div', 'sh-sub', 'Còn ' + have + '/' + xc + ' ' + x.unit + (pend ? ' (+' + pend + ' sắp giao)' : '') + ' · nhập ' + k(SH().buyOf(x)) + ', bán ' + k(sell) + ' (lời ' + k(sell - SH().buyOf(x)) + ')'));
      if (x.season) info.appendChild(seasonNote(x));
      if (x.life) {                                                            // món có hạn: còn mấy ngày, sắp hư thì biếu
        const dl = SH().daysLeft(x.id), ex = SH().expiring(x.id);
        info.appendChild(el('div', 'sh-sub' + (ex ? ' warn' : ''), 'Để được ' + x.life + ' ngày' + (dl != null && have ? ' · lô cũ nhất còn ' + Math.max(0, dl) + ' ngày' : '') + (ex ? ' · ' + ex + ' ' + x.unit + ' mai hư' : '')));
        if (ex) info.appendChild(btn('big-btn small alt sh-give', 'Biếu người thuê ' + ex + ' ' + x.unit + ' (cả dãy vui)', () => {
          const n = SH().give(x.id); if (n) { DTC.Sound.play('buy'); note = { text: 'Đã biếu cả dãy ' + n + ' ' + x.unit + ' ' + x.name.toLowerCase() + '. Ai cũng vui.', kind: 'good' }; render(); }
        }));
      }
      row.appendChild(info);
      const step = el('div', 'sh-step');
      const minus = btn('pill btn', '−', () => { cart[x.id] = Math.max(0, n - x.pack); DTC.Sound.play('click'); render(); });
      const plus = btn('pill btn', '+' + x.pack, () => { cart[x.id] = Math.min(room, n + x.pack); DTC.Sound.play('click'); render(); });
      minus.disabled = n <= 0; plus.disabled = n >= room;
      step.appendChild(minus);
      step.appendChild(el('b', null, String(n)));
      step.appendChild(plus);
      row.appendChild(step);
      list.appendChild(row);
    }
    card.appendChild(list);
    const cost = SH().cost(cart);
    const acts = el('div', 'tcard-actions sh-acts');
    acts.appendChild(btn('big-btn small alt', 'Nhập đầy kệ', () => { cart = SH().fillUp(); DTC.Sound.play('click'); note = null; render(); }));
    if (cost) acts.appendChild(btn('big-btn small alt', 'Bỏ chọn', () => { cart = {}; DTC.Sound.play('click'); render(); }));
    const order = btn('big-btn small mg-btn green', cost ? 'Đặt hàng · ' + k(cost) : 'Chọn hàng để nhập', () => {
      if (DTC.state.money < cost) { note = { text: 'Không đủ tiền. Bớt lại hàng đi con.', kind: 'bad' }; render(); return; }
      if (SH().order(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Đã đặt hàng. Sáng mai ' + SD().deliverAt + ' giờ xe giao tới.' }; render(); }
    });
    order.disabled = !cost || DTC.state.money < cost;
    acts.appendChild(order);
    // Xe máy chở hàng được (Nhà mình): chạy đi lấy liền, về sau 2 giờ
    const RD = DTC.data.garage.rush;
    if (DTC.Garage.canRush && cost) {
      const rc = SH().rushCheck(cart);
      const rush = btn('big-btn small mg-btn', 'Chạy đi lấy liền · ' + k((rc.cost || 0) + RD.fuel), () => {
        const r = SH().rushOrder(cart);
        if (r.ok) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Chủ trọ chạy xe đi lấy hàng. Khoảng ' + RD.hours + ' tiếng nữa hàng về (xăng ' + k(RD.fuel) + ').' }; render(); }
      });
      rush.disabled = !rc.ok;
      if (!rc.ok) rush.title = rc.why;
      acts.appendChild(rush);
    }
    card.appendChild(acts);
    if (sh.rush) card.appendChild(el('p', 'rp-note', 'Đang chạy đi lấy hàng: ' + Object.entries(sh.rush.items).map(([id, n]) => SH().item(id).name.toLowerCase() + ' ×' + n).join(', ') + '.'));
    const disc = DTC.Garage.discount(false);
    if (disc) card.appendChild(el('p', 'rp-note', 'Có ' + DTC.Garage.cargo.name.toLowerCase() + ': giá nhập −' + Math.round(disc * 100) + '%' + (DTC.Garage.discount(true) ? ', người trông tiệm tự nhập cũng được giảm.' : ' (người trông tiệm tự nhập thì không giảm).')));
    else if (!DTC.Garage.canRush && cost) card.appendChild(el('p', 'rp-note', 'Đổi xe tay ga (Nhà mình → Xe) là chạy đi lấy hàng liền được, khỏi chờ sáng mai.'));
    if (cost && DTC.state.money < cost) card.appendChild(el('p', 'ks-note bad', 'Đang có ' + k(DTC.state.money) + ', không đủ ' + k(cost) + '.'));
  }

  // ----- Cấp tiệm -----
  function tierView(card, sh) {
    const T = SD().tiers, cur = SH().tier, nx = SH().next;
    card.appendChild(el('div', 'tcard-h', 'Cấp tiệm: ' + sh.lvl + '/' + T.length + ' · ' + cur.name));
    if (!nx) { card.appendChild(el('div', 'hd-perk on', 'Tiệm đã nâng hết cấp. Đông khách nhất hẻm rồi!')); return; }
    const box = el('div', 'build-box sh-tier');
    box.appendChild(el('b', null, 'Cấp ' + (sh.lvl + 1) + ': ' + nx.name));
    box.appendChild(el('div', 'rp-note', nx.text));
    const news = SD().items.filter(x => x.tier === sh.lvl + 1);
    if (news.length) {
      const row = el('div', 'sh-new');
      row.appendChild(el('span', null, 'Món mới:'));
      for (const x of news) { const s = el('span', 'sh-new-it'); s.appendChild(DTC.ShopArt.html(x.id, 0.8)); s.appendChild(el('span', null, x.name)); row.appendChild(s); }
      box.appendChild(row);
    }
    const why = SH().upgradeBlock(), done = Math.min(sh.total.n, nx.need);
    box.appendChild(el('div', 'sh-sub' + (why === 'need' ? ' warn' : ''), 'Đã bán cho ' + done + '/' + nx.need + ' khách' + (why === 'need' ? ' (bán thêm ' + (nx.need - sh.total.n) + ' khách nữa mới nâng được)' : ' ✓')));
    const b = btn('big-btn small mg-btn orange', 'Nâng cấp · ' + k(nx.cost), () => {
      if (!SH().upgrade()) { note = { text: SH().upgradeBlock() === 'money' ? 'Chưa đủ tiền nâng cấp.' : 'Chưa bán đủ khách.', kind: 'bad' }; render(); return; }
      DTC.Sound.play('buy'); note = { text: 'Tiệm lên cấp ' + sh.lvl + ': ' + SH().tier.name.toLowerCase() + '!', kind: 'good' }; render();
    });
    b.disabled = !!why;
    box.appendChild(b);
    card.appendChild(box);
  }

  // ----- Người trông tiệm (tìm người ở bảng Người làm: js/ui/hire-panel.js) -----
  function staffView(card, sh) {
    const S = SD().staff, st = sh.staff, H = DTC.Hire;
    card.appendChild(el('div', 'tcard-h', 'Người trông tiệm'));
    if (!SH().canHire) { card.appendChild(el('div', 'rp-note', 'Nâng tiệm lên cấp ' + S.from + ' thì thuê được người trông: tự tính tiền cho khách, mình rảnh tay lo dãy trọ.')); return; }
    const box = el('div', 'hd-person sh-staff');
    if (!st) {
      const info = el('div', 'mg-info'), n = H.cands('tiem').length, hunt = H.hunt('tiem');
      info.appendChild(el('div', 'rp-note', 'Chưa có người trông. Tìm người ở bảng Người làm: nhờ người quen, dán giấy, đăng nhóm… Người giỏi tính tiền nhanh hơn, lương cao hơn.'
        + (n ? ' Đang có ' + n + ' người chờ gặp.' : hunt ? ' Đang tìm, vài bữa có người tới.' : '')));
      if (sh.lvl < 4) info.appendChild(el('div', 'sh-sub', 'Tiệm còn nhỏ thì lương gần bằng tiền lời: thuê để rảnh tay thôi. Tiệm cấp 4–5 đông khách mới lời nhiều.'));
      info.appendChild(btn('big-btn small mg-btn green', n ? 'Gặp người xin việc (' + n + ')' : 'Tìm người trông tiệm', () => { DTC.Sound.play('click'); DTC.HirePanel.open('tiem'); }));
      box.appendChild(info); card.appendChild(box);
      return;
    }
    const f = el('div', 'mg-face'); f.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(st.look || DTC.Looks.fixed(S.look), 'vui'), 0.4)); box.appendChild(f);
    const info = el('div', 'mg-info');
    info.appendChild(el('div', 'mg-role', cap(st.call) + ' · ' + H.stars(st.tier) + ' ' + H.tier(st.tier).name + ' · ' + H.mood(st.mood).name.toLowerCase()));
    info.appendChild(el('div', 'rp-note', cap(st.call) + ' đang trông tiệm, tự tính tiền cho khách. Lương ' + k(st.wage || S.wage) + '/tháng. Tháng này làm ' + st.days + ' ngày, cuối tháng trả ' + k(SH().wageFor(st.days)) + '.'));
    const opt = (label, key, a, b, disabled) => {
      const row = el('div', 'sh-opt-row');
      row.appendChild(el('span', null, label));
      for (const [v, text] of [[true, a], [false, b]]) {
        const o = btn('sh-opt' + (st[key] === v ? ' on' : ''), text, () => { DTC.Sound.play('click'); SH().setStaff(key, v); render(); });
        o.disabled = !!disabled; row.appendChild(o);
      }
      return row;
    };
    info.appendChild(opt('Người thuê xin ghi sổ:', 'credit', 'Cho ghi', 'Không cho'));
    info.appendChild(opt('Khách mặc cả:', 'haggle', 'Bớt', 'Không bớt'));
    const auto = SH().tier.auto;
    info.appendChild(opt('Tự nhập hàng buổi tối:', 'restock', 'Có', 'Không', !auto));
    if (!auto) info.appendChild(el('div', 'sh-sub', 'Tự nhập hàng: cần cấp ' + (SD().tiers.findIndex(t => t.auto) + 1) + ' (máy tính tiền biết món nào sắp hết).'));
    else if (st.restock) info.appendChild(el('div', 'sh-sub', 'Món nào còn dưới ' + Math.round(SD().staff.restockAt * 100) + '% kệ thì ' + SD().staff.restockHour + ' giờ tối ' + st.call + ' đặt cho đầy (trứng, sữa nhập nửa kệ cho khỏi hư), trả bằng tiền trong túi.'));
    info.appendChild(btn('big-btn small alt', 'Đổi người / cho nghỉ', () => { DTC.Sound.play('click'); DTC.HirePanel.open('tiem'); }));
    box.appendChild(info); card.appendChild(box);
  }

  function all() {
    const r = DTC.ShopScene.checkoutAll();
    if (r.n) DTC.UI.toast('Tính tiền ' + r.n + ' khách: +' + k(r.sum), 2200);
  }
  function goTo() {
    const v = DTC.Render.view, L = DTC.data.house.lots[DTC.data.house.shopLot];
    DTC.Render.cam = { cx: L.x + L.w / 2, cy: v.top + v.H / 2 };
    DTC.Render.place();
  }
  function open() { note = null; render(); $('shop').hidden = false; }
  function close() { $('shop').hidden = true; }

  // ----- Nút "khách chờ" trong khung góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip'); chip.id = 'shop-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const s = DTC.state, shopOpen = !!(s && s.shop && s.shop.open) && !DTC.Shop.away, w = shopOpen ? DTC.ShopScene.waiting : 0;   // Chương 4: ở dãy xa thì không tính tiền tiệm được
    const ask = w ? DTC.ShopScene.asking : 0, plainN = w - ask;
    const key = shopOpen + '|' + w + '|' + ask + '|' + (DTC.Title && DTC.Title.isOpen);
    if (key === lastChip) return;
    lastChip = key;
    // Tiệm đã mở thì nút luôn giữ chỗ (không có khách: ẩn đi nhưng vẫn chiếm chỗ, .empty), kẻo khách tới / đi làm
    // khung Cô Ba giao ngay trên bị đẩy lên xuống, chuột đang rê trên khung rơi ra ngoài thì khung thu lại (người chơi báo 18/12/2026)
    chip.hidden = !shopOpen || (DTC.Title && DTC.Title.isOpen);
    chip.classList.toggle('empty', !w);
    chip.innerHTML = '';
    if (!w) {
      chip.appendChild(btn('shop-chip-go', '0 khách chờ', () => {}));
      chip.appendChild(btn('big-btn small mg-btn green', 'Tính tiền', () => {}));
      chip.setAttribute('aria-hidden', 'true');
      return;
    }
    chip.removeAttribute('aria-hidden');
    const go = btn('shop-chip-go', '', () => { DTC.Sound.play('click'); goTo(); });
    const ic = el('span', 'px-icon coin'); ic.setAttribute('aria-hidden', 'true');
    go.appendChild(ic);
    go.appendChild(el('span', null, w + ' khách chờ' + (ask ? ' · ' + ask + ' cần hỏi' : '')));
    chip.appendChild(go);
    if (plainN) chip.appendChild(btn('big-btn small mg-btn green', plainN > 1 ? 'Tính hết' : 'Tính tiền', () => { all(); lastChip = ''; }));
    if (ask) chip.appendChild(btn('big-btn small mg-btn sh-ask', 'Hỏi ý', () => { DTC.Sound.play('click'); DTC.ShopScene.askFirst(); lastChip = ''; }));
  }

  DTC.module('ShopPanel', {
    init() {
      DTC.UI.live('shop', render, ['day:start', 'money:change', 'shop:sale', 'shop:lost', 'shop:deliver', 'shop:checkout', 'shop:steal', 'shop:spoil', 'shop:upgrade', 'shop:hire', 'shop:fire', 'shop:order', 'shop:season', 'shop:clear', 'hire:change']);
      $('shop').addEventListener('click', e => { if (e.target.id === 'shop') close(); });
      DTC.on('shop:open', () => DTC.UI.toast('Tiệm tạp hoá mở cửa rồi! Khách tới quầy thì bấm vào khách để tính tiền.', 4500));
      DTC.on('shop:deliver', ({ items }) => DTC.UI.toast('Xe giao hàng tới tiệm: ' + Object.entries(items).map(([id, n]) => DTC.Shop.item(id).name.toLowerCase() + ' ×' + n).join(', ') + '.', 4000));
      DTC.on('shop:spoil', ({ item, n, cost }) => DTC.UI.toast(item.name + ' để lâu hư ' + n + ' ' + item.unit + ', phải bỏ' + (cost ? ' (mất ' + k(cost) + ').' : '.'), 4000));
      DTC.on('shop:give', ({ item, n, joy }) => DTC.UI.toast('Biếu cả dãy ' + n + ' ' + item.unit + ' ' + item.name.toLowerCase() + (joy ? ': ai cũng vui (+1 hài lòng).' : ': mới biếu hôm trước, lần này người ta nhận thôi.'), 3500));
      DTC.on('shop:steal', ({ item, n }) => DTC.UI.toast('Đông khách quá, có người lén lấy ' + n + ' ' + item.unit + ' ' + item.name.toLowerCase() + ' rồi chuồn!', 4000));
      DTC.on('shop:tabLost', ({ tenant, amount }) => DTC.UI.toast(cap(tenant.call) + ' dọn đi, sổ tạp hoá ' + k(amount) + ' coi như mất.', 4500));
      DTC.on('shop:price', ({ level }) => DTC.UI.toast('Tiệm giờ ' + SD().prices[level].name.toLowerCase() + '.', 2000));
      DTC.on('shop:upgrade', ({ lvl, tier }) => {
        const news = SD().items.filter(x => x.tier === lvl).map(x => x.name.toLowerCase());
        DTC.UI.toast('Tiệm tạp hoá lên cấp ' + lvl + ': ' + tier.name.toLowerCase() + '!' + (news.length ? ' Bán thêm ' + news.join(', ') + ': nhớ nhập hàng.' : ''), 4500);
      });
      DTC.on('shop:hire', ({ call }) => DTC.UI.toast(cap(call) + ' bắt đầu trông tiệm: khách tới là tự tính tiền.', 3500));
      DTC.on('shop:fire', ({ paid, call, quit }) => { if (!quit) DTC.UI.toast('Cho ' + call + ' nghỉ' + (paid ? ', trả lương ' + k(paid) : '') + '.', 3500); });
      DTC.on('shop:wage', ({ amount, days, call }) => DTC.UI.toast('Trả lương ' + call + ' ' + days + ' ngày: ' + k(amount) + '.', 3000));
      DTC.on('shop:autoOrder', ({ items, cost, now }) => DTC.UI.toast(cap(DTC.Shop.staffCall) + (now ? ' chạy xe đi lấy hàng ' : ' đặt hàng ') + k(cost) + ': ' + Object.entries(items).map(([id, n]) => DTC.Shop.item(id).name.toLowerCase() + ' ×' + n).join(', ') + (now ? '. Lên kệ liền.' : '. Sáng mai giao.'), 3500));
      DTC.on('shop:autoFail', ({ items }) => DTC.UI.toast(cap(DTC.Shop.staffCall) + ': hết tiền, chưa nhập đủ ' + items.map(x => x.name.toLowerCase()).join(', ') + '.', 4000));
      DTC.on('shop:season', ({ s, kind }) => {
        if (!DTC.Shop.opened) return;
        if (kind === 'late') DTC.UI.toast('Qua ngày ' + s.until + ' rồi: hàng ' + s.name + ' ế dần, đừng nhập thêm.', 4000);
        else DTC.UI.toast((kind === 'pre' ? 'Cô Tư: ' : 'Vào ' + s.name + '! Cô Tư: ') + '“' + s.say + '”', 6000);
      });
      DTC.on('shop:clear', ({ list, back, loss }) => DTC.UI.toast('Hết mùa: xả ' + list.map(x => x.item.name.toLowerCase() + ' ×' + x.n).join(', ') + ' cho mối, thu lại ' + k(back) + ' (lỗ ' + k(loss) + ').', 5000));
      DTC.on('shop:day', ({ day }) => {
        if (!day.n && !day.lost) return;
        DTC.UI.toast('Tiệm hôm qua: ' + day.n + ' khách, thu ' + k(day.rev) + ', lời ' + k(day.gain) + (day.lost ? ', ' + day.lost + ' khách bỏ đi' : '') + '.', 3200);
      });
    },
    frame() { renderChip(); },
    open,
    close,
    goTo,
  });
})();
