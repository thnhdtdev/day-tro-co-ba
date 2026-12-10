// Thú cưng trong cảnh Nhà mình (place 'home'): chỉ vẽ ở nhà mình, không bao giờ ra dãy trọ.
//   Mèo: đi lại trong nhà, nằm cửa sổ, nóc tủ lạnh, ghế salon (cạnh chủ trọ buổi tối), yên xe trong sân (khi xe ở nhà),
//        chơi đồ chơi, tối ngủ ổ (thân ≥ 60 thì hay ngủ ké chân giường chủ trọ). Ổ + đồ chơi: góc phòng khách (con 1), dưới bàn làm việc (con 2).
//   Chim: lồng treo trước sân, sáng hót (nốt nhạc bay), tối trùm áo lồng (nếu có).
//   Bấm vào thú cưng → 'pet:tap' (vuốt + mở thẻ, js/ui/pet-panel.js). Vuốt có tim bay lên.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const U = DTC.util;
  const FLOOR = 160;
  const CORNER = [{ bed: 58, toy: 57 }, { bed: 168, toy: 180, small: true }];
  const CAGE = { x: 19, y: 119 };
  const FRIDGE = [8, 13, 22, 24, 24];
  const now = () => performance.now() / 1000;
  const P = () => DTC.Pets;
  const actors = {};
  const floats = [];

  const clock = () => DTC.state.time.day * 24 + DTC.Clock.hour;
  const cornerOf = p => CORNER[Math.max(0, P().cats.indexOf(p))] || CORNER[0];

  // Chọn việc kế tiếp cho mèo: { x, y, pose, dur (giờ) }
  function pick(p, a) {
    const h = DTC.Clock.hour, own = DTC.HomeScene.owner, home = DTC.HomeScene.ownerHome, c = cornerOf(p), g = p.gear;
    const bedSpot = () => ({ x: c.bed + 5, y: FLOOR - (g.bed <= 1 ? DTC.PetArt.bedTop[g.bed] : 0), pose: 'sleep', dur: 1 });
    if (h >= 22.6 || h < 6) {
      if (home && own.at === 'bed' && p.bond >= 60 && (a.nightBed ??= U.chance(0.6))) {
        const L = DTC.Home.level('ng-giuong');
        return { x: 145 - P().cats.indexOf(p) * 4, y: FLOOR - DTC.HomeArt.ART['ng-giuong'].head[L] + 1, pose: 'sleep', dur: 1 };
      }
      return bedSpot();
    }
    a.nightBed = undefined;
    if (home && own.at === 'kitchen' && U.chance(0.7)) return { x: 234 - P().cats.indexOf(p) * 6, y: FLOOR, pose: 'sit', dur: 0.5 };
    if (home && own.at === 'sofa' && p.bond >= 40 && U.chance(0.7)) return { x: 76 + P().cats.indexOf(p) * 12, y: 150, pose: 'loaf', dur: 1 };
    const opts = [
      [3, () => ({ x: U.rand(48, 250), y: FLOOR, pose: U.pick(['sit', 'loaf', 'stand']), dur: U.rand(0.4, 1.2) })],
      [2, () => ({ x: 134, y: 135, pose: 'loaf', dur: U.rand(0.8, 2) })],
      [g.bed ? 2 : 1, () => Object.assign(bedSpot(), { dur: U.rand(0.8, 2) })],
    ];
    const fr = DTC.Home.level('bep-lanh');
    if (fr >= 1) opts.push([2, () => ({ x: 247, y: FLOOR - FRIDGE[fr], pose: 'loaf', dur: U.rand(0.8, 2) })]);
    if (home && own.at !== 'sofa') opts.push([1, () => ({ x: 79, y: 150, pose: 'sleep', dur: U.rand(0.8, 1.5) })]);
    if (home) opts.push([2, () => ({ x: 21, y: 155, pose: 'loaf', dur: U.rand(0.6, 1.5) })]);        // yên xe trong sân
    if (g.toy >= 3 && !c.small) opts.push([3, () => ({ x: c.toy + 7, y: FLOOR - 29, pose: 'loaf', dur: U.rand(0.6, 1.5) })]);
    else if (g.toy) opts.push([2, () => ({ x: c.toy + 6, y: FLOOR, pose: 'play', dur: U.rand(0.3, 0.8) })]);
    let r = U.rand(0, opts.reduce((n, o) => n + o[0], 0));
    for (const o of opts) { r -= o[0]; if (r <= 0) return o[1](); }
    return opts[0][1]();
  }

  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    const list = P().cats;
    for (const id of Object.keys(actors)) if (!list.some(p => p.id === id)) delete actors[id];
    for (const p of list) {
      let a = actors[p.id];
      if (!a) {                                   // mới vào nhà / vừa mở ván: đặt ngay chỗ
        a = actors[p.id] = { x: 0, y: FLOOR, dir: 1, pose: 'sit', plan: null, until: 0, walk: 0, jump: null };
        a.plan = pick(p, a); a.until = clock() + a.plan.dur; a.x = a.plan.x; a.y = a.plan.y; a.pose = a.plan.pose;
        continue;
      }
      if (clock() >= a.until || clock() < a.until - 30) { a.plan = pick(p, a); a.until = clock() + a.plan.dur; }
      move(a, dt);
    }
  }
  function move(a, dt) {
    const T = a.plan;
    if (a.jump) {                                 // nhảy lên / xuống: cung 0,35 giây
      a.jump.k += dt / 0.35;
      const k = Math.min(1, a.jump.k);
      a.y = a.jump.y0 + (a.jump.y1 - a.jump.y0) * k - Math.sin(k * Math.PI) * 6;
      a.x = a.jump.x0 + (a.jump.x1 - a.jump.x0) * k;
      if (k >= 1) { a.y = a.jump.y1; a.x = a.jump.x1; a.jump = null; }
      a.pose = 'stand';
      return;
    }
    const near = Math.abs(a.x - T.x) < 0.6;
    if (near && Math.abs(a.y - T.y) < 0.5) {      // tới nơi
      a.x = T.x; a.y = T.y;
      a.pose = T.pose === 'play' ? (Math.floor(now() * 3) % 2 ? 'walk0' : 'sit') : T.pose;
      if (T.pose === 'play') a.dir = Math.floor(now() * 0.8) % 2 ? 1 : -1;
      return;
    }
    if (a.y < FLOOR - 0.5 && !near) { a.jump = { k: 0, x0: a.x, y0: a.y, x1: a.x + (T.x > a.x ? 4 : -4), y1: FLOOR }; return; }   // đang trên cao: nhảy xuống trước
    if (near) { a.jump = { k: 0, x0: a.x, y0: a.y, x1: T.x, y1: T.y }; return; }                                              // dưới chân chỗ cao: nhảy lên
    const sp = 14 * DTC.CONFIG.people.walkMul * dt, d = T.x - a.x;
    a.x += Math.sign(d) * Math.min(Math.abs(d), sp);
    a.dir = d > 0 ? 1 : -1;
    a.walk += dt;
    a.pose = Math.floor(a.walk * 8) % 2 ? 'walk0' : 'walk1';
  }

  // ---------- Vẽ ----------
  function heart(g, x, y, a) {
    g.globalAlpha = a;
    R(g, x, y, 2, 1, '#e5534b'); R(g, x + 3, y, 2, 1, '#e5534b'); R(g, x - 1, y + 1, 7, 1, '#e5534b'); R(g, x, y + 2, 5, 1, '#e5534b'); R(g, x + 1, y + 3, 3, 1, '#c8443a'); R(g, x + 2, y + 4, 1, 1, '#c8443a');
    R(g, x, y + 1, 1, 1, '#f28b84');
    g.globalAlpha = 1;
  }
  function note(g, x, y, a) {
    g.globalAlpha = a;
    R(g, x + 2, y, 1, 4, '#3a2a22'); R(g, x + 3, y, 2, 1, '#3a2a22'); R(g, x, y + 3, 3, 2, '#3a2a22');
    g.globalAlpha = 1;
  }
  function draw(g) {
    if (!DTC.state || !DTC.state.home) return;
    const t = now(), cats = P().cats, h = DTC.Clock.hour;
    // ổ và đồ chơi
    cats.forEach((p, i) => {
      const c = CORNER[i];
      if (!c) return;
      DTC.PetArt.toy(g, p.gear.toy, c.toy, FLOOR, c.small);
      DTC.PetArt.bed(g, p.gear.bed, c.bed, FLOOR);
    });
    // chim: giá treo + lồng trước sân
    const b = P().bird;
    if (b) {
      R(g, CAGE.x + 6, 117, 42 - CAGE.x - 6, 1, '#5b5866'); R(g, 40, 116, 2, 3, '#5b5866');
      DTC.PetArt.cage(g, b, CAGE.x, CAGE.y, t, DTC.Clock.night > 0.6 && b.gear.wear > 0);
      if (h >= 5.5 && h < 9 && DTC.Clock.night < 0.6 && (b.bond >= 50 || Math.floor(t / 4) % 3 === 0)) {
        for (let k = 0; k < 2; k++) { const u = ((t * 0.6) + k * 0.5) % 1; note(g, CAGE.x + 10 + k * 4 + Math.sin(u * 6) * 2, CAGE.y - 2 - u * 12, 1 - u); }
      }
    }
    // mèo
    for (const p of cats) {
      const a = actors[p.id];
      if (!a) continue;
      DTC.PetArt.cat(g, p, a.x, a.y, a.pose, a.dir, t);
      if (a.pose === 'sleep' && Math.floor(t * 0.8 + p.id.length) % 3 === 0) {
        g.fillStyle = '#ffffff'; g.font = '6px "VT323", monospace'; g.textBaseline = 'top';
        g.fillText('z', a.x + 3, a.y - 10 - (t % 1) * 3);
      }
    }
    // tim bay lên khi vuốt
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i], k = (t - f.at) / 1.4;
      if (k >= 1) { floats.splice(i, 1); continue; }
      heart(g, f.x - 2 + Math.sin(k * 8) * 1.5, f.y - k * 14, 1 - k * k);
    }
  }
  function where(p) {
    const a = actors[p.id];
    if (a) return { x: a.x, y: a.y };
    return { x: CAGE.x + 6, y: CAGE.y + 8 };
  }

  DTC.module('PetScene', {
    place: 'home',
    init() {
      DTC.Render.layer('nha-thu', 19, draw, 'home');
      DTC.on('pet:pet', ({ pet }) => {
        const w = where(pet);
        for (let k = 0; k < 3; k++) floats.push({ x: w.x + (k - 1) * 4, y: w.y - 12 - k * 2, at: now() + k * 0.15 });
      });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { for (const id of Object.keys(actors)) delete actors[id]; });
    },
    update,
    tap(x, y) {
      if (!DTC.state || !DTC.state.home) return false;
      for (const p of P().cats.slice().reverse()) {
        const a = actors[p.id];
        if (a && x >= a.x - 8 && x <= a.x + 8 && y >= a.y - 14 && y <= a.y + 1) { DTC.emit('pet:tap', { id: p.id }); return true; }
      }
      const b = P().bird;
      if (b && x >= CAGE.x - 1 && x <= CAGE.x + 14 && y >= CAGE.y - 1 && y <= CAGE.y + 17) { DTC.emit('pet:tap', { id: b.id }); return true; }
      return false;
    },
    where,
  });
})();
