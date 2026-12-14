// Trong nhà mình, nhìn từ trên xuống (place 'trong'). Bản thử: phòng khách. Số liệu chỗ đặt ở data/inside.js, hình ở js/gfx/inside-art.js.
//   Ngoài xóm vẫn nhìn ngang (js/gfx/home-scene.js). Nút "Vào nhà" / "Ra sân" ở js/ui/home-panel.js.
//   Phòng: tường sau (cửa sổ, đồng hồ, đèn), sàn ô vuông, tường trái có cửa chính ra sân, tường phải có lối qua phòng ngủ, bếp.
//   Món: cùng cấp với Nhà mình (DTC.Home.level), chỗ đặt tính ở resolve(): chỗ người chơi chọn (state.home.layout),
//     đụng món khác (ví dụ nâng cấp sofa to ra) thì tự dời qua chỗ trống gần nhất.
//   Chủ trọ: còn thức thì ở phòng khách đi lại, ngắm đồ, ngồi sofa xem TV (TV mở). Khuya đi ngủ ra lối bên phải.
//   Mèo: đi lại, ngồi, nằm thảm, nhảy lên sofa nằm cạnh chủ; khuya ngủ trên thảm hoặc sofa. Bấm mèo = vuốt (pet:tap).
//   Bấm món → 'home:slotTap' (thẻ món như ngoài xóm). Bấm sàn trống → thẻ Sàn.
//   Bố trí (InsideScene.arrange): kéo món qua ô khác (xanh: đặt được, đỏ: không), bấm sofa / ghế massage để xoay lên xuống.
(function () {
  const PLACE = 'trong';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const U = DTC.util;
  const D = () => DTC.data.inside;
  const H = () => DTC.Home;
  const A = () => DTC.InsideArt;
  const now = () => performance.now() / 1000;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  const T = 16;
  let COLS = 12, ROWS = 7, WT = 22, WH = 40, Y0 = 62, W = 192, HH = 112;
  function geo() { const d = D(); COLS = d.cols; ROWS = d.rows; WT = d.wallTop; WH = d.wallH; Y0 = WT + WH; W = COLS * T; HH = ROWS * T; }
  const tx = c => c * T, ty = r => Y0 + r * T;
  const feet = (c, r) => ({ x: tx(c) + 8, y: ty(r) + 12 });
  const tileOf = a => [U.clamp(Math.floor(a.x / T), 0, COLS - 1), U.clamp(Math.floor((a.y - Y0 - 1) / T), 0, ROWS - 1)];
  const lay = () => DTC.state.home.layout || (DTC.state.home.layout = {});
  const tier = () => DTC.state.home.tier;
  const doorTiles = () => [[0, D().doors.front.row], [COLS - 1, D().doors.inner.row]];

  // ---------- Chỗ đặt ----------
  let placed = {}, dirty = true;
  function sizeOf(id, L) {
    const it = D().items[id], s = it.size && it.size[L];
    if (!s) return null;
    return it.kind === 'wall' ? { w: s, d: 0 } : { w: s[0], d: s[1] };
  }
  function occ(skip) {
    const g = [];
    for (let r = 0; r < ROWS; r++) g.push(new Array(COLS).fill(null));
    for (const [c, r] of doorTiles()) g[r][c] = '#door';
    const wall = new Array(COLS).fill(null);
    for (const w of D().windows) for (let i = 0; i < w.w; i++) wall[w.col + i] = '#win';
    for (const id in placed) {
      if (id === skip) continue;
      const p = placed[id];
      if (p.kind === 'wall') for (let i = 0; i < p.w; i++) wall[p.x + i] = id;
      else if (p.kind !== 'rug') for (let r = p.y; r < p.y + p.d; r++) for (let c = p.x; c < p.x + p.w; c++) g[r][c] = id;
    }
    return { g, wall };
  }
  function fits(o, kind, s, x, y) {
    if (kind === 'wall') {
      if (x < 0 || x + s.w > COLS) return false;
      for (let i = 0; i < s.w; i++) if (o.wall[x + i]) return false;
      return true;
    }
    if (x < 0 || y < 0 || x + s.w > COLS || y + s.d > ROWS) return false;
    if (kind === 'back' && y !== 0) return false;
    if (kind === 'rug') return true;
    for (let r = y; r < y + s.d; r++) for (let c = x; c < x + s.w; c++) if (o.g[r][c]) return false;
    return true;
  }
  function nearest(o, kind, s, x, y) {
    let best = null, bd = 1e9;
    for (let r = 0; r < (kind === 'wall' ? 1 : ROWS); r++) for (let c = 0; c < COLS; c++) {
      if (!fits(o, kind, s, c, r)) continue;
      const dd = (c - x) * (c - x) + (r - y) * (r - y);
      if (dd < bd) { bd = dd; best = { x: c, y: r }; }
    }
    return best;
  }
  function resolve() {
    geo();
    placed = {};
    const L0 = lay();
    for (const id of D().order) {
      const it = D().items[id], L = H().level(id), s = sizeOf(id, L);
      if (!s) continue;
      const want = L0[id] || it.def, wy = it.kind === 'wall' ? 0 : want.y || 0, o = occ(null);
      const pos = fits(o, it.kind, s, want.x, wy) ? { x: want.x, y: wy } : nearest(o, it.kind, s, want.x, wy);
      if (!pos) continue;
      placed[id] = { id, kind: it.kind, x: pos.x, y: pos.y, w: s.w, d: s.d, L, r: (L0[id] && L0[id].r) || (it.def && it.def.r) || 'up' };
    }
    dirty = false;
    for (const a of actors()) a.path = null;           // đồ đổi chỗ: đi lại đường mới
  }
  const P = () => { if (dirty) resolve(); return placed; };

  // ---------- Tìm đường trên lưới ô ----------
  function route(from, to) {
    const g = occ(null).g, key = (c, r) => r * COLS + c, prev = new Map([[key(from[0], from[1]), null]]), q = [from];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === to[0] && r === to[1]) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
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
  function freeTiles() {
    const g = occ(null).g, out = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!g[r][c]) out.push([c, r]);
    return out;
  }
  // ô trống sát bên một món (gần điểm px nhất)
  function beside(p, px, py) {
    const g = occ(null).g;
    let best = null, bd = 1e9;
    for (let r = p.y - 1; r <= p.y + p.d; r++) for (let c = p.x - 1; c <= p.x + p.w; c++) {
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS || g[r][c]) continue;
      const f = feet(c, r), dd = (f.x - px) ** 2 + (f.y - py) ** 2;
      if (dd < bd) { bd = dd; best = [c, r]; }
    }
    return best;
  }

  // ---------- Người, mèo ----------
  let owner = null;
  const cats = {};
  const actors = () => [owner, ...Object.values(cats)].filter(Boolean);
  function sofaSpot(k) {
    const s = P()['pk-ghe'];
    if (!s) return null;
    return A().sofaSeat(s.L, tx(s.x), ty(s.y), s.w * T, s.d * T, s.r, k);
  }
  // đi tới ô (c, r), tới nơi gọi done
  function walkTo(a, tile, done) {
    const p = route(tileOf(a), tile);
    if (!p) { a.path = null; a.done = null; return false; }
    a.path = p; a.done = done || null; a.hop = null;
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

  // Chủ trọ trong phòng khách: thức (6:36–22:36) thì có mặt. Ngày trong game ngắn (20 giây), nên trong nhà không chạy theo
  // lịch ngoài xóm (đi làm, nấu ăn…): về nhà là thấy chủ trọ đi lại, ngắm đồ, ngồi sofa xem TV (tối hay ngồi hơn). Khuya thì đi ngủ.
  function standUp(a, then) {
    const s = P()['pk-ghe'], b = s && beside(s, a.x, a.y);
    a.state = 'stand';
    if (b) a.hop = { x: feet(b[0], b[1]).x, y: feet(b[0], b[1]).y, then };
    else if (then) then();
  }
  function updateOwner(dt) {
    const h = DTC.Clock.hour, present = h >= 6.6 && h < 22.6;
    const inner = D().doors.inner.row, doorIn = [COLS - 1, inner], outside = { x: W + 10, y: ty(inner) + 12 };
    if (!owner) {
      if (!present) return;
      owner = { x: outside.x, y: outside.y, dir: 'left', walk: 0, state: 'enter', wait: 0, path: null, hop: null };
      owner.hop = { x: feet(doorIn[0], doorIn[1]).x, y: feet(doorIn[0], doorIn[1]).y, then: () => { owner.state = 'idle'; owner.wait = 0.5; } };
    }
    const a = owner;
    a.moving = false;
    if (!present && a.state !== 'leave' && a.state !== 'stand') {
      const go = () => { a.state = 'leave'; if (!walkTo(a, doorIn, () => { a.hop = { x: outside.x, y: outside.y, then: () => { owner = null; } }; })) owner = null; };
      if (a.state === 'sit') standUp(a, go); else go();
      if (!owner) return;
    }
    if (a.state === 'sit') {
      const seat = sofaSpot(0.35);
      if (seat) { a.x = seat.x; a.y = seat.y; a.dir = seat.dir; }
      a.wait -= dt;
      if (a.wait <= 0 || !seat) standUp(a, () => { a.state = 'idle'; a.wait = U.rand(1, 3); });
      return;
    }
    if (move(a, dt, 24)) return;
    if (a.state === 'leave') { owner = null; return; }
    if (a.state === 'walk' || a.state === 'toSofa') { a.state = 'idle'; a.wait = U.rand(1, 3); }
    if (a.state !== 'idle') return;
    a.wait -= dt;
    if (a.wait > 0) return;
    const sofa = P()['pk-ghe'], r = Math.random() * (h >= 17 ? 6 : 4);
    if (sofa && r < (h >= 17 ? 3 : 1)) {                                   // ngồi sofa xem TV
      const seat = sofaSpot(0.35), b = beside(sofa, seat.x, seat.y);
      if (b && walkTo(a, b, () => { a.hop = { x: seat.x, y: seat.y, then: () => { a.state = 'sit'; a.dir = seat.dir; a.wait = U.rand(5, 10); } }; })) { a.state = 'toSofa'; return; }
    }
    // ghé cạnh một món để ngắm, hoặc đi tới chỗ trống
    const list = Object.values(P()).filter(p => p.kind !== 'rug' && p.kind !== 'wall' && p.id !== 'pk-ghe');
    let tile = null;
    if (list.length && U.chance(0.6)) { const p = U.pick(list); tile = beside(p, tx(p.x) + p.w * 8, ty(p.y + p.d)); a.look = tile ? p : null; }
    if (!tile) { tile = U.pick(freeTiles()); a.look = null; }
    const face = () => {
      a.state = 'idle'; a.wait = U.rand(2, 4);
      const L = a.look;
      if (!L) { a.dir = U.pick(['down', 'down', 'left', 'right']); return; }
      const cx = tx(L.x) + L.w * 8, top = ty(L.y), bot = ty(L.y + L.d);
      a.dir = a.y > bot ? 'up' : a.y < top ? 'down' : cx < a.x ? 'left' : 'right';
    };
    if (tile && walkTo(a, tile, face)) a.state = 'walk';
    else a.wait = 1;
  }

  function updateCat(p, dt) {
    let a = cats[p.id];
    const night = DTC.Clock.hour >= 22.6 || DTC.Clock.hour < 6;
    if (!a) {
      const t = U.pick(freeTiles()) || [6, 5], f = feet(t[0], t[1]);
      a = cats[p.id] = { x: f.x, y: f.y, dir: 'right', walk: 0, pose: 'sit', wait: U.rand(1, 4), path: null, hop: null, onSofa: false };
    }
    a.moving = false;
    if (move(a, dt, p.kind === 'rua' ? 4 : 14)) { a.pose = Math.floor(a.walk * 8) % 2 ? 'walk0' : 'walk1'; return; }
    a.wait -= dt;
    if (a.wait > 0) return;
    const sofa = P()['pk-ghe'], rug = P()['pk-tham'], ownSit = owner && owner.state === 'sit';
    const off = () => { if (!a.onSofa) return false; const b = sofa && beside(sofa, a.x, a.y); a.onSofa = false; if (b) { a.hop = { x: feet(b[0], b[1]).x, y: feet(b[0], b[1]).y }; a.wait = 0; return true; } return false; };
    const toSofa = (k, pose, wait) => {
      const seat = sofaSpot(k), b = beside(sofa, seat.x, seat.y);
      if (!b) return false;
      return walkTo(a, b, () => { a.hop = { x: seat.x, y: seat.y - 2, then: () => { a.onSofa = true; a.pose = pose; a.wait = wait; } }; });
    };
    if (a.onSofa && U.chance(night ? 0.15 : 0.5) && off()) return;
    if (a.onSofa) { a.wait = U.rand(3, 8); return; }
    const r = Math.random();
    if (sofa && (ownSit && r < 0.6 || night && r < 0.4 || r < 0.12) && toSofa(ownSit ? 0.7 : 0.5, night ? 'sleep' : 'loaf', U.rand(6, 14))) return;
    if (rug && (night || r < 0.35)) {
      const t = [rug.x + Math.floor(rug.w / 2), rug.y + rug.d - 1], g = occ(null).g;
      const tile = !g[t[1]][t[0]] ? t : U.pick(freeTiles());
      if (tile && walkTo(a, tile, () => { a.pose = night ? 'sleep' : U.pick(['loaf', 'sit', 'sleep']); a.wait = U.rand(4, 10); })) return;
    }
    const tile = U.pick(freeTiles());
    if (tile && walkTo(a, tile, () => { a.pose = U.pick(['sit', 'loaf', 'stand']); a.wait = U.rand(2, 6); a.dir = U.chance(0.5) ? 'left' : 'right'; })) return;
    a.wait = 1;
  }

  function update(dt) {
    if (!DTC.state || !DTC.state.home) return;
    if (DTC.Render.where !== PLACE) return;                  // chỉ chạy khi đang xem trong nhà
    if (dirty) resolve();
    updateOwner(dt);
    const list = DTC.Pets.cats;
    for (const p of list) updateCat(p, dt);
    for (const id of Object.keys(cats)) if (!list.find(p => p.id === id)) delete cats[id];
  }

  // ---------- Vẽ ----------
  function walls(g, v) {
    const t = tier(), wallC = t >= 1 ? '#efe4cc' : '#d6cab0', TOP = '#6a5648', EDGE = '#4a3a32';
    R(g, v.left, v.top, v.W, v.H, '#1f1a22');
    // ngoài cửa chính: sân · ngoài lối phải: hành lang qua phòng ngủ, bếp
    const fr = D().doors.front.row, ir = D().doors.inner.row;
    if (t >= 1) { R(g, -60, ty(fr) - 20, 54, 56, '#a85e44'); for (let y = ty(fr) - 20; y < ty(fr) + 36; y += 4) for (let x = -60 + ((y / 4) % 2) * 4; x < -6; x += 8) R(g, x, y, 7, 3, '#c47a5a'); }
    else { R(g, -60, ty(fr) - 20, 54, 56, '#8f8466'); for (let i = 0; i < 40; i++) R(g, -58 + Math.floor(hash(i) * 50), ty(fr) - 18 + Math.floor(hash(i + 9) * 50), 1, 2, i % 2 ? '#6f9a4a' : '#86ad5a'); }
    R(g, W + 6, ty(ir) - 8, 50, 40, '#5a4a3e'); for (let y = ty(ir) - 8; y < ty(ir) + 32; y += 4) R(g, W + 6, y, 50, 1, '#4a3c32');
    g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.fillStyle = '#c9b89a'; g.fillText('Phòng ngủ, bếp →', W + 8, ty(ir) + 20);
    g.fillStyle = '#e8e0c8'; g.fillText('← Sân', -40, ty(fr) + 18);
    // tường sau
    R(g, 0, WT, W, WH, wallC);
    R(g, 0, WT, W, 2, t >= 1 ? '#d8cab0' : '#b8ab90');
    if (t === 0) {                                                       // mốc, vệt nước
      for (let i = 0; i < 5; i++) { const x = Math.floor(hash(i + 3) * (W - 20)); R(g, x, WT + 2, 8 + Math.floor(hash(i) * 10), 4 + Math.floor(hash(i + 1) * 8), 'rgba(120, 120, 80, 0.25)'); }
      for (let i = 0; i < 3; i++) { const x = 30 + i * 60 + Math.floor(hash(i + 20) * 20); R(g, x, WT + 2, 2, 14 + i * 4, 'rgba(140, 120, 90, 0.3)'); }
    }
    R(g, 0, Y0 - 4, W, 4, t >= 1 ? '#b89a70' : '#9a8a6a'); R(g, 0, Y0 - 4, W, 1, t >= 1 ? '#d8bc90' : '#b0a080');
    R(g, 0, WT, 3, WH, 'rgba(40, 30, 50, 0.15)'); R(g, W - 3, WT, 3, WH, 'rgba(40, 30, 50, 0.15)');
    // cửa sổ
    for (const w of D().windows) {
      const x = tx(w.col) + 4, ww = w.w * T - 8, y = WT + 8, wh = 20;
      R(g, x - 2, y - 2, ww + 4, wh + 4, t >= 1 ? '#e6e8ec' : '#6a4a32');
      const nt = DTC.Clock.night, sky = nt > 0.5 ? '#26345a' : nt > 0.15 ? '#c98a6a' : '#9fd3f0';
      R(g, x, y, ww, wh, sky); R(g, x, y + wh - 6, ww, 6, nt > 0.5 ? '#1e2a40' : '#b8e0c0');
      if (nt > 0.5) { R(g, x + 4, y + 3, 1, 1, '#ffffff'); R(g, x + ww - 6, y + 6, 1, 1, '#e8e0a0'); }
      R(g, x + 3, y + wh - 9, 6, 3, '#d8dce4'); R(g, x + ww - 10, y + wh - 11, 7, 5, '#c9ced6');          // nóc nhà xa
      if (DTC.Weather.raining) { g.fillStyle = 'rgba(220, 235, 250, 0.7)'; const tt = now(); for (let i = 0; i < 6; i++) g.fillRect(x + ((i * 5 + Math.floor(tt * 20)) % ww), y + ((i * 7 + Math.floor(tt * 40)) % (wh - 3)), 1, 3); }
      R(g, x + Math.floor(ww / 2), y, 1, wh, t >= 1 ? '#c9ced6' : '#5a3a22');
      if (t >= 1) { R(g, x - 4, y - 3, 4, wh + 6, '#c8a0b8'); R(g, x + ww, y - 3, 4, wh + 6, '#c8a0b8'); R(g, x - 4, y - 3, 1, wh + 6, '#e0c0d4'); }
      else { R(g, x - 6, y - 1, 5, wh + 2, '#6f8a5a'); for (let k = 0; k < wh; k += 3) R(g, x - 6, y + k, 5, 1, '#5a7048'); }
      R(g, x - 3, y + wh + 1, ww + 6, 2, t >= 1 ? '#f4f4f6' : '#8a6a4a');
    }
    // sàn
    g.save(); g.beginPath(); g.rect(0, Y0, W, HH); g.clip();
    A().floor(g, H().level('pk-san'), 0, Y0, W, HH);
    g.restore();
    R(g, 0, Y0, W, 3, 'rgba(40, 30, 50, 0.16)');
    // đầu tường (cắt ngang): trái, phải, trước, sau
    const wallTop = (x, y, w, h) => { R(g, x, y, w, h, TOP); R(g, x, y, w, 1, '#8a7464'); };
    wallTop(-6, WT - 6, W + 12, 6);
    wallTop(-6, WT, 6, ty(fr) - WT); wallTop(-6, ty(fr + 1), 6, Y0 + HH - ty(fr + 1));
    wallTop(W, WT, 6, ty(ir) - WT); wallTop(W, ty(ir + 1), 6, Y0 + HH - ty(ir + 1));
    wallTop(-6, Y0 + HH, W + 12, 6); R(g, -6, Y0 + HH + 6, W + 12, 4, '#3a2e28');
    R(g, -6, ty(fr), 6, T, tier() >= 1 ? '#c9b89a' : '#8a7a60'); R(g, W, ty(ir), 6, T, '#8a7a60');        // ngạch cửa
    R(g, -7, ty(fr) - 1, 1, T + 2, EDGE); R(g, -6, ty(fr) - 1, 6, 1, EDGE); R(g, -6, ty(fr + 1), 6, 1, EDGE);
    const door = H().level('mt-cua');                                    // cánh cửa chính mở vào trong
    R(g, 0, ty(fr) - 12, 3, 12, ['#7a5a3a', '#8a5a3a', '#5c3820', '#3a3e48', '#2b2226'][Math.min(4, door)] || '#7a5a3a');
    R(g, 0, ty(fr) - 12, 3, 1, '#c9a070');
    // thảm
    const rug = P()['pk-tham'];
    if (rug) A().draw(g, 'pk-tham', rug.L, tx(rug.x), ty(rug.y), rug.w * T, rug.d * T, {});
    // đồ treo tường
    const t2 = now(), hr = DTC.Clock.hour;
    for (const id of ['pk-dongho', 'pk-den']) { const p = P()[id]; if (p) A().draw(g, id, p.L, tx(p.x), WT, p.w * T, WH, { t: t2, hour: hr }); }
  }

  function sitters(sofa) {
    const out = [];
    if (owner && owner.state === 'sit') out.push({ who: 'owner' });
    for (const p of DTC.Pets.cats) { const a = cats[p.id]; if (a && a.onSofa && !a.hop) out.push({ who: 'cat', p, a }); }
    return out;
  }
  function drawOwner(g, a, sit) {
    const frame = a.moving ? 1 + (Math.floor(a.walk * 6) % 2) : 0;
    DTC.Sprites.draw(g, DTC.Profile.look, a.x, a.y - (sit ? (a.dir === 'down' ? 5 : 4) : 0), a.dir, sit ? 0 : frame, 'binh');
  }
  function drawCat(g, p, a, t) {
    DTC.PetArt.pet(g, p, a.x, a.y, a.pose, a.dir === 'left' ? -1 : 1, t);
    if (a.pose === 'sleep' && Math.floor(t * 0.8 + p.id.length) % 3 === 0) { g.fillStyle = '#ffffff'; g.font = '6px "VT323", monospace'; g.textBaseline = 'top'; g.fillText('z', a.x + 3, a.y - 10 - (t % 1) * 3); }
  }
  function things(g) {
    const t = now(), list = [], tvOn = !!(owner && owner.state === 'sit');
    for (const id in P()) {
      const p = P()[id];
      if (p.kind === 'rug' || p.kind === 'wall') continue;
      if (drag && drag.id === id) continue;
      list.push({ y: ty(p.y + p.d), z: 0, draw: () => {
        const x = tx(p.x), y = ty(p.y), w = p.w * T, d = p.d * T, o = { r: p.r, t, on: tvOn };
        if (id === 'pk-ghe') {
          A().sofaBase(g, p.L, x, y, w, d, p.r);
          for (const s of sitters()) s.who === 'owner' ? drawOwner(g, owner, true) : drawCat(g, s.p, s.a, t);
          A().sofaOver(g, p.L, x, y, w, d, p.r);
        } else A().draw(g, id, p.L, x, y, w, d, o);
      } });
    }
    if (owner && owner.state !== 'sit') list.push({ y: owner.y, z: 1, draw: () => drawOwner(g, owner, false) });
    for (const p of DTC.Pets.cats) { const a = cats[p.id]; if (a && !(a.onSofa && !a.hop)) list.push({ y: a.y, z: 1, draw: () => drawCat(g, p, a, t) }); }
    list.sort((a, b) => a.y - b.y || a.z - b.z);
    for (const e of list) e.draw();
  }

  function lights(g, v) {
    const d = DTC.Clock.darkness();
    if (d > 0) { g.fillStyle = 'rgba(16, 20, 48, ' + d + ')'; g.fillRect(v.left, v.top, v.W, v.H); }
    const n = DTC.Clock.night;
    if (n <= 0.15 || !owner) return;
    const gl = DTC.HomeArt.ART['pk-den'].glow(H().level('pk-den'), now());
    g.save(); g.globalCompositeOperation = 'lighter';
    if (gl) { g.fillStyle = 'rgba(' + gl[0] + ', ' + gl[1] * n * 0.6 + ')'; g.fillRect(0, WT, W, WH + HH); }
    const tv = P()['pk-tv'];
    if (tv && owner.state === 'sit') { g.fillStyle = 'rgba(90, 150, 255, ' + (0.1 + 0.04 * Math.sin(now() * 5)) * n + ')'; g.fillRect(tx(tv.x) - 8, ty(0), tv.w * T + 16, T * 4); }
    g.restore();
  }

  // ---------- Bố trí ----------
  let drag = null;
  function bbox(p) {
    if (p.kind === 'wall') {
      if (p.id === 'pk-den') return { x: tx(p.x), y: WT - 3, w: p.w * T, h: p.L >= 4 ? 30 : p.L === 3 ? 22 : 12 };
      return p.L === 3 ? { x: tx(p.x), y: WT - 3, w: p.w * T, h: WH + 10 } : { x: tx(p.x), y: WT + 3, w: p.w * T, h: p.L === 2 ? 32 : 18 };
    }
    const h = p.kind === 'rug' ? 0 : A().height(p.id, p.L);
    return { x: tx(p.x), y: ty(p.y) - h, w: p.w * T, h: p.d * T + h };
  }
  function hit(x, y, withRug) {
    let best = null;
    for (const id in P()) {
      const p = P()[id];
      if (p.kind === 'rug' && !withRug) continue;
      const b = bbox(p), a = b.w * b.h + (p.kind === 'rug' ? 1e5 : 0);
      if (x >= b.x - 1 && x <= b.x + b.w + 1 && y >= b.y - 1 && y <= b.y + b.h + 1 && (!best || a < best.a)) best = { id, a };
    }
    return best && best.id;
  }
  function candidate(wx, wy) {
    const p = placed[drag.id];
    const c = Math.round((wx - drag.gx) / T), r = p.kind === 'wall' ? 0 : p.kind === 'back' ? 0 : Math.round((wy - drag.gy - Y0) / T);
    return { x: c, y: r };
  }
  function overlay(g) {
    const sel = DTC.HomeScene && DTC.HomeScene.selected;
    if (!DTC.InsideScene.arrange) {
      if (sel && P()[sel]) { const b = bbox(P()[sel]); outline(g, b.x - 1, b.y - 1, b.w + 2, b.h + 2, '#fff4a8'); }
      hearts(g);
      return;
    }
    g.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let c = 1; c < COLS; c++) g.fillRect(tx(c), Y0, 1, HH);
    for (let r = 1; r < ROWS; r++) g.fillRect(0, ty(r), W, 1);
    for (const [c, r] of doorTiles()) { g.fillStyle = 'rgba(255, 220, 120, 0.25)'; g.fillRect(tx(c), ty(r), T, T); }
    if (drag && drag.moved) {
      const p = placed[drag.id], cd = drag.cand, ok = drag.ok, t = now();
      g.globalAlpha = 0.8;
      if (p.kind === 'wall') A().draw(g, p.id, p.L, tx(cd.x), WT, p.w * T, WH, { t, hour: DTC.Clock.hour });
      else if (p.id === 'pk-ghe') { A().sofaBase(g, p.L, tx(cd.x), ty(cd.y), p.w * T, p.d * T, p.r); A().sofaOver(g, p.L, tx(cd.x), ty(cd.y), p.w * T, p.d * T, p.r); }
      else A().draw(g, p.id, p.L, tx(cd.x), ty(cd.y), p.w * T, p.d * T, { r: p.r, t });
      g.globalAlpha = 1;
      g.fillStyle = ok ? 'rgba(110, 220, 130, 0.35)' : 'rgba(240, 80, 70, 0.4)';
      if (p.kind === 'wall') g.fillRect(tx(cd.x), WT, p.w * T, 4); else g.fillRect(tx(cd.x), ty(cd.y), p.w * T, p.d * T);
    } else {
      for (const id in P()) { const b = bbox(P()[id]); outline(g, b.x - 1, b.y - 1, b.w + 2, b.h + 2, D().items[id].turn ? 'rgba(140, 220, 255, 0.7)' : 'rgba(255, 244, 168, 0.55)'); }
    }
  }
  function outline(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }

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
      if (!id) return;
      const p = placed[id];
      drag = { id, gx: w.x - tx(p.x), gy: w.y - ty(p.y), sx: e.clientX, sy: e.clientY, moved: false, cand: { x: p.x, y: p.y }, ok: true };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e), c = candidate(w.x, w.y), p = placed[drag.id];
      drag.cand = c; drag.ok = fits(occ(drag.id), p.kind, p, c.x, c.y);
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag, p = placed[d.id], it = D().items[d.id], L0 = lay();
      drag = null;
      if (!d.moved) {
        if (it.turn) { L0[d.id] = { x: p.x, y: p.y, r: p.r === 'up' ? 'down' : 'up' }; dirty = true; DTC.Sound.play('click'); }
        else DTC.emit('home:slotTap', { id: d.id });
        return;
      }
      if (d.ok && (d.cand.x !== p.x || d.cand.y !== p.y)) { L0[d.id] = { x: d.cand.x, y: d.cand.y, r: p.r }; dirty = true; DTC.Sound.play('buy'); }
      else if (!d.ok) DTC.UI.toast('Chỗ đó đặt không được (đụng món khác, lối đi, hoặc cửa sổ).', 2500);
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
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { owner = null; for (const k of Object.keys(cats)) delete cats[k]; this.arrange = false; });
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { this.arrange = false; drag = null; owner = null; for (const k of Object.keys(cats)) delete cats[k]; } else dirty = true; });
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
    tap(x, y) {
      if (!DTC.state || !DTC.state.home || this.arrange) return this.arrange;
      for (const p of DTC.Pets.cats) {
        const a = cats[p.id];
        if (a && x >= a.x - 8 && x <= a.x + 8 && y >= a.y - 14 && y <= a.y + 2) { DTC.emit('pet:tap', { id: p.id }); return true; }
      }
      const id = hit(x, y, true);
      if (id) { DTC.emit('home:slotTap', { id }); return true; }
      if (x >= 0 && x < W && y >= Y0 && y < Y0 + HH) { DTC.emit('home:slotTap', { id: 'pk-san' }); return true; }
      return false;
    },
  });
})();
