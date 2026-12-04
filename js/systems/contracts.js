// Hợp đồng thuê (V2, mở ở Chương 2; KICH-BAN-V2.md mục "Quản lý sâu hơn").
//   Khi cho thuê chọn: không hợp đồng (như V1), 6 tháng hoặc 12 tháng.
//   Có hợp đồng: người thuê chịu giá thấp hơn chút (CONFIG.contract.priceFactor), buồn cũng ráng ở (trừ khi quá khổ),
//   bỏ ngang thì mất cọc; chủ trọ không tăng giá được, mời dọn đi giữa chừng thì đền 1 tháng tiền phòng.
//   Hết hạn thì thành không hợp đồng; muốn ký lại thì bấm vào người đó (hài lòng từ 50 mới chịu).
// Người thuê: contract (0 | 6 | 12), contractUntil (tháng cuối còn hiệu lực, -1 = không có), breaking (bỏ ngang: mất cọc)
// Sự kiện: contract:sign { tenant, months }
(function () {
  const U = DTC.util, C = DTC.CONFIG.contract;

  DTC.module('Contracts', {
    get on() { return DTC.Chapters.has('hopDong'); },

    active(t) { return !!t && t.contract > 0 && t.contractUntil >= DTC.state.time.m; },
    monthsLeft(t) { return this.active(t) ? t.contractUntil - DTC.state.time.m + 1 : 0; },
    priceFactor(months) { return C.priceFactor[months] || 1; },

    // Ghi hợp đồng (tính cả tháng đang ở)
    sign(t, months) {
      if (!months) { t.contract = 0; t.contractUntil = -1; return; }
      t.contract = months;
      t.contractUntil = DTC.state.time.m + months - 1;
      t.breaking = false;
      DTC.emit('contract:sign', { tenant: t, months });
    },

    // Mời người đang ở ký. Trả { ok, text }
    ask(t, months) {
      if (!this.on || this.active(t) || t.evicted || t.leavingAt != null) return { ok: false, text: '' };
      if (t.happy < C.signHappy) return { ok: false, text: DTC.Lines.pick([t.id, t.type], 'hopDongKhong') || 'Để em suy nghĩ thêm đã.' };
      this.sign(t, months);
      t.happy = U.clamp(t.happy + C.signJoy, 0, 100);
      return { ok: true, text: DTC.Lines.pick([t.id, t.type], 'hopDongOk') || 'Ký luôn, ở đây yên tâm rồi.' };
    },

    // Chủ trọ mời đi giữa hợp đồng: đền bao nhiêu
    evictCost(t) { return this.active(t) ? t.rent : 0; },

    // Cuối tháng (Happiness gọi trước khi xét ai báo đi): hợp đồng nào hết hạn
    monthEnd() {
      const m = DTC.state.time.m, out = [];
      for (const t of DTC.Tenants.list()) {
        if (t.contract > 0 && t.contractUntil <= m) {
          out.push({ id: t.id, call: t.call, months: t.contract });
          t.contract = 0; t.contractUntil = -1;
        }
      }
      return out;
    },
  });
})();
