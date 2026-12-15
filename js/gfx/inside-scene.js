// Trong nhà mình, nhìn từ trên xuống (place 'trong'). Số liệu chỗ đặt ở data/inside.js, hình ở js/gfx/inside-art.js + inside-art-rooms.js.
//   Ngoài xóm vẫn nhìn ngang (js/gfx/home-scene.js). Nút "Vào nhà" / "Ra sân" / "Bố trí" ở js/ui/home-panel.js.
//   Mặt bằng: sân trước → phòng khách → phòng ngủ → bếp → phòng tắm nằm cạnh nhau, cách một vách; giữa hai phòng có một ô cửa thông.
//     Lưới ô chung cho cả nhà (cột toàn cục), đi qua vách chỉ ở hàng có cửa. Cửa chính giữa sân và phòng khách, cổng ở rào trái sân.
//   Sân trước (Bước 4, phòng yard): không có tường sau mà là trời + tường rào (InsideArt.yardBack), nền theo v-loi (yardGround),
//     nhà cũ (cấp 0) sân đất cỏ dại mọc ở ô trống. Cây, hồ cá, chuồng gà… hình ở js/gfx/inside-art-garden.js.
//   Món: cùng cấp với Nhà mình (DTC.Home.level), chỗ đặt tính ở resolve(): chỗ người chơi chọn (state.home.layout, ô trong phòng),
//     đụng món khác (ví dụ nâng cấp to ra) thì tự dời qua chỗ trống gần nhất trong phòng. Món 'on' (bếp, đồ bếp, máy tính) đi theo món chủ.
//   Chủ trọ (ngày trong game chỉ 20 giây nên không chạy theo lịch ngoài xóm): thức thì làm việc nhà theo giờ —
//     sáng rửa mặt, tắm, nấu ăn; ngày ngồi máy tính, ngắm đồ; chiều nấu cơm, ăn; tối xem TV; khuya ngủ trên giường (đèn tắt).
//     Đang làm gì thì đồ đó chạy: TV mở, máy tính sáng, bếp có lửa, vòi sen chảy, máy lạnh thổi.
//   Thú cưng (cats{}: mọi con đi lại được): mèo đi khắp nhà, ra sân phơi nắng, nằm thảm, nhảy lên sofa / giường, theo chủ.
//     Chó, thỏ, rùa ở tầng có sân: chó theo chủ, canh cổng, tối nằm cổng (thân ≥ 60 thì nằm cạnh giường chủ);
//     thỏ hay ra sân, có lúc nhảy vô nhà; rùa bò chậm quanh sân. Lồng chim treo trên rào sân (tối trùm áo lồng nếu có).
//     Bấm con nào = vuốt (pet:tap). Cá ở hồ / bể vẽ theo món.
//   Bấm món → 'home:slotTap' (thẻ món). Bấm sàn trống → thẻ Sàn của phòng đó.
//   Bố trí (InsideScene.arrange): kéo món qua ô khác trong phòng (xanh: đặt được, đỏ: không), bấm sofa / ghế massage để xoay.
(function () {
  const PLACE = 'trong';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const U = DTC.util;
  const D = () => DTC.data.inside;
  const H = () => DTC.Home;
  const A = () => DTC.InsideArt;
  const now = () => performance.now() / 1000;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- Mặt bằng ----------
  //   Mặt bằng theo cấp nhà (data/inside.js plans): nhà cũ một tầng, nhà phố (Bước 5) hai tầng. Chỉ vẽ tầng đang xem (FLOOR).
  //   F = tầng đang xem: rooms, doors, windows, front (cổng, chỉ tầng có sân). Phòng cầu thang (stairs) bấm vào thì lên / xuống tầng.
  const T = 16;
  let ROWS = 7, COLS = 0, WT = 22, WH = 40, Y0 = 62, W = 0, HH = 112, GAP = 6, ROOMS = [], F = null, PLAN = null, FLOOR = 1;
  const planOf = t => D().plans.find(p => p.tiers.includes(t)) || D().plans[0];
  function geo() {
    const d = D();
    ROWS = d.rows; WT = d.wallTop; WH = d.wallH; Y0 = WT + WH; HH = ROWS * T; GAP = d.gap;
    PLAN = planOf(DTC.state && DTC.state.home ? DTC.state.home.tier : 0);
    F = PLAN.floors.find(f => f.n === FLOOR) || PLAN.floors[0];
    FLOOR = F.n;
    let c0 = 0, x0 = 0;
    ROOMS = F.rooms.map(r => { const o = Object.assign({}, r, { c0, x0 }); c0 += r.cols; x0 += r.cols * T + GAP; return o; });
    COLS = c0; W = x0 - GAP;
    d.bounds = { x0: -60, x1: W + 20, top: 0, bottom: 200 };
    d.center = Math.round(W / 2);
  }
  // Món ở mặt bằng này: phòng, chỗ mặc định (items[id].move[plan] đổi phòng, ví dụ nhà phố bàn thờ lên phòng thờ)
  function itemOf(id) {
    const it = D().items[id];
    let o = null;
    for (let pl = PLAN; pl && it && it.move && !o; pl = pl.base && D().plans.find(x => x.id === pl.base)) o = it.move[pl.id];   // plan base nối tiếp: biet → pho3 → pho
    return o ? Object.assign({}, it, o) : it;
  }
  // tầng có phòng rid (mặt bằng hiện tại)
  const floorOfRoom = rid => { const f = (PLAN || planOf(tier())).floors.find(f => f.rooms.some(r => r.id === rid)); return f ? f.n : null; };
  const room = id => ROOMS.find(r => r.id === id);
  const roomOfCol = c => ROOMS.find(r => c >= r.c0 && c < r.c0 + r.cols);
  const colX = c => { const r = roomOfCol(c); return r.x0 + (c - r.c0) * T; };
  const ty = r => Y0 + r * T;
  const feet = (c, r) => ({ x: colX(c) + 8, y: ty(r) + 12 });
  function tileOf(a) {
    let rm = ROOMS[0];
    for (const r of ROOMS) if (a.x >= r.x0 - GAP / 2) rm = r;
    return [rm.c0 + U.clamp(Math.floor((a.x - rm.x0) / T), 0, rm.cols - 1), U.clamp(Math.floor((a.y - Y0 - 1) / T), 0, ROWS - 1)];
  }
  const lay = () => DTC.state.home.layout || (DTC.state.home.layout = {});
  const tier = () => DTC.state.home.tier;
  // ô cửa: [cột toàn cục, hàng]
  function doorTiles() {
    const out = F.front ? [[ROOMS[0].c0, F.front.row]] : [];          // cổng (rào trái sân trước)
    for (const d of F.doors) { const a = room(d.a), b = room(d.b); out.push([a.c0 + a.cols - 1, d.row], [b.c0, d.row]); }
    const st = stairRoom();
    if (st) out.push(landing());                                      // chân / đầu cầu thang: lối đi
    return out;
  }
  // đi từ cột c sang nc (khác phòng) chỉ ở hàng có cửa
  function passable(c, r, nc) {
    const a = roomOfCol(c), b = roomOfCol(nc);
    if (a === b) return true;
    return F.doors.some(d => d.row === r && ((d.a === a.id && d.b === b.id) || (d.a === b.id && d.b === a.id)));
  }
  // Cầu thang: phòng stairs, bậc chiếm stairRows hàng trên cùng; ô chân thang (landing) ngay dưới, giữa phòng
  const stairRoom = () => ROOMS.find(r => r.stairs);
  const liftRoom = () => ROOMS.find(r => r.lift);
  function landing() { const s = stairRoom(); return [s.c0 + Math.floor(s.cols / 2), D().stairRows]; }

  // ---------- Chỗ đặt ----------
  let placed = {}, dirty = true;
  const kindOf = (id, L) => { const it = D().items[id]; return it.kinds ? it.kinds[L] : it.kind; };
  function sizeOf(id, L) {
    const it = D().items[id], s = it.size && it.size[L];
    if (s == null) return null;
    return kindOf(id, L) === 'wall' ? { w: s, d: 0 } : { w: s[0], d: s[1] };
  }
  function occ(skip) {
    const g = [];
    for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(null));
    for (const [c, r] of doorTiles()) g[r][c] = '#door';
    const st = stairRoom();
    if (st) for (let r = 0; r < D().stairRows; r++) for (let c = 0; c < st.cols; c++) g[r][st.c0 + c] = '#stair';
    const lf = liftRoom();                                            // giếng thang máy (Bước 7B): chỉ món tm-lift đặt được
    if (lf && skip !== 'tm-lift') for (let r = 0; r < D().stairRows; r++) for (let c = 0; c < lf.cols; c++) g[r][lf.c0 + c] = '#lift';
    const B = F.bays;                                                 // ô đậu ô tô dưới hầm: không đặt đồ, không đi qua
    if (B) { const c0 = room(B.room).c0 + B.x; for (let r = 0; r < B.d; r++) for (let c = 0; c < B.w * B.n; c++) g[r][c0 + c] = '#bay'; }
    const wall = new Array(COLS).fill(null);
    for (const w of F.windows) { const rm = room(w.room); for (let i = 0; i < w.w; i++) wall[rm.c0 + w.col + i] = '#win'; }
    if (st) for (let c = 0; c < st.cols; c++) wall[st.c0 + c] = '#stair';
    if (lf) for (let c = 0; c < lf.cols; c++) wall[lf.c0 + c] = '#lift';
    for (const id in placed) {
      if (id === skip) continue;
      const p = placed[id], c0 = room(p.room).c0;
      if (p.kind === 'wall') for (let i = 0; i < p.w; i++) wall[c0 + p.x + i] = id;
      else if (p.kind !== 'rug' && p.kind !== 'on') for (let r = p.y; r < p.y + p.d; r++) for (let c = p.x; c < p.x + p.w; c++) g[r][c0 + c] = id;
    }
    return { g, wall };
  }
  function fits(o, rid, kind, s, x, y) {
    const rm = room(rid);
    if (x < 0 || x + s.w > rm.cols) return false;
    if (kind === 'wall') { for (let i = 0; i < s.w; i++) if (o.wall[rm.c0 + x + i]) return false; return true; }
    if (y < 0 || y + s.d > ROWS) return false;
    if (kind === 'back' && y !== 0) return false;
    if (kind === 'rug') return true;
    for (let r = y; r < y + s.d; r++) for (let c = x; c < x + s.w; c++) if (o.g[r][rm.c0 + c]) return false;
    return true;
  }
  function nearest(o, rid, kind, s, x, y) {
    let best = null, bd = 1e9;
    for (let r = 0; r < (kind === 'wall' ? 1 : ROWS); r++) for (let c = 0; c < room(rid).cols; c++) {
      if (!fits(o, rid, kind, s, c, r)) continue;
      const dd = (c - x) * (c - x) + (r - y) * (r - y);
      if (dd < bd) { bd = dd; best = { x: c, y: r }; }
    }
    return best;
  }
  function resolve() {
    geo();
    placed = {};
    const L0 = lay(), items = D().items;
    for (const id of D().order) {
      const it = itemOf(id), L = H().level(id), s = sizeOf(id, L), kind = kindOf(id, L);
      if (!s || !room(it.room)) continue;                                // phòng không có ở tầng này
      const mine = L0[id] && (L0[id].rm || D().items[id].room) === it.room ? L0[id] : null;   // chỗ người chơi dời (cùng phòng)
      const want = mine || it.def, wy = kind === 'wall' ? 0 : want.y || 0, o = occ(id);
      const pos = fits(o, it.room, kind, s, want.x, wy) ? { x: want.x, y: wy } : nearest(o, it.room, kind, s, want.x, wy);
      if (!pos) continue;
      placed[id] = { id, room: it.room, kind, x: pos.x, y: pos.y, w: s.w, d: s.d, L, r: (mine && mine.r) || (it.def && it.def.r) || 'up' };
    }
    for (const id in items) {                                             // đồ đặt trên món khác
      const it = itemOf(id);
      if (it.kind !== 'on' || !placed[it.host]) continue;
      placed[id] = { id, room: placed[it.host].room, kind: 'on', host: it.host, at: it.at, L: H().level(id), x: 0, y: 0, w: 0, d: 0 };
    }
    dirty = false;
    for (const a of actors()) { a.path = null; a.done = null; }
  }
  const P = () => { if (dirty) resolve(); return placed; };
  const px = p => room(p.room).x0 + p.x * T;
  // chỗ vẽ món 'on' trên món chủ: { x, w, top }
  function onBox(p) {
    const h = P()[p.host], hx = px(h), top = A().ART[h.id].top(h.L, ty(h.y));
    if (p.id === 'lv-may') return { x: hx, w: h.w * T, top };
    if (p.at === 'left') return { x: hx, w: T, top };
    const nw = Math.min(p.L >= 2 ? 2 : 1, Math.max(1, h.w - 1));
    return { x: hx + (h.w - nw) * T, w: nw * T, top };
  }

  // ---------- Tìm đường ----------
  function route(from, to) {
    const g = occ(null).g, key = (c, r) => r * COLS + c, prev = new Map([[key(from[0], from[1]), null]]), q = [from];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === to[0] && r === to[1]) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
        if (dc && !passable(c, r, nc)) continue;
        const k = key(nc, nr);
        if (prev.has(k)) continue;
        const v = g[nr][nc];
        if (v && v !== '#door') continue;
        prev.set(k, [c, r]); q.push([nc, nr]);
      }
    }
    if (!prev.has(key(to[0], to[1]))) return null;
    const out = [];
    for (let cur = to; cur; cur = prev.get(key(cur[0], cur[1]))) out.unshift(cur);
    out.shift();
    return out;
  }
  function freeTiles(rid) {
    const g = occ(null).g, out = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!g[r][c] && (!rid || roomOfCol(c).id === rid)) out.push([c, r]);
    return out;
  }
  // ô trống sát bên một món, gần điểm (tx0, ty0) nhất, cùng phòng
  function beside(p, tx0, ty0) {
    const g = occ(null).g, c0 = room(p.room).c0, cols = room(p.room).cols;
    let best = null, bd = 1e9;
    for (let r = p.y - 1; r <= p.y + p.d; r++) for (let c = p.x - 1; c <= p.x + p.w; c++) {
      if (c < 0 || r < 0 || c >= cols || r >= ROWS || g[r][c0 + c]) continue;
      const f = feet(c0 + c, r), dd = (f.x - tx0) ** 2 + (f.y - ty0) ** 2;
      if (dd < bd) { bd = dd; best = [c0 + c, r]; }
    }
    return best;
  }

  // ---------- Người, mèo ----------
  let owner = null;
  const cats = {};
  const actors = () => [owner, ...Object.values(cats)].filter(Boolean);
  const helpers = {};                                                    // người làm (Bước 5C): dì Hai, chú Sáu
  function reset() { owner = null; for (const k of Object.keys(cats)) delete cats[k]; for (const k of Object.keys(helpers)) delete helpers[k]; }
  function seatOf(id, k) {
    const p = P()[id];
    if (!p) return null;
    return A().seat(id, p.L, px(p), ty(p.y), p.w * T, p.d * T, { r: p.r, k });
  }
  function walkTo(a, tile, done) {
    const p = route(tileOf(a), tile);
    if (!p) { a.path = null; a.done = null; return false; }
    a.path = p; a.done = done || null; a.hop = null;
    if (!p.length) { a.path = null; a.done = null; if (done) done(); }
    return true;
  }
  function move(a, dt, speed) {
    const sp = speed * DTC.CONFIG.people.walkMul * dt;
    let tgt = null;
    if (a.hop) tgt = a.hop;
    else if (a.path && a.path.length) tgt = feet(a.path[0][0], a.path[0][1]);
    if (!tgt) return false;
    const dx = tgt.x - a.x, dy = tgt.y - a.y, dist = Math.hypot(dx, dy);
    if (dist <= sp) {
      a.x = tgt.x; a.y = tgt.y;
      if (a.hop) { const h = a.hop; a.hop = null; if (h.then) h.then(); }
      else { a.path.shift(); if (!a.path.length) { a.path = null; const d = a.done; a.done = null; if (d) d(); } }
    } else { a.x += dx / dist * sp; a.y += dy / dist * sp; }
    if (Math.abs(dx) > Math.abs(dy)) a.dir = dx < 0 ? 'left' : 'right'; else if (dist > 0.1) a.dir = dy < 0 ? 'up' : 'down';
    a.walk += dt; a.moving = true;
    return true;
  }

  // Việc của chủ trọ: món, ngồi (seat) hay đứng cạnh (ox: đứng lệch theo bề ngang món), bao lâu (giây thật)
  const ACT = {
    sofa:   { item: 'pk-ghe', seat: true, k: 0.35, dur: [5, 10] },
    desk:   { item: 'lv-ban', seat: true, dur: [5, 10] },
    eat:    { item: 'bep-an', seat: true, dur: [4, 7] },
    cook:   { item: 'bep-tu', ox: 0.85, dur: [4, 7] },
    fridge: { item: 'bep-lanh', ox: 0.5, dur: [1.5, 3] },
    bench:  { item: 'v-ngoi', seat: true, dur: [5, 9] },
    water:  { item: 'bep-nuoc', ox: 0.5, dur: [1.5, 2.5] },
    wash:   { item: 'wc-lav', ox: 0.5, dur: [2, 4] },
    shower: { item: 'wc-tam', ox: 0.5, dur: [3, 5] },
    shelf:  { item: 'pk-tu', ox: 0.5, dur: [2, 4] },
    altar:  { item: 'tho-ongba', ox: 0.5, dur: [2, 4] },
    fish:   { item: 'pk-ca', ox: 0.5, dur: [2, 4] },
    closet: { item: 'ng-tu', ox: 0.5, dur: [2, 3] },
    books:  { item: 'lv-sach', ox: 0.5, dur: [2, 4] },
    laundry: { item: 'wc-giat', ox: 0.5, dur: [2, 4] },          // nhà 3 tầng: máy giặt ở phòng giặt
    iron:   { item: 'giat-ui', ox: 0.5, dur: [3, 5] },
    mirror: { item: 'td-guong', ox: 0.5, dur: [2, 3] },
    grill:  { item: 'st-nuong', ox: 0.5, dur: [5, 9] },
    run:    { item: 'gym-chay', ox: 0.5, dur: [5, 9] },             // biệt thự (Bước 7A): sáng tập gym
    lift:   { item: 'gym-ta', ox: 0.5, dur: [3, 6] },
    game:   { item: 'gt-game', ox: 0.5, dur: [5, 9] },              // tối chơi game, đánh bida, pha nước ở quầy bar
    bida:   { item: 'gt-bida', ox: 0.2, dur: [4, 7] },
    bar:    { item: 'gt-bar', ox: 0.5, dur: [2, 4] },
  };
  // nhà nhiều tầng: 'stairs' = lên / xuống tầng khác một lúc (khuất), rồi quay lại
  function plan(h) {
    if (h < 8) return [['wash', 3], ['shower', 2], ['cook', 2], ['eat', 2], ['water', 1], ['altar', 1], ['closet', 1], ['mirror', 1], ['yard', 2], ['run', 3], ['lift', 2], ['stairs', 2]];
    if (h < 16.5) return [['desk', 4], ['look', 3], ['fridge', 1], ['water', 1], ['sofa', 1], ['fish', 1], ['shelf', 1], ['books', 1], ['laundry', 1], ['iron', 1], ['yard', 1], ['stairs', 2]];
    if (h < 19) return [['cook', 4], ['eat', 3], ['fridge', 1], ['shower', 2], ['look', 1], ['yard', 2], ['bench', 2], ['laundry', 1], ['stairs', 2]];
    return [['sofa', 5], ['desk', 2], ['shower', 1], ['look', 1], ['wash', 1], ['yard', 1], ['grill', 2], ['game', 3], ['bida', 2], ['bar', 1], ['stairs', 2]];
  }
  const asleep = h => h < 6.6 || h >= 22.6;
  function standUp(a, then) {
    const s = a.seat && P()[a.seat.id], b = s && beside(s, a.x, a.y + 8);
    a.seat = null; a.state = 'stand';
    if (b) a.hop = { x: feet(b[0], b[1]).x, y: feet(b[0], b[1]).y, then };
    else if (then) then();
  }
  function sitDown(a, id, k, dur, lie) {
    const p = P()[id], seat = seatOf(id, k);
    if (!p || !seat) return false;
    const b = beside(p, seat.x, seat.y + (lie ? 30 : 6));
    if (!b) return false;
    return walkTo(a, b, () => { a.hop = { x: seat.x, y: seat.y, then: () => { a.state = 'sit'; a.seat = { id, k, lie }; a.dir = seat.dir; a.wait = dur; } }; });
  }
  function face(a, p) {
    const cx = px(p) + p.w * 8, top = ty(p.y), bot = ty(p.y + p.d);
    a.dir = a.y > bot ? 'up' : a.y < top ? 'down' : cx < a.x ? 'left' : 'right';
  }
  // lên / xuống cầu thang: đi tới chân thang rồi khuất (away giây), hết giờ thì từ cầu thang bước ra
  function goAway(a, secs) {
    if (!stairRoom()) return false;
    a.act = 'stairs';
    return walkTo(a, landing(), () => { a.state = 'away'; a.wait = secs; });
  }
  const outdoorRoom = rm => rm.yard || rm.balcony;
  function startAct(a, name) {
    if (name === 'stairs') return goAway(a, U.rand(6, 14));
    if (name === 'look' || name === 'yard') {                          // ngắm đồ / ra sân tưới cây, cho gà ăn / ra ban công
      const list = Object.values(P()).filter(p => p.kind !== 'rug' && p.kind !== 'wall' && p.kind !== 'on' && (name === 'look' || outdoorRoom(room(p.room))));
      const p = U.pick(list), tile = p && beside(p, px(p) + p.w * 8, ty(p.y + p.d) + 8);
      if (!tile) return false;
      a.act = 'look';
      return walkTo(a, tile, () => { a.state = 'do'; a.wait = U.rand(2, 4); face(a, p); });
    }
    const A0 = ACT[name], p = P()[A0.item];
    if (!p) return false;
    a.act = name;
    if (A0.seat) return sitDown(a, A0.item, A0.k, U.rand(A0.dur[0], A0.dur[1]));
    const tile = beside(p, px(p) + p.w * T * A0.ox, ty(p.y + p.d) + 8);
    if (!tile) return false;
    return walkTo(a, tile, () => { a.state = 'do'; a.wait = U.rand(A0.dur[0], A0.dur[1]); face(a, p); });
  }
  function updateOwner(dt) {
    const h = DTC.Clock.hour, sleepy = asleep(h), bed = !!P()['ng-giuong'];
    if (!owner) {
      const s = sleepy && seatOf('ng-giuong');
      if (s) owner = { x: s.x, y: s.y, dir: 'down', walk: 0, state: 'sit', seat: { id: 'ng-giuong', lie: true }, act: 'sleep', wait: 1e9 };
      else if (sleepy || (stairRoom() && U.chance(0.3))) {                       // đang ngủ / đang ở tầng khác
        const f = feet(...landing());
        owner = { x: f.x, y: f.y, dir: 'down', walk: 0, state: 'away', act: 'stairs', wait: sleepy ? 1 : U.rand(2, 6) };
      } else { const rm = ROOMS.find(r => !r.yard && !r.balcony && !r.stairs) || ROOMS[0], t = U.pick(freeTiles(rm.id)) || [rm.c0, 5], f = feet(t[0], t[1]); owner = { x: f.x, y: f.y, dir: 'down', walk: 0, state: 'idle', wait: 0.5 }; }
    }
    const a = owner;
    a.moving = false;
    if (a.state === 'away') {                                              // ở tầng khác: hết giờ (và không phải giờ ngủ ở tầng kia) thì bước xuống / lên
      a.wait -= dt;
      if (a.wait > 0 || (sleepy && !bed)) return;
      const f = feet(...landing());
      a.x = f.x; a.y = f.y; a.state = 'idle'; a.act = null; a.wait = 0.3; a.dir = 'down';
      if (!sleepy) return;
    }
    if (sleepy && a.act !== 'sleep' && a.state !== 'stand' && !(a.act === 'stairs' && a.state === 'walk')) {   // tới giờ ngủ
      const go = () => {
        a.state = 'walk'; a.act = 'sleep';
        if (!bed) { if (!goAway(a, 1)) { a.state = 'idle'; a.wait = 1; } return; }       // phòng ngủ ở tầng khác: lên lầu ngủ
        if (!sitDown(a, 'ng-giuong', null, 1e9, true)) { a.state = 'idle'; a.wait = 1; }
      };
      if (a.state === 'sit') standUp(a, go); else go();
    }
    if (!sleepy && a.act === 'sleep' && a.state === 'sit') standUp(a, () => { a.state = 'idle'; a.act = null; a.wait = 0.5; });
    if (a.state === 'sit') {
      const s = seatOf(a.seat.id, a.seat.k);
      if (!s) { a.state = 'idle'; a.seat = null; a.wait = 0.5; return; }
      a.x = s.x; a.y = s.y; a.dir = s.dir;
      a.wait -= dt;
      if (a.wait <= 0) standUp(a, () => { a.state = 'idle'; a.act = null; a.wait = U.rand(0.5, 2); });
      return;
    }
    if (move(a, dt, 24)) return;
    if (a.state === 'walk') { a.state = 'idle'; if (a.act !== 'sleep') a.act = null; a.wait = 0.5; }
    if (a.state === 'do') { a.wait -= dt; if (a.wait <= 0) { a.state = 'idle'; a.act = null; a.wait = U.rand(0.5, 1.5); } return; }
    if (a.state !== 'idle') return;
    a.wait -= dt;
    if (a.wait > 0 || sleepy) return;
    const yardHas = Object.values(P()).some(p => outdoorRoom(room(p.room)) && p.kind === 'floor');
    const opts = plan(h).filter(([n]) => n === 'look' || (n === 'stairs' ? !!stairRoom() : n === 'yard' ? yardHas : P()[ACT[n].item]));
    const tot = opts.reduce((s, o) => s + o[1], 0);
    let r = Math.random() * tot, pick = 'look';
    for (const [n, w] of opts) { if ((r -= w) < 0) { pick = n; break; } }
    if (startAct(a, pick)) { if (a.state === 'idle') a.state = 'walk'; }
    else a.wait = 1;
  }

  // ---------- Người làm (Bước 5C) ----------
  //   dì Hai (giup-viec) 7–17 giờ: nấu, rửa chén, quét nhà, giặt, ủi, lau kệ; chú Sáu (lam-vuon) sáng sớm, chiều mát: tưới cây ngoài sân / ban công / sân thượng.
  //   Không có việc ở tầng đang xem thì lên / xuống cầu thang (khuất một lúc). Hết giờ làm thì về.
  const HACT = {
    'giup-viec': [['cook', 3], ['water', 2], ['sweep', 4], ['laundry', 2], ['iron', 1], ['shelf', 1], ['fridge', 1], ['wash', 1], ['stairs', 2]],
    'lam-vuon': [['tend', 6], ['stairs', 1]],
    'tai-xe': [['polish', 1]],                                              // Bước 7C: anh Tài lau xe dưới hầm (chỉ ở tầng hầm)
    'bao-ve': [['patrol', 1]],                                              // chú Hùng đi tuần ngoài sân (chỉ ở tầng có sân)
  };
  // Khu của người làm: 'out' sân / ban công / sân thượng, 'yard' chỉ sân trước, 'ham' tầng hầm, còn lại trong nhà
  const HZONE = { 'lam-vuon': 'out', 'bao-ve': 'yard', 'tai-xe': 'ham' };
  function zoneRooms(id) {
    const z = HZONE[id];
    return ROOMS.filter(r => z === 'out' ? outdoorRoom(r) : z === 'yard' ? r.yard : z === 'ham' ? r.id === 'ham' : !outdoorRoom(r) && !r.stairs);
  }
  const outItems = () => Object.values(P()).filter(p => p.kind === 'floor' && outdoorRoom(room(p.room)));
  function helperAct(a, name) {
    if (name === 'sweep') {
      const rms = ROOMS.filter(r => !outdoorRoom(r) && !r.stairs), rm = U.pick(rms), t = rm && U.pick(freeTiles(rm.id));
      if (!t) return false;
      a.act = 'sweep';
      return walkTo(a, t, () => { a.state = 'do'; a.wait = U.rand(3, 5); });
    }
    if (name === 'patrol' || name === 'polish') {
      const rm = U.pick(zoneRooms(a.id)), t = rm && U.pick(freeTiles(rm.id));
      if (!t) return false;
      a.act = name;
      return walkTo(a, t, () => { a.state = 'do'; a.wait = U.rand(3, 6); if (name === 'polish') a.dir = 'up'; });
    }
    if (name === 'tend') {
      const p = U.pick(outItems()), tile = p && beside(p, px(p) + p.w * 8, ty(p.y + p.d) + 8);
      if (!tile) return false;
      a.act = 'tend';
      return walkTo(a, tile, () => { a.state = 'do'; a.wait = U.rand(3, 6); face(a, p); });
    }
    return startAct(a, name);
  }
  function updateHelper(id, dt) {
    let a = helpers[id];
    if (!DTC.Helpers.here(id)) { if (a) delete helpers[id]; return; }
    const garden = id === 'lam-vuon', fixedZone = HZONE[id] === 'yard' || HZONE[id] === 'ham';
    if (fixedZone && !zoneRooms(id).length) { if (a) delete helpers[id]; return; }   // tài xế, bảo vệ: không lên tầng khác
    if (!a) {
      const rms = zoneRooms(id), rm = U.pick(rms), t = rm && U.pick(freeTiles(rm.id));
      if (fixedZone && !t) return;
      const f = t ? feet(t[0], t[1]) : stairRoom() ? feet(...landing()) : null;
      if (!f) return;
      a = helpers[id] = { id, x: f.x, y: f.y, dir: 'down', walk: 0, state: t ? 'idle' : 'away', wait: t ? U.rand(0.5, 2) : U.rand(4, 12) };
    }
    a.moving = false;
    if (a.state === 'away') {
      a.wait -= dt;
      if (a.wait > 0 || !stairRoom()) return;
      if (garden && !outItems().length) { a.wait = U.rand(6, 12); return; }        // tầng này không có cây: ở tầng khác hoài
      const f = feet(...landing()); a.x = f.x; a.y = f.y; a.state = 'idle'; a.act = null; a.wait = 0.3; a.dir = 'down';
      return;
    }
    if (move(a, dt, 20)) return;
    if (a.state === 'walk') { a.state = 'idle'; a.wait = 0.3; }
    if (a.state === 'do') { a.wait -= dt; if (a.wait <= 0) { a.state = 'idle'; a.act = null; a.wait = U.rand(0.5, 1.5); } return; }
    a.wait -= dt;
    if (a.wait > 0) return;
    const ok = n => n === 'sweep' || n === 'patrol' || n === 'polish' || (n === 'stairs' ? !!stairRoom() : n === 'tend' ? outItems().length > 0 : !!(ACT[n] && P()[ACT[n].item]));
    const opts = HACT[id].filter(([n]) => ok(n));
    if (garden && !opts.some(([n]) => n === 'tend') && stairRoom()) { goAway(a, U.rand(8, 16)); return; }
    let r = Math.random() * opts.reduce((s, o) => s + o[1], 0), pick = opts.length ? opts[0][0] : null;
    for (const [n, w] of opts) { if ((r -= w) < 0) { pick = n; break; } }
    if (pick && helperAct(a, pick)) { if (a.state === 'idle') a.state = 'walk'; }
    else a.wait = 1;
  }
  function drawHelper(g, a, t) {
    const look = DTC.Looks.fixed(DTC.Helpers.info(a.id).look), frame = a.moving ? 1 + (Math.floor(a.walk * 6) % 2) : 0;
    DTC.Sprites.draw(g, look, a.x, a.y, a.dir, frame, 'vui');
    const x = Math.round(a.x), y = Math.round(a.y), side = a.dir === 'left' ? -1 : 1;
    if (a.state === 'do' && a.act === 'sweep') {                                // cây chổi quét qua quét lại
      const sw = Math.round(Math.sin(t * 6) * 2), bx = x + side * 6 + sw;
      R(g, bx, y - 12, 1, 10, '#a07a50'); R(g, bx - 2, y - 2, 5, 2, '#d8b860'); R(g, bx - 2, y - 1, 5, 1, '#b8983a');
    } else if (a.state === 'do' && a.act === 'polish') {                        // khăn lau xe đưa qua đưa lại
      const sw = Math.round(Math.sin(t * 5) * 2);
      R(g, x - 2 + sw, y - 14, 4, 3, '#f2c94c'); R(g, x - 2 + sw, y - 14, 4, 1, '#ffe27a');
    } else if (a.id === 'bao-ve' && DTC.Clock.night > 0.3) {                    // đèn pin ban đêm
      const dx = a.dir === 'left' ? -1 : a.dir === 'right' ? 1 : 0, dy = a.dir === 'up' ? -1 : a.dir === 'down' ? 1 : 0;
      g.save(); g.globalAlpha = 0.28; g.fillStyle = '#fff3b0';
      for (let k = 1; k <= 4; k++) { const w = 2 + k * 2; g.fillRect(x + dx * (4 + k * 4) - w / 2, y - 8 + dy * (k * 4) - w / 4, w, w / 2 + 1); }
      g.restore();
      R(g, x + side * 5, y - 11, 2, 2, '#3a3e48'); R(g, x + side * 6, y - 11, 1, 1, '#fff3b0');
    } else if (a.state === 'do' && a.act === 'tend') {                          // bình tưới, nước rơi
      const bx = x + side * 7;
      R(g, bx - 2, y - 9, 5, 4, '#4f9e6a'); R(g, bx - 1, y - 10, 3, 1, '#6cc08b'); R(g, bx + side * 3, y - 9, 2, 1, '#4f9e6a');
      for (let k = 0; k < 3; k++) { const u = (t * 2 + k / 3) % 1; R(g, bx + side * (4 + k), y - 8 + Math.round(u * 8), 1, 1, '#8fd3ff'); }
    }
  }

  // Mèo
  function catSpot(id) {
    const p = P()[id];
    if (!p) return null;
    if (id === 'ng-giuong') return { x: px(p) + p.w * T - 10, y: ty(p.y) + p.d * T - 12 };
    const s = seatOf(id, 0.75);
    return s && { x: s.x, y: s.y - 2 };
  }
  function updateCat(p, dt) {
    let a = cats[p.id];
    const night = asleep(DTC.Clock.hour);
    if (!a) a = spawnPet(p, false);
    a.moving = false;
    if (a.onSeat && !a.hop) {
      const s = catSpot(a.onSeat);
      if (!s) a.onSeat = null; else { a.x = s.x; a.y = s.y; }
    }
    if (move(a, dt, 14)) { a.pose = Math.floor(a.walk * 8) % 2 ? 'walk0' : 'walk1'; return; }
    a.wait -= dt;
    if (a.wait > 0) return;
    const up = (id, pose, wait) => {
      const s = catSpot(id), it = P()[id], b = it && s && beside(it, s.x, s.y + 6);
      if (!b) return false;
      return walkTo(a, b, () => { a.hop = { x: s.x, y: s.y, then: () => { a.onSeat = id; a.pose = pose; a.wait = wait; } }; });
    };
    if (a.onSeat) {
      if (U.chance(night ? 0.1 : 0.5)) {
        const it = P()[a.onSeat], b = it && beside(it, a.x, a.y + 10);
        a.onSeat = null;
        if (b) { a.hop = { x: feet(b[0], b[1]).x, y: feet(b[0], b[1]).y }; a.wait = 0; return; }
      }
      a.wait = U.rand(3, 8);
      return;
    }
    const own = owner, r = Math.random();
    if (night && P()['ng-giuong'] && (p.bond >= 60 ? r < 0.7 : r < 0.3) && up('ng-giuong', 'sleep', U.rand(10, 20))) return;
    if (own && own.state === 'sit' && own.seat && own.seat.id === 'pk-ghe' && r < 0.6 && up('pk-ghe', 'loaf', U.rand(6, 12))) return;
    if (r < 0.1 && P()['pk-ghe'] && up('pk-ghe', night ? 'sleep' : 'loaf', U.rand(5, 10))) return;
    const rug = P()['pk-tham'];
    if (rug && (night || r < 0.3)) {
      const c0 = room('pk').c0, t = [c0 + rug.x + Math.floor(rug.w / 2), rug.y + rug.d - 1], g = occ(null).g;
      const tile = !g[t[1]][t[0]] ? t : U.pick(freeTiles('pk'));
      if (tile && walkTo(a, tile, () => { a.pose = night ? 'sleep' : U.pick(['loaf', 'sit', 'sleep']); a.wait = U.rand(4, 10); })) return;
    }
    if (own && r < 0.5) {                                                // đi theo chủ
      const near = nearOwner(own);
      if (near && walkTo(a, near, () => { a.pose = U.pick(['sit', 'loaf']); a.wait = U.rand(2, 5); a.dir = own.x < a.x ? 'left' : 'right'; })) return;
    }
    const yr = yardRoom();                                               // ban ngày hay ra sân nằm phơi nắng
    if (yr && !night && r < 0.72) { const t = U.pick(freeTiles(yr.id)); if (t && walkTo(a, t, rest(a, ['loaf', 'sit', 'sleep'], 4, 9))) return; }
    const tile = U.pick(freeTiles());
    if (tile && walkTo(a, tile, () => { a.pose = U.pick(['sit', 'loaf', 'stand']); a.wait = U.rand(2, 6); a.dir = U.chance(0.5) ? 'left' : 'right'; })) return;
    a.wait = 1;
  }

  // Chó, thỏ, rùa chỉ ở tầng có sân; mèo tầng nào cũng có
  const yardRoom = () => ROOMS.find(r => r.yard);
  function walkers() {
    const y = !!yardRoom();
    return DTC.Pets.list.filter(p => { const k = DTC.Pets.typeOf(p); return k === 'meo' || (y && (k === 'cho' || k === 'nho')); });
  }
  function spawnPet(p, outside) {
    const yr = yardRoom(), t = U.pick(outside && yr ? freeTiles(yr.id) : freeTiles()) || U.pick(freeTiles()) || [6, 5], f = feet(t[0], t[1]);
    return (cats[p.id] = { x: f.x, y: f.y, dir: 'right', walk: 0, pose: 'sit', wait: U.rand(1, 4), path: null, hop: null, onSeat: null });
  }
  const rest = (a, poses, w0, w1) => () => { a.pose = U.pick(poses); a.wait = U.rand(w0, w1); };
  const walkPose = (a, rate) => { a.pose = Math.floor(a.walk * rate) % 2 ? 'walk0' : 'walk1'; };
  // ô trống sát chủ trọ, cùng phòng
  function nearOwner(own) {
    const t = tileOf(own), g = occ(null).g;
    return [[t[0] + 1, t[1]], [t[0] - 1, t[1]], [t[0], t[1] + 1], [t[0], t[1] - 1]].find(([c, rr]) => c >= 0 && c < COLS && rr >= 0 && rr < ROWS && !g[rr][c] && roomOfCol(c) === roomOfCol(t[0]));
  }
  // ô trống gần cổng (rào trái sân, hàng cửa chính)
  function gateTile() {
    const yr = yardRoom();
    if (!yr) return null;
    const fr = F.front ? F.front.row : ROWS - 2, list = freeTiles(yr.id).filter(([c, r]) => Math.abs(c - yr.c0) + Math.abs(r - fr) <= 2);
    return U.pick(list) || null;
  }
  // Chó: theo chủ, canh cổng, lòng vòng trong sân; tối nằm cổng hoặc cạnh giường chủ (thân ≥ 60)
  function updateDog(p, dt) {
    const a = cats[p.id] || spawnPet(p, true);
    a.moving = false;
    if (move(a, dt, 18)) { walkPose(a, 8); return; }
    a.wait -= dt;
    if (a.wait > 0) return;
    const yr = yardRoom(), own = owner && owner.state !== 'away' ? owner : null, r = Math.random();
    if (asleep(DTC.Clock.hour)) {
      const bed = P()['ng-giuong'];
      if (bed && p.bond >= 60 && ownerAt('sleep')) { const b = beside(bed, px(bed) + bed.w * T / 2, ty(bed.y + bed.d) + 10); if (b && walkTo(a, b, rest(a, ['sleep'], 10, 20))) return; }
      const gt = gateTile();
      if (gt && walkTo(a, gt, rest(a, ['sleep', 'sleep', 'lie'], 8, 16))) return;
      a.pose = 'sleep'; a.wait = U.rand(8, 14);
      return;
    }
    if (own && r < 0.5) {
      const near = nearOwner(own);
      if (near && walkTo(a, near, () => { a.pose = U.pick(['sit', 'lie']); a.wait = U.rand(2, 5); a.dir = own.x < a.x ? 'left' : 'right'; })) return;
    }
    if (yr && r < 0.65) { const gt = gateTile(); if (gt && walkTo(a, gt, () => { a.pose = U.pick(['sit', 'lie']); a.wait = U.rand(3, 7); a.dir = 'left'; })) return; }
    const tile = U.pick(yr && r < 0.88 ? freeTiles(yr.id) : freeTiles());
    if (tile && walkTo(a, tile, rest(a, ['stand', 'sit', 'lie'], 2, 6))) return;
    a.wait = 1;
  }
  // Thỏ: nhảy quanh sân, có lúc vô nhà. Rùa: bò chậm, chỉ đi gần, hay rụt cổ.
  function updateNho(p, dt) {
    const turtle = p.kind === 'rua', a = cats[p.id] || spawnPet(p, true);
    a.moving = false;
    if (move(a, dt, turtle ? 2.5 : 9)) { walkPose(a, turtle ? 2 : 5); return; }
    a.wait -= dt;
    if (a.wait > 0) return;
    if (asleep(DTC.Clock.hour)) { a.pose = 'sleep'; a.wait = U.rand(8, 15); return; }
    const yr = yardRoom(), here = tileOf(a);
    let list = yr && Math.random() < (turtle ? 0.92 : 0.7) ? freeTiles(yr.id) : freeTiles();
    if (turtle) list = list.filter(([c, r]) => Math.abs(c - here[0]) + Math.abs(r - here[1]) <= 3);
    const tile = U.pick(list);
    if (tile && walkTo(a, tile, rest(a, turtle ? ['stand', 'stand', 'sleep'] : ['stand', 'loaf', 'loaf'], turtle ? 4 : 2, turtle ? 10 : 6))) return;
    a.wait = 1;
  }
  // Lồng chim: treo trên rào sân, sát vách nhà
  function cageSpots() {
    const yr = yardRoom();
    if (!yr) return [];
    return DTC.Pets.birds.slice(0, 3).map((p, i) => ({ p, x: yr.x0 + yr.cols * T - 22 - i * 18, y: WT + 12 }));
  }

  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    if (DTC.Render.where !== PLACE) return;                  // chỉ chạy khi đang xem trong nhà
    if (dirty) resolve();
    updateOwner(dt);
    if (DTC.Helpers.ready) for (const x of DTC.Helpers.list) updateHelper(x.id, dt);
    const list = walkers();
    for (const p of list) { const k = DTC.Pets.typeOf(p); if (k === 'meo') updateCat(p, dt); else if (k === 'cho') updateDog(p, dt); else updateNho(p, dt); }
    for (const id of Object.keys(cats)) if (!list.find(p => p.id === id)) delete cats[id];
  }

  // ---------- Vẽ ----------
  // ô tô đậu dưới hầm (Bước 7B): ô tô đang có (Bước 7C thêm xe 2–4 vào state.home.xe.cars)
  function parkedCars() {
    if (!DTC.Garage.ready) return [];
    const x = DTC.state.home.xe, list = (x.cars || []).slice();
    if (DTC.Garage.hasCar && !list.includes(x.car)) list.unshift(x.car);
    return list.slice(0, F.bays ? F.bays.n : 0);
  }
  const ownerAt = act => !!owner && owner.act === act && (owner.state === 'do' || owner.state === 'sit');
  const sitting = id => !!owner && owner.state === 'sit' && !!owner.seat && owner.seat.id === id;
  const ownerRoom = () => owner ? roomOfCol(tileOf(owner)[0]).id : null;
  const acOn = () => ownerAt('sleep') || ownerRoom() === 'ng';
  function wallTopStrip(g, x, y, w, h) { R(g, x, y, w, h, '#6a5648'); R(g, x, y, w, 1, '#8a7464'); }
  function walls(g, v) {
    P();
    const t = tier(), fr = F.front ? F.front.row : -1, Y = ROOMS[0], main = F.doors.find(d => d.main);
    R(g, v.left, v.top, v.W, v.H, '#1f1a22');
    g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.textAlign = 'left';
    if (F.front) {
      // ngoài cổng: ngõ xóm Hoa Sứ (bê tông)
      R(g, -60, WT - 6, 54, Y0 + HH + 10 - WT + 6, '#8a8478');
      for (let y = WT; y < Y0 + HH + 10; y += 12) R(g, -60, y, 54, 1, '#7a746a');
      for (let i = 0; i < 30; i++) R(g, -58 + Math.floor(hash(i) * 50), WT + Math.floor(hash(i + 9) * (Y0 + HH - WT)), 2, 1, i % 2 ? '#9a9488' : '#76706a');
      g.fillStyle = '#f4ecd8'; g.fillText('← Ngõ', -40, ty(fr) + 4);
    } else if (F.under) A().hamRamp(g, -60, WT - 6, 54, Y0 + HH + 10 - WT + 6, now());   // tầng hầm: dốc lên ngõ
    else A().below(g, -60, WT - 6, 54, Y0 + HH + 10 - WT + 6);           // trên lầu: nhìn xuống ngõ
    const nt = DTC.Clock.night, tt = now();
    for (const rm of ROOMS) {
      const x0 = rm.x0, w = rm.cols * T;
      if (rm.yard) {                                                       // sân trước: trời + rào, nền sân, cỏ dại
        A().yardBack(g, t, x0, WT, w, WH);
        g.save(); g.beginPath(); g.rect(x0, Y0, w, HH); g.clip();
        A().yardGround(g, H().level(rm.floor), t, x0, Y0, w, HH, fr, T);
        if (t === 0 && H().level(rm.floor) === 0) {
          const o = occ(null).g;
          for (let r = 0; r < ROWS; r++) for (let c = 0; c < rm.cols; c++) if (!o[r][rm.c0 + c] && r !== fr && hash(c * 7 + r * 13) > 0.35) A().weeds(g, x0 + c * T, ty(r), c * 31 + r * 17);
        }
        g.restore();
        R(g, x0, Y0, w, 2, 'rgba(40, 30, 50, 0.18)');
        continue;
      }
      if (rm.balcony) {                                                    // ban công: trời + mái nhà hàng xóm, sàn gạch tàu
        if (rm.roof) A().roofBack(g, x0, WT, w, WH); else A().balconyBack(g, x0, WT, w, WH);
        g.save(); g.beginPath(); g.rect(x0, Y0, w, HH); g.clip();
        A().balconyFloor(g, x0, Y0, w, HH);
        g.restore();
        R(g, x0, Y0, w, 2, 'rgba(40, 30, 50, 0.18)');
        continue;
      }
      if (rm.lift) {                                                       // giếng thang máy: vách kính sau, sàn đá, chưa có thang thì ván che
        A().liftWall(g, x0, WT, w, WH, H().lift, F.n, PLAN.floors, tt);
        g.save(); g.beginPath(); g.rect(x0, Y0, w, HH); g.clip();
        A().liftFloor(g, x0, Y0, w, HH, D().stairRows * T, H().lift);
        g.restore();
        R(g, x0, Y0, w, 3, 'rgba(40, 30, 50, 0.16)');
        continue;
      }
      // tường sau
      R(g, x0, WT, w, WH, t >= 1 ? '#efe4cc' : '#d6cab0');
      A().wallFace(g, rm.wall, t, x0, WT, w, WH);
      R(g, x0, WT, w, 2, t >= 1 ? '#d8cab0' : '#b8ab90');
      if (t === 0 && rm.wall === 'son') {
        for (let i = 0; i < 3; i++) { const x = x0 + Math.floor(hash(i + rm.c0) * (w - 20)); R(g, x, WT + 2, 8 + Math.floor(hash(i + 5) * 10), 4 + Math.floor(hash(i + 1) * 8), 'rgba(120, 120, 80, 0.25)'); }
        R(g, x0 + 20 + Math.floor(hash(rm.c0 + 20) * (w - 40)), WT + 2, 2, 16, 'rgba(140, 120, 90, 0.3)');
      }
      if (rm.wall !== 'wc' && rm.wall !== 'ham') { R(g, x0, Y0 - 4, w, 4, t >= 1 ? '#b89a70' : '#9a8a6a'); R(g, x0, Y0 - 4, w, 1, t >= 1 ? '#d8bc90' : '#b0a080'); }
      R(g, x0, WT, 3, WH, 'rgba(40, 30, 50, 0.15)'); R(g, x0 + w - 3, WT, 3, WH, 'rgba(40, 30, 50, 0.15)');
      // sàn: theo món sàn của phòng, phòng mới của nhà phố có sàn cố định (ground)
      g.save(); g.beginPath(); g.rect(x0, Y0, w, HH); g.clip();
      if (rm.floor) A().roomFloor(g, rm.id, H().level(rm.floor), x0, Y0, w, HH);
      else A().floor(g, rm.ground || 1, x0, Y0, w, HH);
      if (rm.stairs) A().stairs(g, rm.stairs, x0, Y0, w, D().stairRows * T, tt);
      g.restore();
      R(g, x0, Y0, w, 3, 'rgba(40, 30, 50, 0.16)');
      if (rm.stairs) A().stairsWall(g, rm.stairs, x0, WT, w, WH);
    }
    if (F.bays) { const B = F.bays; A().bays(g, room(B.room).x0 + B.x * T, Y0, B, T, parkedCars(), tt); }
    // cửa sổ
    for (const wd of F.windows) {
      const rm = room(wd.room), x = rm.x0 + wd.col * T + 4, ww = wd.w * T - 8, y = WT + 8, wh = wd.room === 'wc' ? 12 : 20;
      R(g, x - 2, y - 2, ww + 4, wh + 4, t >= 1 ? '#e6e8ec' : '#6a4a32');
      const sky = nt > 0.5 ? '#26345a' : nt > 0.15 ? '#c98a6a' : '#9fd3f0';
      R(g, x, y, ww, wh, sky); R(g, x, y + wh - 5, ww, 5, nt > 0.5 ? '#1e2a40' : '#b8e0c0');
      if (nt > 0.5) { R(g, x + 3, y + 3, 1, 1, '#ffffff'); if (ww > 10) R(g, x + ww - 5, y + 5, 1, 1, '#e8e0a0'); }
      else if (ww > 12) { R(g, x + 3, y + wh - 8, 6, 3, '#d8dce4'); R(g, x + ww - 10, y + wh - 10, 7, 5, '#c9ced6'); }
      if (DTC.Weather.raining) { g.fillStyle = 'rgba(220, 235, 250, 0.7)'; for (let i = 0; i < 4; i++) g.fillRect(x + ((i * 5 + Math.floor(tt * 20)) % ww), y + ((i * 7 + Math.floor(tt * 40)) % Math.max(1, wh - 3)), 1, 3); }
      if (wd.room === 'wc') { g.fillStyle = 'rgba(255, 255, 255, 0.45)'; g.fillRect(x, y, ww, wh); }           // kính mờ
      else R(g, x + Math.floor(ww / 2), y, 1, wh, t >= 1 ? '#c9ced6' : '#5a3a22');
      if (wd.room !== 'wc' && wd.room !== 'bep') {
        if (t >= 1) { R(g, x - 4, y - 3, 4, wh + 6, '#c8a0b8'); R(g, x + ww, y - 3, 4, wh + 6, '#c8a0b8'); R(g, x - 4, y - 3, 1, wh + 6, '#e0c0d4'); }
        else { R(g, x - 6, y - 1, 5, wh + 2, '#6f8a5a'); for (let k = 0; k < wh; k += 3) R(g, x - 6, y + k, 5, 1, '#5a7048'); }
      }
      R(g, x - 3, y + wh + 1, ww + 6, 2, t >= 1 ? '#f4f4f6' : '#8a6a4a');
      if (wd.sill) A().draw(g, 'v-chau', H().level('v-chau'), x, y + wh + 1, ww, 0, {});
    }
    // đầu tường: trên, trái (rào sân có cổng / lan can ban công / tường), phải, trước, vách giữa phòng (có ô cửa)
    const fence = (x, y, w, h) => { R(g, x, y, w, h, t >= 1 ? '#d8d0bc' : '#9a8e76'); R(g, x, y, w, 1, t >= 1 ? '#f4ecd8' : '#b8ab90'); };
    const rail = (x, y, w, h) => A().rail(g, x, y, w, h);
    const outdoor = Y.yard || Y.balcony, edge = Y.yard ? fence : rail, yw = outdoor ? Y.cols * T : 0;
    wallTopStrip(g, Y.x0 + yw, WT - 6, W - yw + 6, 6);
    if (outdoor) edge(-6, WT - 6, yw + 6, 6);
    if (F.front) { fence(-6, WT, 6, ty(fr) - WT); fence(-6, ty(fr + 1), 6, Y0 + HH - ty(fr + 1)); }
    else if (Y.balcony) rail(-6, WT, 6, Y0 + HH - WT);
    else wallTopStrip(g, -6, WT, 6, Y0 + HH - WT);
    wallTopStrip(g, W, WT, 6, Y0 + HH - WT);
    if (outdoor) edge(-6, Y0 + HH, yw + 6, 6);
    wallTopStrip(g, Y.x0 + yw, Y0 + HH, W - yw + 6, 6); R(g, -6, Y0 + HH + 6, W + 12, 4, '#3a2e28');
    if (F.front) {
      R(g, -6, ty(fr), 6, T, '#8a8478');
      const gate = H().level('mt-cong');                                 // cánh cổng mở vào sân
      const gc = ['#7a4a32', '#3a5a8a', '#c9ced6', '#2b2226', '#3a3e48'][Math.min(4, gate)];
      R(g, 0, ty(fr) - 12, 2, 12, gc); for (let j = ty(fr) - 11; j < ty(fr); j += 3) R(g, 1, j, 1, 1, '#d8c8a8');
    }
    for (const d of F.doors) {
      const b = room(d.b), x = b.x0 - GAP;
      wallTopStrip(g, x, WT - 6, GAP, ty(d.row) - WT + 6); wallTopStrip(g, x, ty(d.row + 1), GAP, Y0 + HH - ty(d.row + 1));
      R(g, x, ty(d.row), GAP, T, '#8a7a60'); R(g, x, ty(d.row), GAP, 1, '#5a4a42'); R(g, x, ty(d.row + 1) - 1, GAP, 1, '#5a4a42');
      if (d.glass) { R(g, b.x0, ty(d.row) - 12, 2, 12, '#9ab8c8'); R(g, b.x0, ty(d.row) - 12, 1, 12, '#dceef6'); }   // cửa kính lùa ra ban công
    }
    if (main) {                                                           // cánh cửa chính mở vào phòng khách
      const door = H().level('mt-cua'), dx = room(main.b).x0;
      R(g, dx, ty(main.row) - 12, 3, 12, ['#7a5a3a', '#8a5a3a', '#5c3820', '#3a3e48', '#2b2226'][Math.min(4, door)] || '#7a5a3a'); R(g, dx, ty(main.row) - 12, 3, 1, '#c9a070');
    }
    // tên phòng trên đầu tường; nhà nhiều tầng: tên tầng ở góc trái
    g.font = '6px "VT323", monospace'; g.textBaseline = 'top';
    for (const rm of ROOMS) { g.fillStyle = '#d8c8b0'; g.fillText(rm.name, rm.x0 + 2, WT - 7); }
    if (PLAN.floors.length > 1) { g.fillStyle = '#fff4a8'; g.fillText(F.name, -56, WT - 14); }
    // thảm, đồ treo tường
    for (const id in P()) {
      const p = P()[id];
      if (drag && drag.id === id && drag.moved) continue;
      if (p.kind === 'rug') A().draw(g, id, p.L, px(p), ty(p.y), p.w * T, p.d * T, {});
      else if (p.kind === 'wall') A().draw(g, id, p.L, px(p), WT, p.w * T, WH, { t: tt, hour: DTC.Clock.hour, on: (id === 'ng-mat' && acOn()) || (id === 'pcb-mat' && H().cobaHere) });
    }
  }

  // Cô Ba về chơi (Home.cobaHere): ở phòng Cô Ba — ngày đứng cạnh giường, tối ngủ trên giường
  function cobaSpot() {
    if (!H().cobaHere) return null;
    const p = P()['pcb-giuong'];
    if (!p) return null;
    const h = DTC.Clock.hour;
    if (h < 7 || h >= 22) { const s = seatOf('pcb-giuong'); return s && { x: s.x, y: s.y, dir: 'down', lie: true }; }
    const b = beside(p, px(p) + p.w * T + 8, ty(p.y + 1));
    if (!b) return null;
    const f = feet(b[0], b[1]);
    return { x: f.x, y: f.y, dir: h >= 17 ? 'left' : 'down' };
  }
  function sitters(id) {
    const out = [];
    if (sitting(id)) out.push({ who: 'owner' });
    if (id === 'pcb-giuong') { const c = cobaSpot(); if (c && c.lie) out.push({ who: 'coba', c }); }
    for (const p of DTC.Pets.cats) { const a = cats[p.id]; if (a && a.onSeat === id && !a.hop) out.push({ who: 'cat', p, a }); }
    return out;
  }
  function drawOwner(g, a, seated) {
    const look = DTC.Profile.look;
    if (seated && a.seat && a.seat.lie) {                                // nằm: chỉ thấy đầu trên gối, người dưới mền
      const cv = DTC.Sprites.get(look, 'down', 0, 'ngu');
      g.drawImage(cv, 0, 0, cv.width, 18, Math.round(a.x) - DTC.Sprites.ox, Math.round(a.y) - 4, cv.width, 18);
      return;
    }
    const frame = a.moving ? 1 + (Math.floor(a.walk * 6) % 2) : 0;
    DTC.Sprites.draw(g, look, a.x, a.y - (seated ? (a.dir === 'down' ? 5 : 4) : 0), a.dir, seated ? 0 : frame, 'binh');
  }
  function drawCat(g, p, a, t) {
    DTC.PetArt.pet(g, p, a.x, a.y, a.pose, a.dir === 'left' ? -1 : 1, t);
    if (a.pose === 'sleep' && Math.floor(t * 0.8 + p.id.length) % 3 === 0) { g.fillStyle = '#ffffff'; g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('z', a.x + 3, a.y - 10 - (t % 1) * 3); }
  }
  function zzz(g, a, t) { if (Math.floor(t * 0.7) % 2 === 0) { g.fillStyle = '#ffffff'; g.font = '8px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('z', a.x + 6, a.y - 8 - (t % 1) * 4); } }
  function drawOns(g, host, hx, hy, t) {
    for (const id in P()) {
      const p = P()[id];
      if (p.kind !== 'on' || p.host !== host.id) continue;
      const b = onBox(p), dx = hx - px(host), dy = hy - ty(host.y);
      const on = id === 'lv-may' ? sitting('lv-ban') : id === 'bep-nau' ? ownerAt('cook') || Object.values(helpers).some(a => a.act === 'cook' && a.state === 'do') : false;
      A().draw(g, id, p.L, b.x + dx, hy, b.w, 0, { top: b.top + dy, on, t });
    }
  }
  function drawItem(g, p, x, y, t) {
    const id = p.id, w = p.w * T, d = p.d * T, o = { r: p.r, t, on: false };
    if (id === 'pk-tv') o.on = sitting('pk-ghe');
    if (id === 'wc-tam') o.on = ownerAt('shower');
    if (id === 'ng-mat') o.on = acOn();
    if (id === 'pcb-mat') o.on = H().cobaHere;
    if (id === 'gym-chay') o.on = ownerAt('run');
    if (id === 'gt-game') o.on = ownerAt('game');
    const art = A().ART[id];
    if (!art || !art.seat) { A().draw(g, id, p.L, x, y, w, d, o); drawOns(g, p, x, y, t); return; }
    const list = sitters(id), lying = id === 'ng-giuong' || id === 'pcb-giuong', coba = list.find(s => s.who === 'coba');
    o.lying = lying && (sitting(id) || !!coba);
    A().base(g, id, p.L, x, y, w, d, o);
    drawOns(g, p, x, y, t);
    for (const s of list) {
      if (s.who === 'owner') drawOwner(g, owner, true);
      else if (s.who === 'coba') { const cv = DTC.Sprites.get(DTC.Looks.fixed('coBa'), 'down', 0, 'ngu'); g.drawImage(cv, 0, 0, cv.width, 18, Math.round(s.c.x) - DTC.Sprites.ox, Math.round(s.c.y) - 4, cv.width, 18); }
      else if (!lying) drawCat(g, s.p, s.a, t);
    }
    A().over(g, id, p.L, x, y, w, d, o);
    if (lying) { for (const s of list) if (s.who === 'cat') drawCat(g, s.p, s.a, t); if (sitting(id)) zzz(g, owner, t); if (coba) zzz(g, coba.c, t); }
  }
  function things(g) {
    const t = now(), list = [];
    for (const id in P()) {
      const p = P()[id];
      if (p.kind === 'rug' || p.kind === 'wall' || p.kind === 'on') continue;
      if (drag && drag.id === id && drag.moved) continue;
      list.push({ y: ty(p.y + p.d), z: 0, draw: () => drawItem(g, p, px(p), ty(p.y), t) });
    }
    if (owner && owner.state !== 'sit' && owner.state !== 'away') list.push({ y: owner.y, z: 1, draw: () => drawOwner(g, owner, false) });
    const cb = cobaSpot();
    if (cb && !cb.lie) list.push({ y: cb.y, z: 1, draw: () => DTC.Sprites.draw(g, DTC.Looks.fixed('coBa'), cb.x, cb.y, cb.dir, 0, 'vui') });
    for (const p of walkers()) { const a = cats[p.id]; if (a && !(a.onSeat && !a.hop)) list.push({ y: a.y, z: 1, draw: () => drawCat(g, p, a, t) }); }
    const cover = DTC.Clock.night > 0.6;
    for (const c of cageSpots()) list.push({ y: Y0 - 1, z: 0, draw: () => DTC.PetArt.cage(g, c.p, c.x, c.y, t + c.x * 0.1, cover && c.p.gear.wear > 0) });
    for (const a of Object.values(helpers)) if (a.state !== 'away') list.push({ y: a.y, z: 1, draw: () => drawHelper(g, a, t) });
    list.sort((a, b) => a.y - b.y || a.z - b.z);
    for (const e of list) e.draw();
  }

  // Đêm: tối dần; phòng có chủ trọ thì đèn sáng, TV / máy tính hắt sáng; ngủ thì tắt đèn (đèn ngủ nếu có)
  const GLOW = { bep: ['255, 220, 160', 0.45], wc: ['230, 240, 255', 0.45], lv: ['255, 236, 200', 0.4], pcb: ['255, 214, 160', 0.4], tho: ['255, 150, 110', 0.35],
    td: ['255, 230, 200', 0.42], giat: ['230, 240, 255', 0.42], thuong: ['255, 210, 140', 0.16] };
  function lights(g, v) {
    const d = DTC.Clock.darkness();
    if (d > 0) { g.fillStyle = 'rgba(16, 20, 48, ' + d + ')'; g.fillRect(v.left, v.top, v.W, v.H); }
    const n = DTC.Clock.night;
    if (n <= 0.15 || !owner) return;
    const t = now(), rm = owner.state === 'away' ? null : room(ownerRoom());
    g.save(); g.globalCompositeOperation = 'lighter';
    const glow = (r, gl, k) => { if (gl) { g.fillStyle = 'rgba(' + gl[0] + ', ' + gl[1] * n * (k || 0.6) + ')'; g.fillRect(r.x0, WT, r.cols * T, WH + HH); } };
    if (ownerAt('sleep')) { if (H().level('ng-den') >= 2 && room('ng')) glow(room('ng'), ['255, 190, 120', 0.25], 0.4); }
    else if (!rm) { /* ở tầng khác */ }
    else if (rm.id === 'pk') glow(rm, DTC.HomeArt.ART['pk-den'].glow(H().level('pk-den'), t));
    else if (rm.id === 'ng') glow(rm, DTC.HomeArt.ART['ng-den'].glow(H().level('ng-den'), t));
    else if (!rm.yard) glow(rm, GLOW[rm.id]);
    if (room('tho')) glow(room('tho'), ['255, 120, 90', 0.18], 1);         // đèn thờ luôn đỏ
    if (room('pcb') && H().cobaHere && DTC.Clock.hour < 22) glow(room('pcb'), GLOW.pcb);
    if (ROOMS[0].yard && H().level('v-den') >= 1) glow(ROOMS[0], ['255, 210, 140', 0.1 + 0.05 * H().level('v-den')], 1);   // đèn sân
    const tv = P()['pk-tv'];
    if (tv && sitting('pk-ghe')) { g.fillStyle = 'rgba(90, 150, 255, ' + (0.1 + 0.04 * Math.sin(t * 5)) * n + ')'; g.fillRect(px(tv) - 8, ty(0), tv.w * T + 16, T * 4); }
    const desk = P()['lv-ban'];
    if (desk && sitting('lv-ban')) { g.fillStyle = 'rgba(120, 180, 255, ' + 0.12 * n + ')'; g.fillRect(px(desk) - 6, ty(desk.y) - 12, desk.w * T + 12, T * 2 + 12); }
    g.restore();
  }

  // ---------- Bấm, Bố trí ----------
  let drag = null;
  function bbox(p) {
    const art = A().ART[p.id] || {};
    if (p.kind === 'on') { const b = onBox(p), h = art.h ? art.h[p.L] || 8 : 8; return { x: b.x, y: b.top - h, w: b.w, h: h + 2 }; }
    const x = px(p);
    if (p.kind === 'wall') {
      const wb = art.wallBox && art.wallBox[p.L];
      if (wb) return { x, y: WT + wb[0], w: p.w * T, h: wb[1] };
      if (p.id === 'pk-den') return { x, y: WT - 3, w: p.w * T, h: p.L >= 4 ? 30 : p.L === 3 ? 22 : 12 };
      return p.L === 3 ? { x, y: WT - 3, w: p.w * T, h: WH + 10 } : { x, y: WT + 3, w: p.w * T, h: p.L === 2 ? 32 : 18 };
    }
    const h = p.kind === 'rug' ? 0 : A().height(p.id, p.L);
    return { x, y: ty(p.y) - h, w: p.w * T, h: p.d * T + h };
  }
  function sillBox() {
    const wd = F.windows.find(w => w.sill);
    if (!wd) return null;
    const rm = room(wd.room);
    return { x: rm.x0 + wd.col * T + 2, y: WT + 14, w: wd.w * T - 4, h: 18 };
  }
  function hit(x, y, arranging) {
    let best = null;
    for (const id in P()) {
      const p = P()[id];
      if (arranging && p.kind === 'on') continue;
      const b = bbox(p), a = b.w * b.h + (p.kind === 'rug' ? 1e5 : 0) - (p.kind === 'on' ? 1e4 : 0);
      if (x >= b.x - 1 && x <= b.x + b.w + 1 && y >= b.y - 1 && y <= b.y + b.h + 1 && (!best || a < best.a)) best = { id, a };
    }
    if (!best && !arranging) { const s = sillBox(); if (s && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return 'v-chau'; }
    return best && best.id;
  }
  function candidate(wx, wy) {
    const p = placed[drag.id], rm = room(p.room);
    const c = U.clamp(Math.round((wx - drag.gx - rm.x0) / T), 0, rm.cols - p.w);             // bóng dừng ở mép phòng
    const r = p.kind === 'wall' || p.kind === 'back' ? 0 : U.clamp(Math.round((wy - drag.gy - Y0) / T), 0, ROWS - p.d);
    return { x: c, y: r };
  }
  function outline(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }
  function overlay(g) {
    const sel = DTC.HomeScene && DTC.HomeScene.selected;
    if (!DTC.InsideScene.arrange) {
      if (sel && P()[sel]) { const b = bbox(P()[sel]); outline(g, b.x - 1, b.y - 1, b.w + 2, b.h + 2, '#fff4a8'); }
      else if (sel === 'v-chau') { const b = sillBox(); if (b) outline(g, b.x, b.y, b.w, b.h, '#fff4a8'); }
      hearts(g);
      return;
    }
    g.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (const rm of ROOMS) {
      for (let c = 1; c < rm.cols; c++) g.fillRect(rm.x0 + c * T, Y0, 1, HH);
      for (let r = 1; r < ROWS; r++) g.fillRect(rm.x0, ty(r), rm.cols * T, 1);
    }
    g.fillStyle = 'rgba(255, 220, 120, 0.25)';
    for (const [c, r] of doorTiles()) g.fillRect(colX(c), ty(r), T, T);
    if (drag && drag.moved) {
      const p = placed[drag.id], cd = drag.cand, rm = room(p.room), x = rm.x0 + cd.x * T, t = now();
      g.globalAlpha = 0.8;
      if (p.kind === 'wall') A().draw(g, p.id, p.L, x, WT, p.w * T, WH, { t, hour: DTC.Clock.hour });
      else if (p.kind === 'rug') A().draw(g, p.id, p.L, x, ty(cd.y), p.w * T, p.d * T, {});
      else drawItem(g, p, x, ty(cd.y), t);
      g.globalAlpha = 1;
      g.fillStyle = drag.ok ? 'rgba(110, 220, 130, 0.35)' : 'rgba(240, 80, 70, 0.4)';
      if (p.kind === 'wall') g.fillRect(x, WT, p.w * T, 4); else g.fillRect(x, ty(cd.y), p.w * T, p.d * T);
    } else {
      for (const id in P()) { const p = P()[id]; if (p.kind === 'on') continue; const b = bbox(p); outline(g, b.x - 1, b.y - 1, b.w + 2, b.h + 2, D().items[id].turn ? 'rgba(140, 220, 255, 0.7)' : 'rgba(255, 244, 168, 0.55)'); }
    }
  }

  // tim khi vuốt mèo
  const floats = [];
  function hearts(g) {
    const t = now();
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i], k = (t - f.at) / 1.4;
      if (k >= 1) { floats.splice(i, 1); continue; }
      if (k < 0) continue;
      g.globalAlpha = 1 - k * k;
      const x = Math.round(f.x - 2 + Math.sin(k * 8) * 1.5), y = Math.round(f.y - k * 14);
      R(g, x, y, 2, 1, '#e5534b'); R(g, x + 3, y, 2, 1, '#e5534b'); R(g, x - 1, y + 1, 7, 1, '#e5534b'); R(g, x, y + 2, 5, 1, '#e5534b'); R(g, x + 1, y + 3, 3, 1, '#c8443a'); R(g, x + 2, y + 4, 1, 1, '#c8443a');
      g.globalAlpha = 1;
    }
  }

  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const on = () => DTC.Render.where === PLACE && DTC.InsideScene.arrange && !DTC.UI.modalOpen;
    canvas.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0) return;
      const w = world(e), id = hit(w.x, w.y, true);
      if (!id || D().items[id].fixed) return;                             // món cố định (thang máy) không kéo
      const p = placed[id];
      drag = { id, gx: w.x - px(p), gy: w.y - ty(p.y), sx: e.clientX, sy: e.clientY, moved: false, cand: { x: p.x, y: p.y }, ok: true };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e), c = candidate(w.x, w.y), p = placed[drag.id];
      drag.cand = c; drag.ok = fits(occ(drag.id), p.room, p.kind, p, c.x, c.y);
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag, p = placed[d.id], it = D().items[d.id], L0 = lay();
      drag = null;
      if (!d.moved) {
        if (it.turn) { L0[d.id] = { x: p.x, y: p.y, r: p.r === 'up' ? 'down' : 'up', rm: p.room }; dirty = true; DTC.Sound.play('click'); }
        else DTC.emit('home:slotTap', { id: d.id });
        return;
      }
      if (d.ok && (d.cand.x !== p.x || d.cand.y !== p.y)) { L0[d.id] = { x: d.cand.x, y: d.cand.y, r: p.r, rm: p.room }; dirty = true; DTC.Sound.play('buy'); }
      else if (!d.ok) DTC.UI.toast('Chỗ đó đặt không được (đụng món khác, lối đi, cửa sổ, hoặc ra khỏi phòng).', 2500);
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }

  DTC.module('InsideScene', {
    place: PLACE,
    arrange: false,
    newGame(s) { if (s.home) s.home.layout = {}; },
    afterLoad(s) { if (s.home && !s.home.layout) s.home.layout = {}; },
    init() {
      geo();
      const L = (name, z, fn) => DTC.Render.layer(name, z, fn, PLACE);
      L('trong-phong', 0, walls);
      L('trong-do', 10, things);
      L('trong-den', 40, lights);
      L('trong-tren', 50, overlay);
      for (const ev of ['home:buy', 'home:tier', 'game:new', 'game:loaded']) DTC.on(ev, () => { dirty = true; });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { reset(); this.arrange = false; });
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { this.arrange = false; drag = null; reset(); } else { FLOOR = 1; dirty = true; } });
      DTC.on('home:tier', () => { FLOOR = 1; reset(); });
      DTC.on('pet:pet', ({ pet }) => {
        const a = cats[pet.id];
        if (!a || DTC.Render.where !== PLACE) return;
        for (let k = 0; k < 3; k++) floats.push({ x: a.x + (k - 1) * 4, y: a.y - 14 - k * 2, at: now() + k * 0.15 });
      });
      pointer(document.getElementById('game'));
    },
    update,
    get placed() { return P(); },
    get _owner() { return owner; },
    // Tầng đang xem, số tầng của mặt bằng hiện tại, đổi tầng (nút Lên lầu / Xuống, bấm cầu thang)
    get floor() { P(); return FLOOR; },
    get floors() { return planOf(tier()).floors; },
    setFloor(n) {
      if (n === FLOOR || !planOf(tier()).floors.some(f => f.n === n)) return false;
      const up = n > FLOOR;
      FLOOR = n; dirty = true; drag = null; reset(); P();
      const st = stairRoom(), R2 = DTC.Render;                              // khung nhìn canh cầu thang
      if (st && R2.where === PLACE) { R2.cam = { cx: st.x0 + st.cols * T / 2, cy: R2.view.top + R2.view.H / 2 }; R2.place(); }
      DTC.emit('trong:floor', { floor: FLOOR, up });
      return true;
    },
    // Dời khung nhìn qua phòng có món id (bảng Sắm đồ chọn món ở phòng đang khuất); món ở tầng khác thì đổi tầng
    focus(id) {
      const it = D().items[id];
      if (!it || DTC.Render.where !== PLACE) return;
      P();
      const rid = itemOf(id).room, n = floorOfRoom(rid);
      if (n && n !== FLOOR) this.setFloor(n);
      const rm = room(rid), R2 = DTC.Render, v = R2.view;
      if (!rm || (rm.x0 >= v.left && rm.x0 + rm.cols * T <= v.right)) return;
      R2.cam = { cx: rm.x0 + rm.cols * T / 2, cy: v.top + v.H / 2 };
      R2.place();
    },
    tap(x, y) {
      if (!DTC.state || !DTC.state.home || this.arrange) return this.arrange;
      for (const p of walkers()) {
        const a = cats[p.id];
        if (a && x >= a.x - 9 && x <= a.x + 9 && y >= a.y - 14 && y <= a.y + 2) { DTC.emit('pet:tap', { id: p.id }); return true; }
      }
      for (const c of cageSpots()) if (x >= c.x - 1 && x <= c.x + 14 && y >= c.y && y <= c.y + 17) { DTC.emit('pet:tap', { id: c.p.id }); return true; }
      for (const a of Object.values(helpers)) if (a.state !== 'away' && x >= a.x - 7 && x <= a.x + 7 && y >= a.y - 24 && y <= a.y + 2) { DTC.emit('helper:tap', { id: a.id }); return true; }
      const lf = liftRoom();                                                // bấm thang máy (đã lắp): chọn tầng
      if (lf && H().lift && x >= lf.x0 && x < lf.x0 + lf.cols * T && y >= WT && y < ty(D().stairRows)) { DTC.Sound.play('click'); DTC.emit('trong:lift', { floor: FLOOR }); return true; }
      const id = hit(x, y, false);
      if (id) { DTC.emit('home:slotTap', { id }); return true; }
      const st = stairRoom();                                               // bấm cầu thang: lên / xuống tầng
      if (st && x >= st.x0 && x < st.x0 + st.cols * T && y >= WT && y < ty(D().stairRows)) {
        const up = st.stairs === 'up' || (st.stairs === 'both' && x < st.x0 + st.cols * T / 2);       // hai chiều: nửa trái lên, nửa phải xuống
        const fl = planOf(tier()).floors, i = fl.findIndex(f => f.n === FLOOR), to = up ? fl[i + 1] : fl[i - 1];
        if (to) { DTC.Sound.play('click'); this.setFloor(to.n); }
        return true;
      }
      for (const rm of ROOMS) if (x >= rm.x0 && x < rm.x0 + rm.cols * T && y >= Y0 && y < Y0 + HH) { if (rm.floor || rm.tap) DTC.emit('home:slotTap', { id: rm.floor || rm.tap }); return true; }
      return false;
    },
  });
})();
