// Giao diện quán cà phê sách (KICH-BAN-QUAN.md mục B). Logic: js/systems/cafe.js, cảnh trong quán: js/gfx/cafe-scene.js.
//   Đứng ở Làng ĐH, quán đã sang: bấm mặt tiền quán (lô sachCu) → tối dần rồi vào trong (place 'cafe', #stage.at-cafe).
//   Trong quán: thanh dưới #cafe-bar (Ra ngoài · Quán · Lên lầu (có tầng 2) · Nâng cấp · Bố trí · Người làm); nút nhỏ góc trái dưới (#cafe-chip): Pha nước · Mang ra · Dọn bàn
//   (đang bố trí: Xếp như cũ).
//   Bảng #cafe hai tab: Quán (hôm nay bán bao nhiêu, khách bỏ đi vì sao, thực đơn, chỗ ngồi, cách chơi) · Nâng cấp (Bước 6B, từng món).
//   Không dừng game (DTC.UI.live). Bấm quầy / kệ sách / cầu thang lúc rảnh ('cafe:itemTap') mở món đó.
//   Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Cf = () => DTC.Cafe;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const inside = () => DTC.Render.where === 'cafe';
  let busy = false, tab = 'quan', focus = null, scrollTo = false, note = null;

  function lot() {
    const Q = Cf().data;
    if (!DTC.Props || DTC.Props.cur !== Q.prop) return null;
    return (DTC.data.house.lots || []).find(L => L.kind === Q.lotKind) || null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-cafe', place === 'cafe');
      lastChip = '';
      if (place === 'cafe') arrive();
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
    const p = DTC.state.cafe;
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Khách xếp hàng trước quầy: bấm khách (hoặc nút Pha nước) để pha, khách trả tiền rồi tự tìm chỗ. Khách gọi thêm thì bấm để mang ra. Ngồi lâu mà chưa gọi thêm có dấu đồng hồ: bấm để nhắc khéo. Ly dơ trên bàn: bấm bàn để dọn.', 10000);
      return;
    }
    if (!Cf().open()) DTC.UI.toast('Quán mở ' + Cf().hours[0] + 'h – ' + Cf().hours[1] + 'h. Giờ này chưa có khách.', 3500);
  }

  // ----- Bảng quán: hai tab Quán · Nâng cấp -----
  function render() {
    const card = $('cafe-card'), Q = Cf().data;
    const keep = card.scrollTop;
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, Q.name));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const tabs = el('div', 'mg-tabs');
    for (const [id, name] of [['quan', 'Quán'], ['up', 'Nâng cấp · ' + Cf().upCount + '/' + Cf().upMax]]) {
      tabs.appendChild(btn('mg-tab' + (tab === id ? ' on' : ''), name, () => { if (tab === id) return; DTC.Sound.play('click'); tab = id; note = null; focus = null; render(); $('cafe-card').scrollTop = 0; }));
    }
    card.appendChild(tabs);
    if (tab === 'up') renderUp(card); else renderQuan(card);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  function renderQuan(card) {
    const Q = Cf().data, p = DTC.state.cafe, d = p.day, fx = Cf().fx;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Cf().open();
    st.appendChild(el('b', opened && (inside() || Cf().crewOk) ? 'good' : '', opened ? (inside() ? '● Đang bán' : Cf().crewOk ? '● Người làm bán giùm' : '● Đóng cửa (mình không đứng quán)') : '● Ngoài giờ (mở ' + Cf().hours[0] + 'h – ' + Cf().hours[1] + 'h)'));
    st.appendChild(el('span', null, Cf().seatCount + ' chỗ ngồi · ' + Cf().outlets + ' bàn có ổ điện' + (Cf().rooms.length ? ' · lầu ' + Cf().rooms.length + ' phòng' : '')));
    top.appendChild(st);
    const why = [];
    if (d.full) why.push(d.full + ' bỏ đi vì kín chỗ');
    if (d.wait) why.push(d.wait + ' chờ gọi món lâu quá');
    if (d.pin) why.push(d.pin + ' về sớm vì hết pin');
    if (d.on) why.push(d.on + ' bị ồn');
    if (d.nhacBuc) why.push(d.nhacBuc + ' bực vì bị nhắc');
    if (d.moreMiss) why.push(d.moreMiss + ' gọi thêm mà chờ lâu thôi luôn');
    if (d.wifi) why.push(d.wifi + ' than wifi chậm, về sớm');
    if (d.luat) why.push(d.luat + ' bực vì luật 2 tiếng');
    const plus = [];
    if (d.luatOk) plus.push(d.luatOk + ' gọi thêm nhờ luật 2 tiếng');
    if (d.fee) plus.push('phí giờ ngồi ' + k(d.fee));
    if (d.sac) plus.push('phụ thu sạc ' + k(d.sac));
    if (d.sachBan) plus.push('bán sách cũ ' + k(d.sachBan));
    if (d.sachMat) plus.push('mất ' + d.sachMat + ' cuốn sách');
    if (d.event) plus.push('thu thêm từ chuyện trong quán ' + k(d.event));
    if (d.coHoa) plus.push('chia tiền cơm hộp cô Hoa ' + k(d.coHoa));
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.guests + ' khách ngồi' + (d.away ? ' (người làm bán giùm ' + d.away + ' lượt)' : '') + (d.take ? ' · ' + d.take + ' mua mang đi' : '') + ' · bán ' + d.n + ' món · thu ' + k(d.rev) + ' · vốn ' + k(d.cost)
      + (d.more || d.nhacOk ? ' · gọi thêm ' + (d.more + d.nhacOk) + (d.nhacOk ? ' (nhắc khéo ' + d.nhacOk + ')' : '') : '') + (d.gac ? ' · ' + d.gac + ' lượt thuê phòng trên lầu ' + k(d.gacRev) : '') + (plus.length ? ' · ' + plus.join(', ') : '') + (why.length ? ' · ' + why.join(', ') : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' lượt khách gặp cửa đóng' : '') + '.'));
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.round(Cf().perDay) + ' lượt khách mỗi ngày nếu đứng quán cả ngày (chiều và tối đông nhất). Khách ngồi lâu nên cái khó là chỗ ngồi, không phải pha cho kịp. Người thuê dãy Làng ĐH càng đông, quán càng đông.'));
    const notes = [];
    for (const x of Cf().seasons) notes.push(SEASON_ICON[x.id] + ' ' + x.name + ': ' + x.note + '.' + (x.id === 'thi' && Cf().rule('khuya') !== 'thi' && Cf().hours[1] < 24 ? ' Mở thâu đêm ở ô Luật quán thì khách ôn thi ngồi tới khuya.' : ''));
    if (!Cf().seasons.length) notes.push('📅 Tháng thường. Mùa nhập học tháng 8–9 đông, mùa thi tháng 12 và 6 kín chỗ, hè tháng 6–7 và Tết vắng.');
    const mods = Cf().mods;
    if (mods.length) notes.push('📌 Đang có chuyện: ' + mods.map(x => x.name + (x.shut ? ' (đóng cửa hôm nay)' : x.rate ? ' (khách ' + (x.rate >= 1 ? '+' : '−') + Math.round(Math.abs(x.rate - 1) * 100) + '%)' : '') + ', còn ' + Math.max(1, x.until - DTC.state.time.m * DTC.CONFIG.time.daysPerMonth - DTC.state.time.day + 1) + ' ngày').join(' · ') + '.');
    const p6 = DTC.state.cafe, extra = [];
    if (p6.gen) extra.push('có máy phát, cúp điện vẫn bán');
    if (p6.relic === 'trung') extra.push('sách cổ ông Khải trưng ở quầy (khách +' + Cf().data.sits.sachQuy.fame + '%)');
    if (p6.coHoa) extra.push('cô Hoa gửi cơm hộp bán, chia tiền mỗi ngày');
    if (p6.viral) extra.push('quán từng nổi TikTok');
    if (extra.length) notes.push('☕ ' + extra.join(' · ') + '.');
    notes.push(...tenantNotes());
    if (Cf().hot) notes.push(fx.cool >= 2 ? '☀️ Tháng nóng: máy lạnh chạy, khách vẫn ngồi lâu.' : '☀️ Tháng nóng: quán ' + (fx.cool ? 'chỉ có quạt' : 'nóng') + ', bớt ' + Math.round((1 - Cf().hotMul('rate')) * 100) + '% khách, khách ngồi ngắn lại. Máy lạnh ở tab Nâng cấp.');
    if (Cf().monthly) notes.push('Tiền tháng (wifi, điện máy lạnh, máy chiếu): ' + k(Cf().monthly) + ', trừ cuối tháng.');
    for (const t of notes) top.appendChild(el('div', 'rp-note', t));
    staffBox(top);
    top.appendChild(rulesBox());
    top.appendChild(el('div', 'hd-perk on', p.shelf ? '📚 Giữ kệ sách cho ông Khải: góc đọc sách hai ghế bành, có khách tới đọc sách (ngồi yên, gọi ít).' : '🪑 Đã dẹp kệ sách lấy chỗ: thêm hai bàn đơn sát tường.'));
    card.appendChild(top);

    const how = el('div', 'build-box');
    how.appendChild(el('h3', null, 'Thực đơn'));
    const M = Q.menu;
    const on = Cf().menuIds.map(id => M[id]);
    how.appendChild(el('p', 'rp-note', on.filter(x => !x.food).map(x => x.name + ' ' + k(x.price)).join(' · ') + '. Gọi thêm: ' + on.filter(x => x.food).map(x => x.name + ' ' + k(x.price)).join(' · ') + '. Vốn pha chế trừ lúc bán, khỏi nhập hàng.'));
    how.appendChild(el('h3', null, 'Chỗ ngồi là tiền'));
    for (const t of [
      'Học bài: ngồi bàn đơn, thích bàn có ổ điện. Bàn không có ổ thì laptop hết pin, về sớm.',
      'Nhóm 2–4 người: ngồi bàn nhóm, nói chuyện ồn. Khách học bài, đọc sách ngồi gần thì về sớm, chê. Bấm Bố trí để kéo bàn nhóm ra xa khu yên lặng.',
      'Kín chỗ thì khách tới ngó rồi đi, có người mua mang đi.',
      Cf().rule('ngoi') === 'tudo' ? 'Khách ngồi lâu mà chưa gọi thêm có dấu đồng hồ. Bấm để nhắc khéo: hơn nửa gọi thêm, còn lại bực bỏ về (trả chỗ cho khách mới).' : 'Luật ' + Cf().ruleOpt('ngoi').name.toLowerCase() + ': quán tự lo chuyện khách ngồi lâu, khỏi bấm nhắc khéo.',
      'Ly dơ để lại trên bàn: dọn rồi mới có người ngồi.',
      Cf().lauBuilt ? 'Tầng 2: nhóm thuê phòng học nhóm (' + k(fx.roomPrice) + '/giờ), phòng họp (' + (fx.hop ? k(fx.hopPrice) + '/giờ' : 'chưa mở') + '), xuống thì trả tiền phòng ở chân cầu thang (ít nhất ' + Q.gac.minH + ' giờ). Nhóm lên lầu thì dưới quán bớt ồn. Bấm Lên lầu ở thanh dưới (hay bấm cầu thang) để xem.' : 'Tầng 2: quán lên hạng ' + Q.lau.rank + ' thì sửa lầu trên thành phòng học nhóm cho thuê theo giờ (tab Nâng cấp).',
    ]) how.appendChild(el('p', 'rp-note', '• ' + t));
    card.appendChild(how);
  }

  // ----- Người thuê dãy Làng ĐH với quán (Bước 6D3) -----
  function tenantNotes() {
    const C = Cf(), T = C.data.tenant, CS = DTC.CafeStaff, out = [];
    const tr = C.artOf('tranh'), hat = C.artOf('hat');
    if (tr) out.push('🎨 Tranh của ' + tr.call + ' treo sau quầy (khách +' + T.art.fame + '%)' + (tr.sold ? ': đã bán ' + tr.sold + ' bức, quán được ' + k(tr.got) : ': chưa bán được bức nào') + '. Cuối tháng có khi bán được một bức, quán lấy ' + Math.round(T.art.cut * 100) + '%.');
    if (hat) out.push('🎸 ' + cap(hat.call) + ' hát tối thứ Bảy (ngày ' + C.satDays.join(', ') + ', ' + T.art.hours[0] + '–' + T.art.hours[1] + 'h): khách nhóm kéo tới nghe, khách học bài ngại ồn.');
    for (const id of CS.ids()) {
      const x = CS.get(id);
      if (!x.tenant) continue;
      out.push('🎓 ' + cap(x.call) + ' (' + CS.info(id).name.toLowerCase() + ') ' + (x.bao ? 'phụ quán: chăm, lương rẻ, hè ở lại làm, chỉ nghỉ mùa thi (tháng ' + T.work.thi.join(', ') + ')' : 'là sinh viên dãy mình làm thêm, lương trừ vào tiền phòng; nghỉ mùa thi (tháng ' + T.work.thi.join(', ') + ') và hè về quê (tháng ' + T.work.he.join('–') + ')') + (CS.studyOff(x) ? '. Tháng này em nghỉ, quán thiếu ' + CS.info(id).name.toLowerCase() : '') + '.');
    }
    if (C.thiNow) out.push('📚 Người thuê dãy Làng ĐH ra quán học: mùa thi ở cạnh người ồn đỡ buồn một nửa' + (C.monSold < T.study.minN ? ' (khi quán có bán trong tháng)' : '') + '.');
    if (C.seasons.some(x => x.id === 'nhapHoc')) out.push('🏠 Quán nâng cấp ' + C.upCount + '/' + C.upMax + ' cấp: mùa nhập học người xem phòng dãy Làng ĐH đông thêm ' + Math.round((C.viewMul - 1) * 100) + '% (nâng hết thì +' + Math.round(T.view * 100) + '%).');
    return out;
  }

  // ----- Luật quán (Bước 6D1, data/cafe.js rules): mỗi dòng một quyết định, nút chọn, dòng giải thích -----
  const SEASON_ICON = { nhapHoc: '🎒', thi: '📝', he: '🏖️', tet: '🧧', sauTet: '🌱' };
  function rulesBox() {
    const R = Cf().data.rules, box = el('div', 'hd-perk q-tab');
    box.appendChild(el('b', null, 'Luật quán'));
    for (const key of Object.keys(R)) {
      const r = R[key];
      if (r.shelf && !Cf().shelf) continue;
      const cur = Cf().rule(key), row = el('div', 'q-rules');
      row.appendChild(el('span', 'q-rule-name', r.name));
      for (const [id, o] of Object.entries(r.opts)) {
        const c = Cf().ruleOk(key, id);
        const b = btn('pill btn' + (cur === id ? ' on' : ''), o.name, () => {
          if (cur === id) return;
          if (!c.ok) { DTC.Sound.play('angry'); DTC.UI.toast(c.why === 'need' ? 'Bán đủ ' + c.need + ' món (đang ' + DTC.state.cafe.total.n + ') mới mở thâu đêm được.' : 'Chưa chọn được.', 3000); return; }
          DTC.Sound.play('click'); Cf().setRule(key, id);
        });
        if (!c.ok) b.classList.add('off');
        row.appendChild(b);
      }
      box.appendChild(row);
      box.appendChild(el('span', 'q-rule-note', Cf().ruleNote(key)));
    }
    return box;
  }

  // ----- Người làm (Bước 6C): ai đang làm, đi vắng có bán giùm không, ước tháng, nhắc khéo tự động -----
  function staffBox(top) {
    const CS = DTC.CafeStaff, miss = Cf().crewMissing, A = Cf().data.away;
    const who = ['c-thu', 'c-pha', 'c-phuc', 'c-don'].map(id => { const x = CS.get(id); return x ? CS.info(id).name + ' ' + x.call + (CS.has(id) ? '' : ' (hôm nay ' + CS.awayText(id) + ')') : null; }).filter(Boolean);
    if (who.length) top.appendChild(el('div', 'rp-note', '👥 ' + who.join(' · ') + '.'));
    if (!miss.length) {
      const am = Cf().awayMonth, net = am.gain - am.wages, lack = [];
      if (!CS.has('c-don')) lack.push('chưa có người dọn bàn nên ly dơ nằm lại, ghế bỏ trống');
      if (!CS.has('c-phuc')) lack.push('chưa có phục vụ nên khách gọi thêm phải tự lên quầy, nhiều người thôi');
      top.appendChild(el('div', 'hd-perk on', 'Đủ người: mình đi vắng thì người làm bán giùm, khách bằng khoảng ' + Math.round(Cf().awayMul * 100) + '% lúc mình đứng quán' + (lack.length ? ' (' + lack.join('; ') + ')' : '') + '.'));
      top.appendChild(el('div', 'hd-perk' + (net < 0 ? ' sv-warn' : ''), 'Để người làm bán cả tháng' + (CS.crewShare < 1 ? ' (ngày thu ngân / pha chế nghỉ thì quán đóng)' : '') + ': khoảng ' + am.n + ' lượt khách, lời ' + k(am.gain) + ' trừ lương ' + k(am.wages) + ' = ' + (net < 0 ? 'lỗ ' + k(-net) + '. Nâng quán cho đông khách hơn, hoặc tự đứng bán.' : 'còn ' + k(net) + '.')));
    } else top.appendChild(el('div', 'hd-perk', 'Mình đi vắng là quán đóng cửa. Muốn người làm bán giùm (khách ~' + Math.round(A.mul * 100) + '%) cần: ' + miss.join(', ') + '. Bấm Người làm ở thanh dưới để tìm.'));
    if (CS.get('c-phuc')) {
      const on = Cf().nhacAuto, row = el('div', 'hd-perk' + (on ? ' on' : ''));
      row.appendChild(el('span', null, on ? 'Phục vụ tự đi nhắc khéo khách ngồi lâu mà chưa gọi thêm (khoảng ' + Math.round(Cf().nhacOkP * 100) + '% gọi thêm, còn lại bực về sớm, trả chỗ).' : 'Phục vụ không nhắc khéo khách ngồi lâu (quán đông, kín chỗ thì nên bật).'));
      row.appendChild(btn('pill btn', on ? 'Tắt' : 'Bật', () => { DTC.Sound.play('click'); Cf().setNhacAuto(!on); }));
      top.appendChild(row);
    }
  }

  // ----- Tab Nâng cấp -----
  const pct = x => Math.round(x * 100) + '%';
  function fxText(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, nx = it.levels[n + 1] || {}, out = [];
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('fame') > 0) out.push('+' + d('fame') + '% khách');
    if (d('patience') > 0) out.push('khách chịu chờ gọi món thêm ' + d('patience') + ' giây');
    if (d('more') > 0) out.push('gọi thêm +' + pct(d('more')));
    if (d('plug') > 0) out.push(b.plug === 1 ? 'mọi bàn sát tường có ổ điện' : 'cả bàn giữa quán có ổ điện');
    if (b.wifi && b.wifi !== a.wifi) out.push(b.wifi >= 99 ? 'bao nhiêu laptop cũng êm' : b.wifi + ' laptop chạy êm');
    if (d('cool') > 0) { const r = Cf().data.hot.rate[b.cool]; out.push(r >= 1 ? 'tháng nóng không bớt khách' : 'tháng nóng chỉ bớt ' + pct(1 - r) + ' khách'); }
    if (b.doc && b.doc !== a.doc) out.push('khách đọc sách ×' + String(b.doc).replace('.', ','));
    if (d('rooms') > 0) out.push(b.rooms + ' phòng học nhóm');
    if (b.roomPrice && b.roomPrice !== a.roomPrice) out.push(k(b.roomPrice) + '/giờ');
    if (b.gacMul && a.gacMul && b.gacMul > a.gacMul) out.push('nhiều nhóm muốn thuê hơn');
    const cm = (it.levels[n] || {}).monthly || 0;
    if (nx.monthly) out.push(cm > nx.monthly ? 'tiền điện giảm còn ' + k(nx.monthly) + '/tháng' : 'tốn ' + k(nx.monthly) + '/tháng');
    return out.join(' · ');
  }
  function dots(n, max) {
    const w = el('span', 'qu-dots');
    for (let i = 1; i <= max; i++) w.appendChild(el('i', i <= n ? 'on' : ''));
    return w;
  }
  // Tầng 2 (data/cafe.js lau): xây (hạng, tiền, mấy ngày) → các phòng, phòng chưa mở thì mở bằng tiền
  function lauBox() {
    const C = Cf(), L = C.data.lau, box = el('div', 'build-box sh-top' + (focus === 'lau' ? ' on' : ''));
    let focusEl = null;
    box.appendChild(el('h3', null, 'Tầng 2: phòng học nhóm, phòng họp'));
    if (C.lauBuilt) box.appendChild(el('div', 'rp-note', 'Mỗi phòng nâng riêng: máy lạnh, trình chiếu, bàn ghế, cách âm. Phòng xịn thì giá giờ cao hơn, nhóm chọn phòng xịn trước. Bấm phòng trên lầu cũng mở ra đây.'));
    const list = el('div', 'sh-items qu-list');
    const row = (pic, name, sub, sub2, warn, label, ok, onClick, cls) => {
      const r = el('div', 'sh-item qu-item' + (cls ? ' ' + cls : ''));
      const pc = el('div', 'qu-pic'); pc.appendChild(DTC.UI.pixelImage(pic, Math.min(0.75, 26 / pic.width, 20 / pic.height))); r.appendChild(pc);
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, name));
      if (sub) info.appendChild(el('div', 'sh-sub', sub));
      if (sub2) info.appendChild(el('div', 'sh-sub qu-next', sub2));
      if (warn) info.appendChild(el('div', 'sh-sub warn', warn));
      r.appendChild(info);
      if (label) { const b = btn('big-btn small mg-btn' + (ok ? ' green' : ''), label, onClick); b.disabled = !ok; r.appendChild(b); }
      else r.appendChild(el('span', 'qu-max', 'Có rồi'));
      list.appendChild(r);
      return r;
    };
    const A = DTC.CafeLauArt;
    if (!C.lauBuilt) {
      const c = C.canBuildLau();
      row(A.preview('lau'), 'Sửa lầu trên thành phòng', 'Lầu trên tiệm sách cũ bỏ trống. Sửa xong có ' + L.rooms.filter(r => r.free).length + ' phòng học nhóm cho thuê theo giờ, nhóm đồ án kéo tới.',
        C.lauBuilding ? 'Thợ đang làm, còn ' + C.lauDaysLeft + ' ngày nữa xong. Quán vẫn bán bình thường.' : 'Làm ' + L.days + ' ngày, quán vẫn bán.',
        c.why === 'rank' ? 'Quán lên hạng ' + L.rank + ' (' + C.rankInfo(L.rank).name + ') mới sửa được.' : '',
        C.lauBuilding ? null : (c.why === 'rank' ? '🔒 ' : 'Sửa · ') + k(L.price), c.ok, () => {
          if (!C.buildLau()) return;
          DTC.Sound.play('buy');
          note = { text: 'Thợ bắt đầu sửa lầu trên, ' + L.days + ' ngày nữa xong. Quán vẫn bán bình thường.', kind: 'good' };
          render();
        });
      if (C.lauBuilding) list.lastChild.querySelector('.qu-max').textContent = 'Đang sửa';
    } else {
      for (const r of L.rooms) {
        const have = C.lau.rooms.includes(r.id), c = C.canOpenRoom(r.id), F = C.roomFx(r);
        const pull = Math.round((C.roomPull(r) - 1) * 100);
        const rw = row(A.preview(r.id), r.name, r.seats + ' ghế · ' + k(have ? C.roomPrice(r) : r.price) + '/giờ · ' + (r.kind === 'hop' ? 'cho nhóm họp 6–8 người (câu lạc bộ, nhóm khởi nghiệp).' : 'cho nhóm học, nhóm đồ án.'),
          have && (pull || F.sit > 1 || F.monthly) ? [pull ? (pull > 0 ? 'nhóm thích hơn +' + pull + '%' : 'trời nóng, nhóm ngại lên ' + pull + '%') : '', F.sit > 1 ? 'ngồi lâu ×' + String(Math.round(F.sit * 100) / 100).replace('.', ',') : '', F.monthly ? 'điện ' + k(F.monthly) + '/tháng' : ''].filter(Boolean).join(' · ') + '.' : null,
          !have && c.why === 'rank' ? 'Quán lên hạng ' + c.rank + ' (' + C.rankInfo(c.rank).name + ') mới mở.' : '',
          have ? null : (c.why === 'rank' ? '🔒 ' : 'Mở · ') + k(r.open || 0), c.ok, () => {
            if (!C.openRoom(r.id)) return;
            DTC.Sound.play('buy');
            focus = 'lau';
            note = { text: 'Mở ' + r.name.toLowerCase() + ' trên lầu.' + (r.kind === 'hop' ? ' Nhóm họp bắt đầu tìm tới quán.' : ''), kind: 'good' };
            render();
          }, 'qu-room');
        if (focus === 'room:' + r.id) { rw.classList.add('on'); focusEl = rw; }
        if (have) for (const it of C.roomUps(r)) roomUpRow(row, r, it);
      }
    }
    box.appendChild(list);
    return { box, focusEl };
  }
  // Một món nâng cấp của phòng r (thụt vào dưới dòng phòng)
  function roomUpFx(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, nx = it.levels[n + 1] || {}, out = [];
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('price') > 0) out.push('+' + k(d('price')) + '/giờ');
    if (d('pull') > 0) out.push('nhóm thích hơn +' + Math.round(d('pull') * 100) + '%');
    if ((b.sit || 1) > (a.sit || 1)) out.push('ngồi lâu ×' + String(b.sit).replace('.', ','));
    if (d('cool') > 0) out.push(b.cool === 1 ? 'tháng nóng nhóm vẫn chịu lên' : 'tháng nóng đắt khách hơn');
    if (nx.monthly) out.push('điện ' + k(nx.monthly) + '/tháng');
    return out.join(' · ');
  }
  function roomUpRow(row, r, it) {
    const C = Cf(), n = C.roomLv(r.id, it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = C.canRoomUp(r.id, it.id);
    const fxs = roomUpFx(it, n);
    const rw = row(DTC.CafeLauArt.upPreview(it.id, next && c.ok ? n + 1 : n), it.name, 'Đang có: ' + cur.name + '.',
      next ? 'Lên: ' + next.name + (fxs ? ' (' + fxs + ')' : '') + '.' : 'Đã nâng hết. ' + it.desc,
      c.why === 'rank' ? 'Quán lên hạng ' + c.rank + ' (' + C.rankInfo(c.rank).name + ') mới mở.' : '',
      next ? (c.why === 'rank' ? '🔒 ' : 'Nâng · ') + k(next.price) : null, c.ok, () => {
        if (!C.roomUp(r.id, it.id)) return;
        DTC.Sound.play('buy');
        focus = 'room:' + r.id;
        note = { text: r.name + ': ' + next.name.toLowerCase() + '.' + (fxs ? ' ' + fxs.charAt(0).toUpperCase() + fxs.slice(1) + '.' : ''), kind: 'good' };
        render();
      }, 'qu-sub');
    rw.querySelector('b').append(' ', dots(n, max));
    if (!next) rw.querySelector('.qu-max').textContent = 'Tối đa';
    else if (c.why === 'money') rw.querySelector('button').title = 'Đang có ' + k(DTC.state.money) + ', thiếu ' + k(next.price - DTC.state.money);
  }
  // Hạng quán: sao, tên, lên hạng kế cần gì, mở thêm món nào
  function rankBox() {
    const r = Cf().rank, R = Cf().data.rank, nx = R[r], up = Cf().upCount, n = DTC.state.cafe.total.n;
    const box = el('div', 'hd-perk on q-rank');
    box.appendChild(el('b', null, 'Hạng ' + r + ' ' + '★'.repeat(r) + '☆'.repeat(R.length - r) + ' · ' + R[r - 1].name));
    box.appendChild(el('span', null, nx ? ' · Lên hạng ' + (r + 1) + ' (' + nx.name + '): nâng đủ ' + nx.up + ' cấp (đang ' + up + ')' + (n < nx.n ? ', bán đủ ' + nx.n + ' món (đang ' + n + ')' : '') + '. ' + rankOpens(r + 1) : ' · Hạng cao nhất rồi.'));
    return box;
  }
  function rankOpens(r) {
    const D = Cf().data.lau, L = (D.rank === r ? ['sửa lầu trên thành phòng học nhóm'] : []).concat(D.rooms.filter(x => x.rank === r).map(x => x.name.toLowerCase() + ' trên lầu'));
    L.push(...Cf().ups.filter(x => x.levels.some(l => l.rank === r)).map(x => x.levels.find(l => l.rank === r).name.replace(/ \(.*\)$/, '').replace(/, (điện|\d).*$/, '').toLowerCase()));
    return L.length ? 'Mở: ' + L.join(', ') + '.' : '';
  }
  function renderUp(card) {
    const p = DTC.state.cafe, fx = Cf().fx, money = DTC.state.money;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    st.appendChild(el('b', 'good', 'Khang trang +' + fx.fame + '% khách'));
    st.appendChild(el('span', null, 'Đã bán ' + p.total.n + ' món'));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', Cf().seatCount + ' chỗ ngồi · ' + Cf().outlets + ' bàn có ổ điện · wifi ' + (fx.wifi >= 99 ? 'thoải mái' : fx.wifi + ' laptop') + (Cf().rooms.length ? ' · lầu ' + Cf().rooms.length + ' phòng' : '') + (Cf().monthly ? ' · tiền tháng ' + k(Cf().monthly) : '') + '.'));
    const qm = DTC.CafeScene.quietMap();
    if (qm.length) top.appendChild(el('div', 'rp-note', 'Chỗ yên lặng xa bàn nhóm: ' + qm.filter(o => !o.loud).length + '/' + qm.length + '. Bấm Bố trí ở thanh dưới để kéo bàn nhóm ra xa.'));
    top.appendChild(el('div', 'rp-note', 'Nâng nhiều món, bán nhiều món thì quán lên hạng, mở được món xịn hơn. Bấm quầy, kệ sách, cầu thang trong quán cũng mở ra đây.'));
    top.appendChild(rankBox());
    card.appendChild(top);
    const list = el('div', 'sh-items qu-list');
    let focusRow = null;
    for (const it of Cf().ups) {
      const n = Cf().lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = Cf().canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (focus === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (focus === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.CafeArt.preview(it.id, next && c.ok ? n + 1 : n);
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
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Quán lên hạng ' + c.rank + ' (' + Cf().rankInfo(c.rank).name + ') mới mở.'));
        if (c.why === 'need') info.appendChild(el('div', 'sh-sub warn', 'Bán đủ ' + c.need + ' món mới mở (còn ' + (c.need - p.total.n) + ').'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), c.why === 'need' || c.why === 'rank' ? '🔒 ' + k(next.price) : 'Nâng · ' + k(next.price), () => {
          if (!Cf().upgrade(it.id)) return;
          DTC.Sound.play('buy');
          focus = it.id;
          const fxs = fxText(it, n);
          note = { text: it.name + ': ' + next.name.toLowerCase() + '. ' + (fxs ? fxs.charAt(0).toUpperCase() + fxs.slice(1) + '.' : '') + (it.id === 'soban' ? ' Bàn mới đặt vào ô trống, bấm Bố trí để dời.' : ''), kind: 'good' };
          render();
        });
        b.disabled = !c.ok;
        b.title = c.why === 'money' ? 'Đang có ' + k(money) + ', thiếu ' + k(next.price - money) : '';
        row.appendChild(b);
      } else row.appendChild(el('span', 'qu-max', 'Tối đa'));
      list.appendChild(row);
    }
    card.appendChild(list);
    const lb = lauBox(); card.appendChild(lb.box);
    if (focus === 'lau') focusRow = lb.box;
    if (lb.focusEl) focusRow = lb.focusEl;
    if (focusRow && scrollTo) { const r = focusRow; scrollTo = false; requestAnimationFrame(() => r.scrollIntoView({ block: 'center' })); }
  }
  function open(t) { note = null; if (t) tab = t; render(); $('cafe').hidden = false; }
  function openUp(id) { note = null; tab = 'up'; focus = id || null; scrollTo = !!id; render(); $('cafe').hidden = false; }
  function close() { $('cafe').hidden = true; }

  // ----- Nút nhỏ góc trái dưới -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'cafe-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const on = !!DTC.state && inside() && Cf().own, c = on ? DTC.CafeScene.counts : { queue: 0, want: 0, dirty: 0 }, bo = on && DTC.CafeScene.arrange;
    const nw = c.phuc ? 0 : c.want, nd = c.don ? 0 : c.dirty;           // có phục vụ / người dọn đang làm thì thôi hiện
    const key = on + '|' + bo + '|' + c.queue + '|' + c.unpaid + '|' + c.thu + '|' + c.pha + '|' + nw + '|' + nd;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    if (bo) {                                         // đang bố trí: chỉ có Xếp như cũ
      chip.classList.remove('empty'); chip.removeAttribute('aria-hidden'); chip.innerHTML = '';
      chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => { Cf().resetLayout(); DTC.Sound.play('click'); DTC.UI.toast('Đã xếp bàn về chỗ cũ.', 2000); }));
      return;
    }
    // Hàng chờ: không ai đứng quầy thì mình làm hết (Pha nước) · chỉ có pha chế thì mình thu tiền · chỉ có thu ngân thì mình pha · đủ hai người thì thôi
    const qn = !c.queue ? 0 : c.thu && c.pha ? 0 : c.pha ? c.unpaid : c.thu ? c.queue - c.unpaid : c.queue;
    const any = qn || nw || nd;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Pha nước', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (qn && c.pha && !c.thu) chip.appendChild(btn('big-btn small mg-btn green', 'Thu tiền · ' + qn, () => { DTC.CafeScene.payAll(); lastChip = ''; }));
    else if (qn) chip.appendChild(btn('big-btn small mg-btn green', 'Pha nước · ' + qn, () => { DTC.CafeScene.serveAll(); lastChip = ''; }));
    if (nw) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Mang ra · ' + nw, () => { DTC.CafeScene.moreAll(); lastChip = ''; }));
    if (nd) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + nd, () => { DTC.CafeScene.cleanAll(); lastChip = ''; }));
  }

  // Chấm đỏ nút Người làm: người xin làm đang đợi trước quán
  function barDot() {
    const d = $('cafe-nguoi-dot'); if (!d) return;
    const n = DTC.state && Cf().own && DTC.Hire.ready ? DTC.Hire.cafeCands.length : 0;
    if (+d.textContent !== n || d.hidden !== !n) { d.hidden = !n; d.textContent = n; }
  }

  // Trên cảnh Làng ĐH: quán của mình đang giờ bán mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên cửa cuốn
  function doorHint(g) {
    if (!DTC.state || !Cf().own || !Cf().open() || inside() || Cf().crewOk) return;   // người làm bán giùm thì thôi
    const L = lot(); if (!L) return;
    const fy = DTC.data.house.floorY, cx = L.x + (L.w - 6) / 2, y = fy - 40 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO BÁN', cx + 0.5, y + 7.5);
    const n = Math.floor(DTC.state.cafe.day.shut || 0);
    if (n) { const t = n + ' lượt khách gặp cửa đóng'; g.font = '7px "VT323", monospace'; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, cx, y - 3); g.fillStyle = '#fff4d8'; g.fillText(t, cx, y - 3); }
  }

  DTC.module('CafePanel', {
    // Bấm mặt tiền quán trên cảnh khu (place 'day', đứng ở Làng ĐH)
    tap(x, y) {
      if (!DTC.state || !DTC.state.cafe) return false;
      const L = lot();
      if (!L) return false;
      const fy = DTC.data.house.floorY;
      if (x < L.x || x > L.x + L.w || y < fy - 44 || y > fy + 2) return false;
      if (!Cf().own) {                                   // chưa có quán: nói rõ khi nào chủ quán hỏi sang (người chơi đổi khu hay tưởng không mua được)
        if (DTC.BranchScene.keeperHit && DTC.BranchScene.keeperHit(x, y)) return false;
        const t = Cf().frontTap();
        if (t == null) return false;
        DTC.Sound.play('click');
        if (t) DTC.UI.toast(t, 7000);
        return true;
      }
      DTC.Sound.play('click');
      go('cafe');
      return true;
    },
    init() {
      DTC.Render.layer('cafe-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('cafe', render, ['cafe:lau', 'day:start', 'money:change', 'cafe:sale', 'cafe:lost', 'place:change', 'cafe:upgrade', 'cafe:layout', 'cafeStaff:change', 'cafe:nhacAuto', 'hire:change', 'cafe:rule', 'month:start', 'cafe:mod', 'cafe:sit', 'cafe:art', 'cafe:rank']);
      $('btn-cafe-nguoi').addEventListener('click', () => { DTC.Sound.play('click'); close(); DTC.HirePanel.open('cafe'); });
      // Tin người làm: chỉ báo khi đang ở Làng ĐH (nghỉ việc thì báo mọi nơi)
      const near = () => !!DTC.Props && DTC.Props.cur === Cf().data.prop;
      const capf = t => t.charAt(0).toUpperCase() + t.slice(1);
      const nm = id => { const x = DTC.CafeStaff.get(id); return x ? capf(x.call) + ' (' + DTC.CafeStaff.info(id).name.toLowerCase() + ' cà phê sách)' : ''; };
      const short = id => ((id === 'c-pha' || id === 'c-thu') && !inside() ? ' Mình không đứng quán thì quán đóng cửa.' : '');
      DTC.on('cafeStaff:sick', ({ id }) => { if (near()) DTC.UI.toast(nm(id) + ' mệt quá, xin nghỉ hôm nay. Cho nghỉ mỗi tuần một ngày thì đỡ.' + short(id), 5000); });
      DTC.on('cafeStaff:skip', ({ id }) => { if (near()) DTC.UI.toast(nm(id) + ' xin nghỉ hôm nay.' + short(id), 4500); });
      // Đầu tháng vào mùa (Bước 6D1): báo khi đang ở Làng ĐH
      DTC.on('cafe:season', ({ list }) => { if (near()) DTC.UI.toast('☕ Cà phê sách: ' + list.map(x => SEASON_ICON[x.id] + ' ' + x.name + ' (' + x.note + ')').join(' · ') + '.', 6000); });
      // Bước 6D3: em Bảo thôi phụ quán, tranh nghệ sĩ bán được, nghệ sĩ dọn đi
      DTC.on('cafeStaff:baoDi', ({ call, grad }) => DTC.UI.toast(grad ? capf(call) + ' ra trường, thôi phụ quán. Buổi cuối em lau hết bàn, xếp lại kệ sách, để lại tờ giấy “Em cảm ơn quán”.' : capf(call) + ' dọn đi, thôi phụ quán cà phê sách.', 6500));
      DTC.on('cafe:art', ({ kind, call, price, cut, art }) => {
        if (kind === 'ban') DTC.UI.toast('🎨 Tranh của ' + call + ' ở quán cà phê sách bán được ' + U.moneyShort(price) + ', quán được ' + U.moneyShort(cut) + ' hoa hồng.', 5500);
        else if (kind === 'off') DTC.UI.toast(capf(call) + ' dọn đi, quán cà phê sách ' + (art === 'tranh' ? 'gỡ tranh xuống' : 'thôi có tiếng hát tối thứ Bảy') + '.', 4500);
      });
      DTC.on('cafeStaff:quitTired', ({ call }) => DTC.UI.toast(capf(call) + ' (cà phê sách) làm cả tháng mệt rã rời, xin nghỉ việc luôn.', 6000));
      $('cafe').addEventListener('click', e => { if (e.target.id === 'cafe') close(); });
      $('btn-cafe-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-cafe-quan').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('cafe').hidden && tab === 'quan') close(); else open('quan'); });
      $('btn-cafe-up').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('cafe').hidden && tab === 'up') close(); else openUp(); });
      $('btn-cafe-bo').addEventListener('click', () => { DTC.Sound.play('click'); DTC.CafeScene.arrange = !DTC.CafeScene.arrange; });
      // Nút đổi tầng (có tầng 2 mới hiện): Lên lầu / Xuống
      const lauBtn = () => { const b = $('btn-cafe-lau'), on = !!DTC.state && Cf().lauBuilt; b.hidden = !on; b.querySelector('.nav-label').textContent = DTC.CafeScene.floor ? 'Xuống' : 'Lên lầu'; b.classList.toggle('on', DTC.CafeScene.floor === 1); };
      $('btn-cafe-lau').addEventListener('click', () => { DTC.Sound.play('click'); DTC.CafeScene.setFloor(DTC.CafeScene.floor ? 0 : 1); });
      for (const ev of ['cafe:floor', 'cafe:lau', 'cafe:upgrade', 'place:change', 'game:loaded', 'game:new', 'cafe:buy']) DTC.on(ev, lauBtn);
      DTC.on('cafe:lau', ({ stage }) => { if (stage === 'done') DTC.UI.toast('🏠 Lầu trên cà phê sách sửa xong! Có ' + Cf().rooms.length + ' phòng học nhóm cho thuê theo giờ. Bấm Lên lầu ở thanh dưới (hay bấm cầu thang) để xem.', 6500); });
      DTC.on('cafe:arrange', ({ on }) => {
        const b = $('btn-cafe-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo bàn nhóm, cụm bàn đơn qua ô khác (ô có bàn thì hai bàn đổi chỗ). Chấm xanh: ghế yên lặng xa bàn nhóm. Chấm đỏ: gần bàn nhóm, khách học bài ngồi đó bị ồn, về sớm.', 6500); }
      });
      DTC.on('cafe:rank', ({ rank, name }) => { DTC.Sound.play('buy'); DTC.UI.toast('⭐ Cà phê sách lên hạng ' + rank + ': ' + name + '! ' + rankOpens(rank), 6500); });
      DTC.on('cafe:itemTap', ({ id }) => { DTC.Sound.play('click'); openUp(id); });
      DTC.on('cafe:monthly', ({ cost }) => DTC.UI.toast('Cà phê sách: trả tiền wifi, điện máy lạnh tháng này ' + k(cost) + '.', 3500));
      DTC.on('cafe:buy', ({ shelf }) => setTimeout(() => DTC.UI.toast('Cà phê sách giờ là của mình' + (shelf ? ', kệ sách ông Khải vẫn giữ nguyên' : '') + '! Bấm vào quán trên cảnh để vào bán. Chưa có người làm thì mình phải đứng quán, quán mới mở cửa (tìm Thu ngân + Pha chế ở nút Người làm).', 6500), 400));
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); });
    },
    frame() { renderChip(); barDot(); },
    open,
    openUp,
    go,
  });
})();
