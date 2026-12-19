// Hồ sơ chủ trọ: tên chủ trọ, tên dãy trọ (bảng hiệu ở cổng đổi theo), tài sản ước tính. Bảng Quản lý: js/ui/manage.js.
// state.profile = { name, house }
// Ngoại hình chủ trọ: data/looks.js → people.chuTro (V1 cố định, sau này cho tự ghép).
(function () {
  const C = () => DTC.CONFIG.profile;
  const clean = (text, max) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, max);

  DTC.module('Profile', {
    newGame(s) { s.profile = { name: C().name, house: C().house }; },

    get name() { const p = DTC.state && DTC.state.profile; return p ? p.name : C().name; },
    get house() { const p = DTC.state && DTC.state.profile; return p ? p.house : C().house; },
    get look() { return DTC.Looks.fixed('chuTro'); },

    // Đổi tên. Trả false nếu tên trống
    rename(text) {
      const v = clean(text, C().nameMax);
      if (!v) return false;
      DTC.state.profile.name = v;
      DTC.emit('profile:change', {});
      return true;
    },
    renameHouse(text) {
      const v = clean(text, C().houseMax);
      if (!v) return false;
      DTC.state.profile.house = v;
      DTC.emit('profile:change', {});
      return true;
    },

    // Giá trị dãy trọ ước tính: mỗi phòng = giá hợp lý × số tháng (phòng tốt, nâng cấp nhiều thì đáng giá hơn)
    houseValue() {
      return DTC.state.rooms.reduce((a, r) => a + DTC.House.fairPrice(r.id) * C().roomMonths, 0);
    },
    // Ki-ốt mặt bằng (P1 đã cải tạo, rời state.rooms): tính như phòng, theo giá mặt bằng hợp lý
    kioskValue() { return DTC.Kiosk.active ? DTC.Kiosk.fair() * C().roomMonths : 0; },

    // Sổ tài sản (tab Tài sản ở bảng Quản lý): { have: [{ id, label, value, sub }], owe: [...], net }
    //   có: tiền mặt, dãy trọ, ki-ốt, hàng trong tiệm, người thuê khất, sổ ghi nợ tạp hoá, tiền mặt bằng chưa trả, hụi đã góp chưa hốt,
    //       nhà mình (căn nhà + đất Home.houseValue, đồ đạc, xe Garage.value, tiền người thuê mượn Garage.lent)
    //   nợ: ngân hàng (cả tiền vay chị Hằng), âm tiền, cọc người thuê / cọc mặt bằng (trả lại khi dọn đi), lương người làm chưa trả, hụi đã hốt còn phải góp
    balance() {
      const s = DTC.state, have = [], owe = [], U = DTC.util;
      const put = (L, id, label, value, sub) => { if (value > 0) L.push({ id, label, value, sub: sub || '' }); };
      const T = DTC.Tenants.list();
      if (s.money >= 0) put(have, 'tien', 'Tiền mặt', s.money, 'Tiền trong túi');
      else put(owe, 'am', 'Âm tiền', -s.money, 'Phải bù trước khi hết tháng');
      const apts = DTC.Apts.list().filter(x => x.stage === 'done').length;
      const quan = DTC.Milestone && DTC.Milestone.offer && (!DTC.Props || DTC.Props.atHome !== false) ? ' · anh Quân trả ' + DTC.Milestone.offerText() + ' (chỉ để xem, không bán)' : '';   // Chương 4 Bước 6A
      const paper = DTC.Milestone && DTC.Milestone.paper && (!DTC.Props || DTC.Props.atHome !== false) ? ' · giấy tờ đứng tên mình' : '';   // 6B
      put(have, 'nha', 'Dãy trọ', this.houseValue(), s.rooms.length + ' phòng' + (apts ? ' (có ' + apts + ' căn hộ)' : '') + ' · ước bằng ' + Math.round(C().roomMonths / 12) + ' năm tiền thuê hợp lý' + paper + quan);
      put(have, 'kiot', 'Ki-ốt mặt bằng', this.kioskValue(), 'Ước bằng ' + Math.round(C().roomMonths / 12) + ' năm tiền mặt bằng hợp lý');
      if (DTC.Shop.opened) {
        const sh = s.shop, stock = Object.entries(sh.stock).reduce((a, [id, n]) => { const x = DTC.Shop.item(id); return a + (x ? n * x.buy : 0); }, 0);
        put(have, 'hang', 'Hàng trong tiệm tạp hoá', stock, 'Tính theo giá nhập');
        put(have, 'so', 'Sổ ghi nợ tạp hoá', DTC.Shop.tabTotal, 'Người thuê trả khi gõ cửa cuối tháng');
      }
      // Nhà mình (Bước 8A): căn nhà + đất, đồ đạc, xe, tiền người thuê mượn; lương người làm chưa trả
      const Hm = DTC.Home, hh = s.home;
      if (hh && hh.met) {
        const b = hh.build ? DTC.data.home.tiers[hh.build.to] : null;
        put(have, 'nhaminh', 'Nhà mình ở xóm Hoa Sứ', Hm.houseValue, Hm.tier.name + (b ? ' · đang xây ' + b.name.toLowerCase() : '') + (hh.lot ? ' · có lô đất bên cạnh' : '') + ' · nhà cũ + đất ' + U.moneyShort(DTC.data.home.worth.base) + ' cộng tiền xây');
      }
      put(have, 'donha', 'Đồ đạc nhà mình', DTC.Home.value, 'Tính 30% tiền đã mua (đồ cũ bán lại rẻ)');
      put(have, 'xe', 'Xe cộ', DTC.Garage.value, DTC.Garage.valueNote);
      put(have, 'muon', 'Người thuê đang mượn', DTC.Garage.lent, s.home && s.home.xe ? s.home.xe.loans.filter(l => l.left > 0 && !l.warned).map(l => l.call).join(', ') : '');
      put(have, 'bonoithat', 'Bộ nội thất trong phòng', DTC.Furnish.value, DTC.Furnish.on ? DTC.Furnish.count + ' bộ · tính 50% tiền đã mua' : '');   // Chương 3
      const owed = T.reduce((a, t) => a + (t.owedAmount || 0), 0);
      put(have, 'khat', 'Tiền phòng đang khất', owed, T.filter(t => t.owedAmount > 0).map(t => t.call).join(', '));
      const k = s.kiosk && s.kiosk.shop;
      if (k) put(have, 'matbang', 'Tiền mặt bằng chưa trả', k.owed, k.call);
      const l = DTC.Hui.line, parts = DTC.data.hui.parts;
      if (l && l.took == null) put(have, 'hui', 'Hụi cô Tư đã góp', l.paid * l.size, 'Góp ' + l.paid + '/' + parts + ' tháng, chưa hốt');

      put(owe, 'no', 'Nợ ngân hàng', s.debt, s.debt > 0 ? 'Trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + ' mỗi cuối tháng' : '');
      put(owe, 'coc', 'Tiền cọc của người thuê', T.reduce((a, t) => a + (t.deposit || 0), 0), 'Trả lại khi dọn đi (trừ tiền còn nợ)');
      if (k) put(owe, 'cocmb', 'Tiền cọc mặt bằng', k.deposit, 'Trả ' + k.call + ' khi hết hợp đồng');
      put(owe, 'luong', 'Lương người làm tháng này', DTC.Helpers.owed, 'Trả cuối tháng theo ngày làm');
      put(owe, 'luongDay', 'Lương người làm dãy trọ', DTC.Staff.owed, 'Trả cuối tháng theo ngày làm');
      if (l && l.took != null) put(owe, 'huino', 'Hụi đã hốt, còn phải góp', (parts - l.paid) * l.size, 'Còn ' + (parts - l.paid) + ' tháng × ' + U.moneyShort(l.size));

      const sum = L => L.reduce((a, x) => a + x.value, 0);
      return { have, owe, haveSum: sum(have), oweSum: sum(owe), net: sum(have) - sum(owe) };
    },
    // Tổng tài sản (đã trừ nợ)
    assets() { return this.balance().net; },
  });
})();
