// Chỉ dẫn đúng lúc: lần đầu gặp chuyện gì (tình huống, cuối tháng, người báo dọn đi, đồ hư, hàng xóm kỵ, Chương 2…) thì Cô Ba nhắn
// một khung nhỏ, mỗi chuyện một lần. Lời ở data/tips.js (tips), khi nào hiện ở WHEN dưới đây (cùng id).
//   - Kiểu on: theo sự kiện (match lọc). Kiểu poll: xét điều kiện vài lần mỗi giây. go: kéo khung nhìn tới chỗ đó lúc hiện.
//   - over: hiện được cả khi đang mở hộp thoại / bảng (chỉ dẫn cho chính cái đang mở). Không có over thì chờ lúc rảnh (không bảng nào mở).
//   - Chỉ dẫn lúc rảnh cách nhau ít nhất 20 giây. Đang hiện thì thời gian đứng yên (lý do 'tip'). Nút: Dạ · Xem sổ tay (mở đúng mục) · Tắt chỉ dẫn (bật lại trong Cài đặt).
//   - Không hiện lúc màn hình đầu, intro, hướng dẫn tháng đầu (chưa xong hướng dẫn thì chưa có chỉ dẫn).
// state.tips = { seen: { id: tháng đã hiện }, off } — chơi thử bằng tham số thì tắt (bật bằng ?chidan).
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const D = () => DTC.data.tips;
  const S = () => DTC.state;
  const me = () => S().monthEnd;
  const has = f => DTC.Chapters.has(f);
  const atHome = () => !!S().home && (DTC.Render.where === 'home' || DTC.Render.where === 'trong');
  const hated = () => {
    const L = DTC.Tenants.list(), hate = DTC.CONFIG.neighbors.hate;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (DTC.Neighbors.rel(L[i].id, L[j].id) <= hate) return true;
    return false;
  };

  const WHEN = {
    'tinh-huong': { on: 'situation:show', match: e => !e.auto && !/^(hui|ct)-/.test(e.sit.id), over: true },
    'hui': { on: 'situation:show', match: e => e.sit.id === 'hui-moi', over: true },
    'cho-trong': { on: 'situation:show', match: e => /^ct-(bien|xe|angten)$/.test(e.sit.id), over: true },
    'thu-tien': { poll: () => me() && me().stage === 'rent', over: true },
    'dien-nuoc': { poll: () => has('dienNuoc') && me() && me().stage === 'rent', over: true },
    'bao-don-di': { poll: () => me() && me().stage !== 'rent' && me().report && me().report.notices.length > 0, over: true },
    'buon': { poll: () => !me() && DTC.Tenants.list().some(t => t.happy < 40 && t.leavingAt == null) },
    'do-hu': { poll: () => !me() && S().rooms.some(r => r.broken && r.broken.length) },
    'ky-nhau': { poll: () => !me() && hated() },
    'review': { on: 'review:post' },
    'tiem': { poll: () => !me() && !S().shop.open && S().time.day >= 2, go: () => DTC.ShopPanel.goTo() },
    'tiem-khach': { poll: () => DTC.ShopScene.waiting > 0, over: true, go: () => { if (!DTC.UI.panelOpen) DTC.ShopPanel.goTo(); } },
    'tiem-hoi': { poll: () => DTC.ShopScene.asking > 0, over: true, go: () => { if (!DTC.UI.panelOpen) DTC.ShopPanel.goTo(); } },
    'tiem-hu': { poll: () => !me() && S().shop.open && DTC.data.shop.items.some(x => x.life && DTC.Shop.expiring(x.id) > 0) },
    'tiem-cap': { poll: () => !me() && S().shop.open && S().shop.lvl === 1 && !DTC.Shop.upgradeBlock() },
    'tiem-nguoi': { poll: () => !me() && DTC.Shop.canHire && !S().shop.staff && S().shop.lvl >= 2 },
    'xin-viec': { on: 'hire:arrive' },                                       // Tìm người làm (KICH-BAN-TUYEN-NGUOI.md Bước 4)
    'len-bac': { on: 'situation:show', match: e => e.sit.id === 'tn-len-bac', over: true },
    'tiem-mua': { poll: () => !me() && S().shop.open && Object.keys(DTC.data.shop.seasons).some(id => DTC.Shop.seasonPre(id)
      || (DTC.Shop.seasonOn(id) && !DTC.Shop.seasonOn(id, (DTC.Clock.month + 10) % 12 + 1) && S().time.day <= 10 && DTC.Shop.seasonItems(id).every(x => DTC.Shop.stock(x.id) <= 0 && !DTC.Shop.pending(x.id)))), go: () => DTC.ShopPanel.goTo() },
    'tiem-het': { poll: () => !me() && S().shop.open && !S().shop.order && DTC.Shop.empties.length >= 2 },
    'tien-it': { poll: () => !me() && S().money < 1000000 && S().debt > 0 },
    'chuong-2': { poll: () => DTC.Chapters.n >= 2 && S().chapter.intro },
    'hop-dong': { on: 'person:tap', match: () => has('hopDong'), over: true },
    'khu-pho': { on: 'click:btn-hood', over: true },
    'xay-tang': { poll: () => has('xayTang') && DTC.Hood.rep >= DTC.data.hood.levels.permit && !S().built.tang2 },
    'ki-ot': { poll: () => has('kiot') && S().time.m > S().chapter.startM && DTC.Kiosk.stage === 'none' },
    'doi-thu': { on: 'rival:open' },
    // Chương 3 (Bước 8B)
    'chuong-3': { poll: () => DTC.Chapters.n >= 3 && S().chapter.intro },
    'metro': { poll: () => !me() && DTC.Chapters.n >= 3 && DTC.BigEvents.metroWork },
    'metro-chay': { poll: () => !me() && DTC.Chapters.n >= 3 && DTC.BigEvents.metroRunning },
    'tang3': { poll: () => !me() && has('tang3') && DTC.Construction.here && S().built.tang2 && !S().built.tang3 && !S().construction && DTC.Construction.canPermit('tang3') },
    'can-ho': { poll: () => !me() && DTC.Apts.on && !DTC.Apts.list().length && DTC.Viewing.emptyRooms().some(id => DTC.Apts.partners(id).length) },
    'nguoi-lam-day': { poll: () => !me() && DTC.Staff.on && !DTC.Staff.ids().length && S().time.m > S().chapter.startM },
    'bo-noi-that': { on: 'room:tap', match: () => DTC.Furnish.on && !DTC.UI.modalOpen, over: true },
    // Mua bộ nội thất mà chưa xây tầng 3, tiền còn dưới giá tầng 3: nhắc để dành xây trước (mục tiêu Chương 3)
    'tang3-truoc': { on: 'furnish:change', match: e => !!e.set && has('tang3') && DTC.Construction.here && !S().built.tang3 && !(S().construction && S().construction.key === 'tang3')
      && S().money < DTC.data.house.builds.tang3.price, over: true },
    'tim-khach': { poll: () => !me() && DTC.Ads.on && !S().ads.sign && DTC.Viewing.emptyRooms().length > 0 && !S().viewing.list.length },
    // Chương 4 (Bước 7B)
    'chuong-4': { poll: () => DTC.Chapters.n >= 4 && S().chapter.intro },
    'ban-do': { on: 'click:btn-map', match: () => has('banDo'), over: true },
    'sang-lai': { on: 'branch:visit', over: true },
    'hai-day': { on: 'branch:handover' },
    'vang-chu': { poll: () => !me() && DTC.Props.many && DTC.Props.owned.some(id => id !== DTC.Props.cur && !DTC.Props.alley(id) && !DTC.Props.run(id, () => DTC.Staff.get('quanly')))
      && !!S().branch && !!S().branch.hand && S().branch.hand.done },
    'quan-ly-goi': { on: 'situation:show', match: e => !!(e.inst && e.inst.prop && e.inst.prop !== DTC.Props.standing), over: true },
    'khu': { on: 'prop:change', match: e => !!e.to && !DTC.Props.alley(e.to) },
    'quan-khu': { on: 'prop:change', match: e => { const M = DTC[{ kcn: 'Quan', dh: 'Cafe', tt: 'Cantin' }[e.to]]; return !!M && !M.own && !(S()[{ Quan: 'quan', Cafe: 'cafe', Cantin: 'cantin' }[M.name]] || {}).gone; } },
    // Bán dãy (KICH-BAN-BAN-DAY.md Bước 4): lần đầu giữ đủ 6 tháng · giao xong chưa có dãy mới
    'ban-day': { poll: () => !me() && !!S().branch && !!S().branch.own && !S().branch.sell && DTC.Branch.canSell().ok },
    'doi-khu': { poll: () => !me() && !!S().branch && !S().branch.own && !S().branch.buy && (S().branch.sold || []).length > 0 && !S().branch.bye && !DTC.UI.modalOpen },
    // Quán theo khu (KICH-BAN-QUAN.md Bước 8B): hỏi sang / thuê (lúc hộp hiện), bán được vài phần (đang trong quán), lâu chưa có người làm, chuyện riêng từng quán
    'quan-sang': { on: 'situation:show', match: e => e.sit.id === 'q-di-nam', over: true },
    'quan-ban': { poll: () => !me() && DTC.Render.where === 'quan' && S().quan.id && S().quan.total.n >= 5 },
    'quan-nguoi': { poll: () => !me() && S().quan.id && S().quan.total.n >= 80 && !DTC.QuanStaff.ids().length },
    'quan-so': { on: 'quan:sale', match: e => !!e.tab },
    // Lầu ở ghép trên quán cơm: quán lên hạng 3 (đang trong quán), người hỏi ở đầu tiên, lần đầu lên lầu, lầu bừa mà chưa có trưởng lầu
    'lau-sua': { poll: () => !me() && DTC.Render.where === 'quan' && DTC.Quan.own && DTC.Quan.rank >= DTC.data.quan.com.lau.rank && !DTC.QuanLau.st.built && DTC.QuanLau.st.until == null },
    'lau-hoi': { on: 'lau:ask' },
    'lau-len': { poll: () => !me() && DTC.Render.where === 'quan' && DTC.QuanLauScene.on && DTC.QuanLau.count > 0 },
    'lau-truong': { poll: () => !me() && DTC.QuanLau.built && DTC.QuanLau.count >= 3 && !DTC.QuanLau.truong && DTC.QuanLau.rac.length >= 6 },
    'cafe-sang': { on: 'situation:show', match: e => e.sit.id === 'qs-ong-khai', over: true },
    'cafe-ban': { poll: () => !me() && DTC.Render.where === 'cafe' && S().cafe.id && S().cafe.total.n >= 5 },
    'cafe-nguoi': { poll: () => !me() && S().cafe.id && S().cafe.total.n >= 80 && !DTC.CafeStaff.ids().length },
    'cafe-mua': { on: 'cafe:season', match: e => !!(e.list && e.list.length) },
    'cantin-thue': { on: 'situation:show', match: e => e.sit.id === 'qv-chi-tram', over: true },
    'cantin-ban': { poll: () => !me() && DTC.Render.where === 'cantin' && S().cantin.id && S().cantin.total.n >= 5 },
    'cantin-nguoi': { poll: () => !me() && S().cantin.id && S().cantin.total.n >= 80 && !DTC.CantinStaff.ids().length },
    'cantin-chuoi': { on: 'cantin:chain' },
    // Sân thượng tối: chị Trâm rủ (lúc hộp hiện), lần đầu lên đứng bán, mưa mà chưa có mái che, bán được kha khá mà chưa có người làm sân thượng
    'roof-thue': { on: 'situation:show', match: e => e.sit.id === 'qv-san-thuong', over: true },
    'roof-len': { poll: () => !me() && DTC.Render.where === 'cantin' && DTC.CantinRoofScene.on && DTC.CantinRoof.built && DTC.CantinRoof.open() },
    'roof-mua': { on: 'roof:rain', match: e => !!e.on && DTC.CantinRoofScene.on && DTC.CantinRoof.fx.rain === 0 },
    'roof-nguoi': { poll: () => !me() && DTC.CantinRoof.built && S().cantin.roof.total.n >= 150 && !DTC.CantinStaff.ids().some(id => DTC.CantinStaff.isRoof(id)) },
    'viec-quan': { poll: () => !me() && (!!DTC.ShopTasks.view() || !!DTC.ShopTasks.view('oc')) },
    // Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 6)
    'oc-mo': { poll: () => !me() && DTC.Oc.own && DTC.Props.alley(DTC.Props.cur) && DTC.Render.where !== 'oc' && DTC.Oc.open() },
    'oc-gio': { poll: () => !me() && DTC.Render.where === 'oc' && DTC.Oc.hun && S().oc.total.n >= 20 },
    'oc-vo': { poll: () => !me() && DTC.Render.where === 'oc' && DTC.OcScene.counts.ground >= DTC.data.oc.dirtyAt },
    'oc-ngoi': { poll: () => !me() && DTC.Render.where === 'oc' && DTC.Oc.hun && DTC.OcScene.counts.pick > 0 },
    'oc-het': { on: 'oc:het', match: () => DTC.Oc.hun },
    'oc-nguoi': { poll: () => !me() && DTC.Oc.hun && S().oc.total.n >= 150 && !(DTC.OcStaff && DTC.OcStaff.ids().length) },
    // Nhà mình (Bước 8B): chỉ nhắn khi đang ở nhà (trừ xe mới, sang tên)
    'nha-minh': { poll: () => !me() && atHome() && S().home.met },
    'nha-trong': { poll: () => !me() && DTC.Render.where === 'trong' },
    'nha-sang-ten': { on: 'home:owned' },
    'nha-pho': { poll: () => !me() && atHome() && S().home.owned && S().home.tier === 1 && !S().home.build && DTC.Home.tierOpen(2).ok },
    'nha-lo-dat': { poll: () => !me() && atHome() && S().home.tier === 3 && !S().home.build && !S().home.lot && DTC.Home.tierOpen(4).ok },
    'nha-thu': { poll: () => !me() && atHome() && DTC.Pets.list.length > 0 },
    'nha-xe': { on: 'xe:change', match: e => e.kind === 'moto' || e.kind === 'car' && e.lv > 0 },
    'nha-nguoi': { poll: () => !me() && atHome() && S().home.tier >= 2 && !S().home.build && !Object.keys(S().home.helpers || {}).length },
  };

  let showing = null, root = null, parts = {}, queue = [], tick = 0, lastAt = -1e9;
  const GAP = 20000;          // chỉ dẫn lúc rảnh: cách chỉ dẫn trước ít nhất 20 giây (khỏi nhắn dồn dập)

  const on = () => {
    const s = DTC.state;
    return !!(s && s.tips && !s.tips.off && (!s.tut || s.tut.done) && !(DTC.Tutorial && DTC.Tutorial.active)
      && !(DTC.Title && DTC.Title.isOpen) && !(DTC.Intro && DTC.Intro.playing));
  };
  const seen = id => S().tips.seen[id] != null;
  // Lúc rảnh: không hộp thoại, không bảng nào mở, thời gian không bị giữ (trừ người chơi bấm dừng)
  const idle = () => !DTC.UI.modalOpen && !DTC.UI.panelOpen && [...DTC.Game.holds].every(r => r === 'player');

  function build() {
    root = $('tip');
    root.innerHTML = '';
    const b = el('div', 'tut-bubble tip-bubble');
    const face = el('div', 'tut-face');
    face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'), 0.5));
    b.appendChild(face);
    const mid = el('div', 'tut-mid');
    mid.appendChild(el('b', 'tut-who', 'Cô Ba chỉ'));
    parts.text = el('p', 'tut-text'); mid.appendChild(parts.text);
    const row = el('div', 'tut-row');
    parts.off = el('button', 'tut-skip tip-off', 'Tắt chỉ dẫn'); parts.off.type = 'button';
    parts.off.addEventListener('click', () => {
      DTC.Sound.play('click'); S().tips.off = true; close();
      DTC.UI.toast('Đã tắt chỉ dẫn. Bật lại trong Cài đặt. Cần thì mở Sổ tay (nút ?).', 4000);
    });
    row.appendChild(parts.off);
    parts.book = el('button', 'big-btn small alt', 'Xem sổ tay'); parts.book.type = 'button';
    parts.book.addEventListener('click', () => { DTC.Sound.play('click'); const id = showing && D().tips[showing].book; close(); DTC.Handbook.open(id); });
    row.appendChild(parts.book);
    parts.ok = el('button', 'big-btn small', 'Dạ'); parts.ok.type = 'button';
    parts.ok.addEventListener('click', () => { DTC.Sound.play('click'); close(); });
    row.appendChild(parts.ok);
    mid.appendChild(row);
    b.appendChild(mid);
    root.appendChild(b);
    parts.bubble = b;
  }

  function show(id) {
    const t = D().tips[id];
    if (!t || seen(id)) return;
    if (!root) build();
    S().tips.seen[id] = S().time.m;
    showing = id;
    parts.text.textContent = t.text;
    parts.book.hidden = !t.book || !DTC.Handbook;
    root.hidden = false;
    // Màn rộng mà đang mở hộp thoại / bảng: để khung bên trái cho khỏi đè
    parts.bubble.classList.toggle('side', !idle() && window.innerWidth >= 1100);
    if (WHEN[id].go) WHEN[id].go();                                         // kéo khung nhìn tới chỗ đang nói
    DTC.Game.hold('tip');
    DTC.Sound.play('event');
  }
  function close() {
    showing = null;
    if (root) root.hidden = true;
    lastAt = performance.now();
    DTC.Game.release('tip');
  }

  function trigger(name, payload) {
    if (!on()) return;
    for (const id of Object.keys(WHEN)) {
      const w = WHEN[id];
      if (w.on !== name || seen(id) || queue.includes(id)) continue;
      if (w.match && !w.match(payload || {})) continue;
      queue.push(id);
    }
  }

  DTC.module('Tips', {
    newGame(s) { s.tips = { seen: {}, off: !!(DTC.Dev && DTC.Dev.testing && !DTC.Dev.params.chidan) }; },
    init() {
      const evs = new Set(Object.values(WHEN).map(w => w.on).filter(Boolean));
      for (const ev of evs) {
        if (!ev.startsWith('click:')) DTC.on(ev, p => trigger(ev, p));
        else { const b = $(ev.slice(6)); if (b) b.addEventListener('click', () => setTimeout(() => trigger(ev), 200)); }   // bấm nút (khu phố, bản đồ)
      }
      DTC.on('game:new', () => { queue = []; close(); });
    },
    frame() {
      if (showing || !DTC.state || !DTC.state.tips) return;
      if (!on()) { queue = []; lastAt = performance.now() - GAP + 8000; return; }   // vừa xong hướng dẫn / màn hình đầu: 8 giây sau mới nhắn
      // Theo sự kiện: hiện ngay (over) hoặc chờ lúc rảnh
      for (let i = 0; i < queue.length; i++) {
        const id = queue[i];
        if (WHEN[id].over || (idle() && performance.now() - lastAt > GAP)) { queue.splice(i, 1); show(id); return; }
      }
      if (++tick % 20) return;                                              // xét điều kiện ~3 lần mỗi giây
      const free = idle() && performance.now() - lastAt > GAP;
      for (const id of Object.keys(WHEN)) {
        const w = WHEN[id];
        if (!w.poll || seen(id) || !(w.over || free)) continue;
        let ok = false;
        try { ok = w.poll(); } catch (e) { ok = false; }
        if (ok) { show(id); return; }
      }
    },
    get showing() { return showing; },
    get off() { return !!(DTC.state && DTC.state.tips && DTC.state.tips.off); },
    setOff(v) { if (DTC.state && DTC.state.tips) DTC.state.tips.off = !!v; },
  });
})();
