// Công cụ giao diện dùng chung: thông báo nhỏ (toast) và hộp thoại giữa màn hình (modal).
// Hộp thoại tự dừng game khi mở; nhiều hộp cùng lúc thì xếp hàng, hiện lần lượt.
// Các bảng (Nâng cấp, Sổ người thuê, Nhóm review, Khu phố, Ki-ốt, Tiệm tạp hoá, Quản lý, thẻ phòng / người xem, Sổ tay, Cài đặt…) KHÔNG dừng game:
// thời gian vẫn chạy phía sau (người dùng muốn vậy). Chỉ hộp cần quyết định mới dừng: hộp thoại, thu tiền cuối tháng, thua.
//   UI.live(id, render, events): bảng đang mở thì có chuyện (events) là vẽ lại, giữ chỗ cuộn, tối đa 1 lần/giây,
//   không vẽ lúc đang nhấn chuột hay đang gõ chữ trong bảng.
(function () {
  const $ = id => document.getElementById(id);
  const queue = [];
  let current = null;
  let shownAt = 0;                 // lúc hộp đang hiện được mở (chặn bấm đúp)
  let timer = null;          // hẹn giờ tự chọn (người treo máy)
  const PANELS = ['viewer-card', 'tenant-card', 'room-panel', 'shared', 'book', 'reviews', 'settings', 'manage', 'hood', 'kiosk', 'shop', 'hire', 'handbook', 'support', 'home-item', 'home-shop', 'pets', 'pet-card', 'xe', 'interview', 'map', 'branch', 'locals', 'quan'];
  const lives = [];
  let pressing = false;
  document.addEventListener('pointerdown', () => { pressing = true; }, true);
  document.addEventListener('pointerup', () => { setTimeout(() => { pressing = false; }, 50); }, true);
  document.addEventListener('pointercancel', () => { pressing = false; }, true);

  // Vẽ lại một bảng đang mở, giữ chỗ cuộn của từng phần cuộn được trong bảng
  function redraw(x) {
    const sec = $(x.id);
    const kept = [];
    for (const e of [sec, ...sec.querySelectorAll('*')]) if (e.scrollTop > 0) kept.push([e === sec ? null : e.className, [...sec.getElementsByClassName(e.className.split(' ')[0] || '_')].indexOf(e), e.scrollTop]);
    x.render();
    for (const [cls, i, top] of kept) {
      const e = cls === null ? sec : sec.getElementsByClassName(cls.split(' ')[0])[Math.max(0, i)];
      if (e) e.scrollTop = top;
    }
  }
  // Phím Esc: đóng bảng trên cùng (không đóng hộp thoại cần quyết định)
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || current) return;
    for (const id of ['feedback', 'support', 'settings', 'handbook', 'book', 'reviews', 'hire', 'shared', 'kiosk', 'shop', 'hood', 'manage', 'interview', 'room-panel', 'viewer-card', 'tenant-card']) {
      const el = $(id);
      if (el && !el.hidden) {
        if (/^(room-panel|viewer-card|tenant-card|interview)$/.test(id)) DTC.emit('scene:tap', { esc: true });   // thẻ trong cảnh: đóng như bấm ra ngoài
        else el.dispatchEvent(new MouseEvent('click', { bubbles: true }));   // bảng: như bấm ra ngoài (mỗi bảng tự đóng)
        return;
      }
    }
  });
  setInterval(() => {
    const now = performance.now();
    for (const x of lives) {
      if (!x.dirty || now - x.at < 1000 || pressing) continue;
      const sec = $(x.id);
      if (!sec || sec.hidden) { x.dirty = false; continue; }
      const a = document.activeElement;
      if (a && sec.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) continue;
      x.dirty = false; x.at = now;
      try { redraw(x); } catch (e) { /* bảng tự lo lỗi của nó */ }
    }
  }, 300);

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
    shownAt = performance.now();
    $('modal-title').textContent = opts.title || '';
    $('modal').classList.toggle('call', opts.cls === 'call');   // Chương 4: quản lý gọi điện (khung điện thoại)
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
      el.addEventListener('click', e => {
        if (e.isTrusted && performance.now() - shownAt < 350) return;    // cú bấm thứ hai của bấm đúp ở hộp trước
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
    get pressing() { return pressing; },             // đang giữ chuột / ngón tay: bảng sống đừng vẽ lại kẻo bấm hụt
    typing: e => !!e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable),   // đang gõ chữ: phím tắt không chạy
    // Có bảng nào đang mở không (bảng không dừng game; chỉ dẫn, giới thiệu lần đầu chờ lúc không có bảng)
    get panelOpen() { return PANELS.some(id => { const e = $(id); return e && !e.hidden; }); },
    live(id, render, events) {
      const x = { id, render, dirty: false, at: 0 };
      lives.push(x);
      for (const ev of events) DTC.on(ev, () => { x.dirty = true; });
    },
    // Đóng các bảng (không đóng hộp thoại): cuối tháng đi thu tiền, thua
    closePanels() {
      for (const id of PANELS) { const e = $(id); if (e) e.hidden = true; }
      if (DTC.Scene) DTC.Scene.selected = null;
    },

    // Đóng hết hộp thoại và bảng đang mở (ván mới, về màn hình đầu)
    reset() {
      stopTimer();
      queue.length = 0;
      current = null;
      for (const id of ['modal', 'monthend', ...PANELS]) {
        const e = document.getElementById(id);
        if (e) e.hidden = true;
      }
      for (const r of ['modal', 'lose']) DTC.Game.release(r);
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
