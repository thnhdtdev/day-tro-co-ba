// Chuyện nhà mình (Bước 6), phần giao diện (mô-đun HomeStoryUI; logic js/systems/home-story.js, chữ data/home-story.js).
//   'story:talk' → người thuê nhắc nhà chủ trọ (toast).
//   'story:vip'  → cắt cảnh Cô Ba về tận nơi xem nhà khi lên Siêu VIP: về cảnh Nhà mình, game đứng yên (Game.hold 'vip'),
//                  hai vạch đen trên dưới + chữ, khung nhìn lướt từ bãi xe đầu xóm qua nhà; taxi đỗ, Cô Ba kéo va li đi tới cổng
//                  (lớp vẽ 'story-cut' trên cảnh 'home'). Chạm để sang khung, nút Bỏ qua. Xong: HomeStory.vipDone() + hộp danh hiệu.
//   Đang có hộp quyết định / hướng dẫn thì chờ rồi mới chạy.
(function () {
  const D = () => DTC.data.homeStory;
  const U = DTC.util;
  const CAM = { lot: -270, house: 40 };                                    // Bước 7A: bãi xe dời trái (chừa lô đất trống)
  const FLOOR = 166, TAXI_X = -250, WALK = [-226, -24];
  let cut = null;                 // { i, t0, from, to, start, el, cap }
  let waiting = false;

  const now = () => performance.now() / 1000;
  const ease = k => k * k * (3 - 2 * k);

  function overlay() {
    const el = document.createElement('div');
    el.id = 'story-cut';
    el.innerHTML = '<div class="sc-bar top"></div><div class="sc-bar bot"><p class="sc-cap"></p><button class="sc-skip pill">Bỏ qua</button></div>';
    document.getElementById('stage').appendChild(el);
    el.addEventListener('pointerdown', e => { if (e.target.classList.contains('sc-skip')) finish(); else next(); });
    return el;
  }
  function show(i) {
    const sc = D().vipScenes[i];
    cut.i = i; cut.t0 = now();
    cut.from = DTC.Render.cam ? DTC.Render.cam.cx : CAM[sc.cam];
    cut.to = CAM[sc.cam];
    cut.el.querySelector('.sc-cap').textContent = (sc.coba ? 'Cô Ba: ' : '') + sc.text;
    if (sc.coba) DTC.Sound.play('levelup');
  }
  function next() { if (!cut) return; if (cut.i + 1 < D().vipScenes.length) show(cut.i + 1); else finish(); }
  function finish() {
    if (!cut) return;
    cut.el.remove();
    cut = null;
    document.getElementById('stage').classList.remove('cutscene');
    DTC.Game.release('vip');
    DTC.HomeStory.vipDone();
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
      title: 'Đại gia xóm Hoa Sứ',
      text: [D().vipDone],
      buttons: [{ label: 'Dạ, con cảm ơn cô' }],
    });
  }
  function play() {
    if (cut) return;
    if (DTC.UI.modalOpen || (DTC.Tutorial && DTC.Tutorial.active)) { waiting = true; return; }
    waiting = false;
    if (DTC.Render.where !== 'home') DTC.HomePanel.go('home', true);
    DTC.UI.closePanels();
    DTC.Game.hold('vip');
    cut = { el: overlay(), start: now() };
    document.getElementById('stage').classList.add('cutscene');
    DTC.Render.cam = { cx: CAM.lot, cy: DTC.Render.cam ? DTC.Render.cam.cy : 120 };
    DTC.Render.place();
    show(0);
  }
  // Khung nhìn lướt, tự sang khung sau 4 giây
  function tick() {
    requestAnimationFrame(tick);
    if (waiting && !DTC.UI.modalOpen) play();
    if (!cut) return;
    const k = Math.min(1, (now() - cut.t0) / 1.6), R = DTC.Render;
    if (R.cam) { R.cam = { cx: cut.from + (cut.to - cut.from) * ease(k), cy: R.cam.cy }; R.place(); }
    if (now() - cut.t0 > 4.2) next();
  }
  // Taxi + Cô Ba kéo va li (vẽ trên cảnh nhà mình, chỉ khi đang cắt cảnh)
  function draw(g) {
    if (!cut) return;
    const t = now() - cut.start, walkT = Math.max(0, Math.min(1, (t - 1.2) / 8));
    if (DTC.XeArt && t < 12) DTC.XeArt.car(g, 1, TAXI_X, FLOOR + 6);
    const x = WALK[0] + (WALK[1] - WALK[0]) * walkT, moving = walkT > 0 && walkT < 1;
    if (t < 1.2) return;
    const frame = moving ? 1 + (Math.floor(t * 6) % 2) : 0;
    DTC.Sprites.draw(g, DTC.Looks.fixed('coBa'), x, FLOOR, moving ? 'right' : 'down', frame, 'vui');
    // va li kéo phía sau
    const vx = Math.round(x - 11), vy = FLOOR - 10;
    g.fillStyle = '#5a3a5a'; g.fillRect(vx - 1, vy - 1, 8, 11);
    g.fillStyle = '#b0506a'; g.fillRect(vx, vy, 6, 9);
    g.fillStyle = '#d07a90'; g.fillRect(vx, vy, 6, 1); g.fillRect(vx + 2, vy - 3, 1, 3);
    g.fillStyle = '#2a2230'; g.fillRect(vx, vy + 9, 2, 1); g.fillRect(vx + 4, vy + 9, 2, 1);
  }

  DTC.module('HomeStoryUI', {
    init() {
      DTC.on('story:talk', ({ tenant, text }) => DTC.UI.toast(tenant.call + ' (nói về nhà mình): “' + text + '”', 4500));
      DTC.on('story:vip', () => play());
      DTC.Render.layer('story-cut', 35, draw, 'home');
      requestAnimationFrame(tick);
    },
    get playing() { return !!cut; },
    play,
  });
})();
