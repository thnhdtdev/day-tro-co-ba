// Giao diện căn tin văn phòng (KICH-BAN-QUAN.md mục C). Logic: js/systems/cantin.js, cảnh trong quán: js/gfx/cantin-scene.js.
//   Đứng ở Phố TT, đã thuê: bấm bảng CĂN TIN ở sảnh trái Toà nhà Sao Mai (lô toaVP) → tối dần rồi vào trong (place 'cantin', #stage.at-cantin).
//   Trong quán: thanh dưới #cantin-bar (Ra ngoài · Quán · Nâng cấp · Bố trí · Người làm); nút nhỏ góc trái dưới (#cantin-chip): Bán · Dọn bàn (đang bố trí: Xếp như cũ).
//   Bước 7C: việc nào đã có người làm đang đứng lo thì nút đó ẩn (đủ thu ngân + barista thì không còn Bán; chỉ có barista: Thu tiền; chỉ có thu ngân: Làm món).
//   Bảng Quán có ô Người làm: ai đang làm, đi vắng có bán giùm không, ước tháng.
//   Bảng #cantin hai tab: Quán (sao căn tin, review mới, hôm nay bán bao nhiêu, khách bỏ đi vì sao, buổi + thực đơn, tiền thuê) · Nâng cấp (Bước 7B, từng món).
//   Không dừng game (DTC.UI.live). Lúc rảnh bấm máy pha, bếp, tủ, quầy trong quán ('cantin:itemTap') mở món đó.
//   Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Ct = () => DTC.Cantin;
  const RF = () => DTC.CantinRoof;
  const onRoof = () => !!(DTC.CantinRoofScene && DTC.CantinRoofScene.on);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const inside = () => DTC.Render.where === 'cantin';
  const near = () => !!DTC.Props && DTC.Props.cur === Ct().data.prop;
  const hh = v => Math.floor(v) + 'h' + (v % 1 ? String(Math.round(v % 1 * 60)).padStart(2, '0') : '');
  const stars = v => { const f = Math.round(v); return '★'.repeat(f) + '☆'.repeat(5 - f); };
  let busy = false, tab = 'quan', focus = null, scrollTo = false, note = null;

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

  // ----- Bảng quán: hai tab Quán · Nâng cấp -----
  function render() {
    const card = $('cantin-card'), Q = Ct().data;
    const keep = card.scrollTop;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, Q.name));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const tabs = el('div', 'mg-tabs');
    const TABS = [['quan', 'Quán'], ['up', 'Nâng cấp · ' + Ct().upCount + '/' + Ct().upMax]];
    if (RF().st.on || Ct().rank >= RF().data.rank - 1) TABS.push(['roof', 'Sân thượng']);   // sân thượng tối: hiện từ hạng 2 (biết trước), thuê từ hạng 3
    if (tab === 'roof' && !TABS.some(x => x[0] === 'roof')) tab = 'quan';
    for (const [id, name] of TABS) {
      tabs.appendChild(btn('mg-tab' + (tab === id ? ' on' : ''), name, () => { if (tab === id) return; DTC.Sound.play('click'); tab = id; note = null; focus = null; render(); $('cantin-card').scrollTop = 0; }));
    }
    card.appendChild(tabs);
    if (tab === 'up') renderUp(card); else if (tab === 'roof') renderRoof(card); else renderQuan(card);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function renderQuan(card) {
    const Q = Ct().data, p = DTC.state.cantin, d = p.day;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Ct().open(), wk = Ct().weekend();
    st.appendChild(el('b', opened && (inside() || Ct().crewOk) ? 'good' : '', opened ? (inside() ? '● Đang bán' + (wk ? ' (cuối tuần, toà vắng)' : '') : Ct().crewOk ? '● Người làm đang bán giùm' : '● Đóng cửa (mình không đứng quán' + (wk && DTC.CantinStaff.ids().length ? ', người làm nghỉ cuối tuần' : '') + ')') : '● Ngoài giờ (mở ' + Ct().hours[0] + 'h – ' + Ct().hours[1] + 'h)'));
    st.appendChild(el('span', null, Ct().seatCount + ' chỗ ngồi · buổi ' + Ct().partInfo().name.toLowerCase()));
    top.appendChild(st);
    // Sao căn tin
    const mul = Ct().starMul;
    top.appendChild(el('div', 'hd-perk' + (p.star >= 4 ? ' on' : p.star < 3 ? ' sv-warn' : ''), '⭐ Sao căn tin: ' + p.star.toFixed(1).replace('.', ',') + ' ' + stars(p.star) + ' · khách ' + (mul >= 1 ? 'đông hơn ' + Math.round((mul - 1) * 100) : 'ít hơn ' + Math.round((1 - mul) * 100)) + '% so với 3,5 sao. Khách khó tính, mỗi bài review kéo sao lên xuống mạnh.'));
    const why = [];
    if (d.wait) why.push(d.wait + ' chờ lâu bỏ về');
    if (d.full) why.push(d.full + ' hết chỗ phải mang đi');
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.guests + ' khách ngồi' + (d.take ? ' · ' + d.take + ' mang đi' : '') + ' · bán ' + d.n + ' món · thu ' + k(d.rev) + ' · vốn ' + k(d.cost)
      + (d.them ? ' (' + d.them + ' món gọi thêm)' : '') + ' · review: ' + (d.khen || 0) + ' khen' + (d.view ? ' (' + d.view + ' khen view)' : '') + ', ' + ((d.che || 0) + (d.bo || 0) + (d.do || 0)) + ' chê' + (d.on ? ' (' + d.on + ' chê ồn)' : '') + (why.length ? ' · ' + why.join(', ') : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' lượt khách gặp cửa đóng' : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Ngày thường khoảng ' + Math.round(Ct().perDay) + ' lượt khách nếu đứng quán cả ngày (sáng 7h–8h30 và trưa 11h30–12h30 đông nhất). Thứ Bảy, Chủ nhật toà vắng. Người thuê dãy Phố TT càng đông, căn tin càng đông.'));
    // Bước 7E1: chuyện đang có, hợp đồng cơm trưa, máy hút mùi
    const mods = Ct().mods, dn = DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
    if (mods.length) top.appendChild(el('div', 'hd-perk', '📌 Đang có chuyện: ' + mods.map(x => x.name + (x.shut ? ' (đóng cửa hôm nay)' : x.menu ? ' (chỉ bán phin, bánh, khách ' + Math.round(x.rate * 100) + '%)' : x.rate ? ' (khách ' + (x.rate >= 1 ? '+' : '−') + Math.round(Math.abs(x.rate - 1) * 100) + '%)' : '') + ', còn ' + Math.max(1, x.until - dn + 1) + ' ngày').join(' · ') + '.'));
    const later = (p.mods || []).filter(x => x.from != null && x.from > dn);
    if (later.length) top.appendChild(el('div', 'hd-perk on', '📈 Sắp tới: ' + later.map(x => x.name + (x.rate ? ' (khách +' + Math.round((x.rate - 1) * 100) + '%)' : '') + ', ' + 'còn ' + (x.from - dn) + ' ngày nữa').join(' · ') + '.'));
    if (p.deal) {
      const dl = p.deal, X = Q.sits.deal;
      top.appendChild(el('div', 'hd-perk' + (dl.miss ? ' sv-warn' : ' on'), '🍱 Hợp đồng cơm trưa ' + X.firm + ': ' + dl.n + ' suất × ' + k(dl.price) + ' mỗi ngày thường lúc ' + X.at + 'h, còn ' + (dl.until - DTC.state.time.m + 1) + ' tháng tính cả tháng này'
        + ' · tháng này đã giao ' + dl.got + ' suất, công ty nợ ' + k(dl.owed) + ' (trả cuối tháng)' + (dl.miss ? ' · đã lỡ ' + dl.miss + '/' + X.missMax + ' bữa, lỡ đủ là bị huỷ' : '') + '. Bếp phải có người: mình đứng quán, Barista hoặc Bếp.'));
    }
    // Bước 7E2: quán chuỗi bên cạnh
    if (Ct().chainOn) {
      const C = Q.chain, m = C.mul, pr = Ct().promo, beat = p.star >= C.starBeat, pc = v => Math.round((1 - (beat ? 1 - (1 - v) * C.beat : v)) * 100) + '%';
      const src = pr ? C.promo : m;
      top.appendChild(el('div', 'hd-perk' + (pr ? ' sv-warn' : ''), '☕ ' + C.name + ' (quán chuỗi) bên cạnh rẻ hơn 10%' + (pr ? ', đang mua 1 tặng 1' : '') + ': giành khách sáng ' + pc(src.sang) + ', chiều ' + pc(src.chieu) + ', tan làm ' + pc(src.toi) + '. Trưa họ không có cơm.'
        + (beat ? ' Sao căn tin từ ' + String(C.starBeat).replace('.', ',') + ' nên khách ít bị giành hơn.' : ' Giữ sao từ ' + String(C.starBeat).replace('.', ',') + ' thì khách ít bị giành hơn.') + ' Mỗi quý (tháng 1, 4, 7, 10) họ chạy mua 1 tặng 1 tuần đầu tháng.'));
    }
    // Bước 7E3: người thuê dãy Phố TT, anh Leo
    if (Ct().here) {
      const T = Q.tenant, B = T.breakfast, eat = DTC.Tenants.list().filter(t => B.types.includes(t.type)), on = Ct().monSold >= B.minN;
      if (eat.length) top.appendChild(el('div', 'hd-perk' + (on ? ' on' : ''), '🏠 ' + eat.length + ' người thuê dãy Phố TT hay xuống ăn sáng' + (on ? '' : ' (tháng này căn tin cần bán đủ ' + B.minN + ' món, đang ' + Ct().monSold + ')')
        + ': thiếu máy lạnh, nước nóng, wifi thì đỡ than một nửa' + (p.star >= B.goodStar ? ', sao từ ' + B.goodStar + ' nên họ vui thêm' : '; sao từ ' + B.goodStar + ' thì họ vui thêm') + '.'));
      top.appendChild(el('div', 'hd-perk' + (Ct().viewMul > 1 ? ' on' : ''), '🔑 Căn tin từ ' + String(T.view.star).replace('.', ',') + ' sao thì người xem phòng dãy Phố TT đông hơn ' + Math.round((T.view.mul - 1) * 100) + '%' + (Ct().viewMul > 1 ? ' (đang được).' : '.')));
      const lo = p.leo || {};
      if (lo.menu === 'leo') top.appendChild(el('div', 'rp-note', '🇬🇧 Menu tiếng Anh anh Leo viết: khách nước ngoài ghé nhiều hơn.'));
      else if (lo.menu === 'tu') top.appendChild(el('div', 'rp-note', '🇬🇧 Menu tiếng Anh tự dịch (có chỗ sai, khách cười): khách nước ngoài ghé hơn chút.'));
    }
    if (p.noFry && !Ct().hoodOk) top.appendChild(el('div', 'rp-note', '🍳 Đang ngưng bán bánh mì ốp la (ban quản lý nhắc mùi). Nâng cấp Bếp (có máy hút mùi) thì bán lại.'));
    staffBox(top);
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
      const items = Object.keys(M).filter(m => Ct().menuOn(m) && Ct().partsOf(m).includes(id)).map(m => M[m].name + ' ' + k(M[m].price));
      how.appendChild(el('p', 'rp-note' + (id === pt ? ' hd-perk on' : ''), (id === pt ? '▶ ' : '') + P.name + ' (' + hh(P.from) + '–' + hh(P.to) + ', ' + P.note + '): ' + items.join(' · ') + '.'));
    }
    how.appendChild(el('h3', null, 'Khách khó tính'));
    for (const t of [
      'Mỗi khách đếm giây từ lúc xếp hàng tới lúc nhận món (thanh trên đầu: xanh là nhanh, vàng sắp chê, đỏ là chê).',
      'Nhận món nhanh: có khi khen 5 sao. Chậm: hay chê 2 sao. Chờ lâu quá chưa tới lượt thì bỏ về, có người viết 1 sao.',
      'Khách nước ngoài gấp hơn, khen chê nặng hơn.',
      'Hết chỗ ngồi thì khách mang lên văn phòng; mà có bàn dơ không ai dọn thì hay bị chê bàn dơ.',
      'Bàn cao: ăn nhanh, quay vòng lẹ. Bàn 2 người, sofa: ngồi lâu mà hay gọi thêm món (tự ra quầy trả tiền).',
      'Bàn 2 người, sofa đặt sát kính: khách hay khen view. Đặt sát cửa: người ra vào ồn, hay bị chê. Bấm Bố trí ở thanh dưới để kéo bàn.',
    ]) how.appendChild(el('p', 'rp-note', '• ' + t));
    card.appendChild(how);
  }

  // ----- Tab Sân thượng tối (js/systems/cantin-roof.js) -----
  function renderRoof(card) {
    const F = RF(), Q = F.data, r = F.st, d = r.day, top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    if (!r.on) {
      st.appendChild(el('b', null, r.gone ? '● Ban quản lý đã cho quán khác thuê' : Ct().rank >= Q.rank ? '● Chờ chị Trâm giới thiệu' : '● Cần căn tin hạng ' + Q.rank));
      top.appendChild(st);
      top.appendChild(el('div', 'rp-note', 'Sân thượng Toà nhà Sao Mai bỏ trống lâu rồi: gió mát, nhìn ra Landmark, tàu metro chạy ngang. Căn tin lên hạng ' + Q.rank + ' thì chị Trâm giới thiệu ban quản lý cho thuê (lúc mình ở Phố TT).'));
      top.appendChild(el('div', 'hd-perk', '🌃 Cọc ' + k(Q.deposit) + ' + sửa ' + k(Q.build) + ' (' + Q.days + ' ngày) · thuê ' + k(Q.monthly) + '/tháng · bán buổi tối ' + F.text('gio') + ', cuối tuần đông hơn.'));
      if (Ct().rank < Q.rank) { const R = Ct().data.rank[Q.rank - 1]; top.appendChild(el('div', 'rp-note', 'Hạng ' + Q.rank + ' cần: nâng ' + R.up + ' cấp (đang ' + Ct().upCount + '), bán ' + R.n + ' món (đang ' + DTC.state.cantin.total.n + ')' + (R.star ? ', sao từ ' + String(R.star).replace('.', ',') : '') + '.')); }
      card.appendChild(top);
      return;
    }
    if (F.building) {
      st.appendChild(el('b', null, '● Đang sửa, còn ' + F.daysLeft + ' ngày'));
      top.appendChild(st);
      top.appendChild(el('div', 'rp-note', 'Thợ đang sơn sàn, lắp lan can kính, đóng quầy bar, kéo dây điện. Sửa xong thì có nút Sân thượng ở thanh dưới (trong căn tin), đi thang máy lên.'));
      card.appendChild(top);
      return;
    }
    const open = F.open(), here = F.here, fx = F.fx;
    st.appendChild(el('b', open && here ? 'good' : '', open ? (here ? '● Đang bán' + (F.weekend() ? ' (cuối tuần, đông)' : '') : '● Đóng (mình không đứng quầy bar)') : '● Ngoài giờ (mở ' + F.text('gio') + ')'));
    st.appendChild(el('span', null, F.seatCount + ' chỗ ngồi · ' + F.menuIds.length + ' món'));
    top.appendChild(st);
    const why = [];
    if (d.wait) why.push(d.wait + ' chờ lâu bỏ về');
    if (d.full) why.push(d.full + ' hết chỗ đi xuống');
    top.appendChild(el('div', 'rp-note', 'Tối nay: ' + d.guests + ' khách · bán ' + d.n + ' món' + (d.snack ? ' (' + d.snack + ' món chung)' : '') + (d.them ? ' · ' + d.them + ' ly gọi thêm' : '') + ' · thu ' + k(d.rev) + ' · vốn ' + k(d.cost) + (why.length ? ' · ' + why.join(', ') : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' lượt khách lên gặp cửa đóng' : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Tối thường khoảng ' + Math.round(F.perEvening) + ' lượt khách (một nhóm một lượt) nếu đứng quầy cả tối; thứ Bảy, Chủ nhật đông gấp rưỡi. Sao căn tin cao, sân thượng khang trang (+' + fx.fame + '%) thì đông hơn.'));
    // Tối nay: mưa, bóng đá, ca sĩ
    const rn = F.rainTonight, M = Q.match, tonight = [];
    if (rn) tonight.push(el('div', 'hd-perk' + (fx.rain >= 0.6 ? ' on' : ' sv-warn'), '🌧 Tối nay mưa khoảng ' + hh(rn.from) + '–' + hh(rn.to) + ': ' + (fx.rain >= 0.9 ? 'mái kính che hết, khách vẫn lên.' : fx.rain > 0 ? 'mái che giữ được khoảng ' + Math.round((Q.rain.keep + (1 - Q.rain.keep) * fx.rain) * 100) + '% khách.' : 'chưa có mái che, khách gần như không lên, người đang ngồi chạy về.')));
    if (F.matchNight) tonight.push(el('div', 'hd-perk' + (fx.match ? ' on' : ''), '⚽ Tối nay có trận bóng ' + M.from + 'h–' + M.to + 'h' + (fx.match ? ': chiếu lên màn, khách đông thêm ' + Math.round(fx.match * 100) + '%, nhóm kéo lên nhiều.' : '. Có Máy chiếu thì nhóm kéo lên xem đông.')));
    if (fx.live && F.weekend()) tonight.push(el('div', 'hd-perk on', '🎤 Tối nay ca sĩ hát ' + hh(Q.live.from) + '–' + hh(Q.live.to) + (r.quiet ? ' (tới 22h)' : '') + ': khách đông thêm ' + Math.round(fx.live * 100) + '%.'));
    // Bước D: tiệc, bão, cầu hôn, đang có chuyện
    const X = Q.sits, dn = F.dayNo;
    if (r.party) {
      const hands = F.partyHands(r.party, true), need = X.tiec.hands, ton = r.party.d === dn;
      tonight.push(el('div', 'hd-perk' + (ton && hands < need ? ' sv-warn' : ' on'), '🎉 ' + (ton ? 'Tối nay' : 'Tối mai') + ' công ty tầng 12 bao trọn sân thượng (' + k(r.party.pay) + ', vốn ~' + k(r.party.cost) + '). Cần ' + need + ' tay: mình đứng sân thượng tối đó, hoặc pha chế + phục vụ' + (r.party.temp ? ' (đã gọi ' + r.party.temp + ' người phụ tạm)' : '') + '.' + (ton ? ' Đang có: ' + hands + ' tay.' : '')));
    }
    if (r.storm) tonight.push(el('div', 'hd-perk sv-warn', '🌀 ' + (r.storm.d === dn ? 'Tối nay' : 'Tối mai') + ' bão: ' + (r.storm.shut ? 'sân thượng nghỉ, đồ đã cất.' : 'vẫn mở, mưa cả tối, khách còn khoảng ' + Math.round(X.bao.rate[F.lv('mai')] * 100) + '%; sáng ra mới biết đồ có hư không (có ràng đồ, mái kính thì ít hư).')));
    if (r.cauHon === dn) tonight.push(el('div', 'hd-perk on', '💍 Tối nay có người cầu hôn ở bàn góc: cổng hoa, nến đã dựng.'));
    if (r.quiet) tonight.push(el('div', 'hd-perk', '🔇 Đã hứa tắt loa sau ' + X.on.quietFrom + 'h: sau giờ đó khách ít hơn (' + Math.round((1 - X.on.quietMul) * 100) + '%), không ca sĩ.'));
    if (r.wall) tonight.push(el('div', 'hd-perk on', '🔇 Có vách kính cách âm phía chung cư: mở loa thoải mái.'));
    const mods = F.mods.filter(x => x.id !== 'tiec' && x.id !== 'bao'), soon = F.modsSoon.filter(x => x.id !== 'tiec' && x.id !== 'bao');
    if (mods.length) tonight.push(el('div', 'hd-perk', '📌 Đang có chuyện: ' + mods.map(x => x.name + (x.shut ? ' (nghỉ)' : x.rate ? ' (khách ' + (x.rate >= 1 ? '+' : '−') + Math.round(Math.abs(x.rate - 1) * 100) + '%)' : '') + ', còn ' + Math.max(1, x.until - dn + 1) + ' ngày').join(' · ') + '.'));
    if (soon.length) tonight.push(el('div', 'hd-perk', '⏳ Sắp tới: ' + soon.map(x => x.name + (x.rate ? ' (khách ' + (x.rate >= 1 ? '+' : '−') + Math.round(Math.abs(x.rate - 1) * 100) + '%)' : '')).join(' · ') + '.'));
    for (const x of tonight) top.appendChild(x);
    if (inside() && !here) top.appendChild(btn('big-btn small mg-btn green', 'Lên sân thượng', () => { DTC.Sound.play('click'); close(); DTC.CantinRoofScene.setOn(true); }));
    const ex = F.upMonthly;
    top.appendChild(el('div', 'hd-perk', '🌃 Thuê sân thượng ' + k(Q.monthly) + '/tháng' + (ex ? ' + ca sĩ, gói truyền hình ' + k(ex) : '') + ' (trừ cuối tháng) · cọc ' + k(Q.deposit) + ' (tính vào Tài sản). Đứng quầy bar sân thượng thì căn tin dưới chỉ người làm căn tin bán.'));
    roofStaffBox(top);
    card.appendChild(top);
    roofUpList(card);
    const how = el('div', 'build-box');
    how.appendChild(el('h3', null, 'Thực đơn'));
    how.appendChild(el('p', 'rp-note', F.menuIds.map(id => Q.menu[id].name + ' ' + k(Q.menu[id].price) + (Q.menu[id].shared ? ' (món chung)' : '')).join(' · ') + '.'));
    const lock = Object.keys(Q.menu).filter(id => !F.menuOn(id));
    if (lock.length) how.appendChild(el('p', 'rp-note', '🔒 Chưa có: ' + lock.map(id => Q.menu[id].name + ' (' + (Q.menu[id].need.quay ? 'Quầy bar' : 'Bếp nướng') + ')').join(' · ') + '.'));
    how.appendChild(el('h3', null, 'Bán trên sân thượng'));
    for (const t of [
      'Khách lên bằng thang máy, xếp hàng trước quầy bar: bấm khách hoặc quầy (hay nút Pha) để thu tiền, pha nước. Nhóm, cặp đôi hay gọi thêm món chung.',
      'Cặp đôi, khách đi một mình thích ghế dựa lan can ngắm phố, rồi tới ghế lười; nhóm tan ca ngồi bàn 4, sofa. Hết chỗ hợp thì khách đi xuống.',
      'Ngồi được nửa buổi có khi gọi thêm vòng nữa (tự ra quầy trả). Sàn, đèn, loa, sofa làm khách gọi thêm nhiều hơn.',
      'Bố trí (thanh dưới): kéo bàn qua ô khác. Ô gần sân khấu: có loa cột / màn chiếu thì nhóm vui, gọi thêm; cặp đôi ngồi đó thấy ồn. Ô góc yên: cặp đôi thích.',
      'Mùa mưa (tháng 5–10) có tối mưa: không có mái che thì khách không lên, người đang ngồi chạy về.',
      'Chờ lâu quá thì bỏ về. Về rồi để ly lại: bấm bàn để dọn, bàn dơ không ai ngồi.',
      'Bấm cửa thang máy (bảng ▼ XUỐNG) hoặc nút Xuống để về căn tin. Lúc rảnh bấm quầy, bếp nướng, loa, màn chiếu để mở nâng cấp.',
    ]) how.appendChild(el('p', 'rp-note', '• ' + t));
    card.appendChild(how);
  }
  // Người làm sân thượng (Bước C): ai đang làm, vắng chủ bán giùm được không, ước tháng
  function roofStaffBox(top) {
    const CS = DTC.CantinStaff, F = RF(), A = F.data.away, d = F.st.day;
    const who = ['v-rbar', 'v-rphuc', 'v-rnuong'].map(id => { const x = CS.get(id); return x ? CS.info(id).name + ' ' + x.call + (CS.has(id) ? '' : ' (hôm nay ' + CS.awayText(id) + ')') : null; }).filter(Boolean);
    if (who.length) top.appendChild(el('div', 'rp-note', '👥 ' + who.join(' · ') + '. Người làm sân thượng làm cả cuối tuần, nghỉ thứ Hai.'));
    if (!F.crewMissing.length) {
      const am = F.awayMonth, net = am.gain - am.wages, lack = [];
      if (!CS.has('v-rphuc')) lack.push('chưa có phục vụ nên ly dơ nằm lại, bớt chỗ, khách ít lên');
      if (F.lv('nuong') && !CS.has('v-rnuong')) lack.push(DTC.Hire.open('v-rnuong') ? 'chưa có người đứng bếp nướng nên không bán xiên, lẩu' : 'chưa có người đứng bếp nướng');
      top.appendChild(el('div', 'hd-perk on', 'Có pha chế: mình không đứng sân thượng (ở căn tin dưới, đi dãy khác…) thì người làm bán giùm buổi tối, khách bằng khoảng ' + Math.round(F.awayMul * 100) + '% lúc mình đứng quầy' + (lack.length ? ' (' + lack.join('; ') + ')' : '') + '.' + (d.away ? ' Tối nay người làm đã bán ' + d.away + ' lượt.' : '')));
      top.appendChild(el('div', 'hd-perk' + (net - Q().monthly < 0 ? ' sv-warn' : ''), 'Để người làm bán mọi tối cả tháng: khoảng ' + am.n + ' lượt khách, lời ' + k(am.gain) + ' trừ lương ' + k(am.wages) + ' = ' + (net < 0 ? 'lỗ ' + k(-net) : k(net)) + ', chưa trừ tiền thuê ' + k(Q().monthly) + (F.upMonthly ? ' + ' + k(F.upMonthly) : '') + '.'));
    } else top.appendChild(el('div', 'hd-perk', 'Mình không đứng quầy bar là sân thượng đóng. Muốn người làm bán giùm (khách ~' + Math.round(A.mul * 100) + '%) cần: ' + F.crewMissing.join(', ') + '. Bấm Người làm ở thanh dưới để tìm.'));
    function Q() { return F.data; }
  }
  // Nâng cấp sân thượng (data/cantin.js roof.up)
  function roofFx(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, out = [], Q = RF().data;
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('fame') > 0) out.push('+' + d('fame') + '% khách');
    if (d('waitQ') > 0) out.push('khách chịu chờ thêm ' + d('waitQ') + ' giây');
    if (d('more') > 0) out.push('gọi thêm +' + Math.round(d('more') * 100) + '%');
    if (d('snack') > 0) out.push('gọi món chung +' + Math.round(d('snack') * 100) + '%');
    if (d('rain') > 0) out.push('che mưa ' + Math.round(b.rain * 100) + '%');
    if (d('match') > 0) out.push('tối có trận khách +' + Math.round(b.match * 100) + '%');
    if (d('live') > 0) out.push('tối cuối tuần có ca sĩ, khách +' + Math.round(b.live * 100) + '%');
    if (d('late') > 0) out.push('mở tới 24h');
    if (d('pieces') > 0) {
      const pc = Q.pieces.filter(x => (x.from || 0) === b.pieces).map(x => Q.types[x.type].name.toLowerCase()), rl = Q.rails.filter(x => (x.from || 0) === b.pieces).map(() => 'gờ lan can 2 ghế');
      out.push('thêm ' + pc.concat(rl).join(' + '));
    }
    const nm = (it.levels[n + 1] || {}).monthly;
    if (nm && nm !== (it.levels[n] || {}).monthly) out.push('tốn ' + k(nm) + '/tháng');
    return out.join(' · ');
  }
  function roofUpList(card) {
    const F = RF(), money = DTC.state.money, box = el('div', 'build-box');
    box.appendChild(el('h3', null, 'Nâng cấp sân thượng · ' + F.upCount + '/' + F.upMax));
    box.appendChild(el('p', 'rp-note', 'Đã bán ' + F.st.total.n + ' món trên sân thượng. Món xịn cần bán đủ món, có món cần căn tin lên hạng 4, 5. Đồ nâng cấp là của mình (Tài sản tính nửa giá).'));
    const list = el('div', 'sh-items qu-list');
    let focusRow = null;
    for (const it of F.ups) {
      const n = F.lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = F.canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (focus === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (focus === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.CantinRoofArt.preview(it.id, next && c.ok ? n + 1 : n);
      pic.appendChild(DTC.UI.pixelImage(src, Math.min(0.75, 26 / src.width, 20 / src.height)));
      row.appendChild(pic);
      const info = el('div', 'sh-info');
      const nm = el('b', null, it.name + ' ');
      nm.appendChild(dots(n, max));
      info.appendChild(nm);
      info.appendChild(el('div', 'sh-sub', 'Đang có: ' + cur.name + '.'));
      if (next) {
        const fxs = roofFx(it, n);
        info.appendChild(el('div', 'sh-sub qu-next', 'Lên: ' + next.name + (fxs ? ' (' + fxs + ')' : '') + '.'));
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Căn tin lên hạng ' + c.rank + ' (' + Ct().rankInfo(c.rank).name + ') mới mở.'));
        if (c.why === 'need') info.appendChild(el('div', 'sh-sub warn', 'Bán đủ ' + c.need + ' món trên sân thượng mới mở (còn ' + (c.need - F.st.total.n) + ').'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), c.why === 'need' || c.why === 'rank' ? '🔒 ' + k(next.price) : 'Nâng · ' + k(next.price), () => {
          if (!F.upgrade(it.id)) return;
          DTC.Sound.play('buy');
          focus = it.id;
          const fxs = roofFx(it, n);
          note = { text: 'Sân thượng · ' + it.name + ': ' + next.name.toLowerCase() + '. ' + (fxs ? fxs.charAt(0).toUpperCase() + fxs.slice(1) + '.' : '') + (it.id === 'ban' ? ' Bàn mới đặt vào ô trống, bấm Bố trí (trên sân thượng) để dời.' : ''), kind: 'good' };
          render();
        });
        b.disabled = !c.ok;
        b.title = c.why === 'money' ? 'Đang có ' + k(money) + ', thiếu ' + k(next.price - money) : '';
        row.appendChild(b);
      } else row.appendChild(el('span', 'qu-max', 'Tối đa'));
      list.appendChild(row);
    }
    box.appendChild(list);
    card.appendChild(box);
    if (focusRow && scrollTo) { const r = focusRow; scrollTo = false; requestAnimationFrame(() => r.scrollIntoView({ block: 'center' })); }
  }

  // ----- Người làm (Bước 7C): ai đang làm, đi vắng có bán giùm không, ước tháng -----
  function staffBox(top) {
    const CS = DTC.CantinStaff, miss = Ct().crewMissing, A = Ct().data.away;
    const who = ['v-thu', 'v-bar', 'v-bep', 'v-don'].map(id => { const x = CS.get(id); return x ? CS.info(id).name + ' ' + x.call + (CS.has(id) ? '' : ' (hôm nay ' + CS.awayText(id) + ')') : null; }).filter(Boolean);
    if (who.length) top.appendChild(el('div', 'rp-note', '👥 ' + who.join(' · ') + '. Người làm nghỉ thứ Bảy, Chủ nhật theo toà.'));
    if (!miss.length) {
      const am = Ct().awayMonth, net = am.gain - am.wages, lack = [];
      if (!CS.has('v-don')) lack.push('chưa có người dọn nên bàn dơ nằm lại, ghế bỏ trống, khách hay chê');
      if (!CS.has('v-bep')) lack.push(DTC.Hire.open('v-bep') ? 'chưa có bếp nên không bán mì Ý' : 'chưa có bếp');
      top.appendChild(el('div', 'hd-perk on', 'Đủ người: mình đi vắng thì người làm bán giùm, khách bằng khoảng ' + Math.round(Ct().awayMul * 100) + '% lúc mình đứng quán' + (lack.length ? ' (' + lack.join('; ') + ')' : '') + '. Tay nghề barista cao thì khách hay khen, thấp thì hay chê.'));
      top.appendChild(el('div', 'hd-perk' + (net - Ct().data.rent.monthly < 0 ? ' sv-warn' : ''), 'Để người làm bán cả tháng (ngày thường): khoảng ' + am.n + ' lượt khách, lời ' + k(am.gain) + ' trừ lương ' + k(am.wages) + ' = ' + (net < 0 ? 'lỗ ' + k(-net) : k(net)) + ', chưa trừ tiền thuê ' + k(Ct().data.rent.monthly) + '.'));
    } else top.appendChild(el('div', 'hd-perk', 'Mình đi vắng là căn tin đóng cửa. Muốn người làm bán giùm (khách ~' + Math.round(A.mul * 100) + '%) cần: ' + miss.join(', ') + '. Bấm Người làm ở thanh dưới để tìm (lương căn tin cao hơn quán khác, mà người giỏi dễ tìm hơn).'));
  }

  // ----- Tab Nâng cấp -----
  function fxText(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, out = [];
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('fame') > 0) out.push('+' + d('fame') + '% khách');
    if (d('patience') > 0) out.push('khách thấy nhanh hơn ' + String(d('patience')).replace('.', ',') + ' giây');
    if (d('waitQ') > 0) out.push('khách chịu đứng hàng thêm ' + d('waitQ') + ' giây');
    if (d('more') > 0) out.push('gọi thêm +' + Math.round(d('more') * 100) + '%');
    if (d('khen') > 0) out.push('khen nhiều hơn');
    if (d('take') > 0) out.push('khách mang đi thấy nhanh hơn ' + String(d('take')).replace('.', ',') + ' giây');
    if (d('away') > 0) out.push('vắng chủ bán thêm ' + Math.round(d('away') * 100) + '%');
    if (d('self') > 0) out.push((a.self ? 'khách tự trả khay ' : 'khách ăn xong tự trả khay ') + Math.round(b.self * 100) + '%, bàn ít dơ');
    const nm = (it.levels[n + 1] || {}).monthly;
    if (nm) out.push('tốn ' + k(nm) + '/tháng');
    if (d('pieces') > 0) { const pc = Ct().data.pieces.filter(x => (x.from || 0) === b.pieces); out.push('thêm ' + pc.map(x => Ct().data.types[x.type].name.toLowerCase()).join(' + ')); }
    return out.join(' · ');
  }
  function dots(n, max) {
    const w = el('span', 'qu-dots');
    for (let i = 1; i <= max; i++) w.appendChild(el('i', i <= n ? 'on' : ''));
    return w;
  }
  // Hạng căn tin: sao, tên, lên hạng kế cần gì, mở thêm món nào
  function rankBox() {
    const r = Ct().rank, R = Ct().data.rank, nx = R[r], up = Ct().upCount, p = DTC.state.cantin;
    const box = el('div', 'hd-perk on q-rank');
    box.appendChild(el('b', null, 'Hạng ' + r + ' ' + '★'.repeat(r) + '☆'.repeat(R.length - r) + ' · ' + R[r - 1].name));
    if (!nx) { box.appendChild(el('span', null, ' · Hạng cao nhất rồi.')); return box; }
    const need = ['nâng đủ ' + nx.up + ' cấp (đang ' + up + ')'];
    if (p.total.n < nx.n) need.push('bán đủ ' + nx.n + ' món (đang ' + p.total.n + ')');
    if (nx.star && p.star < nx.star) need.push('sao từ ' + String(nx.star).replace('.', ',') + ' (đang ' + p.star.toFixed(1).replace('.', ',') + ')');
    box.appendChild(el('span', null, ' · Lên hạng ' + (r + 1) + ' (' + nx.name + '): ' + need.join(', ') + '. ' + rankOpens(r + 1)));
    return box;
  }
  function rankOpens(r) {
    const L = Ct().ups.filter(x => x.levels.some(l => l.rank === r)).map(x => x.levels.find(l => l.rank === r).name.replace(/ \(.*\)$/, '').split(',')[0].toLowerCase());
    return L.length ? 'Mở: ' + L.join(', ') + '.' : '';
  }
  function renderUp(card) {
    const p = DTC.state.cantin, fx = Ct().fx, money = DTC.state.money, pm = DTC.CantinScene.placeMap();
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    st.appendChild(el('b', 'good', 'Khang trang +' + fx.fame + '% khách'));
    st.appendChild(el('span', null, 'Đã bán ' + p.total.n + ' món'));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', Ct().seatCount + ' chỗ ngồi · ' + Ct().menuIds().length + ' món' + (fx.patience ? ' · khách thấy nhanh hơn ' + String(fx.patience).replace('.', ',') + ' giây' : '') + (fx.box ? ' · ' + ['', 'hộp giấy', 'hộp bã mía', 'ly sứ, hộp bã mía'][fx.box] : '') + (fx.away ? ' · vắng chủ bán thêm ' + Math.round(fx.away * 100) + '%' : '') + (fx.self ? ' · khách tự trả khay ' + Math.round(fx.self * 100) + '%' : '') + (Ct().monthly ? ' · thẻ thành viên ' + k(Ct().monthly) + '/tháng' : '') + '.'));
    if (pm.long) top.appendChild(el('div', 'rp-note', 'Ghế bàn 2 người, sofa: ' + pm.view + ' sát kính (hay khen view), ' + pm.noisy + ' sát cửa (hay chê ồn). Bấm Bố trí ở thanh dưới để kéo bàn.'));
    top.appendChild(el('div', 'rp-note', 'Căn tin thuê, mà đồ nâng cấp là của mình. Nâng nhiều món, bán nhiều món, giữ sao cao thì căn tin lên hạng, mở được món xịn hơn. Bấm máy pha, bếp, tủ, quầy, bình nước, chỗ trả khay trong quán cũng mở ra đây.'));
    top.appendChild(rankBox());
    card.appendChild(top);
    const list = el('div', 'sh-items qu-list');
    let focusRow = null;
    for (const it of Ct().ups) {
      const n = Ct().lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = Ct().canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (focus === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (focus === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.CantinArt.preview(it.id, next && c.ok ? n + 1 : n);
      pic.appendChild(DTC.UI.pixelImage(src, Math.min(0.75, 26 / src.width, 20 / src.height)));
      row.appendChild(pic);
      const info = el('div', 'sh-info');
      const nm = el('b', null, it.name + ' ');
      nm.appendChild(dots(n, max));
      info.appendChild(nm);
      info.appendChild(el('div', 'sh-sub', 'Đang có: ' + cur.name + '.'));
      if (next) {
        const fxs = fxText(it, n);
        info.appendChild(el('div', 'sh-sub qu-next', 'Lên: ' + next.name + (fxs ? ' (' + fxs + ')' : '') + '.'));
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Căn tin lên hạng ' + c.rank + ' (' + Ct().rankInfo(c.rank).name + ') mới mở.'));
        if (c.why === 'need') info.appendChild(el('div', 'sh-sub warn', 'Bán đủ ' + c.need + ' món mới mở (còn ' + (c.need - p.total.n) + ').'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), c.why === 'need' || c.why === 'rank' ? '🔒 ' + k(next.price) : 'Nâng · ' + k(next.price), () => {
          if (!Ct().upgrade(it.id)) return;
          DTC.Sound.play('buy');
          focus = it.id;
          const fxs = fxText(it, n);
          note = { text: it.name + ': ' + next.name.toLowerCase() + '. ' + (fxs ? fxs.charAt(0).toUpperCase() + fxs.slice(1) + '.' : '') + (it.id === 'ban' ? ' Bàn mới đặt vào ô trống, bấm Bố trí để dời.' : ''), kind: 'good' };
          render();
        });
        b.disabled = !c.ok;
        b.title = c.why === 'money' ? 'Đang có ' + k(money) + ', thiếu ' + k(next.price - money) : '';
        row.appendChild(b);
      } else row.appendChild(el('span', 'qu-max', 'Tối đa'));
      list.appendChild(row);
    }
    card.appendChild(list);
    if (focusRow && scrollTo) { const r = focusRow; scrollTo = false; requestAnimationFrame(() => r.scrollIntoView({ block: 'center' })); }
  }
  function open(t) { note = null; if (t) tab = t; render(); $('cantin').hidden = false; }
  function openUp(id) { note = null; tab = 'up'; focus = id || null; scrollTo = !!id; render(); $('cantin').hidden = false; }
  function openRoofUp(id) { note = null; tab = 'roof'; focus = id || null; scrollTo = !!id; render(); $('cantin').hidden = false; }
  function close() { $('cantin').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'cantin-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    if (DTC.state && inside() && Ct().own && onRoof()) {    // trên sân thượng: Pha · Dọn bàn (bố trí: Xếp như cũ)
      const c0 = DTC.CantinRoofScene.counts, ar = DTC.CantinRoofScene.arrange, c = { queue: c0.bar ? 0 : c0.queue, dirty: c0.phuc ? 0 : c0.dirty }, kk = 'roof|' + c.queue + '|' + c.dirty + '|' + ar;
      if (lastChip === kk) return;
      lastChip = kk;
      chip.hidden = false; chip.innerHTML = '';
      if (ar) { chip.classList.remove('empty'); chip.removeAttribute('aria-hidden'); chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => { RF().resetLayout(); DTC.Sound.play('click'); DTC.UI.toast('Đã xếp bàn sân thượng về chỗ cũ.', 2000); })); return; }
      const any = c.queue || c.dirty;
      chip.classList.toggle('empty', !any);
      if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Pha', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
      chip.removeAttribute('aria-hidden');
      if (c.queue) chip.appendChild(btn('big-btn small mg-btn green', 'Pha · ' + c.queue, () => { DTC.CantinRoofScene.serveAll(); lastChip = ''; }));
      if (c.dirty) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + c.dirty, () => { DTC.CantinRoofScene.cleanAll(); lastChip = ''; }));
      return;
    }
    const on = !!DTC.state && inside() && Ct().own, c = on ? DTC.CantinScene.counts : { queue: 0, dirty: 0 }, bo = on && DTC.CantinScene.arrange;
    // Việc đã có người làm đứng lo thì không hiện nút
    const qn = c.thu && c.bar ? 0 : c.bar ? c.unpaid : c.queue, nd = c.don ? 0 : c.dirty;
    const key = on + '|' + bo + '|' + qn + '|' + nd + '|' + c.thu + c.bar;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    if (bo) {                                         // đang bố trí: chỉ có Xếp như cũ
      chip.classList.remove('empty'); chip.removeAttribute('aria-hidden'); chip.innerHTML = '';
      chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => { Ct().resetLayout(); DTC.Sound.play('click'); DTC.UI.toast('Đã xếp bàn về chỗ cũ.', 2000); }));
      return;
    }
    const any = qn || nd;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Bán', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (qn && c.bar) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Thu tiền · ' + qn, () => { DTC.CantinScene.payAll(); lastChip = ''; }));
    else if (qn) chip.appendChild(btn('big-btn small mg-btn green', (c.thu ? 'Làm món · ' : 'Bán · ') + qn, () => { DTC.CantinScene.serveAll(); lastChip = ''; }));
    if (nd) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + nd, () => { DTC.CantinScene.cleanAll(); lastChip = ''; }));
  }

  // Chấm đỏ nút Người làm: người xin làm đang đợi ngoài cửa kính
  function barDot() {
    const d = $('cantin-nguoi-dot'); if (!d) return;
    const n = DTC.state && Ct().own && DTC.Hire.ready ? DTC.Hire.cantinCands.length : 0;
    if (+d.textContent !== n || d.hidden !== !n) { d.hidden = !n; d.textContent = n; }
    // Sân thượng / Xuống: chấm = sân thượng đang giờ bán mà mình ở dưới (!) · khách đang chờ dưới căn tin (khi ở trên)
    const b = $('btn-cantin-roof');
    if (b) {
      const show = !!DTC.state && Ct().own && RF().built && inside(), up = show && onRoof();
      if (b.hidden !== !show) b.hidden = !show;
      const lab = up ? 'Xuống' : 'Sân thượng';
      if (b._lab !== lab) { b._lab = lab; b.querySelector('.nav-label').textContent = lab; b.classList.toggle('on', up); }
      const dq = up ? DTC.CantinScene.counts.queue : 0, txt = !show ? '' : up ? (dq ? String(dq) : '') : RF().open() && !RF().crewOk ? '!' : '', d4 = $('cantin-roof-dot');
      if (d4.textContent !== txt || d4.hidden !== !txt) { d4.hidden = !txt; d4.textContent = txt; }
    }
  }

  // Trên cảnh Phố TT: căn tin của mình đang giờ bán (ngày thường) mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên bảng CĂN TIN
  function doorHint(g) {
    if (!DTC.state || !Ct().own || !Ct().open() || Ct().weekend() || inside() || Ct().crewOk) return;   // người làm bán giùm thì thôi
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
      if (!DTC.state || !DTC.state.cantin) return false;
      const L = lot();
      if (!L) return false;
      const F = Ct().data.front, fy = DTC.data.house.floorY;
      if (x < L.x + F.x - 2 || x > L.x + F.x + F.w + 2 || y < fy - 34 || y > fy + 2) return false;
      if (!Ct().own) {                                   // chưa có quán: nói rõ khi nào chủ quán hỏi sang (người chơi đổi khu hay tưởng không mua được)
        if (DTC.BranchScene.keeperHit && DTC.BranchScene.keeperHit(x, y)) return false;
        const t = Ct().frontTap();
        if (t == null) return false;
        DTC.Sound.play('click');
        if (t) DTC.UI.toast(t, 7000);
        return true;
      }
      DTC.Sound.play('click');
      go('cantin');
      return true;
    },
    init() {
      DTC.Render.layer('cantin-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('cantin', render, ['day:start', 'money:change', 'cantin:sale', 'cantin:lost', 'cantin:review', 'place:change', 'cantin:upgrade', 'cantin:layout', 'cantinStaff:change', 'hire:change', 'cantin:mod', 'cantin:deal', 'cantin:sit', 'cantin:chain', 'cantin:promo', 'tenant:in', 'tenant:out', 'cantin:rank', 'roof:sale', 'roof:lost', 'roof:build', 'roof:rent', 'cantinRoof:view', 'roof:upgrade', 'roof:layout', 'roof:rain', 'roof:day', 'roof:mod', 'roof:sit', 'roof:party', 'roof:storm']);
      $('btn-cantin-nguoi').addEventListener('click', () => { DTC.Sound.play('click'); close(); DTC.HirePanel.open('cantin'); });
      const nm = id => { const x = DTC.CantinStaff.get(id); return x ? x.call.charAt(0).toUpperCase() + x.call.slice(1) + ' (' + DTC.CantinStaff.info(id).name.toLowerCase() + ' căn tin)' : ''; };
      DTC.on('cantinStaff:sick', ({ id }) => { if (near()) DTC.UI.toast('🤒 ' + nm(id) + ' mệt quá, xin nghỉ hôm nay.' + (id === 'v-thu' || id === 'v-bar' ? ' Mình không đứng quán thì căn tin đóng.' : id === 'v-rbar' ? ' Mình không đứng quầy bar thì sân thượng đóng tối nay.' : ''), 4500); });
      DTC.on('cantinStaff:skip', ({ id }) => { if (near()) DTC.UI.toast('😒 ' + nm(id) + ' nghỉ ngang hôm nay, không báo trước.', 4000); });
      DTC.on('cantinStaff:quitTired', ({ call }) => DTC.UI.toast('😩 ' + call.charAt(0).toUpperCase() + call.slice(1) + ' (căn tin) mệt quá, xin nghỉ làm luôn. Lần sau cho người làm về nghỉ sớm hơn.', 6000));
      $('cantin').addEventListener('click', e => { if (e.target.id === 'cantin') close(); });
      $('btn-cantin-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-cantin-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('cantin').hidden && tab === 'quan') close(); else open('quan'); });
      $('btn-cantin-up').addEventListener('click', () => { DTC.Sound.play('click'); const t = onRoof() ? 'roof' : 'up'; if (!$('cantin').hidden && tab === t) close(); else if (t === 'roof') openRoofUp(); else openUp(); });
      $('btn-cantin-bo').addEventListener('click', () => { DTC.Sound.play('click'); if (onRoof()) DTC.CantinRoofScene.arrange = !DTC.CantinRoofScene.arrange; else DTC.CantinScene.arrange = !DTC.CantinScene.arrange; });
      $('btn-cantin-roof').addEventListener('click', () => { DTC.Sound.play('click'); DTC.CantinRoofScene.setOn(!onRoof()); });
      // Sân thượng tối
      DTC.on('cantinRoof:view', ({ on }) => {
        lastChip = '';
        if (!on) return;
        if (!RF().open()) DTC.UI.toast('Sân thượng mở ' + RF().text('gio') + '. Giờ này chưa có khách.', 3500);
      });
      DTC.on('roof:build', ({ stage, days }) => {
        if (stage === 'start') setTimeout(() => DTC.UI.toast('🌃 Thuê sân thượng rồi! Thợ sửa ' + days + ' ngày: sơn sàn, lan can kính, quầy bar, dây đèn.', 5000), 400);
        else DTC.UI.toast('🌃 Sân thượng Toà nhà Sao Mai sửa xong! Vào căn tin, bấm Sân thượng ở thanh dưới để đi thang máy lên. Bán buổi tối ' + RF().text('gio') + '.', 7000);
      });
      DTC.on('roof:party', ({ text, got }) => { if (got) DTC.Sound.play('coin'); DTC.UI.toast('🎉 ' + text, 7000); });
      DTC.on('roof:storm', ({ hurt, shut }) => DTC.UI.toast(shut ? '🌀 Bão qua rồi. Sân thượng đóng tối qua nên đồ đạc nguyên vẹn, tối nay mở lại.' : hurt ? '🌀 Bão tối qua giật bay dù, đổ chậu cây, gãy dây đèn: sửa hết ' + k(hurt) + '.' : '🌀 Bão qua rồi, đồ đạc trên sân thượng không sao.', 6000));
      DTC.on('roof:monthly', ({ cost, extra }) => DTC.UI.toast('🌃 Sân thượng: trả tiền thuê ' + k(cost) + (extra ? ' + ca sĩ, gói truyền hình ' + k(extra) : '') + '.', 3500));
      DTC.on('cantin:arrange', ({ on }) => {
        const b = $('btn-cantin-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo bàn qua ô khác (ô có bàn thì hai bàn đổi chỗ). Bàn 2 người, sofa: sát kính khách hay khen view (chấm xanh), sát cửa hay chê ồn (chấm đỏ). Bàn cao ăn nhanh, đặt đâu cũng được.', 6500); }
      });
      DTC.on('cantin:itemTap', ({ id }) => { DTC.Sound.play('click'); openUp(id); });
      DTC.on('roof:itemTap', ({ id }) => { DTC.Sound.play('click'); openRoofUp(id); });
      DTC.on('cantinRoof:arrange', ({ on }) => {
        const b = $('btn-cantin-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo bàn sân thượng qua ô khác (ô có bàn thì hai bàn đổi chỗ, gờ lan can cố định). Ô gần sân khấu: có loa cột / màn chiếu thì nhóm vui, gọi thêm; cặp đôi thấy ồn. Ô góc yên: cặp đôi thích.', 7000); }
      });
      DTC.on('roof:rain', ({ on }) => { if (on && onRoof()) DTC.UI.toast(RF().fx.rain >= 0.9 ? '🌧 Mưa rồi! Mái kính che hết, khách vẫn ngồi nghe mưa.' : RF().fx.rain > 0 ? '🌧 Mưa rồi! Chỗ có mái che thì khách ngồi tiếp, chỗ không che thì chạy về.' : '🌧 Mưa rồi! Sân thượng chưa có mái che: khách chạy về, ít ai lên.', 4500); });
      DTC.on('cantin:rank', ({ rank, name }) => { DTC.Sound.play('buy'); DTC.UI.toast('⭐ Căn tin lên hạng ' + rank + ': ' + name + '! ' + rankOpens(rank), 6500); });
      DTC.on('cantin:rent', () => setTimeout(() => DTC.UI.toast('Căn tin sảnh Toà nhà Sao Mai giờ mình thuê! Bấm bảng CĂN TIN bên trái sảnh để vào bán. Chưa có người làm thì mình phải đứng quán, quán mới mở cửa.', 6500), 400));
      DTC.on('cantin:hint', ({ close: c, need }) => { if (near()) DTC.UI.toast('Chị Trâm nhắn: “Căn tin sảnh toà chị đang trống nè. Để chị hỏi ban quản lý thử.” (Thân chị Trâm ' + Math.round(c) + '/' + need + ': ghé chị thường hơn thì chị giới thiệu.)', 6000); });
      // Bước 7E1: hợp đồng cơm trưa
      DTC.on('cantin:deal', e => {
        const X = Ct().data.sits.deal;
        if (e.kind === 'miss' && near()) DTC.UI.toast('🍱 11 giờ mà bếp căn tin không ai nấu: lỡ bữa cơm ' + X.firm + '. Lỡ thêm ' + e.left + ' bữa trong tháng là công ty huỷ hợp đồng.', 5500);
        else if (e.kind === 'cancel') DTC.UI.toast('🍱 ' + X.firm + ' huỷ hợp đồng cơm trưa vì căn tin giao bữa có bữa không. Công ty trả nốt số suất đã giao, chê trên nhóm toà.', 6500);
        else if (e.kind === 'pay') DTC.UI.toast('🍱 ' + X.firm + ' chuyển khoản tiền cơm trưa tháng này: ' + k(e.sum) + '.', 4000);
        else if (e.kind === 'end') DTC.UI.toast('🍱 Hết ba tháng hợp đồng cơm trưa với ' + X.firm + '. Vài tháng nữa có khi họ hỏi ký tiếp.', 5000);
      });
      // Bước 7E2: quán chuỗi
      DTC.on('cantin:chain', () => DTC.UI.toast('☕ ' + Ct().data.chain.name + ' cạnh toà Sao Mai vừa về tay một chuỗi cà phê: giá rẻ hơn 10%, mỗi quý mua 1 tặng 1. Sáng, chiều căn tin sẽ bớt khách. Giữ sao cao, bán cơm trưa (họ không có) thì không sợ.', 7000));
      DTC.on('cantin:promo', () => { if (near()) DTC.UI.toast('☕ ' + Ct().data.chain.name + ' treo bảng MUA 1 TẶNG 1 cả tuần này. Sáng, chiều căn tin vắng hơn thường.', 5500); });
      DTC.on('cantin:barStudy', ({ call }) => DTC.UI.toast('🎓 ' + call.charAt(0).toUpperCase() + call.slice(1) + ' học pha chế xong, về căn tin làm tiếp, lên tay nghề (lương theo bậc mới).', 5500));
      DTC.on('cantin:sold', () => { if (inside()) go('day', true); close(); });
      DTC.on('cantin:monthly', ({ cost, extra }) => DTC.UI.toast('🏢 Căn tin: trả tiền thuê mặt bằng ' + k(cost) + (extra ? ' + tích điểm thành viên ' + k(extra) : '') + '.', 3500));
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); barDot(); },
    open,
    openUp,
    openRoofUp,
    go,
  });
})();
