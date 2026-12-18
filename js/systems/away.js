// Dãy vắng chủ chạy ngầm (Chương 4 Bước 3A, KICH-BAN-CHUONG-4.md mục "Dãy mình không đứng").
//   Mình đứng dãy nào thì dãy đó chạy đầy đủ như cũ. Dãy kia (Props.owned khác Props.cur) tính gọn, không vẽ:
//   - Mỗi ngày (day:start): người làm của dãy đó đi làm (tính ngày công), phòng trống có khả năng cho thuê (có quản lý: giá 95–100%
//     giá hợp lý theo bậc; không có: khả năng ×0,4, giá 85%), phòng có người thỉnh thoảng hư vặt (có thợ sửa thì sửa liền, không thì để đó).
//   - Cuối tháng (month:end): trả lương người làm dãy đó. Lúc tổng kết (Rent.toSummary gọi month()): quản lý thu tiền (người hay khất trả
//     70%, bậc Giỏi trở lên 90%; không có quản lý: thu 60%, còn lại thành nợ), hài lòng như thường (+ "chủ trọ bỏ bê" −2 khi không có
//     quản lý), báo dọn đi / dọn đi, hao độ bền, wifi. Kết quả thành khối "Quản lý thu" trong bảng tổng kết (state.monthEnd.away).
//   - Hẻm 47 và Trọ Xanh cùng hẻm (Props.alley): mình đứng bên này vẫn đi qua gõ cửa được → coi như có người coi (thu đủ, không bỏ bê).
//   Dừng khi vắng chủ: chuyện cuộc đời, người đặc biệt, người cũ quay lại, tình huống, gõ cửa từng phòng, tiệc (không gọi các hệ thống đó).
//   Mọi việc chạy trên dữ liệu dãy kia bằng Props.run (đổi chỗ tạm), Props.sim = id lúc đó (People không dựng người, UI không báo).
// state.away = { log: { id: { in: [{ call, room, rent }], fix: tiền, broke: số món, wage: lương } } } (xoá khi sang tháng)
// Sự kiện: away:rent { id, tenant, price }
(function () {
  const U = DTC.util;
  const P = () => DTC.data.props;
  const C = {
    rentDay: 0.12,            // phòng trống mỗi ngày: khả năng có người thuê (có quản lý, sao 3,5): trống chừng 8 ngày
    noMgr: 0.4,               // không có quản lý: khả năng × này
    price: [0.95, 0.97, 0.99, 1],   // giá cho thuê theo bậc quản lý (data/hire.js tiers)
    nearPrice: 0.97,          // cùng hẻm (mình chạy qua lại)
    noMgrPrice: 0.85,
    payAsk: [0.7, 0.7, 0.9, 0.9],   // người hay khất trả bao nhiêu khi quản lý thu (theo bậc)
    payNoMgr: 0.6,
    neglect: -2,              // hài lòng mỗi tháng khi không ai coi
  };
  const r10k = n => Math.round(n / 10000) * 10000;
  const r50 = n => Math.round(n / 50000) * 50000;

  DTC.module('Away', {
    C,
    newGame(s) { s.away = { log: {} }; },
    afterLoad(s) { if (!s.away) this.newGame(s); },

    init() {
      DTC.on('day:start', () => this.day());
      DTC.on('month:end', () => this.payStaff());
      DTC.on('month:start', () => { if (DTC.state.away) DTC.state.away.log = {}; });
    },

    get ready() { return !!(DTC.state && DTC.state.away && DTC.Props.ready); },
    // Các dãy đang vắng chủ
    ids() { return this.ready ? DTC.Props.owned.filter(id => id !== DTC.Props.cur) : []; },
    log(id) { const L = DTC.state.away.log; return L[id] || (L[id] = { in: [], fix: 0, broke: 0, wage: 0 }); },
    // Cùng hẻm với chỗ mình đang đứng (hẻm 47 ↔ Trọ Xanh)
    near(id) { return DTC.Props.alley(id) && DTC.Props.inAlley; },
    // Quản lý của dãy id: { call, tier, look } hoặc null (gọi được cả khi không đứng ở đó)
    manager(id) {
      if (!DTC.Props.has(id)) return null;
      const st = DTC.Props.of(id).staff, x = st && st.list && st.list.quanly;
      return x ? { call: x.call, tier: x.tier || 0, look: x.look, name: x.name } : null;
    },
    // Đang chạy ngầm dãy này: có người coi không (quản lý hoặc mình ở cùng hẻm)
    watched(id) { return !!this.manager(id) || this.near(id); },
    // Thêm vào hài lòng (happiness.js parts) khi đang tính cho dãy vắng chủ
    parts() {
      const id = DTC.Props.sim;
      if (!id || !this.ready || this.watched(id)) return [];
      return [{ v: C.neglect, why: 'chủ trọ bỏ bê' }];
    },

    // ----- Mỗi ngày -----
    day() {
      for (const id of this.ids()) DTC.Props.run(id, () => this.dayFor(id));
    },
    dayFor(id) {
      const s = DTC.state, mgr = this.manager(id), near = this.near(id), L = this.log(id);
      for (const x of Object.values((s.staff && s.staff.list) || {})) x.days = (x.days || 0) + 1;   // người làm đi làm (ngày công)
      // Phòng trống: có người thuê
      const repMul = U.clamp(s.rep / 3.5, 0.5, 1.3), mul = mgr || near ? 1 : C.noMgr;
      for (const room of DTC.Viewing.emptyRooms('one')) {
        if (!U.chance(C.rentDay * repMul * mul)) continue;
        const v = DTC.Viewing.seed(room), fair = DTC.House.fairPrice(room);
        const want = r50(fair * (mgr ? C.price[Math.min(mgr.tier, C.price.length - 1)] : near ? C.nearPrice : C.noMgrPrice));
        const max = DTC.Viewing.maxPrice(v, room, true, 0), price = Math.min(want, max);
        if (price < fair * 0.75) continue;
        s.viewing.list.push(v);
        const t = DTC.Viewing.accept(v, room, price, true, 0);
        L.in.push({ call: t.call, room: DTC.House.label ? DTC.House.label(room) : room, rent: price });
        DTC.emit('away:rent', { id, tenant: t, price });
      }
      // Hư vặt: có thợ sửa thì sửa liền
      const CD = DTC.CONFIG.durability, UP = DTC.data.upgrades;
      for (const r of s.rooms) {
        if (!r.tenant || r.broken.length >= CD.maxBroken) continue;
        const p = r.durability < CD.brokenBelow ? CD.breakChance[0] : r.durability < 65 ? CD.breakChance[1] : CD.breakChance[2];
        if (!U.chance(p)) continue;
        const kind = U.pick(UP.breakdowns.filter(b => !r.broken.includes(b.id)));
        if (DTC.Staff.has('tho')) {
          const cost = DTC.Hire.freeFix(kind.id) ? 0 : r10k(DTC.Upkeep.breakCost(kind) * DTC.Staff.breakMul);
          if (cost) DTC.Economy.add(-cost, DTC.Staff.callOf('tho') + ' sửa ' + kind.name.toLowerCase() + ' ' + r.id + ' (' + DTC.Props.short(id) + ')', 'sua');
          L.fix += cost;
        } else { r.broken.push(kind.id); L.broke++; }
      }
    },

    // ----- Cuối tháng: lương người làm dãy vắng chủ (Staff.pay chỉ trả dãy đang đứng) -----
    payStaff() {
      for (const id of this.ids()) DTC.Props.run(id, () => {
        const before = DTC.state.money;
        DTC.Staff.pay();
        this.log(id).wage += before - DTC.state.money;
      });
    },

    // ----- Tổng kết: quản lý thu tiền, hài lòng, dọn đi, hao độ bền. Trả mảng khối cho bảng tổng kết -----
    month() {
      const out = [];
      for (const id of this.ids()) out.push(DTC.Props.run(id, () => this.monthFor(id)));
      return out;
    },
    monthFor(id) {
      const mgr = this.manager(id), near = this.near(id), L = this.log(id);
      let got = 0, owed = 0, asked = 0;
      for (const t of DTC.Tenants.list()) {
        const due = DTC.Rent.due(t);
        let rate = 1;
        if (!near) {
          if (!mgr) rate = C.payNoMgr;
          else if (U.chance(DTC.Rent.askChance(t))) { rate = C.payAsk[Math.min(mgr.tier, C.payAsk.length - 1)]; asked++; }
        }
        const paid = r10k(due * rate), repaid = rate >= 1 ? t.owedAmount || 0 : 0;
        if (paid + repaid) DTC.Economy.add(paid + repaid, 'Tiền phòng ' + t.room + ' (' + DTC.Props.short(id) + (near ? '' : mgr ? ', ' + mgr.call + ' thu' : ', không ai quản lý') + ')', 'phong');
        got += paid + repaid;
        if (repaid) { t.owedAmount = 0; t.owedMonths = 0; }
        if (due > paid) { t.owedAmount = (t.owedAmount || 0) + (due - paid); t.owedMonths = (t.owedMonths || 0) + 1; owed += due - paid; }
      }
      const rep = DTC.Happiness.monthEnd();
      const up = DTC.Upkeep.monthEnd();
      const rooms = DTC.state.rooms;
      return {
        id, name: DTC.Props.title(id), short: DTC.Props.short(id), mgr: mgr ? mgr.call : null, mgrLook: mgr ? mgr.look : null, near,
        full: rooms.filter(r => r.tenant).length, rooms: rooms.length, got, owed, asked,
        newIn: L.in.slice(), fix: L.fix, broke: rooms.reduce((a, r) => a + r.broken.length, 0), wage: L.wage,
        notices: rep.notices.map(n => n.call), left: rep.left.map(n => n.call), stays: rep.stays.map(n => n.call),
        bills: up.bills.reduce((a, b) => a + b.amount, 0), repFrom: rep.repFrom, repTo: rep.repTo,
      };
    },
  });
})();
