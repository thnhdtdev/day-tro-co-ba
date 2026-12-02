// 6 kiểu người thuê (KICH-BAN-V1.md, mục "Người thuê").
//   budget   ngân sách mỗi tháng [thấp nhất, cao nhất] (đ)
//   expect   kỳ vọng phòng: 1 thấp, 2 trung bình, 3 cao
//   wear     hao phòng mỗi tháng (độ bền)
//   loves    id dòng nâng cấp họ thích (data/upgrades.js): mỗi cấp +1 hài lòng/tháng; likes/hates/risk là chữ hiện trên thẻ
//   gear     phụ kiện pixel nhìn là biết kiểu người (xem data/looks.js)
//   routine  trong ngày hay làm gì (trọng số): oPhong ở trong phòng, ngoiCua ngồi trước cửa,
//            phoiDo ra sân phơi, raNgoai ra khỏi cổng, tham qua phòng hàng xóm; outSec: ở ngoài bao lâu (giây)
//   askChance tỉ lệ xin khất cuối tháng (cộng thêm của nét riêng)
// Thêm kiểu mới (V2: dân văn phòng, gia đình...): thêm 1 mục ở đây + 1 hàng/cột trong data/compat.js.
DTC.data.tenantTypes = [
  {
    id: 'sinh-vien', name: 'Sinh viên',
    budget: [1300000, 1800000], expect: 1, wear: 6, age: [18, 23],
    loves: ['wifi'],
    likes: 'Wifi, giá rẻ, hàng xóm trẻ', hates: 'Giờ giấc, người khó tính',
    risk: 'Khất tiền cuối tháng, dẫn bạn về ồn',
    gear: ['ba-lo', 'tai-nghe-day'],
    askChance: 0.2,
    routine: { oPhong: 4, ngoiCua: 2, phoiDo: 1, raNgoai: 3, tham: 2, outSec: [4, 8] },
  },
  {
    id: 'cap-doi', name: 'Cặp đôi',
    budget: [2200000, 3000000], expect: 2, wear: 5, age: [22, 30],
    loves: ['nuoc-nong', 'khong-gian', 'noi-that'],
    likes: 'Nước nóng, gác lửng, yên tĩnh', hates: 'Ồn đêm',
    risk: 'Cãi nhau đập đồ, chia tay thì 1 người dọn đi',
    gear: ['ao-doi'],
    askChance: 0.06,
    routine: { oPhong: 5, ngoiCua: 2, phoiDo: 2, raNgoai: 2, tham: 1, outSec: [4, 8] },
  },
  {
    id: 'shipper', name: 'Shipper',
    budget: [1500000, 2000000], expect: 1, wear: 4, age: [20, 35],
    loves: ['mai-che', 'an-ninh'],
    likes: 'Mái che xe, cổng mở khuya', hates: 'Khoá cổng sớm',
    risk: 'Xe chắn lối đi, về khuya ồn',
    gear: ['mu-bao-hiem', 'ao-chong-nang'],
    askChance: 0.08,
    routine: { oPhong: 2, ngoiCua: 2, phoiDo: 1, raNgoai: 5, tham: 1, outSec: [6, 12] },
  },
  {
    id: 'ban-online', name: 'Bán hàng online',
    budget: [2500000, 3500000], expect: 2, wear: 8, age: [22, 35],
    loves: ['wifi', 'khong-gian'],
    likes: 'Wifi, phòng rộng', hates: 'Mất điện, mất mạng',
    risk: 'Hàng chất hành lang, livestream tới khuya',
    gear: ['tui-hang', 'dien-thoai'],
    askChance: 0.08,
    routine: { oPhong: 6, ngoiCua: 1, phoiDo: 1, raNgoai: 1, tham: 1, outSec: [3, 6] },
  },
  {
    id: 'huu-tri', name: 'Hưu trí',
    budget: [1200000, 2000000], expect: 3, wear: 2, age: [60, 75],
    loves: ['nuoc-nong', 'cay-xanh'],
    likes: 'Yên tĩnh, cây xanh, nước nóng', hates: 'Trẻ ồn, hàng chất lối đi',
    risk: 'Hay méc, khó tính; nhưng ở rất lâu, hay giúp',
    gear: ['kinh-lao', 'ao-ba-ba'],
    askChance: 0.03,
    routine: { oPhong: 3, ngoiCua: 4, phoiDo: 2, raNgoai: 1, tham: 2, outSec: [3, 6] },
  },
  {
    id: 'streamer', name: 'Streamer',
    budget: [3000000, 4000000], expect: 3, wear: 7, age: [19, 28],
    loves: ['wifi', 'lam-mat'],
    likes: 'Wifi, máy lạnh', hates: 'Mất mạng',
    risk: 'Tốn điện, la hét lúc 2 giờ sáng',
    gear: ['tai-nghe-chup', 'toc-nhuom'],
    askChance: 0.1,
    routine: { oPhong: 7, ngoiCua: 1, phoiDo: 1, raNgoai: 1, tham: 1, outSec: [3, 6] },
  },
];
