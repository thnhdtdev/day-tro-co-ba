// Đối thủ Trọ Xanh của chú Hai Lúa (V2 Bước 6). Dữ liệu: data/rival.js; tình huống 'tx-…' trong data/situations.js.
//   - Mở giữa Chương 2 ở nhà cuối hẻm (tháng trước đó cô Tư kể tin). Có danh tiếng riêng, trôi mỗi đầu tháng.
//   - Thua danh tiếng (chưa làm hoà): bớt người xem phòng (viewing.js hỏi viewerCut / trickleMul).
//   - Người thuê đang không vui có thể "nhảy trọ" sang Trọ Xanh (happiness.js hỏi poach()).
//   - Chuỗi chuyện chú Hai: khai trương → review giả → câu khách → bắt tay hay cạnh tranh tới cùng.
//   - Làm hoà: chú Hai thỉnh thoảng giới thiệu khách qua.
// state.rival = { planM (tháng sẽ mở), open, openM, rep, rel (−10..10 với chú Hai), mode: 'chua' | 'canh' | 'hoa', full (phòng có người),
//                 teased, chain: { sit: tháng đã hẹn }, chatDay, poached }
// Sự kiện: rival:open · rival:teaser { text } · rival:refer · rival:poach { tenant } · rival:mode { mode }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.rival;
  const S = () => DTC.state.rival;
  const today = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;

  DTC.module('Rival', {
    fast: false,              // thử nghiệm (?doithu): chuỗi chuyện hẹn hết trong vài ngày

    newGame(s) {
      s.rival = { planM: null, open: false, openM: null, rep: D().rep, rel: 0, mode: 'chua', full: 0, teased: false, chain: {}, chatDay: -9, poached: 0 };
    },

    get open() { const r = DTC.state && DTC.state.rival; return !!(r && r.open); },
    get rep() { return S().rep; },
    get rel() { const r = DTC.state && DTC.state.rival; return r ? r.rel : 0; },
    get mode() { return S().mode; },
    // Đang giành khách: mở rồi, chưa làm hoà, danh tiếng cao hơn mình
    get stealing() { return this.open && S().mode !== 'hoa' && S().rep > DTC.state.rep; },
    get viewerCut() { return this.stealing ? D().viewerCut : 0; },
    get trickleMul() { return this.stealing ? D().trickleMul : 1; },
    relText() { return D().relText.find(x => this.rel >= x.at).text; },
    price(room) { return Math.round(DTC.House.fairPrice(room) * (1 - D().priceCut) / 10000) * 10000; },

    init() {
      DTC.on('chapter:start', ({ chapter }) => { if (chapter.n >= 2) this.plan(); });
      DTC.on('month:start', () => this.monthStart());
    },
    afterLoad(s) { if (s.chapter.n >= 2 && s.rival.planM == null && !s.rival.open) this.plan(); },

    // Hẹn ngày mở: giữa chương (bản lưu cũ đang giữa chương thì tháng sau)
    plan() {
      const r = S(), s = DTC.state;
      if (r.open || r.planM != null) return;
      r.planM = Math.max(s.chapter.startM + D().openAfter, s.time.m + 1);
    },

    openNow() {
      const r = S(), m = DTC.state.time.m;
      if (r.open) return;
      Object.assign(r, { open: true, openM: m, planM: m, rep: D().rep, full: 2, mode: 'chua' });
      DTC.emit('rival:open', {});
      this.scheduleChain();
    },

    monthStart() {
      const r = S(), s = DTC.state, m = s.time.m;
      if (!r.open) {
        if (r.planM == null) return;
        if (!r.teased && m >= r.planM - D().teaserBefore) { r.teased = true; DTC.emit('rival:teaser', { text: D().teaser }); }
        if (m >= r.planM) this.openNow();
        return;
      }
      // Danh tiếng trôi về mức của chế độ hiện tại, phòng có người theo danh tiếng
      const base = D().base[r.mode] + (DTC.BigEvents.metroWork ? DTC.data.events.metro.rivalRep : 0);   // Chương 3: bên đó cũng bụi
      r.rep = U.clamp(r.rep + U.clamp(base - r.rep, -D().drift, D().drift) + U.rand(-D().noise, D().noise), 1.5, 4.8);
      r.rep = Math.round(r.rep * 100) / 100;
      r.full = U.clamp(Math.round((r.rep - 2.4) * 4) + U.int(-1, 1) + Math.min(2, r.poached), 1, D().rooms);
      if (r.mode === 'hoa' && DTC.Viewing.emptyRooms('one').length && U.chance(D().hoaRefer)) {
        if (DTC.Viewing.addFriend({ id: 'chuHai', call: 'chú Hai' })) DTC.emit('rival:refer', {});
      }
      this.scheduleChain();
    },

    // Hẹn các bước chuỗi chuyện tới tháng (thử nghiệm: hẹn hết trong vài ngày)
    scheduleChain() {
      const r = S(), s = DTC.state, now = s.time.day + s.time.t;
      D().chain.forEach((st, i) => {
        if (r.chain[st.sit] != null || (st.unless && r.mode === st.unless)) return;
        if (this.fast) { r.chain[st.sit] = s.time.m; DTC.Situations.schedule(st.sit, null, null, now + 0.3 + i * 1.5); return; }
        if (s.time.m - r.openM !== st.after) return;
        r.chain[st.sit] = s.time.m;
        DTC.Situations.schedule(st.sit, null, null, Math.max(st.day + 0.4, now + 0.3));
      });
    },

    // Cuối tháng (happiness.js): người này có nhảy trọ sang Trọ Xanh không
    poach(t) {
      if (!this.open || t.happy >= D().poachBelow) return false;
      return U.chance((D().poach[S().mode] || 0) * DTC.BigEvents.poachMul);   // Chương 3: chú Hai hạ giá câu khách mùa metro
    },
    poached(t) { S().poached++; DTC.emit('rival:poach', { tenant: t }); },

    // Ghé Trọ Xanh mời chú Hai ly cà phê (bảng Khu phố): 5 ngày một lần, +1 quan hệ
    get canChat() { return this.open && today() - S().chatDay >= 5; },
    chat() {
      if (!this.canChat) return null;
      S().chatDay = today();
      this.shiftRel(1);
      return DTC.Lines.pick(['chuHai'], S().mode === 'hoa' ? 'chao' : 'khoe') || DTC.Lines.pick(['chuHai'], 'chao');
    },
    // Tự qua bắt tay (sau khi chú Hai đã mời mà mình chưa nhận lời): cần quan hệ từ peaceRel
    get canPeace() { const r = S(); return this.open && r.mode !== 'hoa' && r.chain['tx-bat-tay'] != null; },
    makePeace() {
      if (!this.canPeace || this.rel < D().peaceRel) return false;
      this.effect({ rival: { mode: 'hoa', rel: 3 } });
      DTC.Hood.shift(3, 'Làm hoà với Trọ Xanh');
      return true;
    },
    shiftRel(v) { const r = S(); r.rel = U.clamp(r.rel + v, -10, 10); },

    // Thao tác tình huống: { rival: { rep, rel, mode } } · { loseViewers: n }
    effect(e) {
      if (e.rival) {
        const r = S(), x = e.rival;
        if (x.rep) r.rep = U.clamp(Math.round((r.rep + x.rep) * 100) / 100, 1.5, 4.8);
        if (x.rel) this.shiftRel(x.rel);
        if (x.mode && x.mode !== r.mode) { r.mode = x.mode; DTC.emit('rival:mode', { mode: x.mode }); }
        return true;
      }
      if (e.loseViewers) {
        const list = DTC.Viewing.present().filter(v => !v.special).slice(0, e.loseViewers);
        for (const v of list) DTC.Viewing.remove(v, 'boDi', false, 'Bên Trọ Xanh rẻ hơn, em qua bển coi.');
        return true;
      }
      return false;
    },
  });
})();
