// Ki-ốt mặt bằng (KICH-BAN-V2.md mục "Ki-ốt mặt bằng", làm sớm từ Chương 2). js/systems/kiosk.js đọc file này.
// Cải tạo phòng tầng trệt sát hẻm (P1) thành ki-ốt, cho người ta thuê mở tiệm. Mình chỉ làm chủ mặt bằng:
// chọn ai thuê, giá bao nhiêu, ký mấy tháng. Mỗi loại tiệm làm người thuê phòng vui / buồn khác nhau.
DTC.data.kiosk = {
  room: 'P1',
  unlock: 'kiot',             // tính năng chương (data/chapters.js)
  cost: 15000000, buildMonths: 1,   // đục tường, lắp cửa cuốn: 1 tháng (cả tháng ồn, bụi)
  revert: 8000000,            // đổi lại thành phòng
  buildGrief: 3,              // lúc thi công: phòng sát vách / ngay trên −3 hài lòng
  // Giá hợp lý mặt bằng = base × (0,85 + uy tín khu phố × 0,003) × giá metro, làm tròn 100k (hẻm càng có tiếng càng đắt)
  base: 4000000, step: 100000, acceptOver: 1.15, walkAwayOver: 1.3,
  depositMonths: 2,           // cọc 2 tháng tiền mặt bằng
  months: [6, 12],            // ký 6 hoặc 12 tháng
  perMonth: [1, 3],           // đầu tháng có 1–3 người hỏi thuê (khi ki-ốt trống)
  stayDays: [5, 9],           // đợi mấy ngày rồi đi
  dailyChance: 0.12,          // giữa tháng không ai đang hỏi: mỗi ngày có thể có người ghé
  lateChance: { dat: 0.1, tb: 0.3, e: 0.6, eOthers: 0.12 },   // trả trễ (dời sang tháng sau, trả gộp): chủ tiệm "hay nợ" theo mức buôn bán; tiệm ế thì ai cũng có thể trễ

  // Bước B: mỗi đầu tháng chấm điểm buôn bán → đắt (≥ dat) / ế (≤ e) / bình thường
  biz: { hoodDiv: 40, chiuKho: 0.8, lamAu: -0.8, perFan: 0.25, fanMax: 0.8, thiCong: -1.2, metroChay: 1, event: -1.2, rival: -0.4, sidewalk: 0.8, luck: 1, dat: 1.2, e: -0.5 },
  bizText: { dat: 'Đắt khách', tb: 'Bình thường', e: 'Ế ẩm' },
  refer: { dat: 0.45, tb: 0.15, e: 0 },     // mỗi đầu tháng: khách quen của tiệm hỏi phòng (thành người xem phòng)
  complain: 0.35,                           // mỗi tháng: người bị tiệm làm khó chịu có thể qua than
  sidewalkTypes: ['banh-mi', 'ca-phe', 'sua-xe', 'tap-hoa'],   // tiệm hay xin kê bàn ra hẻm
  sidewalkHood: 1,                          // đang kê bàn ra hẻm: mỗi tháng uy tín khu phố −1
  // Trùng nghề (cà phê ↔ anh Sơn; tạp hoá giờ trùng tiệm của chính chủ trọ, tính ở bước A tiệm tạp hoá): lúc ký uy tín −10, thân −15; mỗi tháng thân −2. Khác nghề: hai người thân +3
  rival: { hood: 10, close: 15, monthly: 2, otherJoy: 3 },

  // Loại tiệm. like: { kiểu người: + hài lòng mỗi tháng } · all: cả dãy · near: phòng sát vách / ngay trên (âm = khó chịu)
  //   open: giờ mở cửa · rentMul: chịu giá mặt bằng (tiệm lời nhiều chịu cao hơn) · rival: trùng nghề hàng xóm (họ giận)
  shops: [
    { id: 'giat-say', name: 'Giặt sấy', sign: 'GIẶT SẤY', color: '#5bb8f0', open: [7, 21], rentMul: 1.1,
      all: 1, like: { 'van-phong': 1 }, likeText: 'Dân văn phòng, cả dãy +1 (khỏi giặt tay)' },
    { id: 'ca-phe', name: 'Cà phê mang đi', sign: 'CÀ PHÊ', color: '#8b5a3c', open: [6, 22], rentMul: 1.0, rival: 'anhSon',
      like: { 'sinh-vien': 2, streamer: 2, 'huu-tri': -2 }, likeText: 'Sinh viên, streamer +2 · Hưu trí −2 (ồn sáng sớm)' },
    { id: 'banh-mi', name: 'Bánh mì, xôi sáng', sign: 'BÁNH MÌ', color: '#e8a33a', open: [5.5, 12], rentMul: 0.85,
      like: { shipper: 2, 'cong-nhan': 2 }, near: -2, likeText: 'Shipper, công nhân +2 · Phòng sát vách −2 (khói, dậy sớm)' },
    { id: 'sua-xe', name: 'Sửa xe', sign: 'SỬA XE', color: '#3d4a66', open: [7, 19], rentMul: 0.9,
      like: { shipper: 2 }, near: -3, likeText: 'Shipper +2 · Phòng sát vách −3 (ồn, dầu nhớt)' },
    { id: 'tap-hoa', name: 'Tạp hoá mini', sign: 'TẠP HOÁ', color: '#e5534b', open: [6, 22], rentMul: 1.0,
      all: 1, likeText: 'Cả dãy +1 (mua gì cũng tiện)' },
    { id: 'toc-nail', name: 'Tóc, nail', sign: 'TÓC NAIL', color: '#f28bc0', open: [9, 21], rentMul: 1.05,
      like: { 'cap-doi': 2, 'van-phong': 1 }, likeText: 'Cặp đôi +2, dân văn phòng +1' },
  ],

  // Tính cách chủ tiệm (thẻ hồ sơ người hỏi thuê)
  traits: [
    { id: 'chiu-kho', name: 'Chịu khó', text: 'Tiệm sạch, làm ăn đàng hoàng: người thích tiệm vui thêm +1', w: 4, good: true },
    { id: 'binh-thuong', name: 'Bình thường', text: 'Không có gì đặc biệt', w: 4 },
    { id: 'lam-au', name: 'Làm ẩu', text: 'Bừa bộn: phòng sát vách thêm −1 mỗi tháng', w: 2, bad: true },
    { id: 'hay-no', name: 'Hay nợ', text: 'Có tháng trả tiền trễ (dời sang tháng sau)', w: 2, bad: true },
  ],
  // Gợi ý tính cách lúc mới gặp (chưa chắc đúng hẳn)
  hints: {
    'chiu-kho': ['Mặt mày lanh lợi, nói chuyện rành rọt.', 'Kể đã bán ở chợ 5 năm, khách quen đông.'],
    'binh-thuong': ['Nói chuyện vui vẻ, hỏi kỹ giá điện nước.', 'Muốn coi mặt bằng thêm lần nữa.'],
    'lam-au': ['Xe đồ nghề chất bừa bộn.', 'Hỏi có chỗ đổ rác sau nhà không.'],
    'hay-no': ['Hỏi đóng tiền trễ vài ngày được không.', 'Nói đang chờ người ta trả tiền hàng.'],
  },
  avoidNames: ['Tư', 'Bảy', 'Hai', 'Năm', 'Sáu', 'Sơn', 'Khoa', 'Mai', 'Đạt', 'Hạnh', 'Linh', 'Vy', 'Tuấn'],   // tên hàng xóm / người quen: chủ tiệm không lấy
  // Kiểu người dùng để sinh ngoại hình chủ tiệm (data/looks.js byType)
  ownerLook: { 'giat-say': 'ban-online', 'ca-phe': 'sinh-vien', 'banh-mi': 'cong-nhan', 'sua-xe': 'shipper', 'tap-hoa': 'huu-tri', 'toc-nail': 'van-phong' },
  intro: {
    'giat-say': 'Dãy mình đông người, mở giặt sấy chắc ăn.',
    'ca-phe': 'Em muốn mở xe cà phê mang đi, sáng bán sinh viên.',
    'banh-mi': 'Chị bán bánh mì, xôi sáng mười mấy năm rồi.',
    'sua-xe': 'Anh sửa xe, vá vỏ, thay nhớt. Hẻm này chưa có tiệm.',
    'tap-hoa': 'Cô muốn mở tiệm tạp hoá nhỏ, bán lặt vặt.',
    'toc-nail': 'Em làm tóc, làm móng. Mặt bằng này sáng sủa ghê.',
  },
};
