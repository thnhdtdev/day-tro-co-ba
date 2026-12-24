// Hài lòng, nét riêng lộ ra, báo dọn đi, dọn đi, đánh giá hằng tháng. Chạy một lần mỗi cuối tháng
// (Rent gọi trước khi trả ngân hàng), kết quả lưu vào state.monthEnd.report để bảng tổng kết hiện.
//
// Hài lòng cuối tháng = cũ + (điểm phòng − kỳ vọng) + nét riêng + hàng xóm (js/systems/neighbors.js) (+ tình huống ở Bước 6)
//   điểm phòng: giá so với giá hợp lý, độ bền, trần dột
//   kỳ vọng: kiểu người đòi hỏi cao (hưu trí, streamer) thì trừ nhiều hơn
//   khó tính: phần trừ gấp đôi
// Dưới 30: báo cuối tháng sau dọn đi. Lên lại từ 40 trước hạn: ở lại.
// Mỗi người mỗi tháng tự chấm sao = hài lòng / 20; người dọn đi để lại review tính gấp 3.
(function () {
  const U = DTC.util;

  // Các phần cộng/trừ hài lòng tháng này của một người: [{ v, why }]
  function parts(t) {
    const H = DTC.CONFIG.happy, D = DTC.CONFIG.durability;
    const room = DTC.House.get(t.room), type = DTC.Tenants.typeOf(t);
    const out = [];
    const price = U.clamp(Math.round((DTC.House.fairPrice(t.room, true) - t.rent) / H.perPrice), -H.priceMax, H.priceMax);
    if (price) out.push({ v: price, why: price > 0 ? 'giá rẻ' : 'giá cao' });
    if (room.durability >= 70) out.push({ v: 2, why: 'phòng tốt' });
    else if (room.durability < D.unrentableBelow) out.push({ v: -6, why: 'phòng tồi tàn' });
    else if (room.durability < D.brokenBelow) out.push({ v: -3, why: 'phòng xuống cấp' });
    out.push(...DTC.Upkeep.parts(t));
    out.push(...DTC.Story.parts(t));
    out.push(...DTC.Construction.parts(t));
    out.push(...DTC.Utility.parts(t));
    out.push(...DTC.Life.parts(t));
    out.push(...DTC.Kiosk.parts(t));                           // V2: tiệm ở ki-ốt P1 (hoặc đang đục tường làm ki-ốt)
    out.push(...DTC.Apts.parts(t));                            // Chương 3: căn hộ rộng rãi / thiếu máy lạnh, nước nóng · đục tường gộp phòng ồn
    out.push(...DTC.Staff.parts(t));
    out.push(...DTC.Quan.parts(t));                            // quán cơm Bước 3B: bao cơm tháng (hụt bữa thì buồn)
    out.push(...DTC.QuanStaff.parts(t));
    out.push(...DTC.Cafe.parts(t));                            // cà phê sách (Bước 6D3): nghệ sĩ treo tranh / hát, sinh viên làm thêm                       // quán theo khu (Chương 4): người thuê KCN phụ quán cơm kiếm thêm                           // Chương 3: chị Út dọn sạch (người sạch sẽ)
    out.push(...DTC.Cantin.parts(t));
    out.push(...DTC.Oc.parts(t));                              // quán ốc chú Hai trước Trọ Xanh: giờ đóng cửa (người già than, người ca đêm thích)
    out.push(...DTC.OcStaff.parts(t));                         // quán ốc Bước 3: người thuê hai dãy trong hẻm làm thêm buổi tối
    out.push(...DTC.Areas.parts(t));                           // Chương 4: mùa thi ở cạnh người ồn · Phố Trung Tâm thiếu máy lạnh / nước nóng / wifi
    out.push(...DTC.Spots.parts(t));                           // cho thuê chỗ trống: biển quảng cáo, xe bánh mì, cột ăng-ten
    out.push(...DTC.BigEvents.parts(t));                       // Chương 3: mùa metro thi công, nét riêng than bụi / ồn
    out.push(...DTC.Shop.parts(t));                            // tiệm tạp hoá: hay mua thì tiện, bán rẻ / mắc, hay hết hàng
    out.push(...DTC.Furnish.parts(t));                         // Chương 3: bộ nội thất hợp gu, phòng gaming chớp đèn
    out.push(...DTC.Ads.parts(t));                             // Chương 3: giảm giá tháng đầu, tháng hai than "tưởng rẻ"
    out.push(...DTC.Away.parts(t));
    out.push(...DTC.Specials.parts(t));                         // Chương 4: quán cơm chị Lụa ngay cổng                            // Chương 4: dãy vắng chủ không ai coi: chủ trọ bỏ bê
    // Quen dần: đang rất vui thì mỗi tháng tụt nhẹ (cái tốt thành bình thường), để không ai mãi 100
    const settle = Math.round((t.happy - H.settleAbove) * H.settleRate);
    if (settle > 0) out.push({ v: -settle, why: 'quen dần' });
    if (room.leak) out.push({ v: -4, why: 'trần dột' });
    if (type.expect > 1) out.push({ v: -(type.expect - 1), why: 'đòi hỏi cao' });
    const nb = Math.round(DTC.Neighbors.partFor(t).total * DTC.Apts.neighborMul(t));   // căn hộ: ít đụng mặt hàng xóm
    if (nb) out.push({ v: nb, why: nb > 0 ? 'hàng xóm hợp' : 'hàng xóm kỵ' });
    for (const tr of DTC.Tenants.traitsOf(t, true)) {
      if (tr.monthly) out.push({ v: tr.monthly, why: tr.name.toLowerCase() });
      if (tr.dirtyGripe && room.durability < 50) out.push({ v: -tr.dirtyGripe, why: 'chê bẩn' });
    }
    return out;
  }

  function delta(t, list) {
    const H = DTC.CONFIG.happy;
    let d = list.reduce((a, p) => a + p.v, 0) + U.int(-1, 1);
    const mult = Math.max(1, ...DTC.Tenants.traitsOf(t, true).map(x => x.dropMult || 1));
    if (d < 0) d *= mult;
    return U.clamp(d, H.monthClamp[0], H.monthClamp[1]);
  }

  const starsOf = happy => U.clamp(Math.round(happy / 10) / 2, 1, 5);
  const reviewKind = stars => (stars >= 3.5 ? 'reviewTot' : stars >= 2.5 ? 'reviewTB' : 'reviewXau');

  DTC.module('Happiness', {
    // Xem trước điểm tháng này (thẻ người thuê dùng để giải thích vì sao vui / buồn)
    preview(t) { return parts(t); },

    monthEnd() {
      const s = DTC.state, H = DTC.CONFIG.happy, R = DTC.CONFIG.rep;
      const rep = { changes: [], notices: [], stays: [], left: [], revealed: [], held: [], repFrom: s.rep };
      const m = s.time.m, CC = DTC.CONFIG.contract;
      rep.contracts = DTC.Contracts.monthEnd();          // hợp đồng hết hạn tháng này

      for (const t of DTC.Tenants.list()) {
        // 1. Hài lòng
        const list = parts(t), d = delta(t, list), from = t.happy;
        t.happy = U.clamp(t.happy + d, 0, 100);
        rep.changes.push({ id: t.id, call: t.call, from, to: t.happy, why: list.filter(p => Math.sign(p.v) === Math.sign(d)).map(p => p.why) });

        // 2. Nét riêng lộ ra dần. Nét ẩn (dị ứng mèo) chỉ lộ khi có chuyện: trong dãy có người nuôi mèo
        const cat = DTC.Tenants.list().some(o => o.id !== t.id && o.traits.includes('nuoi-meo'));
        for (const tr of DTC.Tenants.traitsOf(t, true)) {
          if (t.revealed.includes(tr.id)) continue;
          if (tr.id === 'di-ung-meo' && cat) {
            t.revealed.push(tr.id);
            rep.revealed.push({ id: t.id, call: t.call, trait: tr.name + ' (hắt xì cả tháng vì có mèo trong dãy)' });
            continue;
          }
          if (tr.hidden || !U.chance(H.revealChance)) continue;
          t.revealed.push(tr.id);
          rep.revealed.push({ id: t.id, call: t.call, trait: tr.name });
        }

        // 3. Tự chấm sao tháng này
        DTC.Reputation.addReview({ stars: starsOf(t.happy), by: t.id, quiet: true });

        // 4. Báo dọn đi / đổi ý ở lại
        // Đã hứa ở lâu (giảm giá) thì không báo đi — trừ khi khổ quá (dưới 15)
        // Đang có hợp đồng: ráng ở; dưới holdAbove thì bỏ ngang (mất cọc)
        const bound = DTC.Contracts.active(t), type = DTC.Tenants.typeOf(t);
        if (t.leavingAt == null && t.happy < H.leaveBelow && bound && t.happy >= CC.holdAbove) {
          rep.held.push({ id: t.id, call: t.call, left: DTC.Contracts.monthsLeft(t) });
        } else if (t.leavingAt == null && t.happy < H.leaveBelow && !(t.loyalUntil >= m && t.happy >= 15)) {
          t.leavingAt = m + 1;
          t.breaking = bound;
          rep.notices.push({ id: t.id, call: t.call, text: DTC.Lines.pick([t.id, t.type], 'baoDonDi'), broke: bound });
        } else if (t.leavingAt == null && !bound && DTC.Rival.poach(t)) {
          // V2 Bước 6: không vui mà bên Trọ Xanh rẻ hơn → nhảy trọ (vui lại từ 40 trước hạn thì ở lại)
          t.leavingAt = m + 1;
          t.leaveReason = DTC.Rival.om ? 'oMay' : 'troXanh';   // Chương 4 Bước 5B: Ổ Mây hút người kiểu văn phòng, nước ngoài, streamer
          rep.notices.push({ id: t.id, call: t.call, text: DTC.Rival.om ? 'Bên Ổ Mây phòng trắng tinh, khoá vân tay, em qua bển thử.' : 'Bên Trọ Xanh rẻ hơn 15%, chắc em qua bển.', rival: true });
        } else if (t.leavingAt == null && type.leaveChance && U.chance(type.leaveChance)) {
          // Người nước ngoài: về nước bất ngờ, vui cũng phải đi
          t.leavingAt = m + 1;
          t.breaking = bound;
          t.sudden = true;
          rep.notices.push({ id: t.id, call: t.call, text: DTC.Lines.pick([t.id, t.type], 'baoDonDi'), broke: bound, sudden: true });
        } else if (DTC.Tenants.canStay(t) && t.leavingAt >= m && t.happy >= H.stayAbove) {
          // Báo đi vì buồn (kể cả tháng cuối, ngay trước khi dọn ở bước 5): vui lại từ stayAbove thì ở lại
          t.leavingAt = null;
          t.breaking = false;
          if (t.leaveReason === 'troXanh' || t.leaveReason === 'oMay') t.leaveReason = null;
          rep.stays.push({ id: t.id, call: t.call, text: DTC.Lines.pick([t.id, t.type], 'oLai') });
        }
      }

      // 5. Ai tới hạn thì dọn đi, để lại review gấp 3
      for (const t of DTC.Tenants.list()) {
        if (t.leavingAt == null || t.leavingAt > m) continue;
        const stars = Math.max(1, starsOf(t.happy) - (t.evicted ? 1 : 0));
        const review = { stars, by: t.id, call: t.call, type: t.type, weight: R.leaveWeight, text: DTC.Lines.pick([t.type], reviewKind(stars)) };
        DTC.Reputation.addReview(review);
        const bye = DTC.Lines.pick([t.id, t.type], t.happy >= 50 ? 'donDiVui' : 'donDiBuon');
        const room = t.room, deposit = t.deposit, owed = t.owedAmount, broke = t.breaking;
        if ((t.leaveReason === 'troXanh' || t.leaveReason === 'oMay') && !t.evicted) DTC.Rival.poached(t);
        DTC.Tenants.remove(t.id, t.evicted ? 'biMoiDi' : t.leaveReason || 'khongHaiLong', review);
        const planned = !t.evicted && (!!t.sudden || DTC.Tasks.PLANNED.includes(t.leaveReason));   // hết hạn, thi xong, chuyện riêng: không phải bỏ đi vì chán
        rep.left.push({ id: t.id, call: t.call, room, stars, text: review.text, bye, planned, refund: broke ? 0 : Math.max(0, deposit - owed),
          unpaid: Math.max(0, owed - deposit), kept: broke ? deposit : 0 });
      }
      rep.rels = DTC.Neighbors.monthDrift();
      rep.repTo = s.rep;
      return rep;
    },
  });
})();
