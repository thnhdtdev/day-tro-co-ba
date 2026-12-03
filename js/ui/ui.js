// Công cụ giao diện dùng chung: thông báo nhỏ (toast) và hộp thoại giữa màn hình (modal).
// Hộp thoại tự dừng game khi mở; nhiều hộp cùng lúc thì xếp hàng, hiện lần lượt.
(function () {
  const $ = id => document.getElementById(id);
  const queue = [];
  let current = null;

  function show(opts) {
    current = opts;
    $('modal-title').textContent = opts.title || '';
    const face = $('modal-face');
    face.innerHTML = '';
    face.hidden = !opts.face;
    if (opts.face) face.appendChild(DTC.UI.pixelImage(opts.face));
    const body = $('modal-body');
    body.innerHTML = '';
    for (const p of [].concat(opts.text || [])) {
      const el = document.createElement('p');
      el.textContent = p;
      body.appendChild(el);
    }
    const bar = $('modal-buttons');
    bar.innerHTML = '';
    for (const b of opts.buttons || [{ label: 'Đóng' }]) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'big-btn' + (b.kind ? ' ' + b.kind : '');
      el.textContent = b.label;
      el.addEventListener('click', () => { DTC.Sound.play('click'); close(); if (b.onClick) b.onClick(); });
      bar.appendChild(el);
    }
    $('modal').hidden = false;
    DTC.Game.hold('modal');
  }

  function close() {
    $('modal').hidden = true;
    current = null;
    if (queue.length) show(queue.shift());
    else DTC.Game.release('modal');
  }

  DTC.UI = {
    // opts: { title, text: 'một đoạn' | ['nhiều', 'đoạn'], face: canvas chân dung,
    //         buttons: [{ label, kind: 'alt'|'warn', onClick }] }
    modal(opts) {
      if (current) queue.push(opts); else show(opts);
    },
    get modalOpen() { return !!current; },

    // Đóng hết hộp thoại và bảng đang mở (ván mới, về màn hình đầu)
    reset() {
      queue.length = 0;
      current = null;
      for (const id of ['modal', 'viewer-card', 'tenant-card', 'room-panel', 'shared', 'book', 'reviews', 'monthend', 'settings']) {
        const e = document.getElementById(id);
        if (e) e.hidden = true;
      }
      for (const r of ['modal', 'viewer', 'room', 'shared', 'book', 'reviews', 'settings', 'lose']) DTC.Game.release(r);
    },

    // Ảnh pixel (canvas nhỏ) phóng theo số nguyên điểm ảnh màn hình cho sắc nét.
    // k: muốn mỗi điểm ảnh to bằng bao nhiêu điểm game (mặc định 0,7).
    pixelImage(src, k = 0.7) {
      const c = document.createElement('canvas');
      c.width = src.width; c.height = src.height;
      c.getContext('2d').drawImage(src, 0, 0);
      const dpr = window.devicePixelRatio || 1;
      const s = Math.max(1, Math.floor((DTC.Render.view.ui || DTC.Render.view.u) * k * dpr)) / dpr;
      c.style.width = src.width * s + 'px';
      c.style.height = src.height * s + 'px';
      c.className = 'pixel-img';
      return c;
    },

    toast(text, ms) {
      const box = $('toasts');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = text;
      box.appendChild(el);
      while (box.children.length > 3) box.firstChild.remove();
      setTimeout(() => el.remove(), ms || 2600);
    },
  };
})();
