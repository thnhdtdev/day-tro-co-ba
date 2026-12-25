// Đối thủ Trọ Xanh của chú Hai Lúa (V2 Bước 6). Dữ liệu: data/rival.js; tình huống 'tx-…' trong data/situations.js.
//   - Mở giữa Chương 2 ở nhà cuối hẻm (tháng trước đó cô Tư kể tin). Có danh tiếng riêng, trôi mỗi đầu tháng.
//   - Thua danh tiếng (chưa làm hoà): bớt người xem phòng (viewing.js hỏi viewerCut / trickleMul).
//   - Người thuê đang không vui có thể "nhảy trọ" sang Trọ Xanh (happiness.js hỏi poach()).
//   - Chuỗi chuyện chú Hai: khai trương → review giả → câu khách → bắt tay hay cạnh tranh tới cùng.
//   - Làm hoà: chú Hai thỉnh thoảng giới thiệu khách qua.
// state.rival = { planM (tháng sẽ mở), open, openM, rep, rel (−10..10 với chú Hai), mode: 'chua' | 'canh' | 'hoa', full (phòng có người),
//                 teased, chain: { sit: tháng đã hẹn }, chatDay, poached,
//                 ch3: { kiot: { type, m } (tiệm chú Hai dưới Trọ Xanh), keepUntil, ignoreM, quitDone, caPhe, war, sang (tháng đã hẹn) } }
// Chương 3 (Bước 7, data/rival.js ch3): ch3Month mỗi đầu tháng; kiosk.js hỏi kioskParts(shop) (trùng nghề / giới thiệu khách / giữ chân)
// Chương 4 Bước 5B (data/rival.js om): không sang lại Trọ Xanh → tháng om.openAt của chương, Ổ Mây Co-living mở ở đó (omOpen, state.rival.om = true):
//   dùng lại máy này (rep / rel / mode / chain là của Ổ Mây, X() trả số liệu đúng chủ), chị Diễm thay chú Hai; hút người xem kiểu om.types (typeMul),
//   nhảy trọ chỉ người kiểu đó; hợp tác thì gửi khách hoaTypes qua. Đã sang lại Trọ Xanh: chú Hai gọi hỏi thăm (rival:call).
//   Mọi thứ chỉ tính ở hẻm 47 (here): đứng / chạy ngầm dãy khác thì không giành khách, không rủ nhảy trọ.
// Sự kiện: rival:open · rival:teaser { text } · rival:refer · rival:poach { tenant } · rival:mode { mode } · rival:news { text } (Chương 3) · rival:call { text } (Chương 4)
(function () {
  const U = DTC.util;
  const D = () => DTC.data.rival;
  const S = () => DTC.state.rival;
  const today = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  // Số liệu của chủ hiện tại: Ổ Mây (Chương 4) đè lên Trọ Xanh
  const X = () => (DTC.state && DTC.state.rival && DTC.state.rival.om ? Object.assign({}, D(), D().om) : D());
  // Đang tính hẻm 47 (đứng hoặc chạy ngầm): đối thủ cuối hẻm chỉ ảnh hưởng hẻm 47
  const here = () => !DTC.Props || !DTC.Props.ready || DTC.Props.cur === DTC.data.props.home;

  DTC.module('Rival', {
    fast: false,              // thử nghiệm (?doithu): chuỗi chuyện hẹn hết trong vài ngày

    newGame(s) {
      s.rival = { planM: null, open: false, openM: null, rep: D().rep, rel: 0, mode: 'chua', full: 0, teased: false, chain: {}, chatDay: -9, poached: 0 };
    },

    get open() { const r = DTC.state && DTC.state.rival; return !!(r && r.open); },
    get rep() { return S().rep; },
    get rel() { const r = DTC.state && DTC.state.rival; return r ? r.rel : 0; },
    get mode() { return S().mode; },
    // Chương 4: Ổ Mây đã thay Trọ Xanh
    get om() { const r = DTC.state && DTC.state.rival; return !!(r && r.om); },
    // Ai đang làm chủ cuối hẻm: { id, call, role } · tên dãy
    get owner() { return X().owner; },
    get name() { return X().name; },
    data: X,
    // Đang giành khách: mở rồi, chưa làm hoà, danh tiếng cao hơn mình (Ổ Mây không giành kiểu này: xem typeMul)
    get stealing() { return this.open && S().mode !== 'hoa' && S().rep > DTC.state.rep; },
    get viewerCut() { return this.stealing && !this.om && here() ? D().viewerCut : 0; },
    get trickleMul() { return this.stealing && !this.om && here() ? D().trickleMul : 1; },
    // Ổ Mây hút người xem kiểu văn phòng, nước ngoài, streamer (viewing.js pickType)
    typeMul(typeId) {
      if (!this.open || !this.om || !here()) return 1;
      const O = D().om;
      return O.types.includes(typeId) ? (S().mode === 'hoa' ? O.hoaMul : O.typeMul) : 1;
    },
    relText() { return D().relText.find(x => this.rel >= x.at).text; },
    price(room) { return Math.round(DTC.House.fairPrice(room) * (this.om ? 1 + D().om.priceUp : 1 - D().priceCut) / 10000) * 10000; },

    init() {
      DTC.on('chapter:start', ({ chapter }) => { if (chapter.n >= 2) this.plan(); });
      DTC.on('situation:show', ({ sit }) => {               // Chương 3: bài chê dãy mình hiện trên nhóm review lúc tình huống hiện
        if (sit && sit.id === 'tx-review-war' && !this.c3.warPost) {
          this.c3.warPost = true;
          DTC.Reviews.post({ id: 'la', call: U.pick(DTC.data.lines.binhLuan.ten), type: 'van-phong', look: DTC.Looks.random('van-phong', U.random, 'nam') }, 'xau', D().ch3.warPost, false, 2);   // không tự tính danh tiếng: lựa chọn quyết định
        }
      });
      DTC.on('month:start', () => this.monthStart());
    },
    afterLoad(s) { if (s.chapter.n >= 2 && s.rival.planM == null && !s.rival.open) this.plan(); },

    // Hẹn ngày mở: giữa chương (bản lưu cũ đang giữa chương thì tháng sau)
    plan() {
      const r = S(), s = DTC.state;
      if (r.open || r.sold || r.planM != null) return;
      r.planM = Math.max(s.chapter.startM + D().openAfter, s.time.m + 1);
    },

    openNow() {
      const r = S(), m = DTC.state.time.m;
      if (r.open || r.sold) return;
      Object.assign(r, { open: true, openM: m, planM: m, rep: D().rep, full: 2, mode: 'chua' });
      DTC.emit('rival:open', {});
      this.scheduleChain();
    },

    monthStart() { DTC.Props.run(DTC.data.props.home, () => this.monthHome()); },
    monthHome() {
      const r = S(), s = DTC.state, m = s.time.m;
      if (DTC.Chapters.n >= 4) this.ch4Month();
      if (!r.open) {
        if (r.planM == null || r.sold) return;
        if (!r.teased && m >= r.planM - D().teaserBefore) { r.teased = true; DTC.emit('rival:teaser', { text: D().teaser }); }
        if (m >= r.planM) this.openNow();
        return;
      }
      // Danh tiếng trôi về mức của chế độ hiện tại, phòng có người theo danh tiếng
      const Z = X(), base = Z.base[r.mode] + (DTC.BigEvents.metroWork ? DTC.data.events.metro.rivalRep : 0);   // Chương 3: bên đó cũng bụi
      r.rep = U.clamp(r.rep + U.clamp(base - r.rep, -Z.drift, Z.drift) + U.rand(-Z.noise, Z.noise), 1.5, 4.8);
      r.rep = Math.round(r.rep * 100) / 100;
      r.full = U.clamp(Math.round((r.rep - 2.4) * 4) + U.int(-1, 1) + Math.min(2, r.poached), 1, Z.rooms);
      if (r.mode === 'hoa' && DTC.Viewing.emptyRooms('one').length && U.chance(Z.hoaRefer)) {
        if (this.om) {                                          // Ổ Mây: gửi khách không hợp gu co-living
          const empty = DTC.Viewing.emptyRooms('one');
          if (DTC.state.viewing.list.length < DTC.CONFIG.viewing.maxWaiting) {
            const v = DTC.Viewing.seed(U.pick(empty), U.pick(Z.hoaTypes)), d = U.rand(0.3, 2);
            v.arrive += d; v.leave += d; v.intro = 'Chị Diễm bên Ổ Mây chỉ qua đây, nói bên này hợp với nhà em hơn.';
            DTC.state.viewing.list.push(v);
            DTC.emit('rival:refer', { text: Z.news.refer });
          }
        } else if (DTC.Viewing.addFriend({ id: 'chuHai', call: 'chú Hai' })) DTC.emit('rival:refer', {});
      }
      this.scheduleChain();
      if (DTC.Chapters.n === 3) this.ch3Month();
    },

    // ----- Chương 3 (Bước 7) -----
    get c3() { const r = S(); return r.ch3 || (r.ch3 = {}); },
    // Tiệm chú Hai dưới Trọ Xanh: { type, data } hoặc null (cảnh vẽ, bảng Khu phố)
    get kiot() { const r = DTC.state && DTC.state.rival; const k = r && r.open && r.ch3 && r.ch3.kiot; return k ? { type: k.type, data: DTC.Kiosk.shopData(k.type) } : null; },
    // Tiệm ki-ốt mình đang trùng nghề tiệm chú Hai
    get clash() { const k = this.kiot, ks = DTC.state.kiosk; return !!k && !!ks && ks.stage === 'shop' && !!ks.shop && ks.shop.type === k.type; },
    news(key, extra) {
      const C = D().ch3, k = this.kiot;
      let text = C.news[key].replace(/\{chuTiem\}/g, DTC.Kiosk.ownerCall);
      text = text.replace(/\{tiem\}/g, extra || (k ? k.data.sign.toLowerCase() : ''));
      DTC.emit('rival:news', { text });
    },
    ch3Month() {
      const r = S(), c = this.c3, C = D().ch3, s = DTC.state, m = s.time.m, k = DTC.BigEvents.metroMonth;
      if (!r.open || k < 0) return;
      const at = day => Math.max(day + U.rand(0.2, 0.6), s.time.day + s.time.t + 0.3);
      // Tháng 4: chú Hai mở tiệm dưới Trọ Xanh
      if (k >= C.kiotAt && !c.kiot) {
        const ks = s.kiosk, mine = ks && ks.stage === 'shop' && ks.shop ? ks.shop.type : null;
        const others = DTC.data.kiosk.shops.map(x => x.id).filter(id => id !== mine);
        if (mine && r.mode !== 'hoa') {
          c.kiot = { type: mine, m };
          DTC.Situations.schedule('tx-kiot', null, null, at(C.kiotDay));
        } else {
          c.kiot = { type: U.pick(others), m };
          this.news(mine && r.mode === 'hoa' ? 'kiotHoa' : 'kiot');
        }
      }
      // Kệ chú Hai: mấy tháng sau tiệm mình có khi xin dọn
      if (c.ignoreM != null && !c.quitDone && m >= c.ignoreM + C.ignoreAfter) {
        c.quitDone = true;
        if (this.clash && U.chance(C.ignoreQuit)) { DTC.Kiosk.sitEffect({ kiosk: 'leaveEnd' }); this.news('quit'); }
      }
      // Làm hoà: rủ cà phê kể chuyện (tháng 5–8) · cạnh tranh: bài chê trên nhóm (tháng 7–9)
      if (r.mode === 'hoa' && c.caPhe == null && k >= C.caPhe[0] && k <= C.caPhe[1] && (k === C.caPhe[1] || U.chance(0.4))) {
        c.caPhe = m; DTC.Situations.schedule('tx-ca-phe', null, null, at(U.int(5, 20)));
      }
      if (r.mode === 'canh' && c.war == null && k >= C.war[0] && k <= C.war[1] && (k === C.war[1] || U.chance(0.5))) {
        c.war = m; DTC.Situations.schedule('tx-review-war', null, null, at(U.int(5, 20)));
      }
      // Tháng 10: muốn sang lại Trọ Xanh. Cạnh tranh mà ghét nhau quá thì bán thẳng người khác
      if (k >= C.sangAt && c.sang == null) {
        c.sang = m;
        if (r.mode === 'canh' && r.rel <= C.sellRel) { s.flags.troXanh = 'ban'; this.news('ban'); }
        else DTC.Situations.schedule('tx-sang-lai', null, null, at(C.sangDay));
      }
    },
    // ----- Chương 4 Bước 5B -----
    ch4Month() {
      const r = S(), s = DTC.state, m = s.time.m, O = D().om;
      if (r.omFrom != null) {                                   // Bán dãy Bước 2: mình bán Trọ Xanh → tháng sau chị Diễm mở Ổ Mây
        if (m >= r.omFrom) this.omOpen('lai');
        return;
      }
      if (r.sold) {                                             // đã sang lại Trọ Xanh: chú Hai thỉnh thoảng gọi hỏi thăm
        if (r.callM !== m && m > (r.soldM ?? m - 1) && U.chance(O.haiCall.chance)) { r.callM = m; DTC.emit('rival:call', { text: U.pick(O.haiCall.lines) }); }
        return;
      }
      const b = s.branch, buying = b && b.buy && b.buy.id === 'tx';
      if (!r.om && !buying && m - s.chapter.startM >= O.openAt) this.omOpen();
    },
    // Ổ Mây mở ở Trọ Xanh (chú Hai đã sang cho chuỗi đó)
    omOpen(why) {
      const r = S(), s = DTC.state, m = s.time.m, O = D().om, was = s.flags.troXanh;
      Object.assign(r, { om: true, open: true, openM: m, planM: m, rep: O.rep, rel: 0, mode: 'chua', full: 3, chain: {}, ch3: {}, poached: 0, chatDay: -9, omFrom: null });
      s.flags.troXanh = 'om';                                   // hết chờ mình sang lại (data/props.js tx sale.needFlag 'giu')
      DTC.emit('rival:news', { text: why === 'lai' ? O.news.lai : was === 'giu' ? O.news.giu : O.news.ban });
      DTC.emit('rival:news', { text: O.news.open });
      this.scheduleChain();
    },
    // Chương 4 Bước 2C: mình sang lại Trọ Xanh (js/systems/branch.js) → hết đối thủ, chú Hai thôi giành khách, thôi rủ người thuê nhảy trọ
    get mine() { const r = DTC.state && DTC.state.rival; return !!(r && r.sold); },
    sold() {
      const r = S();
      r.open = false; r.sold = true; r.soldM = DTC.state.time.m;
      DTC.emit('rival:sold', {});
    },
    get sellPrice() { return S().mode === 'hoa' ? D().ch3.priceHoa : D().ch3.price; },
    // Chữ tình huống {tx:gia}
    text(f) {
      if (f === 'gia') return 'Chú để lại ' + U.moneyShort(this.sellPrice) + (S().mode === 'hoa' ? ', giá người nhà đó' : '');
      return '';
    },
    // Điểm buôn bán tiệm ki-ốt mình (kiosk.js bizParts): [{ v, why }]
    kioskParts(sh) {
      if (!this.open || !this.kiot || !sh) return [];
      const C = D().ch3, c = this.c3, out = [], m = DTC.state.time.m;
      if (this.clash) out.push({ v: C.clashBiz, why: 'chú Hai mở tiệm y chang' });
      else if (S().mode === 'hoa') out.push({ v: C.hoaBiz, why: 'chú Hai chỉ khách qua' });
      if (c.keepUntil != null && m < c.keepUntil) out.push({ v: C.keepBiz, why: 'được bớt mặt bằng, bán hăng' });
      return out;
    },

    // Hẹn các bước chuỗi chuyện tới tháng (thử nghiệm: hẹn hết trong vài ngày)
    scheduleChain() {
      const r = S(), s = DTC.state, now = s.time.day + s.time.t;
      X().chain.forEach((st, i) => {
        if (r.chain[st.sit] != null || (st.unless && r.mode === st.unless)) return;
        if (this.fast) { r.chain[st.sit] = s.time.m; DTC.Situations.schedule(st.sit, null, null, now + 0.3 + i * 1.5); return; }
        if (s.time.m - r.openM !== st.after) return;
        r.chain[st.sit] = s.time.m;
        DTC.Situations.schedule(st.sit, null, null, Math.max(st.day + 0.4, now + 0.3));
      });
    },

    // Cuối tháng (happiness.js): người này có nhảy trọ sang Trọ Xanh không
    poach(t) {
      const Z = X();
      if (!this.open || !here() || t.happy >= Z.poachBelow || (this.om && !Z.types.includes(t.type))) return false;   // Ổ Mây: chỉ người kiểu văn phòng, nước ngoài, streamer
      return U.chance((Z.poach[S().mode] || 0) * (this.om ? 1 : DTC.BigEvents.poachMul));   // Chương 3: chú Hai hạ giá câu khách mùa metro
    },
    poached(t) { S().poached++; DTC.emit('rival:poach', { tenant: t }); },

    // Ghé Trọ Xanh mời chú Hai ly cà phê (bảng Khu phố): 5 ngày một lần, +1 quan hệ
    get canChat() { return this.open && today() - S().chatDay >= 5; },
    chat() {
      if (!this.canChat) return null;
      S().chatDay = today();
      this.shiftRel(1);
      const id = this.owner.id;
      return DTC.Lines.pick([id], S().mode === 'hoa' ? 'chao' : 'khoe') || DTC.Lines.pick([id], 'chao');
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
    effect(e, who, ctx) {
      if (e.rival) {
        const r = S(), x = e.rival;
        if (x.rep) r.rep = U.clamp(Math.round((r.rep + x.rep) * 100) / 100, 1.5, 4.8);
        if (x.rel) this.shiftRel(x.rel);
        if (x.mode && x.mode !== r.mode) { r.mode = x.mode; DTC.emit('rival:mode', { mode: x.mode }); }
        if (x.kiot) {                                         // Chương 3 tx-kiot
          const c = this.c3, m = DTC.state.time.m;
          if (x.kiot === 'swap' && c.kiot) {
            const mine = DTC.state.kiosk && DTC.state.kiosk.shop ? DTC.state.kiosk.shop.type : null;
            c.kiot.type = U.pick(DTC.data.kiosk.shops.map(z => z.id).filter(id => id !== mine));
            this.news('swap');
          }
          if (x.kiot === 'keep') c.keepUntil = m + D().ch3.keepMonths;
          if (x.kiot === 'ignore') c.ignoreM = m;
        }
        return true;
      }
      if (e.omLive != null) {                                 // om-livestream: clip so sánh, dãy mình từ 4 sao (cộng phần dọn dẹp) thì được khen
        const L = D().om.live, good = DTC.state.rep + e.omLive >= L.at;
        DTC.Reputation.shift(good ? L.rep : -L.rep);
        if (ctx) ctx.result = good ? 'Clip “Trọ truyền thống vs co-living” lên xu hướng. Dân mạng khen dãy mình sạch, ấm cúng, chủ trọ dễ thương. Danh tiếng +' + String(L.rep).replace('.', ',') + '.'
          : 'Clip quay trúng góc tường ố, hành lang bừa bộn. Bình luận chê “trọ truyền thống là vầy đó hả”. Danh tiếng −' + String(L.rep).replace('.', ',') + '.';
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
