// Người đặc biệt (V2 Bước 4, mở từ Chương 2). Dữ liệu: data/specials.js.
//   - Mỗi chương 2–3 người đặc biệt tới xem phòng (cách nhau ~4 tháng, cần phòng trống). Chỉ ghé một lần.
//   - Cho thuê thì mở chuỗi chuyện: tới tháng thì hẹn tình huống (Situations.schedule) cho đúng người đó.
//   - Tình huống đổi cờ riêng của chuỗi ({ sp, set / add / end }) hoặc làm việc riêng ({ sp, op }: OPS bên dưới).
// state.specials = { seen: { id: tháng ghé }, nextM (tháng người tiếp theo ghé, null = hết), paintings (tranh anh Khoa đang giữ),
//                    mural (tranh tường), suaRe (ông Năm dạy sửa đồ), viralUntil (clip Vy – Vân), runaway: [id] (bỏ trốn sáng mai) }
// Người thuê thêm: special = { id, step (bước kế), at (tháng tới bước kế), tries, f: { cờ riêng }, done },
//                 specialOf (người đi kèm: em Bin của anh Đạt, Vân), kin (người nhà: không ghép đôi), people (số người ở), leaveReason
// Sự kiện: special:arrive { viewer } · special:runaway { tenants }
(function () {
  const U = DTC.util, C = () => DTC.CONFIG.specials;
  const D = () => DTC.data.specials;
  const byId = id => D().find(x => x.id === id);
  const S = () => DTC.state.specials;
  const owner = id => DTC.Tenants.list().find(t => t.special && t.special.id === id);
  const fill = (text, who, other) => DTC.Situations.fill(text, who, other);
  const note = (t, text, look) => t && DTC.Life.note(t, text, look);
  const busy = t => !!(t.special && !t.special.done);         // đang trong chuỗi chuyện riêng: cuộc đời (life.js) chưa đụng tới

  // Người độc thân rảnh (để se duyên / cưới): không ở trong chuỗi chuyện, không phải người đi kèm
  const free = t => DTC.Life.single(t) && !busy(t) && !t.specialOf;

  // Phòng trống, ưu tiên sát vách phòng của t
  function emptyNear(t) {
    const empty = DTC.Viewing.emptyRooms('one');   // căn hộ (Chương 3) để cho khách thuê căn hộ
    return empty.find(id => t && DTC.Neighbors.adjacent(id, t.room)) || empty[0] || null;
  }

  // Thêm người đi kèm vào phòng trống (em Bin, Vân)
  function addCompanion(t, src, room, rentMul) {
    const s = DTC.state, rent = Math.round(DTC.House.fairPrice(room) * (rentMul || 1) / 50000) * 50000;
    const look = Object.assign(DTC.Looks.random(src.type, U.random, src.gender), src.look || {});
    const x = DTC.Tenants.add(Object.assign({ room, rent, happy: 65, sinceDay: s.time.day, registered: true }, src, { look }));
    x.specialOf = t.special.id;
    t.kin = (t.kin || []).concat(x.id); x.kin = [t.id];          // người nhà / đồng nghiệp: không bị ghép đôi (life.js)
    return x;
  }

  // ----- Điều kiện của một bước: trả { who?, other? } hoặc null -----
  const NEED = {
    empty: () => (DTC.Viewing.emptyRooms().length ? {} : null),
    // Người độc thân thân nhất với t (quan hệ ≥ 2)
    partner: t => {
      let best = null, br = 1;
      for (const o of DTC.Tenants.list()) {
        if (o.id === t.id || !free(o) || (t.kin || []).includes(o.id)) continue;
        const r = DTC.Neighbors.rel(t.id, o.id);
        if (r > br) { best = o; br = r; }
      }
      return best ? { other: best } : null;
    },
    // Hai người độc thân khác (chị Linh se duyên): ưu tiên cặp chưa ghét nhau
    pair: t => {
      const L = DTC.Tenants.list().filter(o => o.id !== t.id && free(o)), pairs = [];
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const r = DTC.Neighbors.rel(L[i].id, L[j].id);
        if (r > -3 && r < 8 && !(L[i].kin || []).includes(L[j].id)) pairs.push([L[i], L[j]]);
      }
      if (!pairs.length) return null;
      const [a, b] = U.pick(pairs);
      return { who: a, other: b };
    },
  };

  // ----- Việc riêng của từng chuỗi. x = { e, t (chủ chuỗi), who, other, ctx }; đổi ctx.result để đổi câu kết quả -----
  const OPS = {
    // Anh Khoa: tranh tường ở sân phơi (scene.js vẽ)
    'khoa.tuong': ({ t }) => { S().mural = true; note(t, 'Vẽ tranh tường ở sân phơi'); },
    // Anh Khoa: bán tranh đang giữ. Có thể bán được, có thể chẳng ai mua
    'khoa.banTranh': ({ t, ctx }) => {
      const n = S().paintings;
      if (!n) { ctx.result = 'Dãy không còn giữ bức tranh nào.'; return; }
      if (U.chance(C().sellChance)) {
        const total = Math.min(C().paintingMax, n * C().paintingPrice);
        DTC.Economy.add(total, 'Bán ' + n + ' bức tranh của anh Khoa', 'khac');
        S().paintings = 0;
        if (t) t.happy = U.clamp(t.happy + 8, 0, 100);
        note(t, 'Tranh bán được ' + U.moneyShort(total));
        ctx.result = 'Phòng tranh mua hết ' + n + ' bức, được ' + U.money(total) + '! Anh Khoa cười: “Anh nói rồi mà!”';
      } else {
        DTC.Reputation.shift(0.1);
        ctx.result = 'Đem đi mấy phòng tranh mà chẳng ai trả giá. Thôi đem về treo cho đẹp dãy.';
      }
    },

    // Chị Mai: kết thúc theo cách chủ trọ đối xử suốt mấy tháng (tot: giúp, gat: gắt)
    'mai.ketThuc': ({ t, ctx }) => {
      if (!t) return;
      const f = t.special.f, score = (f.tot || 0) - 2 * (f.gat || 0), m = DTC.state.time.m;
      if (score >= 2) {
        t.happy = U.clamp(t.happy + 15, 0, 100);
        t.loyalUntil = m + 12;
        DTC.Reputation.shift(0.1);
        DTC.Reviews.post(t, 'tot', 'Mẹ con mình ở đây được cả dãy thương như người nhà. Chủ trọ có tâm nhất mình từng gặp!');
        note(t, 'Đi làm ổn định, hứa ở lâu');
        ctx.result = 'Chị Mai đi làm ổn định, chiều nào bé Su cũng có người đón. Chị hứa ở đây thật lâu, còn viết bài khen trên nhóm review.';
      } else if (score >= 0) {
        t.happy = U.clamp(t.happy + 5, 0, 100);
        note(t, 'Đi làm ở xưởng may');
        ctx.result = 'Chị Mai tự xoay xở được, đi làm đều. Cuộc sống hai mẹ con dễ thở hơn.';
      } else {
        t.leavingAt = m; t.sudden = true; t.leaveReason = 'chuyenDi';
        DTC.Reputation.shift(-0.2);
        DTC.Reviews.post(t, 'xau', 'Mẹ đơn thân ở đây khổ lắm, chủ trọ chỉ biết tiền. Ai có con nhỏ thì cân nhắc.');
        note(t, 'Dọn về gần xưởng');
        ctx.result = 'Chị Mai xin dọn đi cuối tháng, về gần xưởng cho tiện. Trước khi đi chị viết một bài trên nhóm review…';
      }
    },

    // Anh Đạt: thuê thêm phòng làm văn phòng (em Bin ở trong đó)
    'dat.themPhong': ({ e, t, ctx }) => {
      const room = emptyNear(t);
      if (!t || !room) { ctx.result = 'Phòng trống vừa có người thuê mất rồi.'; return; }
      const bin = addCompanion(t, { id: 'dat-bin', name: 'Bin', call: 'em Bin', gender: 'nam', type: 'van-phong', age: 23, traits: ['ngai-giao-tiep'],
        look: { top: 'thun', topColor: '#3d4a66', gear: ['tai-nghe-chup'] } }, room, e.mul);
      DTC.Neighbors.addRel(t.id, bin.id, 5);
      t.special.f.bin = bin.id;
      note(t, 'Thuê thêm ' + room + ' làm văn phòng');
      ctx.result = 'Phòng ' + room + ' thành văn phòng “ĐạtFood”, ' + U.money(bin.rent) + '/tháng. Em Bin dọn vào, ôm theo ba cái màn hình.';
    },
    // Anh Đạt: kết quả gọi vốn
    'dat.ketQua': ({ t, ctx }) => {
      if (!t) return;
      const f = t.special.f, bin = f.bin && DTC.Tenants.get(f.bin), team = [t].concat(bin ? [bin] : []), m = DTC.state.time.m;
      if (U.chance(C().fundChance)) {
        for (const x of team) {
          x.rent = Math.round(x.rent * 2 / 10000) * 10000;
          x.happy = U.clamp(x.happy + 15, 0, 100);
          x.leavingAt = m + C().officeMonths; x.sudden = true; x.leaveReason = 'vanPhongMoi';
        }
        f.refer = C().refer;
        if (f.gop) DTC.Economy.add(C().investBack, 'Anh Đạt trả gấp ba tiền góp', 'khac');
        DTC.Reputation.shift(0.2);
        DTC.Reviews.post(t, 'tot', 'Ở trọ này mà startup gọi vốn thành công. Phong thuỷ đỉnh, chủ trọ dễ thương!');
        note(t, 'Gọi vốn thành công!');
        ctx.result = 'Gọi vốn thành công! Anh Đạt trả gấp đôi tiền phòng ' + C().officeMonths + ' tháng tới rồi mới dọn sang văn phòng lớn, còn giới thiệu bạn bè tới thuê.'
          + (f.gop ? ' Tiền góp 5 triệu, anh trả lại ' + U.moneyShort(C().investBack) + '!' : '');
      } else {
        S().runaway = team.map(x => x.id);
        DTC.Reputation.shift(-0.1);
        note(t, 'Gọi vốn thất bại');
        ctx.result = 'Gọi vốn thất bại. Anh Đạt về phòng đóng cửa im re… Sáng hôm sau chắc có chuyện.' + (f.gop ? ' (Tiền góp 5 triệu coi như mất.)' : '');
      }
    },

    // Cô Hạnh: phụ huynh dẫn người quen tới xem phòng
    'hanh.gioiThieu': ({ t, ctx }) => {
      if (!t) return;
      let n = 0;
      for (let k = 0; k < 2; k++) if (DTC.Viewing.addFriend(t)) n++;
      if (n < 2) t.special.f.refer = 2 - n;                      // hết phòng trống: khi nào trống họ tới
      ctx.result = n ? n + ' người quen của phụ huynh hẹn tới xem phòng mấy ngày tới.' : 'Dãy đang kín phòng. Họ hẹn khi nào trống sẽ tới.';
    },

    // Ông Năm: dạy sửa đồ, sửa hư vặt rẻ hơn (upkeep.js hỏi Specials.repairMul)
    'nam.hocSua': ({ t }) => { S().suaRe = true; note(t, 'Dạy chủ trọ sửa đồ'); },

    // Min-jun: cưới người trong dãy (dọn về ở chung), hoặc cưới bạn gái bên ngoài
    'minjun.cuoi': ({ t, other }) => {
      if (!t) return;
      const m = DTC.state.time.m;
      if (other && DTC.Tenants.get(other.id)) DTC.Life.merge(t, other, 0);
      else {
        const look = JSON.parse(JSON.stringify(t.look));
        look.top = 'doi'; look.gear = [];
        t.name = t.name + ' và Thảo'; t.gender2 = 'nu'; t.coupleM = m; t.prevType = t.type; t.type = 'cap-doi'; t.look = look;
        note(t, 'Cưới Thảo, vợ dọn về ở chung', true);
      }
      t.married = true; t.marriedM = m; t.call = 'vợ chồng ' + t.name;
      t.stage = { id: 'moiCuoi', from: m + 1, until: null };
      t.happy = U.clamp(t.happy + 10, 0, 100);
    },

    // Vy – Vân: Vân dọn sang phòng trống
    'vyvan.tach': ({ t, ctx }) => {
      if (!t) return;
      const room = DTC.Viewing.emptyRooms('one').find(id => !DTC.Neighbors.adjacent(id, t.room)) || emptyNear(t);
      if (!room) { ctx.result = 'Hết phòng trống rồi. Hai chị em đành ở chung, mặt nặng mày nhẹ.'; return; }
      const look = JSON.parse(JSON.stringify(t.look));
      look.hairColor = '#7e8cf2'; look.topColor = '#5fd0c0';
      const van = addCompanion(t, { id: t.id + '-van', name: 'Vân', call: 'em Vân', gender: 'nu', type: 'streamer', age: t.age, traits: t.traits.slice(), look }, room);
      van.happy = t.happy;
      t.name = 'Vy'; t.call = 'em Vy'; t.people = 1;
      DTC.Neighbors.addRel(t.id, van.id, -4);
      t.special.f.van = van.id;
      note(t, 'Vân dọn sang ' + room); note(van, 'Tách khỏi chị Vy', true);
      ctx.result = 'Vân dọn sang phòng ' + room + ' (' + U.money(van.rent) + '/tháng). Hai chị em giờ live hai kênh riêng, gặp nhau ngoài hành lang là quay mặt đi.';
    },
    // Vy – Vân: clip nổi, người xem phòng đổ về (viewing.js hỏi Specials.viral)
    'vyvan.viral': ({ t }) => { S().viralUntil = DTC.state.time.m + C().viralMonths - 1; note(t, 'Clip quay ở dãy trọ lên xu hướng'); },
    'vyvan.hoa': ({ t }) => {
      const van = t && t.special.f.van && DTC.Tenants.get(t.special.f.van);
      if (van) { DTC.Neighbors.addRel(t.id, van.id, 8); note(t, 'Làm lành với Vân'); }
    },

    // Chị Linh: se duyên who với other. Trúng thì thân hẳn (dễ thành đôi), trật thì thành thù
    'linh.ghep': ({ e, t, who, other, ctx }) => {
      if (!who || !other) return;
      if (U.chance(C().matchChance + (e.bonus || 0))) {
        DTC.Neighbors.addRel(who.id, other.id, 6);
        note(t, 'Se duyên ' + who.call + ' với ' + other.call);
        ctx.result = fill('Bữa tối thành công rực rỡ! {ai} với {nguoiKia} giờ đi đâu cũng có nhau. Chị Linh: “Thấy chưa!”', who, other);
      } else {
        DTC.Neighbors.addRel(who.id, other.id, -6);
        who.happy = U.clamp(who.happy - 4, 0, 100); other.happy = U.clamp(other.happy - 4, 0, 100);
        note(t, 'Ghép trật ' + who.call + ' với ' + other.call);
        ctx.result = fill('Ghép trật! {ai} với {nguoiKia} cãi nhau ngay bữa tối, giờ gặp nhau là quay mặt đi.', who, other);
      }
    },
  };

  DTC.module('Specials', {
    fast: false,                                // ?dacbiet (debug.js): mỗi bước cách nhau 1 tháng

    newGame(s) { s.specials = { seen: {}, nextM: null, paintings: 0, mural: false, suaRe: false, viralUntil: -1, runaway: [] }; },

    get on() { return DTC.Chapters.has('dacBiet'); },

    init() {
      // Vào chương mới: tháng sau người đặc biệt đầu tiên ghé
      DTC.on('chapter:start', () => { S().nextM = DTC.state.time.m + 1; });
      DTC.on('viewer:accepted', ({ viewer, tenant }) => { if (viewer.special) this.start(tenant, viewer.special); });
      DTC.on('month:start', () => this.monthStart());
      DTC.on('day:start', () => this.dayStart());
    },

    gap(after) { return this.fast ? 1 : after; },
    data: byId,

    // Người đặc biệt tới xem phòng
    arrive(d) {
      const v = DTC.Viewing.addSpecial(d);
      if (!v) return null;
      S().seen[d.id] = DTC.state.time.m;
      return v;
    },

    // Thuê rồi: mở chuỗi chuyện
    start(t, id) {
      const d = byId(id);
      if (!d) return;
      t.special = { id, step: 0, at: DTC.state.time.m + this.gap(d.steps[0].after), tries: 0, f: {}, done: false };
      if (d.people) t.people = d.people;
    },

    monthStart() {
      const s = DTC.state, m = s.time.m, sp = S();
      if (!this.on) return;
      // 1. Người đặc biệt ghé (chương đang chơi, chưa ghé)
      if (sp.nextM != null && m >= sp.nextM) {
        const pool = D().filter(x => x.chapter === DTC.Chapters.n && sp.seen[x.id] == null);
        if (!pool.length) sp.nextM = null;
        else if (this.arrive(U.pick(pool))) sp.nextM = m + C().every;
        else sp.nextM = m + 1;                                     // chưa có phòng trống: tháng sau ghé
      }
      // 2. Chuỗi chuyện tới bước kế
      for (const t of DTC.Tenants.list()) this.advance(t, m);
      // 3. Giới thiệu khách (anh Đạt thành công, phụ huynh cô Hạnh)
      for (const t of DTC.Tenants.list()) {
        const f = t.special && t.special.f;
        while (f && f.refer > 0 && DTC.Viewing.addFriend(t)) f.refer--;
      }
      // 4. Chị Linh mai mối: mỗi tháng một cặp độc thân thân thêm
      const linh = owner('linh');
      if (linh && linh.special.f.mai) {
        const p = NEED.pair(linh);
        if (p) DTC.Neighbors.addRel(p.who.id, p.other.id, 1);
      }
    },

    advance(t, m) {
      const sp = t.special;
      if (!sp || sp.done || m < sp.at) return;
      const d = byId(sp.id);
      let k = sp.step;
      while (k < d.steps.length && !this.cond(d.steps[k], sp)) k++;
      if (k >= d.steps.length) { sp.done = true; return; }
      const st = d.steps[k];
      let sit = st.sit, who = t, other = null;
      if (st.need) {
        const got = NEED[st.need](t);
        if (got) { who = got.who || t; other = got.other || null; }
        else if (st.altSit) sit = st.altSit;
        else if (sp.tries < C().tries) { sp.step = k; sp.tries++; sp.at = m + 1; return; }   // đợi tháng sau
        else { this.next(sp, d, k, m); return; }                                            // đợi hoài: bỏ bước này
      }
      DTC.Situations.schedule(sit, who.id, other && other.id, U.int(3, 8) + U.rand(0.2, 0.6));
      if (st.mark) note(t, st.mark);
      this.next(sp, d, k, m);
    },
    next(sp, d, k, m) {
      sp.step = k + 1; sp.tries = 0;
      const nx = d.steps[k + 1];
      if (nx) sp.at = m + this.gap(nx.after); else sp.done = true;
    },
    cond(st, sp) { return !(st.if && !sp.f[st.if]) && !(st.unless && sp.f[st.unless]); },

    // Sáng hôm sau gọi vốn thất bại: anh Đạt và em Bin bỏ trốn (để lại cọc)
    dayStart() {
      const sp = S();
      if (!sp.runaway || !sp.runaway.length) return;
      const gone = [];
      for (const id of sp.runaway) {
        const t = DTC.Tenants.get(id);
        if (!t) continue;
        t.breaking = true;                                       // bỏ ngang: chủ trọ giữ cọc
        gone.push({ call: t.call, room: t.room, deposit: t.deposit });
        DTC.Tenants.remove(id, 'tronNo', null);
      }
      sp.runaway = [];
      if (gone.length) DTC.emit('special:runaway', { tenants: gone });
    },

    // ----- Thao tác trong tình huống (situations.js gọi). Trả true nếu đã xử lý -----
    effect(e, who, ctx) {
      if (!e.sp) return false;
      const t = owner(e.sp), sp = t && t.special;
      if (sp && e.set) Object.assign(sp.f, e.set);
      if (sp && e.add) for (const k in e.add) sp.f[k] = (sp.f[k] || 0) + e.add[k];
      if (sp && e.end) sp.done = true;
      if (e.op && OPS[e.sp + '.' + e.op]) OPS[e.sp + '.' + e.op]({ e, t, who, other: ctx.other, ctx });
      return true;
    },

    // ----- Các hệ thống khác hỏi -----
    // Anh Khoa trả tiền phòng bằng tranh (rent.js)
    rentOverride(t) {
      const sp = t.special;
      if (!sp || sp.id !== 'khoa' || !(sp.f.tranh > 0)) return null;
      sp.f.tranh--; sp.f.giu = true;
      const n = ++S().paintings;
      return { status: 'mien', amount: 0, text: 'Trả tiền phòng bằng một bức tranh (dãy đang giữ ' + n + ' bức).' };
    },
    // Sửa hư vặt rẻ hơn sau khi ông Năm dạy (upkeep.js)
    get repairMul() { return DTC.state.specials && DTC.state.specials.suaRe ? C().repairMul : 1; },
    // Clip Vy – Vân đang nổi: người xem phòng đông hơn (viewing.js)
    get viral() { return !!DTC.state.specials && DTC.state.time.m <= DTC.state.specials.viralUntil; },
    // Chị Linh đang mai mối: yêu nhau dễ hơn (life.js)
    loveMul() { const l = owner('linh'); return l && l.special.f.mai ? C().loveMul : 1; },
    busy,
    // Ve chai của ông Năm: 'kho' (góc sân phơi) / 'bua' (trước phòng) / null (scene.js vẽ)
    junk() {
      const t = owner('nam'), f = t && t.special.f;
      return !f ? null : f.bua ? { at: 'room', room: t.room } : f.kho ? { at: 'yard' } : null;
    },
    // Dòng giới thiệu trên thẻ người thuê
    teaser(t) {
      const d = t.special && byId(t.special.id);
      if (!d) return null;
      return t.special.done ? 'Người đặc biệt' : 'Người đặc biệt · ' + d.teaser;
    },
  });
})();
