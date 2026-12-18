// Cuộc đời người thuê (V2 Bước 3, mở ở Chương 2). Dữ liệu: data/life.js.
//   - Cuối tháng (Rent.toSummary gọi monthEnd): mỗi người có thể sang giai đoạn mới (ra trường, thăng chức, mất việc,
//     yêu nhau, cưới, có con, về quê, con cái đón về). Đổi xong thì hẹn một tình huống đầu tháng sau.
//   - Giai đoạn có tác dụng: mất việc thì hay khất (được giúp thì tự ghi nợ), mới thăng chức đòi phòng xịn,
//     có em bé thì hàng xóm sát vách mất ngủ, cần nước nóng.
//   - Album: mỗi người có dòng thời gian t.life = [{ m, text, look? }] (dọn vào, ký hợp đồng, yêu, cưới, có con, dọn đi);
//     dọn đi thì chép sang sổ (state.book).
//   - Người cũ quay lại: ai dọn đi vui (từ 4 sao, không bị đuổi) có 20% vài tháng sau quay lại xem phòng.
//   - Giới thiệu bạn: người đang ở hài lòng trên 80, mỗi tháng 10% dẫn bạn tới xem phòng (viewing.js friends()).
// Người thuê thêm: life, stage { id, from, until?, helped, rentCut }, married, marriedM, gender2 (người thứ hai khi ở chung),
//                 coupleM (tháng thành đôi), prevType (kiểu trước khi ở chung: chia tay thì trở về)
// state.lifeNext = [{ sit, who, other }] tình huống hẹn cho đầu tháng sau
// Sự kiện: life:change { tenant, change, other }
(function () {
  const U = DTC.util, L = () => DTC.data.life;
  const fill = (text, t, o) => DTC.Situations.fill((text || '').replace(/\{nguoiKia\}/g, o ? o.call : ''), t);

  function note(t, text, withLook) {
    if (!t.life) t.life = [];
    t.life.push(Object.assign({ m: DTC.state.time.m, text }, withLook ? { look: JSON.parse(JSON.stringify(t.look)) } : {}));
  }

  // Đổi kiểu người: ngoại hình theo nghề mới (giữ mặt, tóc, màu da)
  function become(t, typeId) {
    const T = DTC.data.looks.byType[typeId], look = JSON.parse(JSON.stringify(t.look));
    look.gear = T.gear.slice();
    if (!T.top.includes(look.top)) look.top = T.top[0];
    if (T.topColors && !T.topColors.includes(look.topColor)) look.topColor = U.pick(T.topColors);
    t.look = look;
    t.type = typeId;
    if (typeId === 'gia-dinh') t.call = 'nhà ' + t.name.split(' và ')[0];
  }

  const single = t => !['cap-doi', 'gia-dinh', 'huu-tri'].includes(t.type) && t.id !== 'bac-sau' && !t.married && t.leavingAt == null && !t.name.includes(' và ');
  const fixedIds = () => DTC.data.story.tenants.map(x => x.id);

  DTC.module('Life', {
    boost: 1,                                   // ?doi (debug.js): cuộc đời chạy nhanh gấp mấy lần

    newGame(s) { s.lifeNext = []; },

    get on() { return DTC.Chapters.has('cuocDoi'); },

    init() {
      // Album: ghi những mốc không do life.js tạo
      DTC.on('tenant:in', ({ tenant }) => { if (!tenant.life || !tenant.life.length) note(tenant, (tenant.returning ? 'Quay lại ở ' : 'Dọn vào ') + tenant.room, true); });
      DTC.on('tenant:move', ({ tenant, to }) => note(tenant, 'Chuyển sang ' + to));
      DTC.on('contract:sign', ({ tenant, months }) => note(tenant, 'Ký hợp đồng ' + months + ' tháng'));
      DTC.on('tenant:out', ({ tenant, reason }) => {
        const s = DTC.state, b = s.book[s.book.length - 1];
        if (!b || b.id !== tenant.id) return;
        b.life = (tenant.life || []).concat([{ m: s.time.m, text: reason === 'oChung' ? 'Dọn sang ở chung' : 'Dọn đi' }]);
        // Đi vui (từ 4 sao, không bị đuổi): 20% vài tháng sau quay lại
        if (this.on && b.review && b.review.stars >= 4 && reason !== 'biMoiDi' && reason !== 'oChung' && !fixedIds().includes(b.id) && U.chance(0.2)) {
          b.returnAt = s.time.m + U.int(2, 5);
        }
      });
      DTC.on('month:start', () => this.monthStart());
    },

    // ----- Giai đoạn -----
    stageText(t) {
      if (!t.stage) return null;
      const tpl = L().stages[t.stage.id];
      return tpl ? tpl.replace('{n}', Math.max(1, DTC.state.time.m - t.stage.from + 1)) : null;
    },
    jobless(t) { return !!(t.stage && t.stage.id === 'matViec'); },

    // Hài lòng thêm theo giai đoạn: [{ v, why }]
    parts(t) {
      if (!this.on) return [];
      const out = [], m = DTC.state.time.m, r = DTC.House.get(t.room), st = t.stage;
      if (st && st.id === 'matViec') out.push({ v: -2, why: 'thất nghiệp' });
      if (st && (st.id === 'thangChuc' || st.id === 'moiRaTruong') && (r.levels['lam-mat'] || 0) < 2) out.push({ v: -1, why: 'muốn phòng xịn hơn' });
      if (st && st.id === 'moiCuoi' && m - st.from < 3) out.push({ v: 2, why: 'mới cưới' });
      if (st && st.id === 'coEmBe' && !(r.levels['nuoc-nong'] > 0)) out.push({ v: -2, why: 'thiếu nước nóng cho bé' });
      // Hàng xóm sát vách / trên dưới của nhà mới có em bé (6 tháng đầu, phòng chưa cách âm)
      for (const o of DTC.Tenants.list()) {
        if (o.id === t.id || !o.stage || o.stage.id !== 'coEmBe' || m - o.stage.from >= 6) continue;
        if (!DTC.Neighbors.adjacent(t.room, o.room) || (DTC.House.get(o.room).flags || {}).cachAm) continue;
        out.push({ v: -2, why: 'em bé khóc đêm' });
        break;
      }
      return out;
    },

    // Thêm xin khất (rent.js)
    askBonus(t) { return this.jobless(t) ? 0.5 : 0; },

    // Đang thất nghiệp và chủ trọ đã hứa cho khất: tự ghi nợ (rent.js gọi trước khi gõ cửa)
    rentOverride(t, amount) {
      if (!this.jobless(t) || !t.stage.helped || t.stage.rentCut) return null;
      t.owedAmount += amount; t.owedMonths += 1;
      return { status: 'khat', amount, text: 'Đang thất nghiệp, chủ trọ đã hứa cho khất.' };
    },

    // Tăng giá người mới có lương cao thì đỡ buồn hơn
    raiseGriefMul(t) { return t.stage && (t.stage.id === 'thangChuc' || t.stage.id === 'moiRaTruong') ? 0.5 : 1; },

    // ----- Cuối tháng: ai sang giai đoạn mới. Trả [{ id, text, good }] cho bảng tổng kết -----
    monthEnd() {
      const s = DTC.state, m = s.time.m, news = [];
      if (!this.on) return news;
      const changed = new Set();
      // Hết giai đoạn có hạn (mất việc → có việc lại)
      for (const t of DTC.Tenants.list()) {
        const st = t.stage;
        if (!st || st.until == null || m < st.until) continue;
        if (st.id === 'matViec') {
          if (st.rentCut) t.rent += st.rentCut;
          if (st.helped) {
            t.loyalUntil = m + 6;
            t.happy = U.clamp(t.happy + 10, 0, 100);
            note(t, 'Có việc lại, nhớ ơn chủ trọ');
            news.push({ id: t.id, good: true, text: fill('{ai} có việc lại rồi! Nhớ ơn chủ trọ lúc khó, hứa ở thêm ít nhất 6 tháng.', t) });
          } else {
            note(t, 'Có việc lại');
            news.push({ id: t.id, text: fill('{ai} có việc lại rồi.', t) });
          }
        }
        t.stage = null;
        changed.add(t.id);
      }

      const k = this.boost;
      for (const c of L().changes) {
        if (c.pair) {
          // Yêu nhau: mỗi tháng tối đa một cặp
          const list = DTC.Tenants.list().filter(t => single(t) && !changed.has(t.id) && !DTC.Specials.busy(t));   // người đặc biệt: đang có chuyện riêng
          let done = false;
          for (let i = 0; i < list.length && !done; i++) for (let j = i + 1; j < list.length && !done; j++) {
            const a = list[i], b = list[j];
            if ((a.kin || []).includes(b.id)) continue;           // người nhà (chị em Vy – Vân, anh Đạt với em Bin)
            if (DTC.Neighbors.rel(a.id, b.id) < c.relAt || !U.chance(c.chance * k * DTC.Specials.loveMul())) continue;   // chị Linh mai mối: dễ hơn
            changed.add(a.id); changed.add(b.id);
            note(a, fill(c.mark, a, b)); note(b, fill(c.mark, b, a));
            news.push({ id: a.id, good: true, text: fill(c.news, a, b) });
            s.lifeNext.push({ sit: c.sit, who: a.id, other: b.id });
            DTC.emit('life:change', { tenant: a, change: c, other: b });
            done = true;
          }
          continue;
        }
        for (const t of DTC.Tenants.list()) {
          if (changed.has(t.id) || t.leavingAt != null || !c.from.includes(t.type) || DTC.Specials.busy(t)) continue;
          const since = t.type === 'cap-doi' && t.coupleM != null ? t.coupleM : t.since;   // cặp mới thành đôi: tính từ lúc ở chung
          if (c.minStay && m - since < c.minStay) continue;
          if (c.notMarried && t.married) continue;
          if (c.couple && !t.name.includes(' và ')) continue;
          if (c.needMarried && (!t.married || m - t.marriedM < (c.marriedFor || 0))) continue;
          if (c.noFixed && fixedIds().includes(t.id)) continue;
          if (t.prepaidUntil != null) continue;                 // người bí ẩn: có chuyện riêng
          if (!U.chance(c.chance * k)) continue;
          changed.add(t.id);
          this.apply(t, c);
          news.push({ id: t.id, good: !c.leave && c.id !== 'mat-viec', text: fill(c.news, t) });
          if (c.sit) s.lifeNext.push({ sit: c.sit, who: t.id });
        }
      }
      return news;
    },

    become,
    note,
    single,

    // Đổi giai đoạn ngay (cuối tháng)
    apply(t, c) {
      const m = DTC.state.time.m;
      if (c.become) become(t, c.become);
      if (c.marry) { t.married = true; t.marriedM = m; t.call = 'vợ chồng ' + t.name; }
      if (c.stage) t.stage = { id: c.stage, from: m + 1, until: c.months ? m + U.int(c.months[0], c.months[1]) : null };
      if (c.happy) t.happy = U.clamp(t.happy + c.happy, 0, 100);
      if (c.leave) { t.leavingAt = m + 1; t.sudden = true; t.breaking = false; }
      note(t, c.mark, !!c.become);
      DTC.emit('life:change', { tenant: t, change: c });
    },

    // Đầu tháng: hẹn tình huống từ tháng trước; người cũ quay lại xem phòng
    monthStart() {
      const s = DTC.state, m = s.time.m;
      for (const x of s.lifeNext) DTC.Situations.schedule(x.sit, x.who, x.other, U.int(2, 5) + U.rand(0.2, 0.6));
      s.lifeNext = [];
      if (!this.on) return;
      for (const b of s.book) {
        if (b.returnAt == null || b.returned || m < b.returnAt) continue;
        if (m > b.returnAt + 3) { b.returned = 'thoi'; continue; }      // đợi hoài không có phòng: thôi
        if (!DTC.Viewing.emptyRooms('one').length) continue;
        DTC.Viewing.addReturning(b);
        b.returned = true;
      }
    },

    // ----- Thao tác mới cho tình huống (situations.js gọi). Trả true nếu đã xử lý -----
    effect(e, who, ctx) {
      const s = DTC.state;
      if (e.merge != null && who && ctx.other) { this.merge(who, ctx.other, e.merge); return true; }
      if (e.helped && who && who.stage) { who.stage.helped = true; note(who, 'Chủ trọ giúp lúc khó'); return true; }
      if (e.rentCut && who && who.stage) { who.stage.rentCut = e.rentCut; who.rent = Math.max(500000, who.rent - e.rentCut); return true; }
      if (e.party) { s.partyM = s.time.m; return true; }
      if (e.contract && who) { if (DTC.Contracts.on && !DTC.Contracts.active(who)) DTC.Contracts.sign(who, e.contract); return true; }
      return false;
    },

    // Hai người yêu nhau dọn về ở chung phòng của a; phòng b trống
    merge(a, b, rentAdd) {
      const look = JSON.parse(JSON.stringify(a.look));
      look.top = 'doi'; look.gear = [];
      a.name = a.name + ' và ' + b.name;
      a.call = a.name;
      a.gender2 = b.gender;
      a.coupleM = DTC.state.time.m;
      a.prevType = a.type;                                    // chia tay thì trở về kiểu cũ (story.js splitCouple)
      a.type = 'cap-doi';
      a.look = look;
      a.traits = [...new Set(a.traits.concat(b.traits))].slice(0, 3);
      a.revealed = [...new Set((a.revealed || []).concat(b.revealed || []))].filter(x => a.traits.includes(x));
      a.happy = U.clamp(Math.max(a.happy, b.happy) + 5, 0, 100);
      a.rent += rentAdd || 0;
      a.stage = null;
      a.owedAmount += b.owedAmount; a.owedMonths = Math.max(a.owedMonths, b.owedMonths);   // nợ cũ của người dọn sang: gộp vào phòng chung
      b.owedAmount = 0; b.owedMonths = 0;
      note(a, b.call.charAt(0).toUpperCase() + b.call.slice(1) + ' dọn về ở chung', true);
      DTC.Tenants.remove(b.id, 'oChung', null);
      DTC.emit('life:merge', { tenant: a, other: b });
    },
  });
})();
