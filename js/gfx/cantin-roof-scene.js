// Cảnh sân thượng tối (js/systems/cantin-roof.js, hình js/gfx/cantin-roof-art.js). Cùng place 'cantin' với js/gfx/cantin-scene.js: bật CantinRoofScene.on thì
//   vẽ sân thượng, căn tin dưới vẫn chạy (khách vẫn tới, chờ lâu thì bỏ đi) nhưng không vẽ, không bấm. Nút Sân thượng / Xuống ở thanh dưới (js/ui/cantin-panel.js).
//   Khách (giây thật, không lưu): ra khỏi thang máy (tum thang tường trái) → xếp hàng trước quầy bar → mình bấm khách / quầy (hoặc nút Pha): thu tiền + pha luôn
//   → tìm chỗ (want: gờ lan can ngắm phố 'view' hay bàn 4 'ban'), hết chỗ thì xuống → ngồi sit giây → để ly lại (bấm bàn / gờ để dọn) → về thang máy.
//   Chờ quá waitQueue giây chưa tới lượt thì bỏ về. Đóng cửa thì ai cũng về. Trời đổi theo giờ, tàu metro chạy ngang trên cầu xa, dây bóng đèn sáng từ chạng vạng.
// Lớp vẽ (place 'cantin', chỉ khi on): 10.55 trời · 10.6 phố + sân vẽ sẵn, tàu, cửa thang · 20.5 bàn ghế, người (xếp theo y) · 45.5 đêm + đèn · 50.6 bong bóng, tiền
(function () {
  const PLACE = 'cantin';
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const A = () => DTC.CantinRoofArt;
  const D = () => DTC.data.cantin.roof;
  const RF = () => DTC.CantinRoof;
  const SPEED = 52;
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const HPS = () => { const T = DTC.CONFIG.time; return (T.dayTo - T.dayFrom) / T.secPerDay; };
  const hour = () => DTC.Clock.hour;

  // ----- Chỗ -----
  const DOOR = [21, 152], OUT = [21, 160], CORR = [104, 160], HUB = [104, 112];
  const OWNER = { x: 40, y: 58 };
  const QUEUE = [[42, 86], [56, 88], [70, 90], [84, 92], [96, 96]];
  const WAITS = [[52, 150], [62, 156], [48, 164], [68, 146], [76, 160], [58, 140], [80, 152]];
  let on = false, seats = [], tables = [];
  function build() {
    const Q = D();
    tables = Q.tables.map(t => Object.assign({}, t, { kind: Q.types[t.type].kind }));
    seats = tables.flatMap(t => Q.types[t.type].seats.map(([dx, dy, dir], i) => {
      const x = t.x + dx, y = t.y + dy, L = Q.lanes;
      const ly = dir === 'up' ? L.find(v => v > y + 2) : [...L].reverse().find(v => v < t.y - 8);
      return { t, i, x, y, dir, ly: ly != null ? ly : L[L.length - 1], who: null, dirty: false };
    }));
  }
  const route = s => [HUB, [HUB[0], s.ly], [s.x, s.ly], [s.x, s.y]];
  const free = s => !s.who && !s.dirty;
  function findSeats(kind, n) {
    for (const w of D().kinds[kind].want) {
      const ts = tables.filter(t => t.kind === w).map(t => ({ t, f: seats.filter(s => s.t === t && free(s)), busy: seats.some(s => s.t === t && (s.who || s.dirty)) }))
        .filter(o => o.f.length >= n).sort((a, b) => a.busy - b.busy || rnd() - 0.5);
      if (ts.length) return ts[0].f.slice(0, n);
    }
    return null;
  }

  // ----- Khách -----
  const people = [], floats = [], coins = [];
  let acc = 0, serveQ = 0, serveT = 0, ownerT = 0, liftOpen = 0;
  const queued = () => people.filter(p => p.state === 'queue').sort((a, b) => a.slot - b.slot);
  const inline = () => people.filter(p => p.state === 'queue' || p.state === 'in').length;
  const members = p => p.grp || [p];
  function say(p, text, t = 2.2) { p.bubble = { text, t }; }
  function float(text, x, y, money, bad) { floats.push({ text, x, y, t: 1.4, money, bad }); }
  function newPerson(kind) {
    const K = D().kinds[kind];
    return { look: DTC.Looks.random(pick(K.looks), rnd), x: DOOR[0] + rr(-3, 3), y: DOOR[1], path: [], state: 'in', w: 0, kind, n: 1, lead: true, grp: null, seat: null, sit: 0, sat: 0, item: null, snack: false, dir: 'down', frame: 0, walkT: 0, bubble: null, slot: 0, saidT: rr(1.5, 3) };
  }
  function pickKind() {
    const K = D().kinds, ids = Object.keys(K);
    let r = rnd() * ids.reduce((a, k) => a + K[k].share, 0);
    for (const k of ids) { r -= K[k].share; if (r <= 0) return k; }
    return ids[0];
  }
  function spawn() {
    if (inline() >= D().queueMax) { RF().note('wait'); const p = newPerson('mot'); p.state = 'peek'; p.path = [OUT]; people.push(p); return; }
    const kind = pickKind(), K = D().kinds[kind], n = Math.round(rr(K.n[0], K.n[1] + 0.99) - 0.49);
    const lead = newPerson(kind);
    lead.n = n; lead.slot = Math.min(inline(), QUEUE.length - 1);
    lead.path = [OUT, CORR, HUB, QUEUE[lead.slot]];
    people.push(lead);
    if (n > 1) {
      lead.grp = [lead];
      const used = people.filter(x => x.state === 'wait').length;
      for (let i = 1; i < n; i++) {
        const m = newPerson(kind);
        m.lead = false; m.state = 'wait'; m.x += i * 2;
        m.path = [OUT, WAITS[(used + i - 1) % WAITS.length]];
        m.look = DTC.Looks.random(pick(K.looks), rnd);
        lead.grp.push(m); m.grp = lead.grp;
        people.push(m);
      }
    }
  }
  // Xếp lại chỗ đứng: cả người đang xếp hàng lẫn người đang đi tới hàng (khỏi hai người chung một chỗ)
  function reslot() {
    people.filter(p => p.state === 'queue' || p.state === 'in').sort((a, b) => a.slot - b.slot).forEach((p, i) => {
      p.slot = i; const q = QUEUE[Math.min(i, QUEUE.length - 1)];
      if (p.state === 'queue' || !p.path.length) p.path = [q]; else p.path[p.path.length - 1] = q;
    });
  }
  function out(p, line) {
    for (const m of members(p)) {
      if (m.seat) { m.seat.who = null; m.seat.dirty = true; m.seat = null; }
      const from = m.state === 'sit' || m.state === 'toSeat' ? [...(m.back || [])] : [];
      m.state = 'out'; m.bubble = null; m.item = null;
      m.path = [...from, HUB, CORR, OUT, DOOR];
    }
    if (line) say(p, line);
    reslot();
  }
  // Mình bấm: người đầu hàng gọi món cho cả nhóm, trả tiền, pha xong tìm chỗ (hết chỗ thì xuống)
  function serve() {
    const head = queued()[0];
    if (!head) return false;
    ownerT = 0.35;
    const grp = members(head), K = D().kinds[head.kind];
    const spots = findSeats(head.kind, grp.length);
    if (!spots) { RF().note('full', grp.length); out(head, pick(D().lines.kin)); return true; }
    let sum = 0;
    for (const m of grp) { m.item = RF().pickDrink(head.kind, rnd); sum += RF().sell(m.item); }
    if (K.snackP && rnd() < K.snackP) { head.snack = true; sum += RF().sell(RF().snackId); }
    DTC.Sound.play('coin');
    float('+' + DTC.util.money(sum), head.x, head.y - 34, true, false);
    for (let i = 0; i < 3; i++) coins.push({ x: head.x, y: head.y - 30, vx: rr(-30, 30), vy: rr(-50, -20), t: 0.7 });
    RF().guest(grp.length);
    const sit = rr(K.sit[0], K.sit[1]);
    grp.forEach((m, i) => {
      const s = spots[i], r = route(s);
      s.who = m; m.seat = s; m.state = 'toSeat'; m.sit = sit; m.sat = 0;
      m.back = r.slice(1).reverse();
      m.path = m.lead ? [...r] : [CORR, ...r];
    });
    reslot();
    return true;
  }
  function clean(t, quiet) {
    const d = seats.filter(s => s.t === t && s.dirty);
    if (!d.length) return false;
    for (const s of d) s.dirty = false;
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
      p.walkT += dt; p.frame = Math.floor(p.walkT / (DTC.CONFIG.people.stepSec || 0.1)) % 2 + 1;
      return false;
    }
    p.frame = 0;
    return true;
  }

  // ----- Tàu metro trên cầu xa -----
  const trains = [];
  let trainT = 3;
  function updateTrains(dt) {
    if ((trainT -= dt) <= 0) {
      trainT = rr(6, 10);
      const dir = rnd() < 0.5 ? 1 : -1;
      trains.push({ dir, x: dir > 0 ? -10 : A().W + 10 });
      const sitting = people.filter(p => p.state === 'sit' && p.lead && !p.bubble);
      if (sitting.length && rnd() < 0.5) say(pick(sitting), 'Nhìn kìa, tàu metro chạy ngang!');
    }
    for (const t of trains.slice()) { t.x += t.dir * 70 * dt; if (t.x < -110 || t.x > A().W + 110) trains.splice(trains.indexOf(t), 1); }
  }

  function update(dt) {
    if (!on || !DTC.state) return;
    updateTrains(dt);
    const open = RF().open(), Q = D();
    acc += RF().rate() * HPS() * dt;
    while (acc >= 1) { acc -= 1; spawn(); }
    if (serveQ > 0) { serveT -= dt; if (serveT <= 0) { serveQ--; serveT = 0.25; if (!serve()) serveQ = 0; } }
    if (ownerT > 0) ownerT -= dt;
    if (!open) for (const p of people) if (p.lead && ['queue', 'sit', 'toSeat', 'in'].includes(p.state)) out(p, p.state === 'sit' ? pick(Q.lines.dong) : null);
    const near = people.some(p => Math.hypot(p.x - DOOR[0], p.y - DOOR[1]) < 12);
    liftOpen = Math.max(0, Math.min(1, liftOpen + (near ? 3 : -2) * dt));
    for (const p of people.slice()) {
      if (p.bubble && (p.bubble.t -= dt) <= 0) p.bubble = null;
      const at = walk(p, dt);
      if (p.state === 'in') { if (at) { p.state = 'queue'; p.dir = p.slot === 0 ? 'up' : 'left'; } }
      else if (p.state === 'peek' && at) { say(p, pick(Q.lines.lau)); p.state = 'out'; p.path = [DOOR]; }
      else if (p.state === 'wait' && at) p.dir = 'up';
      else if (p.state === 'queue') {
        if (at) p.dir = p.slot === 0 ? 'up' : 'left';
        p.w += dt;
        if (p.w > Q.waitQueue) { RF().note('wait', p.n); float('−' + p.n + ' khách', p.x, p.y - 34, false, true); out(p, pick(Q.lines.lau)); }
      } else if (p.state === 'toSeat' && at) { p.state = 'sit'; p.dir = p.seat.dir; }
      else if (p.state === 'sit' && p.lead) {
        p.sat += dt;
        if ((p.saidT -= dt) <= 0) { p.saidT = 99; if (rnd() < 0.5) say(p, pick(Q.lines.ngoi), 2.4); }
        if (p.sat >= p.sit) { if (!p.bubble && rnd() < 0.25) say(p, pick(Q.lines.vui)); out(p); }
      } else if (p.state === 'out' && at) people.splice(people.indexOf(p), 1);
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= 12 * dt; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }
  function reset() { people.length = 0; floats.length = 0; coins.length = 0; trains.length = 0; acc = 0; serveQ = 0; for (const s of seats) s.who = null; }

  // ----- Vẽ -----
  let roomCv = null;
  const night = () => { const h = hour(); return h > 18.2 ? Math.min(1, (h - 18.2) / 1.6) : 0; };
  function drawSky(g) {
    if (!on) return;
    R(g, -400, -200, A().W + 800, 600, '#141a2c');
    A().sky(g, hour());
  }
  function drawBase(g) {
    if (!on) return;
    if (!roomCv) roomCv = A().room();
    g.drawImage(roomCv, 0, -A().OY);
    for (const t of trains) A().train(g, t.x, t.dir);
    if (Math.floor(performance.now() / 700) % 2) R(g, 222, -27, 1, 1, '#ff4a4a');                   // đèn chóp Landmark
    A().lift(g, liftOpen);
  }
  function seatSpot(s) {
    const t = s.t;
    if (t.type === 'ledge') return [s.x, t.y - 6];
    if (s.dir === 'right') return [t.x - 6, t.y - 2];
    if (s.dir === 'left') return [t.x + 6, t.y - 2];
    if (s.dir === 'down') return [s.x, t.y - 4];
    return [s.x, t.y + 1];
  }
  function drawMid(g) {
    if (!on) return;
    const list = [], L = DTC.data.cantin.roof.menu;
    for (const t of tables) list.push({ y: t.type === 'ledge' ? t.y - 1 : t.y + 6, f: () => {
      if (t.type === 'ledge') A().ledge(g, t.x, t.y); else { A().table(g, t.x, t.y); if (hour() >= 17.6) A().lamp(g, t.x + 8, t.y - 3, performance.now() / 1000 + t.x); }
      for (const s of seats) {
        if (s.t !== t) continue;
        const [x, y] = seatSpot(s);
        if (s.who && s.who.state === 'sit' && s.who.item) A().drink(g, x, y, L[s.who.item]);
        else if (s.dirty) A().dirty(g, x, y);
      }
      if (t.type === 'ban' && seats.some(s => s.t === t && s.who && s.who.state === 'sit' && s.who.snack)) A().drink(g, t.x, t.y - 1, L[RF().snackId]);
    } });
    for (const s of seats) {
      if (s.t.type === 'ledge') list.push({ y: s.y - 0.5, f: () => A().stool(g, s.x, s.y) });
      else { list.push({ y: s.y - 0.5, f: () => A().chair(g, s) }); list.push({ y: s.y + 0.5, f: () => A().chairBack(g, s) }); }
    }
    for (const p of people) list.push({ y: p.y, f: () => {
      DTC.Sprites.draw(g, p.look, p.x, p.y, p.dir, p.frame, p.state === 'queue' && p.w > D().waitQueue * 0.6 ? 'gian' : 'vui');
      if (p.state === 'toSeat' && p.item) A().drink(g, p.x + 4, p.y - 12, D().menu[p.item]);
    } });
    list.push({ y: OWNER.y, f: () => DTC.Sprites.draw(g, DTC.Profile.look, OWNER.x, OWNER.y + (ownerT > 0 ? 1 : 0), 'down', 0, queued().length > 3 ? 'binh' : 'vui') });
    list.sort((a, b) => a.y - b.y);
    for (const o of list) o.f();
  }
  // Quầng sáng tròn kiểu pixel (từng hàng một, cộng sáng 'lighter'), 3 vòng đậm dần vào giữa
  function glow(g, x, y, rx, ry, rgb, a) {
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(' + rgb + ', ' + a.toFixed(3) + ')';
    for (let i = 3; i >= 1; i--) {
      const X = rx * i / 3, Y = Math.max(1, Math.round(ry * i / 3));
      for (let dy = -Y; dy <= Y; dy++) { const w = Math.floor(X * Math.sqrt(1 - (dy / (Y + 0.5)) ** 2)); g.fillRect(Math.round(x) - w, Math.round(y) + dy, w * 2 + 1, 1); }
    }
    g.globalCompositeOperation = 'source-over';
  }
  function drawNight(g) {
    if (!on) return;
    const k = night(), t = performance.now() / 1000, lit = hour() >= 17.6;
    if (k > 0) {
      g.fillStyle = 'rgba(12, 16, 46, ' + (0.6 * k).toFixed(3) + ')'; g.fillRect(-40, 33, A().W + 80, A().H - 33);
      const W = '255, 190, 110';
      for (let x = 9; x < 268; x += 20) glow(g, x, 46, 13, 7, W, 0.05 * k);                         // đèn dây hắt xuống sàn sát lan can
      glow(g, 40, 64, 46, 18, '255, 175, 85', 0.08 * k);                                                          // quầy bar
      glow(g, 14, 46, 10, 10, '120, 200, 255', 0.07 * k);                                            // tủ mát
      glow(g, 21, 132, 14, 9, '255, 224, 160', 0.08 * k);                                            // trên cửa thang máy
      for (const tb of tables) if (tb.type !== 'ledge') {                                            // đèn bàn
        const fl = 0.85 + 0.15 * Math.sin(t * 9 + tb.x) * Math.sin(t * 5.3 + tb.y);
        glow(g, tb.x + 8, tb.y - 4, 26, 15, '255, 160, 70', 0.085 * k * fl);
      }
      for (let x = 30; x < 290; x += 52) glow(g, x, 196, 22, 6, '255, 150, 90', 0.05 * k);            // ánh phố hắt lên gờ
    }
    A().bulbs(g, t, lit);
  }
  function drawTop(g, v) {
    if (!on) return;
    const placed = [], zz = performance.now() / 1000;
    for (const p of people) {
      if (p.state === 'queue') {
        const k = Math.max(0, 1 - p.w / D().waitQueue), bx = Math.round(p.x) - 4, by = Math.round(p.y) - 28;
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.2 ? '#ffd166' : '#e5534b');
        if (p.n > 1) { g.font = '6px ' + TEXT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#3a2a22'; g.strokeText('×' + p.n, p.x, by - 1); g.fillStyle = '#fff4d8'; g.fillText('×' + p.n, p.x, by - 1); }   // số người cả nhóm, trên thanh chờ
      }
      if (p.bubble) DTC.People.drawBubble(g, p.bubble.text, p.x, p.y - 30, v, placed);
    }
    for (const t of tables) {
      if (!seats.some(s => s.t === t && s.dirty)) continue;
      const y = t.y - (t.type === 'ledge' ? 16 : 18) + Math.round(Math.sin(zz * 5 + t.x));
      R(g, t.x - 7, y, 14, 8, '#3a2a22'); R(g, t.x - 6, y + 1, 12, 6, '#fff4c2');
      g.font = '6px ' + TEXT; g.textAlign = 'center'; g.fillStyle = '#b0444f'; g.fillText('DỌN', t.x, y + 6);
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
    if (!RF().open()) {
      const o = RF().hours, x = A().W / 2, y = 120;
      R(g, x - 44, y - 12, 88, 22, '#3a2a22'); R(g, x - 43, y - 11, 86, 20, '#fff4c2');
      g.font = '8px ' + TEXT; g.fillStyle = '#b0444f'; g.fillText('CHƯA MỞ CỬA', x, y - 2);
      g.font = '6px ' + TEXT; g.fillStyle = '#5a4636'; g.fillText('Sân thượng mở ' + o[0] + 'h – ' + o[1] + 'h', x, y + 6);
    }
    // bảng ▼ XUỐNG trên tum thang
    R(g, 8, 108, 26, 8, '#3a2a22'); R(g, 9, 109, 24, 6, '#ffd166');
    g.font = '6px ' + TEXT; g.fillStyle = '#5a3a1e'; g.fillText('▼ XUỐNG', 21, 114);
  }

  function setOn(v) {
    v = !!v && !!DTC.state && RF() && RF().built && DTC.Render.where === PLACE;
    if (v === on) return;
    if (v && DTC.CantinScene && DTC.CantinScene.arrange) DTC.CantinScene.arrange = false;
    on = v;
    reset();
    if (on && !seats.length) build();
    DTC.emit('cantinRoof:view', { on });
  }

  DTC.module('CantinRoofScene', {
    place: PLACE,
    init() {
      DTC.Render.layer('roof-troi', 10.55, drawSky, PLACE);
      DTC.Render.layer('roof-san', 10.6, drawBase, PLACE);
      DTC.Render.layer('roof-nguoi', 20.5, drawMid, PLACE);
      DTC.Render.layer('roof-dem', 45.5, drawNight, PLACE);
      DTC.Render.layer('roof-tren', 50.6, drawTop, PLACE);
      DTC.on('place:change', () => setOn(false));
      for (const ev of ['game:new', 'game:loaded', 'prop:change', 'month:end']) DTC.on(ev, () => setOn(false));
      build();
    },
    update(dt) { update(dt); },
    tap(x, y) {
      if (!on) return false;
      if (x >= 6 && x <= 36 && y >= 104 && y <= 152) { DTC.Sound.play('click'); setOn(false); return true; }   // bấm thang máy: xuống căn tin
      const hit = p => Math.abs(p.x - x) <= 8 && y >= p.y - 30 && y <= p.y + 2;
      if (queued().length && (queued().some(hit) || (x >= 4 && x <= 78 && y >= 34 && y <= 76))) return serve() || true;
      const t = tables.find(t => Math.abs(t.x - x) <= 16 && y >= t.y - 14 && y <= t.y + 16);
      if (t && clean(t)) return true;
      if (people.some(p => p.state === 'sit' && hit(p))) { DTC.UI.toast('Khách đang ngồi ngắm phố. Về rồi để ly lại: bấm bàn để dọn.', 2500); return true; }
      return true;                                                                                 // trên sân thượng: không bấm xuyên xuống căn tin
    },
    get on() { return on; },
    set on(v) { setOn(v); },
    setOn,
    get counts() { return { queue: queued().length, dirty: tables.filter(t => seats.some(s => s.t === t && s.dirty)).length, sit: people.filter(p => p.state === 'sit').length, seats: seats.length }; },
    serveAll() { serveQ = queued().length; serveT = 0; },
    cleanAll() { let n = 0; for (const t of tables) if (clean(t)) n++; return n; },
    rush(n) { for (let i = 0; i < n; i++) spawn(); },
    get people() { return people; },
    get debug() { return { people: people.map(p => p.kind + ':' + p.state + (p.path.length ? '*' : '') + ' w' + p.w.toFixed(1)), seats: seats.map(s => s.t.id + (s.who ? 'x' : s.dirty ? 'd' : '.')).join(' ') }; },
  });
})();
