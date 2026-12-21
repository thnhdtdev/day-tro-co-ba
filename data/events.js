// Sự kiện lớn của khu phố (V2 Bước 6, KICH-BAN-V2.md mục 3 "Sự kiện lớn"). js/systems/events.js đọc file này.
// Mỗi sự kiện là một tình huống trong data/situations.js (id 'ev-…'), được hẹn đúng lúc:
//   chapter + at: tháng thứ at của chương đó (tính từ 0), vào ngày day
//   random: season ('mua' | 'nong' …) + chance mỗi tháng, từ chương from, mỗi chương tối đa một lần
// Thao tác riêng (events.js): { event: 'metroTin' | 'metroChay' } đổi giá hợp lý · { flood: true } ngập · { blackout: n } mất điện n ngày
//   (gen: true có máy phát, dãy mình vẫn sáng đèn) · { rentAll: n } giá thuê cả dãy ± · { ifHood: n, yes, no } (hood.js)
// Chương 3 (KICH-BAN-CHUONG-3.md): metro thi công 6 tháng (metro bên dưới), dỡ rào, metro chạy. Chương 4 chưa làm.
DTC.data.events = {
  list: [
    { id: 'metro-tin', chapter: 2, at: 10, day: 6, sit: 'ev-metro-tin' },          // cuối Chương 2: cô Tư kể tin metro
    { id: 'metro-thi-cong', chapter: 3, at: 0, day: 4, sit: 'ev-metro-thi-cong' }, // 6 tháng đầu Chương 3: bụi, ồn
    { id: 'metro-xong', chapter: 3, at: 6, day: 3, sit: 'mt-xong' },               // Chương 3: dỡ rào, hết bụi
    { id: 'metro-moi-gioi', chapter: 3, at: 9, day: 10, sit: 'mt-moi-gioi' },      // Chương 3: môi giới hỏi mua dãy trọ (chưa bán được)
    { id: 'metro-chay', chapter: 3, at: 11, day: 5, sit: 'ev-metro-chay' },        // cuối Chương 3: metro chạy
    { id: 'metro-tang-gia', chapter: 3, at: 11, day: 8, sit: 'mt-tang-gia' },      // Cô Ba hỏi tăng giá người cũ (chỉ khi có người trả thấp)
    { id: 'c4-vay', chapter: 4, at: 0, day: 3, sit: 'c4-vay' },                     // Chương 4: chị Hằng mời vay sang lại dãy thứ hai
    { id: 'mo-duong', chapter: 4, at: 3, day: 8, sit: 'ev-mo-duong' },             // Chương 4: mở rộng đường
    { id: 'c4-moi-gioi', chapter: 4, at: 6, day: 10, sit: 'c4-moi-gioi' },          // Chương 4: anh Quân trả giá thật (data/milestone.js)
    { id: 'ngap', random: true, season: 'mua', chance: 0.25, from: 2, sit: 'ev-ngap' },          // ngập lịch sử
    { id: 'mat-dien', random: true, season: 'nong', chance: 0.3, from: 2, sit: 'ev-mat-dien' },  // mất điện cả tuần
  ],
  // Giá hợp lý nhân thêm theo tin metro (House.fairPrice)
  priceMul: { metroTin: 1.05, metroChay: 1.2 },
  budgetMul: { metroChay: 1.1 },       // metro chạy: người có tiền tới xem đông hơn (người xem chịu chi hơn)
  moDuong: { cut: 8 },     // Chương 4 ev-mo-duong: nhận bồi thường thì cổng cắt vô 8px (1 mét), trụ trái dời vô, chỗ cũ thành vỉa hè mới
  flood: { days: 3, dur: -8, breakChance: 0.7 },   // ngập: nước ngập mấy ngày (vẽ), phòng tầng trệt mất độ bền, có thể hư đồ
  // Chữ cho bảng Khu phố (mục "Chuyện lớn trong hẻm")
  news: {
    metroTin: 'Tin đồn metro: giá hợp lý các phòng +5%',
    metroThiCong: 'Metro đang thi công: bụi, ồn',
    metroXong: 'Metro xong phần đào, đường mới trải nhựa, chờ ngày chạy',
    metroThu: 'Metro đang chạy thử, chưa chở khách',
    metroChay: 'Metro đã chạy: giá hợp lý +20%, người có tiền tới xem nhiều hơn',
    moDuong: 'Đường mở rộng: cổng dãy trọ cắt vô 1 mét, bảng tên dời vô theo',
  },
  // ----- Chương 3: mùa metro thi công (js/systems/events.js, KICH-BAN-CHUONG-3.md mục Metro) -----
  //   Bắt đầu khi chọn ở ev-metro-thi-cong (news 'metroThiCong'), hết khi mt-xong (news 'metroXong').
  metro: {
    // 8 tình huống thi công rải tháng 1–5 của chương, mỗi tháng tối đa perMonth cái. pref: sớm nhất từ tháng đó (ưu tiên đúng tháng)
    sits: [
      { sit: 'mt-quy-hem', pref: 1 }, { sit: 'mt-cong-nhan', pref: 2 }, { sit: 'mt-chu-hai-ha-gia', pref: 3 },
      { sit: 'mt-cup-dien' }, { sit: 'mt-nut-tuong' }, { sit: 'mt-bui-phoi' }, { sit: 'mt-cam-duong' }, { sit: 'mt-dem-on' },
    ],
    perMonth: 2,
    viewerCut: 1,            // đầu tháng mỗi phòng trống bớt 1 người xem (còn ít nhất 1)
    trickleMul: 0.6,         // người xem rải rác giữa tháng
    typeMul: { 'cong-nhan': 1.5, 'gia-dinh': 0.6 },   // kiểu người tới xem: công nhân đông, gia đình có con nhỏ ngại bụi
    viewerLine: 0.35,        // tỉ lệ người xem than đường đào (lời giới thiệu)
    shopMul: 0.8,            // tiệm tạp hoá: khách vãng lai ít đi
    lunch: { from: 11, to: 13, n: 3, items: ['nuoc', 'mi', 'ngot', 'caphe'], share: 0.65 },   // công nhân ghé mua trưa: thêm n khách/ngày
    rivalRep: -0.2,          // Trọ Xanh cũng khổ (danh tiếng trôi về base thấp hơn)
    traits: { 'sach-se': -1, 'kho-tinh': -1 },        // nét riêng ghét bụi / ồn: thêm mỗi tháng
    dust: -2,                // nét dị ứng bụi: mỗi tháng (có máy lọc không khí thì không sao)
    night: 1,                // nét đi ca đêm: ngủ ngày, không nghe khoan (bù phần than thi công)
    worker: { months: 3, priceMul: 1.3, name: 'Lực', call: 'anh Lực', age: 31 },   // mt-cong-nhan: thuê ngắn hạn, trả trước
    haGia: 100000,           // mt-chu-hai-ha-gia: giảm mỗi phòng có người tới hết mùa thi công
    lockhi: 1000000,         // máy lọc không khí mỗi phòng có người
    // ----- Metro chạy (Bước 2) -----
    runTypeMul: { 'van-phong': 1.5, 'nuoc-ngoai': 1.5 },   // người đi metro tới xem phòng nhiều hơn
    runViewerLine: 0.3,      // người xem khen gần ga
    runShopMul: 1.2,         // tiệm tạp hoá: khách vãng lai đông hơn
    kioskMul: 1.5,           // giá mặt bằng ki-ốt (thay cho priceMul 1,2 của phòng)
    signMul: 1.5,            // giá thuê chỗ treo biển quảng cáo trên mái ("gần ga")
    raise: 0.1, raiseGrief: 6, underBelow: 0.9,   // mt-tang-gia: tăng 10% người đang trả thấp hơn 90% giá hợp lý mới, người bị tăng −6
    moiGioi: { base: 2500000000, perFloor: 600000000 },   // mt-moi-gioi: giá anh Quân hỏi mua (nhà 2 tầng = base, mỗi tầng thêm / bớt perFloor)
    // Tàu trên cảnh (js/gfx/metro-scene.js). Một ngày trong game chỉ 20 giây nên giãn lịch cho vừa mắt (kịch bản: cao điểm mỗi giờ)
    trains: {
      test: { hours: [9.5, 15], speed: 60 },                             // chạy thử: chậm, không người, kính tối
      run: { hours: [6, 7.5, 9, 11, 13.5, 16, 17.5, 19, 21, 22.5], speed: 125 },   // chạy thật: dày hơn giờ cao điểm
      cars: 3, carW: 30, lookUp: 0.35,                                   // số toa, dài mỗi toa, tỉ lệ người ở ban công ngước nhìn
    },
  },
};
