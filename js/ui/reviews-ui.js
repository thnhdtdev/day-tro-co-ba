// Màn hình nhóm review: trông như một nhóm mạng xã hội (tên nhóm bịa, không dùng thương hiệu thật).
// Mỗi bài: ảnh đại diện, tên, sao, nội dung, lượt thích, 2 bình luận.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const starStr = n => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));

  function render() {
    const card = $('reviews-card'), s = DTC.state;
    card.innerHTML = '';
    const head = el('div', 'rv-head');
    head.appendChild(el('div', 'rv-group', 'Review Phòng Trọ Hẻm 47'));
    head.appendChild(el('div', 'rv-meta', 'Nhóm công khai · 12,4K thành viên · Dãy Trọ Cô Ba: ' + s.rep.toFixed(1).replace('.', ',') + '★'));
    card.appendChild(head);
    const list = DTC.Reviews.list();
    if (!list.length) card.appendChild(el('p', 'me-note', 'Chưa có bài nào về dãy trọ. Người thuê dọn đi hoặc có chuyện gì là sẽ có người đăng.'));
    for (const p of list) {
      const post = el('div', 'rv-post');
      const top = el('div', 'rv-top');
      const face = el('div', 'rv-face');
      if (p.look) face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(p.look, p.stars >= 3.5 ? 'vui' : p.stars < 2.5 ? 'gian' : 'binh'), 0.32));
      top.appendChild(face);
      const who = el('div');
      who.appendChild(el('div', 'rv-name', cap(p.call)));
      who.appendChild(el('div', 'rv-meta', 'Tháng ' + DTC.Clock.monthOf(p.m) + ' · đã ở Dãy Trọ Cô Ba'));
      top.appendChild(who);
      post.appendChild(top);
      post.appendChild(el('div', 'rv-stars' + (p.stars < 2.5 ? ' bad' : ''), starStr(p.stars)));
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
    b.addEventListener('click', () => { DTC.Sound.play('click'); $('reviews').hidden = true; });
    foot.appendChild(b);
    card.appendChild(foot);
  }

  DTC.module('ReviewsUI', {
    init() {
      $('reviews').addEventListener('click', e => { if (e.target.id === 'reviews') $('reviews').hidden = true; });   // bấm ra ngoài: đóng
      DTC.UI.live('reviews', render, ['review:post', 'rep:change']);   // bảng không dừng game: có chuyện thì vẽ lại
    },
    open() { render(); $('reviews').hidden = false; },
  });
})();
