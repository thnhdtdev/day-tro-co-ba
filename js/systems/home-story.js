// Chuyện và hạng ở Nhà mình (KICH-BAN-NHA.md Bước 6, số liệu data/home-story.js). Mô-đun HomeStory.
//   state.home.story = { tiktokM, viewUntil, bongM, vetM, chuHaiM, sick: { id, cost }, lost (id chó sổng), mom (id mèo mẹ),
//                        vetBad (vẹt nói bậy, Cô Ba về sẽ la), talkDay, vipDay, titles: [] }
//   Đầu tháng tự hẹn: nha-trom, nha-tiktok, nha-xem-bong, nha-thu-y, nha-lac, nha-meo-de, nha-vet-noi, nha-chu-hai.
//   Người thuê nhắc nhà chủ trọ theo hạng ('story:talk', toast ở js/ui/home-story-ui.js).
//   Lên Siêu VIP lần đầu: hôm sau 'story:vip' (cắt cảnh Cô Ba về xem nhà), xong gọi vipDone(): Cô Ba ở chơi, danh hiệu.
//   Âm tiền: sellOffer / sellBest() bán món đắt nhất pct giá (nút Bán bớt đồ ở bảng cuối tháng).
//   Nối: Home.viewMul × viewMul (clip tiktok), Home.cobaVisit hỏi vetScold().
(function () {
  const U = DTC.util;
  const D = () => DTC.data.homeStory;
  const H = () => DTC.state && DTC.state.home;
  const S = () => H().story;
  const Hm = () => DTC.Home;

  DTC.module('HomeStory', {
    afterLoad(s) { this.fix(s.home); },
    newGame(s) { this.fix(s.home); },
    fix(h) { if (h && !h.story) h.story = { titles: [] }; if (h && !h.story.titles) h.story.titles = []; },

    init() {
      DTC.on('month:start', () => this.month());
      DTC.on('day:start', () => this.day());
      DTC.on('home:rank', ({ index }) => {
        const st = H() && S();
        if (st && index >= D().vip.rank && !st.titles.includes('vip') && st.vipDay == null) st.vipDay = Hm().today + 1;
      });
    },
    get ready() { return !!(H() && H().story); },
    get titles() { return this.ready ? S().titles.map(t => t === 'vip' ? D().vip.title : t) : []; },
    // Clip tiktok: người xem phòng nhiều hơn
    get viewMul() { return this.ready && S().viewUntil != null && DTC.state.time.m <= S().viewUntil ? D().tiktok.view : 1; },

    month() {
      if (!this.ready || !H().met) return;
      const h = H(), st = S(), m = DTC.state.time.m, Sit = DTC.Situations, P = DTC.Pets;
      const at = (a, b) => U.int(a, b) + U.rand(0.2, 0.6);
      const sched = (id, t) => { if (!Sit.waiting(id)) { Sit.schedule(id, null, null, t); return true; } return false; };
      const rank = Hm().rankIndex;
      // Trộm: từ nhà cấp 1, rạng sáng
      if (h.tier >= D().trom.from && !Hm().rebuilding && U.chance(D().trom.chance)) sched('nha-trom', U.int(3, 25) + 0.03);
      // Tiktoker: từ hạng Khá giả, mỗi năm tối đa một lần
      const T = D().tiktok;
      if (rank >= T.rank && m - (st.tiktokM ?? -99) >= T.every && U.chance(Hm().level('st-boi') ? T.pool : T.chance) && sched('nha-tiktok', at(5, 22))) st.tiktokM = m;
      // Chung kết bóng đá: tháng 12, có TV cấp 2+
      if (DTC.Clock.month === D().bong.month && Hm().level('pk-tv') >= D().bong.tv && st.bongM !== m && sched('nha-xem-bong', at(12, 20))) st.bongM = m;
      // Thú cưng biếng ăn (không tính cá); để theo dõi mà chưa khỏi thì tháng sau hỏi lại
      const live = P.list.filter(p => P.typeOf(p) !== 'ca');
      if (st.sick && !P.get(st.sick.id)) st.sick = null;
      if (st.sick) sched('nha-thu-y', at(3, 10));
      else for (const p of live) {
        if (!U.chance(D().thuY.chance)) continue;
        const k = P.kind(p), Y = D().thuY;
        st.sick = { id: p.id, cost: Math.round(U.clamp((k.price || 0) * Y.pct, Y.min, Y.max) / 100000) * 100000 };
        sched('nha-thu-y', at(4, 24));
        break;
      }
      // Chó sổng: cổng chưa tốt
      if (Hm().level('mt-cong') < D().lac.gate) for (const p of P.dogs) {
        if (!U.chance(D().lac.chance)) continue;
        if (sched('nha-lac', at(4, 24))) st.lost = p.id;
        break;
      }
      // Mèo đẻ: mèo cái chưa triệt sản, mỗi con một lần
      for (const p of P.cats) {
        if (!p.female || p.fixed || p.litter || p.baby || m - p.since < D().meoDe.months || !U.chance(D().meoDe.chance)) continue;
        if (sched('nha-meo-de', at(4, 24))) { st.mom = p.id; p.litter = true; }
        break;
      }
      // Vẹt / sáo nói học câu trên TV, loa
      const V = D().vet, talker = P.birds.find(p => P.kind(p).skills.some(k => k.fx === 'talk'));
      if (talker && (Hm().level('pk-tv') >= 1 || Hm().level('pk-loa') >= 1) && m - (st.vetM ?? -99) >= V.cooldown && U.chance(V.chance) && sched('nha-vet-noi', at(4, 24))) st.vetM = m;
      // Chú Hai Trọ Xanh ganh
      const C = D().chuHai;
      if (DTC.Rival.open && !DTC.Rival.om && rank >= C.rank && m - (st.chuHaiM ?? -99) >= C.cooldown && U.chance(C.chance) && sched('nha-chu-hai', at(5, 24))) st.chuHaiM = m;
      // Người thuê nhắc nhà mình
      st.talkDay = rank >= 2 && U.chance(D().talk.chance) ? U.int(3, 26) : null;
    },
    day() {
      if (!this.ready) return;
      const st = S();
      if (st.talkDay === DTC.state.time.day) {
        st.talkDay = null;
        const list = DTC.Tenants.list().filter(t => t.leavingAt == null), t = U.pick(list), i = Math.min(5, Hm().rankIndex);
        if (t && D().talkLines[i]) {
          const trend = DTC.data.linesTrend.filter(l => l.kind === 'nhaHang' + i);
          const text = trend.length && U.chance(DTC.CONFIG.lines.trendShare) ? U.pick(trend).text : U.pick(D().talkLines[i]);
          DTC.emit('story:talk', { tenant: t, text });
        }
      }
      if (st.vipDay != null && Hm().today >= st.vipDay && !st.titles.includes('vip')) { st.vipDay = null; DTC.emit('story:vip', {}); }
    },
    // Cắt cảnh xong: Cô Ba ở chơi vài ngày, danh hiệu
    vipDone() {
      const h = H(), st = S();
      if (st.titles.includes('vip')) return;
      st.titles.push('vip');
      h.coba = { from: Hm().today, to: Hm().today + D().vip.days, m: DTC.state.time.m };
      h.cobaM = DTC.state.time.m;
      DTC.emit('story:title', { id: 'vip', name: D().vip.title });
    },
    // Cô Ba về chơi mà vẹt đang nói bậy: một câu la, rồi thôi
    vetScold() {
      if (!this.ready || !S().vetBad) return '';
      S().vetBad = false;
      const b = DTC.Pets.birds.find(p => DTC.Pets.kind(p).skills.some(k => k.fx === 'talk'));
      return b ? b.name + ' chào cô bằng câu “Một hai ba dô!”. Cô Ba la: “Trời đất, con dạy nó cái gì vậy?”' : '';
    },

    // ----- Bán bớt đồ khi âm tiền -----
    get sellOffer() {
      if (!this.ready || DTC.state.money >= 0) return null;
      let best = null;
      for (const x of DTC.data.home.slots) {
        const L = Hm().level(x.id), it = L > 0 && x.lv[L];
        if (it && it.price && (!best || it.price > best.price)) best = { id: x.id, L, name: it.name, price: it.price };
      }
      if (!best) return null;
      best.back = Math.round(best.price * D().sell.pct / 1000) * 1000;
      return best;
    },
    sellBest() {
      const o = this.sellOffer;
      if (!o) return null;
      const x = Hm().slot(o.id);
      DTC.Economy.add(o.back, 'Bán bớt đồ: ' + o.name.toLowerCase(), 'nha.do');
      delete H().lv[o.id];
      DTC.emit('home:buy', { id: o.id, lv: 0, from: o.L, slot: x, item: x.lv[0], sang: -x.w * o.L });
      return o;
    },

    // ----- Tình huống: { story: … } -----
    sitEffect(e, who, ctx) {
      if (!e.story) return false;
      const st = S(), P = DTC.Pets, m = DTC.state.time.m;
      switch (e.story) {
        case 'trom': {
          const T = D().trom, xom = Hm().xom, needOk = !e.xomNeed || xom >= e.xomNeed, lines = [];
          const dog = P.dogs.some(p => P.fx(p, 'guard'));
          const guard = DTC.Helpers.guard;                                   // Bước 7C: chú Hùng bảo vệ bắt được hết
          if (guard) lines.push('Chú Hùng bảo vệ rọi đèn pin, hô một tiếng rồi lao tới.');
          const chance = guard ? 1 : (T.catch[Hm().level('mt-an')] || 0) + (dog ? T.dog : 0) + (needOk ? e.bonus : 0.05)
            + (xom >= T.xom ? T.xomBonus : 0) + (Hm().level('tm-nha') >= T.smart ? T.smartBonus : 0);
          if (e.xomNeed && !needOk) lines.push('Nhắn hoài anh Lộc không trả lời, chắc ngủ say.');
          if (dog) lines.push('Chó nhà mình sủa ầm lên.');
          if (U.chance(chance)) {
            Hm().addXom(3);
            DTC.emit('story:caught', {});                                   // thành tựu (achieve.js)
            lines.push(guard ? 'Tên trộm chưa kịp leo qua rào đã bị chú Hùng khoá tay, giao công an phường.' : Hm().level('mt-an') >= 2 ? 'Camera quay rõ mặt, cả xóm ùa ra vây. Tên trộm bị bắt tại trận, công an phường tới dẫn đi.' : 'Cả xóm thức dậy chạy ra, tên trộm bỏ chạy không kịp, bị anh Lộc giữ lại giao công an.');
            lines.push('(Thân xóm +3)');
          } else {
            const money = Math.max(0, DTC.state.money), loss = Math.min(T.max, Math.round(money * T.pct / 1000) * 1000);
            const keep = Math.round(loss * (T.keep[Hm().level('lv-ket')] || 0) / 1000) * 1000, lost = loss - keep;
            if (lost > 0) DTC.Economy.add(-lost, 'Nhà mình: bị trộm', 'nha.vui');
            lines.push('Tên trộm phóng qua rào mất dạng.');
            lines.push(loss <= 0 ? 'May mà trong nhà không có tiền mặt, nó lục hoài không được gì.'
              : keep >= loss ? 'Nó cạy két không được, tiền còn nguyên. Hú hồn!'
              : 'Mất ' + U.moneyShort(lost) + ' tiền mặt' + (keep ? ', két sắt giữ lại được ' + U.moneyShort(keep) : '') + '. Lần sau sắm camera, két sắt cho chắc.');
          }
          ctx.result = lines.join(' ');
          break;
        }
        case 'tiktok': st.viewUntil = m + D().tiktok.months - 1; break;
        case 'bong': DTC.Economy.add(-D().bong.cost, 'Nhà mình: mồi xem bóng', 'nha.vui'); break;
        case 'bongXom': DTC.Economy.add(-D().bong.xomCost, 'Nhà mình: mồi xem bóng', 'nha.vui'); break;
        case 'thuY': case 'thuYWait': {
          const sk = st.sick, p = sk && P.get(sk.id);
          if (!p) { st.sick = null; ctx.result = 'Ủa, khỏe lại rồi. Chắc nó làm nũng thôi.'; break; }
          if (e.story === 'thuY') {
            DTC.Economy.add(-sk.cost, 'Nhà mình: thú y cho ' + p.name, 'nha.thu');
            P.addBond(p, 5);
            st.sick = null;
            ctx.result = 'Bác sĩ khám, chích một mũi, dặn ăn cháo. Hai bữa sau ' + p.name + ' ăn lại ngon lành, quấn chủ hơn. (Thân +5)';
          } else {
            P.addBond(p, -10);
            if (U.chance(0.5)) { st.sick = null; ctx.result = 'Vài bữa sau ' + p.name + ' tự ăn lại được. Mà thấy nó giận chủ sao đó. (Thân −10)'; }
            else ctx.result = p.name + ' vẫn biếng ăn, ốm nhom. Bà Chín lắc đầu. Tháng sau mà còn vậy thì phải đi thú y thôi. (Thân −10)';
          }
          break;
        }
        case 'lacTim': case 'lacZalo': {
          const p = P.get(st.lost);
          if (p) P.addBond(p, e.story === 'lacTim' ? 5 : -5);
          st.lost = null;
          break;
        }
        case 'meoTenant': {
          const all = DTC.Tenants.list(), fans = all.filter(t => t.traits.includes('nuoi-meo')), sneeze = all.filter(t => t.traits.includes('di-ung-meo'));
          if (fans.length) for (const t of fans) t.happy = U.clamp(t.happy + 10, 0, 100);
          else for (const t of all) if (!sneeze.includes(t)) t.happy = U.clamp(t.happy + 3, 0, 100);
          for (const t of sneeze) t.happy = U.clamp(t.happy - 5, 0, 100);
          ctx.result = !all.length ? 'Dãy trọ chưa có ai ở, bà Chín đem cho mấy nhà trong xóm.'
            : (fans.length ? fans.map(t => t.call).join(', ') + ' mừng rơn ôm mèo con về phòng. (Vui +10)' : 'Mỗi người thuê ôm một bé về phòng nuôi chung. (Vui +3)')
              + (sneeze.length ? ' Mà ' + sneeze.map(t => t.call).join(', ') + ' hắt xì cả tuần. (Vui −5)' : '');
          break;
        }
        case 'meoKeep': {
          const mom = P.get(st.mom), n = D().meoDe.n;
          let k = 0;
          while (mom && k < n && P.freeFor('meo')) { P.add(mom.kind); k++; }
          ctx.result = !k ? 'Nhà hết chỗ nuôi thêm rồi, bà Chín nhận nuôi giùm hết. Lâu lâu đem qua chơi.'
            : k < n ? 'Giữ lại được ' + k + ' bé, còn lại bà Chín nhận nuôi giùm. Nhà đông vui hẳn.' : 'Giữ hết ' + k + ' bé! Nhà giờ toàn mèo, đi đâu cũng nghe meo meo.';
          break;
        }
        case 'meoRescue': break;
        case 'vetTeach': st.vetBad = false; ctx.result = 'Ngồi dạy cả tuần. Giờ ' + this.text('vet') + ' hét “' + U.pick(D().vetTeach) + '” mỗi khi có người ngang cổng.'; break;
        case 'vetKeep': st.vetBad = true; break;
      }
      return true;
    },
    // Chữ trong tình huống: {chuyen:…}
    text(f) {
      const st = this.ready ? S() : {}, P = DTC.Pets, name = id => { const p = id && P.get(id); return p ? p.name : 'Bé'; };
      if (f === 'camera') return Hm().level('mt-an') >= 2 ? 'Điện thoại rung: camera báo có người lạ trong sân.' : '';
      if (f === 'bong') return U.moneyShort(D().bong.cost);
      if (f === 'bongXom') return U.moneyShort(D().bong.xomCost);
      if (f === 'benh') return name(st.sick && st.sick.id);
      if (f === 'thuY') return U.moneyShort(st.sick ? st.sick.cost : D().thuY.min);
      if (f === 'lac') return name(st.lost);
      if (f === 'meMeo') return name(st.mom);
      if (f === 'soCon') return String(D().meoDe.n);
      if (f === 'vet') { const b = P.birds.find(p => P.kind(p).skills.some(k => k.fx === 'talk')); return b ? b.name : 'vẹt'; }
      if (f === 'xeChu') return DTC.Garage.hasCar ? 'đi ô tô' : DTC.Garage.fancy ? 'chạy xe xịn' : 'sắm đồ quá trời';
      return '';
    },
  });
})();
