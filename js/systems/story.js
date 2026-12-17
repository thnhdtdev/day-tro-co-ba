// Cốt truyện và mùa trong năm — những luật riêng không nằm gọn trong một hệ thống:
//   - Anh Tuấn: theo lựa chọn ở tình huống mở đầu (cho khất → tháng 10 trả đủ, thành người thuê tốt; trừ dần 500k/tháng; đuổi)
//   - Tiền phòng đặc biệt: trả trước (người bí ẩn), thỏa thuận trong tháng (khất / làm việc phụ thay tiền)
//   - Người bí ẩn: thuê 6 tháng trả trước, tháng thứ 4 lộ ra là nghệ sĩ trốn fan hoặc trốn nợ
//   - Cặp đôi chia tay, đăng ký tạm trú
//   - Mùa: nóng (than nóng nếu thiếu làm mát), Tết (người về quê, có người không quay lại), cuối năm học (sinh viên dọn đi)
//   - Hệ quả kéo dài nhiều tháng từ tình huống (hài lòng, thu thêm)
// Rent hỏi Story.rentOverride() trước khi gõ cửa; Happiness hỏi Story.parts(); Rent gọi Story.monthEnd().
(function () {
  const U = DTC.util;
  const M_TUAN_PAY = 2;           // tháng thứ 3 của ván (tháng 10): anh Tuấn trả đủ nợ nếu được cho khất

  DTC.module('Story', {
    init() {
      DTC.on('month:start', () => this.monthStart());
    },

    // ----- Tiền phòng đặc biệt. Trả kết quả gõ cửa, hoặc null để gõ bình thường -----
    rentOverride(t, amount, roomId) {
      const s = DTC.state, m = s.time.m, who = [t.id, t.type];
      const pay = (n, text, extra) => {
        if (n > 0) DTC.Economy.add(n, 'Tiền phòng ' + roomId, 'phong');
        return Object.assign({ status: 'tra', amount: n, text }, extra);
      };
      if (t.prepaidUntil != null && m <= t.prepaidUntil) return { status: 'traTruoc', amount: 0, text: 'Đã trả trước tới tháng ' + DTC.Clock.monthOf(t.prepaidUntil) + '.' };
      if (t.deal && t.deal.m === m) {
        if (t.deal.kind === 'work') return { status: 'mien', amount: 0, text: 'Tháng này trả bằng công sơn hành lang.' };
        t.owedAmount += amount; t.owedMonths += 1;
        return { status: 'khat', amount, text: 'Đã hẹn khất từ trước, ghi nợ.' };
      }
      if (t.id === 'tuan') {
        const plan = s.flags.tuan;
        if (plan === 'duoi') return { status: 'khongCo', amount, text: 'Sắp dọn đi rồi, em không còn đồng nào…' };
        if (plan === 'khat') {
          if (m === 0) { t.owedAmount += amount; t.owedMonths += 1; return { status: 'khat', amount, text: 'Như đã hứa, tháng này em khất.' }; }
          if (m < M_TUAN_PAY) return pay(amount, 'Tiền tháng này đây chủ trọ. Nợ cũ tháng 10 em trả đủ!');
          if (t.owedAmount > 0) {
            const all = amount + t.owedAmount;
            t.owedAmount = 0; t.owedMonths = 0;
            if (!t.traits.includes('dung-ngay')) t.traits.push('dung-ngay');
            if (!t.revealed.includes('dung-ngay')) t.revealed.push('dung-ngay');
            t.happy = U.clamp(t.happy + 15, 0, 100);
            s.flags.tuanPaid = true;
            DTC.emit('story:tuanPaid', { tenant: t, amount: all });
            return pay(all, 'Em trả đủ hết nợ nè! Cảm ơn chủ trọ đã tin em.', { repaid: all - amount });
          }
          return null;                                    // trả xong rồi: thành người trả tiền đúng ngày
        }
        if (plan === 'tradan' && t.owedAmount > 0) {
          const part = Math.min(500000, t.owedAmount);
          t.owedAmount -= part;
          t.owedMonths = Math.ceil(t.owedAmount / t.rent);
          return pay(amount + part, 'Tiền tháng + 500k trả nợ nè. Còn nợ ' + U.moneyShort(t.owedAmount) + '.', { repaid: part });
        }
      }
      return null;
    },

    // ----- Hài lòng thêm theo mùa và hệ quả kéo dài: [{ v, why }] -----
    parts(t) {
      const out = [], s = DTC.state, md = DTC.Clock.monthData;
      if (md.season === 'nong') {
        const lv = DTC.Upkeep.level(t.room, 'lam-mat');
        if (lv === 0) out.push({ v: -3, why: 'nóng quá' });
        else if (lv === 1) out.push({ v: -1, why: 'quạt không đủ mát' });
      }
      for (const o of s.sit.ongoing) {
        if (o.until < s.time.m) continue;
        const hit = o.to === 'all' || (o.to === 'others' && t.id !== o.who) || (o.to === 'who' && t.id === o.who);
        if (hit) out.push({ v: o.v, why: o.why });
      }
      return out;
    },

    // ----- Cuối tháng: thu thêm từ tình huống (góc kho...) -----
    monthEnd() {
      const s = DTC.state, out = [];
      for (const x of s.sit.income) {
        if (x.until < s.time.m) continue;
        if (x.who && !DTC.Tenants.get(x.who)) continue;          // người đó đi rồi thì thôi
        DTC.Economy.add(x.amount, x.label, 'khac');
        out.push(x);
      }
      s.sit.income = s.sit.income.filter(x => x.until > s.time.m);
      s.sit.ongoing = s.sit.ongoing.filter(x => x.until > s.time.m);
      return out;
    },

    // ----- Đầu tháng: Tết, cuối năm học, người bí ẩn lộ mặt -----
    monthStart() {
      const s = DTC.state, m = s.time.m, month = DTC.Clock.month, news = [];
      // Sau Tết (đầu tháng 2): người không vui có thể không quay lại
      if (month === 2) {
        for (const t of DTC.Tenants.list()) {
          if (t.happy >= 50 || t.loyalUntil >= m || !U.chance(0.45)) continue;
          news.push(t.call + ' về quê ăn Tết rồi không quay lại.');
          DTC.Tenants.remove(t.id, 'veQue', null);
        }
        s.flags.backAfterTet = DTC.Tenants.list().length;
      }
      // Tháng 6: sinh viên thi xong, một nửa báo cuối tháng dọn đi
      if (month === 6) {
        for (const t of DTC.Tenants.list()) {
          if (t.type !== 'sinh-vien' || t.leavingAt != null || t.loyalUntil >= m || !U.chance(0.5)) continue;
          t.leavingAt = m; t.leaveReason = 'thiXong';
          news.push(t.call + ' thi xong, cuối tháng này dọn về quê.');
        }
      }
      // Người bí ẩn lộ mặt
      for (const t of DTC.Tenants.list()) {
        if (t.mysteryAt !== m) continue;
        t.mysteryAt = null;
        if (U.chance(0.5)) {
          t.call = 'ca sĩ ' + U.pick(['Mây Hồng', 'Lâm Phong', 'Kiều Vy', 'Gió Đêm']);   // nghệ danh bịa, không dùng tên người thật
          t.happy = U.clamp(t.happy + 10, 0, 100);
          DTC.Reputation.shift(0.3);
          DTC.Reviews.post(t, 'tot', 'Trốn fan ở đây mấy tháng mà không ai làm phiền. Chủ trọ kín miệng, 10 điểm!');
          DTC.emit('story:mystery', { tenant: t, celeb: true });
        } else {
          DTC.Reputation.shift(-0.3);
          DTC.emit('story:mystery', { tenant: t, celeb: false });
          t.prepaidUntil = null;
          DTC.Tenants.remove(t.id, 'tronNo', null);
        }
      }
      if (news.length) DTC.emit('story:news', { m, news });
    },

    // ----- Cặp đôi chia tay: giữ người thứ k, người kia đi và để lại review -----
    splitCouple(t, k) {
      const names = t.name.split(' và ');
      if (names.length < 2) return;
      const keep = names[k], gone = names[1 - k];
      const g = k === 0 ? t.gender : t.gender2 || (t.gender === 'nam' ? 'nu' : 'nam');
      t.name = keep;
      t.call = (t.age < 24 ? 'em ' : g === 'nam' ? 'anh ' : 'chị ') + keep;
      t.gender = g;
      t.gender2 = null;
      t.married = false;
      if (t.prevType) { DTC.Life.become(t, t.prevType); t.prevType = null; }     // cặp ghép từ hai người độc thân: về kiểu cũ
      if (t.life) t.life.push({ m: DTC.state.time.m, text: 'Chia tay ' + gone, look: JSON.parse(JSON.stringify(t.look)) });
      t.happy = U.clamp(t.happy - 5, 0, 100);
      DTC.Reviews.post({ id: t.id + '-cu', call: gone, type: t.type, look: DTC.Looks.random(t.type, U.random, g === 'nam' ? 'nu' : 'nam'), happy: t.happy - 10 }, null);
    },

    // ----- Người bí ẩn: thuê phòng trống, trả trước 6 tháng -----
    mysteryTenant() {
      const s = DTC.state, room = DTC.Viewing.emptyRooms('one')[0];
      if (!room) return;
      const rent = DTC.House.fairPrice(room), m = s.time.m;
      const look = DTC.Looks.random('streamer', U.random, 'nam');
      Object.assign(look, { hairColor: '#2e2630', topColor: '#2b2b33', bottomColor: '#2b2b33', gear: ['kinh-lao'] });
      const t = DTC.Tenants.add({
        id: 'bi-an', name: 'Bí Ẩn', call: 'khách bí ẩn', gender: 'nam', type: 'streamer', age: 29, room, rent,
        traits: ['kho-tinh'], happy: 65, look, sinceDay: s.time.day, registered: false,
      });
      t.prepaidUntil = m + 5;
      t.mysteryAt = m + 4;
      DTC.Economy.add(rent * 6, 'Khách bí ẩn trả trước 6 tháng', 'phong');
    },

    // ----- Kiểm tra tạm trú: ai chưa đăng ký thì phạt 1 triệu -----
    registerCheck() {
      const missing = DTC.Tenants.list().filter(t => !t.registered);
      if (!missing.length) { DTC.Reputation.shift(0.05); DTC.Hood.shift(2, 'Phường khen giấy tờ đủ'); return 'Giấy tờ đủ hết. Công an phường khen dãy trọ đàng hoàng.'; }
      if (DTC.Hood.bayHelps) {                                   // V2: thân chú Bảy, chú nói giúp
        for (const t of missing) DTC.Tenants.register(t.id);
        return 'Còn ' + missing.map(t => t.call).join(', ') + ' chưa đăng ký. Chú Bảy tổ trưởng nói giúp, phường chỉ nhắc rồi khai báo luôn, không phạt.';
      }
      DTC.Economy.add(-1000000, 'Phạt chưa đăng ký tạm trú', 'tinhhuong');
      for (const t of missing) t.registered = true;
      DTC.Hood.shift(DTC.data.hood.fined, 'Bị phường phạt tạm trú');
      return 'Chưa đăng ký tạm trú cho ' + missing.map(t => t.call).join(', ') + ': phạt 1.000.000đ. (Phường đăng ký giùm luôn.)';
    },
  });
})();
