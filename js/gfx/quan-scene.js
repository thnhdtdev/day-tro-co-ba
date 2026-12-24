// Cảnh trong quán cơm (KICH-BAN-QUAN.md mục A3), nhìn từ trên xuống (xéo 3/4 như cảnh Vào nhà). Place 'quan' (js/gfx/render.js).
//   Tường sau: bếp + nồi cơm bên trái, tủ đông, tủ cơm kính giữa, trà đá, quầy thu ngân bên phải; chỗ rửa chén tường trái; cửa góc phải dưới.
//   Tối đa 12 bàn (nâng Số bàn mở thêm; 9–12 ở gian bên phải), mỗi bàn 4 ghế. Hình từng món theo cấp: js/gfx/quan-art.js.
//   Bố trí (Bước 1C): kéo bàn (cả ghế) và quạt đứng (Quan.tables / activeFans, state.quan.layout). Chân quạt chắn lối như bàn. Bàn không chồng nhau, không lấn khu trước tủ cơm,
//   mọi ghế phải có lối đi tới (lưới 4 điểm, BFS từ HUB); khách đi theo lối đó. Ghế ngoài tầm quạt: tháng 4–7 khách ăn vội, chê, quán bớt khách.
//   Khách (cách B: giây thật, không lưu): vào cửa → xếp hàng trước tủ cơm → mình múc (bấm khách / tủ, hoặc nút Múc cơm) → ngồi bàn ăn 4–6 giây
//   (mang về / hết chỗ thì đi thẳng ra quầy) → đứng quầy chờ trả tiền (bong bóng đồng xu, bấm thu) → ra cửa. Ăn xong chỗ ngồi dơ, bấm bàn để dọn.
//   Chờ múc lâu quá thì bỏ đi; chờ trả tiền lâu thì để tiền lại trên quầy rồi đi, bực.
//   Nâng cấp (Bước 1B, Quan.fx): chịu chờ thêm (patience, payWait), múc nhiều phần một lần bấm (scoop), tự quét mã trả (autoPay),
//   bàn dơ tự dọn (autoClean), số bàn (tables). Bấm một món (bếp, tủ, quầy…) khi không có việc thì mở bảng Nâng cấp món đó.
//   Múc: lấy gạo + món + rau trong kho (js/systems/quan.js). Tủ trống / hết cơm nấu thì khách ghé cửa nhìn rồi đi.
//   Chỉ chạy khi mình đứng trong quán (chưa có người làm). Ra ngoài thì khách đang có biến mất.
//   Rác (state.quan.trash): khách ăn xong có khi xả rác cạnh ghế, khách mua về vứt bao ni lông ở lối ra. Bấm rác (hoặc nút Nhặt rác)
//   thì mình rời tủ cơm đi nhặt theo lối đi; lúc đó không múc, không thu tiền được (bấm Múc cơm / thu tiền thì mình chạy về trước).
//   Rác càng nhiều quán càng bớt khách (Quan.trashLoss).
//   Người làm (Bước 2, js/systems/quan-staff.js, đứng làm trong giờ mở cửa): phụ bếp đứng tủ cơm tự múc, thu ngân đứng quầy tự thu tiền,
//   dọn rửa đi dọn bàn dơ và nhặt rác (có người dọn thì mình khỏi đi nhặt: bấm rác là dặn người dọn nhặt chỗ đó trước).
//   Người xin làm quán (Hire.quanCands) đứng đợi ngoài cửa quán, có cái cặp trên đầu; bấm vào là phỏng vấn (js/ui/hire-card.js).
//   Ghi sổ (Bước 3A, Quan.tabCheck): cuối tháng có khách xin ghi sổ. Cho ghi thì khách ăn như thường, đứng quầy có cuốn sổ trên đầu (thay đồng xu),
//   thu tiền thành "Ghi sổ"; không cho thì ghé cửa nói một câu rồi đi (có người ráng trả tiền mặt).
// Lớp vẽ (place 'quan'): 10 phòng (vẽ sẵn theo cấp) + khay + thứ động trên tường · 20 bàn, ghế, người, rác (xếp theo y) (cả quạt đứng) · 49 bố trí · 50 bong bóng, tiền bay
(function () {
  const PLACE = 'quan';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Quan.data;
  const A = () => DTC.QuanArt;
  const SPEED = 36;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => DTC.Clock.hps;   // giờ game mỗi giây thật (trong quán chậm hơn ngoài hẻm)   // giờ game mỗi giây

  // ----- Chỗ trong quán -----
  const W = 408, BOT = 186;
  const DOOR = { x: 228, y: 194 };
  const OWNER = { x: 141, y: 50 };                 // mình đứng sau tủ cơm
  const QUEUE = [[141, 84], [156, 86], [171, 88], [184, 98], [184, 110], [184, 122], [184, 134], [184, 146]];
  const PAY = [[212, 84], [227, 86], [240, 96], [240, 108], [240, 120]];
  const HUB = [150, 100];                          // trước tủ cơm (khu chừa sẵn, không đặt bàn): từ đây tìm lối xuống bàn, từ bàn về đây rồi ra quầy
  // 8 bàn, theo thứ tự mở (Số bàn). Chỗ bàn theo bố trí của mình (Quan.tables, Bước 1C); ghế giữ trạng thái khách / dơ
  const TABLES = Array.from({ length: 14 }, (_, i) => ({ i, x: 0, y: 0, seats: Array.from({ length: 4 }, () => ({ x: 0, y: 0, dir: 'down', who: null, dirty: false, dirtyT: 0 })) }));
  function placeTable(t, x, y) {
    t.x = x; t.y = y;
    DTC.Quan.seatsOf(x, y).forEach((p, k) => Object.assign(t.seats[k], p));
  }
  function sync() { DTC.Quan.tables.forEach(([x, y], i) => placeTable(TABLES[i], x, y)); field = null; }
  const active = () => TABLES.slice(0, DTC.Quan.fx.tables);
  const seats = () => active().flatMap(t => t.seats);
  const tableOf = s => TABLES.find(t => t.seats.includes(s));

  // ----- Lối đi: lưới 4 điểm, mặt bàn chắn; tính khoảng cách từ HUB (BFS), khách lần theo đó -----
  const G = 4, GY0 = 72, GC = Math.ceil(W / G), GR = Math.ceil((200 - GY0) / G), WALK = [14, W - 14];
  let field = null;
  const cellOf = (x, y) => [Math.max(0, Math.min(GC - 1, Math.floor(x / G))), Math.max(0, Math.min(GR - 1, Math.floor((y - GY0) / G)))];
  // list: chỗ bàn [[x, y]…], fans: chân quạt đứng [[x, y]…] (đều chắn lối)
  function blockedGrid(list, fans) {
    const b = new Uint8Array(GC * GR), L = Q().layout, [bx, by, bw, bh] = L.block, [fx, fy, fw, fh] = L.fanBox;
    for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
      const x = c * G + 2, y = GY0 + r * G + 2;
      if (x < WALK[0] || x > WALK[1]) { b[r * GC + c] = 1; continue; }
      if (list.some(([tx, ty]) => x >= tx + bx && x < tx + bx + bw && y >= ty + by && y < ty + by + bh)) b[r * GC + c] = 1;
      else if (fans.some(([qx, qy]) => x >= qx + fx && x < qx + fx + fw && y >= qy + fy && y < qy + fy + fh)) b[r * GC + c] = 1;
    }
    return b;
  }
  function bfs(list, fans, from = HUB) {
    const b = blockedGrid(list, fans), d = new Int16Array(GC * GR).fill(-1), [hc, hr] = cellOf(from[0], from[1]), q = [hr * GC + hc];
    d[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const k = q[i], c = k % GC, r = (k / GC) | 0;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc, nr = r + dr, n = nr * GC + nc;
        if (nc < 0 || nr < 0 || nc >= GC || nr >= GR || b[n] || d[n] >= 0) continue;
        d[n] = d[k] + 1; q.push(n);
      }
    }
    return d;
  }
  const tableList = () => active().map(t => [t.x, t.y]);
  const getField = () => field || (field = bfs(tableList(), DTC.Quan.activeFans));
  // Lối từ một chỗ (ghế) về HUB (hoặc về end, với d = bfs từ end): lần theo ô gần hơn, ưu tiên đi thẳng; chỉ giữ chỗ rẽ
  function pathHome(x, y, d = getField(), end = HUB) {
    let [c, r] = cellOf(x, y);
    if (d[r * GC + c] < 0) return [[end[0], end[1]]];
    const pts = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let last = null;
    while (d[r * GC + c] > 0) {
      const cur = d[r * GC + c];
      let step = null;
      for (const v of last ? [last, ...dirs] : dirs) {
        const nc = c + v[0], nr = r + v[1];
        if (nc >= 0 && nr >= 0 && nc < GC && nr < GR && d[nr * GC + nc] === cur - 1) { step = v; break; }
      }
      if (!step) break;
      if (last && step !== last) pts.push([c * G + 2, GY0 + r * G + 2]);
      last = step; c += step[0]; r += step[1];
    }
    pts.push([end[0], end[1]]);
    return pts;
  }
  const reach = (x, y, d) => { const [c, r] = cellOf(x, y); return d[r * GC + c] >= 0; };

  // ----- Bố trí: chỗ đặt bàn / quạt có hợp lệ không -----
  const inRect = (x, y, w, h, R2) => x < R2[0] + R2[2] && x + w > R2[0] && y < R2[1] + R2[3] && y + h > R2[1];
  const fanRect = ([x, y]) => { const f = Q().layout.fanBox; return [x + f[0], y + f[1], f[2], f[3]]; };
  // Mọi ghế còn lối đi tới không
  function stuck(list, fans) {
    const d = bfs(list, fans);
    for (const [tx, ty] of list) for (const st of DTC.Quan.seatsOf(tx, ty)) if (!reach(st.x, st.y, d)) return true;
    return false;
  }
  function tableOk(i, x, y) {
    const L = Q().layout, [fx, fy, fw, fh] = L.foot, X = x + fx, Y = y + fy, fans = DTC.Quan.activeFans;
    if (!L.zones.some(z => X >= z[0] && Y >= z[1] && X + fw <= z[0] + z[2] && Y + fh <= z[1] + z[3])) return 'zone';
    if (L.reserve.some(r => inRect(X, Y, fw, fh, r))) return 'reserve';
    const list = active().map(t => (t.i === i ? [x, y] : [t.x, t.y]));
    for (let j = 0; j < list.length; j++) if (j !== i && inRect(X, Y, fw, fh, [list[j][0] + fx, list[j][1] + fy, fw, fh])) return 'overlap';
    if (fans.some(f => inRect(X, Y, fw, fh, fanRect(f)))) return 'fan';
    return stuck(list, fans) ? 'stuck' : '';
  }
  function fanOk(i, x, y) {
    const L = Q().layout, z = L.fanZone, [fx, fy, fw, fh] = L.foot, me = fanRect([x, y]);
    if (x < z[0] || y < z[1] || x > z[0] + z[2] || y > z[1] + z[3]) return 'zone';
    if (L.reserve.some(r => inRect(me[0], me[1], me[2], me[3], r))) return 'reserve';
    const list = tableList();
    if (list.some(([tx, ty]) => inRect(me[0], me[1], me[2], me[3], [tx + fx, ty + fy, fw, fh]))) return 'overlap';
    const fans = DTC.Quan.activeFans.map((f, j) => (j === i ? [x, y] : f));
    if (fans.some((f, j) => j !== i && Math.hypot(f[0] - x, f[1] - y) < 14)) return 'fan';
    return stuck(list, fans) ? 'stuck' : '';
  }
  const WHY = { zone: 'Ra ngoài khu đặt được rồi.', reserve: 'Chừa lối cho khách xếp hàng, ra quầy, ra cửa.', overlap: 'Đụng bàn khác.', fan: 'Đụng quạt.', stuck: 'Kẹt lối đi: có ghế khách không đi tới được.' };
  // Mở thêm bàn / quạt (nâng cấp) mà chỗ mặc định bị đồ mình đã dời chiếm: tìm chỗ trống gần đó
  function nearest(kind, i, x0, y0) {
    const L = Q().layout, spots = [];
    if (kind === 'fan') { const z = L.fanZone; for (let y = z[1]; y <= z[1] + z[3]; y += 2) for (let x = z[0]; x <= z[0] + z[2]; x += 2) spots.push([x, y, Math.hypot(x - x0, y - y0)]); }
    else { const [fx, fy, fw, fh] = L.foot; for (const z of L.zones) for (let y = z[1] - fy; y + fy + fh <= z[1] + z[3]; y += 2) for (let x = z[0] - fx; x + fx + fw <= z[0] + z[2]; x += 2) spots.push([x, y, Math.hypot(x - x0, y - y0)]); }
    spots.sort((a, b) => a[2] - b[2]);
    return spots.find(([x, y]) => !(kind === 'fan' ? fanOk(i, x, y) : tableOk(i, x, y)));
  }
  function fixLayout() {
    sync();
    let moved = false;
    for (const t of active().reverse()) {             // bàn mới mở (số lớn) né trước, bàn mình đã dời giữ nguyên
      if (!tableOk(t.i, t.x, t.y)) continue;
      const ok = nearest('table', t.i, t.x, t.y);
      if (ok) { placeTable(t, ok[0], ok[1]); DTC.Quan.setLayout('table', t.i, ok[0], ok[1]); moved = true; }
    }
    DTC.Quan.activeFans.forEach(([x, y], i) => {
      if (!fanOk(i, x, y)) return;
      const ok = nearest('fan', i, x, y);
      if (ok) { DTC.Quan.setLayout('fan', i, ok[0], ok[1]); moved = true; }
    });
    field = null;
    nudgeTrash();
    return moved;
  }

  // ----- Rác dưới sàn (state.quan.trash = [[x, y, kiểu]]) -----
  const trashList = () => DTC.Quan.trash;
  const openCell = (x, y, d) => { if (x < 18 || x > W - 18 || y < GY0 + 6 || y > BOT - 3) return false; const [c, r] = cellOf(x, y); return d[r * GC + c] >= 0; };
  // Xả một miếng rác quanh (x, y) (chỗ có lối đi tới); dy: khoảng lệch dọc
  function drop(x, y, kinds, dy = [-3, 9]) {
    const T = trashList(), d = getField();
    if (!DTC.state || T.length >= Q().trash.max) return false;
    for (let i = 0; i < 16; i++) {
      const px = Math.round(x + rr(-10, 10)), py = Math.round(y + rr(dy[0], dy[1]));
      if (!openCell(px, py, d)) continue;
      T.push([px, py, pick(kinds)]);
      DTC.emit('quan:trash', { n: T.length });
      return true;
    }
    return false;
  }
  // Dời bàn / quạt đè lên rác: rác lăn ra chỗ trống gần đó
  function nudgeTrash() {
    if (!DTC.state) return;
    const T = trashList(), d = getField();
    for (let i = T.length - 1; i >= 0; i--) {
      const j = T[i];
      if (openCell(j[0], j[1], d)) continue;
      let ok = null;
      for (let r = 4; r <= 40 && !ok; r += 4) for (let a = 0; a < 8 && !ok; a++) { const x = Math.round(j[0] + Math.cos(a * Math.PI / 4) * r), y = Math.round(j[1] + Math.sin(a * Math.PI / 4) * r); if (openCell(x, y, d)) ok = [x, y]; }
      if (ok) { j[0] = ok[0]; j[1] = ok[1]; } else T.splice(i, 1);
    }
  }

  const onLau = () => !!(DTC.QuanLauScene && DTC.QuanLauScene.on);   // đang xem lầu ở ghép (js/gfx/quan-lau-scene.js): quán vẫn chạy, không vẽ, không bấm
  // Người hỏi ở lầu đứng đợi ngoài cửa (bên trái cửa, trên vỉa hè; js/systems/quan-lau.js)
  function lauSpots() { return DTC.QuanLau && DTC.QuanLau.built ? DTC.QuanLau.asks.map((c, i) => ({ c, x: 200 - i * 13, y: 202 })) : []; }
  // Người xin làm quán đứng đợi ngoài cửa (bên phải cửa, trên vỉa hè)
  function candSpots() {
    if (!DTC.Hire || !DTC.Hire.ready || !DTC.Quan.own) return [];
    return DTC.Hire.quanCands.map((c, i) => ({ c, x: 254 + i * 13, y: 202 }));
  }

  // ----- Mình (chủ quán): đứng sau tủ cơm; chưa có người làm thì tự đi nhặt rác -----
  const EXIT = [102, 80];                          // lối ra khỏi tủ cơm (khu chừa sẵn data/quan.js layout.reserve)
  const me = { x: OWNER.x, y: OWNER.y, path: [], state: 'home', jobs: [], cur: null, t: 0, dir: 'down', frame: 0, walkT: 0, after: [] };
  const home = () => me.state === 'home';
  function nextJob() {
    const T = trashList();
    me.jobs = me.jobs.filter(j => T.includes(j));
    if (!me.jobs.length) return null;
    me.jobs.sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y));
    return me.jobs[0];
  }
  function goPick(j) {
    me.cur = j; me.state = 'go';
    const behind = me.y < GY0, d = bfs(tableList(), DTC.Quan.activeFans, [j[0], j[1]]);
    me.path = behind ? [[118, 50], [102, 54], EXIT, ...pathHome(EXIT[0], EXIT[1], d, j)] : pathHome(me.x, me.y, d, j);
  }
  function goBack() {
    me.cur = null; me.jobs = []; me.state = 'back';
    const tail = [[102, 54], [118, 50], [OWNER.x, OWNER.y]];
    if (me.y < GY0) { me.path = me.y > 52 ? tail : tail.slice(1); return; }
    me.path = [...pathHome(me.x, me.y, bfs(tableList(), DTC.Quan.activeFans, EXIT), EXIT), ...tail];
  }
  function addJob(j) {
    if (donHere()) { don.prio = j; return; }          // có người dọn: dặn người dọn nhặt chỗ đó trước, mình khỏi đi
    if (!me.jobs.includes(j)) me.jobs.push(j);
    if (me.state === 'back' && !me.after.length) { const n = nextJob(); if (n) goPick(n); }
  }
  // Việc ở tủ cơm / quầy: mình đang đi nhặt rác thì chạy về trước rồi mới làm
  function atHome(fn) {
    if (home()) return fn();
    me.after.push(fn);
    if (me.state !== 'back') goBack();
    return true;
  }
  function pickUp(j) {
    const T = trashList(), i = T.indexOf(j);
    if (i < 0) return;
    T.splice(i, 1);
    DTC.Sound.play('click');
    float('Nhặt rác', j[0], j[1] - 10, false, false);
    DTC.emit('quan:trash', { n: T.length });
  }
  // ----- Người làm trong quán (js/systems/quan-staff.js) -----
  const QS = () => DTC.QuanStaff;
  const spotOf = id => QS().info(id).spot;
  const crew = { 'q-muc': { t: 0, bob: 0 }, 'q-thu': { t: 0, bob: 0 } };
  const don = { x: 0, y: 0, path: [], state: 'idle', cur: null, kind: null, t: 0, dir: 'down', frame: 0, walkT: 0, prio: null, on: false };
  // Người làm có mặt: giờ mở cửa, hoặc đóng cửa rồi mà còn khách / việc dở trong quán
  const onDuty = id => !!DTC.state && QS().has(id) && !(id === 'q-don' && DTC.Quan.cartOut) && (DTC.Quan.open() || people.length > 0 || (id === 'q-don' && don.on && don.state !== 'idle'));
  const effOf = id => (onDuty(id) ? QS().eff(id) : 0);
  const donHere = () => onDuty('q-don');
  // Dọn rửa: chỗ việc gần nhất (rác dặn trước, bàn dơ, rác)
  function donTarget() {
    const T = trashList();
    if (don.prio && T.includes(don.prio)) { const j = don.prio; return { kind: 'rac', ref: j, x: j[0], y: j[1] }; }
    don.prio = null;
    const jobs = [];
    for (const t of active()) for (const st of t.seats) if (st.dirty && !st.who) { jobs.push({ kind: 'ban', ref: t, x: st.x, y: st.y }); break; }
    for (const j of T) jobs.push({ kind: 'rac', ref: j, x: j[0], y: j[1] });
    if (!jobs.length) return null;
    jobs.sort((a, b) => Math.hypot(a.x - don.x, a.y - don.y) - Math.hypot(b.x - don.x, b.y - don.y));
    return jobs[0];
  }
  const stillThere = c => (c.kind === 'rac' ? trashList().includes(c.ref) : c.ref.seats.some(st => st.dirty));
  function donGo(c) {
    don.cur = c; don.state = 'go';
    don.path = pathHome(don.x, don.y, bfs(tableList(), DTC.Quan.activeFans, [c.x, c.y]), [c.x, c.y]);
  }
  function donHome() {
    const sp = spotOf('q-don');
    don.cur = null; don.state = 'back';
    don.path = pathHome(don.x, don.y, bfs(tableList(), DTC.Quan.activeFans, sp), sp);
  }
  function updateDon(dt) {
    if (!donHere()) { don.on = false; return; }
    if (!don.on) { const sp = spotOf('q-don'); Object.assign(don, { on: true, x: sp[0], y: sp[1], path: [], state: 'idle', cur: null, dir: 'down', frame: 0 }); }
    const mul = effOf('q-don'), R0 = QS().info('q-don');
    if (don.state === 'idle' || don.state === 'back') {
      const c = donTarget();
      if (c) { donGo(c); return; }
      if (don.state === 'back' && walk(don, dt)) { don.state = 'idle'; don.dir = 'down'; }
      return;
    }
    if (don.state === 'go') {
      if (!stillThere(don.cur)) { don.state = 'idle'; return; }
      if (don.prio && don.cur.ref !== don.prio) { don.state = 'idle'; return; }   // vừa được dặn chỗ khác
      if (walk(don, dt)) { don.state = 'work'; don.t = (don.cur.kind === 'rac' ? R0.pick : R0.clean) / Math.max(0.3, mul); don.dir = 'down'; }
    } else if (don.state === 'work') {
      if ((don.t -= dt) > 0) return;
      const c = don.cur;
      if (c.kind === 'rac') { pickUp(c.ref); if (don.prio === c.ref) don.prio = null; }
      else if (clean(c.ref, true)) float('Dọn xong', c.ref.x, c.ref.y - 14, false, false);
      const n = donTarget();
      if (n) donGo(n); else donHome();
    }
  }
  // Phụ bếp tự múc, thu ngân tự thu tiền: mỗi khách mất gap / hiệu quả giây
  function updateCrew(dt) {
    const m1 = effOf('q-muc'), m2 = effOf('q-thu'), c1 = crew['q-muc'], c2 = crew['q-thu'];
    if (c1.bob > 0) c1.bob -= dt; if (c2.bob > 0) c2.bob -= dt;
    if (m1 > 0 && queued().length && queued()[0].path.length === 0) {
      if ((c1.t += dt * m1) >= QS().info('q-muc').gap) { c1.t = 0; serve('q-muc'); }
    } else c1.t = 0;
    const head = paying()[0];
    if (m2 > 0 && head && head.path.length === 0) {
      if ((c2.t += dt * m2) >= QS().info('q-thu').gap) { c2.t = 0; c2.bob = 0.35; collect(head); }
    } else c2.t = 0;
  }

  function updateMe(dt) {
    if (home()) { const j = nextJob(); if (j) goPick(j); return; }
    const at = walk(me, dt);
    if (me.state === 'go') {
      if (!trashList().includes(me.cur)) { const j = nextJob(); if (j) goPick(j); else goBack(); }
      else if (at) { me.state = 'pick'; me.t = Q().trash.pick; me.dir = 'down'; }
    } else if (me.state === 'pick') {
      if ((me.t -= dt) <= 0) { pickUp(me.cur); const j = nextJob(); if (j) goPick(j); else goBack(); }
    } else if (me.state === 'back' && at) {
      Object.assign(me, { state: 'home', dir: 'down', x: OWNER.x, y: OWNER.y, frame: 0 });
      const fns = me.after; me.after = [];
      for (const f of fns) f();
    }
  }

  const people = [];      // { look, x, y, path: [[x,y]…], state, t, max, seat, take, dir, frame, walkT, bubble, dish }
  const floats = [];      // { text, x, y, t, money, bad }
  const coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0;

  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const paying = () => people.filter(p => p.state === 'pay').sort((a, b) => a.slot - b.slot);
  const freeSeat = () => { const f = seats().filter(s => !s.who && !s.dirty); return f.length ? pick(f) : null; };

  // ----- Phòng vẽ sẵn theo cấp từng món (đổi cấp thì vẽ lại) -----
  let roomCv = null, roomKey = '';
  const levels = () => Object.fromEntries(DTC.Quan.ups.map(it => [it.id, DTC.Quan.lv(it.id)]));
  function roomFor() {
    const lv = Object.assign(levels(), { lau: DTC.QuanLau ? (DTC.QuanLau.built ? 2 : DTC.QuanLau.building ? 1 : 0) : 0 }), key = JSON.stringify(lv);
    if (key !== roomKey) { roomKey = key; roomCv = A().room(lv); }
    return roomCv;
  }
  const dishColor = p => (p.dish && DTC.Quan.item(p.dish).color) || '#c9a06a';

  // ----- Khách -----
  const SITTER = ['cong-nhan', 'cong-nhan', 'cong-nhan', 'cong-nhan', 'shipper', 'van-phong'];
  const patience = () => Q().waitQueue + DTC.Quan.fx.patience;
  function spawn() {
    const Qd = Q();
    if (queued().length + people.filter(x => x.state === 'in').length >= Qd.queueMax) { DTC.Quan.lost('crowd'); return; }
    const look = DTC.Looks.random(pick(SITTER), rnd);
    if (!DTC.Quan.canServe) {                               // tủ trống / hết cơm nấu: ghé cửa nhìn rồi đi
      DTC.Quan.lost('het');
      people.push({ look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [[DOOR.x, BOT - 8]], state: 'peek', t: 0, max: 1, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0 });
      return;
    }
    const tc = DTC.Quan.tabCheck(rnd);                     // cuối tháng xin ghi sổ (luật mình đặt)
    if (tc.kind === 'no') {                                 // không cho ghi sổ: ghé cửa rồi đi
      DTC.Quan.lost('so');
      people.push({ look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [[DOOR.x, BOT - 8]], state: 'peek', t: 0, max: 1, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: 0, no: true });
      return;
    }
    const p = { look, x: DOOR.x + rr(-6, 6), y: DOOR.y + 10, path: [], state: 'in', t: 0, max: patience(), seat: null, take: rnd() < Qd.takeaway, dir: 'up', frame: 0, walkT: 0, bubble: null, slot: queued().length + people.filter(x => x.state === 'in').length, tab: tc.kind === 'tab' ? { quen: tc.quen } : null, asked: !!tc.asked };
    p.slot = Math.min(p.slot, QUEUE.length - 1);
    const [qx, qy] = QUEUE[p.slot];
    p.path = [[DOOR.x, BOT - 4], [196, 160], [qx, qy]];
    people.push(p);
  }
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.3, money, bad }); }
  // Hàng chờ dồn lên khi người đầu đi
  function reslot(list, spots) {
    list.forEach((p, i) => { p.slot = i; const s = spots[Math.min(i, spots.length - 1)]; p.path = [s]; });
  }

  // Múc cơm cho người đầu hàng (lấy gạo + món + rau trong kho, js/systems/quan.js)
  function serve(who) {
    const head = queued()[0];
    if (!head) return false;
    const r = DTC.Quan.serveOne();
    if (!r.ok) {                                            // hết gạo / hết món / hết cơm nấu: khách bỏ đi
      DTC.Quan.lost('het'); say(head, pick(Q().lines.het)); float(DTC.Quan.cookLeft ? 'Hết món!' : 'Hết cơm nấu!', OWNER.x, OWNER.y - 30, false, true);
      leave(head);
      return true;
    }
    DTC.Sound.play('click');
    if (who && crew[who]) crew[who].bob = 0.35; else ownerT = 0.35;
    head.dish = r.dish;
    const seat = head.take ? null : freeSeat();
    if (!seat && !head.take) say(head, pick(Q().lines.ban));
    else if (r.swap) say(head, pick(Q().lines.doiMon));
    else if (!r.rau && rnd() < 0.6) say(head, pick(Q().lines.khongRau));
    head.tray = true;
    if (seat) {
      head.state = 'toSeat'; seat.who = head; head.seat = seat;
      head.path = [[head.x, HUB[1]], HUB, ...pathHome(seat.x, seat.y).reverse().slice(1), [seat.x, seat.y]];
    } else toPay(head);
    float(DTC.Quan.item(r.dish).dish, head.x, head.y - 34, false, false);
    reslot(queued(), QUEUE);
    return true;
  }
  // Một lần bấm: múc mấy phần (tủ cơm tốt múc nhiều)
  function scoop() { let any = false; for (let i = 0; i < DTC.Quan.fx.scoop; i++) { if (!serve()) break; any = true; } return any; }
  function leave(p) {
    p.state = 'out'; p.path = [[196, 160], [DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    reslot(queued(), QUEUE);
  }
  function toPay(p) {
    const n = paying().length + people.filter(x => x.state === 'toPay' && x !== p).length;
    p.state = 'toPay'; p.slot = Math.min(n, PAY.length - 1);
    const [px, py] = PAY[p.slot];
    if (p.seat) p.path = [...pathHome(p.seat.x, p.seat.y), [150, 96], [206, 96], [px, py]];
    else p.path = [[150, 96], [206, 96], [px, py]];
  }
  // Thu tiền một khách đang đứng quầy (auto: khách tự quét mã)
  function collect(p, late, auto) {
    const price = DTC.Quan.price;
    if (p.tab) {                                            // ghi sổ: không có tiền, hẹn ngày lương
      DTC.Quan.sellTab(price, p.tab.quen);
      DTC.Sound.play('click');
      float('Ghi sổ ' + DTC.util.money(price), p.x, p.y - 44, false, false);
      if (rnd() < 0.6) say(p, pick(Q().lines.soGhi));
      p.state = 'out'; p.path = [[DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
      reslot(paying(), PAY);
      return;
    }
    DTC.Quan.sell(price);
    if (late) { DTC.Quan.lost('late'); say(p, 'Tiền để trên quầy nha!'); float('+' + DTC.util.money(price), 219, 46, true, false); }
    else {
      DTC.Sound.play('coin');
      float('+' + DTC.util.money(price), p.x, p.y - 44, true, false);
      for (let i = 0; i < 4; i++) coins.push({ x: p.x, y: p.y - 34, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
      if (auto) { if (rnd() < 0.3) say(p, 'Quét mã rồi nha!'); }
      else if (rnd() < 0.45) say(p, pick(Q().lines.vui));
    }
    p.state = 'out'; p.path = [[DOOR.x, BOT - 4], [DOOR.x, DOOR.y + 12]];
    if (p.take && rnd() < Q().trash.take * DTC.Quan.fx.litter) drop(218, 166, [3, 3, 4, 1], [-12, 10]);   // mua về vứt bao ni lông ở lối ra
    reslot(paying(), PAY);
  }
  function clean(t, quiet) {
    const d = t.seats.filter(s => s.dirty);
    if (!d.length) return false;
    for (const s of d) { s.dirty = false; s.dirtyT = 0; }
    if (!quiet) { DTC.Sound.play('click'); float('Dọn xong', t.x, t.y - 14, false, false); }
    return true;
  }

  function walk(p, dt) {
    const sp = SPEED * WM() * dt;
    while (p.path.length) {
      const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { p.path.shift(); continue; }
      const k = Math.min(1, sp / d);
      p.x += dx * k; p.y += dy * k;
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      p.walkT += dt;
      p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }

  // Bố trí đổi / mở thêm bàn / tải ván: tính lại chỗ bàn, lối đi (bàn mới đụng bàn đã dời thì tìm chỗ trống)
  let needSync = true;
  function ensure() { if (needSync && DTC.state && DTC.Quan.own) { needSync = false; fixLayout(); } }
  function update(dt) {
    if (!DTC.state || !DTC.Quan.inside) { if (people.length) reset(); return; }
    ensure();
    const Qd = Q(), h = DTC.Clock.hour, fx = DTC.Quan.fx;
    acc += DTC.Quan.rate(h) * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (acc < 0) acc = 0;
    updateMe(dt);
    if (DTC.QuanStaff.ready) { updateCrew(dt); updateDon(dt); }
    if (serveQ > 0 && home()) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = Qd.serveGap / fx.scoop; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    // Chỗ rửa tốt: bàn dơ tự dọn sau fx.autoClean giây
    if (fx.autoClean) for (const s of seats()) if (s.dirty && (s.dirtyT += dt) >= fx.autoClean) { s.dirty = false; s.dirtyT = 0; }
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in' && at) { p.state = 'queue'; p.t = 0; p.dir = 'up'; if (p.tab && rnd() < 0.5) say(p, pick(Qd.lines.so)); else if (p.asked && rnd() < 0.5) say(p, 'Thôi, trả tiền mặt vậy.'); }
      else if (p.state === 'peek' && at) { say(p, pick(p.no ? Qd.lines.soKhong : Qd.lines.het)); p.state = 'out'; p.path = [[DOOR.x, DOOR.y + 12]]; }
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.t += dt;
        if (p.t > p.max) {                                  // chờ lâu quá: bỏ đi
          DTC.Quan.lost('wait'); say(p, pick(Qd.lines.lau)); float('−1 khách', p.x, p.y - 34, false, true);
          leave(p);
        }
      } else if (p.state === 'toSeat' && at) {
        p.state = 'eat'; p.t = rr(Qd.eat[0], Qd.eat[1]); p.dir = p.seat.dir;
        if (DTC.Quan.hotMonth && !DTC.Quan.cool(p.seat.x, p.seat.y)) { p.t *= Qd.layout.hotEat; if (rnd() < 0.4) say(p, pick(Qd.lines.nong)); }   // chỗ nóng: ăn vội, chê
        if (!p.bubble && rnd() < Qd.trash.say && trashList().some(j => Math.hypot(j[0] - p.seat.x, j[1] - p.seat.y) < Qd.trash.near)) say(p, pick(Qd.lines.rac));   // rác dưới chân
      }
      else if (p.state === 'eat') {
        p.t -= dt;
        if (p.t <= 0) {
          if (rnd() < Qd.trash.drop * fx.litter) drop(p.seat.x, p.seat.y, [0, 0, 1, 2, 4], p.seat.dir === 'down' ? [-8, 1] : [-2, 8]);   // xả rác cạnh ghế
          p.seat.dirty = true; p.seat.dirtyT = 0; p.seat.who = null; p.tray = false; toPay(p);
        }
      } else if (p.state === 'toPay' && at) { p.state = 'pay'; p.t = 0; p.max = Qd.waitPay + fx.payWait; p.dir = 'up'; reslot(paying(), PAY); }
      else if (p.state === 'pay') {
        p.t += dt;
        if (fx.autoPay && p.t >= fx.autoPay && paying()[0] === p) collect(p, false, true);   // mã QR: người đầu hàng tự quét
        else if (p.t > p.max) collect(p, true);
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    people.length = 0; floats.length = 0; coins.length = 0; acc = 0; serveQ = 0;
    Object.assign(me, { x: OWNER.x, y: OWNER.y, path: [], state: 'home', jobs: [], cur: null, after: [], dir: 'down', frame: 0 });
    don.on = false; don.prio = null; crew['q-muc'].t = crew['q-thu'].t = 0;
    for (const t of TABLES) for (const s of t.seats) s.who = null;
  }

  // ----- Vẽ -----
  function drawBase(g) {
    if (onLau()) return;
    R(g, -400, -200, W + 800, 600, '#2b2228');
    if (!DTC.state || !DTC.Quan.own) return;
    ensure();
    g.drawImage(roomFor(), 0, 0);
    const lv = levels();
    A().trays(g, lv.tu, id => DTC.Quan.have(id), id => DTC.Quan.item(id).color);
    A().wallAnim(g, lv, DTC.Quan.open());
  }
  function drawMid(g) {
    if (onLau()) return;
    if (!DTC.state || !DTC.Quan.own) return;
    const list = [], lb = DTC.Quan.lv('ban');
    for (const t of active()) {
      list.push({ y: t.y + 9, f: () => drawTable(g, t, lb) });
      for (const s of t.seats) {
        list.push({ y: s.y - 0.5, f: () => A().chair(g, s, lb, 'seat') });
        if (lb === 4 && s.dir === 'up') list.push({ y: s.y + 0.5, f: () => A().chair(g, s, lb, 'back') });
      }
    }
    for (const j of trashList()) list.push({ y: j[1] - 1, f: () => A().trashPiece(g, j[0], j[1], j[2]) });   // rác trên sàn
    for (const p of people) list.push({ y: p.y, f: () => {
      const mood = p.state === 'queue' && p.t > p.max * 0.6 ? 'gian' : p.state === 'pay' && p.t > p.max * 0.6 ? 'binh' : 'vui';
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, mood);
      if (p.tray && p.state !== 'eat') { R(g, p.x - 4, p.y - 14, 8, 4, '#eef1f4'); R(g, p.x - 3, p.y - 14, 3, 2, '#f4f1ea'); R(g, p.x + 1, p.y - 14, 2, 2, dishColor(p)); }   // khay cơm / hộp mang về
    } });
    // Quạt đứng (đang kéo thì vẽ ở chỗ tay kéo, mờ ở chỗ cũ)
    const kind = DTC.Quan.lv('quat') >= 3 ? 'hoi' : 'dung', on = DTC.Quan.open();
    DTC.Quan.activeFans.forEach(([x, y], i) => {
      const dragging = drag && drag.kind === 'fan' && drag.i === i && drag.moved;
      list.push({ y, f: () => { if (dragging) g.globalAlpha = 0.35; A().standFan(g, x, y, kind, undefined, on); g.globalAlpha = 1; } });
      if (dragging) list.push({ y: drag.y, f: () => A().standFan(g, drag.x, drag.y, kind, undefined, on) });
    });
    // Người làm đang ở quán
    if (DTC.QuanStaff.ready) {
      for (const id of ['q-muc', 'q-thu']) {
        if (!onDuty(id)) continue;
        const x = DTC.QuanStaff.get(id), [sx, sy] = spotOf(id), c = crew[id];
        list.push({ y: sy, f: () => DTC.Sprites.draw(g, x.look, sx, sy + (c.bob > 0 ? 1 : 0), 'down', 0, 'vui') });
      }
      if (don.on && DTC.QuanStaff.get('q-don')) { const x = DTC.QuanStaff.get('q-don'); list.push({ y: don.y, f: () => DTC.Sprites.draw(g, x.look, don.x, don.y + (don.state === 'work' ? 1 : 0), don.dir, don.frame, 'vui') }); }
    }
    // Người xin làm quán: đứng đợi ngoài cửa (vỉa hè), cặp trên đầu
    lauSpots().forEach(({ c, x, y }) => list.push({ y, f: () => { DTC.Sprites.draw(g, c.look, x, y, 'up', 0, 'binh'); DTC.QuanLauScene.bedBadge(g, x, y - 38 + Math.round(Math.sin(performance.now() / 250 + x))); } }));
    candSpots().forEach(({ c, x, y }) => list.push({ y, f: () => { DTC.Sprites.draw(g, c.look, x, y, 'up', 0, 'binh'); DTC.HireScene.badge(g, x - 3, y - 38 + Math.round(Math.sin(performance.now() / 250 + x)), !!c.known); } }));
    list.push({ y: me.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, me.x, me.y + ((home() && ownerT > 0) || me.state === 'pick' ? 1 : 0), me.dir, me.frame, queued().length > (home() ? 3 : 0) ? 'binh' : 'vui') });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  }
  // Mặt bàn + khay đang ăn / chén dơ
  function drawTable(g, t, lb) {
    A().tableTop(g, t, lb);
    for (const s of t.seats) {
      const dy = s.dir === 'down' ? 1 : 5, x = s.x - 3;
      if (s.who && s.who.state === 'eat') { R(g, x, t.y + dy - 1, 7, 4, '#eef1f4'); R(g, x + 1, t.y + dy - 1, 3, 2, '#f4f1ea'); R(g, x + 4, t.y + dy - 1, 2, 2, dishColor(s.who)); }
      else if (s.dirty) { R(g, x + 1, t.y + dy, 5, 3, '#dfe3e8'); R(g, x + 2, t.y + dy, 3, 1, '#b8a888'); R(g, x + 5, t.y + dy - 2, 1, 4, '#8a5a3a'); }
    }
  }
  // Cuốn sổ nợ nhỏ 9×10 (khách xin ghi sổ đứng quầy)
  function book(g, x, y) {
    R(g, x, y, 9, 10, '#3a2a22');
    R(g, x + 1, y + 1, 7, 8, '#b5523b'); R(g, x + 1, y + 1, 1, 8, '#7e3426');
    R(g, x + 3, y + 3, 4, 3, '#f4ead2'); R(g, x + 3, y + 4, 4, 1, '#8a7a66');
  }
  function drawTop(g, v) {
    if (onLau()) return;
    if (!DTC.state || !DTC.Quan.own) return;
    const placed = [], zz = performance.now() / 1000, coin = DTC.ShopScene.coinBubble;
    for (const p of people) {
      if (p.state === 'queue' || p.state === 'pay') {
        const k = Math.max(0, 1 - p.t / p.max), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        if (p.state === 'pay' && p.tab) book(g, Math.round(p.x) - 4, Math.round(p.y) - 41 + Math.round(Math.sin(zz * 4 + p.x)));   // xin ghi sổ: cuốn sổ thay đồng xu
        else if (p.state === 'pay') g.drawImage(coin, Math.round(p.x) - (coin.width >> 1), Math.round(p.y) - 30 - coin.height + Math.round(Math.sin(zz * 4 + p.x)));
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.25 ? '#ffd166' : '#e5534b');
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - (p.state === 'pay' ? 50 : 30), v, placed);
    }
    // Bàn dơ: dấu "dọn" nhấp nháy (có chỗ rửa tốt thì vòng tròn đếm ngược tự dọn)
    const ac = DTC.Quan.fx.autoClean;
    for (const t of active()) {
      const d = t.seats.filter(s => s.dirty);
      if (!d.length) continue;
      const y = t.y - 16 + Math.round(Math.sin(zz * 5 + t.i));
      R(g, t.x - 7, y, 14, 8, '#3a2a22'); R(g, t.x - 6, y + 1, 12, 6, '#fff4c2');
      if (ac) R(g, t.x - 6, y + 6, Math.round(12 * Math.min(1, Math.max(...d.map(s => s.dirtyT)) / ac)), 1, '#7fd08f');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', t.x, y + 6);
    }
    // Rác mình sắp đi nhặt: mũi tên vàng nhấp nhô
    for (const j of me.jobs) { const y = j[1] - 9 + Math.round(Math.sin(zz * 6 + j[0]) * 1.5); R(g, j[0] - 2, y, 5, 1, '#ffd166'); R(g, j[0] - 1, y + 1, 3, 1, '#ffd166'); R(g, j[0], y + 2, 1, 1, '#ffd166'); }
    const cs = DTC.ShopScene.coinSmall;
    for (const k of coins) { g.globalAlpha = Math.min(1, k.t * 3); g.drawImage(cs, Math.round(k.x) - 2, Math.round(k.y) - 2); }
    g.globalAlpha = 1; g.textAlign = 'center';
    for (const f of floats) {
      g.globalAlpha = Math.min(1, f.t * 1.5);
      g.font = f.money ? '900 8px "Nunito", sans-serif' : '800 6px "Nunito", sans-serif';
      g.lineJoin = 'round'; g.lineWidth = f.money ? 2 : 1.5; g.strokeStyle = '#3a2a22';
      g.strokeText(f.text, Math.round(f.x), Math.round(f.y));
      g.fillStyle = f.money ? '#ffd166' : f.bad ? '#e5534b' : '#7fd08f';
      g.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    g.globalAlpha = 1;
    // Ngoài giờ mở cửa: bảng ĐÓNG CỬA giữa quán
    if (!DTC.Quan.open()) {
      const o = DTC.Quan.hours, x = W / 2, y = 140, hh = n => Math.floor(n) + 'h' + (n % 1 ? '30' : '');
      R(g, x - 40, y - 12, 80, 22, '#3a2a22'); R(g, x - 39, y - 11, 78, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('ĐÓNG CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Mở ' + hh(o[0]) + ' – ' + hh(o[1]), x, y + 6);
    }
  }

  // ----- Bố trí: kéo bàn (cả ghế) và quạt trần -----
  let arrange = false, drag = null;
  function hitArrange(x, y) {
    const i = DTC.Quan.activeFans.findIndex(([fx, fy]) => Math.abs(fx - x) <= 7 && y >= fy - 28 && y <= fy + 3);
    if (i >= 0) return { kind: 'fan', i };
    const t = active().find(t => Math.abs(t.x - x) <= 16 && y >= t.y - 12 && y <= t.y + 20);
    return t ? { kind: 'table', i: t.i } : null;
  }
  function outline(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }
  function overlay(g) {
    if (onLau()) return;
    if (!DTC.state || !DTC.Quan.own || !arrange) return;
    const L = Q().layout, Qn = DTC.Quan, [fx, fy, fw, fh] = L.foot;
    // Khu đặt bàn, khu chừa
    g.fillStyle = 'rgba(255, 255, 255, 0.08)'; for (const z of L.zones) g.fillRect(z[0], z[1], z[2], z[3]);
    g.fillStyle = 'rgba(240, 80, 70, 0.12)'; for (const r of L.reserve) g.fillRect(r[0], r[1], r[2], r[3]);
    // Tầm mát của quạt (vòng xanh quanh chân quạt)
    const fans = drag && drag.kind === 'fan' && drag.moved ? Qn.activeFans.map((f, i) => (i === drag.i ? [drag.x, drag.y] : f)) : Qn.activeFans;
    const cold = Qn.fx.cold, R0 = Qn.fanR;
    g.strokeStyle = 'rgba(120, 200, 255, 0.55)'; g.lineWidth = 1;
    if (!cold) for (const [x, y] of fans) { g.fillStyle = 'rgba(120, 200, 255, 0.10)'; g.beginPath(); g.ellipse(x, y, R0, R0, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    // Bàn: khung vàng; ghế mát chấm xanh, nóng chấm đỏ (máy lạnh thì mát hết)
    const coolAt = (x, y) => Qn.cool(x, y, fans);
    for (const t of active()) {
      const dragging = drag && drag.kind === 'table' && drag.i === t.i && drag.moved;
      outline(g, t.x + fx, t.y + fy, fw, fh, dragging ? 'rgba(255, 244, 168, 0.25)' : 'rgba(255, 244, 168, 0.7)');
      if (!dragging) for (const st of t.seats) { const c = coolAt(st.x, st.y); R(g, st.x - 1, st.y + 2, 3, 2, c ? '#7fd0ff' : '#e5534b'); }
    }
    Qn.activeFans.forEach(([x, y], i) => { if (!(drag && drag.kind === 'fan' && drag.i === i && drag.moved)) outline(g, x - 7, y - 28, 15, 31, 'rgba(140, 220, 255, 0.8)'); });
    // Bàn đang kéo: bóng + ô xanh / đỏ
    if (drag && drag.moved && drag.kind === 'table') {
      const lb = Qn.lv('ban'), t = { x: drag.x, y: drag.y, i: drag.i }, ss = Qn.seatsOf(drag.x, drag.y);
      g.globalAlpha = 0.8;
      for (const st of ss) A().chair(g, st, lb, 'seat');
      A().tableTop(g, t, lb);
      for (const st of ss) A().chair(g, st, lb, 'back');
      g.globalAlpha = 1;
      g.fillStyle = drag.why ? 'rgba(240, 80, 70, 0.35)' : 'rgba(110, 220, 130, 0.3)';
      g.fillRect(drag.x + fx, drag.y + fy, fw, fh);
      for (const st of ss) { const c = coolAt(st.x, st.y); R(g, st.x - 1, st.y + 2, 3, 2, c ? '#7fd0ff' : '#e5534b'); }
    }
    if (drag && drag.moved && drag.kind === 'fan') { const r = fanRect([drag.x, drag.y]); g.fillStyle = drag.why ? 'rgba(240, 80, 70, 0.4)' : 'rgba(110, 220, 130, 0.35)'; g.fillRect(r[0], r[1], r[2], r[3]); }
    // Chữ gợi ý trên cùng
    const c = Qn.seatCool;
    const msg = cold ? 'Máy lạnh: ghế nào cũng mát' : !fans.length ? 'Chưa có quạt: tháng 4–7 ghế nào cũng nóng' : 'Ghế mát ' + c.cool + '/' + c.n + ' (chấm xanh) · tháng 4–7 ghế nóng khách chê';
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
    g.strokeText(msg, W / 2, 190); g.fillStyle = '#fff4d8'; g.fillText(msg, W / 2, 190);
  }
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const on = () => DTC.Render.where === PLACE && arrange && !DTC.UI.modalOpen && DTC.state && DTC.Quan.own;
    canvas.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0) return;
      const w = world(e), h = hitArrange(w.x, w.y);
      if (!h) return;
      if (h.kind === 'table' && TABLES[h.i].seats.some(st => st.who)) { DTC.UI.toast('Bàn đang có khách ngồi, chờ khách ăn xong rồi dời.', 2500); e.stopImmediatePropagation(); e.preventDefault(); return; }
      const [ox, oy] = h.kind === 'fan' ? DTC.Quan.fans[h.i] : [TABLES[h.i].x, TABLES[h.i].y];
      drag = Object.assign(h, { gx: w.x - ox, gy: w.y - oy, sx: e.clientX, sy: e.clientY, moved: false, x: ox, y: oy, why: '' });
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e), x = Math.round((w.x - drag.gx) / 2) * 2, y = Math.round((w.y - drag.gy) / 2) * 2;
      if (x === drag.x && y === drag.y) return;
      drag.x = x; drag.y = y;
      drag.why = drag.kind === 'fan' ? fanOk(drag.i, x, y) : tableOk(drag.i, x, y);
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag; drag = null;
      if (!d.moved) return;
      const [ox, oy] = d.kind === 'fan' ? DTC.Quan.fans[d.i] : [TABLES[d.i].x, TABLES[d.i].y];
      if (d.x === ox && d.y === oy) return;
      if (d.why) { DTC.UI.toast(WHY[d.why] || 'Chỗ đó đặt không được.', 2500); return; }
      DTC.Quan.setLayout(d.kind, d.i, d.x, d.y);
      DTC.Sound.play('buy');
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(on) {
    on = !!on && !!DTC.state && DTC.Quan.own;
    if (arrange === on) return;
    arrange = on; drag = null;
    DTC.emit('quan:arrange', { on });
  }

  DTC.module('QuanScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('quan-phong', 10, drawBase, PLACE);
      DTC.Render.layer('quan-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('quan-bo-tri', 49, overlay, PLACE);
      DTC.Render.layer('quan-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { reset(); setArrange(false); } });
      DTC.on('quan:layout', () => { needSync = true; });
      DTC.on('quan:upgrade', ({ id }) => { if (id === 'soban' || id === 'quat') needSync = true; });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { needSync = true; setArrange(false); });
      pointer(document.getElementById('game'));
    },
    get arrange() { return arrange; },
    // Đặt bàn / quạt i ở (x, y) được không: '' được, không thì lý do ('zone' | 'reserve' | 'overlap' | 'stuck')
    canPlace(kind, i, x, y) { ensure(); return kind === 'fan' ? fanOk(i, x, y) : tableOk(i, x, y); },
    set arrange(on) { setArrange(on); },
    update,
    // Bấm trong quán: khách ở quầy → thu tiền · khách hàng chờ / tủ cơm → múc · bàn dơ → dọn ·
    // không có việc gì thì bấm một món (bàn, bếp, tủ, quầy…) mở bảng Nâng cấp món đó (js/ui/quan-panel.js)
    tap(x, y) {
      if (!DTC.Quan.inside) return false;
      if (onLau()) return false;
      if (arrange) return true;                       // đang bố trí: bấm không múc / thu / dọn
      ensure();
      if (DTC.QuanLau && DTC.QuanLau.built && x >= 348 && x <= 384 && y >= 4 && y <= 42) { DTC.Sound.play('click'); DTC.QuanLauScene.setOn(true); return true; }   // cửa cầu thang lên lầu
      const la = lauSpots().find(o => Math.abs(o.x - x) <= 7 && y >= o.y - 30 && y <= o.y + 1);
      if (la) { DTC.Sound.play('click'); DTC.QuanPanel.open('lau', la.c.id); return true; }
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 46 && y <= p.y + 2;
      const cd = candSpots().find(o => Math.abs(o.x - x) <= 7 && y >= o.y - 30 && y <= o.y + 1);
      if (cd) { DTC.Sound.play('click'); DTC.HireCard.open(cd.c.pid, cd.c.role); return true; }
      const pay = paying().find(hit);
      if (pay) { atHome(() => { if (pay.state === 'pay') collect(pay); }); return true; }
      const lv = levels(), inR = r => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
      if (queued().length && (queued().some(hit) || inR(A().rect('tu', lv)))) { if (atHome(() => scoop())) return true; }
      const tr = trashList().find(j => Math.abs(j[0] - x) <= 6 && Math.abs(j[1] - 1 - y) <= 6);
      if (tr) { addJob(tr); DTC.Sound.play('click'); return true; }
      const t = active().find(t => Math.abs(t.x - x) <= 15 && y >= t.y - 20 && y <= t.y + 22);
      if (t && clean(t)) return true;
      if (t) { DTC.emit('quan:itemTap', { id: 'ban' }); return true; }
      for (const id of ['quay', 'tu', 'noi', 'bep', 'kho', 'tra', 'rua', 'bang', 'quat', 'trangtri', 'thungrac']) if (inR(A().rect(id, lv))) { DTC.emit('quan:itemTap', { id }); return true; }
      return false;
    },
    // Nút trong khung góc trái dưới (js/ui/quan-panel.js)
    get counts() { return { muc: onDuty('q-muc'), thu: onDuty('q-thu'), queue: queued().length, pay: paying().length, dirty: active().filter(t => t.seats.some(s => s.dirty)).length, trash: DTC.state ? trashList().length : 0, out: !home(), don: donHere() }; },
    serveAll() { atHome(() => { serveQ = queued().length; serveT = 0; }); },
    collectAll() { let n = paying().length; atHome(() => { for (const p of paying()) collect(p); }); return n; },
    // Nhặt hết rác: mình đi một vòng, gần trước xa sau
    pickAll() { if (donHere()) return trashList().length; for (const j of trashList()) addJob(j); return me.jobs.length; },
    get donHere() { return donHere(); },
    get ownerOut() { return !home(); },
    // Thử nhanh: xả n miếng rác quanh các ghế
    litter(n) { ensure(); const S2 = seats(); let k = 0; for (let i = 0; i < n * 4 && k < n; i++) { const st = pick(S2); if (drop(st.x, st.y, [0, 1, 2, 3, 4], st.dir === 'down' ? [-8, 1] : [-2, 8])) k++; } return k; },
    cleanAll() { let n = 0; for (const t of active()) if (clean(t)) n++; return n; },
    // Thử nhanh: trạng thái từng khách, người dọn
    get debug() { const h = queued()[0]; return { people: people.map(p => p.state + (p.path.length ? '*' : '')), don: don.state, me: me.state, head: h && [Math.round(h.x), Math.round(h.y), h.slot, JSON.stringify(h.path)], c1: crew['q-muc'].t.toFixed(2), duty: onDuty('q-muc'), eff: effOf('q-muc') }; },
    // Thử nhanh: khách đông ngay
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
  });
})();
