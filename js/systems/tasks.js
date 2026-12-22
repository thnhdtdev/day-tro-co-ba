// Nhiệm vụ theo chương (V2, từ Chương 2) + việc Cô Ba giao thêm (mọi chương). Dữ liệu: data/tasks.js.
// Chương 1 vẫn có nhiệm vụ Cô Ba theo mùa (quests.js).
//   - Nhóm nhiệm vụ: làm lần lượt; mỗi nhóm 2–3 mục (chỉ số đạt tới / làm việc n lần / giữ điều kiện n tháng liền).
//     Xong hết mục thì Cô Ba gửi thưởng, mở nhóm kế.
//   - Việc trong tháng: mỗi đầu tháng bốc 3 việc nhỏ, làm đủ 3 được thưởng.
// state.tasks = { ch (chương đang làm), g (nhóm thứ mấy), c: { việc: số lần từ khi mở nhóm }, st: { điều kiện: số tháng liền },
//                 ok: { mục thứ i: true } (mục đã xong, không tụt lại), log: [{ id, m }] (nhóm đã xong),
//                 ready: id nhóm đã xong hết mục, chờ người chơi bấm Nhận thưởng (chưa nhận thì chưa mở nhóm kế),
//                 month: { m, list: [{ id, c, ok }], paid },
//                 side: { cur: { id, c (đã làm), n (cần), chain, at (ngày nhận), ready (xong, chờ bấm Nhận) } | null, done: [id chain đã xong], k (số việc đã xong),
//                         last, swapDay (ngày bấm đổi việc gần nhất), skip: [id đã đổi, chưa giao lại tới khi xong việc khác] } }
//   - Việc Cô Ba giao thêm (side): luôn có một việc; xong thì thưởng, bốc việc mới ngay. Chương 1 chạy suốt; từ Chương 2 chạy khi
//     đã xong hết nhóm nhiệm vụ chương (đang làm nhóm thì tạm dừng, không đếm).
// Thưởng nhóm nhiệm vụ và việc giao thêm không tự cộng: xong thì chờ người chơi bấm Nhận ở khung Cô Ba giao (claimGroup / claimSide).
// Sự kiện: task:goal { group, goal } · task:groupReady { group, reward } (xong nhóm, chờ nhận) · task:group { group, reward, next } (đã nhận)
//          task:month { reward } · task:count { keys } (mỗi lần đếm việc)
//          task:sideReady { text, reward } (xong việc giao thêm, chờ nhận) · task:side { text, reward, next } (đã nhận, next = việc mới)
//          task:sideSwap { next, auto } (đổi việc)
(function () {
  const U = DTC.util;
  const D = () => DTC.data.tasks;
  const T = () => DTC.state.tasks;

  // ----- Chỉ số hiện tại -----
  const rooms = () => DTC.state.rooms;
  // Chương 4: dãy thứ hai (mã) và chạy fn trên dữ liệu dãy đó (không có dãy thì trả dflt)
  const own2 = () => { const b = DTC.state.branch; return b && b.own && DTC.Props.has(b.own) ? b.own : null; };
  const in2 = (fn, dflt) => { const id = own2(); return id ? DTC.Props.run(id, fn) : dflt; };
  const at2 = () => { const id = own2(); return !!id && DTC.Props.cur === id; };      // đang tính trên dãy thứ hai (đứng đó hoặc Props.run)
  const NOW = {
    tenants: () => rooms().filter(r => r.tenant).length,
    money: () => DTC.state.money,
    tang2: () => (DTC.state.built.tang2 ? 1 : 0),
    registered: () => DTC.Tenants.list().filter(t => t.registered).length,
    ac: () => rooms().filter(r => (r.levels['lam-mat'] || 0) >= 2).length,
    hotWater: () => rooms().filter(r => (r.levels['nuoc-nong'] || 0) >= 1).length,
    maxStay: () => Math.max(0, ...DTC.Tenants.list().map(t => DTC.state.time.m - t.since)),
    happyAvg: () => { const L = DTC.Tenants.list(); return L.length ? Math.round(L.reduce((a, t) => a + t.happy, 0) / L.length) : 0; },
    durOk: () => rooms().filter(r => r.durability >= 60).length,
    contracts: () => DTC.Tenants.list().filter(t => DTC.Contracts.active(t)).length,
    hood: () => DTC.Hood.rep,
    beatRival: () => (DTC.Rival.open && DTC.state.rep > DTC.Rival.rep ? 1 : 0),
    allDur: () => (rooms().every(r => r.durability >= 60) ? 1 : 0),
    rep: () => DTC.state.rep,
    shopOpen: () => (DTC.Shop.opened ? 1 : 0),
    shopFull: () => (DTC.Shop.opened && !DTC.Shop.empties.length ? 1 : 0),
    shopLvl: () => (DTC.Shop.opened ? DTC.state.shop.lvl : 0),
    sang: () => (DTC.state.home ? DTC.Home.sang : 0),                           // Nhà mình (Bước 8A)
    xom: () => (DTC.state.home ? DTC.Home.xom : 0),
    pets: () => DTC.Pets.list.length,
    sign: () => (DTC.Ads.ready && DTC.state.ads.sign ? 1 : 0),                  // Chương 3 (Bước 8A)
    staff: () => DTC.Staff.ids().length,
    sets: () => DTC.Furnish.count,
    tang3: () => (DTC.state.built.tang3 ? 1 : 0),
    apts: () => DTC.Apts.list().filter(x => x.stage === 'done').length,
    aptRent: () => rooms().filter(r => r.tenant && DTC.Apts.isApt(r.id)).length,
    metroRun: () => (DTC.BigEvents.metroRunning ? 1 : 0),
    shopStaff: () => (DTC.Shop.staff ? 1 : 0),                                  // Tìm người làm (Bước 4)
    seen: () => { const b = DTC.state.branch; return !b ? 0 : b.own || b.buy ? 3 : Object.keys(b.seen || {}).length; },   // Chương 4 (Bước 7A2)
    day2: () => (own2() ? 1 : 0),
    day2Hand: () => { const b = DTC.state.branch; return b && b.own && b.hand && b.hand.done ? 1 : 0; },
    day2Mgr: () => in2(() => (DTC.Staff.get('quanly') ? 1 : 0), 0),
    day2Full: () => (own2() && DTC.state.branch.full ? 1 : 0),
    day2Sets: () => in2(() => DTC.Furnish.count, 0),
    day2Rep: () => { const id = own2(); return id ? DTC.Props.of(id).rep : 0; },
    bestNet: () => Math.max(0, DTC.Branch.bestProfit() || 0),
    lowDebt: () => (DTC.state.debt < 80000000 ? 1 : 0),
  };
  const SHOW = { money: n => U.moneyShort(n), rep: n => n.toFixed(1).replace('.', ','), bestNet: n => U.moneyShort(n), day2Rep: n => n.toFixed(1).replace('.', ',') };      // cách hiện số
  // Chỉ số có / chưa: hiện chữ thay vì 0/1 (Chương 4)
  const SHOWX = {
    day2: ok => (ok ? 'xong' : DTC.state.branch && DTC.state.branch.buy ? 'đang sang tên' : 'chưa'),
    day2Hand: ok => (ok ? 'xong' : 'chưa'),
    day2Mgr: ok => (ok ? 'xong' : 'chưa'),
    day2Full: ok => (ok ? 'xong' : in2(() => rooms().filter(r => r.tenant).length + '/' + rooms().length + ' phòng', 'chưa có dãy')),
    lowDebt: ok => (ok ? 'xong' : 'còn ' + U.moneyShort(DTC.state.debt)),
  };

  // Điều kiện để bốc một việc (việc trong tháng, việc giao thêm)
  const NEED = {
    empty: () => DTC.Viewing.emptyRooms().length > 0,
    unregistered: () => DTC.Tenants.list().some(x => !x.registered),
    broken: () => rooms().some(r => r.leak || (r.broken && r.broken.length)),
    tenants: () => DTC.Tenants.list().length > 0,
    gossip: () => DTC.Neighbors.canGossip(),
    khuPho: () => DTC.Chapters.has('khuPho'),
    shop: () => DTC.Shop.opened,
    shopSeason: () => DTC.Shop.opened && DTC.Shop.items.some(x => x.season && !DTC.Shop.seasonLate(x.season)),   // đang mùa có hàng mùa bán
    hopDong: () => DTC.Chapters.has('hopDong'),
    home: () => !!(DTC.state.home && DTC.state.home.met),                      // đã về Nhà mình
    homeSet: () => !!(DTC.state.home && DTC.state.home.met) && !DTC.Home.rebuilding,   // không đang ở tạm nhà bà Chín
    pet: () => DTC.Pets.list.some(p => DTC.Pets.kind(p).kind !== 'ca'),        // có thú vuốt được
    petRoom: () => !!(DTC.state.home && DTC.state.home.met) && ['meo', 'cho', 'chim'].some(k => DTC.Pets.freeFor(k)),
    adPost: () => DTC.Ads.on && !DTC.Ads.whyNotPost(),                         // Chương 3 (Bước 8A)
    furnish: () => DTC.Furnish.on && rooms().some(r => !r.set),
    staff: () => DTC.Staff.on && DTC.data.staff.roles.some(x => !DTC.Staff.hired(x.id)),
    metroWork: () => DTC.BigEvents.metroWork,
    shopHire: () => !!DTC.Shop.canHire,                                         // Tìm người làm (Bước 4): tiệm cấp 2, tìm người trông được
    hireOpen: () => !!DTC.Hire && DTC.Hire.ready && DTC.Hire.openRoles.some(id => !DTC.Hire.worker(id)),   // còn việc chưa có người làm
    day2: () => !!own2(),                                                       // Chương 4 (Bước 7A2)
    broken2: () => in2(() => rooms().some(r => r.leak || (r.broken && r.broken.length)), false),
    furnish2: () => in2(() => DTC.Furnish.on && rooms().some(r => !r.set), false),
    empty2: () => in2(() => DTC.Viewing.emptyRooms().length > 0, false),
    mgrAway: () => DTC.Props.owned.some(id => id !== DTC.Props.cur && DTC.Props.run(id, () => !!DTC.Staff.get('quanly'))),
    shopOwn: () => !!(DTC.ShopTasks && DTC.ShopTasks.shop),                    // Quán theo khu (Bước 8A): có quán
  };

  // ----- Điều kiện cuối tháng (me = state.monthEnd sau khi tính hài lòng) -----
  // Dọn đi theo lịch, không phải vì chán: công nhân metro hết hạn, sinh viên thi xong (cùng người đi vì chuyện riêng t.sudden)
  const PLANNED = ['hetHan', 'thiXong'];
  // Sổ người đã dọn đi: tháng mm có ai bỏ đi (không tính đi theo lịch / chuyện riêng)
  const leftIn = mm => (DTC.state.book || []).some(b => b.to === mm && (b.reason === 'biMoiDi' || !(b.sudden || PLANNED.includes(b.reason))));
  const BAD = { khat: 1, khongCo: 1, coc: 1, neMat: 1, xinKhat: 1 };
  const END = {
    noOwe: me => !Object.values(me.results || {}).some(r => BAD[r.status]),
    nhaNuoc: () => DTC.Utility.on && DTC.Utility.rate === 'nhaNuoc',
    nobodyLeft: me => !(me.report && me.report.left.some(x => !x.planned)),   // người đi theo lịch / chuyện riêng không tính (PLANNED)
    rep35: () => DTC.state.rep >= 3.5,
    fullHouse: () => rooms().every(r => r.tenant),
    happy70: () => NOW.happyAvg() >= 70,
    rep4: () => DTC.state.rep >= 4,
    homeRep4: () => DTC.Props.run(DTC.Props.home, () => DTC.state.rep >= 4),       // Chương 4: hẻm 47 (đứng dãy nào cũng tính hẻm 47)
  };

  // ----- Sự kiện → việc được đếm -----
  const COUNT = {
    'contract:sign': e => (e.months > 0 ? ['contract'].concat(e.months >= 12 ? ['contract12'] : []) : []),
    'room:fix': e => (e.by ? [] : ['fix'].concat(at2() ? ['fix2'] : [])),
    'room:upgrade': () => ['upgrade'],
    'shop:sale': e => ['shopSale'].concat(e.sea ? ['shopSea'] : []),
    'shop:order': () => ['shopOrder'],
    'shop:upgrade': () => ['upgrade'],
    'shared:upgrade': e => (e.level > 0 ? ['upgrade'] : []),
    'viewer:accepted': e => {
      const type = DTC.data.tenantTypes.find(x => x.id === e.viewer.type);
      return ['rent'].concat(type && type.chapter >= 2 ? ['rentNew'] : [], e.viewer.special ? ['rentSpecial'] : [], at2() ? ['rent2'] : []);
    },
    'situation:result': e => (e.choice != null ? ['situation'].concat(/^(mt-|ev-metro-thi)/.test(e.sit.id) ? ['metroSit'] : [],
      e.inst && e.inst.prop && e.inst.prop !== DTC.Props.standing ? ['call'] : []) : []),          // Chương 4: tự quyết chuyện dãy vắng chủ (quản lý gọi)
    'life:merge': () => ['couple'],
    'life:change': e => (e.change && e.change.id === 'cuoi' ? ['couple'] : []),
    'review:post': e => (e.post.stars >= 4 ? ['goodReview'] : []),
    'tenant:register': () => ['register'],
    'hood:job': e => (e.ok ? ['hoodJob'] : []),
    'hood:fund': () => ['hoodFund'],
    'neighbors:gossip': () => ['gossip'],
    'home:buy': e => (e.lv > e.from ? ['homeBuy'] : []),                         // Nhà mình (Bước 8A)
    'pet:pet': () => ['petPet'],
    'pet:new': () => ['petNew'],
    'xe:change': e => (e.kind !== 'car' ? ['xeBuy'] : []),                     // mua xe máy, xe chở hàng, phụ kiện
    'xe:car': () => ['xeBuy'],                                                   // mua ô tô
    'ads:post': () => ['adPost'],                                                // Chương 3 (Bước 8A)
    'furnish:change': e => (e.set ? ['setBuy'].concat(at2() ? ['setBuy2'] : []) : []),
    'prop:change': e => (own2() && e.to === own2() ? ['trip2'] : []),            // Chương 4 (Bước 7A2): đi tới dãy thứ hai
    'hire:take': () => ['hire'],                                                 // Tìm người làm (Bước 4)
    'quan:upgrade': () => ['shopUp'], 'cafe:upgrade': () => ['shopUp'], 'cantin:upgrade': () => ['shopUp'],   // Quán theo khu (Bước 8A)
  };

  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;     // ngày thứ mấy kể từ đầu game
  const fillText = g => g.text.replace('{n}', g.now === 'money' || g.now === 'bestNet' ? U.moneyShort(g.n) : g.n);

  DTC.module('Tasks', {
    PLANNED,
    newGame(s) { s.tasks = { ch: 0, g: 0, c: {}, st: {}, ok: {}, log: [], month: null, side: { cur: null, done: [], k: 0, last: null, skip: [] } }; },

    get on() { return DTC.Chapters.n >= 2; },
    groups() { return D().groups[DTC.Chapters.n] || []; },
    get group() { return this.on ? this.groups()[T().g] || null : null; },

    init() {
      for (const ev of Object.keys(COUNT)) DTC.on(ev, e => this.count(COUNT[ev](e)));
      DTC.on('chapter:start', () => this.startChapter());
      DTC.on('month:start', () => this.newMonth());
      DTC.on('day:start', () => { this.check(); this.sideDay(); });
      for (const ev of ['money:change', 'rep:change']) DTC.on(ev, () => this.sideCheck());
    },

    // Bản lưu cũ đang ở Chương 2 (chưa có việc tháng này): bốc luôn
    afterLoad(s) {
      this.fixLeftStreak(s);
      if (this.on && this.group && s.tasks.side.cur && s.tasks.side.cur.ready) this.claimSide();   // chương vừa có nhóm nhiệm vụ: việc giao thêm chờ nhận thì Cô Ba gửi luôn
      if (this.on && s.tasks.ch !== DTC.Chapters.n) this.startChapter();
      else if (this.on && (!s.tasks.month || s.tasks.month.m !== s.time.m)) this.newMonth();
    },

    // Bản 0.6.1: trước đây người đi theo lịch (công nhân metro hết hạn, thi xong…) cũng làm chuỗi "Không ai dọn đi" về 0.
    //   Ván cũ: đếm lại chuỗi từ sổ người đã dọn đi, tính từ lúc bắt đầu nhóm đang làm (chỉ tăng, không giảm)
    fixLeftStreak(s) {
      const grp = this.on && this.group, t = s.tasks;
      if (!grp || t.ready || s.monthEnd || !grp.goals.some(g => g.streak === 'nobodyLeft')) return;
      const last = t.log[t.log.length - 1], from = t.g > 0 && last ? last.m : s.chapter.startM;
      let n = 0;
      for (let mm = s.time.m - 1; mm >= from && !leftIn(mm); mm--) n++;
      if (n > (t.st.nobodyLeft || 0)) t.st.nobodyLeft = n;
      this.check();
    },

    startChapter() {
      const t = T();
      if (t.ready) this.claimGroup();                      // sang chương mà chưa bấm nhận: Cô Ba gửi luôn
      if (t.side.cur && t.side.cur.ready) this.claimSide();
      Object.assign(t, { ch: DTC.Chapters.n, g: 0, c: {}, st: {}, ok: {} });
      t.side.cur = null;                                   // việc giao thêm dừng tới khi xong nhóm nhiệm vụ chương
      this.newMonth();
    },

    // ----- Đếm việc -----
    count(keys) {
      if (!keys.length) return;
      const t = T(), sd = t.side;
      if (this.sideOn && sd.cur && !sd.cur.ready) { const d = this.sideDef(sd.cur.id); if (d && d.count && keys.includes(d.count)) sd.cur.c++; }
      if (this.on) {
        DTC.emit('task:count', { keys });                  // khu phố (hood.js) đếm việc hàng xóm nhờ
        for (const k of keys) t.c[k] = (t.c[k] || 0) + 1;
        if (t.month && t.month.m === DTC.state.time.m) {
          for (const x of t.month.list) { const d = this.monthDef(x.id); if (d.count && keys.includes(d.count)) x.c++; }
        }
        this.check();
      }
      this.sideCheck();
    },

    // Tiến độ một mục của nhóm đang làm: { have, n, done, text, show }
    progress(g, i) {
      const t = T(), done = !!t.ok[i];
      const have = g.now ? NOW[g.now]() : g.count ? t.c[g.count] || 0 : t.st[g.streak] || 0;
      const fmt = SHOW[g.now] || (x => String(x));
      const ok = done || have >= g.n;
      const show = g.now && SHOWX[g.now] ? SHOWX[g.now](ok) : fmt(ok ? g.n : Math.min(have, g.n)) + '/' + fmt(g.n);
      return { text: fillText(g), have, n: g.n, done: ok, show, streak: !!g.streak };
    },

    // Xét mục nào xong; xong hết nhóm thì chờ bấm Nhận thưởng. Gọi mỗi ngày, mỗi khi đếm việc, cuối tháng
    check() {
      const grp = this.group;
      if (!grp) return;
      const t = T();
      if (t.ready) return;
      grp.goals.forEach((g, i) => {
        if (t.ok[i] || this.progress(g, i).have < g.n) return;
        t.ok[i] = true;
        DTC.emit('task:goal', { group: grp, goal: g, text: fillText(g) });
      });
      if (!grp.goals.every((g, i) => t.ok[i])) return;
      t.ready = grp.id;
      DTC.emit('task:groupReady', { group: grp, reward: grp.reward || {} });
    },
    // Người chơi bấm Nhận thưởng nhóm: cộng thưởng, mở nhóm kế
    claimGroup() {
      const grp = this.group, t = T();
      if (!grp || t.ready !== grp.id) return null;
      const rw = grp.reward || {};
      t.ready = null;
      t.log.push({ id: grp.id, m: DTC.state.time.m });
      t.g++; t.c = {}; t.st = {}; t.ok = {};
      if (rw.money) DTC.Economy.add(rw.money, 'Cô Ba thưởng: ' + grp.title.toLowerCase(), 'khac');
      if (rw.rep) DTC.Reputation.shift(rw.rep);
      DTC.emit('task:group', { group: grp, reward: rw, next: this.group });
      this.check();                                        // nhóm kế có thể đạt sẵn
      this.sideCheck();
      return rw;
    },

    // ----- Việc trong tháng -----
    monthDef(id) { return D().monthly.find(x => x.id === id); },
    newMonth() {
      if (!this.on) return;
      const t = T(), m = DTC.state.time.m;
      if (t.month && t.month.m === m) return;
      const pool = D().monthly.filter(x => !x.need || NEED[x.need]());
      const list = [];
      while (list.length < 3 && pool.length) list.push(pool.splice(U.int(0, pool.length - 1), 1)[0]);
      t.month = { m, list: list.map(x => ({ id: x.id, c: 0, ok: false })), paid: false };
    },
    // Việc trong tháng để hiện: [{ text, show, done, endOnly }]
    monthView() {
      const t = T();
      if (!this.on || !t.month) return null;
      const items = t.month.list.map(x => {
        const d = this.monthDef(x.id), n = d.n || 1;
        return { text: d.text.replace('{n}', n), done: x.ok || (d.count && x.c >= n), show: d.end ? (x.ok ? '✓' : 'cuối tháng') : Math.min(x.c, n) + '/' + n, endOnly: !!d.end };
      });
      return { items, done: items.filter(x => x.done).length, total: items.length, paid: t.month.paid, reward: D().monthlyReward };
    },

    // ----- Cuối tháng (rent.js gọi sau khi tính hài lòng): điều kiện liền tháng, việc chấm cuối tháng, thưởng tháng -----
    monthEnd(me) {
      if (!this.on) return null;
      const t = T(), out = { goals: [], group: null, month: null };
      const grp = this.group;
      if (grp && !t.ready) {
        for (const g of grp.goals) if (g.streak) t.st[g.streak] = END[g.streak](me) ? (t.st[g.streak] || 0) + 1 : 0;
      }
      const mo = t.month;
      if (mo && !mo.paid) {
        for (const x of mo.list) { const d = this.monthDef(x.id); x.ok = d.end ? END[d.end](me) : x.c >= (d.n || 1); }
        if (mo.list.length && mo.list.every(x => x.ok)) {
          mo.paid = true;
          DTC.Economy.add(D().monthlyReward, 'Thưởng việc trong tháng', 'khac');
          out.month = D().monthlyReward;
          DTC.emit('task:month', { reward: D().monthlyReward });
        }
      }
      const before = t.log.length;
      this.check();
      if (t.log.length > before) out.group = t.log[t.log.length - 1].id;
      return out;
    },

    // ----- Việc Cô Ba giao thêm -----
    get sideOn() { const s = DTC.state; return !!(s && s.tasks && s.tasks.side) && !(this.on && this.group); },
    sideDef(id) { const S = D().side; return S.chain.find(x => x.id === id) || S.pool.find(x => x.id === id); },
    // Số cần đạt của việc kiểu chỉ số (add: lấy số hiện tại cộng thêm, làm tròn lên theo step, không quá cap)
    sideTarget(d) {
      if (!d.add) return d.n;
      const st = d.step || 1;
      let n = Math.round(Math.ceil((NOW[d.now]() + d.add) / st - 1e-9) * st * 1000) / 1000;
      if (d.cap != null) n = Math.min(n, d.cap);
      return n;
    },
    // Bốc việc mới: chain trước (theo thứ tự), làm không được thì bốc ngẫu nhiên trong pool. skip: việc vừa xong / vừa bỏ
    pickSide(skip) {
      const sd = T().side, S = D().side;
      sd.skip = sd.skip || [];
      if (skip && !sd.skip.includes(skip)) sd.skip.push(skip);
      const ok = d => !sd.skip.includes(d.id) && (!d.need || NEED[d.need]()) && (!d.now || NOW[d.now]() < this.sideTarget(d));
      let d = S.chain.find(x => !sd.done.includes(x.id) && ok(x));
      const chain = !!d;
      if (!d) {
        let L = S.pool.filter(x => x.id !== sd.last && ok(x));
        if (!L.length) { sd.skip = skip ? [skip] : []; L = S.pool.filter(x => x.id !== sd.last && ok(x)); }      // bỏ qua hết rồi: mở lại
        if (!L.length) L = S.pool.filter(ok);
        d = L.length ? U.pick(L) : null;
      }
      sd.cur = d ? { id: d.id, c: 0, n: d.now ? this.sideTarget(d) : d.n, chain, at: dayNo() } : null;
      return sd.cur;
    },
    sideText(d, n) { return d.text.replace('{n}', (SHOW[d.now] || String)(n)); },
    // Đầu ngày: chưa có việc thì bốc; việc đang làm hết điều kiện mà chưa làm được gì thì đổi việc khác
    sideDay() {
      if (!this.sideOn) return;
      const sd = T().side, d = sd.cur && this.sideDef(sd.cur.id);
      const stuck = d && !sd.cur.c && dayNo() - (sd.cur.at || 0) >= D().side.stuckDays;    // lâu quá chưa làm được: Cô Ba đổi việc
      if (!d) this.pickSide();
      else if (sd.cur.ready) return;                       // xong rồi, chờ bấm Nhận
      else if (d.need && !NEED[d.need]() && !sd.cur.c && !d.now) this.pickSide(d.id);
      else if (stuck && this.pickSide(d.id)) DTC.emit('task:sideSwap', { next: this.sideView(), auto: true });
      this.sideCheck();
    },
    // Người chơi bấm "Đổi việc" (mỗi ngày một lần)
    get canSwap() { const sd = this.sideOn && T().side; return !!(sd && sd.cur && !sd.cur.ready && sd.swapDay !== dayNo()); },
    swapSide() {
      if (!this.canSwap) return null;
      const sd = T().side;
      sd.swapDay = dayNo();
      this.pickSide(sd.cur.id);
      const next = this.sideView();
      DTC.emit('task:sideSwap', { next, auto: false });
      return next;
    },
    // Xét việc giao thêm xong chưa: xong thì đánh dấu chờ bấm Nhận (không đếm thêm, không đổi việc)
    sideCheck() {
      if (!this.sideOn) return;
      const sd = T().side, S = D().side;
      if (!sd.cur && !this.pickSide()) return;
      if (sd.cur.ready) return;
      const d = this.sideDef(sd.cur.id);
      if (!d) { sd.cur = null; return; }
      const have = d.now ? NOW[d.now]() : sd.cur.c;
      if (have < sd.cur.n) return;
      sd.cur.ready = true;
      DTC.emit('task:sideReady', { text: this.sideText(d, sd.cur.n), reward: sd.cur.chain ? S.reward : S.poolReward });
    },
    // Người chơi bấm Nhận: cộng thưởng, bốc việc mới ngay
    claimSide() {
      const sd = T().side, S = D().side;
      if (!sd.cur || !sd.cur.ready) return null;
      const d = this.sideDef(sd.cur.id);
      const text = d ? this.sideText(d, sd.cur.n) : '', reward = sd.cur.chain ? S.reward : S.poolReward;
      if (sd.cur.chain && d) sd.done.push(d.id);
      sd.k++; sd.last = sd.cur.id; sd.skip = [];           // xong một việc: mấy việc đã đổi được giao lại
      this.pickSide();                                 // bốc việc mới trước khi cộng tiền (money:change gọi lại sideCheck)
      DTC.Economy.add(reward, 'Cô Ba thưởng: ' + text.toLowerCase(), 'khac');
      DTC.emit('task:side', { text, reward, next: this.sideView() });
      return reward;
    },
    // Cho giao diện: { text, show, reward, k } hoặc null
    sideView() {
      if (!this.sideOn) return null;
      const sd = T().side;
      if (!sd.cur && !this.pickSide()) return null;
      const d = this.sideDef(sd.cur.id);
      if (!d) return null;
      const n = sd.cur.n, have = d.now ? NOW[d.now]() : sd.cur.c, fmt = SHOW[d.now] || String, ready = !!sd.cur.ready;
      const show = ready ? 'xong' : d.now === 'allDur' ? rooms().filter(r => r.durability >= 60).length + '/' + rooms().length + ' phòng'
        : fmt(Math.min(have, n)) + '/' + fmt(n);
      return { text: this.sideText(d, n), show, ready, reward: sd.cur.chain ? D().side.reward : D().side.poolReward, k: sd.k, swap: this.canSwap };
    },

    // Cho giao diện: nhóm đang làm
    view() {
      const grp = this.group, all = this.groups();
      if (!this.on) return null;
      if (!grp) return all.length ? { finished: true, total: all.length } : null;
      return {
        title: grp.title, index: T().g + 1, total: all.length, reward: grp.reward || {}, ready: T().ready === grp.id,
        goals: grp.goals.map((g, i) => this.progress(g, i)),
      };
    },
  });
})();
