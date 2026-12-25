// Quán ốc đêm chú Hai trước Trọ Xanh (KICH-BAN-QUAN-OC.md). Dữ liệu: data/oc.js. Cảnh vỉa hè: js/gfx/oc-scene.js (place 'oc'). Giao diện: js/ui/oc-panel.js.
//   Mở đầu: đã sang lại Trọ Xanh, tiễn chú Hai (tx-tien-chu-hai, 'branch:farewell') được offer.afterMonths tháng → ngày offer.callDay chú gọi ('oc:call'),
//   offer.comeDays ngày sau mình đứng trong hẻm 47 / Trọ Xanh thì chú tới hỏi (oc-chu-hai-ve): hùn (chia đôi lời, chú không lấy lương; tiễn chú có quà / đãi cơm
//   thì phần hùn rẻ hơn: flags.haiTien) · cho thuê chỗ (chú trả rent mỗi tháng, tự mở tới rentClose) · để con tính (tháng sau hỏi lại).
//   Mở từ 17h tới giờ đóng cửa (hùn: mình chọn closes; cho thuê: chú tự quyết). Giờ đóng → người thuê hai dãy cuối tháng (parts), uy tín khu phố (24h);
//   mở 24h liền chuBay.warnAt tháng thì chú Bảy nhắc, liền shutAt tháng thì quán nghỉ shutDays đêm.
//   Mình đứng trong cảnh: oc-scene.js bán (khách thật, mình bưng, tính tiền, dọn). Không đứng: chú bán một mình theo kỳ vọng × away.mul (update).
//   Tiền (hùn): mỗi bàn tính tiền thì tiền bán + vốn vào sổ 'quan' (prop 'tx'); cuối tháng trả chú Hai nửa phần lời tháng đó (bán − vốn).
//   Tiếng quán state.oc.rep 0–100: phục vụ nhanh lên, chậm / dơ xuống → khách nhiều ít.
//   Bước 1B: nâng cấp từng món (data/oc.js up, state.oc.up { món: cấp }, Oc.fx / canUp / upgrade, mình trả hết; cho thuê thì chú tự nâng mỗi chuThue.every tháng),
//   hạng quán (rank, Oc.rank / rankCheck, state.oc.rankSeen), món mở theo cấp (menu.from), bia theo số người (fx.drink), đêm mưa (Weather.raining × Bạt fx.rain),
//   tháng nóng (Thùng đá fx.hot), xe đẩy đầu hẻm 17h – cart.back (fx.cart), tiền điện tháng (monthly, trừ vào lời trước khi chia), khói bếp → người thuê Trọ Xanh.
// state.oc = { mode null | 'hun' | 'thue', since, paid, close, farewellM, called, callM, comeAt, askM, asks, rep, shutUntil (ngày liên tục), c24,
//              day { groups, n, rev, cost, lost, help, away }, mon { days, groups, n, rev, cost }, total { groups, n, rev }, last (tháng trước: { net, share, rent }) }
// Thao tác tình huống: { oc: 'hun' | 'thue' | 'cho' }. Chữ: {oc:hun} (tiền hùn) {oc:hunNho} (câu chú nhớ lúc tiễn) {oc:gio}
// Sự kiện: oc:call { text } · oc:start { mode } · oc:sale { rev } · oc:day · oc:close { h } · oc:month { net, share, rent, days, elec } · oc:chuBay { kind 'warn' | 'shut' } · oc:rep
//          oc:upgrade { id, lv, by ('me' | 'chu') } · oc:rank { rank, name } · oc:chuNghi { why 'ask' | 'me', bep, day } · oc:tired { v }
//   Bước 3: người làm (js/systems/oc-staff.js, lương trả trong monthEnd trước khi chia lời), vắng chủ có người phụ (awayRate),
//   chú Hai mệt state.oc.tired 0–100 (data/oc.js chuMet; dayStart tính theo tối qua; chuOff = ngày chú nghỉ, không có phụ bếp thì quán đóng: chuClosed),
//   mệt trung bình mỗi tháng state.oc.tiredHist (tối đa 6 tháng) cho tình huống chú về quê.
//   Bước 4: luật quán state.oc.rules { lan 'gon' | 'ra', so 'khong' | 'thue' | 'ai', nhac 'tat' | 'bolero' | 'karaoke' } (Oc.rule / ruleOk / setRule, chỉ khi hùn):
//     lấn hẻm thêm bàn dưới lòng hẻm (roadTables), ghi sổ state.oc.tab { 'prop:id': tiền } + tabOut (khách ngoài), cuối tháng thu (settleTabs) trước khi chia lời,
//     nhạc đổi tác dụng Loa (fx) + người thuê / uy tín; nối tạp hoá (shopBoost, bán sỉ mon.si → tiệm), anh Sơn (state.oc.son, oc-anh-son),
//     tìm khách (typeMul trong viewing.js), quán nghỉ lâu thì người thuê nhắc (closedRun, 'oc:nhac').
//     Sự kiện: oc:rule { k, v } · oc:tab { rev, who } · oc:settle { paid, bad, out } · oc:nhac { call, line } · oc:son { v }
//   Bước 5: 12 tình huống 'oc-…' (data/situations.js `oc: khoá`, số data/oc.js sits): sitOk (bốc được không) / still (lúc xảy ra: chọn người dính chuyện
//     state.oc.sitWho { khoá: [{ prop, id }] }) / sitOwn (hệ quả) / weight / faceLook. Hiệu ứng tạm state.oc.mods [{ id, from, until, rate, cap, price, sit,
//     closeMax, closeMin, shut, noKara, tv, nen, xe }] (mod / mods / modMul / modOn). Dấu: karaOk (karaoke mở nhờ loa kẹo kéo), quen { 'prop:id': true }
//     (người lớn tuổi thành khách quen: hết bị trừ vui vì giờ đóng / karaoke), veSo { from, khen, lon } (nuôi cơm bé vé số), conGai null | 'cho' | 'o' | 've' | 'dong',
//     chuGone (chú về quê: phụ bếp đứng thay luôn, hết chia lời, khách × goneRate), ended 'dong' (đóng quán: chú treo chảo trước Trọ Xanh, không hỏi mở lại).
//     Sự kiện: oc:mod { id } · oc:sit { k } · oc:hoa { a, b } · oc:toTinh { ok } · oc:nen · oc:veSo { kind 'khen' } · oc:conGai { v } · oc:end
(function () {
  const U = DTC.util;
  const D = () => DTC.data.oc;
  const S = () => DTC.state.oc;
  const blankDay = () => ({ groups: 0, n: 0, rev: 0, cost: 0, lost: 0, help: 0, away: 0, sea: 0, het: 0, outAt: null, dead: 0, bought: 0, openH: 0, inH: 0, si: 0, cross: 0 });   // cross (Bước 6): lượt bàn người hai dãy ngồi chung
  const blankRules = () => { const R = D().rules, o = {}; for (const k of Object.keys(R)) o[k] = R[k].start; return o; };
  const blankMon = () => ({ days: 0, groups: 0, n: 0, rev: 0, cost: 0, lan: 0, kara: 0, bolero: 0, si: 0, tabN: 0, tabBad: 0 });
  const dayNo = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const BASE_HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };   // ngoài cảnh quán: giờ game mỗi giây (module này nhận dt game)
  let awayAcc = 0, openedToday = false;
  const tk = (prop, id) => prop + ':' + id;                       // người thuê hai dãy: 'hem47:tuan', 'tx:vtx3'
  const pk = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  DTC.module('Oc', {
    newGame(s) {
      s.oc = { mode: null, since: null, paid: 0, close: 22, farewellM: null, called: false, callM: null, comeAt: null, askM: null, asks: 0,
        rep: D().rep.start, shutUntil: null, c24: 0, day: blankDay(), mon: blankMon(), total: { groups: 0, n: 0, rev: 0 }, last: null, hinted: false, up: {}, rankSeen: null,
        layout: null, rels: {}, pairM: {}, vui: {}, buddy: {},
        menu: null, buy: D().stock.start, lots: [], guM: {}, prev: null,
        tired: D().chuMet.start, chuOff: null, tiredSum: 0, tiredN: 0, tiredHist: [],
        rules: blankRules(), tab: {}, tabOut: 0, tabUsed: {}, son: null, sonAskM: null, closedRun: 0, reminded: false, lanRun: 0,
        mods: [], sitWho: {}, karaOk: false, quen: {}, veSo: null, conGai: null, conGaiM: null, chuGone: false, ended: null };
      awayAcc = 0; openedToday = false;
    },
    afterLoad(s) {
      if (!s.oc) this.newGame(s);
      const p = s.oc;
      if (!p.day) p.day = blankDay();
      if (!p.mon) p.mon = blankMon();
      if (!p.total) p.total = { groups: 0, n: 0, rev: 0 };
      if (p.rep == null) p.rep = D().rep.start;
      if (!p.up) p.up = {};
      for (const k of ['rels', 'pairM', 'vui', 'buddy']) if (!p[k]) p[k] = {};
      if (p.layout === undefined) p.layout = null;
      // Bước 2: ván cũ chưa có thực đơn / thau ốc: chú tự chọn món, mức nhập Vừa, thau đầy sẵn
      if (p.menu === undefined) p.menu = null;
      if (!p.buy) p.buy = D().stock.start;
      if (!p.guM) p.guM = {};
      if (p.prev === undefined) p.prev = null;
      if (!p.lots) { p.lots = []; if (p.mode === 'hun') this.restock(true); }
      for (const k of ['sea', 'het', 'dead', 'bought']) if (p.day[k] == null) p.day[k] = 0;
      if (p.day.outAt === undefined) p.day.outAt = null;
      // Bước 3: chú Hai mệt
      if (p.tired == null) { p.tired = D().chuMet.start; p.chuOff = null; p.tiredSum = 0; p.tiredN = 0; p.tiredHist = []; }
      for (const k of ['openH', 'inH']) if (p.day[k] == null) p.day[k] = 0;
      if (p.rankSeen == null && p.mode) this.rankCheck(true);
      // Bước 4: luật quán, sổ ghi nợ, anh Sơn
      if (!p.rules) p.rules = blankRules();
      if (!p.tab) { p.tab = {}; p.tabOut = 0; p.tabUsed = {}; }
      if (p.son === undefined) { p.son = null; p.sonAskM = null; }
      if (p.closedRun == null) { p.closedRun = 0; p.reminded = false; p.lanRun = 0; }
      for (const [k, v] of Object.entries(blankMon())) if (p.mon[k] == null) p.mon[k] = v;
      if (p.day.si == null) p.day.si = 0;
      // Bước 5: tình huống quán
      if (!p.mods) { p.mods = []; p.sitWho = {}; p.karaOk = false; p.quen = {}; p.veSo = null; p.conGai = null; p.conGaiM = null; p.chuGone = false; p.ended = null; }
      // Ván cũ đã tiễn chú Hai trước khi có quán ốc: coi như tiễn từ đủ lâu, tháng này chú gọi
      const b = s.branch;
      if (p.farewellM == null && b && b.tien && b.tien.done) p.farewellM = s.time.m - D().offer.afterMonths;
      awayAcc = 0; openedToday = false;
    },
    init() {
      DTC.on('branch:farewell', () => { if (this.ready) S().farewellM = DTC.state.time.m; });
      DTC.on('day:start', () => this.dayStart());
      DTC.on('prop:change', () => this.offerCheck());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('month:start', () => this.monthStart());
      // Người thuê dọn đi: bỏ quan hệ quán ốc, ai hay ăn chung, vui của họ
      DTC.on('tenant:out', ({ tenant }) => {
        if (!this.ready || !tenant) return;
        const me = tk(DTC.Props.cur, tenant.id), p = S();
        for (const k of Object.keys(p.rels)) if (k.split('|').includes(me)) delete p.rels[k];
        for (const k of Object.keys(p.pairM)) if (k.split('|').includes(me)) delete p.pairM[k];
        delete p.vui[me]; delete p.buddy[me];
        for (const b of Object.values(p.buddy)) delete b[me];
        this.tabLeave(me, tenant);
        delete p.quen[me];
      });
      DTC.on('day:start', () => { this.sonCheck(); this.storyCheck(); });
      DTC.on('prop:change', () => { this.sonCheck(); this.storyCheck(); });
    },

    get data() { return D(); },
    get ready() { return !!(DTC.state && DTC.state.oc); },
    get st() { return S(); },
    get own() { return this.ready && !!S().mode; },
    get hun() { return this.own && S().mode === 'hun'; },
    get thue() { return this.own && S().mode === 'thue'; },
    get inside() { return this.own && DTC.Render.where === 'oc'; },
    // Giờ đóng cửa đang dùng: hùn thì mình chọn, cho thuê thì chú tự quyết
    get closeHour() {
      if (this.thue) return D().rentClose;
      let h = S().close;
      const mx = this.modMin('closeMax'), mn = this.modMax('closeMin');      // Bước 5: đóng sớm cho bác ngủ / đêm bóng đá tới khuya
      if (mx != null) h = Math.min(h, mx);
      if (mn != null) h = Math.max(h, mn);
      return h;
    },
    get hours() { return [D().open, this.closeHour]; },
    get shut() { return this.ready && S().shutUntil != null && dayNo() <= S().shutUntil; },
    // Chú Hai nghỉ tối nay (hùn) · không có phụ bếp tới thì quán đóng · quán nghỉ hôm nay (chú Bảy bắt nghỉ hoặc chú nghỉ không ai đứng bếp)
    get chuOff() { return this.hun && (!!S().chuGone || S().chuOff === dayNo()); },   // Bước 5: chú về quê thì như chú nghỉ mãi
    get chuGone() { return this.hun && !!S().chuGone; },
    get chuClosed() { return this.chuOff && !(DTC.OcStaff && DTC.OcStaff.present('o-bep')); },
    get closedToday() { return this.shut || this.chuClosed || this.modShut; },
    open(h = DTC.Clock.hour) { return this.own && h >= D().open && h < this.closeHour && !this.closedToday; },
    // Giờ chú bày bàn ghế ra (sớm nửa tiếng) tới lúc dọn xong (trễ nửa tiếng): để vẽ ngoài hẻm
    // Bán dãy (KICH-BAN-BAN-DAY.md Bước 2): mình bán Trọ Xanh mà quán đang bán thì chú Hai ở lại bán cho chủ mới (state.oc.other = tháng bán).
    //   Quán vẫn bày ngoài hẻm, mình hết phần, bấm vào chỉ hỏi thăm. Mua lại Trọ Xanh thì again(): chú hỏi hùn lại từ đầu (oc-chu-hai-lai).
    get other() { return this.ready && !this.own && S().other != null && !S().ended; },
    otherSetup(h = DTC.Clock.hour) { return this.other && h >= D().open - 0.5 && h < 22.4; },
    again() {
      const p = S(), m = DTC.state.time.m;
      p.other = null;
      if (p.ended) return;
      Object.assign(p, { again: true, called: true, callM: m - 1, farewellM: m - D().offer.afterMonths, askM: null });
    },
    setup(h = DTC.Clock.hour) { return this.own && !this.closedToday && h >= D().open - 0.5 && h < Math.min(24, this.closeHour + 0.4); },
    setClose(h) {
      if (!this.hun || !D().closes.includes(h) || S().close === h) return false;
      S().close = h;
      DTC.emit('oc:close', { h });
      return true;
    },
    // Tiếng quán → khách
    get rep() { return this.ready ? S().rep : D().rep.start; },
    get repMul() { const R = D().rep; return R.rateLo + (R.rateHi - R.rateLo) * this.rep / 100; },
    repShift(v) { if (!this.own || !v) return; const p = S(); p.rep = U.clamp(p.rep + v, 0, 100); DTC.emit('oc:rep', { rep: p.rep }); },
    // Lượt khách mỗi giờ game lúc h
    rate(h = DTC.Clock.hour) {
      const f = D().flow.find(x => h >= x[0] && h < x[1]);
      if (!f || !this.open(h)) return 0;
      return f[2] * this.repMul * this.mulAll * this.rainMul * this.cartMul(h) * this.drawMul(h) * this.seasonMul('rate') * this.ruleMul * this.modMul('rate') * (this.chuGone ? D().sits.conGai.goneRate : 1);
    },
    // Nhân chung: đèn, bể, ... (fame %), hạng quán, tháng nóng có tủ bia
    get mulAll() { const fx = this.fx; return (1 + fx.fame / 100) * this.rankInfo().mul * (this.hotMonth && fx.hot ? fx.hot : 1); },
    get hotMonth() { return D().hot.includes(DTC.Clock.month); },
    get raining() { return !!DTC.Weather && DTC.Weather.raining; },
    get rainMul() { if (!this.raining) return 1; const k = D().rain.keep; return k + (1 - k) * Math.min(1, this.fx.rain); },
    // Xe đẩy đầu hẻm: từ lúc mở tới cart.back khách × (1 + fx.cart)
    cartOut(h = DTC.Clock.hour) { return this.fx.cart > 0 && this.open(h) && h < D().cart.back; },
    cartMul(h) { return this.cartOut(h) ? 1 + this.fx.cart : 1; },
    // Mình không đứng quán: hùn thì chú bán × away.mul; một mình chú không kham quá away.cap lượt mỗi giờ (cho thuê cũng vậy)
    // Vắng chủ: chú bán một mình × away.mul; chạy bàn / dọn rửa cộng thêm (theo sức người làm), mỗi người cũng nâng trần khách chú kham nổi.
    //   Không có người dọn: vỏ ốc đọng, khách giảm dần trong tối (× 1 − litter × phần tối đã qua). Chú nghỉ: phụ bếp đứng thay × bepMul.
    //   Chú mệt nấu chậm: trần chia chuCookMul. Cho thuê: chú tự lo, không tính.
    awayRate(h = DTC.Clock.hour) {
      const A = D().away;
      if (!this.hun) return Math.min(A.cap, this.rate(h));
      const W = D().staff.away, St = DTC.OcStaff, e = id => (St ? Math.min(1, St.eff(id)) : 0);
      let mul = A.mul + W.ban * e('o-ban') + W.don * e('o-don');
      let cap = A.cap + W.cap.ban * e('o-ban') + W.cap.don * e('o-don') + W.cap.bep * e('o-bep') + W.cap.nuong * e('o-nuong');
      if (!e('o-don')) mul *= 1 - W.litter * clamp((h - D().open) / Math.max(1, this.closeHour - D().open), 0, 1);
      if (this.chuOff) mul *= W.bepMul * e('o-bep');
      const rd = this.roadCount, LN = D().lan;                 // Bước 4: bàn dưới lòng hẻm: khách ngồi được nhiều hơn, chú kham thêm
      if (rd) { mul *= 1 + LN.away * rd; cap += LN.cap * rd; }
      cap = cap / this.chuCookMul * this.modMul('cap');
      return Math.min(cap, this.rate(h) * mul);
    },
    // ----- Chú Hai mệt (Bước 3, data/oc.js chuMet) -----
    get tired() { return this.ready && this.hun ? S().tired : 0; },
    // Chú nấu chậm khi mệt từ slow: × (1 + slowMax) lúc 100
    get chuCookMul() { const C = D().chuMet, t = this.tired; return t > C.slow ? 1 + C.slowMax * (t - C.slow) / (100 - C.slow) : 1; },
    get tiredLevel() { const t = this.tired, C = D().chuMet; return t >= C.ask ? 'met' : t >= C.slow ? 'duoi' : t >= 35 ? 'thuong' : 'khoe'; },
    // Mệt trung bình mấy tháng gần đây (tháng này tính tới hôm nay)
    get tiredAvg() { const p = S(), L = (p.tiredHist || []).slice(-3); const all = p.tiredN ? L.concat([p.tiredSum / p.tiredN]) : L; return all.length ? all.reduce((a, b) => a + b, 0) / all.length : p.tired; },
    // Cho chú nghỉ: trước giờ dọn hàng thì tối nay, đang bán rồi thì tối mai. Trả ngày chú nghỉ.
    restChu() {
      if (!this.hun || this.chuGone) return null;
      const p = S(), d = DTC.Clock.hour < D().open - 0.5 ? dayNo() : dayNo() + 1;
      if (p.chuOff === d) return d;
      p.chuOff = d;
      DTC.emit('oc:chuNghi', { why: 'me', bep: !!(DTC.OcStaff && DTC.OcStaff.present('o-bep')), day: d - dayNo() });
      if (d === dayNo() && this.chuClosed && DTC.OcStaff) DTC.OcStaff.closeToday();
      return d;
    },
    // Mỗi sáng: mệt theo tối qua (y = p.day tối qua, gọi trước khi xoá)
    tiredDay(y) {
      const p = S(), C = D().chuMet, St = DTC.OcStaff;
      if (!this.hun || p.chuGone) return;
      const wasOff = p.chuOff === dayNo() - 1;
      let d;
      if (wasOff || !y.openH) d = C.off;
      else {
        d = C.close[y.close || this.closeHour] || 0;
        if (y.groups > C.busyAt) {
          const share = id => { const x = St && St.get(id); return x && x.wasOn ? Math.min(1, St.eff(id) || DTC.Hire.eff(x.tier)) : 0; };
          const me = Math.min(1, (y.inH || 0) / Math.max(0.5, y.openH));
          const help = Math.min(1, C.help.me * me + C.help.ban * share('o-ban') + C.help.don * share('o-don') + C.help.bep * share('o-bep'));
          d += C.busy * Math.min(1, (y.groups - C.busyAt) / C.busyAt) * (1 - help);
        }
      }
      p.tired = clamp(Math.round((p.tired + d) * 10) / 10, 0, 100);
      p.tiredSum += p.tired; p.tiredN++;
      DTC.emit('oc:tired', { v: p.tired });
      if (p.chuOff !== dayNo() && !this.shut && p.tired >= C.ask && Math.random() < C.askP) {
        p.chuOff = dayNo();
        DTC.emit('oc:chuNghi', { why: 'ask', bep: !!(St && St.present('o-bep')), day: 0 });
      }
    },
    // Lượt khách ước mỗi tối (trời khô) nếu đứng quán từ lúc mở tới lúc đóng
    get perNight() {
      const C = D().cart.back, cart = this.fx.cart;
      return D().flow.reduce((a, f) => a + Math.max(0, Math.min(f[1], this.closeHour) - f[0]) * f[2] * (cart && f[1] <= C ? 1 + cart : 1), 0) * this.repMul * this.mulAll;
    },
    pickKind(h = DTC.Clock.hour, rnd = Math.random) {
      const K = D().kinds, late = h >= 22, ids = Object.keys(K), w = ids.map(k => late ? D().lateShare[k] : K[k].share);
      let r = rnd() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
      return ids[0];
    },
    size(kind, rnd = Math.random) { const n = D().kinds[kind].n; return n[0] + Math.floor(rnd() * (n[1] - n[0] + 1)); },
    item(id) { return D().menu[id]; },
    // Món đang bán: có sẵn hoặc đã nâng đủ cấp (from [món nâng, cấp])
    menuOn(id) { const x = D().menu[id], f = x && x.from; return !!x && (!f || this.lv(f[0]) >= f[1]); },
    // Món đã mở (nâng đủ cấp) · món đang có trên thực đơn (Bước 2: tối đa fx.menu món, state.oc.menu null = chú Hai tự chọn)
    get unlocked() { return Object.keys(D().menu).filter(id => this.menuOn(id)); },
    get menuSlots() { return this.fx.menu; },
    get menuAuto() { return !this.ready || S().menu == null; },
    // Chú tự chọn: món kéo khách nhiều trước, rồi món đắt
    autoMenu() { const M = D().menu; return this.unlocked.slice().sort((a, b) => (M[b].draw - M[a].draw) || (M[b].price - M[a].price)).slice(0, this.menuSlots); },
    get menuIds() {
      if (this.menuAuto) return this.autoMenu();
      return S().menu.filter(id => this.menuOn(id)).slice(0, this.menuSlots);
    },
    onMenu(id) { return this.menuIds.includes(id); },
    // Bấm món trong bảng: bật / tắt. Tắt hết không được (ít nhất 1 món). Trả false nếu không đổi được ('full' hết chỗ)
    toggleMenu(id) {
      if (!this.hun || !this.menuOn(id)) return false;
      const cur = this.menuIds.slice(), i = cur.indexOf(id);
      if (i >= 0) { if (cur.length <= 1) return false; cur.splice(i, 1); }
      else { if (cur.length >= this.menuSlots) return 'full'; cur.push(id); }
      S().menu = cur;
      DTC.emit('oc:menu', { ids: cur });
      return true;
    },
    setMenuAuto() { if (!this.hun) return false; S().menu = null; DTC.emit('oc:menu', { ids: this.menuIds }); return true; },
    // Món mới mở / Bếp nâng thêm chỗ: thực đơn tự chọn tay mà còn chỗ thì thêm món mới vào
    menuFill(newIds) {
      if (this.menuAuto) return;
      const cur = S().menu.filter(id => this.menuOn(id));
      for (const id of newIds) if (!cur.includes(id) && cur.length < this.menuSlots) cur.push(id);
      S().menu = cur;
    },
    // Món kéo khách: tổng draw % các món trên thực đơn; hột vịt lộn sau 22h kéo thêm người ca đêm
    drawMul(h = DTC.Clock.hour) {
      const M = D().menu, ids = this.menuIds;
      let d = ids.reduce((a, id) => a + (M[id].draw || 0), 0);
      if (h >= 22 && ids.includes('hotVit')) d += D().lateDraw;
      return 1 + d / 100;
    },
    // ----- Mùa (tháng lịch) -----
    get seasons() { const m = DTC.Clock.month; return D().seasons.filter(x => x.months.includes(m)); },
    seasonMul(k) { return this.seasons.reduce((a, x) => a * (x[k] || 1), 1); },
    likeMul(id) {
      let v = this.seasons.reduce((a, x) => a * ((x.like && x.like[id]) || 1), 1);
      if (this.raining) v *= D().rainLike[id] || 1;
      return v;
    },
    // Vốn một dĩa theo mùa (nghêu mùa mưa rẻ, gió chướng ốc biển đắt)
    costOf(id) {
      const x = D().menu[id];
      return Math.round(this.seasons.reduce((a, se) => a * ((se.cost && se.cost[id]) || 1) * (x.sea ? se.seaCost || 1 : 1), x.cost) / 100) * 100;
    },
    get seaCostMul() { return this.seasonMul('seaCost'); },
    marketOff(day = DTC.state.time.day) { return this.seasons.some(x => x.marketOff && x.marketOff.includes(day)); },

    // ----- Nhập ốc (Bước 2): thau ốc sống tính theo dĩa, lô theo ngày nhập. Chỉ khi hùn (cho thuê: chú tự lo) -----
    get usesStock() { return this.hun; },
    get seaLeft() { return this.ready ? (S().lots || []).reduce((a, l) => a + l.n, 0) : 0; },
    // Dĩa ốc sắp chết: lô đã để từ fx.alive − 1 ngày (sáng mai chết một phần)
    get seaOld() { const al = this.alive, d = dayNo(); return (S().lots || []).filter(l => d - l.d >= al - 1).reduce((a, l) => a + l.n, 0); },
    // Sáng mai chết khoảng bao nhiêu nếu tối nay không bán thêm
    get deadSoon() { const al = this.alive, d = dayNo() + 1; return Math.round((S().lots || []).reduce((a, l) => a + l.n * (d - l.d >= al ? this.dieShare : d - l.d >= 1 ? this.fx.night : 0), 0)); },
    get alive() { return this.fx.alive; },
    get dieShare() { return this.fx.die; },
    // Mỗi sáng chú nhập cho thau đủ bao nhiêu dĩa theo mức: per[mức] × số bàn
    buyTarget(level = this.ready ? S().buy : D().stock.start) { return Math.min(D().stock.max, Math.round(D().stock.per[level] * this.tableCount)); },
    setBuy(level) {
      if (!this.hun || !D().stock.per[level] || S().buy === level) return false;
      S().buy = level;
      DTC.emit('oc:buy', { level });
      return true;
    },
    available(id) { return !D().menu[id].sea || !this.usesStock || this.seaLeft >= 1; },
    // Lấy một dĩa ốc ra khỏi thau (lô cũ trước). Hết sạch thì ghi giờ hết.
    take(id) {
      if (!D().menu[id] || !D().menu[id].sea || !this.usesStock) return;
      const p = S(), L = p.lots;
      while (L.length && L[0].n <= 0) L.shift();
      if (!L.length) return;
      L[0].n--; p.day.sea++;
      if (L[0].n <= 0) L.shift();
      if (this.seaLeft < 1 && p.day.outAt == null) { p.day.outAt = DTC.Clock.hour; DTC.emit('oc:het', { h: p.day.outAt }); }
    },
    // Sáng sớm: lô quá alive ngày chết dieShare phần (mất vốn), rồi chú đi chợ nhập cho đủ mức. Chợ nghỉ (Tết) thì không nhập.
    restock(fresh) {
      const p = S(), d = dayNo(), al = this.alive, X = D().stock;
      let dead = 0;
      if (!fresh) for (const l of p.lots) {
        if (d - l.d < 1) continue;
        const x = l.n * (d - l.d >= al ? this.dieShare : this.fx.night), k = Math.min(l.n, Math.floor(x) + (Math.random() < x % 1 ? 1 : 0));
        l.n -= k; dead += k;
      }
      p.lots = p.lots.filter(l => l.n > 0);
      if (dead) {
        const cost = Math.round(dead * X.deadCost * this.seaCostMul / 1000) * 1000;
        DTC.Economy.add(-cost, D().short + ': ốc chết ' + dead + ' dĩa', 'quan', true, D().prop);
        p.day.dead = dead; p.day.deadCost = cost; p.mon.cost += cost; p.mon.dead = (p.mon.dead || 0) + dead;
        DTC.emit('oc:dead', { n: dead, cost });
      }
      if (!fresh && this.marketOff()) { p.day.market = 'off'; return; }
      const need = this.buyTarget() - this.seaLeft;
      if (need > 0) { p.lots.push({ n: need, d }); p.day.bought = need; }
    },
    // Ly bia, nước ngọt nhóm n người gọi (có Thùng đá), mùa nóng × drink
    drinks(n, rnd = Math.random) { const x = n * this.fx.drink * this.seasonMul('drink') * (this.sonChung ? D().son.drink : 1); return Math.floor(x) + (rnd() < x % 1 ? 1 : 0); },
    // Một dĩa cho nhóm n người kiểu kind; has: món bàn đã gọi (lẩu mỗi bàn một nồi, nhóm ít người không gọi lẩu).
    //   Chỉ món trên thực đơn, còn ốc; theo mùa, đêm mưa. Không còn món nào thì null. take: lấy ốc khỏi thau luôn
    pickItem(kind, rnd = Math.random, n = 2, has = [], take = false) {
      const M = D().menu, ids = this.menuIds.filter(id => (!M[id].minN || n >= M[id].minN) && !(M[id].once && has.includes(id)) && this.available(id));
      const w = ids.map(id => (M[id].like[kind] || 0) * this.likeMul(id));
      const sum = w.reduce((a, b) => a + b, 0);
      let out = null;
      if (!ids.length) out = null;
      else if (!sum) out = ids[0];
      else { let r = rnd() * sum; out = ids[ids.length - 1]; for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) { out = ids[i]; break; } } }
      if (out && take) this.take(out);
      return out;
    },
    // Nhóm mới ngồi xuống: hết ốc thì có khi bỏ về ('het'); không món nào bán được thì về luôn
    noFood(rnd = Math.random) {
      if (!this.menuIds.some(id => this.available(id))) return true;
      if (!this.usesStock || this.seaLeft >= 1 || !this.menuIds.some(id => D().menu[id].sea)) return false;
      return rnd() < D().stock.noFood;
    },
    // Người thuê có gu: kiểu người → món mê. Trả món (trên thực đơn, còn ốc) đầu tiên, null nếu không
    guDish(r) {
      const t = this.tenantOf(r), L = t && D().gu[t.type];
      return (L || []).find(id => this.onMenu(id) && this.available(id)) || null;
    },
    // Ngồi xuống gặp món mê: vui +1 một lần mỗi tháng (gộp chung vuiMax với ăn chung). Trả true nếu lần đầu tháng này
    guHit(r) {
      const p = S(), key = tk(r.prop, r.id), m = DTC.state.time.m;
      if (p.guM[key] === m) return false;
      p.guM[key] = m; p.vui[key] = (p.vui[key] || 0) + 1;
      return true;
    },
    // Số dĩa nhóm n người kiểu kind gọi lúc đầu
    dishes(kind, n, rnd = Math.random) { const x = n * D().kinds[kind].dish; return Math.max(1, Math.floor(x) + (rnd() < x % 1 ? 1 : 0)); },
    // Một bàn tính tiền: items [mã món]. Hùn: tiền vào sổ; cho thuê: chỉ đếm. Trả số tiền bàn đó.
    //   tab (Bước 4, ghi sổ): null · 'out' khách quen ngoài · [{ prop, id }] người thuê (chia đều): tiền bán chưa vào túi, cuối tháng thu (settleTabs)
    bill(items, n, away, drinks = 0, tab = null) {
      const p = S(), Q = D();
      let rev = drinks * Q.drink.price, cost = drinks * Q.drink.cost;
      const pm = this.modMul('price');                    // Bước 5: hạ giá theo xe ốc dạo
      for (const id of items) { rev += Math.round(Q.menu[id].price * pm / 1000) * 1000; cost += this.costOf(id); }
      if (this.hun) {
        if (tab) this.tabAdd(tab, rev);
        else DTC.Economy.add(rev, Q.short + ': bán ốc', 'quan', true, Q.prop);
        DTC.Economy.add(-cost, Q.short + ': vốn ốc, gia vị, gas', 'quan', true, Q.prop);
        if (drinks && this.siOn) { p.day.si += drinks; p.mon.si += drinks; }
      }
      p.day.groups++; p.day.n += items.length; p.day.rev += rev; p.day.cost += cost; if (away) p.day.away++; if (drinks) p.day.drinks = (p.day.drinks || 0) + drinks;
      p.mon.groups++; p.mon.n += items.length; p.mon.rev += rev; p.mon.cost += cost;
      p.total.groups++; p.total.n += items.length; p.total.rev += rev;
      if (!openedToday) this.markOpen();
      DTC.emit('oc:sale', { rev, n, tab: !!tab });
      this.rankCheck();
      return rev;
    },
    note(k, n = 1) { const d = S().day; d[k] = (d[k] || 0) + n; },
    // Mình không đứng cảnh quán: chú Hai bán một mình (cho thuê: chú bán, mình chỉ đếm)
    update(dt) {
      if (!this.own || !this.open()) return;
      const hh = BASE_HPS() * dt, d = S().day;
      d.openH += hh; d.close = this.closeHour;
      if (this.inside) { d.inH += hh; return; }
      if (!openedToday) this.markOpen();
      awayAcc += this.awayRate() * BASE_HPS() * dt;
      while (awayAcc >= 1) {
        awayAcc -= 1;
        const kind = this.pickKind(), n = this.size(kind), K = D().kinds[kind], items = [];
        const m = this.dishes(kind, n) + (Math.random() < K.more + this.fx.more ? 1 : 0);
        if (this.noFood()) { this.note('het'); continue; }
        for (let i = 0; i < m; i++) { const it = this.pickItem(kind, Math.random, n, items, true); if (it) items.push(it); }
        if (items.length) this.bill(items, n, true, this.drinks(n), this.tabAway());
      }
    },
    dayStart() {
      if (!this.ready) return;
      const p = S();
      p.prev = p.mode ? { outAt: p.day.outAt, het: p.day.het, sea: p.day.sea, dead: p.day.dead, groups: p.day.groups, buy: p.buy, left: this.seaLeft } : null;
      this.tiredDay(p.day);
      this.siPay(p.day.si);
      this.closedCheck(p.day);
      p.day = blankDay(); openedToday = false; awayAcc = 0;
      if (p.mods && p.mods.length) p.mods = p.mods.filter(x => x.until >= dayNo());
      if (this.usesStock) this.restock();
      if (p.shutUntil != null && dayNo() > p.shutUntil) { p.shutUntil = null; if (this.own) DTC.emit('oc:chuBay', { kind: 'reopen' }); }
      this.offerCheck();
      DTC.emit('oc:day', {});
    },

    // ----- Mở đầu: chú Hai gọi, rồi tới hỏi -----
    offerCheck() {
      if (!this.ready || this.own || S().ended) return;     // Bước 5: đã đóng quán (chú về quê) thì thôi
      const p = S(), s = DTC.state, m = s.time.m, O = D().offer;
      if (!DTC.Rival.mine || p.farewellM == null || m < p.farewellM + O.afterMonths || p.askM === m) return;
      if (!p.called) {                                    // lần đầu: chú gọi điện trước
        if (s.time.day < O.callDay) return;
        p.called = true; p.callM = m; p.comeAt = s.time.day + O.comeDays;
        DTC.emit('oc:call', { text: 'Ở quê buồn quá con ơi. 8 giờ tối cả xóm ngủ hết, chú ngồi nói chuyện với con gà.' });
        return;
      }
      if (p.callM === m && s.time.day < p.comeAt) return;
      const sit = p.again ? 'oc-chu-hai-lai' : 'oc-chu-hai-ve';   // mua lại Trọ Xanh: chú vẫn ở hẻm, hỏi hùn lại
      if (!DTC.Props.inAlley || DTC.Render.where !== 'day' || DTC.Situations.waiting(sit)) return;   // chú tới khi mình đứng trong hẻm
      p.askM = m;
      DTC.Situations.schedule(sit, null, null, s.time.day + s.time.t + 0.05);
    },
    // Tiễn chú có quà / đãi cơm thì phần hùn rẻ hơn
    get hunPrice() { const f = DTC.state.flags && DTC.state.flags.haiTien; return f === 'qua' || f === 'com' ? D().hunNho : D().hun; },
    start(mode) {
      const p = S(), Q = D();
      if (p.mode === mode) return true;
      if (mode === 'hun') {
        const price = this.hunPrice;
        if (DTC.state.money < price) return false;
        DTC.Economy.add(-price, Q.short + ': hùn vốn với chú Hai', 'quan', false, Q.prop);
        p.paid = price;
      }
      const was = p.mode;
      p.again = false; p.other = null;
      p.mode = mode; if (p.since == null) p.since = DTC.state.time.m;
      if (!was) p.rep = Q.rep.start;
      if (mode === 'hun' && !this.seaLeft) this.restock(true);
      DTC.emit('oc:start', { mode, was });
      return true;
    },
    // Hộp hẹn trước còn đúng không: quán đã mở (hùn / thuê) thì thôi hỏi
    still(sit) {
      if (sit.oc) return this.sitFire(sit);               // Bước 5: còn đúng hoàn cảnh không, chọn người dính chuyện
      return (sit.id !== 'oc-chu-hai-ve' && sit.id !== 'oc-chu-hai-lai') || !S().mode;
    },
    sitEffect(e, who, ctx) {
      if (!e.oc) return false;
      if (e.oc === 'lamThem' || e.oc === 'khongLamThem') return DTC.OcStaff.sitEffect(e, who, ctx);
      if (e.oc === 'sonChung' || e.oc === 'sonKhong' || e.oc === 'sonCho') return this.sonEffect(e.oc);
      if (this.hun && this.sitOwn(e, who, ctx)) return true;   // Bước 5
      const p = S();
      if (e.oc === 'hun') {
        if (!this.start('hun')) {
          p.asks++;
          if (ctx) ctx.result = 'Chú Hai cười: “Chưa đủ ' + U.moneyShort(this.hunPrice) + ' hả con? Hổng sao, chú ở nhờ nhà cô Tư, tháng sau chú hỏi lại.”';
        }
      } else if (e.oc === 'thue') { if (!p.mode) this.start('thue'); }   // đã hùn rồi thì hộp cũ không hạ xuống cho thuê
      else if (e.oc === 'cho') p.asks++;
      return true;
    },
    text(f) {
      if (f === 'hun') return U.moneyShort(this.hunPrice);
      if (f === 'hunNho') return this.hunPrice < D().hun ? ' Hồi đó con tiễn chú đàng hoàng, chú nhớ, nên con hùn ' + U.moneyShort(this.hunPrice) + ' thôi.' : '';
      if (f === 'gio') return this.closeHour + 'h';
      if (f === 'viec' || f === 'tien') return DTC.OcStaff.text(f);
      if (f === 'sonThan') return '+' + D().son.than;
      return this.sitText(f);
    },

    // ----- Nâng cấp từng món (Bước 1B, data/oc.js up) -----
    get ups() { return D().up; },
    upItem(id) { return D().up.find(x => x.id === id); },
    lv(id) { const p = DTC.state && DTC.state.oc; return (p && p.up && p.up[id]) || 0; },
    level(id, n = this.lv(id)) { return this.upItem(id).levels[n]; },
    get upCount() { return D().up.reduce((a, it) => a + this.lv(it.id), 0); },
    get upMax() { return D().up.reduce((a, it) => a + it.levels.length - 1, 0); },
    get spent() { return D().up.reduce((a, it) => a + it.levels.slice(1, this.lv(it.id) + 1).reduce((b, l) => b + (l.price || 0), 0), 0); },
    // Tác dụng gộp ở cấp hiện tại: cộng (fame, more, fast, rain) · nhân (sit) · lấy theo món (còn lại)
    get fx() {
      const out = { tables: 4, more: 0, sit: 1, rain: 0, fame: 0, cook: D().cook, batch: D().batch, hood: 0, grill: 0, drink: 0, hot: 0, fast: 0, cart: 0, menu: 3, alive: D().stock.alive, die: D().stock.die, night: D().stock.night };
      const nhac = this.rule('nhac');
      for (const it of D().up) {
        if (it.id === 'loa' && nhac === 'tat') continue;              // Bước 4: tắt nhạc thì loa không có tác dụng
        const f = (it.levels[this.lv(it.id)] || {}).fx || {};
        for (const [k, v] of Object.entries(f)) {
          if (k === 'fame' || k === 'more' || k === 'fast' || k === 'rain') out[k] += v;
          else if (k === 'sit') out.sit *= v;
          else out[k] = v;
        }
      }
      out.rain = Math.min(1, out.rain);
      if (nhac === 'karaoke') out.more += D().nhac.more;
      out.sit *= this.modMul('sit');                      // Bước 5: ăn ốc dưới nến ngồi lâu
      return out;
    },
    get tableCount() { return Math.min(D().tables.length, this.fx.tables); },
    // Tiền điện mỗi tháng theo cấp đang có (tủ bia, bể sục khí, neon, loa kéo)
    get monthly() { return D().up.reduce((a, it) => a + ((it.levels[this.lv(it.id)] || {}).monthly || 0), 0); },
    // Lên cấp kế được không: { ok, why ('thue' | 'max' | 'rank' | 'money'), next, rank }. free: chú Hai tự nâng (không xét tiền, không xét cho thuê)
    canUp(id, free) {
      const it = this.upItem(id), n = this.lv(id), next = it && it.levels[n + 1];
      if (!this.own) return { ok: false, why: 'own' };
      if (!next) return { ok: false, why: 'max' };
      if (this.thue && !free) return { ok: false, why: 'thue', next };
      if ((next.rank || 0) > this.rank) return { ok: false, why: 'rank', next, rank: next.rank };
      if (!free && DTC.state.money < next.price) return { ok: false, why: 'money', next };
      return { ok: true, next };
    },
    upgrade(id) {
      const c = this.canUp(id);
      if (!c.ok) return false;
      const Q = D(), it = this.upItem(id), was = this.unlocked;
      DTC.Economy.add(-c.next.price, Q.short + ': ' + it.name.toLowerCase() + ' → ' + c.next.name.toLowerCase(), 'quan', false, Q.prop);
      S().up[id] = this.lv(id) + 1;
      this.menuFill(this.unlocked.filter(x => !was.includes(x)));
      DTC.emit('oc:upgrade', { id, lv: this.lv(id), by: 'me', name: c.next.name });
      this.rankCheck();
      return true;
    },
    // ----- Hạng quán 1–5 (data/oc.js rank): tổng cấp đã nâng + số dĩa đã bán -----
    get rank() {
      if (!this.own) return 1;
      const R = D().rank, up = this.upCount, n = S().total.n;
      let r = 1;
      for (let i = 1; i < R.length; i++) if (up >= R[i].up && n >= R[i].n) r = i + 1; else break;
      return Math.max(r, S().rankSeen || 1);              // đã lên hạng thì giữ
    },
    rankInfo(r = this.rank) { return D().rank[r - 1] || D().rank[0]; },
    rankCheck(quiet) {
      const p = DTC.state && DTC.state.oc;
      if (!p || !p.mode) return;
      const R = D().rank, up = this.upCount, n = p.total.n;
      let r = 1;
      for (let i = 1; i < R.length; i++) if (up >= R[i].up && n >= R[i].n) r = i + 1; else break;
      if (p.rankSeen == null || quiet) { p.rankSeen = Math.max(p.rankSeen || 1, r); return; }
      if (r > p.rankSeen) { p.rankSeen = r; DTC.emit('oc:rank', { rank: r, name: this.rankInfo(r).name }); }
    },

    // ----- Bố trí (Bước 1C): bàn Tn đặt ở ô nào (data/oc.js slots). state.oc.layout { T1: 'A1', … } hoặc null = mặc định
    get slots() { return D().slots; },
    slot(id) { return D().slots.find(x => x.id === id); },
    slotOf(tid) {
      const L = this.ready && S().layout, i = D().tables.findIndex(t => t.id === tid);
      return (L && L[tid]) || (D().slots[i] || D().slots[0]).id;
    },
    get activeTables() { return D().tables.slice(0, this.tableCount).map(t => t.id); },
    // Ô sid đang có bàn nào (trong số bàn đang dùng)
    tableAt(sid) { return this.activeTables.find(tid => this.slotOf(tid) === sid) || null; },
    // Ô có tác dụng gì: tag 'den' chỉ khi Đèn từ cấp 1 (có dây đèn kéo ra cột)
    slotTags(sid) { const x = this.slot(sid); return x ? x.tag.filter(t => t !== 'den' || this.lv('den') >= 1) : []; },
    // Dời bàn tid qua ô sid (ô có bàn thì đổi chỗ). Trả true nếu đổi
    move(tid, sid) {
      if (!this.own || !this.slot(sid)) return false;
      const from = this.slotOf(tid);
      if (from === sid) return false;
      const L = {};
      for (const t of D().tables) L[t.id] = this.slotOf(t.id);
      const other = Object.keys(L).find(k => k !== tid && L[k] === sid);
      if (other) L[other] = from;
      L[tid] = sid;
      S().layout = L;
      DTC.emit('oc:layout', { tid, sid, swap: other || null });
      return true;
    },
    resetLayout() { if (!this.ready || !S().layout) return false; S().layout = null; DTC.emit('oc:layout', { reset: true }); return true; },
    get layoutChanged() { return !!(this.ready && S().layout && D().tables.some((t, i) => S().layout[t.id] !== D().slots[i].id)); },

    // ----- Ai ngồi cạnh ai (Bước 1C). a, b: { prop, id } người thuê hai dãy trong hẻm
    tenantOf(r) { return DTC.Props.run(r.prop, () => DTC.Tenants.get(r.id)) || null; },
    // Quan hệ −10..+10: cùng dãy = hàng xóm (Neighbors), khác dãy = state.oc.rels (lần đầu theo độ hợp kiểu người)
    rel(a, b) {
      if (a.prop === b.prop) return DTC.Props.run(a.prop, () => DTC.Neighbors.rel(a.id, b.id));
      const k = pk(tk(a.prop, a.id), tk(b.prop, b.id)), p = S();
      if (p.rels[k] == null) {
        const ta = this.tenantOf(a), tb = this.tenantOf(b), N = D().ngoi;
        p.rels[k] = ta && tb ? clamp(Math.round(DTC.Neighbors.pairScore(ta, tb) * N.crossK), -N.crossMax, N.crossMax) : 0;
      }
      return p.rels[k];
    },
    // 'than' | 'binh' | 'ghet'
    relKind(v) { const N = D().ngoi; return v >= N.love ? 'than' : v <= N.hate ? 'ghet' : 'binh'; },
    // Đổi quan hệ (tối đa ±cap mỗi cặp mỗi tháng ở quán ốc). Trả số đã đổi thật
    addRel(a, b, d) {
      const N = D().ngoi, p = S(), k = pk(tk(a.prop, a.id), tk(b.prop, b.id));
      const used = p.pairM[k] || 0, real = clamp(d, -N.cap - used, N.cap - used);
      if (!real) return 0;
      p.pairM[k] = used + real;
      if (a.prop === b.prop) DTC.Props.run(a.prop, () => DTC.Neighbors.addRel(a.id, b.id, real));
      else p.rels[k] = clamp(this.rel(a, b) + real, -10, 10);
      return real;
    },
    // Ngồi chung một bàn: trả { kind 'than' | 'quen' | 'lanh' | 'hoa' | 'cai', d (quan hệ đổi), from }
    sitWith(a, b, rnd = Math.random) {
      const N = D().ngoi, p = S(), from = this.rel(a, b), k0 = this.relKind(from);
      let kind, d;
      if (k0 === 'than') { kind = 'than'; d = N.than; }
      else if (k0 === 'ghet') { if (rnd() < N.hoaP) { kind = 'hoa'; d = N.hoa; } else { kind = 'cai'; d = N.cai; } }
      else if (rnd() < N.quenP) { kind = 'quen'; d = N.quen; } else { kind = 'lanh'; d = 0; }
      const real = d ? this.addRel(a, b, d) : 0;
      const ka = tk(a.prop, a.id), kb = tk(b.prop, b.id);
      if (a.prop !== b.prop) p.day.cross = (p.day.cross || 0) + 1;            // Bước 6: người hẻm 47 với người Trọ Xanh chung bàn
      if (kind === 'than') { p.vui[ka] = (p.vui[ka] || 0) + 1; p.vui[kb] = (p.vui[kb] || 0) + 1; }
      if (kind !== 'cai') {
        (p.buddy[ka] = p.buddy[ka] || {})[kb] = (p.buddy[ka][kb] || 0) + 1;
        (p.buddy[kb] = p.buddy[kb] || {})[ka] = (p.buddy[kb][ka] || 0) + 1;
      }
      const out = { kind, d: real, from, to: this.rel(a, b), a, b };
      DTC.emit('oc:sitWith', out);
      return out;
    },
    // Thẻ người thuê: "Hay ăn ốc với …" (người ngồi chung nhiều nhất, còn ở)
    buddyLine(t) {
      if (!this.ready || !t) return '';
      const me = tk(DTC.Props.cur, t.id), b = S().buddy[me];
      if (!b) return '';
      const best = Object.entries(b).sort((x, y) => y[1] - x[1]).find(([k]) => {
        const [prop, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
        return !!this.tenantOf({ prop, id });
      });
      if (!best) return '';
      const [prop, id] = [best[0].slice(0, best[0].indexOf(':')), best[0].slice(best[0].indexOf(':') + 1)], o = this.tenantOf({ prop, id });
      return 'Hay ăn ốc với ' + o.call + (prop !== DTC.Props.cur ? ' (' + DTC.Props.title(prop) + ')' : '') + (best[1] > 1 ? ' · ' + best[1] + ' lần' : '');
    },

    // ----- Bước 4: luật quán (data/oc.js rules), sổ ghi nợ, tạp hoá, anh Sơn, tìm khách -----
    // Luật đang dùng: hùn thì mình chọn; cho thuê / chưa có quán thì mặc định (gọn, không ghi sổ, bolero)
    rule(k) {
      const p = DTC.state && DTC.state.oc, v = (p && p.mode === 'hun' && p.rules && p.rules[k]) || D().rules[k].start;
      return k === 'nhac' && v === 'karaoke' && this.modOn('noKara') ? 'bolero' : v;   // Bước 5: tuần đóng sớm cho bác ngủ thì không hát
    },
    // Chọn được không: '' = được · 'thue' cho thuê (chú tự lo) · 'loa' karaoke cần Loa cấp karaokeLv · 'own'
    ruleOk(k, v) {
      if (!this.own) return 'own';
      if (!D().rules[k] || !D().rules[k].opts.includes(v)) return 'bad';
      if (this.thue) return 'thue';
      if (k === 'nhac' && v === 'karaoke' && this.lv('loa') < D().nhac.karaokeLv && !S().karaOk) return 'loa';   // cho bàn sinh nhật hát (oc-karaoke) thì mở luôn
      return '';
    },
    setRule(k, v) {
      if (this.ruleOk(k, v) || S().rules[k] === v) return false;
      S().rules[k] = v;
      DTC.emit('oc:rule', { k, v });
      return true;
    },
    // Lấn hẻm: số bàn kê dưới lòng hẻm (theo cấp Bàn ghế) và chỗ đặt
    get lanOn() { return this.hun && this.rule('lan') === 'ra'; },
    get roadCount() { const L = D().lan; return this.lanOn ? Math.min(L.road.length, L.base + Math.floor(this.lv('banghe') * L.perLv)) : 0; },
    get roadTables() { return D().lan.road.slice(0, this.roadCount); },
    get gateCut() { return !!(DTC.BigEvents && DTC.BigEvents.gateCut); },
    get sonChung() { return this.ready && S().son === 'chung'; },
    // Nhân khách theo luật: lấn hẻm (thấy đông) · ai cũng ghi sổ (khách quen ghé) · karaoke · bán chung với anh Sơn
    get ruleMul() {
      if (!this.hun) return 1;
      return (this.lanOn ? D().lan.rate : 1) * (this.rule('so') === 'ai' ? D().so.rate : 1) * (this.rule('nhac') === 'karaoke' ? D().nhac.rate : 1) * (this.sonChung ? D().son.rate : 1);
    },
    // Người thuê ra ăn: ghi sổ được thì ra nhiều hơn (oc-scene.js spawn)
    get tenantComeMul() { return this.rule('so') !== 'khong' ? D().so.tenantP : 1; },
    // Quán mở đêm đầu tiên trong ngày: đếm đêm theo luật (người thuê, uy tín cuối tháng)
    markOpen() {
      const p = S(), m = p.mon;
      openedToday = true; m.days++;
      if (this.lanOn) m.lan++;
      const nh = this.rule('nhac');
      if (nh === 'karaoke') m.kara++; else if (nh === 'bolero') m.bolero++;
    },
    // Người thuê hai dãy trong hẻm: [{ prop, id, t }]
    alleyTenants() {
      const L = [];
      for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) {
        const list = id === DTC.Props.cur ? DTC.Tenants.list() : Object.values(DTC.Props.of(id).tenants || {});
        for (const t of list) if (!t.evicted) L.push({ prop: id, id: t.id, t });
      }
      return L;
    },
    // ----- Ghi sổ -----
    // Bàn này xin ghi sổ không (lúc tính tiền trong cảnh): tenants [{ prop, id }] người thuê trong bàn → trả tab cho bill()
    tabAsk(tenants, rnd = Math.random) {
      if (!this.hun) return null;
      const so = this.rule('so'), Z = D().so;
      if (so === 'khong') return null;
      if (tenants && tenants.length) return rnd() < Z.tenant ? tenants.slice() : null;
      return so === 'ai' && rnd() < Z.outside ? 'out' : null;
    },
    // Vắng chủ (chú bán một mình): có bàn là người thuê ghi sổ, khách quen ghi sổ
    tabAway(rnd = Math.random) {
      if (!this.hun) return null;
      const so = this.rule('so'), Z = D().so;
      if (so === 'khong') return null;
      if (rnd() < Z.awayTenant) { const L = this.alleyTenants(); if (L.length) { const r = L[Math.floor(rnd() * L.length)]; return [{ prop: r.prop, id: r.id }]; } }
      return so === 'ai' && rnd() < Z.outside ? 'out' : null;
    },
    tabAdd(tab, rev) {
      const p = S();
      if (tab === 'out') p.tabOut += rev;
      else {
        const each = Math.round(rev / tab.length / 1000) * 1000;
        for (const r of tab) { const k = tk(r.prop, r.id); p.tab[k] = (p.tab[k] || 0) + each; p.tabUsed[k] = 1; }
      }
      p.mon.tabN++;
      DTC.emit('oc:tab', { rev, who: tab === 'out' ? 'out' : tab.map(r => r.id) });
    },
    get tabTenants() { return this.ready ? Object.values(S().tab).reduce((a, b) => a + b, 0) : 0; },
    get tabTotal() { return this.ready ? this.tabTenants + (S().tabOut || 0) : 0; },
    // Danh sách sổ: [{ prop, id, call, v }] (người còn ở), nhiều nợ trước
    tabList() {
      if (!this.ready) return [];
      return Object.entries(S().tab).map(([k, v]) => {
        const i = k.indexOf(':'), prop = k.slice(0, i), id = k.slice(i + 1), t = this.tenantOf({ prop, id });
        return { prop, id, call: t ? t.call : id, v };
      }).sort((a, b) => b.v - a.v);
    },
    // Người thuê dọn đi: phần lớn trả sổ trước khi đi, có người quỵt
    tabLeave(key, tenant, rnd = Math.random) {
      const p = S(), v = p.tab[key];
      if (!v) return;
      delete p.tab[key];
      if (rnd() < D().so.outP) { p.mon.cost += v; p.mon.tabBad += v; DTC.emit('oc:settle', { paid: 0, bad: v, out: 0, who: tenant.call }); }
      else { DTC.Economy.add(v, D().short + ': ' + tenant.call + ' trả sổ ghi nợ trước khi dọn đi', 'quan', false, D().prop); DTC.emit('oc:settle', { paid: v, bad: 0, out: 0, who: tenant.call }); }
    },
    // Cuối tháng: người thuê còn ở trả đủ (người đã đi mà sổ còn thì quỵt), khách ngoài trả outPay phần
    settleTabs(rnd = Math.random) {
      const p = S(), Q = D(), Z = Q.so;
      let paid = 0, bad = 0;
      for (const [k, v] of Object.entries(p.tab)) {
        const i = k.indexOf(':'), t = this.tenantOf({ prop: k.slice(0, i), id: k.slice(i + 1) });
        if (t) paid += v; else bad += v;
      }
      let outPaid = 0;
      if (p.tabOut) { outPaid = Math.round(p.tabOut * Z.outPay / 1000) * 1000; bad += p.tabOut - outPaid; }
      if (paid) DTC.Economy.add(paid, Q.short + ': người thuê trả sổ ghi nợ cuối tháng', 'quan', false, Q.prop);
      if (outPaid) DTC.Economy.add(outPaid, Q.short + ': khách quen trả sổ ghi nợ', 'quan', false, Q.prop);
      if (bad) { p.mon.cost += bad; p.mon.tabBad += bad; }
      p.tab = {}; p.tabOut = 0;
      const r = { paid: paid + outPaid, bad, out: outPaid };
      if (r.paid || bad) DTC.emit('oc:settle', r);
      return r;
    },
    // ----- Tạp hoá của mình -----
    // Quán đang mở: nước suối, nước ngọt ở tiệm bán chạy hơn (shop.js pop)
    shopBoost(id) { return this.own && this.open() ? D().tiem.boost[id] || 1 : 1; },
    // Thùng đá có bia và tiệm tạp hoá đã mở: quán lấy bia, nước sỉ ở tiệm
    get siOn() { return this.hun && this.lv('da') > 0 && !!(DTC.Shop && DTC.Shop.opened); },
    siPay(n) {
      if (!n) return;
      DTC.Economy.add(n * D().tiem.siLai, 'Tiệm tạp hoá: bán sỉ bia, nước cho quán ốc (' + n + ' lon)', 'tiem', false, DTC.Props.home);
    },
    // ----- Anh Sơn -----
    sonCheck() {
      if (!this.hun || !DTC.Hood || !DTC.Hood.on) return;
      const p = S(), s = DTC.state, m = s.time.m, Z = D().son;
      if (p.son || p.sonAskM === m || m < p.since + Z.afterMonths || s.time.day < Z.day) return;
      if (!DTC.Props.inAlley || DTC.Render.where !== 'day' || DTC.Situations.waiting('oc-anh-son')) return;
      p.sonAskM = m;
      DTC.Situations.schedule('oc-anh-son', null, null, s.time.day + s.time.t + 0.05);
    },
    sonEffect(v) {
      const p = S(), Z = D().son;
      if (v === 'sonChung') { p.son = 'chung'; DTC.Hood.addClose('anhSon', Z.than); }
      else if (v === 'sonKhong') { p.son = 'khong'; DTC.Hood.addClose('anhSon', -2); }
      DTC.emit('oc:son', { v: p.son });
      return true;
    },
    // ----- Tìm khách: người xem phòng hai dãy trong hẻm (viewing.js pickType) -----
    typeMul(type) {
      if (!this.own || !DTC.Props.alley(DTC.Props.cur)) return 1;
      const V = D().view, p = S(), days = Math.max(p.mon.days, p.last ? p.last.days || 0 : 0);
      if (days < V.minDays) return 1;
      const r = this.rank;
      if (V.young.includes(type)) return 1 + V.per * r;
      if (V.old.includes(type)) return (1 - V.oldPer * r) * (this.rule('nhac') === 'karaoke' ? V.karaokeOld : 1);
      return 1;
    },
    // ----- Quán nghỉ lâu: người thuê hay ăn nhắc -----
    closedCheck(y) {
      const p = S();
      if (!this.own) return;
      if (y.openH > 0 || y.groups > 0) { p.closedRun = 0; p.reminded = false; return; }
      p.closedRun++;
      if (p.reminded || p.closedRun < D().remind.closedDays) return;
      const L = this.alleyTenants();
      if (!L.length) return;
      const fans = L.filter(r => p.buddy[tk(r.prop, r.id)]), r = (fans.length ? fans : L)[Math.floor(Math.random() * (fans.length || L.length))];
      p.reminded = true;
      const lines = D().lines.nhoOc;
      DTC.emit('oc:nhac', { call: r.t.call, line: lines[Math.floor(Math.random() * lines.length)], days: p.closedRun });
    },
    // Cuối tháng: uy tín khu phố (lấn hẻm, karaoke), thân anh Sơn
    rulesMonth() {
      const p = S(), m = p.mon, Q = D(), min = Q.nhac.minDays;
      if (!this.hun) { p.lanRun = 0; return; }
      if (m.lan >= min) {
        p.lanRun++;
        if (DTC.Hood) DTC.Hood.shift(Q.lan.hood * (this.gateCut ? Q.lan.gateK : 1), 'quán ốc kê bàn lấn hẻm');
      } else p.lanRun = 0;
      if (m.kara >= min && DTC.Hood) DTC.Hood.shift(Q.nhac.hood, 'quán ốc hát karaoke tới khuya');
      if (m.days >= Q.son.minDays && p.son !== 'chung' && DTC.Hood && DTC.Hood.on) DTC.Hood.addClose('anhSon', Q.son.close);
    },
    // Hài lòng người thuê theo luật quán (gộp vào parts)
    ruleParts(t) {
      if (!this.hun) return [];
      const Q = D(), m = S().mon, min = Q.nhac.minDays, out = [];
      const old = Q.oldTypes.includes(t.type), young = Q.nhac.young.includes(t.type);
      if (m.kara >= min && !S().quen[tk(DTC.Props.cur, t.id)]) { const v = old ? Q.nhac.old : young ? Q.nhac.youngV : Q.nhac.tenant; if (v) out.push({ v, why: 'quán ốc hát karaoke ồn tới khuya' }); }
      if (m.bolero >= min && old && Q.nhac.bolero) out.push({ v: Q.nhac.bolero, why: 'nghe ké bolero quán ốc' });
      if (m.lan >= min) out.push({ v: Q.lan.tenant * (this.gateCut ? Q.lan.gateK : 1), why: 'quán ốc kê bàn lấn hẻm, xe ra vào khó' });
      if (S().tabUsed[tk(DTC.Props.cur, t.id)] && Q.so.happy) out.push({ v: Q.so.happy, why: 'ăn ốc ghi sổ, cuối tháng mới trả' });
      return out;
    },

    // ----- Bước 5: tình huống quán (data/oc.js sits, data/situations.js 'oc-…') -----
    get mods() { const p = DTC.state && DTC.state.oc, d = dayNo(); return ((p && p.mods) || []).filter(x => (x.from == null || x.from <= d) && x.until >= d); },
    // Hiệu ứng tạm id trong days ngày (from: bắt đầu sau mấy ngày)
    mod(id, o, days, from) {
      const p = S(), d = dayNo();
      p.mods = (p.mods || []).filter(x => x.id !== id).concat(Object.assign({ id, name: D().sits.names[id] || id, from: from != null ? d + from : null, until: d + (from || 0) + days - 1 }, o));
      DTC.emit('oc:mod', { id });
    },
    modMul(k) { if (!this.hun) return 1; return this.mods.reduce((a, x) => a * (x[k] != null ? x[k] : 1), 1); },
    modMin(k) { if (!this.hun) return null; const L = this.mods.filter(x => x[k] != null).map(x => x[k]); return L.length ? Math.min(...L) : null; },
    modMax(k) { if (!this.hun) return null; const L = this.mods.filter(x => x[k] != null).map(x => x[k]); return L.length ? Math.max(...L) : null; },
    modOn(k) { return this.hun && this.mods.some(x => x[k]); },
    get modShut() { return this.modOn('shut'); },
    // Còn mấy đêm (bảng quán)
    modLeft(x) { return x.until - dayNo() + 1; },
    earn(v, label) { const p = S(); DTC.Economy.add(v, D().short + ': ' + label, 'quan', false, D().prop); p.mon.rev += v; p.day.rev += v; },
    payCost(v, label) { const p = S(); DTC.Economy.add(-v, D().short + ': ' + label, 'quan', false, D().prop); p.mon.cost += v; },
    // Bán thêm một mẻ n dĩa cho một bàn đông (thi hút ốc…)
    sellBatch(n, kind = 'nhau') {
      const items = [];
      for (let i = 0; i < n; i++) { const it = this.pickItem(kind, Math.random, 6, items, true); if (it) items.push(it); }
      return items.length ? this.bill(items, 6, !this.inside, this.drinks(4)) : 0;
    },
    // Ốc trong bể chết share phần (mất điện, máy sục khí tắt)
    killShare(share, why) {
      const p = S();
      let dead = 0;
      for (const l of p.lots) { const k = Math.round(l.n * share); l.n -= k; dead += k; }
      p.lots = p.lots.filter(l => l.n > 0);
      if (!dead) return 0;
      const cost = Math.round(dead * D().stock.deadCost * this.seaCostMul / 1000) * 1000;
      DTC.Economy.add(-cost, D().short + ': ' + why + ' (' + dead + ' dĩa)', 'quan', true, D().prop);
      p.mon.cost += cost; p.mon.dead = (p.mon.dead || 0) + dead;
      DTC.emit('oc:dead', { n: dead, cost });
      return dead;
    },
    // Quán nghỉ giữa ngày vì tình huống: người làm hôm nay không tính công
    closeNow() { if (DTC.OcStaff) DTC.OcStaff.closeToday(); },
    // Quan hệ đổi thẳng (chuyện ở quán, không tính trần ±cap mỗi tháng của ngồi chung)
    relRaw(a, b, d) {
      if (a.prop === b.prop) return DTC.Props.run(a.prop, () => DTC.Neighbors.addRel(a.id, b.id, d));
      const k = pk(tk(a.prop, a.id), tk(b.prop, b.id)), p = S();
      p.rels[k] = clamp(this.rel(a, b) + d, -10, 10);
    },
    // Xem quan hệ mà không ghi (khác dãy chưa gặp: tính theo độ hợp kiểu người)
    relPeek(a, b) {
      if (a.prop === b.prop) return DTC.Props.run(a.prop, () => DTC.Neighbors.rel(a.id, b.id));
      const v = S().rels[pk(tk(a.prop, a.id), tk(b.prop, b.id))];
      if (v != null) return v;
      const N = D().ngoi;
      return clamp(Math.round(DTC.Neighbors.pairScore(a.t, b.t) * N.crossK), -N.crossMax, N.crossMax);
    },
    happyOf(r, d) { const t = r && (r.t || this.tenantOf(r)); if (t) t.happy = U.clamp(t.happy + d, 0, 100); return t; },
    alleyHappy(d) { for (const r of this.alleyTenants()) r.t.happy = U.clamp(r.t.happy + d, 0, 100); },
    // Người dính chuyện cho từng khoá: danh sách lựa chọn (mỗi mục [a] hoặc [a, b])
    subjects(key) {
      const L = this.alleyTenants().filter(r => r.t.leavingAt == null), X = D().sits, Q = D(), p = S();
      const pairs = f => { const out = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (f(L[i], L[j])) out.push([L[i], L[j]]); return out; };
      const single = r => { const t = r.t; return !t.married && !t.name.includes(' và ') && !['gia-dinh', 'huu-tri', 'cap-doi'].includes(t.type) && !!t.gender; };
      if (key === 'matNgu') return L.filter(r => Q.oldTypes.includes(r.t.type) && !p.quen[tk(r.prop, r.id)]).map(r => [r]);
      if (key === 'chungBan') return pairs((a, b) => this.relPeek(a, b) <= Q.ngoi.hate);
      if (key === 'toTinh') return pairs((a, b) => single(a) && single(b) && a.t.gender !== b.t.gender && this.relPeek(a, b) >= X.toTinh.minRel);
      if (key === 'dauBung') { const fans = L.filter(r => p.buddy[tk(r.prop, r.id)]); return (fans.length ? fans : L).map(r => [r]); }
      return null;
    },
    // Bốc được không (lúc đầu tháng): đang hùn, đứng hẻm 47 / Trọ Xanh (không bốc cho dãy vắng chủ), đủ hoàn cảnh
    sitOk(sit, atFire) {
      if (!this.hun) return false;
      if (!atFire && (DTC.Props.sim || !DTC.Props.alley(DTC.Props.cur))) return false;
      const p = S(), X = D().sits, m = DTC.state.time.m, k = sit.oc;
      if (atFire && !['veLon', 'conGai'].includes(k) && this.closedToday) return false;   // tối nay quán nghỉ thì thôi
      const subj = this.subjects(k);
      if (subj && !subj.length) return false;
      if (k === 'matNgu') return S().close >= 23 || this.rule('nhac') === 'karaoke';
      if (k === 'karaoke') return !p.karaOk && this.rule('nhac') !== 'karaoke' && this.rank >= X.karaoke.minRank;
      if (k === 'review') return m - p.since >= X.review.minMonths;
      if (k === 'veSo') return !p.veSo && m - p.since >= 1;
      if (k === 'dep') return this.lanOn && (p.mon.lan >= X.dep.lanDays || p.lanRun >= 1);
      if (k === 'xeDao') return !this.modOn('xe');
      if (k === 'matDien') return !this.modOn('nen');
      if (k === 'veLon') return !!p.veSo && p.veSo.lon === 'hoi';
      if (k === 'conGai') return !p.chuGone && !['o', 've', 'dong'].includes(p.conGai);
      return true;
    },
    // Lúc xảy ra: còn đúng không, chọn người dính chuyện (ghi state.oc.sitWho[khoá])
    sitFire(sit) {
      if (!this.sitOk(sit, true)) return false;
      const subj = this.subjects(sit.oc);
      if (subj) S().sitWho[sit.oc] = U.pick(subj).map(r => ({ prop: r.prop, id: r.id }));
      return true;
    },
    // Nặng nhẹ khi bốc: ốc để lâu mà chưa có bể sục khí thì dễ đau bụng
    weight(sit) {
      const X = D().sits;
      let w = X.weight;
      if (sit.oc === 'dauBung' && this.seaOld > 0 && this.lv('be') < X.matDien.beLv) w *= X.dauBung.old;
      return w;
    },
    who(key, i = 0) { const L = this.ready && S().sitWho[key]; const r = L && L[i]; return r ? Object.assign({}, r, { t: this.tenantOf(r) }) : null; },
    faceLook(sitId) {
      const x = DTC.data.situations.find(s => s.id === sitId), r = x && this.who(x.oc);
      return (r && r.t && r.t.look) || DTC.Looks.fixed('chuHai');
    },
    sitText(f) {
      const W = { nguAi: ['matNgu', 0], banA: ['chungBan', 0], banB: ['chungBan', 1], tinhA: ['toTinh', 0], tinhB: ['toTinh', 1], bungAi: ['dauBung', 0] }[f];
      if (W) { const r = this.who(W[0], W[1]); return r && r.t ? r.t.call : 'một người thuê'; }
      const X = D().sits;
      if (f === 'be') return X.veSo.name;
      if (f === 'conGaiCan') return this.stayOk ? '(quán đang lời, chú còn khoẻ)' : '(quán chưa lời hoặc chú đang mệt)';
      if (f === 'conGaiNote') { const L = S().last; return ' Tháng trước quán ' + (L && L.net > 0 ? 'lời ' + U.moneyShort(L.net) : 'chưa có lời') + ', chú mệt trung bình ' + Math.round(this.tiredAvg) + '%.'; }
      if (f === 'beNote') return this.lv('be') >= X.matDien.beLv ? ' Máy sục khí bể ốc cũng tắt ngúm, ốc trong bể ngộp dần.' : '';
      return '';
    },
    // Xin cho chú ở lại được không: tháng trước có lời, chú không mệt
    get stayOk() { const L = S().last, X = D().sits.conGai; return !!L && L.net > 0 && this.tiredAvg < X.tiredMax; },
    // Hai người độc thân thành đôi dưới nến
    nenCouple() {
      const subj = this.subjects('toTinh');
      if (!subj || !subj.length) return null;
      const [a, b] = U.pick(subj), X = D().sits.matDien;
      this.relRaw(a, b, X.rel); this.happyOf(a, X.happy); this.happyOf(b, X.happy);
      return [a.t.call, b.t.call];
    },
    // Thuê thẳng một người (anh xe ốc dạo, bé vé số) vào chạy bàn / dọn rửa, bậc Tập sự. Trả vị trí hoặc null
    hireDirect(roles, o) {
      const St = DTC.OcStaff, role = roles.find(r => St.roleOpen(r) && !St.get(r));
      if (!role) return null;
      const p = DTC.Hire.make(role, 0), m = DTC.state.time.m;
      Object.assign(p, { lvM: m, hoc: false, poached: false, quitAt: null, sourUntil: null }, o);
      if (o && o.wageMul) { p.wage = Math.round(p.wage * o.wageMul / 50000) * 50000; delete p.wageMul; }
      return St.hire(role, p).ok ? role : null;
    },
    sitOwn(e, who, ctx) {
      const X = D().sits, k = e.oc, p = S(), m = U.moneyShort, say = t => { if (ctx && t) ctx.result = t; };
      const A = this.who('matNgu'), B1 = this.who('chungBan'), B2 = this.who('chungBan', 1), T1 = this.who('toTinh'), T2 = this.who('toTinh', 1);
      const nm = r => (r && r.t ? r.t.call : 'người đó');
      if (k === 'nguSom') {
        const Z = X.matNgu;
        this.mod('som', { closeMax: 22, noKara: true }, Z.days);
        this.happyOf(A, Z.happy);
      } else if (k === 'nguNut') {
        const Z = X.matNgu;
        this.payCost(Z.nutCost, 'nút bịt tai tặng ' + nm(A));
        if (Math.random() < Z.nutOk) { this.happyOf(A, Z.nut); say(nm(A) + ' đeo thử, cười khà: “Êm re! Tối nay tui ngủ một mạch tới sáng.”'); }
        else { this.happyOf(A, Z.nutBad); say(nm(A) + ' cầm hộp nút bịt tai, mặt đỏ gay: “Tui nói ồn mà đưa tui cái này? Vậy là tui phải chịu hả?” Rồi đóng cửa cái rầm.'); }
      } else if (k === 'nguNgheu') {
        const Z = X.matNgu;
        this.payCost(Z.dia * this.costOf('ngheu'), 'đãi ' + nm(A) + ' dĩa nghêu');
        this.happyOf(A, Z.ngheu);
        if (A && Math.random() < Z.quenP) { p.quen[tk(A.prop, A.id)] = true; say(nm(A) + ' ngồi xuống “ăn thử một con”, rồi ngồi luôn tới khuya kể chuyện hồi xưa với chú Hai. Tuần sau tối nào cũng ra, thành khách quen, hết than ồn.'); }
        else say(nm(A) + ' ăn hết dĩa nghêu, khen ngon, mà vẫn nhắc: “Ngon thì ngon chớ khuya vẫn ồn nghen.”');
      } else if (k === 'banChung') {
        const Z = X.chungBan;
        if (B1 && B2 && Math.random() < Z.hoaP) {
          this.relRaw(B1, B2, Z.hoa); this.happyOf(B1, Z.hoaVui); this.happyOf(B2, Z.hoaVui);
          DTC.emit('oc:hoa', { a: B1, b: B2 });
          say('Hai người ngồi im một hồi. Rồi ' + nm(B1) + ' gắp con ốc bỏ qua dĩa ' + nm(B2) + ': “Thôi, chuyện cũ bỏ đi.” Cụng ly cái cốp. Cả quán vỗ tay.');
        } else {
          if (B1 && B2) this.relRaw(B1, B2, Z.cai);
          this.repShift(Z.caiRep);
          this.mod('clip', { rate: Z.clip }, Z.clipDays, 1);
          say('Chưa hết dĩa ốc đầu, hai người cãi nhau ầm ĩ chuyện cái xe để trước cửa. Cả quán giơ điện thoại quay. Clip lên mạng, mấy ngày sau người lạ tới “coi quán ốc có vụ cãi nhau”.');
        }
      } else if (k === 'banKe') {
        // êm chuyện
      } else if (k === 'banThi') {
        const Z = X.chungBan, g = this.sellBatch(Z.thiDia);
        if (B1 && B2 && Math.random() < Z.thiP) { this.relRaw(B1, B2, Z.thiRel); say('Chú Hai đập bàn: “Thi hút ốc! Ai thua trả tiền!” Hai người hút lấy hút để, cả quán cổ vũ. Thua thì trả, mà cười tới chảy nước mắt. Bán thêm ' + m(g) + '.'); }
        else { const lose = Math.random() < 0.5 ? B1 : B2; this.happyOf(lose, Z.thiBuc); say('Thi hút ốc gay cấn, ' + nm(lose) + ' thua, trả tiền mà mặt hầm hầm. Quán bán thêm ' + m(g) + ', còn hai người thì vẫn chưa nhìn mặt nhau.'); }
      } else if (k === 'tinhGiup' || k === 'tinhKe') {
        const Z = X.toTinh, help = k === 'tinhGiup';
        if (help) this.payCost(Z.cost, 'bông, nến giúp ' + nm(T1) + ' tỏ tình');
        const ok = T1 && T2 && Math.random() < (help ? Z.okHelp : Z.okSelf);
        if (ok) { this.relRaw(T1, T2, Z.rel); this.happyOf(T1, Z.happy); this.happyOf(T2, Z.happy); }
        else if (T1 && T2) { this.relRaw(T1, T2, Z.no); this.happyOf(T1, Z.sad); }
        DTC.emit('oc:toTinh', { ok: !!ok, help });
        say(ok ? (help ? 'Nến lung linh, dĩa vỏ ốc xếp ra hình… cái chảo. ' + nm(T2) + ' bật cười, rồi gật đầu. Cả quán vỗ tay rần rần, chú Hai lau nước mắt bằng cái khăn lau chảo.' : nm(T1) + ' lắp bắp nửa tiếng mới nói xong. ' + nm(T2) + ' cười: “Biết lâu rồi.” Hai người ăn ốc tới khuya.')
          : (help ? 'Nến đẹp, bông đẹp, mà ' + nm(T2) + ' chỉ cười trừ: “Mình làm bạn thôi nha.” ' + nm(T1) + ' ngồi ăn hết dĩa ốc một mình.' : nm(T1) + ' run quá, nói không nên lời. ' + nm(T2) + ' tưởng rủ đi ăn ốc thiệt, ăn xong về. Hụt.'));
      } else if (k === 'karaSom' || k === 'karaTha') {
        const Z = X.karaoke, tha = k === 'karaTha';
        this.earn(tha ? Z.tha : Z.som, 'bàn sinh nhật hát karaoke gọi thêm');
        this.alleyHappy(tha ? Z.thaHappy : Z.somHappy);
        p.karaOk = true;
        this.mod('kara', { kara: true }, 1);                         // tối nay: loa kẹo kéo trong quán (chỉ hình, tiền đã tính ở trên)
        if (tha && DTC.Hood && DTC.Hood.on) DTC.Hood.shift(Z.thaHood, 'quán ốc hát karaoke thả ga');
        say(tha ? 'Bàn 6 hát tới gần 1 giờ, gọi thêm ' + m(Z.tha) + '. Tới bài thứ 30 thì chú Bảy mặc áo thun ba lỗ sang: “Mấy đứa có biết mấy giờ rồi hông?” Hai dãy trọ than cả tuần.'
          : 'Bàn 6 hát tới 21h30 thì dừng, gọi thêm ' + m(Z.som) + '. Có vài phòng than, mà cả quán vui. Từ giờ luật Nhạc có thêm Karaoke (khách mang loa kẹo kéo).');
      } else if (k === 'karaKhong') {
        // giữ nguyên
      } else if (k === 'reviewDai') {
        const Z = X.review;
        this.payCost(Z.cost, 'đãi reviewer một bữa');
        this.mod('review', { rate: Z.rate }, Z.days, 1); this.repShift(2);
        say('Clip lên mạng với dòng chữ “Ốc ngon xỉu ngang xỉu dọc, chú chủ quán dễ thương”. Nửa tháng tới khách lạ kéo về hẻm hỏi “quán ốc trong clip”.');
      } else if (k === 'reviewThuong') {
        const Z = X.review, pr = Math.min(Z.max, Z.base + this.rep / 200 + Z.bep * this.lv('bep') + Z.cham * this.lv('cham'));
        if (Math.random() < pr) { this.mod('review', { rate: Z.goodRate }, Z.goodDays, 1); this.repShift(Z.rep); say('Clip khen thật lòng: “Ốc ngon xỉu ngang xỉu dọc, mà chủ quán nhìn như sắp đòi tiền nhà.” Khách lạ ghé đông hẳn mười ngày.'); }
        else { this.mod('reviewChe', { rate: Z.badRate }, Z.badDays, 1); this.repShift(-Z.rep); say('Clip chê: “Ốc tạm, dĩa ra chậm, vỏ ốc đầy dưới chân.” Mười ngày khách lạ thưa hẳn.'); }
      } else if (k === 'bungXinLoi') {
        const Z = X.dauBung, r = this.who('dauBung');
        this.payCost(Z.thuoc, 'tiền thuốc cho ' + nm(r));
        this.repShift(Z.rep);
        say('Chú Hai rối rít xin lỗi, gửi tiền thuốc. ' + nm(r) + ' xua tay: “Thôi được rồi chú, lần sau ốc tươi là được.” Khách mấy bàn kế bên ăn tiếp.');
      } else if (k === 'bungCai') {
        const Z = X.dauBung, r = this.who('dauBung');
        if (r) this.happyOf(r, -3);
        if (Math.random() < Z.photP) { this.mod('phot', { rate: Z.phot }, Z.photDays, 1); this.repShift(Z.photRep); say('Tối đó lên nhóm khu phố một bài dài: “Ăn ốc trước Trọ Xanh, nằm viện hai ngày.” Cả tháng khách thưa hẳn.'); }
        else say('Hai bên lời qua tiếng lại một hồi rồi thôi. ' + nm(r) + ' về, mặt không vui.');
      } else if (k === 'bungRua') {
        const Z = X.dauBung;
        this.mod('ruaBep', { shut: true }, 1); this.closeNow();
        this.mod('yenTam', { rate: Z.yenTam }, Z.yenDays, 1); this.repShift(Z.ruaRep);
        say('Kéo bàn vô, treo bảng “Nghỉ một bữa rửa bếp”. Chú Hai cọ thau, cọ chảo tới khuya, sáng mai đổi mối ốc. Khách nghe chuyện, tuần sau ghé lại yên tâm.');
      } else if (k === 'veNuoi') {
        p.veSo = { from: DTC.state.time.m, khen: false, lon: null };
        if (DTC.Hood && DTC.Hood.on) DTC.Hood.shift(X.veSo.hood, 'quán ốc nuôi cơm bé bán vé số');
      } else if (k === 'veMua') {
        const Z = X.veSo;
        DTC.Economy.add(-Z.ve, 'Mua hết xấp vé số của bé', 'tinhhuong');
        if (Math.random() < Z.trungP) { DTC.Economy.add(Z.trung, 'Trúng vé số (giải an ủi)', 'tinhhuong'); say('Bé cười toe, chạy về. Chiều hôm sau dò số: trúng giải an ủi ' + m(Z.trung) + '! Chú Hai: “Thấy chưa, làm phước là có phước.”'); }
        else say('Bé cảm ơn rồi chạy về sớm. Chiều hôm sau dò số: trật hết. Chú Hai cười: “Thôi, coi như cho con nhỏ về sớm học bài.”');
      } else if (k === 'veNhan') {
        const Z = X.veSo, look = JSON.parse(JSON.stringify(DTC.Looks.fixed('beVeSo')));
        const role = this.hireDirect(['o-don', 'o-ban'], { name: Z.name, call: 'bé ' + Z.name, self: 'con', gender: 'nu', age: Z.age, look, mood: 'cham', trait: null, wageMul: Z.wageMul, veSo: true });
        p.veSo.lon = role ? 'lam' : 'hoc';
        if (!role) say('Quán đủ người dọn, chạy bàn rồi. Chú Hai xoa đầu bé: “Để học cho xong đi con, mai mốt chú kêu.”');
      } else if (k === 'veHoc') {
        p.veSo.lon = 'hoc';
      } else if (k === 'giuChu') {
        if (this.stayOk) {
          p.conGai = 'o';
          p.tired = Math.max(0, p.tired - 20);
          DTC.emit('oc:conGai', { v: 'o' });
          say('Con gái chú ngồi xuống ăn thử dĩa ốc xào dừa. Ăn hết dĩa, im một hồi, rồi gật đầu: “Thôi, ba ở lại đi. Mà phải nghỉ cho đàng hoàng nghe ba.” Chú Hai cười, mắt đỏ hoe.');
        } else {
          p.conGai = 'cho';
          say('Con gái chú nhìn quanh: “Ba mệt vầy mà còn đứng bếp tới khuya? Quán cũng chưa lời bao nhiêu.” Chị lắc đầu: “Tháng sau con lên coi lại.” (Cho chú nghỉ bớt, làm quán có lời rồi xin lại.)');
        }
      } else if (k === 'chuVe') {
        p.conGai = 've'; p.chuGone = true;
        DTC.emit('oc:conGai', { v: 've' });
        const bep = DTC.OcStaff && DTC.OcStaff.get('o-bep');
        say('Chú Hai dúi cái chảo vô tay mình: “Quán giờ của con. Giữ cái lửa giùm chú.” Sáng mai chú theo con gái về quê. Từ giờ hết chia lời, mà phải có phụ bếp đứng chảo' + (bep ? '.' : ': chưa có phụ bếp thì quán nghỉ (Người làm).'));
      } else if (k === 'dongQuan') {
        this.endShop();
        say('Bữa cuối, chú Hai nấu một nồi ốc mời cả hai dãy. Sáng hôm sau chú treo cái chảo gang lên tường trước Trọ Xanh: “Để đó cho tụi nhỏ nhớ.” Rồi chú theo con gái về quê.');
      } else if (k === 'depVo') {
        p.rules.lan = 'gon'; p.lanRun = 0;
        DTC.emit('oc:rule', { k: 'lan', v: 'gon' });
      } else if (k === 'depKhat' || k === 'depBay') {
        const Z = X.dep;
        if (k === 'depBay' && DTC.Hood && DTC.Hood.on && DTC.Hood.rep >= Z.bayRep) {
          DTC.Hood.addClose('chuBay', Z.bayClose); p.lanRun = 0;
          say('Chú Bảy ra vỗ vai anh dân phòng, nói nhỏ vài câu. Anh gật đầu: “Lần này thôi nha chú.” Chú Bảy quay lại, nhăn mặt: “Lần sau tự lo nghe.”');
        } else if (Math.random() < Z.khatP) say((k === 'depBay' ? 'Chú Bảy lắc đầu: “Uy tín cỡ này chú nói cũng không ai nghe.” ' : '') + 'Anh dân phòng ghi tên rồi đi: “Mai còn thấy là lập biên bản nha.” Thoát lần này.');
        else { this.payCost(Z.phat, 'phạt lấn chiếm lòng hẻm'); say((k === 'depBay' ? 'Chú Bảy lắc đầu: “Uy tín cỡ này chú nói cũng không ai nghe.” ' : '') + 'Anh dân phòng lập biên bản liền: phạt ' + m(Z.phat) + ' tội lấn chiếm lòng đường.'); }
      } else if (k === 'xeKe') {
        this.mod('xeDao', { rate: X.xeDao.rate, xe: true }, X.xeDao.days);
      } else if (k === 'xeHa') {
        this.mod('haGia', { price: X.xeDao.price, xe: true }, X.xeDao.days);
      } else if (k === 'xeMoi') {
        const look = JSON.parse(JSON.stringify(DTC.Looks.fixed('anhXeDao')));
        const role = this.hireDirect(['o-ban', 'o-don'], { name: X.xeDao.name, call: 'anh ' + X.xeDao.name, self: 'em', age: 24, look, gender: 'nam', mood: 'cham', trait: null });
        const x = role && DTC.OcStaff.get(role);
        say(role ? 'Anh bán xe ngẩn ra một hồi rồi cười: “Đẩy xe một mình cực quá, có chỗ đứng thì em vô.” Xe đẩy dẹp, ' + x.call + ' đeo tạp dề xanh, làm ' + DTC.OcStaff.info(role).name.toLowerCase() + ' (Tập sự).'
          : 'Quán đủ người rồi. Anh bán xe cảm ơn, rồi đẩy xe qua hẻm khác bán. Đầu hẻm trống lại.');
      } else if (k === 'bongTv') {
        const Z = X.bongDa;
        this.mod('bongDa', { rate: Z.rate, cap: Z.cap, closeMin: 24, tv: true }, 1);
        this.alleyHappy(Z.happy);
        if (DTC.Hood && DTC.Hood.on) DTC.Hood.addClose('coTu', Z.coTu);
      } else if (k === 'bongKhong') {
        const Z = X.bongDa;
        this.mod('vang', { rate: Z.vang }, 1);
        if (DTC.Hood && DTC.Hood.on) DTC.Hood.addClose('anhSon', Z.son);
      } else if (k === 'dienNen' || k === 'dienDong') {
        const Z = X.matDien, nen = k === 'dienNen';
        const dead = this.lv('be') >= Z.beLv ? this.killShare(Z.die, 'mất điện, máy sục khí tắt, ốc chết') : 0;
        const deadTxt = dead ? ' Máy sục khí tắt lâu, ' + dead + ' dĩa ốc trong bể chết.' : '';
        if (nen) {
          this.mod('nen', { rate: Z.nenRate, sit: Z.nenSit, nen: true }, 1);
          const c = Math.random() < Z.coupleP ? this.nenCouple() : null;
          DTC.emit('oc:nen', { couple: !!c });
          say('Chú Hai cắm nến vô mấy cái lon bia cắt đôi, đặt mỗi bàn một cây. Khách ngồi lại, khen “lãng mạn dữ thần”.' + (c ? ' Tối đó ' + c[0] + ' với ' + c[1] + ' ngồi chung một bàn, ra về tay nắm tay.' : '') + deadTxt);
        } else {
          this.mod('cupDien', { shut: true }, 1); this.closeNow();
          say('Kéo bàn vô, tắt bếp. Tối nay nghỉ, mất một đêm bán.' + deadTxt);
        }
      } else return false;
      DTC.emit('oc:sit', { k });
      return true;
    },
    // Đóng quán hẳn (chú về quê): thu sổ, cho người làm nghỉ, chú treo cái chảo trước Trọ Xanh
    endShop() {
      const p = S();
      this.settleTabs();
      if (DTC.OcStaff) for (const id of DTC.OcStaff.ids()) DTC.OcStaff.fire(id);
      p.conGai = 'dong'; p.ended = 'dong'; p.mode = null; p.mods = [];
      DTC.emit('oc:end', {});
    },
    // Đầu tháng: cơm tối cho bé vé số, bé khoe giấy khen
    veSoMonth() {
      const p = S(), v = p.veSo, X = D().sits.veSo, m = DTC.state.time.m;
      if (!this.hun || !v) return;
      this.payCost(X.month, 'cơm tối cho bé vé số');
      if (!v.khen && m - v.from >= X.khenAfter) { v.khen = true; DTC.emit('oc:veSo', { kind: 'khen', name: X.name }); }
    },
    // Hẹn tình huống: con gái chú Hai lên đón (hùn đủ conGai.after tháng), bé vé số lớn xin phụ quán
    storyCheck() {
      if (!this.hun || !DTC.Props.ready || !DTC.Props.inAlley || !['day', 'oc'].includes(DTC.Render.where)) return;
      const p = S(), s = DTC.state, m = s.time.m, X = D().sits, Sit = DTC.Situations;
      if (!p.chuGone && !['o', 've', 'dong'].includes(p.conGai) && m - p.since >= X.conGai.after && p.conGaiM !== m && s.time.day >= X.conGai.day && !Sit.waiting('oc-con-gai')) {
        p.conGaiM = m;
        Sit.schedule('oc-con-gai', null, null, s.time.day + s.time.t + 0.05);
        return;
      }
      const v = p.veSo;
      if (v && !v.lon && m - v.from >= X.veSo.lonAfter && !Sit.waiting('oc-ve-so-lon')) {
        v.lon = 'hoi';
        Sit.schedule('oc-ve-so-lon', null, null, s.time.day + s.time.t + 0.05);
      }
    },

    // ----- Cuối tháng: chia lời / tiền chỗ, giờ đóng cửa → người thuê, chú Bảy -----
    // Lời tháng này: bán − vốn (đã gồm lương đã trả) − tiền điện − lương người làm còn nợ tới hôm nay
    get monNet() { const m = this.ready ? S().mon : blankMon(); return m.rev - m.cost - (this.hun && m.days ? this.monthly : 0) - (this.hun && DTC.OcStaff ? DTC.OcStaff.owed : 0); },
    get share() { return this.hun && !S().chuGone ? Math.max(0, Math.round(this.monNet / 2 / 1000) * 1000) : 0; },
    monthEnd() {
      if (!this.own) return;
      const tabs = this.settleTabs();                     // Bước 4: thu sổ ghi nợ trước, quỵt thì trừ vào lời
      const p = S(), Q = D(), days = p.mon.days, net = this.monNet;   // net đã trừ lương; pay() cộng lương vào p.mon.cost
      const wage = this.hun && DTC.OcStaff ? DTC.OcStaff.pay() : 0;
      let share = 0, rent = 0;
      const elec = this.hun && days ? this.monthly : 0;
      if (elec) DTC.Economy.add(-elec, Q.short + ': tiền điện tủ bia, bể, đèn, loa', 'quan', false, Q.prop);
      if (this.hun && net > 0 && !p.chuGone) { share = this.share; DTC.Economy.add(-share, Q.short + ': chia chú Hai nửa phần lời', 'quan', false, Q.prop); }
      if (this.thue && days > 0) { rent = Q.rent; DTC.Economy.add(rent, Q.short + ': chú Hai trả tiền chỗ', 'quan', false, Q.prop); }
      const fx = Q.closeFx[this.closeHour];
      if (days > 0 && fx && fx.hood && DTC.Hood) DTC.Hood.shift(fx.hood, 'quán ốc mở tới khuya');
      p.c24 = days > 0 && this.closeHour >= 24 ? p.c24 + 1 : 0;
      this.rulesMonth();
      const quiet = this.hun && days >= Q.quietDays && !this.noisy().length;   // Bước 6: tháng mở quán mà không ai than ồn (việc Cô Ba, thành tựu)
      p.last = { net, share, rent, days, n: p.mon.n, close: this.closeHour, elec, wage, tabPaid: tabs.paid, tabBad: tabs.bad, si: p.mon.si, quiet };
      DTC.emit('oc:month', p.last);
    },
    monthStart() {
      if (!this.own) return;
      const p = S(), B = D().chuBay;
      if (p.c24 >= B.shutAt) {
        p.c24 = 0;
        p.shutUntil = dayNo() + B.shutDays - 1;
        DTC.emit('oc:chuBay', { kind: 'shut', days: B.shutDays });
      } else if (p.c24 === B.warnAt) DTC.emit('oc:chuBay', { kind: 'warn' });
      p.mon = blankMon(); openedToday = false;
      if (p.tiredN) { p.tiredHist = (p.tiredHist || []).concat([Math.round(p.tiredSum / p.tiredN)]).slice(-6); }
      p.tiredSum = 0; p.tiredN = 0;
      p.vui = {}; p.pairM = {}; p.tabUsed = {};
      this.chuUpgrade();
      this.veSoMonth();
    },
    // Cho thuê: chú Hai tự nâng một cấp (món rẻ nhất nâng được, chú trả) mỗi chuThue.every tháng
    chuUpgrade() {
      if (!this.thue) return;
      const p = S(), m = DTC.state.time.m;
      if (m <= p.since || (m - p.since) % D().chuThue.every) return;
      const list = this.ups.map(it => ({ it, c: this.canUp(it.id, true) })).filter(o => o.c.ok).sort((a, b) => a.c.next.price - b.c.next.price);
      if (!list.length) return;
      const { it, c } = list[0];
      p.up[it.id] = this.lv(it.id) + 1;
      DTC.emit('oc:upgrade', { id: it.id, lv: this.lv(it.id), by: 'chu', name: c.next.name });
      this.rankCheck();
    },
    // Hài lòng người thuê hai dãy trong hẻm (Props.alley): giờ đóng cửa. Chỉ tháng có mở quán.
    parts(t) {
      if (!this.own || !DTC.Props.alley(DTC.Props.cur) || !S().mon.days) return [];
      const Q = D(), h = this.closeHour, fx = Q.closeFx[h] || {}, out = [];
      const old = Q.oldTypes.includes(t.type);
      const late = h >= 23 && (Q.lateTypes.includes(t.type) || (t.traits || []).some(x => Q.lateTraits.includes(x)));
      const quen = S().quen[tk(DTC.Props.cur, t.id)];       // Bước 5: bác thành khách quen thì không than giờ đóng
      const v = (old ? fx.old || 0 : 0) + (fx.all || 0) + (late ? Q.late : 0);
      if (v && !(quen && v < 0)) out.push({ v, why: v > 0 ? 'quán ốc khuya trước cửa, tiện' : 'quán ốc mở tới ' + h + 'h, ồn' });
      if (quen) out.push({ v: 1, why: 'khách quen quán ốc chú Hai' });
      const vu = Math.min(Q.ngoi.vuiMax, S().vui[tk(DTC.Props.cur, t.id)] || 0);
      if (vu) out.push({ v: vu, why: 'ăn ốc chung với người thân' });
      const sm = DTC.Props.cur === Q.prop && this.smoke;
      if (sm) out.push({ v: Q.smoke.v, why: sm === 'lo' ? 'khói lò nướng ốc bay vô phòng' : 'khói bếp ốc bay vô phòng' });
      return out.concat(this.ruleParts(t));
    },
    // Bước 6: người thuê hai dãy trong hẻm đang than ồn vì quán ốc tháng này (giờ dọn hàng, karaoke): [{ prop, id, call }]
    noisy() {
      if (!this.hun) return [];
      return this.alleyTenants().filter(r => DTC.Props.run(r.prop, () => this.parts(r.t)).some(x => x.v < 0 && /ồn/.test(x.why))).map(r => ({ prop: r.prop, id: r.id, call: r.t.call }));
    },
    // Khói bay vô phòng Trọ Xanh: 'bep' (bếp chưa có chụp hút) · 'lo' (lò nướng chưa có hút khói) · null
    get smoke() { const fx = this.fx; return !fx.hood ? 'bep' : this.lv('lo') > 0 && !fx.grill ? 'lo' : null; },
    // Thử trước: người nào cộng / trừ bao nhiêu nếu đóng lúc h (bảng quán): [{ t, v, prop }]
    preview(h) {
      const Q = D(), fx = Q.closeFx[h] || {}, out = [];
      for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) {
        const list = id === DTC.Props.cur ? DTC.Tenants.list() : Object.values(DTC.Props.of(id).tenants || {});
        for (const t of list) {
          const old = Q.oldTypes.includes(t.type);
          const late = h >= 23 && (Q.lateTypes.includes(t.type) || (t.traits || []).some(x => Q.lateTraits.includes(x)));
          const v = (old ? fx.old || 0 : 0) + (fx.all || 0) + (late ? Q.late : 0);
          if (v) out.push({ t, v, prop: id });
        }
      }
      return out;
    },
  });
})();
