// 3 kết thúc (KICH-BAN-V1.md, mục "Câu chuyện"). Xét sau mỗi bảng tổng kết tháng (Rent.finish gọi).
//   som      trả xong nợ trước hết tháng 7: Cô Ba về thăm, mở tiệc cả dãy → chơi tiếp không giới hạn
//   dungHan  trả xong đúng tháng 7 → kết thúc bình thường, vẫn chơi tiếp
//   sietNha  hết tháng 7 còn nợ (hoặc âm tiền 2 tháng liền, rent.js) → ngân hàng siết nhà, chơi lại
// state.ending = null | 'som' | 'dungHan'   ·   state.partyM: tháng có tiệc (vẽ đèn lồng)
(function () {
  DTC.module('Endings', {
    newGame(s) { s.ending = null; s.partyM = -1; },

    // Trả true nếu ván kết thúc hẳn (không sang tháng mới)
    check() {
      const s = DTC.state, last = DTC.CONFIG.time.months - 1;
      if (s.ending) return false;
      if (s.debt <= 0) {
        s.ending = s.time.m < last ? 'som' : 'dungHan';
        if (s.ending === 'som') {
          s.partyM = s.time.m + 1;
          for (const t of DTC.Tenants.list()) t.happy = Math.min(100, t.happy + 10);
        }
        DTC.emit('game:ending', { kind: s.ending, rep: s.rep, tenants: DTC.Tenants.list().length });
        return false;
      }
      if (s.time.m >= last) {
        DTC.emit('game:lose', { reason: 'het-han' });
        return true;
      }
      return false;
    },
  });
})();
