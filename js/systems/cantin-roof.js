// Sân thượng tối Toà nhà Sao Mai (căn tin Phố TT, data/cantin.js roof). Cảnh: js/gfx/cantin-roof-scene.js (cùng place 'cantin', bật CantinRoofScene.on).
//   Căn tin lên hạng roof.rank thì chị Trâm giới thiệu ban quản lý (tình huống qv-san-thuong, mỗi tháng một lần khi mình ở Phố TT; "Để em tính" quá maxAsk lần
//   thì ban quản lý cho quán khác thuê). Thuê: cọc deposit (Tài sản, trả lại khi thôi thuê) + tiền sửa build, sửa days ngày; tiền thuê monthly trừ cuối tháng.
//   Mở open (tối), cuối tuần đông hơn. Bước A: chỉ bán khi mình đứng quầy bar trên sân thượng (rate); không thì khách lên gặp cửa đóng (day.shut).
//   Bước B: nâng cấp từng món (up: ups / lv / fx / canUp / upgrade 'roof:upgrade', tiền tháng upMonthly), chỗ ngồi theo cấp (rails gờ lan can cố định + pieces bàn rời
//   kéo giữa slots: tables / slotOf / move / resetLayout 'roof:layout'), món mở theo quầy / bếp nướng (menuOn), món chung (pickShared), gọi thêm (moreP),
//   mưa buổi tối mùa mưa (state.cantin.roof.rain, raining, Mái che fx.rain), tối có trận bóng (matchNight, Máy chiếu fx.match), ca sĩ cuối tuần (liveNow, fx.live), mở khuya fx.late.
//   Bước C: người làm sân thượng (js/systems/cantin-staff.js 'v-rbar' / 'v-rphuc' / 'v-rnuong'). Mình không đứng sân thượng (đứng căn tin dưới, đi dãy khác…)
//   mà Pha chế sân thượng đi làm thì bán giùm theo lượt (awaySell, không vẽ cảnh; khách × awayMul, ghế theo giờ game, không có phục vụ thì bớt ghế,
//   không có người đứng bếp nướng thì không bán món nướng). Ước tháng: awayMonth.
//   Tiền: bán vào sổ nhóm 'quan' của dãy Phố TT (dòng "Sân thượng: …").
// state.cantin.roof = { on (đã thuê), until (ngày sửa xong) | null, built, since, asks, askedM, gone, day { n, guests, rev, cost, full, wait, shut, snack, them, rain, away (lượt người làm bán giùm) }, awayAcc,
//                       total { n, rev, guests }, up { món: cấp }, layout { bàn: ô } | null, rain { d, from, to } | null }
// Thao tác tình huống: { cantin: 'roofThue' | 'roofCho' } (qv-san-thuong). Chữ: {roof:coc} {roof:sua} {roof:thue} {roof:ngay} {roof:tong}
// Sự kiện: roof:rent · roof:build { stage 'start' | 'done' } · roof:sale { price, item } · roof:lost { why } · roof:day { day } · roof:monthly { cost, extra }
//          roof:upgrade { id, lv } · roof:layout · roof:rain { on }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cantin.roof;
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, shut: 0, snack: 0, them: 0, rain: 0, away: 0 });
  const blank = () => ({ on: false, until: null, built: false, since: null, asks: 0, askedM: null, gone: false, day: blankDay(), total: { n: 0, rev: 0, guests: 0 }, up: {}, layout: null, rain: null });
  const ADD = ['fame', 'waitQ', 'more', 'snack'];
  let tablesKey = '', tablesMemo = [], awaySeats = [];   // awaySeats: chỗ đang có khách lúc vắng chủ [{ t (mã bàn), n người, until (giờ tuyệt đối) }], không lưu
  const S = () => { const c = DTC.state.cantin; return c.roof || (c.roof = blank()); };
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };

  DTC.module('CantinRoof', {
    newGame(s) { if (s.cantin) s.cantin.roof = blank(); },
    afterLoad(s) {
      tablesKey = '';
      if (!s.cantin) return;
      if (!s.cantin.roof) s.cantin.roof = blank();
      const r = s.cantin.roof;                                                                     // ván Bước A: thêm phần Bước B
      if (!r.day) r.day = blankDay();
      if (!r.up) r.up = {};
      if (r.layout === undefined) r.layout = null;
      if (r.rain === undefined) r.rain = null;
    },
    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('month:end', () => this.monthEnd());
      for (const ev of ['prop:change', 'cantin:rank']) DTC.on(ev, () => this.offerCheck());
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.cantin); },
    get st() { return this.ready ? S() : blank(); },
    get rented() { return DTC.Cantin.own && this.st.on; },
    get built() { return this.rented && this.st.built; },
    get building() { return this.rented && !this.st.built && this.st.until != null; },
    get daysLeft() { return this.building ? Math.max(1, this.st.until - dayNo()) : 0; },
    // Mình đang đứng trên sân thượng
    get here() { return this.built && DTC.Cantin.inside && !!DTC.CantinRoofScene && DTC.CantinRoofScene.on; },
    get hours() { return this.fx.late ? [D().open[0], 24] : D().open; },
    open(h = DTC.Clock.hour) { const o = this.hours; return this.built && h >= o[0] && h < o[1]; },
    weekend(d = DTC.state.time.day) { return D().weekendDays.includes(d % 7); },
    // Lượt khách mỗi giờ game (một nhóm một lượt); sao căn tin kéo theo một nửa
    get flow() { return this.fx.late ? D().flow.concat([[23, 24, 0.45]]) : D().flow; },
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = this.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const sm = 1 + (DTC.Cantin.starMul - 1) * 0.5, fx = this.fx;
      return f[2] * sm * (this.weekend() ? Q.weekend : 1) * (1 + fx.fame / 100) * this.rainMul(h) * (this.matchNow(h) ? 1 + fx.match : 1) * (this.liveNow(h) ? 1 + fx.live : 1);
    },
    // Khách ước mỗi tối nếu mình đứng quầy từ lúc mở tới lúc đóng (ngày thường)
    // (không tính mưa, bóng đá, ca sĩ)
    get perEvening() {
      const Q = D(), o = this.hours, sm = 1 + (DTC.Cantin.starMul - 1) * 0.5, fame = 1 + this.fx.fame / 100;
      return this.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * f[2], 0) * sm * fame;
    },
    item(id) { return D().menu[id]; },
    // Món mở chưa (need: cấp Quầy bar / Bếp nướng)
    menuOn(id) { const x = D().menu[id], fx = this.fx; return !!x && Object.entries(x.need || {}).every(([k, v]) => (fx[k] || 0) >= v); },
    get menuIds() { return Object.keys(D().menu).filter(id => this.menuOn(id)); },
    // Khách kiểu kind chọn một ly
    pickDrink(kind, rnd = Math.random) {
      const M = D().menu, ids = this.menuIds.filter(id => !M[id].shared && (M[id].like[kind] || 0) > 0);
      let r = rnd() * ids.reduce((a, id) => a + M[id].like[kind], 0);
      for (const id of ids) { r -= M[id].like[kind]; if (r <= 0) return id; }
      return ids[0];
    },
    // Món chung cả nhóm (đồ ăn vặt, tháp bia, lẩu): tỉ lệ gọi, chọn món
    sharedP(kind) { const k = D().kinds[kind]; return k && k.snackP ? Math.min(0.95, k.snackP + this.fx.snack + this.nuongBonus) : 0; },
    pickShared(kind, rnd = Math.random, skip) {
      const M = D().menu, ids = this.menuIds.filter(id => M[id].shared && (M[id].share[kind] || 0) > 0 && !(skip && skip.includes(id)));
      if (!ids.length) return null;
      let r = rnd() * ids.reduce((a, id) => a + M[id].share[kind], 0);
      for (const id of ids) { r -= M[id].share[kind]; if (r <= 0) return id; }
      return ids[0];
    },
    get snackId() { return 'khoai'; },
    // Gọi thêm vòng hai (ngồi nửa buổi): tỉ lệ theo nâng cấp + chỗ ngồi (t: bàn đang ngồi)
    moreP(kind, t) {
      const Q = D(), fx = this.fx, P = Q.placeMore;
      let p = Q.more.base + fx.more + ((t && t.more) || 0);
      if (t && t.gan && (this.lv('loa') >= 2 || this.lv('chieu') >= 1)) p += P.gan[kind] || 0;
      if (t && t.goc) p += P.goc[kind] || 0;
      return Math.max(0, Math.min(0.8, p));
    },
    sell(id, more) {
      const p = S(), x = this.item(id), Q = D();
      if (more) p.day.them = (p.day.them || 0) + 1;
      DTC.Economy.add(x.price, Q.short + ': bán nước, đồ ăn vặt', 'quan', true, DTC.Cantin.data.prop);
      DTC.Economy.add(-x.cost, Q.short + ': vốn món', 'quan', true, DTC.Cantin.data.prop);
      p.day.n++; p.day.rev += x.price; p.day.cost += x.cost; p.total.n++; p.total.rev += x.price;
      if (x.shared) p.day.snack++;
      DTC.emit('roof:sale', { price: x.price, item: id });
      return x.price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests += n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (k === 'full' || k === 'wait') DTC.emit('roof:lost', { why: k }); },

    // ----- Nâng cấp từng món (Bước B, data/cantin.js roof.up) -----
    get ups() { return D().up; },
    upItem(id) { return D().up.find(x => x.id === id); },
    lv(id) { return (this.ready && S().up && S().up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    get upCount() { return this.ups.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return this.ups.reduce((a, it) => a + it.levels.length - 1, 0); },
    get spent() { return this.ups.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0); },
    // Tác dụng gộp (cộng: fame, waitQ, more, snack · lấy lớn nhất: còn lại)
    get fx() {
      const out = { fame: 0, waitQ: 0, more: 0, snack: 0, rain: 0, pieces: 0, quay: 0, nuong: 0, late: 0, match: 0, live: 0 };
      if (!this.ready) return out;
      for (const it of D().up) {
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) { if (ADD.includes(k)) out[k] += v; else out[k] = Math.max(out[k], v); }
      }
      return out;
    },
    // Tiền tháng đồ nâng cấp (ca sĩ, gói truyền hình), trừ cuối tháng cùng tiền thuê
    get upMonthly() { return this.rented ? this.ups.reduce((a, it) => a + ((it.levels[this.lv(it.id)] || {}).monthly || 0), 0) : 0; },
    get waitQueue() { return D().waitQueue + this.fx.waitQ; },
    // Lên cấp kế được không: { ok, why ('built' | 'max' | 'rank' | 'need' | 'money'), next, need, rank }
    canUp(id) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!this.built) return { ok: false, why: 'built' };
      if (!next) return { ok: false, why: 'max' };
      if ((next.rank || 0) > DTC.Cantin.rank) return { ok: false, why: 'rank', next, rank: next.rank };
      if ((next.need || 0) > S().total.n) return { ok: false, why: 'need', next, need: next.need };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = D(), it = this.upItem(id);
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, DTC.Cantin.data.prop);
      S().up[id] = this.lv(id) + 1;
      tablesKey = '';
      DTC.emit('roof:upgrade', { id, lv: this.lv(id) });
      return true;
    },

    // ----- Chỗ ngồi: gờ lan can theo cấp (cố định) + bàn rời trong 6 ô (kéo được) -----
    get pieces() { const n = this.fx.pieces; return D().pieces.filter(pc => (pc.from || 0) <= n); },
    get rails() { const n = this.fx.pieces; return D().rails.filter(r => (r.from || 0) <= n); },
    get slotOf() {
      const Q = D(), saved = (this.ready && S().layout) || {}, used = new Set(), out = {}, list = this.pieces;
      for (const pc of list) { const x = saved[pc.id]; if (x && !used.has(x) && Q.slots.some(o => o.id === x)) { out[pc.id] = x; used.add(x); } }
      for (const pc of list) if (!out[pc.id] && !used.has(pc.slot)) { out[pc.id] = pc.slot; used.add(pc.slot); }
      for (const pc of list) if (!out[pc.id]) { const f = Q.slots.find(o => !used.has(o.id)); if (f) { out[pc.id] = f.id; used.add(f.id); } }
      return out;
    },
    move(id, slot) {
      const cur = this.slotOf, from = cur[id];
      if (!from || from === slot || !D().slots.some(x => x.id === slot)) return false;
      const other = Object.keys(cur).find(k => cur[k] === slot), L = Object.assign({}, cur);
      L[id] = slot; if (other) L[other] = from;
      S().layout = L; tablesKey = '';
      DTC.emit('roof:layout', { id, slot, other });
      return true;
    },
    resetLayout() { S().layout = null; tablesKey = ''; DTC.emit('roof:layout', {}); },
    // Chỗ đang có (ghi nhớ: so === được): { id, type, kind, x, y, slot, rail, gan, goc, sit, more, seats [[dx, dy, hướng]] }
    get tables() {
      const lay = this.slotOf, key = JSON.stringify(lay) + '|' + this.fx.pieces + '|' + this.lv('ban');
      if (key === tablesKey) return tablesMemo;
      const Q = D(), out = [];
      for (const r of this.rails) out.push({ id: r.id, type: 'ledge', kind: 'view', x: r.x, y: r.y, rail: true, sit: 1, more: 0, seats: Q.types.ledge.seats });
      for (const pc of this.pieces) {
        const sl = Q.slots.find(o => o.id === lay[pc.id]), ty = Q.types[pc.type];
        if (!sl) continue;
        out.push({ id: pc.id, type: pc.type, kind: ty.kind, x: sl.x, y: sl.y, slot: sl.id, gan: !!sl.gan, goc: !!sl.goc, sit: ty.sit || 1, more: ty.more || 0, seats: ty.seats });
      }
      tablesKey = key; tablesMemo = out;
      return out;
    },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },

    // ----- Mưa, bóng đá, ca sĩ -----
    get dayNo() { return dayNo(); },
    rollRain() {
      const R = D().rain, p = S();
      p.rain = null;
      if (!R.months.includes(DTC.Clock.month) || Math.random() >= R.p) return;
      const from = R.from[0] + Math.random() * (R.from[1] - R.from[0]);
      p.rain = { d: dayNo(), from: Math.round(from * 10) / 10, to: Math.round((from + R.len[0] + Math.random() * (R.len[1] - R.len[0])) * 10) / 10 };
    },
    // Tối nay có mưa: { from, to } | null
    get rainTonight() { const r = this.ready && S().rain; return r && r.d === dayNo() ? r : null; },
    raining(h = DTC.Clock.hour) { const r = this.rainTonight; return !!r && h >= r.from && h < r.to; },
    rainMul(h) { if (!this.raining(h)) return 1; const k = D().rain.keep; return k + (1 - k) * this.fx.rain; },
    get matchNight() { return D().match.days.includes(DTC.state.time.day % 7); },
    matchNow(h = DTC.Clock.hour) { const M = D().match; return this.fx.match > 0 && this.matchNight && h >= M.from && h < M.to; },
    liveNow(h = DTC.Clock.hour) { const L = D().live; return this.fx.live > 0 && this.weekend() && h >= L.from && h < L.to; },
    update(dt) {
      if (!this.built) return;
      if (!this.here && this.open()) {
        const p = S(), n = this.rate() * HPS() * dt;
        if (this.crewOk) { p.awayAcc = (p.awayAcc || 0) + n * this.awayMul; while (p.awayAcc >= 1) { p.awayAcc--; this.awaySell(); } }
        else p.day.shut = (p.day.shut || 0) + n;                                                     // không ai đứng bar: khách lên gặp cửa đóng
      } else if (awaySeats.length) awaySeats = [];
    },

    // ----- Vắng chủ (Bước C, data/cantin.js roof.away) -----
    // Pha chế sân thượng hôm nay đi làm thì bán giùm được
    get crewOk() { const CS = DTC.CantinStaff; return this.built && !!CS && CS.ready && CS.has('v-rbar'); },
    get crewMissing() {
      const CS = DTC.CantinStaff, name = 'Pha chế sân thượng';
      if (!CS || !CS.ready || !CS.get('v-rbar')) return [name];
      return CS.has('v-rbar') ? [] : [name + ' (hôm nay ' + CS.awayText('v-rbar') + ')'];
    },
    get running() { return this.crewOk && !this.here && this.open(); },
    staffHas(id) { return !!DTC.CantinStaff && DTC.CantinStaff.ready && DTC.CantinStaff.has(id); },
    staffEff(id) { return DTC.CantinStaff && DTC.CantinStaff.ready ? DTC.CantinStaff.eff(id) : 0; },
    // Khách so với lúc mình đứng quầy (tay nghề pha chế; không có phục vụ thì bàn dơ, khách ngại lên)
    get awayMul() {
      if (!this.crewOk) return 0;
      const A = D().away;
      return A.mul * (1 - A.bar + A.bar * this.staffEff('v-rbar')) * (this.staffHas('v-rphuc') ? 1 : A.noPhuc);
    },
    get awaySeatMul() { const A = D().away.seat; return this.staffHas('v-rphuc') ? A.phuc : A.none; },
    // Món không bán lúc vắng chủ: món nướng (need nuong) khi không có người đứng bếp nướng
    get awaySkip() { const M = D().menu; return this.staffHas('v-rnuong') ? [] : Object.keys(M).filter(id => M[id].need && M[id].need.nuong); },
    // Đứng bếp nướng: món chung + nuongSnack × hiệu quả (cả lúc mình đứng quầy)
    get nuongBonus() { return this.lv('nuong') && this.staffHas('v-rnuong') ? D().away.nuongSnack * this.staffEff('v-rnuong') : 0; },
    // Một lượt khách lúc vắng chủ: kiểu khách, chỗ theo giờ game, mỗi người một ly, món chung, gọi thêm
    awaySell() {
      const Q = D(), A = Q.away, p = S(), now = dayNo() * 24 + DTC.Clock.hour, rnd = Math.random;
      awaySeats = awaySeats.filter(x => x.until > now);
      const K = Q.kinds, ids = Object.keys(K), m = this.matchNow() ? Q.match.nhom : 1, w = k => K[k].share * (k === 'nhom' ? m : 1);
      let r = rnd() * ids.reduce((a, k) => a + w(k), 0), kind = ids[0];
      for (const k of ids) { r -= w(k); if (r <= 0) { kind = k; break; } }
      const k0 = K[kind], n = Math.round(k0.n[0] + rnd() * (k0.n[1] - k0.n[0] + 0.99) - 0.49);
      // chỗ: bàn hợp kiểu khách còn đủ ghế trống (ngồi chung bàn được như lúc mình đứng quầy)
      const used = {};
      for (const x of awaySeats) used[x.t] = (used[x.t] || 0) + x.n;
      const freeOf = t => t.seats.length - (used[t.id] || 0);
      let table = null;
      for (const want of k0.want) {
        const ok = this.tables.filter(t => t.kind === want && freeOf(t) >= n).sort((a, b) => (used[a.id] ? 1 : 0) - (used[b.id] ? 1 : 0) || Math.random() - 0.5);
        if (ok.length) { table = ok[0]; break; }
      }
      if (!table) { this.note('full', n); return; }
      let sum = 0;
      for (let i = 0; i < n; i++) sum += this.sell(this.pickDrink(kind, rnd));
      if (n > 1 && rnd() < this.sharedP(kind)) { const sid = this.pickShared(kind, rnd, this.awaySkip); if (sid) sum += this.sell(sid); }
      this.guest(n);
      p.day.away = (p.day.away || 0) + 1;
      // không có phục vụ: ly dơ nằm lại, ghế bỏ trống thêm một lúc mới có người tự dọn (giữ chỗ lâu hơn: chia seat.none)
      const sit = (k0.sit[0] + rnd() * (k0.sit[1] - k0.sit[0])) * (table.sit || 1) * A.sit * HPS() / this.awaySeatMul;
      awaySeats.push({ t: table.id, n, until: now + sit });
      for (let i = 0; i < n; i++) if (rnd() < this.moreP(kind, table) * A.more) this.sell(this.pickDrink(kind, rnd), true);
      return sum;
    },
    // Lời trung bình một lượt khách (ước, cho bảng): mỗi người một ly + món chung + gọi thêm
    groupNet(kind, skip) {
      const Q = D(), M = Q.menu, k0 = Q.kinds[kind], n = (k0.n[0] + k0.n[1]) / 2;
      const ids = this.menuIds.filter(id => !M[id].shared && (M[id].like[kind] || 0) > 0), wl = ids.reduce((a, id) => a + M[id].like[kind], 0) || 1;
      const drink = ids.reduce((a, id) => a + M[id].like[kind] * (M[id].price - M[id].cost), 0) / wl;
      const sh = this.menuIds.filter(id => M[id].shared && (M[id].share[kind] || 0) > 0 && !(skip || []).includes(id)), ws = sh.reduce((a, id) => a + M[id].share[kind], 0);
      const snack = ws ? sh.reduce((a, id) => a + M[id].share[kind] * (M[id].price - M[id].cost), 0) / ws : 0;
      return n * drink * (1 + Math.min(0.8, Q.more.base + this.fx.more) * Q.away.more) + (n > 1 && ws ? this.sharedP(kind) * snack : 0);
    },
    // Ước một tháng nếu để người làm bán mọi tối (theo ngày Pha chế đi làm): { n lượt, gain lời trước lương, wages lương sân thượng }
    get awayMonth() {
      const Q = D(), K = Q.kinds, tot = Object.values(K).reduce((a, k) => a + k.share, 0), skip = this.awaySkip;
      const per = Object.entries(K).reduce((a, [id, k]) => a + k.share / tot * this.groupNet(id, skip), 0);
      // khách trung bình một tối trong tuần (cuối tuần, tối có trận, ca sĩ cuối tuần), không tính mưa; ghế có hạn: tối đa chừng ghế × giờ mở / thời gian ngồi
      const fx = this.fx, o = this.hours, M = Q.match, L = Q.live, sm = 1 + (DTC.Cantin.starMul - 1) * 0.5, fame = 1 + fx.fame / 100;
      let week = 0;
      for (let d = 0; d < 7; d++) {
        const we = Q.weekendDays.includes(d), mt = fx.match > 0 && M.days.includes(d);
        for (const f of this.flow) for (let h = Math.max(f[0], o[0]); h < Math.min(f[1], o[1]); h += 0.25) {
          week += 0.25 * f[2] * sm * fame * (we ? Q.weekend : 1) * (mt && h >= M.from && h < M.to ? 1 + fx.match : 1) * (we && fx.live && h >= L.from && h < L.to ? 1 + fx.live : 1);
        }
      }
      const CS = DTC.CantinStaff, share = CS ? CS.roofShare : 0, days = DTC.CONFIG.time.daysPerMonth * share;
      const nAvg = Object.values(K).reduce((a, k) => a + k.share / tot * (k.n[0] + k.n[1]) / 2, 0), sitAvg = Object.values(K).reduce((a, k) => a + k.share / tot * (k.sit[0] + k.sit[1]) / 2, 0);
      const cap = this.seatCount * 0.7 * (o[1] - o[0]) / (sitAvg * Q.away.sit * HPS() / this.awaySeatMul) / nAvg;   // lượt tối đa một tối (ghế không bao giờ kín đều)
      const visits = Math.min(week / 7 * this.awayMul, cap);
      return { n: Math.round(visits * days), gain: Math.round(visits * per * days * 0.92 / 10000) * 10000, wages: CS ? CS.roofWork : 0 };
    },

    // ----- Thuê, sửa -----
    offerReady() {
      if (!DTC.state || !DTC.Cantin.own) return false;
      const p = S();
      return !p.on && !p.gone && DTC.Cantin.rank >= D().rank;
    },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), s = DTC.state;
      if (DTC.Props.cur !== DTC.Cantin.data.prop || p.askedM === s.time.m || DTC.Situations.waiting('qv-san-thuong')) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qv-san-thuong', null, null, s.time.day + s.time.t + 0.05);
    },
    get startCost() { return D().deposit + D().build; },
    rent() {
      const p = S(), Q = D(), prop = DTC.Cantin.data.prop;
      if (p.on || DTC.state.money < this.startCost) return false;
      DTC.Economy.add(-Q.deposit, 'Cọc thuê sân thượng Toà nhà Sao Mai', 'quan', false, prop);
      DTC.Economy.add(-Q.build, Q.short + ': sửa sân thượng (sơn sàn, lan can kính, quầy bar, điện)', 'quan', false, prop);
      Object.assign(p, { on: true, since: DTC.state.time.m, until: dayNo() + Q.days, built: false });
      DTC.emit('roof:rent', {});
      DTC.emit('roof:build', { stage: 'start', days: Q.days });
      return true;
    },
    sitEffect(e, ctx) {
      if (e.cantin !== 'roofThue' && e.cantin !== 'roofCho') return false;
      const p = S(), Q = D();
      if (e.cantin === 'roofThue') {
        if (!this.rent()) { p.asks++; if (ctx) ctx.result = 'Chị Trâm cười: “Chưa đủ tiền hả em? Để chị nói ban quản lý giữ thêm một tháng.” (Cần ' + U.moneyShort(this.startCost) + ': cọc + tiền sửa.)'; }
      } else {
        p.asks++;
        if (p.asks >= Q.maxAsk) { p.gone = true; if (ctx) ctx.result = 'Chị Trâm thở dài: “Ban quản lý cho một quán bar thuê sân thượng rồi em. Tiếc ghê.”'; }
      }
      return true;
    },
    text(f) {
      const Q = D();
      if (f === 'coc') return U.moneyShort(Q.deposit);
      if (f === 'sua') return U.moneyShort(Q.build);
      if (f === 'thue') return U.moneyShort(Q.monthly);
      if (f === 'ngay') return String(Q.days);
      if (f === 'tong') return U.moneyShort(this.startCost);
      if (f === 'gio') return this.hours[0] + 'h – ' + this.hours[1] + 'h';
      return '';
    },
    // Thôi căn tin (bán cho chuỗi): ban quản lý lấy lại sân thượng, trả cọc. Gọi trước khi căn tin xoá id (rented hỏi Cantin.own)
    release() {
      const p = S();
      if (!p.on) return;
      DTC.Economy.add(D().deposit, D().short + ': ban quản lý trả lại cọc', 'quan', false, DTC.Cantin.data.prop);
      Object.assign(p, blank(), { gone: true, total: p.total });
      tablesKey = '';
      if (DTC.CantinRoofScene) DTC.CantinRoofScene.setOn(false);
    },
    // Cọc đang giữ (Tài sản)
    get deposit() { return this.rented ? D().deposit : 0; },

    // ----- Ngày, tháng -----
    dayStart() {
      if (!this.ready) return;
      const p = S();
      if (p.on && !p.built && p.until != null && dayNo() >= p.until) {
        p.built = true; p.until = null;
        DTC.emit('roof:build', { stage: 'done' });
      }
      if (p.built && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('roof:day', { day: Object.assign({}, p.day) });
      p.day = blankDay();
      if (p.built) this.rollRain();
      this.offerCheck();
    },
    monthEnd() {
      if (!this.rented) return;
      const cost = D().monthly, extra = this.upMonthly;
      DTC.Economy.add(-cost, D().short + ': tiền thuê sân thượng', 'quan', false, DTC.Cantin.data.prop);
      if (extra) DTC.Economy.add(-extra, D().short + ': ca sĩ, gói truyền hình', 'quan', false, DTC.Cantin.data.prop);
      DTC.emit('roof:monthly', { cost, extra });
    },
  });
})();
