// Nhiệm vụ theo chương (V2, từ Chương 2) + việc Cô Ba giao thêm (mọi chương, mục side ở cuối file). js/systems/tasks.js đọc file này.
// Chương 1 vẫn có nhiệm vụ Cô Ba theo mùa (data/months.js).
//
// groups[chương]: các nhóm nhiệm vụ làm lần lượt. Xong hết mục trong nhóm thì nhận thưởng, mở nhóm kế.
//   { id, title, reward: { money, rep }, goals: [mục] }
// Mục (goal):
//   { now: 'chỉ số', n }      chỉ số hiện tại đạt n (đạt một lần là xong, tụt lại cũng không sao)
//   { count: 'việc', n }      làm việc đó n lần kể từ khi mở nhóm
//   { streak: 'điều kiện', n } cuối tháng đạt điều kiện n tháng liền (cần thời gian)
//   text: chữ hiện, {n} = số cần đạt
// Chỉ số (now):   tenants số phòng có người · money tiền trong túi · tang2 xây xong tầng 2 · registered người đã đăng ký tạm trú
//                 ac phòng có máy lạnh · maxStay người ở lâu nhất (tháng) · happyAvg hài lòng trung bình · durOk phòng độ bền ≥ 60
//                 hotWater phòng có nước nóng · contracts người đang có hợp đồng · hood uy tín khu phố
//                 beatRival danh tiếng cao hơn Trọ Xanh (Trọ Xanh đã mở)
// Việc (count):   contract ký hợp đồng · contract12 ký hợp đồng 12 tháng · fix sửa đồ hư · upgrade nâng cấp · rent cho thuê
//                 rentNew cho kiểu người mới (Chương 2) thuê · rentSpecial cho người đặc biệt thuê · situation giải quyết tình huống
//                 couple có cặp về ở chung / đám cưới · goodReview bài review tốt · register đăng ký tạm trú
//                 hoodJob giúp xong một việc hàng xóm nhờ · hoodFund góp quỹ khu phố
// Điều kiện cuối tháng (streak / end): noOwe không ai khất, né, trừ cọc · nhaNuoc thu điện nước giá nhà nước · nobodyLeft không ai bỏ đi (đi theo lịch: hết hạn, thi xong, chuyện riêng không tính)
//                 rep35 từ 3,5 sao · fullHouse kín phòng · happy70 hài lòng trung bình từ 70
//
// monthly: mỗi tháng bốc 3 việc nhỏ, làm đủ 3 được monthlyReward.
//   { id, text, count | end, n, need: 'empty' (cần phòng trống đầu tháng) | 'unregistered' (cần có người chưa đăng ký tạm trú) | 'broken' (cần có đồ hư) }
DTC.data.tasks = {
  groups: {
    2: [
      {
        id: 'luat-moi', title: 'Làm quen luật mới', reward: { money: 1500000 },
        goals: [
          { count: 'contract', n: 2, text: 'Ký {n} hợp đồng thuê' },
          { count: 'rentNew', n: 2, text: 'Cho {n} người kiểu mới thuê (văn phòng, công nhân, gia đình…)' },
          { streak: 'nhaNuoc', n: 1, text: 'Thu điện nước giá nhà nước hết 1 tháng' },
        ],
      },
      {
        id: 'chuan-bi', title: 'Chuẩn bị lên tầng', reward: { money: 2000000 },
        goals: [
          { now: 'money', n: 30000000, text: 'Có 30 triệu trong túi' },
          { count: 'fix', n: 3, text: 'Sửa {n} đồ hư' },
          { streak: 'noOwe', n: 2, text: 'Không ai nợ tiền nhà {n} tháng liền' },
          { now: 'hood', n: 40, text: 'Uy tín khu phố từ {n} (chú Bảy ký giấy xây tầng)' },
        ],
      },
      {
        id: 'xay-tang', title: 'Xây tầng 2', reward: { money: 3000000, rep: 0.1 },
        goals: [
          { now: 'tang2', n: 1, text: 'Xây xong tầng 2 (Nâng cấp → Xây dựng)' },
          { now: 'registered', n: 6, text: '{n} người đã đăng ký tạm trú' },
        ],
      },
      {
        id: 'lap-tang', title: 'Lấp tầng mới', reward: { money: 3000000 },
        goals: [
          { now: 'tenants', n: 6, text: 'Có {n} phòng có người' },
          { count: 'contract12', n: 3, text: 'Ký {n} hợp đồng 12 tháng' },
          { now: 'ac', n: 2, text: '{n} phòng có máy lạnh' },
        ],
      },
      {
        id: 'co-tinh', title: 'Dãy trọ có tình', reward: { money: 2500000, rep: 0.1 },
        goals: [
          { count: 'situation', n: 8, text: 'Giải quyết {n} tình huống' },
          { count: 'rentSpecial', n: 1, text: 'Cho một người đặc biệt (★) thuê' },
          { count: 'couple', n: 1, text: 'Có một cặp về ở chung hoặc đám cưới trong dãy' },
        ],
      },
      {
        id: 'tien-nghi', title: 'Tiện nghi đầy đủ', reward: { money: 3000000 },
        goals: [
          { now: 'hotWater', n: 4, text: '{n} phòng có nước nóng' },
          { count: 'upgrade', n: 5, text: 'Nâng cấp {n} lần' },
          { now: 'durOk', n: 8, text: '{n} phòng có độ bền từ 60' },
        ],
      },
      {
        id: 'giu-chan', title: 'Giữ chân người thuê', reward: { money: 4000000 },
        goals: [
          { streak: 'nobodyLeft', n: 3, text: 'Không ai chán bỏ đi {n} tháng liền' },
          { now: 'happyAvg', n: 70, text: 'Hài lòng trung bình từ {n}' },
          { now: 'maxStay', n: 12, text: 'Có người ở đủ {n} tháng' },
        ],
      },
      {
        id: 'tieng-thom', title: 'Tiếng thơm cả hẻm', reward: { money: 4000000, rep: 0.1 },
        goals: [
          { streak: 'rep35', n: 3, text: 'Giữ từ 3,5 sao {n} tháng liền' },
          { count: 'goodReview', n: 5, text: 'Có {n} bài review tốt' },
          { count: 'hoodJob', n: 3, text: 'Giúp hàng xóm {n} việc' },
          { now: 'beatRival', n: 1, text: 'Danh tiếng cao hơn Trọ Xanh (mở giữa Chương 2)' },
        ],
      },
      {
        id: 'kin-phong', title: 'Kín phòng quanh năm', reward: { money: 5000000 },
        goals: [
          { streak: 'fullHouse', n: 3, text: 'Kín phòng {n} tháng liền' },
          { now: 'contracts', n: 5, text: '{n} người đang có hợp đồng' },
        ],
      },
      {
        id: 'chu-tro-gioi', title: 'Chủ trọ giỏi nhất hẻm', reward: { money: 6000000, rep: 0.2 },
        goals: [
          { streak: 'happy70', n: 4, text: 'Hài lòng trung bình từ 70 suốt {n} tháng liền' },
          { streak: 'noOwe', n: 4, text: 'Không ai nợ tiền nhà {n} tháng liền' },
          { now: 'money', n: 80000000, text: 'Có 80 triệu trong túi' },
        ],
      },
    ],
    // Chương 3 (Bước 8A): mùa metro thi công (tháng 0–5) → tầng 3 → căn hộ → đủ đội người làm → metro chạy (tháng 11)
    3: [
      {
        id: 'mua-bui', title: 'Qua mùa bụi', reward: { money: 3000000 },
        goals: [
          { now: 'sign', n: 1, text: 'Treo bảng "CÒN PHÒNG" ở cổng (Nhóm review → Tìm khách)' },
          { count: 'metroSit', n: 3, text: 'Giải quyết {n} chuyện thi công metro' },
          { streak: 'nobodyLeft', n: 3, text: 'Không ai chán bỏ đi {n} tháng liền' },
        ],
      },
      {
        id: 'phu-tay', title: 'Có người phụ một tay', reward: { money: 3000000 },
        goals: [
          { now: 'staff', n: 1, text: 'Thuê 1 người làm cho dãy trọ (Nâng cấp → Người làm)' },
          { now: 'sets', n: 3, text: 'Kê bộ nội thất cho {n} phòng (bấm vào phòng)' },
        ],
      },
      {
        id: 'tang-3', title: 'Lên tầng 3', reward: { money: 4000000, rep: 0.1 },
        goals: [
          { now: 'hood', n: 50, text: 'Uy tín khu phố từ {n} (chú Bảy ký giấy tầng 3)' },
          { now: 'tang3', n: 1, text: 'Xây xong tầng 3 (Nâng cấp → Xây dựng)' },
        ],
      },
      {
        id: 'lap-tang-3', title: 'Lấp tầng mới', reward: { money: 4000000 },
        goals: [
          { now: 'tenants', n: 8, text: 'Có {n} phòng có người' },
          { count: 'adPost', n: 2, text: 'Đăng nhóm review tìm khách {n} lần' },
          { now: 'registered', n: 8, text: '{n} người đã đăng ký tạm trú' },
        ],
      },
      {
        id: 'can-ho', title: 'Căn hộ mini', reward: { money: 4000000 },
        goals: [
          { now: 'apts', n: 1, text: 'Gộp hai phòng trống thành căn hộ (bấm vào phòng trống)' },
          { now: 'aptRent', n: 1, text: 'Có người thuê căn hộ' },
        ],
      },
      {
        id: 'du-doi', title: 'Đủ đội', reward: { money: 5000000 },
        goals: [
          { now: 'staff', n: 3, text: 'Có {n} người làm cho dãy trọ' },
          { now: 'happyAvg', n: 70, text: 'Hài lòng trung bình từ {n}' },
          { streak: 'noOwe', n: 2, text: 'Không ai nợ tiền nhà {n} tháng liền' },
        ],
      },
      {
        id: 'gan-ga', title: 'Dãy trọ gần ga', reward: { money: 6000000, rep: 0.2 },
        goals: [
          { now: 'metroRun', n: 1, text: 'Metro chạy (cuối chương)' },
          { now: 'sets', n: 6, text: 'Kê bộ nội thất cho {n} phòng' },
          { streak: 'rep4', n: 2, text: 'Giữ từ 4 sao {n} tháng liền' },
        ],
      },
    ],
    // Chương 4 (Bước 7A2): đi xem → sang lại → quản lý → lấp kín → 4 sao → tháng lời 40 triệu → nhẹ nợ (KICH-BAN-CHUONG-4.md mục Việc Cô Ba giao)
    4: [
      {
        id: 'di-xem', title: 'Đi xem chỗ bán lại', reward: { money: 2000000 },
        goals: [
          { now: 'seen', n: 3, text: 'Đi xem {n} chỗ bán lại (nút Bản đồ)' },
          { count: 'situation', n: 3, text: 'Giải quyết {n} tình huống' },
        ],
      },
      {
        id: 'sang-lai', title: 'Có dãy thứ hai', reward: { money: 5000000 },
        goals: [
          { now: 'day2', n: 1, text: 'Sang lại một dãy (Bản đồ → chỗ đã xem)' },
          { now: 'day2Hand', n: 1, text: 'Tới dãy mới nhận bàn giao từ chủ cũ' },
        ],
      },
      {
        id: 'quan-ly', title: 'Có người trông dãy', reward: { money: 4000000 },
        goals: [
          { now: 'day2Mgr', n: 1, text: 'Có quản lý ở dãy thứ hai (đứng ở dãy đó → Nâng cấp → Người làm)' },
          { count: 'trip2', n: 2, text: 'Ghé dãy thứ hai {n} lần' },
        ],
      },
      {
        id: 'lap-kin-2', title: 'Lấp kín dãy thứ hai', reward: { money: 5000000 },
        goals: [
          { now: 'day2Full', n: 1, text: 'Dãy thứ hai kín phòng' },
          { now: 'day2Sets', n: 3, text: 'Kê bộ nội thất cho {n} phòng ở dãy thứ hai' },
        ],
      },
      {
        id: 'sao-2', title: 'Dãy thứ hai 4 sao', reward: { money: 6000000 },
        goals: [
          { now: 'day2Rep', n: 4, text: 'Dãy thứ hai từ {n} sao' },
          { count: 'goodReview', n: 3, text: 'Có {n} bài review tốt' },
        ],
      },
      {
        id: 'loi-40', title: 'Tháng lời 40 triệu', reward: { money: 6000000 },
        goals: [
          { now: 'bestNet', n: 40000000, text: 'Một tháng lời {n} (không tính tiền Nhà mình)' },
          { streak: 'homeRep4', n: 2, text: 'Hẻm 47 giữ từ 4 sao {n} tháng liền' },
        ],
      },
      {
        id: 'nhe-no', title: 'Nhẹ nợ', reward: { money: 8000000 },
        goals: [
          { now: 'lowDebt', n: 1, text: 'Nợ ngân hàng còn dưới 80 triệu (bảng cuối tháng có nút trả thêm)' },
          { streak: 'noOwe', n: 2, text: 'Không ai nợ tiền nhà {n} tháng liền' },
        ],
      },
    ],
  },

  monthlyReward: 600000,
  monthly: [
    { id: 'sua', count: 'fix', n: 2, text: 'Sửa {n} đồ hư', need: 'broken' },
    { id: 'tinh-huong', count: 'situation', n: 2, text: 'Giải quyết {n} tình huống' },
    { id: 'cho-thue', count: 'rent', n: 1, text: 'Cho thuê {n} phòng', need: 'empty' },
    { id: 'nang-cap', count: 'upgrade', n: 1, text: 'Nâng cấp {n} lần' },
    { id: 'tam-tru', count: 'register', n: 1, text: 'Đăng ký tạm trú {n} người', need: 'unregistered' },
    { id: 'hop-dong', count: 'contract', n: 1, text: 'Ký {n} hợp đồng', need: 'empty' },
    { id: 'tra-du', end: 'noOwe', text: 'Cả dãy trả đủ tiền nhà' },
    { id: 'khong-di', end: 'nobodyLeft', text: 'Không ai chán bỏ đi tháng này' },
    { id: 'giup-xom', count: 'hoodJob', n: 1, text: 'Giúp hàng xóm {n} việc' },
    { id: 'gop-quy', count: 'hoodFund', n: 1, text: 'Góp quỹ khu phố (nhà chú Bảy)' },
    // Chương 3 (Bước 8A)
    { id: 'dang-bai', count: 'adPost', n: 1, text: 'Đăng nhóm review tìm khách {n} lần', need: 'adPost' },
    { id: 'noi-that', count: 'setBuy', n: 1, text: 'Kê {n} bộ nội thất', need: 'furnish' },
    // Chương 4 (Bước 7A2)
    { id: 'ghe-day2', count: 'trip2', n: 2, text: 'Ghé dãy thứ hai {n} lần', need: 'day2' },
    { id: 'sua-day2', count: 'fix2', n: 1, text: 'Sửa {n} đồ hư ở dãy thứ hai', need: 'broken2' },
    // Quán theo khu (Bước 8A)
    { id: 'nang-quan', count: 'shopUp', n: 1, text: 'Nâng cấp quán {n} món', need: 'shopOwn' },
  ],

  // Việc Cô Ba giao thêm: lúc nào cũng có đúng một việc đang làm, xong là có việc mới ngay (không chờ sang tháng).
  //   Chương 1: hiện cùng nhiệm vụ theo mùa (data/months.js). Từ Chương 2: hiện khi đã xong hết nhóm nhiệm vụ của chương.
  //   chain: làm lần lượt (dạy dần cách chơi). Việc nào lúc đó chưa làm được (thiếu need, hoặc chỉ số đã đạt sẵn) thì để sau.
  //   pool: hết chain thì bốc ngẫu nhiên ở đây, làm hoài không hết (không bốc trùng việc vừa xong).
  //   { id, text ({n} = số cần đạt), count: 'việc' | now: 'chỉ số', n,
  //     add: (now) lấy số hiện tại cộng thêm chừng này, step làm tròn lên, cap trần (đạt trần thì không bốc) }
  //   Chỉ số thêm: allDur mọi phòng độ bền từ 60 · rep số sao. Việc thêm: gossip hỏi chuyện bác Sáu.
  //   need thêm: tenants có người ở · gossip hỏi bác Sáu được · khuPho / hopDong đã mở tính năng.
  //   Nhà mình (Bước 8A): chỉ số sang (điểm Sang) · xom (Thân xóm) · pets (số thú cưng); việc homeBuy sắm / nâng đồ trong nhà ·
  //   petPet vuốt thú cưng · petNew nuôi thêm thú · xeBuy mua xe / phụ kiện xe; need home đã về nhà · homeSet không đang ở tạm
  //   nhà bà Chín · pet có thú vuốt được · petRoom còn chỗ nuôi thêm.
  //   Chương 3 (Bước 8A): chỉ số sign (đã treo bảng Còn phòng) · staff (số người làm dãy trọ) · sets (phòng có bộ nội thất) · tang3 ·
  //   apts (căn hộ đã gộp xong) · aptRent (căn hộ có người) · metroRun (metro đã chạy); việc adPost đăng nhóm review · setBuy kê bộ nội thất ·
  //   metroSit giải quyết chuyện 'mt-…'; điều kiện cuối tháng rep4 từ 4 sao; need adPost đăng bài được · furnish còn phòng chưa có bộ ·
  //   staff còn người làm chưa thuê · metroWork đang thi công metro.
  //   Tìm người làm (KICH-BAN-TUYEN-NGUOI.md Bước 4): chỉ số shopStaff (có người trông tiệm); việc hire nhận một người làm (mọi vị trí);
  //   need shopHire tiệm tìm người trông được · hireOpen còn việc chưa có người.
  //   Chương 4 (Bước 7A2): chỉ số seen (chỗ bán lại đã đi xem; đã mua thì tính đủ 3) · day2 (có dãy thứ hai) · day2Hand (đã bàn giao) ·
  //   day2Mgr (dãy hai có quản lý) · day2Full (dãy hai từng kín phòng, state.branch.full) · day2Sets (phòng dãy hai có bộ nội thất) ·
  //   day2Rep (sao dãy hai) · bestNet (tháng lời nhất trong chương, Branch.bestProfit) · lowDebt (nợ dưới 80tr); việc trip2 đi tới dãy hai ·
  //   fix2 / setBuy2 / rent2 sửa, kê bộ, cho thuê ở dãy hai · call trả lời quản lý gọi về; điều kiện cuối tháng homeRep4 hẻm 47 từ 4 sao;
  //   need day2 · broken2 / furnish2 / empty2 (dãy hai có đồ hư / phòng chưa có bộ / phòng trống) · mgrAway (có dãy vắng chủ có quản lý).
  //   Giữa chừng hết điều kiện need mà chưa làm được chút nào (ví dụ người khác sửa mất đồ hư) thì đổi việc khác.
  side: {
    reward: 300000,          // việc trong chain
    poolReward: 200000,      // việc bốc ngẫu nhiên
    stuckDays: 30,           // nhận việc mà chừng này ngày chưa làm được chút nào thì Cô Ba đổi việc khác (người chơi cũng bấm "Đổi việc" được, mỗi ngày 1 lần)
    chain: [
      { id: 'tam-tru', count: 'register', n: 1, text: 'Đăng ký tạm trú cho 1 người (bấm vào người thuê)', need: 'unregistered' },
      { id: 'mo-tiem', now: 'shopOpen', n: 1, text: 'Mở tiệm tạp hoá sát cổng (bấm vào tiệm)' },
      { id: 'ban-10', count: 'shopSale', n: 10, text: 'Tính tiền cho {n} khách ở tiệm', need: 'shop' },
      { id: 'sua-1', count: 'fix', n: 1, text: 'Sửa 1 đồ hư (bấm vào phòng)', need: 'broken' },
      { id: 'nang-cap-1', count: 'upgrade', n: 1, text: 'Nâng cấp 1 lần (phòng hoặc nút Nâng cấp)' },
      { id: 'tinh-huong-2', count: 'situation', n: 2, text: 'Giải quyết {n} tình huống' },
      { id: 'hai-long-60', now: 'happyAvg', n: 60, text: 'Hài lòng trung bình từ {n}', need: 'tenants' },
      { id: 'hoi-bac-sau', count: 'gossip', n: 1, text: 'Hỏi chuyện hàng xóm với bác Sáu', need: 'gossip' },
      { id: 'review-tot', count: 'goodReview', n: 1, text: 'Có 1 bài review tốt (từ 4 sao)' },
      { id: 'ben-60', now: 'allDur', n: 1, text: 'Mọi phòng có độ bền từ 60' },
      { id: 'nhap-hang', count: 'shopOrder', n: 1, text: 'Nhập hàng cho tiệm 1 lần', need: 'shop' },
      { id: 'tiem-cap-2', now: 'shopLvl', n: 2, text: 'Nâng tiệm tạp hoá lên cấp {n}', need: 'shop' },
      { id: 'nguoi-tiem', now: 'shopStaff', n: 1, text: 'Nhận người trông tiệm (bấm tiệm → Người trông tiệm → tìm người)', need: 'shopHire' },
      { id: 'tien-15', now: 'money', n: 15000000, text: 'Có {n} trong túi' },
      { id: 'nang-cap-3', count: 'upgrade', n: 3, text: 'Nâng cấp {n} lần' },
      { id: 'sao-4', now: 'rep', n: 4, text: 'Đạt {n} sao' },
      { id: 'nha-sam-1', count: 'homeBuy', n: 1, text: 'Sắm 1 món cho Nhà mình (nút Nhà mình → Mua sắm)', need: 'homeSet' },
      { id: 'nha-vuot', count: 'petPet', n: 1, text: 'Vuốt thú cưng ở Nhà mình 1 lần', need: 'pet' },
    ],
    pool: [
      { id: 'p-sua', count: 'fix', n: 2, text: 'Sửa {n} đồ hư', need: 'broken' },
      { id: 'p-tinh-huong', count: 'situation', n: 3, text: 'Giải quyết {n} tình huống' },
      { id: 'p-nang-cap', count: 'upgrade', n: 1, text: 'Nâng cấp 1 lần' },
      { id: 'p-cho-thue', count: 'rent', n: 1, text: 'Cho thuê 1 phòng trống', need: 'empty' },
      { id: 'p-tam-tru', count: 'register', n: 1, text: 'Đăng ký tạm trú cho 1 người', need: 'unregistered' },
      { id: 'p-review', count: 'goodReview', n: 2, text: 'Có {n} bài review tốt' },
      { id: 'p-hoi-bac-sau', count: 'gossip', n: 1, text: 'Hỏi chuyện hàng xóm với bác Sáu', need: 'gossip' },
      { id: 'p-ban', count: 'shopSale', n: 20, text: 'Tính tiền cho {n} khách ở tiệm', need: 'shop' },
      { id: 'p-hang-mua', count: 'shopSea', n: 10, text: 'Bán hàng mùa cho {n} khách', need: 'shopSeason' },
      { id: 'p-day-ke', now: 'shopFull', n: 1, text: 'Kệ tiệm không hết món nào', need: 'shop' },
      { id: 'p-tiem-cap', now: 'shopLvl', add: 1, cap: 5, text: 'Nâng tiệm tạp hoá lên cấp {n}', need: 'shop' },
      { id: 'p-tien', now: 'money', add: 5000000, step: 1000000, text: 'Để dành tới {n}' },
      { id: 'p-hai-long', now: 'happyAvg', add: 5, cap: 85, text: 'Hài lòng trung bình từ {n}', need: 'tenants' },
      { id: 'p-sao', now: 'rep', add: 0.2, step: 0.1, cap: 4.8, text: 'Đạt {n} sao' },
      { id: 'p-giup-xom', count: 'hoodJob', n: 1, text: 'Giúp hàng xóm 1 việc', need: 'khuPho' },
      { id: 'p-hop-dong', count: 'contract', n: 1, text: 'Ký 1 hợp đồng thuê', need: 'hopDong' },
      // Nhà mình (Bước 8A)
      { id: 'p-nha-sam', count: 'homeBuy', n: 2, text: 'Sắm {n} món cho Nhà mình', need: 'homeSet' },
      { id: 'p-nha-sang', now: 'sang', add: 20, step: 10, text: 'Nhà mình đạt {n} Sang', need: 'homeSet' },
      { id: 'p-nha-xom', now: 'xom', add: 5, cap: 100, text: 'Thân xóm Hoa Sứ từ {n}', need: 'home' },
      { id: 'p-nha-vuot', count: 'petPet', n: 3, text: 'Vuốt thú cưng {n} lần (mỗi con mỗi ngày 1 lần)', need: 'pet' },
      { id: 'p-nha-thu', count: 'petNew', n: 1, text: 'Nuôi thêm 1 thú cưng', need: 'petRoom' },
      { id: 'p-nha-xe', count: 'xeBuy', n: 1, text: 'Sắm xe hoặc đồ cho xe 1 lần', need: 'home' },
      // Chương 3 (Bước 8A)
      { id: 'p-dang-bai', count: 'adPost', n: 1, text: 'Đăng nhóm review tìm khách 1 lần', need: 'adPost' },
      { id: 'p-noi-that', count: 'setBuy', n: 1, text: 'Kê 1 bộ nội thất (bấm vào phòng)', need: 'furnish' },
      { id: 'p-nguoi-lam', now: 'staff', add: 1, cap: 4, text: 'Có {n} người làm cho dãy trọ', need: 'staff' },
      { id: 'p-metro', count: 'metroSit', n: 1, text: 'Giải quyết 1 chuyện thi công metro', need: 'metroWork' },
      // Tìm người làm (KICH-BAN-TUYEN-NGUOI.md Bước 4)
      { id: 'p-tuyen', count: 'hire', n: 1, text: 'Nhận 1 người làm vào việc còn trống (Nâng cấp → Người làm)', need: 'hireOpen' },
      // Chương 4 (Bước 7A2): dãy thứ hai
      { id: 'p-ghe-day2', count: 'trip2', n: 1, text: 'Ghé dãy thứ hai 1 lần (nút Bản đồ)', need: 'day2' },
      { id: 'p-sua-day2', count: 'fix2', n: 1, text: 'Sửa 1 đồ hư ở dãy thứ hai', need: 'broken2' },
      { id: 'p-noi-that-2', count: 'setBuy2', n: 1, text: 'Kê 1 bộ nội thất ở dãy thứ hai', need: 'furnish2' },
      { id: 'p-cho-thue-2', count: 'rent2', n: 1, text: 'Cho thuê 1 phòng ở dãy thứ hai (đứng ở dãy đó)', need: 'empty2' },
      { id: 'p-nghe-goi', count: 'call', n: 1, text: 'Nghe quản lý gọi về, tự quyết 1 chuyện ở dãy vắng chủ', need: 'mgrAway' },
      { id: 'p-sao-2', now: 'day2Rep', add: 0.2, step: 0.1, cap: 4.8, text: 'Dãy thứ hai đạt {n} sao', need: 'day2' },
    ],
  },

  // Việc ở quán (Quán theo khu Bước 8A, js/systems/shop-tasks.js): có quán nào thì Cô Ba giao lần lượt chuỗi việc của quán đó,
  //   chạy song song với nhiệm vụ chương (không chờ xong nhóm). Mỗi lúc một việc; xong thì bấm Nhận ở khung Cô Ba giao, mở việc kế.
  //   Việc nào lúc đó chưa làm được (need) thì để sau, làm việc kế trước. Xong hết chuỗi thì thôi.
  //   { id, text ({n}), reward, need?, một trong:
  //     now: 'chỉ số', n        chỉ số đạt n · gain: 'chỉ số', n  tăng thêm n kể từ lúc nhận việc · count: 'việc', n  làm n lần
  //     days: 'điều kiện', n    n ngày bán liền đạt (ngày quán bán ít quá thì không tính, không đứt chuỗi)
  //     months: 'điều kiện', n  n tháng liền đạt (xét cuối tháng) }
  //   Chỉ số: quanN / cafeN / cantinN phần, ly, món đã bán · quanStaff / cafeStaff / cantinStaff số người làm · quanRank / cantinRank hạng quán cơm, căn tin ·
  //           cafeGac lượt thuê phòng học nhóm · cafeUp / cantinUp số cấp đã nâng · roofBuilt / roofN / roofUp / roofStaff sân thượng tối (sửa xong, món đã bán, cấp, người làm)
  //   Việc: quanOrder nhập hàng · quanPaid ngày lương thu sổ không ai quỵt · quanDeal ký hợp đồng suất ăn · cafeRule đổi luật quán ·
  //         cantinGoodRv review từ 4 sao · cantinTiec nhận tiệc trà phòng họp (qv-tiec-hop) · roofParty lo trọn tiệc công ty bao sân thượng (đủ tay)
  //   Ngày: quanNoWait bán từ 20 phần mà không ai bỏ đi vì chờ lâu
  //   Tháng: cafeShelf còn kệ sách ông Khải · cafeThiQuiet tháng mùa thi không ai bỏ về vì ồn (tháng không thi thì bỏ qua) ·
  //          cantinStar sao căn tin cả tháng không dưới 4,5 · cantinBeat cả tháng không dưới 4,2 sao (sao quán chuỗi Mây Coffee không giành được)
  //   need: quanTab đang cho ghi sổ · cafeShelf còn kệ sách · cantinChain quán chuỗi đã về · roofOffer sân thượng đã / sắp được rủ thuê · roofBuilt sân thượng sửa xong
  shops: {
    quan: [
      { id: 'qc-ban', gain: 'quanN', n: 100, reward: 1500000, text: 'Bán {n} phần cơm' },
      { id: 'qc-nhap', count: 'quanOrder', n: 3, reward: 1000000, text: 'Nhập hàng cho quán {n} lần (nút Nhập hàng)' },
      { id: 'qc-nguoi', now: 'quanStaff', n: 2, reward: 2000000, text: 'Có {n} người làm ở quán (nút Người làm)' },
      { id: 'qc-cho', days: 'quanNoWait', n: 7, reward: 2500000, text: '{n} ngày bán liền không ai bỏ đi vì chờ lâu' },
      { id: 'qc-so', count: 'quanPaid', n: 1, reward: 2000000, need: 'quanTab', text: 'Ngày 10 thu sổ nợ mà không ai quỵt' },
      { id: 'qc-hang', now: 'quanRank', n: 3, reward: 3000000, text: 'Quán cơm lên hạng {n}' },
      { id: 'qc-lau', now: 'lauBuilt', n: 1, reward: 3000000, text: 'Sửa lầu trên quán thành chỗ ở ghép (bảng quán → Nâng cấp)' },
      { id: 'qc-lau-o', now: 'lauPeople', n: 6, reward: 2000000, need: 'lauBuilt', text: 'Có {n} công nhân ở trên lầu' },
      { id: 'qc-hop-dong', count: 'quanDeal', n: 1, reward: 4000000, text: 'Ký hợp đồng suất ăn với một xưởng (quán từ hạng 4)' },
      { id: 'qc-lau-sach', months: 'lauClean', n: 1, reward: 2500000, need: 'lauBuilt', text: 'Giữ lầu sạch trọn một tháng (bấm rác để dọn, hay nhờ trưởng lầu)' },
      { id: 'qc-lau-nang', now: 'lauUp', n: 8, reward: 3000000, need: 'lauBuilt', text: 'Nâng đồ trên lầu đủ {n} cấp' },
    ],
    cafe: [
      { id: 'cf-ban', gain: 'cafeN', n: 100, reward: 1500000, text: 'Bán {n} ly nước, món ăn' },
      { id: 'cf-luat', count: 'cafeRule', n: 1, reward: 800000, text: 'Đặt một luật quán (bảng Quán → Luật quán)' },
      { id: 'cf-nguoi', now: 'cafeStaff', n: 2, reward: 2000000, text: 'Có {n} người làm ở quán (nút Người làm)' },
      { id: 'cf-ke-sach', months: 'cafeShelf', n: 2, reward: 2000000, need: 'cafeShelf', text: 'Giữ kệ sách ông Khải {n} tháng liền' },
      { id: 'cf-nang', now: 'cafeUp', n: 8, reward: 2500000, text: 'Nâng cấp quán đủ {n} cấp' },
      { id: 'cf-gac', gain: 'cafeGac', n: 20, reward: 3000000, text: 'Cho thuê phòng trên lầu {n} lượt (sửa lầu trên trước)' },
      { id: 'cf-mua-thi', months: 'cafeThiQuiet', n: 1, reward: 3000000, text: 'Qua một mùa thi (tháng 6, tháng 12) không ai bỏ về vì ồn' },
    ],
    cantin: [
      { id: 'ct-ban', gain: 'cantinN', n: 100, reward: 1500000, text: 'Bán {n} món' },
      { id: 'ct-review', count: 'cantinGoodRv', n: 5, reward: 1500000, text: 'Có {n} review từ 4 sao' },
      { id: 'ct-nguoi', now: 'cantinStaff', n: 2, reward: 2000000, text: 'Có {n} người làm ở căn tin (nút Người làm)' },
      { id: 'ct-nang', now: 'cantinUp', n: 6, reward: 2500000, text: 'Nâng cấp căn tin đủ {n} cấp' },
      { id: 'ct-hang', now: 'cantinRank', n: 3, reward: 3000000, text: 'Căn tin lên hạng {n}' },
      { id: 'ct-roof', now: 'roofBuilt', n: 1, reward: 3000000, need: 'roofOffer', text: 'Thuê và sửa xong sân thượng toà nhà (chị Trâm rủ khi căn tin hạng 3)' },
      { id: 'ct-roof-ban', gain: 'roofN', n: 300, reward: 2000000, need: 'roofBuilt', text: 'Bán {n} món trên sân thượng' },
      { id: 'ct-roof-nguoi', now: 'roofStaff', n: 2, reward: 2000000, need: 'roofBuilt', text: 'Có {n} người làm sân thượng' },
      { id: 'ct-roof-nang', now: 'roofUp', n: 8, reward: 3000000, need: 'roofBuilt', text: 'Nâng sân thượng đủ {n} cấp' },
      { id: 'ct-tiec', count: 'cantinTiec', n: 2, reward: 2500000, text: 'Nhận {n} tiệc trà phòng họp' },
      { id: 'ct-sao', months: 'cantinStar', n: 1, reward: 3000000, text: 'Giữ từ 4,5 sao trọn một tháng' },
      { id: 'ct-roof-tiec', count: 'roofParty', n: 1, reward: 3000000, need: 'roofBuilt', text: 'Lo trọn một tiệc công ty bao sân thượng (đủ tay)' },
      { id: 'ct-chuoi', months: 'cantinBeat', n: 3, reward: 4000000, need: 'cantinChain', text: 'Không thua quán chuỗi một quý: {n} tháng liền không dưới 4,2 sao' },
    ],
    // Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 6): chuỗi thứ hai, chạy song song với quán theo khu (js/systems/shop-tasks.js lane 'oc')
    //   ocHun đã hùn · ocN dĩa đã bán · ocCrew có Chạy bàn + Dọn rửa · ocUp số cấp đã nâng · ocRank hạng quán ·
    //   việc ocHoa hai người ghét nhau ngồi chung mà làm hoà · tháng ocQuiet mở từ 5 tối mà không ai than ồn (oc:month quiet) · need ocHun
    oc: [
      { id: 'oc-hun', now: 'ocHun', n: 1, reward: 1500000, text: 'Hùn với chú Hai mở quán ốc (bấm quán ốc → Hùn)' },
      { id: 'oc-ban', gain: 'ocN', n: 300, reward: 2000000, need: 'ocHun', text: 'Bán {n} dĩa ốc' },
      { id: 'oc-nguoi', now: 'ocCrew', n: 1, reward: 2000000, need: 'ocHun', text: 'Có Chạy bàn và Dọn rửa ở quán ốc (nút Người làm)' },
      { id: 'oc-nang', now: 'ocUp', n: 8, reward: 2500000, need: 'ocHun', text: 'Nâng quán ốc đủ {n} cấp' },
      { id: 'oc-hoa', count: 'ocHoa', n: 1, reward: 3000000, need: 'ocHun', text: 'Xếp hai người đang ghét nhau ngồi chung bàn ốc mà làm hoà' },
      { id: 'oc-em', months: 'ocQuiet', n: 1, reward: 2500000, need: 'ocHun', text: 'Trọn một tháng quán ốc mở mà không ai than ồn' },
      { id: 'oc-hang', now: 'ocRank', n: 3, reward: 3000000, need: 'ocHun', text: 'Quán ốc lên hạng {n}' },
    ],
  },
};
