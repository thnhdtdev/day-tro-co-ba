// Hàng xóm chính ở ba khu mới (Chương 4 Bước 4C): cô Hoa (Làng Đại Học), chú Lâm (Khu Công Nghiệp), chị Trâm (Phố Trung Tâm).
// Dữ liệu: data/locals.js. Bảng ghé: js/ui/locals-panel.js (bấm vào người đứng trước nhà ở cảnh khu đó, js/gfx/branch-scene.js).
//   - Thân 0–100 (bắt đầu 20 lúc có dãy đó), đầu tháng tụt 2, từ 50 cộng thêm được một nửa. Lên: việc làm khi ghé, việc nhờ (tình huống
//     dh-hoa- / kcn-lam- / tt-tram-, hệ quả { local: { người: n } }). Tình huống rẽ nhánh { ifClose: ['chuLam', 30] } cũng hỏi ở đây.
//   - Từ perkAt (50) có ưu đãi:
//       cô Hoa  đầu tháng mách ai đang chán (hài lòng dưới 35) · mùa nhập học mỗi ngày giới thiệu một sinh viên tới xem
//       chú Lâm mỗi tháng dẫn 2–3 công nhân tới xem một lượt · đầu tháng báo trước nếu tháng này xưởng cắt giảm (kcn-cat-giam đã bốc)
//       chị Trâm mỗi tháng giới thiệu 1–2 dân văn phòng · dân văn phòng chịu giá +5% (Viewing.maxPrice)
//     Giới thiệu khách chỉ khi mình đứng ở dãy đó; dãy vắng chủ thì phòng trống có người thuê nhanh hơn (awayMul, Away.dayFor).
// state.locals = { close: { người: n }, used: { 'người.việc': ngày }, ref: { người: tháng đã giới thiệu }, refDay: { người: ngày }, tipM: { người: tháng }, hi: { người: true } (đã nhắc / đã ghé) }
//   (ngày = ngày tuyệt đối: tháng × 30 + ngày)
// Sự kiện: local:tip { id, text } (mách tin) · local:refer { id, n } (giới thiệu khách) · local:change { id }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.locals;
  const L = () => DTC.state.locals;
  const dpm = DTC.CONFIG.time.daysPerMonth;
  const today = () => DTC.state.time.m * dpm + DTC.state.time.day;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const P = id => D().people[id];

  // Một người xem kiểu type do hàng xóm giới thiệu (đứng ở dãy đó). Trả người xem hoặc null
  function refer(id, type) {
    const s = DTC.state, empty = DTC.Viewing.emptyRooms('one');
    if (!empty.length || s.viewing.list.length >= DTC.CONFIG.viewing.maxWaiting) return null;
    const v = DTC.Viewing.seed(U.pick(empty), type);
    const d = U.rand(0.2, 1.2);
    v.arrive += d; v.leave += d;
    v.intro = cap(P(id).call) + ' chỉ em qua đây nè. Nghe nói phòng ở đây được lắm.';
    s.viewing.list.push(v);
    return v;
  }

  // Việc riêng khi ghé. Trả câu người đó nói (hoặc null)
  const OPS = {
    // Hỏi chuyện: thân từ tipAt thì có khi mách nét riêng của một người thuê dãy đó; có ưu đãi thì mách ai đang chán
    tip(id) {
      const p = P(id);
      return DTC.Props.run(p.prop, () => {
        const c = this.close(id);
        if (c >= D().tipAt && U.chance(0.35)) {
          const secrets = [];
          for (const t of DTC.Tenants.list()) for (const k of t.traits) if (!t.revealed.includes(k)) secrets.push([t, k]);
          if (secrets.length) {
            const [t, k] = U.pick(secrets), tr = DTC.data.traits.find(x => x.id === k);
            t.revealed.push(k);
            DTC.emit('trait:reveal', { tenant: t, trait: tr, by: id });
            return 'Nghe người ta kể nè: ' + tr.gossip.replace(/^./, x => x.toLowerCase()).replace('{ai}', t.call);
          }
        }
        if (this.perk(id)) { const w = this.sadText(); if (w) return w; }
        return U.pick(p.tips);
      });
    },
    refer(id) { refer(id, P(id).refer.type); return null; },
  };

  DTC.module('Locals', {
    newGame(s) { s.locals = { close: {}, used: {}, ref: {}, refDay: {}, tipM: {}, hi: {} }; },
    afterLoad(s) {
      if (!s.locals) this.newGame(s);
      for (const k of ['close', 'used', 'ref', 'refDay', 'tipM', 'hi']) if (!s.locals[k]) s.locals[k] = {};
    },
    init() {
      DTC.on('month:start', () => this.monthStart());
      DTC.on('day:start', () => this.day());
      DTC.on('prop:add', ({ id }) => { const n = this.of(id); if (n && L().close[n] == null) L().close[n] = D().start; });
    },
    get ready() { return !!(DTC.state && DTC.state.locals && DTC.Props && DTC.Props.ready); },

    // ----- Ai -----
    info: P,
    is(id) { return !!D().people[id]; },
    // Hàng xóm chính của dãy prop (hoặc null)
    of(prop) { return Object.keys(D().people).find(id => P(id).prop === prop) || null; },
    // Đã quen chưa (có dãy đó)
    met(id) { return this.ready && this.is(id) && DTC.Props.has(P(id).prop); },
    list() { return Object.keys(D().people).filter(id => this.met(id)); },
    close(id) { const v = this.ready ? L().close[id] : null; return v == null ? D().start : v; },
    // ifClose trong tình huống: người khu mới trả số thân, người hẻm 47 trả null (hỏi Hood)
    closeOf(id) { return this.is(id) ? this.close(id) : null; },
    perk(id) { return this.met(id) && this.close(id) >= D().perkAt; },
    addClose(id, v) {
      if (!this.ready || !this.is(id) || !v) return;
      const now = this.close(id);
      if (v > 0 && now >= D().slowAbove) v = Math.max(1, Math.round(v / 2));
      L().close[id] = U.clamp(now + v, 0, 100);
      DTC.emit('local:change', { id });
    },

    // ----- Ưu đãi hỏi từ hệ thống khác -----
    // Viewing.maxPrice: chị Trâm thân thì dân văn phòng chịu giá +5% (dãy đang tính)
    priceMul(v) {
      const id = this.ready ? this.of(DTC.Props.cur) : null, p = id && P(id);
      return p && p.priceMul && v && v.type === p.priceType && this.perk(id) ? p.priceMul : 1;
    },
    // Away.dayFor: dãy vắng chủ mà thân hàng xóm ở đó thì phòng trống có người thuê nhanh hơn
    awayMul(prop) { const id = this.ready ? this.of(prop) : null; return id && this.perk(id) ? P(id).awayMul || 1 : 1; },

    // Ai đang chán (hài lòng dưới 35, chưa báo đi) ở dãy đang tính: câu cô Hoa mách
    sadText() {
      const sad = DTC.Tenants.list().filter(t => t.leavingAt == null && t.happy < 35);
      if (!sad.length) return null;
      const t = sad.sort((a, b) => a.happy - b.happy)[0];
      return cap(t.call) + ' phòng ' + (DTC.House.label ? DTC.House.label(t.room) : t.room) + ' ăn cơm cứ thở dài, nói chán chỗ ở, tính kiếm chỗ khác đó con. Lo cho nó chút đi.';
    },

    // ----- Việc làm khi ghé -----
    actions(id) { return (P(id).actions || []).map(a => Object.assign({}, a, this.actionState(id, a))); },
    actionState(id, a) {
      const last = L().used[id + '.' + a.id], wait = last != null ? Math.max(0, last + a.every - today()) : 0;
      const needOk = !a.need || DTC.Props.run(P(id).prop, () => a.need === 'empty' ? DTC.Viewing.emptyRooms('one').length > 0
        : DTC.Tenants.list().some(t => 'type:' + t.type === a.need));
      const money = !a.cost || DTC.state.money >= a.cost;
      return { wait, needOk, money, ok: this.met(id) && !wait && needOk && money };
    },
    doAction(id, actionId) {
      const a = (P(id).actions || []).find(x => x.id === actionId);
      if (!a || !this.actionState(id, a).ok) return null;
      const p = P(id);
      L().used[id + '.' + a.id] = today();
      if (a.cost) DTC.Economy.add(-a.cost, a.label + ' (' + p.call + ')', 'khac');
      const say = DTC.Props.run(p.prop, () => {
        if (a.effects) DTC.Situations.apply(a.effects, null, { title: a.label, result: '' });
        return a.op ? OPS[a.op].call(this, id) : null;
      });
      this.addClose(id, a.close);
      return { say, text: a.text || null };
    },
    greet(id) { return U.pick(P(id).greet); },

    // ----- Tình huống: { local: { người: n } } -----
    sitEffect(e) {
      if (!e.local) return false;
      for (const [id, v] of Object.entries(e.local)) this.addClose(id, v);
      return true;
    },

    // ----- Đầu tháng: thân tụt, hẹn ngày giới thiệu khách, mách tin -----
    monthStart() {
      if (!this.ready) return;
      const m = DTC.state.time.m;
      for (const id of this.list()) {
        const p = P(id);
        if (L().close[id] == null) L().close[id] = D().start;
        L().close[id] = Math.max(0, L().close[id] - D().fade);
        if (p.refer && p.refer.day) L().refDay[id] = U.int(p.refer.day[0], p.refer.day[1]);
        if (!this.perk(id) || L().tipM[id] === m) continue;
        L().tipM[id] = m;
        let text = null;
        if (id === 'coHoa') text = DTC.Props.run(p.prop, () => this.sadText());
        if (p.warnSit && DTC.state.sit.queue.some(q => q.id === p.warnSit && (!q.prop || q.prop === p.prop)))
          text = 'Tổ trưởng xưởng nói nhỏ chú nghe: tháng này xưởng cắt người đó. Con chuẩn bị tinh thần, mấy đứa công nhân bên con chắc có đứa dính.';
        if (text) DTC.emit('local:tip', { id, text });
      }
    },
    // ----- Mỗi ngày: giới thiệu khách (chỉ khi mình đứng ở dãy đó) -----
    day() {
      if (!this.ready) return;
      const id = this.of(DTC.Props.cur), p = id && P(id);
      if (!p || !p.refer || !this.perk(id)) return;
      const m = DTC.state.time.m, R = p.refer;
      if (R.season) {                                   // cô Hoa: mùa nhập học, mỗi ngày một sinh viên
        if (!DTC.Areas.seasons().some(z => z.id === R.season)) return;
        if (refer(id, R.type)) DTC.emit('local:refer', { id, n: 1, quiet: true });
        return;
      }
      if (L().ref[id] === m || DTC.state.time.day < (L().refDay[id] || R.day[0])) return;
      L().ref[id] = m;
      let n = 0;
      for (let k = U.int(R.n[0], R.n[1]); k > 0; k--) if (refer(id, R.type)) n++;
      if (n) DTC.emit('local:refer', { id, n });
    },

    // Chữ cho bảng / Bản đồ
    perkText(id) { return P(id).perk; },
  });
})();
