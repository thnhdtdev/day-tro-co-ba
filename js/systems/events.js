// Sự kiện lớn của khu phố (V2 Bước 6). Dữ liệu: data/events.js; tình huống 'ev-…' trong data/situations.js.
//   - Hẹn theo chương: tin đồn metro (cuối Chương 2), thi công metro (Chương 3), metro chạy (cuối Chương 3), mở rộng đường (Chương 4:
//     nhận bồi thường thì cổng dãy hẻm 47 hẹp lại trên cảnh, bảng tên dời vô theo: gateCut, js/gfx/scene.js gateBox).
//   - Ngẫu nhiên theo mùa: ngập lịch sử (mùa mưa), mất điện cả tuần (mùa nóng); mỗi chương tối đa một lần.
//   - Giá hợp lý nhân theo tin metro (house.js), người xem chịu chi hơn khi metro chạy (viewing.js).
//   - Ngập: nước ngập hẻm vài ngày (vẽ), phòng tầng trệt mất độ bền, hư đồ. Mất điện: tối không đèn (people.js, hood-scene.js).
//   Chương 3 (KICH-BAN-CHUONG-3.md, data/events.js metro):
//   - Mùa metro thi công (metroWork): từ lúc chọn ở ev-metro-thi-cong tới mt-xong. 8 tình huống 'mt-…' rải tháng 1–5 của chương.
//     Người xem thưa (viewing.js), tiệm tạp hoá ít khách vãng lai mà có công nhân ghé mua trưa (shop.js, shop-scene.js),
//     Trọ Xanh cũng khổ (rival.js), vài nét riêng than thêm (parts, happiness.js).
//   - Tuyến metro trên cảnh (js/gfx/metro-scene.js) theo metroStage(): trụ → dầm → cầu xong → chạy thử → chạy thật.
// state.events = { done: { id hoặc id:chương: tháng }, price: null | 'metroTin' | 'metroChay', news: [khoá], floodUntil, blackoutUntil, gen,
//                  metro: { sits: { id: tháng đã hẹn }, purifier (đã có máy lọc không khí), poachUntil, stage (thử: ép giai đoạn trên cảnh) } }
//   (ngày tuyệt đối: tháng × 30 + ngày)
(function () {
  const U = DTC.util;
  const D = () => DTC.data.events;
  const E = () => DTC.state.events;
  const MD = () => DTC.data.events.metro;
  const today = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;
  const blankMetro = () => ({ sits: {}, purifier: false, poachUntil: -1, stage: null });

  // Tình huống thi công còn hợp lúc này không (cần có ai / có gì để xảy ra)
  const fits = {
    'mt-cong-nhan': () => DTC.Viewing.emptyRooms('one').length > 0,
    'mt-cam-duong': () => DTC.Tenants.list().some(t => t.type === 'shipper' && t.leavingAt == null),
    'mt-nut-tuong': () => DTC.Tenants.list().some(t => DTC.House.floorOf(t.room) === 0 && t.leavingAt == null),
    'mt-chu-hai-ha-gia': () => DTC.Rival.open,
  };

  DTC.module('BigEvents', {
    newGame(s) { s.events = { done: {}, price: null, news: [], floodUntil: -1, blackoutUntil: -1, gen: false, metro: blankMetro() }; },
    afterLoad(s) { if (!s.events.metro) s.events.metro = blankMetro(); },

    get priceMul() { const e = DTC.state && DTC.state.events; return e && e.price ? D().priceMul[e.price] || 1 : 1; },
    get budgetMul() { const e = DTC.state && DTC.state.events; return e && e.price ? D().budgetMul[e.price] || 1 : 1; },
    get flooding() { const e = DTC.state && DTC.state.events; return !!e && today() <= e.floodUntil; },
    get blackout() { const e = DTC.state && DTC.state.events; return !!e && today() <= e.blackoutUntil; },
    get lightsOut() { return this.blackout && !E().gen; },       // dãy mình tối (không có máy phát)
    // Chương 4: đã nhận bồi thường mở rộng đường (ev-mo-duong) thì cổng dãy hẻm 47 cắt vô mấy px (0 = chưa cắt). Vẽ: scene.js gateBox
    get gateCut() { const e = DTC.state && DTC.state.events; return e && (e.news || []).includes('moDuong') ? D().moDuong.cut : 0; },
    news() {
      return (E().news || []).map(k => {
        const t = D().news[k];
        if (k === 'metroThiCong' && t && this.metroMonth >= 0) return t + ' (tháng ' + Math.min(6, this.metroMonth + 1) + '/6)';
        return t;
      }).filter(Boolean);
    },

    // ----- Chương 3: metro -----
    // Đang mùa thi công (bụi, ồn): từ lúc khởi công tới khi dỡ rào
    get metroWork() { const e = DTC.state && DTC.state.events; return !!e && (e.news || []).includes('metroThiCong'); },
    // Đã qua mùa thi công
    get metroDone() { const e = DTC.state && DTC.state.events; return !!e && ((e.news || []).includes('metroXong') || e.price === 'metroChay'); },
    get metroRunning() { const e = DTC.state && DTC.state.events; return !!e && e.price === 'metroChay'; },
    get purifier() { const e = DTC.state && DTC.state.events; return !!(e && e.metro && e.metro.purifier); },
    // Bên Trọ Xanh đang câu khách mạnh (mt-chu-hai-ha-gia, chọn Kệ): tỉ lệ nhảy trọ ×2
    get poachMul() { const e = DTC.state && DTC.state.events; return e && e.metro && e.metro.poachUntil >= DTC.state.time.m ? 2 : 1; },
    // Tháng thứ mấy của Chương 3 (0 = tháng vào chương); chưa tới Chương 3: −1; đã qua: 99
    get metroMonth() {
      const s = DTC.state, c = s && s.chapter;
      if (!c) return -1;
      return c.n === 3 ? s.time.m - c.startM : c.n > 3 ? 99 : -1;
    },
    // Tuyến metro trên cảnh: 0 chưa có · 1 trụ đầu tiên · 2 thêm trụ · 3 dầm · 4 cầu xong · 5 chạy thử · 6 chạy thật
    metroStage() {
      const e = DTC.state && DTC.state.events;
      if (!e) return 0;
      if (e.metro && e.metro.stage != null) return e.metro.stage;
      if (e.price === 'metroChay') return 6;
      const k = this.metroMonth;
      return k < 0 ? 0 : k >= 11 ? 6 : k >= 9 ? 5 : k >= 6 ? 4 : k >= 4 ? 3 : k >= 2 ? 2 : 1;
    },
    // Ảnh hưởng mùa thi công cho người xem phòng / tiệm (viewing.js, shop.js hỏi)
    get viewerCut() { return this.metroWork ? MD().viewerCut : 0; },
    get trickleMul() { return this.metroWork ? MD().trickleMul : 1; },
    typeMul(id) { return this.metroWork ? MD().typeMul[id] || 1 : this.metroRunning ? MD().runTypeMul[id] || 1 : 1; },
    get shopMul() { return this.metroWork ? MD().shopMul : this.metroRunning ? MD().runShopMul : 1; },
    // Metro chạy (Bước 2): giá mặt bằng ki-ốt, giá chỗ treo biển quảng cáo "gần ga"
    get kioskMul() { return this.metroRunning ? MD().kioskMul : this.priceMul; },
    get signMul() { return this.metroRunning ? MD().signMul : 1; },
    // Người đang trả thấp hơn hẳn giá hợp lý mới (mt-tang-gia hỏi); người đang trong hợp đồng thì giá khoá, không tính
    underpaid(t) { return t.leavingAt == null && !DTC.Contracts.active(t) && t.rent < DTC.House.fairPrice(t.room, true) * MD().underBelow; },
    // Giá anh Quân môi giới hỏi mua dãy trọ: theo số tầng
    get brokerPrice() { const M = MD().moiGioi; return M.base + (DTC.House.topFloor() - 1) * M.perFloor; },
    // Chữ {metro:…} trong tình huống
    text(f) {
      if (f === 'gia') { const v = this.brokerPrice / 1e9; return (Math.round(v * 10) / 10).toString().replace('.', ',') + ' tỷ'; }
      if (f === 'tang') return (DTC.House.topFloor() + 1) + ' tầng';
      if (f === 'thap') return DTC.Tenants.list().filter(t => this.underpaid(t)).length + ' người';
      return '';
    },
    // Giờ trưa công nhân metro ghé tiệm
    get lunchTime() { const L = MD().lunch, h = DTC.Clock.hour; return this.metroWork && h >= L.from && h < L.to; },

    // Hài lòng cuối tháng (happiness.js): nét riêng than bụi / ồn
    parts(t) {
      if (!this.metroWork) return [];
      const M = MD(), out = [];
      for (const id of t.traits) {
        if (M.traits[id]) out.push({ v: M.traits[id], why: id === 'sach-se' ? 'bụi metro bám đồ' : 'ồn công trường' });
        if (id === 'di-ung-bui' && !this.purifier) out.push({ v: M.dust, why: 'dị ứng bụi metro' });
        if (id === 'di-ca-dem') out.push({ v: M.night, why: 'ngủ ngày, ít nghe khoan' });
      }
      return out;
    },

    init() {
      DTC.on('month:start', () => this.monthStart());
      // Vào chương giữa tháng (thử nghiệm ?chuong=3): hẹn luôn chuyện tháng 0. Vào chương lúc đầu tháng thì để monthStart hẹn,
      // vì Situations bốc tình huống tháng mới (plan) chạy sau chapter:start và xoá hàng đợi.
      DTC.on('chapter:start', () => { if (DTC.state.sit.m === DTC.state.time.m) this.fixed(); });
    },

    monthStart() {
      const s = DTC.state, ev = E(), ch = s.chapter, md = DTC.Clock.monthData;
      for (const x of D().list) {
        if (!x.random) continue;
        const key = x.id + ':' + ch.n;
        if (ch.n < x.from || ev.done[key] != null || md.season !== x.season || !U.chance(x.chance)) continue;
        ev.done[key] = s.time.m;
        this.schedule(x, U.int(5, 24));
      }
      this.fixed();
      this.metroMonthStart();
      this.metroTestNews();
    },
    // Sự kiện hẹn theo chương (mỗi cái một lần)
    fixed() {
      const s = DTC.state, ev = E(), ch = s.chapter;
      for (const x of D().list) {
        if (x.random || ch.n !== x.chapter || s.time.m - ch.startM !== x.at || ev.done[x.id] != null) continue;
        ev.done[x.id] = s.time.m;
        this.schedule(x, x.day);
      }
    },
    // Sự kiện khu phố là chuyện hẻm 47: đang đứng dãy khác (Chương 4) thì vẫn gắn cho hẻm 47 (hiện như thường, hệ quả tính ở hẻm 47)
    schedule(x, day) {
      const s = DTC.state, P = DTC.Props;
      const go = () => DTC.Situations.schedule(x.sit, null, null, Math.max(day + 0.4, s.time.day + s.time.t + 0.3));
      if (P && P.ready) P.run(P.home, go); else go();
    },

    // Đầu tháng trong mùa thi công: hẹn tình huống 'mt-…' (tháng 1–5 của chương); lỡ quá tháng 6 mà chưa dỡ rào thì tự hết
    metroMonthStart() {
      const k = this.metroMonth;
      if (!this.metroWork) return;
      if (k >= 7) { this.effect({ event: 'metroXong' }); return; }
      if (k >= 1 && k <= 5) this.planSits(k);
    },
    // Tháng 9–10: tàu chạy thử (tin trong bảng Khu phố)
    metroTestNews() {
      const ev = E(), k = this.metroMonth;
      if (k >= 9 && k <= 11 && !this.metroRunning && this.metroDone && !ev.news.includes('metroThu')) ev.news.push('metroThu');
    },
    planSits(k, fast) {
      const s = DTC.state, ms = E().metro, M = MD();
      const ok = x => !fits[x.sit] || fits[x.sit]();
      const left = M.sits.filter(x => ms.sits[x.sit] == null && (fast || !x.pref || x.pref <= k));
      // Ưu tiên chuyện đúng tháng của nó, còn lại bốc ngẫu nhiên
      const rest = left.filter(x => x.pref !== k && ok(x)).map(x => [U.random(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      const pick = left.filter(x => x.pref === k && ok(x)).concat(rest);
      const remain = M.sits.filter(x => ms.sits[x.sit] == null).length;
      const n = fast ? pick.length : Math.min(M.perMonth, Math.max(1, Math.ceil(remain / Math.max(1, 6 - k))), pick.length);
      const start = Math.max(5, s.time.day + 1), days = [];
      for (const x of pick.slice(0, n)) {
        let day = start;
        for (let i = 0; i < 10; i++) { day = U.int(start, 25); if (!days.some(d => Math.abs(d - day) < 4)) break; }
        days.push(day);
        ms.sits[x.sit] = s.time.m;
        const id = x.sit === 'mt-chu-hai-ha-gia' && DTC.Rival.mode === 'hoa' ? 'mt-chu-hai-luoi' : x.sit;   // đã bắt tay chú Hai: chuyện khác
        DTC.Situations.schedule(id, null, null, fast ? s.time.day + s.time.t + 0.3 + days.length * 0.8 : day + U.rand(0.2, 0.6));
      }
      if (k >= 5 && !fast) for (const x of M.sits) if (ms.sits[x.sit] == null) ms.sits[x.sit] = -1;   // hết mùa: chuyện không hợp thì thôi
    },

    // Công nhân metro thuê ngắn hạn (mt-cong-nhan): trả trước, hết hạn tự dọn đi
    worker() {
      const s = DTC.state, W = MD().worker, room = U.pick(DTC.Viewing.emptyRooms('one'));
      if (!room || DTC.Tenants.get('cn-metro')) return false;
      const m = s.time.m, rent = Math.round(DTC.House.fairPrice(room) * W.priceMul / 10000) * 10000;
      for (const v of DTC.state.viewing.list.filter(x => x.room === room)) DTC.Viewing.remove(v, 'hetPhong', true);
      const look = DTC.Looks.random('cong-nhan', U.random, 'nam');
      const t = DTC.Tenants.add({ id: 'cn-metro', name: W.name, call: W.call, gender: 'nam', type: 'cong-nhan', age: W.age, room, rent,
        traits: ['di-ca-dem'], revealed: ['di-ca-dem'], happy: 62, look, sinceDay: s.time.day, registered: false });
      t.prepaidUntil = m + W.months - 1;
      t.leavingAt = m + W.months - 1;
      t.sudden = true;
      t.leaveReason = 'hetHan';
      DTC.Economy.add(rent * W.months, 'Công nhân metro trả trước ' + W.months + ' tháng', 'phong');
      return true;
    },

    // Thao tác tình huống: { event } · { flood } · { blackout, gen } · { rentAll } · { metro: 'purifier' | 'haGia' | 'locKhi' | 'poach' | 'worker' | 'raise' }
    effect(e) {
      const ev = E();
      if (e.event) {
        if (D().priceMul[e.event]) ev.price = e.event;
        if (!ev.news.includes(e.event)) ev.news.push(e.event);
        if (e.event === 'metroXong') ev.news = ev.news.filter(k => k !== 'metroThiCong');
        if (e.event === 'metroChay') ev.news = ev.news.filter(k => k !== 'metroTin' && k !== 'metroThiCong' && k !== 'metroXong' && k !== 'metroThu');
        if (e.event === 'metroThiCong' || e.event === 'metroXong' || e.event === 'metroChay') DTC.emit('metro:stage', { event: e.event });
        return true;
      }
      if (e.metro) {
        const M = MD(), ms = ev.metro, m = DTC.state.time.m, n = DTC.Tenants.list().length;
        if (e.metro === 'purifier') ms.purifier = true;
        else if (e.metro === 'locKhi') {
          DTC.Economy.add(-M.lockhi * n, 'Máy lọc không khí cho ' + n + ' phòng', 'tinhhuong');
          for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + 5, 0, 100);
          ms.purifier = true;
        } else if (e.metro === 'haGia') {
          // Bớt mỗi phòng có người tới hết mùa thi công (tính bằng khoản thu âm hằng tháng)
          const until = DTC.state.chapter.startM + 5;
          if (until >= m && n) DTC.state.sit.income.push({ until, amount: -M.haGia * n, label: 'Giảm giá mùa metro', who: null });
        } else if (e.metro === 'poach') ms.poachUntil = m + 1;
        else if (e.metro === 'worker') this.worker();
        else if (e.metro === 'raise') {
          // Tăng 10% người đang trả thấp
          for (const t of DTC.Tenants.list()) {
            if (!this.underpaid(t)) continue;
            const before = t.rent;
            t.rent = Math.round(t.rent * (1 + M.raise) / 10000) * 10000;
            t.priceChangedM = m;
            t.happy = U.clamp(t.happy - M.raiseGrief, 0, 100);
            DTC.emit('tenant:price', { tenant: t, delta: t.rent - before });
          }
        }
        return true;
      }
      if (e.flood) { this.flood(); return true; }
      if (e.blackout) { ev.blackoutUntil = today() + e.blackout - 1; ev.gen = !!e.gen; return true; }
      if (e.rentAll) {
        for (const t of DTC.Tenants.list()) {
          const before = t.rent;
          t.rent = Math.max(500000, t.rent + e.rentAll);
          DTC.emit('tenant:price', { tenant: t, delta: t.rent - before });
        }
        return true;
      }
      return false;
    },

    // Ngập: nước vài ngày; phòng tầng trệt mất độ bền, có thể hư một món
    flood() {
      const F = D().flood, UP = DTC.data.upgrades;
      E().floodUntil = today() + F.days - 1;
      DTC.emit('event:flood', {});
      for (const r of DTC.state.rooms) {
        if (DTC.House.floorOf(r.id) !== 0) continue;
        r.durability = U.clamp(r.durability + F.dur, 0, 100);
        if (r.tenant && r.broken.length < DTC.CONFIG.durability.maxBroken && U.chance(F.breakChance)) {
          const kind = U.pick(UP.breakdowns.filter(b => !r.broken.includes(b.id)));
          r.broken.push(kind.id);
          DTC.emit('room:break', { room: r.id, kind, tenant: DTC.Tenants.get(r.tenant) });
        }
      }
    },
  });
})();
