// Quán theo khu (KICH-BAN-QUAN.md). Bước 1A: quán cơm công nhân ở KCN Bến Lúa (lô comBinhDan trên cảnh khu, data/props.js).
//   js/systems/quan.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Cách B (người dùng chốt): giờ game giữ nguyên (1 ngày = 20 giây), quán theo DÒNG KHÁCH: giờ cao điểm dày, giờ vắng thưa;
//   chờ, ăn, trả tiền tính bằng giây thật.
DTC.data.quan = {
  // Cảnh trong quán nhìn từ trên xuống (js/gfx/quan-scene.js, place 'quan'). Toạ độ cảnh, đơn vị điểm game.
  bounds: { x0: 0, x1: 408, top: -18, bottom: 226 },   // quán vẽ 0–206; dư trên dưới cho thanh trên, thanh nút (vừa khít thấy hết quán)
  center: 204,                       // khung nhìn mặc định canh giữa quán
  narrow: 264, focus: 150,           // màn hình hẹp (điện thoại): thấy ít nhất 264 điểm bề ngang, khung nhìn quanh tủ cơm, hàng chờ; kéo ngang xem gian phải
  narrowTall: 180, focusTall: 178,  // điện thoại dọc: thấy ít nhất 180 điểm quanh tủ cơm, quầy thu, cửa (cảnh to hơn), kéo ngang xem hai bên

  com: {
    name: 'Quán Cơm Bình Dân', short: 'Quán cơm', prop: 'kcn', lotKind: 'comBinhDan',
    // Sang quán (tình huống q-di-nam): đã có dãy KCN đủ afterMonths tháng, đứng ở KCN từ ngày day; "Để suy nghĩ" quá maxAsk lần thì dì sang cho người khác
    buy: { price: 60000000, afterMonths: 1, day: 4, maxAsk: 2 },
    open: [10, 20.5],                // giờ mở cửa lúc đầu (bếp nâng cấp thì mở sáng từ 6h, ca đêm tới 23h: up.bep openFrom / openTo)
    // Dòng khách: mỗi giờ game bao nhiêu khách [từ giờ, tới giờ, khách / giờ]. Một giờ game ≈ 1,1 giây thật. Ngoài giờ mở cửa thì không tính
    flow: [[6, 7.5, 1.0], [7.5, 10, 0.3], [10, 11, 0.6], [11, 12.5, 4], [12.5, 13.5, 1.6], [13.5, 17, 0.4], [17, 18.5, 2.2], [18.5, 20.5, 0.8], [20.5, 22, 0.5], [22, 23, 0.9]],
    tenantMul: 0.04,                 // mỗi người thuê dãy KCN thêm 4% khách (người thuê cũng ra quán ăn)
    price: 30000,                    // giá một phần (sau: chọn 25k / 30k / 35k)
    // Nguyên liệu (người dùng muốn tự nhập lúc đầu, có người làm thì họ lo). Đơn vị kho = phần cơm.
    //   Mỗi phần cơm: 1 gạo + 1 món mặn (khách thích món nào thì lấy món đó, hết thì chọn món khác, hết hẳn thì bỏ đi) + 1 rau (thiếu thì khách chê).
    //   Đặt hàng: sáng mai deliverAt giờ chợ đầu mối giao. Thiếu gấp: chạy chợ mua liền, đắt hơn rushMul.
    //   life: để được mấy ngày kể cả ngày về (2 = hôm nay và mai, sáng ngày kia hư bỏ); 0 = không hư. max: chỗ chứa (tủ đông, thùng gạo).
    stock: {
      deliverAt: 6, rushMul: 1.2, cheapEnd: 25,   // từ ngày cheapEnd cuối tháng, công nhân hết tiền: thích trứng gấp đôi
      items: {
        gao:   { name: 'Gạo', pack: 'bao 10 ký', step: 'bao', n: 50, price: 170000, life: 0, max: 200, art: 'gao', color: '#f4f1ea' },
        thit:  { name: 'Thịt heo', pack: '2 ký', step: '2 ký', n: 10, price: 120000, life: 2, max: 40, art: 'thit', dish: 'Thịt kho trứng', like: 0.45, color: '#8a4a2a' },
        ca:    { name: 'Cá nục', pack: '2 ký', step: '2 ký', n: 10, price: 100000, life: 2, max: 40, art: 'ca', dish: 'Cá kho', like: 0.3, color: '#c9a06a' },
        trung: { name: 'Trứng', pack: 'vỉ 20 quả', step: 'vỉ', n: 10, price: 60000, life: 7, max: 60, art: 'trung', dish: 'Trứng chiên', like: 0.25, color: '#f2d36b' },
        rau:   { name: 'Rau, bí', pack: 'giỏ', step: 'giỏ', n: 20, price: 50000, life: 2, max: 60, art: 'raunha', side: true, color: '#6aa65a' },
      },
      start: { gao: 50, trung: 10, rau: 20 },   // dì Năm để lại khi sang quán
    },
    // Nâng cấp từng món (Bước 1B, người dùng muốn nhiều nâng cấp: quầy, bàn ghế…). Cấp 0 là đồ dì Năm để lại.
    //   Mỗi cấp: name, price, need (đã bán đủ bao nhiêu phần mới mở), fx (tác dụng, js/systems/quan.js Quan.fx gộp lại):
    //   fame = độ khang trang (mỗi điểm +1% khách) · patience / payWait = khách chịu chờ múc / chờ trả tiền thêm mấy giây ·
    //   tables = số bàn · scoop = mỗi lần bấm múc mấy phần · autoPay = khách tự quét mã trả sau mấy giây · autoClean = bàn dơ tự dọn sau mấy giây ·
    //   cook = nấu tối đa mấy phần một ngày (bếp + nồi cơm cộng lại) · store = kho chứa gấp mấy · life = thịt cá rau để thêm mấy ngày ·
    //   openFrom / openTo = mở cửa từ / tới giờ. Hình từng cấp: js/gfx/quan-art.js.
    up: [
      { id: 'ban', name: 'Bàn ghế', desc: 'Ngồi êm, quán đẹp, khách chịu chờ hơn.', levels: [
        { name: 'Bàn inox cũ, ghế nhựa xanh' },
        { name: 'Khăn bàn caro, ghế nhựa đỏ mới', price: 1500000, fx: { fame: 3 } },
        { name: 'Bàn inox sáng bóng, ghế đẩu inox', price: 4000000, need: 60, fx: { fame: 6, patience: 1 } },
        { name: 'Bàn gỗ, ghế đẩu gỗ', price: 9000000, need: 200, fx: { fame: 10, patience: 1 } },
        { name: 'Bàn gỗ sẫm, ghế tựa có nệm', price: 16000000, need: 500, fx: { fame: 15, patience: 2 } },
      ] },
      { id: 'soban', name: 'Số bàn', desc: 'Thêm bàn: giờ trưa đông không ai phải mua về vì hết chỗ.', levels: [
        { name: '4 bàn', fx: { tables: 4 } },
        { name: '5 bàn', price: 2000000, fx: { tables: 5 } },
        { name: '6 bàn', price: 3500000, need: 40, fx: { tables: 6 } },
        { name: '7 bàn', price: 5500000, need: 150, fx: { tables: 7 } },
        { name: '8 bàn', price: 8000000, need: 350, fx: { tables: 8 } },
        { name: '10 bàn (mở gian bên phải)', price: 12000000, need: 600, fx: { tables: 10 } },
        { name: '12 bàn', price: 18000000, need: 900, fx: { tables: 12 } },
        { name: '14 bàn (kín gian bên phải)', price: 26000000, need: 1300, fx: { tables: 14 } },
      ] },
      { id: 'tu', name: 'Tủ cơm', desc: 'Tủ tốt múc nhanh: một lần bấm múc được nhiều phần.', levels: [
        { name: 'Tủ kính cũ' },
        { name: 'Tủ kính mới, khung nhôm sáng', price: 2000000, fx: { fame: 3 } },
        { name: 'Tủ giữ nóng có đèn sưởi', price: 6000000, need: 80, fx: { fame: 5, scoop: 2 } },
        { name: 'Tủ inox dài 12 khay', price: 12000000, need: 250, fx: { fame: 8, scoop: 2, patience: 1 } },
        { name: 'Quầy buffet inox có đèn', price: 22000000, need: 600, fx: { fame: 12, scoop: 3, patience: 1 } },
      ] },
      { id: 'quay', name: 'Quầy thu ngân', desc: 'Thu tiền gọn: khách chịu đứng chờ lâu hơn, có mã QR thì khách tự trả.', levels: [
        { name: 'Bàn gỗ, hộp tiền' },
        { name: 'Két sắt nhỏ, máy tính bỏ túi', price: 1500000, fx: { payWait: 3 } },
        { name: 'Máy tính tiền in hoá đơn', price: 4000000, need: 60, fx: { payWait: 5, fame: 2 } },
        { name: 'Mã QR chuyển khoản', price: 9000000, need: 200, fx: { payWait: 5, fame: 3, autoPay: 3 } },
        { name: 'Quầy mới, màn hình gọi số', price: 18000000, need: 500, fx: { payWait: 6, fame: 6, autoPay: 1.2 } },
      ] },
      { id: 'bep', name: 'Bếp', desc: 'Bếp lớn nấu được nhiều phần mỗi ngày, mở thêm giờ bán sáng và ca đêm.', levels: [
        { name: 'Bếp gas 2 lò', fx: { cook: 30 } },
        { name: 'Bếp gas 3 lò', price: 3000000, fx: { cook: 45 } },
        { name: 'Bếp 4 lò, máy hút khói', price: 8000000, need: 100, fx: { cook: 60, fame: 3, openFrom: 6 } },
        { name: 'Bếp công nghiệp', price: 18000000, need: 300, fx: { cook: 90, fame: 3, openFrom: 6, openTo: 23 } },
        { name: 'Bếp inox lớn, tủ hấp', price: 30000000, need: 700, fx: { cook: 130, fame: 6, openFrom: 6, openTo: 23 } },
      ] },
      { id: 'noi', name: 'Nồi cơm', desc: 'Nồi to nấu thêm cơm mỗi ngày.', levels: [
        { name: 'Nồi cơm điện 5 lít' },
        { name: 'Nồi cơm điện 10 lít', price: 1000000, fx: { cook: 10 } },
        { name: 'Nồi cơm công nghiệp', price: 4000000, need: 80, fx: { cook: 25, fame: 1 } },
        { name: 'Tủ nấu cơm 12 khay', price: 10000000, need: 250, fx: { cook: 45, fame: 2 } },
      ] },
      { id: 'kho', name: 'Tủ đông, kho', desc: 'Chứa nhiều nguyên liệu hơn, thịt cá rau để lâu hơn.', levels: [
        { name: 'Thùng xốp ướp đá' },
        { name: 'Tủ mát', price: 3000000, fx: { store: 1.5, life: 1 } },
        { name: 'Tủ đông 2 cánh', price: 7000000, need: 100, fx: { store: 2, life: 2 } },
        { name: 'Kho lạnh nhỏ', price: 15000000, need: 300, fx: { store: 3, life: 4 } },
      ] },
      { id: 'quat', name: 'Quạt, máy lạnh', desc: 'Quạt đứng đặt trên sàn, bấm Bố trí để kéo tới chỗ khách ngồi. Mát thì khách chịu chờ, quán đông hơn.', levels: [
        { name: 'Chưa có quạt' },
        { name: 'Một quạt đứng', price: 600000, fx: { patience: 1, fame: 2, fans: 1 } },
        { name: 'Ba quạt đứng', price: 2500000, fx: { patience: 2, fame: 4, fans: 3 } },
        { name: 'Sáu quạt hơi nước (mát xa hơn)', price: 5500000, need: 150, fx: { patience: 3, fame: 7, fans: 6, fanR: 40 } },
        { name: 'Máy lạnh', price: 15000000, need: 400, fx: { patience: 5, fame: 12, cold: 1 } },
      ] },
      { id: 'tra', name: 'Trà đá', desc: 'Trà đá miễn phí: khách vừa uống vừa chờ.', levels: [
        { name: 'Bình nhựa' },
        { name: 'Thùng inox có vòi', price: 500000, fx: { patience: 1, fame: 2 } },
        { name: 'Tủ nước mát miễn phí', price: 3000000, need: 80, fx: { patience: 2, fame: 4 } },
      ] },
      { id: 'rua', name: 'Chỗ rửa chén', desc: 'Rửa nhanh thì bàn dơ tự được dọn, đỡ phải bấm.', levels: [
        { name: 'Thau nhôm' },
        { name: 'Bồn rửa inox', price: 1500000, fx: { autoClean: 10 } },
        { name: 'Bồn 2 ngăn, kệ úp chén', price: 4000000, need: 80, fx: { autoClean: 6 } },
        { name: 'Máy rửa chén', price: 12000000, need: 300, fx: { autoClean: 2.5, fame: 3 } },
      ] },
      { id: 'thungrac', name: 'Thùng rác', desc: 'Có chỗ bỏ rác thì khách ít xả rác xuống sàn, đỡ phải đi nhặt.', levels: [
        { name: 'Một thùng rác cạnh cửa' },
        { name: 'Thùng rác nhỏ khắp quán', price: 800000, fx: { litter: 0.6 } },
        { name: 'Thùng đạp chân, bảng "Giữ vệ sinh chung"', price: 3000000, need: 150, fx: { litter: 0.35, fame: 2 } },
      ] },
      { id: 'bang', name: 'Bảng hiệu, thực đơn', desc: 'Bảng đẹp thì người đi ngang ghé vô (trong quán lẫn ngoài mặt tiền).', levels: [
        { name: 'Bảng phấn viết tay' },
        { name: 'Bảng in có hình món', price: 1500000, fx: { fame: 4 } },
        { name: 'Hộp đèn sáng', price: 5000000, need: 60, fx: { fame: 8 } },
        { name: 'Bảng LED chạy chữ', price: 12000000, need: 250, fx: { fame: 14 } },
      ] },
      { id: 'san', name: 'Tường, sàn', desc: 'Quán sạch sáng thì khách quý.', levels: [
        { name: 'Gạch bông cũ, tường ố' },
        { name: 'Sơn lại tường', price: 1500000, fx: { fame: 3 } },
        { name: 'Lát gạch men trắng', price: 5000000, need: 100, fx: { fame: 6 } },
        { name: 'Ốp gạch, đèn LED', price: 12000000, need: 300, fx: { fame: 10 } },
      ] },
      { id: 'trangtri', name: 'Trang trí', desc: 'Cây xanh, tivi xem bóng đá, bể cá: khách ngồi vui.', levels: [
        { name: 'Chưa trang trí' },
        { name: 'Chậu cây xanh', price: 400000, fx: { fame: 2 } },
        { name: 'Tivi xem bóng đá', price: 4000000, need: 100, fx: { fame: 5, patience: 1 } },
        { name: 'Bể cá cảnh', price: 8000000, need: 250, fx: { fame: 8, patience: 1 } },
      ] },
      // Bước 5A: cần hạng quán (rank). Trước giờ trưa người dọn rửa đẩy xe chở cơm vô cổng xưởng bán (cart), không chiếm bàn
      { id: 'xe', name: 'Xe giao cơm', desc: 'Trước giờ trưa người dọn rửa đẩy xe chở cơm vô tận cổng xưởng bán, không chiếm bàn. Hôm nào không có người dọn rửa thì xe nằm nhà.', levels: [
        { name: 'Chưa có xe giao' },
        { name: 'Xe đẩy inox có dù', price: 6000000, need: 400, rank: 3, fx: { deliver: 15 } },
        { name: 'Xe ba gác máy, thùng giữ nóng', price: 15000000, need: 1000, rank: 4, fx: { deliver: 25, fame: 2 } },
      ] },
    ],
    // Hạng quán (Bước 5A): nâng đủ bao nhiêu cấp (cộng mọi món) và bán đủ bao nhiêu phần. Hạng mở món nâng cấp (up … rank) và chuyện (hợp đồng xưởng từ hạng 4)
    rank: [
      { name: 'Quán cũ dì Năm', up: 0, n: 0 },
      { name: 'Quán sạch sẽ', up: 8, n: 150 },
      { name: 'Quán đông khách', up: 16, n: 500 },
      { name: 'Quán có tiếng', up: 26, n: 1200 },
      { name: 'Quán cơm số một KCN', up: 36, n: 2500 },
    ],
    // Xe giao cơm: giờ đi (at), giờ về (back); khách ở xưởng mỗi ngày bằng deliver × demand (ngẫu nhiên)
    cart: { at: 10.5, back: 12, demand: [0.8, 1] },
    // Hợp đồng suất ăn với xưởng (Bước 5B, tình huống q-hop-dong-xuong). Từ hạng quán rank, mỗi hạng ký tối đa max[hạng] xưởng.
    //   Đứng ở KCN từ ngày day thì quản đốc xưởng còn trống tới hỏi (mỗi tháng một lần). Ký: mỗi ngày giao n suất lúc at giờ (lấy kho, tính vào phần nấu),
    //   giá price, cuối tháng xưởng trả một lần; ký months tháng. Mặc cả lên haggle: haggleP khả năng chịu, không thì họ đi (chờ cool tháng).
    //   Bếp không có ai nấu (mình không đứng quán, không có Phụ bếp) hay thiếu đồ thì giao thiếu; một tháng thiếu missMax lần là xưởng huỷ (chờ cool tháng).
    //   Quán nghỉ (Tết, ngập) thì xưởng cũng nghỉ, không tính thiếu.
    deal: { rank: 4, max: { 4: 1, 5: 2 }, day: 3, at: 10, price: 22000, haggle: 25000, haggleP: 0.5, months: 3, missMax: 3, cool: 3,
      firms: [
        { id: 'may', name: 'Xưởng may Thành Công', boss: 'chị Hoa quản đốc', xung: 'chị', n: 30 },
        { id: 'giay', name: 'Xưởng giày Phú Mỹ', boss: 'anh Tín quản đốc', xung: 'anh', n: 25 },
      ] },
    // Bố trí (Bước 1C, js/gfx/quan-scene.js): kéo bàn (cả 4 ghế) và quạt đứng. Toạ độ trong quán (rộng 408, gian bên phải từ x 252)
    layout: {
      tables: [[32, 124], [78, 124], [32, 162], [78, 162], [124, 124], [124, 162], [32, 86], [78, 86], [270, 124], [316, 124], [270, 162], [316, 162], [362, 124], [362, 162]],   // chỗ mặc định, theo thứ tự mở (Số bàn); 9–14 ở gian bên phải
      fans: [[55, 132], [101, 132], [55, 172], [101, 172], [293, 132], [293, 172]],   // quạt đứng (chân quạt), theo thứ tự mở (Quạt: 1 / 3 / 6 cây)
      fanBox: [-6, -4, 13, 6],         // chân quạt chiếm chỗ trên sàn (chắn lối, không đặt chồng bàn)
      seats: [[-6, -4, 'down'], [6, -4, 'down'], [-6, 17, 'up'], [6, 17, 'up']],   // ghế quanh bàn
      foot: [-16, -14, 32, 36],        // chỗ một bàn chiếm (cả ghế): hai bàn không được chồng nhau
      block: [-14, 0, 28, 11],         // mặt bàn chắn lối đi
      zones: [[14, 72, 168, 120], [252, 72, 142, 120]],   // khu đặt bàn (x, y, rộng, cao): gian trái, gian bên phải (giữa là lối khách xếp hàng, ra quầy, ra cửa)
      reserve: [[96, 72, 30, 14], [126, 72, 64, 36], [176, 72, 18, 82], [204, 72, 46, 56], [188, 140, 62, 56]],   // chừa: lối mình ra khỏi tủ cơm (đi nhặt rác), trước tủ cơm, hàng chờ múc, hàng chờ trả tiền, lối ra cửa
      fanZone: [18, 92, 374, 96],      // chân quạt đặt được trong khung này (x, y, rộng, cao)
      fanR: 34,                        // quạt đứng mát tới bấy nhiêu điểm (quạt hơi nước: fx.fanR)
      hot: [4, 5, 6, 7],               // tháng nóng: ghế không có quạt thì khách chê
      hotLoss: 0.2,                    // tất cả ghế đều nóng thì −20% khách
      hotEat: 0.75,                    // ngồi chỗ nóng ăn vội
    },
    // Rác dưới sàn: khách ăn xong có khi xả rác cạnh ghế (khăn giấy, ly nhựa, tăm…), khách mua về có khi vứt bao ni lông ở lối ra.
    //   Chưa có người làm thì mình phải rời tủ cơm đi nhặt (lúc đó không ai múc cơm, thu tiền); có người làm thì họ nhặt (bước sau).
    //   Rác nằm lại qua ngày (lưu trong state.quan.trash). Mỗi miếng rác bớt loss khách, tối đa max miếng.
    trash: { drop: 0.3, take: 0.12, loss: 0.02, max: 12, near: 22, say: 0.35, pick: 0.45 },
    // Người làm (Bước 2, js/systems/quan-staff.js; tìm người bằng Tìm người làm: data/hire.js roles 'q-…'). Mỗi việc một người,
    //   lương trả cuối tháng theo ngày làm (sổ nhóm 'quan'). Làm theo giờ mở cửa. Tác dụng × bậc tay nghề × tính cách (data/staff.js moods).
    //   gap: mấy giây (thật) làm xong một khách (múc / thu), clean: dọn một bàn, pick: nhặt một miếng rác (người thường; chia cho hiệu quả).
//   Giờ trưa khách vào gần một người mỗi giây. Đóng cửa mà còn khách trong quán thì làm cho xong rồi về. Không có ai thì mình tự làm như cũ.
    staff: {
      roles: [
        { id: 'q-muc', name: 'Phụ bếp', wage: 3000000, gap: 0.8, spot: [163, 50], fx: ['Đứng tủ cơm múc cơm cho khách xếp hàng'] },
        { id: 'q-thu', name: 'Thu ngân', wage: 2500000, gap: 0.7, spot: [222, 48], fx: ['Đứng quầy thu tiền khách ăn xong'] },
        { id: 'q-don', name: 'Dọn rửa', wage: 2000000, clean: 1.0, pick: 0.5, spot: [196, 178], fx: ['Dọn bàn dơ, đi nhặt rác dưới sàn', 'Có xe giao cơm thì trước trưa đẩy xe vô xưởng bán'] },
      ],
      fast: 1.25,                      // nét riêng Tay chân lanh lẹ: làm nhanh hơn chừng này
      // Mệt (Bước 2C): mỗi ngày làm +day (× mood: chăm 0,85 · biếng 1,3; quán hôm qua đông thêm tới busy phần → × (1 + busyMul)), ngày nghỉ −rest.
      //   Từ slow trở lên làm chậm dần, tới 100 thì chậm slowMax. Từ sick mỗi ngày sickP khả năng xin nghỉ hôm đó. Cuối tháng từ quit thì quitP khả năng nghỉ việc.
      //   Mặc định mỗi tuần nghỉ một ngày (week ngày một lần, cả quán nghỉ chung một ngày); mình bỏ ngày nghỉ được (làm cả tháng), hoặc cho về nghỉ hôm nay.
      tired: { day: 9, busy: 60, busyMul: 0.5, rest: 70, mood: { cham: 0.85, thuong: 1, bieng: 1.3 }, slow: 50, slowMax: 0.35, sick: 75, sickP: 0.2, quit: 90, quitP: 0.35, week: 7 },
      // Người thuê dãy KCN xin phụ quán (tình huống q-lam-them): lương = giá gốc × bậc × wageMul, trừ vào tiền phòng; vui thêm happy;
      //   mỗi ngày tangCa khả năng xưởng tăng ca nên không tới; mệt hơn (làm hai nơi) × tired. Mỗi tháng ask khả năng có người xin khi quán còn thiếu việc.
      tenant: { types: ['cong-nhan'], wageMul: 0.6, happy: 3, tangCa: 0.1, tired: 1.2, ask: 0.5, day: 5 },
    },
    // Vắng chủ (Bước 2B): mình không đứng trong quán mà có Phụ bếp đi làm + (Thu ngân hoặc mã QR) thì người làm bán giùm.
    //   mul: khách so với lúc mình đứng · cook: bậc phụ bếp ăn theo (×(1 − cook + cook × hiệu quả)) · noDon: thiếu người dọn (chưa có bàn tự dọn) ×
    //   pick: mỗi khách người dọn nhặt một miếng rác (× hiệu quả) · litter: không người dọn thì rác ×
    //   Phụ bếp tự đặt hàng mỗi tối orderAt giờ (đủ khách ước lúc vắng chủ + 10%), chừa reserve tiền; Tập sự đặt dư rookie (dễ hư)
    away: { mul: 0.8, cook: 0.3, noDon: 0.85, pick: 0.5, litter: 0.5, orderAt: 19, reserve: 1000000, rookie: 1.25 },
    // Ghi sổ tới ngày lương (Bước 3A, KICH-BAN-QUAN.md A8): cuối tháng công nhân hết tiền, xin ghi sổ tới ngày payday lương về.
    //   Khách xin ghi sổ: từ ngày from mỗi khách base + step × (ngày − from) (ngày 30: 21%); đầu tháng trước ngày lương: early. quen: phần là khách quen.
    //   Luật mình đặt (state.quan.tabRule, thu ngân / người làm cũng theo): 'all' cho ghi hết · 'quen' chỉ khách quen · 'khong' không ghi sổ.
    //   Bị từ chối: cash phần ráng trả tiền mặt, còn lại bỏ đi (mất khách).
    //   Ngày lương: mỗi người (ăn 1–4 phần) [trả đủ, trả nửa], còn lại nghỉ việc biến mất. pay: thường · cut: xưởng vừa cắt giảm (kcn-cat-giam tháng đó
    //   hoặc tháng trước) thì hỏi mình (tình huống q-so-no): xoá sổ (quán đông ×xoaMul tháng này và tháng sau) · ai trả được thì trả (cut) ·
    //   đòi cho đủ (doi, quán mang tiếng ×doiMul tháng này)
    tab: { payday: 10, from: 22, base: 0.05, step: 0.02, early: 0.18, quen: 0.45, cash: 0.5,
      pay: { quen: [0.85, 0.1], la: [0.65, 0.15] }, cut: { quen: [0.45, 0.25], la: [0.25, 0.25] }, doi: { quen: [0.6, 0.25], la: [0.5, 0.25] },
      xoaMul: 1.1, doiMul: 0.85 },
    // Gắn với người thuê (Bước 3B, KICH-BAN-QUAN.md A9).
    //   Bao cơm tháng (state.quan.plan): bật trong bảng quán thì người thuê dãy KCN đăng ký (liền lúc bật và đầu mỗi tháng; join theo kiểu người,
    //   hài lòng từ minHappy). Mỗi ngày lunch giờ quán múc sẵn phần cho họ (lấy kho, tính vào phần nấu), giá × price; quán đóng (mình không đứng,
    //   thiếu người làm) hay hết món thì hụt bữa, không tính tiền. Cuối tháng thu chung với tiền phòng. Hài lòng +happy; hụt từ missBad bữa thì −1
    //   mỗi missStep bữa (tới −3).
    plan: { price: 0.85, lunch: 11.5, join: { 'cong-nhan': 0.6, other: 0.3 }, minHappy: 30, happy: 3, missBad: 3, missStep: 2 },
    // Quán đông thì dãy đông: trung bình 7 ngày bán đủ viewFull phần thì người hỏi thuê dãy KCN × (1 + view)
    view: 0.3, viewFull: 40,
    // Chuyện ở quán (q-gap-nhau, q-to-tinh, q-gianh-ban, data/situations.js): đứng ở KCN từ ngày storyDay, mỗi tháng story khả năng có một chuyện
    story: 0.5, storyDay: 6,
    // Tình huống của quán (Bước 4A, data/situations.js q-…, { quan: … }; js/systems/quan.js sitEffect). Hiệu ứng tạm state.quan.mods:
    //   rate = khách × · price = giá phần + · meat = giá thịt × · less = khách ít chọn thịt · shut = đóng cửa (người làm nghỉ không tính công).
    sits: {
      tangCa: { full: 40, half: 20, solo: 25, good: 1.1, bad: 0.9, days: 7 },   // xưởng đặt suất: thiếu Phụ bếp thì một mình múc tối đa solo phần
      thit: { meat: 1.4, days: 30, up: 3000, upRate: 0.9, less: 0.4, lessRate: 0.95, keepRate: 1.05 },
      toc: { doiRate: 0.95, caiRate: 0.8, xinRate: 1.03, days: 7, caiDays: 14 },
      veSinh: { need: { rua: 1, thungrac: 1, kho: 1 }, trash: 3, fine: 2000000, again: 3000000, fix: 7, bad: 0.85, good: 1.1, goodDays: 30 },
      ngat: { feed: 400000, tab: 15, rate: 1.05, days: 14 },
      ngap: { rain: 0.5, cart: 250000, deliver: 15, rate: 1.05, days: 7 },
      tet: { days: 14, sell: 0.35, after: 1.1, afterDays: 14 },
      sauTet: { ban: 800000, banRate: 1.35, nguoi: 1200000, nguoiRate: 1.3, keRate: 1.15, days: 14, keDays: 7 },
      diNam: { cook: 300000, rate: 1.2, gift: 500000, giftRate: 1.05, days: 7 },
      // Bước 4B, chị Lụa (đã mở quán cơm ở cổng dãy KCN, chuỗi sp-lua; tình huống q-lua khi mình có quán và đứng ở KCN):
      //   'bep' về làm Phụ bếp bậc tier, lương = lương bậc đó × bepWage, khách theo chị × bepMul · 'hun' chị nấu không lương, khách × hunMul,
      //   cuối tháng chia share lời (lỗ thì chị góp bù share) · 'comp' quán chị ở cổng giành khách × compMul, mỗi tháng chị bớt vui feud,
      //   q-chi-lua: chị giảm giá → giảm theo war.cut · giữ giá (khách × war.rate, quán khang trang từ war.fame thì × war.fameRate) · rủ hùn (được khi giận < hunMax)
      //   q-dau-bep(-lua): quán khác rủ Phụ bếp: tăng lương × raise · để đi · nhờ chị Lụa nấu tạm tam ngày
      lua: { tier: 2, bepWage: 0.8, bepMul: 1.1, hunMul: 1.15, share: 0.5, compMul: 0.85, feud: 2, hunMax: 3, happy: 8,
        war: { cut: 5000, rate: 0.8, fame: 15, fameRate: 0.95, days: 30 }, dauBep: { raise: 1.3, tam: 14 } },
      // Tên hiện trong bảng quán: [khách tăng, khách giảm, đóng cửa]
      names: { tangCa: ['Xưởng khen vụ giao suất tăng ca', 'Công nhân chê vụ giao thiếu suất'], thit: ['Thịt heo lên giá', 'Thịt heo lên giá'],
        toc: ['Khách khen chủ biết điều', 'Clip sợi tóc trong cơm'], vsOk: ['Giấy chứng nhận vệ sinh'], vsBad: ['Bị phạt vệ sinh', 'Bị phạt vệ sinh'],
        ngat: ['Tiếng quán có tâm'], ngapHom: ['Mưa ngập', 'Mưa ngập', 'Nghỉ vì ngập'], ngap: ['Vụ chở cơm vô xưởng'],
        tet: ['Tết', 'Tết vắng khách', 'Nghỉ Tết'], sauTetQuen: ['Khách nhớ quán bán Tết'], sauTet: ['Sau Tết người mới lên'], diNam: ['Dì Năm ghé quán'], luaWar: ['Chị Lụa giảm giá', 'Chị Lụa giảm giá'], luaTam: ['Chị Lụa nấu tạm'] },
    },
    // ----- Lầu ở ghép (người dùng chốt 23/12/2026: thuê theo giường, có chia ca, người ở có tên; js/systems/quan-lau.js) -----
    //   Quán lên hạng `rank` thì sửa lầu trên quán thành chỗ ở ghép cho công nhân: price, days ngày (quán vẫn bán).
    //   Giường tầng: beds giường lúc đầu (bunks giường tầng, mỗi cái 2 giường: dưới, trên). Mỗi người thuê một giường bedPrice / tháng.
    //   Chia ca (luật lầu, bật / tắt): một giường cho hai người khác ca (một ca ngày, một ca đêm), mỗi người splitPrice; ở chia ca thì hài lòng tụt.
    //   Người hỏi ở: mỗi ngày có chỗ trống thì ask.p có người tới (ask.from–to giờ), đứng trước cửa quán, đợi ask.wait giờ game rồi đi.
    //   happy: hài lòng lúc vào, mỗi tháng cộng base, chia ca split, lầu kín full; dưới leave thì cuối tháng dọn đi; quit khả năng tự đi (về quê, đổi xưởng).
    //   eat: mỗi người ở lầu thêm bao nhiêu phần khách quán (ăn cơm dưới quán).
    //   shifts: giờ đi làm (out: đi, về) và giờ ngủ (sleep) theo ca; giờ trong game chỉ chạy 6–24.
    lau: {
      rank: 3, price: 30000000, days: 5,
      beds: 6, bedPrice: 800000, splitPrice: 500000,
      ask: { p: 0.5, from: 8, to: 20, wait: 30, max: 2, splitOk: 0.65 },
      happy: { start: 60, base: 2, split: -6, full: -1, leave: 25, quit: 0.04, max: 85 },
      eat: 0.03,
      shifts: {
        ngay: { name: 'Ca ngày', share: 0.6, out: [6.6, 19.4], sleep: [21.8, 6.4] },
        dem:  { name: 'Ca đêm', share: 0.4, out: [18.4, 7.6], sleep: [8.6, 16.4] },
      },
      xuong: ['Xưởng may Phú Thịnh', 'Xưởng giày An Lạc', 'Xưởng điện tử KCN', 'Xưởng gỗ Bến Lúa', 'Xưởng bao bì số 3'],
      eatMax: 0.3,                   // người ở lầu làm quán đông thêm tối đa 30%
      hot: { months: [4, 5, 6, 7], cool: [-4, -1, 0], fan: -1, upper: -1 },   // tháng nóng: hài lòng theo cấp quạt (0 quạt đứng: trong tầm quạt fan, ngoài tầm cool[0]); giường trên sát mái thêm upper
      // Nâng cấp từng món (Bước 2). Cấp 0 là đồ có sẵn khi sửa lầu. fx: bunks số giường tầng · happy hài lòng mỗi tháng (cộng) · price cộng tiền giường /
      //   người (chia ca được 60%) · cool 0 quạt đứng | 1 quạt treo | 2 máy lạnh · ask người hỏi ở nhiều hơn · split bớt trừ ngủ chia ca ·
      //   winOk rèm che nắng (giường dưới cửa sổ) · quietOk ngủ không bị ồn (đầu cầu thang, giữa phòng) · wcOk sát nhà tắm hết mùi · lock tủ khoá (Bước 4: mất đồ)
      //   monthly: tiền điện / mạng mỗi tháng · rank: quán phải lên hạng này
      up: [
        { id: 'giuong', name: 'Giường tầng', desc: 'Thêm giường tầng: nhiều người ở hơn.', levels: [
          { name: '3 giường tầng (6 giường)', fx: { bunks: 3 } },
          { name: '4 giường tầng (8 giường)', price: 4000000, fx: { bunks: 4 } },
          { name: '5 giường tầng (10 giường)', price: 5500000, fx: { bunks: 5 } },
          { name: '6 giường tầng (12 giường)', price: 7000000, rank: 4, fx: { bunks: 6 } },
        ] },
        { id: 'nem', name: 'Nệm, chăn gối', desc: 'Ngủ êm thì ở lâu.', levels: [
          { name: 'Chiếu trải, gối cũ' },
          { name: 'Nệm mút, gối mới', price: 2000000, fx: { happy: 1 } },
          { name: 'Nệm cao su, chăn gối đồng bộ', price: 5000000, rank: 4, fx: { happy: 2, price: 50000 } },
        ] },
        { id: 'mat', name: 'Quạt, máy lạnh', desc: 'Tháng 4–7 lầu nóng hầm: quạt đứng chỉ mát mấy giường gần, máy lạnh mát hết.', levels: [
          { name: 'Một quạt đứng (kéo được khi Bố trí)', fx: { cool: 0 } },
          { name: 'Quạt treo tường từng giường', price: 3000000, monthly: 100000, fx: { cool: 1 } },
          { name: 'Máy lạnh hai cục', price: 14000000, rank: 4, monthly: 800000, fx: { cool: 2, happy: 1, price: 100000 } },
        ] },
        { id: 'tu', name: 'Tủ đồ', desc: 'Chỗ cất đồ riêng, đỡ lo mất đồ.', levels: [
          { name: 'Treo đồ lên thành giường' },
          { name: 'Kệ sắt để đồ', price: 1500000, fx: { happy: 1 } },
          { name: 'Tủ sắt có khoá từng người', price: 5000000, fx: { happy: 2, lock: 1 } },
        ] },
        { id: 'tam', name: 'Nhà tắm', desc: 'Sáng sớm, chiều tối ai cũng cần tắm.', levels: [
          { name: 'Xô gáo, cầu ngồi xổm' },
          { name: 'Vòi sen, bồn cầu bệt', price: 4000000, fx: { happy: 1 } },
          { name: 'Hai buồng tắm, máy nước nóng, quạt hút mùi', price: 10000000, rank: 4, monthly: 200000, fx: { happy: 2, wcOk: 1 } },
        ] },
        { id: 'giat', name: 'Giặt phơi', desc: 'Công nhân thay đồ bảo hộ mỗi ngày.', levels: [
          { name: 'Giặt tay, dây phơi' },
          { name: 'Máy giặt chung', price: 5000000, monthly: 150000, fx: { happy: 1 } },
          { name: 'Máy giặt, máy sấy, giàn phơi inox', price: 9000000, monthly: 250000, fx: { happy: 2, price: 30000 } },
        ] },
        { id: 'wifi', name: 'Wifi', desc: 'Có wifi thì nhiều người hỏi ở hơn.', levels: [
          { name: 'Không có wifi' },
          { name: 'Wifi chung', price: 1500000, monthly: 150000, fx: { happy: 1, ask: 0.25 } },
          { name: 'Wifi mạnh, hai cục phát', price: 3500000, monthly: 250000, fx: { happy: 2, ask: 0.45 } },
        ] },
        { id: 'rem', name: 'Rèm giường', desc: 'Kéo rèm là có góc riêng: ngủ chia ca đỡ ngại, ngủ ngày đỡ chói.', levels: [
          { name: 'Không rèm' },
          { name: 'Rèm vải từng giường', price: 2000000, fx: { happy: 1, split: 2, winOk: 1 } },
          { name: 'Rèm dày, đèn đọc sách, ổ sạc riêng', price: 5000000, fx: { happy: 2, split: 3, winOk: 1, quietOk: 1 } },
        ] },
      ],
      // Cảnh lầu (js/gfx/quan-lau-scene.js). Giường tầng đặt ở các ô `slots` (x trái, y chân giường); Bố trí kéo giường qua ô khác (ô có giường thì đổi chỗ).
      //   Ô có tag: win dưới cửa sổ (ca ngày +1 thoáng, ca đêm −2 chói vì ngủ ngày; có rèm thì hết trừ) · wc sát nhà tắm (−1, nhà tắm cấp 2 hết) ·
      //   stair đầu cầu thang (−1 người lên xuống, rèm dày hết) · mid giữa phòng (ca đêm −1 ồn lúc ngủ ngày, rèm dày hết) · gio gần cửa ban công (tháng nóng +2)
      //   tags: số cộng trừ ở `tagFx`. Quạt đứng (cấp quạt 0) đặt ở một trong fanSpots, giường có tâm trong tầm fanR thì mát hơn.
      bunkW: 40, lane: 100, lane2: 172, links: [108, 190, 272, 356],
      slots: [
        { id: 'A1', x: 84, y: 84, tags: ['wc'] }, { id: 'A2', x: 132, y: 84, tags: ['win'] }, { id: 'A3', x: 180, y: 84, tags: [] },
        { id: 'A4', x: 228, y: 84, tags: ['win'] }, { id: 'A5', x: 276, y: 84, tags: [] }, { id: 'A6', x: 324, y: 84, tags: ['stair'] },
        { id: 'M1', x: 130, y: 158, tags: ['mid', 'gio'] }, { id: 'M2', x: 210, y: 158, tags: ['mid'] }, { id: 'M3', x: 300, y: 158, tags: ['mid', 'gio'] },
      ],
      tagFx: {
        win: { name: 'Dưới cửa sổ', ngay: 1, dem: -2, ok: 'winOk', okName: 'rèm che' },
        wc: { name: 'Sát nhà tắm', ngay: -1, dem: -1, ok: 'wcOk', okName: 'quạt hút mùi' },
        stair: { name: 'Đầu cầu thang', ngay: -1, dem: -1, ok: 'quietOk', okName: 'rèm dày' },
        mid: { name: 'Giữa phòng, người qua lại', ngay: 0, dem: -1, ok: 'quietOk', okName: 'rèm dày' },
        gio: { name: 'Gần cửa ban công, có gió', hot: 2 },
      },
      fanSpots: [[270, 128], [110, 128], [190, 128], [316, 176], [60, 176], [232, 176]], fanR: 84,
      stairs: [388, 120], mat: [8, 134, 88, 30], bath: [4, 38, 68, 74], doors: [[122, 196], [288, 196]], balcony: 186,
      lines: {
        hoi: ['Chị ơi trên lầu còn giường không? Em làm xưởng gần đây.', 'Nghe nói trên quán có chỗ ở ghép, còn trống không anh?', 'Cho em hỏi giường bao nhiêu một tháng?', 'Em mới lên làm, đang kiếm chỗ ngủ gần xưởng.'],
        chiaCa: ['Ở chia ca cũng được, em làm ca {ca}.', 'Rẻ là được, chia ca em chịu.'],
        rieng: ['Em muốn giường riêng, ngủ chung ca không quen.', 'Chia ca thì thôi, em ngủ không yên.'],
        o: ['Mệt quá, ngủ chút rồi đi làm.', 'Cơm dưới quán ngon, ăn no rồi lên ngủ.', 'Giường êm hơn chỗ cũ nhiều.', 'Tháng này tăng ca, mệt mà có tiền.'],
        chiaCaTe: ['Giường còn ấm hơi người ta…', 'Ngủ chung giường lệch ca, kỳ kỳ.'],
        tam: ['Ai trong đó lẹ lẹ giùm, trễ ca rồi!', 'Xếp hàng tắm mỏi chân luôn.', 'Nhà tắm một buồng mà mười người…'],
        nau: ['Nấu gói mì cho đỡ đói.', 'Nồi cơm điện của tui đó nha!', 'Thơm quá, nấu gì vậy?'],
        khach: ['Bạn cùng quê lên chơi chút rồi về.', 'Ê, nhỏ tiếng thôi, ca đêm đang ngủ.', 'Mai mày lên chơi tiếp nha.'],
        truong: ['Ai xả rác thì tự dọn nha!', 'Vòi nước rỉ, để em gọi thợ.', 'Phòng sạch sẽ chủ mới vui.'],
      },
      // ----- Bước 3: việc hằng ngày, luật lầu, trưởng lầu (vắng chủ) -----
      // Việc: rác (vỏ mì, chai nước, bọc nilon) rơi trên sàn theo số người ở, tối đa max; đồ hư (vòi nước, bóng đèn, quạt) mỗi ngày có
      //   khả năng p, sửa tốn cost. Mình đứng trên lầu bấm rác để dọn, bấm đồ hư để sửa (hay chip Dọn rác / Sửa ở góc trái dưới).
      //   Hài lòng cuối tháng: rác trung bình mỗi ngày (đếm lúc sáng) từ mess[i][0] thì cộng mess[i][1]; dưới clean thì +cleanV.
      //   Đồ hư: cứ brokenPer ngày còn hư thì −1 (tối đa brokenMax mỗi món); quạt hư tháng nóng gấp đôi.
      chores: {
        rac: { perPerson: 0.35, max: 10 },
        fix: {
          voi: { name: 'Vòi nước rỉ', p: 0.05, cost: 80000 },
          den: { name: 'Bóng đèn tuýp hư', p: 0.04, cost: 40000 },
          quat: { name: 'Quạt hư', p: 0.04, cost: 150000, cool: [0, 1] },   // có máy lạnh thì thôi
        },
        mess: [[4, -3, 'Lầu bừa rác'], [2, -2, 'Lầu hơi bừa'], [1, -1, 'Rác lâu lâu không ai dọn']], clean: 0.6, cleanV: 1,
        brokenPer: 3, brokenMax: 3,
      },
      // Luật lầu (bảng tab Lầu). Mỗi luật hai lựa chọn; số: happy hài lòng mỗi tháng, ask người hỏi ở (cộng thêm), eat nhân phần ăn dưới quán,
      //   rac nhân rác, demNoisy ca đêm ngủ ngày bị ồn (rèm dày hết), safe ít mất đồ (Bước 4).
      rules: {
        cua: { name: 'Cửa cầu thang', opts: {
          mo: { name: 'Để mở', note: 'Ai về giờ nào cũng được.' },
          khoa: { name: 'Khoá 23h', happy: -1, ask: -0.1, safe: 1, note: 'An toàn, ít mất đồ; về trễ phải gọi cửa nên có người cằn nhằn.' },
        } },
        nau: { name: 'Nấu ăn trên lầu', opts: {
          cam: { name: 'Cấm nấu', note: 'Người ở ăn cơm dưới quán.' },
          cho: { name: 'Cho nấu', happy: 2, ask: 0.15, eat: 0.5, rac: 1.6, note: 'Người ở tiết kiệm được, thích lắm; mà ăn dưới quán ít hẳn, rác nhiều, dễ chập điện.' },
        } },
        khach: { name: 'Người quen tới chơi', opts: {
          cam: { name: 'Không cho', note: 'Lầu yên, chỉ người ở.' },
          cho: { name: 'Cho tới chơi', happy: 1, ask: 0.1, rac: 1.3, demNoisy: -1, note: 'Vui, bạn bè giới thiệu thêm người; mà ồn, ca đêm khó ngủ ngày, rác nhiều.' },
        } },
      },
      // Trưởng lầu: nhờ một người ở trông giùm, trừ discount tiền giường. Mỗi sáng dọn rác (dọn được care phần), đồ hư thì gọi thợ (tiền × fixMul),
      //   mình không có mặt mà có người hỏi ở thì nhận giùm sau askAfter giờ (giường hợp mới nhận). care: siêng 0,9–1 · thường 0,6–0,8 · lười 0,3–0,5.
      truong: { discount: 300000, happy: 1, fixMul: 1.3, askAfter: 2,
        care: { sieng: [0.9, 1], thuong: [0.6, 0.8], luoi: [0.3, 0.5] }, careP: { sieng: 0.3, thuong: 0.5, luoi: 0.2 },
        careName: { sieng: 'siêng, dọn sạch trơn', thuong: 'dọn cũng được', luoi: 'lười, dọn qua loa' } },
      // ----- Bước 4: tình huống lầu (data/situations.js 'lau-…', js/systems/quan-lau.js sitOk / weight / sitEffect / text) -----
      //   happy: [người dính chuyện, cả lầu] cộng thẳng vào hài lòng. min: số người ở ít nhất.
      sits: {
        // Mất đồ: cửa khoá 23h ×khoa, tủ khoá ×lock, có camera ×cam; đền nửa giá món mất; kệ thì người mất leaveP bỏ đi
        matDo: { min: 3, w: 3, khoa: 0.5, lock: 0.35, cam: 0.4, cool: 3,
          mon: [['cái điện thoại', 3000000], ['cái ví còn nửa tháng lương', 2400000], ['đôi giày bảo hộ mới lãnh', 700000], ['cục sạc dự phòng với tai nghe', 600000]],
          den: 0.5, camCost: 2500000,
          happy: { den: [5, 1], cam: [2, 1], khoa: [1, 0], ke: [-5, -1] }, leaveP: 0.5 },
        // Ồn ban ngày, ca đêm không ngủ được: cần có người ca đêm và ca ngày; cho người quen tới chơi thì w × khachW.
        //   Giờ yên lặng: dán luật luôn (state quiet: hết "người quen ồn"), ca đêm + / ca ngày −. Nút tai: tiền nutPer mỗi người ca đêm
        on: { min: 3, w: 2, khachW: 2, cool: 4, quiet: [3, -1], nutPer: 40000, nut: 3, ke: [-3, -1] },
        // Tạm trú: công an khu vực hỏi. Làm giấy cho cả lầu: per mỗi người. Tự đi khai: mỗi người −1. Kệ: phạt
        tamTru: { min: 3, w: 1.5, per: 80000, tuKhai: -1, lam: 1, phat: 1500000 },
        // Chập ổ điện: cho nấu trên lầu thì w × nauW; đi lại dây (wired) thì hết chập. Cấm nấu: luật nấu về cấm
        chap: { min: 2, w: 0.6, nauW: 4, cool: 3, day: 3800000, tam: 300000, sua: [1, 0], camNau: -2, tamLan: 2 },
        // Tết (tháng lịch 1): share người về quê tới mùng 10 (ngày tuyệt đối + days); giữ giường thu half tiền tháng; thu đủ thì leaveP về luôn
        tet: { min: 2, w: 12, share: 0.8, days: 14, half: 0.5, giu: 3, du: -2, leaveP: 0.25 },
        // Công ty thuê nguyên lầu: quán hạng rank, có ít nhất bunks giường tầng; giá = tiền giường × mul, months tháng; người công ty không tự bỏ đi,
        //   cuối tháng hài lòng trung bình dưới quit thì công ty cắt hợp đồng; người đang ở dọn đi thì −. Nhận giường trống: chỉ giường đang trống
        congTy: { rank: 4, bunks: 4, w: 1.2, cool: 12, mul: 1.15, months: 6, quit: 35, firms: ['Xưởng điện tử KCN', 'Công ty giày An Lạc', 'Xưởng may Phú Thịnh'], hr: ['anh Đức', 'chị Thảo', 'anh Khoa'], colors: ['#3d82c8', '#e5a04b', '#4f9a80'], giu: 1 },   // colors: áo đồng phục người công ty
      },
    },

    takeaway: 0.2,                  // khách mua mang về (không ngồi, đi thẳng ra quầy trả tiền)
    // Giây thật
    waitQueue: 9,                    // đứng hàng chờ múc cơm quá lâu thì bỏ đi
    waitPay: 10,                     // đứng quầy chờ trả tiền quá lâu thì để tiền lại trên quầy rồi đi (vẫn thu, nhưng bực)
    eat: [4, 6],                     // ngồi ăn
    serveGap: 0.35,                  // "Múc hết": mỗi phần cách nhau bấy nhiêu giây
    queueMax: 8,                     // hàng chờ dài quá thì khách mới thấy đông, đi luôn
    lines: {                         // câu khách nói
      vui: ['Cơm ngon nha chủ!', 'No căng bụng luôn.', 'Mai ghé nữa nè.', 'Canh chua đúng vị quê.'],
      lau: ['Lâu quá trời…', 'Thôi đi chỗ khác.', 'Trễ giờ vô ca rồi!'],
      ban: ['Hết chỗ ngồi, mua về vậy.', 'Bàn dơ quá, mang về thôi.'],
      doiMon: ['Hết món đó rồi hả? Lấy món khác vậy.', 'Ủa hết rồi à, thôi lấy cái này.'],
      het: ['Hết cơm rồi hả trời…', 'Không còn món gì luôn à?', 'Tủ trống trơn vậy.'],
      khongRau: ['Không có rau hả chủ?', 'Cơm mà không có canh…'],
      nong: ['Nóng quá trời!', 'Ngồi đây đổ mồ hôi luôn.', 'Quạt đâu chủ ơi…'],
      rac: ['Quán gì rác dưới chân luôn…', 'Sàn dơ quá chủ ơi.', 'Ai xả rác bậy vậy trời.'],
      so: ['Ghi sổ giùm em nha, ngày 10 lương về em trả.', 'Cuối tháng kẹt quá chủ ơi, ghi sổ nha.', 'Cho em thiếu bữa này nha chủ.'],
      soGhi: ['Ngày 10 em trả liền nha!', 'Cảm ơn chủ nha, nhớ ơn.', 'Lương về em ghé trả liền.'],
      soKhong: ['Không ghi sổ hả… thôi về nấu mì.', 'Kẹt tiền quá, bữa khác ghé.', 'Hết tiền rồi, thôi nhịn.'],
      // Người thuê dãy KCN đi làm về nói về quán ({mon}: món còn nhiều nhất trong tủ)
      monAn: ['{mon} quán dưới bữa nay ngon nha!', 'Trưa nay ăn {mon} ở quán, đã ghê.', 'Quán cơm hôm nay có {mon} đó.', 'Ăn {mon} xong tỉnh cả người.'],
      baoCom: ['Bao cơm tháng tiện ghê, khỏi nghĩ trưa ăn gì.', 'Trưa nay quán múc sẵn phần cho mình rồi.', 'Bao cơm rẻ hơn ăn lẻ, sướng.'],
      hutCom: ['Đăng ký bao cơm mà quán đóng hoài…', 'Trưa nay lại nhịn, quán đóng cửa.'],
    },
  },
};
