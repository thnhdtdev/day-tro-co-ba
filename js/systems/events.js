// Sự kiện lớn của khu phố (V2 Bước 6). Dữ liệu: data/events.js; tình huống 'ev-…' trong data/situations.js.
//   - Hẹn theo chương: tin đồn metro (cuối Chương 2), thi công metro (Chương 3), metro chạy (cuối Chương 3), mở rộng đường (Chương 4).
//   - Ngẫu nhiên theo mùa: ngập lịch sử (mùa mưa), mất điện cả tuần (mùa nóng); mỗi chương tối đa một lần.
//   - Giá hợp lý nhân theo tin metro (house.js), người xem chịu chi hơn khi metro chạy (viewing.js).
//   - Ngập: nước ngập hẻm vài ngày (vẽ), phòng tầng trệt mất độ bền, hư đồ. Mất điện: tối không đèn (people.js, hood-scene.js).
// state.events = { done: { id hoặc id:chương: tháng }, price: null | 'metroTin' | 'metroChay', news: [khoá], floodUntil, blackoutUntil, gen }
//   (ngày tuyệt đối: tháng × 30 + ngày)
(function () {
  const U = DTC.util;
  const D = () => DTC.data.events;
  const E = () => DTC.state.events;
  const today = () => DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day;

  DTC.module('BigEvents', {
    newGame(s) { s.events = { done: {}, price: null, news: [], floodUntil: -1, blackoutUntil: -1, gen: false }; },

    get priceMul() { const e = DTC.state && DTC.state.events; return e && e.price ? D().priceMul[e.price] || 1 : 1; },
    get budgetMul() { const e = DTC.state && DTC.state.events; return e && e.price ? D().budgetMul[e.price] || 1 : 1; },
    get flooding() { const e = DTC.state && DTC.state.events; return !!e && today() <= e.floodUntil; },
    get blackout() { const e = DTC.state && DTC.state.events; return !!e && today() <= e.blackoutUntil; },
    get lightsOut() { return this.blackout && !E().gen; },       // dãy mình tối (không có máy phát)
    news() { return (E().news || []).map(k => D().news[k]).filter(Boolean); },

    init() { DTC.on('month:start', () => this.monthStart()); },

    monthStart() {
      const s = DTC.state, ev = E(), ch = s.chapter, md = DTC.Clock.monthData;
      for (const x of D().list) {
        if (x.random) {
          const key = x.id + ':' + ch.n;
          if (ch.n < x.from || ev.done[key] != null || md.season !== x.season || !U.chance(x.chance)) continue;
          ev.done[key] = s.time.m;
          this.schedule(x, U.int(5, 24));
        } else {
          if (ch.n !== x.chapter || s.time.m - ch.startM !== x.at || ev.done[x.id] != null) continue;
          ev.done[x.id] = s.time.m;
          this.schedule(x, x.day);
        }
      }
    },
    schedule(x, day) {
      const s = DTC.state;
      DTC.Situations.schedule(x.sit, null, null, Math.max(day + 0.4, s.time.day + s.time.t + 0.3));
    },

    // Thao tác tình huống: { event } · { flood } · { blackout, gen } · { rentAll }
    effect(e) {
      const ev = E();
      if (e.event) {
        if (D().priceMul[e.event]) ev.price = e.event;
        if (!ev.news.includes(e.event)) ev.news.push(e.event);
        if (e.event === 'metroChay') ev.news = ev.news.filter(k => k !== 'metroTin' && k !== 'metroThiCong');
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
