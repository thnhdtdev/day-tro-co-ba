// Người xem phòng: sinh người theo mùa và danh tiếng, đợi vài ngày, mặc cả, thuê hoặc bỏ đi.
// state.viewing = { list: [người xem], nextId }
// Người xem: { id, name, call, gender, type, age, budget, budgetHint: [thấp, cao], intro, look, traits, hints (gợi ý nét riêng),
//              room (phòng đang để ý), arrive / leave (ngày + phần ngày, ví dụ 3.4), arrived, bargained, counter }
// Sự kiện: viewer:arrive { viewer } · viewer:leave { viewer, reason, text } · viewer:accepted { viewer, tenant }
(function () {
  const U = DTC.util, CV = DTC.CONFIG.viewing, CR = DTC.CONFIG.rent;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const round = (n, step) => Math.round(n / step) * step;
  const fill = (text, gia) => (text || '').replace('{gia}', U.moneyShort(gia));

  function pickType() {
    const md = DTC.Clock.monthData, types = DTC.data.tenantTypes;
    const w = types.map(t => (md.crowd && md.crowd[t.id] != null ? md.crowd[t.id] : 1));
    let r = U.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < types.length; i++) { r -= w[i]; if (r <= 0) return types[i]; }
    return types[0];
  }

  // Tên chưa ai trong dãy / đang xem dùng
  function freshName(list) {
    const used = new Set(DTC.Tenants.list().map(t => t.name).concat(DTC.state.viewing.list.map(v => v.name)));
    for (let k = 0; k < 8; k++) { const n = U.pick(list); if (!used.has(n)) return n; }
    return U.pick(list);
  }

  function makeViewer(room, arrive) {
    const s = DTC.state, N = DTC.data.names, type = pickType();
    const gender = U.chance(0.5) ? 'nam' : 'nu';
    const age = U.int(type.age[0], type.age[1]);
    let name, call;
    if (type.id === 'huu-tri') { name = freshName(N.thu); call = 'bác ' + name; }
    else if (type.id === 'cap-doi') {
      const a = freshName(N[gender]), b = U.pick(N[gender === 'nam' ? 'nu' : 'nam']);
      name = a + ' và ' + b; call = a + ' và ' + b;
    } else {
      name = freshName(N[gender]);
      call = (age < 24 ? 'em ' : gender === 'nam' ? 'anh ' : 'chị ') + name;
    }
    const budget = round(U.int(type.budget[0], type.budget[1]), 50000);
    // 1–2 nét riêng, không lấy hai nét kỵ nhau
    const traits = [];
    for (let k = 0, n = U.chance(0.4) ? 2 : 1; k < 20 && traits.length < n; k++) {
      const tr = U.pick(DTC.data.traits);
      if (!traits.includes(tr.id) && !traits.some(x => (tr.clash || []).includes(x))) traits.push(tr.id);
    }
    const lo = Math.floor(budget / 100000) * 100000 - U.int(0, 2) * 100000;
    return {
      id: 'v' + s.viewing.nextId++, name, call, gender, type: type.id, age, budget, traits,
      hints: traits.map(id => DTC.data.traits.find(x => x.id === id)).filter(x => !x.hidden && x.hints.length).map(x => U.pick(x.hints)),
      budgetHint: [lo, lo + 300000],
      intro: DTC.Lines.pick([type.id], 'gioiThieu'),
      look: DTC.Looks.random(type.id, U.random, gender),
      room, arrive, leave: arrive + U.rand(CV.stayDays[0], CV.stayDays[1]),
      arrived: false, bargained: false, counter: null,
    };
  }

  DTC.module('Viewing', {
    newGame(s) {
      s.viewing = { list: [], nextId: 1 };
      this.batch();
    },

    init() {
      DTC.on('month:start', () => {
        for (const v of DTC.state.viewing.list.slice()) this.remove(v, 'tuChoi', true);
        this.batch();
      });
      DTC.on('day:start', () => this.trickle());
    },

    // Phòng còn trống và ở được
    emptyRooms() {
      return DTC.state.rooms.filter(r => !r.tenant && r.durability >= DTC.CONFIG.durability.unrentableBelow).map(r => r.id);
    },

    // Đầu tháng: mỗi phòng trống 1–3 người, đến rải rác trong mấy ngày đầu
    batch(only) {
      const s = DTC.state, start = now();
      let added = 0;                                       // mỗi đợt tối đa maxWaiting người
      for (const room of this.emptyRooms().filter(id => !only || only.includes(id))) {
        let n = U.int(CV.perRoom[0], CV.perRoom[1]);
        if (s.rep >= CV.crowdAt) n = Math.min(CV.perRoom[1], n + 1);
        if (s.rep < 2.5) n = Math.max(1, n - 1);
        let at = start + U.rand(0.08, 0.4);
        for (let k = 0; k < n && added < CV.maxWaiting; k++, added++) {
          s.viewing.list.push(makeViewer(room, at));
          at += U.rand(0.6, 2.4);
        }
      }
    },

    // Giữa tháng: phòng trống mà không ai đang xem thì thỉnh thoảng có người ghé
    trickle() {
      const s = DTC.state;
      for (const room of this.emptyRooms()) {
        if (s.viewing.list.some(v => v.room === room)) continue;
        if (U.chance(CV.dailyChance * s.rep / 3)) s.viewing.list.push(makeViewer(room, now() + U.rand(0.1, 0.5)));
      }
    },

    update() {
      const n = now();
      for (const v of DTC.state.viewing.list.slice()) {
        if (!v.arrived && n >= v.arrive) {
          v.arrived = true;
          DTC.emit('viewer:arrive', { viewer: v });
        }
        if (v.arrived && n >= v.leave) this.remove(v, 'tuChoi');
      }
    },

    present() { return DTC.state.viewing.list.filter(v => v.arrived); },
    get(id) { return DTC.state.viewing.list.find(v => v.id === id); },

    // reason: tuChoi (bị từ chối / đợi lâu) · boDi (chê mắc) · hetPhong. text: câu nói khi đi (không có thì tự chọn)
    remove(v, reason, quiet, text) {
      const L = DTC.state.viewing.list, i = L.indexOf(v);
      if (i < 0) return;
      L.splice(i, 1);
      if (v.arrived) DTC.emit('viewer:leave', { viewer: v, reason, quiet, text: text || DTC.Lines.pick([v.type], reason) });
    },

    // Mức giá cao nhất người này chịu cho phòng đó
    maxPrice(v, roomId, deposit) {
      const fair = DTC.House.fairPrice(roomId);
      return Math.floor(Math.min(v.budget, fair * CR.acceptOverFair) * (deposit ? 1 : CR.noDepositBonus) / 10000) * 10000;
    },

    // Chủ trọ đưa giá. Trả về { result: 'dongY' | 'mac' | 'boDi', price, text }
    offer(v, roomId, price, deposit) {
      const max = this.maxPrice(v, roomId, deposit);
      if (price <= max || (v.counter && price <= v.counter)) {
        const tenant = this.accept(v, roomId, price, deposit);
        return { result: 'dongY', price, tenant, text: DTC.Lines.pick([v.type], 'dongY') };
      }
      if (v.bargained || price > max * CR.walkAwayOver) {
        const text = DTC.Lines.pick([v.type], 'boDi');
        this.remove(v, 'boDi', false, text);
        return { result: 'boDi', text };
      }
      // Mặc cả 1 lần: mỗi bên nhường một nửa khoảng cách
      const want = max * 0.9;
      const counter = Math.min(max, Math.max(Math.floor(want / 10000) * 10000, round((price + want) / 2, 50000)));
      v.bargained = true;
      v.counter = counter;
      return { result: 'mac', price: counter, text: fill(DTC.Lines.pick([v.type], 'mac'), counter) };
    },

    accept(v, roomId, price, deposit) {
      const s = DTC.state, fair = DTC.House.fairPrice(roomId);
      const L = s.viewing.list;
      L.splice(L.indexOf(v), 1);
      const t = DTC.Tenants.add({
        id: v.id, name: v.name, call: v.call, gender: v.gender, type: v.type, age: v.age,
        room: roomId, rent: price, owedMonths: 0, traits: v.traits || [], revealed: [], look: v.look, intro: v.intro,
        happy: U.clamp(Math.round(60 + (fair - price) / 20000), 30, 85),
        deposit: deposit ? price : 0, sinceDay: s.time.day,
      });
      if (deposit) DTC.Economy.add(price, 'Tiền cọc ' + roomId, 'coc');
      DTC.emit('viewer:accepted', { viewer: v, tenant: t });
      // Người khác đang xem phòng này: chuyển sang phòng trống khác, hết phòng thì về
      const left = this.emptyRooms();
      for (const o of L.slice()) {
        if (o.room !== roomId) continue;
        if (left.length) o.room = U.pick(left);
        else this.remove(o, 'hetPhong');
      }
      return t;
    },

    refuse(v, text) { this.remove(v, 'tuChoi', false, text); },

    // Câu người xem nói khi thấy phòng (trần dột...)
    roomRemark(v, roomId) {
      const r = DTC.House.get(roomId);
      return r && r.durability < DTC.CONFIG.durability.brokenBelow ? DTC.Lines.pick([v.type], 'phongDot') : null;
    },
  });
})();
