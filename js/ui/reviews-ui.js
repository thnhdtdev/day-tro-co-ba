// Màn hình nhóm review: trông như một nhóm mạng xã hội (tên nhóm bịa, không dùng thương hiệu thật).
// Mỗi bài: ảnh đại diện, tên, sao, nội dung, lượt thích, 2 bình luận. Bài tìm khách của chủ trọ (p.ad) không có sao.
// Chương 3 Bước 6: phần "Tìm khách" trên đầu (js/systems/ads.js): bảng "Còn phòng", đăng nhóm, giảm giá tháng đầu.
// Thanh tên nhóm dính trên cùng khi cuộn, có nút ✕ đóng (người chơi báo: nhiều bài thì phải lướt hết xuống mới tới nút Đóng).
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const U = DTC.util;
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const row = (name, note, button) => {
    const r = el('div', 'rp-row'), mid = el('div', 'rp-mid');
    mid.appendChild(el('div', 'rp-name', name));
    if (note) mid.appendChild(el('div', 'rp-note', note));
    r.appendChild(mid);
    if (button) r.appendChild(button);
    return r;
  };
  let jump = false;                                  // mở từ nút Xem phòng: cuộn tới phần Tìm khách

  // Phần "Tìm khách" (Chương 3)
  function ads(card) {
    const A = DTC.Ads, AD = DTC.data.ads, s = DTC.state;
    if (!A.on) return;
    const box = el('div', 'rv-post rv-ads');
    box.id = 'rv-ads';
    box.appendChild(el('div', 'rv-name', 'Tìm khách'));
    const empty = DTC.Viewing.emptyRooms();
    box.appendChild(el('p', 'rp-note', empty.length ? 'Đang trống: ' + empty.map(id => DTC.Apts.short(id)).join(', ') + '.' : 'Dãy đang kín phòng, chưa cần tìm khách.'));
    const act = (ok, msg) => { if (!ok) return; DTC.Sound.play('buy'); DTC.UI.toast(msg, 3500); render(); };

    // Bảng "CÒN PHÒNG"
    const ga = DTC.BigEvents.metroRunning ? ' Metro chạy rồi: bảng ghi thêm "Gần ga metro 5 phút", ×' + String(AD.sign.metroTrickle).replace('.', ',') + ' nữa.' : '';
    let b;
    if (!s.ads.sign) {
      b = btn('big-btn small', 'Treo ' + U.moneyShort(AD.sign.price), () => act(A.buySign(), 'Đã treo bảng "CÒN PHÒNG" ở cổng'));
      b.disabled = s.money < AD.sign.price;
    } else b = el('span', 'rp-note', A.signUp ? '✓ Đang treo' : 'Kín phòng, đã gỡ');
    box.appendChild(row('Bảng "CÒN PHÒNG" ở cổng', 'Người xem ghé giữa tháng ×' + String(AD.sign.trickle).replace('.', ',') + '. Kín phòng tự gỡ, trống lại tự treo, khỏi trả thêm.' + ga, b));

    // Đăng nhóm review
    const why = A.whyNotPost(), P = AD.post;
    const pb = btn('big-btn small', why === 'cho' ? 'Còn ' + A.postWait + ' ngày' : why === 'duNguoi' ? 'Đủ người hẹn' : 'Đăng ' + U.moneyShort(P.price), () => {
      const r = A.post();
      if (r) act(true, r.added ? 'Đã đăng bài! ' + r.added + ' người hẹn ghé xem trong ' + P.days + ' ngày tới' + (r.bad ? '. Mà có người vô bình luận chê…' : '') : 'Đã đăng bài, mà chưa ai hẹn ghé');
    });
    pb.disabled = !!why;
    box.appendChild(row('Đăng nhóm review', P.days + ' ngày tới mỗi phòng trống +1 người xem' + (s.rep >= P.starsBonus ? ' (đang từ ' + P.starsBonus + '★: +1 nữa)' : ', từ ' + P.starsBonus + '★ thêm +1')
      + '. Mỗi tuần đăng một lần.' + (s.rep < P.badBelow ? ' Đang dưới ' + P.badBelow + '★: dễ có người vô chê.' : ''), pb));

    // Giảm giá tháng đầu
    const PR = AD.promo;
    box.appendChild(row('Giảm giá tháng đầu', 'Bật cho phòng trống: người xem ×' + PR.viewers + ', dễ chốt hơn (+' + Math.round((PR.priceMul - 1) * 100) + '% giá chịu). Người thuê kế tiếp trả '
      + Math.round((1 - PR.cut) * 100) + '% tháng đầu rồi tự tắt. Tháng sau trả đủ, có người than "tưởng rẻ".'));
    if (empty.length) {
      const pills = el('div', 'vc-rooms');
      for (const id of empty) {
        const on = A.promoOn(id);
        pills.appendChild(btn('pill btn' + (on ? ' on' : ''), (on ? '✓ ' : '') + DTC.Apts.short(id) + ' −' + Math.round(PR.cut * 100) + '%', () => { DTC.Sound.play('click'); A.togglePromo(id); render(); }));
      }
      box.appendChild(pills);
    }
    card.appendChild(box);
  }

  const starStr = n => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));

  function render() {
    const card = $('reviews-card'), s = DTC.state;
    card.innerHTML = '';
    const head = el('div', 'rv-head'), words = el('div', 'rv-words');
    words.appendChild(el('div', 'rv-group', 'Review Phòng Trọ Hẻm 47'));
    words.appendChild(el('div', 'rv-meta', 'Nhóm công khai · 12,4K thành viên · Dãy Trọ Cô Ba: ' + s.rep.toFixed(1).replace('.', ',') + '★'));
    head.appendChild(words);
    const x = btn('pill btn mg-close rv-x', '✕', close);
    x.setAttribute('aria-label', 'Đóng');
    head.appendChild(x);
    card.appendChild(head);
    ads(card);
    const list = DTC.Reviews.list();
    if (!list.length) card.appendChild(el('p', 'me-note', 'Chưa có bài nào về dãy trọ. Người thuê dọn đi hoặc có chuyện gì là sẽ có người đăng.'));
    for (const p of list) {
      const post = el('div', 'rv-post');
      const top = el('div', 'rv-top');
      const face = el('div', 'rv-face');
      if (p.ad) post.classList.add('rv-mine');
      if (p.look) face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(p.look, p.stars >= 3.5 ? 'vui' : p.stars < 2.5 ? 'gian' : 'binh'), 0.32));
      top.appendChild(face);
      const who = el('div');
      who.appendChild(el('div', 'rv-name', cap(p.call)));
      who.appendChild(el('div', 'rv-meta', 'Tháng ' + DTC.Clock.monthOf(p.m) + (p.ad ? ' · chủ trọ · bài tìm khách' : ' · đã ở Dãy Trọ Cô Ba')));
      top.appendChild(who);
      post.appendChild(top);
      if (!p.ad) post.appendChild(el('div', 'rv-stars' + (p.stars < 2.5 ? ' bad' : ''), starStr(p.stars)));
      post.appendChild(el('p', 'rv-text', p.text));
      post.appendChild(el('div', 'rv-meta', '♥ ' + p.likes + ' · ' + p.comments.length + ' bình luận'));
      for (const c of p.comments) {
        const cm = el('div', 'rv-cmt');
        cm.appendChild(el('b', null, c.name + ' '));
        cm.appendChild(el('span', null, c.text));
        post.appendChild(cm);
      }
      card.appendChild(post);
    }
    const foot = el('div', 'me-foot');
    const b = el('button', 'big-btn', 'Đóng');
    b.type = 'button';
    b.addEventListener('click', close);
    foot.appendChild(b);
    card.appendChild(foot);
    if (jump) { jump = false; const a = $('rv-ads'); if (a) a.scrollIntoView({ block: 'start' }); }
  }

  function close() { DTC.Sound.play('click'); $('reviews').hidden = true; }

  DTC.module('ReviewsUI', {
    init() {
      $('reviews').addEventListener('click', e => { if (e.target.id === 'reviews') $('reviews').hidden = true; });   // bấm ra ngoài: đóng
      DTC.UI.live('reviews', render, ['review:post', 'rep:change', 'ads:change', 'tenant:in', 'tenant:out', 'day:start', 'viewer:arrive', 'viewer:leave']);   // bảng không dừng game: có chuyện thì vẽ lại
    },
    // ads: true thì cuộn tới phần Tìm khách (mở từ nút Xem phòng khi chưa ai tới xem)
    open(ads) { jump = !!ads; $('reviews').hidden = false; render(); },
  });
})();
