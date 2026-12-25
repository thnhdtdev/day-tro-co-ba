// Bot quán theo khu (Bước 8D quán, chạy trong trang): window.QBOT.run({ shop, mode, months, up }) → lời lỗ quán từng tháng.
//   shop: 'quan' (cơm KCN) | 'cafe' (cà phê sách Làng ĐH) | 'cantin' (căn tin Phố TT). Trang mở bằng tham số thử (?quan / ?cafe / ?cantin …),
//   quán đã có sẵn; tham số cấp / người làm chọn ở tools/bot/quan.js.
//   mode: 'dung' mình đứng quán suốt giờ mở cửa (bấm mọi thứ mỗi 1/4 giờ game) · 'vang' mình ra ngoài, người làm bán giùm.
//   norm: người làm tính cách thường · up: true thì dư tiền là nâng cấp món rẻ nhất mở được (chừa 10tr).
//   Lời quán = mọi dòng sổ nhóm 'quan' của dãy quán (bán, nguyên liệu, lương, thuê, điện…) trừ tiền nâng cấp bot bỏ ra.
(function () {
  const STEP = 1 / 60;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const S = () => DTC.state;
  const SHOP = {
    quan: { prop: 'kcn', place: 'quan', mod: () => DTC.Quan, scene: () => DTC.QuanScene, panel: () => DTC.QuanPanel },
    cafe: { prop: 'dh', place: 'cafe', mod: () => DTC.Cafe, scene: () => DTC.CafeScene, panel: () => DTC.CafePanel },
    cantin: { prop: 'tt', place: 'cantin', mod: () => DTC.Cantin, scene: () => DTC.CantinScene, panel: () => DTC.CantinPanel },
  };
  function answerModal() {
    const bar = document.getElementById('modal-buttons');
    const b = bar.querySelector('.auto-pick') || bar.children[0];
    if (b) { b.click(); return true; }
    return false;
  }
  function monthEnd() {
    const me = S().monthEnd;
    if (!me) return false;
    if (me.stage === 'rent') {
      for (const id of DTC.Rent.rooms()) {
        const r = me.results[id];
        if (!r) { DTC.Rent.knock(id); return true; }
        if (r.status === 'xinKhat' || r.status === 'neMat') { DTC.Rent.resolve(id, 'khat'); return true; }
      }
      if (DTC.Rent.rentDone) { DTC.Rent.toSummary(); return true; }
      return true;
    }
    DTC.Rent.finish();
    const box = document.getElementById('monthend'); if (box && !S().monthEnd) box.hidden = true;
    return true;
  }

  window.QBOT = {
    async run(o) {
      const X = SHOP[o.shop], M = X.mod(), t0 = performance.now(), log = [], err = [];
      const months = {}, spent = { up: 0 };
      const mk = () => S().time.m;
      // Tình trạng đầu tháng: đủ người, mở cửa, tiền, nơi đứng, chương
      const state = () => { try { return [M.crewOk ? 'đủ người' : 'thiếu ' + (M.crewMissing || []).join('/'), 'tiền ' + Math.round(S().money / 1e6) + 'tr', 'ở ' + DTC.Props.cur + '/' + DTC.Render.where, 'chương ' + DTC.Chapters.n, S().lost ? 'THUA' : '', Object.keys(S()[o.shop].staff.list).join(',')].filter(Boolean).join(' · '); } catch (e) { return e.message; } };
      const row = () => months[mk()] || (months[mk()] = { st: state(), m: mk(), cal: DTC.Clock.month, in: 0, out: 0, by: {}, days: 0, open: 0, n0: S()[o.shop].total.n, upSpent: 0 });
      DTC.on('money:change', e => {
        if (e.cat !== 'quan' || e.prop !== X.prop) return;
        const r = row();
        if (e.amount >= 0) r.in += e.amount; else r.out += e.amount;
        const k = String(e.reason || '').replace(/^[^:]*:\s*/, '').replace(/\d[\d.,]*\S*/g, '#').slice(0, 34);
        if (/^Lầu ở ghép/.test(e.reason || '')) r.lauNet = (r.lauNet || 0) + e.amount;   // lầu ở ghép: tiền giường, điện nước, sửa, tình huống
        r.by[k] = (r.by[k] || 0) + e.amount;
      });
      if (o.shop === 'quan') DTC.Quan.setAutoOrder(true);
      // o.norm: người làm tính cách "thường" (bỏ may rủi chăm / biếng để so cho công bằng)
      const norm = () => { if (o.norm) for (const w of Object.values(S()[o.shop].staff.list)) w.mood = 'thuong'; };
      norm();
      // Người làm nghỉ / bị rủ đi thì tìm người thay như người chơi (đăng nhóm), nhận người gần bậc ban đầu nhất
      const want = Object.entries(S()[o.shop].staff.list).map(([r, w]) => [r, w.tier]);
      const rehire = () => {
        const H = DTC.Hire, L = S()[o.shop].staff.list;
        for (const [role, tier] of want) {
          if (L[role]) continue;
          const cs = H.cands(role).sort((a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier) || a.wage - b.wage);
          if (cs.length) { const c = cs[0]; if (H.take(c.pid).ok) { log.push('T' + mk() + ' nhận ' + role + ' bậc ' + c.tier); norm(); } for (const x of cs.slice(1)) H.dismiss(x.pid); continue; }
          if (!H.hunt(role) && H.huntCheck(role, 'nhom').ok) { H.startHunt(role, 'nhom'); log.push('T' + mk() + ' tìm ' + role); }
        }
      };
      // Từng ngày (quán:day): cộng dồn bán / mất khách theo lý do vào tháng
      DTC.on(o.shop + ':day', e => { const r = row(), d = e.day || e; r.d = r.d || {}; for (const [k, v] of Object.entries(d)) if (typeof v === 'number') r.d[k] = (r.d[k] || 0) + v; });
      const inside = () => DTC.Render.where === X.place;
      const goIn = () => { if (!inside()) X.panel().go(X.place, true); };
      const goOut = () => { if (inside()) X.panel().go('day', true); };
      // Lầu ở ghép (o.lau): mỗi ngày nhận người hỏi ở, dọn / sửa / trưởng lầu theo kiểu; đầu tháng ghi số người, hài lòng
      const LL = DTC.QuanLau;
      if (o.lau === 'max') LL.setSplit(true);
      const lauDay = () => {
        for (const a of LL.asks.slice()) if (LL.canTake(a.id).ok) LL.take(a.id);
        if (o.lau === 'cham' || o.lau === 'max') { LL.pickAll(); LL.fixAll(); }
        if ((o.lau === 'truong' || o.lau === 'max') && !LL.truong && LL.count) LL.setTruong(LL.people[0].id);
        const r = row();
        if (!r.lau) r.lau = [];
        if (!r.lau0) { r.lau0 = 1; r.lau.push('đầu tháng ' + LL.count + ' người, hài lòng TB ' + (LL.count ? Math.round(LL.people.reduce((a, p) => a + p.happy, 0) / LL.count) : '-') + ', ăn dưới quán ×' + LL.eatMul.toFixed(2)); }
      };
      DTC.on('lau:month', e => { const r = row(); (r.lau = r.lau || []).push('cuối tháng: ' + e.n + ' người, đi ' + e.left.length + (e.left.length ? ' (' + e.left.map(x => x.why).join(',') + ')' : '') + (e.clean ? ', sạch' : '')); });
      DTC.on('situation:result', e => { if (o.lau && e.sit && /^lau-/.test(e.sit.id)) { const r = row(); (r.lau = r.lau || []).push(e.sit.id + '→' + e.choice); } });
      const m0 = mk();
      let lastDay = -1, guard = 0, i = 0, first = true, ordered = -1;
      while (mk() - m0 < o.months && guard++ < 5e6) {
        if (DTC.UI.modalOpen) { answerModal(); await sleep(0); continue; }
        if (S().monthEnd) { monthEnd(); await sleep(0); continue; }
        if (DTC.Tips && DTC.Tips.showing) document.querySelector('#tip .big-btn.small:not(.alt)')?.click();
        for (const h of [...DTC.Game.holds].filter(h => h !== 'modal' && h !== 'month')) DTC.Game.release(h);
        // Đứng quán: vào quán lúc mở cửa, bấm mọi thứ mỗi 1/4 giờ game
        if (o.mode === 'dung') { if (M.open()) goIn(); } else goOut();
        for (let k = 0; k < 15 && DTC.Game.running && !S().monthEnd && !DTC.UI.modalOpen; k++) DTC.call('update', STEP);
        const day = mk() * 100 + S().time.day;
        if (o.mode === 'dung' && inside()) {
          const sc = X.scene();
          try {
            if (o.shop === 'quan') { sc.serveAll(); sc.collectAll(); sc.cleanAll(); if (sc.counts.trash >= 3) sc.pickAll(); }
            else if (o.shop === 'cafe') { sc.payAll(); sc.serveAll(); sc.moreAll(); sc.cleanAll(); }
            else { sc.payAll(); sc.serveAll(); sc.cleanAll(); }
          } catch (e) { if (err.length < 5) err.push('scene: ' + e.message); }
        }
        if (day !== lastDay) {
          lastDay = day; row().days++;
          try { rehire(); } catch (e) { if (err.length < 5) err.push('rehire: ' + e.message); }
          if (o.lau) try { lauDay(); } catch (e) { if (err.length < 5) err.push('lau: ' + e.message); }
          // Quán cơm đứng quán: ngày đầu thiếu hàng thì chạy chợ
          if (o.shop === 'quan' && o.mode === 'dung' && first) { first = false; const need = DTC.Quan.suggest(1); if (Object.keys(DTC.Quan.fit(need)).length) DTC.Quan.rush(need); }
          if (o.up) {
            const L = M.ups.map(it => ({ id: it.id, c: M.canUp(it.id) })).filter(x => x.c.ok && S().money - x.c.next.price >= 10e6).sort((a, b) => a.c.next.price - b.c.next.price);
            for (const x of L.slice(0, 3)) { const c = M.canUp(x.id); if (!c.ok || S().money - c.next.price < 10e6) continue; const before = S().money; M.upgrade(x.id); const d = before - S().money; if (d > 0) { spent.up += d; row().upSpent += d; log.push('T' + mk() + ' nâng ' + x.id); } }
          }
        }
        // Quán cơm: vắng chủ thì phụ bếp tự đặt lúc 19 giờ (×0,8 khách). Mình đứng quán thì 19 giờ rưỡi đặt bù cho đủ khách lúc đứng
        if (o.shop === 'quan' && o.mode === 'dung' && DTC.Clock.hour >= 19.5 && ordered !== day) { ordered = day; DTC.Quan.order(DTC.Quan.suggest(1)); }
        if (++i % 40 === 0) await sleep(0);
      }
      const p = S()[o.shop];
      return {
        ms: Math.round(performance.now() - t0), log: log.slice(-20), err,
        months: Object.values(months).map(r => Object.assign(r, { net: r.in + r.out + r.upSpent })), upSpent: spent.up,
        total: p.total.n, money: S().money, rank: o.shop === 'quan' ? DTC.Quan.rank : null, star: o.shop === 'cantin' ? DTC.Cantin.star : null,
        lv: M.ups.map(it => it.id + M.lv(it.id)).join(' '),
      };
    },
  };
})();
