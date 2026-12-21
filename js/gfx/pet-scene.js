// Thú cưng trong cảnh Nhà mình (place 'home'): chỉ vẽ ở nhà mình, không bao giờ ra dãy trọ.
//   Mèo: đi lại trong nhà, nằm cửa sổ, nóc tủ lạnh, ghế salon (cạnh chủ trọ buổi tối), yên xe trong sân (khi xe ở nhà),
//        chơi đồ chơi, tối ngủ ổ (thân ≥ 60 thì hay ngủ ké chân giường chủ trọ). Ổ + đồ chơi: góc phòng khách (con 1), dưới bàn làm việc (con 2).
//   Chó: chuồng + đồ chơi ngoài sân (con 1 bên trái, con 2 bên phải). Chủ trọ ở nhà thì đi theo chủ, ngồi / nằm cạnh;
//        chủ đi vắng thì nằm canh cổng, lòng vòng trong sân, ngủ trưa trước chuồng; tối ngủ ở chuồng (thân ≥ 60 hay ngủ chân giường).
//   Chim: lồng 1 treo trước sân, lồng 2 treo trần phòng khách; sáng hót (nốt nhạc bay), tối trùm áo lồng (nếu có).
//   Thỏ, rùa (Bước 3): chuồng / chậu ở góc sân xi măng trước phòng ngủ, lòng vòng gần đó, tối vô ngủ; rùa bò chậm, hay rụt cổ.
//        Sáo, vẹt biết nói ('pet:say'): bóng chữ trên lồng.
//   Nhà phố (Bước 5, nhà cấp 2+): không thấy trong nhà nữa → mèo ở hiên trước nhà, ban công lầu 1 (đi qua nhà thì hiện luôn chỗ mới), yên xe;
//        ổ mèo ngoài hiên; chó không ngủ chân giường; lồng chim 2 treo ban công. Đang đập xây lại: mèo chó quanh sân.
//   Bấm vào thú cưng → 'pet:tap' (vuốt + mở thẻ, js/ui/pet-panel.js). Vuốt có tim bay lên.
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const U = DTC.util;
  const FLOOR = 160, YARD = 167;
  const CORNER = [{ bed: 15, toy: 14 }, { bed: 168, toy: 180, small: true }];
  const KENNEL = [{ x: -42, toy: -39 }, { x: -19, toy: -21 }];
  const CAGES0 = [{ x: -23, y: 119, yard: true }, { x: 98, y: 114 }];
  const CAGES_PHO = [CAGES0[0], { x: 12, y: 70, balcony: true }];
  const CAGES_SITE = [CAGES0[0], { x: -42, y: 119, yard: true }];
  const CORNER_PHO = [{ bed: 6, toy: 66 }, { bed: 196, toy: 182, small: true }];
  const site = () => DTC.Home.rebuilding;
  const pho = () => DTC.state.home.tier >= 2 && !site();
  const BAL_Y = 106;                                               // sàn ban công (js/gfx/home-pho.js F.slab)
  const NHO = [{ x: 132, toy: 150 }, { x: 166, toy: 184 }];       // thỏ / rùa: góc sân xi măng trước phòng ngủ
  const NHO_Y = 175;
  const FRIDGE = [8, 13, 22, 24, 24];
  const TEXT = '"VT323", monospace';
  const now = () => performance.now() / 1000;
  const P = () => DTC.Pets;
  const actors = {};
  const floats = [];
  const says = [];

  const clock = () => DTC.state.time.day * 24 + DTC.Clock.hour;
  const corners = () => pho() ? CORNER_PHO : CORNER;
  const cornerOf = p => corners()[Math.max(0, P().cats.indexOf(p))] || corners()[0];
  const cages = () => site() ? CAGES_SITE : pho() ? CAGES_PHO : CAGES0;
  const kennelOf = p => KENNEL[Math.max(0, P().dogs.indexOf(p))] || KENNEL[0];
  const cageOf = p => cages()[Math.max(0, P().birds.indexOf(p))];
  const nhos = () => P().list.filter(p => P().typeOf(p) === 'nho');
  const nhoOf = p => NHO[Math.max(0, nhos().indexOf(p))] || NHO[0];
  const FRIDGE_X = 277, SOFA = 69;

  // Chọn việc kế tiếp cho mèo: { x, y, pose, dur (giờ) }
  function pickCat(p, a) {
    const h = DTC.Clock.hour, own = DTC.HomeScene.owner, home = DTC.HomeScene.ownerHome, c = cornerOf(p), g = p.gear;
    const i = P().cats.indexOf(p);
    const bedSpot = () => ({ x: c.bed + 5, y: FLOOR - (g.bed <= 1 ? DTC.PetArt.bedTop[g.bed] : 0), pose: 'sleep', dur: 1 });
    if (site()) return { x: U.rand(-38, -6), y: YARD + U.int(0, 2), pose: h >= 22.6 || h < 6 ? 'sleep' : U.pick(['sit', 'loaf', 'stand']), dur: U.rand(0.5, 1.2) };
    if (pho()) return pickCatPho(p, a, bedSpot, i);
    if (h >= 22.6 || h < 6) {
      if (home && own.at === 'bed' && p.bond >= 60 && (a.nightBed ??= U.chance(0.6))) {
        const L = DTC.Home.level('ng-giuong');
        return { x: 145 - i * 4, y: FLOOR - DTC.HomeArt.ART['ng-giuong'].head[L] + 1, pose: 'sleep', dur: 1 };
      }
      return bedSpot();
    }
    a.nightBed = undefined;
    if (home && own.at === 'kitchen' && U.chance(0.7)) return { x: 232 - i * 6, y: FLOOR, pose: 'sit', dur: 0.5 };
    if (home && own.at === 'sofa' && p.bond >= 40 && U.chance(0.7)) return { x: SOFA + 3 + i * 16, y: 150, pose: 'loaf', dur: 1 };
    const opts = [
      [3, () => ({ x: U.rand(6, 318), y: FLOOR, pose: U.pick(['sit', 'loaf', 'stand']), dur: U.rand(0.4, 1.2) })],
      [2, () => ({ x: 134, y: 135, pose: 'loaf', dur: U.rand(0.8, 2) })],
      [g.bed ? 2 : 1, () => Object.assign(bedSpot(), { dur: U.rand(0.8, 2) })],
    ];
    const fr = DTC.Home.level('bep-lanh');
    if (fr >= 1) opts.push([2, () => ({ x: FRIDGE_X, y: FLOOR - FRIDGE[fr], pose: 'loaf', dur: U.rand(0.8, 2) })]);
    if (home && own.at !== 'sofa') opts.push([1, () => ({ x: SOFA + 10, y: 150, pose: 'sleep', dur: U.rand(0.8, 1.5) })]);
    const seat = DTC.HomeScene.bikeSeat;
    if (seat) opts.push([2, () => ({ x: seat.x, y: seat.y, pose: 'loaf', dur: U.rand(0.6, 1.5) })]);        // yên xe trong sân
    if (g.toy >= 3 && !c.small) opts.push([3, () => ({ x: c.toy + 7, y: FLOOR - 29, pose: 'loaf', dur: U.rand(0.6, 1.5) })]);
    else if (g.toy) opts.push([2, () => ({ x: c.toy + 6, y: FLOOR, pose: 'play', dur: U.rand(0.3, 0.8) })]);
    return weighted(opts);
  }
  // Nhà phố: hiên trước nhà, ban công, yên xe, ổ ngoài hiên
  function pickCatPho(p, a, bedSpot, i) {
    const h = DTC.Clock.hour, g = p.gear, c = cornerOf(p);
    if (h >= 22.6 || h < 6) return bedSpot();
    const opts = [
      [3, () => ({ x: U.rand(4, 318), y: FLOOR, pose: U.pick(['sit', 'loaf', 'stand']), dur: U.rand(0.4, 1.2) })],
      [3, () => ({ x: U.rand(8, 92), y: BAL_Y, pose: U.pick(['loaf', 'sleep', 'sit']), dur: U.rand(0.8, 2) })],
      [g.bed ? 2 : 1, () => Object.assign(bedSpot(), { dur: U.rand(0.8, 2) })],
      [1, () => ({ x: U.rand(-38, -6), y: YARD, pose: U.pick(['sit', 'stand']), dur: U.rand(0.3, 0.8) })],
    ];
    const seat = DTC.HomeScene.bikeSeat;
    if (seat) opts.push([2, () => ({ x: seat.x, y: seat.y, pose: 'loaf', dur: U.rand(0.6, 1.5) })]);
    if (g.toy) opts.push([2, () => ({ x: c.toy + 6, y: FLOOR, pose: 'play', dur: U.rand(0.3, 0.8) })]);
    return weighted(opts);
  }
  // Chó: theo chủ khi chủ ở nhà, canh cổng khi chủ vắng
  function pickDog(p, a) {
    const h = DTC.Clock.hour, own = DTC.HomeScene.owner, home = DTC.HomeScene.ownerHome, k = kennelOf(p), g = p.gear;
    const i = P().dogs.indexOf(p);
    const kennel = (dur) => ({ x: k.x + 8, y: YARD, pose: 'sleep', dur, dir: 1 });
    if (h >= 22.6 || h < 6) {
      if (!pho() && !site() && home && own.at === 'bed' && p.bond >= 60 && (a.nightBed ??= U.chance(0.5))) return { x: 152 + i * 10, y: FLOOR, pose: 'sleep', dur: 1, dir: -1 };
      return kennel(1);
    }
    a.nightBed = undefined;
    if (home && own.x > 2 && U.chance(0.25 + p.bond / 160)) {   // lẽo đẽo theo chủ (chủ trên gác thì nằm dưới chân cầu thang)
      const side = own.x > 260 ? -1 : 1, x = U.clamp(own.x - side * (12 + i * 9), 5, 318);
      return { x, y: FLOOR, pose: own.at === 'sofa' || own.at === 'bed' || own.at === 'desk' ? 'lie' : 'sit', dur: 0.35, dir: own.x > x ? 1 : -1, follow: true };
    }
    const opts = [
      [3, () => ({ x: U.rand(-38, -6), y: YARD + U.int(0, 2), pose: U.pick(['sit', 'lie', 'stand']), dur: U.rand(0.4, 1) })],
      [home ? 1 : 3, () => ({ x: U.rand(-36, -12), y: YARD + 3, pose: 'lie', dur: U.rand(0.8, 2), dir: -1 })],      // canh cổng
      [2, () => kennel(U.rand(0.8, 1.6))],
    ];
    if (g.toy) opts.push([2, () => ({ x: k.toy + 4, y: YARD + 2, pose: 'play', dur: U.rand(0.3, 0.7) })]);
    if (home) opts.push([2, () => ({ x: U.rand(5, 318), y: FLOOR, pose: U.pick(['sit', 'lie']), dur: U.rand(0.3, 0.8) })]);
    return weighted(opts);
  }
  // Thỏ, rùa: lòng vòng quanh chuồng / chậu ở góc sân, tối vô chuồng ngủ. Rùa bò chậm, hay rụt cổ ngủ.
  function pickNho(p, a) {
    const h = DTC.Clock.hour, c = nhoOf(p), rua = p.kind === 'rua';
    if (h >= 21 || h < 6) return { x: c.x + 8, y: NHO_Y - 1, pose: 'sleep', dur: 1, dir: 1 };
    const opts = [
      [3, () => ({ x: c.x + U.rand(-6, 22), y: NHO_Y + U.int(-1, 1), pose: rua ? 'stand' : U.pick(['sit', 'loaf', 'stand']), dur: U.rand(0.4, 1.2) })],
      [rua ? 3 : 1, () => ({ x: c.x + 8, y: NHO_Y - 1, pose: 'sleep', dur: U.rand(0.6, 1.5) })],
    ];
    if (p.gear.toy) opts.push([2, () => ({ x: c.toy + 3, y: NHO_Y, pose: rua ? 'stand' : 'play', dur: U.rand(0.3, 0.8) })]);
    return weighted(opts);
  }
  function weighted(opts) {
    let r = U.rand(0, opts.reduce((n, o) => n + o[0], 0));
    for (const o of opts) { r -= o[0]; if (r <= 0) return o[1](); }
    return opts[0][1]();
  }

  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    const list = P().list.filter(p => P().typeOf(p) !== 'chim' && P().typeOf(p) !== 'ca');      // chim ở lồng, cá ở hồ / bể (vẽ trong hình món)
    for (const id of Object.keys(actors)) if (!list.some(p => p.id === id)) delete actors[id];
    for (const p of list) {
      const type = P().typeOf(p), dog = type === 'cho' || type === 'nho', pick = type === 'cho' ? pickDog : type === 'nho' ? pickNho : pickCat;
      let a = actors[p.id];
      if (!a) {                                   // mới vào nhà / vừa mở ván: đặt ngay chỗ
        a = actors[p.id] = { x: 0, y: FLOOR, dir: 1, pose: 'sit', plan: null, until: 0, walk: 0, jump: null };
        a.plan = pick(p, a); a.until = clock() + a.plan.dur * (p.baby ? DTC.data.pets.baby.busy : 1); a.x = a.plan.x; a.y = a.plan.y; a.pose = a.plan.pose;
        continue;
      }
      if (clock() >= a.until || clock() < a.until - 30) { a.plan = pick(p, a); a.until = clock() + a.plan.dur * (p.baby ? DTC.data.pets.baby.busy : 1); }
      if (dog) moveDog(a, dt, p.kind === 'rua' ? 0.25 : type === 'nho' ? 0.8 : 1); else move(a, dt);
    }
  }
  function arrive(a, T) {
    a.x = T.x; a.y = T.y;
    a.pose = T.pose === 'play' ? (Math.floor(now() * 3) % 2 ? 'walk0' : 'sit') : T.pose;
    if (T.pose === 'play') a.dir = Math.floor(now() * 0.8) % 2 ? 1 : -1;
    else if (T.dir) a.dir = T.dir;
  }
  function step(a, dt, d, sp) {
    a.x += Math.sign(d) * Math.min(Math.abs(d), sp * dt);
    a.dir = d > 0 ? 1 : -1;
    a.walk += dt;
    a.pose = Math.floor(a.walk * 8) % 2 ? 'walk0' : 'walk1';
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
    if (near && Math.abs(a.y - T.y) < 0.5) return arrive(a, T);
    if (Math.abs(a.y - T.y) > 24 && (Math.min(a.y, T.y) < BAL_Y + 2) && DTC.state.home.tier >= 2) { a.x = T.x; a.y = T.y; return arrive(a, T); }   // lên / xuống ban công: đi trong nhà, hiện ra chỗ mới
    if (a.y < FLOOR - 0.5 && !near) { a.jump = { k: 0, x0: a.x, y0: a.y, x1: a.x + (T.x > a.x ? 4 : -4), y1: FLOOR }; return; }   // đang trên cao: nhảy xuống trước
    if (near) { a.jump = { k: 0, x0: a.x, y0: a.y, x1: T.x, y1: T.y }; return; }                                              // dưới chân chỗ cao: nhảy lên
    step(a, dt, T.x - a.x, 14 * DTC.CONFIG.people.walkMul);
  }
  // chó không nhảy lên đồ: đi trên đất, vừa đi vừa xích lên / xuống giữa sân và sàn nhà
  function moveDog(a, dt, k = 1) {
    const T = a.plan, sp = (T.follow ? 18 : 13) * DTC.CONFIG.people.walkMul * k;
    const dx = T.x - a.x, dy = T.y - a.y;
    if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) return arrive(a, T);
    if (Math.abs(dy) >= 0.6) a.y += Math.sign(dy) * Math.min(Math.abs(dy), sp * 0.5 * dt);
    if (Math.abs(dx) >= 0.6) step(a, dt, dx, sp);
    else { a.walk += dt; a.pose = Math.floor(a.walk * 8) % 2 ? 'walk0' : 'walk1'; }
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
  // bóng chữ trắng có đuôi chỉ xuống (x giữa, y đáy đuôi)
  function speech(g, text, x, y, a) {
    g.font = '6px ' + TEXT; g.textBaseline = 'top'; g.textAlign = 'left';
    const w = Math.ceil(g.measureText(text).width) + 5, h = 8, bx = Math.round(x - w / 2), by = Math.round(y - h - 2);
    g.globalAlpha = a;
    R(g, bx, by + 1, w, h - 2, '#3a2a22'); R(g, bx + 1, by, w - 2, h, '#3a2a22');
    R(g, bx + 1, by + 1, w - 2, h - 2, '#fffaf0');
    R(g, Math.round(x) - 1, by + h - 1, 3, 1, '#fffaf0'); R(g, Math.round(x), by + h, 1, 2, '#3a2a22'); R(g, Math.round(x) - 1, by + h, 1, 1, '#3a2a22'); R(g, Math.round(x) + 1, by + h, 1, 1, '#3a2a22');
    g.fillStyle = '#3a2a22'; g.fillText(text, bx + 3, by + 1);
    g.globalAlpha = 1;
  }
  function zzz(g, a, p, t) {
    if (a.pose === 'sleep' && Math.floor(t * 0.8 + p.id.length) % 3 === 0) {
      g.fillStyle = '#ffffff'; g.font = '6px ' + TEXT; g.textBaseline = 'top'; g.textAlign = 'left';
      g.fillText('z', a.x + 3, a.y - 10 - (t % 1) * 3);
    }
  }
  function draw(g) {
    if (!DTC.state || !DTC.state.home) return;
    const t = now(), h = DTC.Clock.hour, night = DTC.Clock.night;
    // ổ và đồ chơi mèo
    P().cats.forEach((p, i) => {
      const c = corners()[i];
      if (!c || site()) return;
      DTC.PetArt.toy(g, p.gear.toy, c.toy, FLOOR, c.small);
      DTC.PetArt.bed(g, p.gear.bed, c.bed, FLOOR);
    });
    // chuồng chó và đồ chơi ngoài sân
    P().dogs.forEach((p, i) => {
      const k = KENNEL[i];
      if (!k) return;
      DTC.PetArt.kennel(g, p.gear.bed, k.x, YARD - 2);
      DTC.PetArt.dogToy(g, p.gear.toy, k.toy, YARD + 4);
    });
    // thỏ, rùa: chuồng / chậu ở góc sân trước phòng ngủ
    nhos().forEach((p, i) => {
      const c = NHO[i];
      if (!c) return;
      const rua = p.kind === 'rua';
      DTC.PetArt.hutch(g, p.gear.bed, c.x, NHO_Y + 1, rua);
      DTC.PetArt.hutchToy(g, p.gear.toy, c.toy, NHO_Y + 1, rua);
      if (rua) DTC.PetArt.lamp(g, p.gear.wear, c.x, NHO_Y + 1);
    });
    // chim: lồng 1 trước sân (giá treo), lồng 2 treo trần phòng khách
    P().birds.forEach((b, i) => {
      const C = cages()[i];
      if (!C) return;
      if (C.yard) { R(g, C.x + 6, 117, -3 - C.x - 6, 1, '#5b5866'); R(g, -5, 116, 2, 3, '#5b5866'); }
      else if (C.balcony) R(g, C.x + 6, 66, 1, C.y - 66, '#5b5866');
      else if (DTC.state.home.tier >= 1) R(g, C.x + 6, 86, 1, C.y - 86, '#5b5866');      // nhà nâng mái: dây treo lồng dài ra
      DTC.PetArt.cage(g, b, C.x, C.y, t + i * 1.7, night > 0.6 && b.gear.wear > 0);
      const sings = P().fx(b, 'sing') || P().fx(b, 'contest');
      if (h >= 5.5 && h < 9 && night < 0.6 && (sings || Math.floor(t / 4) % 3 === 0)) {
        for (let k = 0; k < 2; k++) { const u = ((t * 0.6) + k * 0.5 + i * 0.3) % 1; note(g, C.x + 10 + k * 4 + Math.sin(u * 6) * 2, C.y - 2 - u * 12, 1 - u); }
      }
    });
    // mèo, chó (con ở thấp hơn vẽ sau)
    const list = P().list.filter(p => actors[p.id]).sort((a, b) => actors[a.id].y - actors[b.id].y);
    for (const p of list) {
      const a = actors[p.id];
      DTC.PetArt.pet(g, p, a.x, a.y, a.pose, a.dir, t);
      zzz(g, a, p, t);
    }
    // tim bay lên khi vuốt
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i], k = (t - f.at) / 1.4;
      if (k >= 1) { floats.splice(i, 1); continue; }
      if (k < 0) continue;
      heart(g, f.x - 2 + Math.sin(k * 8) * 1.5, f.y - k * 14, 1 - k * k);
    }
    // sáo, vẹt nói
    for (let i = says.length - 1; i >= 0; i--) {
      const s = says[i], k = (t - s.at) / 3;
      if (k >= 1) { says.splice(i, 1); continue; }
      const w = where(s.pet);
      speech(g, s.text, w.x, w.y - 10, k > 0.8 ? (1 - k) * 5 : 1);
    }
  }
  function where(p) {
    const a = actors[p.id];
    if (a) return { x: a.x, y: a.y };
    const C = cageOf(p) || cages()[0];
    return { x: C.x + 6, y: C.y + 8 };
  }

  DTC.module('PetScene', {
    place: 'home',
    init() {
      DTC.Render.layer('nha-thu', 19, draw, 'home');
      DTC.on('pet:pet', ({ pet }) => {
        const w = where(pet);
        for (let k = 0; k < 3; k++) floats.push({ x: w.x + (k - 1) * 4, y: w.y - 12 - k * 2, at: now() + k * 0.15 });
      });
      DTC.on('pet:say', ({ pet, text }) => { for (let i = says.length - 1; i >= 0; i--) if (says[i].pet.id === pet.id) says.splice(i, 1); says.push({ pet, text, at: now() }); });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { for (const id of Object.keys(actors)) delete actors[id]; says.length = 0; });
    },
    update,
    tap(x, y) {
      if (!DTC.state || !DTC.state.home) return false;
      const list = P().list.filter(p => actors[p.id]).sort((a, b) => actors[b.id].y - actors[a.id].y);
      for (const p of list) {
        const a = actors[p.id], big = P().typeOf(p) === 'cho' ? 10 : 8;
        if (x >= a.x - big && x <= a.x + big && y >= a.y - 16 && y <= a.y + 1) { DTC.emit('pet:tap', { id: p.id }); return true; }
      }
      for (const b of P().birds) {
        const C = cageOf(b);
        if (C && x >= C.x - 1 && x <= C.x + 14 && y >= C.y - 1 && y <= C.y + 17) { DTC.emit('pet:tap', { id: b.id }); return true; }
      }
      return false;
    },
    where,
  });
})();
