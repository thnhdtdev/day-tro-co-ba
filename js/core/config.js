// Số cân chỉnh chung. Muốn đổi nhịp game, tiền, công thức: sửa ở đây, không đụng logic.
// Số lấy từ KICH-BAN-V1.md. Nội dung (phòng, kiểu người, nâng cấp, thoại...) nằm ở data/.
DTC.CONFIG = {
  // Phiên bản hiện ở màn hình đầu. Đổi bằng: python3 tools/version.py 0.2.1 "Chương 1–2" (đổi luôn ?v= trong index.html để trình duyệt tải file mới)
  version: '0.8.0', versionNote: 'Chương 1–4 · Quán theo khu',

  // Đăng nhập Google + lưu ván lên mạng (Firebase, js/ui/cloud.js). Đoạn này công khai được (không phải mật khẩu).
  firebase: {
    apiKey: 'AIzaSyA3WuyXffvzVG6BNsPwQnz7OVMhJ1iWiGM',
    // Trang đăng nhập đặt ngay trên tên miền game (thư mục __/auth/, chép từ day-6efc9.firebaseapp.com/__/auth/):
    // để firebaseapp.com thì trình duyệt chặn giấy nhớ của tên miền lạ (Cốc Cốc / Chrome iPhone, trình duyệt trong app)
    // → "missing initial state". Google Cloud → Credentials → Web client phải có redirect URI https://daytro.io.vn/__/auth/handler.
    authDomain: 'daytro.io.vn',
    projectId: 'day-6efc9',
    storageBucket: 'day-6efc9.firebasestorage.app',
    messagingSenderId: '526415160445',
    appId: '1:526415160445:web:cd0f76bc1f8d82eb67fd14',
  },
  cloud: { sdk: '10.12.2', uploadEverySec: 120 },
  // Ủng hộ chủ trọ (js/ui/support.js): chuyển khoản tự nguyện, game vẫn miễn phí đầy đủ. qr: chỉ phần mã QR cắt từ ảnh VietQR gốc (assets/vietqr.png)
  //   donors: bảng "Mạnh thường quân hẻm 47". Không tặng gì trong game. Danh sách THẬT ở data/donors.json (sửa thẳng trên GitHub,
  //     game tự tải, không cần phát hành bản mới; README mục Thêm người ủng hộ). Đây chỉ là bản dự phòng khi không tải được file đó
  //     (mở file://, mất mạng lần đầu). Mỗi người: 'Tên' hoặc { name: 'Tên', note: 'lời nhắn ngắn' }. Xem thử bảng có tên mẫu: ?ungho=mau
  //   fund: thanh "Quỹ làm Chương N" (chỉ hiện phần trăm). Số THẬT ở data/fund.json { hien, chuong, canCo, daCo } (đồng), sửa trên
  //     GitHub như donors.json. Chỉ hiện khi hien và chương đó còn `soon` trong data/chapters.js. Thử: ?quy=35
  support: { qr: 'assets/ung-ho-qr-timo.png?v=4', bank: 'Timo by Ban Viet Bank', name: 'VO THANH DAT', account: '0964983202', note: 'DAYTRO C2',
    donors: ['Đại', 'Hậu'], fund: { hien: true, chuong: 5, canCo: 2000000, daCo: 0 } },   // bản thư viện Firebase; lưu lên mạng tối đa mỗi 2 phút (cộng cuối tháng, khi rời trang)

  // ----- Khung hình (tính bằng "điểm" pixel art) -----
  // Cảnh cao H điểm, phóng theo số nguyên cho vừa màn hình. Màn hình hẹp hơn minW
  // (điện thoại dọc) thì phóng nhỏ lại; hẹp hơn cả dãy trọ thì kéo ngang để xem.
  view: { minW: 124, H: 200, liftUi: 36, fill: 0.6 },   // minW 124 = điện thoại dọc thấy vừa 2 phòng; liftUi: chừa chỗ thanh nút dưới (đơn vị --u); fill: thu nhỏ tối đa, cảnh vẫn chiếm 60% chiều cao

  // ----- Thời gian -----
  time: {
    step: 1 / 60,           // bước cập nhật cố định
    maxDt: 0.5,             // tối đa 0,5 giây mỗi khung (quay lại tab không nhảy cóc)
    speeds: [1, 2],         // nút tốc độ xoay vòng
    secPerDay: 20,          // 1 ngày = 20 giây thật ở ×1 (10–15 giây thì sáng tối đổi quá nhanh)
    daysPerMonth: 30,       // → 1 tháng = 10 phút, cả ván 12 tháng ≈ 2 giờ (×2 thì 1 giờ)
    months: 12,             // một ván V1
    startMonth: 8,          // bắt đầu tháng 8, kết thúc tháng 7 năm sau
    dayFrom: 6, dayTo: 24,  // một "ngày" trên màn hình chạy từ 6:00 tới 24:00
    shopSlow: 2,            // đứng trong quán (cơm + lầu, cà phê sách, căn tin + sân thượng): giờ game chậm lại 2 lần (1 ngày = 40 giây); khách, người làm vẫn đi, ăn, pha như cũ
    nightDark: 0.38,        // đêm tối tối đa bao nhiêu (0 = không tối, 1 = đen hẳn); để dịu cho đỡ mỏi mắt
  },

  // ----- Người đi lại trong dãy trọ -----
  people: {
    walkSpeed: 50,          // điểm / giây (trước là 32)
    walkMul: 2,             // nhân tốc độ đi của MỌI người (dãy trọ, hẻm, tiệm, ki-ốt), không đổi giờ trong game; bước chân nhanh theo
    stepSec: 0.1,           // mỗi khung bước chân bao lâu; đi nhanh thì bước nhanh theo
    hurry: 2.5,             // tối về ngủ thì đi nhanh gấp mấy lần
  },

  // ----- Tiền -----
  money: {
    start: 3000000,
    debt: 60000000,
    debtPerMonth: 5000000,
    loseNegativeMonths: 2,  // âm tiền 2 tháng liền là thua
    cobaLoan: 3000000,      // lần đầu âm tiền cuối tháng: Cô Ba gửi cứu (cả ván 1 lần)
  },

  // ----- Giá phòng -----
  rent: {
    base: 1500000,          // giá hợp lý = base + tiện nghi + (sao − 3) × perStar
    perStar: 150000,
    acceptOverFair: 1.15,   // người xem chịu tối đa giá hợp lý × 1,15
    brokenCut: 300000,      // phòng độ bền dưới durability.brokenBelow: giá hợp lý trừ bớt
    step: 50000,            // nút +/− giá khi cho thuê
    noDepositBonus: 1.08,   // không đòi cọc: người xem chịu giá cao hơn 8%
    walkAwayOver: 1.3,      // đưa giá cao quá 30% so với mức họ chịu: bỏ đi luôn, không mặc cả
  },

  // ----- Người xem phòng -----
  viewing: {
    perRoom: [1, 3],        // đầu tháng mỗi phòng trống có 1–3 người đến xem
    crowdAt: 3.5,           // danh tiếng từ 3,5 sao: đông hơn
    stayDays: [3, 6],       // đợi bao nhiêu ngày thì đi xem chỗ khác
    dailyChance: 0.1,       // giữa tháng, mỗi ngày mỗi phòng trống không ai xem: có thể có người tới
    maxWaiting: 8,          // mỗi đợt (đầu tháng / xây xong) tối đa bao nhiêu người xem, nhiều phòng trống thì khỏi đông nghẹt
  },

  // ----- Hồ sơ chủ trọ (js/systems/profile.js) -----
  profile: {
    name: 'Chủ trọ', house: 'Dãy Trọ Cô Ba',   // tên mặc định
    nameMax: 18, houseMax: 20,                // dài tối đa (bảng hiệu ở cổng nhỏ)
    roomMonths: 36,                           // giá trị một phòng ≈ 3 năm tiền thuê hợp lý
  },

  // ----- Tình huống -----
  situations: {
    autoSec: 20,            // hộp tình huống mở mà không chọn: sau bao nhiêu giây (giờ thật) tự chọn (người treo máy)
  },

  // ----- Người đặc biệt (V2 Bước 4: js/systems/specials.js) -----
  specials: {
    every: 4,               // mỗi chương: cách bao nhiêu tháng có một người đặc biệt ghé (2–3 người mỗi chương)
    stayDays: 8,            // người đặc biệt đợi lâu hơn người thường (chỉ ghé một lần)
    tries: 3,               // bước cần phòng trống / người phù hợp: đợi tối đa mấy tháng rồi bỏ bước
    paintingPrice: 10000000, paintingMax: 30000000, sellChance: 0.5,   // tranh anh Khoa: mỗi bức 10tr, tối đa 30tr, 50% bán được
    fundChance: 0.5,        // anh Đạt gọi vốn thành công
    officeMonths: 6,        // thành công: trả gấp đôi mấy tháng rồi dọn sang văn phòng lớn
    investBack: 15000000,   // góp 5 triệu, thành công trả gấp ba
    refer: 3,               // anh Đạt thành công: giới thiệu mấy người tới thuê
    repairMul: 0.6,         // ông Năm dạy sửa đồ: hư vặt sửa còn 60% giá
    viralMonths: 3,         // clip Vy – Vân nổi: người xem phòng đông hơn trong mấy tháng
    // Chương 4 Bước 5A: người đặc biệt theo khu (data/specials.js area)
    areaAfter: [2, 4],      // có dãy được mấy tháng thì người của khu đó tới xem
    baoRefer: 3, baoGift: 2000000,   // Bảo ra trường: mùa nhập học dẫn 3 đàn em tới xem; đã được giúp lúc khó thì gửi quà 2tr
    luaCut: 0.1, luaMarket: 300000, luaRent: 1500000,   // chị Lụa: bớt 10% cả tổ ký 12 tháng · mỗi người 300k đi chợ · quán cơm 1,5tr/tháng mặt bằng
    luaTeam: [{ id: 'lua-tham', name: 'Thắm', call: 'chị Thắm', gender: 'nu', age: 27 }, { id: 'lua-nhi', name: 'Nhi', call: 'em Nhi', gender: 'nu', age: 20 }],
    leo: { perPoint: 8, good: 70, ok: 50, goodRep: 0.5, badRep: -0.3, fanMul: 2, fanMonths: 3 },   // blog anh Leo: hài lòng + 8 × điểm sửa sang
    matchChance: 0.55,      // chị Linh se duyên trúng
    loveMul: 3,             // chị Linh đang mai mối: yêu nhau dễ gấp mấy lần
  },

  // ----- Danh tiếng, hài lòng, độ bền -----
  rep: {
    start: 3, window: 20,
    leaveWeight: 3,         // người dọn đi để lại review tính gấp 3
    seedReviews: 6,         // ván mới có sẵn vài đánh giá 3 sao (thời Cô Ba) để sao không nhảy vọt
  },
  happy: {
    start: 60,
    leaveBelow: 30,         // dưới 30: báo cuối tháng sau dọn đi
    stayAbove: 40,          // đang báo dọn đi mà lên lại từ 40: ở lại
    referAbove: 80,
    perPrice: 100000,       // rẻ hơn giá hợp lý mỗi 100k: +1 hài lòng mỗi tháng (đắt hơn thì trừ)
    priceMax: 5,
    monthClamp: [-12, 8],   // mỗi tháng hài lòng đổi tối đa bao nhiêu
    priceChange: 100000,    // nút giảm / tăng giá trên thẻ người thuê
    discountJoy: 6, raiseGrief: 8,
    // Nút Giữ chân trên thẻ người đang báo dọn đi (người chơi Threads 16/12/2026: hài lòng mỗi tháng lên tối đa +8 nên
    // đã tụt sâu thì không kịp lên stayAbove). Giữ xong: ở lại ngay, hứa ở lâu (loyalUntil: không báo đi trừ khi dưới 15).
    keep: {
      cut: 200000, cutMonths: 6, cutJoy: 10,                  // giảm giá mỗi tháng, hứa ở 6 tháng
      gift: 1000000, giftMonths: 3, giftJoy: 8, giftNeed: 20, // tặng quà, năn nỉ: chỉ được khi hài lòng từ 20
      debtMonths: 6, debtJoy: 15,                             // đang nợ tiền phòng: xoá nợ, hứa ở 6 tháng
      floor: 20,                                              // giữ xong hài lòng ít nhất bấy nhiêu (khỏi tụt dưới 15 mất lời hứa)
    },
    revealChance: 0.5,      // mỗi tháng mỗi nét riêng chưa lộ có 50% lộ ra
    settleAbove: 60,        // trên mức này: mỗi tháng "quen dần" tụt (hài lòng − 60) × settleRate
    settleRate: 0.2,        // → người rất vui đứng quanh 80–90 thay vì mãi 100
  },
  durability: {
    brokenBelow: 40,        // dưới 40: xuống cấp, hay hư vặt, giá hợp lý trừ bớt
    unrentableBelow: 15,    // dưới 15: không cho thuê được
    emptyWear: 1,           // phòng trống mỗi tháng hao bao nhiêu
    wearRand: [0, 2],       // hao thêm ngẫu nhiên (cộng với hao theo kiểu người)
    breakChance: [0.06, 0.02, 0.006],   // mỗi ngày: độ bền < 40 / < 65 / còn lại
    maxBroken: 2,           // mỗi phòng tối đa bao nhiêu chỗ hư cùng lúc
    brokenGrief: 2,         // mỗi chỗ hư chưa sửa: −2 hài lòng cuối tháng
    selfFixChance: 0.5,     // người biết sửa đồ: mỗi ngày tự sửa chỗ hư phòng mình với tỉ lệ này
    helpFixChance: 0.08,    // ... và sửa giúp một phòng khác (có khi giúp cả dãy)
  },
  // V2 · hợp đồng khi cho thuê (js/systems/contracts.js)
  contract: {
    options: [0, 6, 12],    // không hợp đồng (như V1), 6 tháng, 12 tháng
    priceFactor: { 6: 0.97, 12: 0.95 },   // ký hợp đồng thì người thuê chịu giá thấp hơn chút
    holdAbove: 15,          // đang có hợp đồng: buồn tới đâu cũng ráng ở, trừ khi dưới 15 (bỏ ngang, mất cọc)
    signHappy: 50,          // người đang ở chịu ký hợp đồng khi hài lòng từ 50
    signJoy: 3,             // ký xong yên tâm: +3 hài lòng
  },
  // V2 · điện nước theo đồng hồ (js/systems/utility.js). Người thuê trả theo số; chủ trọ trả công ty giá gốc.
  utility: {
    cost: 2500,             // chủ trọ trả công ty điện mỗi số (kWh) — rẻ hơn giá nhà nước chút: bù tháng ai khất, ai được bao
    rates: { nhaNuoc: 2800, cao: 4000 },          // chủ trọ thu người thuê mỗi số
    waterCost: 90000,       // nước mỗi người mỗi tháng (chủ trọ trả)
    water: { nhaNuoc: 100000, cao: 150000 },      // nước mỗi người (chủ trọ thu)
    acKwh: 90, inverterKwh: 50, fanKwh: 10, heaterKwh: 25,   // điện thêm theo đồ trong phòng
    hotSeason: 1.3,         // mùa nóng máy lạnh chạy nhiều hơn
    caoGrief: 2,            // thu giá cao: −2 hài lòng mỗi tháng
    highBill: 800000,       // hoá đơn trên mức này: −1 hài lòng (than tiền điện)
  },

  neighbors: {
    farFactor: 0.5,         // không ở gần thì tính một nửa
    verticalFactor: 0.7,    // ở ngay tầng trên / dưới: × 0,7 (người trên đi lại, người dưới nghe)
    relWeight: 0.25,        // quan hệ riêng (−10..+10) cộng vào hài lòng mỗi tháng × 0,25
    partClamp: [-8, 4],     // phần "hàng xóm" trong hài lòng mỗi tháng (hàng xóm xấu đau hơn hàng xóm tốt)
    drift: 1,               // mỗi tháng quan hệ cặp sát vách trôi về phía hợp / kỵ bao nhiêu
    love: 5, hate: -5,      // từ đây trở lên là thân (tim), trở xuống là ghét (mặt giận)
    moveCost: 300000,       // hỗ trợ dọn đồ khi đổi phòng
  },

  // ----- Thoại -----
  lines: { trendShare: 0.25 },     // khoảng 1/4 câu là câu hot trend

  // ----- Lưu game -----
  save: { key: 'day-tro-co-ba-save', autosaveSec: 10 },
};
