// Cảnh tiệm tạp hoá của chủ trọ (nhà sát cổng): mặt tiền, kệ hàng vơi / đầy theo hàng còn, chủ trọ đứng quầy,
// khách tới quầy chờ tính tiền, xe giao hàng. Chỉ để nhìn, KHÔNG lưu (khách đang chờ mất khi tải lại), dùng Math.random.
//   - Khách: người qua đường, hoặc người thuê đang đi ngoài (ghé mua rồi đi thẳng về phòng: giữ chân People, xong thì trả lại).
//   - Đứng ở quầy: bong bóng trắng có đồng xu "đ" trên đầu + thanh chờ. Tính tiền xong: "+13.000đ" vàng bay lên, đồng xu văng ra. Bấm vào khách → tính tiền (Shop.sell). Chờ lâu quá → bỏ đi.
//   - Bước B: khách cần hỏi ý (cuốn sổ: người thuê xin ghi sổ · bong bóng: mặc cả) → bấm vào mới hiện hộp chọn; Tính hết bỏ qua họ.
//     Đông khách (từ theft.crowd người chờ) thì có người qua đường lén lấy hàng rồi chuồn.
//   - Bước C: kệ theo cấp tiệm (nhiều món thì nhiều cột), tủ mát (cấp 3: món lạnh bày trong tủ), máy tính tiền (cấp 4),
//     bảng hiệu đèn (cấp 5). Thuê người trông (js/systems/hire.js): người đó đứng quầy thay chủ trọ, cứ speed giây tính tiền một khách,
//     khách cần hỏi ý thì làm theo dặn (state.shop.staff.credit / haggle). Chủ trọ vẫn bấm tính tiền được.
//   - Bước D: hàng mùa không lên kệ mà treo dưới mái hiên (vơi / đầy theo hàng còn). Trung thu: lồng đèn treo trên bảng hiệu
//     (tối thì sáng), Tết: câu đối đỏ hai bên cửa, mùa nóng: thùng đá trên két nước.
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
  const SPEED = 40;                              // tốc độ đi (nhân CONFIG.people.walkMul)
  const WM = () => DTC.CONFIG.people.walkMul || 1;
  const lot = () => H.lots[H.shopLot];
  const counterX = () => { const L = lot(); return L.x + L.w - 28; };          // chủ trọ đứng sau quầy, khách đứng trước
  const spotX = i => counterX() - 13 - i * 13;                               // khách đứng lệch trái quầy cho khỏi che chủ trọ

  const customers = [];      // { look, x, y, to, state: 'in'|'wait'|'out', wait, max, basket, tenant, dir, frame, walkT, bubble }
  const floats = [];         // tiền bay lên: { text, x, y, t, good, money (chữ vàng), note (ghi sổ) }
  const coins = [];          // đồng xu văng ra lúc tính tiền: { x, y, vx, vy, t }
  let shipper = null, nextIn = 2, staffT = 1, staffLook = null;

  // ---------- Mặt tiền ----------
  function front(g, L, gy) {
    const P = DTC.HoodScene.parts, x0 = L.x + 4, w = L.w - 10, iy = gy + 9, fl = H.floorY;
    const lvl = DTC.state.shop.lvl || 1;
    P.sign(g, x0, gy - 3, w, 7, '#c8443a', '#8a2f2a', '#ffd166', 'TẠP HOÁ HẺM 47');
    if (lvl >= 5) {                                                  // bảng hiệu đèn: chuỗi bóng nhỏ chạy quanh viền, tối thì nháy
      const on = Math.floor(performance.now() / 400) % 2, lit = DTC.Clock.night > 0.15;
      for (let i = 1; i < w - 1; i += 2) {
        const c = (Math.floor(i / 2) % 2 === on && lit) ? '#fff4c2' : lit ? '#f2b705' : '#d9a441';
        R(g, x0 + i, gy - 3, 1, 1, c); R(g, x0 + i, gy + 3, 1, 1, c);
      }
      for (const sx of [x0, x0 + w - 1]) for (let j = -1; j <= 1; j += 2) R(g, sx, gy + j, 1, 1, lit ? '#fff4c2' : '#d9a441');
    }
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
    // Kệ hàng: 3 tầng, món chia đều các cột (cấp càng cao càng nhiều món); số hàng vẽ theo còn bao nhiêu so với kệ chứa.
    // Có tủ mát (cấp 3) thì món lạnh bày trong tủ bên phải quầy.
    const fridge = !!DTC.Shop.tier.cold, all = DTC.Shop.items.filter(x => !x.season && !x.home), items = all.filter(x => !(fridge && x.cold));   // hàng mùa treo riêng
    const cx = counterX() - 9, cols = Math.max(2, Math.ceil(items.length / 3)), sw = Math.floor((cx - x0 - 4) / cols);
    const row = (it, x, y, wd) => {
      const m = DTC.ShopArt.mini(it.id), slots = Math.max(1, Math.floor((wd - 1) / (m.width + 1))), n = Math.ceil(slots * DTC.Shop.stock(it.id) / DTC.Shop.capOf(it.id));
      for (let i = 0; i < n; i++) g.drawImage(m, x + i * (m.width + 1), y - m.height);   // hình nhỏ từng món (js/gfx/shop-art.js)
    };
    if (lvl >= 2) { R(g, x0 + 1, iy + 1, 1, fl - iy - 1, '#8a8f99'); R(g, cx - 2, iy + 1, 1, fl - iy - 1, '#8a8f99'); }   // kệ sắt
    for (let r = 0; r < 3; r++) {
      const y = iy + 2 + r * 5;
      R(g, x0 + 1, y + 3, cx - x0 - 2, 1, lvl >= 2 ? '#a9aeb8' : '#8b5a3c');
      for (let c = 0; c < cols; c++) { const it = items[r * cols + c]; if (it) row(it, x0 + 2 + c * sw, y + 3, sw); }
    }
    if (fridge) {                                                   // tủ mát: khung trắng, cửa kính xanh nhạt, đèn trong tủ
      const fx = cx + 19, fw = x0 + w - fx - 1, fy = iy + 1, fh = fl - iy - 1, cold = all.filter(x => x.cold);
      R(g, fx, fy, fw, fh, '#e8eef2'); R(g, fx + 1, fy + 1, fw - 2, fh - 3, '#bfe3f0'); R(g, fx + 1, fy + 1, fw - 2, 1, '#ffffff');
      for (let r = 0; r < 2; r++) {
        const y = fy + 5 + r * 5;
        R(g, fx + 1, y, fw - 2, 1, '#8fc6dc');
        for (let c = 0; c < 2; c++) { const it = cold[r * 2 + c]; if (it) row(it, fx + 1 + c * ((fw - 2) >> 1), y, (fw - 2) >> 1); }
      }
      R(g, fx, fy + fh - 2, fw, 2, '#8a8f99');
    }
    // Người đứng sau quầy (chủ trọ, hoặc bé Ngân nếu đã thuê), quầy che chân; hũ kẹo (máy tính tiền từ cấp 4) trên quầy
    const keeper = DTC.Shop.staff ? DTC.Shop.staff.look || (staffLook = staffLook || DTC.Looks.fixed(SD().staff.look)) : DTC.Profile.look;
    DTC.Sprites.draw(g, keeper, counterX(), fl - 2, 'down', 0, waiting().length > 2 ? 'binh' : 'vui');
    R(g, cx, fl - 7, 18, 7, '#b07a45'); R(g, cx, fl - 7, 18, 1, '#d6a86e');
    R(g, cx + 12, fl - 11, 4, 4, '#bfe3f0'); R(g, cx + 13, fl - 9, 2, 2, '#e5534b'); R(g, cx + 12, fl - 12, 4, 1, '#e8833a');
    if (lvl >= 4) { R(g, cx + 2, fl - 11, 6, 4, '#5a5f6b'); R(g, cx + 3, fl - 10, 4, 1, '#7fd08f'); R(g, cx + 2, fl - 12, 3, 1, '#8a8f99'); }
    // Dưới mái hiên: hàng mùa treo thành dây (còn nhiều thì treo nhiều), không có thì treo bịch bánh
    const sea = DTC.Shop.items.filter(x => x.season && DTC.Shop.stock(x.id) > 0);
    if (sea.length) {
      let hx = x0 + 3;
      R(g, x0 + 2, iy, cx - x0 - 6, 1, '#8b5a3c');
      for (const it of sea) {
        const m = DTC.ShopArt.mini(it.id), n = Math.max(1, Math.ceil(4 * DTC.Shop.stock(it.id) / DTC.Shop.capOf(it.id)));
        for (let i = 0; i < n && hx + m.width < cx - 4; i++, hx += m.width + 2) { R(g, hx + (m.width >> 1), iy + 1, 1, 1, '#8b5a3c'); g.drawImage(m, hx, iy + 2); }
        hx += 2;
      }
    } else for (let i = 0; i < 6; i++) { const it = all[(i + 2) % all.length]; if (DTC.Shop.stock(it.id) > 0) R(g, x0 + 3 + i * 4, iy, 2, 3 + (i % 2), it.color); }
    // Trung thu: lồng đèn ông sao treo trên bảng hiệu (còn lồng đèn thì treo, tối thì sáng: glow)
    lanterns().forEach((lx, i) => {
      const sw = Math.round(Math.sin(performance.now() / 700 + i * 1.7) * 0.6);   // đung đưa nhẹ
      R(g, lx + 2, gy - 11, 1, 3, '#8b5a3c');
      const star = ['..R..', 'RRYRR', '.RRR.', 'R...R'];
      star.forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] !== '.') R(g, lx + x + sw, gy - 8 + y, 1, 1, row[x] === 'Y' ? '#ffd166' : '#e5534b'); });
      R(g, lx + 2 + sw, gy - 4, 1, 1, '#f2b705');
    });
    // Tết: câu đối đỏ hai bên cửa
    if (DTC.Shop.seasonOn('tet')) for (const sx of [x0, x0 + w - 3]) {
      R(g, sx, iy + 1, 3, 13, '#c8443a'); R(g, sx, iy + 1, 3, 1, '#8a2f2a');
      for (let j = 0; j < 4; j++) R(g, sx + 1, iy + 3 + j * 3, 1, 1, '#ffd166');
    }
    // Két nước trước tiệm (còn nước ngọt thì đầy)
    const full = DTC.Shop.stock('ngot') > 0 ? 2 : 1;
    for (let s = 0; s < full; s++) {
      const y = fl + 5 - s * 4;
      R(g, x0 + 1, y, 10, 4, '#3d6fa8'); R(g, x0 + 1, y, 10, 1, '#5b8fc8');
      for (let i = 0; i < 4; i++) R(g, x0 + 2 + i * 2.5, y - 1, 1, 1, '#e5534b');
    }
    // Hàng nhà trồng (Nhà mình, sân vườn): rổ tre trước tiệm cạnh két nước
    let bx = x0 + 13;
    for (const it of DTC.Shop.homeItems) {
      const n = DTC.Shop.stock(it.id);
      if (n <= 0) continue;
      const m = DTC.ShopArt.mini(it.id), k = Math.max(1, Math.min(3, Math.ceil(3 * n / DTC.Shop.capOf(it.id))));
      R(g, bx, fl + 5, 11, 4, '#8a5a32'); R(g, bx + 1, fl + 5, 9, 1, '#c8a060'); R(g, bx + 1, fl + 7, 9, 1, '#a87a48');
      for (let i = 0; i < k; i++) g.drawImage(m, bx + 1 + i * 3, fl + 5 - m.height + 1);
      bx += 13;
    }
    if (DTC.Shop.stock('nuocda') > 0 && DTC.Shop.seasonOn('nong')) {         // mùa nóng: thùng đá xốp trên két nước
      const y = fl + 5 - (full - 1) * 4 - 6;
      R(g, x0 + 1, y, 10, 5, '#f4f1ea'); R(g, x0 + 1, y, 10, 1, '#5bb8f0'); R(g, x0 + 1, y + 4, 10, 1, '#d9d3c4'); R(g, x0 + 4, y + 2, 4, 1, '#3d6fa8');
    }
    return true;
  }

  // Chỗ treo lồng đèn trên bảng hiệu (Trung thu, còn lồng đèn): x từng cái
  function lanterns() {
    if (!DTC.Shop.selling || !DTC.Shop.seasonOn('trungthu')) return [];
    const L = lot(), x0 = L.x + 4, w = L.w - 10, st = DTC.Shop.stock('longden');
    if (st <= 0) return [];
    const n = Math.min(4, Math.ceil(4 * st / DTC.Shop.capOf('longden'))), xs = [x0 + 2, x0 + w - 7, x0 + 10, x0 + w - 15];
    return xs.slice(0, n);
  }

  // ---------- Khách ----------
  let sinceBot = 99;                                           // mấy khách rồi chưa ai mặc cả (data/shop.js haggle.gap)
  const waiting = () => customers.filter(c => c.state === 'wait');
  const plain = () => waiting().filter(c => !c.ask);
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const M = n => DTC.util.moneyShort(n);
  function basket() {
    const items = DTC.Shop.items.slice(), out = [], k = Math.floor(rr(SD().lines[0], SD().lines[1] + 1)), P = x => DTC.Shop.pop(x);
    for (let i = 0; i < k && items.length; i++) {
      const sum = items.reduce((a, x) => a + P(x), 0);
      let r = rnd() * sum, it = items[0];
      for (const x of items) { r -= P(x); if (r <= 0) { it = x; break; } }
      items.splice(items.indexOf(it), 1);
      out.push({ id: it.id, n: Math.floor(rr(it.qty[0], it.qty[1] + 1)) });
    }
    return out;
  }
  function spawn() {
    const busy = new Set(customers.map(c => c.tenant).filter(Boolean));
    let look = null, tenant = null;
    if (rnd() < SD().tenantChance && (!DTC.Props || DTC.Props.atHome)) {   // người thuê đi ngoài ghé mua: chỉ khi đứng hẻm 47 (người trong cảnh là người hẻm 47)
      const outs = DTC.People.actors.filter(a => a.out && !a.visitor && !a.leaving && !busy.has(a.id) && DTC.Tenants.get(a.id));
      if (outs.length) { const a = pick(outs); tenant = a.id; look = DTC.Tenants.get(a.id).look; a.wait = 1e6; }   // giữ chân: chưa cho về phòng
    }
    let lunch = null;                                          // Chương 3: công nhân metro ghé mua trưa (nước, mì, cà phê)
    if (!look && DTC.BigEvents.lunchTime && rnd() < DTC.data.events.metro.lunch.share) { look = DTC.Metro.workerLook(rnd); lunch = workerBasket(); }
    if (!look) look = DTC.Looks.random(pick(['sinh-vien', 'van-phong', 'shipper', 'huu-tri', 'cong-nhan', 'ban-online']), rnd);
    const t = tenant && DTC.Tenants.get(tenant);
    const ask = t && DTC.Shop.wantsCredit(t) ? 'so' : sinceBot >= SD().haggle.gap && rnd() < DTC.Shop.level.haggle * DTC.Hire.haggleMul ? 'bot' : null;   // người trông khéo miệng: ít mặc cả   // xin ghi sổ / mặc cả
    sinceBot = ask === 'bot' ? 0 : sinceBot + 1;
    customers.push({ look, tenant, ask, x: H.outX, y: Y + Math.round(rr(-1, 1)), to: null, state: 'in', wait: 0, max: DTC.Shop.patience * rr(0.85, 1.15) * (ask ? 1.4 : 1),
      basket: lunch && lunch.length ? lunch : basket(), dir: 'right', frame: 0, walkT: 0, bubble: null, speed: SPEED });
  }
  function workerBasket() {
    const ids = DTC.data.events.metro.lunch.items, have = DTC.Shop.items.filter(x => ids.includes(x.id)), out = [];
    for (const it of have) if (!out.length || rnd() < 0.45) out.push({ id: it.id, n: Math.floor(rr(it.qty[0], Math.min(it.qty[1], 3) + 1)) });
    return out.slice(0, 3);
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

  function checkout(c, o = {}) {
    if (!c || c.state !== 'wait') return null;
    const r = DTC.Shop.sell(c.basket, Object.assign({ who: c.tenant }, o));
    const L = SD().say;
    if (!r.amount) { leave(c, pick(L.het)); DTC.Sound.play('click'); return r; }
    floats.push({ text: o.credit ? 'Ghi sổ ' + M(r.amount) : '+' + DTC.util.money(r.amount), x: c.x, y: c.y - 46, t: 1.4, good: !o.credit, note: !!o.credit, money: !o.credit });   // cao hơn câu cảm ơn
    if (!o.credit) for (let i = 0; i < 4; i++) coins.push({ x: c.x + rr(-2, 2), y: c.y - 44, vx: rr(-28, 28), vy: rr(-55, -30), t: rr(0.6, 0.85) });
    DTC.Sound.play(o.credit ? 'click' : 'coin');
    c.state = 'paid'; c.wait = 0.5;
    c.bubble = { text: r.miss.length ? pick(L.thieu).replace('{mon}', r.miss[0].name.toLowerCase()) : o.credit ? 'Cảm ơn chủ trọ nha!' : pick(L.tra), t: 2.2 };
    return r;
  }

  // Kết quả khi hỏi ý (chủ trọ chọn trong hộp, hoặc bé Ngân làm theo dặn)
  function credit(c, yes) {
    const t = c.tenant && DTC.Tenants.get(c.tenant), C = SD().credit;
    if (c.state !== 'wait') return;
    if (!t) { checkout(c); return; }
    if (yes) { const r = checkout(c, { credit: true }); if (r && r.amount) t.happy = DTC.util.clamp(t.happy + C.joy, 0, 100); return; }   // hết hàng thì không ghi được, khỏi vui
    t.happy = DTC.util.clamp(t.happy - C.grief, 0, 100);
    if (rnd() < C.payLate) checkout(c);
    else { DTC.Shop.lost('so'); leave(c, 'Thôi để bữa khác…'); }
  }
  function haggle(c, yes) {
    if (c.state !== 'wait') return;
    if (yes) { checkout(c, { cut: SD().haggle.cut }); return; }
    if (rnd() < SD().haggle.keep) checkout(c);
    else { DTC.Shop.lost('bot'); leave(c, 'Mắc vậy thôi khỏi.'); }
  }

  // Khách cần hỏi ý: hộp chọn (dừng game như mọi hộp quyết định)
  const listText = b => b.map(x => { const it = DTC.Shop.item(x.id); return it.name.toLowerCase() + ' ×' + x.n; }).join(', ');
  function ask(c) {
    const t = c.tenant && DTC.Tenants.get(c.tenant), q = DTC.Shop.quote(c.basket), Hg = SD().haggle, L = SD().say;
    if (!q) { checkout(c); return; }                                         // hết sạch món khách cần: khỏi hỏi
    if (c.ask === 'so' && !t) { checkout(c); return; }                       // xin ghi sổ mà đã dọn đi: tính tiền như thường
    const face = DTC.Sprites.portrait(c.look, 'binh');
    if (c.ask === 'so' && t) {
      const tab = DTC.Shop.tabOf(t.id);
      DTC.UI.modal({
        face, title: cap(t.call) + ' xin ghi sổ',
        text: ['“' + (t.id === 'tuan' ? 'Chủ trọ ơi, ghi sổ giùm em nha, cuối tháng lãnh lương em trả liền!' : pick(L.so)) + '”',
          'Mua: ' + listText(c.basket) + ' · ' + M(q) + '.' + (tab ? ' Sổ đang ghi: ' + M(tab) + '.' : ''),
          'Cho ghi thì cuối tháng gõ cửa thu tiền phòng, ai trả đủ là trả luôn sổ. Dọn đi thì mất.'],
        buttons: [
          { label: 'Cho ghi sổ', onClick: () => credit(c, true) },
          { label: 'Trả tiền mặt nha', kind: 'alt', onClick: () => credit(c, false) },
        ],
        auto: { sec: 20, index: 0 },
      });
      return;
    }
    const after = Math.round(q * (1 - Hg.cut) / 1000) * 1000;
    DTC.UI.modal({
      face, title: (t ? cap(t.call) : 'Khách') + ' mặc cả',
      text: ['“' + pick(L.bot) + ' ' + M(q) + ' lấy ' + M(after) + ' nha?”',
        'Mua: ' + listText(c.basket) + '. Bớt thì lời ít hơn; không bớt thì có khi người ta bỏ đi.'],
      buttons: [
        { label: 'Bớt cho (' + M(after) + ')', onClick: () => haggle(c, true) },
        { label: 'Không bớt', kind: 'alt', onClick: () => haggle(c, false) },
      ],
      auto: { sec: 20, index: 0 },
    });
  }

  function update(dt) {
    const s = DTC.state;
    if (!s || !s.shop) return;
    const h = DTC.Clock.hour, SDD = SD();
    // Khách mới: giờ mở cửa, khoảng cách trung bình theo số khách mỗi ngày
    if (DTC.Shop.selling && h < SDD.lastIn && (nextIn -= dt) <= 0) {
      const openSec = (SDD.lastIn - SDD.open[0]) / (DTC.CONFIG.time.dayTo - DTC.CONFIG.time.dayFrom) * DTC.CONFIG.time.secPerDay;
      nextIn = openSec / Math.max(0.5, DTC.Shop.rate) * rr(0.5, 1.5);
      const queued = waiting().length;                          // người đứng chờ ở quầy (người đang đi tới chưa tính)
      if (queued >= DTC.Shop.queue) DTC.Shop.lost('dong');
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
      c.x += Math.sign(dx) * Math.min(Math.abs(dx), (c.speed || SPEED) * WM() * dt);
      c.walkT += dt * WM(); c.frame = [1, 0, 2, 0][Math.floor(c.walkT / 0.14) % 4];
    }
    // Người trông tiệm: cứ speed giây tính tiền khách đứng đầu hàng (khách cần hỏi ý thì làm theo dặn); bậc cao, chăm chỉ thì nhanh hơn
    const st = DTC.Shop.staff, eff = DTC.Shop.staffEff, spd = SDD.staff.speed / eff;
    if (st && DTC.Shop.selling) {
      const first = waiting().sort((a, b) => b.x - a.x)[0];
      if (!first) staffT = Math.min(staffT, spd * 0.5);
      else if ((staffT -= dt) <= 0) {
        staffT = spd * rr(0.8, 1.2);
        if (first.ask === 'so') credit(first, st.credit);
        else if (first.ask === 'bot') haggle(first, st.haggle);
        else checkout(first);
      }
    }
    // Trộm vặt: đông người chờ thì có người qua đường lén lấy hàng rồi chuồn (có người trông thì ít hơn)
    const T = SDD.theft, w = waiting();
    if (w.length >= T.crowd && rnd() < T.perSec * (st ? Math.min(1, SDD.staff.theft / eff) : 1) * dt) {
      const c = w.filter(k => !k.tenant).pop();
      const st = c && DTC.Shop.steal(T.max);
      if (st) {
        floats.push({ text: '−' + st.n + ' ' + st.item.name.toLowerCase(), x: c.x, y: c.y - 30, t: 1.8, good: false });
        c.speed = SPEED * 1.8; leave(c, pick(SDD.say.chuon));
      }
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
        shipper.x += Math.sign(dx) * Math.min(Math.abs(dx), SPEED * WM() * dt);
        shipper.walkT += dt * WM(); shipper.frame = [1, 0, 2, 0][Math.floor(shipper.walkT / 0.14) % 4];
      }
    }
    for (const f of floats.slice()) { f.t -= dt; f.y -= dt * 8; if (f.t <= 0) floats.splice(floats.indexOf(f), 1); }
    for (const k of coins.slice()) { k.t -= dt; k.vy += 140 * dt; k.x += k.vx * dt; k.y += k.vy * dt; if (k.t <= 0) coins.splice(coins.indexOf(k), 1); }
  }

  function drawPeople(g) {
    if (!DTC.state || !DTC.state.shop) return;
    for (const c of customers.slice().sort((a, b) => a.y - b.y)) DTC.Sprites.draw(g, c.look, c.x, c.y, c.dir, c.frame, c.state === 'wait' && c.wait > c.max * 0.6 ? 'gian' : 'vui');
    if (shipper) {
      DTC.Sprites.draw(g, shipper.look, shipper.x, shipper.y, shipper.dir, shipper.frame, 'binh');
      if (shipper.box) { const x = Math.round(shipper.x) - 5, y = Math.round(shipper.y) - 17; R(g, x, y, 10, 7, '#c9a46a'); R(g, x, y, 10, 1, '#e0c08a'); R(g, x + 4, y, 2, 7, '#a8844f'); }
    }
  }
  // ---------- Bong bóng trên đầu khách chờ (vẽ một lần) ----------
  // Đồng xu vàng có chữ "đ" (tự vẽ, viền theo màu như mọi hình trong game)
  const COIN_D = [
    '...KKKKK...',
    '.KKYYYYYKK.',
    '.KYLYYYDYK.',
    'KYLYYYDDDYK',
    'KYLYYYYDYYK',
    'KYYYDDDDYYK',
    'KYYDYYYDYYK',
    'KYYDYYYDYYK',
    '.KYYDDDDYK.',
    '.KKSSSSSKK.',
    '...KKKKK...',
  ];
  const COIN_S = ['.KKK.', 'KYLYK', 'KYYYK', 'KYYSK', '.KKK.'];          // đồng xu nhỏ văng ra
  const COIN_PAL = { K: '#9a6a12', Y: '#f2b705', L: '#fff4c2', D: '#b07a00', S: '#d99a00' };
  function grid(rows, pal) {
    const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (pal[row[x]]) { g.fillStyle = pal[row[x]]; g.fillRect(x, y, 1, 1); } });
    return c;
  }
  // Bong bóng trắng bo góc, đuôi nhọn chỉ xuống, hình ở giữa
  function bubble(inner) {
    const w = Math.max(15, inner.width + 4), h = Math.max(15, inner.height + 4), c = document.createElement('canvas');
    c.width = w; c.height = h + 3;
    const g = c.getContext('2d'), F = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, ol = '#3a2a22';
    F(1, 0, w - 2, h, ol); F(0, 1, w, h - 2, ol);                        // viền
    F(1, 1, w - 2, h - 2, '#ffffff'); F(2, h - 2, w - 4, 1, '#e8e2d6');  // nền trắng, bóng dưới
    const tx = (w >> 1) - 2;
    F(tx, h - 1, 5, 1, '#ffffff'); F(tx - 1, h - 1, 1, 1, ol); F(tx + 5, h - 1, 1, 1, ol);   // đuôi
    F(tx + 1, h, 3, 1, '#ffffff'); F(tx, h, 1, 1, ol); F(tx + 4, h, 1, 1, ol);
    F(tx + 2, h + 1, 1, 1, '#ffffff'); F(tx + 1, h + 1, 1, 1, ol); F(tx + 3, h + 1, 1, 1, ol);
    F(tx + 2, h + 2, 1, 1, ol);
    g.drawImage(inner, (w - inner.width) >> 1, (h - inner.height) >> 1);
    return c;
  }
  let BUB = null, coinS = null;
  const bubbles = () => BUB || (BUB = { coin: bubble(grid(COIN_D, COIN_PAL)), so: bubble(DTC.Icons.canvas('book')), bot: bubble(DTC.Icons.canvas('chat')) });

  function drawTop(g, v) {
    if (!DTC.state || !DTC.state.shop) return;
    const placed = [], zz = performance.now() / 1000, B = bubbles();
    for (const c of customers) {
      if (c.state === 'wait') {
        const ic = (c.ask && B[c.ask]) || B.coin, x = Math.round(c.x) - (ic.width >> 1), y = Math.round(c.y) - 30 - ic.height + Math.round(Math.sin(zz * 4 + c.x) * 1);
        g.drawImage(ic, x, y);
        const k = Math.max(0, 1 - c.wait / c.max);
        const bx = Math.round(c.x) - 4, by = Math.round(c.y) - 28;
        R(g, bx - 1, by, 10, 2, '#3a2a22'); R(g, bx, by + 0.5, Math.max(1, Math.round(8 * k)), 1, k > 0.5 ? '#7fd08f' : k > 0.25 ? '#ffd166' : '#e5534b');
      }
      if (c.bubble) DTC.People.drawBubble(g, c.bubble.text, c.x, c.y - (c.state === 'wait' ? 50 : 27), v, placed);
    }
    coinS = coinS || grid(COIN_S, COIN_PAL);
    for (const k of coins) { g.globalAlpha = Math.min(1, k.t * 3); g.drawImage(coinS, Math.round(k.x) - 2, Math.round(k.y) - 2); }
    g.globalAlpha = 1;
    g.textAlign = 'center';
    for (const f of floats) {
      const x = Math.round(f.x), y = Math.round(f.y);
      g.globalAlpha = Math.min(1, f.t * 1.5);
      // Chữ thường (không pixel) như bong bóng thoại: viền nâu đậm bo tròn, ruột màu
      g.font = f.money ? '900 8px "Nunito", sans-serif' : '800 6px "Nunito", sans-serif';
      g.lineJoin = 'round'; g.lineWidth = f.money ? 2 : 1.5; g.strokeStyle = '#3a2a22';
      g.strokeText(f.text, x, y);
      g.fillStyle = f.money || f.note ? '#ffd166' : f.good ? '#7fd08f' : '#e5534b';   // tiền vào: vàng
      g.fillText(f.text, x, y);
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
    for (const lx of lanterns()) {                                   // lồng đèn Trung thu sáng ban đêm
      g.fillStyle = 'rgba(255, 110, 50, ' + 0.3 * d + ')'; g.fillRect(lx - 1, gy - 9, 7, 6);
      g.fillStyle = 'rgba(255, 220, 120, ' + 0.7 * d + ')'; g.fillRect(lx + 1, gy - 7, 3, 2);
    }
    if ((DTC.state.shop.lvl || 1) >= 5) {                          // bảng hiệu đèn (cấp 5): bóng sáng chạy quanh viền, chữ sáng lên
      const x0 = L.x + 4, w = L.w - 10, sy = gy - 3, on = Math.floor(performance.now() / 400) % 2, hx = counterX() - 8 - x0;   // chừa đầu người đứng quầy
      g.fillStyle = 'rgba(200, 70, 50, ' + 0.35 * d + ')'; g.fillRect(x0 + 1, sy + 1, hx - 1, 5); g.fillRect(x0 + hx + 16, sy + 1, w - hx - 17, 5);
      for (let i = 1; i < w - 1; i += 2) {
        if (i >= hx && i < hx + 16) continue;
        g.fillStyle = Math.floor(i / 2) % 2 === on ? 'rgba(255, 230, 150, ' + d + ')' : 'rgba(200, 150, 40, ' + 0.6 * d + ')';
        g.fillRect(x0 + i, sy, 1, 1); g.fillRect(x0 + i, sy + 6, 1, 1);
      }
    }
    g.restore();
  }

  // Bấm vào tiệm (hood.js → shop:tap): trúng khách đang chờ thì tính tiền, không thì mở bảng tiệm
  function tap({ x, y }) {
    if (DTC.Shop.opened && x != null) {
      const c = customers.filter(k => k.state === 'wait').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      if (c && Math.abs(c.x - x) <= 8 && y >= c.y - 50 && y <= c.y + 2) {         // trúng người hoặc bong bóng đồng xu
        if (c.ask) { DTC.Sound.play('click'); ask(c); return; }
        checkout(c); DTC.emit('shop:checkout', { all: false }); return;
      }
    }
    DTC.Sound.play('click');
    if (DTC.ShopPanel) DTC.ShopPanel.open();
  }

  function clear() {
    for (const c of customers) { const a = c.tenant && DTC.People.get(c.tenant); if (a) a.wait = 0; }
    customers.length = 0; floats.length = 0; coins.length = 0; shipper = null; nextIn = 2;
  }

  DTC.module('ShopScene', {
    front,
    // Hình dùng lại (quán cơm Chương 4, js/gfx/quan-scene.js): bong bóng đồng xu, đồng xu nhỏ văng ra
    get coinBubble() { return bubbles().coin; },
    get coinSmall() { return coinS || (coinS = grid(COIN_S, COIN_PAL)); },
    get waiting() { return waiting().length; },
    get asking() { return waiting().filter(c => c.ask).length; },          // khách cần hỏi ý (ghi sổ, mặc cả)
    // Hỏi ý khách đầu tiên đang chờ (nút trong khung góc trái dưới)
    askFirst() { const c = waiting().find(k => k.ask); if (c) ask(c); },
    // Tính hết khách đang chờ (trừ khách cần hỏi ý): trả tổng tiền
    checkoutAll() {
      let sum = 0, n = 0;
      for (const c of plain()) { const r = checkout(c); if (r && r.amount) { sum += r.amount; n++; } }
      DTC.emit('shop:checkout', { all: true });
      return { sum, n };
    },
    init() {
      DTC.Render.layer('tiem-khach', 20, drawPeople, 'hem');
      DTC.Render.layer('tiem-den', 45, glow, 'hem');
      DTC.Render.layer('tiem-tren', 50, drawTop, 'hem');
      DTC.on('shop:tap', tap);
      DTC.on('shop:deliver', () => {
        shipper = { look: DTC.Looks.random('shipper', rnd), x: H.outX, y: Y + 6, to: lot().x + 16, wait: 1.2, box: true, back: false, dir: 'right', frame: 0, walkT: 0 };
      });
    },
    newGame() { clear(); },
    afterLoad() { customers.length = 0; floats.length = 0; coins.length = 0; shipper = null; nextIn = 2; },
    update,
  });
})();
