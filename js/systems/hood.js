// Khu phố hẻm 47 (V2 Bước 5). Dữ liệu: data/hood.js. Mở từ Chương 2 (DTC.Chapters.has('khuPho')).
//   - Uy tín khu phố 0–100: từ 40 chú Bảy ký giấy xây tầng, từ 70 cô Tư báo trước tin xấu + anh Sơn giới thiệu khách,
//     dưới 20 hàng xóm méc phường (tình huống hood-mec).
//   - Thân 0–100 với cô Tư, anh Sơn, chú Bảy: từ 50 mỗi người có một ưu đãi.
//   - Việc nhờ: mỗi người thỉnh thoảng nhờ một việc (trả tiền / đợi / làm việc n lần / đạt điều kiện / giữ yên).
//   - Ghé từng nơi: hỏi chuyện, cà phê, góp quỹ, nhờ khai báo tạm trú…; làm tiệc mời cả hẻm.
// state.hood = { started, met, rep, close: { người: n }, offer: { người: { id, until } }, job: { người: { id, start, until, c, lost } },
//               next: { người: ngày }, used: { việc: ngày }, log: [{ d, v, why }], warned: { key: true }, sonM }
//   (ngày = ngày tuyệt đối: tháng × 30 + ngày)
// Sự kiện: hood:change { rep, delta, why } · hood:offer { from, job } · hood:job { from, job, ok } · hood:fund · hood:tap { id }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.hood;
  const H = () => DTC.state.hood;
  const dpm = DTC.CONFIG.time.daysPerMonth;
  const today = () => DTC.state.time.m * dpm + DTC.state.time.day;
  const placeOf = id => D().places.find(p => p.id === id);
  const jobOf = id => D().jobs.find(j => j.id === id);

  // Điều kiện "cần có …" của việc làm / việc nhờ
  const NEED = {
    empty: () => DTC.Viewing.emptyRooms().length > 0,
    unregistered: () => DTC.Tenants.list().some(t => !t.registered),
    broken: () => DTC.state.rooms.some(r => r.broken && r.broken.length),
  };
  const CHECK = {
    allRegistered: () => DTC.Tenants.list().every(t => t.registered),
    noBroken: () => !NEED.broken(),
  };

  // Việc riêng của nút ở từng nơi. Trả câu người đó nói (hoặc null)
  const OPS = {
    // Cô Tư kể chuyện: thân từ 40 thì có khi lộ nét riêng của một người thuê (người ta kể cô nghe)
    gossip() {
      const h = H();
      if (h.close.coTu >= 40 && U.chance(0.35)) {
        const secrets = [];
        for (const t of DTC.Tenants.list()) for (const id of t.traits) if (!t.revealed.includes(id)) secrets.push([t, id]);
        if (secrets.length) {
          const [t, id] = U.pick(secrets), tr = DTC.data.traits.find(x => x.id === id);
          t.revealed.push(id);
          DTC.emit('trait:reveal', { tenant: t, trait: tr, by: 'coTu' });
          return 'Cô nghe người ta kể nè: ' + tr.gossip.replace(/^./, c => c.toLowerCase()).replace('{ai}', t.call);
        }
      }
      const warn = this.peekWarn && this.peekWarn();
      if (warn) return warn;
      return DTC.Lines.pick(['coTu'], 'tinDon') || DTC.Lines.pick(['coTu'], 'chao');
    },
    chat() { return DTC.Lines.pick(['anhSon'], 'tinDon') || DTC.Lines.pick(['anhSon'], 'chao'); },
    flyer() { for (let k = 0; k < 2; k++) DTC.Viewing.addFriend({ id: 'anhSon', call: 'anh Sơn' }); return null; },
    registerAll() { for (const t of DTC.Tenants.list()) if (!t.registered) DTC.Tenants.register(t.id); return null; },
  };

  // Việc riêng lúc nhận việc nhờ
  const ON_ACCEPT = {
    sonFriend() { DTC.Viewing.addFriend({ id: 'anhSon', call: 'anh Sơn' }); },
  };

  DTC.module('Hood', {
    hem: true,                // chỉ bấm được khi đứng dãy hẻm 47 (main.js; Chương 4 nhiều dãy)
    newGame(s) {
      s.hood = {
        started: false, met: false, rep: D().start, close: {}, offer: {}, job: {}, next: {}, used: {}, log: [], warned: {}, sonM: -1, lastJob: null,
      };
      for (const p of D().places) s.hood.close[p.id] = D().closeStart;
    },

    get on() { return DTC.Chapters.has('khuPho'); },
    get rep() { const h = DTC.state && DTC.state.hood; return h ? h.rep : D().start; },
    get level() { return D().levels; },
    get canPermit() { return !this.on || this.rep >= D().levels.permit; },
    get perks() { return this.on && this.rep >= D().levels.perks; },
    close(id) { const h = DTC.state && DTC.state.hood; return h ? h.close[id] || 0 : 0; },
    perk(id) { return this.on && this.close(id) >= D().perkAt; },
    // Ưu đãi dùng ở chỗ khác
    get repairMul() { return this.perk('coTu') ? D().repairMul : 1; },        // upkeep.js
    get stayBonus() { return this.perk('anhSon') ? D().stayBonus : 0; },      // viewing.js
    get bayHelps() { return this.perk('chuBay'); },                           // story.js registerCheck
    places() { return D().places; },
    place: placeOf,
    job: jobOf,

    init() {
      DTC.on('chapter:start', () => this.start());
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.monthStart());
      DTC.on('tenant:register', () => { if (this.on) this.shift(D().register, 'Đăng ký tạm trú cho người thuê'); });
      DTC.on('task:count', ({ keys }) => this.count(keys));
    },
    afterLoad() { this.start(); },

    // Mở khu phố lần đầu (vào Chương 2, hoặc bản lưu cũ đang ở Chương 2)
    start() {
      const h = H();
      if (!this.on || h.started) return;
      h.started = true;
      h.rep = D().start;
      const d = today();
      D().places.forEach((p, i) => { h.next[p.id] = d + 2 + i * 3 + U.int(0, 2); });
    },

    // ----- Uy tín -----
    // quiet: tụt mà không phải bị méc (tự quên dần đầu tháng) → không làm hỏng việc "giữ yên"
    shift(v, why, quiet) {
      if (!this.on || !v) return;
      const h = H(), before = h.rep;
      if (v > 0) { const g = D().gainMul.find(x => h.rep >= x.at); if (g) v = Math.max(1, Math.round(v * g.k)); }   // càng cao càng khó lên
      h.rep = U.clamp(Math.round(h.rep + v), 0, 100);
      const delta = h.rep - before;
      if (!delta) return;
      h.log.unshift({ d: today(), v: delta, why });
      h.log.length = Math.min(h.log.length, 12);
      if (delta < 0 && !quiet) for (const j of Object.values(h.job)) if (j) j.lost = true;   // việc "giữ yên" hỏng
      DTC.emit('hood:change', { rep: h.rep, delta, why });
    },
    addClose(id, v) {
      if (!this.on || !v) return;
      const h = H(), now = h.close[id] || 0;
      if (v > 0 && now >= D().closeSlowAbove) v = Math.max(1, Math.round(v / 2));
      h.close[id] = U.clamp(now + v, 0, 100);
    },

    // Thao tác tình huống (situations.js gọi trước): { hood: n } · { close: { người: n } }
    effect(e, who, ctx) {
      // Chương 4: chuyện xảy ra ở dãy ngoài hẻm 47 (khu khác) không làm hàng xóm hẻm 47 khen / chê
      if ((e.hood != null || e.close) && DTC.Props && DTC.Props.ready && !DTC.Props.alley(DTC.Props.cur)) return true;
      if (e.hood != null) { this.shift(e.hood, ctx && ctx.title ? ctx.title : 'Chuyện trong dãy'); return true; }
      if (e.close) { for (const [id, v] of Object.entries(e.close)) this.addClose(id, v); return true; }
      return false;
    },

    // ----- Việc làm khi ghé một nơi -----
    actions(id) { return (D().actions[id] || []).map(a => Object.assign({}, a, this.actionState(a, id))); },
    actionState(a, id) {
      const h = H(), key = id + '.' + a.id, last = h.used[key];
      let wait = 0;
      if (last != null) {
        if (a.every === 'month') { if (Math.floor(last / dpm) === DTC.state.time.m) wait = dpm - DTC.state.time.day + 1; }
        else wait = Math.max(0, last + a.every - today());
      }
      const needOk = !a.need || NEED[a.need]();
      const money = !a.cost || DTC.state.money >= a.cost;
      return { wait, needOk, money, ok: this.on && !wait && needOk && money };
    },
    doAction(id, actionId) {
      const a = (D().actions[id] || []).find(x => x.id === actionId);
      if (!a || !this.actionState(a, id).ok) return null;
      const h = H(), p = placeOf(id);
      h.used[id + '.' + a.id] = today();
      if (a.cost) DTC.Economy.add(-a.cost, a.label + ' (' + p.call + ')', 'khac');
      if (a.effects) DTC.Situations.apply(a.effects, null, { title: a.label });
      const say = a.op ? OPS[a.op].call(this) : null;
      this.addClose(id, a.close);
      this.shift(a.hood, a.label);
      if (a.count) DTC.emit('hood:fund', {});
      return { say, text: a.text || null };
    },

    // ----- Tiệc mời cả hẻm -----
    partyState() {
      const P = D().party, last = H().used.party;
      const wait = last == null ? 0 : Math.max(0, Math.floor(last / dpm) + P.everyMonths - DTC.state.time.m);
      return { wait, money: DTC.state.money >= P.cost, ok: this.on && !wait && DTC.state.money >= P.cost };
    },
    party() {
      const P = D().party;
      if (!this.partyState().ok) return false;
      H().used.party = today();
      DTC.Economy.add(-P.cost, P.label, 'khac');
      DTC.Situations.apply(P.effects, null, { title: P.label });
      for (const p of D().places) this.addClose(p.id, P.close);
      this.shift(P.hood, P.label);
      return true;
    },

    // ----- Việc nhờ -----
    offer(id) { const o = H().offer[id]; return o ? jobOf(o.id) : null; },
    active(id) { const j = H().job[id]; return j ? Object.assign({ data: jobOf(j.id) }, j) : null; },
    // Tiến độ việc đang làm để hiện: { text, left (ngày) }
    progress(id) {
      const j = H().job[id];
      if (!j) return null;
      const d = jobOf(j.id), left = Math.max(0, j.until - today());
      let text;
      if (d.kind === 'count') text = Math.min(j.c, d.n) + '/' + d.n;
      else if (d.kind === 'now') text = CHECK[d.check]() ? 'đạt' : 'chưa đạt';
      else if (d.kind === 'quiet') text = j.lost ? 'đã bị méc' : 'đang giữ yên';
      else text = 'đang đợi';
      return { text, left };
    },
    // Mô tả việc nhờ: phải làm gì
    jobNeed(d) {
      if (d.kind === 'pay') return 'Bỏ ra ' + U.moneyShort(d.cost);
      if (d.kind === 'wait') return 'Nhận rồi đợi ' + d.days + ' ngày';
      if (d.kind === 'quiet') return d.days + ' ngày không để mất uy tín khu phố';
      if (d.kind === 'now') return (d.check === 'allRegistered' ? 'Cả dãy đăng ký tạm trú' : 'Sửa hết đồ hư') + ' trong ' + d.days + ' ngày';
      const what = { fix: 'Sửa ' + d.n + ' đồ hư', rent: 'Cho thuê ' + d.n + ' phòng', register: 'Đăng ký tạm trú ' + d.n + ' người', situation: 'Giải quyết ' + d.n + ' tình huống' }[d.count];
      return (what || d.count + ' ×' + d.n) + ' trong ' + d.days + ' ngày';
    },
    rewardText(r) {
      return [r.hood ? '+' + r.hood + ' uy tín' : '', r.close ? '+' + r.close + ' thân' : '', r.money ? '+' + U.moneyShort(r.money) : ''].filter(Boolean).join(' · ');
    },

    accept(id) {
      const h = H(), o = h.offer[id], d = o && jobOf(o.id);
      if (!d) return false;
      if (d.kind === 'pay' && DTC.state.money < d.cost) return false;
      h.offer[id] = null;
      if (d.accept) DTC.Situations.apply(d.accept, null, { title: d.title });
      if (d.onAccept) ON_ACCEPT[d.onAccept]();
      if (d.kind === 'pay') {
        DTC.Economy.add(-d.cost, d.title, 'khac');
        this.finish(id, { id: d.id }, true);
        return true;
      }
      h.job[id] = { id: d.id, start: today(), until: today() + d.days, c: 0, lost: false };
      if (d.kind === 'now') this.checkJob(id);
      return true;
    },
    decline(id) {
      const h = H();
      if (!h.offer[id]) return;
      h.offer[id] = null;
      this.addClose(id, D().decline.close);
      h.next[id] = today() + U.int(D().offerGap[0], D().offerGap[1]);
    },
    finish(id, j, ok) {
      const h = H(), d = jobOf(j.id), p = placeOf(id);
      h.job[id] = null;
      h.next[id] = today() + U.int(D().offerGap[0], D().offerGap[1]);
      if (ok) {
        const r = d.reward || {};
        if (r.money) DTC.Economy.add(r.money, p.call.replace(/^./, c => c.toUpperCase()) + ' gửi: ' + d.title.toLowerCase(), 'khac');
        if (d.doneEffects) DTC.Situations.apply(d.doneEffects, null, { title: d.title });
        this.addClose(id, r.close);
        this.shift(r.hood, p.call.replace(/^./, c => c.toUpperCase()) + ': ' + d.title.toLowerCase());
      } else {
        this.addClose(id, D().fail.close);
        this.shift(D().fail.hood, 'Không giúp được ' + p.call + ': ' + d.title.toLowerCase());
      }
      DTC.emit('hood:job', { from: p, job: d, ok, text: ok ? d.done : d.fail || 'Không kịp. ' + p.call.replace(/^./, c => c.toUpperCase()) + ' buồn buồn.' });
    },
    checkJob(id) {
      const j = H().job[id];
      if (!j) return;
      const d = jobOf(j.id), over = today() >= j.until;
      if (d.kind === 'count' && j.c >= d.n) return this.finish(id, j, true);
      if (d.kind === 'now' && CHECK[d.check]()) return this.finish(id, j, true);
      if (d.kind === 'quiet' && j.lost) return this.finish(id, j, false);
      if (!over) return;
      this.finish(id, j, d.kind === 'wait' || d.kind === 'quiet');
    },
    count(keys) {
      if (!this.on) return;
      for (const [id, j] of Object.entries(H().job)) {
        if (!j) continue;
        const d = jobOf(j.id);
        if (d.kind === 'count' && keys.includes(d.count)) { j.c++; this.checkJob(id); }
      }
    },

    // ----- Mỗi ngày: việc nhờ mới, hết hạn, kiểm tra việc đang làm, cô Tư báo tin -----
    day() {
      if (!this.on) return;
      this.start();
      const h = H(), d = today();
      for (const p of D().places) {
        const o = h.offer[p.id];
        if (o && d > o.until) { h.offer[p.id] = null; h.next[p.id] = d + U.int(2, 5); }
        if (h.job[p.id]) this.checkJob(p.id);
        if (!h.offer[p.id] && !h.job[p.id] && d >= (h.next[p.id] || 0)) this.newOffer(p);
      }
      this.warnAhead();
    },
    newOffer(p) {
      const h = H();
      const pool = D().jobs.filter(j => j.from === p.id && (!j.need || NEED[j.need]()) && j.id !== h.lastJob);
      if (!pool.length) { h.next[p.id] = today() + 3; return; }
      const j = U.pick(pool);
      h.lastJob = j.id;
      h.offer[p.id] = { id: j.id, until: today() + D().offerDays };
      DTC.emit('hood:offer', { from: p, job: j });
    },

    // Uy tín từ 70: cô Tư mách trước chuyện sắp xảy ra (tình huống đã xếp lịch trong vài ngày tới)
    upcoming() {
      const s = DTC.state, now = s.time.day + s.time.t, W = D().warn;
      return s.sit.queue.filter(q => W[q.id] && q.at - now <= D().warnDays && q.at > now);
    },
    peekWarn() {
      if (!this.perks) return null;
      const q = this.upcoming()[0];
      return q ? D().warn[q.id] : null;
    },
    warnAhead() {
      if (!this.perks) return;
      const h = H();
      for (const q of this.upcoming()) {
        const key = DTC.state.time.m + ':' + q.key;
        if (h.warned[key]) continue;
        h.warned[key] = true;
        DTC.emit('hood:warn', { from: placeOf('coTu'), text: D().warn[q.id] });
      }
    },

    // Đầu tháng: dọn sổ cô Tư đã báo; uy tín trên 50 tụt dần, thân tụt 2; uy tín từ 70 → anh Sơn giới thiệu một người tới xem phòng
    monthStart() {
      if (!this.on) return;
      const h = H(), m = DTC.state.time.m;
      for (const k of Object.keys(h.warned)) if (Number(k.split(':')[0]) < m) delete h.warned[k];
      if (h.rep > D().fadeAbove) this.shift(-Math.max(1, Math.round((h.rep - D().fadeAbove) * D().fadeRate)), 'Lâu ngày hàng xóm cũng quên', true);
      for (const p of D().places) h.close[p.id] = Math.max(0, h.close[p.id] - D().closeFade);
      if (this.perks && h.sonM !== m && DTC.Viewing.emptyRooms('one').length) {
        h.sonM = m;
        if (DTC.Viewing.addFriend({ id: 'anhSon', call: 'anh Sơn' })) DTC.emit('hood:refer', { from: placeOf('anhSon') });
      }
    },

    // ----- Bấm vào nhà / người trong hẻm -----
    //   Một nhà có hai người (nhà cô Tư: cô ở trên lầu, tầng trệt quán anh Sơn): bấm lầu trên → người ở lầu (upper),
    //   bấm tầng trệt / vỉa hè → người đứng gần chỗ bấm nhất. Nhà sát cổng (house.shopLot) là tiệm tạp hoá của mình → 'tiem'.
    hit(x, y) {
      const L = DTC.data.house.lots, F = DTC.data.house;
      const inLot = lot => x >= lot.x && x < lot.x + lot.w && y >= F.floorY - lot.floors * 24 - 4 && y <= F.groundY;
      for (const [k, lot] of L.entries()) {
        if (!inLot(lot)) continue;
        if (k === F.shopLot) return 'tiem';
        const ps = D().places.filter(p => p.lot === k);
        if (!ps.length) break;
        const up = ps.find(p => p.upper);
        if (up && y < F.floorY - 24) return up.id;
        return ps.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a)).id;
      }
      if ((DTC.Rival.open || DTC.Rival.mine) && inLot(L[DTC.data.rival.lot])) return 'troXanh';       // V2 Bước 6 · Chương 4: Trọ Xanh của mình
      return null;
    },
    tap(x, y) {
      const id = this.hit(x, y);
      if (!id) return false;
      if (id === 'troXanh' && DTC.Rival.mine) {                                  // Trọ Xanh của mình: đi bộ qua (không mất giờ)
        DTC.Sound.play('click');
        if (DTC.Props.has('tx') && DTC.Props.travel('tx')) DTC.UI.toast('Qua ' + DTC.Props.title('tx') + ' rồi.', 2000);
        else DTC.UI.toast(DTC.Branch.buying ? 'Đang sang tên, còn ' + DTC.Branch.daysLeft() + ' ngày.' : 'Xong việc đang chờ rồi mới đi được.', 2500);
        return true;
      }
      DTC.emit(id === 'tiem' ? 'shop:tap' : 'hood:tap', { id, x, y });
      return true;
    },
  });
})();
