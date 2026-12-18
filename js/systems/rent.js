// Cuối tháng: gõ cửa thu tiền → hài lòng, đánh giá, dọn đi → trả ngân hàng → tổng kết → sang tháng mới.
// state.monthEnd = null khi đang trong tháng; hết tháng thì:
//   { m, stage: 'rent' | 'summary', results: { P1: { status, amount, text } }, debtPaid, report }
//   status:  tra       trả đủ (kèm trả luôn tiền khất cũ nếu có: repaid)
//            xinKhat   đang xin khất — chờ chủ trọ chọn: khat / doi / coc
//            neMat     không mở cửa (hài lòng rất thấp) — chờ chủ trọ chọn: khat / coc
//            khat      cho khất · doi đòi được · khongCo đòi mà hết tiền thật · coc trừ vào tiền cọc
//            traTruoc  đã trả trước · mien miễn tháng này (làm việc phụ thay tiền) — xem js/systems/story.js
//   report: kết quả js/systems/happiness.js (ai vui ai buồn, ai báo đi, ai đã đi, sao)
//   upkeep: kết quả js/systems/upkeep.js (độ bền hao, tiền wifi, tiền máy giặt)
//   V2: mỗi kết quả có bill (điện nước, js/systems/utility.js): amount gồm tiền phòng + bill.amount; utility: chủ trọ trả công ty
// Lưu trong state nên tắt game giữa chừng mở lại vẫn tiếp tục đúng chỗ, không thu hai lần.
(function () {
  const U = DTC.util;
  const PENDING = { xinKhat: 1, neMat: 1 };

  // Tỉ lệ xin khất: theo kiểu người + nét riêng, buồn thì dễ khất hơn
  function askChance(t) {
    const traits = DTC.Tenants.traitsOf(t, true);
    if (traits.some(x => x.neverAsk)) return 0;
    if (t.id === 'tuan' && t.owedAmount > 0) return 1;       // anh Tuấn: chuyện riêng, giải quyết ở Bước 6
    let p = (DTC.Tenants.typeOf(t).askChance || 0.05) + DTC.Life.askBonus(t);
    for (const x of traits) p += x.askChance || 0;
    p += DTC.Areas.askBonus;                                // Chương 4: Khu Công Nghiệp hay khất (lương về ngày 10)
    if (t.happy < 40) p += 0.15;
    return Math.min(0.9, p);
  }

  DTC.module('Rent', {
    askChance,
    newGame(s) { s.monthEnd = null; },

    init() {
      DTC.on('month:end', () => this.begin());
    },

    begin() {
      const s = DTC.state;
      if (!s.monthEnd || s.monthEnd.m !== s.time.m) s.monthEnd = { m: s.time.m, stage: 'rent', results: {}, debtPaid: 0, report: null };
      DTC.Game.hold('month');
      DTC.emit('monthEnd:open', s.monthEnd);
    },

    // Phòng có người ở, theo thứ tự cổng → trong
    rooms() { return DTC.state.rooms.filter(r => r.tenant).map(r => r.id); },

    // Tiền phòng tháng này: dọn vào giữa tháng thì tính theo số ngày ở
    due(t) {
      const s = DTC.state, days = DTC.CONFIG.time.daysPerMonth;
      const stayed = t.since === s.time.m && t.sinceDay ? days - t.sinceDay + 1 : days;
      return Math.round(t.rent * stayed / days * DTC.Ads.dueMul(t) * DTC.Areas.dueMul(t) / 10000) * 10000;   // Chương 3: giảm giá tháng đầu trả 70% · Chương 4: giữ phòng nửa giá, giảm vì mất việc
    },

    // Ghi tiền thu được: phần điện nước vào nhóm 'diennuoc', còn lại là tiền phòng
    collect(roomId, total, bill) {
      const b = bill ? Math.min(bill.amount, total) : 0;
      if (total - b) DTC.Economy.add(total - b, 'Tiền phòng ' + roomId, 'phong');
      if (b) DTC.Economy.add(b, 'Điện nước ' + roomId, 'diennuoc');
    },

    knock(roomId) {
      const me = DTC.state.monthEnd, t = DTC.Tenants.inRoom(roomId);
      if (!me || me.results[roomId] || !t) return null;
      const rent = this.due(t), who = [t.id, t.type];
      const bill = DTC.Utility.on ? DTC.Utility.bill(t, U.random) : null;   // V2: điện nước theo đồng hồ
      const amount = rent + (bill ? bill.amount : 0);
      let r = DTC.Story.rentOverride(t, rent, roomId) || DTC.Specials.rentOverride(t);   // trả trước, thỏa thuận, anh Tuấn, anh Khoa trả bằng tranh
      if (r) { if (bill) r.bill = Object.assign({}, bill, { amount: 0 }); }   // chủ trọ bao điện nước tháng đó
      else if ((r = DTC.Life.rentOverride(t, amount))) { if (bill) r.bill = Object.assign({}, bill, { amount: 0 }); }   // thất nghiệp, đã hứa cho khất (ghi nợ cả điện nước)
      else if (t.happy < 25 && U.chance(0.5)) r = { status: 'neMat', amount, bill, text: '(Gõ hoài không ai mở cửa…)' };
      else if (U.chance(askChance(t))) r = { status: 'xinKhat', amount, bill, text: DTC.Lines.pick(who, 'xinKhat') };
      else {
        const repaid = t.owedAmount;                          // trả luôn tiền khất cũ
        this.collect(roomId, amount + repaid, bill);
        t.owedAmount = 0; t.owedMonths = 0;
        r = { status: 'tra', amount: amount + repaid, repaid, bill, text: DTC.Lines.pick(who, repaid ? 'traNo' : 'traTien') };
      }
      me.results[roomId] = r;
      DTC.emit('rent:knock', { room: roomId, result: r });
      return r;
    },

    // Chủ trọ chọn cách xử người xin khất / né mặt:
    //   khat  cho khất (nợ thêm, vui hơn) · doi đòi bằng được (có thể hết tiền thật) · coc trừ vào tiền cọc
    resolve(roomId, choice) {
      const me = DTC.state.monthEnd, r = me && me.results[roomId], t = DTC.Tenants.inRoom(roomId);
      if (!r || !PENDING[r.status] || !t) return;
      const who = [t.id, t.type], bump = n => { t.happy = U.clamp(t.happy + n, 0, 100); };
      const owe = () => { t.owedAmount += r.amount; t.owedMonths += 1; };
      if (choice === 'khat') {
        const dodged = r.status === 'neMat';
        owe(); bump(dodged ? 0 : 5);
        r.status = 'khat';
        r.text = dodged ? 'Ghi sổ nợ, tháng sau tính.' : 'Cảm ơn chủ trọ nhiều nha!';
      } else if (choice === 'coc') {
        const take = Math.min(t.deposit, r.amount), short = r.amount - take;
        t.deposit -= take;
        if (short > 0) { t.owedAmount += short; t.owedMonths += 1; }
        bump(-4);
        r.status = 'coc'; r.amount = take;
        r.text = 'Trừ ' + U.moneyShort(take) + ' vào tiền cọc' + (short > 0 ? ', còn nợ ' + U.moneyShort(short) : '') + '.';
      } else {
        const pays = DTC.Tenants.traitsOf(t, true).some(x => x.payOnPress) || U.chance(t.id === 'tuan' ? 0.5 : 0.6);
        if (pays) {
          this.collect(roomId, r.amount, r.bill);
          bump(-10);
          r.status = 'doi';
          r.text = DTC.Lines.pick(who, 'traTien') || 'Dạ… đây.';
        } else {
          owe(); bump(-12);
          r.status = 'khongCo';
          r.text = DTC.Lines.pick(who, 'khongCo');
        }
      }
      DTC.emit('rent:knock', { room: roomId, result: r });
    },

    get rentDone() {
      const me = DTC.state.monthEnd;
      return !!me && this.rooms().every(id => me.results[id] && !PENDING[me.results[id].status]);
    },

    // Xong thu tiền: tính hài lòng / đánh giá / dọn đi, trả ngân hàng khoản bắt buộc, sang tổng kết
    toSummary() {
      const me = DTC.state.monthEnd;
      if (!me || me.stage !== 'rent') return;
      me.report = DTC.Happiness.monthEnd();
      me.life = DTC.Life.monthEnd();                     // V2: ai sang giai đoạn mới (ra trường, cưới, có con…)
      me.tasks = DTC.Tasks.monthEnd(me);                 // V2: nhiệm vụ chương (điều kiện liền tháng, việc trong tháng)
      me.upkeep = DTC.Upkeep.monthEnd();                 // hao độ bền tháng này (ảnh hưởng tháng sau), wifi, máy giặt
      me.extra = DTC.Story.monthEnd();                   // thu thêm từ tình huống (góc kho...)
      me.utility = DTC.Utility.monthEnd(me);             // V2: trả công ty điện nước
      me.away = DTC.Away.month();                        // Chương 4: dãy vắng chủ, quản lý thu gọn (js/systems/away.js)
      me.debtPaid = DTC.Economy.payDebt(DTC.Chapters.debtPerMonth);
      me.quest = DTC.Quests.check(true);                 // nhiệm vụ Cô Ba chấm cuối tháng
      me.stage = 'summary';
      DTC.emit('monthEnd:open', me);
    },

    payExtra(amount) {
      const s = DTC.state;
      if (!s.monthEnd || amount > s.money) return 0;
      const paid = DTC.Economy.payDebt(amount);
      s.monthEnd.debtPaid += paid;
      return paid;
    },

    // Thu chi tháng này theo nhóm (từ sổ thu chi)
    totals() {
      const t = { phong: 0, diennuoc: 0, matbang: 0, chothue: 0, tiem: 0, hui: 0, coc: 0, sua: 0, nangcap: 0, nguoiLam: 0, quangCao: 0, tinhhuong: 0, nha: 0, no: 0, khac: 0 };
      for (const e of DTC.state.ledger) t[e.cat in t ? e.cat : 'khac'] += e.amount;
      return t;
    },

    // Sang tháng mới. Âm tiền 2 tháng liền: thua.
    finish() {
      const s = DTC.state, C = DTC.CONFIG.money;
      // Lần đầu âm tiền: Cô Ba gửi tiền cứu (cả ván một lần)
      if (s.money < 0 && !s.flags.cobaLoan && s.debt > 0) {
        s.flags.cobaLoan = true;
        DTC.Economy.add(C.cobaLoan, 'Cô Ba gửi tiền cứu', 'khac');
        DTC.emit('story:loan', { amount: C.cobaLoan });
      }
      s.negMonths = s.money < 0 && s.debt > 0 ? s.negMonths + 1 : 0;      // trả hết nợ rồi thì ngân hàng không siết nữa
      s.monthEnd = null;
      DTC.Game.release('month');
      if (s.negMonths >= C.loseNegativeMonths) { DTC.emit('game:lose', { reason: 'am-tien' }); return; }
      if (DTC.Endings.check()) return;                   // hết 12 tháng còn nợ: siết nhà
      DTC.Clock.nextMonth();
      DTC.Save.save();
    },
  });
})();
