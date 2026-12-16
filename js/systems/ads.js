// Tìm khách (Chương 3 Bước 6). Số liệu: data/furnish.js (DTC.data.ads). Bảng: phần "Tìm khách" trong Nhóm review (js/ui/reviews-ui.js).
//   Treo bảng "CÒN PHÒNG" ở cổng: trả một lần; có phòng trống thì treo (vẽ ở js/gfx/furnish-art.js), kín phòng tự gỡ.
//     Người xem rải rác × 1,5 (Viewing.trickle hỏi trickleMul); metro chạy thì bảng thêm "Gần ga metro 5 phút", × 1,2 nữa.
//   Đăng nhóm review: 500k, mỗi 7 ngày một lần; 3 ngày tới mỗi phòng trống +1 người xem (từ 4 sao +1 nữa).
//     Danh tiếng dưới 3: 30% có người vào chê (review 2 sao).
//   Giảm giá tháng đầu: bật từng phòng trống; người xem phòng đó ×2, chịu giá +5%; người thuê kế tiếp trả 70% tháng đầu
//     (Rent.due hỏi dueMul) rồi tự tắt. Tháng thứ hai trả đủ: 10% than "tưởng rẻ" −3.
// state.ads = { sign (đã mua bảng), postDay (ngày tuyệt đối lần đăng gần nhất), posts (số lần đăng), promo: { phòng: true } }
// Trên người thuê: t.promo (đang hưởng giảm giá tháng đầu), t.promoGrief (tháng than "tưởng rẻ")
// Sự kiện: ads:change {} · ads:post { added, bad } · ads:promoUsed { tenant }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.ads;
  const A = () => DTC.state.ads;
  const absDay = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const now = () => DTC.state.time.day + DTC.state.time.t;

  DTC.module('Ads', {
    newGame(s) { s.ads = { sign: false, postDay: -99, posts: 0, promo: {} }; },
    afterLoad(s) { if (!s.ads) this.newGame(s); },

    init() {
      DTC.on('viewer:accepted', ({ tenant }) => {       // phòng đang giảm giá tháng đầu: người này hưởng, rồi tắt
        if (!this.ready || !A().promo[tenant.room]) return;
        tenant.promo = true;
        delete A().promo[tenant.room];
        DTC.emit('ads:promoUsed', { tenant });
        DTC.emit('ads:change', {});
      });
      DTC.on('month:start', () => this.monthStart());
    },

    get ready() { return !!(DTC.state && DTC.state.ads); },
    get on() { return this.ready && DTC.Chapters.has(D().unlock); },

    // ----- Bảng "CÒN PHÒNG" -----
    get hasSign() { return this.on && A().sign; },
    // Bảng đang treo ở cổng (đã mua + còn phòng trống)
    get signUp() { return this.hasSign && DTC.Viewing.emptyRooms().length > 0; },
    get signGa() { return this.signUp && DTC.BigEvents.metroRunning; },
    buySign() {
      if (!this.on || A().sign || DTC.state.money < D().sign.price) return false;
      DTC.Economy.add(-D().sign.price, 'Bảng "Còn phòng" ở cổng', 'quangCao');
      A().sign = true;
      DTC.emit('ads:change', {});
      return true;
    },

    // ----- Đăng nhóm review -----
    // Còn mấy ngày nữa mới đăng lại được (0 = đăng được)
    get postWait() { return this.ready ? Math.max(0, A().postDay + D().post.every - absDay()) : 0; },
    // Phòng trống còn nhận thêm người hẹn xem (mỗi phòng tối đa 3 người đang đợi, như Viewing.addAd)
    roomsOpen() { return DTC.Viewing.emptyRooms().filter(id => DTC.state.viewing.list.filter(v => v.room === id).length < 3); },
    // Lý do chưa đăng được: 'khongTrong' | 'duNguoi' (phòng trống nào cũng đủ người hẹn) | 'cho' | 'tien' | null
    whyNotPost() {
      if (!DTC.Viewing.emptyRooms().length) return 'khongTrong';
      if (!this.roomsOpen().length) return 'duNguoi';
      if (this.postWait) return 'cho';
      if (DTC.state.money < D().post.price) return 'tien';
      return null;
    },
    post() {
      if (!this.on || this.whyNotPost()) return null;
      const s = DTC.state, P = D().post, rooms = DTC.Viewing.emptyRooms();
      DTC.Economy.add(-P.price, 'Đăng nhóm review tìm khách', 'quangCao');
      A().postDay = absDay(); A().posts++;
      const per = 1 + (s.rep >= P.starsBonus ? 1 : 0);
      let added = 0;
      for (const room of rooms) for (let k = 0; k < per; k++) {
        if (DTC.Viewing.addAd(room, now() + U.rand(0.2, P.days))) added++;
      }
      const list = rooms.map(id => DTC.Apts.short(id)).join(', ');
      const text = (DTC.BigEvents.metroRunning ? D().postTextGa : U.pick(D().postText)).replace('{phong}', list);
      DTC.Reviews.ad(text);
      let bad = null;
      if (s.rep < P.badBelow && U.chance(P.badChance)) {        // danh tiếng thấp: có người vào chê
        const type = U.pick(D().badType), name = U.pick(DTC.data.lines.binhLuan.ten);
        bad = DTC.Reviews.post({ id: 'la', call: name, type, look: DTC.Looks.random(type, U.random, U.chance(0.5) ? 'nam' : 'nu') }, 'xau', U.pick(D().badText), true, 2);
      }
      DTC.emit('ads:post', { added, bad: !!bad });
      DTC.emit('ads:change', {});
      return { added, bad: !!bad };
    },

    // ----- Giảm giá tháng đầu -----
    promoOn(roomId) { return this.on && !!A().promo[roomId]; },
    togglePromo(roomId) {
      const r = DTC.House.get(roomId);
      if (!this.on || !r || r.tenant) return false;
      if (A().promo[roomId]) delete A().promo[roomId]; else A().promo[roomId] = true;
      DTC.emit('ads:change', {});
      return true;
    },
    // Dọn dẹp: phòng không còn (ki-ốt, gộp căn hộ) hoặc đã có người thì bỏ
    clean() {
      for (const id of Object.keys(A().promo)) { const r = DTC.House.get(id); if (!r || r.tenant) delete A().promo[id]; }
    },

    // ----- Hỏi từ hệ thống khác -----
    // Viewing.trickle: người xem rải rác giữa tháng, theo phòng
    trickleMul(roomId) {
      if (!this.on) return 1;
      let m = 1;
      if (this.signUp) m *= D().sign.trickle * (DTC.BigEvents.metroRunning ? D().sign.metroTrickle : 1);
      if (this.promoOn(roomId)) m *= D().promo.viewers;
      return m;
    },
    // Viewing.batch: số người xem đầu tháng của phòng
    batchMul(roomId) { return this.promoOn(roomId) ? D().promo.viewers : 1; },
    // Viewing.maxPrice: phòng đang giảm giá tháng đầu thì người xem chịu giá cao hơn chút
    priceMul(roomId) { return this.promoOn(roomId) ? D().promo.priceMul : 1; },
    // Rent.due: tháng đầu của người đang hưởng giảm giá
    dueMul(t) { return t.promo && t.since === DTC.state.time.m ? 1 - D().promo.cut : 1; },

    monthStart() {
      if (!this.ready) return;
      this.clean();
      const m = DTC.state.time.m, P = D().promo;
      for (const t of DTC.Tenants.list()) {               // tháng thứ hai trả đủ: có người than "tưởng rẻ"
        if (!t.promo || t.since !== m - 1) continue;
        if (U.chance(P.griefChance)) t.promoGrief = m;
      }
    },
    parts(t) {
      return t.promoGrief === DTC.state.time.m ? [{ v: -D().promo.grief, why: D().griefWhy }] : [];
    },
  });
})();
