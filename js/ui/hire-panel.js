// Bảng Người làm (KICH-BAN-TUYEN-NGUOI.md, logic js/systems/hire.js). Mở từ Nâng cấp → Người làm, hoặc bảng tiệm → Người trông tiệm.
//   Mỗi vị trí một phần: người đang làm (bậc ★, tính cách, lương, Cho nghỉ bấm 2 lần) · đang tìm · người xin việc đang chờ (Nhận / Trả giá / Cho về)
//   · nút kênh tìm người (vị trí trống thì hiện sẵn, đã có người thì bấm "Tìm người thay").
//   Bảng không dừng game (DTC.UI.live). Báo tin người tới / về / nhận làm bằng toast.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const H = () => DTC.Hire;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const k = U.moneyShort;
  let focus = null, fireSure = null, more = {}, group = 'day';   // group: 'day' (tiệm + dãy trọ) · 'quan' (quán cơm KCN) · 'cafe' (cà phê sách Làng ĐH) · 'cantin' (căn tin Phố TT)
  const SHOP_GROUPS = ['quan', 'cafe', 'cantin', 'oc'];
  const hh = h => Math.floor(h) + 'g' + (h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : '');
  function hours(list) {   // [[21, 24], [0, 6]] → 21g–6g
    const L = list.map(x => x.slice()), i = L.findIndex(x => x[1] === 24), j = L.findIndex(x => x[0] === 0);
    if (i >= 0 && j >= 0 && i !== j) { L[i][1] = L[j][1]; L.splice(j, 1); }
    return L.map(([a, b]) => hh(a) + '–' + hh(b)).join(', ');
  }
  const pic = look => { const p = el('div', 'up-pic hm-pic'); p.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(look, 'vui'), 0.5)); return p; };
  const fxText = id => id === 'tiem'
    ? 'Tự tính tiền cho khách, ghi sổ / mặc cả theo lời dặn (dặn ở bảng tiệm), từ tiệm cấp 4 tự nhập hàng buổi tối.'
    : H().isQ(id) ? H().fxLines(id).join(' · ') + '. Làm theo giờ mở cửa quán.'
    : DTC.Staff.info(id).fx.join(' · ') + '. Giờ làm ' + hours(DTC.Staff.info(id).hours) + '.';

  function render() {
    const card = $('hire-card'), Hr = H();
    card.innerHTML = '';
    const h = el('div', 'mg-head');
    h.appendChild(el('h2', null, group === 'quan' ? 'Người làm ' + DTC.Quan.data.short.toLowerCase() : group === 'cafe' ? 'Người làm ' + DTC.Cafe.data.short.toLowerCase() : group === 'cantin' ? 'Người làm ' + DTC.Cantin.data.short.toLowerCase() : group === 'oc' ? 'Người làm ' + DTC.Oc.data.short.toLowerCase() : 'Người làm'));
    h.appendChild(btn('pill btn mg-close', '✕', close));
    card.appendChild(h);
    const T = DTC.data.hire.tiers;
    card.appendChild(el('p', 'rp-note', 'Mỗi việc một người. Lương trả cuối tháng theo ngày làm. Bậc tay nghề: ' + T.map(t => '★'.repeat(t.star) + ' ' + t.name).join(' · ')
      + '. Bậc cao làm được nhiều hơn, lương cũng cao hơn. Tính cách thật phải nhận làm rồi mới biết.'));
    // Chương 4: mỗi dãy người làm riêng, tìm người thì người ta tới dãy đang đứng (trông tiệm: tiệm ở hẻm 47)
    if (group === 'quan') card.appendChild(el('p', 'rp-note hr-prop', '🍚 Chưa có ai thì mình tự múc, tự thu, tự dọn. Người xin việc tới đợi trong quán.'));
    else if (group === 'cafe') card.appendChild(el('p', 'rp-note hr-prop', '☕ Chưa có ai thì mình tự thu tiền, tự pha, tự mang, tự dọn. Có đủ Thu ngân + Pha chế thì mình đi vắng quán vẫn mở. Người xin việc đứng đợi trước quán.'));
    else if (group === 'cantin') card.appendChild(el('p', 'rp-note hr-prop', '🏢 Chưa có ai thì mình tự bán, tự dọn. Có đủ Thu ngân + Barista thì mình đi vắng căn tin vẫn mở. Lương cao hơn quán khác vì khách văn phòng khó tính, mà người giỏi cũng dễ tìm hơn. Thứ Bảy, Chủ nhật toà vắng: người làm nghỉ, không tính công. Người xin việc đứng đợi ngoài cửa kính.' + (DTC.CantinRoof && DTC.CantinRoof.built ? ' 🌃 Sân thượng: có Pha chế sân thượng thì mình vắng (hay đứng căn tin dưới) sân thượng vẫn mở buổi tối; người làm sân thượng làm cả cuối tuần, nghỉ thứ Hai.' : '')));
    else if (group === 'oc') card.appendChild(el('p', 'rp-note hr-prop', '🐌 Chú Hai luôn đứng bếp. Chưa có ai thì mình tự bưng, tự thu, tự dọn; mình đi vắng thì chú bán một mình (×0,7). Có chạy bàn, dọn rửa thì vắng chủ vẫn bán khá, chú đỡ mệt. Lương trừ vào lời trước khi chia đôi với chú. Người xin việc đứng đợi trên vỉa hè quán.'));
    else if (DTC.Props.many) card.appendChild(el('p', 'rp-note hr-prop', '🏠 Người làm dãy trọ của ' + DTC.Props.title() + '. Muốn tìm người cho dãy khác thì qua dãy đó (Bản đồ) rồi mở bảng này.'));
    let lockedDay = false;
    for (const r of DTC.data.hire.roles) {
      if (Hr.groupOf(r.id) !== group) continue;
      if (!Hr.open(r.id)) {
        if (r.id === 'tiem') card.appendChild(el('div', 'rp-note hr-lock', '🔒 Trông tiệm: mở khi tiệm tạp hoá lên cấp ' + DTC.data.shop.staff.from + '.'));
        else if (r.id === 'v-bep') card.appendChild(el('div', 'rp-note hr-lock', '🔒 Bếp: mở khi căn tin có bếp (Nâng cấp → Bếp).'));
        else if (r.id === 'v-rnuong') { if (DTC.CantinRoof && DTC.CantinRoof.built) card.appendChild(el('div', 'rp-note hr-lock', '🔒 Đứng bếp nướng sân thượng: mở khi sân thượng có bếp nướng (Sân thượng → Nâng cấp → Bếp nướng).')); }
        else if (r.id === 'o-nuong') card.appendChild(el('div', 'rp-note hr-lock', '🔒 Đứng lò: mở khi quán có lò nướng (Nâng cấp → Lò nướng).'));
        else if (Hr.groupOf(r.id) === 'oc') { if (r.id === 'o-ban') card.appendChild(el('div', 'rp-note hr-lock', '🔒 Cho chú Hai thuê chỗ thì chú tự lo người làm. Hùn với chú mới thuê người được.')); }
        else if (group === 'day') lockedDay = true;   // việc quán khác chưa mở (sân thượng chưa thuê…): bỏ qua, đừng báo nhầm "mở ở Chương 3"
        continue;
      }
      card.appendChild(role(r));
    }
    if (lockedDay) card.appendChild(el('div', 'rp-note hr-lock', '🔒 Quản lý, thợ sửa, dọn vệ sinh, bảo vệ đêm cho dãy trọ: mở ở Chương 3.'));
    if (focus) {
      const f = card.querySelector('[data-role="' + focus + '"]');
      focus = null;
      if (f && f.scrollIntoView && f.previousElementSibling && f.previousElementSibling.classList.contains('hr-role')) setTimeout(() => f.scrollIntoView({ block: 'start' }), 0);   // vị trí đầu tiên thì khỏi cuộn (giữ tiêu đề)
    }
  }

  function role(r) {
    const Hr = H(), box = el('div', 'hr-role'), w = Hr.worker(r.id), hunt = Hr.hunt(r.id), cands = Hr.cands(r.id);
    box.dataset.role = r.id;
    box.appendChild(el('div', 'tcard-h', r.name + (w ? '' : ' · đang trống')));
    box.appendChild(el('div', 'rp-note next', fxText(r.id)));
    if (w) box.appendChild(worker(r, w));
    if (hunt) {
      const c = Hr.channel(hunt.ch);
      box.appendChild(el('div', 'rp-note hr-hunt', '⏳ ' + c.did + ': còn ' + hunt.at.length + ' người sẽ tới' + (hunt.at.length ? ' trong khoảng ' + Math.max(1, Math.ceil(hunt.at[hunt.at.length - 1] - Hr.now())) + ' ngày' : '') + '.'));
    }
    for (const c of cands) box.appendChild(cand(r, c, !!w));
    if (!hunt) {
      if (!w || more[r.id]) box.appendChild(channels(r));
      else box.appendChild(btn('big-btn small alt hr-more', 'Tìm người thay', () => { DTC.Sound.play('click'); more[r.id] = true; render(); }));
    }
    return box;
  }

  // Người làm quán (Bước 2C): mệt, ngày nghỉ tuần, cho về nghỉ hôm nay, người thuê làm thêm
  function quanBits(id, w, mid) {
    const QS = H().staffOf(id), T = QS.tiredData, t = Math.round(w.tired || 0), why = QS.away(id);
    const bar = el('div', 'hr-tired' + (t >= T.sick ? ' bad' : t >= T.slow ? ' warn' : ''));
    const fill = el('span'); fill.style.width = t + '%'; bar.appendChild(fill);
    const line = el('div', 'rp-note' + (t >= T.slow ? ' sv-warn' : ''));
    line.appendChild(el('span', null, 'Mệt ' + t + '%'));
    line.appendChild(bar);
    line.appendChild(el('span', null, t >= T.sick ? 'mệt lả, làm chậm hẳn, dễ xin nghỉ' + (t >= T.quit ? ', cuối tháng có khi nghỉ luôn' : '') : t >= T.slow ? 'hơi đuối, làm chậm lại' : 'còn khoẻ'));
    mid.appendChild(line);
    const off = QS.offDays(id), bits = [], fixed = QS.fixedOffFor ? QS.fixedOffFor(id) : QS.fixedOff;
    if (w.lua) bits.push(DTC.Quan.lua && DTC.Quan.lua.path === 'hun' ? 'chị Lụa hùn quán: không lương, cuối tháng chia đôi lời lỗ, khách quen của chị theo qua' : 'chị Lụa về làm bếp trưởng: khách quen của chị theo qua');
    else if (w.bao) bits.push('em Bảo phụ quán: chăm, hè ở lại làm, chỉ nghỉ mùa thi');
    else if (w.tenant && QS === DTC.CafeStaff) bits.push('sinh viên dãy Làng ĐH làm thêm, nghỉ mùa thi (tháng 12, 6) và hè về quê (tháng 6–7)');
    else if (w.tenant && QS === DTC.OcStaff) bits.push('người thuê ' + (DTC.Props.title ? DTC.Props.title(w.tenantProp) : 'trong hẻm') + ' làm thêm buổi tối, trừ vào tiền phòng');
    else if (w.tenant) bits.push('người thuê dãy KCN làm thêm, có bữa xưởng tăng ca không tới');
    bits.push(fixed || (off.length ? 'nghỉ tuần các ngày ' + off.join(', ') : 'không có ngày nghỉ, làm cả tháng'));
    if (why) bits.push('hôm nay ' + QS.awayText(id));
    mid.appendChild(el('div', 'rp-note', cap(bits.join(' · ')) + '.'));
    const acts = el('div', 'hr-qacts');
    if (!fixed) acts.appendChild(btn('pill btn', off.length ? 'Bỏ ngày nghỉ tuần' : 'Cho nghỉ mỗi tuần một ngày', () => { DTC.Sound.play('click'); QS.setOff(id, !off.length); render(); }));
    if (!why) acts.appendChild(btn('pill btn', 'Cho về nghỉ hôm nay', () => { DTC.Sound.play('click'); if (QS.sendHome(id)) DTC.UI.toast(cap(w.call) + ' về nghỉ, mai đỡ mệt. Hôm nay không tính công.', 3500); render(); }));
    mid.appendChild(acts);
  }

  function worker(r, w) {
    const Hr = H(), row = el('div', 'up-row'), mid = el('div', 'rp-mid'), m = DTC.state.time.m;
    row.appendChild(pic(Hr.lookOf(r.id)));
    mid.appendChild(el('div', 'rp-name', cap(w.call) + (w.known || w.old ? ' (người quen)' : '') + ' · ' + Hr.stars(w.tier) + ' ' + Hr.tier(w.tier).name + ' · ' + (w.lua && !w.wage ? 'hùn 50/50' : k(w.wage) + '/tháng') + (w.tenant && !w.lua ? ' (trừ tiền phòng)' : '')));
    const tr = Hr.trait(w.trait);
    const bits = [Hr.mood(w.mood).name, (m - (w.since != null ? w.since : m) > 0 ? 'làm ' + (m - w.since) + ' tháng' : 'mới vô làm'), 'tháng này ' + w.days + ' ngày (' + k(Hr.wageFor(r.id, w.days)) + ')'];
    if (w.skipDay === DTC.state.time.day) bits.push('hôm nay nghỉ ngang');
    if (w.quitAt != null) bits.push('cuối tháng nghỉ');
    if (w.sour) bits.push('hơi buồn vì bị bớt lương');
    const top = DTC.data.hire.tiers.length - 1, G = DTC.data.hire.grow;
    if (!w.nam && w.tier < top) {
      const left = (G.months[w.mood] || G.months.thuong) - (m - (w.lvM != null ? w.lvM : w.since != null ? w.since : m));
      bits.push(left <= 0 ? 'sắp lên ' + Hr.tier(w.tier + 1).name : 'lên ' + Hr.tier(w.tier + 1).name + ' sau khoảng ' + left + ' tháng');
    } else if (!w.nam) bits.push('tay nghề cao nhất rồi');
    mid.appendChild(el('div', 'rp-note', bits.join(' · ') + '.'));
    if (tr) mid.appendChild(el('div', 'rp-note hr-trait', '✦ ' + tr.name + ': ' + tr.text.toLowerCase() + '.'));
    if (Hr.isQ(r.id)) quanBits(r.id, w, mid);
    row.appendChild(mid);
    const sure = fireSure === r.id;
    row.appendChild(btn('big-btn small alt', sure ? 'Bấm lần nữa để cho nghỉ' : 'Cho nghỉ', () => {
      if (!sure) { fireSure = r.id; DTC.Sound.play('click'); render(); return; }
      fireSure = null;
      const text = w.nam ? 'Ông Năm: “Ừ, có gì hư cứ kêu tui.”' : cap(w.call) + ': ' + Hr.say(w, DTC.data.hire.fire[r.id] || DTC.data.hire.fire.tiem);
      const ok = Hr.fireWorker(r.id);
      if (ok) { DTC.Sound.play('click'); if (r.id !== 'tiem') DTC.UI.toast(text, 4500); render(); }
    }));
    return row;
  }

  function cand(r, c, filled) {
    const Hr = H(), row = el('div', 'up-row hr-cand'), mid = el('div', 'rp-mid');
    row.appendChild(pic(c.look));
    mid.appendChild(el('div', 'rp-name', cap(c.call) + ', ' + c.age + ' tuổi · ' + Hr.stars(c.tier) + ' ' + Hr.tier(c.tier).name + ' · đòi ' + k(c.wage) + '/tháng'));
    if (c.known || c.old) mid.appendChild(el('div', 'rp-note hr-known', (c.old ? '★ Người quen cũ: ' : '★ Người quen: ') + c.note));
    else mid.appendChild(el('div', 'rp-note', 'Cảm giác: ' + c.vibe.toLowerCase() + '.'));
    const tr = Hr.trait(c.trait);
    if (tr) mid.appendChild(el('div', 'rp-note hr-trait', '✦ ' + tr.name + ': ' + tr.text.toLowerCase() + '.'));
    const left = c.leaveAt - Hr.now();
    mid.appendChild(el('div', 'rp-note sv-warn', (c.role === 'tiem' ? 'Đứng chờ trước tiệm. ' : Hr.groupOf(c.role) === 'cafe' ? 'Đứng đợi trước quán. ' : Hr.groupOf(c.role) === 'cantin' ? 'Đứng đợi ngoài cửa kính căn tin. ' : Hr.groupOf(c.role) === 'oc' ? 'Đứng đợi trên vỉa hè quán ốc (từ 17h). ' : Hr.isQ(c.role) ? 'Đợi trong quán. ' : 'Đứng chờ ở cổng. ') + (left < 1 ? 'Sắp về, gặp lẹ.' : 'Đợi thêm khoảng ' + Math.ceil(left) + ' ngày.')));
    row.appendChild(mid);
    row.appendChild(btn('big-btn small' + (filled ? ' alt' : ''), 'Gặp', () => { DTC.Sound.play('click'); more[r.id] = false; close(); DTC.ShopPanel.close(); DTC.HireCard.open(c.pid, r.id); }));
    return row;
  }

  function channels(r) {
    const Hr = H(), box = el('div', 'hr-ch');
    box.appendChild(el('div', 'rp-note', 'Tìm người:'));
    for (const c of DTC.data.hire.channels) {
      const chk = Hr.huntCheck(r.id, c.id), n = Hr.count(c.id);
      const d = c.id === 'trungtam' ? 'sáng mai' : c.days[0] === c.days[1] ? c.days[0] + ' ngày' : c.days[0] + '–' + c.days[1] + ' ngày';
      const b = btn('hr-ch-btn', '', () => {
        const res = Hr.startHunt(r.id, c.id);
        if (!res.ok) { DTC.UI.toast(res.why, 2500); return; }
        DTC.Sound.play(c.cost ? 'buy' : 'click');
        DTC.UI.toast(c.did + '. ' + n + ' người sẽ tới trong ' + d + '.', 3500);
        render();
      });
      b.appendChild(el('b', null, c.name + ' · ' + (c.cost ? k(c.cost) : 'miễn phí')));
      b.appendChild(el('span', null, n + ' người, ' + d + '. ' + (chk.lock ? chk.why + '.' : c.note)));
      b.disabled = !chk.ok;
      if (!chk.ok) b.title = chk.why;
      box.appendChild(b);
    }
    return box;
  }

  function close() { $('hire').hidden = true; fireSure = null; more = {}; }

  DTC.module('HirePanel', {
    init() {
      $('hire').addEventListener('click', e => { if (e.target.id === 'hire') close(); });   // bấm ra ngoài: đóng
      DTC.UI.live('hire', render, ['day:start', 'money:change', 'hire:change', 'staff:change', 'quanStaff:change', 'cafeStaff:change', 'cantinStaff:change', 'cantin:upgrade', 'ocStaff:change', 'oc:upgrade', 'oc:start', 'shop:hire', 'shop:fire', 'chapter:start', 'shop:upgrade']);
      DTC.on('hire:arrive', ({ cand: c }) => {
        const ask = c.old ? 'Người quen cũ tới xin làm ' : 'Có người tới xin làm ';   // bán dãy: người làm quán cũ (Hire.oldCheck)
        // Chương 4: người tới dãy khác chỗ mình đứng thì ghi tên dãy, gặp bằng bảng Người làm khi tới đó
        const P = DTC.Props, at = c.prop || P.home, there = P.many && at !== P.standing;
        if (H().groupOf(c.role) === 'cantin') { DTC.UI.toast(ask + H().roleName(c.role).toLowerCase() + (/^v-r/.test(c.role) ? '' : ' căn tin') + ': ' + c.call + ' ' + H().stars(c.tier) + ', đang đứng đợi ngoài cửa kính. ' + (DTC.Cantin.inside ? 'Bấm vào để gặp.' : 'Vào căn tin để gặp.'), 5000); return; }
        if (H().groupOf(c.role) === 'oc') { DTC.UI.toast(ask + H().roleName(c.role).toLowerCase() + ' quán ốc: ' + c.call + ' ' + H().stars(c.tier) + ', đang đứng đợi trên vỉa hè quán. ' + (DTC.Oc.inside ? 'Bấm vào để gặp.' : 'Vào quán ốc (từ 17h) để gặp.'), 5000); return; }
        if (H().groupOf(c.role) === 'cafe') { DTC.UI.toast(ask + H().roleName(c.role).toLowerCase() + ' ' + DTC.Cafe.data.short.toLowerCase() + ': ' + c.call + ' ' + H().stars(c.tier) + ', đang đứng đợi trước quán. ' + (DTC.Cafe.inside ? 'Bấm vào để gặp.' : 'Vào quán để gặp.'), 5000); return; }
        if (H().isQ(c.role)) { DTC.UI.toast(ask + H().roleName(c.role).toLowerCase() + ' ' + DTC.Quan.data.short.toLowerCase() + ': ' + c.call + ' ' + H().stars(c.tier) + ', đang đợi trong quán. ' + (DTC.Quan.inside ? 'Bấm vào để gặp.' : 'Vào quán để gặp.'), 5000); return; }
        DTC.UI.toast(ask + H().roleName(c.role).toLowerCase() + ': ' + c.call + ' ' + H().stars(c.tier) + ', đang đứng ' + (c.role === 'tiem' ? 'trước tiệm' : 'ở cổng') + (there ? ' ' + P.short(at) + '. Qua đó để gặp.' : '. Bấm vào để gặp.'), 5000);
      });
      DTC.on('hire:leave', ({ cand: c, haggle }) => { if (!haggle) DTC.UI.toast(H().say(c, DTC.data.hire.leave), 3500); });
      DTC.on('hire:sulk', () => DTC.UI.toast('Chú Bảy hơi buồn vì mình không nhận cháu chú. (Thân chú Bảy −' + DTC.data.hire.refer.sulk + ')', 4500));
    },
    // roleId: cuộn tới việc đó · 'quan' (hoặc mã 'q-…'): người làm quán cơm · 'cafe' (hoặc 'c-…'): người làm cà phê sách · 'cantin' (hoặc 'v-…'): căn tin · 'oc' (hoặc 'o-…'): quán ốc
    open(roleId) {
      group = SHOP_GROUPS.includes(roleId) ? roleId : H().groupOf(roleId);
      focus = roleId && !SHOP_GROUPS.includes(roleId) ? roleId : null;
      render(); $('hire').hidden = false;
    },
    close,
  });
})();
