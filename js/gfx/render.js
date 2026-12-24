// Khung nhìn (camera) và các lớp vẽ.
//   - Phóng theo số nguyên (s = số điểm ảnh màn hình cho mỗi điểm game) để pixel luôn sắc.
//     "Vừa khít" (fit): cảnh cao 200 điểm vừa chiều cao màn hình (điện thoại dọc: vừa 2 phòng bề ngang).
//     Người chơi phóng to / thu nhỏ theo nấc quanh mức vừa khít; nấc được nhớ trong trình duyệt.
//   - Kéo khung nhìn 2 chiều trong giới hạn data/house.js (bounds). Mặc định canh giữa dãy trọ, mặt hẻm ở đáy.
//     Màn hình cao hơn cảnh (điện thoại dọc, thu nhỏ): nâng cảnh lên khỏi thanh nút dưới (lift), phần dưới vẽ nối mặt hẻm.
//   - Toạ độ trong cảnh không đổi theo khung nhìn: mọi thứ vẽ theo toạ độ cảnh, Render lo dịch và phóng.
// Cảnh vẽ theo lớp, lớp z nhỏ vẽ trước. Mô-đun nào cần vẽ thì tự đăng ký: DTC.Render.layer('ten', z, (ctx, view) => ...)
// Các nơi (place), thêm 'quan' = trong quán theo khu nhìn từ trên xuống (js/gfx/quan-scene.js): 'day' = dãy trọ đang đứng (mặc định; Chương 4 có nhiều dãy, js/systems/props.js) · 'hem' = chỉ vẽ khi đứng dãy hẻm 47
//   (hàng xóm, tiệm, ki-ốt, metro, chỗ cho thuê, bảng cảm ơn) · 'xa' = chỉ vẽ khi đứng dãy khác (Chương 4, js/gfx/branch-scene.js) · 'home' = nhà mình ở xóm Hoa Sứ, nhìn ngang (js/gfx/home-scene.js)
//   · 'trong' = trong nhà mình, nhìn từ trên xuống (js/gfx/inside-scene.js).
//   Lớp đăng ký kèm place, chỉ vẽ khi đang xem nơi đó. Mỗi nơi nhớ khung nhìn (tâm, nấc phóng) riêng. Đổi nơi: Render.go('home'), đang ở đâu: Render.where.
(function () {
  const C = DTC.CONFIG.view;
  const PREF = 'day-tro-co-ba-view';
  // Giới hạn kéo: mép trên tự nâng lên khi có thêm tầng (mái tầng cao nhất + chút trời)
  const B = () => {
    if (DTC.Render.where === 'home') { const b = DTC.data.home.bounds; return DTC.HomeScene && DTC.HomePho && DTC.state && DTC.state.home ? DTC.HomeScene.bounds() : b; }   // nhà 3 tầng cao hơn, có ô tô rộng hơn
    if (DTC.Render.where === 'trong') return DTC.data.inside.bounds;
    if (ROOM()) return ROOM().bounds;
    const b = DTC.data.house.bounds; return DTC.House && DTC.state ? Object.assign({}, b, { top: Math.min(b.top, DTC.House.viewTop() - 36, DTC.Metro && (!DTC.Props || DTC.Props.inAlley) ? DTC.Metro.skyTop() : Infinity) }) : b;   // có cầu metro: kéo lên thấy được tàu
  };
  const house = () => DTC.data.house;
  // Trong quán theo khu (nhìn từ trên xuống, vừa chiều cao): 'quan' quán cơm KCN · 'cafe' cà phê sách Làng ĐH (data/cafe.js)
  const TALL = () => window.innerHeight > window.innerWidth * 1.2;   // màn hình dọc (điện thoại)
  const ROOM = () => (DTC.Render.where === 'quan' ? DTC.data.quan : DTC.Render.where === 'cafe' ? DTC.data.cafe : DTC.Render.where === 'cantin' ? DTC.data.cantin : DTC.Render.where === 'oc' ? DTC.data.oc : null);

  let canvasEl = null, stageEl = null;

  DTC.Render = {
    // W, H: kích thước khung nhìn (điểm); left/top/right/bottom: mép khung nhìn trong cảnh;
    // oy = −top (giữ cho code cũ); s: hệ số phóng canvas; u: pixel CSS mỗi điểm cảnh; ui: đơn vị giao diện HTML (--u)
    view: { W: C.minW, H: C.H, left: 0, top: 0, right: C.minW, bottom: C.H, oy: 0, s: 1, u: 1 },
    zoom: 0,                // nấc phóng so với vừa khít (âm: xa hơn, dương: gần hơn)
    fit: 1,
    cam: null,              // { cx, cy } tâm khung nhìn trong cảnh; null = mặc định (canh giữa dãy trọ)
    lift: 0,                // số điểm cảnh nâng lên khỏi đáy màn hình (chừa chỗ thanh nút dưới), chỉ khi màn hình dư chiều cao
    pad: 0,                 // số điểm cảnh chừa thêm ở đáy khi có ngăn kéo che (bảng Sắm đồ ở nhà, js/ui/home-build.js): kéo cảnh lên được
    layers: [],
    where: 'day',           // đang xem nơi nào: 'day' (dãy trọ) | 'home' (nhà mình)
    saved: {},              // khung nhìn của nơi không xem: { home: { cam, zoom } }

    layer(name, z, draw, place = 'day') {
      this.layers.push({ name, z, draw, place });
      this.layers.sort((a, b) => a.z - b.z);
    },

    // Kéo được theo chiều nào
    get canPanX() { const b = B(); return this.view.W < b.x1 - b.x0; },
    get canPanY() { const b = B(); return this.view.H < b.bottom + this.lift + this.pad - b.top; },
    get pannable() { return this.canPanX || this.canPanY; },
    get zoomRange() { return { min: (this.minS || Math.max(1, Math.ceil(this.fit / 2))) - this.fit, max: this.fit * 2 - this.fit }; },

    init(canvas, stage) {
      canvasEl = canvas; stageEl = stage;
      try { const p = JSON.parse(localStorage.getItem(PREF)); if (p && Number.isFinite(p.zoom)) this.zoom = p.zoom; } catch (e) { /* bỏ qua */ }
      // Ván mới / tải ván: nhà có thể cao thấp khác nhau, tính lại mức vừa khít
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { if (canvasEl.width) this.resize(); });
    },

    resize() {
      if (!canvasEl) return;                              // tham số thử đổi dãy trước khi có khung vẽ (map.js prop:change)
      const dpr = window.devicePixelRatio || 1;
      const pw = Math.floor(window.innerWidth * dpr), ph = Math.floor(window.innerHeight * dpr);
      // Vừa khít: cao đủ thấy từ mái / sân thượng (cả bồn nước, dây phơi) xuống tới hẻm, chừa chỗ thanh trên.
      // Nhà một tầng: đúng 200 điểm như V1; có thêm tầng thì tự lùi xa ra.
      const need = this.where === 'day' && DTC.House && DTC.state ? Math.max(C.H, B().bottom - (DTC.House.viewTop() - 30) + 16) : ROOM() ? B().bottom - B().top : C.H;   // trong quán: thấy cả quán (chừa thanh trên, thanh nút)
      let fit = Math.max(1, Math.floor(ph / need));
      if (pw / fit < C.minW) fit = Math.max(1, Math.floor(pw / C.minW));   // điện thoại dọc
      let uiFit = fit;                                    // cỡ nút HTML: trong quán vẫn như ngoài cảnh (quán phóng nhỏ hơn cho vừa)
      if (ROOM()) { uiFit = Math.max(1, Math.floor(ph / C.H)); if (pw / uiFit < C.minW) uiFit = Math.max(1, Math.floor(pw / C.minW)); }
      let whole = 0;                                     // trong quán: mức thấy trọn bề ngang cả quán (thu nhỏ hết cỡ)
      if (ROOM()) {                                      // trong quán: vừa chiều cao; màn hình đủ rộng thì thấy hết bề ngang, hẹp (điện thoại) thì kéo ngang xem gian phải
        const rw = B().x1 - B().x0, narrow = (TALL() && ROOM().narrowTall) || ROOM().narrow || 264;   // điện thoại dọc: quán có narrowTall thì phóng to hơn
        whole = Math.max(1, Math.floor(pw / rw));
        fit = Math.max(1, Math.min(fit, Math.max(whole, Math.floor(pw / narrow))));
        whole = Math.min(whole, fit);
      }
      this.fit = fit;
      // Thu nhỏ tối đa: nửa mức vừa khít, nhưng cảnh (kể cả phần nâng) phải chiếm ít nhất C.fill chiều cao màn hình
      // (điện thoại dọc thu nhỏ quá thì trên toàn trời, dưới dồn cục)
      const liftAt = s => Math.round(C.liftUi * uiFit / s);
      let minS = Math.max(1, Math.ceil(fit / 2));
      while (minS < fit && need + liftAt(minS) < C.fill * Math.floor(ph / minS)) minS++;
      if (whole) minS = Math.min(minS, whole);
      this.minS = minS;
      const r = this.zoomRange;
      this.zoom = DTC.util.clamp(this.zoom, r.min, r.max);
      const s = fit + this.zoom, u = s / dpr, ui = uiFit / dpr;   // giao diện HTML theo mức vừa khít, không phóng theo cảnh
      const W = Math.floor(pw / s), H = Math.floor(ph / s);
      canvasEl.width = W * s;
      canvasEl.height = H * s;
      stageEl.style.width = W * u + 'px';
      stageEl.style.height = H * u + 'px';
      stageEl.style.setProperty('--u', ui);
      // Thanh nút dưới + một hàng nút nhỏ cao khoảng C.liftUi đơn vị giao diện (--u). Màn hình dư chiều cao thì nâng cảnh
      // lên cho mặt hẻm không bị nút che; dư ít thì nâng ít, không dư thì giữ như cũ.
      this.lift = Math.max(0, Math.min(H - need, liftAt(s)));
      Object.assign(this.view, { W, H, s, u, ui });
      this.place();
    },

    // Đặt khung nhìn theo tâm cam (hoặc mặc định), rồi giữ trong giới hạn
    place() {
      const v = this.view, b = B(), D = house();
      let left, top;
      const bot = b.bottom + this.lift + this.pad;   // mép dưới xa nhất của khung nhìn
      if (this.cam) { left = this.cam.cx - v.W / 2; top = this.cam.cy - v.H / 2; }
      else if (this.where === 'home') { left = DTC.data.home.center - v.W / 2; top = bot - v.H; }
      else if (this.where === 'trong') { left = DTC.data.inside.center - v.W / 2; top = (b.top + b.bottom - v.H) / 2; }
      else if (ROOM()) { const Qd = ROOM(); left = (v.W < b.x1 - b.x0 ? (TALL() && Qd.focusTall) || Qd.focus : Qd.center) - v.W / 2; top = (b.top + b.bottom - v.H) / 2; }   // trong quán: hẹp thì nhìn quanh tủ cơm, hàng chờ
      else { left = D.gate.x + (D.yard.x + D.yard.w - D.gate.x) / 2 - v.W / 2; top = bot - v.H; }
      left = v.W >= b.x1 - b.x0 ? (b.x0 + b.x1 - v.W) / 2 : DTC.util.clamp(left, b.x0, b.x1 - v.W);
      top = DTC.util.clamp(top, Math.min(b.top, bot - v.H), bot - v.H);   // màn hình cao hơn cảnh: phần dư là trời
      if (ROOM() && !this.cam && v.H >= b.bottom - b.top) top = (b.top + b.bottom - v.H) / 2;   // trong quán: dư chiều cao thì canh giữa
      left = Math.round(left); top = Math.round(top);
      Object.assign(v, { left, top, right: left + v.W, bottom: top + v.H, oy: -top });
      if (this.cam) this.cam = { cx: left + v.W / 2, cy: top + v.H / 2 };
      stageEl.classList.toggle('pannable', this.pannable);
    },

    // Kéo khung nhìn theo số điểm cảnh
    panBy(dx, dy) {
      const v = this.view;
      this.cam = { cx: v.left + v.W / 2 + dx, cy: v.top + v.H / 2 + dy };
      this.place();
    },

    // Phóng to (+1) / thu nhỏ (−1) một nấc, giữ yên điểm dưới con trỏ (clientX, clientY) nếu có
    zoomBy(step, clientX, clientY) {
      const r = this.zoomRange, z = DTC.util.clamp(this.zoom + step, r.min, r.max);
      if (z === this.zoom) return false;
      const rect = canvasEl.getBoundingClientRect();
      const px = clientX == null ? rect.width / 2 : clientX - rect.left, py = clientY == null ? rect.height / 2 : clientY - rect.top;
      const before = this.toWorld(canvasEl, rect.left + px, rect.top + py);
      if (!this.cam) this.cam = { cx: this.view.left + this.view.W / 2, cy: this.view.top + this.view.H / 2 };
      this.zoom = z;
      this.resize();
      // Dịch để điểm cảnh dưới con trỏ vẫn nằm dưới con trỏ
      const after = this.toWorld(canvasEl, rect.left + px, rect.top + py);
      this.panBy(before.x - after.x, before.y - after.y);
      if (this.where === 'day') try { localStorage.setItem(PREF, JSON.stringify({ zoom: this.zoom })); } catch (e) { /* bỏ qua */ }
      DTC.emit('view:zoom', { zoom: this.zoom });
      return true;
    },

    // Về dãy trọ: nấc vừa khít, canh giữa
    home() {
      this.cam = null;
      if (this.zoom !== 0) { this.zoom = 0; this.resize(); if (this.where === 'day') try { localStorage.setItem(PREF, JSON.stringify({ zoom: 0 })); } catch (e) { /* bỏ qua */ } }
      else this.place();
    },
    get atHome() { return !this.cam && this.zoom === 0; },

    // Toạ độ chuột/ngón tay → toạ độ trong cảnh
    toWorld(canvas, clientX, clientY) {
      const r = canvas.getBoundingClientRect(), v = this.view;
      return { x: (clientX - r.left) / v.u + v.left, y: (clientY - r.top) / v.u + v.top };
    },

    // Đổi nơi đang xem: cất khung nhìn nơi cũ, lấy lại khung nhìn nơi mới (lần đầu: vừa khít, canh giữa)
    go(place) {
      if (place === this.where) return;
      this.saved[this.where] = { cam: this.cam, zoom: this.zoom };
      const was = this.where, k = this.saved[place] || { cam: null, zoom: 0 };
      this.where = place;
      this.cam = k.cam; this.zoom = k.zoom;
      if (canvasEl) this.resize();
      DTC.emit('place:change', { place, from: was });
    },

    draw(ctx) {
      const v = this.view;
      ctx.setTransform(v.s, 0, 0, v.s, -v.left * v.s, -v.top * v.s);
      ctx.imageSmoothingEnabled = false;
      const day = this.where === 'day', hem = day && (!DTC.Props || DTC.Props.atHome), ngo = day && (!DTC.Props || DTC.Props.inAlley);
      // 'hem' chỉ ở hẻm 47 · 'ngo' cả hẻm 47 lẫn Trọ Xanh cuối hẻm (cầu metro) · 'xa' dãy khác hẻm 47
      for (const l of this.layers) if (l.place === this.where || (l.place === 'hem' && hem) || (l.place === 'ngo' && ngo) || (l.place === 'xa' && day && !hem)) l.draw(ctx, v);
    },
  };
})();
