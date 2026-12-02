// Khung nhìn (co giãn, kéo ngang) và các lớp vẽ.
// Cảnh vẽ theo lớp, lớp z nhỏ vẽ trước. Mô-đun nào cần vẽ thì tự đăng ký lớp của mình:
//   DTC.Render.layer('nguoi', 20, ctx => { ... })
// Lớp đang dùng: 0 trời · 10 nhà · 15 khung chọn · 20 người (Bước 1) · 40 đêm · 45 đèn · 50 hiệu ứng
(function () {
  const C = DTC.CONFIG.view;
  const worldW = () => DTC.data.house.world.W;

  DTC.Render = {
    // W, H: kích thước khung nhìn (điểm); left/right: mép trái/phải trong cảnh;
    // oy: phần dư phía trên khi màn hình cao hơn cảnh; s: hệ số phóng canvas; u: pixel CSS mỗi điểm
    view: { W: C.minW, H: C.H, left: 0, right: C.minW, oy: 0, s: 1, u: 1 },
    camLeft: null,          // null = tự canh giữa
    layers: [],

    layer(name, z, draw) {
      this.layers.push({ name, z, draw });
      this.layers.sort((a, b) => a.z - b.z);
    },

    get pannable() { return this.view.W < worldW(); },

    // Phóng theo số nguyên để pixel không nhoè. Màn hình cao hơn cảnh thì phần dư dồn lên trời.
    resize(canvas, stage) {
      const dpr = window.devicePixelRatio || 1;
      const pw = Math.floor(window.innerWidth * dpr);
      const ph = Math.floor(window.innerHeight * dpr);
      let s = Math.max(1, Math.floor(ph / C.H));
      if (pw / s < C.minW) s = Math.max(1, Math.floor(pw / C.minW));   // điện thoại dọc
      const W = Math.floor(pw / s), H = Math.max(C.H, Math.floor(ph / s)), u = s / dpr;

      canvas.width = W * s;
      canvas.height = H * s;
      stage.style.width = W * u + 'px';
      stage.style.height = H * u + 'px';
      stage.style.setProperty('--u', u);
      this.view = Object.assign(this.view, { W, H, oy: H - C.H, s, u });
      stage.classList.toggle('pannable', this.pannable);
      this.setLeft(this.camLeft === null ? null : this.camLeft);
    },

    // left = null: canh giữa cả dãy
    setLeft(left) {
      const v = this.view, ww = worldW();
      if (!this.pannable) { left = -Math.floor((v.W - ww) / 2); this.camLeft = null; }
      else {
        if (left === null) left = Math.floor((ww - v.W) / 2);
        left = Math.round(DTC.util.clamp(left, 0, ww - v.W));
        this.camLeft = left;
      }
      v.left = left;
      v.right = left + v.W;
    },

    // Toạ độ chuột/ngón tay → toạ độ trong cảnh
    toWorld(canvas, clientX, clientY) {
      const r = canvas.getBoundingClientRect(), v = this.view;
      return { x: (clientX - r.left) / v.u + v.left, y: (clientY - r.top) / v.u - v.oy };
    },

    draw(ctx) {
      const v = this.view;
      ctx.setTransform(v.s, 0, 0, v.s, -v.left * v.s, v.oy * v.s);
      ctx.imageSmoothingEnabled = false;
      for (const l of this.layers) l.draw(ctx, v);
    },
  };
})();
