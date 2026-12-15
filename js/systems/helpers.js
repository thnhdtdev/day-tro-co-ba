// Người làm ở Nhà mình (data/helpers.js, KICH-BAN-NHA.md mục Người làm, Bước 5C): dì Hai giúp việc, chú Sáu làm vườn.
//   Bước 7C: anh Tài tài xế (cần ô tô; Garage.parking = khỏi gửi bãi, hospital vui thêm khi chở đi viện, Cô Ba +driverScore;
//   bán hết ô tô thì tự nghỉ) · chú Hùng bảo vệ (nhà 4; guard: trộm bắt được hết).
//   state.home.helpers = { [id]: { days (ngày làm tháng này, trả cuối tháng), since (tháng thuê), off (ngày nghỉ còn lại: không có mặt),
//                                   adv (tiền ứng còn trừ), advPer (trừ mỗi tháng), unpaid (ngày nghỉ không lương tháng này) } }
//   Mỗi ngày: người đang làm +1 ngày (ngày thuê tính luôn), đang nghỉ thì off−1. Cuối tháng: lương = wage × ngày / 30, trừ tiền ứng.
//   Tác dụng (các hệ khác hỏi): Helpers.has(id) đang thuê và không nghỉ · Home.partyCost × maid.party · Pets.day +maid.petBond
//   · Home.care = 0 khi có chú Sáu · Home.sang + Helpers.sang · Home.produce / trái × garden.produce · Cô Ba về chơi +maid.cobaScore.
//   Tự hẹn: nha-di-hai-tet (tháng 1, có dì Hai), nha-di-hai-ung (có dì Hai từ 2 tháng, chance mỗi tháng, nghỉ 6 tháng).
(function () {
  const U = DTC.util;
  const D = () => DTC.data.helpers;
  const S = () => DTC.state.home.helpers;
  const days = () => DTC.CONFIG.time.daysPerMonth;

  DTC.module('Helpers', {
    afterLoad(s) { this.fix(s.home); },
    newGame(s) { this.fix(s.home); },
    fix(h) { if (h && !h.helpers) h.helpers = {}; },

    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:start', () => this.month());
      DTC.on('month:end', () => this.pay());
      // hết ô tô thì tài xế nghỉ
      DTC.on('xe:change', ({ kind }) => { if (kind === 'car' && this.hired('tai-xe') && !DTC.Garage.hasCar) this.fire('tai-xe'); });
    },
    get ready() { return !!(DTC.state && DTC.state.home && DTC.state.home.helpers); },

    // ----- Tra cứu -----
    get list() { return D().list; },
    info(id) { return D().list.find(x => x.id === id); },
    hired(id) { return this.ready && !!S()[id]; },
    // đang thuê và không nghỉ phép: có tác dụng
    has(id) { const x = this.ready && S()[id]; return !!x && !(x.off > 0); },
    // đang có mặt ở nhà (theo giờ làm)
    here(id) {
      if (!this.has(id)) return false;
      const h = DTC.Clock.hour;
      return this.info(id).hours.some(([a, b]) => h >= a && h < b);
    },
    hireCheck(id) {
      const x = this.info(id);
      if (!x) return { ok: false, why: 'Không có' };
      if (this.hired(id)) return { ok: false, why: 'Đang làm' };
      if (DTC.state.home.tier < x.tier) return { ok: false, why: 'Cần ' + DTC.data.home.tiers[x.tier].name.toLowerCase(), lock: true };
      if (x.car && !DTC.Garage.hasCar) return { ok: false, why: D().noCar, lock: true };
      return { ok: true };
    },
    hire(id) {
      const c = this.hireCheck(id);
      if (!c.ok) return c;
      S()[id] = { days: 1, since: DTC.state.time.m, off: 0, adv: 0, advPer: 0, unpaid: 0 };
      DTC.emit('helper:change', { id, on: true });
      DTC.Home.checkRank();
      return { ok: true };
    },
    // Cho nghỉ: trả lương những ngày đã làm, trừ tiền ứng còn lại
    fire(id) {
      const x = S()[id];
      if (!x) return false;
      const paid = this.wageFor(id, x.days) - x.adv;
      if (paid > 0) DTC.Economy.add(-paid, 'Lương ' + this.info(id).call + ' (' + x.days + ' ngày, nghỉ làm)', 'nha.nguoi');
      delete S()[id];
      DTC.emit('helper:change', { id, on: false });
      DTC.Home.checkRank();
      return true;
    },
    wageFor(id, n) { return Math.round(this.info(id).wage * Math.max(0, n) / days() / 10000) * 10000; },
    // Lương cả tháng của người đang thuê (để hiện trong bảng, tiền mỗi tháng của nhà)
    get monthly() { return this.ready ? Object.keys(S()).reduce((n, id) => n + this.info(id).wage, 0) : 0; },

    // Lương đã làm tháng này, chưa trả (tab Tài sản: đang nợ), trừ phần ứng sẽ khấu
    get owed() {
      if (!this.ready) return 0;
      return Object.keys(S()).reduce((n, id) => { const x = S()[id], a = this.wageFor(id, x.days); return n + a - Math.min(a, x.adv ? Math.min(x.adv, x.advPer) : 0); }, 0);
    },

    // ----- Tác dụng -----
    get partyMul() { return this.has('giup-viec') ? D().maid.party : 1; },
    get petBond() { return this.has('giup-viec') ? D().maid.petBond : 0; },
    get cobaScore() { return this.has('giup-viec') ? D().maid.cobaScore : 0; },
    get driverScore() { return this.has('tai-xe') ? D().driver.cobaScore : 0; },
    get guard() { return this.has('bao-ve'); },
    get noCare() { return this.has('lam-vuon'); },
    get produceMul() { return this.has('lam-vuon') ? D().garden.produce : 1; },
    // Sang: chú Sáu chăm thì mỗi món vườn đang có +1
    get sang() {
      if (!this.has('lam-vuon')) return 0;
      return DTC.data.home.slots.filter(x => x.room === 'v' && DTC.Home.level(x.id) >= 1).length * D().garden.sang;
    },

    // ----- Mỗi ngày, mỗi tháng -----
    day() {
      if (!this.ready) return;
      for (const id of Object.keys(S())) {
        const x = S()[id];
        if (x.off > 0) { x.off--; if (x.offUnpaid) x.unpaid++; else x.days++; if (!x.off) { x.offUnpaid = false; DTC.emit('helper:back', { id }); } }
        else x.days++;
      }
    },
    month() {
      if (!this.ready || !DTC.state.home.met) return;
      const m = DTC.state.time.m, Sit = DTC.Situations, x = S()['giup-viec'];
      if (!x) return;
      if (DTC.Clock.month === 1 && x.tetM !== m && !Sit.waiting('nha-di-hai-tet')) { x.tetM = m; Sit.schedule('nha-di-hai-tet', null, null, U.int(2, 6) + 0.4); }
      else if (m - x.since >= 2 && !x.adv && m - (x.askM ?? -99) >= 6 && U.chance(D().advance.chance) && !Sit.waiting('nha-di-hai-ung')) {
        x.askM = m; x.ask = Math.round(U.int(D().advance.amount[0], D().advance.amount[1]) / 500000) * 500000;
        Sit.schedule('nha-di-hai-ung', null, null, U.int(6, 22) + 0.4);
      }
    },
    pay() {
      if (!this.ready) return;
      for (const id of Object.keys(S())) {
        const x = S()[id], info = this.info(id);
        let a = this.wageFor(id, x.days);
        const cut = Math.min(a, x.adv ? Math.min(x.adv, x.advPer) : 0);
        a -= cut; x.adv -= cut;
        if (a > 0) DTC.Economy.add(-a, 'Lương ' + info.call + ' (' + x.days + ' ngày' + (cut ? ', trừ ứng ' + U.moneyShort(cut) : '') + ')', 'nha.nguoi');
        x.days = 0; x.unpaid = 0;
      }
    },

    // ----- Tình huống -----
    get ask() { const x = this.ready && S()['giup-viec']; return x ? x.ask || 0 : 0; },
    sitEffect(e, who, ctx) {
      if (!e.helper) return false;
      const x = S()['giup-viec'];
      if (!x) { ctx.result = 'Dì Hai nghỉ làm rồi.'; return true; }
      const T = D().tet;
      switch (e.helper) {
        case 'tetGift': DTC.Economy.add(-T.lixi, 'Lì xì Tết dì Hai', 'nha.nguoi'); x.off = T.days; break;
        case 'tetPaid': x.off = T.days; break;
        case 'tetUnpaid': x.off = T.days; x.offUnpaid = true; break;
        case 'advance': DTC.Economy.add(-x.ask, 'Cho dì Hai ứng lương', 'nha.nguoi'); x.adv = x.ask; x.advPer = Math.ceil(x.ask / D().advance.months / 10000) * 10000; break;
        case 'advanceGift': DTC.Economy.add(-x.ask, 'Giúp dì Hai tiền con đi học', 'nha.nguoi'); break;
      }
      DTC.emit('helper:change', { id: 'giup-viec' });
      return true;
    },
  });
})();
