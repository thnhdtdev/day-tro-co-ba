// Cà phê sách ở Làng Đại Học (KICH-BAN-QUAN.md mục B, Bước 6). Dữ liệu: data/cafe.js. Cảnh trong quán: js/gfx/cafe-scene.js (place 'cafe').
//   Sang quán: có dãy Làng ĐH đủ buy.afterMonths tháng, đứng ở Làng ĐH từ ngày buy.day thì ông Khải hỏi (qs-ong-khai, mỗi tháng một lần).
//   Giữ kệ sách cho ông (có góc đọc sách, khách đọc sách tới) hay dẹp kệ lấy chỗ (thêm 2 bàn đơn, ông buồn).
//   Bước 6A chưa có người làm: mình đứng trong quán thì quán mới bán; ra ngoài giờ mở cửa thì khách gặp cửa đóng (day.shut).
//   Tiền: mỗi ly bán vào sổ nhóm 'quan' (gộp dòng trong ngày), vốn pha chế trừ lúc bán (không tự nhập hàng).
//   Bước 6B: nâng cấp từng món (data/cafe.js up, Cafe.fx / canUp / upgrade), bàn rời kéo giữa 6 ô (Cafe.tables / slotOf / move),
//   phòng tầng 2 cho thuê theo giờ (fx.rooms, js/gfx/cafe-scene.js), trời nóng tháng 4–7 (Cafe.hotMul), tiền tháng wifi / điện (month:end).
//   Tầng 2 (thay gác xép cũ, data/cafe.js lau): Cafe.lau / buildLau / lauCheck / rooms / openRoom; fx.rooms / roomPrice / roomSit / gacMul / hop / hopPrice / hopPull / hopSit tính từ phòng đang mở.
//   Nâng cấp từng phòng (lau.ups): Cafe.roomUps / roomLv / roomFx / roomPrice / roomPull / roomSit / canRoomUp / roomUp ('cafe:upgrade' { id: 'room', room, item, lv }).
//   Hạng quán 1–5 (data/cafe.js rank, Cafe.rank / rankInfo / rankCheck, 'cafe:rank', state.cafe.rankSeen): cấp có `rank` phải đủ hạng mới nâng (canUp why 'rank').
// state.cafe = { id: null | 'sach', shelf (giữ kệ sách), since (tháng sang), asks, askedM, gone, seenSince, up { món: cấp }, layout { bàn rời: ô } | null,
//                day: { n (ly / món), guests (lượt khách ngồi), rev, cost, full (bỏ đi vì kín chỗ), wait (chờ lâu bỏ đi), pin, on (bị ồn về sớm),
//                       more, moreMiss, nhacOk, nhacBuc, take (mang đi), shut (khách gặp cửa đóng), wifi (than wifi chậm), gac (lượt thuê gác), gacRev },
//                       luat (bực vì luật 2 tiếng), luatOk, fee (phí giờ ngồi), sac (phụ thu sạc), sachBan, sachMat },
//                total: { n, rev, guests }, hinted, staff { list, yN } (js/systems/cafe-staff.js), nhacAuto (phục vụ tự nhắc khéo), awayAcc, rules }
//   Bước 6C: người làm (js/systems/cafe-staff.js); mình đi vắng mà Thu ngân + Pha chế đi làm thì bán giùm (awaySell theo lượt, ghế tính theo giờ game).
//   Bước 6D1: mùa theo lịch (data/cafe.js seasons: nhập học, thi, hè, Tết; Cafe.seasons / seasonMul / sitMul / moreP) và luật quán
//   (data/cafe.js rules, state.cafe.rules { ngoi, sac, sach, khuya }: Cafe.rule / ruleOpt / ruleOk / setRule; phí giờ ngồi seatFee, sạc sacFee,
//   sách bookSit, luật 2 tiếng twoHours; mở khuya đổi Cafe.hours, tiền điện khuya vào Cafe.monthly).
//   Bước 6D2: tình huống quán qs-… (data/situations.js area 'dh' cafe: true; sitOk / sitOwn, số data/cafe.js sits); hiệu ứng tạm state.cafe.mods
//   (Cafe.mod / mods / modMul: rate, sit, shut), máy phát gen, sách cổ relic ('trung' +fame | 'ban'), khaiGone (ông Khải không ghé), coHoa (cơm hộp cô Hoa), viral.
//   Bước 6D3: gắn với người thuê dãy Làng ĐH (data/cafe.js tenant): ra quán học → mùa thi bớt buồn vì hàng xóm ồn (studyHere, js/systems/areas.js),
//   quán đẹp thì mùa nhập học người xem phòng đông hơn (viewMul, js/systems/viewing.js), nghệ sĩ treo tranh bán / hát tối thứ Bảy (qs-nghe-si:
//   state.cafe.art [{ tid, kind 'tranh' | 'hat', call, look, from, sold, got }], artAsked { tid: tháng }, artM; singing / parts / sellArt),
//   sinh viên làm thêm + em Bảo (js/systems/cafe-staff.js). monN0 = total.n đầu tháng (tháng này quán bán bao nhiêu: monSold).
// Thao tác tình huống: { cafe: 'giu' | 'dep' | 'cho' } (qs-ong-khai) · qs-…: xem sitOwn · 'lamThem' | 'khongLamThem' | 'baoNhan' | 'baoKhong': CafeStaff.sitEffect. Chữ: {cafe:gia} {cafe:motLyGio} {cafe:mayPhat} {cafe:micPhi} {cafe:toTinh} {cafe:sachGia} {cafe:thiXongN} {cafe:thiXongBao}
//   {cafe:viec} {cafe:tien} {cafe:baoTien} {cafe:tranhCat}
// Sự kiện: cafe:rule { k, v } · cafe:season { list } · cafe:buy { shelf } · cafe:sale { price, item } · cafe:lost { why } · cafe:day { day } · cafe:upgrade { id, lv } · cafe:layout · cafe:monthly { cost } · cafe:nhacAuto { on }
//   · cafe:art { kind: 'ban' | 'on' | 'off', call, price, cut }
(function () {
  const U = DTC.util;
  const CREW = ['c-thu', 'c-pha'];                // vắng chủ: cần đủ hai người đứng quầy
  const D = () => DTC.data.cafe;
  const S = () => DTC.state.cafe;
  const blankDay = () => ({ n: 0, guests: 0, rev: 0, cost: 0, full: 0, wait: 0, pin: 0, on: 0, more: 0, moreMiss: 0, nhacOk: 0, nhacBuc: 0, take: 0, shut: 0, wifi: 0, gac: 0, gacRev: 0, away: 0, luat: 0, luatOk: 0, fee: 0, sac: 0, sachBan: 0, sachMat: 0, event: 0, coHoa: 0 });
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const defRules = () => { const R = DTC.data.cafe.rules, o = {}; for (const k of Object.keys(R)) o[k] = R[k].def; return o; };
  let tablesKey = '', tablesMemo = [];
  // Vắng chủ (Bước 6C): ghế đang có khách ngồi (giờ game tuyệt đối lúc về) và phòng gác đang thuê. Không lưu: tải ván thì quán trống lại.
  const absH = () => DTC.state.time.day * 24 + DTC.Clock.hour;
  let awaySeats = [], awayRooms = [];

  DTC.module('Cafe', {
    newGame(s) { s.cafe = { id: null, shelf: true, since: null, asks: 0, askedM: null, gone: false, seenSince: {}, up: {}, layout: null, day: blankDay(), total: { n: 0, rev: 0, guests: 0 }, hinted: false, staff: { list: {}, yN: 0 }, nhacAuto: false, awayAcc: 0, rules: defRules(), mods: [], gen: false, relic: null, khaiGone: false, coHoa: false, viral: 0, art: [], artAsked: {}, artM: null, monN0: 0, lau: { built: false, until: null, rooms: [], up: {} } }; s.cafe.staff.ask = null; s.cafe.staff.askM = null; s.cafe.staff.bao = null; tablesKey = ''; awaySeats = []; awayRooms = []; },
    afterLoad(s) {
      if (!s.cafe) this.newGame(s);
      const p = s.cafe;
      if (!p.day) p.day = blankDay();
      for (const [k, v] of Object.entries(blankDay())) if (p.day[k] == null) p.day[k] = v;
      if (!p.up) p.up = {};                          // ván 6A: chưa nâng cấp gì
      if (p.layout === undefined) p.layout = null;
      if (!p.staff) p.staff = { list: {}, yN: 0 };   // ván 6B: chưa có người làm
      if (p.nhacAuto == null) p.nhacAuto = false;
      p.rules = Object.assign(defRules(), p.rules || {});   // ván 6C: chưa có luật quán
      for (const [k, v] of Object.entries({ mods: [], gen: false, relic: null, khaiGone: !p.shelf && !!p.id, coHoa: false, viral: 0 })) if (p[k] === undefined) p[k] = v;   // ván 6D1
      for (const [k, v] of Object.entries({ art: [], artAsked: {}, artM: null, monN0: Math.max(0, p.total.n - D().tenant.study.minN) })) if (p[k] === undefined) p[k] = v;   // ván 6D2
      for (const k of ['ask', 'askM', 'bao']) if (p.staff[k] === undefined) p.staff[k] = null;
      if (!p.lau) {                                  // ván có gác xép cũ (up 'gac' 1–4): thành tầng 2 đã xây, phòng theo cấp gác
        const g = p.up.gac || 0, L = ['p1', 'p2', 'p3', 'hop'];
        p.lau = { built: g > 0, until: null, rooms: g ? L.slice(0, Math.min(4, g + 1)) : [] };
      }
      delete p.up.gac;
      if (!p.lau.up) p.lau.up = {};                 // ván trước Bước 2 tầng 2: phòng chưa nâng gì
      for (const x of Object.values(p.staff.list)) { if (x.tired == null) x.tired = 0; if (x.off === undefined) x.off = null; }
      tablesKey = ''; awaySeats = []; awayRooms = [];
    },

    init() {
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('month:start', () => { if (this.ready) S().monN0 = S().total.n; if (this.own && this.seasons.length) DTC.emit('cafe:season', { list: this.seasons }); });
      DTC.on('day:start', () => this.artCheck());
      DTC.on('prop:change', () => this.artCheck());
      DTC.on('tenant:out', ({ tenant }) => this.artOut(tenant));
    },

    // ----- Mùa (Bước 6D1, data/cafe.js seasons) -----
    get seasons() { if (!DTC.state || !DTC.Clock) return []; const mo = DTC.Clock.month; return D().seasons.filter(x => x.months.includes(mo)); },
    seasonMul(key) { return this.seasons.reduce((a, x) => a * (x[key] != null ? x[key] : 1), 1); },
    get thiNow() { return this.seasons.some(x => x.id === 'thi'); },
    // Thời gian ngồi × (trời nóng, mùa thi, luật giờ ngồi) · tỉ lệ gọi thêm của kiểu khách kind
    get sitMul() { return this.hotMul('sit') * (this.own ? this.seasonMul('sit') * (this.ruleOpt('ngoi').sit || 1) * this.modMul('sit') : 1); },
    moreP(kind) {
      const K = D().kinds[kind], add = this.own ? this.seasons.reduce((a, x) => a + (x.more || 0), 0) + (this.ruleOpt('ngoi').more || 0) : 0;
      return Math.max(0, Math.min(0.95, (K.more || 0) + this.fx.more + add));
    },

    // ----- Luật quán (Bước 6D1, data/cafe.js rules) -----
    rule(k) { const R = D().rules[k], v = DTC.state && S() && S().rules && S().rules[k]; return R.opts[v] ? v : R.def; },
    ruleOpt(k) { return D().rules[k].opts[this.rule(k)]; },
    // Chọn luật được không: { ok, why ('shelf' | 'need'), need }
    ruleOk(k, v) {
      const R = D().rules[k], o = R && R.opts[v];
      if (!o) return { ok: false };
      if (R.shelf && !this.shelf) return { ok: false, why: 'shelf' };
      if (o.need && S().total.n < o.need) return { ok: false, why: 'need', need: o.need };
      return { ok: true };
    },
    setRule(k, v) {
      if (!this.own || !this.ruleOk(k, v).ok || this.rule(k) === v) return false;
      S().rules[k] = v;
      DTC.emit('cafe:rule', { k, v });
      return true;
    },
    // Chữ giải thích luật (thay {ok} {fee} {cost} {price} {monthly} {thiMonthly})
    ruleNote(k, v = this.rule(k)) {
      const o = D().rules[k].opts[v];
      return o.note.replace(/\{(\w+)\}/g, (_, f) => f === 'ok' ? Math.round(o.ok * 100) + '%' : U.moneyShort(o[f] || 0));
    },
    // Tiền vào thêm từ luật (gộp dòng trong ngày): key ngày fee | sac | sachBan
    earn(price, label, key) {
      if (!(price > 0)) return 0;
      const p = S(), Q = D();
      DTC.Economy.add(price, Q.short + ': ' + label, 'quan', true, Q.prop);
      p.day[key] = (p.day[key] || 0) + price; p.day.rev += price; p.total.rev += price;
      DTC.emit('cafe:sale', { price, item: key });
      return price;
    },
    // Tính tiền giờ: khách về trả phí theo giờ game đã ngồi (làm tròn lên, ít nhất 1 giờ), n người
    seatFee(hours, n = 1) { const o = this.ruleOpt('ngoi'); return o.fee ? this.earn(Math.max(1, Math.ceil(hours)) * o.fee * n, 'phí ngồi theo giờ', 'fee') : 0; },
    // Phụ thu sạc: khách laptop ngồi bàn có ổ
    sacFee(n = 1) { const o = this.ruleOpt('sac'); return o.fee ? this.earn(o.fee * n, 'phụ thu sạc pin', 'sac') : 0; },
    // Khách đọc sách ngồi xuống: 'mat' mất một cuốn (mua bù) · 'ban' mua cuốn sách cũ · null
    bookSit(rnd = Math.random) {
      if (!this.shelf) return null;
      const o = this.ruleOpt('sach'), p = S(), Q = D();
      if (o.lose && rnd() < o.lose) {
        DTC.Economy.add(-o.cost, Q.short + ': mua bù sách khách mượn mất', 'quan', true, Q.prop);
        p.day.sachMat++;
        return 'mat';
      }
      if (o.buy && rnd() < o.buy) {
        this.earn(o.price, 'bán sách cũ', 'sachBan');
        DTC.Economy.add(-o.cost, Q.short + ': vốn sách cũ', 'quan', true, Q.prop);
        p.day.cost += o.cost;
        return 'ban';
      }
      return null;
    },
    // Luật 2 tiếng: tới lúc (phần at của thời gian ngồi) mà chưa gọi thêm thì quán nhắc. Trả 'ok' (gọi thêm) | 'buc' (về) | null (luật khác)
    get twoAt() { const o = this.ruleOpt('ngoi'); return o.at || null; },
    twoHours(kind, rnd = Math.random) {
      const o = this.ruleOpt('ngoi');
      if (!o.at) return null;
      if (rnd() < o.ok) { this.sell(this.pickMore(kind)); this.note('luatOk'); return 'ok'; }
      this.note('luat');
      return 'buc';
    },

    get data() { return D(); },
    get own() { return !!DTC.state && !!DTC.state.cafe && !!S().id; },
    get shelf() { return this.own && S().shelf !== false; },
    get inside() { return this.own && DTC.Render.where === 'cafe'; },
    // Mặt tiền trên cảnh Làng ĐH: chưa sang thì tiệm sách ông Khải mở theo giờ; của mình: mình đứng trong quán hoặc người làm bán giùm
    get frontOpen() { return !this.own || this.inside || this.crewOk; },

    // ----- Vắng chủ (Bước 6C, data/cafe.js away) -----
    // Người làm bán giùm được không: Thu ngân + Pha chế hôm nay đi làm
    get crewOk() { const CS = DTC.CafeStaff; return this.own && !!CS && CS.ready && CREW.every(id => CS.has(id)); },
    get crewMissing() {
      const CS = DTC.CafeStaff, out = [];
      for (const id of CREW) {
        const name = D().staff.roles.find(r => r.id === id).name;
        if (!CS || !CS.ready || !CS.get(id)) out.push(name);
        else if (!CS.has(id)) out.push(name + ' (hôm nay ' + CS.awayText(id) + ')');
      }
      return out;
    },
    get running() { return this.crewOk && !this.inside && this.open(); },
    // Khách so với lúc mình đứng quán (tay nghề pha chế, thu ngân ăn theo một phần)
    get awayMul() {
      if (!this.crewOk) return 0;
      const A = D().away, CS = DTC.CafeStaff, e = CS.eff('c-pha'), et = CS.eff('c-thu');
      return A.mul * (1 - A.pha + A.pha * e) * (1 - A.thu + A.thu * Math.min(1.3, et));
    },
    // Phần ghế dùng được lúc vắng chủ (ly dơ không ai dọn thì ghế bỏ trống) · phần gọi thêm được mang ra
    get awaySeatMul() { const CS = DTC.CafeStaff, A = D().away.seat; return CS.has('c-don') ? A.don : CS.has('c-phuc') ? A.phuc : A.none; },
    get awayMoreMul() { const CS = DTC.CafeStaff; return CS.has('c-phuc') ? Math.min(1, CS.eff('c-phuc')) : D().away.more.none; },
    // Nhắc khéo tự động: Phục vụ đi nhắc khách ngồi lâu (bật ở bảng quán)
    get nhacAuto() { return this.own && !!S().nhacAuto; },
    setNhacAuto(on) { S().nhacAuto = !!on; DTC.emit('cafe:nhacAuto', { on: !!on }); },
    get nhacOkP() { const N = D().nhac; return Math.min(0.95, N.ok + (DTC.Hire && DTC.Hire.traitOn('c-phuc', 'de-thuong') ? D().staff.nhacOk : 0)); },
    // Một lượt khách lúc vắng chủ (người làm bán giùm, không vẽ cảnh): tìm ghế theo giờ game, bán ly, gọi thêm, nhắc khéo, thuê gác
    awaySell() {
      const Q = D(), p = S(), now = absH(), CS = DTC.CafeStaff, rnd = Math.random, fx = this.fx;
      awaySeats = awaySeats.filter(x => x.until > now);
      awayRooms = awayRooms.filter(x => x.until > now);
      const ids = Object.keys(Q.kinds).filter(k => this.kindShare(k) > 0);
      let r = rnd() * ids.reduce((a, k) => a + this.kindShare(k), 0), kind = ids[0];
      for (const k of ids) { r -= this.kindShare(k); if (r <= 0) { kind = k; break; } }
      const K = Q.kinds[kind], n = K.take ? 1 : Math.round(K.n[0] + rnd() * (K.n[1] - K.n[0] + 0.99) - 0.49);
      const drinks = (who, m) => { for (let i = 0; i < m; i++) this.sell(this.pickDrink(who)); };
      if (K.take) { drinks('mua', 1); this.note('take'); p.day.away++; return; }
      const HP = DTC.CONFIG.time, hps = (HP.dayTo - HP.dayFrom) / HP.secPerDay;
      const sitH = (Q.kinds[kind].sit[0] + rnd() * (K.sit[1] - K.sit[0])) * this.sitMul * hps;
      // Thuê gác: nhóm đồ án luôn muốn, nhóm thường gacP; trả tiền phòng lúc đặt (giờ ngồi)
      const busyR = k => awayRooms.filter(x => x.kind === k).length;
      if (K.needHop) {                                  // nhóm họp: chỉ phòng họp, kín thì về
        if (!fx.hop || busyR('hop') >= 1) { this.note('full', n); return; }
        const h = (Q.gac.sit[0] + rnd() * (Q.gac.sit[1] - Q.gac.sit[0])) * fx.hopSit;
        awayRooms.push({ kind: 'hop', until: now + h * hps });
        drinks(kind, n); this.guest(n); this.gacPay(h * hps, fx.hopPrice); p.day.away++;
        return;
      }
      const wantGac = fx.rooms && (K.needGac || (K.gacP && rnd() < K.gacP * fx.gacMul));
      if (wantGac && busyR('nhom') < fx.rooms) {
        const h = (Q.gac.sit[0] + rnd() * (Q.gac.sit[1] - Q.gac.sit[0])) * fx.roomSit;
        awayRooms.push({ kind: 'nhom', until: now + h * hps });
        drinks(kind, n); this.guest(n); this.gacPay(h * hps); p.day.away++;
        return;
      }
      // Chỗ: khách một mình ngồi bàn đơn / ghế đọc sách (hết thì ngồi ké bàn nhóm), nhóm cần trọn một bàn nhóm đủ ghế.
      //   Ly dơ không ai dọn: bớt ghế đơn và bàn nhóm dùng được (awaySeatMul).
      const sm = this.awaySeatMul, T = this.tables, solo = Math.floor(T.filter(t => t.kind !== 'nhom').reduce((a, t) => a + t.seats.length, 0) * sm);
      const groupT = T.filter(t => t.kind === 'nhom').sort((a, b) => a.seats.length - b.seats.length).slice(0, Math.round(T.filter(t => t.kind === 'nhom').length * sm));
      const usedSolo = awaySeats.filter(x => x.pool === 'solo').reduce((a, x) => a + x.n, 0), busyT = new Set(awaySeats.filter(x => x.pool !== 'solo').map(x => x.pool));
      let pool = null;
      if (n === 1 && usedSolo < solo) pool = 'solo';
      else { const t = groupT.find(t => !busyT.has(t.id) && t.seats.length >= n); if (t) pool = t.id; }
      if (!pool) {
        if (rnd() < Q.fullTake) { drinks('mua', n); this.note('take', n); p.day.away++; }
        else this.note('full', n);
        return;
      }
      drinks(kind, n); this.guest(n); p.day.away++;
      if (K.laptop && rnd() < this.outletShare) this.sacFee(n);
      if (kind === 'doc') this.bookSit(rnd);
      let hold = sitH;
      if (rnd() < this.moreP(kind)) {
        if (rnd() < this.awayMoreMul) { this.sell(this.pickMore(kind)); this.note('more'); }
        else this.note('moreMiss');
      } else if (this.twoAt) {                          // luật 2 tiếng: quán nhắc
        if (this.twoHours(kind, rnd) === 'buc') hold *= this.twoAt;
      } else if (this.nhacAuto && CS.has('c-phuc')) {   // ngồi lâu chưa gọi thêm: phục vụ đi nhắc
        if (rnd() < this.nhacOkP) { this.sell(this.pickMore(kind)); this.note('nhacOk'); hold *= Q.nhac.after + (1 - Q.nhac.after) * Q.nhac.stay; }
        else { this.note('nhacBuc'); hold *= Q.nhac.after; }
      }
      this.seatFee(hold, n);                            // tính tiền giờ: trả theo giờ sẽ ngồi
      awaySeats.push({ n, pool, until: now + hold });
    },
    // Phần chỗ ngồi một người (bàn đơn, ghế đọc) có ổ điện
    get outletShare() { const T = this.tables.filter(t => t.kind !== 'nhom'); return T.length ? T.filter(t => t.outlet).length / T.length : 0; },
    // Ước một tháng nếu để người làm bán cả tháng: { n lượt, gain lời trước lương, wages lương }. Ước nhanh theo chỗ ngồi, không chạy cảnh.
    get awayMonth() {
      const Q = D(), fx = this.fx, M = Q.menu, o = this.hours, HP = DTC.CONFIG.time, hps = (HP.dayTo - HP.dayFrom) / HP.secPerDay;
      const ids = Object.keys(Q.kinds).filter(k => this.kindShare(k) > 0), tot = ids.reduce((a, k) => a + this.kindShare(k), 0);
      const avg = (kind, food) => { const L = this.menuIds.filter(id => !!M[id].food === food); const w = L.map(id => food ? 1 : (M[id].like[kind] != null ? M[id].like[kind] : M[id].like.nhom) || 0), sw = w.reduce((a, b) => a + b, 0) || 1; return L.reduce((a, id, i) => a + w[i] * (M[id].price - M[id].cost), 0) / sw; };
      let gainPer = 0, sitPer = 0, nPer = 0, gacPer = 0, hopPer = 0;
      const R = this.ruleOpt('ngoi'), sac = this.ruleOpt('sac').fee || 0;
      const nhac = R.at ? R.ok : this.rule('ngoi') === 'tudo' && this.nhacAuto && DTC.CafeStaff && DTC.CafeStaff.get('c-phuc') ? this.nhacOkP : 0;
      const gacH = Math.max(Q.gac.minH, Math.ceil((Q.gac.sit[0] + Q.gac.sit[1]) / 2 * hps));
      for (const k of ids) {
        const K = Q.kinds[k], sh = this.kindShare(k) / tot, n = K.take ? 1 : (K.n[0] + K.n[1]) / 2;
        const mp = this.moreP(k), one = Q.moreFood * avg(k, true) + (1 - Q.moreFood) * avg(k, false);
        const more = K.take ? 0 : (mp * this.awayMoreMul + (1 - mp) * nhac) * one;
        if (K.needHop) { hopPer += sh; continue; }    // nhóm họp: tính riêng theo phòng họp
        const gp = fx.rooms ? (K.needGac ? 1 : K.gacP ? Math.min(1, K.gacP * fx.gacMul) : 0) : 0;
        const sitG = K.take ? 0 : (K.sit[0] + K.sit[1]) / 2 * this.sitMul * hps;
        const extra = K.take ? 0 : n * (1 - gp) * ((R.fee || 0) * Math.ceil(sitG) + (K.laptop ? sac * this.outletShare : 0));
        gainPer += sh * (n * avg(K.take ? 'mua' : k, false) + more + extra);
        gacPer += sh * gp;
        if (!K.take) { sitPer += sh * n * (1 - gp) * sitG; nPer += sh * n; }
      }
      const want = this.perDay * this.awayMul, cap = sitPer > 0 ? Math.floor(this.seatCount * this.awaySeatMul) * (o[1] - o[0]) / sitPer * 0.75 : want;
      const perDay = Math.min(want, cap), share = DTC.CafeStaff ? DTC.CafeStaff.crewShare : 1;
      const n = Math.round(perDay * HP.daysPerMonth * share);
      // Phòng nhóm tầng 2: lượt muốn thuê, mỗi phòng tối đa (giờ mở / giờ ngồi) lượt một ngày
      const roomH = Math.max(Q.gac.minH, Math.ceil(gacH * fx.roomSit)), hopH = Math.max(Q.gac.minH, Math.ceil(gacH * fx.hopSit));   // phòng nâng ghế: ngồi lâu hơn
      const gacN = Math.min(perDay * gacPer, fx.rooms * (o[1] - o[0]) / roomH) * HP.daysPerMonth * share;
      const hopN = fx.hop ? Math.min(perDay * hopPer, (o[1] - o[0]) / hopH) * HP.daysPerMonth * share : 0;   // nhóm họp: một phòng, mỗi nhóm ~7 người
      const hopGain = hopN * (hopH * fx.hopPrice + 7 * avg('hop', false));
      return { n, gain: Math.round((n * gainPer + gacN * roomH * fx.roomPrice + hopGain) * 0.9 / 10000) * 10000, wages: DTC.CafeStaff ? DTC.CafeStaff.monthlyWork : 0 };
    },
    // Giờ mở cửa: đóng theo luật Mở khuya (mùa thi thâu đêm thì tới 24h)
    get hours() {
      const o = D().open;
      if (!this.own) return o;
      const k = this.ruleOpt('khuya');
      return [o[0], k.thiClose && this.thiNow ? k.thiClose : k.close || o[1]];
    },
    // Dòng khách theo giờ (data flow + giờ khuya sau 22h)
    get flowList() { const Q = D(); return Q.flow.concat([[Q.flow[Q.flow.length - 1][1], 24, Q.late * this.seasonMul('late')]]); },
    open(h = DTC.Clock.hour) { const o = this.hours; return h >= o[0] && h < o[1] && !this.shut; },
    // Lượt khách mỗi giờ game lúc h. Người thuê dãy Làng ĐH cũng ra quán
    rate(h = DTC.Clock.hour) {
      const Q = D(), f = this.flowList.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      const part = DTC.Props.has(Q.prop) ? DTC.Props.of(Q.prop) : null, n = part ? Object.keys(part.tenants || {}).length : 0;
      const own = this.own ? this.seasonMul('rate') * (this.ruleOpt('ngoi').rate || 1) * this.modMul('rate') * (this.singing(h) ? D().tenant.art.rate : 1) : 1;
      return f[2] * (1 + Q.tenantMul * n) * (1 + this.fx.fame / 100) * this.hotMul('rate') * own;
    },
    // Trời nóng tháng 4–7: khách bớt / ngồi ngắn theo cấp Quạt, máy lạnh (key 'rate' | 'sit')
    get hot() { return !!DTC.state && D().hot.months.includes(DTC.Clock.month); },
    hotMul(key) { if (!this.own || !this.hot) return 1; const a = D().hot[key]; return a[Math.min(a.length - 1, this.fx.cool)]; },
    // ----- Bàn (giữ kệ: có ghế đọc sách; dẹp kệ: thêm 2 bàn đơn) + bàn rời ở các ô giữa quán. Ghi nhớ: cùng điều kiện thì trả cùng đồ vật -----
    get tables() {
      const k = this.shelf, plug = this.fx.plug, lay = this.slotOf, key = k + '|' + plug + '|' + JSON.stringify(lay);
      if (key === tablesKey) return tablesMemo;
      const Q = D(), out = [];
      for (const t of Q.tables) if (t.shelf ? k : t.noShelf ? !k : true) out.push(Object.assign({}, t, { outlet: !!t.outlet || (t.plug != null && plug >= t.plug) }));
      for (const pc of this.pieces) {
        const sl = Q.slots.find(x => x.id === lay[pc.id]), ty = Q.types[pc.type];
        if (!sl) continue;
        ty.tables.forEach(([dx, dy], i) => out.push({
          id: pc.id + (ty.tables.length > 1 ? 'abcd'[i] : ''), piece: pc.id, slot: sl.id, kind: ty.kind, shape: ty.shape, x: sl.x + dx, y: sl.y + dy,
          outlet: ty.plug != null && plug >= ty.plug,
          seats: ty.seats.map(([sx, sy, dir, l]) => [sx, sy, dir, l === 'U' ? (sl.row === 1 ? 'top' : 'mid') : (sl.row === 1 ? 'mid' : 'bot')]),
        }));
      }
      tablesKey = key; tablesMemo = out;
      return out;
    },
    get seatCount() { return this.tables.reduce((a, t) => a + t.seats.length, 0); },
    get outlets() { return this.tables.filter(t => t.outlet).length; },
    // Bàn rời đang có (theo cấp Thêm bàn) và ô của từng cái
    get pieces() { const n = this.fx.pieces; return D().pieces.filter(pc => (pc.from || 0) <= n); },
    get slotOf() {
      const Q = D(), saved = (DTC.state && S().layout) || {}, used = new Set(), out = {};
      const list = this.pieces;
      for (const pc of list) { const s = saved[pc.id]; if (s && !used.has(s) && Q.slots.some(x => x.id === s)) { out[pc.id] = s; used.add(s); } }
      for (const pc of list) if (!out[pc.id] && !used.has(pc.slot)) { out[pc.id] = pc.slot; used.add(pc.slot); }
      for (const pc of list) if (!out[pc.id]) { const f = Q.slots.find(x => !used.has(x.id)); if (f) { out[pc.id] = f.id; used.add(f.id); } }
      return out;
    },
    // Kéo bàn rời id qua ô slot (ô có bàn thì hai bàn đổi chỗ)
    move(id, slot) {
      const cur = this.slotOf, from = cur[id];
      if (!from || from === slot || !D().slots.some(x => x.id === slot)) return false;
      const other = Object.keys(cur).find(k => cur[k] === slot);
      const L = Object.assign({}, cur);
      L[id] = slot; if (other) L[other] = from;
      S().layout = L;
      DTC.emit('cafe:layout', { id, slot, other });
      return true;
    },
    resetLayout() { S().layout = null; DTC.emit('cafe:layout', {}); },
    item(id) { return D().menu[id]; },
    // Món đang bán được (món mới theo cấp Quầy pha chế)
    menuOn(id) { return (this.item(id).from || 0) <= this.fx.menu; },
    get menuIds() { return Object.keys(D().menu).filter(id => this.menuOn(id)); },
    // Tỉ lệ kiểu khách: đọc sách chỉ khi giữ kệ (thêm sách thì đông hơn), nhóm đồ án chỉ khi có phòng nhóm tầng 2, nhóm họp chỉ khi có phòng họp
    kindShare(k) {
      const K = D().kinds[k];
      let v = K.share;
      if (k === 'doc') v = this.shelf ? K.share * (this.fx.doc || 1) : 0;
      else if (K.needHop) v = this.fx.hop ? K.share * this.fx.hopPull : 0;
      else if (K.needGac) v = this.fx.rooms ? K.share * this.fx.gacMul : 0;
      if (!v || !this.own) return v;
      // Mùa (kinds) và luật sạc / mượn sách (kinds)
      for (const x of this.seasons) if (x.kinds && x.kinds[k]) v *= x.kinds[k];
      for (const r of ['sac', 'sach']) { const o = this.ruleOpt(r); if (o.kinds && o.kinds[k]) v *= o.kinds[k]; }
      if (k === 'doc' && S().coHoa) v *= D().sits.coHoa.doc;
      if ((k === 'nhom' || k === 'hoc') && this.singing()) v *= D().tenant.art[k];   // tối thứ Bảy có hát: nhóm kéo tới nghe, khách học bài ngại ồn        // cơm hộp cô Hoa: quán hơi có mùi, khách đọc sách ít hơn
      return v;
    },
    // Khách kiểu kind chọn món (food: gọi thêm đồ ăn)
    pickDrink(kind, rnd = Math.random) {
      const M = D().menu, ids = this.menuIds.filter(id => !M[id].food), pricey = this.own && this.seasons.some(x => x.pricey);
      const w = ids.map(id => ((M[id].like[kind] != null ? M[id].like[kind] : M[id].like.nhom) || 0) * (pricey ? M[id].price / 20000 : 1));   // mùa nhập học: chọn món đắt hơn
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    pickMore(kind, rnd = Math.random) {
      const M = D().menu;
      if (rnd() < D().moreFood) { const f = this.menuIds.filter(id => M[id].food); return f[Math.floor(rnd() * f.length)]; }
      return this.pickDrink(kind, rnd);
    },
    // Bán món id (n phần): tiền vô, vốn ra (gộp dòng trong ngày)
    sell(id, n = 1) {
      const p = S(), Q = D(), x = this.item(id), price = x.price * n, cost = x.cost * n;
      DTC.Economy.add(price, Q.short + ': bán nước, đồ ăn', 'quan', true, Q.prop);
      DTC.Economy.add(-cost, Q.short + ': vốn pha chế', 'quan', true, Q.prop);
      p.day.n += n; p.day.rev += price; p.day.cost += cost; p.total.n += n; p.total.rev += price;
      DTC.emit('cafe:sale', { price, item: id });
      return price;
    },
    guest(n) { const p = S(); p.day.guests += n; p.total.guests = (p.total.guests || 0) + n; },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; if (['full', 'wait', 'pin', 'on', 'nhacBuc', 'wifi'].includes(k)) DTC.emit('cafe:lost', { why: k }); },
    // Tiền thuê phòng tầng 2 (gộp dòng trong ngày), perH tiền mỗi giờ của phòng
    gacPay(hours, perH = this.fx.roomPrice) {
      const p = S(), Q = D(), price = Math.max(Q.gac.minH, Math.ceil(hours)) * perH;
      DTC.Economy.add(price, Q.short + ': thuê phòng trên lầu', 'quan', true, Q.prop);
      p.day.gac++; p.day.gacRev += price; p.day.rev += price; p.total.rev += price;
      p.total.gac = (p.total.gac || 0) + 1;
      DTC.emit('cafe:sale', { price, item: 'gac' });
      return price;
    },
    // Khách ước mỗi ngày (lượt) nếu mình đứng quán từ lúc mở tới lúc đóng
    get perDay() {
      const Q = D(), o = this.hours;
      return this.flowList.reduce((a, f) => { const lo = Math.max(f[0], o[0]), hi = Math.min(f[1], o[1]); return a + (hi > lo ? (hi - lo) * this.rate((lo + hi) / 2) : 0); }, 0);
    },
    update(dt) {
      const p = DTC.state && DTC.state.cafe;
      if (!p || !p.id) return;
      // Mình không đứng quán giờ mở cửa: Thu ngân + Pha chế đi làm thì người làm bán giùm (khách × awayMul), không thì khách gặp cửa cuốn
      if (!this.inside && this.open()) {
        const T = DTC.CONFIG.time, n = this.rate() * (T.dayTo - T.dayFrom) / T.secPerDay * dt;
        if (this.crewOk) { p.awayAcc = (p.awayAcc || 0) + n * this.awayMul; while (p.awayAcc >= 1) { p.awayAcc--; this.awaySell(); } }
        else p.day.shut = (p.day.shut || 0) + n;
      } else if (!this.open() && (awaySeats.length || awayRooms.length)) { awaySeats = []; awayRooms = []; }   // đóng cửa: ai cũng về
      if (this.inside && (awaySeats.length || awayRooms.length)) { awaySeats = []; awayRooms = []; }
    },

    // ----- Nâng cấp từng món (Bước 6B, data/cafe.js up) -----
    get ups() { const k = this.shelf; return D().up.filter(it => !it.shelf || k); },
    upItem(id) { return D().up.find(x => x.id === id); },
    lv(id) { return (DTC.state && DTC.state.cafe && DTC.state.cafe.up && DTC.state.cafe.up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    get upCount() { return this.ups.reduce((a, it) => a + this.lv(it.id), 0) + this.lauLv + this.roomUpCount; },
    get upMax() { return this.ups.reduce((a, it) => a + it.levels.length - 1, 0) + 1 + D().lau.rooms.filter(r => !r.free).length + D().lau.rooms.reduce((a, r) => a + this.roomUps(r).reduce((b, it) => b + it.levels.length - 1, 0), 0); },
    get spent() { return D().up.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0) + this.lauSpent + this.roomUpSpent; },
    // ----- Tầng 2 (data/cafe.js lau): state.cafe.lau { built, until (ngày xong), rooms [mã phòng đã mở] } -----
    get lau() { const p = DTC.state && DTC.state.cafe; return (p && p.lau) || { built: false, until: null, rooms: [] }; },
    get lauBuilt() { return this.own && this.lau.built; },
    get lauBuilding() { return this.own && !this.lau.built && this.lau.until != null; },
    get lauDaysLeft() { return this.lauBuilding ? Math.max(1, this.lau.until - dayNo()) : 0; },
    // Cấp tính vào hạng quán: xây tầng 2 là 1, mỗi phòng mở thêm 1
    get lauLv() { return this.lauBuilt ? 1 + this.lau.rooms.filter(id => !this.roomData(id).free).length : 0; },
    get lauSpent() { return this.lauBuilt || this.lauBuilding ? D().lau.price + this.lau.rooms.reduce((a, id) => a + (this.roomData(id).open || 0), 0) : 0; },
    roomData(id) { return D().lau.rooms.find(r => r.id === id); },
    // Phòng đang mở (theo thứ tự trong data)
    get rooms() { const L = this.lauBuilt ? this.lau.rooms : []; return D().lau.rooms.filter(r => L.includes(r.id)); },
    canBuildLau() {
      const L = D().lau;
      if (!this.own) return { ok: false, why: 'own' };
      if (this.lau.built) return { ok: false, why: 'built' };
      if (this.lau.until != null) return { ok: false, why: 'building' };
      if (this.rank < L.rank) return { ok: false, why: 'rank', rank: L.rank };
      if (DTC.state.money < L.price) return { ok: false, why: 'money' };
      return { ok: true };
    },
    buildLau() {
      if (!this.canBuildLau().ok) return false;
      const L = D().lau;
      DTC.Economy.add(-L.price, D().short + ': sửa lầu trên thành phòng học nhóm', 'quan', false, D().prop);
      S().lau.until = dayNo() + L.days;
      DTC.emit('cafe:lau', { stage: 'start', days: L.days });
      return true;
    },
    lauCheck() {
      const l = S().lau;
      if (!l || l.built || l.until == null || dayNo() < l.until) return;
      l.built = true; l.until = null;
      l.rooms = D().lau.rooms.filter(r => r.free).map(r => r.id);
      tablesKey = '';
      DTC.emit('cafe:lau', { stage: 'done' });
      DTC.emit('cafe:upgrade', { id: 'lau', lv: this.lauLv });
      this.rankCheck();
    },
    canOpenRoom(id) {
      const r = this.roomData(id);
      if (!r || !this.lauBuilt) return { ok: false, why: 'lau' };
      if (this.lau.rooms.includes(id)) return { ok: false, why: 'open' };
      if ((r.rank || 0) > this.rank) return { ok: false, why: 'rank', rank: r.rank };
      if (DTC.state.money < (r.open || 0)) return { ok: false, why: 'money' };
      return { ok: true, price: r.open || 0 };
    },
    openRoom(id) {
      const c = this.canOpenRoom(id);
      if (!c.ok) return false;
      const r = this.roomData(id);
      DTC.Economy.add(-c.price, D().short + ': mở ' + r.name.toLowerCase() + ' trên lầu', 'quan', false, D().prop);
      S().lau.rooms.push(id);
      DTC.emit('cafe:upgrade', { id: 'lau', lv: this.lauLv });
      this.rankCheck();
      return true;
    },
    // ----- Nâng cấp từng phòng tầng 2 (data/cafe.js lau.ups): state.cafe.lau.up { mã phòng: { món: cấp } } -----
    roomUps(r) { r = typeof r === 'string' ? this.roomData(r) : r; return D().lau.ups.filter(it => it.kinds.includes(r.kind)); },
    roomUpItem(id) { return D().lau.ups.find(it => it.id === id); },
    roomLv(rid, id) { const u = this.lau.up && this.lau.up[rid]; return (u && u[id]) || 0; },
    // Tác dụng gộp của phòng: { price, pull, sit, cool, monthly, chair }
    roomFx(r) {
      const out = { price: 0, pull: 0, sit: 1, cool: 0, monthly: 0, chair: 0 };
      for (const it of this.roomUps(r)) {
        const l = it.levels[this.roomLv(r.id, it.id)] || {}, f = l.fx || {};
        out.price += f.price || 0; out.pull += f.pull || 0; out.sit *= f.sit || 1; out.cool = Math.max(out.cool, f.cool || 0);
        out.monthly += l.monthly || 0;
        if (l.chair != null) out.chair = l.chair;
      }
      return out;
    },
    roomPrice(r) { return r.price + this.roomFx(r).price; },
    // Nhóm thích phòng này cỡ nào (1 = phòng mới mở). Tháng nóng: không máy lạnh thì ít nhóm chịu lên, có máy lạnh thì đắt khách hơn
    roomPull(r) { const f = this.roomFx(r); return (1 + f.pull) * (this.own && this.hot ? D().lau.hotPull[Math.min(2, f.cool)] : 1); },
    roomSit(r) { return this.roomFx(r).sit; },
    get roomUpCount() { return this.lauBuilt ? this.rooms.reduce((a, r) => a + this.roomUps(r).reduce((b, it) => b + this.roomLv(r.id, it.id), 0), 0) : 0; },
    get roomUpSpent() { return this.lauBuilt ? this.rooms.reduce((a, r) => a + this.roomUps(r).reduce((b, it) => b + it.levels.slice(1, this.roomLv(r.id, it.id) + 1).reduce((c, l) => c + (l.price || 0), 0), 0), 0) : 0; },
    // Lên cấp món it của phòng rid được không: { ok, why ('room' | 'max' | 'rank' | 'money'), next, rank }
    canRoomUp(rid, id) {
      const r = this.roomData(rid), it = this.roomUpItem(id);
      if (!r || !it || !it.kinds.includes(r.kind) || !this.lauBuilt || !this.lau.rooms.includes(rid)) return { ok: false, why: 'room' };
      const next = it.levels[this.roomLv(rid, id) + 1];
      if (!next) return { ok: false, why: 'max' };
      if ((next.rank || 0) > this.rank) return { ok: false, why: 'rank', next, rank: next.rank };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    roomUp(rid, id) {
      const c = this.canRoomUp(rid, id);
      if (!c.ok) return false;
      const r = this.roomData(rid), u = S().lau.up[rid] || (S().lau.up[rid] = {});
      DTC.Economy.add(-c.next.price, D().short + ': ' + r.name.toLowerCase() + ', ' + c.next.name.toLowerCase(), 'quan', false, D().prop);
      u[id] = (u[id] || 0) + 1;
      DTC.emit('cafe:upgrade', { id: 'room', room: rid, item: id, lv: u[id] });
      this.rankCheck();
      return true;
    },
    // Tác dụng gộp của mọi món ở cấp hiện tại (cộng: fame, patience, more · lấy lớn nhất: còn lại)
    get fx() {
      const out = { fame: 0, patience: 0, more: 0, pieces: 0, plug: 0, wifi: 5, cool: 0, menu: 0, doc: 1, rooms: 0, roomPrice: 0, gacMul: 0, roomSit: 1, hop: 0, hopPrice: 0, hopPull: 1, hopSit: 1 };
      if (!DTC.state || !DTC.state.cafe) return out;
      for (const it of D().up) {
        if (it.shelf && !this.shelf) continue;
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) {
          if (k === 'fame' || k === 'patience' || k === 'more') out[k] += v;
          else out[k] = Math.max(out[k], v);
        }
      }
      const nh = this.rooms.filter(r => r.kind === 'nhom');           // tầng 2: phòng nhóm (rooms, giá trung bình), phòng họp (hop)
      const avg = f => nh.reduce((a, r) => a + f(r), 0) / nh.length;
      if (nh.length) { out.rooms = nh.length; out.roomPrice = avg(r => this.roomPrice(r)); out.gacMul = D().lau.gacMul * avg(r => this.roomPull(r)); out.roomSit = avg(r => this.roomSit(r)); }
      const hp = this.rooms.find(r => r.kind === 'hop');
      if (hp) { out.hop = 1; out.hopPrice = this.roomPrice(hp); out.hopPull = this.roomPull(hp); out.hopSit = this.roomSit(hp); }
      if (S().relic === 'trung') out.fame += D().sits.sachQuy.fame;   // sách cổ ông Khải trưng ở quầy
      if ((S().art || []).some(a => a.kind === 'tranh')) out.fame += D().tenant.art.fame;   // tranh người thuê nghệ sĩ treo bán
      return out;
    },
    // Tiền tháng (wifi, điện máy lạnh, mở khuya) theo cấp đang có
    get monthly() {
      if (!this.own) return 0;
      const k = this.ruleOpt('khuya');
      return this.ups.reduce((a, it) => a + ((it.levels[this.lv(it.id)] || {}).monthly || 0), 0) + this.rooms.reduce((a, r) => a + this.roomFx(r).monthly, 0) + ((this.thiNow && k.thiMonthly) || k.monthly || 0);
    },
    // Lên cấp kế được không: { ok, why ('max' | 'need' | 'money'), next, need }
    canUp(id) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!next) return { ok: false, why: 'max' };
      if ((next.rank || 0) > this.rank) return { ok: false, why: 'rank', next, rank: next.rank };   // cần hạng quán
      if ((next.need || 0) > S().total.n) return { ok: false, why: 'need', next, need: next.need };
      if (DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    // ----- Hạng quán (data/cafe.js rank): 1–5 theo số cấp đã nâng và số món đã bán -----
    get rank() {
      if (!this.own) return 0;
      const R = D().rank, up = this.upCount, n = S().total.n;
      let r = 1;
      for (let i = 1; i < R.length; i++) if (up >= R[i].up && n >= R[i].n) r = i + 1; else break;
      return r;
    },
    rankInfo(r = this.rank) { return D().rank[r - 1] || null; },
    // Lên hạng thì báo 'cafe:rank' (state.cafe.rankSeen: hạng đã báo; ván cũ ghi lặng lẽ)
    rankCheck(quiet) {
      const p = DTC.state && DTC.state.cafe;
      if (!p || !p.id) return;
      const r = this.rank;
      if (p.rankSeen == null || quiet) { p.rankSeen = Math.max(p.rankSeen || 0, r); return; }
      if (r > p.rankSeen) { p.rankSeen = r; DTC.emit('cafe:rank', { rank: r, name: this.rankInfo(r).name }); }
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = D(), it = this.upItem(id);
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, Q.prop);
      S().up[id] = this.lv(id) + 1;
      tablesKey = '';
      DTC.emit('cafe:upgrade', { id, lv: this.lv(id) });
      this.rankCheck();
      return true;
    },
    monthEnd() {
      this.sellArt();
      const cost = this.monthly;
      if (!cost) return;
      DTC.Economy.add(-cost, D().short + ': tiền wifi, điện tháng này', 'quan', false, D().prop);
      DTC.emit('cafe:monthly', { cost });
    },

    // ----- Gắn với người thuê dãy Làng ĐH (Bước 6D3, data/cafe.js tenant) -----
    get ready() { return !!(DTC.state && DTC.state.cafe); },
    get here() { return !!DTC.Props && DTC.Props.ready && DTC.Props.cur === D().prop; },   // đang tính dãy Làng ĐH (đứng đó hoặc Props.run)
    get monSold() { const p = S(); return p.total.n - (p.monN0 || 0); },
    // Người thuê t ra quán học (mùa thi bớt buồn vì hàng xóm ồn): kiểu hợp, tháng này quán có bán
    studyHere(t) { const St = D().tenant.study; return this.own && this.here && !!t && St.types.includes(t.type) && this.monSold >= St.minN; },
    // Mùa nhập học: quán càng nâng cấp nhiều, người xem phòng dãy Làng ĐH càng đông
    get viewMul() {
      if (!this.own || !this.here || !this.seasons.some(x => x.id === 'nhapHoc')) return 1;
      return 1 + D().tenant.view * this.upCount / Math.max(1, this.upMax);
    },
    // Nghệ sĩ
    artOf(kind) { return this.ready ? (S().art || []).find(a => a.kind === kind) || null : null; },
    isSat(d = DTC.state.time.day) { return d % 7 === D().tenant.art.satDay; },
    get satDays() { const out = []; for (let d = 1; d <= DTC.CONFIG.time.daysPerMonth; d++) if (this.isSat(d)) out.push(d); return out; },
    singing(h = DTC.Clock.hour) { const A = D().tenant.art; return this.own && !!this.artOf('hat') && this.isSat() && h >= A.hours[0] && h < A.hours[1] && this.open(h); },
    artCheck() {
      if (!this.own || !this.here || DTC.Props.sim) return;
      const p = S(), A = D().tenant.art, s = DTC.state, m = s.time.m;
      if (p.artM === m || s.time.day < A.day || p.art.length >= 2 || DTC.Situations.waiting('qs-nghe-si')) return;
      const list = DTC.Tenants.list().filter(t => A.types.includes(t.type) && t.leavingAt == null && !t.evicted && !p.art.some(a => a.tid === t.id) && p.artAsked[t.id] == null);
      p.artM = m;
      if (!list.length || !U.chance(A.ask)) return;
      const t = U.pick(list);
      p.artAsked[t.id] = m; p.artAsk = t.id;
      DTC.Situations.schedule('qs-nghe-si', t.id, null, s.time.day + s.time.t + 0.05);
    },
    artOut(t) {
      if (!this.ready || !t || !this.here) return;
      const p = S(), a = p.art.find(x => x.tid === t.id);
      if (!a) return;
      p.art = p.art.filter(x => x !== a);
      DTC.emit('cafe:art', { kind: 'off', call: a.call, art: a.kind });
    },
    // Cuối tháng: tranh có khi bán được một bức, quán lấy hoa hồng, người vẽ vui
    sellArt() {
      const a = this.artOf('tranh'), A = D().tenant.art;
      if (!a || !U.chance(A.sell)) return;
      const price = Math.round(U.int(A.price[0], A.price[1]) / 100000) * 100000, cut = Math.round(price * A.cut / 10000) * 10000;
      a.sold++; a.got += cut;
      DTC.Economy.add(cut, D().short + ': hoa hồng tranh của ' + a.call, 'quan', true, D().prop);
      const t = DTC.Props.has(D().prop) ? DTC.Props.run(D().prop, () => DTC.Tenants.get(a.tid)) : null;
      if (t) t.happy = U.clamp(t.happy + A.sold, 0, 100);
      DTC.emit('cafe:art', { kind: 'ban', call: a.call, price, cut });
    },
    // Hài lòng: nghệ sĩ có chỗ treo tranh / hát · người thuê làm thêm ở quán (js/systems/happiness.js)
    parts(t) {
      if (!this.own || !this.here || !t) return [];
      const out = [], a = S().art.find(x => x.tid === t.id);
      if (a) out.push({ v: D().tenant.art.happy, why: a.kind === 'tranh' ? 'Treo tranh bán ở quán cà phê sách' : 'Hát tối thứ Bảy ở quán cà phê sách' });
      return out.concat(DTC.CafeStaff.parts(t));
    },

    // ----- Tình huống quán (Bước 6D2, data/cafe.js sits) -----
    get mods() { const p = DTC.state && DTC.state.cafe, d = dayNo(); return ((p && p.mods) || []).filter(x => (x.from == null || x.from <= d) && x.until >= d); },
    // Hiệu ứng tạm id trong days ngày (from: bắt đầu sau mấy ngày); o: { rate, sit, shut }
    mod(id, o, days, from) {
      const p = S(), d = dayNo();
      p.mods = (p.mods || []).filter(x => x.id !== id).concat(Object.assign({ id, name: D().sits.names[id] || id, from: from != null ? d + from : null, until: d + (from || 0) + days - 1 }, o));
      DTC.emit('cafe:mod', { id });
    },
    modMul(key) { return this.mods.reduce((a, x) => a * (x[key] != null ? x[key] : 1), 1); },
    get shut() { return this.own && this.mods.some(x => x.shut); },
    // Bán một mẻ n ly cho khách kiểu kind (tình huống), gộp một dòng sổ
    sellBatch(n, kind, label) {
      const p = S(), Q = D();
      let price = 0, cost = 0;
      for (let i = 0; i < n; i++) { const x = this.item(this.pickDrink(kind)); price += x.price; cost += x.cost; }
      if (!n) return 0;
      DTC.Economy.add(price, Q.short + ': ' + label + ' (' + n + ' ly)', 'quan', false, Q.prop);
      DTC.Economy.add(-cost, Q.short + ': vốn pha chế', 'quan', true, Q.prop);
      p.day.n += n; p.day.rev += price; p.day.cost += cost; p.total.n += n; p.total.rev += price;
      DTC.emit('cafe:sale', { price, item: 'batch' });
      return price;
    },
    pay(n, label) { DTC.Economy.add(-n, D().short + ': ' + label, 'quan', false, D().prop); },
    sitOk(sit) {
      const p = S();
      if (!this.own || DTC.state.time.m - (p.since || 0) < (sit.cafeMonths || 0)) return false;
      if (sit.shelf && !this.shelf) return false;
      if (sit.thi && !this.thiNow) return false;
      if (sit.noGen && p.gen) return false;
      if (sit.khaiOk && (!this.shelf || p.khaiGone)) return false;
      return true;
    },
    sitOwn(e, who, ctx) {
      const X = D().sits, k = e.cafe, p = S(), say = t => { if (ctx && t) ctx.result = t; }, m = U.moneyShort;
      if (k === 'motLyNhac') {
        if (Math.random() < X.motLy.nhacOk) { const g = this.sellBatch(X.motLy.nhacMore, 'nhom', 'nhóm ngồi lì gọi thêm'); say('Nhóm trưởng cười trừ: “Dạ, tụi em gọi thêm liền.” Bốn ly nữa, thu thêm ' + m(g) + '. Ngồi tiếp mà ai cũng vui vẻ.'); }
        else { this.mod('motLyBuc', { rate: X.motLy.buc }, X.motLy.bucDays); say('Nhóm dọn đồ về, tối đó đăng lên nhóm lớp: “Quán đuổi khách ôn thi.” Tuần này vắng hơn chút.'); }
      } else if (k === 'motLyGio') {
        this.earn(X.motLy.n * X.motLy.gioH * X.motLy.gioFee, 'tính tiền giờ nhóm ngồi lì', 'event');
        this.mod('motLyGio', { rate: X.motLy.gio }, X.motLy.gioDays);
      } else if (k === 'motLyKe') {
        this.mod('motLy', { rate: X.motLy.ke }, 1);
        this.mod('motLyQuen', { rate: X.motLy.quen }, X.motLy.quenDays, 1);
      } else if (k === 'cupMay') {
        this.pay(X.cupDien.gen, 'mua máy phát điện'); p.gen = true;
        this.mod('mayPhat', { rate: X.cupDien.genRate }, X.cupDien.genDays);
      } else if (k === 'cupNen') {
        this.mod('nen', { rate: X.cupDien.nen, sit: X.cupDien.nenSit }, 1);
      } else if (k === 'cupDong') {
        this.mod('cupDien', { shut: true }, 1);
      } else if (k === 'micFree' || k === 'micPhi') {
        const O = X.openMic, free = k === 'micFree';
        const g = this.sellBatch(free ? O.free : O.feeSell, 'nhom', 'đêm nhạc acoustic');
        if (!free) this.earn(O.fee, 'phí cho mượn quán làm đêm nhạc', 'event');
        this.mod('openMic', { rate: free ? O.freeRate : O.feeRate }, free ? O.freeDays : O.feeDays, 1);
        say(free ? 'Tối thứ Bảy quán chật kín, đàn hát tới 10 giờ, bán được ' + m(g) + ' nước. Clip đêm nhạc lan trên nhóm trường, hai tuần sau quán đông hơn.' : 'Câu lạc bộ trả ' + m(O.fee) + ' phí, đêm nhạc vẫn vui, bán thêm ' + m(g) + ' nước. Có bạn chê quán “tính toán”, mà ai đi rồi cũng nhớ quán.');
      } else if (k === 'laptopGiu') {
        const L = X.laptop;
        this.earn(L.tip, 'cô chủ laptop gửi tiền cảm ơn', 'event');
        this.mod('laptop', { rate: L.keep }, L.keepDays);
        say('Cậu kia bỏ đi. Sáng hôm sau cô chủ thật chạy tới, mở máy đúng mật khẩu, cảm ơn rối rít, gửi ' + m(L.tip) + ' “mời cả quán trà đá”. Cô viết bài khen quán trên nhóm lớp.');
      } else if (k === 'laptopDang') {
        this.mod('laptopNhom', { rate: X.laptop.post }, X.laptop.postDays);
      } else if (k === 'laptopDua') {
        const L = X.laptop;
        this.pay(L.wrong, 'đền nửa tiền laptop đưa nhầm người');
        this.mod('laptopSai', { rate: L.wrongRate }, L.wrongDays);
        say('Chiều hôm sau cô chủ thật tới hỏi laptop. Cậu kia mất dạng, camera không thấy rõ mặt. Quán đền nửa tiền máy ' + m(L.wrong) + ', chuyện lên nhóm trường: “Quán làm mất laptop của khách.”');
      } else if (k === 'toTinh') {
        this.pay(X.toTinh.cost, 'nến, bánh, nhạc giúp khách tỏ tình');
        this.mod('toTinh', { rate: X.toTinh.rate }, X.toTinh.days, 1);
      } else if (k === 'sachTrung') {
        p.relic = 'trung';
      } else if (k === 'sachBan') {
        p.relic = 'ban'; p.khaiGone = true;
        this.earn(X.sachQuy.price, 'bán cuốn sách cổ ông Khải tặng', 'event');
      } else if (k === 'tiktok') {
        const T = X.tiktok, hit = Math.random() < Math.min(0.9, T.base + T.perUp * this.upCount);
        if (hit) { p.viral = (p.viral || 0) + 1; this.mod('tiktok', { rate: T.rate }, T.days, 1); say('Clip lên xu hướng, vài trăm nghìn lượt xem. Ngày mai sinh viên các trường khác kéo tới chụp hình, cả tháng quán đông hẳn.'); }
        else { this.mod('tiktokNhe', { rate: T.soft }, T.softDays, 1); say('Clip được vài nghìn lượt xem, không nổi lắm, mà cũng có mấy bạn tới hỏi “quán trong clip phải không chị”.'); }
      } else if (k === 'thiBao' || k === 'thiChua') {
        const T = X.thiXong, bao = k === 'thiBao';
        const g = this.sellBatch(T.n * T.sell, 'nhom', 'tiệc lớp thi xong');
        if (bao) { this.earn(T.bao, 'lớp bao trọn quán làm tiệc', 'event'); this.mod('thiXongBao', { rate: 0.9 }, 3, 1); }
        else { this.mod('thiXongOn', { rate: T.on }, 1); this.mod('thiXong', { rate: T.rate }, T.rateDays, 1); }
        say(bao ? 'Cả lớp hát hò tới khuya, trả ' + m(T.bao) + ' tiền bao quán, uống hết ' + m(g) + ' nước. Mấy khách học bài tối đó tới thấy bảng “Quán bận”, qua quán khác ngồi mấy bữa.' : 'Tiệc ở khu nhóm, khu yên lặng vẫn chừa. Tối đó ồn, có khách học về sớm, mà lớp uống ' + m(g) + ' nước, đi kể khắp trường quán dễ thương.');
      } else if (k === 'coHoaCo') {
        p.coHoa = true;
      } else if (k === 'tranh' || k === 'hat' || k === 'ngheKhong') {   // Bước 6D3: người thuê nghệ sĩ
        p.artAsk = null;
        if (k === 'ngheKhong') { if (who) who.happy = U.clamp(who.happy - 2, 0, 100); }
        else if (who) {
          const has = kind => p.art.some(a => a.kind === kind), kind = !has(k) ? k : !has(k === 'tranh' ? 'hat' : 'tranh') ? (k === 'tranh' ? 'hat' : 'tranh') : null;
          if (!kind) { if (ctx) ctx.result = 'Quán đã có tranh treo, có người hát rồi. ' + who.call + ' cười: “Vậy em ghé nghe là được.”'; return true; }
          p.art.push({ tid: who.id, kind, call: who.call, look: JSON.parse(JSON.stringify(who.look)), from: DTC.state.time.m, sold: 0, got: 0 });
          who.happy = U.clamp(who.happy + D().tenant.art.happy, 0, 100);
          if (kind !== k && ctx) ctx.result = kind === 'hat' ? 'Tường quán đã treo tranh người khác. ' + who.call + ' đổi qua ôm đàn hát mỗi tối thứ Bảy.' : 'Tối thứ Bảy đã có người hát. ' + who.call + ' đổi qua treo tranh bán ở quán.';
          DTC.emit('cafe:art', { kind: 'on', call: who.call, art: kind });
        }
      } else return false;
      DTC.emit('cafe:sit', { k });
      return true;
    },

    // ----- Sang quán -----
    offerReady() {
      if (!DTC.state || !DTC.Chapters.has('day2')) return false;
      const p = S(), Q = D(), m = DTC.state.time.m;
      if (p.id || p.gone || !DTC.Props.has(Q.prop)) return false;
      if (p.seenSince[Q.prop] == null) p.seenSince[Q.prop] = m;
      return m - p.seenSince[Q.prop] >= Q.buy.afterMonths;
    },
    offerCheck() {
      if (!this.offerReady()) return;
      const p = S(), Q = D(), s = DTC.state;
      if (p.askedM === s.time.m || s.time.day < Q.buy.day || DTC.Props.cur !== Q.prop || DTC.Render.where !== 'day' || DTC.Situations.waiting('qs-ong-khai')) return;
      p.askedM = s.time.m;
      DTC.Situations.schedule('qs-ong-khai', null, null, s.time.day + s.time.t + 0.05);
    },
    // Bấm mặt tiền tiệm sách khi chưa có: đủ điều kiện thì ông Khải qua hỏi liền (trả ''), chưa thì trả câu giải thích (toast)
    frontTap() {
      const p = S(), Q = D(), s = DTC.state, m = s.time.m, gia = ' (Sang tiệm ' + U.moneyShort(Q.buy.price) + '.)';
      if (this.own) return null;
      if (p.gone) return 'Tiệm sách cũ giờ của người khác rồi: ông Khải đã sang cho cậu bán điện thoại.';
      if (!DTC.Chapters.has('day2') || !DTC.Props.has(Q.prop)) return 'Tiệm sách cũ của ông Khải. Có dãy trọ ở khu này thì ông mới tính chuyện sang tiệm.';
      if (DTC.Situations.waiting('qs-ong-khai')) return 'Ông Khải đang qua nói chuyện sang tiệm với mình đó.';
      if (!this.offerReady()) {
        const at = p.seenSince[Q.prop] + Q.buy.afterMonths, n = at - m;
        return 'Ông Khải: “Con mới về, ở cho quen xóm đã. ' + (n <= 1 ? 'Tháng sau' : n + ' tháng nữa') + ', từ ngày ' + Q.buy.day + ' con có mặt ở Làng Đại Học thì ông qua nói chuyện sang tiệm làm cà phê sách.”' + gia;
      }
      if (s.time.day < Q.buy.day) return 'Ông Khải: “Ngày ' + Q.buy.day + ' ông dọn sách xong, con có mặt ở đây thì ông qua nói chuyện.”' + gia;
      if (DTC.Render.where !== 'day') return null;
      p.askedM = m;
      DTC.Situations.schedule('qs-ong-khai', null, null, s.time.day + s.time.t + 0.05);
      return '';
    },
    buy(shelf) {
      const p = S(), Q = D();
      if (p.id || DTC.state.money < Q.buy.price) return false;
      DTC.Economy.add(-Q.buy.price, 'Sang tiệm sách ông Khải làm cà phê sách', 'quan', false, Q.prop);
      Object.assign(p, { id: 'sach', shelf: !!shelf, since: DTC.state.time.m, khaiGone: !shelf, rankSeen: 1 });
      tablesKey = '';
      DTC.emit('cafe:buy', { shelf: !!shelf });
      return true;
    },
    sitEffect(e, who, ctx) {
      if (!e.cafe) return false;
      if (this.own && this.sitOwn(e, who, ctx)) return true;   // Bước 6D2
      if (this.own && DTC.CafeStaff.sitEffect(e, who, ctx)) return true;   // Bước 6D3: sinh viên làm thêm, em Bảo
      const p = S(), Q = D();
      if (e.cafe === 'giu' || e.cafe === 'dep') {
        if (!this.buy(e.cafe === 'giu')) {
          if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }   // bấm tiệm hỏi lại trong tháng: không tính thêm lần
          if (ctx) ctx.result = 'Ông Khải đẩy gọng kính: “Chưa xoay đủ hả con? Không sao, ông chờ thêm một tháng.” (Cần ' + U.moneyShort(Q.buy.price) + '.)';
        }
      } else if (e.cafe === 'cho') {
        if (p.choM !== DTC.state.time.m) { p.asks++; p.choM = DTC.state.time.m; }
        if (p.asks > Q.buy.maxAsk) {
          p.gone = true;
          if (ctx) ctx.result = 'Ông Khải gật đầu chậm rãi: “Thôi, ông sang cho cậu bán điện thoại bên kia. Sách thì ông bán ve chai.” Tiệm sách giờ của người khác.';
        }
      }
      return true;
    },

    // ----- Mỗi ngày -----
    dayStart() {
      if (!DTC.state || !DTC.state.cafe) return;
      const p = S();
      if (p.id && (p.day.n || p.day.full || p.day.wait || p.day.shut >= 1)) DTC.emit('cafe:day', { day: Object.assign({}, p.day) });
      const hop = p.id && p.coHoa ? Math.round(p.day.guests * D().sits.coHoa.share) : 0;   // cơm hộp cô Hoa bán hôm qua: chia phần
      if (p.mods) p.mods = p.mods.filter(x => x.until >= dayNo());
      p.day = blankDay();
      if (p.id) this.lauCheck();
      this.rankCheck();
      if (hop) { this.earn(hop * D().sits.coHoa.gain, 'chia tiền cơm hộp cô Hoa (' + hop + ' hộp)', 'coHoa'); }
      this.offerCheck();
    },
    text(f) {
      if (f === 'gia') return U.moneyShort(D().buy.price);
      if (f === 'tranhCat') return Math.round(D().tenant.art.cut * 100) + '%';
      if (['viec', 'tien', 'baoTien'].includes(f)) return DTC.CafeStaff.text(f);
      const X = D().sits, m = U.moneyShort;
      return { motLyGio: () => m(X.motLy.n * X.motLy.gioH * X.motLy.gioFee), mayPhat: () => m(X.cupDien.gen), micPhi: () => m(X.openMic.fee), toTinh: () => m(X.toTinh.cost),
        sachGia: () => m(X.sachQuy.price), thiXongN: () => X.thiXong.n, thiXongBao: () => m(X.thiXong.bao) }[f]?.() ?? '';
    },
  });
})();
