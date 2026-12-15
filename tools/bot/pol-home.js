// Chính sách Nhà mình: dành FRAC phần tiền dư (tiền + đã chi cho nhà − chừa) cho nhà. Ưu tiên xây cấp nhà khi mở (để dành),
// còn lại mua món / thú / đồ dùng thú / xe máy có Sang trên giá tốt nhất. FRAC theo chương: window.FRAC = [ch1, ch2, sau ch2]
window.POLICY = {
  roomUp: false,
  home(BOT) {
    const s = DTC.state, h = s.home, Hm = DTC.Home, P = DTC.Pets, G = DTC.Garage, D = DTC.data.home;
    if (!h.met && s.time.day >= 3) Hm.meet(true);
    if (!h.met) return;
    const F = window.FRAC || [0.3, 0.3, 0.3];
    const after2 = !!(s.chapter.done && s.chapter.done[2]) || DTC.Chapters.n > 2;
    const frac = DTC.Chapters.n === 1 ? F[0] : after2 ? F[2] : F[1];
    const reserve = s.debt > 0 ? 10e6 : 8e6;
    BOT.hs = BOT.hs || 0;
    const pay = fn => { const m0 = s.money; const r = fn(); BOT.hs += Math.max(0, m0 - s.money); return r; };
    let allowed = frac * (s.money + BOT.hs - reserve) - BOT.hs;
    allowed = Math.min(allowed, s.money - reserve);
    if (allowed <= 0) return;
    // 1. Cấp nhà / lô đất
    let save = 0;
    const n = h.tier + 1, T = D.tiers[n];
    if (T && h.owned && !h.build && T.ready && Hm.tierOpen(n).ok) {
      if (T.lot && Hm.lotState !== 'own') {
        if (!Hm.lotState) { const lp = D.tiers[n].lot; if (lp <= allowed && s.money >= lp) { pay(() => Hm.buyLot(false)); BOT.log.push('T' + s.time.m + ' mua lô đất'); return; } save = lp + T.price; }
      } else if (T.price <= allowed && Hm.buildCheck(n, false).ok) { pay(() => Hm.build(n, false)); BOT.log.push('T' + s.time.m + ' xây ' + T.name); return; }
      else save = T.price;
    }
    let items = allowed - save * (window.SAVE == null ? 1 : window.SAVE);
    // 2. Món có Sang
    for (let k = 0; k < 30 && items > 0; k++) {
      let best = null;
      const cand = (r, cost, go, what) => { if (cost > 0 && cost <= items && (!best || r > best.r)) best = { r, cost, go, what }; };
      for (const x of D.slots) {
        const cur = Hm.level(x.id);
        for (let L = cur + 1; L < x.lv.length; L++) if (x.lv[L].price && Hm.check(x.id, L).ok) cand(x.w * (L - cur) / Hm.cost(x.id, L), Hm.cost(x.id, L), () => Hm.buy(x.id, L), x.id + L);
      }
      if (P.room > 0) for (const [id, kd] of Object.entries(DTC.data.pets.kinds)) if (kd.price && P.canBuy(id).ok) cand(DTC.data.pets.sang.each / kd.price, kd.price, () => P.buy(id), id);
      for (const p of P.list) for (const slot of ['bed', 'toy', 'wear']) { const L = (p.gear[slot] || 0) + 1; const g = P.gearOf(p)[slot]; if (g && g.lv[L] && P.gearCheck(p, slot, L).ok) cand(1 / P.gearCost(p, slot, L), P.gearCost(p, slot, L), () => P.gearBuy(p, slot, L), p.kind + slot + L); }
      for (let i = s.home.xe.moto + 1; i < DTC.data.garage.moto.length; i++) if (G.motoCheck(i).ok) cand((DTC.data.garage.moto[i].sang - G.moto.sang) / G.motoCost(i), G.motoCost(i), () => G.buyMoto(i), 'moto' + i);
      if (!best) break;
      pay(best.go);
      items -= best.cost;
    }
  },
};
