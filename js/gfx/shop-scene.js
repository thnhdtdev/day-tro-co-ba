// Cảnh tiệm tạp hoá của chủ trọ (nhà sát cổng): mặt tiền, kệ hàng vơi / đầy theo hàng còn, chủ trọ đứng quầy,
// khách tới quầy chờ tính tiền, xe giao hàng. Chỉ để nhìn, KHÔNG lưu (khách đang chờ mất khi tải lại), dùng Math.random.
//   - Khách: người qua đường, hoặc người thuê đang đi ngoài (ghé mua rồi đi thẳng về phòng: giữ chân People, xong thì trả lại).
//   - Đứng ở quầy: đồng xu trên đầu + thanh chờ. Bấm vào khách → tính tiền (Shop.sell). Chờ lâu quá → bỏ đi.
//   - Bấm chỗ khác trên tiệm → mở bảng tiệm (js/ui/shop-panel.js). Tính hết: checkoutAll().
// Lớp vẽ: 20 khách · 45 đèn tiệm ban đêm · 50 bong bóng, đồng xu, tiền bay lên
(function () {
  const H = DTC.data.house;
  const SD = () => DTC.data.shop;
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const rnd = Math.random;
  const rr = (a, b) => a + rnd() * (b - a);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const TEXT = '"VT323", monospace';
  const Y = 168;                                 // chỗ khách đứng trước quầy
  const SPEED = 40;
  const lot = () => H.lots[H.shopLot];
  const counterX = () => { const L = lot(); return L.x + L.w - 28; };          // chủ trọ đứng sau quầy, khách đứng trước
  const spotX = i => counterX() - 13 - i * 13;                               // khách đứng lệch trái quầy cho khỏi che chủ trọ

  const customers = [];      // { look, x, y, to, state: 'in'|'wait'|'out', wait, max, basket, tenant, dir, frame, walkT, bubble }
  const floats = [];         // tiền bay lên: { text, x, y, t, good }
  let shipper = null, nextIn = 2;

  // ---------- Mặt tiền ----------
  function front(g, L, gy) {
    const P = DTC.HoodScene.parts, x0 = L.x + 4, w = L.w - 10, iy = gy + 9, fl = H.floorY;
    P.sign(g, x0, gy - 3, w, 7, '#c8443a', '#8a2f2a', '#ffd166', 'TẠP HOÁ HẺM 47');
    P.awning(g, x0 - 1, gy + 4, w + 2, '#e5534b', '#f4f1ea');
    const paper = (text, color) => {
      const px = x0 + (w >> 1) - 15, py = iy + 3;
      R(g, px, py, 30, 9, '#f4f1ea'); R(g, px, py, 30, 1, '#d9d3c4'); R(g, px + 14, py - 1, 2, 1, '#c9c2b0');
      g.font = '5px ' + TEXT; g.textAlign = 'center'; g.fillStyle = color;
      g.fillText(text, px + 15, py + 7);
    };
    if (!DTC.Shop.opened) { P.shutter(g, x0, iy, w, fl - iy); paper('SẮP MỞ CỬA', '#c8443a'); return true; }
    if (!DTC.Shop.selling) { P.shutter(g, x0, iy, w, fl - iy); paper('6:00 – 22:00', '#3a2a22'); return true; }
    R(g, x0, iy, w, fl - iy, '#4a3a32');
    // Kệ hàng: 3 tầng, mỗi tầng 2 món; số hàng vẽ theo còn bao nhiêu so với kệ chứa
    const items = SD().items, cx = counterX() - 9, sw = Math.floor((cx - x0 - 4) / 2);
    for (let row = 0; row < 3; row++) {
      const y = iy + 2 + row * 5;
      R(g, x0 + 1, y + 3, cx - x0 - 2, 1, '#8b5a3c');
      for (let c = 0; c < 2; c++) {
        const it = items[row * 2 + c];
        if (!it) continue;
        const m = DTC.ShopArt.mini(it.id), slots = Math.floor((sw - 1) / (m.width + 1)), n = Math.ceil(slots * DTC.Shop.stock(it.id) / it.cap);
        for (let i = 0; i < n; i++) g.drawImage(m, x0 + 2 + c * sw + i * (m.width + 1), y + 3 - m.height);   // hình nhỏ từng món (js/gfx/shop-art.js)
      }
    }
    // Chủ trọ đứng sau quầy, quầy che chân; hũ kẹo trên quầy
    DTC.Sprites.draw(g, DTC.Profile.look, counterX(), fl - 2, 'down', 0, waiting().length ? 'binh' : 'vui');
    R(g, cx, fl - 7, 18, 7, '#b07a45'); R(g, cx, fl - 7, 18, 1, '#d6a86e');
    R(g, cx + 12, fl - 11, 4, 4, '#bfe3f0'); R(g, cx + 13, fl - 9, 2, 2, '#e5534b'); R(g, cx + 12, fl - 12, 4, 1, '#e8833a');
    // Bịch bánh treo dưới mái hiên
    for (let i = 0; i < 6; i++) { const it = items[(i + 2) % items.length]; if (DTC.Shop.stock(it.id) > 0) R(g, x0 + 3 + i * 4, iy, 2, 3 + (i % 2), it.color); }
    // Két nước trước tiệm (còn nước ngọt thì đầy)
    const full = DTC.Shop.stock('ngot') > 0 ? 2 : 1;
    for (let s = 0; s < full; s++) {
      const y = fl + 5 - s * 4;
      R(g, x0 + 1, y, 10, 4, '#3d6fa8'); R(g, x0 + 1, y, 10, 1, '#5b8fc8');
      for (let i = 0; i < 4; i++) R(g, x0 + 2 + i * 2.5, y - 1, 1, 1, '#e5534b');
    }
    return true;
  }

  // ---------- Khách ----------
  const waiting = () => customers.filter(c => c.state === 'wait');
  function basket() {
    const items = SD().items.slice(), out = [], k = Math.floor(rr(SD().lines[0], SD().lines[1] + 1));
    for (let i = 0; i < k && items.length; i++) {
      const sum = items.reduce((a, x) => a + x.pop, 0);
      let r = rnd() * sum, it = items[0];
      for (const x of items) { r -= x.pop; if (r <= 0) { it = x; break; } }
      items.splice(items.indexOf(it), 1);
      out.push({ id: it.id, n: Math.floor(rr(it.qty[0], it.qty[1] + 1)) });
    }
    return out;
  }
  function spawn() {
    const busy = new Set(customers.map(c => c.tenant).filter(Boolean));
    let look = null, tenant = null;
    if (rnd() < SD().tenantChance) {
      const outs = DTC.People.actors.filter(a => a.out && !a.visitor && !a.leaving && !busy.has(a.id) && DTC.Tenants.get(a.id));
      if (outs.length) { const a = pick(outs); tenant = a.id; look = DTC.Tenants.get(a.id).look; a.wait = 1e6; }   // giữ chân: chưa cho về phòng
    }
    if (!look) look = DTC.Looks.random(pick(['sinh-vien', 'van-phong', 'shipper', 'huu-tri', 'cong-nhan', 'ban-online']), rnd);
    customers.push({ look, tenant, x: H.outX, y: Y + Math.round(rr(-1, 1)), to: null, state: 'in', wait: 0, max: SD().patience * rr(0.85, 1.15),
      basket: basket(), dir: 'right', frame: 0, walkT: 0, bubble: null });
  }
  function leave(c, text) {
    c.state = 'out';
    c.to = H.outX;
    if (text) c.bubble = { text, t: 2.4 };
  }
  // Xong việc ở tiệm: người thuê đi thẳng về phòng (trả lại cho People), người qua đường đi ra đầu hẻm
  function release(c) {
    const a = c.tenant && DTC.People.get(c.tenant);
    if (a && a.out) { a.x = c.x; a.y = 170; a.wait = 0; return true; }
    return false;
  }
  function done(c) {
    customers.splice(customers.indexOf(c), 1);
    if (!release(c) && c.tenant) { const a = DTC.People.get(c.tenant); if (a) a.wait = 0; }
  }

  function checkout(c) {
    if (!c || c.state !== 'wait') return null;
    const r = DTC.Shop.sell(c.basket, c.tenant);
    const L = SD().say;
    if (!r.amount) { leave(c, pick(L.het)); DTC.Sound.play('click'); return r; }
    floats.push({ text: '+' + DTC.util.moneyShort(r.amount), x: c.x, y: c.y - 30, t: 1.4, good: true });
    DTC.Sound.play('coin');
    c.state = 'paid'; c.wait = 0.5;
    c.bubble = { text: r.miss.length ? pick(L.thieu).replace('{mon}', r.miss[0].name.toLowerCase()) : pick(L.tra), t: 2.2 };
    return r;
  }

  function update(dt) {
    const s = DTC.state;
    if (!s || !s.shop) return;
    const h = DTC.Clock.hour, SDD = SD();
    // Khách mới: giờ mở cửa, khoảng cách trung bình theo số khách mỗi ngày
    if (DTC.Shop.selling && h < SDD.lastIn && (nextIn -= dt) <= 0) {
      const openSec = (SDD.lastIn - SDD.open[0]) / (DTC.CONFIG.time.dayTo - DTC.CONFIG.time.dayFrom) * DTC.CONFIG.time.secPerDay;
      nextIn = openSec / Math.max(0.5, DTC.Shop.rate) * rr(0.5, 1.5);
      const queued = customers.filter(c => c.state === 'in' || c.state === 'wait').length;
      if (queued >= SDD.queue) DTC.Shop.lost('dong');
      else spawn();
    }
    // Xếp hàng: người tới trước đứng sát quầy
    let i = 0;
    for (const c of customers) if (c.state === 'in' || c.state === 'wait') c.to = spotX(i++);
    for (const c of customers.slice()) {
      if (c.bubble && (c.bubble.t -= dt) <= 0) c.bubble = null;
      if (c.state === 'paid') { if ((c.wait -= dt) <= 0) { if (release(c)) customers.splice(customers.indexOf(c), 1); else leave(c); } continue; }
      const dx = c.to - c.x;
      if (Math.abs(dx) < 0.5) {
        c.frame = 0; c.x = c.to;
        if (c.state === 'out') { done(c); continue; }
        c.dir = 'up';
        if (c.state === 'in') { c.state = 'wait'; c.wait = 0; if (rnd() < 0.6) c.bubble = { text: pick(SDD.say.hoi), t: 2.2 }; }
        if (c.state === 'wait' && (c.wait += dt) >= c.max) { DTC.Shop.lost('lau'); leave(c, pick(SDD.say.lau)); }
        continue;
      }
      if (c.state === 'wait') c.wait += dt;                       // đang nhích lên trong hàng: vẫn tính giờ chờ
      if (c.state === 'wait' && c.wait >= c.max) { DTC.Shop.lost('lau'); leave(c, pick(SDD.say.lau)); continue; }
      c.dir = dx > 0 ? 'right' : 'left';
      c.x += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * dt);
      c.walkT += dt; c.frame = [1, 0, 2, 0][Math.floor(c.walkT / 0.14) % 4];
    }
    // Xe giao hàng: người giao đi tới trước tiệm, đặt thùng, đi về
    if (shipper) {
      const dx = shipper.to - shipper.x;
      if (Math.abs(dx) < 0.5) {
        if (shipper.back) shipper = null;
        else if ((shipper.wait -= dt) <= 0) { shipper.back = true; shipper.to = H.outX; shipper.box = false; }
        else { shipper.frame = 0; shipper.dir = 'up'; }
      } else {
        shipper.dir = dx > 0 ? 'right' : 'left';
        shipper.x += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * dt);
        shipper.walkT += dt; shipper.frame = [1, 0, 2, 0][Math.floor(shipper.walkT / 0.14) % 4];
      }
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= dt * 8; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
  }

  function drawPeople(g) {
    if (!DTC.state || !DTC.state.shop) return;
    for (const c of customers.slice().sort((a, b) => a.y - b.y)) DTC.Sprites.draw(g, c.look, c.x, c.y, c.dir, c.frame, c.state === 'wait' && c.wait > c.max * 0.6 ? 'gian' : 'vui');
    if (shipper) {
      DTC.Sprites.draw(g, shipper.look, shipper.x, shipper.y, shipper.dir, shipper.frame, 'binh');
      if (shipper.box) { const x = Math.round(shipper.x) - 5, y = Math.round(shipper.y) - 17; R(g, x, y, 10, 7, '#c9a46a'); R(g, x, y, 10, 1, '#e0c08a'); R(g, x + 4, y, 2, 7, '#a8844f'); }
    }
  }
  function drawTop(g, v) {
    if (!DTC.state || !DTC.state.shop) return;
    const placed = [], zz = performance.now() / 1000, coin = DTC.Icons.canvas('coin');
    for (const c of customers) {
      if (c.state === 'wait') {
        const x = Math.round(c.x) - 4, y = Math.round(c.y) - 37 + Math.round(Math.sin(zz * 5 + c.x) * 1);
        if (coin) g.drawImage(coin, x, y);
        const k = Math.max(0, 1 - c.wait / c.max);
        R(g, x - 1, y + 9, 10, 2, '#3a2a22'); R(g, x, y + 9.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.25 ? '#ffd166' : '#e5534b');
      }
      if (c.bubble) DTC.People.drawBubble(g, c.bubble.text, c.x, c.y - (c.state === 'wait' ? 40 : 27), v, placed);
    }
    g.font = '6px ' + TEXT; g.textAlign = 'center';
    for (const f of floats) {
      g.globalAlpha = Math.min(1, f.t * 1.5);
      g.fillStyle = '#3a2a22'; g.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
      g.fillStyle = f.good ? '#7fd08f' : '#e5534b'; g.fillText(f.text, Math.round(f.x), Math.round(f.y));
      g.globalAlpha = 1;
    }
  }
  function glow(g) {
    const d = DTC.Clock.night;
    if (!DTC.state || !DTC.Shop.selling || d <= 0.15 || DTC.BigEvents.blackout) return;
    const L = lot(), gy = H.floorY - 22;
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(120, 85, 30, ' + 0.45 * d + ')'; g.fillRect(L.x + 4, gy + 9, L.w - 10, H.floorY - gy - 9);
    g.fillStyle = 'rgba(90, 60, 20, ' + 0.3 * d + ')'; g.fillRect(L.x + 8, H.floorY, L.w - 18, 8);
    g.restore();
  }

  // Bấm vào tiệm (hood.js → shop:tap): trúng khách đang chờ thì tính tiền, không thì mở bảng tiệm
  function tap({ x, y }) {
    if (DTC.Shop.opened && x != null) {
      const c = customers.filter(k => k.state === 'wait').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      if (c && Math.abs(c.x - x) <= 8 && y >= c.y - 40 && y <= c.y + 2) { checkout(c); DTC.emit('shop:checkout', { all: false }); return; }
    }
    DTC.Sound.play('click');
    if (DTC.ShopPanel) DTC.ShopPanel.open();
  }

  function clear() {
    for (const c of customers) { const a = c.tenant && DTC.People.get(c.tenant); if (a) a.wait = 0; }
    customers.length = 0; floats.length = 0; shipper = null; nextIn = 2;
  }

  DTC.module('ShopScene', {
    front,
    get waiting() { return waiting().length; },
    // Tính tiền hết khách đang chờ: trả tổng tiền
    checkoutAll() {
      let sum = 0, n = 0;
      for (const c of waiting()) { const r = checkout(c); if (r && r.amount) { sum += r.amount; n++; } }
      DTC.emit('shop:checkout', { all: true });
      return { sum, n };
    },
    init() {
      DTC.Render.layer('tiem-khach', 20, drawPeople);
      DTC.Render.layer('tiem-den', 45, glow);
      DTC.Render.layer('tiem-tren', 50, drawTop);
      DTC.on('shop:tap', tap);
      DTC.on('shop:deliver', () => {
        shipper = { look: DTC.Looks.random('shipper', rnd), x: H.outX, y: Y + 6, to: lot().x + 16, wait: 1.2, box: true, back: false, dir: 'right', frame: 0, walkT: 0 };
      });
    },
    newGame() { clear(); },
    afterLoad() { customers.length = 0; floats.length = 0; shipper = null; nextIn = 2; },
    update,
  });
})();
