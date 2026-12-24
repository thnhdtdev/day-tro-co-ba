// Thành tựu (Bước 8C, data/achieve.js): đạt điều kiện thì ghi lại, hiện khung "Thành tựu mới" (js/ui/achieve-ui.js), xem trong Quản lý → Thành tựu.
//   RULE[id]: kiểu xét điều kiện { ok() } hoặc { val(), need() } (đạt khi val ≥ need; need mặc định lấy ở data), xét lại khi có chuyện (CHECK)
//             · kiểu sự kiện { on, match } (đạt khi sự kiện khớp, không xét lại được: ván cũ chưa có thì thôi).
//   3 giây đầu sau khi vào ván (vừa tải bản lưu / ván mới / tham số thử) thì ghi lặng lẽ, không hiện khung (vẫn có chữ "Mới" trong bảng).
//   Không thưởng tiền.
// state.ach = { got: { id: tháng đạt }, fresh: [id chưa xem], n: { cuoi (số đám cưới), sach (số tháng liền không ai nợ tiền phòng), trip (chuyến đi giữa các dãy, Chương 4) } }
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

  // ----- Dãy trọ -----
  const S = () => DTC.state;
  const N = k => (S().ach.n && S().ach.n[k]) || 0;                          // bộ đếm riêng (state.ach.n): đám cưới, tháng liền không ai nợ
  const ten = () => DTC.Tenants.list();
  const everyone = () => ten().concat(S().book || []);                       // người đang ở + người đã dọn đi (sổ)
  const FIRST = ['tuan', 'bac-sau'];                                             // hai người ở sẵn lúc nhận dãy
  const stay = t => t.to != null ? t.to - t.from : S().time.m - (t.since || 0);
  const full = n => { const built = DTC.House.builtLayouts().length; return built >= n && S().rooms.filter(r => r.tenant).length + DTC.Kiosk.fillCount >= built; };
  const lifeEv = id => ({ on: 'life:change', match: e => e.change && e.change.id === id });
  const own2 = () => { const b = S().branch; return b && b.own && DTC.Props.has(b.own) ? b.own : null; };   // Chương 4: dãy thứ hai
  const mark = () => { const m = S().milestone; return m && m.mark ? m.mark.id : null; };
  const broker = () => { const m = S().milestone; return m && m.broker ? m.broker.answer : null; };
  const DAY = {
    'd-mo-hang': { ok: () => everyone().some(t => !FIRST.includes(t.id)), on: 'viewer:accepted' },
    'd-kin-phong': { ok: () => full(4) },
    'd-tra-no': { ok: () => S().chapter && S().chapter.n >= 2 },
    'd-tang-2': { ok: () => !!(S().built && S().built.tang2) },
    'd-kin-8': { ok: () => full(8) },
    'd-chuong-2': { ok: () => !!(S().chapter && S().chapter.done[2] && S().chapter.done[2].ok) },
    'd-sao-45': { ok: () => S().rep >= 4.5 },
    'd-sao-5': { ok: () => S().rep >= 4.95 },
    'd-sach-no': { val: () => N('sach') },
    'd-tram-trieu': { val: () => Math.floor(S().money) },
    'd-20-nguoi': { val: () => everyone().filter(t => !FIRST.includes(t.id)).length },
    'd-du-kieu': { val: () => new Set(everyone().map(t => t.type)).size },
    'd-o-1-nam': { val: () => everyone().reduce((a, t) => Math.max(a, stay(t)), 0) },
    'd-o-3-nam': { val: () => everyone().reduce((a, t) => Math.max(a, stay(t)), 0) },
    'd-vui-het': { ok: () => ten().length >= 4 && ten().every(t => t.happy >= 80) },
    'd-nguoi-cu': { ok: () => ten().some(t => t.returning), on: 'viewer:accepted', match: e => !!(e.viewer && e.viewer.returning) },
    'd-ban-dan-ban': { ok: () => ten().some(t => t.friendOf), on: 'viewer:accepted', match: e => !!(e.viewer && e.viewer.friendOf) },
    'd-tuan-tra': { on: 'story:tuanPaid' },
    'd-dac-biet': { val: () => Object.keys((S().specials && S().specials.seen) || {}).length },
    'd-yeu': { ok: () => ten().some(t => t.coupleM != null), ...lifeEv('yeu-nhau') },
    'd-cuoi': { ok: () => N('cuoi') > 0 || ten().some(t => t.married) },
    'd-cuoi-3': { val: () => Math.max(N('cuoi'), ten().filter(t => t.married).length) },
    'd-em-be': lifeEv('co-con'),
    'd-ra-truong': lifeEv('ra-truong'),
    'd-hem-70': { val: () => Math.floor(DTC.Hood.rep) },
    'd-hem-90': { val: () => Math.floor(DTC.Hood.rep) },
    'd-tro-xanh': { ok: () => !!(S().rival && S().rival.open && S().rival.mode === 'hoa') },
    'd-tiem': { ok: () => DTC.Shop.opened },
    'd-tiem-5': { ok: () => DTC.Shop.opened && S().shop.lvl >= 5 },
    'd-khach-1000': { val: () => (S().shop && S().shop.total && S().shop.total.n) || 0 },
    'd-kiot': { ok: () => !!(S().kiosk && S().kiosk.shop) },
    'd-cho-trong': { ok: () => Object.values(S().spots || {}).some(x => x && x.cur), on: 'spot:rent' },
    'd-hui': { on: 'hui:take' },
    // Tìm người làm (KICH-BAN-TUYEN-NGUOI.md Bước 4)
    'd-cao-thu': { ok: () => !!DTC.Hire && DTC.Hire.ready && DTC.Hire.workers().some(id => (DTC.Hire.worker(id).tier || 0) >= DTC.data.hire.tiers.length - 1) },
    'd-thay-tro': { on: 'hire:up', match: e => !!e.person && e.person.tier >= 2 },
    'd-chau-bay': { on: 'hire:take', match: e => !!(e.cand && e.cand.refer) },
    // Metro về hẻm (Chương 3, Bước 8C)
    'd-qua-bui': { ok: () => S().chapter.n === 3 && DTC.BigEvents.metroDone && !S().chapter.metroLost },
    'd-tang-3': { ok: () => !!(S().built && S().built.tang3) },
    'd-kin-12': { ok: () => !!(S().built && S().built.tang3) && full(1) },
    'd-san-thuong': { ok: () => !!(S().built && S().built.tang3) && DTC.Upkeep.sharedLevel('san-thuong') >= DTC.data.upgrades.shared.find(x => x.id === 'san-thuong').levels.length },
    'd-can-ho': { ok: () => S().rooms.some(r => r.tenant && DTC.Apts.isApt(r.id)) },
    'd-du-doi': { val: () => DTC.Staff.ids().length },
    'd-du-bo': { val: () => new Set(S().rooms.map(r => r.set).filter(Boolean)).size },
    'd-gan-ga': { ok: () => DTC.Chapters.n >= 3 && DTC.BigEvents.metroRunning },
    'd-giu-nghia': { ok: () => !!(S().flags && S().flags.giuNghia) },
    'd-chuong-3': { ok: () => !!(S().chapter && S().chapter.done[3] && S().chapter.done[3].ok) },
    // Hai dãy (Chương 4, Bước 7C)
    'd-hai-day': { ok: () => !!own2() },
    'd-sinh-vien': { ok: () => own2() === 'dh' && !!S().branch.full },
    'd-cong-nhan': sit('c4-ban-giao-kcn', 0),
    'd-pho-sang': { ok: () => own2() === 'tt' && DTC.Props.of('tt').rep >= 4.5 },
    'd-tx-minh': { ok: () => !!(S().rival && S().rival.sold) },
    'd-quan-ly': { val: () => { const id = own2(); if (!id) return 0; const q = DTC.Props.run(id, () => DTC.Staff.get('quanly')); return q ? S().time.m - q.since : 0; } },
    'd-di-ve': { val: () => N('trip') },
    'd-chuong-4': { ok: () => !!(S().chapter && S().chapter.done[4] && S().chapter.done[4].ok) },
    'd-ban-dau': { ok: () => !!(S().branch && S().branch.sold && S().branch.sold.length) },
    'd-cho-cu': { ok: () => !!(S().branch && S().branch.back && S().branch.back.length) },
    'd-khap-sg': { val: () => { const b = S().branch; if (!b) return 0; const ids = new Set(b.sold || []); if (b.own) ids.add(b.own); return ids.size; } },
    // Quán theo khu (KICH-BAN-QUAN.md Bước 8C)
    'd-di-nam': { ok: () => !!(S().quan && S().quan.id) },
    'd-nghin-suat': { val: () => (S().quan && S().quan.total && S().quan.total.n) || 0 },
    'd-so-sach': { on: 'quan:payday', match: e => e.how === 'pay' && e.full > 0 && !e.half && !e.gone },
    'd-bep-lua': { ok: () => { const L = DTC.Quan.lua; return !!L && (L.path === 'bep' || L.path === 'hun'); } },
    'd-nuoi-xuong': { ok: () => DTC.Quan.deals.length > 0 },
    'd-com-so-1': { ok: () => DTC.Quan.own && DTC.Quan.rank >= 5 },
    'd-lau-ghep': { ok: () => !!(DTC.QuanLau && DTC.QuanLau.built) },
    'd-lau-kin': { ok: () => { const L = DTC.QuanLau; return !!L && L.built && L.beds >= 12 && L.emptyBeds === 0; } },
    'd-lau-sach': { on: 'lau:month', match: e => !!e.clean && e.n >= 6 },
    'd-lau-cty': { on: 'lau:cty', match: e => e.why === 'het' },
    'd-ong-khai': { val: () => { const c = S().cafe; return c && c.id && c.shelf && !c.khaiGone ? S().time.m - (c.since || 0) : 0; } },
    'd-thau-dem': { ok: () => DTC.Cafe.own && S().cafe.rules && S().cafe.rules.khuya === 'thi' && DTC.Cafe.thiNow },
    'd-tiktok-quan': { ok: () => !!(S().cafe && S().cafe.viral > 0) },
    'd-bao-phu': { ok: () => !!(S().cafe && S().cafe.staff && S().cafe.staff.bao === 'lam') },
    'd-nghin-ly': { val: () => (S().cafe && S().cafe.total && S().cafe.total.n) || 0 },
    'd-chi-tram': { ok: () => !!(S().cantin && S().cantin.since != null) },
    'd-can-tin-sao': { ok: () => DTC.Cantin.own && S().cantin.star >= 4.5 },
    'd-menu-leo': { ok: () => !!(S().cantin && S().cantin.leo && S().cantin.leo.menu === 'leo') },
    'd-khong-ban': sit('qv-chuoi-mua', 1),
    'd-nghin-mon': { val: () => (S().cantin && S().cantin.total && S().cantin.total.n) || 0 },
    'd-san-toi': { ok: () => !!(DTC.CantinRoof && DTC.CantinRoof.built) },                    // sân thượng tối của căn tin
    'd-tiec-12': { on: 'roof:party', match: e => !!e.full },
    'd-cau-hon': { on: 'roof:sit', match: e => (e.k === 'rtCauHon' || e.k === 'rtCauHonNhe') && !!e.ok },
    'd-qua-bao': { on: 'roof:storm', match: e => !e.shut && !e.hurt },
    'd-vlog-leo': sit('rt-leo-video', 0),
    'd-roof-max': { val: () => (DTC.CantinRoof && DTC.CantinRoof.ready ? DTC.CantinRoof.upCount : 0), need: () => DTC.CantinRoof.upMax },
    // Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 6)
    'd-oc-dao': { ok: () => !!(DTC.Oc && DTC.Oc.own) || !!(S().oc && S().oc.ended) },
    'd-oc-em': { val: () => N('ocEm') },
    'd-oc-chao': { on: 'oc:conGai', match: e => e.v === 'o' },
    'd-oc-hoa': { on: 'oc:hoa' },                                                      // tình huống oc-chung-ban; xếp ngồi chung thì xem bump dưới
    'd-oc-bao': { ok: () => !!(DTC.Oc && DTC.Oc.own && DTC.Oc.rank >= 5) },
    'd-oc-vo': { val: () => (S().oc && S().oc.total ? S().oc.total.n : 0) },
    'd-oc-max': { val: () => (DTC.Oc && DTC.Oc.ready ? DTC.Oc.upCount : 0), need: () => DTC.Oc.upMax },
    'd-oc-nen': { on: 'oc:nen' },
    'd-oc-be': { ok: () => !!(S().oc && S().oc.veSo && S().oc.veSo.khen) },
    'd-oc-hai-day': { on: 'oc:sitWith', match: e => !!(e.a && e.b && e.a.prop !== e.b.prop && S().oc.day.cross >= 3) },
    // Cột mốc (Chương 4 Bước 6)
    'd-ong-trum': { ok: () => mark() === 'trum' },
    'd-co-tam': { ok: () => mark() === 'tam' || (mark() === 'trum' && !!S().milestone.mark.both) },
    'd-nam-4': { ok: () => !!mark() },
    'd-giu-nha': { ok: () => broker() === 'giu' },
    'd-suyt-ban': { ok: () => broker() === 'hut' },
  };
  const RULE = {
    ...DAY,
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
    'ba-chin': { on: 'pet:foster' },
    'tu-do': { on: 'pet:change', match: e => !!e.outfit && DTC.Pets.outfitsOf(e.pet).length >= DTC.data.pets.seasonWear.list.length },
    'so-5': { val: () => DTC.Pets.bookCount },
    'so-10': { val: () => DTC.Pets.bookCount },
    'so-du': { val: () => DTC.Pets.bookCount },
    'than-100': { val: () => DTC.Pets.all.reduce((a, p) => Math.max(a, Math.floor(p.bond)), 0) },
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
  const CHECK = ['day:start', 'month:start', 'tenant:in', 'tenant:out', 'rep:change', 'hood:change', 'rival:mode', 'shop:open', 'shop:upgrade',
    'kiosk:rent', 'build:done', 'chapter:start', 'chapter:end', 'life:change', 'life:merge', 'spot:rent', 'home:buy', 'home:tier', 'home:rank', 'home:xom', 'home:owned', 'home:paint', 'place:change', 'home:met', 'pet:new', 'pet:bond',
    'xe:change', 'xe:car', 'helper:change', 'situation:result', 'story:title',
    'staff:change', 'furnish:change', 'apt:ready', 'shared:upgrade', 'metro:stage',             // Chương 3
    'hire:take', 'hire:up', 'shop:hire',                                                         // Tìm người làm
    'branch:own', 'branch:sold', 'prop:change', 'rival:sold', 'milestone:mark', 'milestone:broker',              // Chương 4
    'quan:buy', 'quan:day', 'quan:lua', 'quan:deal', 'quan:upgrade', 'cafe:buy', 'cafe:day', 'cafe:rule', 'cafe:season', 'cafeStaff:change',
    'cantin:rent', 'cantin:day', 'cantin:review', 'lau:build', 'lau:change', 'lau:upgrade', 'roof:build', 'roof:upgrade',
    'oc:start', 'oc:upgrade', 'oc:rank', 'oc:sale', 'oc:month', 'oc:veSo'];                    // Quán ốc chú Hai                                                 // Quán theo khu

  const QUIET = 3000;
  let quietUntil = 0;          // vào ván chưa được 3 giây: ghi lặng lẽ
  const hush = () => { quietUntil = performance.now() + QUIET; };

  const need = x => { const r = RULE[x.id]; return r && r.need ? r.need() : x.need || 0; };
  function okOf(x) {
    const r = RULE[x.id];
    if (!r || (!r.ok && !r.val)) return false;              // chỉ có sự kiện (on): đạt lúc sự kiện tới
    try { return r.ok ? !!r.ok() : r.val() >= need(x); } catch (e) { return false; }
  }

  DTC.module('Achieve', {
    newGame(s) { s.ach = { got: {}, fresh: [], n: {} }; hush(); },
    afterLoad(s) {
      if (!s.ach) s.ach = { got: {}, fresh: [] };
      if (!s.ach.fresh) s.ach.fresh = [];
      if (!s.ach.n) s.ach.n = {};
      hush();
    },
    init() {
      // Bộ đếm (đăng ký trước CHECK để xét lại thấy số mới): đám cưới; số tháng liền không ai nợ tiền phòng (xét đầu tháng, sau khi thu tiền)
      const bump = (k, v) => { if (this.ready) { const n = DTC.state.ach.n || (DTC.state.ach.n = {}); n[k] = v == null ? (n[k] || 0) + 1 : v; } };
      DTC.on('life:change', e => { if (e.change && e.change.id === 'cuoi') bump('cuoi'); });
      DTC.on('prop:travel', () => bump('trip'));
      DTC.on('oc:month', e => { if (e) bump('ocEm', e.quiet && e.net > 0 ? N('ocEm') + 1 : 0); });   // quán ốc: tháng liền có lời mà không ai than ồn
      DTC.on('oc:sitWith', e => { if (this.ready && e && e.kind === 'hoa') this.grant('d-oc-hoa'); });          // xếp hai người ghét nhau ngồi chung mà làm hoà                                // Chương 4: số chuyến đi qua lại giữa các dãy
      DTC.on('month:start', () => { const L = ten(); if (this.ready) bump('sach', L.length && L.every(t => !t.owedMonths) ? N('sach') + 1 : 0); });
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
