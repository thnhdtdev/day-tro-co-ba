// Nhiều dãy trọ (Chương 4, KICH-BAN-CHUONG-4.md): hẻm 47 là dãy gốc (data/house.js), các dãy khác ghi ở đây.
//   Mỗi dãy: name (tên đầy đủ), short (tên ngắn ở thanh trên, bản đồ), roomPrefix (chữ đầu mã phòng: 'D1'…, khỏi trùng P1 của hẻm 47
//   vì ki-ốt, căn hộ, sổ… nhớ mã phòng), rep (sao lúc sang lại), built (hạng mục coi như đã xây: tầng 2 có sẵn),
//   house: phần đè lên bố cục hẻm 47 (rooms, start…; cái gì không ghi thì giống hẻm 47) + rentBase (giá hợp lý gốc một phòng thay
//   CONFIG.rent.base) + noMetro (giá không ăn theo metro hẻm 47), travel: giờ đi từ hẻm 47.
//   map: { x, y } chỗ trên Bản đồ (js/ui/map.js, bản đồ 200×120: đường lớn ngang y 50, dọc x 84, sông góc phải dưới, metro chéo giữa;
//   x, y là chân căn nhà nhỏ; side 'right': tên ghi bên phải nhà thay vì bên dưới). homeMap: chỗ Nhà mình (xóm Hoa Sứ).
//   types: người xem phòng ở khu này (nhân với tỉ lệ thường; kiểu không ghi thì × typeOther).
//   sale: dãy đang bán lại ở Chương 4 (js/systems/branch.js, thẻ js/ui/branch-card.js): price giá sang lại, owner (chân dung
//   data/looks.js people) + ownerName, line (chủ cũ nói thật lòng), dur [thấp, cao] độ bền phòng, seed người ở sẵn { n, types, poor
//   (sinh viên nghèo cô Liên cho ở rẻ), owe (phòng đang nợ 2 tháng), dep (phần người có cọc) }, guests / season / good / hard (thẻ thông tin),
//   handover: tình huống bàn giao (data/situations.js).
//   sign: chữ trên bảng cổng dãy đó. scene (Bước 2B, js/gfx/branch-scene.js): back nền xa ('dh' trường + hàng dầu, 'kcn' nhà máy
//   ống khói, 'tt' toà kính), neighbor hàng xóm chính { id (data/looks.js people), name, lot, x, open [giờ mở, giờ đóng], lines },
//   walk người đi đường { types (kiểu người: tỉ lệ), bike (phần đi xe đạp), shift (giờ tan / vào ca: công nhân đi thành nhóm, xe đưa đón) }.
//   house.lots: nhà hai bên dãy (cùng chỗ với hẻm 47), kind = mặt tiền tầng trệt branch-scene.js vẽ.
//   rules (Bước 4A, js/systems/areas.js): luật riêng khu. seasons [{ id, name, months (tháng lịch), viewers (người xem ×),
//   price (giá chịu ×), quiet (mùa thi: ở cạnh người ồn thì hài lòng thêm số này), note }] · noisy { types, traits } người ồn ·
//   ask (cộng khả năng xin khất) · payday { day, chance } người đang nợ trả đủ ngày đó · repSwing / repPivot (sao lệch khỏi
//   pivot × swing) · needs [{ line, lv, why }] + needGrief (thiếu tiện nghi: hài lòng mỗi tháng) · fixMul (giá sửa ×).
//   Trọ Xanh (tx, Bước 2C): cùng hẻm 47 (sameAlley: đi bộ là tới, không mất giờ; giá hợp lý như hẻm 47 có metro; cầu metro
//   vẫn thấy phía sau). Chỉ bán khi flags.troXanh === 'giu' (chốt ở Chương 3), giá theo Rival.sellPrice, người ở sẵn theo
//   state.rival.full (+ người từng nhảy trọ từ dãy mình qua), danh tiếng theo Rival.rep. sale.price ở đây chỉ để dự phòng.
(function () {
  const X0 = 34;
  // Màu tường phòng theo khu: Làng ĐH vôi vàng cũ, KCN sơn rẻ nhạt, Phố TT trắng xám
  const PAINT = {
    dh: ['#f1e3b8', '#efd9b0', '#f3e6c4', '#ead6ad'],
    kcn: ['#d8e3e6', '#dde6d6', '#e3e0d3', '#d6dde8'],
    tt: ['#f2f1ee', '#eceff0', '#f1ece4', '#e8ecea'],
    tx: ['#dff0e3', '#e6f2dc', '#d9ece6', '#e3efe0'],
  };
  // Bố cục 2 tầng × perFloor phòng, mã phòng prefix1…; tầng 2 coi như đã xây (built tang2).
  //   3 phòng một tầng (Phố TT): phòng rộng 80 cho kín bề ngang dãy (cổng tới sân phơi 34–274)
  function rooms(prefix, perFloor, paint) {
    const out = [], w = perFloor === 3 ? 80 : 60;
    for (let f = 0; f < 2; f++) for (let i = 0; i < perFloor; i++) {
      const n = f * perFloor + i;
      out.push({ id: prefix + (n + 1), x: X0 + i * w, w, floor: f, paint: paint[n % paint.length],
        requires: f ? 'tang2' : undefined, note: f ? 'Tầng 2' : 'Tầng trệt' });
    }
    return out;
  }
  const start = (list, rent) => Object.fromEntries(list.map(r => [r.id, { durability: 75, tenant: null, rent }]));
  // Nhà hai bên: cùng chỗ bốn lô của hẻm 47 (data/house.js lots), màu, số tầng, mặt tiền riêng
  const LOT = [[-182, 82], [-96, 84], [376, 96], [478, 112]];
  const lots = list => list.map(([kind, color, floors], i) => ({ x: LOT[i][0], w: LOT[i][1], kind, color, floors }));
  const house = (prefix, perFloor, rentBase, lotList, paint) => { const L = rooms(prefix, perFloor, paint); return { rooms: L, start: start(L, rentBase), rentBase, noMetro: true, lots: lots(lotList) }; };
  // Trọ Xanh: giá gốc như hẻm 47 (CONFIG.rent.base), ăn theo metro
  const txRooms = rooms('X', 3, PAINT.tx);

  DTC.data.props = {
    home: 'hem47',
    homeMap: { x: 46, y: 34 },
    // Sang lại: vay chị Hằng tối đa loanMax, chừa keep trong túi; sang tên days ngày; đi xem mất visitHours giờ
    buy: { loanMax: 150000000, keep: 10000000, days: 3, visitHours: 2 },
    // Bán dãy thứ hai (KICH-BAN-BAN-DAY.md): giữ đủ minMonths tháng mới bán; anh Quân mua rate × tiền đã sang lại, giao ngày 1 tháng sau.
    //   Tiền nâng cấp dãy, quán trong khu mất hết; trừ nợ chị Hằng còn lại vì sang dãy này và tiền cọc người thuê (chủ mới giữ trả họ);
    //   trả cọc thuê căn tin / sân thượng; chủ mới mua nửa sổ ghi nợ quán (tabRate)
    sell: {
      rate: 0.8, minMonths: 6, tabRate: 0.5,
      shopRate: 0.8,                // quán trong khu: chủ mới mua lại 80% tiền sang quán / tiền hùn (tiền nâng cấp quán vẫn mất)
      // Bước 3: bấm Bán thì người ở lâu nhất năn nỉ (c4-ban-nan-ni). Câu theo kiểu người thuê
      plead: {
        'sinh-vien': 'Anh chị chủ ơi, bán thiệt hả? Chủ mới lỡ tăng giá là em hết đường ở, tiền làm thêm của em có nhiêu đâu…',
        'cong-nhan': 'Chủ ơi, tụi em làm ca quần quật, có chủ dễ như chủ là mừng lắm rồi. Chủ mới khó là tụi em khổ…',
        'gia-dinh': 'Chủ ơi, nhà em mới quen chỗ này, con nhỏ mới quen trường. Chủ mới lỡ đòi nhà là tội nó lắm…',
        'huu-tri': 'Chủ à, già rồi ở đâu quen đó. Chủ bán rồi ai hỏi han tui mỗi sáng nữa…',
        'van-phong': 'Anh chị chủ bán thiệt hả? Ở đây em yên tâm đi làm, về có người lo. Đổi chủ em ngại lắm…',
        'nuoc-ngoai': 'You sell? Ôi… em mới quen chủ, quen hẻm. Chủ mới không nói tiếng Anh thì em sao…',
        chung: 'Chủ ơi, chủ bán thiệt hả? Tụi em ở đây quen chủ rồi. Chủ mới không biết tính sao nữa…',
      },
      plus: 5,                      // "Thôi, con giữ": người năn nỉ +plus, cả dãy +2
      // Người làm dãy được rủ theo: khả năng chịu theo theo tính cách (người bị trả giá lương thì bớt sour)
      follow: { cham: 0.95, thuong: 0.85, bieng: 0.65, sour: 0.2 },
      followLines: {
        ask: '“Chủ bán dãy rồi hả? Vậy {toi} tính sao đây chủ?”',
        yes: '{Ten}: “Dạ, chủ đi đâu {toi} theo đó!”',
        no: '{Ten}: “Thôi {toi} ở lại làm cho chủ mới, nhà {toi} gần đây. Chủ thông cảm nghen.”',
        stay: '{Ten} ở lại làm cho chủ mới.',
      },
      // Người làm quán thành người quen cũ: mở quán khu khác thì tới xin trước, giữ bậc (Hire.old), nhớ trong keep tháng
      oldKeep: 12,
      // Ngày giao: hàng xóm chính khu đó tiễn (c4-ban-tien), thân +close
      tien: {
        close: 3,
        dh: { face: 'coHoa', who: 'Cô Hoa', say: 'Cô Hoa gói sẵn hộp cơm tấm sườn bì chả, dúi vô tay: “Ăn đi con, đi đâu thì đi, nhớ đường về đây ăn cơm. Tụi nhỏ bên dãy cô vẫn để mắt giùm cho.”', thank: 'Dạ con cảm ơn cô Hoa' },
        kcn: { face: 'chuLam', who: 'Chú Lâm', say: 'Chú Lâm dựng xe ôm trước cổng: “Lên chú chở ra đầu đường, khỏi tiền. Mai mốt quay lại khu này nhớ kêu chú, tổ trưởng mấy xưởng chú quen hết.”', thank: 'Dạ con cảm ơn chú Lâm' },
        tt: { face: 'chiTram', who: 'Chị Trâm', say: 'Chị Trâm ghé qua giờ nghỉ trưa, đưa tấm thiệp tự viết: “Chị quen em mới thấy làm chủ trọ mà tử tế vậy. Đi đâu cũng nhớ giữ cái tử tế đó nha.”', thank: 'Dạ em cảm ơn chị Trâm' },
        tx: { face: 'chuHai', who: 'Chú Hai', say: 'Chú Hai đứng ở xe ốc, vẫy vẫy cái vá: “Thôi con đi đâu thì đi, nhớ ghé ăn ốc nghen. Chủ mới cũng được, mà chú quen con hơn.”', thank: 'Dạ con cảm ơn chú Hai' },
      },
      // Anh Quân tới hỏi (c4-quan-hoi): giữ đủ 6 tháng mà tháng trước dãy lỗ; hỏi lại cách every tháng
      quanHoi: { every: 4 },
    },
    // Mua lại khu đã bán (Bước 2): giá gốc × rate, làm lại từ đầu (quán cấp 0, người thuê mới, còn vài người cũ chào), không có bàn giao.
    //   Chủ mới gửi anh Quân bán lại (Trọ Xanh: chị Diễm, Ổ Mây dời đi). Người ở sẵn không có bạn giá rẻ, không có phòng nợ cũ.
    resale: {
      rate: 1.1, oldMax: 2,
      owner: 'anhQuan', ownerName: 'Anh Quân', why: 'chủ mới gửi bán lại',
      line: 'Chủ mới làm không quen, nhờ em bán lại. Giá có nhích chút xíu, mà chủ trọ rành khu này rồi, khỏi lo.',
      greet: ['Ủa, chủ cũ về rồi hả!', 'Chủ cũ quay lại kìa mọi người ơi!', 'Biết ngay chủ trọ nhớ tụi em mà!'],
      tx: { owner: 'chiDiem', ownerName: 'Chị Diễm', why: 'Ổ Mây dời qua cơ sở gần ga',
        line: 'Bên em mở cơ sở mới sát ga metro, dãy này em để lại. Anh chị mua lại thì em giữ giá này, giấy tờ sạch hết.' },
    },
    list: {
      hem47: { name: 'Hẻm 47', short: 'Hẻm 47', map: { x: 98, y: 70 } },
      dh: {
        name: 'Làng Đại Học', short: 'Làng ĐH', roomPrefix: 'D', rep: 3, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 160, y: 30 },
        types: { 'sinh-vien': 4, 'nghe-si': 1.5, streamer: 1.2 }, typeOther: 0.35,
        rules: {
          seasons: [
            { id: 'nhapHoc', name: 'Mùa nhập học', months: [8, 9], viewers: 3, price: 1.1, note: 'người xem đông gấp 3, chịu giá cao hơn 10%' },
            { id: 'thi', name: 'Mùa thi', months: [12, 6], quiet: -2, note: 'ở cạnh người ồn thì sinh viên buồn thêm' },
            { id: 'he', name: 'Hè', months: [6, 7], viewers: 0.6, note: 'sinh viên về quê, ít người xem' },
          ],
          noisy: { types: ['streamer', 'nghe-si'], traits: ['hay-nhau', 'hieu-khach'] },
        },
        house: house('D', 4, 1600000, [['photo', '#c9c08f', 2], ['comTam', '#e9c9a0', 2], ['sachCu', '#a5c4b0', 3], ['troKhac', '#d8c8e0', 3]], PAINT.dh),
        sign: 'Nhà trọ Hoa Dầu',
        scene: {
          back: 'dh',
          neighbor: { id: 'coHoa', name: 'Cô Hoa', lot: 1, x: -40, open: [6, 21], lines: [
            'Cơm tấm sườn bì chả đây con ơi!', 'Đứa phòng D2 sắp ra trường rồi đó, con tính trước nha.',
            'Sinh viên ăn thiếu cô ghi sổ hết, cuối tháng trả.', 'Mùa thi tụi nhỏ thức khuya, cô bán tới khuya luôn.',
            'Hè về quê hết, cô bán ế lắm con.', 'Chạy deadline mà bụng đói thì sao chạy nổi!',
          ] },
          walk: { types: { 'sinh-vien': 6, 'nghe-si': 1, streamer: 1, 'van-phong': 0.5 }, bike: 0.35 },
        },
        sale: {
          price: 200000000, owner: 'coLien', ownerName: 'Cô Liên', why: 'về hưu, qua Úc ở với con',
          line: 'Sinh viên dễ thương lắm con, mà khuya là đàn hát, mùa hè thì về quê hết trơn. Cô già rồi, chạy không nổi.',
          dur: [40, 55], seed: { n: 5, types: ['sinh-vien'], poor: 2, dep: 0.6 },
          guests: 'Sinh viên (đông nhất), nghệ sĩ, streamer',
          season: 'Nhập học tháng 8–9 đông khách · mùa thi cần yên · hè tháng 6–7 vắng',
          good: 'Đông người xem, ít khi trống lâu', hard: 'Giá thấp, hay ồn khuya, ra trường là đi',
          handover: 'c4-ban-giao-dh',
        },
      },
      kcn: {
        name: 'Khu Công Nghiệp Bến Lúa', short: 'KCN Bến Lúa', roomPrefix: 'K', rep: 3, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 26, y: 80 },
        types: { 'cong-nhan': 4, shipper: 2, 'gia-dinh': 1.5 }, typeOther: 0.35,
        rules: {
          ask: 0.1,                                   // cuối tháng hay xin khất (lương về ngày 10)
          payday: { day: 10, chance: 0.9 },           // ngày 10 người đang nợ trả đủ
          seasons: [
            { id: 'tet', name: 'Tết về quê', months: [1], viewers: 0.5, note: 'công nhân về quê ăn Tết, ít người xem' },
            { id: 'sauTet', name: 'Sau Tết', months: [2], viewers: 1.6, note: 'công nhân mới lên thành phố tìm phòng' },
          ],
        },
        house: house('K', 4, 1700000, [['tapHoa', '#c9b48f', 2], ['comBinhDan', '#d9a48f', 2], ['phoiDo', '#b8c4a0', 2], ['coKhi', '#9aa3ad', 1]], PAINT.kcn),
        sign: 'Nhà trọ Bến Lúa',
        scene: {
          back: 'kcn',
          neighbor: { id: 'chuLam', name: 'Chú Lâm', lot: 1, x: -24, open: [5, 22], lines: [
            'Xe ôm đây! Đi xưởng nào chú chở!', 'Tổ trưởng xưởng may là bạn nhậu chú đó.',
            'Ngày 10 lương về, ai cũng vui, ai cũng trả nợ.', 'Tăng ca tới 10 giờ, chú đón về tận cổng.',
            'Tết là cả khu về quê, vắng hoe à.', 'Nghe nói xưởng bên kia sắp cắt người, lo ghê.',
          ] },
          walk: { types: { 'cong-nhan': 6, shipper: 1.5, 'gia-dinh': 1 }, shift: [6.2, 17.3] },
        },
        sale: {
          price: 180000000, owner: 'chuTam', ownerName: 'Chú Tâm', why: 'mệt rồi, bán về quê',
          line: 'Công nhân ở lâu, ít đòi hỏi. Mà lương về ngày 10, cuối tháng là khất. Tết về quê một lượt, có đứa không lên lại.',
          dur: [35, 50], seed: { n: 6, types: ['cong-nhan'], owe: 'K3', dep: 0.7 },
          guests: 'Công nhân (đông nhất), shipper, gia đình',
          season: 'Tăng ca về khuya quanh năm · lương về ngày 10 · Tết về quê đồng loạt',
          good: 'Ở lâu, ít đòi hỏi, ít review', hard: 'Hay khất, Tết trống phòng, cắt giảm là đi hàng loạt',
          handover: 'c4-ban-giao-kcn',
        },
      },
      tt: {
        name: 'Phố Trung Tâm', short: 'Phố TT', roomPrefix: 'T', rep: 3.5, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 114, y: 104 },
        types: { 'van-phong': 3, 'nuoc-ngoai': 3, 'cap-doi': 2 }, typeOther: 0.25,
        rules: {
          repSwing: 1.5, repPivot: 3.5,               // review khó: sao lên xuống mạnh gấp 1,5
          needs: [{ line: 'lam-mat', lv: 2, why: 'máy lạnh' }, { line: 'nuoc-nong', lv: 1, why: 'nước nóng' }, { shared: 'wifi', lv: 1, why: 'wifi' }],
          needGrief: 2,                               // thiếu một trong mấy món trên: −2 mỗi tháng (đòi hỏi cao)
          fixMul: 1.3,                                // sửa đồ đắt
        },
        house: house('T', 3, 3500000, [['tienLoi', '#e4e6ea', 3], ['caPheMoi', '#3d4658', 3], ['toaVP', '#8fb4cc', 7], ['tiemHoa', '#f0dccf', 3]], PAINT.tt),
        sign: 'Phòng trọ Phố Mới',
        scene: {
          back: 'tt',
          neighbor: { id: 'chiTram', name: 'Chị Trâm', lot: 2, x: 424, open: [7, 19], lines: [
            'Toà chị mới có công ty chuyển về, nhân viên cần chỗ ở gần lắm.', 'Em có phòng trống là báo chị nha.',
            'Khách bên chị khó tính, phòng phải sạch, wifi phải mạnh.', 'Sáng nào cũng kẹt xe trước toà, mệt ghê.',
            'Cà phê xe đẩy kia ngon lắm, em thử chưa?', 'Người nước ngoài thích chỗ yên, có ban công.',
          ] },
          walk: { types: { 'van-phong': 5, 'nuoc-ngoai': 2, 'cap-doi': 1.5, shipper: 1 } },
        },
        sale: {
          price: 320000000, owner: 'anhVinh', ownerName: 'Anh Vinh', why: 'đầu tư, bán lấy vốn làm chỗ khác',
          line: 'Khách ở đây trả cao mà khó tính lắm em. Thiếu máy lạnh, wifi chậm là lên mạng chê liền. Sửa gì cũng đắt.',
          dur: [60, 70], seed: { n: 3, types: ['van-phong', 'nuoc-ngoai'], dep: 1 },
          guests: 'Dân văn phòng, người nước ngoài, cặp đôi',
          season: 'Đều quanh năm · review lên xuống mạnh · sửa đồ đắt hơn',
          good: 'Một phòng bằng hai phòng nơi khác', hard: 'Sao khó giữ, sửa đắt, trống một tháng là mất to',
          handover: 'c4-ban-giao-tt',
        },
      },
      tx: {
        name: 'Trọ Xanh', short: 'Trọ Xanh', roomPrefix: 'X', built: { tang2: true }, sameAlley: true,
        travel: { hours: 0 }, visitHours: 0, map: { x: 117, y: 70, side: 'right' },   // tên ghi bên phải cho khỏi đè tên Hẻm 47
        house: { rooms: txRooms, start: start(txRooms, 1500000),
          lots: lots([['nhaHem', '#e8d2a8', 2], ['nuocMia', '#d9c3a0', 3], ['nhaHem', '#c9d6e0', 2], ['cuoiHem', '#b9b2a6', 1]]) },
        sign: 'Trọ Xanh',
        scene: {
          back: 'tx',
          neighbor: { id: 'chuHai', name: 'Chú Hai', lot: 1, x: 17, gate: true, open: [6, 22], lines: [
            'Dãy này chú xây bằng tiền dành dụm cả đời đó con.', 'Phòng X4 nắng chiều, mùa hè con cho thêm cái quạt nha.',
            'Mấy đứa ở đây dễ thương lắm, con thương tụi nó giùm chú.', 'Về quê chú trồng rau, nuôi gà, khỏi lo ai khất tiền.',
            'Hồi đó giành khách với con, giờ nghĩ lại thấy vui ghê.', 'Cái tên Trọ Xanh chú đặt theo màu sơn đó, nghe mát không?',
          ] },
          walk: { types: { 'sinh-vien': 2, 'van-phong': 2, 'cong-nhan': 1, shipper: 1.2, 'gia-dinh': 1 }, bike: 0.12 },
        },
        sale: {
          price: 180000000, owner: 'chuHai', ownerName: 'Chú Hai', why: 'già rồi, về quê ở với con cháu', needFlag: 'giu',
          line: 'Dãy chú mới xây, sáu phòng thôi mà sạch sẽ. Chú đi rồi, giao cho con là chú yên tâm nhứt.',
          dur: [65, 75], seed: { n: 3, types: ['van-phong', 'sinh-vien', 'shipper', 'cong-nhan', 'cap-doi'], dep: 0.8 },
          guests: 'Như hẻm 47 (cùng một dòng người xem)',
          season: 'Như hẻm 47 · metro chạy thì giá lên như dãy chính',
          good: 'Đi bộ là tới, khỏi đi lại · khu phố dùng chung · hết đối thủ', hard: 'Ít phòng nhất, không có mùa đông khách riêng',
          handover: 'c4-ban-giao-tx',
        },
      },
    },
  };
})();
