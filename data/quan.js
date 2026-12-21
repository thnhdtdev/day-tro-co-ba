// Quán theo khu (KICH-BAN-QUAN.md). Bước 1A: quán cơm công nhân ở KCN Bến Lúa (lô comBinhDan trên cảnh khu, data/props.js).
//   js/systems/quan.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Cách B (người dùng chốt): giờ game giữ nguyên (1 ngày = 20 giây), quán theo DÒNG KHÁCH: giờ cao điểm dày, giờ vắng thưa;
//   chờ, ăn, trả tiền tính bằng giây thật.
DTC.data.quan = {
  // Cảnh trong quán nhìn từ trên xuống (js/gfx/quan-scene.js, place 'quan'). Toạ độ cảnh, đơn vị điểm game.
  bounds: { x0: 0, x1: 232, top: -18, bottom: 214 },   // quán vẽ 0–196; dư trên dưới cho thanh trên, thanh nút (vừa khít thấy hết quán)
  center: 116,                       // khung nhìn mặc định canh giữa quán

  com: {
    name: 'Quán Cơm Bình Dân', short: 'Quán cơm', prop: 'kcn', lotKind: 'comBinhDan',
    // Sang quán (tình huống q-di-nam): đã có dãy KCN đủ afterMonths tháng, đứng ở KCN từ ngày day; "Để suy nghĩ" quá maxAsk lần thì dì sang cho người khác
    buy: { price: 60000000, afterMonths: 1, day: 4, maxAsk: 2 },
    open: [10, 20.5],                // giờ mở cửa cấp 1 (cấp 3 mở sáng, cấp 4 mở đêm: Bước 5)
    // Dòng khách: mỗi giờ game bao nhiêu khách [từ giờ, tới giờ, khách / giờ]. Một giờ game ≈ 1,1 giây thật
    flow: [[10, 11, 0.6], [11, 12.5, 4], [12.5, 13.5, 1.6], [13.5, 17, 0.4], [17, 18.5, 2.2], [18.5, 20.5, 0.8]],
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
    takeaway: 0.2,                   // khách mua mang về (không ngồi, đi thẳng ra quầy trả tiền)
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
    },
  },
};
