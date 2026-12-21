// Cắt cảnh Cô Ba về, hết Chương 4 (Bước 6C; mô-đun MilestoneCut). Logic cột mốc: js/systems/milestone.js, chữ: data/milestone.js cut / summary.
//   chapter:end Chương 4 (đã có Milestone.mark) → về cảnh hẻm 47 (đang ở nhà / dãy khác thì về liền), game đứng (Game.hold 'cotmoc'),
//   hai vạch đen + chữ như cắt cảnh Siêu VIP (#story-cut, home-story-ui.js). Khung: start → theo cột mốc (đạt cả hai thêm both) → end.
//   Vẽ (lớp 'cotmoc-cut' trên cảnh hẻm 47): xe khách đầu hẻm, Cô Ba kéo va li đi tới cổng, chủ trọ đứng chờ; tiệc (đèn dây, bàn),
//   xấp giấy tờ, người thuê cũ đứng chụp hình (đèn flash), Cô Ba đi một vòng. Chạm để sang khung, nút Bỏ qua.
//   Xong: bảng Tổng kết 4 năm (Milestone.summary) → Cô Ba nói (CoBa.milestoneCall) → 'milestone:done' (support.js mời ủng hộ sau đó).
//   Đang có hộp quyết định / hướng dẫn thì chờ rồi mới chạy. Tắt trang trước khi xong (state.milestone.shown chưa ghi): mở lại chiếu lại.
(function () {
  const D = () => DTC.data.milestone;
  const C = () => D().cut;
  const now = () => performance.now() / 1000;
  const ease = k => k * k * (3 - 2 * k);
  const WALK_Y = 170, GATE = 14, ME = 30, BUS_X = -186, BUS_Y = 196;
  let cut = null;            // { list, i, t0, from, to, start, el, end (chapter:end), shows: Set, flashAt }
  let pending = null, waiting = false;

  function frames(mark) {
    const c = C(), mid = (c[mark.id] || []).slice();
    if (mark.id === 'trum' && mark.both) mid.push(...c.both);
    return c.start.concat(mid, c.end);
  }
  function overlay() {
    const el = document.createElement('div');
    el.id = 'story-cut';
    el.innerHTML = '<div class="sc-bar top"></div><div class="sc-bar bot"><p class="sc-cap"></p><button class="sc-skip pill">Bỏ qua</button></div>';
    document.getElementById('stage').appendChild(el);
    el.addEventListener('pointerdown', e => { if (e.target.classList.contains('sc-skip')) finish(); else next(); });
    return el;
  }
  function show(i) {
    const sc = cut.list[i];
    cut.i = i; cut.t0 = now();
    cut.from = DTC.Render.cam ? DTC.Render.cam.cx : C().cam[sc.cam];
    cut.to = C().cam[sc.cam];
    if (sc.show) cut.shows.add(sc.show);
    if (sc.flash) cut.flashAt = now() + 1.2;
    cut.el.querySelector('.sc-cap').textContent = (sc.coba ? 'Cô Ba: ' : '') + sc.text;
    if (sc.coba) DTC.Sound.play('levelup');
    if (sc.show === 'tiec') DTC.Sound.play('party');
  }
  function next() { if (!cut) return; if (cut.i + 1 < cut.list.length) show(cut.i + 1); else finish(); }
  function finish() {
    if (!cut) return;
    const end = cut.end;
    cut.el.remove();
    cut = null;
    document.getElementById('stage').classList.remove('cutscene');
    DTC.Game.release('cotmoc');
    const S = D().summary;
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
      title: S.title,
      text: DTC.Milestone.summary().map(r => r.label + ': ' + r.value),
      buttons: [{ label: 'Tiếp', onClick: () => setTimeout(() => DTC.CoBa.milestoneCall(end), 50) }],
    });
  }
  function play() {
    if (cut || !pending) return;
    if (DTC.UI.modalOpen || (DTC.Tutorial && DTC.Tutorial.active) || (DTC.HomeStoryUI && DTC.HomeStoryUI.playing)) { waiting = true; return; }
    waiting = false;
    const end = pending; pending = null;
    DTC.UI.closePanels();
    const map = document.getElementById('map'); if (map) map.hidden = true;
    if (DTC.Render.where !== 'day') DTC.HomePanel.go('day', true);
    const P = DTC.Props;
    if (P && P.ready && P.cur !== P.home) P.go(P.home);
    DTC.Game.hold('cotmoc');
    cut = { list: frames(DTC.Milestone.mark), el: overlay(), start: now(), end, shows: new Set(), flashAt: 0, old: oldTenants() };
    document.getElementById('stage').classList.add('cutscene');
    const R = DTC.Render, v = R.view;
    R.cam = { cx: C().cam.dau, cy: v.top + v.H / 2 };
    R.place();
    show(0);
  }
  // Khung nhìn lướt, tự sang khung sau 4,5 giây
  function tick() {
    requestAnimationFrame(tick);
    if (waiting && !DTC.UI.modalOpen) play();
    if (!cut) return;
    const k = Math.min(1, (now() - cut.t0) / 1.6), R = DTC.Render;
    if (R.cam) { R.cam = { cx: cut.from + (cut.to - cut.from) * ease(k), cy: R.cam.cy }; R.place(); }
    if (now() - cut.t0 > 4.5) next();
  }

  // Người thuê cũ về chụp hình: người dọn đi vui vẻ (không bỏ ngang, không nợ) ở hẻm 47, tối đa 6
  function oldTenants() {
    const P = DTC.Props, book = (P && P.ready ? P.of(P.home).book : DTC.state.book) || [];
    return book.filter(b => b.look && !b.broke && !b.unpaid && b.reason !== 'duoi').slice(-6);
  }

  // ----- Vẽ -----
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function bus(g, x, y) {
    R(g, x, y - 26, 60, 22, '#f2efe6'); R(g, x, y - 26, 60, 2, '#ffffff'); R(g, x, y - 12, 60, 3, '#2f6e5a'); R(g, x, y - 9, 60, 2, '#c8362b');
    for (let k = 0; k < 6; k++) R(g, x + 4 + k * 8, y - 22, 6, 7, '#7fb3c9');                     // cửa sổ
    R(g, x + 52, y - 22, 6, 13, '#4b4f5a'); R(g, x + 53, y - 21, 4, 5, '#9fc9db');                    // cửa
    R(g, x - 1, y - 5, 62, 2, '#3c3a48');
    for (const wx of [x + 10, x + 46]) { R(g, wx - 4, y - 5, 9, 6, '#2a2832'); R(g, wx - 1, y - 3, 3, 2, '#9aa3ad'); }
    g.save(); g.font = '5px "VT323", monospace'; g.fillStyle = '#2f6e5a'; g.textAlign = 'center';
    g.fillText('ĐÀ LẠT – SÀI GÒN', x + 28, y - 13.5); g.restore();
  }
  function suitcase(g, x, y) {
    R(g, x - 1, y - 11, 8, 11, '#5a3a5a'); R(g, x, y - 10, 6, 9, '#b0506a'); R(g, x, y - 10, 6, 1, '#d07a90'); R(g, x + 2, y - 13, 1, 3, '#2a2230');
  }
  function party(g, t) {
    const y0 = 128, x0 = -110, x1 = 120, cols = ['#ffd166', '#ef476f', '#06d6a0', '#7fb3ff'];
    for (let x = x0; x < x1; x += 2) R(g, x, y0 + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6), 2, 1, '#3c3a48');
    for (let x = x0 + 6, k = 0; x < x1; x += 10, k++) {
      const y = y0 + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6) + 1, on = (Math.floor(t * 3) + k) % 3 !== 0;
      R(g, x, y, 3, 4, on ? cols[k % 4] : '#6b6476');
    }
    for (const tx of [-80, -30]) {                                                           // bàn tiệc giữa hẻm
      R(g, tx, 184, 30, 3, '#c94b3d'); R(g, tx, 187, 30, 1, '#8a2f26'); R(g, tx + 2, 188, 2, 7, '#5a4a3e'); R(g, tx + 26, 188, 2, 7, '#5a4a3e');
      R(g, tx + 5, 181, 6, 3, '#f2efe6'); R(g, tx + 7, 180, 3, 1, '#e8a33c'); R(g, tx + 16, 181, 7, 3, '#f2efe6'); R(g, tx + 18, 180, 4, 1, '#7cc06a');
      R(g, tx + 13, 178, 2, 6, '#3f8f5a');                                                    // chai nước ngọt
    }
  }
  function draw(g) {
    if (!cut) return;
    const t = now() - cut.start, coba = DTC.Looks.fixed('coBa'), me = DTC.Profile.look;
    const busIn = Math.min(1, t / 1.6);
    bus(g, BUS_X - 40 * (1 - ease(busIn)), BUS_Y);
    if (cut.shows.has('tiec')) party(g, t);
    // Cô Ba: xuống xe đi tới cổng (từ giây 1,8 tới 10)
    const walkT = Math.max(0, Math.min(1, (t - 1.8) / 8.2)), x0 = BUS_X + 50, xs = x0 + (GATE - x0) * walkT;
    let cx = xs, cy = walkT < 0.12 ? 186 - (186 - WALK_Y) * (walkT / 0.12) : WALK_Y, dir = 'right';
    const moving = walkT > 0 && walkT < 1;
    if (cut.shows.has('vong') && walkT >= 1) {                                               // đi một vòng các phòng
      const k = ((t - 10) / 10) % 1, room = DTC.data.house.rooms[0];
      const far = room.x + 240, p = k < 0.5 ? k * 2 : 2 - k * 2;
      cx = GATE + (far - GATE) * p; dir = k < 0.5 ? 'right' : 'left';
    }
    const walking = moving || cut.shows.has('vong') && walkT >= 1;
    if (t >= 1.8) {
      DTC.Sprites.draw(g, coba, cx, cy, walking ? dir : 'down', walking ? 1 + (Math.floor(t * 6) % 2) : 0, 'vui');
      if (!cut.shows.has('vong') || walkT < 1) suitcase(g, Math.round(cx - (walking ? 11 : 9)), cy);
      if (cut.shows.has('giay')) { R(g, cx + 5, cy - 14, 6, 8, '#fbf7ec'); R(g, cx + 6, cy - 12, 4, 1, '#9aa3ad'); R(g, cx + 6, cy - 10, 4, 1, '#9aa3ad'); R(g, cx + 6, cy - 8, 2, 1, '#c8362b'); }
    }
    // Chủ trọ đứng chờ ở cổng
    DTC.Sprites.draw(g, me, ME + (cut.shows.has('chup') ? 4 : 0), WALK_Y, walkT >= 1 ? 'down' : 'left', 0, 'vui');
    // Người thuê cũ về chụp hình
    if (cut.shows.has('chup')) {
      cut.old.forEach((b, k) => DTC.Sprites.draw(g, b.look, -58 + k * 12, WALK_Y + (k % 2 ? 3 : 0), 'down', 0, 'vui'));
      if (cut.flashAt && now() >= cut.flashAt && now() < cut.flashAt + 0.25) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(-200, 0, 900, 300); }
    }
  }

  DTC.module('MilestoneCut', {
    init() {
      DTC.on('chapter:end', e => { if (e.chapter.n === 4 && DTC.Milestone.mark) { pending = e; setTimeout(play, 400); } });
      // Tắt trang giữa cắt cảnh / trước lời Cô Ba: mở lại thì chiếu lại (state.milestone.shown ghi lúc xong)
      DTC.on('milestone:done', () => { DTC.state.milestone.shown = true; });
      DTC.on('game:loaded', () => {
        const s = DTC.state, mk = DTC.Milestone.mark, done = s.chapter.done[4];
        if (!mk || s.milestone.shown || !done || cut || pending) return;
        const ch = DTC.data.chapters.find(c => c.n === 4), next = DTC.data.chapters.find(c => c.n === 5);
        const goals = (done.goals || []).map(g => ({ id: g.id, ok: g.ok, title: (ch.goals.find(x => x.id === g.id) || {}).text || g.id, text: g.ok ? 'đạt' : 'chưa đạt' }));
        pending = { chapter: ch, ok: done.ok, goals, reward: done.ok ? ch.reward : 0, next };
        const go = () => setTimeout(play, 600);
        if (DTC.Title && DTC.Title.isOpen) { const off = DTC.on('title:close', () => { off(); go(); }); } else go();
      });
      DTC.Render.layer('cotmoc-cut', 44.5, draw, 'hem');
      requestAnimationFrame(tick);
    },
    get playing() { return !!cut; },
    get waiting() { return !!pending; },
    play,
  });
})();
