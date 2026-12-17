// Thẻ phỏng vấn người xin việc (KICH-BAN-TUYEN-NGUOI.md Bước 2, logic js/systems/hire.js). Cùng kiểu thẻ xem phòng (viewing-card.js).
//   Mở bằng: bấm người có cái cặp trên đầu (js/gfx/hire-scene.js), hoặc nút Gặp ở bảng Người làm (xong thì quay lại bảng).
//   Hiện: chân dung, tên, tuổi, xin làm gì, bậc ★, câu tự giới thiệu, cảm giác (tính thật nhận rồi mới biết), nét riêng, lương đòi,
//   người đang làm việc đó (nhận người mới thì người cũ nghỉ). Nút: Nhận / Thay người cũ · Trả giá −10% · Cho về · Để sau.
//   Trả lời xong hiện câu đáp một lát rồi sang người kế tiếp (nếu còn), không thì đóng. Không dừng game.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const H = () => DTC.Hire;
  const k = U.moneyShort;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  let cur = null;                // { pid, c (bản giữ lại khi người đó đã đi / đã nhận), reply, mood, busy, back (mở từ bảng Người làm: vị trí để quay lại) }

  function render() {
    const box = $('interview'), Hr = H();
    const c = cur && (Hr.cand(cur.pid) || (cur.busy && cur.c));
    if (!c) return close();
    const list = Hr.cands();
    box.innerHTML = '';

    const head = el('div', 'vc-head');
    const face = el('div', 'vc-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(c.look, cur.mood || 'binh'), 0.6));
    head.appendChild(face);
    const info = el('div', 'vc-info');
    info.appendChild(el('h3', null, cap(c.call)));
    info.appendChild(el('p', 'vc-sub', 'Xin làm: ' + Hr.roleName(c.role).toLowerCase() + ' · ' + c.age + ' tuổi'));
    info.appendChild(el('p', 'vc-sub iv-tier', Hr.stars(c.tier) + ' ' + Hr.tier(c.tier).name));
    if (c.known) info.appendChild(el('p', 'vc-sub vc-special', '★ Người quen' + (c.note ? ': ' + c.note : '')));
    head.appendChild(info);
    if (list.length > 1 && !cur.busy) {
      const i = Math.max(0, list.indexOf(list.find(x => x.pid === c.pid))), nav = el('div', 'vc-nav');
      nav.appendChild(btn('pill btn', '‹', () => open(list[(i - 1 + list.length) % list.length].pid, cur.back)));
      nav.appendChild(el('span', null, (i + 1) + '/' + list.length));
      nav.appendChild(btn('pill btn', '›', () => open(list[(i + 1) % list.length].pid, cur.back)));
      head.appendChild(nav);
    }
    box.appendChild(head);

    box.appendChild(el('p', 'vc-say' + (cur.reply ? ' reply' : ''), '“' + (cur.reply || c.intro) + '”'));
    if (cur.busy) return;

    if (!c.known && c.vibe) box.appendChild(el('p', 'vc-trait', 'Cảm giác: ' + c.vibe.toLowerCase() + '. (Tính thật nhận làm rồi mới biết.)'));
    const tr = Hr.trait(c.trait);
    if (tr) box.appendChild(el('p', 'vc-trait iv-trait', '✦ ' + tr.name + ': ' + tr.text.toLowerCase() + '.'));
    const T = Hr.tier(c.tier);
    box.appendChild(el('p', 'vc-hint', 'Làm được ' + (T.eff === 1 ? 'như người thường' : T.eff < 1 ? 'ít hơn người thường (×' + String(T.eff).replace('.', ',') + ')' : 'nhiều hơn người thường (×' + String(T.eff).replace('.', ',') + ')')
      + '. ' + (c.role === 'tiem' ? 'Tự tính tiền cho khách, ghi sổ / mặc cả theo lời dặn.' : DTC.Staff.info(c.role).fx[0] + '.')));

    box.appendChild(el('div', 'vc-label', 'Lương đòi'));
    const pr = el('div', 'vc-price');
    pr.appendChild(el('span', 'vc-money', k(c.wage) + '/tháng'));
    pr.appendChild(el('span', 'vc-fair', 'Lương thường việc này: ' + k(Hr.baseWage(c.role)) + ' (bậc Lành nghề). Trả cuối tháng theo ngày làm.'));
    box.appendChild(pr);

    const w = Hr.worker(c.role);
    if (w) box.appendChild(el('p', 'vc-hint iv-old', 'Đang có ' + w.call + ' ' + Hr.stars(w.tier) + ' làm việc này, lương ' + k(w.wage) + '. Nhận người mới thì ' + w.call + ' nghỉ.'));

    const acts = el('div', 'vc-actions');
    acts.appendChild(btn('big-btn', w ? 'Thay người cũ' : 'Nhận', () => act(() => Hr.take(c.pid))));
    acts.appendChild(btn('big-btn alt', 'Trả giá −' + Math.round(DTC.data.hire.haggle.pct * 100) + '%', () => act(() => Hr.haggle(c.pid))));
    acts.appendChild(btn('big-btn alt', 'Cho về', () => {
      DTC.Sound.play('click');
      const keep = c;
      cur.busy = true;
      Hr.dismiss(c.pid);
      done(keep, 'Dạ, vậy thôi. Chào anh chủ.', 'buon', 1000);
    }));
    box.appendChild(acts);
    const later = btn('big-btn small alt iv-later', 'Để sau', () => { DTC.Sound.play('click'); close(); });
    box.appendChild(later);
  }

  // Nhận / trả giá: hiện câu đáp rồi sang người kế
  function act(fn) {
    const c = H().cand(cur.pid);
    cur.busy = true;                       // nhận / bỏ về thì người đó rời danh sách (hire:change): đừng để thẻ tự đóng giữa chừng
    const res = fn();
    if (!res || !res.ok) { cur.busy = false; if (res && res.why) DTC.UI.toast(res.why, 2500); return; }
    const Hr = H();
    if (res.result === 'leave') { DTC.Sound.play('click'); done(c, 'Lương vậy thấp quá anh chủ ơi. Thôi ' + c.self + ' kiếm chỗ khác.', 'buon', 1400); return; }
    DTC.Sound.play('party');
    const p = res.person, quote = (p.nam ? DTC.data.staff.nam.intro : Hr.say(p, DTC.data.hire.hire[c.role])).replace(/[“”]/g, '');
    const pre = res.result === 'yes' ? 'Dạ, ' + k(res.wage) + ' cũng được. ' : res.result === 'sour' ? 'Thôi… ' + k(res.wage) + ' thì ' + p.self + ' cũng làm. ' : '';
    DTC.UI.toast(cap(p.call) + ' nhận làm ' + Hr.roleName(c.role).toLowerCase() + '. Làm rồi mới biết: ' + Hr.mood(p.mood).name.toLowerCase() + '.', 4500);
    done(c, pre + quote, res.result === 'sour' ? 'binh' : 'vui', 1600);
  }

  function done(c, reply, mood, ms) {
    cur.c = c; cur.reply = reply; cur.mood = mood; cur.busy = true;
    render();
    const back = cur.back;
    setTimeout(() => {
      if (!cur || !cur.busy) return;
      const list = H().cands(), nx = list.find(x => back ? x.role === back : true);
      if (nx && !$('interview').hidden) open(nx.pid, back);
      else { close(); if (back) DTC.HirePanel.open(back); }
    }, ms);
  }

  function open(pid, back) {
    const c = H().cand(pid);
    if (!c) return;
    cur = { pid, c, reply: null, mood: 'binh', busy: false, back: back || null };
    $('interview').hidden = false;
    render();
  }

  function close() { cur = null; $('interview').hidden = true; }

  DTC.module('HireCard', {
    init() {
      DTC.on('scene:tap', () => { if (cur && !cur.busy) close(); });       // bấm ra ngoài (vào cảnh): đóng
      DTC.on('hire:change', () => { if (cur && !cur.busy && !H().cand(cur.pid)) close(); });   // người đó đợi lâu bỏ về
      for (const ev of ['viewer:tap', 'person:tap', 'room:tap']) DTC.on(ev, () => { if (cur && !cur.busy) close(); });   // bấm người / phòng khác: nhường thẻ kia
    },
    open,
    close,
    get isOpen() { return !!cur; },
  });
})();
