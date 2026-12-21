// Lưu game vào trình duyệt (localStorage). Chỉ lưu DTC.state, nên thêm tính năng mới
// không phải sửa file này, trừ khi đổi cấu trúc state của bản lưu cũ (xem migrations).
// Tự lưu mỗi vài giây, khi chuyển/đóng tab và khi hết tháng.
(function () {
  const C = DTC.CONFIG.save;

  DTC.Save = {
    VERSION: 25,
    enabled: true,      // tắt khi chơi thử bằng tham số (?test...) để khỏi đè bản lưu thật
    lastSaved: 0,
    lastJson: '',
    broken: false,      // máy có ván lưu mà không mở được (từ bản mới hơn, hỏng): main.js đặt, title.js hỏi trước khi xoá       // bản vừa ghi: lưu lại mà ván không đổi gì (đứng ở màn hình đầu, đang dừng) thì bỏ qua, giữ giờ lưu cũ

    // Nâng bản lưu cũ lên bản mới: migrations[n] nhận state phiên bản n, trả về state phiên bản n + 1.
    // Ví dụ khi thêm hệ thống mạng wifi ở bản 2:
    //   1: s => { s.wifi = { on: false }; return s; },
    migrations: {
      // Bản 1 (Bước 0) chưa có ngoại hình người thuê
      1: s => {
        for (const t of Object.values(s.tenants || {})) {
          if (!t.look) t.look = DTC.Looks.fixed(t.id) || DTC.Looks.random(t.type);
          if (t.id === 'tuan' && t.happy === 60) t.happy = 50;
          if (t.id === 'bac-sau' && t.happy === 60) t.happy = 72;
        }
        return s;
      },
      // Bản 2 (Bước 1) chưa có người xem phòng, chưa có cuối tháng
      2: s => {
        s.viewing = { list: [], nextId: 1 };
        s.monthEnd = null;
        return s;
      },
      // Bản 3 (Bước 2) chưa có nét riêng đã lộ, tiền khất, dọn đi, đánh giá có sẵn
      3: s => {
        for (const t of Object.values(s.tenants || {})) {
          const story = DTC.data.story.tenants.find(x => x.id === t.id);
          if (story) t.traits = story.traits.slice();
          t.revealed = story ? t.traits.slice() : [];
          t.owedAmount = (t.owedMonths || 0) * t.rent;
          t.leavingAt = null; t.evicted = false; t.priceChangedM = -1;
        }
        for (const v of (s.viewing && s.viewing.list) || []) { v.traits = []; v.hints = []; }
        if (!s.reviews.length) for (let i = 0; i < DTC.CONFIG.rep.seedReviews; i++) s.reviews.push({ stars: 3, by: 'cu', m: -1, weight: 1 });
        if (s.monthEnd && s.monthEnd.stage === 'summary' && !s.monthEnd.report) s.monthEnd.report = { changes: [], notices: [], stays: [], left: [], revealed: [], repFrom: s.rep, repTo: s.rep };
        return s;
      },
      // Bản 4 (Bước 3) chưa có quan hệ hàng xóm
      4: s => {
        s.rels = {};
        s.gossipM = -1;
        return s;
      },
      // Bản 5 (Bước 4) chưa có hư vặt, nâng cấp chung
      5: s => {
        for (const r of s.rooms) { r.broken = []; r.painted = false; }
        s.shared = {};
        return s;
      },
      // Bản 6: nâng cấp mua 1 lần → nâng cấp theo bậc (giữ nguyên món đã mua, đổi sang cấp tương ứng)
      6: s => {
        const ROOM = { 'quat-tran': ['lam-mat', 1], 'may-lanh': ['lam-mat', 2], 'nuoc-nong': ['nuoc-nong', 1], 'gac-lung': ['khong-gian', 1], 'son-lai': ['noi-that', 1] };
        const SHARED = { wifi: ['wifi', 1], camera: ['an-ninh', 2], 'may-giat': ['giat-phoi', 2], 'cay-xanh': ['cay-xanh', 2], 'mai-che': ['mai-che', 1] };
        for (const r of s.rooms) {
          r.levels = {};
          for (const id of r.upgrades || []) { const m = ROOM[id]; if (m) r.levels[m[0]] = Math.max(r.levels[m[0]] || 0, m[1]); }
          delete r.upgrades; delete r.painted;
        }
        const old = s.shared || {};
        s.shared = {};
        for (const [id, v] of Object.entries(old)) { const m = SHARED[id]; if (m && v) s.shared[m[0]] = { level: m[1], since: v.since != null ? v.since : -1 }; }
        return s;
      },
      // Bản 7 (Bước 5) chưa có tình huống, nhiệm vụ, nhóm review, kết thúc, thời tiết
      7: s => {
        s.sit = { m: -1, queue: [], pending: [], done: s.time.m > 0 ? { 'tuan-no': [0] } : {}, doneWho: {}, ongoing: [], income: [], nextKey: 1 };
        if (s.time.m > 0 && !s.flags.tuan) s.flags.tuan = 'khat';    // ván đang chơi dở: coi như đã cho anh Tuấn khất
        s.posts = [];
        s.quests = { done: {} };
        s.ending = null; s.partyM = -1;
        s.weather = { rain: false };
        s.repMod = 0;
        for (const t of Object.values(s.tenants)) t.registered = true;
        return s;
      },
      // Bản 8 (V1 xong) chưa có tầng, xây dựng
      8: s => {
        s.built = {};
        s.construction = null;
        return s;
      },
      // Bản 9 (V2 Bước 1) chưa có chương, hợp đồng, điện nước. Đã trả xong nợ V1 thì vào thẳng Chương 2.
      9: s => {
        s.chapter = s.ending
          ? { n: 2, startM: s.time.m, intro: false, pending: null, done: {} }
          : { n: 1, startM: 0, intro: true, pending: null, done: {} };
        s.utility = { rate: 'nhaNuoc' };
        s.debtPeak = s.debt > 0 ? Math.max(DTC.CONFIG.money.debt, s.debt) : 0;
        for (const t of Object.values(s.tenants)) { t.contract = 0; t.contractUntil = -1; t.breaking = false; t.friendOf = null; }
        return s;
      },
      // Bản 10 (V2 Bước 2) chưa có cuộc đời người thuê, album
      10: s => {
        s.lifeNext = [];
        for (const t of Object.values(s.tenants)) {
          t.life = [{ m: t.since, text: 'Dọn vào ' + t.room, look: JSON.parse(JSON.stringify(t.look)) }];
          t.stage = null; t.married = false; t.returning = false;
        }
        return s;
      },
      // V2 Bước 4: người đặc biệt. Đang ở Chương 2 thì tháng sau người đầu tiên ghé
      11: s => {
        s.specials = { seen: {}, nextM: s.chapter.n >= 2 ? s.time.m + 1 : null, paintings: 0, mural: false, suaRe: false, viralUntil: -1, runaway: [] };
        for (const id of ['tuan', 'bac-sau']) if (s.tenants[id] && !s.tenants[id].gender) s.tenants[id].gender = 'nam';   // bản cũ thiếu giới tính
        return s;
      },
      // Nhiệm vụ theo chương (tasks.js): đang ở Chương 2 thì afterLoad mở nhóm đầu
      12: s => {
        s.tasks = { ch: 0, g: 0, c: {}, st: {}, ok: {}, log: [], month: null };
        return s;
      },
      // Hồ sơ chủ trọ (profile.js)
      13: s => {
        s.profile = { name: DTC.CONFIG.profile.name, house: DTC.CONFIG.profile.house };
        return s;
      },
      // V2 Bước 5: khu phố (hood.js). Đang ở Chương 2 thì afterLoad mở khu phố (uy tín bắt đầu 30)
      // V2 Bước 6: Trọ Xanh (rival.js: đang ở Chương 2 thì afterLoad hẹn ngày mở) + sự kiện lớn (events.js)
      15: s => {
        s.rival = { planM: null, open: false, openM: null, rep: DTC.data.rival.rep, rel: 0, mode: 'chua', full: 0, teased: false, chain: {}, chatDay: -9, poached: 0 };
        s.events = { done: {}, price: null, news: [], floodUntil: -1, blackoutUntil: -1, gen: false };
        return s;
      },
      14: s => {
        const H = DTC.data.hood, close = {};
        for (const p of H.places) close[p.id] = H.closeStart;
        s.hood = { started: false, met: false, rep: H.start, close, offer: {}, job: {}, next: {}, used: {}, log: [], warned: {}, sonM: -1, lastJob: null };
        return s;
      },
      // Ki-ốt mặt bằng (kiosk.js, mở từ Chương 2)
      16: s => {
        s.kiosk = { stage: 'none', untilM: null, saved: null, apps: [], nextId: 1, shop: null, paidM: -1, met: false, log: [] };
        return s;
      },
      // Cho thuê chỗ trống quanh dãy (spots.js): người hỏi đầu tiên tới từ tháng sau (afterLoad điền các chỗ)
      17: s => {
        s.spots = { log: [] };
        for (const d of DTC.data.spots.list) s.spots[d.id] = { next: Math.max(d.firstM, s.time.m + 1), offer: null, cur: null, paidM: -1 };
        return s;
      },
      // Chơi hụi với cô Tư (hui.js): cô Tư rủ từ tháng sau
      18: s => {
        s.hui = { next: Math.max(DTC.data.hui.firstM, s.time.m + 1), invited: false, line: null, busts: 0, log: [] };
        return s;
      },
      // Hướng dẫn tháng đầu (tutorial.js): ván cũ coi như đã xem (xem lại trong Cài đặt)
      19: s => {
        s.tut = { done: true };
        return s;
      },
      // Việc Cô Ba giao thêm (tasks.js side): luôn có một việc, xong là có việc mới
      20: s => {
        if (s.tasks) s.tasks.side = { cur: null, done: [], k: 0, last: null, skip: [] };
        return s;
      },
      // Chỉ dẫn đúng lúc (tips.js): ván đã chơi qua tháng đầu coi như biết chuyện Chương 1; chương đã vào thì biết chuyện chương đó
      21: s => {
        const n = (s.chapter && s.chapter.n) || 1, seen = {};
        for (const [id, t] of Object.entries(DTC.data.tips.tips)) {
          if (t.ch < n || (t.ch === n && (n > 1 || s.time.m >= 1))) seen[id] = s.time.m;
        }
        s.tips = { seen, off: false };
        return s;
      },
      // Tiệm tạp hoá của chủ trọ (shop.js): ván cũ có tiệm đóng cửa, chưa mở; chỉ dẫn về tiệm chưa xem
      22: s => {
        s.shop = DTC.Shop.blank();
        if (s.tips) for (const id of ['tiem', 'tiem-khach', 'tiem-het', 'tiem-hoi', 'tiem-hu']) delete s.tips.seen[id];
        return s;
      },
      // Nhà mình (home.js): ván cũ ở nhà cũ của Cô Ba, đồ cấp 0
      23: s => {
        s.home = DTC.Home.blank();
        return s;
      },
      // Chương 4: nhiều dãy trọ (js/systems/props.js). Ván cũ thành dãy 'hem47', đang đứng ở đó
      24: s => {
        s.props = { cur: 'hem47', list: {}, owned: ['hem47'], travel: null };
        return s;
      },
    },

    has() {
      try { return !!localStorage.getItem(C.key); } catch (e) { return false; }
    },

    save() {
      if (!this.enabled || !DTC.state) return;
      DTC.state.rng = DTC.util.rngState();
      this.lastSaved = performance.now();
      if (JSON.stringify(DTC.state) === this.lastJson) return;   // không có gì mới: giữ giờ lưu cũ (cloud.js so giờ lưu hai bên)
      DTC.state.savedAt = Date.now();                 // giờ lưu thật: lần cuối ván thay đổi
      try {
        const json = JSON.stringify(DTC.state);
        localStorage.setItem(C.key, json);
        this.lastJson = json;
        DTC.emit('save:done', {});
      } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ }
    },

    // Bản "đầu chương" (V2): chụp lúc vào chương mới. Thua thì chơi lại từ đây thay vì từ đầu game.
    checkpoint() {
      if (!this.enabled || !DTC.state) return;
      DTC.state.rng = DTC.util.rngState();
      try { localStorage.setItem(C.key + '-chuong', JSON.stringify(DTC.state)); } catch (e) { /* bỏ qua */ }
    },
    // Chương của bản đầu chương (0 = không có)
    checkpointChapter() {
      try { const s = JSON.parse(localStorage.getItem(C.key + '-chuong')); return s && s.chapter ? s.chapter.n : 0; } catch (e) { return 0; }
    },
    loadCheckpoint() {
      let raw = null;
      try { raw = localStorage.getItem(C.key + '-chuong'); } catch (e) { return false; }
      return !!raw && this.load(raw);
    },

    // Tải bản lưu (raw: chuỗi JSON khác, ví dụ bản đầu chương). Trả về false nếu không có hoặc hỏng (khi đó main.js mở ván mới).
    load(raw) {
      let s;
      try { s = JSON.parse(raw != null ? raw : localStorage.getItem(C.key)); } catch (e) { return false; }
      if (!s || typeof s.v !== 'number' || s.v > this.VERSION) return false;
      while (s.v < this.VERSION) {
        const up = this.migrations[s.v];
        if (!up) return false;
        s = up(s);
        s.v++;
      }
      DTC.state = s;
      DTC.util.seed(s.rng);
      DTC.call('afterLoad', s);
      DTC.emit('game:loaded', s);
      s.rng = DTC.util.rngState();
      this.lastJson = JSON.stringify(s);              // vừa mở ván: chưa chơi thì lần lưu tới không đổi giờ lưu
      return true;
    },

    clear() {
      this.lastJson = '';
      try {                                           // ván không mở được: cất một bản phòng hờ trước khi xoá (khỏi mất hẳn)
        if (this.broken) { const raw = localStorage.getItem(C.key); if (raw) localStorage.setItem(C.key + '-hong', raw); this.broken = false; }
      } catch (e) { /* bỏ qua */ }
      try { localStorage.removeItem(C.key); localStorage.removeItem(C.key + '-chuong'); } catch (e) { /* bỏ qua */ }
    },

    // main.js gọi mỗi khung hình
    tick() {
      if (performance.now() - this.lastSaved > C.autosaveSec * 1000) this.save();
    },
  };

  document.addEventListener('visibilitychange', () => { if (document.hidden) DTC.Save.save(); });
  window.addEventListener('pagehide', () => DTC.Save.save());
})();
