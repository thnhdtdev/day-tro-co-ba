// Thành tựu (Bước 8C, data/achieve.js): đạt điều kiện thì ghi lại, hiện khung "Thành tựu mới" (js/ui/achieve-ui.js), xem trong Quản lý → Thành tựu.
//   RULE[id]: kiểu xét điều kiện { ok() } hoặc { val(), need() } (đạt khi val ≥ need; need mặc định lấy ở data), xét lại khi có chuyện (CHECK)
//             · kiểu sự kiện { on, match } (đạt khi sự kiện khớp, không xét lại được: ván cũ chưa có thì thôi).
//   3 giây đầu sau khi vào ván (vừa tải bản lưu / ván mới / tham số thử) thì ghi lặng lẽ, không hiện khung (vẫn có chữ "Mới" trong bảng).
//   Không thưởng tiền.
// state.ach = { got: { id: tháng đạt }, fresh: [id chưa xem] }
(function () {
  const D = () => DTC.data.achieve;
  const H = () => DTC.state.home;
  const Hm = () => DTC.Home;
  const HD = () => DTC.data.home;
  const X = () => H().xe;
  const sit = (id, ...ch) => ({ on: 'situation:result', match: e => e.sit && e.sit.id === id && ch.includes(e.choice) });
  const rank = i => ({ ok: () => Hm().rankIndex >= i, val: () => Hm().sang, need: () => HD().ranks[i].min });
  const tier = n => ({ ok: () => H().tier >= n });
  const own = () => HD().slots.filter(x => Hm().level(x.id) > 0).length;
  const maxed = () => HD().slots.filter(x => x.lv.length > 1 && Hm().level(x.id) >= x.lv.length - 1).length;
  const helpers = () => Object.keys(H().helpers || {}).length;

  const RULE = {
    've-nha': { ok: () => H().met },
    'sang-ten': { ok: () => H().owned },
    'het-dot': tier(1),
    'son-nha': { ok: () => H().color != null },
    'nha-pho': tier(2),
    'tan-gia': sit('nha-tan-gia', 0, 1),
    'tu-xay': { on: 'home:build', match: e => e.to >= 2 && !(e.borrow > 0) },
    'san-thuong': tier(3),
    'biet-thu': tier(4),
    'thang-may': tier(5),
    'coba-ve': { ok: () => !!H().coba },
    'hang-gon': rank(1), 'hang-am': rank(2), 'hang-kha': rank(3), 'hang-sang': rank(4), 'dai-gia': rank(5),
    'sam-10': { val: own },
    'sam-50': { val: own },
    'xin-20': { val: maxed },
    'rau-ga': { ok: () => Hm().level('v-rau') >= 1 && Hm().level('v-ga') >= 1 },
    'mai-tet': { on: 'home:mai', match: e => !!e.good },
    'xom-60': { val: () => Hm().xom },
    'xom-100': { val: () => Hm().xom },
    'bat-trom': { on: 'story:caught' },
    'tiktok': sit('nha-tiktok', 0, 1),
    'xem-bong': sit('nha-xem-bong', 0, 1),
    'thu-1': { ok: () => DTC.Pets.list.length > 0 },
    'than-100': { val: () => DTC.Pets.list.reduce((a, p) => Math.max(a, Math.floor(p.bond)), 0) },
    'du-bo': { ok: () => DTC.Pets.cats.length > 0 && DTC.Pets.dogs.length > 0 && DTC.Pets.birds.length > 0 },
    'thi-chim': { on: 'pet:contest', match: e => !!e.win },
    'meo-de': sit('nha-meo-de', 1),
    'vet-hu': sit('nha-vet-noi', 1),
    'xe-moi': { ok: () => !!X() && X().moto > 0 },
    'bien-dep': { ok: () => !!X() && !!X().plate },
    'oto': { ok: () => DTC.Garage.hasCar },
    'ham-4': { val: () => DTC.Garage.cars.length },
    'nguoi-1': { ok: () => helpers() >= 1 },
    'nguoi-4': { val: helpers },
  };
  // Có chuyện thì xét lại các điều kiện
  const CHECK = ['day:start', 'home:buy', 'home:tier', 'home:rank', 'home:xom', 'home:owned', 'home:paint', 'place:change', 'home:met', 'pet:new', 'pet:bond',
    'xe:change', 'xe:car', 'helper:change', 'situation:result', 'story:title'];

  const QUIET = 3000;
  let quietUntil = 0;          // vào ván chưa được 3 giây: ghi lặng lẽ
  const hush = () => { quietUntil = performance.now() + QUIET; };

  const need = x => { const r = RULE[x.id]; return r && r.need ? r.need() : x.need || 0; };
  function okOf(x) {
    const r = RULE[x.id];
    if (!r || r.on) return false;
    try { return r.ok ? !!r.ok() : r.val() >= need(x); } catch (e) { return false; }
  }

  DTC.module('Achieve', {
    newGame(s) { s.ach = { got: {}, fresh: [] }; hush(); },
    afterLoad(s) {
      if (!s.ach) s.ach = { got: {}, fresh: [] };
      if (!s.ach.fresh) s.ach.fresh = [];
      hush();
    },
    init() {
      for (const ev of CHECK) DTC.on(ev, () => this.check());
      // Vừa vào ván: ghi lặng lẽ những gì đã đạt sẵn (ván cũ, tham số thử). Xét lại sau 1,5 giây (tham số thử đã dựng xong).
      for (const ev of ['game:new', 'game:loaded']) DTC.on(ev, () => { hush(); this.check(); setTimeout(() => this.check(), 1500); });
      const evs = new Set(Object.values(RULE).map(r => r.on).filter(Boolean));
      for (const ev of evs) DTC.on(ev, e => {
        if (!this.ready) return;
        for (const x of D().list) { const r = RULE[x.id]; if (r && r.on === ev && (!r.match || r.match(e || {}))) this.grant(x.id); }
      });
    },
    get ready() { return !!(DTC.state && DTC.state.ach && DTC.state.home); },

    // Xét các thành tựu kiểu điều kiện
    check() {
      if (!this.ready) return;
      for (const x of D().list) if (!this.has(x.id) && okOf(x)) this.grant(x.id);
    },
    grant(id, quiet) {
      const a = DTC.state.ach, x = D().list.find(y => y.id === id);
      if (!x || a.got[id] != null) return;
      if (performance.now() < quietUntil) quiet = true;
      a.got[id] = DTC.state.time.m;
      if (!a.fresh.includes(id)) a.fresh.push(id);
      DTC.emit('ach:new', { x, quiet: !!quiet });
    },

    has(id) { return this.ready && DTC.state.ach.got[id] != null; },
    get count() { return this.ready ? D().list.filter(x => this.has(x.id)).length : 0; },
    get total() { return D().list.length; },
    get fresh() { return this.ready ? DTC.state.ach.fresh.slice() : []; },
    seen() { if (this.ready) DTC.state.ach.fresh = []; },
    // Từng thành tựu để vẽ: { x, got, m, val, need }
    view(group) {
      return D().list.filter(x => !group || x.group === group).map(x => {
        const r = RULE[x.id] || {}, n = need(x);
        let val = null;
        if (n && r.val) { try { val = Math.min(n, Math.max(0, r.val())); } catch (e) { val = null; } }
        return { x, got: this.has(x.id), m: this.ready ? DTC.state.ach.got[x.id] : null, val, need: n };
      });
    },
  });
})();
