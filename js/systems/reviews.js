// Nhóm review (giống một nhóm trên mạng xã hội, không dùng thương hiệu thật): các bài đánh giá dãy trọ.
// Bài đến từ: người dọn đi để lại review, tình huống "có người đăng bài", chê khi cúp nước không lo...
// Mỗi bài cũng là một đánh giá tính vào danh tiếng (gấp 3).
// state.posts = [{ id, by, call, type, look, stars, text, m, likes, comments: [{ name, text }] }]
(function () {
  const U = DTC.util;
  const toneOf = stars => (stars >= 3.5 ? 'tot' : stars >= 2.5 ? 'tb' : 'xau');
  const KIND = { tot: 'reviewTot', tb: 'reviewTB', xau: 'reviewXau' };

  DTC.module('Reviews', {
    newGame(s) { s.posts = []; },

    // by: người thuê (hoặc object có call, type, look, happy). tone: 'tot' | 'tb' | 'xau' | null (theo hài lòng)
    // countRep: false nếu đánh giá đã được tính ở chỗ khác (người dọn đi). fixed: số sao cố định (Chương 3: người lạ chê bài tìm khách, 2 sao)
    post(by, tone, text, countRep = true, fixed) {
      const s = DTC.state;
      const stars = fixed ? fixed : tone === 'tot' ? U.pick([4.5, 5]) : tone === 'xau' ? U.pick([1, 1.5, 2]) : tone === 'tb' ? 3 : U.clamp(Math.round((by.happy || 50) / 10) / 2, 1, 5);
      const t = tone || toneOf(stars);
      const B = DTC.data.lines.binhLuan;
      const p = {
        id: (s.posts.length ? s.posts[s.posts.length - 1].id : 0) + 1,
        by: by.id, call: by.call, type: by.type, look: by.look, stars,
        text: text || DTC.Lines.pick([by.type], KIND[t]), m: s.time.m,
        likes: U.int(3, 40) + (t === 'xau' ? U.int(10, 40) : 0),
        comments: [0, 1].map(() => ({ name: U.pick(B.ten), text: U.pick(B[t]) })),
      };
      s.posts.push(p);
      if (s.posts.length > 60) s.posts.shift();
      if (countRep) DTC.Reputation.addReview({ stars, by: by.id, call: by.call, type: by.type, weight: DTC.CONFIG.rep.leaveWeight, text: p.text, quiet: true });
      DTC.emit('review:post', { post: p });
      return p;
    },

    // Chương 3 Bước 6: chủ trọ đăng bài tìm khách (js/systems/ads.js). Không có sao, không tính danh tiếng
    ad(text) {
      const s = DTC.state, B = DTC.data.lines.binhLuan;
      const p = {
        id: (s.posts.length ? s.posts[s.posts.length - 1].id : 0) + 1, ad: true,
        by: 'chuTro', call: DTC.Profile.name, type: null, look: DTC.Profile.look, stars: 0, text, m: s.time.m,
        likes: DTC.util.int(5, 30), comments: [{ name: DTC.util.pick(B.ten), text: DTC.util.pick(['Phòng còn không ạ?', 'Ib em giá với ạ', 'Gần ga không chủ ơi?', 'Có cho nuôi mèo không ạ?', 'Up cho chủ trọ nè']) }],
      };
      s.posts.push(p);
      if (s.posts.length > 60) s.posts.shift();
      DTC.emit('review:post', { post: p });
      return p;
    },

    list() { return DTC.state.posts.slice().reverse(); },
  });

  // Người dọn đi để lại review: đăng luôn lên nhóm (đánh giá đã tính trong happiness.js)
  DTC.on('tenant:out', ({ tenant }) => {
    const book = DTC.state.book[DTC.state.book.length - 1];
    if (book && book.id === tenant.id && book.review) DTC.Reviews.post(Object.assign({}, tenant), toneOf(book.review.stars), book.review.text, false);
  });
})();
