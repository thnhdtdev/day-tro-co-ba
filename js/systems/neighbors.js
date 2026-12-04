// Hàng xóm: xếp ai ở cạnh ai.
//   Điểm hợp nhau của một cặp = bảng theo kiểu người (data/compat.js) + nét riêng (compatTraits).
//   Sát vách tính đủ, ngay trên/dưới × verticalFactor, còn lại × farFactor (House.closeness).
//   Quan hệ riêng từng cặp −10..+10 (state.rels), trôi dần theo độ hợp mỗi tháng, tình huống (Bước 6) đổi thêm.
//   Phần "hàng xóm" trong hài lòng mỗi tháng = Σ (điểm hợp + quan hệ × relWeight) × khoảng cách.
// Cũng ở đây: đổi phòng (tốn tiền, người thuê có thể từ chối), bác Sáu kể chuyện hàng xóm.
// state.rels = { 'idA|idB': số } (khoá xếp theo thứ tự chữ cái)
(function () {
  const U = DTC.util, C = DTC.CONFIG.neighbors;
  const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  // known: chỉ tính nét riêng đã lộ (dự đoán cho người chơi, không để lộ bí mật)
  const traitsOf = (p, known) => (known ? p.revealed || [] : p.traits || []);

  DTC.module('Neighbors', {
    newGame(s) { s.rels = {}; s.gossipM = -1; },

    init() {
      // Người dọn đi: xoá quan hệ của họ
      DTC.on('tenant:out', ({ tenant }) => {
        for (const k of Object.keys(DTC.state.rels)) if (k.split('|').includes(tenant.id)) delete DTC.state.rels[k];
      });
    },

    rel(a, b) { return DTC.state.rels[key(a, b)] || 0; },
    addRel(a, b, d) {
      if (a === b || !d) return;
      const k = key(a, b), old = DTC.state.rels[k] || 0, v = U.clamp(old + d, -10, 10);
      DTC.state.rels[k] = v;
      DTC.emit('rel:change', { a, b, from: old, to: v });
    },
    // 'tim' thân · 'binh' bình thường · 'gian' ghét
    icon(v) { return v >= C.love ? 'tim' : v <= C.hate ? 'gian' : 'binh'; },

    // Gần: sát vách cùng tầng hoặc ngay trên / dưới
    adjacent(roomA, roomB) { return DTC.House.closeness(roomA, roomB) >= C.verticalFactor; },
    // Chữ mô tả vị trí: 'sát vách' | 'tầng trên' | 'tầng dưới' | ''
    where(roomA, roomB) {
      const c = DTC.House.closeness(roomA, roomB);
      if (c === 1) return 'sát vách';
      if (c === C.verticalFactor) return DTC.House.floorOf(roomB) > DTC.House.floorOf(roomA) ? 'tầng trên' : 'tầng dưới';
      return '';
    },

    // Người "ngại giao tiếp": không thân ai, không ghét ai
    muted(p, known) { return traitsOf(p, known).some(id => (DTC.data.compatTraits[id] || {}).mute); },

    // Điểm hợp nhau theo kiểu + nét riêng (đối xứng). p, q: người thuê hoặc người xem phòng ({ type, traits })
    pairScore(p, q, known) {
      const T = DTC.data.compatTraits;
      if (this.muted(p, known) || this.muted(q, known)) return 0;
      let v = (DTC.data.compat[p.type] || {})[q.type] || 0;
      for (const [x, y] of [[p, q], [q, p]]) {
        for (const id of traitsOf(x, known)) {
          const e = T[id];
          if (!e) continue;
          if (e.all) v += e.all;
          if (e.with) for (const [other, n] of Object.entries(e.with)) if (traitsOf(y, known).includes(other)) v += n;
          if (e.withType && e.withType[y.type]) v += e.withType[y.type];
        }
      }
      return v;
    },

    // Phần hàng xóm của p nếu ở phòng roomId (mặc định phòng hiện tại).
    // Trả { total, items: [{ id, call, room, v, near, rel }] } — dùng cho hài lòng, thẻ người thuê, dự đoán khi xem phòng
    partFor(p, roomId = p.room, known) {
      const items = [];
      for (const q of DTC.Tenants.list()) {
        if (q.id === p.id) continue;
        const f = DTC.House.closeness(roomId, q.room), near = f === 1, place = this.where(roomId, q.room);
        const rel = this.rel(p.id, q.id), mute = this.muted(p, known) || this.muted(q, known);
        let v = this.pairScore(p, q, known);
        for (const id of traitsOf(q, known)) { const e = DTC.data.compatTraits[id]; if (e && e.feeds && near && !mute) v += e.feeds; }
        items.push({ id: q.id, call: q.call, room: q.room, near, place, rel, v: mute ? 0 : Math.round((v + rel * C.relWeight) * f * 10) / 10 });
      }
      const total = U.clamp(Math.round(items.reduce((a, x) => a + x.v, 0)), C.partClamp[0], C.partClamp[1]);
      return { total, items };
    },

    // Cuối tháng: quan hệ các cặp trôi theo độ hợp (sát vách trôi đủ, xa nhau thỉnh thoảng)
    // Trả danh sách cặp vừa thành thân / thành ghét để bảng tổng kết kể
    monthDrift() {
      const list = DTC.Tenants.list(), news = [];
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const p = list[i], q = list[j], score = this.pairScore(p, q), near = this.adjacent(p.room, q.room);
        if (this.muted(p) || this.muted(q)) continue;      // ngại giao tiếp: quan hệ đứng yên
        let d = 0;
        if (score > 0) d = near ? C.drift : U.chance(0.5) ? 1 : 0;
        else if (score < 0) d = near ? -C.drift : U.chance(0.5) ? -1 : 0;
        if (score <= -6 && near) d -= 1;                    // kỵ nặng mà ở sát vách: xấu nhanh
        d += U.chance(0.25) ? U.pick([-1, 1]) : 0;
        const before = this.icon(this.rel(p.id, q.id));
        this.addRel(p.id, q.id, d);
        const after = this.icon(this.rel(p.id, q.id));
        if (after !== before && after !== 'binh') news.push({ a: p.call, b: q.call, icon: after });
      }
      return news;
    },

    // Đánh giá một phòng cho người p: độ bền, dột + hàng xóm ở đó. Dùng khi đổi phòng.
    roomWorth(p, roomId) {
      const r = DTC.House.get(roomId), D = DTC.CONFIG.durability;
      let v = r.durability >= 70 ? 2 : r.durability < D.brokenBelow ? -3 : 0;
      if (r.leak) v -= 4;
      return v + this.partFor(p, roomId).total;
    },

    // Mời đổi sang phòng trống. Trả { ok, text }. Đồng ý thì tốn tiền hỗ trợ dọn đồ.
    moveRoom(id, roomId) {
      const t = DTC.Tenants.get(id), room = DTC.House.get(roomId);
      if (!t || !room || room.tenant) return { ok: false, text: '' };
      const who = [t.id, t.type];
      if (this.roomWorth(t, roomId) < this.roomWorth(t, t.room) - 1) return { ok: false, text: DTC.Lines.pick(who, 'doiPhongKhong') };
      DTC.Economy.add(-C.moveCost, 'Hỗ trợ ' + t.call + ' dọn sang ' + roomId, 'khac');
      const from = t.room;
      DTC.House.get(from).tenant = null;
      room.tenant = id;
      t.room = roomId;
      t.happy = U.clamp(t.happy + 3, 0, 100);
      DTC.emit('tenant:move', { tenant: t, from, to: roomId });
      return { ok: true, text: DTC.Lines.pick(who, 'doiPhongOk') };
    },

    // Bác Sáu (tai mắt của dãy) kể chuyện: lộ một nét riêng chưa ai biết (kể cả nét ẩn),
    // không còn thì kể ai thân ai ghét. Mỗi tháng hỏi được 1 lần. Trả câu bác nói.
    gossip() {
      const s = DTC.state, sau = DTC.Tenants.get('bac-sau');
      if (!sau || s.gossipM === s.time.m) return null;
      s.gossipM = s.time.m;
      DTC.emit('neighbors:gossip', {});
      const others = DTC.Tenants.list().filter(t => t.id !== 'bac-sau');
      const secrets = [];
      for (const t of others) for (const id of t.traits) if (!t.revealed.includes(id)) secrets.push([t, id]);
      if (secrets.length) {
        const [t, id] = U.pick(secrets), tr = DTC.data.traits.find(x => x.id === id);
        t.revealed.push(id);
        DTC.emit('trait:reveal', { tenant: t, trait: tr, by: 'bac-sau' });
        return tr.gossip.replace('{ai}', t.call);
      }
      const pairs = [];
      for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) {
        const v = this.rel(others[i].id, others[j].id);
        if (Math.abs(v) >= 3) pairs.push([others[i], others[j], v]);
      }
      if (pairs.length) {
        const [a, b, v] = U.pick(pairs);
        return v > 0 ? a.call + ' với ' + b.call + ' thân nhau lắm, hay ăn chung.' : a.call + ' với ' + b.call + ' không ưa nhau đâu, coi chừng.';
      }
      return DTC.Lines.pick(['bac-sau'], 'hetChuyen');
    },
    canGossip() { return !!DTC.Tenants.get('bac-sau') && DTC.state.gossipM !== DTC.state.time.m; },
  });
})();
