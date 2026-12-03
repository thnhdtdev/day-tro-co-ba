// Sự kiện lớn của khu phố (V2 Bước 6, KICH-BAN-V2.md mục 3 "Sự kiện lớn"). js/systems/events.js đọc file này.
// Mỗi sự kiện là một tình huống trong data/situations.js (id 'ev-…'), được hẹn đúng lúc:
//   chapter + at: tháng thứ at của chương đó (tính từ 0), vào ngày day
//   random: season ('mua' | 'nong' …) + chance mỗi tháng, từ chương from, mỗi chương tối đa một lần
// Thao tác riêng (events.js): { event: 'metroTin' | 'metroChay' } đổi giá hợp lý · { flood: true } ngập · { blackout: n } mất điện n ngày
//   (gen: true có máy phát, dãy mình vẫn sáng đèn) · { rentAll: n } giá thuê cả dãy ± · { ifHood: n, yes, no } (hood.js)
// Chương 3, 4 chưa làm (Bước 7–8): sự kiện của chương đó đã có sẵn, tới chương đó tự chạy (thử: ?chuong=3).
DTC.data.events = {
  list: [
    { id: 'metro-tin', chapter: 2, at: 10, day: 6, sit: 'ev-metro-tin' },          // cuối Chương 2: cô Tư kể tin metro
    { id: 'metro-thi-cong', chapter: 3, at: 0, day: 4, sit: 'ev-metro-thi-cong' }, // 6 tháng đầu Chương 3: bụi, ồn
    { id: 'metro-chay', chapter: 3, at: 11, day: 5, sit: 'ev-metro-chay' },        // cuối Chương 3: metro chạy
    { id: 'mo-duong', chapter: 4, at: 3, day: 8, sit: 'ev-mo-duong' },             // Chương 4: mở rộng đường
    { id: 'ngap', random: true, season: 'mua', chance: 0.25, from: 2, sit: 'ev-ngap' },          // ngập lịch sử
    { id: 'mat-dien', random: true, season: 'nong', chance: 0.3, from: 2, sit: 'ev-mat-dien' },  // mất điện cả tuần
  ],
  // Giá hợp lý nhân thêm theo tin metro (House.fairPrice)
  priceMul: { metroTin: 1.05, metroChay: 1.2 },
  budgetMul: { metroChay: 1.1 },       // metro chạy: người có tiền tới xem đông hơn (người xem chịu chi hơn)
  flood: { days: 3, dur: -8, breakChance: 0.7 },   // ngập: nước ngập mấy ngày (vẽ), phòng tầng trệt mất độ bền, có thể hư đồ
  // Chữ cho bảng Khu phố (mục "Chuyện lớn trong hẻm")
  news: {
    metroTin: 'Tin đồn metro: giá hợp lý các phòng +5%',
    metroThiCong: 'Metro đang thi công: bụi, ồn',
    metroChay: 'Metro đã chạy: giá hợp lý +20%, người có tiền tới xem nhiều hơn',
    moDuong: 'Đường mở rộng',
  },
};
