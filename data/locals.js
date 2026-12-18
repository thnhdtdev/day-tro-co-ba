// Hàng xóm chính ở ba khu mới (Chương 4 Bước 4C, KICH-BAN-CHUONG-4.md mục "Uy tín khu phố chỉ có ở hẻm 47").
// js/systems/locals.js đọc file này. Khu mới không có thanh uy tín, chỉ có một hàng xóm chính: thân 0–100 (như hàng xóm hẻm 47),
// từ perkAt có ưu đãi. Chỗ đứng, câu nói trên cảnh: data/props.js list[id].scene.neighbor. Chân dung: data/looks.js people.
//
// people[id]:
//   prop        dãy của khu đó (có dãy đó mới quen người này)
//   call, role, shop, about, perk   chữ trong bảng ghé
//   greet       câu chào lúc ghé · tips: câu mách tin khi chưa có gì đáng kể
//   actions     việc làm được khi ghé (giống data/hood.js actions):
//               { id, label, cost, every (ngày), close, need: 'empty' | 'type:…', effects (thao tác như tình huống), op (locals.js OPS), text, note (chữ nhỏ dưới nút) }
//   refer       ưu đãi giới thiệu khách: { type, n: [ít, nhiều], day: [từ ngày, tới ngày] } mỗi tháng một lần (đứng ở dãy đó),
//               season: chỉ trong mùa đó (data/props.js rules.seasons id) và thay bằng mỗi ngày một người
//   priceMul    người xem kiểu priceType chịu giá × (chị Trâm: văn phòng +5%)
//   awayMul     dãy vắng chủ: phòng trống có người thuê nhanh hơn × (Away.dayFor)
// Việc nhờ: tình huống khu trong data/situations.js (dh-hoa-…, kcn-lam-…, tt-tram-…), hệ quả { local: { người: n } }.
DTC.data.locals = {
  start: 20,          // thân lúc mới quen (lúc có dãy đó)
  perkAt: 50,
  fade: 2,            // đầu tháng thân tụt 2 (lâu không ghé)
  slowAbove: 50,      // từ 50: cộng thêm chỉ được một nửa
  tipAt: 40,          // thân từ 40: hỏi chuyện có khi được mách nét riêng của người thuê

  people: {
    coHoa: {
      prop: 'dh', call: 'cô Hoa', role: 'Bán cơm tấm đầu ngõ', shop: 'Cơm tấm cô Hoa',
      about: 'Bán cơm tấm cho sinh viên hơn chục năm. Đứa nào ăn thiếu cô ghi sổ, đứa nào sắp ra trường, sắp dọn, cô biết trước cả chủ trọ.',
      perk: 'Mách trước ai chán muốn dọn · mùa nhập học mỗi ngày giới thiệu một sinh viên tới xem phòng',
      greet: ['Ăn cơm chưa con? Sườn mới nướng nè!', 'Ghé chơi hả con? Ngồi đi, cô lấy ly trà đá.', 'Tụi nhỏ bên dãy con ngoan lắm, ăn xong dọn mâm luôn.'],
      tips: ['Mùa này tụi nhỏ lo thi, ăn uống thất thường lắm.', 'Sinh viên năm cuối là hay dọn đi đó con, ra trường là về quê hoặc kiếm chỗ gần công ty.', 'Đứa nào than tiền phòng là nó than với cô trước đó.'],
      actions: [
        { id: 'chuyen', label: 'Ăn dĩa cơm, hỏi chuyện', cost: 35000, every: 3, close: 2, op: 'tip' },
        { id: 'com', label: 'Đặt cơm cho cả dãy', cost: 300000, every: 10, close: 3, note: 'cả dãy vui +3', effects: [{ happy: 3, to: 'all' }],
          text: 'Cô Hoa bưng cơm qua tận phòng. Sinh viên được bữa no, ai cũng cảm ơn chủ trọ.' },
      ],
      refer: { type: 'sinh-vien', season: 'nhapHoc' },
      awayMul: 1.3,
    },
    chuLam: {
      prop: 'kcn', call: 'chú Lâm', role: 'Chạy xe ôm đầu khu', shop: 'Bến xe ôm chú Lâm',
      about: 'Chạy xe ôm đưa công nhân đi ca hai chục năm. Quen hết tổ trưởng các xưởng, nghe tin tuyển người, cắt người trước ai hết.',
      perk: 'Mỗi tháng dẫn một nhóm 2–3 công nhân tới xem phòng · báo trước tin xưởng cắt giảm',
      greet: ['Ủa chủ trọ! Đi đâu chú chở cho, lấy giá người quen.', 'Ngồi đây uống miếng trà đá với chú.', 'Hôm nay xưởng tăng ca, chú chạy mệt nghỉ.'],
      tips: ['Tổ trưởng xưởng may nói tháng sau tuyển thêm người, chắc có khách cho con.', 'Công nhân là ở lâu lắm, miễn chủ trọ đừng làm khó lúc chưa có lương.', 'Tết mà lì xì tụi nó chút, ra Giêng là lên lại đủ.'],
      actions: [
        { id: 'tra', label: 'Ngồi uống trà đá với chú', cost: 10000, every: 3, close: 2, op: 'tip' },
        { id: 'chorong', label: 'Bao chú chở công nhân tăng ca về', cost: 300000, every: 10, close: 3, need: 'type:cong-nhan', note: 'công nhân vui +3', effects: [{ happy: 3, to: 'type:cong-nhan' }],
          text: 'Mấy đêm tăng ca, chú Lâm đón tụi nhỏ về tận cổng. Công nhân khen chủ trọ có tâm.' },
      ],
      refer: { type: 'cong-nhan', n: [2, 3], day: [4, 18] },
      warnSit: 'kcn-cat-giam',
      awayMul: 1.3,
    },
    chiTram: {
      prop: 'tt', call: 'chị Trâm', role: 'Quản lý toà văn phòng bên cạnh', shop: 'Toà văn phòng Phố Mới',
      about: 'Quản lý toà văn phòng sát vách. Công ty nào chuyển về, nhân viên mới nào cần chỗ ở gần, chị biết đầu tiên.',
      perk: 'Mỗi tháng giới thiệu nhân viên văn phòng tới xem phòng · dân văn phòng chịu giá +5%',
      greet: ['Em đó hả? Chị vừa họp xong, mệt ghê.', 'Có phòng trống chưa em? Bên chị đang có người hỏi.', 'Uống ly cà phê không, xe đẩy kia pha ngon lắm.'],
      tips: ['Bên chị mới có công ty chuyển tới tầng 12, mấy bạn trẻ đang kiếm chỗ ở.', 'Dân văn phòng khó tính chuyện wifi với máy lạnh lắm em.', 'Người nước ngoài thích phòng có ban công, yên tĩnh.'],
      actions: [
        { id: 'caphe', label: 'Mời chị ly cà phê', cost: 45000, every: 3, close: 2, op: 'tip' },
        { id: 'tin', label: 'Nhờ chị dán tin phòng ở sảnh toà nhà', cost: 300000, every: 10, close: 2, need: 'empty', op: 'refer', note: 'có người tới xem phòng',
          text: 'Chị Trâm dán tin ngay bảng sảnh. Mấy bữa nay có người hỏi phòng.' },
      ],
      refer: { type: 'van-phong', n: [1, 2], day: [3, 20] },
      priceType: 'van-phong', priceMul: 1.05,
      awayMul: 1.3,
    },
  },
};
