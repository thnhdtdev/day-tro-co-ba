// Nhiều dãy trọ (Chương 4, KICH-BAN-CHUONG-4.md mục Kỹ thuật): cách làm ĐỔI CHỖ (swap).
//   Mọi hệ thống vẫn đọc state.rooms, state.tenants… như cũ = dãy đang đứng. Dãy không đứng cất phần riêng trong
//   state.props.list[id]. Đi qua dãy khác: cất phần của dãy đang đứng vào list, lấy phần dãy kia ra đặt lên state,
//   House.use(id) đổi bố cục (data/house.js + data/props.js), báo 'prop:change' để vẽ lại người, đóng bảng.
//   Phần chung (tiền, nợ, giờ, chương, tiệm, ki-ốt, hụi, khu phố, đối thủ, sự kiện, Nhà mình, thành tựu, việc Cô Ba) giữ trên state.
// state.props = { cur: 'hem47', list: { [id]: { rooms, tenants, … } }, owned: ['hem47', …], travel: null, names: { id: tên đổi } }
// Trọ Xanh (Bước 2C) cùng hẻm 47 (data/props.js sameAlley): đi bộ là tới, chạy ngầm thu đủ khi mình đứng trong hẻm, cầu metro vẫn thấy.
// Bước 1: dãy thử, Bản đồ đơn giản (js/ui/map.js), đi lại mất giờ, chạy ngầm tối thiểu (tiền phòng cuối tháng, chưa có quản lý: thu 60%).
// Sự kiện: prop:change { from, to } · prop:travel { to, hours } · prop:add { id }
(function () {
  const U = DTC.util;
  const P = () => DTC.data.props;
  const S = () => DTC.state.props;
  // Phần riêng mỗi dãy (đủ hết, sót một cái là hai dãy lẫn nhau)
  const KEYS = ['rooms', 'tenants', 'viewing', 'rels', 'shared', 'built', 'construction', 'rep', 'reviews', 'posts',
    'apts', 'staff', 'ads', 'utility', 'book', 'gossipM', 'repMod'];
  const AWAY = { collect: 0.6 };     // chưa có quản lý: cuối tháng thu được 60%, còn lại thành nợ (Bước 3: quản lý thu 70–90%)
  const clone = o => JSON.parse(JSON.stringify(o));

  DTC.module('Props', {
    KEYS,
    newGame(s) { s.props = { cur: P().home, list: {}, owned: [P().home], travel: null }; },
    afterLoad(s) {
      if (!s.props) this.newGame(s);
      DTC.House.use(s.props.cur);                     // bố cục đúng dãy đang đứng trước khi mô-đun khác dựng lại
      s.props.travel = null;
    },

    get ready() { return !!(DTC.state && DTC.state.props); },
    get cur() { return this.ready ? S().cur : P().home; },
    get atHome() { return this.cur === P().home; },     // đang đứng hẻm 47 (cảnh hàng xóm, tiệm, ki-ốt, metro chỉ vẽ ở đây)
    // Dãy nằm trong hẻm 47 (chính hẻm 47 hoặc Trọ Xanh cuối hẻm)
    alley(id = this.cur) { const x = this.info(id); return id === P().home || !!(x && x.sameAlley); },
    get inAlley() { return this.alley(); },
    get owned() { return this.ready ? S().owned.slice() : [P().home]; },
    get many() { return this.ready && S().owned.length > 1; },
    has(id) { return this.ready && S().owned.includes(id); },
    info(id = this.cur) { return P().list[id]; },
    title(id = this.cur) { const n = this.renamed(id); if (n) return n.name; const x = this.info(id); return x ? x.name : id; },
    short(id = this.cur) { const n = this.renamed(id); if (n) return n.short; const x = this.info(id); return x ? x.short : id; },
    // Tên mình tự đặt lại (Trọ Xanh → "Dãy Trọ Cô Ba 2"): { name, short } hoặc null nếu giữ tên cũ
    renamed(id = this.cur) { return (this.ready && S().names && S().names[id]) || null; },
    rename(id, name, short) { const st = S(); (st.names || (st.names = {}))[id] = { name, short: short || name }; DTC.emit('prop:rename', { id, name }); },
    // Tiền tố mã người xem / người thuê ở dãy này (hẻm 47 không có: mã cũ giữ nguyên) để hai dãy không trùng mã
    tag(id = this.cur) { return id === P().home ? '' : id + '-'; },
    // Phần riêng của một dãy (đang đứng thì là chính state)
    of(id) { const s = DTC.state; return id === S().cur ? s : S().list[id]; },
    get traveling() { return this.ready && !!S().travel; },

    // Có thêm một dãy (sang lại): dựng phần riêng mới theo bố cục dãy đó. o.rep: sao lúc nhận (Trọ Xanh theo sao chú Hai)
    add(id, o = {}) {
      const s = DTC.state, x = this.info(id);
      if (!x || this.has(id)) return false;
      const keep = DTC.House.using;
      DTC.House.use(id);
      const built = Object.assign({}, x.built || {});
      const part = { rooms: DTC.House.freshRooms(built), tenants: {}, viewing: { list: [], nextId: 1 }, rels: {}, shared: {}, built,
        construction: null, rep: o.rep != null ? o.rep : x.rep != null ? x.rep : DTC.CONFIG.rep.start, reviews: [], posts: [], book: [], gossipM: -1 };
      for (let i = 0; i < DTC.CONFIG.rep.seedReviews; i++) part.reviews.push({ stars: part.rep, by: 'cu', m: -1, weight: 1 });
      // Phần do mô-đun tự dựng (hình dạng đúng như ván mới)
      const tmp = {};
      DTC.Apts.newGame(tmp); DTC.Staff.newGame(tmp); DTC.Ads.newGame(tmp); DTC.Utility.newGame(tmp);
      Object.assign(part, clone(tmp));
      DTC.House.use(keep);
      S().list[id] = part;
      S().owned.push(id);
      DTC.emit('prop:add', { id });
      return true;
    },

    // Đổi chỗ ngay (không mất giờ). Đi có mất giờ: travel()
    go(id) {
      const from = S().cur;
      if (!this.swap(id)) return false;
      DTC.emit('prop:change', { from, to: id });
      return true;
    },
    // Đổi chỗ phần riêng, không báo ai (go() và run() dùng)
    swap(id) {
      const s = DTC.state, st = S();
      if (!this.has(id) || id === st.cur) return false;
      const from = st.cur, part = st.list[id];
      const away = {};
      for (const k of KEYS) away[k] = s[k];
      for (const k of KEYS) s[k] = part[k];
      delete st.list[id];
      st.list[from] = away;
      st.cur = id;
      DTC.House.use(id);
      return true;
    },
    // Làm việc trên dữ liệu dãy id (đổi chỗ tạm rồi đổi lại, không báo prop:change). Người trong cảnh có thể lẫn:
    // xong thì People.rebuild() nếu fn có thêm / bớt người thuê (branch.js dựng người ở sẵn của dãy vừa sang lại)
    run(id, fn) {
      const back = S().cur;
      if (id === back || !this.has(id)) return fn();
      this.swap(id);
      try { return fn(); } finally { this.swap(back); }
    },
    // Cho giờ game trôi (cả các dãy vẫn chạy). Dừng sớm khi tới cuối tháng hay có hộp cần quyết
    pass(hours) {
      const C = DTC.CONFIG.time, steps = Math.round(hours * C.secPerDay / (C.dayTo - C.dayFrom) * 60);
      for (let i = 0; i < steps && DTC.Game.running && !DTC.state.time.waiting; i++) DTC.call('update', 1 / 60);
    },

    // Giờ đi từ dãy đang đứng tới dãy kia (hẻm 47 ↔ khu mới), theo xe (data/garage.js; KICH-BAN-CHUONG-4.md bảng Đi lại)
    hours(to) {
      const x = this.info(to === P().home ? this.cur : to), base = x && x.travel ? x.travel.hours : 3;
      if (base <= 0) return 0;
      const G = DTC.Garage;
      if (G && G.hasCar) return DTC.Helpers && DTC.Helpers.has('tai-xe') ? Math.min(base, 1.5) : Math.min(base, 2) + (this.rush() ? 1 : 0);
      if (G && G.ready && DTC.state.home.xe.moto > 0) return Math.min(base, 2);
      return base;
    },
    rush() { const h = DTC.Clock.hour; return (h >= 7 && h < 9) || (h >= 17 && h < 19); },
    // Đi qua dãy khác: giờ game chạy tới (cả hai dãy vẫn chạy), rồi đổi chỗ, về cảnh dãy trọ
    canTravel(to) { return this.has(to) && to !== this.cur && !this.traveling && DTC.Game.running && !DTC.state.time.waiting && !DTC.state.monthEnd; },
    travel(to, done) {
      if (!this.canTravel(to)) return false;
      const hours = this.hours(to);
      S().travel = { to, hours };
      DTC.emit('prop:travel', { to, hours });
      this.pass(hours);                                // dừng sớm nếu tới cuối tháng hay có hộp cần quyết (vẫn tới nơi)
      S().travel = null;
      this.go(to);
      if (DTC.Render.where !== 'day') DTC.Render.go('day');
      if (done) done();
      return true;
    },

    // ----- Chạy ngầm tối thiểu (Bước 1): cuối tháng thu tiền phòng dãy vắng chủ -----
    init() {
      DTC.on('month:end', () => this.awayRent());
    },
    awayRent() {
      if (!this.many) return;
      for (const id of S().owned) {
        if (id === S().cur) continue;
        const part = S().list[id], rate = this.alley(id) && this.inAlley ? 1 : AWAY.collect;   // cùng hẻm: mình đi gõ cửa được, thu đủ
        let got = 0, owed = 0;
        for (const t of Object.values(part.tenants)) {
          const due = t.rent, paid = Math.round(due * rate / 10000) * 10000;
          got += paid;
          if (due > paid) { t.owedAmount = (t.owedAmount || 0) + (due - paid); t.owedMonths = (t.owedMonths || 0) + 1; owed += due - paid; }
        }
        if (got) DTC.Economy.add(got, 'Tiền phòng ' + this.title(id) + (rate < 1 ? ' (không ai quản lý, thu được ' + Math.round(rate * 100) + '%)' : ''), 'phong');
        DTC.emit('prop:rent', { id, got, owed });
      }
    },
  });
})();
