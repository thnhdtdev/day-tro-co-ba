// Cột mốc năm thứ 4 (Chương 4 Bước 6). Dữ liệu: data/milestone.js. Tình huống: data/situations.js c4-moi-gioi…
// 6A anh Quân hỏi mua dãy hẻm 47 (lời dụ, không bán được):
//   - Tháng askAt của Chương 4 hẹn c4-moi-gioi (data/events.js list, BigEvents.schedule gắn hẻm 47; đứng dãy khác thì chờ mình về).
//   - Giá chốt lúc hỏi (BigEvents.brokerPrice tính trên hẻm 47), lần hỏi lại × raise. Tab Tài sản ghi "Anh Quân trả" (profile.js, chỉ để xem).
//   - Bán: tối đó Cô Ba gọi video (c4-ban-hut-coba) → người ở lâu nhất hẻm 47 gõ cửa (c4-ban-hut-nguoi) → chỉ có "Thôi, con giữ".
//   - Người thuê nhắc chuyện này 2 tháng (talkKind: 'khongBan' | 'huTuong', people.js ngoiCua).
// 6B cột mốc năm thứ 4:
//   - Tháng nhac.at ngày nhac.day Cô Ba gọi nhắc (milestone:nhac { lines }, coba.js hiện): nói việc còn thiếu cho Ông trùm / Có tâm.
//   - Hết Chương 4 (chapter:end): judge() → cột mốc đầu tiên đạt trong data marks (trum → tam → nam4), ghi state.milestone.mark,
//     thưởng nhỏ (trum: uy tín khu phố, tam: người thuê hẻm 47 vui), giấy tờ dãy trọ (paper). Lời Cô Ba: outro() (coba.js).
//   - Danh hiệu: Milestone.title (bảng Quản lý, dòng dưới ảnh chủ trọ). Giấy tờ: Profile.balance ghi "giấy tờ đứng tên mình".
// state.milestone = { broker: { price, ask (lần hỏi 1 | 2), answer: null | 'giu' | 'hut' | 'cho' | 'im', m (tháng trả lời) }, coba (điểm Cô Ba), talk: { kind, until },
//                     nhac (đã gọi nhắc), freeEarly (đầu tháng còn freeLeft tháng hết chương: đã hết nợ chưa; Ông trùm cần true), mark: null | { id, both (đạt cả trum lẫn tam), paper, m, goals (số mục tiêu đạt) }, shown (đã xem cắt cảnh + lời Cô Ba), best (sao cao nhất hẻm 47) }
// Sự kiện: milestone:broker { answer } · milestone:nhac { lines } · milestone:mark { mark }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.milestone;
  const S = () => DTC.state.milestone;
  const home = fn => (DTC.Props && DTC.Props.ready ? DTC.Props.run(DTC.Props.home, fn) : fn());
  const ty = v => (Math.round(v / 1e8) / 10).toString().replace('.', ',') + ' tỷ';

  DTC.module('Milestone', {
    newGame(s) { s.milestone = { broker: { price: 0, ask: 0, answer: null, m: -1 }, coba: 0, talk: null, nhac: false, mark: null }; },
    afterLoad(s) { if (!s.milestone) this.newGame(s); if (s.milestone.mark === undefined) s.milestone.mark = null; },
    // Sao cao nhất hẻm 47 (bảng Tổng kết 4 năm; ván cũ tính từ lúc cập nhật)
    trackBest() { if (!this.ready) return; const r = this.stars(DTC.Props ? DTC.Props.home : null) ?? DTC.state.rep; if (r > (S().best || 0)) S().best = r; },
    init() {
      DTC.on('month:start', () => { this.freeCheck(); this.monthStart(); });
      DTC.on('day:start', () => { this.nhacCheck(); this.trackBest(); });
      DTC.on('chapter:end', ({ chapter, goals }) => { if (chapter.n === 4) this.judge(goals); });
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
    // Ông trùm phải hết nợ sớm: đầu tháng còn freeLeft tháng (Cô Ba về) mà còn nợ thì trượt (trả đúng hạn không trả thêm thì nợ hết đúng tháng cuối)
    freeCheck() {
      const s = DTC.state;
      if (!this.ready || s.chapter.n !== 4 || s.chapter.done[4] || DTC.Chapters.monthsLeft !== D().marks[0].freeLeft) return;
      S().freeEarly = s.debt <= 0;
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

    // ----- 6B: cột mốc năm thứ 4 -----
    // Sao một dãy (hẻm 47 / dãy thứ hai); null khi chưa có
    stars(id) { return id && DTC.Props.has(id) ? DTC.Props.of(id).rep : null; },
    // Có người đang ở hẻm 47 lâu từ longStay tháng (bác Sáu luôn tính)
    longStay() {
      const m = DTC.state.time.m;
      return home(() => DTC.Tenants.list().some(t => t.id === 'bac-sau' || m - t.since >= D().longStay));
    },
    // Từng cột mốc đạt chưa: { trum, tam } + chữ việc còn thiếu
    check() {
      const s = DTC.state, P = DTC.Props, own = DTC.Branch.own, M = D().marks;
      const homeRep = this.stars(P.home), twoRep = this.stars(own);
      const trum = twoRep != null && s.debt <= 0 && S().freeEarly !== false && homeRep >= M[0].rep && twoRep >= M[0].rep;
      const tam = homeRep >= M[1].rep && this.longStay();
      return { trum, tam, homeRep, twoRep, debt: Math.max(0, s.debt), late: S().freeEarly === false };
    },
    get mark() { return this.ready ? S().mark : null; },
    get title() { const k = this.mark, x = k && D().marks.find(z => z.id === k.id); return x ? x.title : null; },
    get paper() { return !!(this.mark && this.mark.paper); },
    // Hết Chương 4: chọn cột mốc, thưởng nhỏ, giấy tờ
    judge(goals) {
      if (!this.ready || S().mark) return S().mark;
      this.trackBest();
      const c = this.check(), M = D().marks, n = (goals || []).filter(g => g.ok).length;
      const id = c.trum ? 'trum' : c.tam ? 'tam' : 'nam4', x = M.find(z => z.id === id);
      const mark = S().mark = { id, both: c.trum && c.tam, paper: id !== 'nam4' || n >= D().paperGoals, m: DTC.state.time.m, goals: n };
      if (c.trum) DTC.Hood.shift(M[0].hood, 'tiệc cả hẻm mừng ông trùm');
      if (c.tam) home(() => { for (const t of DTC.Tenants.list()) t.happy = U.clamp(t.happy + M[1].happy, 0, 100); });
      DTC.emit('milestone:mark', { mark, data: x });
      return mark;
    },
    // Lời Cô Ba lúc về (coba.js; 6C thay bằng cắt cảnh): [câu…]
    outro() {
      const k = this.mark;
      if (!k) return [];
      const x = D().marks.find(z => z.id === k.id), out = x.outro.slice();
      if (k.id === 'trum' && k.both) out.push(D().bothLine);
      if (k.id === 'nam4') out.push(k.paper ? x.paperYes : x.paperNo);
      const b = D().brokerLine[S().broker.answer];
      if (b) out.push(b);
      out.push(D().next);
      return out;
    },
    // ----- 6C: bảng Tổng kết 4 năm: [{ label, value }] (cả các dãy đang có) -----
    summary() {
      const s = DTC.state, L = D().summary, P = DTC.Props, ids = P && P.ready ? P.owned : [null], U2 = U;
      const all = [];
      for (const id of ids) (id ? P.run(id, () => all.push(...DTC.Tenants.list(), ...(DTC.state.book || []))) : all.push(...DTC.Tenants.list(), ...(s.book || [])));
      const seen = new Set(), people = all.filter(t => !seen.has(t.id) && seen.add(t.id));
      const marks = txt => people.filter(t => (t.life || []).some(e => e.text === txt)).length;
      const lifeMark = id => (DTC.data.life.changes.find(c => c.id === id) || {}).mark;
      const weddings = Math.max(marks(lifeMark('cuoi')), (s.ach && s.ach.n && s.ach.n.cuoi) || 0);
      const stay = t => (t.to != null ? t.to - t.from : s.time.m - (t.since || 0)) + (t.id === 'bac-sau' ? 120 : 0);   // bác Sáu ở với Cô Ba mười năm
      const lon = people.slice().sort((a, b) => stay(b) - stay(a))[0];
      const span = n => (n >= 12 ? Math.floor(n / 12) + ' năm' + (n % 12 ? ' ' + (n % 12) + ' tháng' : '') : n + ' tháng');
      const income = (s.history || []).reduce((a, h) => a + (h.income || 0), 0);
      this.trackBest();
      const best = Math.max(S().best || 0, this.stars(P ? P.home : null) || 0);
      const own = DTC.Branch && DTC.Branch.own, homeInfo = home(() => (DTC.House.topFloor() + 1) + ' tầng, ' + DTC.state.rooms.length + ' phòng');
      const rows = [
        [L.people, people.length + ' người'],
        [L.weddings, weddings + ' đám'],
        [L.babies, marks(lifeMark('co-con')) + ' bé'],
        [L.income, U2.moneyShort(income)],
        [L.best, best.toFixed(1).replace('.', ',') + ' sao'],
        [L.longest, lon ? lon.call.charAt(0).toUpperCase() + lon.call.slice(1) + ' · ' + span(stay(lon)) + (lon.id === 'bac-sau' ? ' (tính cả hồi ở với Cô Ba)' : '') : 'chưa có'],
        [L.floors, homeInfo],
        [L.second, own && P.has(own) ? P.title(own) + ' · ' + P.of(own).rooms.length + ' phòng' : 'chưa có'],
      ];
      if (s.home && s.home.met && DTC.Home.tier) rows.push([L.home, DTC.Home.tier.name]);
      return rows.map(([label, value]) => ({ label, value }));
    },

    // Tháng nhac.at: Cô Ba gọi nhắc (một lần)
    nhacCheck() {
      if (!this.ready || S().nhac) return;
      const s = DTC.state, ch = s.chapter, N = D().nhac;
      if (ch.n !== 4 || ch.done[4] || s.time.m - ch.startM !== N.at || s.time.day < N.day) return;
      S().nhac = true;
      DTC.emit('milestone:nhac', { lines: this.nhacLines() });
    },
    nhacLines() {
      const T = D().nhacText, c = this.check(), out = [T.open];
      if (!c.trum) out.push(T.trum);
      if (c.debt > 0) out.push(T.debt.replace('{no}', U.moneyShort(c.debt)));
      if (!c.tam) out.push(T.tam);
      out.push(T.close);
      return out;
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
