// Giao diện thú cưng ở Nhà mình (logic js/systems/pets.js, cảnh js/gfx/pet-scene.js).
//   Nút "Thú cưng" ở thanh dưới khi đang ở nhà → bảng #pets hai tab: Của nhà (lưới thẻ con ở nhà + đang gửi bà Chín, bên phải khung
//     chi tiết con đang chọn: Gửi bà Chín / Đón về / Cho đi) · Nuôi thêm (Mèo / Chó / Chim…, rẻ tới đắt; mua, hoặc chờ mèo cam)
//     · Sổ (Bước B1: 19 loài, loài chưa nuôi là bóng đen "???" + gợi ý, sao theo thân cao nhất từng có). Sáo, vẹt biết nói: bấm vào lồng thì nói một câu ('pet:say').
//   Thẻ #pet-card (bấm vào con vật trong cảnh hoặc trong bảng): chân dung, tên (đổi được), thân, Vuốt, kỹ năng, đồ dùng 3 cấp,
//     thức ăn, triệt sản (mèo cái), tiền ăn, Sang. Bấm con vật trong cảnh = vuốt luôn (mỗi ngày một lần) + mở thẻ.
//   Bảng không dừng game (DTC.UI.live).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const P = () => DTC.Pets;
  const D = () => DTC.data.pets;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let cardId = null, naming = false, tab = 'meo', view = 'nha', sel = null, bookSel = null;   // naming: id con đang đổi tên · bookSel: loài đang xem trong Sổ
  const PET_WORD = { meo: 'Vuốt ve', cho: 'Gãi bụng', chim: 'Cho ăn chuối', nho: 'Vuốt lưng', rua: 'Cho ăn rau', ca: 'Cho cá ăn' };
  const BED_HINT = { meo: 'Chưa có chỗ ngủ đàng hoàng nên chưa chịu thân. Mua cái nệm đi.', cho: 'Còn nằm đất nên chưa chịu thân. Mua cái ổ nệm đi.', chim: 'Chưa có lồng.', nho: 'Còn ở thùng giấy nên chưa chịu thân. Mua cái chuồng đi.', rua: 'Còn ở thau nhựa nên chưa chịu thân. Mua cái bể đi.', ca: 'Chưa có lọc nước.' };

  const face = (p, k) => DTC.UI.pixelImage(DTC.PetArt.portrait(p), k || 0.9);
  function bondBar(p) {
    const db = el('div', 'tcard-happy');
    db.appendChild(el('span', null, 'Thân'));
    const bar = el('span', 'bar'), fill = el('span', p.bond >= 50 ? 'good' : '');
    fill.style.width = p.bond + '%';
    bar.appendChild(fill); db.appendChild(bar);
    db.appendChild(el('span', null, Math.floor(p.bond) + '/100'));
    return db;
  }

  // ---------- Nội dung một con (dùng chung: thẻ #pet-card khi bấm trong cảnh, khung chi tiết trong bảng) ----------
  //   redraw: vẽ lại chỗ đang chứa (thẻ hoặc bảng)
  function detail(box, p, redraw) {
    const k = P().kind(p), G = P().gearOf(p), away = P().isAway(p);
    const head = el('div', 'vc-head');
    const f = el('div', 'vc-face'); f.appendChild(face(p)); head.appendChild(f);
    const info = el('div', 'vc-info');
    if (naming === p.id) {
      const row = el('div', 'pt-name');
      const inp = el('input', 'pt-input'); inp.value = p.name; inp.maxLength = 14;
      const ok = () => { if (P().rename(p, inp.value)) DTC.Sound.play('click'); naming = false; redraw(); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') { naming = false; redraw(); } });
      row.appendChild(inp);
      row.appendChild(btn('pill btn', 'Lưu', ok));
      info.appendChild(row);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    } else {
      const h = el('h3', null, p.name);
      h.appendChild(btn('pill btn pt-rename', 'Đổi tên', () => { naming = p.id; redraw(); }));
      info.appendChild(h);
    }
    const sex = k.kind !== 'chim' && k.kind !== 'ca' && p.kind !== 'rua' ? (p.female ? ' · cái' + (p.fixed ? ' (đã triệt sản)' : '') : ' · đực') : '';
    info.appendChild(el('div', 'vc-sub', k.name + sex + ' · về nhà ' + DTC.Clock.label(p.since) + (p.grewM != null ? ' · lớn lên ' + DTC.Clock.label(p.grewM) : '')));
    info.appendChild(el('span', 'pt-badge' + (away ? ' away' : ''), away ? 'Gửi bà Chín' : 'Ở nhà'));
    if (p.baby) info.appendChild(el('span', 'pt-badge baby', 'Con nhỏ · còn ' + Math.max(1, P().growIn(p)) + ' tháng'));
    head.appendChild(info);
    box.appendChild(head);
    box.appendChild(bondBar(p));

    if (away) {
      const F = D().foster;
      box.appendChild(el('p', 'rp-note', 'Gửi bà Chín từ ' + DTC.Clock.label(p.at) + '. Phí gửi ' + U.moneyShort(P().feeOf(p)) + '/tháng (tiền ăn + công trông). Mỗi tháng thân −' + F.bondDrop + ' (không dưới ' + F.bondFloor + '), ghé vuốt thì đỡ nhớ.'));
      const act = el('div', 'tcard-actions');
      const vb = btn('big-btn small', 'Ghé bà Chín vuốt (+' + F.visit + ' thân)', () => { if (P().visit(p)) { DTC.Sound.play(P().typeOf(p) === 'meo' ? 'meo' : 'click'); redraw(); } });
      vb.disabled = !P().canPet(p);
      act.appendChild(vb);
      box.appendChild(act);
      box.appendChild(el('div', 'tcard-h', 'Kỹ năng'));
      box.appendChild(el('div', 'rp-note', 'Đang ở nhà bà Chín nên kỹ năng tạm nghỉ, không tính Sang. Đón về là có lại.'));
      const gear = ['bed', 'toy', 'wear'].map(s => p.gear[s] ? G[s].lv[p.gear[s]].name : null).filter(Boolean);
      box.appendChild(el('div', 'tcard-h', 'Đồ dùng'));
      const ow = P().outfitsOf(p).map(id => P().outfitName(p, P().outfit(id)));
      gear.push(...ow);
      box.appendChild(el('div', 'rp-note', gear.length ? 'Mang theo: ' + gear.join(', ') + '. Đón về là có lại.' : 'Chưa có đồ dùng.'));
    } else {
      const gain = P().dailyGain(p);
      box.appendChild(el('p', 'rp-note', gain ? 'Mỗi ngày thân +' + gain.toString().replace('.', ',') + (P().canPet(p) ? '. Hôm nay chưa vuốt.' : '. Hôm nay vuốt rồi.')
        : BED_HINT[p.kind] || BED_HINT[k.kind]));
      const act = el('div', 'tcard-actions');
      const pb = btn('big-btn small', (PET_WORD[p.kind] || PET_WORD[k.kind]) + ' (+' + D().bond.pet + ' thân)', () => doPet(p));
      pb.disabled = !P().canPet(p);
      act.appendChild(pb);
      box.appendChild(act);

      // kỹ năng
      box.appendChild(el('div', 'tcard-h', 'Kỹ năng'));
      if (p.baby) box.appendChild(el('div', 'rp-note', 'Còn nhỏ, chưa biết làm gì ngoài phá. Lớn rồi (còn ' + Math.max(1, P().growIn(p)) + ' tháng) mới có kỹ năng, bù lại thân lên nhanh gấp rưỡi.'));
      k.skills.forEach((s, i) => {
        const on = P().skillOn(p, i);
        box.appendChild(el('div', 'rp-note' + (on ? ' next' : ''), (on ? '✓ ' : 'Thân ' + s.at + ': ') + s.name + '. ' + s.text));
      });
      if (P().fx(p, 'mouse') && DTC.state.home.cat.mouseNews === DTC.state.time.m) box.appendChild(el('div', 'rp-note', p.name + ' tháng này bắt được một con chuột, tha ra khoe trước cửa.'));

      // đồ dùng
      box.appendChild(el('div', 'tcard-h', 'Đồ dùng'));
      for (const slot of ['bed', 'toy', 'wear']) {
        const g = G[slot], cur = p.gear[slot] || 0;
        const r = el('div', 'rp-row');
        const mid = el('div', 'rp-mid');
        mid.appendChild(el('div', 'rp-name', g.name + ': ' + g.lv[cur].name));
        mid.appendChild(el('div', 'rp-note', 'Mỗi cấp: +1 Sang, thân +' + String(D().bond.perGear).replace('.', ',') + ' mỗi ngày' + (slot === 'bed' && k.kind !== 'chim' ? '. Cấp 1 là bắt buộc mới tăng thân.' : '')));
        r.appendChild(mid);
        const ups = el('div', 'pt-ups');
        for (let L = cur + 1; L < g.lv.length; L++) {
          const c = P().gearCheck(p, slot, L);
          const b = btn('big-btn small' + (L > cur + 1 ? ' alt' : ''), g.lv[L].name + ' · ' + U.moneyShort(P().gearCost(p, slot, L)), () => {
            if (P().gearBuy(p, slot, L).ok) { DTC.Sound.play('buy'); DTC.UI.toast(p.name + ' có ' + g.lv[L].name.toLowerCase() + '!'); redraw(); }
          });
          b.disabled = !c.ok;
          if (!c.ok) b.title = c.why;
          ups.appendChild(b);
        }
        if (cur + 1 >= g.lv.length) ups.appendChild(el('span', 'rp-note', 'Tốt nhất rồi'));
        r.appendChild(ups);
        box.appendChild(r);
      }
      outfits(box, p, redraw);
      // thức ăn
      const fd = G.food, fr = el('div', 'rp-row'), fm = el('div', 'rp-mid');
      fm.appendChild(el('div', 'rp-name', 'Thức ăn: ' + fd.lv[p.gear.food].name));
      fm.appendChild(el('div', 'rp-note', 'Tiền ăn ' + U.moneyShort(P().foodOf(p)) + '/tháng (trừ cuối tháng). ' + fd.lv[1].name + ': ' + fd.lv[1].note + ', +1 Sang.'));
      fr.appendChild(fm);
      const tg = el('div', 'pt-ups');
      fd.lv.forEach((x, i) => { const b = btn('mg-tab' + (p.gear.food === i ? ' on' : ''), x.name, () => { if (p.gear.food !== i) { DTC.Sound.play('click'); P().setFood(p, i); redraw(); } }); tg.appendChild(b); });
      fr.appendChild(tg);
      box.appendChild(fr);
      // triệt sản
      if ((k.kind === 'meo' || k.kind === 'cho') && p.female && !p.fixed) {
        const r = el('div', 'rp-row'), mid = el('div', 'rp-mid');
        mid.appendChild(el('div', 'rp-name', 'Triệt sản'));
        mid.appendChild(el('div', 'rp-note', (k.kind === 'cho' ? 'Chó' : 'Mèo') + ' cái chưa triệt sản thì có ngày đẻ một bầy. Triệt sản rồi Cô Ba khen nuôi có trách nhiệm.'));
        r.appendChild(mid);
        const b = btn('big-btn small', 'Triệt sản · ' + U.moneyShort(D().spay), () => {
          if (P().spay(p)) {
            DTC.Sound.play('buy');
            DTC.UI.toast('Cô Ba nghe kể: “Vậy mới là nuôi có trách nhiệm nè con!”', 4000);
            redraw();
          }
        });
        b.disabled = DTC.state.money < D().spay;
        r.appendChild(b);
        box.appendChild(r);
      }
      box.appendChild(el('p', 'rp-note', 'Sang từ ' + p.name + ': ' + P().sangOf(p) + '.'));
    }

    // Gửi bà Chín / Đón về · Cho đi
    box.appendChild(el('div', 'tcard-h', away ? 'Đón về' : 'Gửi nuôi'));
    const mv = el('div', 'pt-move');
    if (away) {
      const c = P().canBring(p);
      const b = btn('big-btn small', 'Đón ' + p.name + ' về', () => { if (P().bring(p).ok) { DTC.Sound.play('party'); redraw(); } });
      b.disabled = !c.ok;
      mv.appendChild(b);
      if (!c.ok) mv.appendChild(el('div', 'rp-note sv-warn', c.why));
    } else {
      const c = P().canFoster(p);
      const b = btn('big-btn small alt', 'Gửi bà Chín nuôi giùm · ' + U.moneyShort(P().feeOf(p)) + '/tháng', () => {
        if (P().foster(p).ok) { DTC.Sound.play('click'); if (cardId === p.id) closeCard(); redraw(); }
      });
      b.disabled = !c.ok;
      mv.appendChild(b);
      mv.appendChild(el('div', 'rp-note', c.ok ? 'Nhường chỗ trong nhà để nuôi con khác. Đồ dùng đi theo, lúc nào đón về cũng được.' : c.why));
    }
    mv.appendChild(btn('pt-give', P().typeOf(p) === 'ca' ? 'Thả hồ chùa…' : 'Cho ' + P().giveWho(p) + '…', () => askGive(p, 1)));
    box.appendChild(mv);
  }

  // Hỏi trước khi cho đi (mèo cam hỏi hai lần)
  function askGive(p, step) {
    DTC.Sound.play('click');
    const twice = p.kind === 'meo-cam' && step === 1;
    DTC.UI.modal({
      title: P().typeOf(p) === 'ca' ? 'Thả ' + p.name + '?' : 'Cho ' + p.name + '?',
      face: DTC.PetArt.portrait(p),
      text: P().giveAsk(p, step),
      buttons: [
        { label: twice ? 'Cho' : 'Cho luôn', kind: 'warn', onClick: () => {
          if (twice) { askGive(p, 2); return; }
          const r = P().give(p);
          if (!r.ok) return;
          if (cardId === p.id) closeCard();
          if (sel === p.id) sel = null;
          if (!$('pets').hidden) renderList();
        } },
        { label: 'Thôi', kind: 'alt' },
      ],
    });
  }

  // ---------- Đồ theo mùa (Bước B2): mua một lần, tới mùa tự mặc ----------
  function outfits(box, p, redraw) {
    if (!P().outfitOk(p)) return;
    const SW = D().seasonWear, cur = P().wearing(p), mo = DTC.Clock.month;
    box.appendChild(el('div', 'tcard-h', 'Đồ theo mùa'));
    box.appendChild(el('div', 'rp-note', 'Mua một lần, năm nào tới mùa cũng tự ' + (P().typeOf(p) === 'chim' ? 'treo lên lồng' : 'mặc') + '. Đang mặc: +' + SW.sang + ' Sang; đầu mùa thân +' + SW.bond + '.'
      + (cur ? ' Đang mặc: ' + P().outfitName(p, cur) + '.' : '')));
    const wrap = el('div', 'pt-outfits');
    for (const w of SW.list) {
      const has = P().outfitsOf(p).includes(w.id), on = cur === w, inSeason = w.months.includes(mo);
      const r = el('div', 'pt-outfit' + (on ? ' on' : '') + (has ? ' has' : ''));
      r.appendChild(el('div', 'rp-name', P().outfitName(p, w)));
      r.appendChild(el('div', 'rp-note', w.season.charAt(0).toUpperCase() + w.season.slice(1) + ' · ' + P().monthsText(w) + (inSeason ? ' · đang mùa' : '')));
      if (has) r.appendChild(el('span', 'pt-badge' + (on ? '' : ' away'), on ? 'Đang mặc' : 'Đã có'));
      else {
        const c = P().canBuyOutfit(p, w.id);
        const b = btn('big-btn small', 'Mua · ' + U.moneyShort(w.price), () => {
          const res = P().buyOutfit(p, w.id);
          if (!res.ok) return;
          DTC.Sound.play('buy');
          DTC.UI.toast(res.now ? w.on.replace('{ten}', p.name) + ' (thân +' + SW.bond + ')' : p.name + ' có ' + P().outfitName(p, w).toLowerCase() + ', tới ' + w.season + ' là ' + (P().typeOf(p) === 'chim' ? 'treo lên' : 'mặc') + '.', 4000);
          redraw();
        });
        b.disabled = !c.ok;
        if (!c.ok) b.title = c.why;
        r.appendChild(b);
      }
      wrap.appendChild(r);
    }
    box.appendChild(wrap);
  }

  // ---------- Thẻ một con (bấm con vật trong cảnh) ----------
  function renderCard() {
    const box = $('pet-card'), p = cardId && P().find(cardId);
    if (!p) return closeCard();
    box.innerHTML = '';
    box.appendChild(btn('tcard-x', '✕', closeCard));
    detail(box, p, renderCard);
  }
  function doPet(p) {
    if (!P().pet(p)) return;
    DTC.Sound.play(P().typeOf(p) === 'meo' ? 'meo' : 'click');
    if (cardId === p.id) renderCard();
    if (!$('pets').hidden) renderList();
  }
  function openCard(id) {
    cardId = id; naming = false;
    $('pets').hidden = true;
    if (DTC.HomePanel) DTC.HomePanel.closeAll();
    $('pet-card').hidden = false;
    renderCard();
  }
  function closeCard() { cardId = null; naming = false; $('pet-card').hidden = true; }

  // ---------- Bảng Thú cưng: tab Của nhà (lưới + chi tiết) · Nuôi thêm ----------
  function tile(p) {
    const away = P().isAway(p);
    const c = btn('pt-tile' + (p.id === sel ? ' on' : '') + (away ? ' away' : ''), '', () => { if (sel !== p.id) { sel = p.id; naming = false; DTC.Sound.play('click'); renderList(); } });
    c.appendChild(el('span', 'pt-mood', p.bond >= 50 ? '😊' : '😐'));
    const f = el('div', 'pt-tface'); f.appendChild(face(p, 0.7)); c.appendChild(f);
    c.appendChild(el('div', 'pt-tname', p.name));
    c.appendChild(el('div', 'pt-tkind', P().kind(p).name + (p.baby ? ' · con nhỏ' : '')));
    const bar = el('span', 'pt-tbar'), fill = el('span', p.bond >= 50 ? 'good' : '');
    fill.style.width = p.bond + '%'; bar.appendChild(fill); c.appendChild(bar);
    c.appendChild(el('span', 'pt-badge' + (away ? ' away' : ''), away ? 'Gửi bà Chín' : 'Ở nhà'));
    return c;
  }
  function mine(card) {
    const all = P().all;
    const fee = P().fee;
    card.appendChild(el('p', 'rp-note', 'Ở nhà ' + P().list.length + '/' + P().max + ' chỗ (nhà to hơn nuôi được nhiều hơn) · Gửi bà Chín ' + P().away.length + '/' + P().fosterMax
      + ' · Tiền ăn ' + U.moneyShort(P().food) + (fee ? ' + phí gửi ' + U.moneyShort(fee) : '') + '/tháng.'));
    if (!all.length) {
      card.appendChild(el('p', 'hd-quote', 'Nhà chưa nuôi con gì. Mua một bé ở tab Nuôi thêm, hay chờ bé mèo cam trong xóm (hay nằm trên yên xe) một bữa theo về.'));
      card.appendChild(btn('big-btn small', 'Sang Nuôi thêm', () => { view = 'mua'; DTC.Sound.play('click'); renderList(); }));
      return;
    }
    if (!all.some(p => p.id === sel)) sel = all[0].id;
    const wrap = el('div', 'pt-wrap'), grid = el('div', 'pt-grid'), box = el('div', 'pt-detail');
    for (const p of all) grid.appendChild(tile(p));
    wrap.appendChild(grid);
    detail(box, P().find(sel), renderList);
    wrap.appendChild(box);
    card.appendChild(wrap);
    card.appendChild(el('p', 'rp-note', 'Bấm vào con vật trong nhà để vuốt, mỗi ngày một lần (cá thì bấm Xem rồi Cho cá ăn).'));
  }
  function shop(card) {
    if (P().room <= 0) card.appendChild(el('p', 'rp-note sv-warn', 'Nhà hết chỗ (' + P().list.length + '/' + P().max + '). Gửi bớt một con cho bà Chín (tab Của nhà) là có chỗ nuôi con khác.'));
    const tabs = el('div', 'mg-tabs pt-tabs');
    for (const t of D().types) {
      const b = btn('mg-tab' + (tab === t.id ? ' on' : ''), t.name, () => { if (tab !== t.id) { tab = t.id; DTC.Sound.play('click'); renderList(); } });
      tabs.appendChild(b);
    }
    card.appendChild(tabs);
    const kinds = Object.entries(D().kinds).filter(([, k]) => k.kind === tab).sort((a, b) => a[1].price - b[1].price);
    for (const [id, k] of kinds) {
      const r = el('div', 'up-row'), pic = el('div', 'up-pic hm-pic');
      pic.appendChild(DTC.UI.pixelImage(DTC.PetArt.portrait({ kind: id, bond: 0, gear: { bed: 1, toy: 0, wear: 0, food: 0 } }), 0.7));
      r.appendChild(pic);
      const mid = el('div', 'rp-mid');
      mid.appendChild(el('div', 'rp-name', k.name + (k.price ? ' · ' + U.moneyShort(k.price) : '')));
      mid.appendChild(el('div', 'rp-note', k.note + ' Tiền ăn ' + U.moneyShort(k.food) + '/tháng.' + (P().babyOk(id) ? ' Mua về là con nhỏ, ' + D().baby.months + ' tháng sau mới lớn.' : '')));
      mid.appendChild(el('div', 'rp-note next', k.skills.map(s => 'Thân ' + s.at + ': ' + s.name).join(' · ')));
      r.appendChild(mid);
      if (k.price) {
        const c = P().canBuy(id);
        const b = btn('big-btn small', 'Mua', () => {
          const res = P().buy(id);
          if (res.ok) { DTC.Sound.play('party'); DTC.UI.toast('Chào mừng ' + res.pet.name + ' về nhà!'); openCard(res.pet.id); }
        });
        b.disabled = !c.ok;
        if (!c.ok) { b.title = c.why; if (c.lock) mid.appendChild(el('div', 'rp-note sv-warn', c.why)); }
        r.appendChild(b);
      } else r.appendChild(el('span', 'rp-note pt-wait', P().all.some(p => p.kind === id) ? 'Đang nuôi' : id === 'rua' ? 'Bà Chín cho' : 'Chờ nó theo về'));
      card.appendChild(r);
    }
  }
  // ---------- Sổ thú cưng (Bước B1) ----------
  const BG = ['#e9dcc0', '#d6c4a0'].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
  function shadow(kind) {                       // bóng đen của loài chưa nuôi: tô sẫm mọi điểm ảnh không phải nền chân dung
    const c = DTC.PetArt.portrait({ kind, bond: 0, gear: { bed: 1, toy: 0, wear: 0, food: 0 } }), g = c.getContext('2d');
    const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
    const isBg = i => BG.some(b => b[0] === d[i] && b[1] === d[i + 1] && b[2] === d[i + 2]);
    let fg = 0;
    for (let i = 0; i < d.length; i += 4) if (!isBg(i)) fg++;
    const full = fg > d.length / 4 * 0.7;        // cá: chân dung vẽ kín nền nước → không tô đặc mà làm tối cả hình (vẫn thấy dáng)
    for (let i = 0; i < d.length; i += 4) {
      if (full) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3 * 0.45; d[i] = v + 30; d[i + 1] = v + 22; d[i + 2] = v + 18; continue; }
      if (isBg(i)) continue;
      d[i] = 92; d[i + 1] = 78; d[i + 2] = 70;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  function bookTile(id) {
    const k = D().kinds[id], n = P().stars(id);
    const c = btn('pt-tile pt-book' + (id === bookSel ? ' on' : '') + (n ? '' : ' unknown'), '', () => { if (bookSel !== id) { bookSel = id; DTC.Sound.play('click'); renderList(); } });
    const f = el('div', 'pt-tface');
    f.appendChild(DTC.UI.pixelImage(n ? DTC.PetArt.portrait({ kind: id, bond: 100, gear: { bed: 1, toy: 0, wear: 0, food: 0 } }) : shadow(id), 0.7));
    c.appendChild(f);
    c.appendChild(el('div', 'pt-tname', n ? k.name : '???'));
    c.appendChild(el('div', 'pt-stars' + (n ? '' : ' off'), starText(n)));
    return c;
  }
  function bookDetail(box, id) {
    const k = D().kinds[id], b = P().book[id], n = P().stars(id);
    const head = el('div', 'vc-head');
    const f = el('div', 'vc-face');
    f.appendChild(DTC.UI.pixelImage(n ? DTC.PetArt.portrait({ kind: id, bond: 100, gear: { bed: 1, toy: 0, wear: 0, food: 0 } }) : shadow(id), 0.9));
    head.appendChild(f);
    const info = el('div', 'vc-info');
    info.appendChild(el('h2', null, n ? k.name : '???'));
    info.appendChild(el('div', 'pt-stars big' + (n ? '' : ' off'), starText(n) + ' ' + D().book.stars[n]));
    if (b) info.appendChild(el('div', 'rp-note', 'Nuôi lần đầu ' + DTC.Clock.label(b.m) + ' · thân cao nhất ' + b.top));
    head.appendChild(info);
    box.appendChild(head);
    if (!n) {
      box.appendChild(el('p', 'hd-quote', P().bookHint(id)));
      box.appendChild(el('p', 'rp-note', 'Nuôi một con là sổ có hình. Thân 50 được ★★, thân 100 được ★★★.'));
      return;
    }
    box.appendChild(el('p', 'rp-note', k.note));
    box.appendChild(el('div', 'rp-name', 'Kỹ năng'));
    for (const sk of k.skills) {
      const open = b.top >= sk.at;
      box.appendChild(el('div', 'rp-note' + (open ? '' : ' next'), (open ? '✓ ' : '🔒 ') + 'Thân ' + sk.at + ': ' + sk.name + '. ' + sk.text));
    }
    box.appendChild(el('div', 'rp-note', 'Từng nuôi: ' + b.names.join(', ') + '.'));
    if (b.wore && b.wore.length) box.appendChild(el('div', 'rp-note', 'Tủ đồ mùa: ' + b.wore.map(w => P().outfitName({ kind: id }, P().outfit(w))).join(', ') + '.'));
    const now = P().all.filter(p => p.kind === id);
    if (now.length) box.appendChild(el('div', 'rp-note', 'Đang nuôi: ' + now.map(p => p.name + (P().isAway(p) ? ' (gửi bà Chín)' : '')).join(', ') + '.'));
  }
  function book(card) {
    const cnt = P().bookCount, max = P().bookMax;
    card.appendChild(el('p', 'rp-note', 'Đã nuôi ' + cnt + '/' + max + ' loài · ' + P().starsTotal + '/' + max * 3 + ' sao. Sao tính theo con thân nhất từng nuôi, cho đi rồi vẫn giữ.'));
    if (!bookSel || !D().kinds[bookSel]) bookSel = Object.keys(D().kinds).find(id => P().stars(id)) || Object.keys(D().kinds)[0];
    const wrap = el('div', 'pt-wrap'), left = el('div', 'pt-booklist'), box = el('div', 'pt-detail');
    for (const t of D().types) {
      const ids = Object.keys(D().kinds).filter(id => D().kinds[id].kind === t.id).sort((a, b) => D().kinds[a].price - D().kinds[b].price);
      left.appendChild(el('div', 'pt-group', t.name + ' · ' + ids.filter(id => P().stars(id)).length + '/' + ids.length));
      const grid = el('div', 'pt-grid');
      for (const id of ids) grid.appendChild(bookTile(id));
      left.appendChild(grid);
    }
    wrap.appendChild(left);
    bookDetail(box, bookSel);
    wrap.appendChild(box);
    card.appendChild(wrap);
  }

  function renderList() {
    const card = $('pets-card');
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, 'Thú cưng'));
    h.appendChild(btn('pill btn mg-close', '✕', closeList));
    card.appendChild(h);
    const tabs = el('div', 'mg-tabs pt-view');
    for (const [id, name] of [['nha', 'Của nhà (' + P().all.length + ')'], ['mua', 'Nuôi thêm'], ['so', 'Sổ (' + P().bookCount + '/' + P().bookMax + ')']]) {
      tabs.appendChild(btn('mg-tab' + (view === id ? ' on' : ''), name, () => { if (view !== id) { view = id; naming = false; DTC.Sound.play('click'); renderList(); } }));
    }
    card.appendChild(tabs);
    if (view === 'nha') mine(card); else if (view === 'so') book(card); else shop(card);
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); closeList(); }));
    card.appendChild(foot);
  }
  function openList(which) {
    closeCard(); if (DTC.HomePanel) DTC.HomePanel.closeAll();
    view = which || (P().all.length ? 'nha' : 'mua');
    renderList(); $('pets').hidden = false;
  }
  function closeList() { $('pets').hidden = true; naming = false; }

  DTC.module('PetPanel', {
    init() {
      $('btn-pets').addEventListener('click', () => { DTC.Sound.play('click'); if ($('pets').hidden) openList(); else closeList(); });
      $('pets').addEventListener('click', e => { if (e.target.id === 'pets') closeList(); });
      DTC.UI.live('pets', () => { if (!naming) renderList(); }, ['day:start', 'money:change', 'pet:new', 'pet:change', 'pet:bond', 'pet:foster', 'pet:bring', 'pet:give', 'pet:gone', 'pet:dress', 'pet:grow']);
      DTC.UI.live('pet-card', () => { if (cardId && !naming) renderCard(); }, ['day:start', 'money:change', 'pet:change', 'pet:bond', 'pet:foster', 'pet:bring', 'pet:dress', 'pet:grow']);
      DTC.on('pet:tap', ({ id }) => {
        const p = P().get(id);
        if (!p) return;
        if (P().canPet(p)) doPet(p); else DTC.Sound.play('click');
        const line = P().talk(p);
        if (line) DTC.emit('pet:say', { pet: p, text: line });
        if (cardId !== id) openCard(id);
      });
      DTC.on('pet:pet', ({ text }) => DTC.UI.toast(text, 2500));
      DTC.on('pet:gone', ({ text }) => DTC.UI.toast(text, 5000));
      for (const ev of ['pet:foster', 'pet:bring', 'pet:give', 'pet:visit']) DTC.on(ev, ({ text }) => DTC.UI.toast(text, 4000));
      DTC.on('pet:remind', ({ text }) => DTC.UI.toast(text, 6000));
      DTC.on('pet:dress', ({ text }) => DTC.UI.toast(text, 5000));
      DTC.on('pet:grow', ({ text }) => { DTC.Sound.play('levelup'); DTC.UI.toast(text, 5000); });
      DTC.on('pet:xom', ({ pet }) => DTC.UI.toast(pet.name + ' làm thân với xóm: Thân xóm +1.', 3500));
      DTC.on('pet:skill', ({ pet, skill }) => { DTC.Sound.play('levelup'); DTC.UI.toast(pet.name + ' thân ' + skill.at + ': mở “' + skill.name + '”! ' + skill.text, 5000); });
      DTC.on('pet:new', ({ pet }) => { if (DTC.Render.where === 'home') setTimeout(() => { if (!DTC.UI.modalOpen) openCard(pet.id); }, 300); });
      DTC.on('home:tap', () => { closeCard(); });
      DTC.on('place:change', () => { closeCard(); closeList(); });
      window.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || DTC.UI.modalOpen || DTC.UI.typing(e)) return;
        if (!$('pets').hidden) closeList(); else if (cardId) closeCard();
      });
    },
    openCard,
    openList,
    close() { closeCard(); closeList(); },
  });
})();
