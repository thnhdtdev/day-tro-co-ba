// Tình huống trong tháng: đọc data/situations.js, mỗi tháng bốc 2–4 cái hợp với người đang ở, rải vào các ngày.
// Tới lúc thì báo 'situation:show' (giao diện hiện hộp chọn, game dừng). Tình huống có hạn: để sau được,
// quá hạn thì tự chọn lựa chọn lười (lazy). Hệ quả là danh sách thao tác (xem đầu data/situations.js).
// state.sit = {
//   m: tháng đã bốc, queue: [{ key, id, at }] chờ tới giờ, pending: [{ key, id, who, due }] đang chờ chủ trọ (để sau),
//   open: [inst] hộp đang mở chưa chọn (tắt trang lúc đó thì mở lại hiện lại, không mất chuyện),
//   done: { id: [tháng...] }, doneWho: { 'id|người': true },
//   ongoing: [{ until, v, to, why, who }] hài lòng hằng tháng, income: [{ until, amount, label }] thu hằng tháng }
// V2: tình huống có scheduled: true không bốc ngẫu nhiên, chỉ hiện khi được hẹn (Situations.schedule, life.js),
//     kèm đúng người (who) và có thể thêm người thứ hai (other, chữ {nguoiKia}, to: 'other').
// Chương 4 (nhiều dãy, Bước 3B): mỗi mục hàng chờ ghi prop = dãy lúc bốc / hẹn. Tới giờ mà mình không đứng dãy đó thì
//     js/systems/away.js (Away.fire) lo: quản lý gọi / chờ mình tới / tự xử. inst.prop: hệ quả chạy trên dữ liệu dãy đó
//     (Situations.within đổi chỗ tạm). Dãy vắng chủ cũng được bốc 1–2 tình huống mỗi tháng (Away.remoteOk).
(function () {
  const U = DTC.util;
  const S = () => DTC.state.sit;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const DATA = () => DTC.data.situations;
  const byId = id => DATA().find(x => x.id === id);

  // ----- Ai liên quan -----
  // Tình huống hẹn trước có still: 'Mô-đun' → tới giờ hỏi DTC[Mô-đun].still(sit, who) còn đúng hoàn cảnh không (vd căn hộ đã tách thì thôi)
  function stillOk(sit, who) { const M = sit.still && DTC[sit.still]; return !M || !M.still || M.still(sit, who) !== false; }
  function candidates(sit) {
    const s = DTC.state, all = DTC.Tenants.list().filter(t => t.leavingAt == null);
    const [kind, arg] = (sit.who || 'none').split(':');
    let list;
    switch (kind) {
      case 'tenant': list = all.filter(t => t.id === arg); break;
      case 'type': list = all.filter(t => t.type === arg); break;
      case 'trait': list = all.filter(t => t.traits.includes(arg)); break;
      case 'any': list = all; break;
      case 'worn': list = all.filter(t => { const r = DTC.House.get(t.room); return r.leak || r.durability < 50; }); break;
      case 'long': list = all.filter(t => t.id === 'bac-sau' || s.time.m - t.since >= 5); break;
      case 'underpaid': list = all.filter(t => DTC.BigEvents.underpaid(t)); break;   // Chương 3: người trả thấp hơn hẳn giá metro
      case 'apt': list = all.filter(t => DTC.Apts.isApt(t.room) && (!arg || t.type === arg)); break;   // Chương 3: người ở căn hộ (apt:kiểu)
      default: return [null];
    }
    if (sit.minStay) list = list.filter(t => s.time.m - t.since >= sit.minStay);
    if (sit.groundOnly) list = list.filter(t => DTC.House.floorOf(t.room) === 0);
    if (sit.notRoomFlag) list = list.filter(t => !(DTC.House.get(t.room).flags || {})[sit.notRoomFlag]);
    if (sit.oncePer === 'who') list = list.filter(t => !S().doneWho[sit.id + '|' + t.id]);
    if (sit.notType) list = list.filter(t => !sit.notType.includes(t.type));
    if (sit.unmarried) list = list.filter(t => !t.married);
    if (sit.couple) list = list.filter(t => t.name.includes(' và '));
    return list;
  }

  function eligible(sit) {
    const s = DTC.state, m = s.time.m, md = DTC.Clock.monthData, done = S().done[sit.id] || [];
    if (sit.fixed || sit.scheduled) return false;
    if (sit.once && done.length) return false;
    if (sit.cooldown && done.some(x => m - x < sit.cooldown)) return false;
    if (sit.minM != null && m < sit.minM) return false;
    if (sit.maxM != null && m > sit.maxM) return false;
    if (sit.season && !sit.season.includes(md.season)) return false;
    if (sit.needEmpty && DTC.Viewing.emptyRooms('one').length < (sit.needEmpty === true ? 1 : sit.needEmpty)) return false;
    if (sit.area && !(DTC.Props.ready && DTC.Props.cur === sit.area)) return false;   // Chương 4 Bước 4B: tình huống riêng khu (dãy đó)
    if (sit.cal && !sit.cal.includes(DTC.Clock.month)) return false;                  // tháng lịch (1–12)
    if (sit.quan && !(DTC.Quan && DTC.Quan.sitOk(sit))) return false;
    if (sit.lau && !(DTC.QuanLau && DTC.QuanLau.sitOk(sit))) return false;   // lầu ở ghép trên quán cơm KCN (Bước 4)
    if (sit.cafe && !(DTC.Cafe && DTC.Cafe.sitOk(sit))) return false;
    if (sit.cantin && !(DTC.Cantin && DTC.Cantin.sitOk(sit))) return false;
    if (sit.oc && !(DTC.Oc && DTC.Oc.sitOk(sit))) return false;     // quán ốc chú Hai (Bước 5): đang hùn, đứng hẻm 47 / Trọ Xanh, có người dính chuyện…   // căn tin Phố TT (Bước 7E1): đã thuê, máy pha, chưa có hợp đồng…   // cà phê sách Làng ĐH (Bước 6D2): đã sang quán, mùa thi, còn giữ kệ…   // quán theo khu (KICH-BAN-QUAN.md): đã sang quán đủ quanMonths tháng, chuyện chị Lụa…
    if (sit.skipIfGuard && DTC.Upkeep.guards(sit.skipIfGuard)) return false;
    if (sit.unlock && !DTC.Chapters.has(sit.unlock)) return false;
    if (sit.hoodBelow != null && !(DTC.Hood.on && DTC.Hood.rep < sit.hoodBelow)) return false;
    if (sit.roof && !(s.built.tang3 && DTC.Upkeep.sharedLevel('san-thuong') >= sit.roof)) return false;   // Chương 3: cấp Sân thượng
    if (sit.minPeople && DTC.Tenants.list().length < sit.minPeople) return false;
    if (sit.nightGate && DTC.Staff.nightGate) return false;   // có anh Khánh bảo vệ đêm: khỏi gõ cổng
    return candidates(sit).length > 0;
  }

  // ----- Chữ: {ai} {phong} {a} {b} {nguoiKia} · ki-ốt: {chuTiem} {tiem} -----
  function fill(text, who, other) {
    if (!text) return '';
    const parts = who && who.name.includes(' và ') ? who.name.split(' và ') : [];
    return text.replace(/\{ai\}/g, who ? who.call : '').replace(/\{phong\}/g, who ? who.room : '')
      .replace(/\{nguoiKia\}/g, other ? other.call : '')
      .replace(/\{a\}/g, parts[0] || '').replace(/\{b\}/g, parts[1] || '')
      .replace(/\{chuTiem\}/g, () => DTC.Kiosk.ownerCall).replace(/\{tiem\}/g, () => DTC.Kiosk.shopName)
      .replace(/\{ct:(\w+):(\w+)\}/g, (_, id, f) => DTC.Spots.text(id, f)).replace(/\{hui:(\w+)\}/g, (_, f) => DTC.Hui.text(f)).replace(/\{pet:(\w+)\}/g, (_, f) => DTC.Pets.text(f)).replace(/\{xe:(\w+)\}/g, (_, f) => DTC.Garage.text(f)).replace(/\{nha:(\w+)\}/g, (_, f) => DTC.Home.text(f)).replace(/\{chuyen:(\w+)\}/g, (_, f) => DTC.HomeStory.text(f)).replace(/\{metro:(\w+)\}/g, (_, f) => DTC.BigEvents.text(f)).replace(/\{canHo:(\w+)\}/g, (_, f) => DTC.Apts.text(f)).replace(/\{nl:(\w+)\}/g, (_, f) => DTC.Staff.text(f)).replace(/\{tn:(\w+)\}/g, (_, f) => DTC.Hire.text(f)).replace(/\{tx:(\w+)\}/g, (_, f) => DTC.Rival.text(f)).replace(/\{ql:(\w+)\}/g, (_, f) => DTC.Away.text(f)).replace(/\{mg:(\w+)\}/g, (_, f) => DTC.Milestone.text(f)).replace(/\{ban:(\w+)\}/g, (_, f) => DTC.Branch.text(f)).replace(/\{quan:(\w+)\}/g, (_, f) => DTC.Quan.text(f)).replace(/\{lau:(\w+)\}/g, (_, f) => DTC.QuanLau.text(f)).replace(/\{cafe:(\w+)\}/g, (_, f) => DTC.Cafe.text(f)).replace(/\{cantin:(\w+)\}/g, (_, f) => DTC.Cantin.text(f)).replace(/\{roof:(\w+)\}/g, (_, f) => DTC.CantinRoof.text(f)).replace(/\{oc:(\w+)\}/g, (_, f) => DTC.Oc.text(f))
      .replace(/^./, c => c.toUpperCase());
  }

  // ----- Áp dụng hệ quả -----
  function targets(to, who, other) {
    const all = DTC.Tenants.list();
    if (!to || to === 'who') return who ? [who] : [];
    if (to === 'other') return other && DTC.Tenants.get(other.id) ? [other] : [];
    if (to === 'all') return all;
    if (to === 'others') return all.filter(t => !who || t.id !== who.id);
    if (to === 'neighbors') return who ? all.filter(t => DTC.Neighbors.adjacent(who.room, t.room)) : [];
    const [k, v] = to.split(':');
    if (k === 'type') return all.filter(t => t.type === v);
    if (k === 'trait') return all.filter(t => t.traits.includes(v) && (!who || t.id !== who.id));
    if (k === 'floor') return all.filter(t => DTC.House.floorOf(t.room) === +v);
    if (to === 'nhau' && who) {                                 // nhóm nhậu: người rủ + tối đa 2 người thân nhất (quan hệ từ 0, không rủ người già, nhà có con nhỏ)
      const pals = all.filter(t => t.id !== who.id && !['huu-tri', 'gia-dinh'].includes(t.type) && DTC.Neighbors.rel(who.id, t.id) >= 0).sort((a, b) => DTC.Neighbors.rel(who.id, b.id) - DTC.Neighbors.rel(who.id, a.id) || (a.id < b.id ? -1 : 1));
      return [who].concat(pals.slice(0, 2));
    }
    return [];
  }

  function apply(effects, who, ctx) {
    const s = DTC.state, m = s.time.m;
    for (const e of effects || []) {
      if (DTC.Life.effect(e, who, ctx)) continue;              // thao tác cuộc đời (V2): merge, helped, rentCut, party, contract
      if (DTC.Specials.effect(e, who, ctx)) continue;          // chuỗi chuyện người đặc biệt (V2): { sp, set / add / end / op }
      if (DTC.Hood.effect(e, who, ctx)) continue;              // khu phố (V2): { hood: n } uy tín · { close: { người: n } } thân
      if (DTC.Rival.effect(e, who, ctx)) continue;             // Trọ Xanh (V2 Bước 6): { rival: { rep, rel, mode } } · { loseViewers }
      if (DTC.BigEvents.effect(e, who, ctx)) continue;         // sự kiện lớn (V2 Bước 6): { event } · { flood } · { blackout, gen } · { rentAll }
      if (DTC.Kiosk.sitEffect(e, who, ctx)) continue;             // ki-ốt mặt bằng (V2): { kiosk: 'cut' | 'raise' | 'extend' | 'quit' | … } · { kioskChance, yes, no }
      if (DTC.Apts.sitEffect(e, who, ctx)) continue;              // căn hộ mini (Chương 3): { apt: 'move' | 'split' | 'cut' | 'visaRisk' }
      if (DTC.Staff.sitEffect(e, who, ctx)) continue;             // người làm dãy trọ (Chương 3): { staff: 'raise' | 'napCut' | 'tetHalf' | … }
      if (DTC.Hire.sitEffect(e, who, ctx)) continue;
      if (DTC.Branch.sitEffect(e, who, ctx)) continue;
      if (DTC.Away.sitEffect(e, who, ctx)) continue;
      if (DTC.Locals.sitEffect(e, who, ctx)) continue;
      if (DTC.Milestone.sitEffect(e, who, ctx)) continue;         // Chương 4 Bước 6A anh Quân hỏi mua: { mg: 'giu' | 'ban' | 'cho' | 'im' | 'coba' | 'thoi' }            // Chương 4 Bước 4C hàng xóm chính khu mới: { local: { coHoa: n } } thân
      if (DTC.QuanLau.sitEffect(e, who, ctx)) continue;           // lầu ở ghép: { lau: 'matDen' | 'onQuiet' | 'tamLam' | 'chapDay' | 'tetGiu' | 'ctAll' | … }
      if (DTC.Quan.sitEffect(e, who, ctx)) continue;              // quán theo khu: { quan: 'sang' | 'cho' }
      if (DTC.Cantin.sitEffect(e, who, ctx)) continue;
      if (DTC.Oc.sitEffect(e, who, ctx)) continue;                // quán ốc chú Hai: { oc: 'hun' | 'thue' | 'cho' }            // căn tin văn phòng Phố TT: { cantin: 'thue' | 'cho' }
      if (DTC.Cafe.sitEffect(e, who, ctx)) continue;              // cà phê sách Làng ĐH: { cafe: 'giu' | 'dep' | 'cho' }
      if (DTC.Areas.sitEffect(e, who, ctx)) continue;             // Chương 4 Bước 4B tình huống khu: { area: 'nhapHoc' | 'ghep' | 'quiet' | 'heGiu' | 'khat' | 'veQue' | 'pccc' | 'congTy' | … }              // Chương 4 Bước 3B: { away: 'nganLen' | 'nganO' | 'phatQua' | 'phatO' }            // Chương 4 bàn giao dãy thứ hai: { c4: 'giuRe' | 'xoaNo' | 'suaNgay' | … }              // tìm người / người làm lên bậc: { tn: 'up' | 'noUp' | 'hoc' | 'giu' | 'noiChuyen' | 'thaDi' | 'nhanChau' | … }
      if (DTC.Spots.sitEffect(e, who, ctx)) continue;             // cho thuê chỗ trống: { spot, op } · { spotHaggle, yes, no }
      if (DTC.Hui.sitEffect(e, who, ctx)) continue;               // chơi hụi: { hui: 'join' | 'decline' | 'take' } · { huiTrue, yes, no }
      if (DTC.Pets.sitEffect(e, who, ctx)) continue;              // thú cưng nhà mình: { pet: 'adopt' | 'later' | 'trap' | 'wantCat' | 'contest' }
      if (DTC.HomeStory.sitEffect(e, who, ctx)) continue;         // chuyện nhà mình (Bước 6): { story: 'trom' | 'tiktok' | 'bong' | 'thuY' | 'lacTim' | 'meoKeep' | 'vetTeach' | … }
      if (DTC.Home.sitEffect(e, who, ctx)) continue;              // nhà mình: { xom: n } Thân xóm · { nhaMoney: n }
      if (DTC.Garage.sitEffect(e, who, ctx)) continue;            // xe nhà mình: { xe: 'keepOld' | 'sellOld' | 'plateKeep' | 'plateSell' | 'plateAuction' | 'lock2' | 'lend' | 'give' }
      if (DTC.Helpers.sitEffect(e, who, ctx)) continue;           // người làm nhà mình: { helper: 'tetGift' | 'tetPaid' | 'tetUnpaid' | 'advance' | 'advanceGift' }
      // Rẽ nhánh theo uy tín khu phố / thân với hàng xóm / quan hệ chú Hai; { result } đổi câu kết quả
      if (e.ifHood != null) { apply(DTC.Hood.rep >= e.ifHood ? e.yes : e.no, who, ctx); continue; }
      if (e.ifClose) { apply((DTC.Locals.closeOf(e.ifClose[0]) ?? DTC.Hood.close(e.ifClose[0])) >= e.ifClose[1] ? e.yes : e.no, who, ctx); continue; }
      if (e.ifRel != null) { apply(DTC.Rival.rel >= e.ifRel ? e.yes : e.no, who, ctx); continue; }
      if (e.ifRep != null) { apply(s.rep >= e.ifRep ? e.yes : e.no, who, ctx); continue; }   // Chương 3: tx-review-war (từ 4 sao thì thắng)
      if (e.result != null) { ctx.result = fill(e.result, who, ctx.other); continue; }
      if (e.money) DTC.Economy.add(e.money, ctx.title, 'tinhhuong');
      if (e.happy) for (const t of targets(e.to, who, ctx.other)) t.happy = U.clamp(t.happy + e.happy, 0, 100);
      if (e.rel) {
        if (e.to === 'pairs') { const L = DTC.Tenants.list(); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) DTC.Neighbors.addRel(L[i].id, L[j].id, e.rel); }
        else if (who) for (const t of targets(e.to, who, ctx.other)) DTC.Neighbors.addRel(who.id, t.id, e.rel);
      }
      if (e.rep) DTC.Reputation.shift(e.rep);
      if (e.flag) s.flags[e.flag] = e.value != null ? e.value : true;
      if (e.evict && who) DTC.Tenants.evict(who.id);
      if ((e.leaveAt != null || e.leaveIn != null) && who && !who.evicted) {
        const at = e.leaveIn != null ? m + e.leaveIn : Math.max(m, e.leaveAt);
        if (!(who.loyalUntil >= at) && (who.leavingAt == null || who.leavingAt > at)) who.leavingAt = at;
      }
      if (e.rent && who) who.rent = Math.max(500000, who.rent + e.rent);
      if (e.dur && who) { const r = DTC.House.get(who.room); r.durability = U.clamp(r.durability + e.dur, 0, 100); }
      if (e.durAll) for (const r of s.rooms) r.durability = U.clamp(r.durability + e.durAll, 0, 100);
      if (e.fixLeak && who) DTC.House.get(who.room).leak = false;
      if (e.reveal && who && who.traits.includes(e.reveal) && !who.revealed.includes(e.reveal)) who.revealed.push(e.reveal);
      if (e.removeTrait && who) { who.traits = who.traits.filter(x => x !== e.removeTrait); who.revealed = who.revealed.filter(x => x !== e.removeTrait); }
      if (e.review) {
        const by = e.review === 'who' ? who : U.pick(DTC.Tenants.list());
        if (by) DTC.Reviews.post(by, e.review === 'good' ? 'tot' : e.review === 'bad' ? 'xau' : null);
      }
      if (e.deal && who) who.deal = { m, kind: e.deal };
      if (e.ongoing) S().ongoing.push({ until: m + e.ongoing.months - 1, v: e.ongoing.v, to: e.ongoing.to, why: e.ongoing.why, who: who && who.id });
      if (e.income) S().income.push({ until: m + e.income.months - 1, amount: e.income.amount, label: fill(e.income.label, who), who: who && who.id });
      if (e.roomFlag && who) { const r = DTC.House.get(who.room); r.flags = Object.assign({}, r.flags, { [e.roomFlag]: true }); }
      if (e.loyal && who) { who.loyalUntil = m + e.loyal; if (!who.evicted) who.leavingAt = null; }
      if (e.split != null && who) DTC.Story.splitCouple(who, e.split);
      if (e.mystery) DTC.Story.mysteryTenant();
      if (e.lixi) DTC.Economy.add(-e.lixi * DTC.Tenants.list().length, 'Lì xì Tết', 'tinhhuong');
      if (e.registerCheck) ctx.result = DTC.Story.registerCheck();
      if (e.chance != null) apply(U.chance(e.chance) ? e.yes : e.no, who, ctx);
    }
  }

  // Lựa chọn có bản khác khi chủ trọ có ô tô (Bước 5C, nhà mình): { car: { label, cost, effects, result } } đè lên lựa chọn gốc
  //   Bước 7C: có tài xế mà lựa chọn là chở đi viện (car.hospital) thì anh Tài lái: +driver.hospital vui, thêm câu
  const variant = c => {
    if (!(c && c.car && DTC.Garage && DTC.Garage.hasCar)) return c;
    const v = Object.assign({}, c, c.car), dr = DTC.data.helpers.driver;
    if (c.car.hospital && DTC.Helpers && DTC.Helpers.has('tai-xe'))
      Object.assign(v, { label: v.label + dr.label, effects: v.effects.concat({ happy: dr.hospital, to: 'who' }), result: v.result + dr.result });
    return v;
  };

  const newKey = () => (S().nextKey = (S().nextKey || 1) + 1);
  // Chương 4: dãy đang đứng (lúc bốc / hẹn), gắn vào mục hàng chờ. inst của dãy khác dãy đang đứng: away(inst)
  const propNow = () => (DTC.Props && DTC.Props.ready ? DTC.Props.cur : null);
  const tag = (q, prop) => { if (prop) q.prop = prop; return q; };
  const away = inst => !!(inst && inst.prop && DTC.Props.ready && DTC.Props.has(inst.prop) && inst.prop !== DTC.Props.cur);

  DTC.module('Situations', {
    newGame(s) {
      s.sit = { m: -1, queue: [], pending: [], done: {}, doneWho: {}, ongoing: [], income: [], nextKey: 1 };
      this.plan();
    },

    // Bản lưu cũ / tháng chưa bốc. Tắt trang lúc hộp tình huống đang mở: hiện lại (sau màn hình đầu)
    afterLoad(s) {
      this.plan();
      const open = (s.sit.open || []).filter(i => byId(i.id) && this.within(i, () => (!i.who || DTC.Tenants.get(i.who)) && (!i.other || DTC.Tenants.get(i.other))));
      s.sit.open = [];
      if (!open.length) return;
      const show = () => { if (DTC.state !== s) return; for (const inst of open) { s.sit.open.push(inst); this.within(inst, () => DTC.emit('situation:show', { inst, sit: byId(inst.id), who: inst.who ? DTC.Tenants.get(inst.who) : null })); } };
      setTimeout(() => {
        if (!(DTC.Title && DTC.Title.isOpen)) { show(); return; }
        const off = DTC.on('title:close', () => { off(); setTimeout(show, 0); });
      }, 0);
    },
    // Tình huống id còn đang chờ (hẹn, đang mở, để sau, chờ mình tới dãy kia)
    waiting(id) { const sit = S(); return [sit.queue, sit.open || [], sit.pending, DTC.Away ? DTC.Away.waits() : []].some(L => L.some(x => x.id === id)); },
    // Chạy fn trên dữ liệu dãy của inst (inst.prop; đang đứng đó thì chạy luôn)
    within(inst, fn) { return away(inst) ? DTC.Props.run(inst.prop, fn) : fn(); },
    // Mở lại việc để sau (chip): chuyển từ "để sau" sang "đang mở"
    reopen(inst) {
      const sit = S();
      sit.pending = sit.pending.filter(p => p.key !== inst.key);
      (sit.open = sit.open || []).push(inst);
    },

    init() {
      DTC.on('month:start', () => this.plan());
      DTC.on('day:start', () => this.checkDeadlines());
      DTC.on('month:end', () => this.flushPending());
    },

    // Bốc tình huống cho tháng này (một lần mỗi tháng)
    plan() {
      const s = DTC.state, sit = S(), m = s.time.m;
      if (sit.m === m) return;
      sit.m = m;
      sit.queue = [];
      const here = propNow();
      for (const x of DATA()) if (x.fixed && x.fixed.m === m && !(sit.done[x.id] || []).length) sit.queue.push(tag({ key: newKey(), id: x.id, at: x.fixed.at }, here));
      const from = Math.max(3, s.time.day + 1);          // chỉ rải vào những ngày còn lại của tháng
      this.pick(DATA().filter(eligible), from > 25 ? 0 : U.int(2, 4), from, here);
      // Chương 4: dãy vắng chủ cũng có chuyện (ít hơn), tới giờ thì quản lý gọi / tự xử (js/systems/away.js)
      if (from <= 25 && DTC.Away && DTC.Away.ready) for (const id of DTC.Away.ids())
        DTC.Props.run(id, () => this.pick(DATA().filter(x => eligible(x) && DTC.Away.remoteOk(x)), U.int(1, 2), from, id));
      sit.queue.sort((a, b) => a.at - b.at);
    },
    // Bốc n tình huống trong pool (theo weight), rải cách nhau ít nhất 3 ngày từ ngày from
    pick(pool, n, from, prop) {
      const sit = S(), days = sit.queue.filter(q => q.prop === prop).map(q => Math.floor(q.at));
      while (n-- > 0 && pool.length) {
        const w = pool.map(x => x.oc && DTC.Oc ? DTC.Oc.weight(x) : (typeof x.weight === 'function' ? x.weight() : x.weight) || 1);   // quán ốc: Oc.weight   // weight hàm: tuỳ lúc (lầu: khoá cửa thì ít mất đồ)
        let r = U.random() * w.reduce((a, b) => a + b, 0), i = 0;
        for (; i < pool.length; i++) { r -= w[i]; if (r <= 0) break; }
        const pick = pool.splice(Math.min(i, pool.length - 1), 1)[0];
        let day;
        const lo = Math.min(27, Math.max(from, pick.dayFrom || 0));   // dayFrom: chuyện cuối tháng (kcn-khat)
        for (let k = 0; k < 10; k++) { day = U.int(lo, 27); if (!days.some(d => Math.abs(d - day) < 3)) break; }
        if (pick.cantin && !pick.rooftop && DTC.Cantin) while (DTC.Cantin.weekend(day)) day = day >= 26 ? day - 1 : day + 1;   // căn tin: cuối tuần toà vắng, dời qua ngày thường
        days.push(day);
        const at = pick.dayAt || [0.15, 0.6];                         // dayAt: phần ngày xảy ra (quán ốc: lúc vừa dọn hàng 17h–18h30)
        sit.queue.push(tag({ key: newKey(), id: pick.id, at: day + U.rand(at[0], at[1]) }, prop));
      }
    },

    update() {
      const sit = S();
      if (!sit.queue.length || now() < sit.queue[0].at) return;
      const q = sit.queue.shift(), x = byId(q.id);
      if (!x) return;
      // Chương 4: chuyện của dãy mình không đứng
      if (q.prop && DTC.Props.ready && DTC.Props.has(q.prop) && q.prop !== DTC.Props.cur) { DTC.Away.fire(q, x); return; }
      this.fire(q, x);
    },
    // Cho một mục hàng chờ xảy ra trên dữ liệu đang đứng (extra: xem trigger). Trả true nếu có xảy ra
    fire(q, x, extra) {
      // Tình huống hẹn trước: đúng người đó (đi rồi thì thôi)
      if (q.who) {
        const who = DTC.Tenants.get(q.who), other = q.other ? DTC.Tenants.get(q.other) : null;
        if (!who || (q.other && !other)) return false;
        if (!stillOk(x, who)) return false;
        this.trigger(x, who, other, extra);
        return true;
      }
      // Ai liên quan: chọn lúc xảy ra (người có thể đã đổi); không còn ai hợp thì bỏ
      const list = candidates(x);
      if (!list.length) return false;
      const who = list[0] === null ? null : U.pick(list);
      if (!stillOk(x, who)) return false;
      this.trigger(x, who, null, extra);
      return true;
    },

    // Hẹn một tình huống cho đúng người, vào lúc at (ngày + phần ngày) tháng này
    schedule(id, whoId, otherId, at) {
      const sit = S();
      sit.queue.push(tag({ key: newKey(), id, at: Math.max(at, DTC.state.time.day + DTC.state.time.t + 0.1), who: whoId, other: otherId || null }, propNow()));
      sit.queue.sort((a, b) => a.at - b.at);
    },

    // extra (Chương 4, js/systems/away.js): { inst: thêm vào inst (prop, call, near, by), decide(x, inst) → chọn luôn không hỏi }
    trigger(x, who, other, extra) {
      const s = DTC.state, sit = S(), m = s.time.m, ex = extra || {};
      (sit.done[x.id] = sit.done[x.id] || []).push(m);
      if (who) sit.doneWho[x.id + '|' + who.id] = true;
      const inst = Object.assign({ key: newKey(), id: x.id, who: who && who.id, other: other ? other.id : null }, ex.inst);
      const remote = (text, i) => DTC.emit('situation:remote', { inst, sit: x, who, title: fill(x.title, who, other), text,
        choice: i != null ? this.label(x, x.choices[i], who, other).replace(/ \([^)]*\)$/, '') : null });
      // Có nâng cấp chặn: tự giải quyết đẹp
      if (x.guard && x.guarded && DTC.Upkeep.guards(x.guard)) {
        const ctx = { title: fill(x.title, who), result: fill(x.guarded.result, who) };
        apply(x.guarded.effects, who, ctx);
        if (ex.decide) remote(ctx.result);
        else DTC.emit('situation:result', { inst, sit: x, who, text: ctx.result, good: true });
        return;
      }
      if (x.auto) {
        const ctx = { title: fill(x.title, who), result: '' };
        apply(x.effects, who, ctx);
        if (ex.decide) remote(ctx.result);
        else DTC.emit('situation:show', { inst, sit: x, who, auto: true, result: ctx.result });
        return;
      }
      if (ex.decide) {                                     // dãy vắng chủ: quản lý tự xử / chọn lười, chỉ báo tin
        const i = ex.decide(x, inst);
        remote(this.choose(inst, i), i);
        return;
      }
      if (x.deadline) inst.due = s.time.day + x.deadline;
      (sit.open = sit.open || []).push(inst);            // đang mở, chưa chọn: lưu lại phòng khi tắt trang
      DTC.emit('situation:show', { inst, sit: x, who });
    },

    // Chủ trọ chọn lựa chọn thứ i. Trả câu kết quả.
    choose(inst, i) {
      if (away(inst)) return this.within(inst, () => this.choose(inst, i));
      const x = byId(inst.id), who = inst.who ? DTC.Tenants.get(inst.who) : null;
      S().pending = S().pending.filter(p => p.key !== inst.key);
      S().open = (S().open || []).filter(p => p.key !== inst.key);
      if (!x || (inst.who && !who)) return '';
      const c = variant(x.choices[i]);
      const other = inst.other ? DTC.Tenants.get(inst.other) : null;
      const ctx = { title: fill(x.title, who, other), result: fill(c.result, who, other), other };
      apply(c.effects, who, ctx);
      DTC.emit('situation:result', { inst, sit: x, who, choice: i, text: ctx.result });
      return ctx.result;
    },

    // Để sau (chỉ tình huống có hạn)
    later(inst) {
      S().open = (S().open || []).filter(p => p.key !== inst.key);
      if (!S().pending.some(p => p.key === inst.key)) S().pending.push(inst);
      DTC.emit('situation:pending', inst);
    },

    // Quá hạn: tự chọn lựa chọn lười
    checkDeadlines() {
      const day = DTC.state.time.day;
      for (const p of S().pending.slice()) if (day > p.due) this.autoLazy(p);
    },
    flushPending() { for (const p of S().pending.slice()) this.autoLazy(p); },
    autoLazy(p) {
      if (away(p)) return this.within(p, () => this.autoLazy(p));
      const x = byId(p.id), pick = DTC.Staff.bestChoice(x, p), i = pick != null ? pick : Math.max(0, x.choices.findIndex(c => c.lazy));   // quản lý chọn giùm chuyện nhỏ
      const text = this.choose(p, i);
      DTC.emit('situation:expired', { inst: p, sit: x, text });
    },

    pending() { return S().pending; },
    info(inst) {
      if (away(inst)) return this.within(inst, () => this.info(inst));
      const x = byId(inst.id), who = inst.who ? DTC.Tenants.get(inst.who) : null, other = inst.other ? DTC.Tenants.get(inst.other) : null;
      return { sit: x, who, other, title: fill(x.title, who, other), say: fill(x.say, who, other) };
    },
    // Áp dụng một danh sách thao tác (khu phố, tiệc… dùng chung)
    apply(effects, who, ctx) { apply(effects, who, ctx || { title: '', result: '' }); },
    label(x, c, who, other) { c = variant(c); return fill(c.label, who, other) + (c.cost ? ' (' + U.moneyShort(c.cost) + ')' : ''); },
    fill,
  });
})();
