// Người trong dãy trọ: đi lại, ra vào cổng, ngủ, nói bong bóng thoại.
// Đây là phần "sống" để nhìn, KHÔNG lưu: mỗi lần mở game, người thuê xuất hiện lại trong phòng mình.
// Dùng Math.random (không dùng số có seed) vì đi lại phụ thuộc tốc độ khung hình, để khỏi làm lệch
// diễn biến chính của ván khi chơi lại bằng ?seed=.
// Muốn thêm việc mới cho người thuê: thêm một hàm vào ACTS và trọng số vào routine (data/tenant-types.js).
// Người xem phòng (visitor) cũng là một "người" ở đây: đi từ hẻm vào, đứng trước phòng trống, đợi chủ trọ.
(function () {
  const D = DTC.data.house, F = D.feet;
  const CP = DTC.CONFIG.people;                       // tốc độ đi, nhịp bước: chỉnh ở config.js
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const MAX_BUBBLES = 2;
  const actors = [];

  const FL = D.floors;
  const roomOf = t => DTC.House.layout(t.room);
  const bedL = room => room.x + (room.apt ? room.half : 0) + D.bed.x;   // căn hộ: giường ở nửa phải (phòng ngủ)
  const bedX = room => bedL(room) + 9;
  // Tầng đang đứng (tầng có chỗ đặt chân gần y nhất) và có đang ở trong phòng không
  const floorAt = y => { let best = 0, bd = 1e9; FL.forEach((f, i) => { const d = Math.min(Math.abs(y - f.feet), Math.abs(y - f.walk)); if (d < bd) { bd = d; best = i; } }); return best; };
  const inRoomY = y => Math.abs(y - FL[floorAt(y)].feet) < 1;
  const roomAt = (x, f) => DTC.House.builtLayouts().find(r => r.floor === f && x >= r.x && x < r.x + r.w);   // căn hộ: bố cục gộp
  const tenantOf = a => a.visitor || DTC.Tenants.get(a.id);     // người xem phòng: hồ sơ người xem
  const night = h => h >= 21.2 || h < 6.3;          // giờ ngủ
  // Sân thượng (Chương 3, có tầng 3): leo thang sắt (D.roofLadder) từ ban công tầng trên cùng, đứng trên mép lan can mái
  const LAD = D.roofLadder;
  const roofFeet = () => DTC.House.roofTop() - 6;
  const roofOpen = () => !!(DTC.state.built.tang3 && DTC.Upkeep.sharedLevel('san-thuong'));
  const ROOF_SEATS = [164, 176, 188, 200, 212];       // chỗ ngồi quanh bàn / ghế nhựa (js/gfx/upgrade-art.js vẽ cùng chỗ)

  function pickWeighted(w) {
    const keys = Object.keys(ACTS).filter(k => (w[k] || 0) > 0);
    let sum = keys.reduce((s, k) => s + w[k], 0), r = rnd() * sum;
    for (const k of keys) { r -= w[k]; if (r <= 0) return k; }
    return keys[0];
  }

  // ----- Đi tới một chỗ: ra hành lang, đổi tầng bằng cầu thang nếu cần, rồi vào phòng -----
  // zone: 'room' | 'corridor'; floor: tầng của chỗ cần tới (mặc định tầng trệt)
  function walk(a, zone, x, then, floor = 0) {
    const pts = [];
    if (a.roof) { a.roof = false; pts.push({ x: LAD.x, y: a.y }, { x: LAD.x, y: FL[LAD.from].walk }); }   // đang trên sân thượng: leo thang xuống trước
    const cf = pts.length ? LAD.from : floorAt(a.y), inRoom = !pts.length && inRoomY(a.y);
    const same = inRoom && zone === 'room' && cf === floor && roomAt(a.x, cf) === roomAt(x, floor);
    if (inRoom && !same) pts.push({ x: a.x, y: FL[cf].walk });
    for (let f = cf; f !== floor && !same;) {                 // (cf: tầng đang đứng; từ sân thượng là tầng có thang)                 // leo / xuống từng tầng qua cầu thang
      const up = floor > f, st = D.stairs.find(s => (up ? s.from === f : s.to === f));
      if (!st) break;
      pts.push({ x: up ? st.x0 : st.x1, y: FL[f].walk });
      f = up ? st.to : st.from;
      pts.push({ x: up ? st.x1 : st.x0, y: FL[f].walk });
    }
    if (zone === 'room') { if (!same) pts.push({ x, y: FL[floor].walk }); pts.push({ x, y: FL[floor].feet }); }
    else pts.push({ x, y: FL[floor].walk });
    a.path = pts;
    a.then = then || null;
  }

  function step(a, dt) {
    const wet = DTC.BigEvents.flooding && !inRoomY(a.y) ? 0.55 : 1;      // ngập: lội nước đi chậm
    const p = a.path[0], dx = p.x - a.x, dy = p.y - a.y, dist = Math.hypot(dx, dy), s = CP.walkSpeed * (CP.walkMul || 1) * dt * (a.hurry ? CP.hurry : 1) * wet;
    if (Math.abs(dx) >= Math.abs(dy)) a.dir = dx > 0 ? 'right' : 'left'; else a.dir = dy > 0 ? 'down' : 'up';
    if (dist <= s) { a.x = p.x; a.y = p.y; a.path.shift(); } else { a.x += dx / dist * s; a.y += dy / dist * s; }
    a.walkT += dt;
    a.frame = [1, 0, 2, 0][Math.floor(a.walkT * (CP.walkMul || 1) / CP.stepSec) % 4];
    if (!a.path.length) { a.frame = 0; a.walkT = 0; }
  }

  // ----- Nói -----
  function say(a, kind, force) {
    if (!force && actors.filter(b => b.bubble).length >= MAX_BUBBLES) return false;
    const t = tenantOf(a);
    const text = DTC.Lines.pick([t.id, t.type], kind, rnd);
    if (!text) return false;
    a.bubble = { text, t: 2.8 };
    a.last = text;
    if (kind === 'vui') a.moodT = { m: 'vui', t: 2.8 };
    if (kind === 'than') a.moodT = { m: rnd() < 0.5 ? 'buon' : 'gian', t: 2.8 };
    DTC.emit('person:say', { id: a.id, text, kind });
    return true;
  }
  // Nói đúng câu cho trước (người xem trả lời khi mặc cả...)
  function sayText(a, text, kind) {
    if (!text) return;
    a.bubble = { text, t: 3 };
    a.last = text;
    if (kind === 'vui') a.moodT = { m: 'vui', t: 3 };
    if (kind === 'than') a.moodT = { m: 'buon', t: 3 };
  }
  // Nói về một hàng xóm mình thân / ghét (quan hệ từ ±2)
  function sayAboutNeighbor(a, t) {
    const others = DTC.Tenants.list().filter(o => o.id !== t.id && Math.abs(DTC.Neighbors.rel(t.id, o.id)) >= 2);
    if (!others.length) return say(a, 'motMinh');
    const o = others[Math.floor(rnd() * others.length)], good = DTC.Neighbors.rel(t.id, o.id) > 0;
    const text = DTC.Lines.pick([t.id, t.type], good ? 'veHangXomTot' : 'veHangXomXau', rnd);
    if (!text) return;
    a.bubble = { text: text.replace('{ai}', o.call).replace(/^./, c => c.toUpperCase()), t: 2.8 };
    a.last = a.bubble.text;
    a.moodT = { m: good ? 'vui' : 'gian', t: 2.8 };
  }
  const moodKind = t => (t.happy >= 70 ? 'vui' : t.happy < 40 ? 'than' : rnd() < 0.4 ? 'than' : 'motMinh');

  // ----- Các việc trong ngày -----
  const ACTS = {
    oPhong(a, t, room) {
      walk(a, 'room', rr(room.x + 30, room.x + room.w - 7), () => {
        a.dir = ['down', 'left', 'right'][Math.floor(rnd() * 3)];
        a.wait = rr(2, 5);
        if (rnd() < 0.35) { if (rnd() < 0.3) sayAboutNeighbor(a, t); else say(a, 'motMinh'); }
      }, room.floor);
    },
    ngoiCua(a, t, room) {
      walk(a, 'corridor', room.x + room.w / 2 + rr(-8, 8), () => {
        a.dir = 'down';
        a.wait = rr(3, 6);
        const mg = DTC.Milestone && DTC.Props.atHome !== false && DTC.Milestone.talkKind();   // Chương 4: vụ anh Quân hỏi mua (chỉ hẻm 47)
        if (mg && rnd() < 0.35) say(a, mg);
        else if (rnd() < 0.5) say(a, moodKind(t));
      }, room.floor);
    },
    phoiDo(a) {
      walk(a, 'corridor', rr(D.yard.x + 8, D.yard.x + D.yard.w - 10), () => {
        a.dir = 'up';
        a.wait = rr(2, 4);
        if (rnd() < 0.25) say(a, 'motMinh');
      });
    },
    raNgoai(a, t, room) {
      const out = (DTC.Tenants.typeOf(t).routine || {}).outSec || [4, 8];
      a.outfit = true;
      if (rnd() < 0.45) say(a, 'diLam');
      walk(a, 'corridor', D.outX, () => {
        a.out = true;
        a.bubble = null;
        a.wait = rr(out[0], out[1]);
        a.then = () => {                              // hết giờ ở ngoài: quay về
          a.out = false;
          room = roomOf(t) || room;                   // đang ở ngoài mà được đổi phòng: về phòng mới
          walk(a, 'room', rr(room.x + 30, room.x + room.w - 7), () => {
            a.outfit = false;
            a.dir = 'down';
            a.wait = rr(1, 2);
            const q = DTC.Quan && rnd() < 0.5 ? DTC.Quan.lineFor(t, rnd) : null;   // dãy KCN: nói về quán cơm (món hôm nay, bao cơm)
            if (q) sayText(a, q, 'vui'); else if (rnd() < 0.5) say(a, 'veNha');
          }, room.floor);
        };
      });
    },
    // Có ghế sân thượng: leo lên ngồi hóng gió, ngắm tàu (chiều tối hay lên), tới giờ ngủ thì leo xuống
    sanThuong(a, t) {
      walk(a, 'corridor', LAD.x, () => {
        const busy = actors.filter(b => b.roof).map(b => b.x), free = ROOF_SEATS.filter(x => !busy.some(b => Math.abs(b - x) < 6));
        const sx = free.length ? free[Math.floor(rnd() * free.length)] : ROOF_SEATS[0] + rr(0, 48);
        a.path = [{ x: LAD.x, y: roofFeet() }, { x: sx, y: roofFeet() }];
        a.roof = true;
        a.then = () => { a.dir = 'down'; a.wait = rr(5, 9); if (rnd() < 0.55) say(a, 'sanThuong'); };
      }, LAD.from);
    },
    tham(a, t) {
      const others = actors.filter(b => b !== a && !b.visitor && !b.leaving && !b.out && !b.sleeping);
      if (!others.length) return ACTS.ngoiCua(a, t, roomOf(t));
      // Thân thì hay ghé, ghét thì ít ghé (quan hệ −10..+10 → trọng số 1..21)
      const w = others.map(b => Math.max(0.5, DTC.Neighbors.rel(a.id, b.id) + 11));
      let r = rnd() * w.reduce((x, y) => x + y, 0), b = others[0];
      for (let i = 0; i < others.length; i++) { r -= w[i]; if (r <= 0) { b = others[i]; break; } }
      const broom = roomOf(tenantOf(b)), rel = DTC.Neighbors.rel(a.id, b.id), N = DTC.CONFIG.neighbors;
      const x = broom.x + broom.w / 2 + (a.x < broom.x ? -10 : 10);
      walk(a, 'corridor', x, () => {
        a.dir = b.x > a.x ? 'right' : 'left';
        a.wait = rr(3, 4.5);
        const kind = rel >= N.love ? 'thanThiet' : rel <= N.hate ? 'caiNhau' : 'chao';
        say(a, kind, true);
        if (kind === 'caiNhau') a.moodT = { m: 'gian', t: 3 };
        if (!b.path.length) { b.dir = a.x > b.x ? 'right' : 'left'; b.wait = Math.max(b.wait, 3); }
        b.reply = 1.3;                                // trả lời sau 1,3 giây
        b.replyKind = kind;
      }, broom.floor);
    },
  };

  // ----- Người xem phòng -----
  // Chỗ đứng: hành lang trước phòng đang để ý; nhiều người cùng xem thì đứng giãn ra
  const spotFloor = v => DTC.House.layout(v.room).floor;
  function spotX(v) {
    const room = DTC.House.layout(v.room);
    const same = DTC.state.viewing.list.filter(o => o.arrived && o.room === v.room);
    const k = Math.max(0, same.indexOf(v));
    return room.x + room.w / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 13;
  }

  function spawnVisitor(v, walkIn) {
    if (actors.some(a => a.id === v.id)) return;
    const away = night(DTC.Clock.hour) || DTC.Clock.hour >= 20.5;
    const a = {
      id: v.id, visitor: v, x: walkIn || away ? D.outX : spotX(v), y: walkIn || away ? F.corridor : FL[spotFloor(v)].walk,
      dir: 'up', frame: 0, walkT: 0, path: [], then: null, wait: rr(0.5, 2),
      out: away, outfit: false, hurry: false, sleeping: false, bubble: null, moodT: null, reply: 0, last: null,
    };
    actors.push(a);
    if (walkIn && !away) {
      walk(a, 'corridor', spotX(v), () => {
        a.dir = 'up';
        a.wait = rr(1.5, 3);
        sayText(a, DTC.Viewing.roomRemark(v, v.room) || DTC.Lines.pick([v.type], 'xemPhong', rnd), 'than');
      }, spotFloor(v));
    }
  }

  function visitorDecide(a) {
    const v = a.visitor, h = DTC.Clock.hour;
    if (night(h) || h >= 20.5) {                          // tối: về, mai quay lại
      if (a.out) { a.wait = 1; return; }
      walk(a, 'corridor', D.outX, () => { a.out = true; a.bubble = null; a.wait = 1; });
      return;
    }
    if (a.out) {
      a.out = false; a.x = D.outX; a.y = F.corridor;
      walk(a, 'corridor', spotX(v), () => { a.dir = 'up'; a.wait = rr(1, 2); }, spotFloor(v));
      return;
    }
    if (Math.abs(a.x - spotX(v)) > 2 || floorAt(a.y) !== spotFloor(v)) { walk(a, 'corridor', spotX(v), null, spotFloor(v)); return; }
    a.dir = rnd() < 0.5 ? 'up' : rnd() < 0.5 ? 'left' : 'right';
    a.wait = rr(2, 4);
    if (rnd() < 0.15) say(a, 'xemPhong');
  }

  function decide(a) {
    if (a.visitor) return visitorDecide(a);
    const t = tenantOf(a);
    if (!t) return;
    const room = roomOf(t), h = DTC.Clock.hour;
    if (night(h)) {
      if (a.sleeping) { a.wait = 0.5; return; }
      if (roomAt(a.x, floorAt(a.y)) === room && inRoomY(a.y) && Math.abs(a.x - bedX(room)) < 1) {
        a.sleeping = true; a.dir = 'down'; a.bubble = null; a.wait = 0.5;
        return;
      }
      walk(a, 'room', bedX(room), null, room.floor);
      return;
    }
    if (a.sleeping) {                                  // sáng: dậy, đứng cạnh giường
      a.sleeping = false;
      a.x = bedX(room) + 18; a.y = room.feet; a.dir = 'down';
      a.wait = rr(0.6, 1.5);
      if (rnd() < 0.3) say(a, 'sang');
      return;
    }
    const w = Object.assign({}, DTC.Tenants.typeOf(t).routine || { oPhong: 1 });
    if (h > 20.3) w.raNgoai = 0;                       // tối rồi không ra ngoài nữa
    // Sân thượng: chiều tối (từ 15 giờ) hay lên, ban ngày thỉnh thoảng. Ngày trong game chỉ 20 giây nên mở sớm cho kịp leo lên
    w.sanThuong = !roofOpen() || h >= 20.6 ? 0 : h >= 15 ? 8 : 0.8;
    if (a.roof && w.sanThuong) { a.wait = rr(3, 6); if (rnd() < 0.25) say(a, 'sanThuong'); return; }
    ACTS[pickWeighted(w)](a, t, room);
  }

  function spawn(t) {
    if (actors.some(a => a.id === t.id) || !t.room || (DTC.Props && DTC.Props.sim)) return;   // Chương 4: người dọn vào dãy vắng chủ (chạy ngầm) không có trong cảnh
    const room = roomOf(t), sleep = night(DTC.Clock.hour);
    actors.push({
      id: t.id, x: sleep ? bedX(room) : rr(room.x + 30, room.x + room.w - 7), y: room.feet,
      dir: 'down', frame: 0, walkT: 0, path: [], then: null, wait: rr(0.3, 2.5),
      out: false, outfit: false, hurry: false, sleeping: sleep, bubble: null, moodT: null, reply: 0, last: null,
    });
  }

  function mood(a, t) {
    if (a.sleeping) return 'ngu';
    if (a.moodT) return a.moodT.m;
    return t.happy >= 70 ? 'vui' : t.happy < 40 ? 'buon' : 'binh';
  }
  // Phụ kiện chỉ mang khi ra đường
  const OUTDOOR = ['mu-bao-hiem'];
  const hideFor = a => (a.outfit ? null : OUTDOOR);

  // ----- Vẽ -----
  function drawPeople(g) {
    for (const a of actors.slice().sort((p, q) => p.y - q.y)) {
      if (a.out || a.sleeping) continue;
      const t = tenantOf(a);
      if (t && t.look) DTC.Sprites.draw(g, t.look, a.x, a.y, a.dir, a.frame, mood(a, t), hideFor(a));
    }
  }

  // Đang ngủ: đầu trên gối, đắp mền
  function drawSleepers(g) {
    for (const a of actors) {
      if (!a.sleeping) continue;
      const t = tenantOf(a), room = roomOf(t), bx = bedL(room);
      const cv = DTC.Sprites.get(t.look, 'down', 0, 'ngu', OUTDOOR);
      const fl = room.bottom;
      g.drawImage(cv, 0, 0, cv.width, 17, bx - 3, fl - 28, cv.width, 17);
      const c = DTC.Palette.ramp(t.look.acc || '#5bb8f0');
      R(g, bx + 1, fl - 13, D.bed.w - 1, 4, c[2]); R(g, bx + 1, fl - 13, D.bed.w - 1, 1, c[1]);
      R(g, bx + 1, fl - 9, D.bed.w - 1, 1, c[3]);
    }
  }
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // Xe máy của shipper đậu trước phòng khi ở nhà
  function drawBikes(g) {
    for (const a of actors) {
      const t = tenantOf(a);
      if (!t || a.visitor || t.type !== 'shipper' || a.out || a.outfit) continue;
      const room = roomOf(t), x = room.x + room.w - 22, y = F.corridor + 1;
      const body = DTC.Palette.ramp(t.look.topColor || '#3f9b5f');
      R(g, x + 1, y - 5, 5, 5, '#2b2b33'); R(g, x + 2, y - 4, 3, 3, '#6b6f78');       // bánh sau
      R(g, x + 14, y - 5, 5, 5, '#2b2b33'); R(g, x + 15, y - 4, 3, 3, '#6b6f78');     // bánh trước
      R(g, x + 4, y - 8, 12, 3, body[2]); R(g, x + 4, y - 8, 12, 1, body[1]);         // thân xe
      R(g, x + 5, y - 10, 6, 2, '#3a2a22');                                            // yên
      R(g, x + 15, y - 12, 1, 5, '#5b5f68'); R(g, x + 14, y - 13, 3, 1, '#2b2b33');    // tay lái
      R(g, x, y - 16, 8, 7, '#d9883e'); R(g, x, y - 16, 8, 1, '#efa65e');              // thùng hàng
    }
  }

  // Bong bóng thoại: khung pixel, đuôi chỉ xuống người nói
  const INK = '#3a2a22';
  function bubble(g, text, x, y, v, placed) {
    g.font = '700 6px "Nunito", sans-serif';
    const w = Math.ceil(g.measureText(text).width + 8), h = 11;
    const bx = Math.round(Math.max(v.left + 2, Math.min(v.right - 2 - w, x - w / 2)));
    let by = Math.round(y - h - 3);
    const hit = r => bx < r.x + r.w && bx + w > r.x && by < r.y + r.h && by + h > r.y;
    for (let k = 0; k < 4 && placed.some(hit); k++) by -= h + 2;
    placed.push({ x: bx, y: by, w, h });
    const tx = Math.round(Math.max(bx + 4, Math.min(bx + w - 4, x)));
    R(g, bx + 1, by + 1, w - 2, h - 2, '#ffffff');
    R(g, bx + 1, by, w - 2, 1, INK); R(g, bx + 1, by + h - 1, w - 2, 1, INK);
    R(g, bx, by + 1, 1, h - 2, INK); R(g, bx + w - 1, by + 1, 1, h - 2, INK);
    R(g, tx - 1, by + h - 1, 3, 1, '#ffffff'); R(g, tx - 2, by + h - 1, 1, 1, INK); R(g, tx + 2, by + h - 1, 1, 1, INK);
    R(g, tx, by + h, 1, 1, '#ffffff'); R(g, tx - 1, by + h, 1, 1, INK); R(g, tx + 1, by + h, 1, 1, INK); R(g, tx, by + h + 1, 1, 1, INK);
    g.textAlign = 'left'; g.fillStyle = INK;
    g.fillText(text, bx + 4, by + 7.8);
  }

  const moodIcon = h => (h >= 80 ? 'tim' : h >= 60 ? 'vui' : h >= 40 ? 'binh' : h >= 25 ? 'buon' : 'gian');

  // Mèo của người nuôi mèo (khi đã lộ): ngồi trước cửa phòng, vẫy đuôi. Số mèo tuỳ người (1–3).
  const CAT = ['#e8a05a', '#3a3a44', '#f4f1ea', '#9a9aa6'];
  function drawCats(g) {
    const t0 = performance.now() / 1000;
    for (const t of DTC.Tenants.list()) {
      if (!(t.revealed || []).includes('nuoi-meo')) continue;
      const room = roomOf(t), n = 1 + (t.id.charCodeAt(t.id.length - 1) % 3);
      for (let k = 0; k < n; k++) {
        const c = CAT[(t.id.length + k) % CAT.length], x = room.x + 8 + k * 9, y = room.walk - 1;
        const tail = Math.floor(t0 * 2 + k) % 2;
        R(g, x, y - 4, 5, 4, c); R(g, x + 3, y - 7, 3, 3, c);               // mình, đầu
        R(g, x + 3, y - 8, 1, 1, c); R(g, x + 5, y - 8, 1, 1, c);           // tai
        R(g, x + 4, y - 6, 1, 1, '#2a1f2d');                                 // mắt
        R(g, x - 1, y - 3 - tail, 1, 2, c);                                  // đuôi
      }
    }
  }

  function drawBubbles(g, v) {
    const placed = [];
    const zz = performance.now() / 1000;
    g.font = '6px "VT323", monospace'; g.textAlign = 'left';
    for (const a of actors) {
      if (!a.sleeping) continue;
      const room = roomOf(tenantOf(a)), k = (zz + a.x * 0.01) % 2;
      g.fillStyle = 'rgba(255, 255, 255, ' + (1 - k / 2) + ')';
      g.fillText('z', bedL(room) + 12 + k * 2, room.bottom - 30 - k * 4);
    }
    for (const a of actors.slice().sort((p, q) => q.y - p.y)) {
      if (a.bubble && !a.out && !a.sleeping) bubble(g, a.bubble.text, a.x, a.y - 27, v, placed);
      else if (!a.visitor && !a.out && !a.sleeping && !a.leaving) {       // biểu tượng tâm trạng nhỏ trên đầu
        const t = tenantOf(a);
        const ic = DTC.Icons.canvas(t.leavingAt != null ? 'vali' : moodIcon(t.happy));
        if (ic) g.drawImage(ic, Math.round(a.x) - 3, Math.round(a.y) - 36);
      }
      else if (a.visitor && !a.out && !a.path.length && !a.leaving) {   // "!" vàng: bấm vào để xem hồ sơ
        const bob = Math.round(Math.sin(zz * 4 + a.x) * 1), x = Math.round(a.x) - 2, y = Math.round(a.y) - 37 + bob;
        R(g, x, y, 5, 8, '#3a2a22'); R(g, x + 1, y + 1, 3, 6, '#ffd166'); R(g, x + 2, y + 2, 1, 2, '#3a2a22'); R(g, x + 2, y + 5, 1, 1, '#3a2a22');
      }
    }
  }

  DTC.module('People', {
    actors,

    init() {
      DTC.on('tenant:in', ({ tenant }) => spawn(tenant));
      DTC.on('viewer:arrive', ({ viewer }) => spawnVisitor(viewer, true));
      DTC.on('tenant:move', ({ tenant }) => {
        const a = this.get(tenant.id);
        if (!a || a.out) return;
        const room = roomOf(tenant);
        a.sleeping = false; a.hurry = false; a.path = []; a.wait = 0;
        walk(a, 'room', rr(room.x + 30, room.x + room.w - 7), () => { a.dir = 'down'; a.wait = rr(1, 2); }, room.floor);
      });
      DTC.on('tenant:out', ({ tenant }) => {
        const a = this.get(tenant.id);
        if (!a) return;
        if (a.out) { actors.splice(actors.indexOf(a), 1); return; }
        a.visitor = { id: tenant.id, type: tenant.type, look: tenant.look, happy: tenant.happy };   // không còn là người thuê
        a.leaving = true; a.sleeping = false; a.hurry = false; a.outfit = true;
        a.path = []; a.wait = 0.8;
        sayText(a, DTC.Lines.pick([tenant.id, tenant.type], tenant.happy >= 50 ? 'donDiVui' : 'donDiBuon', rnd), tenant.happy >= 50 ? 'vui' : 'than');
        a.then = () => walk(a, 'corridor', D.outX, () => actors.splice(actors.indexOf(a), 1));
      });
      DTC.on('viewer:leave', ({ viewer, text, quiet }) => {
        const a = this.get(viewer.id);
        if (!a) return;
        if (a.out || quiet) { actors.splice(actors.indexOf(a), 1); return; }
        a.leaving = true; a.wait = 0;
        sayText(a, text, 'than');
        a.path = []; a.wait = 1.2;
        a.then = () => walk(a, 'corridor', D.outX, () => actors.splice(actors.indexOf(a), 1));
      });
      DTC.on('viewer:accepted', ({ viewer, tenant }) => {
        const a = this.get(viewer.id);
        if (!a) return spawn(tenant);
        a.visitor = null; a.out = false;
        const room = roomOf(tenant);
        if (a.x === D.outX) a.y = F.corridor;
        a.path = []; a.wait = 0;
        sayText(a, DTC.Lines.pick([tenant.type], 'dongY', rnd), 'vui');
        walk(a, 'room', rr(room.x + 30, room.x + room.w - 7), () => { a.dir = 'down'; a.wait = rr(1, 2); }, room.floor);
      });
      DTC.Render.layer('ngu', 12, drawSleepers);
      DTC.Render.layer('xe', 18, drawBikes);
      DTC.Render.layer('meo', 19, drawCats);
      DTC.Render.layer('nguoi', 20, drawPeople);
      DTC.Render.layer('bong-bong', 50, drawBubbles);
    },
    newGame() { this.rebuild(); },
    afterLoad() { this.rebuild(); },
    rebuild() {
      actors.length = 0;
      for (const t of DTC.Tenants.list()) spawn(t);
      for (const v of DTC.Viewing.present()) spawnVisitor(v, false);
    },

    drawBubble: bubble,                 // khu phố (js/gfx/hood-scene.js) vẽ bong bóng thoại cùng kiểu

    // Cho người này nói một câu (giao diện dùng khi mặc cả, thu tiền...)
    say(id, text, kind) { const a = this.get(id); if (a) sayText(a, text, kind); },

    update(dt) {
      for (const a of actors) {
        if (a.bubble && (a.bubble.t -= dt) <= 0) a.bubble = null;
        if (a.moodT && (a.moodT.t -= dt) <= 0) a.moodT = null;
        if (a.reply > 0 && (a.reply -= dt) <= 0 && !a.out && !a.sleeping) {
          const k = a.replyKind === 'chao' || !a.replyKind ? (rnd() < 0.6 ? 'chao' : moodKind(tenantOf(a))) : a.replyKind;
          say(a, k, true);
          if (k === 'caiNhau') a.moodT = { m: 'gian', t: 3 };
          a.replyKind = null;
        }
        // Gặp người mình ghét đứng gần ngoài hành lang: thỉnh thoảng cãi nhau
        if (!a.visitor && !a.leaving && !a.out && !a.sleeping && !a.bubble && !inRoomY(a.y) && rnd() < dt * 0.15) {
          const foe = actors.find(b => b !== a && !b.visitor && !b.out && !b.sleeping && Math.abs(b.x - a.x) < 20 && Math.abs(b.y - a.y) < 4
            && DTC.Neighbors.rel(a.id, b.id) <= DTC.CONFIG.neighbors.hate);
          if (foe) { a.dir = foe.x > a.x ? 'right' : 'left'; say(a, 'caiNhau', true); a.moodT = { m: 'gian', t: 3 }; foe.reply = 1.2; foe.replyKind = 'caiNhau'; }
        }
        // Trời tối: bỏ việc đang làm, đi nhanh về giường (ngày trong game ngắn nên đêm qua rất nhanh)
        if (!a.visitor && !a.hurry && !a.sleeping && !a.out && night(DTC.Clock.hour)) {
          const room = roomOf(tenantOf(a));
          a.hurry = true; a.wait = 0; a.outfit = false;
          walk(a, 'room', bedX(room), () => { a.hurry = false; a.sleeping = true; a.dir = 'down'; a.bubble = null; a.wait = 0.5; }, room.floor);
          continue;
        }
        if (a.path.length) { step(a, dt); continue; }
        if (a.wait > 0) { a.wait -= dt; continue; }
        if (a.then) {
          const f = a.then; a.then = null; f();
          if (!actors.includes(a) || a.path.length || a.wait > 0) continue;   // đã ra khỏi cổng và biến mất thì thôi
        }
        decide(a);
      }
    },

    // Bấm trúng người (ưu tiên người đứng trước)
    tap(x, y) {
      for (const a of actors.slice().sort((p, q) => q.y - p.y)) {
        if (a.out || a.leaving) continue;
        let hit;
        if (a.sleeping) {
          const rm = roomOf(tenantOf(a)), bx = bedL(rm);
          hit = x >= bx && x < bx + D.bed.w && y >= rm.bottom - 26 && y < rm.bottom;
        } else hit = Math.abs(x - a.x) <= 7 && y >= a.y - 26 && y <= a.y + 1;
        if (hit) { DTC.emit(a.visitor ? 'viewer:tap' : 'person:tap', { id: a.id }); return true; }
      }
      return false;
    },

    get(id) { return actors.find(a => a.id === id); },
    isOut(id) { const a = this.get(id); return !!a && (a.out || a.outfit); },
    sleeping(id) { const a = this.get(id); return !!a && a.sleeping; },
    lastLine(id) { const a = this.get(id); return a ? a.last : null; },
    mood(id) { const a = this.get(id); return a ? mood(a, tenantOf(a)) : 'binh'; },
    // Đèn phòng bật khi tối và người thuê đang ở nhà, còn thức
    lampOn(roomId) {
      return actors.some(a => !a.visitor && tenantOf(a).room === roomId && !a.out && !a.sleeping) && DTC.Clock.hour >= 17.5 && !DTC.BigEvents.lightsOut;   // mất điện: tối thui
    },
  });
})();
