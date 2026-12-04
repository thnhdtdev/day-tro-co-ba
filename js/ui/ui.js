// Công cụ giao diện dùng chung: thông báo nhỏ (toast) và hộp thoại giữa màn hình (modal).
// Hộp thoại tự dừng game khi mở; nhiều hộp cùng lúc thì xếp hàng, hiện lần lượt.
(function () {
  const $ = id => document.getElementById(id);
  const queue = [];
  let current = null;
  let timer = null;          // hẹn giờ tự chọn (người treo máy)

  // Thanh thời gian: hết giờ mà chưa bấm thì tự bấm nút auto.index
  function startTimer(auto, buttons) {
    const box = $('modal-timer'), fill = $('modal-timer-fill'), pick = buttons[auto.index];
    box.hidden = false;
    $('modal-timer-text').textContent = 'Không chọn thì sau ' + auto.sec + ' giây tự chọn: ' + pick.label;
    fill.style.transition = 'none';
    fill.style.width = '100%';
    void fill.offsetWidth;                                  // cho trình duyệt vẽ 100% trước rồi mới chạy về 0
    fill.style.transition = 'width ' + auto.sec + 's linear';
    fill.style.width = '0%';
    let left = auto.sec;
    timer = setInterval(() => {
      left -= 1;
      if (left > 0) { $('modal-timer-text').textContent = 'Không chọn thì sau ' + left + ' giây tự chọn: ' + pick.label; return; }
      stopTimer();
      const el = $('modal-buttons').children[auto.index];
      if (el) el.click();
    }, 1000);
  }
  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
    $('modal-timer').hidden = true;
  }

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
    const buttons = opts.buttons || [{ label: 'Đóng' }];
    buttons.forEach((b, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'big-btn' + (b.kind ? ' ' + b.kind : '') + (opts.auto && opts.auto.index === i ? ' auto-pick' : '');
      el.textContent = b.label;
      el.addEventListener('click', () => {
        const checked = !!opts.check && $('modal-check-input').checked;   // đọc ô "không hỏi lại" trước khi đóng
        DTC.Sound.play('click'); close(); if (b.onClick) b.onClick(checked);
      });
      bar.appendChild(el);
    });
    $('modal-check').hidden = !opts.check;
    $('modal-check-input').checked = false;
    if (opts.check) $('modal-check-text').textContent = opts.check.label;
    stopTimer();
    $('modal').hidden = false;
    if (opts.auto && buttons[opts.auto.index]) startTimer(opts.auto, buttons);   // sau khi hiện hộp, thanh mới chạy mượt
    DTC.Game.hold('modal');
  }

  function close() {
    stopTimer();
    $('modal').hidden = true;
    current = null;
    if (queue.length) show(queue.shift());
    else DTC.Game.release('modal');
  }

  DTC.UI = {
    // opts: { title, text: 'một đoạn' | ['nhiều', 'đoạn'], face: canvas chân dung,
    //         buttons: [{ label, kind: 'alt'|'warn', onClick }],
    //         auto: { sec, index } hết sec giây (giờ thật) chưa bấm thì tự bấm nút thứ index (người treo máy),
    //         check: { label } ô đánh dấu; onClick(checked) nhận ô đó có được đánh dấu không }
    modal(opts) {
      if (current) queue.push(opts); else show(opts);
    },
    get modalOpen() { return !!current; },

    // Đóng hết hộp thoại và bảng đang mở (ván mới, về màn hình đầu)
    reset() {
      stopTimer();
      queue.length = 0;
      current = null;
      for (const id of ['modal', 'viewer-card', 'tenant-card', 'room-panel', 'shared', 'book', 'reviews', 'monthend', 'settings', 'manage', 'hood', 'kiosk', 'handbook', 'support']) {
        const e = document.getElementById(id);
        if (e) e.hidden = true;
      }
      for (const r of ['modal', 'viewer', 'room', 'shared', 'book', 'reviews', 'settings', 'lose', 'manage', 'hood', 'kiosk', 'handbook', 'support']) DTC.Game.release(r);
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
