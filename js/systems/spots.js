// Cho thuê chỗ trống quanh dãy: biển quảng cáo trên mái, xe bánh mì trước cổng, cột ăng-ten (có từ Chương 1). Dữ liệu: data/spots.js.
//   - Tới tháng (firstM, rồi cách gap tháng) có người tới hỏi thuê: hẹn tình huống 'ct-<chỗ>' (data/situations.js) → đồng ý / đòi thêm / từ chối.
//   - Đang cho thuê: cuối tháng tự thu (sổ nhóm 'chothue'); người thuê phòng vui / buồn (Happiness gọi parts()); ăng-ten làm người xem phòng sợ.
//   - Hết hạn thì thôi, vài tháng sau lại có người hỏi. Mình chấm dứt sớm thì chịu phạt (data: cancel).
//   - Chuyện đi kèm (extra): xe bánh mì xin bán thêm buổi tối, gió làm rách biển, người thuê ký đơn phản đối ăng-ten.
// state.spots = { <chỗ>: { next (tháng có người hỏi), offer: { kind, price, look } | null, missed: { kind, price, look, m } | null (vừa từ chối, gọi lại được), cur: { kind, price, look, since, sinceDay, endM, night, torn, asked } | null,
//                          paidM }, log: [{ m, text }] }
// Sự kiện: spot:offer { id } · spot:rent { id, cur } · spot:end { id, cur, cancel } · spot:pay { id, amount }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.spots;
  const S = () => DTC.state.spots;
  const def = id => D().list.find(x => x.id === id);
  const kindOf = (id, kind) => def(id).offers.find(o => o.id === kind);
  const round = n => Math.round(n / 10000) * 10000;

  DTC.module('Spots', {
    newGame(s) {
      s.spots = { log: [] };
      for (const d of D().list) s.spots[d.id] = { next: d.firstM, offer: null, cur: null, paidM: -1 };
    },
    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('month:end', () => this.monthEnd());
      DTC.on('viewer:arrive', ({ viewer }) => this.scare(viewer));
    },
    afterLoad() { this.monthStart(true); },

    def, kindOf,
    get(id) { return S()[id]; },
    cur(id) { const x = DTC.state && DTC.state.spots && DTC.state.spots[id]; return x ? x.cur : null; },
    info(id) { const x = S()[id], o = x.cur || x.offer; return o ? kindOf(id, o.kind) : null; },
    // Ngoại hình người tới hỏi (hộp tình huống: face 'ct:<chỗ>')
    look(id) { const x = S()[id], o = x.offer || x.cur; return o ? o.look : DTC.Looks.fixed('coTu'); },
    // Chữ trong tình huống: {ct:<chỗ>:ai | ben | gia | giaCao | thang | hieuUng | loi | ten}
    text(id, field) {
      const x = S()[id], o = x.offer || x.cur, k = o ? kindOf(id, o.kind) : null;
      if (!k) return '';
      switch (field) {
        case 'ai': return k.call;
        case 'ben': return k.who;
        case 'gia': return U.moneyShort(o.price);
        case 'giaCao': return U.moneyShort(round(o.price * D().haggle.mul));
        case 'thang': return String(k.months);
        case 'hieuUng': return k.effect;
        case 'loi': return k.pitch;
        case 'ten': return def(id).short;
      }
      return '';
    },

    // ----- Đầu tháng: hết hạn, có người hỏi, chuyện đi kèm -----
    monthStart(load) {
      const s = DTC.state, m = s.time.m;
      if (!s.spots) return;
      for (const d of D().list) {
        const x = S()[d.id];
        if (!x) { S()[d.id] = { next: Math.max(d.firstM, m), offer: null, cur: null, paidM: -1 }; continue; }
        if (load) continue;
        if (x.cur && m >= x.cur.endM) this.end(d.id, false);
        if (x.missed && (x.cur || m - x.missed.m > 1)) x.missed = null;
        // Có người hỏi (tới tháng, hoặc người hỏi tháng trước chưa kịp ghé: gọi lại cuối tháng, hẹn bị xoá đầu tháng)
        if (!x.cur && (m >= x.next || x.offer) && !DTC.Situations.waiting('ct-' + d.id)) {
          x.missed = null;
          if (!x.offer) {
            const k = U.pick(d.offers);
            x.offer = { kind: k.id, price: Math.round(k.price * (d.id === 'bien' ? DTC.BigEvents.signMul : 1) / 10000) * 10000, look: this.makeLook(k) };   // metro chạy: biển gần ga đắt hơn
          }
          DTC.Situations.schedule('ct-' + d.id, null, null, U.int(4, 14) + U.rand(0.2, 0.6));
          DTC.emit('spot:offer', { id: d.id });
        }
        if (x.cur) {
          for (const [sid, e] of Object.entries(D().extra)) {
            if (e.spot !== d.id || x.cur.asked[sid] || (e.season && DTC.Clock.monthData.season !== e.season) || !U.chance(e.chance)) continue;
            let who = null;
            if (sid === 'ct-angten-don') {
              const k = kindOf(d.id, x.cur.kind), list = DTC.Tenants.list().filter(t => (k.fear || {})[t.type]);
              if (!list.length) continue;
              who = U.pick(list).id;
            }
            x.cur.asked[sid] = m;
            DTC.Situations.schedule(sid, who, null, U.int(6, 22) + U.rand(0.2, 0.6));
          }
        }
      }
    },

    // ----- Cuối tháng: thu tiền (tháng đầu tính theo ngày) -----
    monthEnd() {
      const s = DTC.state, m = s.time.m, days = DTC.CONFIG.time.daysPerMonth;
      for (const d of D().list) {
        const x = S()[d.id];
        if (!x || !x.cur || x.paidM === m) continue;
        x.paidM = m;
        const stayed = x.cur.since === m ? days - x.cur.sinceDay + 1 : days, amount = round(x.cur.price * stayed / days);
        DTC.Economy.add(amount, 'Cho thuê ' + d.short, 'chothue');
        DTC.emit('spot:pay', { id: d.id, amount });
      }
    },

    // ----- Ký / thôi -----
    accept(id, mul) {
      const s = DTC.state, x = S()[id], k = x.offer && kindOf(id, x.offer.kind);
      if (!k) return false;
      const price = round(x.offer.price * (mul || 1));
      x.cur = { kind: k.id, price, look: x.offer.look, since: s.time.m, sinceDay: s.time.day, endM: s.time.m + k.months, night: false, torn: false, asked: {} };
      x.offer = null;
      if (k.rep) DTC.Reputation.shift(k.rep);
      this.log('Cho ' + k.who + ' thuê ' + def(id).short + ', ' + U.moneyShort(price) + '/tháng, ' + k.months + ' tháng');
      DTC.emit('spot:rent', { id, cur: x.cur });
      return true;
    },
    // keep: mình tự từ chối (hoặc để quá hạn) thì tới hết tháng sau còn gọi lại được (bảng Nâng cấp → Kiếm thêm)
    decline(id, keep) {
      const d = def(id), x = S()[id];
      x.missed = keep && x.offer ? Object.assign({}, x.offer, { m: DTC.state.time.m }) : null;
      x.offer = null;
      x.next = DTC.state.time.m + U.int(d.gap[0], d.gap[1]);
    },
    // Gọi lại bên vừa từ chối: hỏi lại liền (tình huống 'ct-<chỗ>' như lần đầu)
    canRecall(id) { const x = S()[id]; return !!x && !x.cur && !x.offer && !!x.missed && DTC.state.time.m - x.missed.m <= 1; },
    recall(id) {
      if (!this.canRecall(id)) return false;
      const x = S()[id], o = x.missed;
      x.offer = { kind: o.kind, price: o.price, look: o.look };
      x.missed = null;
      DTC.Situations.schedule('ct-' + id, null, null, 0);
      return true;
    },
    // Hết hạn (cancel = false) hoặc mình chấm dứt sớm (cancel = true, chịu phạt)
    end(id, cancel) {
      const d = def(id), x = S()[id], cur = x.cur;
      if (!cur) return false;
      const k = kindOf(id, cur.kind);
      if (cancel) {
        const fee = this.cancelFee(id);
        if (fee) DTC.Economy.add(-fee, 'Phạt chấm dứt sớm ' + d.short, 'chothue');
      }
      x.cur = null;
      x.next = DTC.state.time.m + U.int(d.gap[0], d.gap[1]);
      this.log((cancel ? 'Chấm dứt sớm ' : 'Hết hạn ') + d.short + ' (' + k.who + ')');
      DTC.emit('spot:end', { id, cur, cancel: !!cancel });
      return true;
    },
    // Ngoại hình người tới hỏi: giới tính theo cách gọi (anh / chị)
    makeLook(k) { return DTC.Looks.random(k.look, U.random, k.gender || (/^chị/.test(k.call) ? 'nu' : 'nam')); },
    cancelFee(id) { const d = def(id), x = S()[id]; return !x.cur ? 0 : d.cancel === 'month' ? x.cur.price : d.cancel || 0; },

    // Thao tác tình huống: { spot: '<chỗ>', op: 'accept' (mul) | 'decline' (keep: còn gọi lại được) | 'night' | 'torn' | 'cancel' } · { spotHaggle: '<chỗ>', yes, no }
    sitEffect(e, who, ctx) {
      if (e.spotHaggle) {
        DTC.Situations.apply(U.chance(D().haggle.chance[e.spotHaggle] || 0.5) ? e.yes : e.no, who, ctx);
        return true;
      }
      if (!e.spot) return false;
      const x = S()[e.spot];
      switch (e.op) {
        case 'accept': this.accept(e.spot, e.mul); break;
        case 'decline': this.decline(e.spot, e.keep); break;
        case 'night': if (x.cur) { x.cur.night = true; x.cur.price += e.add || 0; this.log('Xe bánh mì bán thêm buổi tối, thu thêm ' + U.moneyShort(e.add || 0)); } break;
        case 'torn': if (x.cur) x.cur.torn = true; break;
        case 'fix': if (x.cur) x.cur.torn = false; break;
        case 'cancel': this.end(e.spot, true); break;
      }
      return true;
    },

    // ----- Ảnh hưởng tới người thuê phòng (Happiness.parts) -----
    nearGate(roomId) { const l = DTC.House.layout(roomId); return !!l && l.x === DTC.data.house.rooms[0].x; },
    parts(t) {
      const out = [];
      if (!DTC.state.spots) return out;
      for (const d of D().list) {
        const cur = this.cur(d.id);
        if (!cur) continue;
        const k = kindOf(d.id, cur.kind);
        let v = (k.all || 0) + ((k.like || {})[t.type] || 0) + ((k.fear || {})[t.type] || 0);
        if (v) out.push({ v, why: (v > 0 ? 'có ' : 'ngại ') + d.short });
        if (k.near && this.nearGate(t.room)) out.push({ v: k.near - (cur.night ? 1 : 0), why: 'ở sát ' + d.short });
      }
      return out;
    },
    // Tổng ảnh hưởng một bên hỏi thuê lên người đang ở (bảng Kiếm thêm): [{ t, v }]
    preview(id, kind) {
      const k = kindOf(id, kind);
      return DTC.Tenants.list().map(t => ({ t, v: (k.all || 0) + ((k.like || {})[t.type] || 0) + ((k.fear || {})[t.type] || 0) + (k.near && this.nearGate(t.room) ? k.near : 0) })).filter(x => x.v);
    },

    // Cột ăng-ten: người xem phòng sợ sóng, bỏ đi sau chút
    scare(v) {
      const cur = this.cur('angten');
      if (!cur || v.special || v.returning) return;
      const k = kindOf('angten', cur.kind);
      if (!U.chance(k.scare || 0)) return;
      v.leave = Math.min(v.leave, DTC.state.time.day + DTC.state.time.t + 0.25);
      v.leaveText = U.pick(D().scareText);
    },

    log(text) { const l = S().log; l.unshift({ m: DTC.state.time.m, text }); l.length = Math.min(l.length, 12); },
  });
})();
