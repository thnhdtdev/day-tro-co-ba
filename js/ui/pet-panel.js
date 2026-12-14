// Giao diện thú cưng ở Nhà mình (logic js/systems/pets.js, cảnh js/gfx/pet-scene.js).
//   Nút "Thú cưng" ở thanh dưới khi đang ở nhà → bảng #pets: thú cưng đang nuôi (bấm để xem), nuôi thêm (tab Mèo / Chó / Chim,
//     xếp từ rẻ tới đắt; mua, hoặc chờ mèo cam), số chỗ. Sáo, vẹt biết nói: bấm vào lồng thì nói một câu ('pet:say').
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
  let cardId = null, naming = false, tab = 'meo';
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

  // ---------- Thẻ một con ----------
  function renderCard() {
    const box = $('pet-card'), p = cardId && P().get(cardId);
    if (!p) return closeCard();
    const k = P().kind(p), G = P().gearOf(p);
    box.innerHTML = '';
    box.appendChild(btn('tcard-x', '✕', closeCard));
    const head = el('div', 'vc-head');
    const f = el('div', 'vc-face'); f.appendChild(face(p)); head.appendChild(f);
    const info = el('div', 'vc-info');
    if (naming) {
      const row = el('div', 'pt-name');
      const inp = el('input', 'pt-input'); inp.value = p.name; inp.maxLength = 14;
      const ok = () => { if (P().rename(p, inp.value)) DTC.Sound.play('click'); naming = false; renderCard(); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') { naming = false; renderCard(); } });
      row.appendChild(inp);
      row.appendChild(btn('pill btn', 'Lưu', ok));
      info.appendChild(row);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    } else {
      const h = el('h3', null, p.name);
      h.appendChild(btn('pill btn pt-rename', 'Đổi tên', () => { naming = true; renderCard(); }));
      info.appendChild(h);
    }
    const sex = k.kind !== 'chim' && k.kind !== 'ca' && p.kind !== 'rua' ? (p.female ? ' · cái' + (p.fixed ? ' (đã triệt sản)' : '') : ' · đực') : '';
    info.appendChild(el('div', 'vc-sub', k.name + sex + ' · về nhà ' + DTC.Clock.label(p.since)));
    head.appendChild(info);
    box.appendChild(head);
    box.appendChild(bondBar(p));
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
    for (const s of k.skills) {
      const on = p.bond >= s.at;
      box.appendChild(el('div', 'rp-note' + (on ? ' next' : ''), (on ? '✓ ' : 'Thân ' + s.at + ': ') + s.name + '. ' + s.text));
    }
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
          if (P().gearBuy(p, slot, L).ok) { DTC.Sound.play('buy'); DTC.UI.toast(p.name + ' có ' + g.lv[L].name.toLowerCase() + '!'); renderCard(); }
        });
        b.disabled = !c.ok;
        if (!c.ok) b.title = c.why;
        ups.appendChild(b);
      }
      if (cur + 1 >= g.lv.length) ups.appendChild(el('span', 'rp-note', 'Tốt nhất rồi'));
      r.appendChild(ups);
      box.appendChild(r);
    }
    // thức ăn
    const fd = G.food, fr = el('div', 'rp-row'), fm = el('div', 'rp-mid');
    fm.appendChild(el('div', 'rp-name', 'Thức ăn: ' + fd.lv[p.gear.food].name));
    fm.appendChild(el('div', 'rp-note', 'Tiền ăn ' + U.moneyShort(P().foodOf(p)) + '/tháng (trừ cuối tháng). ' + fd.lv[1].name + ': ' + fd.lv[1].note + ', +1 Sang.'));
    fr.appendChild(fm);
    const tg = el('div', 'pt-ups');
    fd.lv.forEach((x, i) => { const b = btn('mg-tab' + (p.gear.food === i ? ' on' : ''), x.name, () => { if (p.gear.food !== i) { DTC.Sound.play('click'); P().setFood(p, i); renderCard(); } }); tg.appendChild(b); });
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
          renderCard();
        }
      });
      b.disabled = DTC.state.money < D().spay;
      r.appendChild(b);
      box.appendChild(r);
    }
    box.appendChild(el('p', 'rp-note', 'Sang từ ' + p.name + ': ' + P().sangOf(p) + '.'));
  }
  function doPet(p) {
    if (!P().pet(p)) return;
    DTC.Sound.play(P().typeOf(p) === 'meo' ? 'meo' : 'click');
    if (cardId === p.id) renderCard();
  }
  function openCard(id) {
    cardId = id; naming = false;
    $('pets').hidden = true;
    if (DTC.HomePanel) DTC.HomePanel.closeAll();
    $('pet-card').hidden = false;
    renderCard();
  }
  function closeCard() { cardId = null; naming = false; $('pet-card').hidden = true; }

  // ---------- Bảng Thú cưng ----------
  function renderList() {
    const card = $('pets-card');
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, 'Thú cưng'));
    h.appendChild(btn('pill btn mg-close', '✕', closeList));
    card.appendChild(h);
    card.appendChild(el('p', 'rp-note', 'Nhà đang nuôi ' + P().list.length + '/' + P().max + ' con (nhà to hơn nuôi được nhiều hơn). Tiền ăn ' + U.moneyShort(P().food) + '/tháng. Bấm vào con vật trong nhà để vuốt, mỗi ngày một lần (cá thì bấm Xem rồi Cho cá ăn).'));
    if (P().list.length) {
      const list = el('div', 'hd-people');
      for (const p of P().list) {
        const c = el('div', 'hd-person pt-row');
        const f = el('div', 'mg-face'); f.appendChild(face(p, 0.8)); c.appendChild(f);
        const info = el('div', 'mg-info');
        info.appendChild(el('div', 'hd-name', p.name));
        info.appendChild(el('div', 'mg-role', P().kind(p).name + ' · thân ' + Math.floor(p.bond) + (P().canPet(p) ? ' · chưa vuốt hôm nay' : '')));
        info.appendChild(btn('big-btn small alt mg-btn', 'Xem', () => { DTC.Sound.play('click'); openCard(p.id); }));
        c.appendChild(info);
        list.appendChild(c);
      }
      card.appendChild(list);
    } else card.appendChild(el('p', 'hd-quote', 'Nhà chưa nuôi con gì. Mua một bé ở dưới, hay chờ bé mèo cam trong xóm (hay nằm trên yên xe) một bữa theo về.'));

    card.appendChild(el('div', 'tcard-h', 'Nuôi thêm'));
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
      mid.appendChild(el('div', 'rp-note', k.note + ' Tiền ăn ' + U.moneyShort(k.food) + '/tháng.'));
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
      } else r.appendChild(el('span', 'rp-note pt-wait', P().has(id) ? 'Đang nuôi' : id === 'rua' ? 'Bà Chín cho' : 'Chờ nó theo về'));
      card.appendChild(r);
    }
    const foot = el('div', 'me-foot');
    foot.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); closeList(); }));
    card.appendChild(foot);
  }
  function openList() { closeCard(); if (DTC.HomePanel) DTC.HomePanel.closeAll(); renderList(); $('pets').hidden = false; }
  function closeList() { $('pets').hidden = true; }

  DTC.module('PetPanel', {
    init() {
      $('btn-pets').addEventListener('click', () => { DTC.Sound.play('click'); if ($('pets').hidden) openList(); else closeList(); });
      $('pets').addEventListener('click', e => { if (e.target.id === 'pets') closeList(); });
      DTC.UI.live('pets', renderList, ['day:start', 'money:change', 'pet:new', 'pet:change', 'pet:bond']);
      DTC.UI.live('pet-card', () => { if (cardId && !naming) renderCard(); }, ['day:start', 'money:change', 'pet:change', 'pet:bond']);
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
