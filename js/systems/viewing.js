// Người xem phòng: sinh người theo mùa và danh tiếng, đợi vài ngày, mặc cả, thuê hoặc bỏ đi.
// state.viewing = { list: [người xem], nextId }
// Người xem: { id, name, call, gender, type, age, budget, budgetHint: [thấp, cao], intro, look, traits, hints (gợi ý nét riêng),
//              room (phòng đang để ý), arrive / leave (ngày + phần ngày, ví dụ 3.4), arrived, bargained, counter,
//              friendOf: { id, call } (V2: bạn của người đang ở, do nét "hiếu khách" hoặc người rất vui dẫn tới),
//              returning: { room } (V2: người cũ quay lại, nét riêng biết sẵn), priceMul (chịu giá cao hơn),
//              special, teaser (V2 Bước 4: người đặc biệt, data/specials.js) }
// V2: kiểu người / nét riêng có 'chapter' chỉ xuất hiện từ chương đó; cho thuê có thể kèm hợp đồng (contracts.js).
// Sự kiện: viewer:arrive { viewer } · viewer:leave { viewer, reason, text } · viewer:accepted { viewer, tenant }
(function () {
  const U = DTC.util, CV = DTC.CONFIG.viewing, CR = DTC.CONFIG.rent;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const round = (n, step) => Math.round(n / step) * step;
  const fill = (text, gia) => (text || '').replace('{gia}', U.moneyShort(gia));

  const open = x => (x.chapter || 1) <= DTC.Chapters.n;     // kiểu người / nét riêng đã mở ở chương này

  function pickType(apt) {
    const md = DTC.Clock.monthData, types = DTC.data.tenantTypes.filter(open).filter(t => !apt || DTC.Apts.viewerTypes().includes(t.id));   // căn hộ: chỉ vài kiểu người
    const w = types.map(t => (md.crowd && md.crowd[t.id] != null ? md.crowd[t.id] : 1) * DTC.BigEvents.typeMul(t.id) * DTC.Branch.typeMul(t.id) * DTC.Specials.typeMul(t.id) * DTC.Rival.typeMul(t.id) * (DTC.Oc ? DTC.Oc.typeMul(t.id) : 1));   // Chương 4 Bước 5B: Ổ Mây hút văn phòng, nước ngoài, streamer   // Chương 3: mùa metro · Chương 4: khu nào kiểu người nấy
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

  // forceType: dựng người có sẵn kiểu (Chương 4: người ở sẵn của dãy vừa sang lại, Viewing.seed)
  function makeViewer(room, arrive, friend, forceType) {
    const s = DTC.state, N = DTC.data.names, apt = DTC.Apts.isApt(room);
    const type = (forceType && DTC.data.tenantTypes.find(t => t.id === forceType)) || pickType(apt);
    const gender = U.chance(0.5) ? 'nam' : 'nu';
    const age = U.int(type.age[0], type.age[1]);
    let name, call;
    if (type.id === 'huu-tri') { name = freshName(N.thu); call = 'bác ' + name; }
    else if (type.id === 'cap-doi') {
      const a = freshName(N[gender]), b = U.pick(N[gender === 'nam' ? 'nu' : 'nam']);
      name = a + ' và ' + b; call = a + ' và ' + b;
    } else if (type.id === 'gia-dinh') {
      name = freshName(N[gender]);
      call = 'nhà ' + (gender === 'nam' ? 'anh ' : 'chị ') + name;
    } else {
      name = freshName(type.id === 'nuoc-ngoai' ? N.tay : N[gender]);
      call = (age < 24 ? 'em ' : gender === 'nam' ? 'anh ' : 'chị ') + name;
    }
    let budget = round(U.int(type.budget[0], type.budget[1]) * DTC.BigEvents.budgetMul, 50000);   // metro chạy: người có tiền tới xem
    if (apt) { const B = DTC.data.apts.budget; budget = round(U.int(B[0], B[1]) * DTC.BigEvents.budgetMul, 50000); }   // căn hộ: người có tiền
    if (friend) budget = round(budget * 1.1, 50000);        // bạn giới thiệu: tin chỗ này, chịu chi hơn chút
    // 1–2 nét riêng, không lấy hai nét kỵ nhau
    const traits = [], pool = DTC.data.traits.filter(open);
    for (let k = 0, n = U.chance(0.4) ? 2 : 1; k < 20 && traits.length < n; k++) {
      const tr = U.pick(pool);
      if (!traits.includes(tr.id) && !traits.some(x => (tr.clash || []).includes(x))) traits.push(tr.id);
    }
    const lo = Math.floor(budget / 100000) * 100000 - U.int(0, 2) * 100000;
    return {
      id: 'v' + (DTC.Props ? DTC.Props.tag() : '') + s.viewing.nextId++, name, call, gender, type: type.id, age, budget, traits,
      hints: traits.map(id => DTC.data.traits.find(x => x.id === id)).filter(x => !x.hidden && x.hints.length).map(x => U.pick(x.hints)),
      budgetHint: [lo, lo + 300000],
      intro: friend ? 'Em là bạn của ' + friend.call + ' nè, nghe nói ở đây vui lắm.'
        : DTC.BigEvents.metroWork && U.chance(DTC.data.events.metro.viewerLine) ? DTC.Lines.pick(['metro'], 'nguoiXem')
        : DTC.BigEvents.metroRunning && U.chance(DTC.data.events.metro.runViewerLine) ? DTC.Lines.pick(['metro'], 'nguoiXemGa') : DTC.Lines.pick([type.id], 'gioiThieu'),
      look: DTC.Looks.random(type.id, U.random, gender),
      room, arrive, leave: arrive + U.rand(CV.stayDays[0], CV.stayDays[1]) + DTC.Hood.stayBonus,   // thân anh Sơn: ngồi quán đợi thêm
      arrived: false, bargained: false, counter: null,
      friendOf: friend ? { id: friend.id, call: friend.call } : null,
      apt: apt || undefined,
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
        this.friends();
      });
      DTC.on('day:start', () => { this.fixRooms(); this.trickle(); });
      DTC.on('tenant:move', () => this.fixRooms());       // đổi phòng / chuyển qua căn hộ: người đang xem phòng đó đổi phòng khác
    },
    // Ván lưu lúc người xem còn đứng chờ phòng đã có người (trước 0.5.2): sắp lại luôn, chưa có người vẽ nên khỏi báo
    afterLoad() { this.fixRooms(true); },

    // Người xem mà phòng họ đang chờ không còn hợp (vừa có người ở: đổi phòng, chuyển qua căn hộ…): qua phòng trống khác hợp
    //   với họ, hết thì về. Trước 0.5.2: cặp đôi chuyển qua căn hộ thì người chờ xem căn hộ đứng mãi, bấm Xem phòng ra
    //   "Hết phòng trống rồi" dù còn phòng đơn trống.
    fixRooms(silent) {
      const L = DTC.state.viewing.list;
      for (const v of L.slice()) {
        const left = this.roomsFor(v);
        if (left.includes(v.room)) continue;
        if (left.length) v.room = U.pick(left);
        else if (silent) L.splice(L.indexOf(v), 1);
        else this.remove(v, 'hetPhong', !v.arrived);
      }
    },

    // Phòng còn trống và ở được. kind: 'one' chỉ phòng đơn · 'apt' chỉ căn hộ (Chương 3) · bỏ trống: cả hai.
    // Căn hộ đang đục tường gộp / tách thì không tính.
    emptyRooms(kind) {
      return DTC.state.rooms.filter(r => !r.tenant && r.durability >= DTC.CONFIG.durability.unrentableBelow && !DTC.Apts.closed(r.id)
        && (!kind || (kind === 'apt') === DTC.Apts.isApt(r.id))).map(r => r.id);
    },
    // Phòng trống hợp với người xem v: người xem căn hộ chỉ xem căn hộ, người xem phòng chỉ xem phòng đơn
    roomsFor(v) { return this.emptyRooms(v && v.apt ? 'apt' : 'one'); },

    // Đầu tháng: mỗi phòng trống 1–3 người, đến rải rác trong mấy ngày đầu
    batch(only) {
      const s = DTC.state, start = now();
      let added = 0;                                       // mỗi đợt tối đa maxWaiting người
      for (const room of this.emptyRooms().filter(id => !only || only.includes(id))) {
        let n = U.int(CV.perRoom[0], CV.perRoom[1]);
        if (DTC.Apts.isApt(room)) { const A = DTC.data.apts.viewers; n = Math.max(1, U.int(A[0], A[1]) - DTC.BigEvents.viewerCut); }   // căn hộ: 1–2 người kén chọn
        if (s.rep >= CV.crowdAt) n = Math.min(CV.perRoom[1], n + 1);
        if (s.rep < 2.5) n = Math.max(1, n - 1);
        if (DTC.Specials.viral) n += 1;                    // V2: clip Vy – Vân đang nổi
        n = Math.max(1, n - DTC.Rival.viewerCut);          // V2 Bước 6: Trọ Xanh hơn sao thì giành bớt khách
        n = Math.max(1, n - DTC.BigEvents.viewerCut);      // Chương 3: đường đào tùm lum, ít người kiếm tới
        if (U.chance(DTC.Home.viewMul - 1) && !DTC.Apts.isApt(room)) n += 1;        // Nhà mình: máy tính đăng tin cho thuê online
        n = Math.round(n * DTC.Ads.batchMul(room));        // Chương 3: giảm giá tháng đầu, người xem ×2
        n = Math.max(1, Math.round(n * DTC.Areas.viewMul() * DTC.Quan.viewMul * DTC.Cafe.viewMul * DTC.Cantin.viewMul));   // quán cơm đông thì dãy KCN đông người hỏi   // Chương 4: mùa của khu (nhập học ×3, Tết vắng…)
        let at = start + U.rand(0.08, 0.4);
        for (let k = 0; k < n && added < CV.maxWaiting; k++, added++) {
          s.viewing.list.push(makeViewer(room, at));
          at += U.rand(0.6, 2.4);
        }
      }
    },

    // V2: người "hiếu khách", hoặc người đang rất vui (trên 80, từ Bước 3), thỉnh thoảng dẫn bạn tới xem phòng (đầu tháng)
    friends() {
      const s = DTC.state, empty = this.emptyRooms('one');
      if (!empty.length) return;
      for (const t of DTC.Tenants.list()) {
        const happy = DTC.Life.on && t.happy > DTC.CONFIG.happy.referAbove ? 0.1 : 0;
        const refer = Math.max(happy, ...DTC.Tenants.traitsOf(t, true).map(x => x.refer || 0));
        if (!refer || !U.chance(refer) || s.viewing.list.length >= CV.maxWaiting) continue;
        this.addFriend(t);
      }
    },

    // Một người bạn của t tới xem phòng trống (trả null nếu không còn phòng trống / đông quá)
    addFriend(t) {
      const s = DTC.state, empty = this.emptyRooms('one');
      if (!empty.length || s.viewing.list.length >= CV.maxWaiting) return null;
      const v = makeViewer(U.pick(empty), now() + U.rand(0.3, 2), t);
      s.viewing.list.push(v);
      return v;
    },

    // V2 Bước 4: người đặc biệt tới xem phòng (specials.js gọi). d: một mục trong data/specials.js
    addSpecial(d) {
      const s = DTC.state, empty = this.emptyRooms('one');
      if (!empty.length) return null;
      const look = Object.assign(DTC.Looks.random(d.type, U.random, d.gender), JSON.parse(JSON.stringify(d.look || {})));
      const lo = Math.floor(d.budget / 100000) * 100000 - 200000;
      const v = {
        id: 'v' + (DTC.Props ? DTC.Props.tag() : '') + s.viewing.nextId++, name: d.name, call: d.call, gender: d.gender, type: d.type, age: d.age, budget: d.budget,
        traits: d.traits.slice(), budgetHint: [lo, lo + 300000],
        hints: d.traits.map(id => DTC.data.traits.find(x => x.id === id)).filter(x => !x.hidden && x.hints.length).map(x => U.pick(x.hints)),
        intro: d.intro, look, room: U.pick(empty), arrive: now() + U.rand(0.2, 1), arrived: false, bargained: false, counter: null,
        friendOf: null, special: d.id, teaser: d.teaser,
      };
      v.leave = v.arrive + DTC.CONFIG.specials.stayDays;
      s.viewing.list.push(v);
      return v;
    },

    // V2: người cũ quay lại xem phòng (life.js gọi). b: dòng trong sổ người thuê
    addReturning(b) {
      const s = DTC.state, type = DTC.data.tenantTypes.find(x => x.id === b.type), empty = this.emptyRooms('one');
      if (!type || !empty.length) return null;
      const v = {
        id: 'v' + (DTC.Props ? DTC.Props.tag() : '') + s.viewing.nextId++, name: b.name, call: b.call, gender: b.gender || 'nam', type: b.type,
        age: (b.age || type.age[0]) + Math.max(1, Math.round((s.time.m - b.to) / 12)),
        budget: Math.round(type.budget[1] * 1.1 / 50000) * 50000, traits: (b.traits || []).slice(), hints: [],
        budgetHint: [type.budget[0], Math.round(type.budget[1] * 1.1 / 100000) * 100000],
        intro: DTC.Lines.pick([b.type], 'quayLai'), look: JSON.parse(JSON.stringify(b.look)),
        room: empty.includes(b.room) ? b.room : U.pick(empty), arrive: now() + U.rand(0.3, 2), arrived: false, bargained: false, counter: null,
        returning: { room: b.room, bookId: b.id }, priceMul: 1.1, friendOf: null,
      };
      v.leave = v.arrive + U.rand(CV.stayDays[0], CV.stayDays[1]);
      s.viewing.list.push(v);
      return v;
    },

    // Chương 3 Bước 6: đăng nhóm review tìm khách (ads.js), một người tới xem phòng room lúc at. Mỗi phòng tối đa 3 người đang đợi
    addAd(room, at) {
      const s = DTC.state;
      if (!this.emptyRooms().includes(room) || s.viewing.list.filter(v => v.room === room).length >= 3) return null;
      const v = makeViewer(room, at);
      s.viewing.list.push(v);
      return v;
    },

    // Giữa tháng: phòng trống mà không ai đang xem thì thỉnh thoảng có người ghé
    trickle() {
      const s = DTC.state;
      for (const room of this.emptyRooms()) {
        if (s.viewing.list.some(v => v.room === room)) continue;
        const mul = (DTC.Specials.viral ? 2 : 1) * DTC.Rival.trickleMul * DTC.Home.viewMul * DTC.BigEvents.trickleMul * DTC.Ads.trickleMul(room) * DTC.Areas.viewMul() * DTC.Quan.viewMul * DTC.Cafe.viewMul * DTC.Cantin.viewMul;   // Ads: bảng "Còn phòng", giảm giá tháng đầu · Chương 4: mùa của khu (js/systems/areas.js)
        if (U.chance(CV.dailyChance * s.rep / 3 * mul)) s.viewing.list.push(makeViewer(room, now() + U.rand(0.1, 0.5)));
      }
    },

    update() {
      const n = now();
      for (const v of DTC.state.viewing.list.slice()) {
        if (!v.arrived && n >= v.arrive) {
          v.arrived = true;
          DTC.emit('viewer:arrive', { viewer: v });
        }
        if (v.arrived && n >= v.leave) this.remove(v, v.leaveText ? 'boDi' : 'tuChoi', false, v.leaveText);   // leaveText: bỏ đi vì lý do riêng (sợ cột ăng-ten…)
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

    // Mức giá cao nhất người này chịu cho phòng đó. contract: số tháng hợp đồng (0 = không)
    maxPrice(v, roomId, deposit, contract) {
      const fair = DTC.House.fairPrice(roomId);
      const fl = DTC.Construction.viewerMul(v, roomId);         // hưu trí xem tầng 3: chịu giá ×0,8
      const like = DTC.Furnish.viewerMul(v, roomId) * DTC.Ads.priceMul(roomId) * DTC.Hire.viewerMul(v) * DTC.Areas.priceMul() * DTC.Locals.priceMul(v);   // Chương 4: thân chị Trâm dân văn phòng +5% · mùa nhập học chịu giá +10% · Chương 3: mê bộ nội thất ×1,1 · giảm giá tháng đầu ×1,05 · quản lý nói tiếng Anh ×1,05 (người nước ngoài)
      return Math.floor(Math.min(v.budget, fair * CR.acceptOverFair * (v.priceMul || 1)) * fl * like * (deposit ? 1 : CR.noDepositBonus) * DTC.Contracts.priceFactor(contract) / 10000) * 10000;
    },

    // Chủ trọ đưa giá. Trả về { result: 'dongY' | 'mac' | 'boDi', price, text }
    offer(v, roomId, price, deposit, contract) {
      // Phòng vừa có người (đổi phòng, tình huống) hoặc vừa thành ki-ốt: không cho thuê, thẻ xem phòng chọn phòng khác
      if (!this.roomsFor(v).includes(roomId)) return { result: 'doiPhong', text: 'Ủa, phòng ' + roomId + ' có người rồi hả anh chị?' };
      const max = this.maxPrice(v, roomId, deposit, contract);
      if (price <= max || (v.counter && price <= v.counter)) {
        const tenant = this.accept(v, roomId, price, deposit, contract);
        return { result: 'dongY', price, tenant, text: DTC.Lines.pick([v.type], 'dongY') };
      }
      const high = DTC.Construction.viewerMul(v, roomId) < 1;   // tầng 3 mà người già: chê leo cao
      if (v.bargained || price > max * CR.walkAwayOver) {
        const text = (high && DTC.Lines.pick([v.type], 'tang3')) || DTC.Lines.pick([v.type], 'boDi');
        this.remove(v, 'boDi', false, text);
        return { result: 'boDi', text };
      }
      // Mặc cả 1 lần: mỗi bên nhường một nửa khoảng cách
      const want = max * DTC.Garage.haggleOf(v.type);           // 0,9; chủ đi xe xịn thì Dân văn phòng / Người nước ngoài bớt ít hơn
      const counter = Math.min(max, Math.max(Math.floor(want / 10000) * 10000, round((price + want) / 2, 50000)));
      v.bargained = true;
      v.counter = counter;
      const t3 = high && DTC.Lines.pick([v.type], 'tang3');
      return { result: 'mac', price: counter, text: t3 ? t3 + ' ' + U.moneyShort(counter) + ' thì tui ráng.' : fill(DTC.Lines.pick([v.type], 'mac'), counter) };
    },

    accept(v, roomId, price, deposit, contract) {
      const s = DTC.state, fair = DTC.House.fairPrice(roomId);
      const L = s.viewing.list;
      L.splice(L.indexOf(v), 1);
      const t = DTC.Tenants.add({
        id: v.id, name: v.name, call: v.call, gender: v.gender, type: v.type, age: v.age,
        room: roomId, rent: price, owedMonths: 0, traits: v.traits || [], revealed: v.returning ? (v.traits || []).slice() : [], look: v.look, intro: v.intro,
        returning: !!v.returning,
        happy: U.clamp(Math.round(60 + (fair - price) / 20000), 30, 85),
        deposit: deposit ? price : 0, sinceDay: s.time.day,
        contract: DTC.Contracts.on ? contract || 0 : 0, friendOf: v.friendOf ? v.friendOf.id : null,
      });
      if (deposit) DTC.Economy.add(price, 'Tiền cọc ' + roomId, 'coc');
      if (v.friendOf && DTC.Tenants.get(v.friendOf.id)) DTC.Neighbors.addRel(t.id, v.friendOf.id, 3);   // bạn bè: thân sẵn
      DTC.emit('viewer:accepted', { viewer: v, tenant: t });
      // Người khác đang xem phòng này: chuyển sang phòng trống khác, hết phòng thì về
      for (const o of L.slice()) {
        if (o.room !== roomId) continue;
        const left = this.roomsFor(o);
        if (left.length) o.room = U.pick(left);
        else this.remove(o, 'hetPhong');
      }
      return t;
    },

    refuse(v, text) { this.remove(v, 'tuChoi', false, text); },
    // Một người kiểu typeId cho phòng room, không vào danh sách người xem (branch.js dựng người ở sẵn rồi Tenants.add)
    seed(room, typeId) { return makeViewer(room, now(), null, typeId); },

    // Câu người xem nói khi thấy phòng (trần dột...)
    roomRemark(v, roomId) {
      const r = DTC.House.get(roomId);
      return r && r.durability < DTC.CONFIG.durability.brokenBelow ? DTC.Lines.pick([v.type], 'phongDot') : null;
    },
  });
})();
