// Nội thất theo bộ (Chương 3 Bước 6). Số liệu: data/furnish.js. Vẽ: js/gfx/furnish-art.js. Bảng: js/ui/room-panel.js (mục "Bộ nội thất").
//   Mỗi phòng (căn hộ: phòng giữ mã) một bộ, lưu trong state.rooms: r.set (id bộ), r.setPaid (tiền đã trả).
//   Đổi bộ: bộ cũ bán ve chai 10% tiền đã trả. Căn hộ giá ×1,5. Sổ thu chi nhóm 'nangcap'.
//   Người xem hợp gu: Viewing.maxPrice × viewerMul. Người ở hợp gu: +1/tháng (Happiness gọi parts).
// Sự kiện: furnish:change { room, set }
(function () {
  const D = () => DTC.data.furnish;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  DTC.module('Furnish', {
    get on() { return !!(DTC.state && DTC.state.rooms) && DTC.Chapters.has(D().unlock); },
    set(id) { return D().sets.find(x => x.id === id) || null; },
    // Bộ đang có ở phòng (null nếu chưa có)
    of(roomId) { const r = DTC.House.get(roomId); return r && r.set ? this.set(r.set) : null; },
    priceOf(roomId, setId) {
      const x = this.set(setId);
      return x ? Math.round(x.price * (DTC.Apts.isApt(roomId) ? D().aptMul : 1) / 10000) * 10000 : 0;
    },
    // Bán lại bộ cũ khi đổi
    refundOf(roomId) { const r = DTC.House.get(roomId); return r && r.set ? Math.round((r.setPaid || 0) * D().sellBack / 10000) * 10000 : 0; },
    // Lý do không mua được: 'dangCo' | 'tien' | 'thiCong' | null
    whyNot(roomId, setId) {
      const r = DTC.House.get(roomId);
      if (!r || !this.set(setId)) return 'khong';
      if (r.set === setId) return 'dangCo';
      if (DTC.Apts.closed(roomId)) return 'thiCong';
      if (DTC.state.money < this.priceOf(roomId, setId) - this.refundOf(roomId)) return 'tien';
      return null;
    },
    buy(roomId, setId) {
      if (!this.on || this.whyNot(roomId, setId)) return false;
      const r = DTC.House.get(roomId), x = this.set(setId), price = this.priceOf(roomId, setId), back = this.refundOf(roomId);
      if (back) DTC.Economy.add(back, 'Bán ve chai bộ ' + this.set(r.set).name.toLowerCase() + ' ' + roomId, 'nangcap');
      DTC.Economy.add(-price, 'Bộ nội thất ' + x.name.toLowerCase() + ' ' + DTC.Apts.short(roomId), 'nangcap');
      r.set = setId; r.setPaid = price;
      DTC.emit('furnish:change', { room: roomId, set: setId });
      return true;
    },
    // Dọn bộ đi (bán ve chai), phòng trống trơn như cũ
    remove(roomId) {
      const r = DTC.House.get(roomId);
      if (!r || !r.set) return false;
      const back = this.refundOf(roomId);
      if (back) DTC.Economy.add(back, 'Bán ve chai bộ ' + this.set(r.set).name.toLowerCase() + ' ' + roomId, 'nangcap');
      r.set = null; r.setPaid = 0;
      DTC.emit('furnish:change', { room: roomId, set: null });
      return true;
    },

    // Kiểu người này mê bộ của phòng này?
    likes(type, roomId) { const x = this.on && this.of(roomId); return !!x && x.likes.includes(type); },
    viewerMul(v, roomId) { return this.likes(v.type, roomId) ? D().viewerMul : 1; },
    // Kiểu người nào mê bộ nào (chữ cho bảng): 'Dân văn phòng, Người nước ngoài'
    likeNames(x) { return x.likes.map(id => (DTC.data.tenantTypes.find(t => t.id === id) || { name: id }).name).join(', '); },

    // Hài lòng: [{ v, why }]
    parts(t) {
      if (!this.on) return [];
      const out = [], x = this.of(t.room), F = D();
      if (x && x.likes.includes(t.type)) out.push({ v: F.happy, why: 'mê bộ ' + x.name.toLowerCase() });
      if (x && x.id === 'gaming' && t.type === 'streamer' && DTC.Upkeep.sharedLevel('wifi') >= F.gamingWifi) out.push({ v: 1, why: 'phòng gaming + wifi mesh' });
      if (t.type === 'huu-tri') {
        const loud = DTC.state.rooms.some(r => r.id !== t.room && r.set === 'gaming' && r.tenant && DTC.Neighbors.adjacent(t.room, r.id));
        if (loud) out.push({ v: -F.gamingOld, why: 'đèn chớp chớp như vũ trường' });
      }
      return out;
    },

    // Tài sản: mỗi bộ tính 50% tiền đã trả
    get value() { return this.on ? DTC.state.rooms.reduce((a, r) => a + (r.set ? Math.round((r.setPaid || 0) * D().worth) : 0), 0) : 0; },
    get count() { return DTC.state.rooms.filter(r => r.set).length; },

    // Chữ cho thẻ người xem: 'Mê bộ Vintage gỗ của phòng này!'
    viewerLine(v, roomId) {
      const x = this.of(roomId);
      return this.likes(v.type, roomId) ? cap('mê bộ ' + x.name + ' của ' + (DTC.Apts.isApt(roomId) ? 'căn này' : 'phòng này') + '!') : null;
    },
  });
})();
