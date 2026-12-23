// Căn hộ mini (Chương 3 Bước 4). Số liệu: data/apts.js. Vẽ: js/gfx/scene.js (room, r.apt). Nút: js/ui/room-panel.js.
//   - Gộp hai phòng trống kề nhau cùng tầng: phòng trái (A) giữ mã, phòng phải (B) rời state.rooms (cất trong apt.saved, như P1 làm ki-ốt).
//     Thi công 1 tháng (hai phòng đóng, phòng sát bên ồn). Xong: một căn rộng gấp đôi, giá hợp lý = 2 phòng × 1,35.
//   - Người xem căn hộ: chỉ gia đình / người nước ngoài / dân văn phòng / cặp đôi, 1–2 người, ngân sách 4–7 triệu (viewing.js).
//   - Người ở căn hộ: rộng rãi +2, hàng xóm tác động ×0,5, thiếu máy lạnh / nước nóng thì −3 mỗi món.
//   - Tách lại (khi trống): 10 triệu, 1 tháng, B quay lại với cấp nâng cấp của căn hộ.
//   Tình huống: ch-sinh-nhat, ch-giay-to (bốc ngẫu nhiên, who 'apt:kiểu') · ch-chuyen (người ở phòng đơn xin qua căn hộ trống, hẹn)
//   · ch-tach (căn hộ trống 2 tháng, Cô Ba gợi ý tách / giảm giá, hẹn).
// state.apts = { list: { A: { a, b, stage: 'build' | 'done' | 'split', untilM, saved (trạng thái phòng B), idle, cut, askedM } },
//                tach (căn hộ đang hỏi ch-tach), log: [{ m, text }] }
// Sự kiện: apt:build { apt } · apt:ready { apt } · apt:split { apt } · apt:splitDone { a, b } · apt:visaLeave { tenant }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.apts;
  const H = () => DTC.data.house;
  const A = () => DTC.state.apts;
  const cache = {};                          // bố cục gộp, giữ cùng một đối tượng (people.js so sánh bằng ===)

  const lay = id => H().rooms.find(r => r.id === id);
  const order = id => H().rooms.findIndex(r => r.id === id);

  DTC.module('Apts', {
    newGame(s) { s.apts = { list: {}, tach: null, log: [] }; },
    afterLoad(s) { if (!s.apts) this.newGame(s); },

    init() {
      // Chương 4: state.apts là của từng dãy → dãy vắng chủ cũng phải tới tháng (trước đây đứng dãy khác lúc sang tháng thì gộp / tách không bao giờ xong)
      DTC.on('month:start', () => {
        this.monthStart();
        if (DTC.Away && DTC.Away.ready) for (const id of DTC.Away.ids()) DTC.Props.run(id, () => this.monthStart());
      });
      DTC.on('viewer:accepted', ({ tenant }) => { const x = this.get(tenant.room); if (x) { x.idle = 0; x.cut = false; } });
    },

    get on() { return !!(DTC.state && DTC.state.apts) && DTC.Chapters.has(D().unlock); },
    list() { return DTC.state && DTC.state.apts ? Object.values(A().list) : []; },
    get(id) { return DTC.state && DTC.state.apts ? A().list[id] || null : null; },
    // Căn hộ có B là id (phòng phải đã gộp vào)
    ofB(id) { return this.list().find(x => x.b === id) || null; },
    isApt(id) { const x = this.get(id); return !!x && x.stage === 'done'; },
    // Đang thi công gộp / tách: không cho thuê
    closed(id) { const x = this.get(id); return !!x && x.stage !== 'done'; },
    label(id) { const x = this.get(id); return x ? 'Căn hộ ' + x.a + '–' + x.b.slice(1) : id; },
    short(id) { const x = this.get(id); return x ? x.a + '–' + x.b.slice(1) : id; },

    // Bố cục gộp (A + B), có apt: true để cảnh vẽ khác. null nếu id không phải căn hộ
    layout(id) {
      const x = this.get(id);
      if (!x) return null;
      const k = x.a + '|' + x.b, c = cache[k];
      if (c) return c;
      const a = lay(x.a), b = lay(x.b);
      return (cache[k] = Object.assign({}, a, { w: a.w + b.w, apt: true, b: x.b, half: a.w, paintB: b.paint }));
    },

    // ----- Gộp -----
    // Phòng có thể gộp với id: phòng kề trái / phải cùng tầng, đều đã xây, đều trống, chưa là căn hộ, không phải ki-ốt
    partners(id) {
      const me = lay(id);
      if (!me || !DTC.House.get(id) || this.get(id) || this.ofB(id)) return [];
      return H().rooms.filter(r => r.id !== id && r.floor === me.floor && (r.x + r.w === me.x || me.x + me.w === r.x)
        && DTC.House.get(r.id) && !this.get(r.id) && !this.ofB(r.id)).map(r => r.id);
    },
    // Lý do chưa gộp được (null = được): khoa · max · coNguoi · kiot · tien
    whyNotMerge(x, y) {
      if (!this.on) return 'khoa';
      if (this.list().length >= D().max) return 'max';
      if ([x, y].some(id => { const r = DTC.House.get(id); return !r || r.tenant; })) return 'coNguoi';
      if ([x, y].includes(DTC.data.kiosk.room) && DTC.Kiosk.active) return 'kiot';
      if (DTC.state.money < D().cost) return 'tien';
      return null;
    },
    merge(x, y) {
      if (!this.partners(x).includes(y) || this.whyNotMerge(x, y)) return false;
      const s = DTC.state, [a, b] = order(x) < order(y) ? [x, y] : [y, x];
      DTC.Economy.add(-D().cost, 'Gộp ' + a + ' + ' + b + ' thành căn hộ', 'nangcap');
      const ra = DTC.House.get(a), i = s.rooms.findIndex(r => r.id === b), rb = s.rooms[i];
      // Căn hộ giữ cấp nâng cấp cao hơn của hai phòng, độ bền trung bình
      for (const k of new Set(Object.keys(ra.levels).concat(Object.keys(rb.levels)))) ra.levels[k] = Math.max(ra.levels[k] || 0, rb.levels[k] || 0);
      ra.durability = Math.round((ra.durability + rb.durability) / 2);
      ra.leak = ra.leak || rb.leak;
      const saved = JSON.parse(JSON.stringify(rb));
      s.rooms.splice(i, 1);
      const apt = A().list[a] = { a, b, stage: 'build', untilM: s.time.m + D().months, saved, idle: 0, cut: false, askedM: -9 };
      this.moveViewers([a, b]);
      this.log('Gộp ' + a + ' + ' + b + ' thành căn hộ');
      DTC.emit('apt:build', { apt });
      return true;
    },

    // ----- Tách -----
    whyNotSplit(id) {
      const x = this.get(id);
      if (!x) return 'khong';
      if (x.stage !== 'done') return 'dang';
      if (DTC.House.get(x.a).tenant) return 'coNguoi';
      if (DTC.state.money < D().splitCost) return 'tien';
      return null;
    },
    split(id) {
      if (this.whyNotSplit(id)) return false;
      const s = DTC.state, x = this.get(id);
      DTC.Economy.add(-D().splitCost, 'Tách ' + this.label(id) + ' lại hai phòng', 'nangcap');
      Object.assign(x, { stage: 'split', untilM: s.time.m + D().months, cut: false });
      this.moveViewers([x.a]);
      this.log('Tách ' + this.label(id) + ' lại thành ' + x.a + ', ' + x.b);
      DTC.emit('apt:split', { apt: x });
      return true;
    },
    // Tách xong: trả B về state.rooms (theo thứ tự trong data/house.js), mang cấp nâng cấp của căn hộ
    finishSplit(x) {
      const s = DTC.state, ra = DTC.House.get(x.a);
      const room = Object.assign(x.saved || { id: x.b, broken: [] }, { tenant: null, levels: JSON.parse(JSON.stringify(ra.levels)), durability: ra.durability, leak: false });
      const at = s.rooms.findIndex(r => order(r.id) > order(room.id));
      s.rooms.splice(at < 0 ? s.rooms.length : at, 0, room);
      delete A().list[x.a];
      delete cache[x.a + '|' + x.b];
      if (A().tach === x.a) A().tach = null;
      this.log('Tách xong: ' + x.a + ', ' + x.b + ' lại là hai phòng');
      DTC.Viewing.batch([x.a, x.b]);
      DTC.emit('apt:splitDone', { a: x.a, b: x.b });
    },

    // Người đang xem mấy phòng này: qua phòng trống khác hợp với họ, hết thì về
    moveViewers(ids) {
      for (const v of DTC.state.viewing.list.slice()) {
        if (!ids.includes(v.room)) continue;
        const left = DTC.Viewing.roomsFor(v);
        if (left.length) v.room = U.pick(left); else DTC.Viewing.remove(v, 'hetPhong', !v.arrived);
      }
    },

    // ----- Giá -----
    // Giá hợp lý căn hộ: (giá một phòng như A) × 2 × 1,35, Cô Ba gợi ý giảm thì −10%
    priceMul(id) { const x = this.get(id); return x ? 2 * D().priceMul * (x.cut ? 1 - D().cut : 1) : 1; },

    // ----- Người xem -----
    viewerTypes() { return D().types.filter(id => { const t = DTC.data.tenantTypes.find(k => k.id === id); return t && (t.chapter || 1) <= DTC.Chapters.n; }); },

    // ----- Đầu tháng -----
    monthStart() {
      const s = DTC.state, m = s.time.m;
      if (!A()) return;
      for (const x of this.list()) {
        if (x.stage === 'build' && m >= x.untilM) {
          x.stage = 'done';
          this.log(this.label(x.a) + ' làm xong, dán giấy cho thuê căn hộ');
          DTC.Viewing.batch([x.a]);
          DTC.emit('apt:ready', { apt: x });
        } else if (x.stage === 'split' && m >= x.untilM) { this.finishSplit(x); continue; }
        if (x.stage !== 'done') continue;
        const tenant = DTC.House.get(x.a).tenant;
        x.idle = tenant ? 0 : x.idle + 1;
        if (tenant) x.cut = false;
        // Trống lâu: Cô Ba gợi ý tách lại hoặc giảm giá (mỗi căn hỏi cách nhau ít nhất 3 tháng)
        if (!tenant && x.idle >= D().idleTach && m - x.askedM >= 3 && !DTC.Situations.waiting('ch-tach')) {
          x.askedM = m; A().tach = x.a;
          DTC.Situations.schedule('ch-tach', null, null, s.time.day + U.rand(2, 6));
        }
      }
      this.movers();
      this.visa();
    },

    // Người ở phòng đơn muốn ở rộng (thăng chức, có em bé, cưới / ở chung) xin qua căn hộ trống
    // Chỉ người có tiền: kiểu người xem căn hộ (gia đình, văn phòng, nước ngoài, cặp đôi) hoặc vừa thăng chức
    wantsRoom(t) {
      const st = t.stage && t.stage.id;
      const rich = D().types.includes(t.type) || st === 'thangChuc';
      return rich && (D().moveStages.includes(st) || t.married || t.name.includes(' và ') || t.type === 'gia-dinh') && t.leavingAt == null && !this.get(t.room);
    },
    // Căn hộ đã xong, đang trống (không tính căn đang gộp / đang tách)
    freeApt() { return this.list().find(x => x.stage === 'done' && !DTC.House.get(x.a).tenant) || null; },
    // Tình huống hẹn trước (still: 'Apts' trong data/situations.js): tới giờ còn đúng hoàn cảnh không, không thì bỏ, không hiện
    //   ch-chuyen: người đó chưa báo dọn đi, chưa ở căn hộ, và còn căn hộ trống (chưa tách, chưa có người thuê) · ch-tach: căn hộ đó vẫn trống, chưa tách
    still(x, who) {
      if (x.id === 'ch-chuyen') return !!who && who.leavingAt == null && !this.get(who.room) && !!this.freeApt();
      if (x.id === 'ch-tach') { const a = this.get(A().tach); return !!a && a.stage === 'done' && !DTC.House.get(a.a).tenant; }
      return true;
    },
    movers() {
      const s = DTC.state, empty = this.list().filter(x => x.stage === 'done' && !DTC.House.get(x.a).tenant);
      if (!empty.length || DTC.Situations.waiting('ch-chuyen')) return;
      const list = DTC.Tenants.list().filter(t => this.wantsRoom(t) && t.aptAskM !== s.time.m - 1 && !(t.aptAskM > s.time.m - 4));
      if (!list.length || !U.chance(0.6)) return;
      const t = U.pick(list);
      t.aptAskM = s.time.m;
      DTC.Situations.schedule('ch-chuyen', t.id, null, s.time.day + U.rand(3, 10));
    },
    // ch-giay-to làm qua loa: tháng sau 20% dọn đi
    visa() {
      const m = DTC.state.time.m;
      for (const t of DTC.Tenants.list()) {
        if (t.visaRisk == null || t.visaRisk >= m) continue;
        const go = t.leavingAt == null && U.chance(D().visaLeave);
        delete t.visaRisk;
        if (!go) continue;
        t.leavingAt = m; t.sudden = true;
        DTC.emit('apt:visaLeave', { tenant: t });
      }
    },

    // ----- Hài lòng -----
    parts(t) {
      const x = this.get(t.room), out = [];
      if (x && x.stage === 'done') {
        out.push({ v: D().roomy, why: 'căn hộ rộng rãi' });
        for (const n of D().needs) if (DTC.Upkeep.level(t.room, n.line) < n.lv) out.push({ v: -D().needGrief, why: n.why });
      }
      // Đang đục tường gộp / tách: phòng sát bên (cùng tầng hoặc ngay trên / dưới) ồn
      const busy = this.list().filter(y => y.stage !== 'done');
      if (busy.some(y => y.a !== t.room && DTC.House.closeness(t.room, y.a) >= DTC.CONFIG.neighbors.verticalFactor)) out.push({ v: -D().noise, why: 'đục tường làm căn hộ' });
      return out;
    },
    // Hàng xóm tác động ít hơn khi ở căn hộ
    neighborMul(t) { return this.isApt(t.room) ? D().neighborMul : 1; },

    // ----- Tình huống: { apt: 'move' | 'split' | 'cut' | 'visaRisk' } -----
    sitEffect(e, who, ctx) {
      if (!e.apt) return false;
      const s = DTC.state;
      if (e.apt === 'move' && who) {
        const x = this.freeApt();
        if (!x) {                                          // mở lại ván giữa chừng mà căn hộ đã tách / có người: báo, không đổi gì
          if (ctx) ctx.result = 'Căn hộ không còn trống (đang tách lại hoặc đã có người thuê). ' + (who.call ? who.call.charAt(0).toUpperCase() + who.call.slice(1) : 'Họ') + ' đành ở lại phòng cũ.';
          return true;
        }
        const from = who.room;
        DTC.House.get(from).tenant = null;
        DTC.House.get(x.a).tenant = who.id;
        who.room = x.a;
        who.rent = Math.round(DTC.House.fairPrice(x.a) * (1 - D().moveCut) / 50000) * 50000;
        who.happy = U.clamp(who.happy + 6, 0, 100);
        x.idle = 0; x.cut = false;
        DTC.emit('tenant:move', { tenant: who, from, to: x.a });
        DTC.Viewing.batch([from]);
      } else if (e.apt === 'split') {
        const id = A().tach, why = id ? this.whyNotSplit(id) : 'khong';
        if (!why) this.split(id);
        else if (ctx) ctx.result = why === 'tien' ? 'Chưa đủ ' + U.moneyShort(D().splitCost) + ' để tách. Thôi để căn hộ vậy, có tiền rồi tính (bấm vào căn hộ để tách).'
          : why === 'coNguoi' ? 'Ủa, căn hộ vừa có người thuê rồi. Khỏi tách!' : 'Căn hộ đang thi công rồi.';
      } else if (e.apt === 'cut') {
        const x = this.get(A().tach);
        if (x) x.cut = true;
      } else if (e.apt === 'visaRisk' && who) who.visaRisk = s.time.m;
      return true;
    },
    // Chữ cho tình huống: {canHo:ten} {canHo:gia} {canHo:giaMoi}
    text(f) {
      const t = this.get(A().tach);
      const x = (t && t.stage === 'done' && !DTC.House.get(t.a).tenant ? t : null) || this.freeApt() || t || this.list()[0];
      if (!x) return '';
      if (f === 'ten') return this.label(x.a);
      const fair = DTC.House.fairPrice(x.a);
      if (f === 'gia') return U.moneyShort(fair);
      if (f === 'giaMoi') return U.moneyShort(Math.round(fair * (1 - D().moveCut) / 50000) * 50000);
      if (f === 'giam') return U.moneyShort(Math.round(fair * (1 - D().cut) / 10000) * 10000);
      return '';
    },

    log(text) { const L = A().log; L.push({ m: DTC.state.time.m, text }); if (L.length > 20) L.shift(); },
  });
})();
