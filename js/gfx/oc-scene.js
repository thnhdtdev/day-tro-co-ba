// Cảnh quán ốc vỉa hè trước Trọ Xanh (KICH-BAN-QUAN-OC.md mục 3), nhìn từ trên xuống như ba quán kia. Place 'oc' (js/gfx/render.js).
//   Mặt tiền Trọ Xanh trên cùng, xe đẩy inox chú Hai góc trái, bàn nhựa thấp trên vỉa hè gạch tàu, lòng hẻm dưới có xe máy chạy ngang.
//   Khách (cách B: giây thật, không lưu): đi bộ từ hẻm lên vỉa hè → tìm bàn sạch còn trống (không có thì đứng chờ bên lề, lâu thì về)
//   → ngồi gọi món → chú Hai nấu (dĩa xong để trên kệ xe đẩy) → mình bưng ra (bấm kệ / nút Bưng ốc) → ăn, vỏ rơi xuống đất, có khi gọi thêm
//   → giơ tay tính tiền (bấm bàn / nút Tính tiền) → về, bàn còn vỏ ốc + dĩa (bấm bàn / nút Dọn bàn). Vỏ dưới đất: nút Quét vỏ.
//   Mình là người đi lại thật (hàng việc: bấm nhiều thì làm lần lượt). Chú Hai nấu; dĩa / bàn / tính tiền chờ quá lâu thì chú bỏ bếp đi làm giùm (tiếng quán tụt).
//   Cho chú thuê chỗ: chú làm hết, mình chỉ đứng xem.
//   Tiếng quán (Oc.repShift): món ra nhanh lên, chờ lâu / dơ / chú phải làm giùm / khách về vì hết bàn xuống.
//   Bước 1B: số bàn theo Bàn ghế (Oc.tableCount, thêm bàn giữ nguyên khách đang ngồi), món theo cấp (Oc.pickItem), bia lúc tính tiền (Oc.drinks),
//   bếp nhanh theo Bếp (fx.cook / batch), gọi thêm (fx.more), ngồi lâu (fx.sit), khen (fx.fast), mưa (Weather.raining). Lúc rảnh bấm đồ trong quán → 'oc:itemTap' { id }.
//   Bước 3: người làm (js/systems/oc-staff.js) đi lại thật: chạy bàn tự bưng / tính tiền, dọn rửa tự dọn bàn / quét vỏ (mình vẫn làm được, ai tới trước làm),
//   đứng lò nướng món nướng (chú khỏi nướng chậm), phụ bếp đứng chảo thứ hai; chú Hai nghỉ thì phụ bếp đứng chỗ chú. Mỗi bếp nhận một mẻ (stoves) rồi nấu.
//   Chú Hai mệt (Oc.chuCookMul) nấu chậm, than. Người xin việc (Hire.ocCands) đứng đợi cuối vỉa hè bên phải, bấm vào là phỏng vấn.
//   Bước 4: lấn hẻm (Oc.roadTables) kê thêm bàn dưới lòng hẻm (row 2: phục vụ từ mép vỉa hè LANE2), có nón cam + đèn câu, xe máy dồn xuống sát mép dưới,
//   chạy chậm, có chiếc bóp kèn than (tiếng quán tụt chút). Ghi sổ (Oc.tabAsk) lúc tính tiền: không có tiền bay, nổi "Ghi sổ". Karaoke: khách hát, nốt nhạc bay.
// Lớp vẽ (place 'oc'): 10 vỉa hè vẽ sẵn · 20 bàn, ghế, người, xe máy (xếp theo y) · 40 phủ tối · 45 dây đèn · 47 mưa · 50 bong bóng, tiền bay, bảng
// Bước 5 (tình huống): mất điện thắp nến (mỗi bàn một cây nến, dây đèn tắt), đêm bóng đá có TV cô Tư + khách la, xe ốc dạo đầu hẻm có anh bán rao,
//   loa kẹo kéo khi karaoke mà chưa có Loa cấp 3, bé vé số ngồi làm bài sát tường (nuôi cơm), chú Hai về quê thì không vẽ chú (Oc.chuOff).
(function () {
  const PLACE = 'oc';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Q = () => DTC.Oc.data;
  const A = () => DTC.OcArt;
  const O = () => DTC.Oc;
  const SPEED = 56, ME_SPEED = 68;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => DTC.Clock.hps;
  const LANE = 112, ENTRY = [100, 176, 252, 328, 380], ROAD = 186, LANE2 = 159;
  const roadY = () => (O().lanOn ? Q().lan.roadY : ROAD);        // lấn hẻm: người đi bộ, xe máy dồn xuống mép dưới
  const entries = () => (O().lanOn ? Q().lan.entry : ENTRY);
  const READY = [82, 98];                         // đứng lấy dĩa ở kệ xe đẩy
  const HOME = [82, 104];                         // mình đứng chờ cạnh xe đẩy
  const CHU = [40, 60];                           // chú Hai đứng sau xe đẩy

  // ----- Bàn, ghế -----
  let tables = [];
  const LV = () => { const p = DTC.state.oc; return (p && p.up) || {}; };
  // Bàn theo cấp Bàn ghế + ô bố trí (Oc.slotOf): thêm bàn mới, bàn cũ giữ khách đang ngồi; bàn đang có khách chưa dời (dời khi trống)
  let layoutKey = '';
  function placeAt(t, sl) {
    t.x = sl.x; t.y = sl.y; t.slot = sl.id; t.row = sl.y < LANE ? 0 : sl.y > LANE2 ? 2 : 1;
    t.seats = Q().seats.map(([dx, dy, dir], i) => ({ i, x: sl.x + dx, y: sl.y + dy, dir, who: null }));
  }
  //   Bước 4: bàn dưới lòng hẻm (Oc.roadTables, row 2) thêm sau; tắt lấn hẻm thì bàn đang có khách ở lại tới khi khách về (gone)
  function ensure() {
    const C = O(), n = C.tableCount, ids = Q().tables.slice(0, n).map(t => t.id), road = C.roadTables;
    const key = n + '|' + ids.map(id => C.slotOf(id)).join(',') + '|' + road.map(r => r.id).join(',');
    if (key === layoutKey) return;
    layoutKey = key;
    const next = [];
    for (const id of ids) {
      const sl = C.slot(C.slotOf(id));
      let t = tables.find(x => x.id === id);
      if (!t) { t = { id, grp: null, dirty: 0, plates: [] }; placeAt(t, sl); }
      else if (t.slot !== sl.id) { if (t.grp) layoutKey = ''; else placeAt(t, sl); }
      t.gone = false; next.push(t);
    }
    for (const r of road) {
      let t = tables.find(x => x.id === r.id);
      if (!t) { t = { id: r.id, grp: null, dirty: 0, plates: [], road: true }; placeAt(t, r); }
      t.gone = false; next.push(t);
    }
    for (const t of tables) if (!next.includes(t) && t.grp) { t.gone = true; next.push(t); layoutKey = ''; }
    tables = next;
  }
  const freeTable = n => tables.filter(t => !t.grp && !t.dirty && !t.gone && t.seats.length >= n);
  // Chỗ đứng phục vụ bàn: hàng trên / dưới đứng trên lối đi giữa · bàn dưới lòng hẻm đứng mép vỉa hè (khe giữa hai bàn hàng dưới)
  const stand = t => (t.row === 0 ? [t.x - 6, LANE - 6] : t.row === 2 ? [t.x + 8, LANE2] : [t.x + 6, LANE + 6]);
  // Đường tới ghế: ra lối giữa (bàn dưới hẻm: mép vỉa hè), ghế phía xa thì vòng hông bàn
  function route(t, s) {
    const ln = t.row === 2 ? LANE2 : LANE;
    const far = t.row === 0 ? s.y < t.y - 4 : s.y > t.y + 8, side = t.x + (s.x < t.x ? -22 : 22);
    return far ? [[side, ln], [side, s.y], [s.x, s.y]] : [[s.x, ln], [s.x, s.y]];
  }

  // ----- Người -----
  const groups = [];      // { kind, n, people, t (bàn), state, items (đã gọi), served, want (chờ nấu / chờ bưng), foodT, firstT, eatT, eat, billT, slowSaid, more, tenant }
  const floats = [], coins = [], motos = [], done = [], books = [], notes = [];   // books: cuốn sổ đỏ nổi lên lúc ghi sổ   // done: dòng thời gian các nhóm đã về (thử nhanh)
  let ground = [];        // vỏ dưới đất [x, y, kiểu]
  let acc = 0, motoT = 3, chuSayT = 6, karaT = 3;
  function person(look, x, y) { return { look, x, y, path: [], dir: 'up', frame: 0, walkT: 0, bubble: null, seat: null, sat: false }; }
  // Thau ốc đầy vơi: theo ốc còn / mức nhập (cho thuê: luôn đầy)
  const basinFill = () => !O().usesStock ? 1 : Math.min(1, O().seaLeft / Math.max(1, O().buyTarget()));
  function say(p, text, t = 2.4) { if (p) p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.4, money, bad }); }
  function walk(p, dt, sp = SPEED) {
    const v = sp * WM() * dt;
    while (p.path.length) {
      const [tx, ty] = p.path[0], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { p.path.shift(); continue; }
      const k = Math.min(1, v / d);
      p.x += dx * k; p.y += dy * k;
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      p.walkT += dt; p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }
  // Người thuê hai dãy trong hẻm (hẻm 47 + Trọ Xanh) ra ăn
  function tenantLook() {
    const L = [];
    for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) {
      const list = id === DTC.Props.cur ? DTC.Tenants.list() : Object.values(DTC.Props.of(id).tenants || {});
      for (const t of list) if (!t.evicted && !groups.some(g => g.state !== 'out' && (g.tenants || []).some(r => r.id === t.id && r.prop === id))) L.push({ t, prop: id });
    }
    return L.length ? pick(L) : null;
  }
  const isTenantSolo = g => g.tenants && g.tenants.length === 1 && g.n === 1 && !g.t;
  function spawn() {
    ensure();
    const C = O(), N = Q().ngoi, tn = rnd() < N.p * C.seasonMul('tenant') * C.tenantComeMul ? tenantLook() : null;   // hè: người thuê ít ra ăn · ghi sổ được: ra nhiều hơn
    const kind = tn ? 'mot' : C.pickKind(), K = Q().kinds[kind], n = tn ? 1 : C.size(kind), ex = pick(entries()), from = ex < 160 ? -14 : A().W + 14;
    const g = { kind, n, people: [], t: null, state: 'in', items: [], got: [], served: 0, want: 0, foodT: 0, firstT: 0, eatT: 0, eat: 0, billT: 0, slowSaid: false, more: false, tenant: null, waitT: 0, age: 0, tl: { kind, n } };
    for (let i = 0; i < n; i++) {
      const p = person(DTC.Looks.random(pick(K.looks), rnd), from + (from < 0 ? -i * 9 : i * 9), roadY() + rr(-3, 4));
      p.path = [[ex + (i - n / 2) * 7, 158], [ex + (i - n / 2) * 7, 150 - (i % 2) * 3]];
      g.people.push(p);
    }
    if (tn) { g.tenant = tn.t.id; g.tenants = [{ prop: tn.prop, id: tn.t.id }]; g.call = tn.t.call; g.people[0].look = JSON.parse(JSON.stringify(tn.t.look)); g.people[0].call = tn.t.call; }
    groups.push(g);
    // Vỏ dưới đất nhiều quá: có khi chê dơ
    if (ground.length >= Q().dirtyAt && rnd() < 0.4) { say(g.people[0], pick(Q().lines.do)); C.repShift(Q().rep.dirty); C.note('dirty'); }
  }
  function seatGroup(g, t = freeTable(g.n)[0]) {
    if (!t || t.grp || t.dirty) return false;
    g.t = t; t.grp = g; g.state = 'toSeat';
    g.people.forEach((p, i) => {
      const s = t.seats[i % t.seats.length];
      s.who = p; p.seat = s;
      p.path = [[p.x, t.row === 2 ? LANE2 : LANE], ...route(t, s)];
    });
    if (g.tenant && rnd() < 0.5) say(g.people[0], pick(Q().lines.nguoiThue));
    else if (rnd() < 0.4) say(g.people[0], pick(Q().lines.vao));
    return true;
  }
  function leave(g, line) {
    if (g.t) {
      const t = g.t;
      for (const s of t.seats) if (s.who && g.people.includes(s.who)) s.who = null;
      if (g.got.length) { t.dirty = Math.min(6, 1 + g.got.length); t.plates = t.plates.map(x => Object.assign(x, { k: 1 })); }
      t.grp = null;
    }
    g.state = 'out'; g.tl.out = g.age; done.push(g.tl); if (done.length > 40) done.shift();
    for (const p of g.people) {
      p.sat = false;
      const ex = pick(entries()), back = p.seat && g.t ? route(g.t, p.seat).slice(0, -1).reverse() : [], ry = roadY();
      const down = g.t && g.t.row === 2;
      p.seat = null;
      p.path = [...back, ...(down ? [[ex, LANE2]] : [[ex, LANE], [ex, 152]]), [ex, ry], [rnd() < 0.5 ? -16 : A().W + 16, ry + rr(-3, 3)]];
    }
    if (line) say(g.people[0], line);
  }
  // ----- Người thuê ngồi chung (Bước 1C, KICH-BAN-QUAN-OC.md mục 4) -----
  let sel = null;                                   // người thuê đang được chọn để xếp chỗ (nhóm một người)
  let arrange = false, drag = null;                 // Bố trí: kéo bàn qua ô khác
  const waiting = g => isTenantSolo(g) && (g.state === 'pick' || g.state === 'wait');
  // Bàn người thuê nhận thêm người: cả bàn là người thuê, còn ghế, chưa tính tiền
  const hostOk = t => !!(t.grp && t.grp.tenants && t.grp.tenants.length === t.grp.n && t.grp.state !== 'bill' && t.grp.state !== 'out' && t.seats.some(x => !x.who));
  const tableFor = (g, t) => (!t.grp && !t.dirty) || hostOk(t);
  // Nhóm g (một người thuê) với bàn t: 'than' có người thân · 'ghet' có người ghét · 'binh'
  function relTo(g, t) {
    if (!t.grp || !t.grp.tenants) return null;
    const me = g.tenants[0], ks = t.grp.tenants.map(r => O().relKind(O().rel(me, r)));
    return ks.includes('ghet') ? 'ghet' : ks.includes('than') ? 'than' : 'binh';
  }
  function join(g, host) {
    const t = host.t, s = t && t.seats.find(x => !x.who);
    if (!s) return false;
    const p = g.people[0], before = host.tenants.slice(), me = g.tenants[0];
    s.who = p; p.seat = s; p.sat = false; p.path = [[p.x, t.row === 2 ? LANE2 : LANE], ...route(t, s)];
    host.people.push(p); host.n++; host.tenants.push(me); host.tl.n = host.n;
    groups.splice(groups.indexOf(g), 1);
    if (sel === g) sel = null;
    if (host.state !== 'toSeat') {
      guOrder(host, me, O().dishes('mot', 1, rnd));
      host.drinks = (host.drinks || 0) + O().drinks(1, rnd);
      if (host.state === 'eat') host.eat += 3;
    }
    const res = before.map(r => O().sitWith(me, r));
    showSit(host, p, res);
    return true;
  }
  const SIT_ORDER = ['cai', 'hoa', 'than', 'quen', 'lanh'];
  function showSit(host, p, res) {
    const r = res.slice().sort((a, b) => SIT_ORDER.indexOf(a.kind) - SIT_ORDER.indexOf(b.kind))[0];
    if (!r) return;
    const L = Q().lines, N = Q().ngoi, t = host.t;
    const line = { than: L.ngoiThan, quen: L.ngoiQuen, lanh: L.ngoiLanh, hoa: L.lamHoa, cai: L.caiNhau }[r.kind];
    say(host.people.find(q => q !== p) || p, pick(line), 3);
    const txt = { than: '♥ Thân thêm', quen: 'Quen nhau', lanh: 'Ngồi im re', hoa: '♥ Làm hoà!', cai: 'Cãi nhau!' }[r.kind];
    float(txt + (r.d ? ' ' + (r.d > 0 ? '+' : '−') + Math.abs(r.d) : ''), t.x, t.y - 36, false, r.kind === 'cai' || r.kind === 'lanh');
    if (r.kind === 'cai') {
      O().repShift(N.fightRep); O().note('fight');
      for (const g2 of groups) if (g2 !== host && g2.t && g2.state !== 'out' && Math.hypot(g2.t.x - t.x, g2.t.y - t.y) < N.fightR && rnd() < 0.6) say(g2.people[0], pick(L.bucCai));
    } else if (r.kind === 'hoa') O().note('hoa');
  }
  // Không ai xếp: bàn có người thân trước, không có thì bàn trống
  function autoSeat(g) {
    const me = g.tenants[0];
    const t = tables.find(x => hostOk(x) && x.grp.tenants.some(r => O().relKind(O().rel(me, r)) === 'than'));
    if (t) return join(g, t.grp);
    return seatGroup(g);
  }
  // Ngồi xuống ô có tác dụng: gần bếp · sát hẻm · dưới đèn (data/oc.js place)
  function placeFx(g) {
    const t = g.t, tags = O().slotTags(t.slot), P = Q().place, L = Q().lines;
    g.sitMul = 1; g.slowBonus = 0; g.moreBonus = 0;
    let line = null;
    if (tags.includes('bep')) {
      g.slowBonus = P.bep.slow;
      if (O().smoke && rnd() < P.bep.smokeP) { g.sitMul *= P.bep.smokeSit; O().repShift(P.bep.smokeRep); O().note('smoke'); line = L.khoi; }
    }
    if (tags.includes('duong')) {
      if (O().hotMonth) { g.sitMul *= P.duong.hotSit; g.moreBonus = P.duong.hotMore; }
      if (O().lv('bat') < P.duong.dustBat && rnd() < P.duong.dustP) { O().repShift(P.duong.dustRep); O().note('dust'); line = L.bui; }
    }
    if (tags.includes('den') && rnd() < (O().lv('den') >= 2 ? P.den.photoP2 : P.den.photoP)) {
      O().repShift(P.den.photoRep); O().note('photo'); line = L.chup;
      float('Chụp hình khoe', t.x, t.y - 34, false, false);
    }
    // Đêm mưa: bàn không che kịp (1 − Bạt che) thì ăn vội về sớm
    if (O().raining && rnd() >= O().fx.rain) { g.sitMul *= Q().rain.wetSit; O().note('wet'); line = L.muaUot; }
    if (line && !g.people.some(p => p.bubble)) say(pick(g.people), pick(line));
  }

  // Gọi món: thêm vào hàng nấu của chú Hai
  const cookQ = [];       // { g, it }
  const ready = [];       // { g, it, t (giây đã chờ bưng) }
  //   force: món gọi trước (người thuê gặp món mê). Hết món (hết ốc) thì gọi ít hơn; trả số dĩa gọi được
  function order(g, m, force) {
    let k = 0;
    for (let i = 0; i < m; i++) {
      let it = i === 0 && force && O().available(force) ? force : null;
      if (it) O().take(it); else it = O().pickItem(g.kind, rnd, g.n, g.items, true);
      if (!it) break;
      g.items.push(it); g.want++; k++; cookQ.push({ g, it });
    }
    return k;
  }
  // Người thuê ngồi xuống thấy món mê trên thực đơn: gọi món đó, khen (vui +1 một lần mỗi tháng)
  function guOrder(g, r, m) {
    const gu = O().guDish(r);
    if (!gu) return order(g, m);
    const k = order(g, m, gu);
    if (O().guHit(r)) {
      const p = g.people.find(q => q.call === O().tenantOf(r).call) || g.people[0];
      say(p, pick(Q().lines.gu).replace('{mon}', O().item(gu).name.toLowerCase()), 3);
      if (g.t) float('♥ Món ruột', g.t.x, g.t.y - 40, false, false);
      O().note('gu');
    }
    return k;
  }
  // Hết ốc: nhóm vừa ngồi bỏ về
  function hetOc(g) {
    O().note('het');
    O().repShift(Q().rep.lost / 2);
    if (g.t) float('Hết ốc', g.t.x, g.t.y - 32, false, true);
    leave(g, pick(Q().lines.hetOc));
  }
  // Bưng dĩa ra bàn (mình hoặc chú Hai)
  function drop(r, who) {
    const g = r.g;
    if (g.state === 'out' || !g.t) return;
    g.want = Math.max(0, g.want - 1); g.served++; g.got.push(r.it);
    const t = g.t;
    t.plates.push({ it: O().item(r.it), k: 0, i: t.plates.length, t0: g.state === 'eat' ? g.eatT : 0 });
    if (g.state === 'order') {                       // có dĩa đầu là ăn liền, dĩa sau ra tiếp
      g.state = 'eat'; g.eatT = 0; g.eat = rr(...Q().kinds[g.kind].sit) * O().fx.sit * (g.items.includes('lau') ? 1.3 : 1) * (g.sitMul || 1); g.tl.food = g.age;
      if (g.firstT < 4) { O().repShift(Q().rep.fast + O().fx.fast); if (rnd() < 0.35 + O().fx.fast * 0.4) say(pick(g.people), pick(Q().lines.ngon)); }
    } else if (g.state === 'eat' && g.eatT > g.eat * 0.6) g.eat += 2;   // gọi thêm ra trễ: ngồi thêm chút
    if (who === 'chu') { O().note('help'); O().repShift(Q().rep.help); }
  }
  // Tính tiền một bàn
  function pay(g, who) {
    if (!g || g.state !== 'bill') return false;
    if (!g.got.length) { leave(g); return true; }
    const tab = who === 'close' ? null : O().tabAsk(g.tenants, rnd);          // Bước 4: xin ghi sổ
    const rev = O().bill(g.got, g.n, false, g.drinks || 0, tab);
    if (tab) {
      float('Ghi sổ ' + DTC.util.moneyShort(rev), g.t.x, g.t.y - 30, false, false);
      say(g.people[0], pick(Q().lines.ghiSo), 2.6);
      books.push({ x: g.t.x, y: g.t.y - 24, t: 1.1 });
      DTC.Sound.play('click');
      leave(g);
      return true;
    }
    if (O().hun) {
      float('+' + DTC.util.money(rev), g.t.x, g.t.y - 30, true, false);
      DTC.Sound.play('coin');
      for (let i = 0; i < 3; i++) coins.push({ x: g.t.x, y: g.t.y - 26, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    }
    if (who === 'chu') { O().note('help'); if (g.billT > Q().billSlow) O().repShift(Q().rep.help); }
    if (rnd() < 0.3) say(g.people[0], pick(Q().lines.ngon));
    leave(g);
    return true;
  }
  function clean(t) {
    if (!t.dirty || t.grp) return false;
    t.dirty = 0; t.plates = [];
    float('Dọn xong', t.x, t.y - 18, false, false);
    return true;
  }
  function sweepAt(x, y, r = 16) {
    const n = ground.length;
    ground = ground.filter(([gx, gy]) => Math.hypot(gx - x, gy - y) > r);
    return n - ground.length;
  }

  // ----- Mình (hàng việc) và chú Hai -----
  const me = { x: HOME[0], y: HOME[1], path: [], dir: 'down', frame: 0, walkT: 0, jobs: [], cur: null, carry: [], bob: 0 };
  const chu = { x: CHU[0], y: CHU[1], path: [], dir: 'down', frame: 0, walkT: 0, job: null, cookT: 0, cur: null, bubble: null };
  // Đi tới (x, y) qua lối giữa (khỏi đi xuyên bàn)
  function goTo(w, x, y) {
    const pts = [];
    if (Math.abs(w.y - LANE) > 3 && Math.abs(w.x - x) > 4) pts.push([w.x, LANE]);
    if (Math.abs(y - LANE) > 3 && Math.abs(w.x - x) > 4) pts.push([x, LANE]);
    pts.push([x, y]);
    w.path = pts;
  }
  // Chú Hai ra vào sau xe đẩy: vòng qua mép phải xe (x 90) khỏi đi xuyên xe
  function chuGo(x, y) {
    const pts = [], SIDE = 90;
    if (chu.y < 100) pts.push([SIDE, chu.y], [SIDE, LANE]);
    else if (Math.abs(chu.y - LANE) > 3) pts.push([chu.x, LANE]);
    if (y < 100) pts.push([SIDE, LANE], [SIDE, y], [x, y]);
    else pts.push([x, LANE], [x, y]);
    chu.path = pts;
  }
  // ----- Người làm (Bước 3) -----
  const OS = () => DTC.OcStaff;
  const SD = () => Q().staff;
  const roleData = id => SD().roles.find(r => r.id === id);
  function walker(id) { return { id, x: 0, y: 0, path: [], dir: 'down', frame: 0, walkT: 0, jobs: [], cur: null, carry: [], bob: 0, on: false, think: 0, cook: 0 }; }
  const crew = { 'o-ban': walker('o-ban'), 'o-don': walker('o-don'), 'o-nuong': walker('o-nuong'), 'o-bep': walker('o-bep') };
  const effOf = id => (OS() ? OS().eff(id) : 0);
  // Đang làm trong quán: có tới làm, quán đang bán hoặc còn khách; dọn rửa còn dọn nốt bàn / vỏ sau giờ đóng
  function onDuty(id) {
    if (!DTC.state || !OS() || !OS().ready || !O().hun || !OS().has(id)) return false;
    if (O().open() || groups.some(g => g.state !== 'out')) return true;
    return id === 'o-don' && crew[id].on && (tables.some(t => t.dirty && !t.grp) || ground.length > 0);
  }
  const homeOf = id => {
    const r = roleData(id);
    if (id === 'o-bep' && O().chuOff) return CHU;
    return r.spot || r.home;
  };
  // Ai đang làm việc này (khỏi hai người cùng chạy tới một bàn); hàng việc mình bấm thì người làm vẫn nhận, ai tới trước làm
  function busyWith(k, tgt) {
    const hit = j => j && j.k === k && (!tgt || j.g === tgt || j.t === tgt);
    return hit(me.cur) || hit(crew['o-ban'].cur) || hit(crew['o-don'].cur) || hit(chu.job);
  }
  const jobKey = j => j.k + (j.t ? j.t.id : '') + (j.g ? groups.indexOf(j.g) : '');
  function addJob(j) { if (me.jobs.some(x => jobKey(x) === jobKey(j)) || (me.cur && jobKey(me.cur) === jobKey(j))) return false; me.jobs.push(j); return true; }
  // Việc còn làm được không
  function jobOk(w, j) {
    if (j.k === 'serve') return ready.length > 0 || w.carry.length > 0;
    if (j.k === 'pay') return j.g.state === 'bill';
    if (j.k === 'clean') return j.t.dirty > 0 && !j.t.grp;
    if (j.k === 'sweep') return ground.length > 0;
    return false;
  }
  function startJob(w, j) {
    w.cur = j; j.step = 0;
    if (j.k === 'serve') { if (w.carry.length) { const t = w.carry[0].g.t; if (t) { const [x, y] = stand(t); goTo(w, x, y); } } else goTo(w, READY[0] + (w === me ? 0 : 6), READY[1]); }
    else if (j.k === 'pay' || j.k === 'clean') { const [x, y] = stand(j.t || j.g.t); goTo(w, x + (w === me ? 0 : 3), y); }
    else if (j.k === 'sweep') { const s = ground[0]; goTo(w, s[0], s[1] + 3); j.left = w === me ? 6 : 8; }
  }
  // Một người đi làm (mình hoặc chạy bàn / dọn rửa): idle(w) trả việc tự nhận khi rảnh
  function updateWorker(w, dt, speed, home, idle) {
    if (w.bob > 0) w.bob -= dt;
    if (!w.cur) {
      while (w.jobs.length && !jobOk(w, w.jobs[0])) w.jobs.shift();
      const nx = w.jobs.length ? w.jobs.shift() : w.carry.length ? { k: 'serve' } : idle ? idle(w, dt) : null;
      if (nx) startJob(w, nx);
      else { if (walk(w, dt, speed) && (Math.abs(w.x - home[0]) > 1 || Math.abs(w.y - home[1]) > 1)) goTo(w, home[0], home[1]); if (!w.path.length) w.dir = 'down'; return; }
    }
    const j = w.cur, who = w === me ? 'me' : 'staff';
    if (!jobOk(w, j) && !(j.k === 'serve' && w.carry.length)) { w.cur = null; return; }
    if (!walk(w, dt, speed)) return;
    w.bob = 0.25;
    if (j.k === 'serve') {
      if (!w.carry.length) {                          // lấy tối đa 2 dĩa (ưu tiên cùng một bàn)
        const first = ready.shift(); if (!first) { w.cur = null; return; }
        w.carry.push(first);
        const same = ready.findIndex(r => r.g === first.g);
        if (same >= 0) w.carry.push(ready.splice(same, 1)[0]);
        else if (ready.length) w.carry.push(ready.shift());
        if (w === me) DTC.Sound.play('click');
        const t = w.carry[0].g.t;
        if (!t) { w.carry.shift(); w.cur = null; return; }
        const [x, y] = stand(t); goTo(w, x, y);
        return;
      }
      const t0 = w.carry[0].g.t;
      for (const r of w.carry.filter(r => r.g.t === t0)) drop(r, who);
      w.carry = w.carry.filter(r => r.g.t !== t0 && r.g.state !== 'out' && r.g.t);
      if (w.carry.length) { const [x, y] = stand(w.carry[0].g.t); goTo(w, x, y); return; }
      w.cur = null;
    } else if (j.k === 'pay') { pay(j.g, who); w.cur = null; }
    else if (j.k === 'clean') { if (clean(j.t) && w === me) DTC.Sound.play('click'); w.cur = null; }
    else if (j.k === 'sweep') {
      const n = sweepAt(w.x, w.y - 3);
      if (n && w === me) { DTC.Sound.play('click'); float('Quét ' + n + ' vỏ', w.x, w.y - 30, false, false); }
      if (--j.left > 0 && ground.length) { let b = ground[0], bd = 1e9; for (const s of ground) { const d = Math.hypot(s[0] - w.x, s[1] - w.y); if (d < bd) { bd = d; b = s; } } goTo(w, b[0], b[1] + 3); return; }
      w.cur = null;
    }
  }
  function updateMe(dt) { updateWorker(me, dt, ME_SPEED, HOME, null); }
  // Chạy bàn: dĩa chờ bưng (chưa ai đi lấy đủ) → bàn giơ tay tính tiền. Dọn rửa: bàn còn vỏ → vỏ dưới đất từ 3 cái
  const servers = () => [me, crew['o-ban']].filter(x => x.cur && x.cur.k === 'serve' && !x.carry.length).length + (me.jobs.some(j => j.k === 'serve') ? 1 : 0);
  function banIdle(w, dt) {
    if ((w.think -= dt) > 0) return null;
    w.think = 0.3 / Math.max(0.4, effOf('o-ban'));
    const bills = groups.filter(x => x.state === 'bill' && x.t && !busyWith('pay', x)).sort((a, b) => b.billT - a.billT);
    if (bills[0] && bills[0].billT > 2) return { k: 'pay', g: bills[0], t: bills[0].t };   // bàn giơ tay lâu thì tính trước
    if (ready.length > servers() * 2) return { k: 'serve' };
    return bills[0] ? { k: 'pay', g: bills[0], t: bills[0].t } : null;
  }
  function donIdle(w, dt) {
    if ((w.think -= dt) > 0) return null;
    w.think = 0.5 / Math.max(0.4, effOf('o-don'));
    const t = tables.find(x => x.dirty && !x.grp && !busyWith('clean', x));
    if (t) return { k: 'clean', t };
    if (ground.length >= (O().open() ? 3 : 1) && !busyWith('sweep')) return { k: 'sweep' };
    return null;
  }
  const crewSpeed = id => ME_SPEED * SD().speed * Math.max(0.7, Math.min(1.3, effOf(id) || 1));
  // Tới ca: đi từ hẻm lên chỗ đứng; hết ca: dọn nốt rồi về
  function crewShift(id, w, dt) {
    const on = onDuty(id), home = homeOf(id);
    if (on && !w.on) { w.on = true; w.leaving = false; w.x = home[0] + 4; w.y = roadY(); w.path = [[home[0] + 4, LANE]]; w.jobs = []; w.cur = null; w.carry = []; w.think = 0.6; w.cook = 0; }
    if (!w.on) return false;
    if (!on) {
      if (w.carry.length) for (const r of w.carry) if (r.g.state !== 'out') ready.unshift(r);
      w.cur = null; w.carry = []; w.jobs = [];
      if (!w.leaving) { w.leaving = true; w.path = [[w.x, LANE], [w.x, roadY()], [A().W + 16, roadY()]]; }
      if (walk(w, dt, SPEED)) { w.on = false; w.leaving = false; }
      return false;
    }
    if (w.leaving) { w.leaving = false; w.path = [[w.x, LANE], [home[0], LANE], home.slice()]; }
    return true;
  }
  function updateCrew(dt) {
    const B = crew['o-ban'], Dn = crew['o-don'];
    if (crewShift('o-ban', B, dt)) updateWorker(B, dt, crewSpeed('o-ban'), homeOf('o-ban'), banIdle);
    if (crewShift('o-don', Dn, dt)) updateWorker(Dn, dt, crewSpeed('o-don'), homeOf('o-don'), donIdle);
    for (const id of ['o-nuong', 'o-bep']) {               // đứng bếp: đi tới chỗ (sau xe đẩy thì vòng mép phải xe), đứng yên nấu
      const w = crew[id];
      if (!crewShift(id, w, dt)) continue;
      const h = homeOf(id);
      const side = h[0] > 95 ? 125 : 90;                     // sau lò: đi khe giữa lò và cổng Trọ Xanh · sau xe đẩy: khe giữa xe và lò
      if (!w.path.length && (Math.abs(w.x - h[0]) > 1 || Math.abs(w.y - h[1]) > 1)) w.path = h[1] < 100 ? [[w.x, LANE], [side, LANE], [side, h[1]], h.slice()] : [[w.x, LANE], [h[0], LANE], h.slice()];
      if (walk(w, dt, crewSpeed(id))) { w.dir = 'down'; w.cook = Math.max(0, w.cook - dt); }
    }
  }
  const atStove = id => { const w = crew[id], h = homeOf(id); return w.on && !w.leaving && !w.path.length && Math.abs(w.x - h[0]) < 1.5 && Math.abs(w.y - h[1]) < 1.5 && onDuty(id); };

  // ----- Bếp: mỗi chỗ nấu nhận một mẻ (tối đa fx.batch dĩa cùng món) rồi nấu xong mới nhận mẻ khác -----
  const stoves = { chu: { batch: [], T: 0, need: 0 }, bep: { batch: [], T: 0, need: 0 }, nuong: { batch: [], T: 0, need: 0 } };
  const isGrill = it => !!(O().item(it) || {}).grill;
  function claim(st, ok, time) {
    if (st.batch.length) return false;
    const i = cookQ.findIndex(c => ok(c.it));
    if (i < 0) return false;
    const it = cookQ[i].it;
    for (let n = 0; n < O().fx.batch; n++) { const j = cookQ.findIndex(c => c.it === it); if (j < 0) break; st.batch.push(cookQ.splice(j, 1)[0]); }
    st.T = 0; st.need = time(it);
    return true;
  }
  function tickStove(st, dt) {
    if (!st.batch.length) return;
    if ((st.T += dt) < st.need) return;
    for (const c of st.batch) if (c.g.state !== 'out') ready.push({ g: c.g, it: c.it, t: 0 });
    st.batch = []; st.T = 0;
  }
  function putBack(st) { if (st.batch.length) { cookQ.unshift(...st.batch); st.batch = []; st.T = 0; } }
  // Phụ bếp, đứng lò nấu (chú Hai nấu trong updateChu)
  function updateStoves(dt) {
    const nuongOn = atStove('o-nuong'), F = O().fx, S = SD();
    if (nuongOn) {
      claim(stoves.nuong, isGrill, () => F.cook / Math.max(0.4, effOf('o-nuong')));
      tickStove(stoves.nuong, dt);
      if (stoves.nuong.batch.length) crew['o-nuong'].cook = 0.3;
    } else putBack(stoves.nuong);
    if (atStove('o-bep')) {
      claim(stoves.bep, it => !nuongOn || !isGrill(it), it => F.cook * S.bepCook / Math.max(0.4, effOf('o-bep')) * (!nuongOn && isGrill(it) ? S.grillSlow : 1));
      tickStove(stoves.bep, dt);
      if (stoves.bep.batch.length) crew['o-bep'].cook = 0.3;
    } else putBack(stoves.bep);
  }
  // Chú Hai: nấu; rảnh mà có việc chờ quá lâu thì đi làm giùm. Cho thuê: chú làm hết (chờ ngắn hơn)
  function chuHelp() {
    const X = Q(), solo = O().thue, k = solo ? 0.25 : 1;
    const late = ready.find(r => r.t > X.foodHelp * k);
    if (late) return { k: 'serve', r: late };
    const bill = groups.find(g => g.state === 'bill' && g.billT > X.billHelp * k && !busyWith('pay', g) && !me.jobs.some(j => j.g === g));
    if (bill) return { k: 'pay', g: bill };
    const dirty = tables.find(t => t.dirty && !t.grp && (t.dirtyT || 0) > X.cleanHelp * k && !me.jobs.some(j => j.t === t) && !busyWith('clean', t));
    if (dirty) return { k: 'clean', t: dirty };
    if (!O().open() && ground.length && !groups.some(g => g.state !== 'out') && !crew['o-don'].on) return { k: 'sweep' };
    return null;
  }
  function updateChu(dt) {
    if (chu.bubble && (chu.bubble.t -= dt) <= 0) chu.bubble = null;
    if (O().chuOff) { putBack(stoves.chu); chu.job = null; chu.carry = null; chu.path = []; chu.x = CHU[0]; chu.y = CHU[1]; return; }   // chú nằm nghỉ (phụ bếp đứng thay)
    const st = stoves.chu;
    if (!chu.job) {
      const X = Q(), home = Math.abs(chu.x - CHU[0]) < 1 && Math.abs(chu.y - CHU[1]) < 1;
      // Đang có hàng nấu thì đứng bếp; chỉ bỏ bếp khi có việc chờ quá lâu (cho thuê: chú làm hết nên bưng / tính trước rồi mới nấu tiếp)
      const urgent = O().thue || ready.some(r => r.t > X.foodHelp * 1.6) || groups.some(g => g.state === 'bill' && g.billT > X.billHelp * 1.6);
      const h = ((!cookQ.length && !st.batch.length) || urgent) ? chuHelp() : null;
      if (h) {
        putBack(st);
        chu.job = h; chu.cookT = 0;
        if (h.k === 'serve') { ready.splice(ready.indexOf(h.r), 1); chu.carry = h.r; const [x, y] = stand(h.r.g.t || tables[0]); chuGo(x, y + 1); }
        else if (h.k === 'sweep') { chu.left = 8; const s = ground[0]; chuGo(s[0], s[1] + 3); }
        else { const [x, y] = stand(h.t || h.g.t); chuGo(x + 2, y); }
        return;
      }
      if ((cookQ.length || st.batch.length) && !home) { walk(chu, dt, SPEED); if (!chu.path.length) chuGo(CHU[0], CHU[1]); return; }
      // Một chảo xào được mấy dĩa cùng món (lấy cả dĩa cùng món của bàn sau). Có người đứng lò thì chú để món nướng cho họ; không có thì chú nướng chậm.
      //   Chú mệt thì nấu chậm (Oc.chuCookMul)
      if (home) {
        const nuongOn = atStove('o-nuong');
        claim(st, it => !nuongOn || !isGrill(it), it => O().fx.cook * O().chuCookMul * (!nuongOn && isGrill(it) ? SD().grillSlow : 1));
        if (st.batch.length) { chu.dir = 'down'; tickStove(st, dt); return; }
      }
      if (walk(chu, dt, SPEED) && (Math.abs(chu.x - CHU[0]) > 1 || Math.abs(chu.y - CHU[1]) > 1)) chuGo(CHU[0], CHU[1]);
      if ((chuSayT -= dt) <= 0) {
        chuSayT = rr(9, 18);
        if (O().open()) chu.bubble = { text: pick(O().tired >= Q().chuMet.slow && rnd() < 0.6 ? Q().lines.chuMet : Q().lines.chu), t: 2.6 };
      }
      return;
    }
    if (!walk(chu, dt, SPEED * 0.85)) return;
    const j = chu.job; chu.job = null;
    if (j.k === 'serve') { if (chu.carry) drop(chu.carry, 'chu'); chu.carry = null; if (!O().thue && rnd() < 0.4) chu.bubble = { text: pick(Q().lines.chuPhu), t: 2.4 }; }
    else if (j.k === 'pay') pay(j.g, 'chu');
    else if (j.k === 'clean') clean(j.t);
    else if (j.k === 'sweep') { sweepAt(chu.x, chu.y - 3, 20); if (--chu.left > 0 && ground.length) { chu.job = j; const s = ground[0]; chuGo(s[0], s[1] + 3); return; } }
    chuGo(CHU[0], CHU[1]);
  }

  // ----- Vòng chính -----
  let wasOpen = false;
  function update(dt) {
    if (!DTC.state || !O().inside) { if (groups.length || ground.length) reset(); return; }
    ensure();
    const C = O(), X = Q(), open = C.open();
    // Khách tới
    acc += C.rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    // Đóng cửa: ai chưa ngồi thì về, ai đang ngồi thì chú tính tiền luôn
    if (wasOpen && !open) for (const g of groups) {
      if (g.state === 'in' || g.state === 'wait' || g.state === 'pick' || g.state === 'toSeat') leave(g);
      else if (g.state === 'order' || g.state === 'eat') { g.state = 'bill'; pay(g, 'close'); say(g.people[0], pick(X.lines.dong)); }
      else if (g.state === 'bill') pay(g, 'close');
    }
    if (!open) { cookQ.length = 0; for (const st of Object.values(stoves)) { st.batch = []; st.T = 0; } }
    wasOpen = open;
    for (const g of groups.slice()) {
      g.age += dt;
      for (const p of g.people) { if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null; }
      if (g.state === 'in') {
        let at = true;
        for (const p of g.people) at = walk(p, dt, p.y > 165 ? SPEED * 1.7 : SPEED) && at;   // dưới lòng hẻm đi rảo bước
        if (at && isTenantSolo(g)) { g.state = 'pick'; g.pickT = 0; say(g.people[0], pick(X.lines.choCho), 3); }
        else if (at) { if (!seatGroup(g)) { g.state = 'wait'; g.waitT = 0; g.people.forEach((p, i) => { const w = X.spot.wait[(groups.indexOf(g) + i) % X.spot.wait.length]; p.path = [[w[0] + i * 6, 150]]; }); } }
      } else if (g.state === 'pick') {                  // người thuê đứng chờ mình xếp chỗ (dấu ?)
        for (const p of g.people) if (walk(p, dt)) p.dir = 'up';
        g.pickT += dt;
        if (g.pickT > X.ngoi.wait * (sel === g ? 2.5 : 1) && !autoSeat(g)) {
          if (sel === g) sel = null;
          g.state = 'wait'; g.waitT = 0;
        }
      } else if (g.state === 'wait') {
        for (const p of g.people) if (walk(p, dt)) p.dir = 'up';
        g.waitT += dt;
        if (sel !== g && (isTenantSolo(g) ? autoSeat(g) : seatGroup(g))) continue;
        if (g.waitT > X.waitMax) { C.note('lost', g.n); C.repShift(X.rep.lost); float('−' + g.n + ' khách', g.people[0].x, g.people[0].y - 30, false, true); leave(g, pick(X.lines.kin)); }
      } else if (g.state === 'toSeat') {
        let at = true;
        for (const p of g.people) { if (walk(p, dt)) { if (!p.sat) { p.sat = true; p.dir = p.seat.dir; } } else at = false; }
        if (at) {
          g.state = 'order'; g.tl.seat = g.age;
          if (C.noFood(rnd)) { hetOc(g); continue; }
          const m = C.dishes(g.kind, g.n, rnd), got = g.tenants && g.tenants.length ? guOrder(g, g.tenants[0], m) : order(g, m);
          if (!got) { hetOc(g); continue; }
          g.drinks = C.drinks(g.n, rnd); g.foodT = 0; g.firstT = 0; placeFx(g);
        }
      } else if (g.state === 'order' || g.state === 'eat') {
        for (const p of g.people) if (p.seat && !p.sat && walk(p, dt)) { p.sat = true; p.dir = p.seat.dir; }   // người thuê mới ngồi chung đang đi tới ghế
        if (g.want > 0) { g.foodT += dt; if (g.state === 'order') g.firstT += dt; } else g.foodT = 0;
        if (g.want > 0 && g.foodT > X.foodSlow + (g.slowBonus || 0) && !g.slowSaid) { g.slowSaid = true; say(pick(g.people), pick(X.lines.doi)); C.repShift(X.rep.slow); }
        if (g.state === 'eat') {
          g.eatT += dt;
          for (const pl of g.t.plates) pl.k = Math.min(1, Math.max(0, (g.eatT - (pl.t0 || 0)) / (g.eat * 0.7)));
          if (rnd() < X.shellDrop * dt * g.n / 3 && ground.length < X.shellMax) { const s = pick(g.t.seats); ground.push([s.x + rr(-5, 5), s.y + rr(2, 7), Math.floor(rnd() * 4)]); }
          if (!g.more && g.eatT > g.eat * 0.5) { g.more = true; if (rnd() < X.kinds[g.kind].more + C.fx.more + (g.moreBonus || 0)) { if (order(g, 1)) say(pick(g.people), pick(X.lines.them)); } }
          if (g.eatT >= g.eat && g.want === 0) { g.state = 'bill'; g.billT = 0; g.tl.bill = g.age; say(g.people[0], pick(X.lines.tinh)); }
        }
      } else if (g.state === 'bill') {
        for (const p of g.people) if (p.seat && !p.sat && walk(p, dt)) { p.sat = true; p.dir = p.seat.dir; }
        g.billT += dt;
        if (g.billT > X.billSlow && !g.slowSaid) { g.slowSaid = true; say(g.people[0], pick(X.lines.lau)); C.repShift(X.rep.slow); }
      } else if (g.state === 'out') {
        let gone = true;
        for (const p of g.people) gone = walk(p, dt) && gone;
        if (gone) groups.splice(groups.indexOf(g), 1);
      }
    }
    if (sel && (!groups.includes(sel) || !waiting(sel))) sel = null;
    for (const t of tables) t.dirtyT = t.dirty && !t.grp ? (t.dirtyT || 0) + dt : 0;
    for (let i = ready.length - 1; i >= 0; i--) if (ready[i].g.state === 'out') ready.splice(i, 1);
    for (let i = cookQ.length - 1; i >= 0; i--) if (cookQ[i].g.state === 'out') cookQ.splice(i, 1);
    for (const r of ready) r.t += dt;
    if (!C.thue) updateMe(dt); else { me.jobs.length = 0; me.cur = null; walk(me, dt, ME_SPEED); }
    updateCrew(dt);
    updateStoves(dt);
    updateChu(dt);
    // Xe máy chạy ngang hẻm
    //   Lấn hẻm: xe dồn xuống mép dưới, chạy chậm (lách); có chiếc bóp kèn than khi ngang bàn dưới hẻm đang có khách
    const lan = C.lanOn, LN = Q().lan;
    if ((motoT -= dt) <= 0) {
      motoT = rr(3, 8);
      const right = rnd() < 0.5, [y0, y1] = lan ? LN.motoY : [180, 204];
      motos.push({ x: right ? -20 : A().W + 20, y: rr(y0, y1), dir: right ? 'right' : 'left', c: pick(['#c8443a', '#3d6fa8', '#2b2b33', '#e8e4dc', '#4f9a6a']), rider: DTC.Looks.random(pick(['shipper', 'van-phong', 'sinh-vien', 'cong-nhan']), rnd), v: rr(70, 110) * (lan ? 0.65 : 1), honk: lan && rnd() < LN.honkP });
    }
    for (const m of motos.slice()) {
      m.x += (m.dir === 'right' ? 1 : -1) * m.v * dt;
      if (m.honk && open) {
        const t = tables.find(x => x.row === 2 && x.grp && Math.abs(x.x - m.x) < 14);
        if (t) { m.honk = false; m.bubble = { text: pick(Q().lines.xeChat), t: 1.8 }; C.repShift(LN.honkRep); C.note('honk'); }
      }
      if (m.bubble && (m.bubble.t -= dt) <= 0) m.bubble = null;
      if (m.x < -30 || m.x > A().W + 30) motos.splice(motos.indexOf(m), 1);
    }
    // Karaoke: khách trong quán thay nhau hát, nốt nhạc bay ra từ loa
    if (open && (C.rule('nhac') === 'karaoke' || C.modOn('kara')) && (karaT -= dt) <= 0) {   // Bước 5: bàn sinh nhật mang loa tối nay
      karaT = rr(3, 6);
      const sat = groups.filter(g => g.t && (g.state === 'eat' || g.state === 'order'));
      if (sat.length) { const g = pick(sat); if (!g.people.some(p => p.bubble)) say(pick(g.people), pick(Q().lines.karaoke), 2.4); }
      for (let i = 0; i < 2; i++) notes.push({ x: 196 + rr(-8, 14), y: 46 + rr(-4, 4), vx: rr(-6, 6), t: 1.8 + i * 0.4, c: pick(['#ffd166', '#ff8ab0', '#8ad8ff']) });
    }
    sitTick(dt);
    for (const n of notes.slice()) { n.t -= dt; n.y -= 10 * dt; n.x += n.vx * dt; if (n.t <= 0) notes.splice(notes.indexOf(n), 1); }
    for (const b of books.slice()) { b.t -= dt; b.y -= 8 * dt; if (b.t <= 0) books.splice(books.indexOf(b), 1); }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() {
    groups.length = 0; cookQ.length = 0; ready.length = 0; floats.length = 0; coins.length = 0; motos.length = 0; books.length = 0; notes.length = 0; ground = []; acc = 0;
    tables = []; layoutKey = ''; sel = null;
    Object.assign(me, { x: HOME[0], y: HOME[1], path: [], jobs: [], cur: null, carry: [] });
    Object.assign(chu, { x: CHU[0], y: CHU[1], path: [], job: null, cookT: 0, carry: null, bubble: null });
    for (const k of Object.keys(crew)) crew[k] = walker(k);
    for (const st of Object.values(stoves)) { st.batch = []; st.T = 0; }
    wasOpen = false;
  }

  // ----- Vẽ -----
  const title = () => (DTC.Props ? DTC.Props.title('tx') : 'Trọ Xanh');
  function drawBase(g) {
    R(g, -400, -200, 1100, 700, '#2a2e34');
    if (!DTC.state || !O().own) return;
    const L = LV();
    g.drawImage(A().room(title(), L), 0, A().TOP);
    A().labels(g, title());
    const t = performance.now() / 1000, setup = O().setup(), lit = DTC.Clock.night > 0.25 && !DTC.BigEvents.blackout && !O().modOn('nen');
    A().neonLive(g, t, L.den || 0, setup && lit);
    A().daLive(g, t, L.da || 0, DTC.Clock.night);
    if (setup) { A().basins(g, t, L.be || 0, basinFill(), O().usesStock ? Math.min(2, Math.ceil(O().seaOld / 8)) : 0); A().cartLive(g, t, true, stoves.chu.batch.length > 0 || stoves.bep.batch.length > 0, L.bep || 0); A().loLive(g, t, L.lo || 0, true); A().loaLive(g, t, L.loa || 0, O().open()); }
    else { A().cover(g); A().stack(g, L); A().basins(g, t, L.be || 0, basinFill(), 0); }
    if (!O().cartOut()) A().xeParked(g, L.xe || 0);
    for (const [x, y, k] of ground) A().ground(g, x, y, k);
  }
  function drawMid(g) {
    if (!DTC.state || !O().own) return;
    ensure();
    const list = [], setup = O().setup(), t = performance.now() / 1000, L = LV();
    if (setup) {
      for (const tb of tables) {
        const ti = tables.indexOf(tb);
        list.push({ y: tb.y + 8, f: () => drawTable(g, tb, L) });
        if ((L.banghe || 0) === 3) list.push({ y: tb.y + 14, f: () => A().umbrella(g, tb.x, tb.y, ti) });
        for (const s of tb.seats) {
          list.push({ y: s.y - 0.5, f: () => A().stool(g, s.x, s.y + 2, (ti * 3 + s.i) % 7 === 2 ? A().BLUE : A().RED, L) });
          if (s.who && s.who.sat) list.push({ y: s.y + 0.5, f: () => A().sit(g, s.who.look, s.who.x, s.who.y, s.who.dir, s.who.bubble && /lâu|Lâu|Đói|đâu/.test(s.who.bubble.text) ? 'gian' : 'vui') });
        }
      }
      list.push({ y: 148, f: () => A().poles(g, L.den || 0) });
    }
    list.push({ y: 149, f: () => A().batPosts(g, L.bat || 0) });
    for (const gr of groups) for (const p of gr.people) if (!p.sat) list.push({ y: p.y, f: () => DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, gr.state === 'wait' ? 'binh' : 'vui') });
    if ((setup || chu.job) && !O().chuOff) list.push({ y: chu.y, f: () => {
      DTC.Sprites.draw(g, DTC.Looks.fixed('chuHai'), chu.x, chu.y, chu.dir, chu.frame, 'vui');
      if (chu.carry) A().plate(g, chu.x + 4, chu.y - 14, O().item(chu.carry.it), 0);
    } });
    list.push({ y: me.y, f: () => {
      DTC.Sprites.draw(g, DTC.Profile.look, me.x, me.y + (me.bob > 0 ? 1 : 0), me.dir, me.frame, 'vui');
      me.carry.forEach((r, i) => A().plate(g, me.x + 3 - i * 2, me.y - 14 - i * 2, O().item(r.it), 0));
      if (me.cur && me.cur.k === 'sweep') { R(g, me.x + 4, me.y - 12, 1, 12, '#8a6a3a'); R(g, me.x + 2, me.y - 1, 6, 2, '#c8a050'); }   // cây chổi
    } });
    for (const id of Object.keys(crew)) {                // người làm: tạp dề xanh, bưng dĩa / cầm chổi / đảo chảo
      const w = crew[id], x = OS() && OS().get(id);
      if (!w.on || !x) continue;
      list.push({ y: w.y, f: () => drawCrew(g, w, x, t) });
    }
    candSpots().forEach(({ c, x, y }) => list.push({ y, f: () => { DTC.Sprites.draw(g, c.look, x, y, 'left', 0, 'binh'); DTC.HireScene.badge(g, x - 3, y - 38 + Math.round(Math.sin(t * 4 + x)), !!c.known); } }));
    for (const m of motos) list.push({ y: m.y, f: () => A().moto(g, m.x, m.y, m.dir, m.c, m.rider) });
    // Bước 5: đồ theo tình huống
    if (setup) for (const f of sitProps(t)) list.push(f(g));
    const road = tables.filter(x => x.row === 2);              // lấn hẻm: nón giao thông hai đầu dãy bàn dưới hẻm
    if (setup && road.length) {
      const xs = road.map(x => x.x);
      for (const cx of [Math.min(...xs) - 24, Math.max(...xs) + 24]) list.push({ y: 192, f: () => A().cone(g, cx, 192) });
    }
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (setup) A().readyPlates(g, ready.map(r => O().item(r.it)), t);
  }
  // Người làm trong cảnh: đứng bếp thì đảo chảo / gắp trên lò (vá nhấp nhô), chạy bàn bưng dĩa, dọn rửa cầm chổi / chồng dĩa dơ
  function drawCrew(g, w, x, t) {
    const tired = (x.tired || 0) >= Q().staff.tired.slow, cooking = w.cook > 0 && !w.path.length;
    const by = cooking ? Math.round(Math.sin(t * 14 + w.x) * 0.6) : w.bob > 0 ? 1 : 0;
    DTC.Sprites.draw(g, x.look, w.x, w.y + Math.max(0, by), w.dir, w.frame, tired ? 'binh' : 'vui');
    w.carry.forEach((r, i) => A().plate(g, w.x + 3 - i * 2, w.y - 14 - i * 2, O().item(r.it), 0));
    if (w.cur && w.cur.k === 'sweep') {                     // chổi tre: cán nâu sẫm viền, bông chổi vàng rơm
      R(g, w.x + 5, w.y - 13, 1, 13, '#6a4a2a'); R(g, w.x + 4, w.y - 13, 1, 12, '#a07a4a');
      R(g, w.x + 1, w.y - 1, 8, 3, '#8a6a30'); R(g, w.x + 2, w.y - 1, 6, 2, '#d8b060'); R(g, w.x + 2, w.y - 1, 6, 1, '#f0d088');
    }
    if (w.cur && w.cur.k === 'clean') {                     // chồng dĩa dơ trên tay
      R(g, w.x + 1, w.y - 15, 9, 3, '#8a8a90'); R(g, w.x + 2, w.y - 15, 7, 2, '#f4f6f8'); R(g, w.x + 3, w.y - 16, 3, 1, '#c8a070');
    }
    if (cooking) {                                         // vá / kẹp gắp nhấp nhô trên chảo, lò
      const k = Math.round(Math.sin(t * 12 + w.x) * 1.5);
      R(g, w.x + 3, w.y - 9 + k, 5, 1, '#5a5a62'); R(g, w.x + 3, w.y - 10 + k, 4, 1, '#b8bcc4'); R(g, w.x + 7, w.y - 9 + k, 2, 2, '#e8ecf0');
    }
  }
  // Người xin làm quán (Hire.ocCands) đứng đợi cuối vỉa hè bên phải, sát lòng hẻm
  function candSpots() {
    if (!DTC.Hire || !DTC.Hire.ready || !O().hun) return [];
    return DTC.Hire.ocCands.map((c, i) => ({ c, x: 396 - i * 13, y: 162 }));
  }
  // ----- Bước 5: đồ theo tình huống (TV, loa kẹo kéo, xe ốc dạo, bé vé số) → mục { y, f } để xếp theo chiều sâu -----
  const TV = [196, 64], LOA_KEO = [244, 62], XE_DAO = [296, 166], XE_MAN = [334, 184], BE = [292, 58];
  const beHere = () => { const v = O().st.veSo; return !!v && v.lon !== 'lam' && DTC.Clock.hour >= 18; };
  const extraCandles = () => [[CHU[0] + 6, CHU[1] - 10]].concat(beHere() ? [[BE[0], BE[1] + 6]] : []);
  function sitProps(t) {
    const out = [], C = O(), p = C.st, L = LV();
    if (C.modOn('tv')) out.push(g => ({ y: TV[1], f: () => A().tv(g, TV[0], TV[1], t) }));
    if ((C.rule('nhac') === 'karaoke' && (L.loa || 0) < Q().nhac.karaokeLv) || C.modOn('kara')) out.push(g => ({ y: LOA_KEO[1], f: () => A().loaKeo(g, LOA_KEO[0], LOA_KEO[1], t) }));
    if (C.modOn('xe') && C.open()) {
      out.push(g => ({ y: XE_DAO[1] + 16, f: () => A().xeDao(g, XE_DAO[0], XE_DAO[1], t) }));
      out.push(g => ({ y: XE_MAN[1], f: () => { DTC.Sprites.draw(g, DTC.Looks.fixed('anhXeDao'), XE_MAN[0], XE_MAN[1], 'left', 0, 'vui') } }));
    }
    if (beHere()) {
      out.push(g => ({ y: BE[1], f: () => A().sit(g, DTC.Looks.fixed('beVeSo'), BE[0], BE[1], 'down', 'binh') }));
      out.push(g => ({ y: BE[1] + 9, f: () => A().homework(g, BE[0], BE[1] + 9, true, !!p.veSo.khen) }));
    }
    return out;
  }
  const xeMan = { bubble: null, t: 2 };
  let tvT = 2, nenT = 4;
  function sitTick(dt) {
    const C = O(), X = Q(), open = C.open();
    const sat = () => groups.filter(g => g.t && (g.state === 'eat' || g.state === 'order') && !g.people.some(p => p.bubble));
    if (open && C.modOn('tv') && (tvT -= dt) <= 0) {           // đêm bóng đá: cả quán la theo trận
      tvT = rr(1.6, 3.5);
      const L = sat(); if (L.length) say(pick(pick(L).people), pick(X.lines.tv), 2.2);
    }
    if (open && C.modOn('nen') && (nenT -= dt) <= 0) {         // ăn ốc dưới nến
      nenT = rr(5, 9);
      const L = sat(); if (L.length) say(pick(pick(L).people), pick(X.lines.nen), 2.6);
    }
    if (C.modOn('xe') && open) {                                 // anh xe ốc dạo rao, khách đi ngang chép miệng
      if (xeMan.bubble && (xeMan.bubble.t -= dt) <= 0) xeMan.bubble = null;
      if ((xeMan.t -= dt) <= 0) {
        xeMan.t = rr(4, 8);
        if (rnd() < 0.6) xeMan.bubble = { text: pick(['Ốc hút 25 ngàn nè!', 'Rẻ nè bà con ơi!', 'Sò điệp nướng mỡ hành nè!']), t: 2.4 };
        else { const L = sat(); if (L.length) say(pick(pick(L).people), pick(X.lines.xeDao), 2.2); }
      }
    }
  }
  function drawTable(g, tb, L) {
    A().table(g, tb.x, tb.y, L);
    if (O().modOn('nen')) A().candle(g, tb.x + 2, tb.y - 1, performance.now() / 1000);
    if (tb.row === 2) A().lantern(g, tb.x - 8, tb.y - 2, DTC.Clock.night > 0.25, performance.now() / 1000);   // bàn dưới hẻm: đèn sạc
    if (tb.grp && tb.grp.drinks && tb.grp.state !== 'toSeat') A().cans(g, tb.x + 4, tb.y + 1, tb.grp.drinks);
    tb.plates.slice(-5).forEach((pl, i) => A().plate(g, tb.x - 5 + (i % 2) * 10 + (i >= 4 ? 5 : 0), tb.y - 2 + (i >= 2 ? 4 : 0) - (i >= 4 ? 2 : 0), pl.it, pl.k));
    if (tb.dirty) A().shells(g, tb.x + 4, tb.y + 1, tb.dirty);
    // ly trà đá
    if (tb.grp && tb.grp.state !== 'toSeat') for (let i = 0; i < Math.min(4, tb.grp.n); i++) { R(g, tb.x - 11 + i * 4, tb.y + 2, 2, 3, '#d8b06a'); R(g, tb.x - 11 + i * 4, tb.y + 2, 2, 1, '#f4f1ea'); }
  }
  function drawNight(g) {
    if (!DTC.state || !O().own) return;
    const d = DTC.Clock.night, lit = O().setup() && !DTC.BigEvents.blackout;
    const nen = O().setup() && O().modOn('nen') ? tables.map(t => [t.x + 2, t.y - 4]).concat(extraCandles()) : null;   // Bước 5: mất điện, chỉ còn nến
    A().night(g, d, lit, performance.now() / 1000, LV(), tables.filter(t => t.row === 2).map(t => [t.x, t.y]).concat(O().modOn('tv') ? [[TV[0], TV[1] - 12]] : []), nen);   // TV bóng đá sáng màn
  }
  function drawBulbs(g) {
    if (!DTC.state || !O().own || !O().setup()) return;
    const off = DTC.BigEvents.blackout || O().modOn('nen');
    A().bulbs(g, performance.now() / 1000, DTC.Clock.night > 0.25 && !off, LV().den || 0, off ? DTC.Clock.night : 0, O().modOn('tv') ? [TV[0] - 17, TV[1] - 29, TV[0] + 17, TV[1] - 7] : null);
  }
  function drawRain(g) {
    if (!DTC.state || !O().own || !O().raining) return;
    A().rain(g, performance.now() / 1000, LV().bat || 0);
  }
  function drawTop(g, v) {
    if (!DTC.state || !O().own) return;
    const placed = [], zz = performance.now() / 1000;
    if (O().usesStock && O().open() && O().seaLeft < 1) {      // hết ốc: tờ giấy dán trước thau, hơi lắc
      const x = 30, y = 88 + Math.round(Math.sin(zz * 2) * 0.6);
      g.fillStyle = "rgba(20,10,30,0.25)"; g.fillRect(x + 1, y + 10, 26, 1);
      R(g, x - 1, y - 1, 28, 11, '#8a7a5a'); R(g, x, y, 26, 9, '#fff4d8'); R(g, x, y, 26, 1, '#fffbe8'); R(g, x, y + 8, 26, 1, '#e8d8b0');
      R(g, x + 11, y - 2, 4, 2, 'rgba(240,230,200,0.85)');                                   // băng keo
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#c8443a'; g.fillText('HẾT ỐC', x + 13, y + 7);
    }
    if (chu.bubble && !O().chuOff) DTC.People.drawBubble(g, chu.bubble.text, chu.x, chu.y - 30, v, placed);
    for (const m of motos) if (m.bubble) DTC.People.drawBubble(g, m.bubble.text, m.x, m.y - 26, v, placed);
    if (xeMan.bubble && O().modOn('xe') && O().open()) DTC.People.drawBubble(g, xeMan.bubble.text, XE_MAN[0], XE_MAN[1] - 30, v, placed);
    for (const n of notes) A().note(g, n.x, n.y, n.c, Math.min(1, n.t * 1.5));
    for (const b of books) A().book(g, b.x, b.y, Math.min(1, b.t * 2));
    for (const gr of groups) {
      for (const p of gr.people) if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - (p.sat ? 28 : 30), v, placed);
      if (!gr.t || gr.state === 'out') continue;
      const tb = gr.t, bob = Math.round(Math.sin(zz * 5 + tb.x));
      if (gr.state === 'bill') {                         // giơ tay tính tiền: tờ tiền xanh
        const x = tb.x - 6, y = tb.y - 26 + bob;
        R(g, x - 1, y - 1, 14, 9, '#3a2a22'); R(g, x, y, 12, 7, '#7fd08f'); R(g, x + 1, y + 1, 10, 5, '#5ab070'); R(g, x + 4, y + 2, 4, 3, '#c8ecd0');
        bar(g, tb.x, tb.y - 31 + bob, 1 - gr.billT / (Q().billHelp * (O().thue ? 0.25 : 1)));
      } else if (gr.want > 0 && (gr.state === 'order' || gr.state === 'eat')) {   // đang chờ món: dĩa + số
        const x = tb.x - 7, y = tb.y - 26 + bob;
        R(g, x - 1, y - 1, 16, 9, '#3a2a22'); R(g, x, y, 14, 7, '#fff4c2');
        R(g, x + 2, y + 3, 6, 2, '#f4f6f8'); R(g, x + 3, y + 2, 4, 1, '#c8743a');
        g.font = '6px ' + TEXT; g.textAlign = 'left'; g.fillStyle = '#8a2f2a'; g.fillText('×' + gr.want, x + 8, y + 6);
        bar(g, tb.x, tb.y - 31 + bob, 1 - gr.foodT / (Q().foodSlow + (gr.slowBonus || 0)));
      }
    }
    // Người thuê chờ chỗ: dấu ? + tên; đang chọn: vòng vàng dưới chân, bàn chọn được có dấu (♥ thân · • bình thường · ✖ ghét · + trống)
    if (sel && !arrange) {
      for (const tb of tables) {
        if (!tableFor(sel, tb)) continue;
        const k = relTo(sel, tb), y = tb.y - 22 + Math.round(Math.sin(zz * 6 + tb.x));
        relMark(g, tb.x, y, k || 'trong');
        if (k) nameTag(g, tb.grp.people.filter(q => q.call).map(q => q.call).join(', ') || 'Người thuê', tb.x, y - 9, false);
      }
      const msg = 'Xếp chỗ cho ' + sel.call + ': bấm một bàn', cx = v ? v.left + v.W / 2 : A().W / 2;
      g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
      const my = O().lanOn ? 211 : 174; g.strokeText(msg, cx, my); g.fillStyle = '#fff4d8'; g.fillText(msg, cx, my);
    }
    if (!arrange) for (const gr of groups) if (waiting(gr)) {
      const p = gr.people[0], y = p.y - 34 + Math.round(Math.sin(zz * 5 + p.x) * 1.2);
      if (gr === sel) { g.fillStyle = 'rgba(255, 209, 102, 0.55)'; g.beginPath(); g.ellipse(p.x, p.y, 8, 3, 0, 0, Math.PI * 2); g.fill(); }
      if (!p.bubble) nameTag(g, (gr === sel ? '▼ ' : '? ') + gr.call, p.x, y, gr === sel);
    }
    for (const tb of tables) if (tb.dirty && !tb.grp && !(sel && !arrange)) {      // bàn còn vỏ: DỌN
      const y = tb.y - 22 + Math.round(Math.sin(zz * 5 + tb.x));
      R(g, tb.x - 7, y, 14, 8, '#3a2a22'); R(g, tb.x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', tb.x, y + 6);
    }
    if (ready.length && O().setup()) {                    // dĩa chờ bưng
      const x = A().CART.x + A().CART.w + 6, y = A().CART.y - 6 + Math.round(Math.sin(zz * 6));
      R(g, x - 8, y - 8, 17, 8, '#3a2a22'); R(g, x - 7, y - 7, 15, 6, '#ffd166');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#8a2f2a'; g.fillText('BƯNG ' + ready.length, x + 0.5, y - 2);
    }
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
    if (!O().open()) {
      const x = 204, y = 112, h = DTC.Clock.hour, shut = O().shut, off = !shut && O().chuClosed, before = h < Q().open;
      R(g, x - 52, y - 12, 104, 22, '#3a2a22'); R(g, x - 51, y - 11, 102, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText(shut ? 'QUÁN NGHỈ VÀI ĐÊM' : off ? 'TỐI NAY CHÚ HAI NGHỈ' : before ? 'CHƯA TỚI GIỜ BÁN' : 'HẾT GIỜ, CHÚ DỌN RỒI', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText(shut ? 'Chú Bảy nhắc mở khuya quá' : off ? 'Chú mệt, chưa có phụ bếp đứng thay' : 'Mở ' + Q().open + 'h – ' + O().closeHour + 'h', x, y + 6);
    }
  }
  function nameTag(g, text, x, y, hi) {
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    const w = Math.ceil(g.measureText(text).width) + 4;
    R(g, x - w / 2 - 1, y - 6, w + 2, 9, '#3a2a22'); R(g, x - w / 2, y - 5, w, 7, hi ? '#ffd166' : '#fff4c2');
    g.fillStyle = '#5a2a22'; g.fillText(text, Math.round(x), y + 0.5);
  }
  // Dấu quan hệ trên bàn lúc xếp chỗ: tim đỏ · chấm · dấu giận · dấu cộng xanh (bàn trống)
  function relMark(g, x, y, k) {
    x = Math.round(x) - 5; y = Math.round(y);
    R(g, x - 1, y - 1, 12, 10, '#3a2a22'); R(g, x, y, 10, 8, k === 'than' ? '#ffe0e6' : k === 'ghet' ? '#ffd8cc' : k === 'trong' ? '#d8f4dc' : '#f4f1ea');
    if (k === 'than') { R(g, x + 2, y + 2, 2, 1, '#e5534b'); R(g, x + 6, y + 2, 2, 1, '#e5534b'); R(g, x + 1, y + 3, 8, 2, '#e5534b'); R(g, x + 2, y + 5, 6, 1, '#c8302a'); R(g, x + 4, y + 6, 2, 1, '#c8302a'); R(g, x + 2, y + 3, 1, 1, '#ffb0b8'); }
    else if (k === 'ghet') { R(g, x + 2, y + 2, 2, 2, '#c8302a'); R(g, x + 6, y + 2, 2, 2, '#c8302a'); R(g, x + 4, y + 4, 2, 1, '#c8302a'); R(g, x + 2, y + 5, 2, 2, '#c8302a'); R(g, x + 6, y + 5, 2, 2, '#c8302a'); }
    else if (k === 'trong') { R(g, x + 4, y + 1, 2, 6, '#3a9a5a'); R(g, x + 2, y + 3, 6, 2, '#3a9a5a'); }
    else { R(g, x + 2, y + 3, 2, 2, '#7a6a5a'); R(g, x + 6, y + 3, 2, 2, '#7a6a5a'); }
  }
  function bar(g, x, y, k) {
    k = Math.max(0, Math.min(1, k));
    R(g, x - 5, y, 10, 2, '#3a2a22'); R(g, x - 4, y + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0 ? '#ffd166' : '#e5534b');
  }

  // Bấm đồ trong quán lúc rảnh → bảng nâng cấp món đó
  function item(id) { DTC.emit('oc:itemTap', { id }); return true; }
  const lvl = k => LV()[k] || 0;
  const HITS = [
    { id: 'be', r: [0, 94, 86, 30], ok: () => true },
    { id: 'lo', r: [84, 24, 38, 46], ok: () => lvl('lo') > 0 },
    { id: 'da', r: [262, 24, 46, 42], ok: () => true },
    { id: 'loa', r: [174, -14, 56, 84], ok: () => lvl('loa') > 0 },
    { id: 'xe', r: [318, 30, 50, 42], ok: () => lvl('xe') > 0 && !O().cartOut() },
    { id: 'den', r: [296, -16, 80, 30], ok: () => lvl('den') >= 3 },
    { id: 'bat', r: [0, 16, 408, 30], ok: () => lvl('bat') > 0 },
    { id: 'den', r: [0, 30, 408, 14], ok: () => true },
  ];

  // ----- Bố trí: kéo bàn qua ô khác (data/oc.js slots; ô có bàn thì đổi chỗ) -----
  const TAG = { bep: ['BẾP', '#ffb070'], duong: ['HẺM', '#c8d0d8'], den: ['ĐÈN', '#ffe08a'] };
  function slotNear(x, y) {
    let best = null, bd = 1e9;
    for (const sl of Q().slots) { const d = Math.hypot(sl.x - x, (sl.y - y) * 1.3); if (d < bd) { bd = d; best = sl; } }
    return bd < 30 ? best : null;
  }
  function dashed(g, x, y, w, h, c) {
    for (let i = 0; i < w; i += 4) { R(g, x + i, y, 2, 1, c); R(g, x + i, y + h - 1, 2, 1, c); }
    for (let i = 0; i < h; i += 4) { R(g, x, y + i, 1, 2, c); R(g, x + w - 1, y + i, 1, 2, c); }
  }
  function outline(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }
  function overlay(g, v) {
    if (!arrange || !DTC.state || !O().own) return;
    const L = LV(), [gx, gy, gw, gh] = Q().gate;
    g.fillStyle = 'rgba(240, 80, 70, 0.18)'; g.fillRect(gx, gy, gw, gh);
    dashed(g, gx, gy, gw, gh, 'rgba(240, 110, 90, 0.9)');
    g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#ffd8cc'; g.fillText('LỐI VÀO', gx + gw / 2, gy + gh / 2 + 2);
    const tagsOn = id => O().slotTags(id);
    for (const sl of Q().slots) {
      const tid = O().tableAt(sl.id), moving = drag && drag.moved && drag.tid === tid, target = drag && drag.moved && drag.to === sl.id;
      const bx = sl.x - 20, by = sl.y - 13, bw = 40, bh = 30;
      if (target) { g.fillStyle = drag.why ? 'rgba(240, 80, 70, 0.35)' : 'rgba(110, 220, 130, 0.35)'; g.fillRect(bx, by, bw, bh); }
      if (tid && !moving) outline(g, bx, by, bw, bh, 'rgba(255, 244, 168, 0.85)');
      else dashed(g, bx, by, bw, bh, 'rgba(255, 255, 255, 0.6)');
      // nhãn tác dụng ô
      const tags = sl.tag, on = tagsOn(sl.id);
      let tx = sl.x - (tags.length * 15 - 1) / 2;
      for (const t of tags) {
        const [txt, c] = TAG[t], act = on.includes(t);
        R(g, tx, by + bh + 1, 14, 7, '#3a2a22'); R(g, tx + 1, by + bh + 2, 12, 5, act ? c : '#7a7068');
        g.font = '5px ' + TEXT; g.fillStyle = '#3a2a22'; g.fillText(txt, tx + 7, by + bh + 6.5);
        tx += 15;
      }
    }
    if (drag && drag.moved) {
      const tb = tables.find(t => t.id === drag.tid);
      g.globalAlpha = 0.75;
      for (const st of Q().seats) A().stool(g, drag.x + st[0], drag.y + st[1] + 2, A().RED, L);
      A().table(g, drag.x, drag.y, L);
      g.globalAlpha = 1;
      if (tb && tb.dirty) A().shells(g, drag.x + 4, drag.y + 1, tb.dirty);
    }
    const msg = 'Kéo bàn qua ô khác', cx = v ? v.left + v.W / 2 : A().W / 2;
    g.font = '7px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a22';
    const my = O().lanOn ? 211 : 174; g.strokeText(msg, cx, my); g.fillStyle = '#fff4d8'; g.fillText(msg, cx, my);
  }
  const WHY = { busy: 'Bàn đó đang có khách, chờ khách ăn xong rồi dời.', gate: 'Chừa lối vô cổng Trọ Xanh.' };
  function pointer(canvas) {
    const world = e => DTC.Render.toWorld(canvas, e.clientX, e.clientY);
    const on = () => DTC.Render.where === PLACE && arrange && !DTC.UI.modalOpen && DTC.state && O().own;
    canvas.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0) return;
      ensure();
      const w = world(e), t = tables.find(x => Math.abs(x.x - w.x) <= 20 && w.y >= x.y - 14 && w.y <= x.y + 18);
      if (!t) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (t.row === 2) { DTC.UI.toast('Bàn dưới lòng hẻm kê theo luật Bàn ghế (bảng Quán), không dời được.', 3000); return; }
      if (t.grp) { DTC.UI.toast(WHY.busy, 2500); return; }
      drag = { tid: t.id, gx: w.x - t.x, gy: w.y - t.y, sx: e.clientX, sy: e.clientY, moved: false, x: t.x, y: t.y, to: null, why: '' };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* bỏ qua */ }
    }, true);
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      if (!drag.moved && Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const w = world(e);
      drag.x = Math.round(w.x - drag.gx); drag.y = Math.round(w.y - drag.gy);
      const sl = slotNear(drag.x, drag.y);
      drag.to = sl ? sl.id : null;
      const other = sl && O().tableAt(sl.id), ot = other && tables.find(x => x.id === other);
      drag.why = ot && ot.id !== drag.tid && ot.grp ? 'busy' : '';
    }, true);
    const end = e => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const d = drag; drag = null;
      if (!d.moved || !d.to) return;
      if (d.why) { DTC.UI.toast(WHY[d.why], 2500); return; }
      if (O().move(d.tid, d.to)) { ensure(); DTC.Sound.play('buy'); }
    };
    canvas.addEventListener('pointerup', end, true);
    canvas.addEventListener('pointercancel', e => { if (drag) { drag = null; e.stopImmediatePropagation(); } }, true);
  }
  function setArrange(on) {
    on = !!on && !!DTC.state && O().own && O().hun;
    if (arrange === on) return;
    arrange = on; drag = null; sel = null;
    DTC.emit('oc:arrange', { on });
  }

  DTC.module('OcScene', {
    realtime: true,                 // nhận giây thật: trong quán giờ game chậm mà khách vẫn đi, ăn như cũ (Clock.slow)
    place: PLACE,
    init() {
      DTC.Render.layer('oc-via-he', 10, drawBase, PLACE);
      DTC.Render.layer('oc-nguoi', 20, drawMid, PLACE);
      DTC.Render.layer('oc-toi', 40, drawNight, PLACE);
      DTC.Render.layer('oc-den', 45, drawBulbs, PLACE);
      DTC.Render.layer('oc-mua', 47, drawRain, PLACE);
      DTC.Render.layer('oc-bo-tri', 49, overlay, PLACE);
      DTC.Render.layer('oc-tren', 50, drawTop, PLACE);
      DTC.on('place:change', ({ place }) => { if (place !== PLACE) { reset(); setArrange(false); } });
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { reset(); setArrange(false); });
      DTC.on('oc:layout', () => { layoutKey = ''; });
      pointer(document.getElementById('game'));
    },
    get arrange() { return arrange; },
    set arrange(on) { setArrange(on); },
    get sel() { return sel; },
    update,
    // Bấm trong cảnh: kệ dĩa → bưng · bàn chờ tính tiền → tính · bàn có vỏ → dọn · đất có vỏ → quét
    tap(x, y) {
      if (!O().inside) return false;
      if (O().thue) { DTC.UI.toast('Cho chú Hai thuê chỗ: chú tự bán hết, mình chỉ đứng xem. Muốn phụ bán, chia lời thì hùn với chú (bảng Quán).', 4000); return true; }
      if (arrange) return true;                       // đang bố trí: bấm không bưng / tính / dọn
      ensure();
      const cd = candSpots().find(o => Math.abs(o.x - x) <= 7 && y >= o.y - 30 && y <= o.y + 1);
      if (cd) { DTC.Sound.play('click'); DTC.HireCard.open(cd.c.pid, cd.c.role); return true; }
      // Người thuê đứng chờ chỗ: bấm chọn, rồi bấm bàn
      const pg = groups.find(g => waiting(g) && Math.abs(g.people[0].x - x) <= 8 && y >= g.people[0].y - 28 && y <= g.people[0].y + 3);
      if (pg) { sel = sel === pg ? null : pg; DTC.Sound.play('click'); return true; }
      if (sel) {
        const tb = tables.find(t => Math.abs(t.x - x) <= 22 && y >= t.y - 34 && y <= t.y + 18);
        if (!tb) { sel = null; return true; }
        if (!tableFor(sel, tb)) {
          DTC.UI.toast(tb.dirty && !tb.grp ? 'Bàn còn vỏ ốc, dọn trước đã.' : tb.grp && tb.grp.tenants && tb.grp.tenants.length === tb.grp.n ? (tb.grp.state === 'bill' ? 'Bàn đó đang tính tiền rồi.' : 'Bàn đó hết ghế.') : 'Bàn khách ngoài, ngồi chung kỳ lắm.', 2500);
          return true;
        }
        const g0 = sel, ok = tb.grp ? join(g0, tb.grp) : seatGroup(g0, tb);
        if (ok) { sel = null; DTC.Sound.play('click'); }
        return true;
      }
      const C = A().CART;
      if (x >= C.x - 4 && x <= C.x + C.w + 14 && y >= C.y - 14 && y <= C.y + C.h + C.side + 4) {
        if (ready.length) { addJob({ k: 'serve' }); DTC.Sound.play('click'); return true; }
        return item('bep');
      }
      const tb = tables.find(t => Math.abs(t.x - x) <= 22 && y >= t.y - 34 && y <= t.y + 18);
      if (tb) {
        if (tb.grp && tb.grp.state === 'bill') { addJob({ k: 'pay', g: tb.grp, t: tb }); DTC.Sound.play('click'); return true; }
        if (tb.dirty && !tb.grp) { addJob({ k: 'clean', t: tb }); DTC.Sound.play('click'); return true; }
        if (tb.grp && tb.grp.want > 0 && ready.some(r => r.g === tb.grp)) { addJob({ k: 'serve' }); DTC.Sound.play('click'); return true; }
        if (!tb.grp) return item(Math.abs(x - (tb.x + 7)) < 5 && Math.abs(y - (tb.y - 3)) < 4 ? 'cham' : 'banghe');
        return true;
      }
      if (ground.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 14)) { addJob({ k: 'sweep' }); DTC.Sound.play('click'); return true; }
      const hit = HITS.find(h => h.ok() && x >= h.r[0] && x <= h.r[0] + h.r[2] && y >= h.r[1] && y <= h.r[1] + h.r[3]);
      if (hit) return item(hit.id);
      return false;
    },
    // Nút góc trái dưới (js/ui/oc-panel.js)
    get counts() {
      ensure();
      return { ready: ready.length, bill: groups.filter(g => g.state === 'bill').length, dirty: tables.filter(t => t.dirty && !t.grp).length, ground: ground.length, wait: groups.filter(g => g.state === 'wait').length, sit: groups.filter(g => g.t && g.state !== 'out').length, pick: groups.filter(waiting).length,
        ban: crew['o-ban'].on && !crew['o-ban'].leaving, don: crew['o-don'].on && !crew['o-don'].leaving, cands: candSpots().length };
    },
    serveAll() { const have = me.jobs.filter(j => j.k === 'serve').length + (me.cur && me.cur.k === 'serve' ? 1 : 0); for (let i = have; i < Math.ceil(ready.length / 2); i++) me.jobs.push({ k: 'serve' }); },
    payAll() { for (const g of groups) if (g.state === 'bill') addJob({ k: 'pay', g, t: g.t }); },
    cleanAll() { for (const t of tables) if (t.dirty && !t.grp) addJob({ k: 'clean', t }); },
    sweepAll() { addJob({ k: 'sweep' }); },
    // Nút Xếp chỗ: chọn người thuê chờ lâu nhất (bấm lại thì người kế)
    pickNext() { const L = groups.filter(waiting); if (!L.length) { sel = null; return null; } const i = L.indexOf(sel); sel = L[(i + 1) % L.length]; return sel.call; },
    // Thử nhanh: một người thuê tới (prop, id) đứng chờ chỗ liền
    tenantCome(prop, id) {
      ensure();
      const t = DTC.Props.run(prop, () => DTC.Tenants.get(id)); if (!t) return false;
      const ex = pick(ENTRY), p = person(JSON.parse(JSON.stringify(t.look)), ex, 150);
      p.call = t.call;
      const g = { kind: 'mot', n: 1, people: [p], t: null, state: 'pick', pickT: 0, items: [], got: [], served: 0, want: 0, foodT: 0, firstT: 0, eatT: 0, eat: 0, billT: 0, slowSaid: false, more: false, tenant: id, tenants: [{ prop, id }], call: t.call, waitT: 0, age: 0, tl: { kind: 'mot', n: 1 } };
      groups.push(g);
      return g;
    },
    seat(g, tid) { const t = tables.find(x => x.id === tid); return t ? (t.grp ? join(g, t.grp) : seatGroup(g, t)) : false; },
    // Thử nhanh
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    litter(n) { ensure(); for (let i = 0; i < n; i++) ground.push([rr(100, 400), rr(70, 146), Math.floor(rnd() * 4)]); },
    get groups() { return groups; },
    get tables() { ensure(); return tables; },
    get me() { return me; },
    get chu() { return chu; },
    get crew() { return crew; },
    get stoves() { return stoves; },
    get cookQ() { return cookQ; },
    get ready() { return ready; },
    get done() { return done; },
  });
})();
