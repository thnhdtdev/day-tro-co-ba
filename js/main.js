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
    if (!saved) { DTC.Save.enabled = false; DTC.State.newGame(); }
    DTC.Title.show(saved);
  }

  // 2. Co giãn theo cửa sổ
  const resize = () => R.resize(canvas, stage);
  window.addEventListener('resize', resize);
  resize();

  // 3. Chạm / kéo: kéo ngang để xem dãy trọ khi màn hình hẹp; chạm (không kéo) là bấm vào cảnh
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, left: R.view.left, moved: false };
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
    if (drag.moved && R.pannable) R.setLeft(drag.left - (e.clientX - drag.x) / R.view.u);
  });
  canvas.addEventListener('pointerup', e => {
    if (drag && !drag.moved) {
      const w = R.toWorld(canvas, e.clientX, e.clientY);
      // Mô-đun nạp sau (vẽ đè lên trên) được hỏi trước; ai có hàm tap() trả về true là đã nhận
      let taken = false;
      for (let i = DTC.modules.length - 1; i >= 0 && !taken; i--) {
        const m = DTC.modules[i];
        if (typeof m.tap === 'function') taken = m.tap(w.x, w.y);
      }
      if (!taken) DTC.emit('scene:tap', { x: w.x, y: w.y });
    }
    drag = null;
  });
  window.addEventListener('pointercancel', () => { drag = null; });

  // 4. Vòng lặp: cập nhật theo bước cố định 1/60 giây, tối đa 0,5 giây mỗi khung
  let last = performance.now();
  function frame(now) {
    let dt = Math.min(T.maxDt, (now - last) / 1000) * DTC.Game.speed;
    last = now;
    while (dt > 0 && DTC.Game.running) {
      const h = Math.min(T.step, dt);
      DTC.call('update', h);
      dt -= h;
    }
    R.draw(ctx);
    DTC.call('frame');
    DTC.Save.tick();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
