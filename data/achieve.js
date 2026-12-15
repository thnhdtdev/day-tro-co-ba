// Thành tựu (KICH-BAN-NHA.md Bước 8C; KICH-BAN-V2.md mục 6 sẽ thêm nhóm dãy trọ sau).
//   groups  nhóm lớn (tab trong bảng Thành tựu), mỗi nhóm nhiều mục (secs)
//   list    { id, group, sec, name, text, need (số cần đạt: hiện thanh tiến độ), secret (chưa đạt thì hiện ???) }
//   Khi nào đạt: js/systems/achieve.js (RULE, cùng id). Không có thưởng tiền: chỉ huy hiệu + đếm trong Quản lý → Thành tựu.
DTC.data.achieve = {
  groups: [
    { id: 'nha', name: 'Nhà mình', secs: [
      { id: 'nha', name: 'Nhà cửa' },
      { id: 'hang', name: 'Hạng nhà' },
      { id: 'do', name: 'Đồ đạc, sân vườn' },
      { id: 'xom', name: 'Xóm Hoa Sứ' },
      { id: 'thu', name: 'Thú cưng' },
      { id: 'xe', name: 'Xe cộ' },
      { id: 'nguoi', name: 'Người làm' },
    ] },
  ],

  list: [
    // Nhà cửa
    { id: 've-nha', group: 'nha', sec: 'nha', name: 'Về nhà Cô Ba', text: 'Lần đầu về Nhà mình ở xóm Hoa Sứ.' },
    { id: 'sang-ten', group: 'nha', sec: 'nha', name: 'Sổ hồng chính chủ', text: 'Cô Ba sang tên căn nhà cho mình.' },
    { id: 'het-dot', group: 'nha', sec: 'nha', name: 'Hết dột', text: 'Sửa nhà xong, có gác lửng.' },
    { id: 'son-nha', group: 'nha', sec: 'nha', name: 'Đổi áo cho nhà', text: 'Sơn nhà một màu mình thích.' },
    { id: 'nha-pho', group: 'nha', sec: 'nha', name: 'Lên phố', text: 'Xây xong nhà phố 2 tầng.' },
    { id: 'tan-gia', group: 'nha', sec: 'nha', name: 'Tân gia rộn ràng', text: 'Làm tiệc tân gia mời người thuê qua chơi.' },
    { id: 'tu-xay', group: 'nha', sec: 'nha', name: 'Tiền tươi thóc thật', text: 'Xây nhà phố trở lên mà không vay chị Hằng đồng nào.' },
    { id: 'san-thuong', group: 'nha', sec: 'nha', name: 'Đứng trên sân thượng', text: 'Xây xong nhà 3 tầng có sân thượng.' },
    { id: 'biet-thu', group: 'nha', sec: 'nha', name: 'Biệt thự sân vườn', text: 'Mua lô đất bên cạnh, xây xong biệt thự.' },
    { id: 'thang-may', group: 'nha', sec: 'nha', name: 'Nhà có thang máy', text: 'Xây xong biệt thự siêu VIP: hầm xe, thang máy, hồ bơi vô cực.' },
    { id: 'coba-ve', group: 'nha', sec: 'nha', name: 'Cô Ba về chơi', text: 'Cô Ba về ở chơi nhà mình mấy bữa.' },

    // Hạng nhà (điểm Sang)
    { id: 'hang-gon', group: 'nha', sec: 'hang', name: 'Gọn gàng', text: 'Nhà lên hạng Gọn gàng.' },
    { id: 'hang-am', group: 'nha', sec: 'hang', name: 'Ấm cúng', text: 'Nhà lên hạng Ấm cúng.' },
    { id: 'hang-kha', group: 'nha', sec: 'hang', name: 'Khá giả', text: 'Nhà lên hạng Khá giả.' },
    { id: 'hang-sang', group: 'nha', sec: 'hang', name: 'Sang chảnh', text: 'Nhà lên hạng Sang chảnh.' },
    { id: 'dai-gia', group: 'nha', sec: 'hang', name: 'Đại gia xóm Hoa Sứ', text: 'Nhà lên hạng Siêu VIP. Cô Ba về tận nơi coi.' },

    // Đồ đạc, sân vườn
    { id: 'sam-10', group: 'nha', sec: 'do', name: 'Sắm sửa', text: 'Trong nhà có 10 món đồ.', need: 10 },
    { id: 'sam-50', group: 'nha', sec: 'do', name: 'Nhà đầy đồ', text: 'Trong nhà có 50 món đồ.', need: 50 },
    { id: 'xin-20', group: 'nha', sec: 'do', name: 'Món nào cũng xịn', text: '20 món đồ lên cấp cao nhất.', need: 20 },
    { id: 'rau-ga', group: 'nha', sec: 'do', name: 'Rau nhà trồng, trứng nhà nuôi', text: 'Có vườn rau và chuồng gà.' },
    { id: 'mai-tet', group: 'nha', sec: 'do', name: 'Mai nở đúng mùng Một', text: 'Lặt lá đúng ngày, chậu mai nở rộ đúng Tết.' },

    // Xóm Hoa Sứ
    { id: 'xom-60', group: 'nha', sec: 'xom', name: 'Hàng xóm tốt', text: 'Thân xóm đạt 60.', need: 60 },
    { id: 'xom-100', group: 'nha', sec: 'xom', name: 'Người của xóm Hoa Sứ', text: 'Thân xóm đạt 100.', need: 100 },
    { id: 'bat-trom', group: 'nha', sec: 'xom', name: 'Bắt quả tang', text: 'Bắt được trộm vô nhà.' },
    { id: 'tiktok', group: 'nha', sec: 'xom', name: 'Nhà lên xu hướng', text: 'Cho tiktoker quay clip nhà mình.' },
    { id: 'xem-bong', group: 'nha', sec: 'xom', name: 'Vô! Vô! Vô!', text: 'Mời mọi người qua nhà xem chung kết bóng đá.' },

    // Thú cưng
    { id: 'thu-1', group: 'nha', sec: 'thu', name: 'Có bạn nhỏ', text: 'Nuôi con thú cưng đầu tiên.' },
    { id: 'than-100', group: 'nha', sec: 'thu', name: 'Bạn thân bốn chân', text: 'Một con thú cưng thân với mình 100.', need: 100 },
    { id: 'du-bo', group: 'nha', sec: 'thu', name: 'Chó mèo chim đủ cả', text: 'Nuôi cùng lúc mèo, chó và chim.' },
    { id: 'thi-chim', group: 'nha', sec: 'thu', name: 'Chim nhà lửa ghê', text: 'Thắng giải hội thi chim với ông Tám.' },
    { id: 'meo-de', group: 'nha', sec: 'thu', name: 'Nhà toàn mèo', text: 'Mèo đẻ, giữ lại nuôi hết mấy bé.' },
    { id: 'vet-hu', group: 'nha', sec: 'thu', name: 'Một hai ba dô!', text: 'Để con vẹt nói bậy cho vui.', secret: true },

    // Xe cộ
    { id: 'xe-moi', group: 'nha', sec: 'xe', name: 'Xe mới cáu', text: 'Mua chiếc xe máy mới.' },
    { id: 'bien-dep', group: 'nha', sec: 'xe', name: 'Biển số đẹp', text: 'Giữ được một biển số đẹp.' },
    { id: 'oto', group: 'nha', sec: 'xe', name: 'Lên đời bốn bánh', text: 'Mua chiếc ô tô đầu tiên.' },
    { id: 'ham-4', group: 'nha', sec: 'xe', name: 'Hầm đầy xe', text: 'Có 4 chiếc ô tô cùng lúc.', need: 4 },

    // Người làm
    { id: 'nguoi-1', group: 'nha', sec: 'nguoi', name: 'Có người phụ', text: 'Thuê người làm đầu tiên.' },
    { id: 'nguoi-4', group: 'nha', sec: 'nguoi', name: 'Cả đội phục vụ', text: 'Thuê đủ dì Hai, chú Sáu, anh Tài, chú Hùng.', need: 4 },
  ],

  pop: 'Thành tựu mới',
  empty: 'Chưa có thành tựu nào. Về Nhà mình (nút ở thanh dưới) để bắt đầu.',
};
