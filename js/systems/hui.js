// Chơi hụi với cô Tư (có từ Chương 1). Dữ liệu: data/hui.js. Tình huống 'hui-…' trong data/situations.js. Bảng: Nâng cấp → Kiếm thêm.
//   - Cô Tư rủ (tình huống 'hui-moi'): chọn góp 500k / 1tr / 2tr mỗi tháng, hoặc thôi.
//   - Mỗi cuối tháng tự góp (sổ nhóm 'hui'). Bấm "Hốt hụi" lúc nào cũng được (mỗi dây một lần): nhận ngay một cục, hốt càng trễ càng nhiều.
//   - Dây chênh vênh: có tin đồn ('hui-tin-don': hốt ngay / ở lại / mua bánh hỏi kỹ), rồi có thể bể ('hui-be').
//   - Hết dây: chưa hốt thì tự hốt tháng cuối. Vài tháng sau cô Tư rủ dây mới.
// state.hui = { next (tháng cô Tư rủ), asked (tháng đã hẹn lời rủ, chờ trả lời), invited, line: { size, startM, paid (số tháng đã góp), took (tháng hốt thứ mấy | null), got, risk, rumorAt, rumored, paidM } | null,
//               busts, log: [{ m, text }] }
// Sự kiện: hui:join { line } · hui:pay { line } · hui:take { line, amount, auto } · hui:bust { line, lost } · hui:end { line }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.hui;
  const S = () => DTC.state.hui;

  DTC.module('Hui', {
    newGame(s) { s.hui = { next: D().firstM, invited: false, line: null, busts: 0, log: [] }; },
    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('month:end', () => this.monthEnd());
    },

    get line() { const h = DTC.state && DTC.state.hui; return h ? h.line : null; },
    pot(line = this.line) { return line.size * D().parts; },
    // Hệ số nhận nếu hốt ở tháng thứ k (1..parts)
    mul(k) { const [a, b] = D().mul, n = D().parts; return a + (b - a) * (U.clamp(k, 1, n) - 1) / (n - 1); },
    // Hốt bây giờ là tháng thứ mấy của dây (tháng đang chạy = số tháng đã góp + 1)
    get k() { const l = this.line; return l ? Math.min(D().parts, l.paid + 1) : 0; },
    takeNow(line = this.line) { return Math.round(this.pot(line) * this.mul(Math.min(D().parts, line.paid + 1)) / 10000) * 10000; },
    takeLast(line = this.line) { return Math.round(this.pot(line) * this.mul(D().parts) / 10000) * 10000; },
    // Chữ trong tình huống: {hui:hot} nhận nếu hốt bây giờ · {hui:cuoi} hốt cuối · {hui:gop} góp mỗi tháng · {hui:da} đã góp · {hui:mat} mất nếu bể · {hui:tin} tin đồn
    text(f) {
      const l = this.line, h = S();
      switch (f) {
        case 'hot': return l ? U.moneyShort(this.takeNow(l)) : '';
        case 'cuoi': return l ? U.moneyShort(this.takeLast(l)) : '';
        case 'gop': return l ? U.moneyShort(l.size) : '';
        case 'da': return l ? U.moneyShort(l.size * l.paid) : h.lastLost ? U.moneyShort(h.lastLost) : '';
        case 'mat': return U.moneyShort(h.lastLost || 0);
        case 'tin': return h.rumorText || D().rumors[0];
        case 'p1': return U.moneyShort(this.payoutFor(D().sizes[0], 1)) + '–' + U.moneyShort(this.payoutFor(D().sizes[0], D().parts));
      }
      return '';
    },
    payoutFor(size, k) { return Math.round(size * D().parts * this.mul(k) / 10000) * 10000; },

    // ----- Đầu tháng: rủ, tin đồn, bể -----
    monthStart() {
      const s = DTC.state, h = S(), m = s.time.m, d = D();
      if (!h) return;
      const l = h.line;
      if (l) {
        const nth = l.paid + 1;                                         // tháng thứ mấy của dây đang bắt đầu
        if (l.risk && l.rumored && U.chance(d.bust)) { this.bust(); return; }
        if (!l.rumored && nth >= l.rumorAt && (l.risk || l.falseRumor)) {
          l.rumored = true;
          h.rumorText = U.pick(d.rumors);
          DTC.Situations.schedule('hui-tin-don', null, null, U.int(6, 14) + U.rand(0.2, 0.6));
        }
      } else {
        // Đang chờ trả lời lời rủ từ tháng trước mà lời rủ không còn ở đâu (mất hộp): rủ lại tháng này
        if (h.next > m + 50 && !(h.asked >= m) && !DTC.Situations.waiting('hui-moi')) h.next = m;
        if (m >= h.next) {
          DTC.Situations.schedule('hui-moi', null, null, U.int(d.inviteDay[0], d.inviteDay[1]) + U.rand(0.2, 0.6));
          h.next = m + 99;                                              // đợi trả lời (từ chối thì decline() hẹn lại)
          h.asked = m;
        }
      }
    },
    // ----- Cuối tháng: góp; tháng cuối thì hết dây -----
    monthEnd() {
      const s = DTC.state, h = S(), l = h && h.line;
      if (!l || l.paidM === s.time.m || l.startM > s.time.m) return;
      l.paidM = s.time.m;
      l.paid++;
      DTC.Economy.add(-l.size, 'Góp hụi cô Tư (' + l.paid + '/' + D().parts + ')', 'hui');
      DTC.emit('hui:pay', { line: l });
      if (l.paid >= D().parts) {
        if (l.took == null) this.take(true);
        this.log('Hết dây hụi ' + U.moneyShort(l.size) + ': góp ' + U.moneyShort(l.size * D().parts) + ', hốt ' + U.moneyShort(l.got));
        h.line = null;
        h.next = s.time.m + U.int(D().againAfter[0], D().againAfter[1]);
        DTC.emit('hui:end', { line: l });
      }
    },

    // ----- Việc của chủ trọ -----
    join(size) {
      const s = DTC.state, h = S(), d = D();
      const shaky = U.chance(h.busts ? d.shakyAfterBust : d.shaky);
      h.line = { size, startM: s.time.m, paid: 0, took: null, got: 0, risk: shaky, rumorAt: U.int(d.rumorAt[0], d.rumorAt[1]),
        falseRumor: !shaky && U.chance(d.falseRumor), rumored: false, paidM: -1 };
      h.invited = true;
      this.log('Vô dây hụi cô Tư, góp ' + U.moneyShort(size) + '/tháng');
      DTC.emit('hui:join', { line: h.line });
    },
    decline() { const h = S(); h.invited = true; h.next = DTC.state.time.m + U.int(D().againAfter[0] + 1, D().againAfter[1] + 1); },
    get canTake() { const l = this.line; return !!l && l.took == null; },
    take(auto) {
      const l = this.line;
      if (!l || l.took != null) return 0;
      const k = Math.min(D().parts, l.paid + (auto ? 0 : 1)), amount = Math.round(this.pot(l) * this.mul(k) / 10000) * 10000;
      l.took = k; l.got = amount;
      DTC.Economy.add(amount, 'Hốt hụi cô Tư (tháng ' + k + ')', 'hui');
      if (!auto) this.log('Hốt hụi tháng ' + k + ', nhận ' + U.moneyShort(amount));
      DTC.emit('hui:take', { line: l, amount, auto: !!auto });
      return amount;
    },
    // Bể hụi: chưa hốt thì mất tiền đã góp; đã hốt thì khỏi góp tiếp
    bust() {
      const s = DTC.state, h = S(), l = h.line, lost = l.took == null ? l.size * l.paid : 0;
      h.lastLost = lost; h.lastTook = l.took != null;
      h.busts++;
      h.line = null;
      h.next = s.time.m + D().againAfter[1] + 1;
      this.log(lost ? 'Bể hụi! Mất ' + U.moneyShort(lost) + ' tiền đã góp' : 'Bể hụi, may đã hốt rồi: khỏi góp tiếp');
      DTC.Situations.schedule(lost ? 'hui-be' : 'hui-be-hot', null, null, U.rand(1.2, 2));
      DTC.emit('hui:bust', { line: l, lost });
    },

    // Thao tác tình huống: { hui: 'join', size } · { hui: 'decline' } · { hui: 'take' } · { huiTrue: true, yes, no } (tin đồn thật hay bậy)
    sitEffect(e, who, ctx) {
      if (e.huiTrue) { const l = this.line; DTC.Situations.apply(l && l.risk ? e.yes : e.no, who, ctx); return true; }
      if (!e.hui) return false;
      if (e.hui === 'join') this.join(e.size);
      else if (e.hui === 'decline') this.decline();
      else if (e.hui === 'take') this.take();
      return true;
    },

    log(text) { const l = S().log; l.unshift({ m: DTC.state.time.m, text }); l.length = Math.min(l.length, 12); },
  });
})();
