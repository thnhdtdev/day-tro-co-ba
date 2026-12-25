// Giao diện quán theo khu (KICH-BAN-QUAN.md). Logic: js/systems/quan.js, cảnh trong quán: js/gfx/quan-scene.js.
//   Đứng ở KCN, quán đã sang: bấm mặt tiền quán cơm (lô comBinhDan) → tối dần rồi vào trong (place 'quan', #stage.at-quan).
//   Trong quán: thanh dưới #quan-bar (Ra ngoài · Nhập hàng · Nâng cấp · Bố trí · Người làm (js/ui/hire-panel.js, chấm đỏ = người xin làm đang đợi)); nút nhỏ góc trái dưới (#quan-chip): Múc cơm · Thu tiền · Dọn bàn · Nhặt rác
//   (đang Bố trí thì chỉ có Xếp như cũ). Bố trí: js/gfx/quan-scene.js (QuanScene.arrange).
//   Bảng #quan, tab Nhập hàng: hôm nay bán bao nhiêu, kho từng món, nhập hàng (đặt sáng mai giao / chạy chợ mua liền đắt hơn), gợi ý "Đủ cho ngày mai".
//   Ô Ghi sổ (Bước 3A): luật cho ghi sổ (cho hết · chỉ khách quen · không), sổ đang nợ, ngày lương. Ngày lương thu sổ thì báo (ở đâu cũng báo).
//   Ô Người thuê (Bước 3B): bao cơm tháng (Bật / Tắt, ai đăng ký, hụt bữa), quán đông thì dãy KCN đông người hỏi thuê.
//   Tab Nâng cấp (Bước 1B): 13 món (data/quan.js up), mỗi món nhiều cấp, hình xem trước js/gfx/quan-art.js, cần bán đủ phần (total.n) + tiền.
//   Nút #btn-quan-up ở thanh dưới; bấm một món trong quán khi không có việc ('quan:itemTap') cũng mở tab này, cuộn tới món đó.
//   Lầu ở ghép (js/systems/quan-lau.js): ô sửa lầu ở tab Nâng cấp (hạng 3); xong thì có tab Lầu (người hỏi ở: Nhận / Thôi, người ở: ca, giường, hài lòng,
//   Mời dọn đi; luật chia ca) và nút #btn-quan-lau Lên lầu / Xuống ở thanh dưới (js/gfx/quan-lau-scene.js).
//   Không dừng game (DTC.UI.live). Cuối tháng, ván mới, tải ván, đổi dãy: tự ra ngoài.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const Qn = () => DTC.Quan;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const k = n => (Math.abs(n) < 100000 && n % 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : U.moneyShort(n));
  const hours = o => o[0] + 'h – ' + Math.floor(o[1]) + 'h' + (o[1] % 1 ? String(Math.round(o[1] % 1 * 60)).padStart(2, '0') : '');
  let busy = false, cart = {}, note = null, tab = 'kho', focus = null, lauFocus = null, lauUp = null, evictAsk = null;
  const QL = () => DTC.QuanLau;

  // ----- Vào / ra quán -----
  const inside = () => DTC.Render.where === 'quan';
  const near = () => inside() || (DTC.Props && DTC.Props.cur === Qn().data.prop);   // đang ở KCN (trong hoặc ngoài quán): mới báo chuyện quán
  const capf = t => t.charAt(0).toUpperCase() + t.slice(1);
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  function lot() {
    const Q = Qn().data;
    if (!DTC.Props || DTC.Props.cur !== Q.prop) return null;
    return (DTC.data.house.lots || []).find(L => L.kind === Q.lotKind) || null;
  }
  function go(place, quick) {
    if (busy || DTC.Render.where === place) return;
    const swap = () => {
      DTC.UI.closePanels();
      DTC.Render.go(place);
      $('stage').classList.toggle('at-quan', place === 'quan');
      lastChip = '';
      if (place === 'quan') arrive();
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
    const p = DTC.state.quan, Q = Qn().data;
    if (!p.hinted) {
      p.hinted = true;
      DTC.UI.toast('Khách xếp hàng trước tủ cơm: bấm khách (hoặc nút Múc cơm) để múc. Ăn xong ra quầy: bấm đồng xu thu tiền. Bàn dơ thì bấm bàn để dọn.', 8000);
      return;
    }
    if (!Qn().canServe) DTC.UI.toast('Tủ cơm trống trơn! Bấm Nhập hàng: đặt cho sáng mai, hoặc chạy chợ mua liền.', 5000);
    else if (!Qn().open()) DTC.UI.toast('Quán mở ' + hours(Q.open) + '. Giờ này chưa có khách.', 3500);
  }

  // ----- Bảng quán: hai tab Nhập hàng · Nâng cấp -----
  function head(card, title) {
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, title));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
  }
  function render() {
    const card = $('quan-card'), Q = Qn().data;
    const keep = card.scrollTop;
    card.innerHTML = '';
    head(card, Q.name);
    const tabs = el('div', 'mg-tabs');
    const T = [['kho', 'Nhập hàng'], ['up', 'Nâng cấp · ' + Qn().upCount + '/' + Qn().upMax]];
    if (QL().built || QL().building) T.push(['lau', 'Lầu' + (QL().built ? ' · ' + QL().count + (QL().asks.length ? ' · ' + QL().asks.length + ' hỏi' : '') : '')]);
    else if (tab === 'lau') tab = 'kho';
    for (const [id, name] of T) {
      tabs.appendChild(btn('mg-tab' + (tab === id ? ' on' : ''), name, () => { if (tab === id) return; DTC.Sound.play('click'); tab = id; note = null; focus = null; render(); $('quan-card').scrollTop = 0; }));
    }
    card.appendChild(tabs);
    if (tab === 'up') renderUp(card); else if (tab === 'lau') renderLau(card); else renderKho(card);
    if (note) card.appendChild(el('p', 'ks-note ' + (note.kind || ''), note.text));
    const foot = el('div', 'me-foot sh-foot');
    foot.appendChild(btn('big-btn small', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
    card.scrollTop = keep;
  }
  // Ghi sổ tới ngày lương (Bước 3A, data/quan.js tab)
  const RULES = [
    ['all', 'Cho ghi hết', 'Không mất khách cuối tháng, mà ngày lương có người quỵt, có người nghỉ việc biến mất.'],
    ['quen', 'Chỉ khách quen', 'Khách quen ít quỵt. Khách lạ xin thì một nửa ráng trả tiền mặt, nửa bỏ đi.'],
    ['khong', 'Không ghi sổ', 'Không lo quỵt, mà cuối tháng nhiều khách bỏ đi.'],
  ];
  function tabBox() {
    const T = Qn().data.tab, t = Qn().tab, ask = Qn().tabAsk(), rule = Qn().tabRule;
    const box = el('div', 'hd-perk q-tab');
    box.appendChild(el('span', null, 'Ghi sổ tới ngày lương (ngày ' + T.payday + '). ' + (ask ? 'Hôm nay khoảng ' + Math.round(ask * 100) + '% khách xin ghi sổ. ' : 'Từ ngày ' + T.from + ' tới ngày ' + (T.payday - 1) + ' tháng sau công nhân hết tiền, hay xin ghi sổ. ')
      + (t.n ? 'Sổ đang nợ ' + k(Qn().tabTotal) + ' (' + t.n + ' phần, khách quen ' + k(t.quen) + ')' + (Qn().cutNow ? '. Xưởng vừa cắt giảm người, ngày lương khó thu.' : '.') : 'Sổ trống.')
      + (Qn().tabMood > 1 ? ' Vừa xoá sổ cho công nhân: quán đông hơn.' : Qn().tabMood < 1 ? ' Vừa đòi nợ gắt: tháng này quán vắng.' : '')));
    const row = el('div', 'q-rules');
    for (const [id, name] of RULES) row.appendChild(btn('pill btn' + (rule === id ? ' on' : ''), name, () => { if (rule === id) return; DTC.Sound.play('click'); Qn().setTabRule(id); }));
    box.appendChild(row);
    box.appendChild(el('span', 'q-rule-note', RULES.find(r => r[0] === rule)[2] + (DTC.QuanStaff.get('q-thu') ? ' Thu ngân làm theo luật này.' : '')));
    return box;
  }
  // Gắn với người thuê dãy KCN (Bước 3B, data/quan.js plan / view)
  function planBox() {
    const Q = Qn().data, P = Q.plan, pl = Qn().plan, box = el('div', 'hd-perk q-tab');
    const names = {};
    for (const t of Qn().kcnTenants()) names[t.id] = t.call;
    const L = Object.entries(pl.list).filter(([id]) => names[id]);
    const per = Math.round(Qn().price * P.price / 1000) * 1000;
    let text = 'Bao cơm tháng cho người thuê dãy KCN: ' + k(per) + ' một bữa trưa (rẻ ' + Math.round((1 - P.price) * 100) + '%), thu chung tiền phòng cuối tháng. Người bao cơm vui hơn; quán đóng giờ trưa (' + Math.floor(P.lunch) + 'h' + (P.lunch % 1 ? String(Math.round(P.lunch % 1 * 60)).padStart(2, '0') : '') + ') thì họ nhịn, hụt nhiều bữa là buồn. ';
    if (!pl.on) text += 'Đang tắt.';
    else if (!L.length) text += 'Đang bật, chưa ai đăng ký (đầu tháng hỏi lại).';
    else text += L.length + ' người: ' + L.map(([id, x]) => capf(names[id]) + (x.miss ? ' (hụt ' + x.miss + ')' : '')).join(', ') + '. Tháng này ' + k(pl.owed || 0) + '.';
    box.appendChild(el('span', null, text));
    const row = el('div', 'q-rules');
    row.appendChild(btn('pill btn' + (pl.on ? ' on' : ''), pl.on ? 'Đang nhận bao cơm' : 'Nhận bao cơm tháng', () => { DTC.Sound.play('click'); if (!pl.on) Qn().setPlan(true); }));
    if (pl.on) row.appendChild(btn('pill btn', 'Thôi nhận', () => { DTC.Sound.play('click'); Qn().setPlan(false); }));
    box.appendChild(row);
    const vm = Qn().viewMul, avg = Math.round(Qn().avgDay);
    box.appendChild(el('span', 'q-rule-note', 'Quán đông thì dãy đông: tuần qua bán trung bình ' + avg + ' phần một ngày' + (DTC.Props.cur === Q.prop ? (vm > 1.005 ? ', người hỏi thuê dãy KCN thêm ' + Math.round((vm - 1) * 100) + '%' : '') : '') + ' (bán đủ ' + Q.viewFull + ' phần một ngày thì thêm tới ' + Math.round(Q.view * 100) + '%).'));
    return box;
  }
  // Chuyện đang ảnh hưởng quán (tình huống Bước 4A, state.quan.mods): tên, khách ±%, còn mấy ngày
  function modsText() {
    const N = Qn().data.sits.names, d = DTC.state.time.m * 30 + DTC.state.time.day;
    const L = Qn().mods.map(x => {
      const nm = N[x.id] ? N[x.id][x.shut ? 2 : (x.rate || 1) >= 1 ? 0 : 1] || N[x.id][0] : x.id;
      const eff = x.shut ? 'đóng cửa' : [x.rate && Math.abs(x.rate - 1) > 0.001 ? 'khách ' + (x.rate > 1 ? '+' : '−') + Math.round(Math.abs(x.rate - 1) * 100) + '%' : '', x.price ? 'giá +' + k(x.price) : '', x.meat ? 'thịt nhập ×' + String(x.meat).replace('.', ',') : '', x.crew ? 'có người phụ tạm' : ''].filter(Boolean).join(', ');
      const left = x.until - d + 1;
      return nm + ' (' + [eff, left < 300 ? 'còn ' + left + ' ngày' : 'tới khi sửa xong'].filter(Boolean).join('; ') + ')';
    });
    return L.length ? 'Đang có chuyện: ' + L.join(' · ') : '';
  }
  // Hạng quán (Bước 5A): sao, tên, lên hạng kế cần gì
  function rankBox() {
    const r = Qn().rank, R = Qn().data.rank, nx = R[r], up = Qn().upCount, n = DTC.state.quan.total.n;
    const box = el('div', 'hd-perk on q-rank');
    box.appendChild(el('b', null, 'Hạng ' + r + ' ' + '★'.repeat(r) + '☆'.repeat(R.length - r) + ' · ' + R[r - 1].name));
    box.appendChild(el('span', null, nx ? ' · Lên hạng ' + (r + 1) + ' (' + nx.name + '): nâng đủ ' + nx.up + ' cấp (đang ' + up + ')' + (n < nx.n ? ', bán đủ ' + nx.n + ' phần (đang ' + n + ')' : '') + '. ' + rankOpens(r + 1) : ' · Hạng cao nhất rồi.'));
    return box;
  }
  function rankOpens(r) {
    const it = Qn().ups.filter(x => x.levels.some(l => l.rank === r)).map(x => x.levels.find(l => l.rank === r).name.toLowerCase());
    const more = { 3: 'sửa lầu trên thành chỗ ở ghép cho công nhân', 4: 'xưởng tới hỏi ký hợp đồng suất ăn', 5: 'thêm một xưởng nữa hỏi ký' }[r];
    const L = it.concat(more ? [more] : []);
    return L.length ? 'Mở: ' + L.join(', ') + '.' : '';
  }
  // Hợp đồng suất ăn với xưởng (Bước 5B)
  function dealsBox() {
    const Q = Qn(), D = Q.data.deal, m = DTC.state.time.m, L = Q.deals;
    if (!L.length) {
      if (Q.rank < D.rank) return null;
      const box = el('div', 'hd-perk');
      box.textContent = 'Hợp đồng suất ăn: chưa ký xưởng nào. Quán hạng ' + D.rank + ' trở lên thì đầu tháng (từ ngày ' + D.day + ') quản đốc xưởng ghé hỏi, mình phải đứng ở khu công nghiệp.';
      return box;
    }
    const box = el('div', 'hd-perk on q-deals');
    box.appendChild(el('b', null, '🏭 Hợp đồng suất ăn'));
    for (const d of L) {
      const f = Q.firm(d.firm), left = d.until - m + 1;
      box.appendChild(el('div', null, f.name + ': ' + d.n + ' suất mỗi ngày, ' + D.at + ' giờ giao, ' + k(d.price) + ' một suất · còn ' + left + ' tháng · tháng này giao ' + d.got + ' phần, xưởng nợ ' + k(d.owed) + ' (trả cuối tháng)' + (d.miss && d.missM === m ? ' · đã giao thiếu ' + d.miss + '/' + D.missMax + ' lần' : '') + '.'));
    }
    box.appendChild(el('div', 'rp-note', 'Tới giờ giao mà bếp không có người (mình không đứng quán, chưa có Phụ bếp) hoặc hết đồ là giao thiếu. Thiếu ' + D.missMax + ' lần trong một tháng thì xưởng cắt hợp đồng.'));
    return box;
  }
  // Chị Lụa (Bước 4B): đường đã chọn, tác dụng
  function luaText() {
    const L = Qn().lua, X = Qn().data.sits.lua, pc = v => Math.round(Math.abs(v - 1) * 100) + '%';
    if (!L) return '';
    if (L.path === 'comp') return Qn().luaStall() ? 'Cạnh tranh với quán cơm chị Lụa ngoài cổng: khách bị giành ' + pc(X.compMul) + '. Dãy vẫn thu mặt bằng quán chị. Chị giận dần mỗi tháng' + (Qn().luaFree ? ', giờ rủ hùn vẫn còn kịp.' : ', giờ rủ hùn chị không chịu nữa.') : '';
    if (!Qn().luaWorking) return '';
    if (L.path === 'bep') return 'Chị Lụa đứng bếp (Phụ bếp bậc Giỏi, lương ' + k(DTC.QuanStaff.get('q-muc').wage) + '): khách quen của chị theo qua, khách +' + pc(X.bepMul) + '.';
    return 'Hùn với chị Lụa: chị nấu không lương, khách hai quán gộp lại +' + pc(X.hunMul) + '. Cuối tháng chia chị ' + Math.round(X.share * 100) + '% lời (lỗ thì chị góp bù), tính sau khi trả lương, không tính tiền nâng cấp. Tháng này tới giờ: ' + (DTC.state.quan.mon && DTC.state.quan.mon.net < 0 ? 'lỗ ' + k(-DTC.state.quan.mon.net) : 'lời ' + k((DTC.state.quan.mon && DTC.state.quan.mon.net) || 0)) + (L.last ? ' · tháng trước ' + (L.last.share > 0 ? 'chia chị ' + k(L.last.share) : 'chị góp bù ' + k(-L.last.share)) : '') + '.';
  }
  function renderKho(card) {
    const p = DTC.state.quan, Q = Qn().data, ST = Q.stock;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    const opened = Qn().open();
    st.appendChild(el('b', opened && (inside() || Qn().crewOk) ? 'good' : '', opened ? (inside() ? '● Đang bán' : Qn().crewOk ? '● Người làm đang bán giùm' : '● Đóng cửa (mình không đứng quán)') : Qn().shut ? '● Quán đang nghỉ' : '● Ngoài giờ (mở ' + hours(Q.open) + ')'));
    st.appendChild(el('span', null, 'Giá ' + k(Qn().price) + ' một phần'));
    top.appendChild(st);
    const mods = modsText();
    if (mods) top.appendChild(el('div', 'hd-perk', mods));
    const lua = luaText();
    if (lua) top.appendChild(el('div', 'hd-perk' + (Qn().lua.path === 'comp' ? ' sv-warn' : ' on'), lua));
    const deals = dealsBox();
    if (deals) top.appendChild(deals);
    const d = p.day;
    top.appendChild(el('div', 'rp-note', 'Hôm nay: ' + d.n + ' phần' + (d.away ? ' (người làm bán giùm ' + d.away + ')' : '') + ' · thu ' + k(d.rev) + ' · nhập ' + k(d.cost) + (d.lost ? ' · ' + d.lost + ' khách bỏ đi' + (d.het ? ' (' + d.het + ' vì hết món)' : '') : '') + (d.spoil ? ' · hư ' + d.spoil + ' phần' : '') + (d.shut >= 1 ? ' · ~' + Math.floor(d.shut) + ' khách gặp cửa đóng' : '') + (d.tab ? ' · ghi sổ ' + d.tab + ' phần' : '') + (d.so ? ' · ' + d.so + ' khách không được ghi sổ nên bỏ đi' : '') + (d.plan ? ' · bao cơm ' + d.plan + ' phần' : '') + (d.cart ? ' · xe giao ' + d.cart + ' phần vô xưởng' : d.cartNo ? ' · xe giao nằm nhà (không có người dọn rửa đẩy)' : '') + (d.deal ? ' · giao hợp đồng xưởng ' + d.deal + ' suất' : '')));
    top.appendChild(el('div', 'rp-note', 'Khoảng ' + Math.round(Qn().perDay) + ' khách mỗi ngày nếu đứng bán cả ngày (trưa 11h – 12h30 đông nhất). Bếp nấu tối đa ' + Qn().cookCap + ' phần một ngày' + (d.cooked ? ' (hôm nay đã nấu ' + d.cooked + ')' : '') + '. Người thuê dãy KCN càng đông, quán càng khang trang thì khách càng nhiều.'));
    const low = Qn().low;
    const A = Q.away, miss = Qn().crewMissing, muc = DTC.QuanStaff.get('q-muc');
    if (!miss.length) {
      const am = Qn().awayMonth, net = am.gain - am.wages;
      top.appendChild(el('div', 'hd-perk on', 'Đủ người: mình đi vắng thì người làm bán giùm, khách bằng khoảng ' + Math.round(Qn().awayMul * 100) + '% lúc mình đứng quán' + (DTC.QuanStaff.has('q-don') || Qn().fx.autoClean ? '' : ' (chưa có người dọn nên bàn dơ, rác nằm lại)') + '.'));
      top.appendChild(el('div', 'hd-perk' + (net < 0 ? ' sv-warn' : ''), 'Để người làm bán cả tháng' + (DTC.QuanStaff.crewShare < 1 ? ' (ngày người làm nghỉ tuần thì quán đóng)' : '') + ': khoảng ' + am.n + ' phần, lời ' + k(am.gain) + ' trừ lương ' + k(am.wages) + ' = ' + (net < 0 ? 'lỗ ' + k(-net) + '. Nâng quán cho đông khách hơn, hoặc tự đứng bán.' : 'còn ' + k(net) + '.')));
    }
    else top.appendChild(el('div', 'hd-perk', 'Mình đi vắng là quán đóng cửa. Muốn người làm bán giùm (khách ~' + Math.round(A.mul * 100) + '%) cần thêm: ' + miss.join(', ') + '.'));
    if (muc) {
      const ao = el('div', 'hd-perk' + (Qn().autoOrder ? ' on' : ''));
      ao.appendChild(el('span', null, Qn().autoOrder ? capf(muc.call) + ' (phụ bếp) tự đặt hàng mỗi tối ' + A.orderAt + ' giờ cho ngày mai, chừa lại ' + k(A.reserve) + (muc.tier === 0 ? '. Còn Tập sự nên hay đặt dư, dễ hư.' : '.') + (p.autoPoor === dayNo() ? ' Tối nay không đủ tiền nên chưa đặt.' : '') : 'Phụ bếp không tự đặt hàng, mình tự nhập.'));
      ao.appendChild(btn('pill btn', Qn().autoOrder ? 'Tắt' : 'Bật', () => { DTC.Sound.play('click'); Qn().setAutoOrder(!Qn().autoOrder); }));
      top.appendChild(ao);
    }
    top.appendChild(tabBox());
    top.appendChild(planBox());
    if (Qn().trash.length) top.appendChild(el('div', 'hd-perk sv-warn', 'Sàn có ' + Qn().trash.length + ' miếng rác: khách chê, bớt ' + Math.round(Qn().trashLoss * 100) + '% khách. Bấm rác (hoặc nút Nhặt rác) để đi nhặt; nâng Thùng rác thì khách ít xả rác.'));
    if (Qn().hotShare > 0) top.appendChild(el('div', 'hd-perk sv-warn', 'Trời nóng: ' + Math.round(Qn().hotShare * 100) + '% ghế không có quạt, khách chê, bớt ' + Math.round(Qn().hotShare * Q.layout.hotLoss * 100) + '% khách. Dời quạt bằng nút Bố trí, hoặc nâng Quạt.'));
    if (!Qn().cookLeft) top.appendChild(el('div', 'hd-perk sv-warn', 'Hôm nay nấu hết ' + Qn().cookCap + ' phần rồi. Nâng bếp, nồi cơm để nấu được nhiều hơn.'));
    else if (!Qn().canServe) top.appendChild(el('div', 'hd-perk sv-warn', 'Hết gạo hoặc hết món mặn: khách tới nhìn tủ trống rồi đi.'));
    else if (low.length) top.appendChild(el('div', 'hd-perk sv-warn', 'Sắp hết: ' + low.map(id => Qn().item(id).name.toLowerCase()).join(', ') + '.'));
    if (p.order) top.appendChild(el('div', 'hd-perk on', 'Chợ đầu mối giao sáng mai ' + ST.deliverAt + ' giờ: ' + Object.entries(p.order.items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + '.'));
    card.appendChild(top);

    card.appendChild(el('div', 'tcard-h', 'Nguyên liệu'));
    card.appendChild(el('p', 'rp-note', 'Mỗi phần cơm: gạo + một món mặn (thịt, cá hoặc trứng) + rau. Khách thích món nào thì lấy món đó, hết thì đổi món; cuối tháng công nhân hết tiền, chọn trứng nhiều. Thiếu rau vẫn bán được mà khách chê.'));
    const list = el('div', 'sh-items');
    for (const id of Qn().items) {
      const x = Qn().item(id), have = Qn().have(id), pend = Qn().pending(id), room = Qn().room(id), mx = Qn().max(id), life = Qn().life(id);
      const maxPk = Math.floor(room / x.n), n = Math.min(cart[id] || 0, maxPk);
      cart[id] = n;
      const row = el('div', 'sh-item');
      row.appendChild(DTC.ShopArt.html(x.art));
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, x.name + (x.dish ? ' · ' + x.dish.toLowerCase() : '')));
      const bar = el('div', 'sh-bar' + (have <= 0 ? ' empty' : have < 5 ? ' low' : ''));
      const fill = el('span'); fill.style.width = Math.round(100 * have / mx) + '%'; bar.appendChild(fill);
      if (pend) { const pe = el('span', 'pend'); pe.style.left = Math.round(100 * have / mx) + '%'; pe.style.width = Math.round(100 * pend / mx) + '%'; bar.appendChild(pe); }
      info.appendChild(bar);
      const stale = have - Qn().fresh(id);
      info.appendChild(el('div', 'sh-sub', 'Còn ' + have + '/' + mx + ' phần' + (pend ? ' (+' + pend + ' sáng mai)' : '') + ' · ' + x.pack + ' = ' + x.n + ' phần, ' + k(Qn().itemPrice(id)) + (Qn().itemPrice(id) > x.price ? ' (lên giá)' : '')));
      info.appendChild(el('div', 'sh-sub' + (stale ? ' warn' : ''), life ? 'Để được ' + life + ' ngày' + (stale ? ' · ' + stale + ' phần mai hư' : '') : 'Không hư'));
      row.appendChild(info);
      const step = el('div', 'sh-step');
      const minus = btn('pill btn', '−', () => { cart[id] = Math.max(0, n - 1); DTC.Sound.play('click'); render(); });
      const plus = btn('pill btn', '+' + (/^\d/.test(x.step) ? '' : '1 ') + x.step, () => { cart[id] = Math.min(maxPk, n + 1); DTC.Sound.play('click'); render(); });
      minus.disabled = n <= 0; plus.disabled = n >= maxPk;
      step.appendChild(minus);
      step.appendChild(el('b', null, String(n)));
      step.appendChild(plus);
      row.appendChild(step);
      list.appendChild(row);
    }
    card.appendChild(list);
    const cost = Qn().cost(cart), rushCost = Qn().cost(cart, true), money = DTC.state.money;
    const acts = el('div', 'tcard-actions sh-acts');
    acts.appendChild(btn('big-btn small alt', 'Đủ cho ngày mai', () => {
      cart = Qn().suggest(); DTC.Sound.play('click');
      note = Object.keys(cart).length ? null : { text: 'Kho còn đủ cho ngày mai rồi.' };
      render();
    }));
    if (cost) acts.appendChild(btn('big-btn small alt', 'Bỏ chọn', () => { cart = {}; DTC.Sound.play('click'); render(); }));
    const order = btn('big-btn small mg-btn green', cost ? 'Đặt giao sáng mai · ' + k(cost) : 'Chọn món để nhập', () => {
      if (Qn().order(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Đã đặt. Sáng mai ' + ST.deliverAt + ' giờ chợ đầu mối giao tới quán.', kind: 'good' }; render(); }
    });
    order.disabled = !cost || money < cost;
    acts.appendChild(order);
    if (cost) {
      const rush = btn('big-btn small mg-btn', 'Chạy chợ mua liền · ' + k(rushCost), () => {
        if (Qn().rush(cart)) { DTC.Sound.play('buy'); cart = {}; note = { text: 'Chạy ra chợ gần mua về liền, đắt hơn ' + Math.round((ST.rushMul - 1) * 100) + '%.', kind: 'good' }; render(); }
      });
      rush.disabled = money < rushCost;
      acts.appendChild(rush);
    }
    card.appendChild(acts);
    if (cost && money < cost) card.appendChild(el('p', 'ks-note bad', 'Đang có ' + k(money) + ', không đủ ' + k(cost) + '.'));
    card.appendChild(el('p', 'rp-note', 'Thịt, cá, rau để được ' + Qn().life('thit') + ' ngày, trứng ' + Qn().life('trung') + ' ngày, gạo không hư (tủ đông tốt thì để lâu hơn). Sau này có người làm thì họ tự nhập giùm.'));
  }

  // ----- Tab Nâng cấp: từng món, nhiều cấp -----
  // Tác dụng cấp kế so với cấp đang có (chỉ ghi phần đổi)
  function fxText(it, n) {
    const a = (it.levels[n] || {}).fx || {}, b = (it.levels[n + 1] || {}).fx || {}, out = [];
    const d = key => (b[key] || 0) - (a[key] || 0);
    if (d('fame') > 0) out.push('+' + d('fame') + '% khách');
    if (b.tables && b.tables !== a.tables) out.push(b.tables + ' bàn');
    if (b.scoop && b.scoop !== a.scoop) out.push('bấm một lần múc ' + b.scoop + ' phần');
    if (d('cook') > 0) out.push('nấu thêm ' + d('cook') + ' phần/ngày');
    if (d('patience') > 0) out.push('khách chịu chờ múc thêm ' + d('patience') + ' giây');
    if (d('payWait') > 0) out.push('chịu chờ trả tiền thêm ' + d('payWait') + ' giây');
    if (b.autoPay && b.autoPay !== a.autoPay) out.push(a.autoPay ? 'khách quét mã nhanh hơn' : 'khách tự quét mã trả tiền');
    if (b.autoClean && b.autoClean !== a.autoClean) out.push('bàn dơ tự dọn sau ' + String(b.autoClean).replace('.', ',') + ' giây');
    if (b.store && b.store !== a.store) out.push('kho chứa ×' + String(b.store).replace('.', ','));
    if (d('life') > 0) out.push('thịt cá rau để thêm ' + d('life') + ' ngày');
    if (b.fans && b.fans !== a.fans) out.push(b.fans + ' quạt đứng');
    if (b.fanR && b.fanR !== a.fanR) out.push('quạt mát xa hơn');
    if (b.cold && !a.cold) out.push('mát cả quán, cất quạt đứng');
    if (b.litter && b.litter !== a.litter) out.push('khách xả rác còn ' + Math.round(b.litter * 100) + '%');
    if (d('deliver') > 0) out.push('giao khoảng ' + b.deliver + ' phần vô xưởng mỗi trưa');
    if (b.openFrom && !a.openFrom) out.push('mở bán từ ' + b.openFrom + 'h sáng');
    if (b.openTo && !a.openTo) out.push('bán tới ' + b.openTo + 'h đêm');
    return out.join(' · ');
  }
  function dots(n, max) {
    const w = el('span', 'qu-dots');
    for (let i = 1; i <= max; i++) w.appendChild(el('i', i <= n ? 'on' : ''));
    return w;
  }
  // ----- Lầu ở ghép (js/systems/quan-lau.js) -----
  function lauBuildBox() {
    const L = QL(), D = L.data, c = L.canBuild(), box = el('div', 'build-box sh-top');
    box.appendChild(el('h3', null, 'Lầu ở ghép'));
    const list = el('div', 'sh-items qu-list'), r = el('div', 'sh-item qu-item');
    const pc = el('div', 'qu-pic'), src = DTC.QuanLauArt.preview(); pc.appendChild(DTC.UI.pixelImage(src, Math.min(0.75, 26 / src.width, 20 / src.height))); r.appendChild(pc);
    const info = el('div', 'sh-info');
    info.appendChild(el('b', null, 'Sửa lầu trên thành chỗ ở ghép'));
    info.appendChild(el('div', 'sh-sub', 'Lầu trên quán bỏ trống. Kê ' + D.up[0].levels[0].fx.bunks + ' giường tầng (' + D.up[0].levels[0].fx.bunks * 2 + ' giường) cho công nhân thuê theo giường, ' + k(D.bedPrice) + ' một tháng. Người ở ăn cơm dưới quán, quán đông thêm.'));
    info.appendChild(el('div', 'sh-sub qu-next', L.building ? 'Thợ đang sửa, còn ' + L.daysLeft + ' ngày nữa xong. Quán vẫn bán bình thường.' : 'Làm ' + D.days + ' ngày, quán vẫn bán.'));
    if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Quán lên hạng ' + D.rank + ' (' + Qn().rankInfo(D.rank).name + ') mới sửa được.'));
    r.appendChild(info);
    if (L.building) r.appendChild(el('span', 'qu-max', 'Đang sửa'));
    else {
      const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), (c.why === 'rank' ? '🔒 ' : 'Sửa · ') + k(D.price), () => {
        if (!L.build()) return;
        DTC.Sound.play('buy');
        note = { text: 'Thợ bắt đầu sửa lầu trên, ' + D.days + ' ngày nữa xong. Quán vẫn bán bình thường.', kind: 'good' };
        render();
      });
      b.disabled = !c.ok;
      if (c.why === 'money') b.title = 'Đang có ' + k(DTC.state.money) + ', thiếu ' + k(D.price - DTC.state.money);
      r.appendChild(b);
    }
    list.appendChild(r);
    box.appendChild(list);
    return box;
  }
  function lauPic(look) { const p = el('div', 'qu-pic lau-pic'); p.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(look, 'binh'), 0.5)); return p; }
  function renderLau(card) {
    const L = QL(), D = L.data;
    const top = el('div', 'build-box sh-top');
    if (L.building) {
      top.appendChild(el('div', 'rp-note', 'Thợ đang sửa lầu, còn ' + L.daysLeft + ' ngày nữa xong. Xong thì người hỏi ở sẽ tới trước cửa quán.'));
      card.appendChild(top);
      return;
    }
    const st = el('div', 'sh-status');
    st.appendChild(el('b', 'good', 'Giường có người: ' + (L.beds - L.emptyBeds) + '/' + L.beds));
    st.appendChild(el('span', null, L.count + ' người · tiền giường ~' + k(L.monthRent) + '/tháng'));
    top.appendChild(st);
    top.appendChild(el('div', 'rp-note', 'Giường riêng ' + k(L.bedPrice) + '/tháng, chia ca ' + k(L.splitPrice) + ' mỗi người. Thu chung cuối tháng (vào ở giữa tháng thì tính theo ngày). Người ở lầu ăn cơm dưới quán: quán đông thêm ' + Math.round((L.eatMul - 1) * 100) + '%. Bấm Lên lầu ở thanh dưới (hay cửa cầu thang trong quán) để xem.' + (L.monthlyCost ? ' Điện nước, mạng của đồ trên lầu: ' + k(L.monthlyCost) + '/tháng, trừ cuối tháng.' : '')));
    // Luật chia ca
    const sp = el('div', 'hd-perk q-tab');
    sp.appendChild(el('span', null, 'Giường chia ca: một giường cho hai người lệch ca (một ca ngày, một ca đêm), người này đi làm thì người kia về ngủ. Mình thu được hai phần tiền, mà ngủ chung giường thì người ở kém vui (−' + Math.abs(D.happy.split) + ' mỗi tháng).'));
    const row = el('div', 'q-rules');
    for (const [v, name] of [[true, 'Cho chia ca'], [false, 'Không chia ca']]) row.appendChild(btn('pill btn' + (L.split === v ? ' on' : ''), name, () => { if (L.split === v) return; DTC.Sound.play('click'); L.setSplit(v); }));
    sp.appendChild(row);
    const nShare = L.people.filter(p => L.shares(p)).length;
    sp.appendChild(el('span', 'q-rule-note', (L.split ? 'Hết giường trống thì người chịu chia ca được ghép vào giường người khác ca.' : 'Mỗi người một giường.') + (nShare ? ' Đang có ' + nShare + ' người ở chia ca' + (L.split ? '.' : ' (ở tới khi một người dọn đi).') : '')));
    top.appendChild(sp);
    top.appendChild(lauRules());
    top.appendChild(lauChores());
    card.appendChild(top);
    let focusRow = null;
    // Người hỏi ở
    const asks = L.asks;
    card.appendChild(el('h3', 'lau-h', asks.length ? 'Người hỏi ở (' + asks.length + ')' : 'Người hỏi ở'));
    if (!asks.length) card.appendChild(el('div', 'rp-note', L.hasRoom ? 'Chưa ai hỏi. Còn chỗ thì mấy ngày lại có công nhân tới trước cửa quán hỏi (đứng đợi khoảng một ngày).' : 'Lầu kín giường' + (L.split ? '' : '. Cho chia ca thì ghép thêm được người lệch ca') + '.'));
    const lst = el('div', 'sh-items qu-list');
    for (const p of asks) {
      const r = el('div', 'sh-item qu-item' + (lauFocus === p.id ? ' on' : ''));
      if (lauFocus === p.id) focusRow = r;
      r.appendChild(lauPic(p.look));
      const info = el('div', 'sh-info');
      info.appendChild(el('b', null, capf(p.call) + ', ' + p.age + ' tuổi'));
      info.appendChild(el('div', 'sh-sub', D.shifts[p.shift].name + ' · ' + p.xuong + ' · ' + (p.splitOk ? 'chịu ở chia ca' : 'muốn giường riêng')));
      info.appendChild(el('div', 'sh-sub qu-next', '“' + p.line + '”'));
      const c = L.canTake(p.id);
      if (!c.ok) info.appendChild(el('div', 'sh-sub warn', c.why === 'split' ? (L.split ? 'Chỉ còn chỗ chia ca, ' + p.self + ' không chịu ngủ chung giường.' : 'Hết giường trống. Cho chia ca thì ghép được với người khác ca.') : 'Hết giường.'));
      else info.appendChild(el('div', 'sh-sub', 'Nhận thì vào ' + L.bedName(c.bed).toLowerCase() + (c.split ? ', chia ca với ' + L.onBed(c.bed)[0].call + ' (' + k(L.splitPrice) + '/tháng)' : ' (' + k(L.bedPrice) + '/tháng)') + '.'));
      r.appendChild(info);
      const bs = el('div', 'lau-btns');
      const ok = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), 'Nhận', () => {
        const res = L.take(p.id);
        if (!res.ok) return;
        DTC.Sound.play('buy');
        lauFocus = p.id;
        note = { text: capf(p.call) + ' dọn lên ' + L.bedName(res.bed).toLowerCase() + (res.split ? ', ngủ chia ca' : '') + '.', kind: 'good' };
        render();
      });
      ok.disabled = !c.ok;
      bs.appendChild(ok);
      bs.appendChild(btn('big-btn small mg-btn alt', 'Thôi', () => { DTC.Sound.play('click'); L.reject(p.id); note = { text: 'Mời ' + p.call + ' đi chỗ khác.', kind: '' }; render(); }));
      r.appendChild(bs);
      lst.appendChild(r);
    }
    card.appendChild(lst);
    // Người ở
    card.appendChild(el('h3', 'lau-h', 'Người ở (' + L.count + ')'));
    if (!L.count) card.appendChild(el('div', 'rp-note', 'Chưa ai ở.'));
    const pl = el('div', 'sh-items qu-list');
    for (const p of L.people.slice().sort((a, b) => a.bed - b.bed)) {
      const r = el('div', 'sh-item qu-item' + (lauFocus === p.id ? ' on' : ''));
      if (lauFocus === p.id) focusRow = r;
      r.appendChild(lauPic(p.look));
      const info = el('div', 'sh-info'), m = L.mate(p), w = L.where(p);
      info.appendChild(el('b', null, capf(p.call) + ' · ' + L.bedName(p.bed)));
      info.appendChild(el('div', 'sh-sub', D.shifts[p.shift].name + ' · ' + p.xuong + (p.cty ? ' (công ty trả)' : '') + ' · ' + k(L.rentOf(p)) + '/tháng' + (L.awayHome(p) ? ' · về quê ăn Tết' : '') + (m ? ' · chia ca với ' + m.call : '')));
      info.appendChild(el('div', 'sh-sub qu-next', 'Giờ này: ' + (w === 'work' ? 'đi làm' : w === 'sleep' ? 'đang ngủ' : 'ở lầu') + ' · hài lòng ' + Math.round(p.happy) + (p.happy < D.happy.leave + 10 ? ' (sắp chán, cuối tháng dưới ' + D.happy.leave + ' là dọn đi)' : '')));
      const parts = L.parts(p).map(x => x.text + ' ' + (x.v > 0 ? '+' : '') + x.v).join(' · ');
      info.appendChild(el('div', 'sh-sub', 'Cuối tháng: ' + parts + '.'));
      if (L.isTruong(p)) info.appendChild(el('div', 'sh-sub qu-next', '⭐ Trưởng lầu (trừ ' + k(D.truong.discount) + ' tiền giường): ' + D.truong.careName[L.careK(p)] + '.'));
      r.appendChild(info);
      const ask = evictAsk === p.id, bs = el('div', 'lau-btns');
      r.appendChild(bs);
      bs.appendChild(btn('big-btn small mg-btn alt', L.isTruong(p) ? 'Thôi trưởng lầu' : 'Nhờ làm trưởng lầu', () => {
        DTC.Sound.play('click');
        const was = L.truong, on = !L.isTruong(p);
        L.setTruong(on ? p.id : null);
        note = { text: on ? capf(p.call) + ' nhận làm trưởng lầu' + (was ? ' (thay ' + was.call + ')' : '') + ': mỗi sáng dọn rác, đồ hư thì gọi thợ, mình đi vắng có người hỏi ở thì nhận giùm. Trừ ' + k(D.truong.discount) + ' tiền giường mỗi tháng.' : capf(p.call) + ' thôi làm trưởng lầu.', kind: on ? 'good' : '' };
        render();
      }));
      bs.appendChild(btn('big-btn small mg-btn' + (ask ? ' warn' : ' alt'), ask ? 'Chắc chưa?' : 'Mời dọn đi', () => {
        DTC.Sound.play('click');
        if (!ask) { evictAsk = p.id; evictT = Date.now(); render(); return; }
        if (Date.now() - evictT < 400) return;
        evictAsk = null;
        const sum = L.evict(p.id);
        note = { text: capf(p.call) + ' dọn khỏi lầu' + (sum ? ', trả tiền giường mấy ngày ở: ' + k(sum) : '') + '.', kind: '' };
        render();
      }));
      pl.appendChild(r);
    }
    card.appendChild(pl);
    // Nâng cấp lầu (js/systems/quan-lau.js L.up), bố trí giường tầng
    card.appendChild(el('h3', 'lau-h', 'Nâng cấp lầu (' + L.upCount + '/' + L.upMax + ')'));
    card.appendChild(el('div', 'rp-note', 'Đồ tốt thì người ở vui, ở lâu; có món tăng giá giường. Lên lầu rồi bấm Bố trí ở thanh dưới để dời giường tầng' + (L.lv('mat') ? '' : ', quạt đứng') + ': giường dưới cửa sổ, sát nhà tắm, đầu cầu thang, giữa phòng mỗi chỗ một khác. Bấm một món trên lầu cũng mở ra đây.'));
    const ul = el('div', 'sh-items qu-list'), money = DTC.state.money;
    for (const it of L.ups) {
      const n = L.lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = L.canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (lauUp === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (lauUp === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.QuanLauArt.upPreview(it.id, next ? n + 1 : n);
      pic.appendChild(DTC.UI.pixelImage(src, Math.min(0.75, 26 / src.width, 20 / src.height)));
      row.appendChild(pic);
      const info = el('div', 'sh-info'), nm = el('b', null, it.name + ' ');
      nm.appendChild(dots(n, max));
      info.appendChild(nm);
      info.appendChild(el('div', 'sh-sub', 'Đang có: ' + cur.name + '.'));
      if (next) {
        const t = lauFx(it, n);
        info.appendChild(el('div', 'sh-sub qu-next', 'Lên: ' + next.name + (t ? ' (' + t + ')' : '') + '.'));
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Quán lên hạng ' + c.rank + ' (' + Qn().rankInfo(c.rank).name + ') mới mở.'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), (c.why === 'rank' ? '🔒 ' : 'Nâng · ') + k(next.price), () => {
          if (!L.upgrade(it.id)) return;
          DTC.Sound.play('buy');
          lauUp = it.id; lauFocus = null;
          const t = lauFx(it, n);
          note = { text: it.name + ': ' + next.name.toLowerCase() + '.' + (t ? ' ' + t.charAt(0).toUpperCase() + t.slice(1) + '.' : ''), kind: 'good' };
          render();
        });
        b.disabled = !c.ok;
        b.title = c.why === 'money' ? 'Đang có ' + k(money) + ', thiếu ' + k(next.price - money) : '';
        row.appendChild(b);
      } else row.appendChild(el('span', 'qu-max', 'Tối đa'));
      ul.appendChild(row);
    }
    card.appendChild(ul);
    if (focusRow && scrollTo) { const fr = focusRow; scrollTo = false; requestAnimationFrame(() => fr.scrollIntoView({ block: 'center' })); }
  }
  // Nâng món it từ cấp n lên n + 1 được gì (chữ ngắn)
  function lauFx(it, n) {
    const a = it.levels[n].fx || {}, b = it.levels[n + 1].fx || {}, d = key => (b[key] || 0) - (a[key] || 0), out = [];
    if (it.id === 'mat' && b.cool === 1) out.push('tháng nóng giường nào cũng có quạt');
    if (it.id === 'mat' && b.cool === 2) out.push('tháng nóng mát hết, giường trên hết hầm');
    if (d('happy')) out.push('người ở vui +' + d('happy') + ' mỗi tháng');
    if (d('price')) out.push('giường +' + k(d('price')) + '/tháng');
    if (d('ask')) out.push('người hỏi ở nhiều hơn');
    if (d('split')) out.push('ngủ chia ca bớt ngại');
    if (d('winOk')) out.push('dưới cửa sổ ngủ ngày hết chói');
    if (d('quietOk')) out.push('giữa phòng, đầu cầu thang ngủ yên');
    if (d('wcOk')) out.push('sát nhà tắm hết mùi');
    if (d('lock')) out.push('mỗi người một ngăn khoá');
    const m = (it.levels[n + 1].monthly || 0) - (it.levels[n].monthly || 0);
    if (m) out.push('điện nước +' + k(m) + '/tháng');
    return out.join(', ');
  }
  // Luật lầu (data/quan.js com.lau.rules)
  function lauRules() {
    const L = QL(), R = L.data.rules, box = el('div', 'hd-perk q-tab');
    box.appendChild(el('b', null, 'Luật lầu'));
    for (const key of Object.keys(R)) {
      const r = R[key], cur = L.rule(key), row = el('div', 'q-rules');
      row.appendChild(el('span', 'q-rule-name', r.name));
      for (const [id, o] of Object.entries(r.opts)) row.appendChild(btn('pill btn' + (cur === id ? ' on' : ''), o.name, () => { if (cur === id) return; DTC.Sound.play('click'); L.setRule(key, id); }));
      box.appendChild(row);
      const o = r.opts[cur], bits = [];
      if (o.happy) bits.push('người ở ' + (o.happy > 0 ? '+' : '') + o.happy + ' mỗi tháng');
      if (o.ask) bits.push('người hỏi ở ' + (o.ask > 0 ? 'nhiều' : 'ít') + ' hơn');
      box.appendChild(el('span', 'q-rule-note', o.note + (bits.length ? ' (' + bits.join(', ') + ')' : '')));
    }
    return box;
  }
  // Việc trên lầu: rác, đồ hư, trưởng lầu
  function lauChores() {
    const L = QL(), D = L.data, C = D.chores, box = el('div', 'hd-perk q-tab'), n = L.rac.length, m = L.st.mon;
    box.appendChild(el('b', null, 'Việc trên lầu'));
    const avg = m.days ? Math.round(m.mess / m.days * 10) / 10 : 0;
    box.appendChild(el('span', 'q-rule-note', (n ? 'Đang có ' + n + ' rác trên sàn.' : 'Sàn sạch.') + (m.days ? ' Tháng này trung bình ' + String(avg).replace('.', ',') + ' rác mỗi sáng' + (avg >= C.mess[C.mess.length - 1][0] ? ': người ở bắt đầu chê bừa.' : '.') : '')));
    for (const kk of L.broken) box.appendChild(el('span', 'q-rule-note warn', '🔧 ' + C.fix[kk].name + ' ' + L.brokenDays(kk) + ' ngày rồi (sửa ' + k(L.fixCost(kk)) + ').'));
    const row = el('div', 'q-rules');
    if (n && inside()) row.appendChild(btn('pill btn', 'Dọn hết rác', () => { DTC.Sound.play('click'); L.pickAll(); note = { text: 'Dọn sạch lầu.', kind: 'good' }; render(); }));
    if (L.broken.length) row.appendChild(btn('pill btn', 'Gọi thợ sửa hết · ' + k(L.fixAllCost), () => {
      const c = L.fixAll();
      if (!c) { DTC.Sound.play('angry'); note = { text: 'Không đủ tiền sửa.', kind: 'bad' }; render(); return; }
      DTC.Sound.play('buy'); note = { text: 'Thợ sửa xong, hết ' + k(c) + '.', kind: 'good' }; render();
    }));
    if (row.childNodes.length) box.appendChild(row);
    const z = L.st.sits || {}, mo = DTC.state.time.m, day = DTC.state.time.m * 30 + DTC.state.time.day;   // Bước 4: dấu vết tình huống
    if (z.cty) box.appendChild(el('span', 'q-rule-note', '🏭 ' + z.cty.firm + ' thuê ' + (z.cty.all ? 'nguyên lầu' : L.people.filter(p => p.cty).length + ' giường') + ', ' + k(z.cty.price) + ' một giường, còn ' + Math.max(1, z.cty.until - mo) + ' tháng. Người công ty chán quá thì công ty rút người.'));
    if (z.veQue && day < z.veQue.until) box.appendChild(el('span', 'q-rule-note', '🧧 ' + z.veQue.ids.filter(id => L.people.some(p => p.id === id)).length + ' người về quê ăn Tết, ' + (z.veQue.until - day) + ' ngày nữa mới lên' + (z.rentCut && z.rentCut.m === mo ? ' (tháng này thu nửa tiền giường).' : '.')));
    const has = [z.cam && 'camera đầu cầu thang', z.wired && 'dây điện mới, aptomat riêng', z.quiet && 'giờ yên lặng 8h–16h', z.tamTru != null && mo - z.tamTru < 12 && 'giấy tạm trú đủ'].filter(Boolean);
    if (has.length) box.appendChild(el('span', 'q-rule-note', '✅ Đã có: ' + has.join(', ') + '.'));
    const T = L.truong;
    box.appendChild(el('span', 'q-rule-note', T ? '⭐ Trưởng lầu ' + T.call + ' (' + D.truong.careName[L.careK(T)] + '): mỗi sáng dọn rác, đồ hư thì gọi thợ (tiền thợ ×' + String(D.truong.fixMul).replace('.', ',') + '), mình đi vắng có người hỏi ở thì nhận giùm.'
      : 'Mình đứng trên lầu thì bấm rác để dọn, bấm cờ lê đỏ để sửa. Đi vắng nhiều thì nhờ một người ở làm trưởng lầu (bấm nút dưới tên người đó), trừ ' + k(D.truong.discount) + ' tiền giường.'));
    return box;
  }
  let evictT = 0;
  function renderUp(card) {
    const p = DTC.state.quan, fx = Qn().fx, o = Qn().hours, money = DTC.state.money;
    const top = el('div', 'build-box sh-top');
    const st = el('div', 'sh-status');
    st.appendChild(el('b', 'good', 'Khang trang +' + fx.fame + '% khách'));
    st.appendChild(el('span', null, 'Đã bán ' + p.total.n + ' phần'));
    top.appendChild(st);
    top.appendChild(rankBox());
    top.appendChild(el('div', 'rp-note', fx.tables + ' bàn · nấu tối đa ' + fx.cook + ' phần/ngày · mở ' + hours(o) + ' · khách chờ múc ' + (Qn().data.waitQueue + fx.patience) + ' giây' + (fx.scoop > 1 ? ' · bấm một lần múc ' + fx.scoop + ' phần' : '') + (fx.autoPay ? ' · khách tự quét mã' : '') + (fx.autoClean ? ' · bàn tự dọn' : '') + '.'));
    const sc = Qn().seatCool, q = Qn().lv('quat');
    top.appendChild(el('div', 'rp-note', q >= 4 ? 'Máy lạnh: ghế nào cũng mát.' : q === 0 ? 'Chưa có quạt: tháng 4–7 khách chê nóng, quán bớt khách.' : 'Ghế mát ' + sc.cool + '/' + sc.n + '. Bấm Bố trí để dời quạt, bàn cho mát hết (tháng 4–7 ghế nóng khách chê).'));
    top.appendChild(el('div', 'rp-note', 'Bán càng nhiều phần thì mở được món xịn hơn. Bấm một món trong quán (bàn, bếp, tủ cơm, quầy…) cũng mở ra đây.'));
    card.appendChild(top);
    if (!QL().built) card.appendChild(lauBuildBox());
    const list = el('div', 'sh-items qu-list');
    let focusRow = null;
    for (const it of Qn().ups) {
      const n = Qn().lv(it.id), max = it.levels.length - 1, cur = it.levels[n], next = it.levels[n + 1], c = Qn().canUp(it.id);
      const row = el('div', 'sh-item qu-item' + (focus === it.id ? ' on' : '') + (next ? '' : ' max'));
      if (focus === it.id) focusRow = row;
      const pic = el('div', 'qu-pic'), src = DTC.QuanArt.preview(it.id, next && c.ok ? n + 1 : n);
      pic.appendChild(DTC.UI.pixelImage(src, Math.min(0.75, 26 / src.width, 20 / src.height)));
      row.appendChild(pic);
      const info = el('div', 'sh-info');
      const nm = el('b', null, it.name + ' ');
      nm.appendChild(dots(n, max));
      info.appendChild(nm);
      info.appendChild(el('div', 'sh-sub', 'Đang có: ' + cur.name + '.'));
      if (next) {
        info.appendChild(el('div', 'sh-sub qu-next', 'Lên: ' + next.name + (fxText(it, n) ? ' (' + fxText(it, n) + ')' : '') + '.'));
        if (c.why === 'rank') info.appendChild(el('div', 'sh-sub warn', 'Quán lên hạng ' + c.rank + ' (' + Qn().rankInfo(c.rank).name + ') mới mở.'));
        else if (c.why === 'need') info.appendChild(el('div', 'sh-sub warn', 'Bán đủ ' + c.need + ' phần mới mở (còn ' + (c.need - p.total.n) + ').'));
      } else info.appendChild(el('div', 'sh-sub qu-next', 'Đã nâng hết. ' + it.desc));
      row.appendChild(info);
      if (next) {
        const b = btn('big-btn small mg-btn' + (c.ok ? ' green' : ''), c.why === 'need' || c.why === 'rank' ? '🔒 ' + k(next.price) : 'Nâng · ' + k(next.price), () => {
          if (!Qn().upgrade(it.id)) return;
          DTC.Sound.play('buy');
          focus = it.id;
          note = { text: it.name + ': ' + next.name.toLowerCase() + '. ' + (fxText(it, n) ? fxText(it, n).charAt(0).toUpperCase() + fxText(it, n).slice(1) + '.' : ''), kind: 'good' };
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
  let scrollTo = false;
  function open(t, who) { note = null; if (t) tab = t; lauFocus = who || null; lauUp = null; evictAsk = null; if (who) scrollTo = true; render(); $('quan').hidden = false; }
  function openLauUp(id) { note = null; tab = 'lau'; lauFocus = null; lauUp = id || null; evictAsk = null; scrollTo = !!id; render(); $('quan').hidden = false; }
  function openUp(id) { note = null; tab = 'up'; focus = id || null; scrollTo = !!id; render(); $('quan').hidden = false; }
  function close() { $('quan').hidden = true; }

  // ----- Nút nhỏ góc trái dưới: Múc cơm · Thu tiền · Dọn bàn -----
  let chip = null, lastChip = '';
  function renderChip() {
    if (!chip) {
      chip = el('div', 'shop-chip quan-chip'); chip.id = 'quan-chip'; chip.hidden = true;
      $('notices').appendChild(chip);
    }
    const lauBo = !!DTC.state && inside() && Qn().own && !!DTC.QuanLauScene && DTC.QuanLauScene.on && DTC.QuanLauScene.arrange;
    if (lauBo) {                                      // trên lầu đang bố trí: Xếp như cũ
      if (lastChip === 'lauBo') return;
      lastChip = 'lauBo';
      chip.hidden = false; chip.classList.remove('empty'); chip.removeAttribute('aria-hidden'); chip.innerHTML = '';
      chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => { QL().resetLayout(); DTC.Sound.play('click'); DTC.UI.toast('Đã xếp giường tầng, quạt về chỗ cũ.', 2000); }));
      return;
    }
    const onLau = !!DTC.state && inside() && Qn().own && !!DTC.QuanLauScene && DTC.QuanLauScene.on;
    if (onLau) {                                      // trên lầu: Dọn rác · Sửa
      const nr = QL().rac.length, nf = QL().broken.length, kk = 'lau|' + nr + '|' + nf + '|' + QL().fixAllCost;
      if (lastChip === kk) return;
      lastChip = kk;
      chip.hidden = false; chip.innerHTML = '';
      chip.classList.toggle('empty', !nr && !nf);
      if (!nr && !nf) { chip.appendChild(btn('big-btn small mg-btn green', 'Dọn rác', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
      chip.removeAttribute('aria-hidden');
      if (nr) chip.appendChild(btn('big-btn small mg-btn q-trash', 'Dọn rác · ' + nr, () => { QL().pickAll(); DTC.Sound.play('click'); lastChip = ''; }));
      if (nf) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Sửa · ' + nf + ' (' + k(QL().fixAllCost) + ')', () => {
        const c = QL().fixAll(); lastChip = '';
        if (!c) { DTC.Sound.play('angry'); DTC.UI.toast('Không đủ tiền sửa.', 2000); return; }
        DTC.Sound.play('buy'); DTC.UI.toast('🔧 Sửa xong, hết ' + k(c) + '.', 2000);
      }));
      return;
    }
    const on = !!DTC.state && inside() && Qn().own && !(DTC.QuanLauScene && DTC.QuanLauScene.on), c = on ? DTC.QuanScene.counts : { queue: 0, pay: 0, dirty: 0, trash: 0, out: false, don: false }, bo = on && DTC.QuanScene.arrange;
    // Việc đã có người làm đang đứng quán lo thì thôi hiện (vẫn bấm thẳng trên cảnh được)
    const nq = c.muc ? 0 : c.queue, np = c.thu ? 0 : c.pay, nd = c.don ? 0 : c.dirty, nt = c.don ? 0 : c.trash;
    const key = on + '|' + bo + '|' + nq + '|' + np + '|' + nd + '|' + nt + '|' + c.out;
    if (key === lastChip) return;
    lastChip = key;
    chip.hidden = !on;
    if (bo) {                                         // đang bố trí: chỉ có Xếp như cũ
      chip.classList.remove('empty'); chip.removeAttribute('aria-hidden'); chip.innerHTML = '';
      chip.appendChild(btn('big-btn small mg-btn', 'Xếp như cũ', () => {
        Qn().resetLayout(); DTC.Sound.play('click');
        DTC.UI.toast('Đã xếp bàn, quạt về chỗ cũ.', 2000);
      }));
      return;
    }
    const any = nq || np || nd || nt;
    chip.classList.toggle('empty', !any);
    chip.innerHTML = '';
    if (!any) { chip.appendChild(btn('big-btn small mg-btn green', 'Múc cơm', () => {})); chip.setAttribute('aria-hidden', 'true'); return; }
    chip.removeAttribute('aria-hidden');
    if (nq) chip.appendChild(btn('big-btn small mg-btn green', 'Múc cơm · ' + nq, () => { DTC.QuanScene.serveAll(); lastChip = ''; }));
    if (np) chip.appendChild(btn('big-btn small mg-btn q-pay', 'Thu tiền · ' + np, () => { DTC.QuanScene.collectAll(); lastChip = ''; }));
    if (nd) chip.appendChild(btn('big-btn small mg-btn q-clean', 'Dọn bàn · ' + nd, () => { DTC.QuanScene.cleanAll(); lastChip = ''; }));
    if (nt) chip.appendChild(btn('big-btn small mg-btn q-trash', (c.out ? 'Đang nhặt rác · ' : 'Nhặt rác · ') + nt, () => { DTC.QuanScene.pickAll(); DTC.Sound.play('click'); lastChip = ''; }));
  }
  function barDot() {
    const d = $('quan-dot'); if (!d) return;
    const n = DTC.state && Qn().own ? Qn().low.length : 0;
    d.hidden = !n; d.textContent = n;
    const d2 = $('quan-nguoi-dot'), w = DTC.state && Qn().own && DTC.Hire.ready ? DTC.Hire.quanCands.length : 0;   // người xin làm đang đợi
    if (d2) { d2.hidden = !w; d2.textContent = w; }
    const b = $('btn-quan-lau');                     // Lên lầu / Xuống: chấm = người hỏi ở đang đợi (dưới quán) · khách đang chờ dưới quán (trên lầu)
    if (b) {
      const show = !!DTC.state && Qn().own && QL().built && inside(), up = show && DTC.QuanLauScene.on;
      b.hidden = !show;
      const lab = up ? 'Xuống' : 'Lên lầu';
      if (b._lab !== lab) { b._lab = lab; b.querySelector('.nav-label').textContent = lab; b.classList.toggle('on', up); }
      const c = show ? (up ? DTC.QuanScene.counts : null) : null, n = !show ? 0 : up ? c.queue + c.pay : QL().asks.length + QL().broken.length, d3 = $('quan-lau-dot');
      d3.hidden = !n; d3.textContent = n;
    }
  }

  // Trên cảnh KCN: quán của mình đang giờ bán mà mình chưa vào thì có bảng "VÀO BÁN" nhấp nhô trên cửa cuốn
  function doorHint(g) {
    if (!DTC.state || !Qn().own || !Qn().open() || Qn().crewOk) return;   // người làm bán giùm thì thôi
    const L = lot(); if (!L) return;
    const fy = DTC.data.house.floorY, cx = L.x + (L.w - 6) / 2, y = fy - 40 + Math.round(Math.sin(performance.now() / 260) * 1.5);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 19, y, 38, 10);
    g.fillStyle = '#ffd166'; g.fillRect(cx - 18, y + 1, 36, 8);
    g.fillStyle = '#3a2a22'; g.fillRect(cx - 2, y + 10, 5, 1); g.fillRect(cx - 1, y + 11, 3, 1); g.fillRect(cx, y + 12, 1, 1);
    g.font = '8px "VT323", monospace'; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('VÀO BÁN', cx + 0.5, y + 7.5);
    const n = Math.floor(DTC.state.quan.day.shut || 0);
    if (n) { const t = n + ' khách gặp cửa đóng'; g.font = '7px "VT323", monospace'; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, cx, y - 3); g.fillStyle = '#fff4d8'; g.fillText(t, cx, y - 3); }
  }

  DTC.module('QuanPanel', {
    // Bấm mặt tiền quán trên cảnh khu (place 'day', đứng ở KCN)
    tap(x, y) {
      if (!DTC.state || !DTC.state.quan) return false;
      const L = lot();
      if (!L) return false;
      const fy = DTC.data.house.floorY;
      if (x < L.x || x > L.x + L.w || y < fy - 44 || y > fy + 2) return false;
      if (!Qn().own) {                                   // chưa có quán: nói rõ khi nào chủ quán hỏi sang (người chơi đổi khu hay tưởng không mua được)
        if (DTC.BranchScene.keeperHit && DTC.BranchScene.keeperHit(x, y)) return false;
        const t = Qn().frontTap();
        if (t == null) return false;
        DTC.Sound.play('click');
        if (t) DTC.UI.toast(t, 7000);
        return true;
      }
      DTC.Sound.play('click');
      go('quan');
      return true;
    },
    init() {
      DTC.Render.layer('quan-cua', 50.5, doorHint, 'xa');
      DTC.UI.live('quan', render, ['day:start', 'money:change', 'quan:stock', 'quan:order', 'quan:deliver', 'quan:spoil', 'quan:sale', 'quan:lost', 'quan:upgrade', 'quan:layout', 'quan:trash', 'quan:autoOrder', 'quanStaff:change', 'place:change', 'quan:tabRule', 'quan:payday', 'quan:plan', 'quan:lunch', 'quan:mod', 'quan:lua', 'quan:rank', 'quan:cart', 'quan:deal', 'lau:change', 'lau:build', 'lau:split', 'lau:month', 'lau:upgrade', 'lau:layout', 'lau:jobs', 'lau:rule', 'lau:truong']);
      $('quan').addEventListener('click', e => { if (e.target.id === 'quan') close(); });
      $('btn-quan-out').addEventListener('click', () => { DTC.Sound.play('click'); go('day'); });
      $('btn-quan-kho').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('quan').hidden && tab === 'kho') close(); else open('kho'); });
      $('btn-quan-bo').addEventListener('click', () => {
        DTC.Sound.play('click');
        if (DTC.QuanLauScene && DTC.QuanLauScene.on) DTC.QuanLauScene.arrange = !DTC.QuanLauScene.arrange;
        else DTC.QuanScene.arrange = !DTC.QuanScene.arrange;
      });
      DTC.on('quanLau:arrange', ({ on }) => {
        const b = $('btn-quan-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo giường tầng qua ô khác (ô có giường thì đổi chỗ)' + (QL().lv('mat') ? '' : ', kéo quạt đứng') + '. Trên mỗi ô: N là điểm hài lòng ca ngày, Đ ca đêm. Tháng 4–7 giường trong vòng quạt (chấm xanh) đỡ nóng.', 7000); }
      });
      DTC.on('quanLau:itemTap', ({ id }) => openLauUp(id));
      DTC.on('quan:arrange', ({ on }) => {
        const b = $('btn-quan-bo');
        b.classList.toggle('on', on);
        b.querySelector('.nav-label').textContent = on ? 'Xong' : 'Bố trí';
        lastChip = '';
        if (on) { close(); DTC.UI.toast('Kéo bàn (cả ghế) hoặc quạt đứng qua chỗ khác. Vòng xanh là tầm quạt: ghế chấm xanh mát, chấm đỏ nóng (tháng 4–7 khách chê). Chừa lối cho khách đi tới mọi ghế.', 6000); }
      });
      $('btn-quan-nguoi').addEventListener('click', () => { DTC.Sound.play('click'); close(); DTC.HirePanel.open('quan'); });
      $('btn-quan-up').addEventListener('click', () => { DTC.Sound.play('click'); if (!$('quan').hidden && tab === 'up') close(); else openUp(); });
      DTC.on('quan:itemTap', ({ id }) => { DTC.Sound.play('click'); openUp(id); });
      $('btn-quan-lau').addEventListener('click', () => { DTC.Sound.play('click'); DTC.QuanLauScene.setOn(!DTC.QuanLauScene.on); });
      DTC.on('quanLau:view', ({ on }) => {
        close(); lastChip = '';
        const p = DTC.state.quan.lau;
        if (on && !p.hinted) { p.hinted = true; DTC.UI.toast('Lầu ở ghép: người ca ngày đi làm sáng, tối về ngủ; người ca đêm ngược lại. Bấm người hay giường để xem. Đứng trên lầu thì dưới quán không ai múc cơm, thu tiền.', 7000); }
      });
      DTC.on('lau:build', ({ stage }) => { if (stage === 'done') DTC.UI.toast('🛏️ Lầu trên quán cơm sửa xong! Có ' + QL().bunks + ' giường tầng (' + QL().beds + ' giường) cho công nhân thuê. Vài ngày nữa sẽ có người tới trước cửa quán hỏi ở.', 6500); });
      DTC.on('lau:ask', ({ id }) => { const p = QL().get(id); if (p && near()) DTC.UI.toast('🛏️ ' + capf(p.call) + ' (' + QL().data.shifts[p.shift].name.toLowerCase() + ') đứng trước cửa quán hỏi ở lầu. Bấm vào người đó, hay mở bảng quán tab Lầu.', 5500); });
      DTC.on('lau:truong', ({ id, cleaned, fixed, cost, took }) => {
        const T = QL().get(id); if (!T) return;
        const bits = [];
        if (took.length) bits.push('nhận giùm ' + took.join(', ') + ' vào ở');
        if (fixed.length) bits.push('gọi thợ sửa ' + fixed.map(x => QL().data.chores.fix[x].name.toLowerCase()).join(', ') + ' (' + k(cost) + ')');
        if (took.length || fixed.length) DTC.UI.toast('⭐ Trưởng lầu ' + T.call + ' ' + bits.join(', ') + '.', 4500);
      });
      DTC.on('lau:month', ({ rent, left }) => {
        const why = { chan: 'chán, dọn đi chỗ khác', veQue: 'về quê', doiXuong: 'đổi qua xưởng xa, dọn đi' };
        const own = left.filter(x => why[x.why]);   // người công ty đi cả nhóm: báo ở lau:cty
        if (rent || own.length) DTC.UI.toast('🛏️ Lầu ở ghép: thu tiền giường ' + k(rent) + '.' + (own.length ? ' ' + own.map(x => capf(x.call) + ' ' + why[x.why]).join(', ') + '.' : ''), 6500);
      });
      DTC.on('lau:cty', ({ firm, why, n }) => {
        if (why === 'het') DTC.UI.toast('🏭 Hết hạn hợp đồng, ' + firm + ' đưa ' + n + ' người về ký túc xá công ty. Lầu trống, người hỏi ở sẽ tới lại.', 6500);
        if (why === 'cat') DTC.UI.toast('🏭 Người của ' + firm + ' than ở lầu khổ quá, công ty cắt hợp đồng sớm, rút ' + n + ' người về.', 6500);
      });
      DTC.on('quan:buy', () => setTimeout(() => DTC.UI.toast('Quán cơm giờ là của mình! Bấm vào quán trên cảnh để vào bán. Chưa có người làm thì mình phải đứng quán, quán mới mở cửa.', 6000), 400));
      DTC.on('quan:deliver', ({ items }) => near() && DTC.UI.toast('Chợ đầu mối giao tới quán cơm: ' + Object.entries(items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + '.', 4000));
      DTC.on('quan:spoil', ({ items }) => DTC.UI.toast('Quán cơm: ' + Object.entries(items).map(([id, n]) => Qn().item(id).name.toLowerCase() + ' ' + n + ' phần').join(', ') + ' để lâu hư, phải bỏ.', 4500));
      DTC.on('quan:autoOrder', ({ who, cost, poor }) => { if (near()) DTC.UI.toast(poor ? capf(who) + ' (phụ bếp) muốn đặt hàng cho mai ' + k(cost) + ' mà tiền còn ít quá, chưa dám đặt.' : capf(who) + ' (phụ bếp) đã đặt hàng cho mai: ' + k(cost) + '.', 4000); });
      const nm = id => { const x = DTC.QuanStaff.get(id); return x ? capf(x.call) + ' (' + DTC.QuanStaff.info(id).name.toLowerCase() + ')' : ''; };
      const short = () => (!Qn().crewOk && !inside() ? ' Mình không đứng quán thì quán đóng cửa.' : '');
      DTC.on('quanStaff:sick', ({ id }) => { if (near()) DTC.UI.toast(nm(id) + ' mệt quá, xin nghỉ hôm nay. Cho nghỉ mỗi tuần một ngày thì đỡ.' + short(), 5000); });
      DTC.on('quanStaff:tangCa', ({ id }) => { if (near()) DTC.UI.toast(nm(id) + ': “Xưởng bắt tăng ca, hôm nay em không phụ quán được!”' + short(), 4500); });
      DTC.on('quanStaff:quitTired', ({ call }) => DTC.UI.toast(capf(call) + ' (quán cơm) làm cả tháng mệt rã rời, xin nghỉ việc luôn.', 6000));
      DTC.on('quanStaff:skip', ({ id }) => { const x = DTC.QuanStaff.get(id); if (x && near()) DTC.UI.toast(capf(x.call) + ' (' + DTC.QuanStaff.info(id).name.toLowerCase() + ') xin nghỉ hôm nay.' + (!Qn().crewOk ? ' Mình không đứng quán thì quán đóng cửa.' : ''), 4500); });
      DTC.on('quan:payday', o => {               // ngày lương thu sổ (xoá sổ / đòi trong tình huống q-so-no thì tình huống tự kể)
        if (o.how === 'pay') DTC.UI.toast('📒 Ngày lương: quán cơm thu sổ nợ. ' + Qn().settleText(o), 6000);
      });
      DTC.on('quan:vs', ({ text }) => DTC.UI.toast('🧾 ' + text, 6500));
      DTC.on('quan:rank', ({ rank, name }) => { DTC.Sound.play('buy'); DTC.UI.toast('⭐ Quán cơm lên hạng ' + rank + ': ' + name + '! ' + rankOpens(rank), 6500); });
      DTC.on('quan:cart', ({ n, want, why }) => { if (!near()) return; DTC.UI.toast(why === 'nguoi' ? '🛒 Xe giao cơm nằm nhà: hôm nay không có người dọn rửa đẩy xe.' : '🛒 Xe giao cơm vô xưởng bán được ' + n + ' phần' + (why === 'het' ? ' (xưởng cần ' + want + ', hết đồ / hết sức nấu).' : '.'), 4500); });
      DTC.on('quan:deal', o => {                  // hợp đồng suất ăn (Bước 5B)
        const f = o.firm && Qn().firm(o.firm), why = o.cook ? 'hết đồ hoặc hết sức nấu' : 'bếp không có ai nấu: mình không đứng quán, chưa có Phụ bếp';
        if (o.kind === 'miss' && near()) DTC.UI.toast('🏭 Giao ' + f.name + ' thiếu: ' + o.got + '/' + o.n + ' suất, ' + why + '. Thiếu thêm ' + o.left + ' lần nữa trong tháng là xưởng cắt.', 6000);
        else if (o.kind === 'cancel') DTC.UI.toast('🏭 ' + f.name + ' cắt hợp đồng suất ăn: tháng này giao thiếu ' + Qn().data.deal.missMax + ' lần, lần cuối vì ' + why + '. Xưởng trả nốt tiền suất đã giao.', 7000);
        else if (o.kind === 'pay') DTC.UI.toast('🏭 Xưởng chuyển khoản tiền suất ăn tháng này: ' + k(o.sum) + '.', 5000);
        else if (o.kind === 'end') DTC.UI.toast('🏭 Hợp đồng suất ăn với ' + f.name + ' hết hạn. Tháng sau quản đốc ghé hỏi ký tiếp.', 6000);
      });
      DTC.on('quan:luaSplit', ({ net, share }) => DTC.UI.toast(share > 0 ? '🍲 Quán cơm tháng này lời ' + k(net) + ', chia chị Lụa ' + k(share) + ' (hùn).' : '🍲 Quán cơm tháng này lỗ ' + k(-net) + ', chị Lụa góp bù ' + k(-share) + ' (hùn).', 6000));
      DTC.on('quan:plan', ({ on, joined }) => { if (on) DTC.UI.toast(joined ? '🍱 ' + joined + ' người thuê dãy KCN đăng ký bao cơm tháng ở quán.' : 'Đang nhận bao cơm tháng. Chưa ai đăng ký, đầu tháng sau hỏi lại.', 4500); });
      DTC.on('quan:lunch', ({ miss, shut }) => { if (miss) DTC.UI.toast('🍱 Trưa nay ' + miss + ' người bao cơm phải nhịn: ' + (shut ? 'quán đóng cửa (mình không đứng quán, thiếu người làm).' : 'hết món.'), 5000); });
      DTC.on('month:end', () => { if (inside()) go('day', true); });
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => { if (inside()) go('day', true); cart = {}; });
    },
    frame() { renderChip(); barDot(); },
    open,
    openUp,
    openLauUp,
    go,
  });
})();
