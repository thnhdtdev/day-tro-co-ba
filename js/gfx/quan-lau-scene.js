// Cảnh lầu ở ghép trên quán cơm KCN (js/systems/quan-lau.js). Cùng place 'quan' với js/gfx/quan-scene.js: bật QuanLauScene.on thì vẽ lầu,
//   quán dưới vẫn chạy (khách vẫn tới, chờ lâu thì bỏ đi) nhưng không vẽ, không bấm. Nút Lên lầu / Xuống ở thanh dưới, bấm cửa cầu thang trong quán,
//   trên lầu bấm đầu cầu thang (bảng ▼ XUỐNG) để xuống.
//   Người ở theo ca (QuanLau.where): đi làm thì xuống cầu thang đi mất; ngủ thì nằm trên giường đắp chăn (zZz); thức thì đi lại:
//   ngồi chiếu, ra ban công phơi đồ, vô nhà tắm (có hơi nước), đứng cạnh giường bấm điện thoại. Bấm người / giường: bảng quán tab Lầu.
//   Giường tầng đặt ở các ô QuanLau.bunkSlot (data/quan.js com.lau.slots): hàng sau sát tường (lối đi lane), hàng giữa (lối lane2 phía trước,
//   hai lối nối nhau ở links). Đồ theo cấp nâng (room(lv), live, quạt đứng khi chưa có quạt treo). Bố trí (QuanLauScene.arrange): kéo giường tầng
//   qua ô khác (ô có giường thì đổi chỗ), kéo quạt đứng qua chỗ khác; mỗi ô ghi điểm hài lòng ca ngày / ca đêm. Bấm đồ: 'quanLau:itemTap' { id }.
//   Bước 3: rác trên sàn, đồ hư (vòi nước, bóng đèn, quạt) vẽ theo QuanLau.rac / broken, bấm để dọn / sửa; đi làm về thì đi tắm, hết buồng thì
//   xếp hàng trước nhà tắm (QS); luật cho nấu ăn: nồi cơm, bếp điện trên chiếu bốc khói; cho người quen tới chơi: tối có khách ngồi chiếu.
//   Hình: js/gfx/quan-lau-art.js. Không lưu gì (chỗ đứng tính lại theo giờ khi lên lầu).
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const TEXT = '"VT323", monospace';
  const PLACE = 'quan';
  const A = () => DTC.QuanLauArt;
  const D = () => DTC.data.quan.com.lau;
  const LL = () => DTC.QuanLau;
  const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  let on = false;
  const ents = {};                                   // mã người → { x, y, st, path, act, t, dir, frame, walkT, bubble }
  const BATHS = [[49, 128], [20, 128]], STAIR_IN = [362, 120];
  const SPEED = () => 45 * (DTC.CONFIG.people.walkMul || 1);   // nhanh hơn ngoài hẻm: giờ trong game trôi nhanh, ca về ngủ sớm
  const lvAll = () => ({ tam: LL().lv('tam'), mat: LL().lv('mat'), tu: LL().lv('tu'), giat: LL().lv('giat'), wifi: LL().lv('wifi') });
  const bathN = () => (LL().lv('tam') >= 2 ? 2 : 1);

  // ----- Chỗ đứng -----
  const bunkOf = b => Math.floor(b / 2);
  function bedSpot(p) { const sl = LL().bunkSlot(bunkOf(p.bed)); return sl ? [sl.x + D().bunkW / 2 + (p.bed % 2 ? 7 : -7), sl.y + 6] : [200, D().lane]; }
  function matSpot() { const [x, y, w, h] = D().mat, x0 = LL().rule('nau') === 'cho' ? 36 : 10; return [x + x0 + rnd() * (w - 26 - x0), y + 12 + rnd() * (h - 14)]; }
  function balSpot() { return [rr(30, 380), 197]; }
  const bathPos = e => BATHS[e.bathK || 0] || BATHS[0];
  const laneY = n => (n === 2 ? D().lane2 : D().lane);
  const laneOf = y => (y > (D().lane + D().lane2) / 2 ? 2 : 1);
  // Đường từ một chỗ ra lối đi: { pts: [chỗ, …, điểm trên lối], lane: 1 | 2 }
  function legs(pt, kind, k) {
    const LN = D().lane, LN2 = D().lane2;
    if (kind === 'stairs') return { pts: [[D().stairs[0], D().stairs[1]], STAIR_IN, [STAIR_IN[0], LN]], lane: 1 };
    if (kind === 'bath') { const b = BATHS[k || 0] || BATHS[0]; return { pts: [b, [80, b[1]], [80, LN]], lane: 1 }; }
    if (kind === 'bal') { const dx = D().doors.reduce((a, d) => (Math.abs(d[0] - pt[0]) < Math.abs(a - pt[0]) ? d[0] : a), D().doors[0][0]); return { pts: [pt, [dx, pt[1]], [dx, LN2]], lane: 2 }; }
    if (kind === 'mat') return { pts: [pt, [pt[0], LN2]], lane: 2 };
    if (kind === 'queue') return { pts: [pt, [pt[0], LN]], lane: 1 };
    if (kind === 'here') {                           // đang đi dở: ra lối gần nhất (trong góc nhà tắm thì ra cửa trước)
      if (pt[0] < 80 && pt[1] < (LN + LN2) / 2) return { pts: [pt, [80, pt[1]], [80, LN]], lane: 1 };
      const n = laneOf(pt[1]);
      return { pts: [pt, [pt[0], laneY(n)]], lane: n };
    }
    const n = laneOf(pt[1]);                         // giường: hàng sau ra lane, hàng giữa ra lane2
    return { pts: [pt, [pt[0], laneY(n)]], lane: n };
  }
  function route(e, to, kind) {
    const a = e.path.length ? legs([e.x, e.y], 'here') : legs([e.x, e.y], e.at || 'bed', e.bathK), b = legs(to, kind, e.bathK);
    let mid = [];
    if (a.lane !== b.lane) {                         // đổi lối: đi qua khe giữa hai giường gần nhất
      const ax = a.pts[a.pts.length - 1][0], bx = b.pts[b.pts.length - 1][0];
      const lk = D().links.reduce((best, l) => (Math.abs(ax - l) + Math.abs(l - bx) < Math.abs(ax - best) + Math.abs(best - bx) ? l : best), D().links[0]);
      mid = [[lk, laneY(a.lane)], [lk, laneY(b.lane)]];
    }
    e.path = a.pts.slice(1).concat(mid, b.pts.slice().reverse());
    e.at = kind;
  }

  // ----- Đồng bộ theo giờ -----
  function sync(snap) {
    if (!LL() || !LL().built) return;
    const list = LL().people, ids = new Set(list.map(p => p.id));
    for (const id of Object.keys(ents)) if (!ids.has(id)) delete ents[id];
    for (const p of list) {
      const w = LL().where(p);
      let e = ents[p.id];
      if (!e) {
        e = ents[p.id] = { x: 0, y: 0, st: 'gone', path: [], at: 'stairs', t: 0, dir: 'down', frame: 0, walkT: 0, bubble: null, p };
        if (snap || w !== 'home') {                  // lên lầu thấy người đúng chỗ theo giờ
          if (w === 'sleep') { [e.x, e.y] = bedSpot(p); e.st = 'sleep'; e.at = 'bed'; }
          else if (w === 'home') { idlePlace(e, true); }
        }
      }
      e.p = p;
      if (w === 'work') {
        if (e.st === 'gone') continue;
        if (snap) { e.st = 'gone'; continue; }
        if (e.st !== 'leave') { if (e.st === 'sleep' || e.st === 'bath') { [e.x, e.y] = e.st === 'bath' ? bathPos(e) : bedSpot(p); } e.st = 'leave'; route(e, D().stairs, 'stairs'); }
      } else if (w === 'sleep') {
        if (e.st === 'sleep' || e.st === 'toBed') continue;
        if (snap || e.st === 'gone') { [e.x, e.y] = bedSpot(p); e.st = 'sleep'; e.at = 'bed'; e.path = []; continue; }
        if (e.st === 'bath') [e.x, e.y] = bathPos(e);
        e.st = 'toBed'; route(e, bedSpot(p), 'bed');
      } else {
        if (e.st === 'gone') {                      // đi làm về: phần đông đi tắm trước (hết buồng thì xếp hàng)
          [e.x, e.y] = D().stairs; e.at = 'stairs'; e.t = rr(1, 2.5);
          if (snap || rnd() > 0.75 || !goBath(e)) { e.st = 'walk'; e.act = 'bed'; route(e, bedSpot(p), 'bed'); if (rnd() < 0.5) say(e, pick(D().lines.o)); }
        }
        else if (e.st === 'sleep') { e.st = 'idle'; e.t = rr(0.8, 2); e.dir = 'down'; }
        else if (e.st === 'leave' || e.st === 'toBed') { e.st = 'walk'; route(e, bedSpot(p), 'bed'); }
      }
    }
  }
  // Thức ở lầu: chọn việc (đứng cạnh giường, ngồi chiếu, ra ban công, đi tắm)
  // Buồng tắm còn trống (mỗi buồng một người): số buồng hoặc −1
  function freeStall(e) {
    const used = Object.values(ents).filter(o => o !== e && o.act === 'bath' && (o.st === 'bath' || o.st === 'walk')).map(o => o.bathK || 0);
    for (let k = 0; k < bathN(); k++) if (!used.includes(k)) return k;
    return -1;
  }
  // Hàng chờ tắm trước cửa nhà tắm
  const QS = [[92, 126], [104, 127], [116, 128], [128, 129], [140, 130]];
  let qSeq = 0;
  const queued = () => Object.values(ents).filter(o => o.st === 'queue').sort((a, b) => a.qn - b.qn);
  function goBath(e) {
    const k = freeStall(e);
    if (k >= 0 && !queued().length) { e.bathK = k; e.st = 'walk'; e.act = 'bath'; route(e, bathPos(e), 'bath'); return true; }
    const q = queued();
    if (q.length >= QS.length) return false;
    e.qn = ++qSeq; e.act = 'queue'; e.st = 'queue';
    const sp = QS[q.length];
    route(e, sp, 'queue');
    e.t = rr(4, 9);
    return true;
  }
  function queueTick(dt) {
    const q = queued();
    q.forEach((e, i) => {
      const sp = QS[Math.min(i, QS.length - 1)];
      if (!e.path.length && (Math.abs(e.x - sp[0]) > 1 || Math.abs(e.y - sp[1]) > 1)) e.path = [sp];
      if (e.path.length) step(e, dt); else { e.frame = 0; e.dir = 'left'; }
      if ((e.t -= dt) <= 0) { e.t = rr(6, 12); if (rnd() < 0.5) say(e, pick(D().lines.tam)); }
    });
    if (!q.length) return;
    const k = freeStall(q[0]);
    if (k >= 0) { const e = q[0]; e.bathK = k; e.st = 'walk'; e.act = 'bath'; e.path = []; e.at = 'queue'; route(e, bathPos(e), 'bath'); }
  }
  function idlePlace(e, snap) {
    const free = freeStall(e);
    const k = pick(free < 0 ? ['bed', 'bed', 'mat', 'mat', 'bal'] : ['bed', 'bed', 'mat', 'mat', 'bal', 'bath']);
    if (k === 'bath') e.bathK = free;
    const to = k === 'bed' ? bedSpot(e.p) : k === 'mat' ? matSpot() : k === 'bal' ? balSpot() : bathPos(e);
    if (snap) { [e.x, e.y] = to; e.at = k; e.st = k === 'bath' ? 'bath' : 'idle'; e.act = k; e.t = rr(2, 5); e.path = []; return; }
    e.st = 'walk'; e.act = k; route(e, to, k);
  }
  function say(e, text) { if (Object.values(ents).some(o => o.bubble)) return; e.bubble = { text, t: 3 }; }   // mỗi lúc một người nói

  function step(e, dt) {
    if (!e.path.length) return true;
    const [tx, ty] = e.path[0], dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), s = SPEED() * dt;
    if (d <= s) { e.x = tx; e.y = ty; e.path.shift(); }
    else { e.x += dx / d * s; e.y += dy / d * s; e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
    e.walkT += dt; e.frame = Math.floor(e.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
    return !e.path.length;
  }
  function update(dt) {
    if (!on || !DTC.state || !LL() || !LL().built) return;
    sync(false);
    queueTick(dt);
    for (const e of Object.values(ents)) {
      if (e.bubble && (e.bubble.t -= dt) <= 0) e.bubble = null;
      if (e.st === 'gone' || e.st === 'sleep' || e.st === 'queue') continue;
      if (e.st === 'leave') { if (step(e, dt)) e.st = 'gone'; continue; }
      if (e.st === 'toBed') { if (step(e, dt)) { e.st = 'sleep'; e.frame = 0; } continue; }
      if (e.st === 'walk') { if (step(e, dt)) { e.frame = 0; e.dir = e.act === 'bal' ? 'down' : e.act === 'bed' ? 'down' : e.dir; e.st = e.act === 'bath' ? 'bath' : 'idle'; e.t = rr(2.5, 5); if (e.act === 'bed' && LL().shares(e.p) && rnd() < 0.3) say(e, pick(D().lines.chiaCaTe)); if (e.act === 'mat' && LL().rule('nau') === 'cho' && rnd() < 0.3) say(e, pick(D().lines.nau)); } continue; }
      if (e.st === 'idle' || e.st === 'bath') { if ((e.t -= dt) <= 0) { if (e.st === 'bath') e.at = 'bath'; idlePlace(e, false); } }
    }
  }

  // ----- Vẽ -----
  const hour = () => DTC.Clock.hour;
  function dark() { const h = hour(); return h < 6.8 ? 0.3 * (6.8 - h) / 0.8 : h > 18.4 ? Math.min(1, (h - 18.4) / 1.4) : 0; }
  const lightsOn = () => { const h = hour(); return h >= 18 && h < 22.2; };
  function clothesList() {
    const out = [];
    for (const p of LL().people) { out.push(p.look.topColor || '#3d6fa8'); if (p.id.charCodeAt(1) % 2) out.push(p.look.bottomColor || '#2a3a5a'); }
    return out;
  }
  // ----- Bước 3: rác, đồ hư, nồi cơm, khách chơi -----
  const BROKE_DEN = 214, WALL_FANS = [112, 208, 304];
  const isBroken = k => LL().broken.includes(k);
  // Rác trên sàn: 0 ly mì, 1 chai nhựa, 2 bọc nilon, 3 hộp xốp, 4 giấy vo
  function trash(g, x, y, k) {
    x = Math.round(x); y = Math.round(y);
    if (k === 0) { R(g, x - 2, y - 4, 5, 5, '#f4f1ea'); R(g, x - 2, y - 3, 5, 1, '#c8443a'); R(g, x - 3, y - 5, 7, 1, '#d8d4cc'); R(g, x - 2, y + 1, 5, 1, 'rgba(0,0,0,0.18)'); }
    else if (k === 1) { R(g, x - 4, y - 2, 7, 3, '#bfe4f4'); R(g, x - 4, y - 2, 7, 1, '#e8f6fc'); R(g, x + 3, y - 1, 2, 1, '#3d82c8'); R(g, x - 4, y + 1, 8, 1, 'rgba(0,0,0,0.18)'); }
    else if (k === 2) { R(g, x - 3, y - 3, 6, 4, '#f0e8f0'); R(g, x - 2, y - 4, 3, 1, '#e8c8d8'); R(g, x + 1, y - 2, 2, 2, '#d8b0c4'); R(g, x - 3, y + 1, 6, 1, 'rgba(0,0,0,0.15)'); }
    else if (k === 3) { R(g, x - 4, y - 3, 8, 4, '#f8f6f0'); R(g, x - 4, y - 3, 8, 1, '#ffffff'); R(g, x - 4, y, 8, 1, '#c8c2b6'); R(g, x - 1, y - 2, 3, 1, '#e5a04b'); }
    else { R(g, x - 2, y - 2, 4, 3, '#e8dcc0'); R(g, x - 1, y - 3, 2, 1, '#d8ccb0'); R(g, x - 2, y + 1, 4, 1, 'rgba(0,0,0,0.15)'); }
  }
  // Huy hiệu đồ hư: cờ lê trên nền đỏ
  function fixBadge(g, x, y, t) {
    y = Math.round(y + Math.sin(t * 4) * 1); x = Math.round(x);
    R(g, x - 5, y - 5, 11, 11, '#3a2a22'); R(g, x - 4, y - 4, 9, 9, '#e5534b'); R(g, x - 4, y - 4, 9, 1, '#f08a7a');
    R(g, x - 2, y + 1, 2, 2, '#fff4d8'); R(g, x - 1, y, 2, 2, '#fff4d8'); R(g, x, y - 1, 2, 2, '#fff4d8'); R(g, x + 1, y - 3, 3, 3, '#fff4d8'); R(g, x + 2, y - 2, 1, 1, '#e5534b');
  }
  // Chỗ đồ hư (huy hiệu đặt ở đây, bấm quanh đây để sửa)
  function fixSpots() {
    const out = [];
    for (const k of LL().broken) {
      if (k === 'voi') out.push({ k, x: 47, y: 34 });
      else if (k === 'den') out.push({ k, x: BROKE_DEN + 11, y: 16 });
      else if (k === 'quat') { if (standFanOn()) { const [fx, fy] = LL().fanPos; out.push({ k, x: fx, y: fy - 38 }); } else out.push({ k, x: WALL_FANS[2], y: 26 }); }
    }
    return out;
  }
  function cooker(g, x, y, t, busy) {                // nồi cơm điện + bếp điện mini trên chiếu
    R(g, x - 1, y + 7, 12, 1, 'rgba(0,0,0,0.2)');
    R(g, x, y, 10, 8, '#e8e4dc'); R(g, x, y, 10, 2, '#ffffff'); R(g, x + 1, y - 2, 8, 2, '#c8c2b6'); R(g, x + 4, y - 3, 2, 1, '#8a8478'); R(g, x + 7, y + 4, 2, 1, busy ? '#e5534b' : '#6aa65a');
    R(g, x + 13, y + 4, 12, 4, '#2a2a30'); R(g, x + 15, y + 4, 8, 1, busy ? '#e5734b' : '#4a4a52');
    R(g, x + 14, y - 1, 10, 5, '#8a8a96'); R(g, x + 14, y - 1, 10, 1, '#b8b8c4'); R(g, x + 24, y + 1, 4, 1, '#5a5a62');   // nồi trên bếp
    if (busy) for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - p); R(g, x + 17 + Math.sin((t + i) * 3) * 2, y - 3 - p * 12, 3, 2, '#ffffff'); g.globalAlpha = 1; }
  }
  const COOK = [13, 139];                           // góc trái chiếu (cho nấu thì người ngồi chiếu chừa chỗ: matSpot)
  const cooking = () => LL().rule('nau') === 'cho' && Object.values(ents).some(e => e.st === 'idle' && e.act === 'mat');
  // Khách tới chơi (luật cho người quen): tối 18h30–21h30, ngồi chiếu; mỗi ngày một người (hình theo ngày)
  const guestCache = {};
  function guest() {
    if (LL().rule('khach') !== 'cho' || !LL().count) return null;
    const h = hour(), d = DTC.state.time.m * 30 + DTC.state.time.day;
    if (h < 18.5 || h > 21.5 || d % 3 === 1) return null;
    if (!guestCache[d]) {
      let seed = d * 9301 + 49297;
      const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      guestCache[d] = { look: DTC.Looks.random('cong-nhan', r, r() < 0.5 ? 'nam' : 'nu'), x: 50 + Math.floor(r() * 2) * 14, y: 158 };
    }
    return guestCache[d];
  }

  function drawBase(g) {
    if (!on) return;
    const lv = lvAll(), t = performance.now() / 1000;
    if (isBroken('quat') && lv.mat === 1) lv.fanOff = WALL_FANS[2];
    R(g, -400, -200, A().W + 800, 600, '#2b2228');
    g.drawImage(A().room(lv), 0, 0);
    A().live(g, lv, t);
    A().clothes(g, clothesList(), t);
    if (isBroken('den')) { R(g, BROKE_DEN, 7, 22, 2, '#7a7670'); if (Math.floor(t * 3) % 5 === 0) R(g, BROKE_DEN + 3, 7, 6, 2, '#d8d4cc'); }   // đèn hư chập chờn
    if (isBroken('voi')) {                         // vòi rỉ: giọt nước, vũng nước
      const p = (t * 1.5) % 1; R(g, 46, 24 + p * 30, 1, 2, '#9ad0f0');
      g.globalAlpha = 0.55; R(g, 38, 94, 18, 4, '#9ad0f0'); R(g, 42, 98, 10, 2, '#9ad0f0'); g.globalAlpha = 1;
    }
    LL().rac.forEach(([x, y, k]) => trash(g, x, y, k));
    if (LL().rule('nau') === 'cho') cooker(g, COOK[0], COOK[1], t, cooking());
    wallBits(g, t);
  }
  // Bước 4: đồ thêm sau tình huống (trên tường phải, cạnh cầu thang): giấy giữ yên lặng, hộp aptomat, camera
  function wallBits(g, t) {
    const z = LL().st.sits || {};
    if (z.quiet) {                                   // giấy "giữ yên lặng 8h–16h": loa gạch chéo đỏ
      const x = 346, y = 11;
      R(g, x, y, 15, 14, '#d8d0c0'); R(g, x, y, 14, 13, '#fffaf0'); R(g, x + 6, y - 1, 3, 2, '#c8443a');
      R(g, x + 3, y + 4, 2, 4, '#3a2a22'); R(g, x + 5, y + 3, 1, 6, '#3a2a22'); R(g, x + 6, y + 2, 1, 8, '#3a2a22'); R(g, x + 8, y + 4, 1, 1, '#3a2a22'); R(g, x + 9, y + 6, 1, 1, '#3a2a22');
      for (let i = 0; i < 8; i++) R(g, x + 3 + i, y + 2 + i, 2, 1, '#e5534b');
      R(g, x + 2, y + 11, 10, 1, '#8a8478');
    }
    if (z.wired) {                                   // hộp aptomat + ống dây mới chạy dọc tường
      const x = 366, y = 9;
      R(g, x + 5, y + 14, 2, 13, '#e8e4dc'); R(g, x + 5, y + 14, 1, 13, '#ffffff');
      R(g, x - 1, y - 1, 14, 17, '#5a5a62'); R(g, x, y, 12, 15, '#c8c8d0'); R(g, x, y, 12, 1, '#e8e8f0');
      for (let i = 0; i < 3; i++) { R(g, x + 2 + i * 3, y + 5, 2, 5, '#2a2a30'); R(g, x + 2 + i * 3, y + 5, 2, 2, '#f4f1ea'); }
      R(g, x + 2, y + 2, 8, 1, '#8a8a96'); R(g, x + 9, y + 12, 1, 1, Math.floor(t * 1.5) % 2 ? '#6aa65a' : '#3a6a32');
    }
    if (z.cam) {                                     // camera góc tường trên cầu thang, đèn đỏ chớp
      const x = 392, y = 7;
      R(g, x + 6, y - 1, 2, 4, '#5a5a62'); R(g, x - 1, y + 2, 11, 6, '#3a3a42'); R(g, x, y + 3, 9, 4, '#f4f1ea'); R(g, x, y + 3, 9, 1, '#ffffff');
      R(g, x - 3, y + 4, 3, 3, '#2a2a30'); R(g, x - 2, y + 5, 1, 1, '#7fc8f8');
      if (Math.floor(t * 2) % 2) R(g, x + 6, y + 4, 1, 1, '#e5534b');
    }
  }
  function sittingDraw(g, e) {                       // ngồi chiếu: hạ người xuống, cắt chân
    g.save(); g.beginPath(); g.rect(e.x - 12, e.y - 40, 24, 37); g.clip();
    DTC.Sprites.draw(g, e.p.look, e.x, e.y + 4, 'down', 0, 'vui', e.p.look.gear);
    g.restore();
  }
  // Người nằm mỗi giường (chia ca: vẽ người đang ngủ)
  function occupants() {
    const occ = {};
    for (const p of LL().people) {
      const e = ents[p.id];
      (occ[p.bed] = occ[p.bed] || []).push({ look: p.look, sleep: !!(e && e.st === 'sleep'), blanket: p.id.charCodeAt(1) + p.bed, bag: ['#3d6fa8', '#c8443a', '#4f9a80', '#2a2a30', '#d89a3a'][(p.id.charCodeAt(1) + p.bed) % 5], p });
    }
    return b => { const L = occ[b] || []; return L.find(o => o.sleep) || L[0] || null; };
  }
  const bunkOpts = () => ({ nem: LL().lv('nem'), rem: LL().lv('rem'), night: lightsOn() || dark() > 0.5 });
  const standFanOn = () => LL().lv('mat') === 0;
  function drawMid(g) {
    if (!on || !LL()) return;
    const list = [], bedOf = occupants(), o = bunkOpts(), t = performance.now() / 1000;
    for (let i = 0; i < LL().bunks; i++) {
      const sl = LL().bunkSlot(i);
      if (!sl) continue;
      const ghost = drag && drag.kind === 'bunk' && drag.i === i && drag.moved;
      list.push({ y: sl.y, f: () => { if (ghost) g.globalAlpha = 0.35; A().bunk(g, sl.x, sl.y, [bedOf(i * 2), bedOf(i * 2 + 1)], o); g.globalAlpha = 1; } });
    }
    if (standFanOn()) {
      const [fx, fy] = LL().fanPos, ghost = drag && drag.kind === 'fan' && drag.moved;
      list.push({ y: fy, f: () => { if (ghost) g.globalAlpha = 0.35; A().standFan(g, fx, fy, isBroken('quat') ? 0 : t); g.globalAlpha = 1; } });
    }
    for (const e of Object.values(ents)) {
      if (e.st === 'gone' || e.st === 'sleep' || e.st === 'bath') continue;
      if (e.st === 'idle' && e.act === 'mat') list.push({ y: e.y, f: () => sittingDraw(g, e) });
      else list.push({ y: e.y, f: () => DTC.Sprites.draw(g, e.p.look, e.x, e.y, e.dir, e.st === 'idle' ? 0 : e.frame, 'binh', e.p.look.gear) });   // ở nhà: tháo khẩu trang
    }
    const gu = guest();
    if (gu) list.push({ y: gu.y, f: () => sittingDraw(g, { x: gu.x, y: gu.y, p: { look: gu.look } }) });
    list.push({ y: 140, f: () => DTC.Sprites.draw(g, DTC.Profile.look, 352, 140, 'left', 0, 'vui') });   // mình đứng đầu cầu thang
    list.sort((a, b) => a.y - b.y).forEach(x => x.f());
  }
  function drawNight(g) {
    if (!on) return;
    const k = dark();
    if (k <= 0) return;
    const lit = lightsOn();
    g.fillStyle = 'rgba(18, 22, 58, ' + (k * (lit ? 0.3 : 0.62)).toFixed(3) + ')';
    g.fillRect(0, 0, A().W, A().H);
    if (lit) { for (const x of [108, 214, 318]) { if (x === BROKE_DEN && isBroken('den')) continue; g.fillStyle = 'rgba(255, 250, 220, 0.35)'; g.fillRect(x - 2, 5, 26, 7); } }   // đèn tuýp sáng
    else {                                         // tắt đèn ngủ: màn hình điện thoại le lói
      for (const e of Object.values(ents)) if (e.st === 'sleep' && (e.p.id.charCodeAt(1) % 3 === 0)) { const [x, y] = bedSpot(e.p); R(g, x - 4, y - (e.p.bed % 2 ? 46 : 21), 3, 2, '#9ad0f0'); }
    }
  }
  function drawTop(g, v) {
    if (!on || !LL()) return;
    const zz = performance.now() / 1000, placed = [];
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    for (const e of Object.values(ents)) {
      if (e.st === 'sleep') {                        // zZz trên giường
        const sl = LL().bunkSlot(bunkOf(e.p.bed));
        if (sl) { const [x] = bedSpot(e.p), y = sl.y - (e.p.bed % 2 ? 46 : 21), p = (zz * 0.5 + e.x * 0.01) % 1;
          g.globalAlpha = 1 - p; g.fillStyle = '#ffffff'; g.fillText(p < 0.5 ? 'z' : 'Z', x - 8 + p * 6, y - p * 8); g.globalAlpha = 1; }
      }
      if (e.st === 'bath') { const bx = bathPos(e)[0] - 3; for (let i = 0; i < 3; i++) { const p = (zz * 0.6 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - p); R(g, bx + Math.sin((zz + i) * 3) * 3, 100 - p * 20, 3, 2, '#ffffff'); g.globalAlpha = 1; } }
      if (e.bubble && e.st !== 'gone' && !arrange) DTC.People.drawBubble(g, e.bubble.text, e.x, e.y - 30, v, placed);
    }
    if (arrange) return;
    for (const f of fixSpots()) fixBadge(g, f.x, f.y, zz);
    const gu = guest();
    if (gu && !Object.values(ents).some(o => o.bubble) && Math.floor(zz / 7) % 4 === 0 && (zz % 7) < 3) DTC.People.drawBubble(g, D().lines.khach[Math.floor(zz / 28) % D().lines.khach.length], gu.x, gu.y - 26, v, placed);
    const x = D().stairs[0], y = 118 + Math.round(Math.sin(zz * 3));   // bảng xuống (dưới đầu cầu thang)
    R(g, x - 13, y, 26, 11, '#3a2a22'); R(g, x - 12, y + 1, 24, 9, '#fff4d8');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#3a2a22'; g.fillText('▼ XUỐNG', x, y + 8);
    if (!LL().count) {                               // lầu trống: nhắc
      const t = LL().asks.length ? 'Có người hỏi ở dưới cửa quán' : 'Chưa ai ở. Người hỏi ở sẽ tới trước cửa quán';
      g.font = '7px ' + TEXT; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.strokeText(t, 230, 118); g.fillStyle = '#fff4d8'; g.fillText(t, 230, 118);
    }
  }

  // ----- Bố trí: kéo giường tầng qua ô khác, kéo quạt đứng -----
  let arrange = false, drag = null;
  const BH = 56;                                     // cao giường tầng
  function outline(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }
  function hitArrange(x, y) {
    if (standFanOn()) { const [fx, fy] = LL().fanPos; if (Math.abs(fx - x) <= 8 && y >= fy - 31 && y <= fy + 3) return { kind: 'fan', i: 0 }; }
    for (let i = 0; i < LL().bunks; i++) { const sl = LL().bunkSlot(i); if (sl && x >= sl.x && x <= sl.x + D().bunkW && y >= sl.y - BH && y <= sl.y + 2) return { kind: 'bunk', i }; }
    return null;
  }
  function nearSlot(x, y) {                          // ô gần chỗ thả nhất (x, y = góc trái chân giường đang kéo)
    let best = null, bd = 34;
    for (const sl of LL().slots) { const d = Math.hypot(sl.x - x, (sl.y - y) * 0.8); if (d < bd) { bd = d; best = sl.id; } }
    return best;
  }
  function nearFan(x, y) {
    let best = -1, bd = 40;
    D().fanSpots.forEach(([fx, fy], k) => { const d = Math.hypot(fx - x, fy - y); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  const sgn = v => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
  // Điểm hài lòng của ô (không tính tháng nóng): ca ngày / ca đêm
  function slotScore(id) { const L = LL(); return [L.sum(L.slotParts(id, 'ngay', false)), L.sum(L.slotParts(id, 'dem', false))]; }
  function overlay(g) {
    if (!on || !arrange || !LL()) return;
    const L = LL(), W = D().bunkW, used = L.layout.b;
    const fanPos = drag && drag.kind === 'fan' && drag.moved && drag.target >= 0 ? D().fanSpots[drag.target] : L.fanPos;
    // Tầm quạt đứng (tháng 4–7 giường trong vòng mát hơn)
    if (standFanOn()) {
      g.strokeStyle = 'rgba(120, 200, 255, 0.55)'; g.lineWidth = 1; g.fillStyle = 'rgba(120, 200, 255, 0.10)';
      g.beginPath(); g.ellipse(fanPos[0], fanPos[1], D().fanR, D().fanR, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (drag && drag.kind === 'fan' && drag.moved) for (const [fx, fy] of D().fanSpots) outline(g, fx - 7, fy - 30, 15, 33, 'rgba(140, 220, 255, 0.8)');
    }
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round';
    for (const sl of L.slots) {
      const has = used.includes(sl.id), tgt = drag && drag.kind === 'bunk' && drag.moved && drag.target === sl.id;
      if (!has) { g.fillStyle = tgt ? 'rgba(110, 220, 130, 0.3)' : 'rgba(255, 255, 255, 0.08)'; g.fillRect(sl.x, sl.y - BH, W, BH); }
      else if (tgt) { g.fillStyle = 'rgba(255, 209, 102, 0.3)'; g.fillRect(sl.x, sl.y - BH, W, BH); }
      outline(g, sl.x, sl.y - BH, W, BH, tgt ? '#6ade8a' : has ? 'rgba(255, 244, 168, 0.75)' : 'rgba(255, 255, 255, 0.35)');
      // điểm ca ngày / ca đêm
      const [n, d] = slotScore(sl.id), y = sl.y - BH - 3;
      const chip = (txt, cx, col) => { g.lineWidth = 2; g.strokeStyle = '#2a2024'; g.strokeText(txt, cx, y); g.fillStyle = col; g.fillText(txt, cx, y); };
      chip('N' + sgn(n), sl.x + 10, n > 0 ? '#8ae89a' : n < 0 ? '#ff8a7a' : '#fff4d8');
      chip('Đ' + sgn(d), sl.x + W - 10, d > 0 ? '#8ae89a' : d < 0 ? '#ff8a7a' : '#fff4d8');
      if (standFanOn()) { const inF = L.slotInFan(sl.id, fanPos); R(g, sl.x + W / 2 - 1, sl.y - 22, 3, 3, inF ? '#7fd0ff' : '#e5534b'); }
    }
    // giường đang kéo: vẽ theo tay
    if (drag && drag.moved && drag.kind === 'bunk') {
      const bedOf = occupants();
      g.globalAlpha = 0.85; A().bunk(g, drag.x, drag.y, [bedOf(drag.i * 2), bedOf(drag.i * 2 + 1)], bunkOpts()); g.globalAlpha = 1;
    }
    if (drag && drag.moved && drag.kind === 'fan') { g.globalAlpha = 0.85; A().standFan(g, drag.x, drag.y, 0); g.globalAlpha = 1; }
    // chữ gợi ý: canh giữa khung đang nhìn (điện thoại chỉ thấy một phần lầu); khung hẹp thì xuống hai dòng
    const V = DTC.Render.view, cx = Math.max(V.left, 0) / 2 + Math.min(V.right, A().W) / 2, narrow = Math.min(V.right, A().W) - Math.max(V.left, 0) < 300;
    const lines = narrow ? ['Kéo giường tầng qua ô khác' + (standFanOn() ? ', kéo quạt' : ''), 'N ca ngày, Đ ca đêm' + (standFanOn() ? ' · chấm xanh gần quạt' : '')]
      : ['Kéo giường tầng qua ô khác' + (standFanOn() ? ', kéo quạt đứng' : '') + ' · N ca ngày, Đ ca đêm' + (standFanOn() ? ' · chấm xanh: gần quạt' : '')];
    g.font = '7px ' + TEXT; g.lineWidth = 2; g.strokeStyle = '#3a2a22'; g.fillStyle = '#fff4d8';
    lines.forEach((t, i) => { const y = 202 - (lines.length - 1 - i) * 8; g.strokeText(t, cx, y); g.fillText(t, cx, y); });
  }
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const ok = () => on && arrange && DTC.Render.where === PLACE && !DTC.UI.modalOpen && DTC.state;
    canvas.addEventListener('pointerdown', e => {
      if (!ok() || e.button > 0) return;
      const w = world(e), h = hitArrange(w.x, w.y);
      if (!h) return;
      const [ox, oy] = h.kind === 'fan' ? LL().fanPos : (sl => [sl.x, sl.y])(LL().bunkSlot(h.i));
      drag = Object.assign(h, { gx: w.x - ox, gy: w.y - oy, sx: e.clientX, sy: e.clientY, moved: false, x: ox, y: oy, target: null });
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e);
      drag.x = Math.round(w.x - drag.gx); drag.y = Math.round(w.y - drag.gy);
      drag.target = drag.kind === 'fan' ? nearFan(drag.x, drag.y) : nearSlot(drag.x, drag.y);
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag; drag = null;
      if (!d.moved || d.target == null || d.target === -1) return;
      const done = d.kind === 'fan' ? LL().setFan(d.target) : LL().moveBunk(d.i, d.target);
      if (done) DTC.Sound.play('buy');
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(v) {
    v = !!v && on;
    if (arrange === v) return;
    arrange = v; drag = null;
    DTC.emit('quanLau:arrange', { on: v });
  }
  // Sau khi dời giường: người đang ngủ dời theo giường, người thức đi lại cho đúng chỗ mới
  function relayout() {
    if (!on) return;
    for (const e of Object.values(ents)) {
      if (e.st === 'sleep') { [e.x, e.y] = bedSpot(e.p); continue; }
      if (e.st === 'toBed') { e.st = 'gone'; }       // đi dở về giường: đặt lại cho gọn
      if ((e.st === 'idle' || e.st === 'walk') && e.act === 'bed') { e.path = []; idlePlace(e, true); }
    }
    sync(true);
  }

  function fixTap(k) {
    const c = LL().fixCost(k), name = D().chores.fix[k].name;
    if (!LL().fix(k)) { DTC.Sound.play('angry'); DTC.UI.toast('Sửa ' + name.toLowerCase() + ' cần ' + DTC.util.money(c) + ', tiền không đủ.', 2500); return; }
    DTC.Sound.play('buy'); DTC.UI.toast('🔧 ' + name + ': sửa xong (' + DTC.util.money(c) + ').', 2000);
  }
  // Bấm đồ trên lầu → bảng Lầu mở món đó (js/ui/quan-panel.js)
  function itemAt(x, y) {
    const BAL = A().BAL;
    if (x >= 4 && x <= 78 && y >= 26 && y <= 122) return 'tam';
    if (x >= 26 && x <= 62 && y >= BAL - 2 && y <= BAL + 14) return 'giat';
    if (x >= 356 && x <= 404 && y >= 140 && y <= 180 && LL().lv('tu')) return 'tu';
    if (standFanOn()) { const [fx, fy] = LL().fanPos; if (Math.abs(fx - x) <= 8 && y >= fy - 31 && y <= fy + 3) return 'mat'; }
    if (y >= 2 && y <= 24 && LL().lv('mat') && x >= 100 && x <= 330) return 'mat';
    if (y >= 8 && y <= 24 && LL().lv('wifi') && ((x >= 72 && x <= 90) || (x >= 240 && x <= 258))) return 'wifi';
    if (x >= 150 && x <= 272 && y >= BAL - 8 && y <= BAL + 14 && LL().lv('giat') >= 2) return 'giat';
    return null;
  }

  // Huy hiệu cái giường trên đầu người hỏi ở (js/gfx/quan-scene.js)
  function bedBadge(g, x, y) {
    x = Math.round(x) - 6; y = Math.round(y);
    R(g, x - 1, y - 1, 14, 10, '#3a2a22'); R(g, x, y, 12, 8, '#fff4d8');
    R(g, x + 2, y + 2, 1, 5, '#3d5c7a'); R(g, x + 9, y + 2, 1, 5, '#3d5c7a'); R(g, x + 3, y + 3, 6, 1, '#c8443a'); R(g, x + 3, y + 5, 6, 1, '#3d6fa8'); R(g, x + 3, y + 2, 2, 1, '#ffffff');
    R(g, x + 5, y + 8, 3, 1, '#3a2a22'); R(g, x + 6, y + 9, 1, 1, '#3a2a22');
  }

  function setOn(v) {
    v = !!v && !!DTC.state && LL() && LL().built && DTC.Render.where === PLACE;
    if (v === on) return;
    if (v && DTC.QuanScene && DTC.QuanScene.arrange) DTC.QuanScene.arrange = false;
    if (!v) setArrange(false);
    on = v;
    if (on) { for (const id of Object.keys(ents)) delete ents[id]; sync(true); }
    DTC.emit('quanLau:view', { on });
  }

  DTC.module('QuanLauScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('lau-phong', 10.5, drawBase, PLACE);
      DTC.Render.layer('lau-nguoi', 20.5, drawMid, PLACE);
      DTC.Render.layer('lau-dem', 45, drawNight, PLACE);
      DTC.Render.layer('lau-bo-tri', 49.5, overlay, PLACE);
      DTC.Render.layer('lau-tren', 50.5, drawTop, PLACE);
      DTC.on('place:change', () => setOn(false));
      for (const ev of ['game:new', 'game:loaded', 'prop:change']) DTC.on(ev, () => setOn(false));
      DTC.on('lau:change', () => { if (on) sync(false); });
      DTC.on('lau:layout', relayout);
      DTC.on('lau:upgrade', ({ id }) => { if (id === 'giuong' || id === 'tam') relayout(); });
      pointer(document.getElementById('game'));
    },
    update(dt) { update(dt); },
    tap(x, y) {
      if (!on) return false;
      if (arrange) return true;                      // đang bố trí: kéo, không bấm
      const ri = LL().rac.findIndex(([rx, ry]) => Math.abs(rx - x) <= 6 && Math.abs(ry - 1 - y) <= 5);
      if (ri >= 0) { LL().pickRac(ri); DTC.Sound.play('click'); return true; }
      const fs = fixSpots().find(f => Math.abs(f.x - x) <= 9 && Math.abs(f.y - y) <= 9);
      if (fs) { fixTap(fs.k); return true; }
      const sx = D().stairs[0];
      if (x >= sx - 16 && x <= sx + 16 && y >= 40 && y <= 132) { DTC.Sound.play('click'); setOn(false); return true; }
      const hit = Object.values(ents).find(e => e.st !== 'gone' && e.st !== 'sleep' && e.st !== 'bath' && Math.abs(e.x - x) <= 8 && y >= e.y - 28 && y <= e.y + 2);
      if (hit) { DTC.Sound.play('click'); DTC.QuanPanel.open('lau', hit.p.id); return true; }
      for (let i = 0; i < LL().bunks; i++) {
        const sl = LL().bunkSlot(i);
        if (sl && x >= sl.x && x <= sl.x + D().bunkW && y >= sl.y - BH && y <= sl.y + 2) {
          const b = i * 2 + (y < sl.y - 28 ? 1 : 0), ps = LL().onBed(b);
          DTC.Sound.play('click');
          if (ps.length) DTC.QuanPanel.open('lau', (ps.find(p => ents[p.id] && ents[p.id].st === 'sleep') || ps[0]).id);
          else DTC.emit('quanLau:itemTap', { id: 'giuong' });
          return true;
        }
      }
      const it = itemAt(x, y);
      if (it) { DTC.Sound.play('click'); DTC.emit('quanLau:itemTap', { id: it }); return true; }
      return true;                                   // trên lầu: không bấm xuyên xuống quán
    },
    get on() { return on; },
    set on(v) { setOn(v); },
    get arrange() { return arrange; },
    set arrange(v) { setArrange(v); },
    setOn,
    bedBadge,
    fixTap,
    get queue() { return queued().length; },
    get debug() { return Object.values(ents).map(e => e.p.name + ':' + e.st + (e.path.length ? '*' : '') + '@' + Math.round(e.x) + ',' + Math.round(e.y)); },
  });
})();
