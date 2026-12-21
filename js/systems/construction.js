// Xây thêm (V2): tầng 2 (Chương 2), tầng 3 (Chương 3). Số liệu ở data/house.js → builds, tính chất tầng 3 ở top3.
//   Bắt đầu: vay ngân hàng (cộng vào nợ, mỗi tháng trả Chapters.debtPerMonth: 5tr Chương 2, 6tr Chương 3) hoặc tự bỏ tiền.
//   Mỗi hạng mục: unlock (tính năng chương mở), needs (phải xây xong cái trước), hood (uy tín khu phố để chú Bảy ký, mặc định 40).
//   1 tháng xin giấy phép → 2 tháng thi công (giàn giáo, ồn: cả dãy buồn) → xong: các phòng mới có trong state.
//   Mở khi: vào Chương 2 (js/systems/chapters.js) — hoặc chơi thử với ?xaytang.
// state.construction = null | { key, stage: 'giayPhep' | 'thiCong', untilM, loan }
// Sự kiện: build:start { key, loan } · build:stage { key, stage } · build:done { key }
(function () {
  const B = () => DTC.data.house.builds;

  DTC.module('Construction', {
    newGame(s) { s.construction = null; },

    init() {
      // Công trình chỉ có ở hẻm 47: sang tháng lúc đang đứng dãy khác vẫn tính tiến độ cho hẻm 47
      DTC.on('month:start', () => { const P = DTC.Props; if (P && P.ready && P.cur !== P.home) P.run(P.home, () => this.monthStart()); else this.monthStart(); });
    },

    // Đang ở hẻm 47 (dãy thứ hai không xây thêm tầng: KICH-BAN-CHUONG-4.md, mục không làm)
    get here() { const P = DTC.Props; return !P || !P.ready || P.cur === P.home; },

    // Hạng mục kế tiếp chưa xây (theo thứ tự trong builds): tầng 2 rồi tầng 3
    next() {
      const s = DTC.state;
      if (!this.here) return null;
      for (const key of Object.keys(B())) if (!s.built[key]) return key;
      return null;
    },
    // Chương đã mở hạng mục này chưa (không truyền key: hạng mục kế tiếp)
    unlocked(key) {
      const b = this.here && B()[key || this.next()];
      return !!b && DTC.Chapters.has(b.unlock || 'xayTang') && (!b.needs || !!DTC.state.built[b.needs]);
    },
    // Uy tín khu phố cần để chú Bảy ký giấy hạng mục này
    permitLevel(key) { const b = B()[key || this.next()]; return (b && b.hood) || DTC.data.hood.levels.permit; },
    canPermit(key) { return !DTC.Hood.on || DTC.Hood.rep >= this.permitLevel(key); },
    get busy() { return !!DTC.state.construction; },

    start(key, loan) {
      const s = DTC.state, b = B()[key];
      if (!b || s.built[key] || s.construction || !this.unlocked(key) || !this.canPermit(key)) return false;   // chú Bảy ký giấy (uy tín khu phố từ 40, tầng 3 từ 50)
      if (loan) {
        s.debt += b.price;
        DTC.emit('debt:change', { paid: 0, debt: s.debt });
      } else {
        if (s.money < b.price) return false;
        DTC.Economy.add(-b.price, 'Xây ' + b.name.toLowerCase(), 'nangcap');
      }
      s.construction = { key, stage: 'giayPhep', untilM: s.time.m + b.permitMonths, loan };
      DTC.emit('build:start', { key, loan });
      return true;
    },

    monthStart() {
      const s = DTC.state, c = s.construction;
      if (!c || s.time.m < c.untilM) return;
      const b = B()[c.key];
      if (c.stage === 'giayPhep') {
        c.stage = 'thiCong';
        c.untilM = s.time.m + b.buildMonths;
        DTC.emit('build:stage', { key: c.key, stage: 'thiCong' });
      } else {
        s.construction = null;
        DTC.House.addBuilt(c.key, { durability: b.durability, rent: b.rent });
        DTC.emit('build:done', { key: c.key });
      }
    },

    // Đang thi công: ồn, bụi (tầng 3: tầng ngay dưới than thêm). Tầng trên: người già ngại leo, shipper xa cổng.
    // Tầng 3: view đẹp (cặp đôi, nghệ sĩ, streamer), hè nóng nếu chưa có máy lạnh, hưu trí leo 3 tầng. [{ v, why }]
    parts(t) {
      const out = [], c = DTC.state.construction, f = DTC.House.floorOf(t.room), T = DTC.data.house.top3;
      if (c && c.stage === 'thiCong') {
        const sensitive = t.type === 'huu-tri' || t.type === 'cap-doi', b = B()[c.key];
        out.push({ v: sensitive ? -6 : -3, why: 'thi công ồn' });
        if (b.underGrief && f === b.floor - 1) out.push({ v: -b.underGrief, why: 'ngay dưới công trường' });
      }
      if (f === T.floor) {
        if (T.view.types.includes(t.type)) out.push({ v: T.view.v, why: 'view tầng 3 đẹp' });
        const ac = (DTC.House.get(t.room).levels['lam-mat'] || 0);
        if (T.hot.months.includes(DTC.Clock.month) && ac < T.hot.acBelow) out.push({ v: T.hot.v, why: 'tầng 3 nóng như lò' });
        if (T.climb.types.includes(t.type)) out.push({ v: T.climb.v, why: 'leo 3 tầng mỏi gối' });
      } else if (f > 0 && t.type === 'huu-tri') out.push({ v: -1, why: 'leo cầu thang' });
      if (f > 0 && t.type === 'shipper') out.push({ v: -1, why: 'xa chỗ để xe' });
      return out;
    },
    // Người xem chịu giá theo tầng (hưu trí xem tầng 3: ×0,8)
    viewerMul(v, roomId) {
      const T = DTC.data.house.top3;
      return DTC.House.floorOf(roomId) === T.floor ? T.viewerMul[v.type] || 1 : 1;
    },
  });
})();
