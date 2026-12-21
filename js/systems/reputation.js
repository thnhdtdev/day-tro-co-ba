// Danh tiếng 1–5 sao = trung bình có trọng số của các đánh giá gần nhất (CONFIG.rep.window).
// Mỗi tháng mỗi người thuê tự chấm 1 lần (hài lòng / 20); người dọn đi để lại review tính gấp 3.
// Ván mới có sẵn vài đánh giá 3 sao thời Cô Ba để sao không nhảy vọt vì một người.
// state: rep (số sao hiện tại), reviews [{ stars, by, call, type, text, m, weight }]
(function () {
  const C = DTC.CONFIG.rep;

  DTC.module('Reputation', {
    newGame(s) {
      s.rep = C.start;
      s.reviews = [];
      for (let i = 0; i < C.seedReviews; i++) s.reviews.push({ stars: C.start, by: 'cu', m: -1, weight: 1 });
    },

    addReview(review) {
      const s = DTC.state;
      const r = Object.assign({ m: s.time.m, weight: 1 }, review);
      delete r.quiet;
      s.reviews.push(r);
      if (s.reviews.length > 200) s.reviews.splice(0, s.reviews.length - 200);
      this.recalc();
      if (!review.quiet) DTC.emit('rep:change', { rep: s.rep, review: r });
    },

    // Đổi danh tiếng trực tiếp (tình huống: đuổi người −0,3, đền đồ +0,1...). Cộng dồn, giới hạn ±1 sao.
    shift(n) {
      const s = DTC.state;
      s.repMod = DTC.util.clamp((s.repMod || 0) + n, -1, 1);
      this.recalc();
      DTC.emit('rep:change', { rep: s.rep });
    },

    recalc() {
      const s = DTC.state, recent = s.reviews.slice(-C.window);
      const w = recent.reduce((a, r) => a + r.weight, 0) || 1;
      const bonus = DTC.Upkeep && s.shared ? DTC.Upkeep.repBonus() : 0;        // cây xanh + đèn: +0,2 sao
      const raw = recent.reduce((a, r) => a + r.stars * r.weight, 0) / w + (s.repMod || 0);
      s.rep = DTC.util.clamp((DTC.Areas ? DTC.Areas.swing(raw) : raw) + bonus, 1, 5);   // Chương 4: Phố Trung Tâm sao lên xuống mạnh
    },

    // Đánh giá có chữ (người dọn đi để lại) — cho bảng tổng kết, sổ người thuê, nhóm review (Bước 6)
    written() { return DTC.state.reviews.filter(r => r.text); },
  });
})();
