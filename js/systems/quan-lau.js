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
// Sự kiện: lau:build { stage } · lau:ask { id } · lau:change · lau:month { rent, left [{ call, why }] } · lau:split { on } · lau:upgrade { id, lv } · lau:layout
(function () {
  const U = DTC.util;
  const L = () => DTC.data.quan.com.lau;
  const dayNo = () => DTC.state.time.m * 30 + DTC.state.time.day;
  const nowH = () => dayNo() * 24 + DTC.Clock.hour;
  const blank = () => ({ built: false, until: null, split: false, seq: 1, people: [], asks: [], due: [], day: { ask: 0, miss: 0 }, total: { rent: 0, n: 0 }, hinted: false, up: {}, layout: null });
  const S = () => { const q = DTC.state.quan; return q.lau || (q.lau = blank()); };
  const inWin = (h, w) => (w[0] < w[1] ? h >= w[0] && h < w[1] : h >= w[0] || h < w[1]);

  DTC.module('QuanLau', {
    newGame(s) { if (s.quan) s.quan.lau = blank(); },
    afterLoad(s) { if (s.quan && !s.quan.lau) s.quan.lau = blank(); if (s.quan && s.quan.lau && !s.quan.lau.up) { s.quan.lau.up = {}; s.quan.lau.layout = null; } },   // ván Bước 1: chưa nâng gì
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
    rentOf(p) { return this.shares(p) ? this.splitPrice : this.bedPrice; },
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
      const p = { id: 'l' + S().seq++, off: Math.round((U.random() * 1.4 - 0.7) * 10) / 10, name, call: pre + ' ' + name, self: 'em', gender, age, look, shift, xuong: U.pick(D.xuong), splitOk, happy: D.happy.start };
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
      return Math.round(this.rentOf(p) * Math.max(0, days) / 30 / 1000) * 1000;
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
      if (this.built && this.hasRoom && s.asks.length + s.due.length < D.ask.max && U.chance(Math.min(0.9, D.ask.p * (1 + (this.fx.ask || 0))))) s.due.push(dayNo() * 24 + D.ask.from + U.random() * (D.ask.to - D.ask.from));
    },
    update() {
      if (!this.ready || !this.built) return;
      const s = S(), t = nowH();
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
      return out.concat(this.placeParts(p.bed, p.shift));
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
    get eatMul() { return 1 + Math.min(L().eatMax, L().eat * this.count); },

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
        const old = dayNo() - p.since >= 25;
        if (p.happy < H.leave) left.push({ p, why: 'chan' });
        else if (old && U.chance(H.quit)) left.push({ p, why: U.pick(['veQue', 'doiXuong']) });
      }
      for (const { p } of left) s.people.splice(s.people.indexOf(p), 1);
      s.asks = []; s.due = [];
      DTC.emit('lau:month', { rent, bill, n: s.people.length + left.length, left: left.map(({ p, why }) => ({ call: p.call, why })) });
      DTC.emit('lau:change');
    },
    // Tiền giường cả tháng nếu ai cũng ở đủ (bảng Lầu)
    get monthRent() { return this.people.reduce((a, p) => a + this.rentOf(p), 0); },
  });
})();
