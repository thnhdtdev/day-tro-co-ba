// Phòng xuống cấp và nâng cấp theo bậc:
//   - Cuối tháng mỗi phòng hao độ bền theo người ở (data/tenant-types.js: wear), sạch sẽ thì hao một nửa.
//   - Trong tháng, phòng có người ở thỉnh thoảng hư vặt (càng xuống cấp càng hay hư). Hư chưa sửa: buồn.
//     Người biết sửa đồ tự sửa phòng mình, thỉnh thoảng sửa giúp hàng xóm.
//   - Nâng cấp theo dòng, mỗi dòng 2–3 cấp (data/upgrades.js): từng phòng hoặc chung cả dãy.
// state: rooms[].levels = { 'lam-mat': 2, ... } (cấp hiện tại; không có = 0), rooms[].broken = [id hư vặt]
//        shared = { wifi: { level, since }, ... } (since: tháng lên cấp gần nhất, để tháng đó khỏi tính tiền wifi 2 lần)
// Sự kiện: room:break · room:fix · room:upgrade { room, line, level } · shared:upgrade { line, level }
(function () {
  const U = DTC.util, CD = DTC.CONFIG.durability, UP = DTC.data.upgrades;
  const roomLine = id => UP.room.find(l => l.id === id);
  const sharedLine = id => UP.shared.find(l => l.id === id);
  const bump = (t, n) => { if (t) t.happy = U.clamp(t.happy + n, 0, 100); };
  const loves = (t, id) => !!t && (DTC.Tenants.typeOf(t).loves || []).includes(id);

  DTC.module('Upkeep', {
    roomLine, sharedLine,

    newGame(s) {
      for (const r of s.rooms) { r.broken = []; r.levels = {}; }
      s.shared = {};
    },

    init() {
      DTC.on('day:start', () => this.daily());
    },

    // ----- Cấp hiện tại -----
    level(roomId, lineId) { return DTC.House.get(roomId).levels[lineId] || 0; },
    // Dòng nâng cấp chung đang mở (dòng có requires, như Sân thượng cần tầng 3, chỉ có khi đã xây)
    sharedLines() { return UP.shared.filter(l => !l.requires || !!DTC.state.built[l.requires]); },
    sharedLevel(lineId) { const x = DTC.state.shared[lineId]; return x ? x.level : 0; },
    // Thông tin cấp đang có / cấp kế tiếp (null nếu chưa có / đã tối đa)
    current(line, lv) { return lv > 0 ? line.levels[lv - 1] : null; },
    next(line, lv) { return line.levels[lv] || null; },

    // Giá hợp lý cộng thêm từ nâng cấp của phòng (House.fairPrice gọi)
    rentAdd(roomId) {
      const r = DTC.House.get(roomId);
      return UP.room.reduce((a, l) => a + ((this.current(l, r.levels[l.id] || 0) || {}).rentAdd || 0), 0);
    },

    // ----- Mỗi ngày: hư vặt, người biết sửa đồ tự sửa -----
    daily() {
      const s = DTC.state;
      const roof = s.built.tang3 && this.sharedInfo('san-thuong');            // vườn rau sân thượng: rau lên kệ tiệm mỗi sáng
      if (roof && roof.rau && DTC.Shop.opened) DTC.Shop.add('raunha', roof.rau);
      for (const r of s.rooms) {
        const t = r.tenant && DTC.Tenants.get(r.tenant);
        if (!t) continue;
        const p = r.durability < CD.brokenBelow ? CD.breakChance[0] : r.durability < 65 ? CD.breakChance[1] : CD.breakChance[2];
        if (r.broken.length < CD.maxBroken && U.chance(p)) {
          const kind = U.pick(UP.breakdowns.filter(b => !r.broken.includes(b.id)));
          r.broken.push(kind.id);
          DTC.emit('room:break', { room: r.id, kind, tenant: t });
        }
      }
      for (const fixer of DTC.Tenants.list()) {
        if (!fixer.traits.includes('biet-sua')) continue;
        const own = DTC.House.get(fixer.room);
        let target = null;
        if (own.broken.length && U.chance(CD.selfFixChance)) target = own;
        else if (U.chance(CD.helpFixChance)) target = s.rooms.find(r => r !== own && r.broken.length && r.tenant);
        if (!target) continue;
        const kind = target.broken.shift();
        if (target !== own) DTC.Neighbors.addRel(fixer.id, target.tenant, 1);
        if (!fixer.revealed.includes('biet-sua')) fixer.revealed.push('biet-sua');
        DTC.emit('room:fix', { room: target.id, kind: UP.breakdowns.find(b => b.id === kind), by: fixer });
      }
    },

    // ----- Sửa -----
    // Giá sửa hư vặt (V2: ông Năm dạy sửa đồ thì rẻ hơn)
    breakCost(kind) { return kind ? Math.round(kind.cost * DTC.Specials.repairMul * DTC.Hood.repairMul * DTC.Areas.fixMul / 10000) * 10000 : 0; },   // Chương 4: Phố Trung Tâm ×1,3   // ông Năm dạy sửa · thân cô Tư
    fixBreak(roomId, kindId) {
      const r = DTC.House.get(roomId), kind = UP.breakdowns.find(b => b.id === kindId);
      const cost = this.breakCost(kind);
      if (!r || !kind || !r.broken.includes(kindId) || DTC.state.money < cost) return false;
      DTC.Economy.add(-cost, 'Sửa ' + kind.name.toLowerCase() + ' ' + roomId, 'sua');
      r.broken = r.broken.filter(x => x !== kindId);
      bump(r.tenant && DTC.Tenants.get(r.tenant), 1);
      DTC.emit('room:fix', { room: roomId, kind, by: null });
      return true;
    },
    fixLeak(roomId) {
      const r = DTC.House.get(roomId);
      if (!r || !r.leak || DTC.state.money < UP.leakFix) return false;
      DTC.Economy.add(-UP.leakFix, 'Sửa trần dột ' + roomId, 'sua');
      r.leak = false;
      bump(r.tenant && DTC.Tenants.get(r.tenant), 5);
      DTC.emit('room:fix', { room: roomId, kind: { id: 'tran', name: 'Trần dột' }, by: null });
      return true;
    },
    // Sửa chữa làm lại được nhiều lần (sửa chữa cơ bản: độ bền lên 80)
    // Giá sửa chữa lớn (chú Bốn thợ sửa: rẻ hơn 20%)
    repairPrice(x) { return Math.round(x.price * DTC.Staff.repairMul * DTC.Areas.fixMul / 10000) * 10000; },
    repair(roomId, id) {
      const r = DTC.House.get(roomId), x = UP.repairs.find(p => p.id === id), price = x && this.repairPrice(x);
      if (!r || !x || DTC.state.money < price || (x.setDur && r.durability >= x.setDur)) return false;
      DTC.Economy.add(-price, x.name + ' ' + roomId, 'sua');
      if (x.setDur) r.durability = Math.max(r.durability, x.setDur);
      bump(r.tenant && DTC.Tenants.get(r.tenant), x.joy || 0);
      DTC.emit('room:fix', { room: roomId, kind: x, by: null });
      return true;
    },

    // ----- Lên cấp nâng cấp phòng -----
    upRoom(roomId, lineId) {
      const r = DTC.House.get(roomId), line = roomLine(lineId), lv = this.level(roomId, lineId), n = this.next(line, lv);
      if (!n || DTC.state.money < n.price) return false;
      DTC.Economy.add(-n.price, n.name + ' ' + roomId, 'nangcap');
      r.levels[lineId] = lv + 1;
      if (n.addDur) r.durability = Math.min(100, r.durability + n.addDur);
      const t = r.tenant && DTC.Tenants.get(r.tenant);
      bump(t, loves(t, lineId) ? UP.loveJoy : n.joy || 0);
      DTC.emit('room:upgrade', { room: roomId, line: lineId, level: lv + 1, tenant: t });
      return true;
    },

    // ----- Lên cấp nâng cấp chung -----
    upShared(lineId) {
      const s = DTC.state, line = sharedLine(lineId), lv = this.sharedLevel(lineId), n = this.next(line, lv);
      if (!n || s.money < n.price) return false;
      DTC.Economy.add(-n.price, n.name + (n.monthly ? ' (tháng đầu)' : ''), 'nangcap');
      s.shared[lineId] = { level: lv + 1, since: s.time.m };
      for (const t of DTC.Tenants.list()) bump(t, loves(t, lineId) ? UP.loveJoy : n.joy || 0);
      DTC.Reputation.recalc();
      DTC.emit('shared:upgrade', { line: lineId, level: lv + 1 });
      return true;
    },
    // Dòng trả theo tháng (wifi): ngưng hẳn
    stopShared(lineId) {
      const line = sharedLine(lineId);
      if (!line || !line.levels[0].monthly || !DTC.state.shared[lineId]) return false;
      delete DTC.state.shared[lineId];
      DTC.emit('shared:upgrade', { line: lineId, level: 0 });
      return true;
    },
    sharedInfo(lineId) { return this.current(sharedLine(lineId), this.sharedLevel(lineId)); },
    repBonus() { return UP.shared.reduce((a, l) => a + ((this.sharedInfo(l.id) || {}).repBonus || 0), 0) + (DTC.Staff ? DTC.Staff.repBonus : 0); },   // chị Út dọn vệ sinh (Chương 3)
    // Có nâng cấp nào chặn tình huống này không (Bước 6): 'mat-xe', 'mat-do', 'xe-uot', 'xe-chan'
    guards(kind) {
      return UP.shared.some(l => l.levels.slice(0, this.sharedLevel(l.id)).some(x => x.guard === kind)) || DTC.Staff.guards(kind);   // anh Khánh bảo vệ đêm
    },

    // Phần hài lòng do phòng và tiện nghi (Happiness gọi): [{ v, why }]
    parts(t) {
      const r = DTC.House.get(t.room), out = [];
      if (r.broken.length) out.push({ v: -CD.brokenGrief * r.broken.length, why: 'đồ hư chưa sửa' });
      let love = 0;
      for (const l of UP.room) {
        const lv = r.levels[l.id] || 0, cur = this.current(l, lv);
        if (!cur) continue;
        if (loves(t, l.id)) love += lv;
        else if (cur.gripe) out.push({ v: -cur.gripe, why: 'tiền điện ' + cur.name.toLowerCase() });
      }
      for (const l of UP.shared) if (loves(t, l.id)) love += this.sharedLevel(l.id);
      if (love) out.push({ v: Math.min(love, 6), why: 'tiện nghi ưng ý' });
      if (loves(t, 'wifi') && !this.sharedLevel('wifi')) out.push({ v: -2, why: 'thiếu wifi' });
      // Sân thượng (Chương 3, có tầng 3): cả dãy lên hóng gió, hưu trí mê vườn rau, Min-jun mê sân thượng
      const roof = DTC.state.built.tang3 && this.sharedInfo('san-thuong');
      if (roof) {
        if (roof.roofJoy) out.push({ v: roof.roofJoy, why: 'sân thượng hóng gió' });
        const lv = roof.roofLove && roof.roofLove[t.type];
        if (lv) out.push({ v: lv, why: 'vườn rau sân thượng' });
        if (t.special && t.special.id === 'minjun') out.push({ v: 2, why: 'mê sân thượng' });
      }
      return out;
    },

    // ----- Cuối tháng: hao độ bền, trả tiền wifi, thu tiền giặt -----
    monthEnd() {
      const s = DTC.state, rep = { wear: [], bills: [] };
      for (const r of s.rooms) {
        const t = r.tenant && DTC.Tenants.get(r.tenant);
        let w = t ? (DTC.Tenants.typeOf(t).wear || 4) + U.int(CD.wearRand[0], CD.wearRand[1]) : CD.emptyWear;
        if (t && t.traits.includes('sach-se')) w = Math.ceil(w / 2);
        w = Math.round(w * DTC.Staff.wearMul * DTC.Areas.wearMul(t));   // chị Út dọn vệ sinh: hao chậm 30% · ở ghép 3 người hao ×2
        const from = r.durability;
        r.durability = Math.max(0, r.durability - w);
        rep.wear.push({ room: r.id, from, to: r.durability });
      }
      for (const l of UP.shared) {
        const cur = this.sharedInfo(l.id);
        if (!cur) continue;
        if (cur.monthly && s.shared[l.id].since !== s.time.m) {
          DTC.Economy.add(-cur.price, 'Tiền ' + cur.name.toLowerCase(), 'nangcap');
          rep.bills.push({ name: cur.name, amount: -cur.price });
        }
        if (cur.income) {
          const n = DTC.Tenants.list().length * cur.income;
          if (n) { DTC.Economy.add(n, 'Tiền ' + l.name.toLowerCase(), 'khac'); rep.bills.push({ name: cur.name, amount: n }); }
        }
      }
      return rep;
    },
  });
})();
