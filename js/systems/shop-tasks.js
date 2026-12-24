// Việc ở quán (Quán theo khu Bước 8A). Dữ liệu: data/tasks.js shops.
//   Có quán (quán cơm KCN / cà phê sách Làng ĐH / căn tin Phố TT, mỗi ván tối đa một quán) thì Cô Ba giao lần lượt chuỗi việc của quán,
//   song song với nhiệm vụ chương. Một lúc một việc; xong thì chờ bấm Nhận (khung Cô Ba giao, tab Nhiệm vụ), nhận xong mở việc kế.
//   Việc chưa làm được lúc đó (need) thì để sau. Hết quán (bán căn tin cho chuỗi) thì thôi.
// state.shopTasks = { shop ('quan' | 'cafe' | 'cantin' | null), cur: { id, base, c, st, ready, at } | null, done: [id], k (đã nhận),
//                     d: { wait } (hôm nay, quán cơm), mo: { on, minStar, endM } (tháng này) }
// Sự kiện: shopTask:ready { text, reward } · shopTask:claim { text, reward, next }
(function () {
  const S = () => DTC.state.shopTasks;
  const D = () => DTC.data.tasks.shops;
  const NAME = { quan: 'quán cơm', cafe: 'cà phê sách', cantin: 'căn tin' };

  const size = o => (o ? Object.keys(o).length : 0);
  const NOW = {
    quanN: () => DTC.state.quan.total.n,
    cafeN: () => DTC.state.cafe.total.n,
    cantinN: () => DTC.state.cantin.total.n,
    quanStaff: () => size(DTC.state.quan.staff && DTC.state.quan.staff.list),
    cafeStaff: () => size(DTC.state.cafe.staff && DTC.state.cafe.staff.list),
    cantinStaff: () => size(DTC.state.cantin.staff && DTC.state.cantin.staff.list),
    quanRank: () => DTC.Quan.rank,
    cantinRank: () => DTC.Cantin.rank,
    cafeGac: () => DTC.state.cafe.total.gac || 0,
    cafeUp: () => DTC.Cafe.upCount,
    lauBuilt: () => (DTC.QuanLau.built ? 1 : 0),           // lầu ở ghép trên quán cơm
    lauPeople: () => DTC.QuanLau.count,
    lauUp: () => DTC.QuanLau.upCount,
    cantinUp: () => DTC.Cantin.upCount,
    roofBuilt: () => (DTC.CantinRoof.built ? 1 : 0),        // sân thượng tối của căn tin
    roofN: () => DTC.state.cantin.roof ? DTC.state.cantin.roof.total.n : 0,
    roofUp: () => DTC.CantinRoof.upCount,
    roofStaff: () => DTC.CantinStaff.ids().filter(id => DTC.CantinStaff.isRoof(id)).length,
  };
  const NEED = {
    quanTab: () => DTC.Quan.tabRule !== 'khong',
    lauBuilt: () => DTC.QuanLau.built,
    cafeShelf: () => DTC.Cafe.shelf,
    cantinChain: () => DTC.Cantin.chainOn,
    roofOffer: () => { const R = DTC.CantinRoof; return R.built || R.st.on || (DTC.Cantin.rank >= R.data.rank && !R.st.gone); },   // sân thượng đã / sắp được rủ thuê
    roofBuilt: () => DTC.CantinRoof.built,
  };
  // Sự kiện → việc
  const COUNT = {
    'quan:order': () => 'quanOrder',
    'quan:payday': e => (e.how !== 'xoa' && !e.gone && e.full + e.half > 0 ? 'quanPaid' : null),
    'quan:deal': e => (e.kind === 'sign' ? 'quanDeal' : null),
    'cafe:rule': () => 'cafeRule',
    'cantin:review': e => (e.s >= 4 ? 'cantinGoodRv' : null),
    'cantin:sit': e => (e.k === 'tiecBan' || e.k === 'tiecTam' ? 'cantinTiec' : null),
    'roof:party': e => (e.full ? 'roofParty' : null),
  };
  // Điều kiện tháng (xét cuối tháng): true đạt · false đứt chuỗi · null tháng này không tính
  const MONTH = {
    cafeShelf: () => DTC.Cafe.shelf,
    lauClean: () => { const L = DTC.QuanLau, pm = L.st.prevMon; return !L.built ? false : pm && pm.m === DTC.state.time.m ? (pm.days >= 10 ? pm.clean : null) : null; },
    cafeThiQuiet: mo => (DTC.Cafe.thiNow ? !mo.on && DTC.state.cafe.total.n > (mo.n0 || 0) : null),
    cantinStar: mo => Math.min(mo.minStar, DTC.Cantin.star) >= 4.5,
    cantinBeat: mo => (DTC.Cantin.chainOn ? Math.min(mo.minStar, DTC.Cantin.star) >= DTC.data.cantin.chain.starBeat : false),
  };
  const fill = d => d.text.replace('{n}', d.n);

  DTC.module('ShopTasks', {
    newGame(s) { s.shopTasks = { shop: null, cur: null, done: [], k: 0, d: { wait: 0 }, mo: { on: 0, minStar: 5, n0: 0, endM: null } }; },
    afterLoad(s) { if (!s.shopTasks) this.newGame(s); this.sync(); },

    get ready() { return !!(DTC.state && DTC.state.shopTasks); },
    // Quán đang có
    get shop() {
      if (DTC.Quan && DTC.Quan.own) return 'quan';
      if (DTC.Cafe && DTC.Cafe.own) return 'cafe';
      if (DTC.Cantin && DTC.Cantin.own) return 'cantin';
      return null;
    },
    get list() { const sh = this.ready && S().shop; return sh ? D()[sh] : []; },
    def(id) { return this.list.find(x => x.id === id) || null; },

    init() {
      for (const ev of Object.keys(COUNT)) DTC.on(ev, e => { const k = COUNT[ev](e || {}); if (k) this.count(k); });
      DTC.on('quan:lost', e => { if (this.ready && e.why === 'wait') S().d.wait++; });
      DTC.on('quan:day', e => this.quanDay(e.day));
      DTC.on('cafe:lost', e => { if (this.ready && e.why === 'on') S().mo.on++; });
      DTC.on('cantin:review', () => this.track());
      DTC.on('day:start', () => { this.track(); this.sync(); });
      DTC.on('month:start', () => this.monthStart());
      DTC.on('month:end', e => this.monthEnd(e));
      for (const ev of ['quan:buy', 'cafe:buy', 'cantin:rent', 'cantin:sold', 'quan:upgrade', 'cafe:upgrade', 'cantin:upgrade', 'quan:rank', 'cantin:rank',
        'quanStaff:change', 'cafeStaff:change', 'cantinStaff:change', 'hire:change', 'money:change', 'cafe:sale', 'cantin:sale', 'quan:sale', 'lau:build', 'lau:change', 'lau:upgrade', 'roof:rent', 'roof:build', 'roof:upgrade', 'roof:sale']) DTC.on(ev, () => this.sync());
    },

    // Mở / đổi quán, bốc việc, xét xong chưa
    sync() {
      if (!this.ready) return;
      const p = S(), sh = this.shop;
      if (p.shop !== sh) {                                // có quán mới / hết quán: chuỗi việc theo quán đó
        if (p.cur && p.cur.ready && p.shop) this.claim(true);   // còn việc xong chưa nhận: Cô Ba gửi luôn
        p.shop = sh; p.cur = null;
        this.monthStart();
      }
      if (!sh) return;
      if (!p.cur || (this.fresh() && (this.blocked(p.cur.id) || this.earlier()))) this.pick();
      this.check();
    },
    // Việc đang làm chưa có chút tiến độ nào (đổi được mà không mất gì)
    fresh() {
      const cur = S().cur, d = cur && this.def(cur.id);
      return !!cur && !cur.ready && !cur.c && !cur.st && !(d && d.gain && NOW[d.gain]() > cur.base);
    },
    // Có việc đứng trước trong chuỗi vừa làm được lại (trước đó để sau vì need)
    earlier() {
      const p = S(), L = this.list, i = L.findIndex(x => x.id === p.cur.id);
      return L.slice(0, i).some(x => !p.done.includes(x.id) && !(x.need && !NEED[x.need]()));
    },
    blocked(id) { const d = this.def(id); return !d || (d.need && !NEED[d.need]()); },
    // Việc kế: việc đầu chuỗi chưa xong mà làm được lúc này (đang làm việc khác thì giữ thứ tự)
    pick() {
      const p = S(), d = this.list.find(x => !p.done.includes(x.id) && !(x.need && !NEED[x.need]()));
      p.cur = d ? { id: d.id, base: d.gain ? NOW[d.gain]() : 0, c: 0, st: 0, ready: false, at: DTC.state.time.m } : null;
      return p.cur;
    },
    have(d, cur) {
      if (d.now) return NOW[d.now]();
      if (d.gain) return NOW[d.gain]() - cur.base;
      if (d.count) return cur.c;
      return cur.st;
    },
    check() {
      const p = S(), cur = p.cur;
      if (!cur || cur.ready) return;
      const d = this.def(cur.id);
      if (!d || this.have(d, cur) < d.n) return;
      cur.ready = true;
      DTC.emit('shopTask:ready', { text: fill(d), reward: d.reward });
    },
    count(k) {
      if (!this.ready) return;
      const cur = S().cur, d = cur && this.def(cur.id);
      if (d && !cur.ready && d.count === k) { cur.c++; this.check(); }
    },

    // Quán cơm: số liệu hôm qua (quan:day) → chuỗi ngày không ai bỏ đi vì chờ
    quanDay(day) {
      if (!this.ready) return;
      const p = S(), cur = p.cur, d = cur && this.def(cur.id), wait = p.d.wait;
      p.d.wait = 0;
      if (!d || cur.ready || d.days !== 'quanNoWait' || !day || day.n < 20) return;
      cur.st = wait ? 0 : cur.st + 1;
      this.check();
    },
    // Theo dõi trong tháng: sao thấp nhất của căn tin
    track() {
      if (!this.ready || !(DTC.Cantin && DTC.Cantin.own)) return;
      const mo = S().mo;
      mo.minStar = Math.min(mo.minStar, DTC.Cantin.star);
    },
    monthStart() {
      if (!this.ready) return;
      const p = S();
      p.mo = { on: 0, minStar: DTC.Cantin && DTC.Cantin.own ? DTC.Cantin.star : 5, n0: DTC.state.cafe ? DTC.state.cafe.total.n : 0, endM: p.mo.endM };
    },
    monthEnd(e) {
      if (!this.ready) return;
      const p = S(), cur = p.cur, d = cur && this.def(cur.id), m = e ? e.m : DTC.state.time.m;
      if (p.mo.endM === m) return;                      // mở lại ván lúc đang chờ cuối tháng: đừng tính hai lần
      p.mo.endM = m;
      this.track();
      if (!d || cur.ready || !d.months) return;
      const ok = MONTH[d.months](p.mo);
      if (ok == null) return;
      cur.st = ok ? cur.st + 1 : 0;
      this.check();
    },

    // Người chơi bấm Nhận. quiet: tự gửi (đổi quán)
    claim(quiet) {
      if (!this.ready) return null;
      const p = S(), cur = p.cur, d = cur && this.def(cur.id);
      if (!d || !cur.ready) return null;
      p.done.push(d.id); p.k++;
      p.cur = null;
      if (!quiet) this.pick();
      DTC.Economy.add(d.reward, 'Cô Ba thưởng: ' + fill(d).toLowerCase(), 'khac');
      if (!quiet) { this.check(); DTC.emit('shopTask:claim', { text: fill(d), reward: d.reward, next: this.view() }); }
      return d.reward;
    },

    // Cho giao diện: việc đang làm { shop, name, text, show, ready, reward, i, total, wait } hoặc null
    view() {
      if (!this.ready) return null;
      const p = S();
      if (!p.shop) return null;
      const L = this.list, cur = p.cur, d = cur && this.def(cur.id);
      if (!d) {
        const left = L.filter(x => !p.done.includes(x.id));
        if (!left.length) return null;
        return { shop: p.shop, name: NAME[p.shop], text: 'Chờ: ' + fill(left[0]).toLowerCase(), show: '', ready: false, reward: left[0].reward, i: p.done.length, total: L.length, wait: true };
      }
      const have = Math.max(0, this.have(d, cur));
      const show = cur.ready ? 'xong' : d.now === 'quanRank' || d.now === 'cantinRank' ? 'hạng ' + Math.min(have, d.n) + '/' + d.n
        : (d.days || d.months) ? Math.min(have, d.n) + '/' + d.n + (d.days ? ' ngày' : ' tháng') : Math.min(have, d.n) + '/' + d.n;
      return { shop: p.shop, name: NAME[p.shop], text: fill(d), show, ready: !!cur.ready, reward: d.reward, i: p.done.length, total: L.length, months: !!d.months };
    },
    // Cho tab Nhiệm vụ: cả chuỗi [{ text, reward, state 'done' | 'now' | 'later' }]
    all() {
      const p = this.ready && S();
      if (!p || !p.shop) return [];
      return this.list.map(x => ({ text: fill(x), reward: x.reward, state: p.done.includes(x.id) ? 'done' : p.cur && p.cur.id === x.id ? 'now' : 'later', need: !!(x.need && !NEED[x.need]()) }));
    },
    get name() { const p = this.ready && S(); return p && p.shop ? NAME[p.shop] : ''; },
  });
})();
