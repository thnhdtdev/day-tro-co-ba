// Luật riêng từng khu (Chương 4 Bước 4A, KICH-BAN-CHUONG-4.md mục "Bốn nơi"). Số liệu: data/props.js list[id].rules.
//   Đọc theo dãy đang tính (Props.cur: dãy mình đứng, hoặc dãy đang chạy ngầm trong Props.run), hẻm 47 / Trọ Xanh không có rules → ×1.
//   - Mùa (seasons, theo tháng lịch): người xem đông / thưa (viewMul: viewing.js trickle + batch, away.js cho thuê ngầm),
//     giá chịu cao hơn (priceMul: Viewing.maxPrice), mùa thi ở cạnh người ồn thì buồn (parts).
//   - Làng Đại Học: nhập học tháng 8–9 người xem ×3 giá +10% · mùa thi tháng 12, 6 · hè tháng 6–7 vắng.
//   - Khu Công Nghiệp: hay xin khất (askBonus: Rent.askChance), ngày 10 lương về thì người đang nợ trả đủ (payday) · Tết vắng, sau Tết đông.
//   - Phố Trung Tâm: sao lên xuống mạnh gấp 1,5 (swing: Reputation.recalc) · thiếu máy lạnh / nước nóng / wifi thì −2 (parts) ·
//     sửa đồ ×1,3 (fixMul: Upkeep.breakCost / repairPrice).
//   Đầu tháng mùa mới bắt đầu ở dãy mình có thì báo (area:season).
//   Bước 4B: 15 tình huống khu (data/situations.js, id dh- / kcn- / tt-, trường area = id dãy, cal = tháng lịch, must = hẹn chắc
//   ngày đó mỗi năm). Hệ quả { area: '…' } ở sitEffect; dấu vết từng dãy ở state.areas[id] (không đổi chỗ theo Props, khoá theo id):
//     quiet (tháng treo nội quy giờ yên lặng) · ktx (ký túc xá mở tới tháng) · gate / keys (tăng ca gõ cổng / làm chìa khoá) ·
//     veQue { m, p } (Tết về quê, tháng m ai không lên lại thì dọn) · pccc (đã lắp) · again { id: m } (hẹn lại) · park / parkGrief (tới tháng) · cutM (tháng xưởng cắt giảm) ·
//     done { id: m } (tình huống must đã hẹn tháng nào)
//   Trên người thuê: areaDue { until, mul } (giữ phòng nửa giá, giảm giá khi mất việc: Rent.due) · crowd (ở ghép 3 người: hao ×2, hàng xóm −1)
// Sự kiện: area:season { id, season } · area:payday { id, n, amount }
(function () {
  const U = DTC.util;
  const R = (id) => {
    const P = DTC.Props, x = P && P.ready ? P.info(id || P.cur) : null;
    return (x && x.rules) || {};
  };
  const mul = (list, k) => list.reduce((a, s) => a * (s[k] != null ? s[k] : 1), 1);
  const r50 = n => Math.round(n / 50000) * 50000;
  const r10k = n => Math.round(n / 10000) * 10000;
  // Dấu vết khu của dãy id (mặc định dãy đang tính)
  const A = id => {
    const s = DTC.state, k = id || (DTC.Props.ready ? DTC.Props.cur : null);
    if (!s || !k) return {};
    s.areas = s.areas || {};
    return (s.areas[k] = s.areas[k] || { again: {}, done: {} });
  };
  const M = () => DTC.state.time.m;
  const pickN = (list, n) => { const L = list.slice(), out = []; while (out.length < n && L.length) out.push(L.splice(U.int(0, L.length - 1), 1)[0]); return out; };
  // Cho một người kiểu type thuê phòng trống room giá price (người đi cùng phụ huynh / công ty), trả người thuê
  const admit = (room, type, price, deposit, contract) => {
    const v = DTC.Viewing.seed(room, type);
    DTC.state.viewing.list.push(v);
    return DTC.Viewing.accept(v, room, price, deposit, contract);
  };
  const leave = (t, why) => { if (t.leavingAt == null || t.leavingAt > M()) { t.leavingAt = M(); t.leaveReason = why; t.sudden = true; } };

  DTC.module('Areas', {
    newGame(s) { s.areas = {}; },
    afterLoad(s) { if (!s.areas) s.areas = {}; },
    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('day:start', () => this.day());
      DTC.on('month:end', () => this.monthEnd());
    },
    rules: R,
    mark: A,
    // Mùa đang có ở dãy id (mặc định dãy đang tính)
    seasons(id) {
      const L = R(id).seasons;
      if (!L || !DTC.state) return [];
      const mo = DTC.Clock.month;
      return L.filter(s => s.months.includes(mo));
    },
    viewMul(id) { return mul(this.seasons(id), 'viewers') * (A(id).ktx >= M() ? DTC.data.areaSits.ktxViewers : 1); },
    priceMul() { return mul(this.seasons(), 'price'); },
    get askBonus() { return R().ask || 0; },
    get fixMul() { return R().fixMul || 1; },
    // Sao: lệch khỏi pivot nhân swing (Phố Trung Tâm: review khó)
    swing(v) { const r = R(); return r.repSwing ? r.repPivot + (v - r.repPivot) * r.repSwing : v; },

    // Người ồn (mùa thi): theo kiểu người hoặc nét riêng
    noisy(t) {
      const n = R().noisy;
      return !!n && (n.types.includes(t.type) || t.traits.some(x => n.traits.includes(x)));
    },
    // Tiền phòng tháng này nhân (Rent.due): giữ phòng nửa giá mùa hè, giảm giá vì mất việc
    dueMul(t) { return t.areaDue && M() <= t.areaDue.until ? t.areaDue.mul : 1; },
    // Độ bền hao nhân (Upkeep.monthEnd): phòng ở ghép 3 người
    wearMul(t) { return t && t.crowd ? 2 : 1; },
    // Hài lòng mỗi tháng (happiness.js parts)
    parts(t) {
      const out = [], r = R(), a = A(), m = M();
      const thi = this.seasons().find(s => s.quiet);
      if (thi && !(a.quiet >= m - 1) && !this.noisy(t) && DTC.Tenants.list().some(o => o.id !== t.id && this.noisy(o) && DTC.Neighbors.adjacent(t.room, o.room)))
        out.push(DTC.Cafe && DTC.Cafe.studyHere(t)   // Cà phê sách (Bước 6D3): ra quán học thì bớt buồn một nửa
          ? { v: Math.round(thi.quiet * DTC.data.cafe.tenant.study.quiet), why: thi.name.toLowerCase() + ', hàng xóm ồn (ra quán cà phê sách học đỡ)' }
          : { v: thi.quiet, why: thi.name.toLowerCase() + ', hàng xóm ồn' });
      if (r.needs) {
        const miss = r.needs.filter(n => (n.shared ? DTC.Upkeep.sharedLevel(n.shared) : DTC.Upkeep.level(t.room, n.line)) < n.lv).map(n => n.why);
        if (miss.length) {
          const soft = DTC.Cantin && DTC.Cantin.breakfast(t);   // căn tin Phố TT (Bước 7E3): sáng xuống căn tin ăn thì đỡ than
          out.push({ v: -Math.round(r.needGrief * (soft ? DTC.data.cantin.tenant.breakfast.soft : 1)), why: 'phố sang mà thiếu ' + miss.join(', ') + (soft ? ' (sáng ăn ở căn tin sảnh nên đỡ than)' : '') });
        }
      }
      // Tình huống khu (Bước 4B)
      if (!t.crowd && DTC.Tenants.list().some(o => o.crowd && DTC.Neighbors.adjacent(t.room, o.room))) out.push({ v: -1, why: 'phòng bên ở ghép đông người' });
      if (a.gate && !a.keys && !DTC.Staff.has('baove') && t.type === 'cong-nhan') out.push({ v: -2, why: 'tăng ca về khuya gõ cổng hoài' });
      if (a.park >= m) out.push({ v: 2, why: 'chủ trọ bù tiền gửi xe' });
      else if (a.parkGrief >= m) out.push({ v: -2, why: 'tiền gửi xe tăng' });
      return out;
    },

    // Đầu tháng: mùa mới bắt đầu ở dãy nào mình có thì báo
    monthStart() {
      if (!DTC.Props.ready) return;
      const mo = DTC.Clock.month, prev = mo === 1 ? 12 : mo - 1;
      for (const id of DTC.Props.owned) {
        const L = R(id).seasons || [];
        for (const s of L) if (s.months.includes(mo) && !s.months.includes(prev)) DTC.emit('area:season', { id, season: s });
        // Sau Tết: ai về quê không lên lại thì dọn luôn (mất cọc)
        const vq = A(id).veQue;
        if (vq && vq.m === M()) {
          A(id).veQue = null;
          DTC.Props.run(id, () => {
            const gone = [];
            for (const t of DTC.Tenants.list()) if (t.veQue && U.chance(vq.p)) { t.breaking = true; gone.push(t.call); DTC.Tenants.remove(t.id, 'veQue', null); }
            for (const t of DTC.Tenants.list()) delete t.veQue;
            if (gone.length) DTC.emit('area:news', { id, text: gone.join(', '), kind: 'veQue', n: gone.length });
          });
        }
      }
    },
    // Cuối tháng: tiền bù gửi xe (Phố Trung Tâm)
    monthEnd() {
      if (!DTC.Props.ready) return;
      for (const id of DTC.Props.owned) if (A(id).park >= M())
        DTC.Economy.add(-DTC.data.areaSits.park, 'Bù tiền gửi xe cho người thuê (' + DTC.Props.short(id) + ')', 'tinhhuong');
    },
    // Ngày lương (Khu Công Nghiệp ngày 10): người đang nợ trả đủ
    day() {
      if (!DTC.Props.ready) return;
      const d = DTC.state.time.day;
      this.must(d);
      for (const id of DTC.Props.owned) {
        const pd = R(id).payday;
        if (!pd || pd.day !== d) continue;
        let n = 0, amount = 0;
        DTC.Props.run(id, () => {
          for (const t of DTC.Tenants.list()) {
            if (!(t.owedAmount > 0) || !U.chance(pd.chance)) continue;
            DTC.Economy.add(t.owedAmount, 'Tiền phòng khất ' + t.room + ' (lương về, ' + DTC.Props.short(id) + ')', 'phong');
            amount += t.owedAmount; n++;
            t.owedAmount = 0; t.owedMonths = 0;
            t.happy = U.clamp(t.happy + 2, 0, 100);
          }
        });
        if (n) DTC.emit('area:payday', { id, n, amount });
      }
    },
    // Tình huống khu hẹn chắc (must: { months, day }): tháng đó ngày đó, mỗi năm một lần; again[id] = tháng hẹn lại
    must(d) {
      const mo = DTC.Clock.month, m = M();
      for (const x of DTC.data.situations) {
        if (!x.must || !DTC.Props.has(x.area) || d !== x.must.day) continue;
        const a = A(x.area);
        if (a.done[x.id] === m || (x.must.unless && a[x.must.unless])) continue;
        if (!x.must.months.includes(mo) && a.again[x.id] !== m) continue;
        if (!DTC.Props.run(x.area, () => DTC.Tenants.list().length)) continue;
        a.done[x.id] = m;
        delete a.again[x.id];
        DTC.Props.run(x.area, () => DTC.Situations.schedule(x.id, null, null, d + 0.35));
      }
    },

    // ----- Hệ quả tình huống khu: { area: '…' } -----
    sitEffect(e, who, ctx) {
      if (!e.area) return false;
      const a = A(), m = M(), D = DTC.data.areaSits, T = DTC.Tenants.list();
      const empty = () => DTC.Viewing.emptyRooms('one');
      const happy = (t, v) => { t.happy = U.clamp(t.happy + v, 0, 100); };
      const fair = room => DTC.House.fairPrice(room);
      const label = room => (DTC.House.label ? DTC.House.label(room) : room);
      switch (e.area) {
        case 'nhapHoc': case 'nhapHocGia': {          // phụ huynh dẫn con: giảm 5% ký 12 tháng · giữ giá (một nửa chịu)
          const room = U.pick(empty());
          if (!room) { ctx.result = 'Phòng trống vừa có người lấy mất, phụ huynh dắt con đi chỗ khác.'; break; }
          const cut = e.area === 'nhapHoc';
          if (!cut && !U.chance(D.nhapHocTake)) break;
          const t = admit(room, 'sinh-vien', r50(fair(room) * (cut ? 1 - D.nhapHocCut : 1)), true, cut ? 12 : 0);
          if (!cut) ctx.result = 'Phụ huynh nghĩ một hồi rồi gật: “Thôi được, ở gần trường là quý.” ' + t.call + ' dọn vào ' + label(room) + '.';
          else ctx.result = ctx.result.replace('{phongMoi}', label(room)).replace('{nguoiMoi}', t.call);
          break;
        }
        case 'ghep': if (who) { who.rent = r50(who.rent * (1 + D.ghepRaise)); who.crowd = true; } break;
        case 'ghep2': if (who) who.rent = r50(who.rent * (1 + D.ghepRaise / 2)); break;
        case 'quiet':
          a.quiet = m;
          for (const t of T) happy(t, this.noisy(t) ? -3 : 2);
          break;
        case 'heGiu': for (const t of T) if (t.type === 'sinh-vien') t.areaDue = { until: m + 1, mul: 0.5 }; break;
        case 'heTra': for (const t of T) if (t.type === 'sinh-vien' && !(t.loyalUntil > m)) leave(t, 'nghiHe'); break;
        case 'ktx': a.ktx = m + 1; break;
        case 'ktxGiam':
          a.ktx = m + 1;
          if (DTC.Ads.on) for (const room of empty()) if (!DTC.Ads.promoOn(room)) DTC.Ads.togglePromo(room);
          break;
        case 'khat': case 'doi': {                    // 2–3 người xin khất tới ngày lương
          const L = pickN(T.filter(t => !(t.owedAmount > 0) && !(t.prepaidUntil >= m)), U.int(2, 3));
          for (const t of L) { if (e.area === 'khat') { t.deal = { m, kind: 'khat' }; happy(t, 3); } else happy(t, -5); }
          break;
        }
        case 'gate': a.gate = true; break;
        case 'keys': a.gate = true; a.keys = true; break;
        case 'veQue': case 'tienXe': {
          const n = T.length;
          if (e.area === 'tienXe' && n) DTC.Economy.add(-D.tienXe * n, ctx.title, 'tinhhuong');
          for (const t of T) { t.veQue = true; if (e.area === 'tienXe') happy(t, 4); }
          a.veQue = { m: m + 1, p: e.area === 'tienXe' ? D.veQueGift : D.veQue };
          break;
        }
        case 'catGiam': case 'catKhat': case 'catDi': {   // 3 người mất việc: người đó + tối đa 2 công nhân khác
          a.cutM = m;                                     // xưởng cắt giảm tháng này: ngày lương quán cơm hỏi chuyện sổ nợ (js/systems/quan.js q-so-no)
          const L = [who].concat(pickN(T.filter(t => t !== who && t.type === 'cong-nhan'), 2)).filter(Boolean);
          for (const t of L) {
            if (e.area === 'catGiam') { t.areaDue = { until: m + 1, mul: 1 - D.catCut }; happy(t, 6); }
            else if (e.area === 'catKhat') { t.deal = { m, kind: 'khat' }; happy(t, 3); }
            else leave(t, 'matViec');
          }
          if (e.area === 'catDi') for (const t of T) if (!L.includes(t)) happy(t, -2);
          break;
        }
        case 'pccc': a.pccc = true; break;
        case 'pcccPhat': a.again['tt-pccc'] = m + D.pcccAgain; break;
        case 'park': a.park = m + D.parkMonths - 1; break;
        case 'parkGrief': a.parkGrief = m + D.parkMonths - 1; break;
        case 'congTy': {                              // công ty thuê tối đa 3 phòng, trả trước 6 tháng, giá 95%
          const rooms = pickN(empty(), 3), names = [];
          let sum = 0;
          for (const room of rooms) {
            const price = r50(fair(room) * D.congTyPrice), t = admit(room, 'van-phong', price, false, 6);
            t.prepaidUntil = m + 5;
            sum += price * 6;
            names.push(label(room));
          }
          if (sum) DTC.Economy.add(sum, 'Công ty trả trước 6 tháng ' + names.join(', '), 'phong');
          ctx.result = ctx.result.replace('{soPhong}', names.length).replace('{tien}', U.moneyShort(sum));
          break;
        }
        case 'nganNgay': {                            // khách du lịch 7 đêm: gấp 1,5 giá ngày, hàng xóm phòng đó −2
          const room = U.pick(empty());
          if (!room) break;
          const sum = r10k(fair(room) / DTC.CONFIG.time.daysPerMonth * 7 * D.nganNgayMul);
          DTC.Economy.add(sum, 'Khách du lịch thuê 7 đêm ' + label(room), 'phong');
          for (const t of T) if (DTC.Neighbors.adjacent(room, t.room)) happy(t, -2);
          ctx.result = ctx.result.replace('{tien}', U.moneyShort(sum));
          break;
        }
      }
      return true;
    },

    // Một dòng cho Bản đồ / thẻ: các mùa đang có
    seasonText(id) { return this.seasons(id).map(s => s.name + ': ' + s.note).join(' · '); },
  });
})();
