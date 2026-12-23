// Lầu ở ghép trên quán cơm KCN (người dùng chốt 23/12/2026: thuê theo giường, có chia ca, người ở có tên). Dữ liệu: data/quan.js com.lau.
//   Cảnh lầu: js/gfx/quan-lau-scene.js (cùng place 'quan', nút Lên lầu ở thanh dưới hoặc bấm cầu thang trong quán), hình js/gfx/quan-lau-art.js.
//   Bảng: tab Lầu trong bảng quán (js/ui/quan-panel.js). Sửa lầu ở tab Nâng cấp khi quán lên hạng L.rank.
//   Người hỏi ở tới trước cửa quán (đứng vỉa hè trong cảnh quán), đợi L.ask.wait giờ game. Nhận thì vào giường trống;
//   hết giường trống mà đang cho chia ca và người đó chịu thì ghép vào giường của người khác ca (mỗi người trả L.splitPrice).
//   Cuối tháng thu tiền giường (tính theo ngày ở trong tháng), cộng / trừ hài lòng, ai chán thì dọn đi.
//   Người ở lầu ăn cơm dưới quán: Quan.rate × eatMul (1 + L.eat × số người, tối đa L.eatMax).
//   Bước 2: nâng cấp từng món (L.up: ups / lv / fx / canUp / upgrade / upCount / upMax / monthlyCost) và Bố trí giường tầng (L.slots: bunkSlot / moveBunk /
//   resetLayout; quạt đứng setFan / fanPos / inFan). Hài lòng mỗi tháng theo đồ (fx.happy), chỗ đặt giường (tagFx), tháng nóng (hot): parts(p).
// state.quan.lau = { built, until (ngày xong, đang sửa), split (cho chia ca), seq, people [người ở], asks [người đang hỏi], due [giờ tuyệt đối có người tới],
//                    day { ask, miss }, total { rent, n }, hinted, up { món: cấp }, layout null | { b [mã ô của từng giường tầng], fan (số thứ tự fanSpots) } }
//   người: { id, off (giờ lệch so với ca, ±0,7), name, call, self, gender, age, look, shift 'ngay' | 'dem', xuong, splitOk, bed, since (ngày tuyệt đối), happy, moveIn (giờ tuyệt đối dọn vào xong), line }
//   Bước 3: việc hằng ngày (state.lau.jobs: rác trên sàn, đồ hư; mình bấm dọn / sửa, không ai dọn thì cuối tháng người ở chán), luật lầu
//   (state.lau.rules: cửa, nấu ăn, người quen tới chơi), trưởng lầu (state.lau.truong: một người ở trông giùm, trừ tiền giường; mỗi sáng dọn rác,
//   gọi thợ sửa đồ hư, mình vắng thì nhận giùm người hỏi ở). Thống kê tháng state.lau.mon { mess, days, broken { món: ngày } }.
// Sự kiện: lau:build { stage } · lau:ask { id } · lau:change · lau:month { rent, left [{ call, why }] } · lau:split { on } · lau:upgrade { id, lv } · lau:layout
//   · lau:jobs (rác / đồ hư đổi) · lau:rule { key, id } · lau:truong { id, cleaned, fixed [món], cost, took [người] } (trưởng lầu làm việc)
(function () {
  const U = DTC.util;
  const L = () => DTC.data.quan.com.lau;
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const nowH = () => dayNo() * 24 + DTC.Clock.hour;
  const blank = () => ({ built: false, until: null, split: false, seq: 1, people: [], asks: [], due: [], day: { ask: 0, miss: 0 }, total: { rent: 0, n: 0 }, hinted: false, up: {}, layout: null, ...bits3(), sits: bits4() });
  const bits3 = () => ({ rules: { cua: 'mo', nau: 'cam', khach: 'cam' }, jobs: { rac: [], fix: {} }, mon: { mess: 0, days: 0, broken: {} }, truong: null, racAcc: 0, lastH: null });
  // Bước 4 (tình huống): pick { loại: mã người / món } · cam camera · wired đi lại dây điện · quiet giờ yên lặng · tamTru tháng làm giấy ·
  //   chapN số lần chập · veQue { until, ids } Tết về quê · rentCut { m, ids, mul } · cty { firm, hr, price, until, all } · ctAsk { firm, hr }
  const bits4 = () => ({ pick: {}, cam: false, wired: false, quiet: false, tamTru: null, chapN: 0, veQue: null, rentCut: null, cty: null, ctAsk: null });
  const S = () => { const q = DTC.state.quan; return q.lau || (q.lau = blank()); };
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  const inWin = (h, w) => (w[0] < w[1] ? h >= w[0] && h < w[1] : h >= w[0] || h < w[1]);

  DTC.module('QuanLau', {
    newGame(s) { if (s.quan) s.quan.lau = blank(); },
    afterLoad(s) {
      if (s.quan && !s.quan.lau) s.quan.lau = blank();
      const l = s.quan && s.quan.lau;
      if (l && !l.up) { l.up = {}; l.layout = null; }   // ván Bước 1: chưa nâng gì
      if (l && !l.rules) Object.assign(l, bits3());   // ván Bước 2: luật mặc định, sàn sạch
      if (l && !l.sits) l.sits = bits4();             // ván Bước 3: chưa có chuyện gì
    },
    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('month:end', () => this.monthEnd());
    },

    get data() { return L(); },
    get ready() { return !!(DTC.state && DTC.state.quan); },
    get st() { return this.ready ? S() : blank(); },
    get built() { return DTC.Quan.own && this.st.built; },
    get building() { return DTC.Quan.own && !this.st.built && this.st.until != null; },
    get daysLeft() { return this.building ? Math.max(1, this.st.until - dayNo()) : 0; },
    get split() { return !!this.st.split; },
    get beds() { return this.fx.bunks * 2; },
    get bunks() { return this.fx.bunks; },
    get people() { return this.built ? this.st.people : []; },
    get count() { return this.people.length; },
    get asks() { return this.built ? this.st.asks : []; },
    get(id) { return this.st.people.find(p => p.id === id) || this.st.asks.find(p => p.id === id) || null; },

    // ----- Sửa lầu -----
    canBuild() {
      const D = L();
      if (!DTC.Quan.own) return { ok: false, why: 'own' };
      if (this.st.built) return { ok: false, why: 'built' };
      if (this.st.until != null) return { ok: false, why: 'building' };
      if (DTC.Quan.rank < D.rank) return { ok: false, why: 'rank' };
      if (DTC.state.money < D.price) return { ok: false, why: 'money' };
      return { ok: true };
    },
    build() {
      if (!this.canBuild().ok) return false;
      const D = L();
      DTC.Quan.addOther(-D.price, DTC.Quan.data.short + ': sửa lầu trên thành chỗ ở ghép');
      S().until = dayNo() + D.days;
      DTC.emit('lau:build', { stage: 'start', days: D.days });
      return true;
    },

    // ----- Giường -----
    onBed(b) { return this.st.people.filter(p => p.bed === b); },
    shares(p) { return this.st.people.some(o => o !== p && o.bed === p.bed); },
    mate(p) { return this.st.people.find(o => o !== p && o.bed === p.bed) || null; },
    get bedPrice() { return L().bedPrice + (this.fx.price || 0); },
    get splitPrice() { return L().splitPrice + Math.round((this.fx.price || 0) * 0.6 / 10000) * 10000; },
    rentOf(p) {
      const r = p.cty && this.st.sits.cty ? this.st.sits.cty.price : this.shares(p) ? this.splitPrice : this.bedPrice;
      return this.isTruong(p) ? Math.max(0, r - L().truong.discount) : r;
    },
    get emptyBeds() { let n = 0; for (let b = 0; b < this.beds; b++) if (!this.onBed(b).length) n++; return n; },
    // Giường cho người ca shift: giường trống trước; không còn thì (đang cho chia ca, người đó chịu) giường có một người khác ca
    bedFor(shift, splitOk) {
      for (let b = 0; b < this.beds; b++) if (!this.onBed(b).length) return { bed: b, split: false };
      if (this.st.split && splitOk) for (let b = 0; b < this.beds; b++) { const o = this.onBed(b); if (o.length === 1 && o[0].shift !== shift) return { bed: b, split: true }; }
      return null;
    },
    get hasRoom() {
      if (this.emptyBeds) return true;
      return this.st.split && this.st.people.some(p => !this.shares(p));
    },
    bedName(b) { return 'Giường ' + (Math.floor(b / 2) + 1) + (b % 2 ? ' trên' : ' dưới'); },
    setSplit(on) {
      S().split = !!on;
      DTC.emit('lau:split', { on: !!on });
      DTC.emit('lau:change');
    },

    // ----- Người hỏi ở -----
    make() {
      const D = L(), N = DTC.data.names, gender = U.chance(0.55) ? 'nam' : 'nu';
      const used = new Set([...(DTC.Tenants ? DTC.Tenants.list().map(t => t.name) : []), ...this.st.people.map(p => p.name), ...this.st.asks.map(p => p.name)]);
      if (DTC.Hire && DTC.Hire.ready) for (const c of DTC.Hire.quanCands || []) used.add(c.name);
      const pool = N[gender].filter(n => !used.has(n));
      const name = U.pick(pool.length ? pool : N[gender]);
      const age = U.int(18, 38);
      const pre = age < 22 ? 'bé' : gender === 'nam' ? 'anh' : 'chị';
      const shift = U.chance(D.shifts.ngay.share) ? 'ngay' : 'dem';
      const look = DTC.Looks.random('cong-nhan', U.random, gender);
      const splitOk = U.chance(D.ask.splitOk);
      const p = { careK: this.rollCare(), id: 'l' + S().seq++, off: Math.round((U.random() * 1.4 - 0.7) * 10) / 10, name, call: pre + ' ' + name, self: 'em', gender, age, look, shift, xuong: U.pick(D.xuong), splitOk, happy: D.happy.start };
      p.line = U.pick(D.lines.hoi) + ' ' + U.pick(splitOk ? D.lines.chiaCa : D.lines.rieng).replace('{ca}', D.shifts[shift].name.toLowerCase().replace('ca ', ''));
      return p;
    },
    // Nhận người hỏi: { ok, bed, split } hoặc { ok: false, why: 'full' | 'split' (chỉ còn chỗ chia ca mà người này không chịu / chưa cho chia ca) }
    canTake(id) {
      const p = this.st.asks.find(x => x.id === id);
      if (!p) return { ok: false, why: 'gone' };
      const b = this.bedFor(p.shift, p.splitOk);
      if (b) return Object.assign({ ok: true }, b);
      if (this.hasRoom || this.st.people.some(o => !this.shares(o) && o.shift !== p.shift)) return { ok: false, why: 'split' };
      return { ok: false, why: 'full' };
    },
    take(id) {
      const c = this.canTake(id);
      if (!c.ok) return c;
      const s = S(), p = s.asks.find(x => x.id === id);
      s.asks.splice(s.asks.indexOf(p), 1);
      Object.assign(p, { bed: c.bed, since: dayNo(), moveIn: nowH() + 3, happy: L().happy.start });
      delete p.until;
      s.people.push(p);
      s.total.n++;
      DTC.emit('lau:change');
      return c;
    },
    reject(id) {
      const s = S(), i = s.asks.findIndex(x => x.id === id);
      if (i < 0) return;
      s.asks.splice(i, 1);
      DTC.emit('lau:change');
    },
    // Tiền giường từ đầu tháng (hoặc từ ngày vào) tới hôm nay
    owed(p) {
      const m0 = DTC.state.time.m * 30 + 1, days = Math.min(30, dayNo() - Math.max(p.since, m0) + 1);
      const c = this.st.sits.rentCut, cut = c && c.m === DTC.state.time.m && c.ids.includes(p.id) ? c.mul : 1;   // Tết giữ giường thu nửa
      return Math.round(this.rentOf(p) * cut * Math.max(0, days) / 30 / 1000) * 1000;
    },
    // Mời dọn đi: thu tiền giường mấy ngày ở trong tháng rồi đi liền
    evict(id) {
      const s = S(), p = s.people.find(x => x.id === id);
      if (!p) return 0;
      const sum = this.owed(p);
      if (sum > 0) { DTC.Quan.addOther(sum, 'Lầu ở ghép: ' + p.call + ' trả tiền giường rồi dọn đi'); s.total.rent += sum; }
      s.people.splice(s.people.indexOf(p), 1);
      DTC.emit('lau:change');
      return sum;
    },

    // ----- Ca làm: lúc h người p đang ở đâu: 'work' (đi làm) | 'sleep' (ngủ trên giường) | 'home' (thức, ở lầu) -----
    where(p, h = DTC.Clock.hour) {
      const sh = L().shifts[p.shift];
      if (p.moveIn && nowH() < p.moveIn) return 'home';
      if (this.awayHome(p)) return 'work';           // Tết về quê: không có trên lầu
      h -= p.off || 0;                               // mỗi người đi, về, ngủ lệch nhau chút (không ai đi chồng lên nhau)
      if (inWin(h, sh.out)) return 'work';
      if (inWin(h, sh.sleep)) return 'sleep';
      return 'home';
    },

    // ----- Ngày, tháng -----
    dayStart() {
      if (!this.ready) return;
      const s = S(), D = L();
      if (!s.built && s.until != null && dayNo() >= s.until) {
        s.built = true; s.until = null;
        DTC.emit('lau:build', { stage: 'done' });
        DTC.emit('quan:upgrade', { id: 'lau', lv: 1 });
      }
      s.day = { ask: 0, miss: 0 };
      if (this.built) this.choresDay();
      if (this.built && this.hasRoom && !(s.sits.cty && s.sits.cty.all) && s.asks.length + s.due.length < D.ask.max && U.chance(Math.min(0.9, D.ask.p * Math.max(0.2, 1 + (this.fx.ask || 0) + this.ruleFx('ask'))))) s.due.push(dayNo() * 24 + D.ask.from + U.random() * (D.ask.to - D.ask.from));
    },
    update() {
      if (!this.ready || !this.built) return;
      const s = S(), t = nowH();
      this.racTick(t);
      this.truongAsks(t);
      for (const at of s.due.slice()) if (t >= at) {
        s.due.splice(s.due.indexOf(at), 1);
        if (!this.hasRoom) continue;
        const p = this.make();
        p.until = t + L().ask.wait;
        s.asks.push(p);
        s.day.ask++;
        DTC.emit('lau:ask', { id: p.id });
        DTC.emit('lau:change');
      }
      for (const p of s.asks.slice()) if (t >= p.until) { s.asks.splice(s.asks.indexOf(p), 1); s.day.miss++; DTC.emit('lau:change'); }
    },
    // Lý do hài lòng tháng này (bảng Lầu, Bố trí cũng hiện): [{ text, v }]
    parts(p) {
      const D = L(), H = D.happy, f = this.fx, out = [{ text: 'Chỗ ở gần xưởng, cơm dưới quán', v: H.base }];
      if (f.happy) out.push({ text: 'Đồ đạc trên lầu', v: f.happy });
      if (this.shares(p)) out.push({ text: 'Ngủ chia ca chung giường' + (f.split ? ' (có rèm)' : ''), v: Math.min(0, H.split + (f.split || 0)) });
      if (!this.emptyBeds) out.push({ text: 'Lầu kín người, chật', v: H.full });
      return out.concat(this.placeParts(p.bed, p.shift), this.choreParts(p));
    },
    // Chỗ đặt giường + tháng nóng cho người ca shift nằm giường b (Bố trí xem trước được)
    placeParts(b, shift, hot = this.hot) { const i = Math.floor(b / 2), sl = this.bunkSlot(i); return this.slotParts(sl && sl.id, shift, hot, b % 2, this.inFan(i)); },
    // Như trên nhưng theo ô (Bố trí xem trước ô trống): upper = giường trên, fan = trong tầm quạt đứng
    slotParts(id, shift, hot = this.hot, upper = 0, fan = false) {
      const D = L(), f = this.fx, out = [], sl = this.slot(id);
      for (const tg of sl ? sl.tags : []) {
        const T = D.tagFx[tg];
        if (T.hot) { if (hot) out.push({ text: T.name, v: T.hot }); continue; }
        const v = T[shift] || 0;
        if (!v) continue;
        if (v < 0 && f[T.ok]) continue;
        out.push({ text: T.name + (shift === 'dem' && tg === 'win' ? ' (ngủ ngày chói)' : ''), v });
      }
      if (hot) {
        const c = f.cool || 0, v = c ? D.hot.cool[c] : fan ? D.hot.fan : D.hot.cool[0];
        if (v) out.push({ text: c ? 'Tháng nóng (quạt treo)' : fan ? 'Tháng nóng, gần quạt' : 'Tháng nóng, xa quạt', v });
        if (c < 2 && upper) out.push({ text: 'Giường trên sát mái nóng', v: D.hot.upper });
      }
      return out;
    },
    get hot() { return L().hot.months.includes(DTC.Clock.month); },
    sum(parts) { return parts.reduce((a, x) => a + x.v, 0); },

    // ----- Nâng cấp từng món (data/quan.js com.lau.up) -----
    get ups() { return L().up; },
    upItem(id) { return L().up.find(x => x.id === id); },
    lv(id) { const u = this.ready && S().up; return (u && u[id]) || 0; },
    get fx() {
      const out = { bunks: 3, happy: 0, price: 0, cool: 0, ask: 0, split: 0 };
      for (const it of L().up) {
        const f = it.levels[this.lv(it.id)].fx || {};
        for (const [k, v] of Object.entries(f)) out[k] = k === 'bunks' || k === 'cool' ? v : (out[k] || 0) + v;
      }
      return out;
    },
    get monthlyCost() { return L().up.reduce((a, it) => a + (it.levels[this.lv(it.id)].monthly || 0), 0); },
    get upCount() { return L().up.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return L().up.reduce((a, it) => a + it.levels.length - 1, 0); },
    canUp(id) {
      const it = this.upItem(id);
      if (!it || !this.built) return { ok: false, why: 'lau' };
      const next = it.levels[this.lv(id) + 1];
      if (!next) return { ok: false, why: 'max' };
      if (next.rank && DTC.Quan.rank < next.rank) return { ok: false, why: 'rank', rank: next.rank, next };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const it = this.upItem(id);
      DTC.Quan.addOther(-c.next.price, 'Lầu ở ghép: ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase());
      S().up[id] = this.lv(id) + 1;
      if (id === 'giuong') this.fixLayout();
      DTC.emit('lau:upgrade', { id, lv: this.lv(id) });
      DTC.emit('lau:change');
      return true;
    },
    // Ước hài lòng cộng thêm mỗi tháng (bảng) và người hỏi ở nhiều hơn
    get eatMul() { return 1 + Math.min(L().eatMax, L().eat * this.count * this.ruleFx('eat')); },

    // ----- Bố trí giường tầng (data/quan.js com.lau.slots) -----
    get slots() { return L().slots; },
    slot(id) { return L().slots.find(o => o.id === id) || null; },
    get layout() {
      const l = this.ready && S().layout, n = this.bunks, def = L().slots.slice(0, n).map(o => o.id);
      if (!l) return { b: def, fan: 0 };
      const b = l.b.slice(0, n);
      for (const id of def.concat(L().slots.map(o => o.id))) { if (b.length >= n) break; if (!b.includes(id)) b.push(id); }
      return { b, fan: l.fan || 0 };
    },
    bunkSlot(i) { return this.slot(this.layout.b[i]); },
    // Kéo giường tầng i qua ô id; ô đó có giường khác thì hai cái đổi chỗ
    moveBunk(i, id) {
      const lay = this.layout, j = lay.b.indexOf(id);
      if (!this.slot(id) || i >= this.bunks || lay.b[i] === id) return false;
      if (j >= 0) lay.b[j] = lay.b[i];
      lay.b[i] = id;
      S().layout = lay;
      DTC.emit('lau:layout');
      return true;
    },
    setFan(k) { const lay = this.layout; if (k < 0 || k >= L().fanSpots.length || lay.fan === k) return false; lay.fan = k; S().layout = lay; DTC.emit('lau:layout'); return true; },
    resetLayout() { S().layout = null; DTC.emit('lau:layout'); },
    fixLayout() { if (S().layout) S().layout = this.layout; },
    get fanPos() { return L().fanSpots[this.layout.fan] || L().fanSpots[0]; },
    inFan(i) { const sl = this.bunkSlot(i); return !!sl && this.slotInFan(sl.id); },
    slotInFan(id, pos = this.fanPos) { const sl = this.slot(id); return !!sl && Math.hypot(sl.x + L().bunkW / 2 - pos[0], sl.y - 20 - pos[1]) <= L().fanR; },

    // ----- Bước 3: luật lầu -----
    rule(key) { const r = this.st.rules; return (r && r[key]) || Object.keys(L().rules[key].opts)[0]; },
    ruleOpt(key) { return L().rules[key].opts[this.rule(key)]; },
    setRule(key, id) {
      if (!L().rules[key] || !L().rules[key].opts[id] || this.rule(key) === id) return false;
      S().rules[key] = id;
      DTC.emit('lau:rule', { key, id });
      DTC.emit('lau:change');
      return true;
    },
    // Cộng số của các luật đang chọn (eat, rac: nhân; còn lại: cộng)
    ruleFx(k) {
      const mul = k === 'eat' || k === 'rac';
      let v = mul ? 1 : 0;
      for (const key of Object.keys(L().rules)) { const o = this.ruleOpt(key); if (o[k] != null) v = mul ? v * o[k] : v + o[k]; }
      return v;
    },

    // ----- Bước 3: việc hằng ngày -----
    get rac() { return this.built ? S().jobs.rac : []; },
    get broken() { return this.built ? Object.keys(S().jobs.fix) : []; },
    brokenDays(k) { const d = S().jobs.fix[k]; return d == null ? 0 : Math.max(0, dayNo() - d); },
    fixCost(k, who) { return Math.round(L().chores.fix[k].cost * (who === 'truong' ? L().truong.fixMul : 1) / 1000) * 1000; },
    get jobCount() { return this.rac.length + this.broken.length; },
    // Chỗ rác rơi: trên hai lối đi, trước chiếu (tránh giường tầng, nhà tắm, cầu thang)
    racSpot() {
      const D = L(), r = U.random();
      if (r < 0.45) return [Math.round(86 + U.random() * 270), Math.round(D.lane - 2 + U.random() * 8)];
      if (r < 0.85) return [Math.round(100 + U.random() * 250), Math.round(D.lane2 - 4 + U.random() * 7)];
      return [Math.round(14 + U.random() * 70), Math.round(D.lane2 - 2 + U.random() * 5)];
    },
    addRac(n = 1) {
      const s = S(), max = L().chores.rac.max;
      let k = 0;
      while (k < n && s.jobs.rac.length < max) { const [x, y] = this.racSpot(); s.jobs.rac.push([x, y, U.int(0, 4)]); k++; }
      if (k) DTC.emit('lau:jobs');
      return k;
    },
    // Rác rơi dần trong ngày: mỗi người perPerson cái / ngày (luật nấu ăn, người quen nhân thêm)
    racTick(t) {
      const s = S(), dh = s.lastH == null ? 0 : Math.max(0, Math.min(2, t - s.lastH));
      s.lastH = t;
      const n = this.present;
      if (!dh || !n) return;
      s.racAcc = (s.racAcc || 0) + dh * n * L().chores.rac.perPerson * this.ruleFx('rac') / 18;
      if (s.racAcc >= 1) { const n = Math.floor(s.racAcc); s.racAcc -= n; this.addRac(n); }
    },
    pickRac(i) { const r = S().jobs.rac; if (i < 0 || i >= r.length) return false; r.splice(i, 1); DTC.emit('lau:jobs'); return true; },
    pickAll() { const n = S().jobs.rac.length; S().jobs.rac = []; if (n) DTC.emit('lau:jobs'); return n; },
    // Sửa đồ hư (mình sửa: giá gốc; trưởng lầu gọi thợ: × fixMul). Thiếu tiền thì không sửa
    fix(k, who) {
      const s = S();
      if (s.jobs.fix[k] == null) return false;
      const c = this.fixCost(k, who);
      if (DTC.state.money < c) return false;
      DTC.Quan.addOther(-c, 'Lầu ở ghép: ' + (who === 'truong' ? 'trưởng lầu gọi thợ sửa ' : 'sửa ') + L().chores.fix[k].name.toLowerCase());
      delete s.jobs.fix[k];
      DTC.emit('lau:jobs');
      return c;
    },
    get fixAllCost() { return this.broken.reduce((a, k) => a + this.fixCost(k), 0); },
    fixAll() { let c = 0; for (const k of this.broken) { const v = this.fix(k); if (v) c += v; } return c; },
    // Sáng: đếm rác, đồ hư (tính hài lòng cuối tháng); có đồ hư mới; trưởng lầu dọn, gọi thợ
    choresDay() {
      const s = S(), C = L().chores, m = s.mon;
      m.days++; m.mess += s.jobs.rac.length;
      for (const k of Object.keys(s.jobs.fix)) m.broken[k] = (m.broken[k] || 0) + 1;
      const cool = this.fx.cool || 0;
      for (const [k, f] of Object.entries(C.fix)) {
        if (s.jobs.fix[k] != null || (f.cool && !f.cool.includes(cool)) || !this.count) continue;
        if (U.chance(f.p)) s.jobs.fix[k] = dayNo();
      }
      const T = this.truong;
      if (T) {
        const n = s.jobs.rac.length, cleaned = Math.round(n * this.care(T));
        s.jobs.rac.splice(0, cleaned);
        const fixed = [];
        let cost = 0;
        for (const k of Object.keys(s.jobs.fix)) { const c = this.fix(k, 'truong'); if (c) { fixed.push(k); cost += c; } }
        if (cleaned || fixed.length) DTC.emit('lau:truong', { id: T.id, cleaned, fixed, cost, took: [] });
      }
      DTC.emit('lau:jobs');
    },
    // Hài lòng theo việc hằng ngày + luật + trưởng lầu (cuối tháng, bảng Lầu xem trước)
    choreParts(p) {
      const s = S(), C = L().chores, m = s.mon, out = [];
      const hr = this.ruleFx('happy');
      if (hr) out.push({ text: 'Luật lầu', v: hr });
      const dn = this.ruleFx('demNoisy');
      if (dn && p.shift === 'dem' && !this.fx.quietOk && !S().sits.quiet) out.push({ text: 'Người quen tới chơi ồn, ngủ ngày không yên', v: dn });
      if (m.days >= 3) {
        const avg = m.mess / m.days, row = C.mess.find(r => avg >= r[0]);
        if (row) out.push({ text: row[2] + ' (trung bình ' + String(Math.round(avg * 10) / 10).replace('.', ',') + ' rác)', v: row[1] });
        else if (avg < C.clean && m.days >= 5) out.push({ text: 'Lầu sạch sẽ', v: C.cleanV });
      }
      const hot = this.hot;
      for (const [k, d] of Object.entries(m.broken)) {
        let v = Math.min(C.brokenMax, Math.floor(d / C.brokenPer));
        if (k === 'quat' && hot) v *= 2;
        if (v) out.push({ text: C.fix[k].name + ' ' + d + ' ngày', v: -v });
      }
      if (this.isTruong(p)) out.push({ text: 'Được chủ tin, làm trưởng lầu', v: L().truong.happy });
      return out;
    },

    // ----- Bước 3: trưởng lầu -----
    rollCare() { const P = L().truong.careP, r = U.random(); return r < P.sieng ? 'sieng' : r < P.sieng + P.thuong ? 'thuong' : 'luoi'; },
    careK(p) { if (!p.careK) p.careK = this.rollCare(); return p.careK; },
    care(p) { const [a, b] = L().truong.care[this.careK(p)]; return a + ((p.id.charCodeAt(1) * 7) % 10) / 10 * (b - a); },
    get truong() { const id = this.built && S().truong; return (id && S().people.find(p => p.id === id)) || null; },
    isTruong(p) { return !!p && this.built && S().truong === p.id; },
    setTruong(id) {
      const s = S();
      if (id && !s.people.some(p => p.id === id)) return false;
      s.truong = id || null;
      DTC.emit('lau:change');
      return true;
    },
    // Mình không đứng trong quán / trên lầu (vắng chủ): trưởng lầu nhận giùm người hỏi ở (đợi askAfter giờ, giường hợp mới nhận)
    get ownerHere() { return !!(DTC.Quan.inside); },
    truongAsks(t) {
      const T = this.truong, s = S();
      if (!T || this.ownerHere) return;
      const took = [];
      for (const p of s.asks.slice()) {
        if (t < p.until - L().ask.wait + L().truong.askAfter) continue;
        if (!this.canTake(p.id).ok) continue;
        this.take(p.id);
        took.push(p.call);
      }
      if (took.length) DTC.emit('lau:truong', { id: T.id, cleaned: 0, fixed: [], cost: 0, took });
    },

    // ----- Bước 4: tình huống lầu (data/situations.js 'lau-…' có lau: loại, still: 'QuanLau', face: 'lau'; số ở com.lau.sits) -----
    get X() { return L().sits; },
    get present() { return this.people.filter(p => !this.awayHome(p)).length; },
    awayHome(p) { const v = this.ready && S().sits && S().sits.veQue; return !!(v && v.ids.includes(p.id) && dayNo() < v.until); },
    // Bốc được không (situations.js eligible): lầu đã sửa, đủ người, điều kiện riêng từng loại
    sitOk(sit) {
      const k = sit.lau, X = this.X[k], s = this.st.sits;
      if (!k || !X || !this.built) return false;
      if (X.min && this.count < X.min) return false;
      if (k === 'on') return this.people.some(p => p.shift === 'dem') && this.people.some(p => p.shift === 'ngay');
      if (k === 'tamTru') return s.tamTru == null || DTC.state.time.m - s.tamTru >= 12;
      if (k === 'chap') return !s.wired;
      if (k === 'congTy') return !s.cty && DTC.Quan.rank >= X.rank && this.fx.bunks >= X.bunks;
      return true;
    },
    // Trọng số khi bốc (data: weight: () => DTC.QuanLau.weight('…')): mất đồ ít đi khi khoá cửa / tủ khoá / camera; chập nhiều khi cho nấu
    weight(k) {
      const X = this.X[k], s = this.st.sits;
      if (!X) return 1;
      let w = X.w;
      if (k === 'matDo') { if (this.rule('cua') === 'khoa') w *= X.khoa; if (this.fx.lock) w *= X.lock; if (s.cam) w *= X.cam; }
      if (k === 'on') { if (this.rule('khach') === 'cho') w *= X.khachW; if (s.quiet) w *= 0.4; }
      if (k === 'chap' && this.rule('nau') === 'cho') w *= X.nauW;
      return w;
    },
    // Lúc xảy ra: còn hợp không, chọn người / món dính chuyện
    still(sit) {
      if (!this.sitOk(sit)) return false;
      const k = sit.lau, X = this.X[k], pk = S().sits.pick, L0 = this.people;
      if (k === 'matDo') { const p = U.pick(L0.filter(p => !p.cty).length ? L0.filter(p => !p.cty) : L0); pk.matDo = { id: p.id, mon: U.int(0, X.mon.length - 1) }; }
      if (k === 'on') pk.on = { id: U.pick(L0.filter(p => p.shift === 'dem')).id };
      if (k === 'congTy') { const i = U.int(0, X.firms.length - 1); S().sits.ctAsk = { firm: X.firms[i], hr: X.hr[i] }; }
      if (k === 'tet') { const go = L0.filter(() => U.chance(X.share)); pk.tet = (go.length ? go : L0.slice(0, 1)).map(p => p.id); }   // ai về quê
      return true;
    },
    who(k) { const pk = this.st.sits.pick[k]; return (pk && this.st.people.find(p => p.id === pk.id)) || null; },
    faceLook(id) { const k = { 'lau-mat-do': 'matDo', 'lau-on-dem': 'on' }[id], p = k && this.who(k); return p ? p.look : null; },
    hap(p, v) { if (p && v) p.happy = Math.max(0, Math.min(L().happy.max, p.happy + v)); },
    hapAll(v, skip) { for (const p of this.st.people) if (p !== skip) this.hap(p, v); },
    pay(c, text) { DTC.Quan.addOther(-c, 'Lầu ở ghép: ' + text); },
    // Người ở bỏ đi giữa tháng: trả tiền giường mấy ngày ở rồi đi
    leave(p) { if (!p) return; this.evict(p.id); if (S().truong === p.id) S().truong = null; },
    get ctyPrice() { return Math.round(this.bedPrice * this.X.congTy.mul / 10000) * 10000; },
    // Lấp giường trống bằng người công ty
    ctyFill(firm) {
      const s = S();
      let n = 0;
      for (let b = 0; b < this.beds; b++) {
        if (this.onBed(b).length) continue;
        const p = this.make(), X = this.X.congTy, ci = X.firms.indexOf(firm);
        p.look.topColor = X.colors[ci < 0 ? 0 : ci];   // áo đồng phục công ty
        Object.assign(p, { cty: firm, xuong: firm, splitOk: false, bed: b, since: dayNo(), moveIn: nowH() + 3 + n * 0.4, happy: L().happy.start });
        s.people.push(p); s.total.n++; n++;
      }
      return n;
    },
    // Cuối tháng: hết hạn hoặc người công ty chán quá thì công ty rút người
    ctyMonth() {
      const s = S(), c = s.sits.cty;
      if (!c) return [];
      const mine = s.people.filter(p => p.cty), avg = mine.length ? mine.reduce((a, p) => a + p.happy, 0) / mine.length : 100;
      const end = DTC.state.time.m + 1 >= c.until, cut = !end && avg < this.X.congTy.quit;
      if (!end && !cut && mine.length) return [];
      s.people = s.people.filter(p => !p.cty);
      s.sits.cty = null;
      DTC.emit('lau:cty', { firm: c.firm, why: end ? 'het' : mine.length ? 'cat' : 'bo', n: mine.length });   // bo: mình mời hết người công ty đi
      return mine.map(p => ({ call: p.call, why: end ? 'hetHD' : 'ctyCat' }));
    },
    sitEffect(e, who, ctx) {
      if (!e.lau) return false;
      const s = S(), X = this.X, k = e.lau, m = DTC.state.time.m, R = t => { if (ctx) ctx.result = t; };
      const money = DTC.state.money;
      if (k.startsWith('mat')) {
        const A = X.matDo, pk = s.sits.pick.matDo, p = this.who('matDo'), mon = A.mon[(pk && pk.mon) || 0], H = A.happy;
        if (k === 'matDen') {
          const c = Math.round(mon[1] * A.den / 10000) * 10000;
          this.pay(c, 'đền nửa giá ' + mon[0] + (p ? ' cho ' + p.call : ''));
          this.hap(p, H.den[0]); this.hapAll(H.den[1], p);
        } else if (k === 'matCam') {
          if (s.sits.cam) { R('Camera có sẵn rồi; mình tua lại thấy bóng người lên lúc 3 giờ sáng mà mờ quá, không nhận ra ai.'); this.hap(p, 1); return true; }
          this.pay(A.camCost, 'lắp camera đầu cầu thang'); s.sits.cam = true;
          this.hap(p, H.cam[0]); this.hapAll(H.cam[1], p);
          DTC.emit('lau:change');
        } else if (k === 'matKhoa') {
          if (this.rule('cua') === 'khoa') { R('Cửa vốn khoá 23h rồi. Mình dặn thêm: ai về trễ gọi cửa, không ai được đưa chìa cho người lạ.'); this.hap(p, 1); return true; }
          this.setRule('cua', 'khoa'); this.hap(p, H.khoa[0]); this.hapAll(H.khoa[1], p);
        } else if (k === 'matKe') {
          this.hap(p, H.ke[0]); this.hapAll(H.ke[1], p);
          if (p && U.chance(A.leaveP)) { this.leave(p); R(cap(p.call) + ' buồn quá, chiều đó gom đồ dọn đi, nói qua ở với người quen cho chắc.'); }
        }
        return true;
      }
      if (k.startsWith('on')) {
        const A = X.on, p = this.who('on'), dem = s.people.filter(o => o.shift === 'dem'), ngay = s.people.filter(o => o.shift === 'ngay');
        if (k === 'onQuiet') { s.sits.quiet = true; dem.forEach(o => this.hap(o, A.quiet[0])); ngay.forEach(o => this.hap(o, A.quiet[1])); }
        else if (k === 'onNut') { this.pay(A.nutPer * Math.max(1, dem.length), 'nút tai, bịt mắt cho ca đêm'); dem.forEach(o => this.hap(o, A.nut)); }
        else if (k === 'onKe') { dem.forEach(o => this.hap(o, A.ke[0])); this.hap(p, A.ke[1]); }
        DTC.emit('lau:change');
        return true;
      }
      if (k.startsWith('tam')) {
        const A = X.tamTru, n = this.count;
        if (k === 'tamLam') { this.pay(A.per * n, 'làm giấy tạm trú cho ' + n + ' người'); this.hapAll(A.lam); }
        else if (k === 'tamTu') this.hapAll(A.tuKhai);
        else if (k === 'tamKe') { this.pay(A.phat, 'phạt chưa đăng ký tạm trú'); this.pay(A.per * n, 'làm giấy tạm trú cho ' + n + ' người'); }
        s.sits.tamTru = m;
        return true;
      }
      if (k.startsWith('chap')) {
        const A = X.chap;
        s.sits.chapN = (s.sits.chapN || 0) + 1;
        if (k === 'chapDay') { this.pay(A.day, 'đi lại dây điện, lắp aptomat riêng'); s.sits.wired = true; this.hapAll(A.sua[0]); DTC.emit('lau:change'); }
        else if (k === 'chapTam') {
          this.pay(A.tam, 'thay ổ cắm bị chập');
          if (s.sits.chapN > A.tamLan) { this.hapAll(-1); R('Lần thứ ' + s.sits.chapN + ' rồi. Ổ mới cắm được mấy hôm, ai cũng sợ, tối ngủ không dám sạc điện thoại.'); }
        } else if (k === 'chapCam') {
          if (this.rule('nau') !== 'cho') { this.pay(A.tam, 'thay ổ cắm bị chập'); R('Lầu vốn cấm nấu rồi. Mình gom bớt ổ nối, thay ổ mới, dặn mỗi người sạc một cục thôi.'); return true; }
          this.pay(A.tam, 'thay ổ cắm bị chập'); this.setRule('nau', 'cam'); this.hapAll(A.camNau);
        }
        return true;
      }
      if (k.startsWith('tet')) {
        const A = X.tet, ids = s.sits.pick.tet || [], go = s.people.filter(p => ids.includes(p.id));
        if (!go.length && s.people.length) go.push(s.people[0]);
        s.sits.veQue = { until: dayNo() + A.days, ids: go.map(p => p.id) };
        if (k === 'tetGiu') { s.sits.rentCut = { m, ids: go.map(p => p.id), mul: A.half }; go.forEach(p => this.hap(p, A.giu)); }
        else {
          const quit = go.filter(() => U.chance(A.leaveP));
          go.forEach(p => this.hap(p, A.du));
          quit.forEach(p => this.leave(p));
          if (quit.length) R('Phần đông ráng đóng đủ. ' + cap(quit.map(p => p.call).join(', ')) + ' trả giường luôn, nói ra Giêng kiếm chỗ khác rẻ hơn.');
        }
        DTC.emit('lau:change');
        return true;
      }
      if (k.startsWith('ct')) {
        const A = X.congTy, a = s.sits.ctAsk || { firm: A.firms[0], hr: A.hr[0] }, price = this.ctyPrice;
        if (k === 'ctKhong') { this.hapAll(A.giu); s.sits.ctAsk = null; return true; }
        if (k === 'ctTrong' && !this.emptyBeds) { R('Lầu kín, không còn giường trống. ' + cap(a.hr) + ' cười: “Vậy để dịp khác nha.”'); s.sits.ctAsk = null; return true; }
        const old = k === 'ctAll' ? s.people.filter(p => !p.cty) : [];
        old.forEach(p => this.leave(p));
        if (k === 'ctAll') s.split = false;
        s.sits.cty = { firm: a.firm, hr: a.hr, price, until: m + A.months, all: k === 'ctAll' };
        const n = this.ctyFill(a.firm);
        s.asks = []; s.due = []; s.sits.ctAsk = null;
        if (ctx) ctx.result = (old.length ? old.length + ' người đang ở gom đồ dọn đi, có người càu nhàu. ' : '') + 'Chiều đó xe công ty chở ' + n + ' người tới, mỗi người một ba lô, một giỏ đồ. ' + U.moneyShort(price) + ' một giường, ' + A.months + ' tháng.';
        DTC.emit('lau:cty', { firm: a.firm, why: 'ky', n });
        DTC.emit('lau:change');
        return true;
      }
      return true;
    },
    // Chữ trong tình huống: {lau:…}
    text(f) {
      const s = this.st, X = this.X, ca = p => p ? L().shifts[p.shift].name.toLowerCase() : '';
      const mp = this.who('matDo'), pk = s.sits.pick.matDo, mon = X.matDo.mon[(pk && pk.mon) || 0];
      if (f === 'matAi') return mp ? mp.call : 'Một người ở';
      if (f === 'matMon') return mon[0];
      if (f === 'matDen') return U.moneyShort(Math.round(mon[1] * X.matDo.den / 10000) * 10000);
      if (f === 'matCua') return (this.rule('cua') === 'khoa' ? 'Cửa khoá 23h mà vẫn mất, chắc người trong lầu… ' : 'Cửa cầu thang để mở cả đêm, ai đi ngang cũng lên được. ') + (this.fx.lock ? 'Tủ có khoá mà để quên ngoài.' : 'Đồ đạc treo thành giường, ai với tay cũng tới.');
      const op = this.who('on');
      if (f === 'onAi') return op ? op.call : 'Một người';
      if (f === 'onKhach') return this.rule('khach') === 'cho' ? 'Từ hồi cho người quen tới chơi, ban ngày cũng có người lên ngồi tán dóc.' : '';
      if (f === 'onNut') return U.moneyShort(X.on.nutPer * Math.max(1, this.people.filter(p => p.shift === 'dem').length));
      if (f === 'soNguoi') return this.count;
      if (f === 'trong') return this.emptyBeds;
      if (f === 'tamTien') return U.moneyShort(X.tamTru.per * this.count);
      if (f === 'chapVi') return this.rule('nau') === 'cho' ? 'Nồi cơm điện, bếp điện cắm chung một ổ với cả chục cục sạc.' : 'Cả chục cục sạc điện thoại cắm chung một ổ nối dài.';
      if (f === 'tetDi') { const ids = s.sits.pick.tet || []; return Math.max(1, this.people.filter(p => ids.includes(p.id)).length); }
      const a = s.sits.ctAsk || { firm: X.congTy.firms[0], hr: X.congTy.hr[0] };
      if (f === 'ctTen') return a.firm;
      if (f === 'ctHr') return a.hr;
      if (f === 'ctGia') return U.moneyShort(this.ctyPrice);
      if (f === 'ctThang') return X.congTy.months;
      if (f === 'ca') return ca(op);
      return '';
    },

    monthEnd() {
      if (!this.ready || !this.built) return;
      const s = S(), H = L().happy, left = [];
      let rent = 0;
      for (const p of s.people) rent += this.owed(p);
      if (rent > 0) { DTC.Quan.addOther(rent, 'Lầu ở ghép: tiền giường tháng (' + s.people.length + ' người)'); s.total.rent += rent; }
      const bill = this.monthlyCost;
      if (bill) DTC.Quan.addOther(-bill, 'Lầu ở ghép: tiền điện, nước nóng, mạng');
      for (const p of s.people.slice()) {
        p.happy = Math.max(0, Math.min(H.max, p.happy + this.sum(this.parts(p))));
        if (p.cty) continue;                         // người công ty: công ty quyết (ctyMonth)
        const old = dayNo() - p.since >= 25;
        if (p.happy < H.leave) left.push({ p, why: 'chan' });
        else if (old && U.chance(H.quit)) left.push({ p, why: U.pick(['veQue', 'doiXuong']) });
      }
      for (const { p } of left) s.people.splice(s.people.indexOf(p), 1);
      left.push(...this.ctyMonth());
      if (s.truong && !s.people.some(p => p.id === s.truong)) s.truong = null;
      s.asks = []; s.due = [];
      const C = L().chores, clean = s.mon.days >= 10 && s.mon.mess / s.mon.days < C.clean;   // tháng sạch: trung bình dưới clean rác mỗi sáng
      s.prevMon = { m: DTC.state.time.m, mess: s.mon.mess, days: s.mon.days, clean, n: s.people.length + left.length };   // việc Cô Ba giao xét sau khi reset
      s.mon = { mess: 0, days: 0, broken: {} };
      DTC.emit('lau:month', { rent, bill, clean, n: s.people.length + left.length, left: left.map(({ p, why }) => ({ call: p.call, why })) });
      DTC.emit('lau:change');
    },
    // Tiền giường cả tháng nếu ai cũng ở đủ (bảng Lầu)
    get monthRent() { return this.people.reduce((a, p) => a + this.rentOf(p), 0); },
  });
})();
