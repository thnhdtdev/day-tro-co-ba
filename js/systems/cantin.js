// Căn tin văn phòng ở Phố Trung Tâm (KICH-BAN-QUAN.md mục C, Bước 7). Dữ liệu: data/cantin.js. Cảnh trong quán: js/gfx/cantin-scene.js (place 'cantin').
//   Thuê: có dãy Phố TT đủ rent.afterMonths tháng, đứng ở Phố TT từ ngày rent.day, thân chị Trâm từ rent.close thì chị hỏi (qv-chi-tram, mỗi tháng một lần);
//   chưa đủ thân thì chị nhắn "để chị hỏi thử". Thuê: cọc (Tài sản, trả lại khi thôi thuê) + tiền thuê mỗi tháng trừ cuối tháng.
//   Bước 7A chưa có người làm: mình đứng trong quán thì quán mới bán; ra ngoài giờ mở cửa thì khách gặp cửa đóng (day.shut).
//   Ba buổi đổi thực đơn (part). Cuối tuần toà vắng. Sao căn tin (state.cantin.star) lên xuống theo review khách, khách theo sao (starMul).
//   Tiền: mỗi món bán vào sổ nhóm 'quan' (gộp dòng trong ngày), vốn trừ lúc bán (không tự nhập hàng).
//   Bước 7B: nâng cấp từng món (up, fx gộp), bàn rời kéo giữa 9 ô (pieces / slotOf / move / resetLayout), món mở theo máy / bếp / tủ.
//   Hạng căn tin 1–5 (data/cantin.js rank, Cantin.rank / rankNow / rankInfo / rankCheck, 'cantin:rank', state.cantin.rankTop): đủ cấp đã nâng, món đã bán, sao;
//   đã lên thì giữ. Cấp có `rank` phải đủ hạng mới nâng (canUp why 'rank'). Hộp đựng nhiều cấp (boxCost), tủ tự lấy (fx.take), vắng chủ (fx.away).
//   Bước 7C: người làm (js/systems/cantin-staff.js); mình đi vắng mà Thu ngân + Barista đi làm thì bán giùm (awaySell theo lượt, ghế tính theo giờ game,
//   review theo tay nghề người làm món). Cuối tuần người làm nghỉ theo toà: quán đóng nếu mình không đứng.
// state.cantin = { id: null | 'sao', since, asks, askedM, hintM, gone, seenSince, star, reviews [{ s, text, tay, m, d }], up { món: cấp }, layout { bàn: ô } | null,
//                  day: { n, guests, rev, cost, full, wait, take, shut, khen, che, bo, do, them, view, on, away }, total: { n, rev, guests, rv }, hinted,
//                  staff (js/systems/cantin-staff.js) }
//   Bước 7E1: tình huống căn tin (data/situations.js qv-…, `cantin: true`, chỉ ngày thường; số ở data/cantin.js sits). Hiệu ứng tạm state.cantin.mods
//   [{ id, name, from, until (ngày liên tục), rate, shut, menu }] (mod / mods / modMul / shut / modMenu); hợp đồng cơm trưa state.cantin.deal
//   { n, price, from, until (tháng), days, got, owed, miss, missM } giao lúc sits.deal.at (dealDeliver), trả cuối tháng; máy hút mùi hood, bỏ món chiên noFry.
//   Bước 7E2: quán chuỗi Mây Coffee (data/cantin.js chain): state.cantin.chain = tháng chuỗi về (after tháng sau khi thuê); giành khách sáng, chiều
//   (chainMul vào rate; sao từ starBeat thì bớt), mỗi quý mua 1 tặng 1 (promo). qv-barista rủ barista Giỏi / Cao thủ (học thêm: studyM, tháng sau lên bậc);
//   qv-chuoi-mua hỏi mua lại căn tin (sellOut: cho người làm nghỉ, trả cọc + tiền bán, state.cantin.sold = tháng bán, gone).
//   Bước 7E3: người thuê dãy Phố TT (data/cantin.js tenant): ăn sáng ở căn tin (breakfast: thiếu tiện nghi đỡ buồn, js/systems/areas.js; sao cao vui thêm parts),
//   sao từ 4,5 thì người xem phòng đông hơn (viewMul); anh Leo: menu tiếng Anh (qv-leo-menu, state.cantin.leo.menu 'leo' | 'tu' | 'ke' → leoMul khách nước ngoài)
//   và chấm điểm từng thứ (qv-leo-cham, leoScore, đăng blog = review nặng). state.cantin.leo = { menu, askM, chamM, posts } · monN0 (đã bán đầu tháng).
// Thao tác tình huống: { cantin: 'thue' | 'cho' } (qv-chi-tram) · Bước 7E1: tiecBan / tiecTam / dealKy / rvXinLoi / rvGiaiThich / rvKe / muiMay / muiBo / muiCai /
//   latteMoi / latteKe / dienBan / dienNghi · Bước 7E2: barGiu / barHoc / barDi / muaBan / muaKhong · Bước 7E3: leoViet / leoDich / leoKe / leoDang / leoKhoan. Chữ: {cantin:coc} {cantin:thue} {cantin:tiecTien} {cantin:tay} {cantin:firm} {cantin:tang} {cantin:dealN} {cantin:dealGia}
//   {cantin:chuoi} {cantin:bar} {cantin:Bar} {cantin:barBac} {cantin:barGia} {cantin:barGiu} {cantin:hoc} {cantin:muaGia} {cantin:leoBang} {cantin:leoDiem} {cantin:coffee}
// Sự kiện: cantin:rent · cantin:sale { price, item } · cantin:lost { why } · cantin:review { s, text } · cantin:day { day } · cantin:monthly { cost, extra }
//          cantin:upgrade { id, lv } · cantin:rank { rank, name } · cantin:layout { id, slot, other } · cantin:mod { id } · cantin:sit { k } · cantin:deal { kind 'sign' | 'miss' | 'cancel' | 'pay' | 'end', … }
//          cantin:chain (chuỗi về) · cantin:promo (đầu đợt mua 1 tặng 1) · cantin:sold { price } · cantin:barStudy { call }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.cantin;
  const S = () => DTC.state.cantin;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, take: 0, shut: 0, khen: 0, che: 0, bo: 0, do: 0, them: 0, view: 0, on: 0, away: 0 });
  let tablesKey = '', tablesMemo = [];
  const CREW = ['v-thu', 'v-bar'];                 // vắng chủ: cần đủ hai người đứng quầy
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };
  const absH = () => { const t = DTC.state.time, T = DTC.CONFIG.time; return (t.m * T.daysPerMonth + t.day) * 24 + DTC.Clock.hour; };
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const STAFF = ['v-thu', 'v-bar', 'v-bep', 'v-don'];
  let awaySeats = [];                              // vắng chủ: chỗ đang có khách ngồi { pool: 'cao' | mã bàn, n, until (giờ liên tục) }

  DTC.module('Cantin', {
    newGame(s) {
      s.cantin = { id: null, since: null, asks: 0, askedM: null, hintM: null, gone: false, seenSince: {}, star: D().review.start, reviews: [], up: {}, layout: null,
        day: blankDay(), total: { n: 0, rev: 0, guests: 0, rv: 0 }, hinted: false, staff: { list: {}, yN: 0 }, mods: [], deal: null, hood: false, noFry: false, chain: null, sold: null, leo: { menu: null, askM: null, chamM: null, posts: 0 }, monN0: 0 };
      awaySeats = [];
      tablesKey = '';
    },
    afterLoad(s) {
      if (!s.cantin) this.newGame(s);
      const p = s.cantin;
      if (!p.day) p.day = blankDay();
      if (p.star == null) p.star = D().review.start;
      if (!p.reviews) p.reviews = [];
      if (!p.up) p.up = {};
      if (p.layout === undefined) p.layout = null;
      if (!p.mods) p.mods = [];
      if (p.deal === undefined) p.deal = null;
      if (p.chain === undefined) p.chain = null;
      if (!p.leo) p.leo = { menu: null, askM: null, chamM: null, posts: 0 };
      tablesKey = ''; awaySeats = [];
    },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('month:start', () => { this.dealMonth(); this.chainMonth(); if (this.ready) S().monN0 = S().total.n; });
      DTC.on('prop:change', () => this.leoCheck());
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.cantin); },
    get own() { return this.ready && !!S().id; },
    get inside() { return this.own && DTC.Render.where === 'cantin'; },
    // Mặt tiền trên cảnh Phố TT: của mình thì mình đứng trong quán hoặc người làm bán giùm
    get frontOpen() { return !this.own || this.inside || this.crewOk; },
    get hours() { return D().open; },
    open(h = DTC.Clock.hour) { const o = this.hours; return h >= o[0] && h < o[1] && !this.shut; },
    // Cuối tuần (thứ Bảy, Chủ nhật): toà vắng
    weekend(d = DTC.state.time.day) { return D().weekendDays.includes(d % 7); },
    // Buổi lúc h: 'sang' | 'trua' | 'chieu' | 'toi'
    part(h = DTC.Clock.hour) { const P = D().parts; return Object.keys(P).find(k => h >= P[k].from && h < P[k].to) || 'toi'; },
    partInfo(h) { return D().parts[this.part(h)]; },
    // Sao căn tin → khách
    get star() { return this.ready ? S().star : D().review.start; },
    get starMul() { const R = D().review; return U.clamp(1 + (this.star - R.start) * R.rateK, R.rateMin, R.rateMax); },
    // Lượt khách mỗi giờ game lúc h
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = Q.flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const part = DTC.Props.has(Q.prop) ? DTC.Props.of(Q.prop) : null, n = part ? Object.keys(part.tenants || {}).length : 0;
      return f[2] * (1 + Q.tenantMul * n) * (1 + this.fx.fame / 100) * this.starMul * (this.weekend() ? Q.weekend : 1) * this.modMul('rate') * this.chainMul(h) * this.leoMul(h);
    },
    // Kiểu khách buổi này (tỉ lệ)
    kindShare(k, h) { return this.partInfo(h).share[k] || 0; },
    // Bàn đang có theo bố trí (ghi nhớ: so === được). Ghế: [dx, dy, hướng, lối] (lối theo hàng của ô)
    get tables() {
      const lay = this.slotOf, key = JSON.stringify(lay);
      if (key === tablesKey) return tablesMemo;
      const Q = D(), LANES = ['top', 'mid', 'bot'], out = [];
      for (const pc of this.pieces) {
        const sl = Q.slots.find(x => x.id === lay[pc.id]), ty = Q.types[pc.type];
        if (!sl) continue;
        out.push({ id: pc.id, piece: pc.id, slot: sl.id, kind: ty.kind, sofa: !!ty.sofa, shape: ty.shape, x: sl.x, y: sl.y, view: !!sl.view, noisy: !!sl.noisy,
          seats: ty.seats.map(([dx, dy, dir]) => [dx, dy, dir, LANES[sl.row]]) });
      }
      tablesKey = key; tablesMemo = out;
      return out;
    },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },
    // Bàn rời đang có (theo cấp Bàn ghế) và ô của từng cái
    get pieces() { const n = this.fx.pieces; return D().pieces.filter(pc => (pc.from || 0) <= n); },
    get slotOf() {
      const Q = D(), saved = (this.ready && S().layout) || {}, used = new Set(), out = {}, list = this.pieces;
      for (const pc of list) { const x = saved[pc.id]; if (x && !used.has(x) && Q.slots.some(o => o.id === x)) { out[pc.id] = x; used.add(x); } }
      for (const pc of list) if (!out[pc.id] && !used.has(pc.slot)) { out[pc.id] = pc.slot; used.add(pc.slot); }
      for (const pc of list) if (!out[pc.id]) { const f = Q.slots.find(o => !used.has(o.id)); if (f) { out[pc.id] = f.id; used.add(f.id); } }
      return out;
    },
    // Kéo bàn id qua ô slot (ô có bàn thì hai bàn đổi chỗ)
    move(id, slot) {
      const cur = this.slotOf, from = cur[id];
      if (!from || from === slot || !D().slots.some(x => x.id === slot)) return false;
      const other = Object.keys(cur).find(k => cur[k] === slot), L = Object.assign({}, cur);
      L[id] = slot; if (other) L[other] = from;
      S().layout = L;
      DTC.emit('cantin:layout', { id, slot, other });
      return true;
    },
    resetLayout() { S().layout = null; DTC.emit('cantin:layout', {}); },
    item(id) { return D().menu[id]; },
    // Món mở chưa (need: máy pha / bếp tới cấp) · buổi bán của món (tủ mát bán thêm buổi)
    menuOn(id) {
      const x = this.item(id), n = x.need;
      if (x.fry && this.ready && S().noFry && !this.hoodOk) return false;   // bỏ món chiên (qv-mui) tới khi có máy hút mùi
      return !n || this.lv(n[0]) >= n[1];
    },
    menuIds() { return Object.keys(D().menu).filter(id => this.menuOn(id)); },
    partsOf(id) { const x = this.item(id), m = x.more; return m && this.lv(m.up) >= m.lv ? x.parts.concat(m.parts) : x.parts; },
    // Món đang bán buổi này
    menuNow(h) {
      const mm = this.modMenu;
      if (mm) return mm.slice();                          // toà cúp điện: chỉ mấy món không cần điện, buổi nào cũng bán
      const pt = this.part(h), M = D().menu;
      return Object.keys(M).filter(id => this.menuOn(id) && this.partsOf(id).includes(pt));
    },
    // Khách kiểu kind chọn món buổi này
    pickItem(kind, rnd = Math.random, skip) {
      const M = D().menu, now = this.menuNow().filter(id => !skip || !skip.includes(id)), ids = now.filter(id => (M[id].like[kind] || 0) > 0);
      if (!ids.length) return now[0] || this.menuNow()[0];
      const w = ids.map(id => M[id].like[kind]);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    // Bán món id: tiền vô, vốn ra (gộp dòng trong ngày)
    sell(id, n = 1) {
      const p = S(), Q = D(), x = this.item(id), price = x.price * n, cost = (x.cost + this.boxCost) * n;
      DTC.Economy.add(price, Q.short + ': bán đồ ăn, nước', 'quan', true, Q.prop);
      DTC.Economy.add(-cost, Q.short + ': vốn món', 'quan', true, Q.prop);
      p.day.n += n; p.day.rev += price; p.day.cost += cost; p.total.n += n; p.total.rev += price;
      DTC.emit('cantin:sale', { price, item: id });
      return price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests += n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (['full', 'wait'].includes(k)) DTC.emit('cantin:lost', { why: k }); },
    // Ngưỡng chờ của khách kiểu kind (cộng nâng cấp: máy pha, bếp, quầy làm khách thấy nhanh hơn)
    fastOf(kind) { const f = this.fx; return D().kinds[kind].fast + f.patience + (kind === 'di' ? f.take : 0) - this.dealSlow; },
    slowOf(kind) { const f = this.fx; return D().kinds[kind].slow + f.patience + (kind === 'di' ? f.take : 0) - this.dealSlow; },
    // Tiền hộp đựng mỗi món theo cấp Hộp đựng
    get boxCost() { const c = D().box.cost; return c[this.fx.box] || 0; },
    // Đang giao cơm hợp đồng: buổi trưa bếp bận, khách thường thấy chậm hơn
    get dealSlow() { return this.ready && S().deal && this.part() === 'trua' ? D().sits.deal.slow : 0; },
    get waitQueue() { return D().waitQueue + this.fx.waitQ; },
    get khenP() { return D().review.khenP + this.fx.khen; },
    // Khách ngồi bàn t gọi thêm (tỉ lệ)
    moreP(t) { const M = D().more; return t.kind === 'cao' ? M.cao : (t.sofa ? M.sofa : M.doi) + this.fx.more; },
    // Một bài review: kéo sao về điểm bài đó (Phố TT lên xuống mạnh). kind 'khen' | 'che' | 'bo' | 'do'
    //   s: điểm riêng (tình huống) thay điểm theo kind · w: bài này nặng bằng mấy bài (bài lan trong nhóm toà)
    review(kind, text, tay, s0, w = 1) {
      const p = S(), R = D().review, s = s0 != null ? s0 : R.score[kind], k = Math.min(0.5, R.k * R.swing * w * (tay ? (D().kinds.tay.picky || 1) : 1));
      p.star = U.clamp(p.star + (s - p.star) * k, 1, 5);
      p.day[kind] = (p.day[kind] || 0) + 1;
      p.total.rv++;
      p.reviews.unshift({ s, text, tay: !!tay, m: DTC.state.time.m, d: DTC.state.time.day });
      p.reviews.length = Math.min(p.reviews.length, R.keep);
      DTC.emit('cantin:review', { s, text });
      return s;
    },
    // ----- Nâng cấp từng món (Bước 7B, data/cantin.js up) -----
    get ups() { return D().up; },
    upItem(id) { return D().up.find(x => x.id === id); },
    lv(id) { return (this.ready && S().up && S().up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    get upCount() { return this.ups.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return this.ups.reduce((a, it) => a + it.levels.length - 1, 0); },
    get spent() { return this.ups.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0); },
    // Tác dụng gộp (cộng: fame, patience, waitQ, more, khen · lấy lớn nhất: còn lại)
    get fx() {
      const out = { fame: 0, patience: 0, waitQ: 0, more: 0, khen: 0, take: 0, away: 0, self: 0, pieces: 0, may: 0, bep: 0, tu: 0, box: 0 };
      if (!this.ready) return out;
      for (const it of D().up) {
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) {
          if (['fame', 'patience', 'waitQ', 'more', 'khen', 'take', 'away'].includes(k)) out[k] += v;
          else out[k] = Math.max(out[k], v);
        }
      }
      return out;
    },
    // Tiền tháng của đồ nâng cấp (app tích điểm…), trừ cuối tháng
    get monthly() { return this.own ? this.ups.reduce((a, it) => a + ((it.levels[this.lv(it.id)] || {}).monthly || 0), 0) : 0; },
    // Lên cấp kế được không: { ok, why ('max' | 'rank' | 'need' | 'money'), next, need, rank }
    canUp(id) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!next) return { ok: false, why: 'max' };
      if ((next.rank || 0) > this.rank) return { ok: false, why: 'rank', next, rank: next.rank };   // cần hạng căn tin
      if ((next.need || 0) > S().total.n) return { ok: false, why: 'need', next, need: next.need };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = D(), it = this.upItem(id);
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, Q.prop);
      S().up[id] = this.lv(id) + 1;
      tablesKey = '';
      DTC.emit('cantin:upgrade', { id, lv: this.lv(id) });
      this.rankCheck();
      return true;
    },
    // ----- Hạng căn tin (data/cantin.js rank): 1–5 theo số cấp đã nâng, số món đã bán và sao; đã lên thì giữ (state.cantin.rankTop) -----
    rankNow() {
      const R = D().rank, up = this.upCount, n = S().total.n, st = S().star;
      let r = 1;
      for (let i = 1; i < R.length; i++) if (up >= R[i].up && n >= R[i].n && st >= (R[i].star || 0)) r = i + 1; else break;
      return r;
    },
    get rank() { return this.own ? Math.max(this.rankNow(), S().rankTop || 1) : 0; },
    rankInfo(r = this.rank) { return D().rank[r - 1] || null; },
    // Lên hạng thì báo 'cantin:rank' (rankTop: hạng cao nhất đã lên; ván cũ ghi lặng lẽ)
    rankCheck(quiet) {
      if (!this.own) return;
      const p = S(), r = this.rankNow(), seen = p.rankTop;
      if (seen == null || quiet) { p.rankTop = Math.max(seen || 1, r); return; }
      if (r > seen) { p.rankTop = r; DTC.emit('cantin:rank', { rank: r, name: this.rankInfo(r).name }); }
    },

    // Khách ước mỗi ngày (lượt) nếu mình đứng quán từ lúc mở tới lúc đóng, ngày thường
    get perDay() {
      const Q = D(), o = this.hours, wk = Q.weekendDays.includes(DTC.state.time.day % 7) ? Q.weekend : 1;
      return Q.flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], o[1]) - Math.max(f[0], o[0])) * this.rate((f[0] + f[1]) / 2), 0) / wk;
    },
    update(dt) {
      const p = DTC.state && DTC.state.cantin;
      if (!p || !p.id) return;
      // Mình không đứng quán giờ mở cửa: Thu ngân + Barista đi làm thì bán giùm (khách × awayMul), không thì khách gặp cửa đóng
      if (p.deal && p.dealDay !== dayNo() && DTC.Clock.hour >= D().sits.deal.at) this.dealDeliver();
      if (!this.inside && this.open()) {
        const n = this.rate() * HPS() * dt;
        if (this.crewOk) { p.awayAcc = (p.awayAcc || 0) + n * this.awayMul; while (p.awayAcc >= 1) { p.awayAcc--; this.awaySell(); } }
        else p.day.shut = (p.day.shut || 0) + n;
      } else if (awaySeats.length && (this.inside || !this.open())) awaySeats = [];   // mình vào quán / đóng cửa: chỗ ngồi tính lại
    },

    // ----- Vắng chủ (Bước 7C, data/cantin.js away) -----
    // Người làm bán giùm được không: Thu ngân + Barista hôm nay đi làm
    get crewOk() { const CS = DTC.CantinStaff; return this.own && !!CS && CS.ready && CREW.every(id => CS.has(id)); },
    get crewMissing() {
      const CS = DTC.CantinStaff, out = [];
      for (const id of CREW) {
        const name = D().staff.roles.find(r => r.id === id).name;
        if (!CS || !CS.ready || !CS.get(id)) out.push(name);
        else if (!CS.has(id)) out.push(name + ' (hôm nay ' + CS.awayText(id) + ')');
      }
      return out;
    },
    get running() { return this.crewOk && !this.inside && this.open(); },
    // Khách so với lúc mình đứng quán (tay nghề barista, thu ngân ăn theo một phần)
    get awayMul() {
      if (!this.crewOk) return 0;
      const A = D().away, CS = DTC.CantinStaff, e = CS.eff('v-bar'), et = CS.eff('v-thu');
      return A.mul * (1 - A.bar + A.bar * e) * (1 - A.thu + A.thu * Math.min(1.3, et)) * (CS.has('v-don') ? 1 : 1 - (1 - A.noDon) * (1 - this.fx.self)) * (1 + this.fx.away);
    },
    // Không có Bếp: buổi trưa khách ăn trưa chỉ còn phần noBep
    noBepMul(kind, part) { return kind === 'an' && part === 'trua' && !(DTC.CantinStaff && DTC.CantinStaff.has('v-bep')) ? D().away.noBep : 1; },
    // Phần ghế dùng được lúc vắng chủ (bàn dơ không ai dọn thì bỏ trống)
    get awaySeatMul() { const CS = DTC.CantinStaff, A = D().away.seat; return CS && CS.has('v-don') ? A.don : A.none + (A.don - A.none) * this.fx.self; },
    // Tay nghề làm món: barista; đơn có đồ ăn (hộp, đĩa) mà có Bếp thì barista + bếp cùng làm
    cookEff(food) {
      const CS = DTC.CantinStaff, e = CS.eff('v-bar');
      return food && CS.has('v-bep') ? (e + CS.eff('v-bep')) / 2 + 0.15 : e;
    },
    // Món không bán được lúc vắng chủ: mì Ý cần Bếp
    get awaySkip() { return DTC.CantinStaff && DTC.CantinStaff.has('v-bep') ? null : ['miY']; },
    // Một lượt khách lúc vắng chủ (người làm bán giùm, không vẽ cảnh): chọn món, tìm chỗ theo giờ game, review theo tay nghề, gọi thêm
    awaySell() {
      const Q = D(), A = Q.away, p = S(), now = absH(), rnd = Math.random, L = Q.lines;
      awaySeats = awaySeats.filter(x => x.until > now);
      const sh = this.partInfo().share, ids = Object.keys(sh);
      let r = rnd() * ids.reduce((a, k) => a + sh[k], 0), kind = ids[0];
      for (const k of ids) { r -= sh[k]; if (r <= 0) { kind = k; break; } }
      const K = Q.kinds[kind], tay = kind === 'tay';
      if (rnd() >= this.noBepMul(kind, this.part())) { p.day.noBep = (p.day.noBep || 0) + 1; return; }   // không có bếp: trưa không nấu mới
      let take = !!K.take || (K.takeP != null && rnd() < K.takeP);
      const n = take ? 1 : Math.round(K.n[0] + rnd() * (K.n[1] - K.n[0] + 0.99) - 0.49);
      const rv = (k, list) => this.review(k, U.pick(list), tay);
      // Chỗ: một người theo want (bàn cao trước hay bàn 2 người trước), hai người cần trọn một bàn 2 người / sofa
      let pool = null, table = null;
      if (!take) {
        const sm = this.awaySeatMul, T = this.tables;
        const caoCap = Math.floor(T.filter(t => t.kind === 'cao').reduce((a, t) => a + t.seats.length, 0) * sm);
        const doiT = T.filter(t => t.kind === 'doi').slice(0, Math.round(T.filter(t => t.kind === 'doi').length * sm));
        const usedCao = awaySeats.filter(x => x.pool === 'cao').reduce((a, x) => a + x.n, 0), busyT = new Set(awaySeats.filter(x => x.pool !== 'cao').map(x => x.pool));
        const want = n > 1 ? ['doi'] : K.want || ['cao'];
        for (const w of want) {
          if (w === 'cao' && usedCao + n <= caoCap) { pool = 'cao'; break; }
          if (w === 'doi') { table = doiT.find(t => !busyT.has(t.id) && t.seats.length >= n); if (table) { pool = table.id; break; } }
        }
        if (!pool) {
          if (sm < 1 && rnd() < A.rv.do) rv('do', L.do);
          if (rnd() >= Q.fullTake) { this.note('full', n); return; }
          this.note('full', n);
          take = true;
        }
      }
      let food = false;
      for (let i = 0; i < n; i++) { const id = this.pickItem(kind, rnd, this.awaySkip); if (this.item(id).look !== 'ly') food = true; this.sell(id); }
      p.day.away++;
      const e = this.cookEff(food);
      if (e >= A.rv.good) { if (rnd() < A.rv.khen * this.khenP / Q.review.khenP) rv('khen', tay ? L.khenTay : L.khen); }
      else if (e < A.rv.bad && rnd() < A.rv.che) rv('che', tay ? L.cheTay : L.che);
      if (take) { this.note('take', n); return; }
      this.guest(n);
      const sit = (K.sit[0] + rnd() * (K.sit[1] - K.sit[0])) * (Q.sitMul[table ? (table.sofa ? 'sofa' : 'doi') : 'cao'] || 1) * HPS();
      awaySeats.push({ pool, n, until: now + sit });
      if (table) {
        for (let i = 0; i < n; i++) if (rnd() < this.moreP(table) * A.more) { this.sell(this.pickItem(kind === 'an' ? 'tra' : kind, rnd, this.awaySkip)); this.note('them'); }
        const P = Q.place;
        if (table.view && rnd() < P.viewP.doi && this.review('khen', U.pick(tay ? L.viewTay : L.view), tay)) this.note('view');
        else if (table.noisy && rnd() < P.noisyP.doi && this.review('che', U.pick(tay ? L.onTay : L.on), tay)) this.note('on');
      }
    },
    // Lời trung bình một món khách kiểu kind chọn buổi part (theo độ thích, bỏ món không bán được)
    avgNet(kind, part, skip) {
      const M = D().menu, box = this.boxCost;
      const ids = Object.keys(M).filter(id => this.menuOn(id) && this.partsOf(id).includes(part) && (!skip || !skip.includes(id)) && (M[id].like[kind] || 0) > 0);
      const w = ids.reduce((a, id) => a + M[id].like[kind], 0) || 1;
      return ids.reduce((a, id) => a + M[id].like[kind] * (M[id].price - M[id].cost - box), 0) / w;
    },
    // Ước một tháng nếu để người làm bán cả tháng (ngày thường): { n lượt, gain lời trước lương, wages lương }. Ước nhanh, không chạy cảnh.
    get awayMonth() {
      const Q = D(), o = this.hours, HP = DTC.CONFIG.time, hps = HPS(), skip = this.awaySkip, wk = this.weekend() ? Q.weekend : 1;
      let visits = 0, gain = 0, sitH = 0;
      for (const f of Q.flow) {
        const lo = Math.max(f[0], o[0]), hi = Math.min(f[1], o[1]);
        if (hi <= lo) continue;
        const mid = (lo + hi) / 2, v = (hi - lo) * this.rate(mid) / wk, part = this.part(mid), sh = this.partInfo(mid).share, tot = Object.values(sh).reduce((a, b) => a + b, 0);
        for (const [k, w] of Object.entries(sh)) {
          const K = Q.kinds[k], c = v * w / tot * this.noBepMul(k, part), tk = K.take ? 1 : K.takeP || 0, n = (K.n[0] + K.n[1]) / 2, net = this.avgNet(k, part, skip);
          visits += c;
          gain += c * (tk * net + (1 - tk) * n * net * (1 + 0.1 * Q.away.more));
          if (!K.take) sitH += c * (1 - tk) * n * (K.sit[0] + K.sit[1]) / 2 * hps;
        }
      }
      const want = visits * this.awayMul, seats = Math.floor(this.seatCount * this.awaySeatMul) * (o[1] - o[0]) * 0.75;
      const k = want > 0 && sitH > 0 ? Math.min(1, seats / (sitH * this.awayMul)) * 0.5 + 0.5 : 1;   // hết chỗ thì nửa số khách mua mang đi
      const share = DTC.CantinStaff ? DTC.CantinStaff.crewShare : 1, days = HP.daysPerMonth * share;
      return { n: Math.round(want * k * days), gain: Math.round(gain * this.awayMul * k * days * 0.95 / 10000) * 10000, wages: DTC.CantinStaff ? DTC.CantinStaff.monthlyWork : 0 };
    },

    // ----- Thuê căn tin -----
    offerReady() {
      if (!DTC.state || !DTC.Chapters.has('day2')) return false;
      const p = S(), Q = D(), m = DTC.state.time.m;
      if (p.id || p.gone || !DTC.Props.has(Q.prop)) return false;
      if (p.seenSince[Q.prop] == null) p.seenSince[Q.prop] = m;
      return m - p.seenSince[Q.prop] >= Q.rent.afterMonths;
    },
    get closeOk() { return (DTC.Locals.close('chiTram') || 0) >= D().rent.close; },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), Q = D(), s = DTC.state;
      if (s.time.day < Q.rent.day || DTC.Props.cur !== Q.prop || DTC.Render.where !== 'day' || DTC.Situations.waiting('qv-chi-tram')) return;
      if (!this.closeOk) {                               // chưa đủ thân: chị nhắn để chị hỏi thử (mỗi tháng một lần)
        if (p.hintM === s.time.m) return;
        p.hintM = s.time.m;
        DTC.emit('cantin:hint', { close: DTC.Locals.close('chiTram'), need: Q.rent.close });
        return;
      }
      if (p.askedM === s.time.m) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qv-chi-tram', null, null, s.time.day + s.time.t + 0.05);
    },
    // Bấm mặt tiền căn tin khi chưa thuê: đủ điều kiện thì chị Trâm qua hỏi liền (trả ''), chưa thì trả câu giải thích (toast)
    frontTap() {
      const p = S(), Q = D(), s = DTC.state, m = s.time.m, gia = ' (Cọc ' + U.moneyShort(Q.rent.deposit) + ', thuê ' + U.moneyShort(Q.rent.monthly) + '/tháng.)';
      if (this.own) return null;
      if (p.sold != null) return 'Căn tin sảnh mình đã bán lại cho chuỗi cà phê rồi.';
      if (p.gone) return 'Căn tin sảnh giờ ban quản lý cho chuỗi bánh mì thuê rồi.';
      if (!DTC.Chapters.has('day2') || !DTC.Props.has(Q.prop)) return 'Căn tin sảnh toà nhà đang trống. Có dãy trọ ở khu này, quen chị Trâm thì chị giới thiệu cho thuê.';
      if (DTC.Situations.waiting('qv-chi-tram')) return 'Chị Trâm đang qua nói chuyện căn tin với mình đó.';
      const close = Math.round(DTC.Locals.close('chiTram') || 0), need = Q.rent.close;
      const than = close < need ? ' Thân chị Trâm mới ' + close + '/' + need + ': bấm chị Trâm trước toà nhà để ghé hỏi chuyện, giúp việc chị nhờ cho thân hơn.' : '';
      if (!this.offerReady()) {
        const at = p.seenSince[Q.prop] + Q.rent.afterMonths, n = at - m;
        return 'Căn tin sảnh đang trống. ' + (n <= 1 ? 'Tháng sau' : n + ' tháng nữa') + ', từ ngày ' + Q.rent.day + ' mình có mặt ở Phố TT thì chị Trâm hỏi ban quản lý cho mình thuê.' + than + gia;
      }
      if (close < need) return 'Chị Trâm: “Ban quản lý chỉ cho người quen thuê thôi em.”' + than + gia;
      if (s.time.day < Q.rent.day) return 'Chị Trâm: “Ngày ' + Q.rent.day + ' chị hỏi ban quản lý xong, em có mặt ở đây thì chị qua nói chuyện.”' + gia;
      if (DTC.Render.where !== 'day') return null;
      p.askedM = m;
      DTC.Situations.schedule('qv-chi-tram', null, null, s.time.day + s.time.t + 0.05);
      return '';
    },
    rentStart() {
      const p = S(), Q = D();
      if (p.id || DTC.state.money < Q.rent.deposit) return false;
      DTC.Economy.add(-Q.rent.deposit, 'Cọc thuê căn tin sảnh Toà nhà Sao Mai', 'quan', false, Q.prop);
      Object.assign(p, { id: 'sao', since: DTC.state.time.m, star: Q.review.start });
      DTC.emit('cantin:rent', {});
      return true;
    },
    sitEffect(e, who, ctx) {
      if (!e.cantin) return false;
      if (DTC.CantinRoof && DTC.CantinRoof.sitEffect(e, ctx)) return true;   // sân thượng tối: roofThue / roofCho
      if (this.own && this.sitOwn(e, who, ctx)) return true;   // Bước 7E1
      const p = S(), Q = D();
      if (e.cantin === 'thue') {
        if (!this.rentStart()) {
          if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }   // bấm căn tin hỏi lại trong tháng: không tính thêm lần
          if (ctx) ctx.result = 'Chị Trâm cười: “Chưa xoay đủ tiền cọc hả em? Chị giữ chỗ thêm một tháng.” (Cần ' + U.moneyShort(Q.rent.deposit) + ' tiền cọc.)';
        }
      } else if (e.cantin === 'cho') {
        if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }
        if (p.asks > Q.rent.maxAsk) {
          p.gone = true;
          if (ctx) ctx.result = 'Chị Trâm thở dài: “Ban quản lý cho chuỗi bánh mì thuê rồi em. Tiếc ghê.” Căn tin sảnh giờ của người khác.';
        }
      }
      return true;
    },


    // ----- Tình huống căn tin (Bước 7E1, data/cantin.js sits) -----
    get mods() { const p = DTC.state && DTC.state.cantin, d = dayNo(); return ((p && p.mods) || []).filter(x => (x.from == null || x.from <= d) && x.until >= d); },
    // Hiệu ứng tạm id trong days ngày (from: bắt đầu sau mấy ngày); o: { rate, shut, menu }
    mod(id, o, days, from) {
      const p = S(), d = dayNo();
      p.mods = (p.mods || []).filter(x => x.id !== id).concat(Object.assign({ id, name: D().sits.names[id] || id, from: from != null ? d + from : null, until: d + (from || 0) + days - 1 }, o));
      DTC.emit('cantin:mod', { id });
    },
    modMul(key) { return this.mods.reduce((a, x) => a * (x[key] != null ? x[key] : 1), 1); },
    get shut() { return this.own && this.mods.some(x => x.shut); },
    get modMenu() { const x = this.own && this.mods.find(m => m.menu); return x ? x.menu : null; },
    // Có máy hút mùi: mua lúc bị nhắc (hood) hoặc nâng cấp Bếp (bếp điện kèm máy hút mùi)
    get hoodOk() { return !!S().hood || this.lv('bep') >= 1; },
    // Số tay đang đứng quầy: mình đứng quán + người làm hôm nay đi làm
    get hands() { const CS = DTC.CantinStaff; return (this.inside ? 1 : 0) + (CS && CS.ready ? STAFF.filter(id => CS.has(id)).length : 0); },
    earn(n, label) {
      if (!(n > 0)) return 0;
      const p = S();
      DTC.Economy.add(n, D().short + ': ' + label, 'quan', false, D().prop);
      p.day.rev += n; p.total.rev += n;
      DTC.emit('cantin:sale', { price: n, item: 'event' });
      return n;
    },
    pay(n, label) { if (n > 0) DTC.Economy.add(-n, D().short + ': ' + label, 'quan', false, D().prop); },
    sitOk(sit) {
      const p = S();
      if (sit.rooftop) return !!(this.own && DTC.CantinRoof && DTC.CantinRoof.sitOk(sit));   // tình huống sân thượng tối
      if (!this.own || DTC.state.time.m - (p.since || 0) < (sit.cantinMonths || 0)) return false;
      if (sit.may && this.lv('may') < sit.may) return false;
      if (sit.noDeal && p.deal) return false;
      if (sit.needRv && p.total.rv < D().sits.rv1.needRv) return false;
      if (sit.mui && (this.hoodOk || p.noFry)) return false;
      if (sit.chainMonths != null && !(this.chainOn && DTC.state.time.m - p.chain >= sit.chainMonths)) return false;
      if (sit.barista && !this.barista) return false;
      if (sit.mua) { const M = D().sits.mua; if (this.star < M.minStar && this.upCount < M.minUp) return false; }
      return true;
    },
    sitOwn(e, who, ctx) {
      const X = D().sits, k = e.cantin, p = S(), say = t => { if (ctx && t) ctx.result = t; }, m = U.moneyShort;
      if (k === 'tiecBan' || k === 'tiecTam') {
        const T = X.tiec, tam = k === 'tiecTam', hands = this.hands + (tam ? T.tempHands : 0);
        if (tam) this.pay(T.temp, 'thuê người phụ tạm lo tiệc tầng 7');
        else this.mod('tiecBan', { rate: T.busy }, 1);
        const cost = T.n * T.cost;
        this.pay(cost, 'vốn tiệc trà tầng 7');
        p.day.cost += cost;
        const fail = hands < T.hands && Math.random() < T.failP[Math.min(hands, T.failP.length - 1)];
        if (!fail) {
          const g = this.earn(T.n * T.price, 'tiệc trà tầng 7 (' + T.n + ' phần)');
          this.review('khen', 'Tiệc trà tầng 7 lên đúng 3 giờ, bánh đẹp, trà ngon. Sẽ đặt tiếp!', false, 5, 2);
          this.mod('tiecQuen', { rate: T.quen }, T.quenDays, 1);
          say((tam ? 'Hai bạn phụ tạm tới liền, ' : 'Cả quán xắn tay, ') + 'đúng 3 giờ, ba mươi phần trà bánh đã lên tới tầng 7. Công ty trả ' + m(g) + ', chị thư ký khen trên nhóm toà. Tuần sau người tầng 7 xuống căn tin nhiều hơn.'
            + (tam ? '' : ' Chiều nay khách thường phải chờ hơn chút.'));
        } else {
          const g = this.earn(Math.round(T.n * T.price * T.failPay / 1000) * 1000, 'tiệc trà tầng 7, trễ giờ (' + T.n + ' phần)');
          this.review('che', 'Đặt tiệc trà 3 giờ mà 3 rưỡi mới lên, sếp chờ muốn xỉu.', false, 2, 2);
          say((hands ? 'Ít tay quá, làm không kịp. ' : 'Không ai đứng quầy, phải gọi người chạy về làm. ') + 'Gần 4 giờ trà bánh mới lên tới tầng 7, cuộc họp xong một nửa. Công ty chỉ trả ' + m(g) + ', còn chê trên nhóm toà.');
        }
      } else if (k === 'dealKy') {
        const Dl = X.deal, mo = DTC.state.time.m;
        p.deal = { n: Dl.n, price: Dl.price, from: mo, until: mo + Dl.months - 1, days: 0, got: 0, owed: 0, miss: 0, missM: mo };
        p.dealDay = DTC.Clock.hour >= Dl.at ? dayNo() : null;
        DTC.emit('cantin:deal', { kind: 'sign' });
      } else if (k === 'rvXinLoi') {
        const R = X.rv1;
        this.pay(R.voucher, 'phiếu xin lỗi khách chờ lâu');
        this.review('khen', 'Chờ hơi lâu thật, mà chủ quán nhắn xin lỗi, tặng phiếu 5 ly. Sửa lại ' + R.fix + ' sao, quán biết điều.', false, R.fix, 2);
      } else if (k === 'rvGiaiThich') {
        const R = X.rv1;
        if (Math.random() < R.explainOk) {
          this.review('che', 'Quán giải thích giờ trưa đông, ok hiểu. Sửa lại ' + R.explainS + ' sao.', false, R.explainS);
          say('Mình vào bình luận: giờ trưa một mình đứng quầy, xin lỗi bạn chờ lâu. Bạn kia sửa lại ' + R.explainS + ' sao, có người còn vào bênh quán.');
        } else {
          this.review('bo', 'Chủ quán còn vào cãi. Đã chậm còn không nhận lỗi. 1 sao.', false, 1, 2);
          this.mod('giaiThich', { rate: R.fight }, R.fightDays);
          say('Mình giải thích, bạn kia cãi lại, người vào bình luận càng đông. Cả toà đọc, mấy hôm nay căn tin vắng hơn chút.');
        }
      } else if (k === 'rvKe') {
        const R = X.rv1;
        this.review('bo', 'Order ly cà phê đứng chờ 10 phút, trễ họp. 1 sao.', false, 1, 2);
        this.mod('rv1', { rate: R.ke }, R.keDays);
      } else if (k === 'muiMay') {
        this.pay(X.mui.hood, 'lắp máy hút mùi');
        p.hood = true;
      } else if (k === 'muiBo') {
        p.noFry = true;
      } else if (k === 'muiCai') {
        const M = X.mui;
        this.pay(M.fine, 'ban quản lý toà phạt mùi đồ ăn ở sảnh');
        this.mod('muiPhat', { rate: M.fineRate }, M.fineDays);
        say('Chị ban quản lý lạnh mặt lập biên bản: phạt ' + m(M.fine) + '. Hôm sau thông báo dán ngay thang máy: “Căn tin sảnh bị nhắc về mùi đồ ăn.” Vài người ngại xuống.');
      } else if (k === 'latteMoi' || k === 'latteKe') {
        const L = X.latte, moi = k === 'latteMoi';
        if (moi) this.pay(L.gift, 'mời khách ly latte và bánh');
        const P = moi ? Math.min(L.max, L.base + L.perLv * (this.lv('may') + this.lv('trangtri'))) : L.ke;
        const next = DTC.CONFIG.time.daysPerMonth - DTC.state.time.day + 1;
        if (Math.random() < P) {
          this.mod('latte', { rate: L.rate }, L.days, next);
          this.review('khen', 'Latte art đẹp xỉu, căn tin sảnh mà chất như quán xịn. Ai làm Sao Mai ghé thử!', true, 5, 2);
          say(moi ? 'Chị reviewer cảm ơn, quay thêm cảnh mình rót ly thứ hai. Tối đó clip lên xu hướng: “Căn tin văn phòng có latte đẹp nhất quận”. Tháng sau dân mấy toà bên cạnh kéo qua.'
            : 'Chị chụp xong, uống, về. Ai ngờ tối đó ảnh ly latte nổi trên mạng: “Căn tin văn phòng mà làm latte đẹp vậy.” Tháng sau dân mấy toà bên cạnh kéo qua.');
        } else if (moi) {
          this.mod('latteNhe', { rate: L.soft }, L.softDays, 1);
          say('Chị cảm ơn, đăng một tấm story. Không nổi lắm, mà mấy hôm sau có vài người xuống hỏi “quán có latte lá trong story phải không”.');
        } else say('Chị chụp mấy tấm, uống xong rồi về. Ảnh đăng lên chìm nghỉm giữa trăm quán khác.');
      } else if (k === 'barGiu' || k === 'barHoc' || k === 'barDi') {
        const B = X.barista, x = DTC.CantinStaff.get('v-bar'), CS = DTC.CantinStaff;
        if (!x) { say('Lúc mình tính xong thì barista đã nghỉ từ trước rồi. Chuyện qua luôn.'); DTC.emit('cantin:sit', { k }); return true; }
        const cap = U.cap ? U.cap(x.call) : x.call.charAt(0).toUpperCase() + x.call.slice(1);
        if (k === 'barGiu') { x.wage = Math.round(x.wage * (1 + B.raise) / 50000) * 50000; DTC.emit('hire:change', { role: 'v-bar' }); }
        else if (k === 'barHoc') {
          this.pay(B.course, 'tiền khoá học pha chế cho ' + x.call);
          const top = x.tier >= DTC.data.hire.tiers.length - 1;
          if (Math.random() < (top ? B.stayTop : B.stayHoc)) {
            if (!top) x.studyM = DTC.state.time.m + 1;
            say(top ? cap + ' cảm động: “Khoá latte art nâng cao ở Sài Gòn đó hả anh chủ? Vậy ' + x.self + ' ở lại.” Từ giờ ly nào ra cũng đẹp như tranh.'
              : cap + ' sáng mắt: “Học xong ' + x.self + ' về làm cho anh chủ tiếp.” Tháng sau học xong thì lên tay nghề, lương theo bậc mới.');
          } else { CS.fire('v-bar'); say(cap + ' cầm tờ giấy khoá học, ngập ngừng: “' + x.self.charAt(0).toUpperCase() + x.self.slice(1) + ' cảm ơn, mà bên kia trả nhiều quá anh chủ ơi.” Rồi vẫn qua Mây Coffee. Tiền khoá học coi như mất.'); }
        } else CS.fire('v-bar');
      } else if (k === 'muaBan') {
        const g = this.buyPrice;
        const rc = DTC.CantinRoof ? DTC.CantinRoof.deposit : 0;
        this.sellOut(g);
        say('Hai bên ký giấy ở phòng ban quản lý. Mây Coffee trả ' + m(g) + ', ban quản lý trả lại cọc ' + m(D().rent.deposit + rc) + (rc ? ' (cả cọc sân thượng)' : '') + '. Tuần sau căn tin sảnh treo bảng xanh của chuỗi. Người làm được trả đủ lương ngày đã làm.');
      } else if (k === 'muaKhong') {
        // giữ căn tin: không có gì thêm
      } else if (k === 'leoViet' || k === 'leoDich' || k === 'leoKe') {
        const L = D().tenant.leo, lo = p.leo;
        lo.menu = k === 'leoViet' ? 'leo' : k === 'leoDich' ? 'tu' : 'ke';
        if (k === 'leoViet') { this.pay(L.coffee, 'cà phê miễn phí một tháng cho anh Leo (viết menu tiếng Anh)'); if (who) who.happy = U.clamp(who.happy + L.happyMenu, 0, 100); }
        else if (k === 'leoDich') this.review('vui', 'Menu ghi “Broken rice with sad egg”, haha. But the food is good!', true, 3.5);
        else if (who) who.happy = U.clamp(who.happy + L.keMenu, 0, 100);
      } else if (k === 'leoDang' || k === 'leoKhoan') {
        const L = D().tenant.leo, lo = p.leo, sc = this.leoScore, st = U.clamp(Math.round(sc.avg) / 2, 1, 5);
        if (k === 'leoDang') {
          const low = sc.items.slice().sort((a, b) => a[1] - b[1])[0], d = sc.avg.toFixed(1).replace('.', ',');
          const text = st >= 4 ? 'Leo’s Saigon Eats: Căn tin Sao Mai ' + d + '/10. Fast, good coffee, friendly. Recommended!'
            : 'Leo’s Saigon Eats: Căn tin Sao Mai ' + d + '/10. Okay, nhưng ' + low[0].toLowerCase() + ' chỉ ' + low[1] + '/10.';
          this.review(st >= 4 ? 'khen' : st < 3 ? 'che' : 'vui', text, true, st, L.w);
          lo.posts = (lo.posts || 0) + 1;
          if (who) who.happy = U.clamp(who.happy + L.thanks, 0, 100);
          say(st >= 4 ? 'Bài blog lên tối đó, dân nước ngoài trong toà share ầm ầm. Mấy hôm sau có người cầm điện thoại xuống hỏi “Is this Leo’s canteen?”'
            : st < 3 ? 'Bài blog lên, chê thẳng. Nhóm người nước ngoài trong toà đọc hết, sao căn tin rớt mạnh. Sửa chỗ yếu rồi chờ anh chấm lại.'
            : 'Bài blog lên, khen chê đủ cả. Sao căn tin nhích chút ít. Sửa chỗ yếu nhất thì lần sau anh chấm cao hơn.');
        } else {
          lo.chamM = DTC.state.time.m - L.every + 1;      // tháng sau anh chấm lại
          if (who) who.happy = U.clamp(who.happy + L.noPost, 0, 100);
        }
      } else if (k === 'dienBan') {
        const E = X.matDien;
        this.mod('matDien', { rate: E.rate, menu: E.menu.filter(id => D().menu[id]) }, 1);
      } else if (k === 'dienNghi') {
        this.mod('matDienNghi', { shut: true }, 1);
        if (DTC.CantinStaff) DTC.CantinStaff.closeToday();
      } else return false;
      DTC.emit('cantin:sit', { k });
      return true;
    },



    // ----- Người thuê dãy Phố TT (Bước 7E3, data/cantin.js tenant) -----
    get here() { return !!DTC.Props && DTC.Props.ready && DTC.Props.cur === D().prop; },   // đang tính dãy Phố TT (đứng đó hoặc Props.run)
    get monSold() { const p = S(); return p.total.n - (p.monN0 || 0); },
    // Người thuê t sáng xuống căn tin ăn: kiểu hợp, tháng này căn tin có bán
    breakfast(t) { const B = D().tenant.breakfast; return this.own && this.here && !!t && B.types.includes(t.type) && this.monSold >= B.minN; },
    // Hài lòng (js/systems/happiness.js): căn tin sao cao thì người ăn sáng vui thêm
    parts(t) {
      const B = D().tenant.breakfast;
      return this.breakfast(t) && this.star >= B.goodStar ? [{ v: B.happy, why: 'sáng xuống căn tin sảnh ăn, ngon mà tiện' }] : [];
    },
    // Người xem phòng dãy Phố TT (js/systems/viewing.js): căn tin từ 4,5 sao thì đông hơn
    get viewMul() { const V = D().tenant.view; return this.own && this.here && this.star >= V.star ? V.mul : 1; },
    // Menu tiếng Anh: khách nước ngoài ghé nhiều hơn
    leoMul(h) {
      const lo = this.ready && S().leo, E = lo && lo.menu && D().tenant.leo.menu[lo.menu];
      return E ? 1 + this.kindShare('tay', h) * E : 1;
    },
    get leoT() { return this.here ? DTC.Tenants.list().find(t => t.special && t.special.id === 'leo') || null : null; },
    // Anh Leo ở dãy Phố TT: hỏi menu tiếng Anh, rồi mỗi vài tháng chấm điểm căn tin (chỉ khi mình đứng ở Phố TT)
    leoCheck() {
      if (!this.own || !this.here) return;
      const L = D().tenant.leo, p = S(), s = DTC.state, m = s.time.m, t = this.leoT, Sit = DTC.Situations;
      if (!t || t.leavingAt != null || s.time.day < L.day || Sit.waiting('qv-leo-menu') || Sit.waiting('qv-leo-cham')) return;
      const lo = p.leo, at = s.time.day + s.time.t + 0.05;
      if (lo.askM == null) {
        if (m - (t.since || 0) >= L.afterM && m - (p.since || 0) >= L.ownM) { lo.askM = m; Sit.schedule('qv-leo-menu', t.id, null, at); }
      } else if (lo.askM < m && (lo.chamM == null || m - lo.chamM >= L.every)) { lo.chamM = m; Sit.schedule('qv-leo-cham', t.id, null, at); }
    },
    // Điểm anh Leo chấm từng thứ (/10) và trung bình
    get leoScore() {
      const CS = DTC.CantinStaff, b = CS && CS.get('v-bar'), lo = (this.ready && S().leo) || {};
      const items = [
        ['Cà phê', [5, 7, 9, 10, 10][this.lv('may')] + (b && b.tier >= 2 ? 1 : 0)],
        ['Tốc độ', 5 + this.lv('quay') * 1.5 + (CS && CS.has('v-thu') && CS.has('v-bar') ? 1 : 0)],
        ['Chỗ ngồi', 4 + this.lv('ban') * 0.8 + this.lv('trangtri') * 0.8],
        ['Hộp, ly', [5, 9, 9, 10][this.lv('hop')]],
        ['Menu tiếng Anh', lo.menu === 'leo' ? 10 : lo.menu === 'tu' ? 7 : 3],
      ].map(([n, v]) => [n, Math.min(10, Math.round(v))]);
      return { items, avg: items.reduce((a, x) => a + x[1], 0) / items.length };
    },

    // ----- Quán chuỗi Mây Coffee (Bước 7E2, data/cantin.js chain) -----
    get chainOn() { return this.own && S().chain != null; },
    get promo() { const C = D().chain; return this.chainOn && C.promoMonths.includes(DTC.Clock.month) && DTC.state.time.day <= C.promoDays; },
    // Phần khách còn lại sau khi chuỗi giành (buổi lúc h)
    chainMul(h) {
      if (!this.chainOn) return 1;
      const C = D().chain, m = (this.promo ? C.promo : C.mul)[this.part(h)];
      if (m == null) return 1;
      return this.star >= C.starBeat ? 1 - (1 - m) * C.beat : m;
    },
    // Đầu tháng: chuỗi về sau `after` tháng thuê; đầu đợt mua 1 tặng 1; barista đi học về thì lên bậc
    chainMonth() {
      const p = DTC.state && DTC.state.cantin, m = DTC.state.time.m;
      if (!p || !p.id) return;
      if (p.chain == null) { if (m - (p.since || 0) >= D().chain.after) { p.chain = m; DTC.emit('cantin:chain', {}); } return; }
      if (this.promo) DTC.emit('cantin:promo', {});
      const x = DTC.CantinStaff && DTC.CantinStaff.get('v-bar');
      if (x && x.studyM != null && m >= x.studyM) {
        x.studyM = null;
        if (x.tier < DTC.data.hire.tiers.length - 1) { x.wage = DTC.Hire.upWage('v-bar'); x.tier++; x.lvM = m; }
        DTC.emit('cantin:barStudy', { call: x.call });
        DTC.emit('hire:change', { role: 'v-bar' });
      }
    },
    get barista() { const x = DTC.CantinStaff && DTC.CantinStaff.get('v-bar'); return x && x.tier >= D().sits.barista.minTier ? x : null; },
    // Giá Mây Coffee trả mua lại căn tin (chưa tính cọc ban quản lý trả lại)
    get buyPrice() { const M = D().sits.mua, roof = DTC.CantinRoof && DTC.CantinRoof.built ? DTC.CantinRoof.data.build + DTC.CantinRoof.spent : 0; return Math.round((M.base + (this.spent + roof) * M.upShare + Math.max(0, this.star - 3.5) * M.perStar) / 1000000) * 1000000; },
    // Bán căn tin cho chuỗi: người làm nghỉ (trả lương ngày đã làm), hợp đồng cơm trả nốt, ban quản lý trả cọc
    sellOut(price) {
      const p = S(), Q = D();
      if (DTC.CantinStaff) for (const id of DTC.CantinStaff.ids()) DTC.CantinStaff.fire(id);
      if (p.deal) { this.dealPayOne(p.deal, true); p.deal = null; }
      DTC.Economy.add(Q.rent.deposit, Q.short + ': ban quản lý toà trả lại cọc', 'quan', false, Q.prop);
      if (DTC.CantinRoof) DTC.CantinRoof.release();                                                   // sân thượng đi theo căn tin: trả cọc sân thượng
      DTC.Economy.add(price, 'Bán lại căn tin sảnh cho ' + Q.chain.name, 'quan', false, Q.prop);
      Object.assign(p, { id: null, gone: true, sold: DTC.state.time.m, mods: [], layout: null });
      tablesKey = ''; awaySeats = [];
      DTC.emit('cantin:sold', { price });
    },

    // ----- Hợp đồng cơm trưa (qv-hop-dong) -----
    get deal() { return this.ready ? S().deal : null; },
    // Mỗi ngày thường lúc sits.deal.at: bếp có người (mình đứng quán / Barista / Bếp) thì giao n suất, công ty ghi nợ trả cuối tháng
    dealDeliver() {
      const p = S(), d = p.deal, Dl = D().sits.deal, mo = DTC.state.time.m;
      p.dealDay = dayNo();
      if (!d || this.weekend() || this.shut) return;     // cuối tuần công ty nghỉ · toà cúp điện căn tin nghỉ: không tính
      if (d.missM !== mo) { d.missM = mo; d.miss = 0; }
      const CS = DTC.CantinStaff, cook = this.inside || (CS && CS.ready && (CS.has('v-bar') || CS.has('v-bep')));
      if (!cook) {
        d.miss++;
        if (d.miss >= Dl.missMax) {
          this.dealPayOne(d, true);
          p.deal = null;
          this.review('che', 'Đặt cơm trưa cả tháng mà bữa có bữa không. Huỷ!', false, 2, 2);
          DTC.emit('cantin:deal', { kind: 'cancel' });
        } else DTC.emit('cantin:deal', { kind: 'miss', left: Dl.missMax - d.miss });
        return;
      }
      const x = this.item('com'), cost = (x.cost + this.boxCost) * d.n;
      DTC.Economy.add(-cost, D().short + ': vốn cơm hợp đồng ' + Dl.firm, 'quan', true, D().prop);
      d.days++; d.got += d.n; d.owed += d.n * d.price;
      p.day.n += d.n; p.day.cost += cost; p.day.deal = (p.day.deal || 0) + d.n; p.total.n += d.n;
      DTC.emit('cantin:deal', { kind: 'deliver', n: d.n });
    },
    dealPayOne(d, cancel) {
      if (!d || d.owed <= 0) return 0;
      const a = d.owed, Dl = D().sits.deal;
      DTC.Economy.add(a, D().short + ': ' + Dl.firm + ' trả tiền cơm trưa' + (cancel ? ' (huỷ hợp đồng)' : '') + ' (' + d.got + ' suất)', 'quan', false, D().prop);
      S().total.rev += a;
      d.owed = 0; d.got = 0;
      return a;
    },
    // Đầu tháng: hợp đồng hết hạn thì xong (công ty trả nốt)
    dealMonth() {
      const p = DTC.state && DTC.state.cantin;
      if (!p || !p.deal || p.deal.until >= DTC.state.time.m) return;
      this.dealPayOne(p.deal);
      p.deal = null;
      DTC.emit('cantin:deal', { kind: 'end' });
    },

    // ----- Mỗi ngày, mỗi tháng -----
    dayStart() {
      if (!this.ready) return;
      const p = S();
      if (p.id && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('cantin:day', { day: Object.assign({}, p.day) });
      p.day = blankDay();
      this.rankCheck();
      this.leoCheck();
      if (p.mods && p.mods.length) { const d = dayNo(); p.mods = p.mods.filter(x => x.until >= d); }
      this.offerCheck();
    },
    monthEnd() {
      if (!this.own) return;
      const cost = D().rent.monthly;
      DTC.Economy.add(-cost, D().short + ': tiền thuê mặt bằng sảnh', 'quan', false, D().prop);
      const extra = this.monthly;
      if (extra) DTC.Economy.add(-extra, D().short + ': tiền tháng tích điểm thành viên', 'quan', false, D().prop);
      DTC.emit('cantin:monthly', { cost, extra });
      const got = this.dealPayOne(S().deal);
      if (got) DTC.emit('cantin:deal', { kind: 'pay', sum: got });
    },
    // Cọc đang giữ (Tài sản)
    get deposit() { return this.own ? D().rent.deposit : 0; },
    text(f) {
      if (f === 'coc') return U.moneyShort(D().rent.deposit);
      if (f === 'thue') return U.moneyShort(D().rent.monthly);
      const X = D().sits;
      if (f === 'tiecTien') return U.moneyShort(X.tiec.n * X.tiec.price);
      if (f === 'tay') { const n = this.hands; return n ? 'Quán đang có ' + n + ' người đứng quầy' + (n < X.tiec.hands ? ', hơi ít tay' : '') + '.' : 'Giờ không ai đứng quầy.'; }
      if (f === 'firm') return X.deal.firm;
      if (f === 'tang') return String(X.deal.floor);
      if (f === 'dealN') return String(X.deal.n);
      if (f === 'dealGia') return U.moneyShort(X.deal.price);
      if (f === 'chuoi') return D().chain.name;
      const b = DTC.CantinStaff && DTC.CantinStaff.get('v-bar');
      if (f === 'bar' || f === 'Bar') { const c = b ? b.call : 'barista'; return f === 'Bar' ? c.charAt(0).toUpperCase() + c.slice(1) : c; }
      if (f === 'barBac') return b ? DTC.data.hire.tiers[b.tier].name.toLowerCase() : '';
      if (f === 'barGia') return b ? U.moneyShort(Math.round(b.wage * X.barista.offer / 50000) * 50000) : '';
      if (f === 'barGiu') return b ? U.moneyShort(Math.round(b.wage * (1 + X.barista.raise) / 50000) * 50000) : '';
      if (f === 'hoc') return U.moneyShort(X.barista.course);
      if (f === 'muaGia') return U.moneyShort(this.buyPrice);
      if (f === 'leoBang') { const sc = this.leoScore; return sc.items.map(x => x[0] + ' ' + x[1]).join(' · '); }
      if (f === 'leoDiem') return this.leoScore.avg.toFixed(1).replace('.', ',');
      if (f === 'coffee') return U.moneyShort(D().tenant.leo.coffee);
      return '';
    },
  });
})();
