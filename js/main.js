// Khởi động game: nạp ván, co giãn màn hình, chạm/kéo, vòng lặp khung hình.
// File này nạp CUỐI CÙNG. Thêm tính năng mới thường không cần sửa file này:
// tạo mô-đun mới (DTC.module) với các hàm móc init/newGame/update/frame là đủ.
(function () {
  const T = DTC.CONFIG.time;
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const R = DTC.Render;

  // 1. Khởi tạo mô-đun, rồi tải bản lưu hoặc mở ván mới.
  //    Chơi thường: hiện màn hình đầu (có bản lưu thì dãy trọ phía sau là ván đó; chưa có thì là ván xem trước, không lưu).
  //    Có tham số thử nghiệm (?moi, ?seed, ?tien...): vào thẳng game.
  DTC.call('init');
  const P = DTC.Dev.params;
  if (DTC.Dev.testing) {
    if (P.moi || !DTC.Save.load()) DTC.State.newGame(P.seed);
    DTC.Dev.apply();
  } else {
    const saved = DTC.Save.load();
    if (!saved) { DTC.Save.broken = DTC.Save.has(); DTC.Save.enabled = false; DTC.State.newGame(); }   // broken: có ván mà không mở được (title.js hỏi trước khi xoá)
    DTC.Title.show(saved);
  }

  // 2. Co giãn theo cửa sổ (khung nhìn: js/gfx/render.js)
  R.init(canvas, stage);
  window.addEventListener('resize', () => R.resize());
  R.resize();

  // 3. Chạm / kéo / phóng:
  //    kéo (chuột hoặc một ngón) = dời khung nhìn · chạm không kéo = bấm vào cảnh
  //    lăn chuột / chụm hai ngón / phím + − = phóng to thu nhỏ · phím 0 = về dãy trọ
  const pts = new Map();               // ngón tay / chuột đang chạm
  let drag = null, pinch = null;
  canvas.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {                               // bắt đầu chụm hai ngón
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) };
      drag = null;
      return;
    }
    drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
  });
  canvas.addEventListener('pointermove', e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d / pinch.d > 1.3 || d / pinch.d < 0.77) {
        R.zoomBy(d > pinch.d ? 1 : -1, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinch.d = d;
      }
      return;
    }
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
    if (drag.moved && R.pannable) R.panBy(-(e.clientX - drag.lx) / R.view.u, -(e.clientY - drag.ly) / R.view.u);
    drag.lx = e.clientX; drag.ly = e.clientY;
  });
  const lift = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  canvas.addEventListener('pointerup', e => {
    lift(e);
    if (drag && !drag.moved) {
      const w = R.toWorld(canvas, e.clientX, e.clientY);
      // Mô-đun nạp sau (vẽ đè lên trên) được hỏi trước; ai có hàm tap() trả về true là đã nhận
      // Mỗi mô-đun thuộc một nơi (m.place là chữ, mặc định 'day' = dãy trọ): chỉ hỏi mô-đun của nơi đang xem.
      // m.place không phải chữ (Hood.place là hàm tìm nhà hàng xóm) thì coi như 'day'.
      let taken = false;
      for (let i = DTC.modules.length - 1; i >= 0 && !taken; i--) {
        const m = DTC.modules[i];
        if (m.hem && !(DTC.Props && DTC.Props.atHome)) continue;     // đồ của hẻm 47 (hàng xóm, ki-ốt, chỗ cho thuê, bảng cảm ơn): ở dãy khác thì không có
        if (typeof m.tap === 'function' && (typeof m.place === 'string' ? m.place : 'day') === R.where) taken = m.tap(w.x, w.y);
      }
      if (!taken) DTC.emit(R.where === 'day' ? 'scene:tap' : R.where + ':tap', { x: w.x, y: w.y });
    }
    drag = null;
  });
  window.addEventListener('pointercancel', e => { lift(e); drag = null; });
  window.addEventListener('pointerup', e => { lift(e); if (e.target !== canvas) drag = null; });
  // Bánh xe / trackpad:
  //   chụm hai ngón trên trackpad (trình duyệt gửi kèm ctrlKey) hoặc Ctrl + lăn  → phóng
  //   con lăn chuột (từng nấc ±120)                                              → phóng
  //   vuốt hai ngón trên trackpad (trái/phải, lên/xuống)                          → dời khung nhìn
  let wheel = 0;
  const isMouseWheel = e => e.deltaMode !== 0 || (e.deltaX === 0 && e.wheelDeltaY && e.wheelDeltaY % 120 === 0);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (e.ctrlKey || isMouseWheel(e)) {
      wheel += e.deltaY;
      const need = e.ctrlKey ? 25 : 60;                 // chụm trackpad gửi số nhỏ: nhạy hơn
      if (Math.abs(wheel) >= need) { R.zoomBy(wheel < 0 ? 1 : -1, e.clientX, e.clientY); wheel = 0; }
      return;
    }
    R.panBy(e.deltaX / R.view.u, e.deltaY / R.view.u);
  }, { passive: false });
  // Safari trên Mac: chụm trackpad đi qua sự kiện gesture riêng
  let gesture = 1;
  canvas.addEventListener('gesturestart', e => { e.preventDefault(); gesture = 1; });
  canvas.addEventListener('gesturechange', e => {
    e.preventDefault();
    if (e.scale / gesture > 1.25) { R.zoomBy(1, e.clientX, e.clientY); gesture = e.scale; }
    else if (e.scale / gesture < 0.8) { R.zoomBy(-1, e.clientX, e.clientY); gesture = e.scale; }
  });
  window.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || DTC.UI.modalOpen || DTC.UI.typing(e)) return;
    if (e.key === '+' || e.key === '=') R.zoomBy(1);
    else if (e.key === '-' || e.key === '_') R.zoomBy(-1);
    else if (e.key === '0') R.home();
    else if (e.key.startsWith('Arrow')) {
      const k = 12 / Math.max(1, R.view.s / R.fit);
      R.panBy(e.key === 'ArrowLeft' ? -k : e.key === 'ArrowRight' ? k : 0, e.key === 'ArrowUp' ? -k : e.key === 'ArrowDown' ? k : 0);
    }
  });

  // 4. Vòng lặp: cập nhật theo bước cố định 1/60 giây, tối đa 0,5 giây mỗi khung
  let last = performance.now();
  function frame(now) {
    let dt = Math.min(T.maxDt, (now - last) / 1000) * DTC.Game.speed;
    last = now;
    while (dt > 0 && DTC.Game.running) {
      const h = Math.min(T.step, dt), g = h / DTC.Clock.slow;   // trong quán: giờ game chậm, cảnh quán vẫn giây thật
      for (const m of DTC.modules) if (typeof m.update === 'function') m.update(m.realtime ? h : g);
      dt -= h;
    }
    R.draw(ctx);
    DTC.call('frame');
    DTC.Save.tick();
    if (bootEl) { bootEl.remove(); bootEl = null; }      // vẽ xong khung đầu: gỡ màn "Đang tải" (index.html)
    requestAnimationFrame(frame);
  }
  let bootEl = document.getElementById('boot');
  requestAnimationFrame(frame);
})();
