// Nâng cấp theo bậc và sửa chữa (KICH-BAN-V1.md, mục "Phòng và nâng cấp"). js/systems/upkeep.js đọc các số này.
// Mỗi "dòng" nâng cấp có 2–3 cấp, phải có cấp trước mới lên cấp sau. Hình minh hoạ: js/gfx/upgrade-art.js (cùng id + cấp).
//   price     giá lên cấp này (đ); monthly: trả mỗi tháng (wifi)
//   rentAdd   giá thuê hợp lý cộng thêm khi đang ở cấp này (không cộng dồn các cấp)
//   joy       hài lòng người đang ở tăng ngay khi lên cấp (người "thích" dòng này: +loveJoy thay vào)
//   gripe     người không thích dòng này: trừ hài lòng mỗi tháng (máy lạnh tốn điện)
//   addDur    độ bền cộng thêm
//   income    (chung) thu thêm mỗi người mỗi tháng · repBonus (chung) cộng sao · guard (chung) chặn tình huống (Bước 6)
//   loves     (ở data/tenant-types.js) kiểu người thích dòng nào: mỗi tháng +1 hài lòng cho mỗi cấp
DTC.data.upgrades = {
  loveJoy: 6,

  // Nâng cấp riêng từng phòng
  room: [
    { id: 'lam-mat', name: 'Làm mát', levels: [
      { name: 'Quạt trần', price: 600000, rentAdd: 50000, joy: 3, effect: 'Bớt than nóng' },
      { name: 'Máy lạnh', price: 6000000, rentAdd: 500000, joy: 4, gripe: 1, effect: 'Mát rượi; ai không thích thì than tiền điện' },
      { name: 'Máy lạnh inverter', price: 9000000, rentAdd: 650000, joy: 3, effect: 'Êm, tiết kiệm điện: hết than' },
    ] },
    { id: 'nuoc-nong', name: 'Nước nóng', levels: [
      { name: 'Bình nóng lạnh', price: 2000000, rentAdd: 150000, joy: 3, effect: 'Tắm nước ấm' },
      { name: 'Bình lớn + vòi sen', price: 3000000, rentAdd: 250000, joy: 3, effect: 'Nước mạnh, tắm đã' },
      { name: 'Năng lượng mặt trời', price: 5000000, rentAdd: 350000, joy: 3, effect: 'Nước nóng miễn phí, không tốn điện' },
    ] },
    { id: 'noi-that', name: 'Nội thất', levels: [
      { name: 'Sơn mới', price: 1200000, rentAdd: 100000, joy: 5, addDur: 10, effect: 'Tường sạch đẹp, độ bền +10' },
      { name: 'Giường nệm + tủ mới', price: 2000000, rentAdd: 200000, joy: 4, effect: 'Ngủ ngon, có chỗ cất đồ' },
      { name: 'Trang trí xinh', price: 3500000, rentAdd: 300000, joy: 4, effect: 'Đèn, tranh, thảm: cặp đôi mê' },
    ] },
    { id: 'khong-gian', name: 'Không gian', levels: [
      { name: 'Gác lửng', price: 4000000, rentAdd: 300000, joy: 3, effect: 'Rộng thêm, ở được 2 người' },
      { name: 'Gác lửng + cửa sổ trời', price: 3000000, rentAdd: 450000, joy: 4, effect: 'Sáng sủa, thoáng mát' },
    ] },
  ],

  // Nâng cấp chung cả dãy
  shared: [
    { id: 'wifi', name: 'Wifi', levels: [
      { name: 'Wifi gói thường', price: 300000, monthly: true, joy: 1, effect: 'Có mạng là vui' },
      { name: 'Cáp quang', price: 500000, monthly: true, joy: 2, effect: 'Mạnh, livestream không giật' },
      { name: 'Wifi mesh cả dãy', price: 700000, monthly: true, joy: 2, effect: 'Phòng nào cũng full vạch: streamer mê' },
    ] },
    { id: 'an-ninh', name: 'An ninh', levels: [
      { name: 'Khoá cổng mới', price: 800000, joy: 2, effect: 'Yên tâm hơn chút' },
      { name: 'Camera', price: 3000000, joy: 3, guard: 'mat-xe', effect: 'Không còn mất xe (Bước 6)' },
      { name: 'Khoá vân tay', price: 3000000, joy: 2, guard: 'mat-do', effect: 'Không còn mất đồ, khỏi lo quên khoá' },
    ] },
    { id: 'giat-phoi', name: 'Giặt phơi', levels: [
      { name: 'Sào phơi mới', price: 300000, joy: 1, effect: 'Phơi đồ rộng rãi' },
      { name: 'Máy giặt chung', price: 5000000, joy: 2, income: 80000, effect: 'Thu ~80k mỗi người mỗi tháng; bớt cãi nhau sân phơi' },
      { name: 'Máy sấy', price: 4000000, joy: 2, income: 120000, effect: 'Mùa mưa vẫn khô đồ; thu ~120k mỗi người' },
    ] },
    { id: 'cay-xanh', name: 'Cây xanh', levels: [
      { name: 'Chậu cây', price: 500000, joy: 1, repBonus: 0.05, effect: 'Danh tiếng +0,05 sao' },
      { name: 'Cây + đèn hành lang', price: 1500000, joy: 2, repBonus: 0.2, effect: 'Danh tiếng +0,2 sao; tối có đèn dây' },
      { name: 'Vườn treo + ghế đá', price: 3000000, joy: 3, repBonus: 0.4, effect: 'Danh tiếng +0,4 sao; chỗ ngồi chơi' },
    ] },
    // Chương 3: có tầng 3 mới có (requires). Ghế + đèn: chiều tối (từ 15 giờ) người thuê lên ngồi hóng gió. Vườn rau: rau lên kệ tiệm mỗi sáng.
    //   Mái che + bàn dài: mở tình huống nhậu sân thượng (t3-nhau). Hiệu ứng tháng: js/systems/upkeep.js parts (roofJoy, roofLove)
    { id: 'san-thuong', name: 'Sân thượng', requires: 'tang3', levels: [
      { name: 'Ghế nhựa + dây đèn', price: 1500000, joy: 2, roofJoy: 1, effect: 'Chiều tối người thuê lên ngồi hóng gió; cả dãy +1 mỗi tháng' },
      { name: 'Vườn rau sân thượng', price: 3000000, joy: 2, repBonus: 0.2, roofJoy: 1, roofLove: { 'huu-tri': 2 }, rau: 1, effect: 'Danh tiếng +0,2 sao; hưu trí mê (+2/tháng); mỗi sáng 1 bó rau lên kệ tiệm' },
      { name: 'Mái che + bàn dài', price: 4000000, joy: 3, repBonus: 0.5, roofJoy: 1, roofLove: { 'huu-tri': 2 }, rau: 1, effect: 'Danh tiếng +0,5 sao; có chỗ tụ tập (nhậu, sinh nhật trên sân thượng)' },
    ] },
    { id: 'mai-che', name: 'Mái che', levels: [
      { name: 'Mái che bạt', price: 2500000, joy: 1, guard: 'xe-uot', effect: 'Hết xe ướt mưa' },
      { name: 'Nhà xe có khoá', price: 4000000, joy: 2, guard: 'xe-chan', effect: 'Xe gọn gàng, hết chắn lối' },
    ] },
  ],

  // Sửa chữa: làm lại được nhiều lần, không phải nâng cấp
  repairs: [
    { id: 'sua-co-ban', name: 'Sửa chữa cơ bản', price: 800000, setDur: 80, joy: 2, effect: 'Độ bền lên 80' },
  ],
  leakFix: 600000,                 // sửa trần dột (tình huống 10 trong kịch bản)
  // Hư vặt: xảy ra trong tháng, phòng càng xuống cấp càng hay hư. say: người ở báo chủ trọ
  breakdowns: [
    { id: 'voi-nuoc', name: 'Vòi nước rỉ',      cost: 150000, say: 'Vòi nước rỉ hoài chủ trọ ơi!' },
    { id: 'bong-den', name: 'Bóng đèn cháy',    cost: 50000,  say: 'Bóng đèn cháy rồi, tối thui.' },
    { id: 'o-khoa',   name: 'Ổ khoá kẹt',       cost: 120000, say: 'Khoá cửa kẹt, mở hoài không ra.' },
    { id: 'quat',     name: 'Quạt kêu rè rè',   cost: 200000, say: 'Quạt kêu như máy cày luôn.' },
    { id: 'ong-nuoc', name: 'Ống nước nghẹt',   cost: 250000, say: 'Bồn rửa nghẹt rồi chủ trọ ơi!' },
  ],
};
