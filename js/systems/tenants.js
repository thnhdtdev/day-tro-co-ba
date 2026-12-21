// Người thuê: hồ sơ, đang ở phòng nào, giá thuê, nợ, dọn đi, sổ người thuê.
// state.tenants = { id: {
//   id, name, call, gender, type, age, room, rent, deposit, traits, revealed (nét đã lộ), happy,
//   owedAmount (tiền đang khất, đ), owedMonths (số tháng khất, để hiện),
//   since (tháng dọn vào), sinceDay (ngày dọn vào; 0 = từ đầu tháng), intro, look,
//   leavingAt (tháng sẽ dọn đi, hoặc null), evicted (bị mời đi), priceChangedM (tháng đổi giá gần nhất),
//   registered (đã đăng ký tạm trú), loyalUntil, deal, prepaidUntil, mysteryAt (cốt truyện: js/systems/story.js),
//   contract, contractUntil, breaking (hợp đồng V2: js/systems/contracts.js), friendOf (bạn của ai giới thiệu),
//   life (album), stage, married, marriedM, gender2, returning (cuộc đời V2: js/systems/life.js) } }
// look: ngoại hình pixel (data/looks.js), lưu cùng người thuê để mở lại vẫn y hệt
// state.book = [] sổ người thuê đã đi: { id, name, call, type, look, room, from, to, reason, review }
// Hài lòng, đánh giá, quyết định dọn đi: js/systems/happiness.js
(function () {
  const U = DTC.util;

  DTC.module('Tenants', {
    newGame(s) {
      s.tenants = {};
      s.book = [];
      for (const t of DTC.data.story.tenants) this.add(Object.assign({ revealed: t.traits, registered: true }, t));
    },

    // Thêm một người vào dãy (từ hồ sơ có sẵn hoặc người xem phòng đã đồng ý thuê)
    add(src) {
      const s = DTC.state;
      const t = {
        id: src.id, name: src.name, call: src.call || src.name, gender: src.gender || null, type: src.type, age: src.age,
        room: src.room, rent: src.rent,
        owedMonths: src.owedMonths || 0, owedAmount: src.owedAmount != null ? src.owedAmount : (src.owedMonths || 0) * src.rent,
        deposit: src.deposit || 0, sinceDay: src.sinceDay || 0, intro: src.intro || null,
        traits: (src.traits || []).slice(), revealed: (src.revealed || []).slice(),
        happy: src.happy != null ? src.happy : DTC.CONFIG.happy.start,
        since: s.time ? s.time.m : 0,
        look: src.look || DTC.Looks.fixed(src.id) || DTC.Looks.random(src.type),
        leavingAt: null, evicted: false, priceChangedM: -1,
        registered: src.registered != null ? src.registered : false,
        contract: 0, contractUntil: -1, breaking: false, friendOf: src.friendOf || null,
        life: [], stage: null, married: false, returning: !!src.returning,
      };
      if (src.contract) DTC.Contracts.sign(t, src.contract);
      s.tenants[t.id] = t;
      if (t.room) DTC.House.get(t.room).tenant = t.id;
      DTC.emit('tenant:in', { tenant: t });
      return t;
    },

    // Dọn đi: trả cọc (trừ tiền đang nợ), ghi sổ, trả phòng. reason: 'khongHaiLong' | 'biMoiDi' | ...
    remove(id, reason, review) {
      const s = DTC.state, t = this.get(id);
      if (!t) return;
      const refund = t.breaking ? 0 : Math.max(0, t.deposit - t.owedAmount);   // bỏ ngang hợp đồng: mất cọc
      if (refund > 0) DTC.Economy.add(-refund, 'Trả cọc ' + t.room, 'coc');
      s.book.push({
        id: t.id, name: t.name, call: t.call, type: t.type, look: t.look, room: t.room, age: t.age, gender: t.gender, traits: t.traits.slice(),
        from: t.since, to: s.time.m, reason, sudden: !!t.sudden, review: review || null, unpaid: Math.max(0, t.owedAmount - t.deposit), broke: !!t.breaking,
      });
      const room = DTC.House.get(t.room);
      if (room && room.tenant === id) room.tenant = null;
      delete s.tenants[id];
      DTC.emit('tenant:out', { tenant: t, reason, refund });
    },

    // Đổi giá thuê (nút trên thẻ người thuê). Mỗi người chỉ đổi 1 lần mỗi tháng.
    canChangePrice(t) { return t.priceChangedM !== DTC.state.time.m; },
    changeRent(id, delta) {
      const t = this.get(id), H = DTC.CONFIG.happy;
      if (!t || !this.canChangePrice(t) || t.rent + delta < 500000) return false;
      if (delta > 0 && DTC.Contracts.active(t)) return false;              // đang trong hợp đồng: không tăng giá
      t.rent += delta;
      t.priceChangedM = DTC.state.time.m;
      t.happy = U.clamp(t.happy + (delta < 0 ? H.discountJoy : -Math.round(H.raiseGrief * DTC.Life.raiseGriefMul(t)) - DTC.Garage.raisePenalty), 0, 100);   // chủ đi xe xịn mà tăng giá: giận thêm
      DTC.emit('tenant:price', { tenant: t, delta });
      return true;
    },

    // Mời dọn đi: cuối tháng này dọn
    evict(id) {
      const t = this.get(id);
      if (!t) return;
      const fine = DTC.Contracts.evictCost(t);                           // đuổi giữa hợp đồng: đền 1 tháng
      if (fine) { DTC.Economy.add(-fine, 'Đền hợp đồng ' + t.call, 'khac'); DTC.Contracts.sign(t, 0); }
      t.leavingAt = DTC.state.time.m;
      t.evicted = true;
      DTC.emit('tenant:evict', { tenant: t });
    },

    // Giữ chân người đang báo dọn đi (thẻ người thuê, nút Giữ chân). how: 'cut' giảm giá · 'gift' tặng quà · 'debt' xoá nợ.
    // Ở lại ngay, hứa ở lâu (loyalUntil). Người đi vì chuyện riêng (về nước, chuyển việc: sudden) hay bị mời đi thì không giữ được.
    canKeep(t) { return !!t && t.leavingAt != null && !t.evicted && !t.sudden; },
    // Đang báo đi mà vui lại (hài lòng từ stayAbove lúc cuối tháng) thì đổi ý ở lại. Sinh viên thi xong về quê thì không (giữ chân được).
    canStay(t) { return this.canKeep(t) && t.leaveReason !== 'thiXong'; },
    keepCheck(t, how) {
      const K = DTC.CONFIG.happy.keep;
      if (!this.canKeep(t)) return false;
      if (how === 'cut') return t.rent - K.cut >= 500000;
      if (how === 'gift') return t.happy >= K.giftNeed && DTC.state.money >= K.gift;
      if (how === 'debt') return t.owedAmount > 0;
      return false;
    },
    keep(id, how) {
      const t = this.get(id), K = DTC.CONFIG.happy.keep, m = DTC.state.time.m;
      if (!this.keepCheck(t, how)) return false;
      let months, joy;
      if (how === 'cut') { t.rent -= K.cut; t.priceChangedM = m; months = K.cutMonths; joy = K.cutJoy; }
      else if (how === 'gift') { DTC.Economy.add(-K.gift, 'Quà giữ chân ' + t.call, 'khac'); months = K.giftMonths; joy = K.giftJoy; }
      else { t.owedAmount = 0; t.owedMonths = 0; months = K.debtMonths; joy = K.debtJoy; }
      t.happy = U.clamp(Math.max(t.happy + joy, K.floor), 0, 100);
      t.loyalUntil = Math.max(t.loyalUntil != null ? t.loyalUntil : -1, m + months);
      t.leavingAt = null;
      t.breaking = false;
      t.leaveReason = null;
      DTC.emit('tenant:keep', { tenant: t, how, months });
      return true;
    },

    // Đăng ký tạm trú (bấm 1 nút mỗi lần có người mới; phường hay kiểm tra)
    register(id) { const t = this.get(id); if (t && !t.registered) { t.registered = true; DTC.emit('tenant:register', { tenant: t }); } },

    // Nét riêng đã lộ của người này (đầy đủ thông tin trong data/traits.js)
    traitsOf(t, all) {
      return (all ? t.traits : t.revealed || []).map(id => DTC.data.traits.find(x => x.id === id)).filter(Boolean);
    },

    get(id) { return DTC.state.tenants[id]; },
    list() { return Object.values(DTC.state.tenants); },
    inRoom(roomId) { const r = DTC.House.get(roomId); return r && r.tenant ? this.get(r.tenant) : null; },
    typeOf(t) { return DTC.data.tenantTypes.find(k => k.id === t.type); },
  });
})();
