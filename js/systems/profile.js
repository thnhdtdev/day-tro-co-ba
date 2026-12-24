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
      // Phần của từng dãy (Chương 4 Bước 7A: có hai dãy thì cộng cả hai, mỗi dãy một dòng "Dãy trọ …")
      const P = DTC.Props, ids = P && P.many ? P.owned : [P ? P.home : null], many = ids.length > 1;
      const per = ids.map(id => {
        const get = () => {
          const T = DTC.Tenants.list();
          return {
            id, T, rooms: DTC.state.rooms.length, value: this.houseValue(), apts: DTC.Apts.list().filter(x => x.stage === 'done').length,
            furn: DTC.Furnish.value, furnN: DTC.Furnish.on ? DTC.Furnish.count : 0,
            owed: T.reduce((a, t) => a + (t.owedAmount || 0), 0), owers: T.filter(t => t.owedAmount > 0).map(t => t.call),
            dep: T.reduce((a, t) => a + (t.deposit || 0), 0), staff: DTC.Staff.owed,
          };
        };
        return id && many ? P.run(id, get) : get();
      });
      const home = per[0], tag = x => many ? ' (' + P.short(x.id) + ')' : '';
      const quan = DTC.Milestone && DTC.Milestone.offer ? ' · anh Quân trả ' + DTC.Milestone.offerText() + ' (chỉ để xem, không bán)' : '';   // Chương 4 Bước 6A
      const paper = DTC.Milestone && DTC.Milestone.paper ? ' · giấy tờ đứng tên mình' : '';   // 6B
      const years = ' · ước bằng ' + Math.round(C().roomMonths / 12) + ' năm tiền thuê hợp lý';
      for (const x of per) {
        const first = x === home, br = DTC.state.branch;
        const label = !many ? 'Dãy trọ' : first ? 'Dãy trọ hẻm 47' : 'Dãy trọ ' + P.title(x.id);
        const bought = !first && br && br.own === x.id && br.paid ? ' · sang lại ' + U.moneyShort(br.paid) : '';
        put(have, first ? 'nha' : 'nha-' + x.id, label, x.value, x.rooms + ' phòng' + (x.apts ? ' (có ' + x.apts + ' căn hộ)' : '') + bought + years + (first ? paper + quan : ''));
      }
      put(have, 'kiot', 'Ki-ốt mặt bằng', this.kioskValue(), 'Ước bằng ' + Math.round(C().roomMonths / 12) + ' năm tiền mặt bằng hợp lý');
      if (DTC.Quan && DTC.Quan.own) {                 // quán theo khu (KICH-BAN-QUAN.md): giá sang 80% + nửa tiền nâng cấp
        const Qn = DTC.Quan, val = Math.round(Qn.data.buy.price * 0.8 + Qn.spent * 0.5);
        put(have, 'quan', Qn.data.name, val, 'Sang lại 80% giá mua' + (Qn.spent ? ' + nửa tiền nâng cấp (' + Qn.upCount + '/' + Qn.upMax + ' cấp)' : ''));
        put(have, 'soQuan', 'Sổ nợ quán cơm', Qn.tabTotal, 'Công nhân trả ngày ' + Qn.data.tab.payday + ' lương về (có người quỵt)' + (Qn.tab.n ? ' · ' + Qn.tab.n + ' phần' : ''));
        put(have, 'xuongNo', 'Xưởng còn nợ tiền suất ăn', Qn.dealOwed, 'Xưởng chuyển khoản cuối tháng' + (Qn.deals.length ? ' · ' + Qn.deals.map(d => Qn.firm(d.firm).name).join(', ') : ''));
      }
      if (DTC.Cafe && DTC.Cafe.own) {                 // cà phê sách Làng ĐH (Bước 6A, nâng cấp 6B)
        const C = DTC.Cafe;
        put(have, 'cafe', C.data.name, Math.round(C.data.buy.price * 0.8 + C.spent / 2), 'Sang lại 80% giá mua' + (C.spent ? ' + nửa tiền nâng cấp (' + C.upCount + '/' + C.upMax + ' cấp)' : ''));
      }
      if (DTC.Cantin && DTC.Cantin.own) {             // căn tin Phố TT (Bước 7A thuê, 7B nâng cấp: đồ của mình, bán lại nửa giá)
        const Ct = DTC.Cantin;
        put(have, 'cantinCoc', 'Cọc thuê căn tin sảnh', Ct.deposit, 'Ban quản lý toà trả lại khi thôi thuê');
        put(have, 'cantin', 'Đồ trong căn tin', Math.round(Ct.spent / 2), 'Nửa tiền nâng cấp (' + Ct.upCount + '/' + Ct.upMax + ' cấp)');
        if (DTC.CantinRoof && DTC.CantinRoof.rented) put(have, 'roofCoc', 'Cọc thuê sân thượng', DTC.CantinRoof.deposit, 'Ban quản lý toà trả lại khi thôi thuê' + (DTC.CantinRoof.building ? ' · đang sửa' : ''));
        if (DTC.CantinRoof && DTC.CantinRoof.rented && DTC.CantinRoof.spent) put(have, 'roofDo', 'Đồ trên sân thượng', Math.round(DTC.CantinRoof.spent / 2), 'Nửa tiền nâng cấp (' + DTC.CantinRoof.upCount + '/' + DTC.CantinRoof.upMax + ' cấp)');
      }
      if (DTC.Oc && DTC.Oc.hun && DTC.Oc.st.paid) put(have, 'oc', 'Phần hùn quán ốc chú Hai', DTC.Oc.st.paid, 'Tiền hùn lúc đầu (chú Hai giữ xe đẩy, chảo; mình góp bàn ghế, ốc)');
      if (DTC.Oc && DTC.Oc.hun && DTC.Oc.tabTotal) put(have, 'soOc', 'Sổ nợ quán ốc', DTC.Oc.tabTotal, 'Thu cuối tháng (người thuê ' + DTC.util.moneyShort(DTC.Oc.tabTenants) + ', khách quen ' + DTC.util.moneyShort(DTC.Oc.st.tabOut) + '; có người quỵt)');
      if (DTC.Oc && DTC.Oc.hun && DTC.Oc.spent) put(have, 'ocDo', 'Đồ nâng cấp quán ốc', Math.round(DTC.Oc.spent * 0.5), 'Nửa số tiền đã nâng bàn ghế, bạt, bếp, bể, đèn… (đồ cũ bán lại)');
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
      const sumOf = k => per.reduce((a, x) => a + x[k], 0), furnN = sumOf('furnN');
      put(have, 'bonoithat', 'Bộ nội thất trong phòng', sumOf('furn'), furnN ? furnN + ' bộ · tính 50% tiền đã mua' : '');   // Chương 3
      put(have, 'khat', 'Tiền phòng đang khất', sumOf('owed'), per.map(x => x.owers.length ? x.owers.join(', ') + tag(x) : '').filter(Boolean).join(' · '));
      const k = s.kiosk && s.kiosk.shop;
      if (k) put(have, 'matbang', 'Tiền mặt bằng chưa trả', k.owed, k.call);
      const l = DTC.Hui.line, parts = DTC.data.hui.parts;
      if (l && l.took == null) put(have, 'hui', 'Hụi cô Tư đã góp', l.paid * l.size, 'Góp ' + l.paid + '/' + parts + ' tháng, chưa hốt');

      put(owe, 'no', 'Nợ ngân hàng', s.debt, s.debt > 0 ? 'Trả ' + U.moneyShort(DTC.Chapters.debtPerMonth) + ' mỗi cuối tháng' : '');
      put(owe, 'coc', 'Tiền cọc của người thuê', sumOf('dep'), 'Trả lại khi dọn đi (trừ tiền còn nợ)' + (many ? ' · ' + per.filter(x => x.dep > 0).map(x => P.short(x.id) + ' ' + U.moneyShort(x.dep)).join(', ') : ''));
      if (k) put(owe, 'cocmb', 'Tiền cọc mặt bằng', k.deposit, 'Trả ' + k.call + ' khi hết hợp đồng');
      put(owe, 'luong', 'Lương người làm tháng này', DTC.Helpers.owed, 'Trả cuối tháng theo ngày làm');
      put(owe, 'luongDay', 'Lương người làm dãy trọ', sumOf('staff'), 'Trả cuối tháng theo ngày làm' + (many ? ' · cả ' + ids.length + ' dãy' : ''));
      if (DTC.QuanStaff && DTC.QuanStaff.ready && DTC.QuanStaff.ids().length) put(owe, 'luongQuan', 'Lương người làm ' + DTC.Quan.data.short.toLowerCase(), DTC.QuanStaff.owed, 'Trả cuối tháng theo ngày làm');
      if (DTC.CafeStaff && DTC.CafeStaff.ready && DTC.CafeStaff.ids().length) put(owe, 'luongCafe', 'Lương người làm ' + DTC.Cafe.data.short.toLowerCase(), DTC.CafeStaff.owed, 'Trả cuối tháng theo ngày làm');
      if (DTC.CantinStaff && DTC.CantinStaff.ready && DTC.CantinStaff.ids().length) put(owe, 'luongCantin', 'Lương người làm ' + DTC.Cantin.data.short.toLowerCase(), DTC.CantinStaff.owed, 'Trả cuối tháng theo ngày làm');
      if (DTC.OcStaff && DTC.OcStaff.ready && DTC.OcStaff.ids().length) put(owe, 'luongOc', 'Lương người làm ' + DTC.Oc.data.short.toLowerCase(), DTC.OcStaff.owed, 'Trả cuối tháng, trừ vào lời trước khi chia đôi với chú Hai');
      if (l && l.took != null) put(owe, 'huino', 'Hụi đã hốt, còn phải góp', (parts - l.paid) * l.size, 'Còn ' + (parts - l.paid) + ' tháng × ' + U.moneyShort(l.size));

      const sum = L => L.reduce((a, x) => a + x.value, 0);
      return { have, owe, haveSum: sum(have), oweSum: sum(owe), net: sum(have) - sum(owe) };
    },
    // Tổng tài sản (đã trừ nợ)
    assets() { return this.balance().net; },
  });
})();
