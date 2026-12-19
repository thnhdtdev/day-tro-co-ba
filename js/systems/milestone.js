// Cột mốc năm thứ 4 (Chương 4 Bước 6). Dữ liệu: data/milestone.js. Tình huống: data/situations.js c4-moi-gioi…
// 6A anh Quân hỏi mua dãy hẻm 47 (lời dụ, không bán được):
//   - Tháng askAt của Chương 4 hẹn c4-moi-gioi (data/events.js list, BigEvents.schedule gắn hẻm 47; đứng dãy khác thì chờ mình về).
//   - Giá chốt lúc hỏi (BigEvents.brokerPrice tính trên hẻm 47), lần hỏi lại × raise. Tab Tài sản ghi "Anh Quân trả" (profile.js, chỉ để xem).
//   - Bán: tối đó Cô Ba gọi video (c4-ban-hut-coba) → người ở lâu nhất hẻm 47 gõ cửa (c4-ban-hut-nguoi) → chỉ có "Thôi, con giữ".
//   - Người thuê nhắc chuyện này 2 tháng (talkKind: 'khongBan' | 'huTuong', people.js ngoiCua).
// state.milestone = { broker: { price, ask (lần hỏi 1 | 2), answer: null | 'giu' | 'hut' | 'cho' | 'im', m (tháng trả lời) }, coba (điểm Cô Ba), talk: { kind, until } }
// Sự kiện: milestone:broker { answer }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.milestone;
  const S = () => DTC.state.milestone;
  const home = fn => (DTC.Props && DTC.Props.ready ? DTC.Props.run(DTC.Props.home, fn) : fn());
  const ty = v => (Math.round(v / 1e8) / 10).toString().replace('.', ',') + ' tỷ';

  DTC.module('Milestone', {
    newGame(s) { s.milestone = { broker: { price: 0, ask: 0, answer: null, m: -1 }, coba: 0, talk: null }; },
    afterLoad(s) { if (!s.milestone) this.newGame(s); },
    init() {
      DTC.on('month:start', () => this.monthStart());
    },
    get ready() { return !!(DTC.state && DTC.state.milestone); },

    // ----- Anh Quân -----
    get broker() { return this.ready ? S().broker : null; },
    // Giá anh Quân đang trả (0 = chưa hỏi)
    get offer() { const b = this.broker; return b && b.ask ? b.price : 0; },
    offerText() { return ty(this.offer); },
    // Người ở lâu nhất hẻm 47 (năn nỉ)
    longest() {
      return home(() => DTC.Tenants.list().filter(t => t.leavingAt == null).sort((a, b) => a.since - b.since || (a.id === 'bac-sau' ? -1 : 1))[0] || null);
    },
    // Đầu tháng: đã "Để con suy nghĩ" thì tới tháng againAt hỏi lại lần cuối
    monthStart() {
      if (!this.ready) return;
      const s = DTC.state, ch = s.chapter, B = D().broker, b = S().broker;
      if (S().talk && S().talk.until < s.time.m) S().talk = null;
      // Bấm Bán sát cuối tháng mà chuỗi can bị xoá khỏi hàng chờ (sang tháng): hẹn lại
      if (b.answer === 'ban' && !['c4-ban-hut-coba', 'c4-ban-hut-nguoi'].some(id => DTC.Situations.waiting(id))) {
        DTC.Situations.plan();
        home(() => DTC.Situations.schedule('c4-ban-hut-coba', null, null, s.time.day + 1.4));
      }
      if (ch.n !== 4 || b.answer !== 'cho' || b.ask !== 1 || s.time.m - ch.startM !== B.againAt) return;
      DTC.Situations.plan();                                  // hàng chờ tháng này bốc trước (plan xoá hàng chờ cũ)
      home(() => DTC.Situations.schedule('c4-moi-gioi-2', null, null, B.againDay + 0.4));
    },
    // Lúc tình huống hiện: chốt giá (lần 2 trả thêm)
    ask(n) {
      const b = S().broker;
      if (b.ask >= n) return;
      b.ask = n;
      b.price = n === 1 ? home(() => DTC.BigEvents.brokerPrice) : Math.round(b.price * D().broker.raise / 1e7) * 1e7;
    },
    answer(a) {
      const b = S().broker;
      b.answer = a; b.m = DTC.state.time.m;
      DTC.emit('milestone:broker', { answer: a });
    },
    talkKind() { const t = this.ready && S().talk; return t && t.until >= DTC.state.time.m ? t.kind : null; },

    // Chữ {mg:…}
    text(f) {
      if (f === 'gia') { this.ask(this.broker.ask || 1); return this.offerText(); }
      if (f === 'gia2') { this.ask(2); return this.offerText(); }
      if (f === 'tang') return home(() => (DTC.House.topFloor() + 1) + ' tầng');
      if (f === 'lanTruoc') return DTC.state.flags.moiGioi ? 'Năm ngoái em nói giá còn lên mà, giờ lên thiệt nè. ' : '';
      if (f === 'nanni') { const t = this.longest(); return t ? D().plead[t.id] || D().plead[t.type] || D().plead.chung : D().plead.chung; }
      if (f === 'dacBiet') {
        const t = this.longest(), sp = home(() => DTC.Tenants.list().find(x => x.special && x.leavingAt == null && (!t || x.id !== t.id)));
        return sp ? ' ' + D().specialLine.replace('{ai2}', sp.call) : '';
      }
      return '';
    },

    // Thao tác tình huống { mg: … }
    sitEffect(e, who, ctx) {
      if (!e.mg) return false;
      const B = D().broker, s = DTC.state, m = s.time.m;
      switch (e.mg) {
        case 'giu':                                          // không bán, giữ cho Cô Ba
          home(() => { DTC.Hood.shift(B.giu.hood, 'không bán dãy trọ'); for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + B.giu.happy, 0, 100); });
          S().talk = { kind: 'khongBan', until: m + B.talkMonths };
          this.answer('giu');
          break;
        case 'ban':                                          // bấm Bán: hẹn ký giấy mai, tối nay Cô Ba gọi
          this.answer('ban');
          home(() => DTC.Situations.schedule('c4-ban-hut-coba', null, null, s.time.day + s.time.t + 0.25));
          break;
        case 'cho': this.answer('cho'); break;
        case 'im': this.answer('im'); break;                 // lần hỏi lại không trả lời: coi như giữ, không thưởng
        case 'coba': {                                       // Cô Ba gọi xong: người ở lâu nhất gõ cửa (không còn ai thì thôi luôn)
          const t = this.longest();
          if (t) home(() => DTC.Situations.schedule('c4-ban-hut-nguoi', t.id, null, s.time.day + s.time.t + 0.15));
          else { this.sitEffect({ mg: 'thoi' }, null, ctx); ctx.result = 'Con nghe Cô Ba nói xong, nhắn anh Quân: “Thôi, em giữ.” Anh Quân nhắn lại: “Tiếc ghê, có gì gọi anh.”'; }
          break;
        }
        case 'thoi':                                         // Thôi, con giữ
          home(() => {
            DTC.Hood.shift(B.thoi.hood, 'suýt bán dãy trọ');
            const t = who && DTC.Tenants.get(who.id);
            if (t) t.happy = U.clamp(t.happy + B.thoi.happy, 0, 100);
          });
          S().coba += B.thoi.coba;
          S().talk = { kind: 'huTuong', until: m + B.talkMonths };
          this.answer('hut');
          break;
        default: return false;
      }
      return true;
    },
  });
})();
