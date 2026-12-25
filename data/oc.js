// Quán ốc đêm chú Hai trước Trọ Xanh (KICH-BAN-QUAN-OC.md). js/systems/oc.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Bước 1A: chú Hai về lại hẻm (đã sang lại Trọ Xanh, tiễn chú được 1 tháng), hỏi hùn (chia đôi lời, mình đứng phụ được) hay cho thuê chỗ (2tr/tháng);
//   bàn ghế ra vỉa hè từ 17h, giờ đóng cửa 22 / 23 / 24h (khuya thì lời mà người thuê hai dãy than), cảnh vỉa hè (place 'oc'):
//   chú Hai nấu, mình bưng ốc, tính tiền, dọn bàn, quét vỏ. Mình không đứng thì chú bán một mình (× away.mul).
//   Cách B như ba quán kia: giờ game giữ nguyên, khách theo dòng; ngồi, ăn, chờ tính bằng giây thật. Trong cảnh quán giờ game chậm `slow` lần.
//   Bước 1B: nâng cấp 10 món (up, 35 cấp), hạng quán 5 bậc (rank), món mở theo cấp (menu from), bia (drink), đêm mưa (rain), tháng nóng (hot).
//   Bước 1C: kéo bố trí (slots, place), ai ngồi cạnh ai (ngoi), hạ lời (vốn món cao hơn, away.cap).
//   Bước 3: người làm (staff, tiền tố 'o-'), mình vắng chủ có người phụ thì bán khá hơn, chú Hai mệt (chuMet).
//   Bước 2: thực đơn theo chỗ của Bếp (menu draw / sea, gu), nhập ốc mức Ít / Vừa / Nhiều, ốc chết (stock), mùa (seasons), đêm mưa (rainLike, rain.wetSit).
//   Bước 4: luật quán (rules: lấn hẻm lan, ghi sổ so, nhạc nhac), nối tạp hoá (tiem), anh Sơn (son), tìm khách (view), người thuê nhắc (remind).
//   Bước 5: 12 tình huống 'oc-…' (sits; data/situations.js `oc: 'khoá'`, chỉ khi hùn, đứng trong hẻm 47 / Trọ Xanh, chuyện xảy ra lúc quán vừa mở `dayAt`).
DTC.data.oc = {
  name: 'Quán ốc chú Hai', short: 'Quán ốc', prop: 'tx',
  // Cảnh vỉa hè (js/gfx/oc-scene.js). Toạ độ cảnh, đơn vị điểm game. Mặt tiền Trọ Xanh trên cùng, vỉa hè giữa, lòng hẻm dưới.
  bounds: { x0: 0, x1: 408, top: -16, bottom: 214 },   // 0–288 trước Trọ Xanh, 288–408 trước nhà bên cạnh (bàn thêm khi nâng Bàn ghế)
  center: 204, narrow: 236, focus: 120,
  narrowTall: 176, focusTall: 108,
  slow: 8,                           // trong cảnh lúc quán mở: giờ game chậm 8 lần (17h–22h ≈ 44 giây thật, giờ cao điểm kín bàn; ba quán kia chậm 2)

  // Mở đầu: đã sang lại Trọ Xanh + tiễn chú Hai (tx-tien-chu-hai) được afterMonths tháng → ngày callDay chú gọi, comeDays ngày sau chú tới hỏi (oc-chu-hai-ve)
  //   "Để con tính": tháng sau hỏi lại. Lúc tiễn có tặng quà / đãi cơm (flags.haiTien) thì phần hùn còn hunNho.
  offer: { afterMonths: 1, callDay: 3, comeDays: 3 },
  hun: 15000000, hunNho: 10000000, quietDays: 5,   // quietDays (Bước 6): tháng mở từ chừng đó tối mới tính "không ai than ồn"
  rent: 2000000,                     // cho chú thuê chỗ: chú trả mỗi tháng (cuối tháng), chú tự quyết giờ giấc
  rentClose: 23,                     // cho thuê: chú tự mở tới 23h
  open: 17,                          // chú dọn bàn ghế ra lúc 17h
  closes: [22, 23, 24],
  // Giờ đóng cửa → người thuê hai dãy (hẻm 47, Trọ Xanh) cuối tháng. Chỉ tính tháng có mở quán.
  //   late: kiểu người / nét riêng hợp quán khuya (+), từ 23h · old: người già, nhà có con nhỏ · all: mọi người · hood: uy tín khu phố mỗi tháng
  closeFx: {
    22: { old: 0, all: 0, hood: 0 },
    23: { old: -2, all: 0, hood: 0 },
    24: { old: -4, all: -2, hood: -4 },
  },
  oldTypes: ['huu-tri', 'gia-dinh'],
  lateTypes: ['shipper', 'streamer', 'cong-nhan'], lateTraits: ['di-ca-dem'], late: 2,
  // Mở tới 24h liền warnAt tháng thì chú Bảy sang nhắc; liền shutAt tháng thì quán nghỉ shutDays đêm
  chuBay: { warnAt: 2, shutAt: 3, shutDays: 5 },

  // Dòng khách: mỗi giờ game bao nhiêu LƯỢT (một nhóm tính một lượt) [từ giờ, tới giờ, lượt / giờ]
  flow: [[17, 18.5, 0.9], [18.5, 19, 1.6], [19, 21, 2.4], [21, 22, 1.6], [22, 23, 1.7], [23, 24, 1.4]],
  // Kiểu khách: n số người, sit giây ngồi ăn (sau khi có món), dish số dĩa mỗi người lúc đầu, more tỉ lệ gọi thêm một dĩa, late chỉ tới từ giờ đó
  kinds: {
    nhau: { name: 'Nhóm nhậu', n: [3, 4], sit: [9, 12], dish: 0.8, more: 0.55, share: 0.3, looks: ['van-phong', 'cong-nhan', 'shipper', 'sinh-vien'] },
    sv:   { name: 'Nhóm sinh viên', n: [2, 4], sit: [7, 10], dish: 0.7, more: 0.35, share: 0.3, looks: ['sinh-vien'] },
    cap:  { name: 'Cặp đôi', n: [2, 2], sit: [6, 9], dish: 0.9, more: 0.3, share: 0.25, looks: ['cap-doi', 'van-phong'] },
    mot:  { name: 'Ghé một mình', n: [1, 1], sit: [5, 7], dish: 1, more: 0.2, share: 0.15, looks: ['shipper', 'cong-nhan', 'van-phong'] },
  },
  lateShare: { nhau: 0.5, sv: 0.2, cap: 0.1, mot: 0.2 },   // sau 22h: nhóm nhậu, người ca đêm
  tenantP: 0.25,                     // nhóm một người: phần là người thuê hai dãy ra ăn
  // Thực đơn: 3 món có sẵn, món khác mở theo cấp nâng (from [món nâng, cấp]). price giá dĩa, cost vốn ốc + gia vị + gas, like theo kiểu khách,
  //   color vẽ dĩa, minN nhóm ít nhất mấy người mới gọi (lẩu), once mỗi bàn một nồi, pot vẽ nồi lẩu thay dĩa.
  //   Bước 2 mới chọn món lên thực đơn, nhập ốc, mùa.
  menu: {
    ocHut:   { name: 'Ốc hút xào dừa', price: 50000, cost: 32000, draw: 1, sea: 1, like: { nhau: 0.4, sv: 0.3, cap: 0.3, mot: 0.4 }, color: '#c8743a', shell: '#8a5a3a' },
    bap:     { name: 'Bắp xào', price: 25000, cost: 13000, draw: 1, like: { nhau: 0.15, sv: 0.45, cap: 0.3, mot: 0.2 }, color: '#f2c84a', shell: '#e8d8a0' },
    ngheu:   { name: 'Nghêu hấp sả', price: 55000, cost: 35000, draw: 1, sea: 1, like: { nhau: 0.45, sv: 0.25, cap: 0.4, mot: 0.4 }, color: '#e8dcc0', shell: '#d8c8a8' },
    soHuyet: { name: 'Sò huyết rang me', price: 60000, cost: 39000, draw: 2, sea: 1, from: ['bep', 1], like: { nhau: 0.45, sv: 0.2, cap: 0.35, mot: 0.25 }, color: '#a8302a', shell: '#6a5a4a' },
    hotVit:  { name: 'Hột vịt lộn xào me', price: 30000, cost: 18000, draw: 1, from: ['bep', 1], like: { nhau: 0.25, sv: 0.4, cap: 0.2, mot: 0.45 }, color: '#d8a050', shell: '#f4ecd8' },
    ocLen:   { name: 'Ốc len xào dừa', price: 80000, cost: 53000, draw: 2, sea: 1, from: ['be', 2], like: { nhau: 0.35, sv: 0.1, cap: 0.35, mot: 0.2 }, color: '#5a3a2a', shell: '#3a2a22' },
    cangGhe: { name: 'Càng ghẹ rang muối', price: 90000, cost: 60000, draw: 2, sea: 1, from: ['be', 2], like: { nhau: 0.35, sv: 0.05, cap: 0.3, mot: 0.15 }, color: '#e8603a', shell: '#c8443a' },
    soDiep:  { name: 'Sò điệp nướng mỡ hành', price: 70000, cost: 45000, draw: 3, sea: 1, grill: 1, from: ['lo', 1], like: { nhau: 0.5, sv: 0.4, cap: 0.5, mot: 0.35 }, color: '#f0d8b0', shell: '#e8c8a0' },
    mongTay: { name: 'Ốc móng tay xào bơ tỏi', price: 75000, cost: 49000, draw: 2, sea: 1, grill: 1, from: ['lo', 2], like: { nhau: 0.55, sv: 0.3, cap: 0.35, mot: 0.2 }, color: '#e0b860', shell: '#c8a070' },
    lau:     { name: 'Lẩu ốc', price: 220000, cost: 145000, draw: 3, sea: 1, from: ['bep', 4], minN: 3, once: true, pot: true, like: { nhau: 0.7, sv: 0.35, cap: 0, mot: 0 }, color: '#d8603a', shell: '#8a5a3a' },
  },
  // Bia, nước ngọt (mở khi nâng Thùng đá): không cần nấu, tính lúc tính tiền theo số người × fx.drink
  drink: { name: 'Bia, nước ngọt', price: 20000, cost: 14000 },
  // Chú Hai nấu: cook giây mỗi chảo (một chảo được batch dĩa cùng món). Dĩa nấu xong để trên xe đẩy chờ bưng.
  cook: 1.8, batch: 3,
  // Chờ (giây thật): ngồi chờ món quá foodSlow thì bực; quá foodHelp chú Hai bỏ bếp đi bưng giùm. Giơ tay tính tiền quá billHelp chú tính giùm.
  //   Không còn bàn: đứng chờ bên lề tối đa waitMax rồi về. Dọn bàn: bàn có vỏ ốc thì khách không ngồi; chú dọn giùm khi rảnh quá cleanHelp giây.
  foodSlow: 7, foodHelp: 9, billSlow: 5, billHelp: 7, waitMax: 6, cleanHelp: 8,
  // Vỏ ốc rơi xuống đất khi khách ăn (mỗi giây mỗi bàn), quá dirtyAt cái thì khách mới tới chê dơ. Đóng cửa chú tự quét.
  shellDrop: 0.18, shellMax: 24, dirtyAt: 9,
  // Tiếng quán 0–100 (bắt đầu start): phục vụ nhanh lên, chậm / dơ xuống. Khách × (rateLo + (rateHi − rateLo) × tiếng / 100)
  rep: { start: 50, fast: 0.6, slow: -1.2, dirty: -0.8, help: -0.6, lost: -0.6, rateLo: 0.8, rateHi: 1.2 },
  // Mình không đứng quán (hùn): chú Hai bán một mình. Cho thuê: chú bán, mình không có phần (chỉ tiền chỗ).
  //   cap: chú một mình tối đa bao nhiêu lượt mỗi giờ game (nấu, bưng, tính tiền một mình; Bước 3 có người làm thì nâng)
  away: { mul: 0.7, cap: 2.2 },
  // ----- Bước 3: người làm (data/hire.js roles 'o-…', js/systems/oc-staff.js), chú Hai mệt -----
  //   Chỉ khi hùn (cho thuê thì chú tự lo). Lương trả cuối tháng theo ngày làm, trừ vào lời trước khi chia đôi (như tiền điện).
  //   home / spot: chỗ đứng trong cảnh. Hiệu quả = bậc tay nghề × tính cách × Tay chân lanh lẹ × mệt (như người làm quán khác).
  //   grillSlow: món nướng (menu grill) mà không có người đứng lò thì chú nướng lâu gấp chừng này · bepCook: phụ bếp nấu một chảo lâu hơn chú chừng này
  //   away (mình không đứng): ban / don cộng vào away.mul (0,7 → 0,85 → 0,9) theo hiệu quả · cap: chú kham thêm lượt mỗi giờ nhờ người phụ
  //     litter: không có người dọn thì khách vãn dần trong tối (tới giờ dọn hàng mất chừng này phần) · bepMul: chú nghỉ, phụ bếp đứng bếp thay thì × chừng này
  //   tenant: người thuê hai dãy trong hẻm xin làm thêm (oc-lam-them): kiểu types, từ ngày day, mỗi tháng ask khả năng, hài lòng từ minHappy;
  //     lương × wageMul trừ vào tiền phòng, vui +happy mỗi tháng. Chỉ việc roles.
  staff: {
    roles: [
      { id: 'o-ban', name: 'Chạy bàn', wage: 2500000, home: [100, 104], fx: ['Bưng ốc ra bàn, tính tiền bàn giơ tay', 'Mình đi vắng: quán bán ×0,85 thay vì ×0,7, chú kham thêm khách'] },
      { id: 'o-don', name: 'Dọn rửa', wage: 2000000, home: [112, 116], fx: ['Dọn bàn còn vỏ, quét vỏ ốc dưới đất', 'Mình đi vắng: vỏ ốc không đọng, khách không vãn dần trong tối'] },
      { id: 'o-nuong', name: 'Đứng lò', wage: 2800000, needLo: true, spot: [81, 49], fx: ['Đứng lò nướng sò điệp, móng tay riêng, chú Hai rảnh tay xào', 'Chưa có ai đứng lò thì chú nướng chậm (món nướng ra lâu gấp 1,3)'] },
      { id: 'o-bep', name: 'Phụ bếp', wage: 3000000, spot: [62, 60], fx: ['Đứng chảo thứ hai phụ chú Hai, món ra nhanh hơn, chú đỡ mệt', 'Chú Hai nghỉ thì đứng bếp thay, quán vẫn mở'] },
    ],
    fast: 1.25, apron: '#2f6a8a', speed: 0.9,
    grillSlow: 1.3, bepCook: 1.15,
    away: { ban: 0.15, don: 0.05, cap: { ban: 0.8, don: 0.3, bep: 0.6, nuong: 0.5 }, litter: 0.15, bepMul: 0.85 },
    tired: { day: 7, busy: 14, busyMul: 0.5, rest: 70, mood: { cham: 0.85, thuong: 1, bieng: 1.3 }, slow: 50, slowMax: 0.35, sick: 75, sickP: 0.2, quit: 90, quitP: 0.35, week: 7 },
    tenant: { types: ['sinh-vien', 'shipper', 'cong-nhan', 'ban-online', 'nghe-si', 'streamer'], roles: ['o-ban', 'o-don'], wageMul: 0.6, happy: 2, ask: 0.4, day: 5, minHappy: 30 },
  },
  // Chú Hai mệt (0–100, hùn mới tính). Mỗi sáng theo tối qua: đóng 22h hồi lại (close[22] âm), 23h lên chậm, 24h lên nhanh; tối qua nghỉ thì off.
  //   Đông hơn busyAt bàn mà ít người phụ (mình đứng, chạy bàn, dọn rửa, phụ bếp) thì lên thêm busy × min(1, (bàn − busyAt) / busyAt) × (1 − phần được phụ).
  //   Từ slow: chú nấu chậm dần (tới × (1 + slowMax) lúc 100). Từ ask: mỗi sáng askP khả năng chú xin nghỉ tối nay (không có phụ bếp thì quán đóng).
  //   Bảng quán có nút Cho chú nghỉ tối nay. Mệt trung bình mỗi tháng ghi lại (state.oc.tiredHist) cho tình huống chú về quê (Bước 5).
  chuMet: { start: 20, close: { 22: -8, 23: 2, 24: 5 }, off: -30, busyAt: 10, busy: 3, help: { me: 0.6, ban: 0.35, don: 0.25, bep: 0.4 }, slow: 60, slowMax: 0.4, ask: 75, askP: 0.3 },
  // Đêm mưa (DTC.Weather.raining): chưa có bạt thì khách còn rain.keep; Bạt che fx.rain giữ lại phần mất (1 = không mất ai)
  rain: { keep: 0.5, wetSit: 0.6 },   // Bước 2: bàn không che kịp (xác suất 1 − fx.rain) thì khách ăn vội, ngồi × wetSit
  // Tháng nóng (tháng lịch): Thùng đá cấp có fx.hot thì khách × fx.hot
  hot: [3, 4, 5],
  // Xe đẩy bán đầu hẻm (Xe đẩy fx.cart): từ 17h tới cart.back, khách tới quán × (1 + fx.cart)
  cart: { back: 19 },
  // Khói bếp: Bếp chưa có hút khói (fx.hood) hoặc Lò nướng chưa có hút khói thì người thuê Trọ Xanh (prop) than mỗi tháng có mở quán
  smoke: { v: -1 },
  // Bàn trên vỉa hè, theo thứ tự mở (vị trí thật theo ô bố trí slots): Bàn ghế fx.tables bàn đầu. Mỗi bàn 4 ghế đẩu: trái, phải, sau (ngồi quay mặt xuống), trước (quay lưng)
  tables: [
    { id: 'T1', x: 114, y: 84 }, { id: 'T2', x: 139, y: 134 }, { id: 'T3', x: 164, y: 84 }, { id: 'T4', x: 189, y: 134 },
    { id: 'T5', x: 214, y: 84 }, { id: 'T6', x: 239, y: 134 }, { id: 'T7', x: 264, y: 84 }, { id: 'T8', x: 289, y: 134 },
    { id: 'T9', x: 314, y: 84 }, { id: 'T10', x: 339, y: 134 }, { id: 'T11', x: 364, y: 84 }, { id: 'T12', x: 389, y: 134 },
  ],
  seats: [[-15, 3, 'right'], [15, 3, 'left'], [-5, -9, 'down'], [6, 13, 'up']],
  // ----- Bước 2: thực đơn, nhập ốc, mùa (KICH-BAN-QUAN-OC.md mục 6, 10)
  //   Thực đơn: chọn tối đa fx.menu món (Bếp 3 → 6) trong bảng quán, state.oc.menu (null = tự lấy món mở trước). Bia không chiếm chỗ.
  //     Món: draw % kéo thêm khách khi có trên thực đơn (6 món xịn cộng ~14%) · sea cần ốc sống trong thau (bắp, hột vịt thì không)
  //     lateDraw: hột vịt lộn có trên thực đơn thì sau 22h khách × (1 + lateDraw / 100) · rainLike: đêm mưa món đó được gọi gấp mấy lần
  //     gu: kiểu người thuê mê món nào; ngồi xuống thấy món đó thì khen, tháng đó vui +1 (một lần)
  lateDraw: 10,
  rainLike: { ngheu: 2, lau: 2 },
  gu: {
    'sinh-vien': ['bap', 'hotVit'], 'cap-doi': ['soDiep', 'mongTay'], 'shipper': ['ocHut', 'ngheu'], 'ban-online': ['mongTay', 'bap'],
    'huu-tri': ['ngheu', 'soHuyet'], 'streamer': ['lau', 'soDiep'], 'van-phong': ['soDiep', 'ocLen'], 'cong-nhan': ['ocHut', 'hotVit'],
    'gia-dinh': ['bap', 'ngheu'], 'nuoc-ngoai': ['cangGhe', 'soDiep'], 'nghe-si': ['ocLen', 'mongTay'],
  },
  //   Nhập ốc: 4h sáng chú Hai chạy chợ đầu mối, mình chỉ chọn mức (state.oc.buy) một lần, ngày nào cũng vậy: nhập cho thau đủ per[mức] × số bàn dĩa ốc sống (tối đa max).
//     Vốn ốc tính vào giá vốn từng dĩa lúc bán (cost), ốc chết thì mất thêm deadCost mỗi dĩa.
  //     Ốc dư qua đêm mỗi sáng chết fx.night phần; lô để quá fx.alive ngày thì chết fx.die phần (Bể ốc nâng thì ít chết, sống lâu hơn). Mỗi dĩa chết mất deadCost.
//     Chú bán lô cũ trước.
  //     Hết ốc: món cần ốc tắt; nhóm khách mà chỉ còn bắp / hột vịt thì noFood phần bỏ về. Không nhập gì thì keep: món ốc không bán.
  stock: { per: { it: 3, vua: 5, nhieu: 7 }, names: { it: 'Ít', vua: 'Vừa', nhieu: 'Nhiều' }, start: 'vua', alive: 2, night: 0.1, die: 0.4, deadCost: 26000, noFood: 0.6, max: 160 },
  //   Mùa (tháng lịch): drink bia × · like món × · cost vốn món × · seaCost vốn mọi món ốc × · tenant người thuê ra ăn × · rate khách ngoài × · marketOff ngày chợ nghỉ
  seasons: [
    { id: 'nong', name: 'Mùa nóng', icon: '☀️', months: [3, 4, 5], drink: 1.5, note: 'Bia, nước ngọt bán chạy gấp rưỡi; có tủ bia thì khách đông hơn.' },
    { id: 'mua', name: 'Mùa mưa', icon: '🌧️', months: [5, 6, 7, 8, 9, 10], like: { ngheu: 1.5, lau: 1.5 }, cost: { ngheu: 0.85 }, note: 'Nghêu hấp, lẩu ốc ăn chạy, nghêu rẻ. Chưa có bạt thì đêm mưa mất khách.' },
    { id: 'he', name: 'Hè', icon: '🎒', months: [6, 7], tenant: 0.5, rate: 1.08, note: 'Sinh viên về quê, người thuê ít ra ăn; khách ngoài đông hơn.' },
    { id: 'gio', name: 'Gió chướng', icon: '🌬️', months: [12, 1], seaCost: 1.25, note: 'Biển động, ốc chợ đắt thêm 25%.' },
    { id: 'tet', name: 'Tết', icon: '🧧', months: [1], marketOff: [1, 2, 3], note: 'Chợ đầu mối nghỉ ngày 1–3: không nhập được ốc, cuối tháng Chạp nhập nhiều.' },
  ],

  // ----- Bước 1C: bố trí. 12 ô trên vỉa hè (hai hàng hai bên lối giữa); bàn Tn mặc định ở ô thứ n. Trước cổng Trọ Xanh (gate) chừa lối, không có ô.
  //   Bấm Bố trí rồi kéo bàn qua ô khác (ô có bàn thì đổi chỗ). Bàn đang có khách không dời được.
  //   tag: bep gần bếp (dĩa ra nhanh, khách chờ được lâu hơn; bếp chưa hút khói thì khói) · duong sát lòng hẻm (mùa nóng thoáng, ngồi lâu gọi thêm; xe chạy ngang bụi)
  //        den dưới dây đèn (Đèn từ cấp 1: khách chụp hình khoe, tiếng quán lên)
  slots: [
    { id: 'A1', x: 114, y: 84, tag: ['bep', 'den'] }, { id: 'B1', x: 139, y: 134, tag: ['bep', 'duong'] },
    { id: 'A2', x: 164, y: 84, tag: ['bep'] }, { id: 'B2', x: 189, y: 134, tag: ['duong'] },
    { id: 'A3', x: 214, y: 84, tag: ['den'] }, { id: 'B3', x: 239, y: 134, tag: ['duong', 'den'] },
    { id: 'A4', x: 264, y: 84, tag: [] }, { id: 'B4', x: 289, y: 134, tag: ['duong'] },
    { id: 'A5', x: 314, y: 84, tag: ['den'] }, { id: 'B5', x: 339, y: 134, tag: ['duong', 'den'] },
    { id: 'A6', x: 364, y: 84, tag: [] }, { id: 'B6', x: 389, y: 134, tag: ['duong'] },
  ],
  gate: [130, 46, 18, 60],          // lối vào cổng Trọ Xanh (vẽ đỏ lúc bố trí)
  // Tác dụng từng loại ô (cảnh đứng bán). P là xác suất mỗi nhóm khi ngồi xuống
  place: {
    bep: { slow: 2, smokeP: 0.35, smokeRep: -0.4, smokeSit: 0.85 },
    duong: { dustP: 0.22, dustRep: -0.3, hotSit: 1.15, hotMore: 0.1, dustBat: 4 },   // Bạt che từ cấp dustBat (mái tôn) đỡ bụi
    den: { photoP: 0.25, photoP2: 0.4, photoRep: 0.5 },                               // photoP2: Đèn từ cấp 2 (đèn lồng)
  },
  // ----- Ai ngồi cạnh ai (KICH-BAN-QUAN-OC.md mục 4). Người thuê hai dãy trong hẻm ra ăn một mình (p mỗi lượt khách, có người thuê thì mới có)
  //   tới nơi đứng chờ chỗ wait giây (có dấu ?): bấm người đó rồi bấm một bàn (bàn trống hoặc bàn người thuê khác còn ghế).
  //   Không ai xếp thì tự tìm bàn có người thân, không có thì bàn trống.
  //   Ngồi chung: thân (quan hệ ≥ love) cả hai +1 vui, quan hệ +1 · bình thường quenP quen thêm +1 · ghét hoaP làm hoà +3, còn lại cãi −2 (bàn gần bực, tiếng quán −).
  //   Mỗi cặp mỗi tháng đổi tối đa ±cap. Cùng dãy dùng quan hệ hàng xóm (Neighbors); khác dãy lưu riêng state.oc.rels (đầu tiên theo độ hợp kiểu × crossK).
  //   vui: mỗi người mỗi tháng cộng tối đa vuiMax vào hài lòng (dòng "ăn ốc với người thân").
  ngoi: { p: 0.22, wait: 5, love: 5, hate: -5, quenP: 0.5, hoaP: 0.3, than: 1, quen: 1, hoa: 3, cai: -2, cap: 3, crossK: 0.8, crossMax: 6, vuiMax: 2, fightRep: -0.6, fightR: 60 },
  // Chỗ trong cảnh
  spot: { bep: [44, 84], chu: [40, 72], ready: [62, 88], me: [76, 100], wait: [[22, 160], [34, 166], [96, 160], [400, 160], [388, 166]], laneY: 112, laneY2: 160, enterL: -12, enterR: 300, roadY: 186 },
  // Ngoài hẻm (cảnh dãy trọ): hẻm 47 trước lô Trọ Xanh (house lot 3) · cảnh Trọ Xanh: trên mặt hẻm cạnh cổng
  outside: { hem: { x: 482, w: 106 }, tx: { x: 40, w: 120 } },

  // ----- Nâng cấp (Bước 1B): 10 món, 35 cấp. Mình trả hết tiền nâng (chia đôi lời không trừ). Cho thuê: chú Hai tự nâng một cấp mỗi chuThue.every tháng.
  //   levels[0] là đồ có sẵn. price tiền nâng, rank cần hạng quán, monthly tiền điện mỗi tháng (trừ vào lời trước khi chia), fx tác dụng:
  //   tables số bàn · more cộng tỉ lệ gọi thêm · sit × giây ngồi · rain giữ khách đêm mưa (0–1) · fame % khách · cook giây mỗi chảo · batch dĩa mỗi chảo
  //   hood bếp có hút khói · grill lò có hút khói · drink ly bia mỗi người · hot × khách tháng nóng · fast cộng tiếng quán khi ra món nhanh · cart xe đẩy đầu hẻm
  //   Món ăn mở theo cấp: menu[...].from.
  chuThue: { every: 3 },
  up: [
    { id: 'banghe', name: 'Bàn ghế', icon: '🪑', desc: 'Thêm bàn, ngồi êm thì gọi thêm.', levels: [
      { name: 'Bàn nhựa xanh, ghế đỏ (4 bàn)', fx: { tables: 4 } },
      { name: 'Thêm bàn nhựa (6 bàn)', price: 3000000, fx: { tables: 6 } },
      { name: 'Bàn inox mặt sáng (8 bàn)', price: 7000000, fx: { tables: 8, more: 0.04 } },
      { name: 'Bàn inox có ô dù (10 bàn)', price: 13000000, rank: 2, fx: { tables: 10, more: 0.07, rain: 0.15 } },
      { name: 'Bàn gỗ dài, ghế đôn (12 bàn)', price: 22000000, rank: 3, fx: { tables: 12, more: 0.12, fame: 4 } },
    ] },
    { id: 'bat', name: 'Bạt che', icon: '⛺', desc: 'Đêm mưa giữ khách. Chưa có gì che thì mưa mất nửa khách.', levels: [
      { name: 'Không có gì che', fx: { rain: 0 } },
      { name: 'Tấm bạt xanh che xe đẩy', price: 1500000, fx: { rain: 0.2 } },
      { name: 'Bạt kéo sọc xanh trắng', price: 4000000, fx: { rain: 0.4, fame: 1 } },
      { name: 'Mái hiên kéo tay sọc đỏ', price: 8000000, fx: { rain: 0.6, fame: 2 } },
      { name: 'Nhà bạt khung sắt', price: 15000000, rank: 2, fx: { rain: 0.85, fame: 3 } },
      { name: 'Mái tôn sáng có máng xối', price: 26000000, rank: 3, fx: { rain: 1, fame: 5 } },
    ] },
    { id: 'bep', name: 'Bếp', icon: '🔥', desc: 'Ra món nhanh, mở món mới. Có hút khói thì người thuê Trọ Xanh hết than khói.', levels: [
      { name: 'Lò than tổ ong', fx: { cook: 1.8, batch: 3, menu: 3 } },
      { name: 'Bếp ga đôi', price: 3500000, fx: { cook: 1.6, batch: 3, menu: 4 } },
      { name: 'Bếp ga ba lò, kệ inox', price: 8000000, fx: { cook: 1.45, batch: 4, menu: 5 } },
      { name: 'Chụp hút khói inox', price: 14000000, rank: 2, fx: { cook: 1.35, batch: 4, hood: 1, menu: 5 } },
      { name: 'Bếp khè công nghiệp', price: 24000000, rank: 4, fx: { cook: 1.15, batch: 5, hood: 1, menu: 6 } },
    ] },
    { id: 'be', name: 'Bể ốc', icon: '🐚', desc: 'Ốc sống lâu hơn (ít chết), khách thích đứng nhìn, mở món đắt.', levels: [
      { name: 'Ba thau nhựa', fx: {} },
      { name: 'Thau có vòi nước chảy', price: 2000000, fx: { fame: 2, night: 0.08, die: 0.32 } },
      { name: 'Bể kính', price: 7000000, fx: { fame: 5, night: 0.06, die: 0.25 } },
      { name: 'Bể kính sục khí', price: 12000000, rank: 2, monthly: 200000, fx: { fame: 8, alive: 3, night: 0.04, die: 0.2 } },
      { name: 'Dãy bể có đèn, chỉ con nào lấy con đó', price: 22000000, rank: 4, monthly: 350000, fx: { fame: 12, alive: 4, night: 0.02, die: 0.15 } },
    ] },
    { id: 'den', name: 'Đèn', icon: '💡', desc: 'Sáng đẹp thì khách từ xa thấy, ghé đông hơn.', levels: [
      { name: 'Mấy bóng tròn treo dây', fx: {} },
      { name: 'Dây đèn vàng giăng ngang', price: 1500000, fx: { fame: 4 } },
      { name: 'Đèn lồng đỏ', price: 4500000, fx: { fame: 7 } },
      { name: 'Bảng neon "ỐC CHÚ HAI"', price: 10000000, rank: 2, monthly: 150000, fx: { fame: 11 } },
      { name: 'Viền neon chạy chữ', price: 18000000, rank: 4, monthly: 250000, fx: { fame: 15 } },
    ] },
    { id: 'da', name: 'Thùng đá', icon: '🧊', desc: 'Bán bia, nước ngọt. Tủ mát thì tháng nóng đông khách.', levels: [
      { name: 'Thùng xốp trà đá', fx: {} },
      { name: 'Thùng đá inox, có bia', price: 3000000, fx: { drink: 0.45 } },
      { name: 'Tủ bia đứng', price: 8000000, monthly: 300000, fx: { drink: 0.65, hot: 1.15 } },
      { name: 'Tủ bia + máy làm đá viên', price: 14000000, rank: 3, monthly: 450000, fx: { drink: 0.85, hot: 1.25 } },
    ] },
    { id: 'lo', name: 'Lò nướng', icon: '🍢', desc: 'Mở món nướng. Lò chưa có hút khói thì khói bay vô phòng Trọ Xanh.', levels: [
      { name: 'Chưa có lò', fx: {} },
      { name: 'Lò than nhỏ', price: 4000000, fx: { fame: 2 } },
      { name: 'Lò nướng đôi', price: 9000000, fx: { fame: 4 } },
      { name: 'Lò nướng có hút khói', price: 16000000, rank: 3, fx: { fame: 6, grill: 1 } },
    ] },
    { id: 'cham', name: 'Chén chấm', icon: '🥣', desc: 'Nước chấm ngon thì khách khen nhiều, quay lại.', levels: [
      { name: 'Muối tiêu chanh', fx: {} },
      { name: 'Muối ớt xanh', price: 1000000, fx: { fast: 0.2, fame: 2 } },
      { name: 'Nước chấm "bí truyền" chú Hai', price: 3500000, fx: { fast: 0.4, fame: 4 } },
      { name: 'Bộ chén chấm riêng từng món', price: 7000000, rank: 3, fx: { fast: 0.6, fame: 7 } },
    ] },
    { id: 'loa', name: 'Loa', icon: '🔊', desc: 'Có nhạc thì khách ngồi lâu, gọi thêm.', levels: [
      { name: 'Radio cũ của chú Hai', fx: {} },
      { name: 'Loa bolero treo tường', price: 1500000, fx: { more: 0.06, sit: 1.05 } },
      { name: 'Loa kéo', price: 5000000, monthly: 100000, fx: { more: 0.12, sit: 1.1 } },
      { name: 'Loa kéo + tivi karaoke', price: 12000000, rank: 3, monthly: 200000, fx: { more: 0.18, sit: 1.15, fame: 3 } },
    ] },
    { id: 'xe', name: 'Xe đẩy', icon: '🛒', desc: 'Đẩy ra đầu hẻm bán 17h – 19h, kéo khách vào hẻm.', levels: [
      { name: 'Chưa có', fx: {} },
      { name: 'Xe đẩy nhỏ đầu hẻm', price: 6000000, fx: { cart: 0.4, fame: 2 } },
      { name: 'Xe ba gác có loa rao', price: 14000000, rank: 3, fx: { cart: 0.7, fame: 4 } },
    ] },
  ],
  // Hạng quán: cần tổng cấp đã nâng (up) + số dĩa đã bán (n). Khách × mul. Lên hạng mở cấp nâng có rank.
  rank: [
    { name: 'Quán cóc', up: 0, n: 0, mul: 1 },
    { name: 'Quán quen trong hẻm', up: 6, n: 400, mul: 1.04 },
    { name: 'Ốc ngon xóm này', up: 14, n: 1500, mul: 1.08 },
    { name: 'Có tên trên nhóm ăn uống', up: 22, n: 4000, mul: 1.13 },
    { name: 'Ốc chú Hai lên báo', up: 30, n: 8000, mul: 1.18 },
  ],

  // ----- Bước 4: luật quán (KICH-BAN-QUAN-OC.md mục 8, 12). Chỉ khi hùn; cho thuê thì chú Hai tự lo (gọn · không ghi sổ · bolero).
  //   lan (lấn hẻm): gon gọn trên vỉa hè · ra kê thêm bàn xuống lòng hẻm (road, theo cấp Bàn ghế), khách thấy đông ghé thêm rate,
  //     xe máy phải lách (tiếng quán honkRep mỗi lần bóp kèn), người thuê hai dãy than xe ra vào khó (tenant, cổng hẹp gateK lần), uy tín khu phố hood mỗi tháng.
  //     Vắng chủ: khách × (1 + away × số bàn thêm), chú kham thêm cap lượt mỗi bàn. Đếm tháng lấn hẻm (state.oc.lanRun) cho phường dẹp (Bước 5).
  //   so (ghi sổ): khong · thue người thuê hai dãy ghi sổ được · ai khách quen ngoài cũng ghi.
  //     Người thuê ra ăn nhiều hơn (tenantP ×), mỗi bàn người thuê tenant phần xin ghi; cuối tháng ai còn ở trả đủ, dọn đi giữa chừng thì quỵt outP.
  //     Khách ngoài (ai): outside phần bàn ghi sổ, cuối tháng thu được outPay, còn lại quỵt. Ghi được thì khách quen ghé thêm rate.
  //     Người thuê có ghi sổ trong tháng thì vui happy. Vắng chủ: awayTenant phần bàn là người thuê ghi sổ.
  //   nhac: tat (radio tắt: loa không có tác dụng) · bolero (mặc định, loa như cấp đang có, người già vui old)
  //     · karaoke (cần Loa cấp karaokeLv: khách × rate, gọi thêm more; người thuê than tenant, người già old, người trẻ youngV (kiểu young); uy tín khu phố hood mỗi tháng)
  //   Tháng có mở quán từ minDays đêm mới tính hài lòng / uy tín.
  rules: {
    lan: { opts: ['gon', 'ra'], start: 'gon', names: { gon: 'Gọn trên vỉa hè', ra: 'Kê ra lòng hẻm' },
      note: { gon: 'Xe máy chạy thoải mái, hàng xóm không ai than.', ra: 'Thêm bàn dưới lòng hẻm, khách thấy đông ghé thêm. Xe máy phải lách, người thuê than xe ra vào khó, khu phố để ý.' } },
    so: { opts: ['khong', 'thue', 'ai'], start: 'khong', names: { khong: 'Không ghi sổ', thue: 'Người thuê ghi sổ', ai: 'Ai cũng ghi' },
      note: { khong: 'Ăn xong trả liền.', thue: 'Người thuê hai dãy ăn trước, cuối tháng trả. Ra ăn nhiều hơn, vui hơn. Ai dọn đi giữa tháng có khi quỵt.', ai: 'Khách quen ngoài hẻm cũng ghi được, khách ghé thêm. Cuối tháng có người quỵt.' } },
    nhac: { opts: ['tat', 'bolero', 'karaoke'], start: 'bolero', names: { tat: 'Tắt nhạc', bolero: 'Bolero nhỏ', karaoke: 'Karaoke' },
      note: { tat: 'Yên tĩnh, loa không có tác dụng.', bolero: 'Loa mở nhỏ, người lớn tuổi trong dãy nghe ké thích.', karaoke: 'Khách hát hò đông vui, gọi thêm. Người thuê than ồn, người già khó ngủ, khu phố để ý.' } },
  },
  lan: { road: [{ id: 'L1', x: 164, y: 174 }, { id: 'L2', x: 214, y: 174 }, { id: 'L3', x: 264, y: 174 }, { id: 'L4', x: 314, y: 174 }],
    base: 2, perLv: 0.5, rate: 1.04, away: 0.03, cap: 0.25, hood: -1, tenant: -1, gateK: 2, honkP: 0.35, honkRep: -0.15, roadY: 203, motoY: [199, 210], entry: [100, 189, 239, 289, 340, 384] },
  so: { tenant: 0.4, tenantP: 1.25, outside: 0.12, outPay: 0.85, outP: 0.3, rate: 1.08, happy: 1, awayTenant: 0.08 },
  nhac: { karaokeLv: 3, rate: 1.12, more: 0.05, tenant: -2, old: -3, youngV: 0, bolero: 1, hood: -2, minDays: 5,
    young: ['sinh-vien', 'streamer', 'shipper', 'nghe-si', 'cong-nhan'] },
  // Tạp hoá của mình (hẻm 47): quán mở thì nước suối, nước ngọt bán chạy hơn (boost); Thùng đá có bia thì quán lấy bia, nước sỉ ở tiệm, tiệm lời siLai mỗi lon
  tiem: { boost: { nuoc: 1.1, ngot: 1.1 }, siLai: 2000 },
  // Anh Sơn (cà phê đầu hẻm): quán ốc mở từ minDays đêm trong tháng thì cà phê tối vắng, thân −close mỗi tháng.
  //   Sau afterMonths tháng hùn anh hỏi bán chung (oc-anh-son): chung → thân +than, khách cà phê qua ăn ốc (rate), khách ốc gọi nước bên anh (drink ×); khong → thân −2, vẫn tụt.
  son: { minDays: 10, close: -1, afterMonths: 2, day: 6, than: 6, rate: 1.05, drink: 0.85 },
  // Tìm khách (viewing.js): tháng này quán có mở từ minDays đêm thì người xem phòng hai dãy trong hẻm: người trẻ × (1 + per × hạng quán), người lớn tuổi × (1 − oldPer × hạng)
  //   karaoke: người lớn tuổi × karaokeOld thêm
  view: { minDays: 3, per: 0.04, oldPer: 0.025, karaokeOld: 0.85,
    young: ['sinh-vien', 'shipper', 'streamer', 'cong-nhan', 'van-phong', 'cap-doi', 'nghe-si'], old: ['huu-tri', 'gia-dinh'] },
  // Quán nghỉ liền closedDays đêm (chú nghỉ, chú Bảy bắt nghỉ) thì người thuê hay ăn nhắc
  remind: { closedDays: 3 },

  // ----- Bước 5: tình huống quán (data/situations.js 'oc-…', js/systems/oc.js sitOk / sitOwn). Hiệu ứng tạm state.oc.mods (names hiện ở bảng quán) -----
  //   Mỗi tình huống bốc như chuyện thường trong hẻm (đứng hẻm 47 / Trọ Xanh), chỉ khi hùn, xảy ra lúc quán vừa dọn (dayAt), quán nghỉ tối đó thì thôi.
  sits: {
    names: { som: 'Đóng sớm cho bác ngủ', kara: 'Bàn sinh nhật hát karaoke', clip: 'Clip cãi nhau ở quán', review: 'Clip reviewer khen', reviewChe: 'Reviewer chê', phot: 'Bị bóc phốt đau bụng',
      ruaBep: 'Nghỉ một đêm rửa bếp', yenTam: 'Khách yên tâm quay lại', xeDao: 'Xe ốc dạo đầu hẻm', haGia: 'Hạ giá theo xe ốc dạo', bongDa: 'Đêm bóng đá',
      vang: 'Cả hẻm qua nhà anh Sơn coi bóng', nen: 'Mất điện, ăn ốc dưới nến', cupDien: 'Mất điện, nghỉ sớm' },
    weight: 0.8,                       // mỗi chuyện quán ốc nặng bao nhiêu khi bốc chung với chuyện trong hẻm
    // 1. Bác Sáu mất ngủ: quán mở từ 23h hoặc hát karaoke, có người lớn tuổi hai dãy. Đóng sớm 22h `days` đêm (bác +happy) · nút bịt tai (nutOk bác +nut, không thì nutBad)
    //    · mời dĩa nghêu (bác +ngheu, quenP thành khách quen: hết bị trừ vui vì giờ đóng cửa, karaoke)
    matNgu: { days: 7, happy: 4, nutCost: 100000, nutOk: 0.5, nut: 3, nutBad: -3, ngheu: 2, quenP: 0.6, dia: 2 },
    // 2. Hai người ghét nhau (quan hệ ≤ ngoi.hate) còn một bàn: chung (hoaP làm hoà quan hệ +hoa, vui +hoaVui · không thì cãi quan hệ cai, tiếng quán caiRep, clip khách × clip clipDays ngày)
    //    · kê thêm bàn (êm) · chú Hai bắt thi hút ốc (thiP vui vẻ quan hệ +thiRel, bán thêm thiDia dĩa · không thì người thua −thiBuc vui)
    chungBan: { hoaP: 0.5, hoa: 3, hoaVui: 2, cai: -2, caiRep: -3, clip: 1.1, clipDays: 3, thiP: 0.7, thiRel: 2, thiDia: 6, thiBuc: -1 },
    // 3. Tỏ tình bằng dĩa ốc: hai người độc thân khác giới, quan hệ từ minRel. Phụ một tay (cost, thành okHelp) · kệ (okSelf). Thành: quan hệ +rel, vui +happy · hụt: quan hệ no, người tỏ tình sad
    toTinh: { minRel: 2, cost: 200000, okHelp: 0.8, okSelf: 0.5, rel: 4, happy: 4, no: -1, sad: -2 },
    // 4. Bàn 6 mang loa kẹo kéo muốn hát (chưa mở karaoke): tới 21h30 (+som, người thuê hai dãy somHappy) · thả ga (+tha, thaHappy, uy tín thaHood, chú Bảy sang) · không.
    //    Cho hát thì luật Nhạc mở karaoke dù Loa chưa tới cấp 3 (loa kẹo kéo khách mang).
    karaoke: { minRank: 2, som: 500000, somHappy: -1, tha: 1200000, thaHappy: -4, thaHood: -2 },
    // 5. Reviewer ghé: đãi (cost, khách × rate days ngày) · tính tiền thường: khen với xác suất base + rep / 200 + bep × cấp Bếp + cham × cấp Nước chấm (tối đa max)
    //    → khen × goodRate goodDays ngày, tiếng quán +rep · chê × badRate badDays ngày, tiếng quán −rep
    review: { minMonths: 1, cost: 300000, rate: 1.3, days: 15, base: 0.2, bep: 0.08, cham: 0.05, max: 0.85, goodRate: 1.2, goodDays: 10, badRate: 0.85, badDays: 10, rep: 5 },
    // 6. Khách đau bụng (ốc để lâu mà chưa có bể sục khí thì dễ xảy ra hơn: weight × old): xin lỗi trả thuoc, tiếng quán rep · cãi (photP bóc phốt: khách × phot photDays ngày, tiếng quán photRep)
    //    · nghỉ một đêm rửa bếp (rồi khách × yenTam yenDays ngày, tiếng quán +ruaRep)
    dauBung: { old: 3, thuoc: 500000, rep: -2, photP: 0.4, phot: 0.7, photDays: 30, photRep: -10, yenTam: 1.1, yenDays: 7, ruaRep: 3 },
    // 7. Bé bán vé số: nuôi cơm (month mỗi tháng trừ vào lời, uy tín +hood) → sau khenAfter tháng bé khoe giấy khen, sau lonAfter tháng bé xin phụ dọn (oc-ve-so-lon, lương × wageMul)
    //    · mua hết vé số (ve, trungP trúng trung)
    veSo: { month: 300000, hood: 4, khenAfter: 4, lonAfter: 8, ve: 200000, trungP: 0.06, trung: 2000000, wageMul: 0.7, name: 'Na', age: 16 },
    // 8. Con gái chú Hai lên đón (hùn đủ after tháng, một lần): xin ở lại được khi tháng trước có lời và chú mệt trung bình dưới tiredMax (không được thì tháng sau con gái lên coi lại)
    //    · để chú về: mình giữ quán, hết chia lời, phải có phụ bếp, khách × goneRate · đóng quán: chú treo cái chảo trước Trọ Xanh
    conGai: { after: 6, day: 8, tiredMax: 50, goneRate: 0.85 },
    // 9. Phường dẹp vỉa hè (đang lấn hẻm từ lanDays đêm tháng này hoặc tháng trước): dẹp vô liền · xin khất (khatP bỏ qua, không thì phạt) · nhờ chú Bảy (uy tín từ bayRep, chú Bảy thân bayClose)
    dep: { lanDays: 5, phat: 1500000, khatP: 0.5, bayRep: 50, bayClose: -2 },
    // 10. Xe ốc dạo bán rẻ đầu hẻm days ngày: kệ (khách × rate) · hạ giá theo (giá món × price) · mời anh bán xe vào làm (chạy bàn, không thì dọn rửa, bậc Tập sự)
    xeDao: { days: 14, rate: 0.8, price: 0.85, name: 'Tú' },
    // 11. Đêm bóng đá (tháng cal): mượn TV cô Tư (đêm đó khách × rate, chú kham × cap, mở tới 24h, người thuê hai dãy happy, thân cô Tư coTu) · không (khách × vang, thân anh Sơn son)
    bongDa: { rate: 2, cap: 1.6, happy: -1, coTu: 2, vang: 0.5, son: 2 },
    // 12. Mất điện cả hẻm: thắp nến (khách × nenRate, ngồi lâu × nenSit, coupleP hai người độc thân thành đôi: quan hệ +rel, vui +happy) · nghỉ sớm.
    //    Bể sục khí (Bể từ cấp beLv) mà mất điện thì ốc trong bể chết die phần
    matDien: { nenRate: 0.7, nenSit: 1.3, coupleP: 0.2, rel: 3, happy: 3, beLv: 3, die: 0.3 },
  },

  lines: {
    vao: ['Chú Hai ơi, hai dĩa ốc hút!', 'Còn bàn hông chú?', 'Ốc ngon nghe nói lâu rồi nè.', 'Bữa nay ăn ốc thôi!', 'Cho con dĩa nghêu nha chú.'],
    doi: ['Chú ơi ốc đâu rồi?', 'Đói run tay luôn á.', 'Lâu ghê vậy ta…', 'Bên kia có rồi mà bàn này chưa…'],
    ngon: ['Ốc xào dừa đỉnh thật sự!', 'Nghêu ngọt quá trời.', 'Chấm muối ớt là hết sẩy.', 'Ăn ốc mà nghe xe chạy ngang mới đã.', 'Ngon xỉu ngang xỉu dọc.'],
    them: ['Thêm dĩa nữa chú ơi!', 'Chú ơi, dĩa nữa!', 'Gọi thêm cho đủ đô.'],
    tinh: ['Tính tiền chú ơi!', 'Bàn này tính tiền nè!', 'Cho con tính tiền.'],
    lau: ['Tính tiền mà lâu quá…', 'Ủa có ai tính tiền hông?'],
    kin: ['Hết bàn rồi, thôi đi chỗ khác.', 'Đông quá, bữa khác ghé.'],
    do: ['Vỏ ốc đầy đất vậy…', 'Dơ quá, đứng hông có chỗ.'],
    dong: ['Chú dọn rồi hả, về thôi.', 'Hết giờ rồi, mai ghé tiếp.'],
    chu: ['Ốc tươi nè bà con!', 'Xào dừa thơm phức!', 'Lửa lớn mới ngon nghe con.', 'Hồi trẻ chú bán ốc ở chợ Bà Chiểu đó.', 'Ở quê 8 giờ ngủ, lên đây 12 giờ còn xào.'],
    nguoiThue: ['Chủ trọ cũng phụ quán hả? Hay ghê.', 'Ăn xong về ngủ ngay khỏi đi xa.', 'Ốc trước cửa nhà, tiện dễ sợ.'],
    choCho: ['Ngồi đâu ta?', 'Có ai quen hông ta…', 'Chủ trọ xếp chỗ giùm đi.'],
    ngoiThan: ['Ủa, ngồi chung luôn!', 'Lại đây lại đây, ốc mới ra nè.', 'Hên ghê, có bạn ăn chung.'],
    ngoiQuen: ['Ở phòng nào vậy? Lần đầu gặp ha.', 'Ăn chung cho vui.', 'Ủa ở dãy bên kia hả?'],
    ngoiLanh: ['…', 'Ờ, ngồi đi.', 'Ừm.'],
    lamHoa: ['Thôi bỏ qua chuyện cũ đi.', 'Cụng ly, huề nha.', 'Dĩa ốc này tui bao.'],
    caiNhau: ['Ngồi chung với ông này hả?!', 'Tui đâu có mời bà ngồi!', 'Lại là chuyện cái xe hôm bữa!'],
    bucCai: ['Ồn quá trời…', 'Cãi gì dữ vậy?'],
    khoi: ['Khói quá chú ơi!', 'Cay mắt ghê…'],
    bui: ['Xe chạy bụi quá.', 'Bụi bay vô dĩa rồi.'],
    chup: ['Chụp cái hình đăng story!', 'Đèn đẹp quá, chụp đã.', 'Check-in cái nè.'],
    chuMet: ['Hôm nay chú hơi đuối…', 'Lưng chú mỏi quá con ơi.', 'Ráng xíu nữa dọn hàng.'],
    chuNghi: ['Tối nay chú nằm nghỉ, để đứa nhỏ đứng bếp.', 'Chú nghỉ một bữa, mai đứng tiếp.'],
    hetOc: ['Hết ốc rồi hả chú? Thôi bữa khác.', 'Còn mỗi bắp xào à…', 'Hết ốc sớm vậy trời.'],
    gu: ['Có {mon} kìa, mê nhất luôn!', 'Tối nay ăn {mon} cho đã.', '{mon} của chú Hai là số một.'],
    muaUot: ['Mưa tạt ướt hết rồi!', 'Bàn này dột quá chú ơi.'],
    chuPhu: ['Để chú bưng cho, con lo bàn kia.', 'Chú tính tiền giùm rồi nha.', 'Bàn này chú dọn rồi.'],
    xeChat: ['Lấn hẻm vậy ai chạy!', 'Tránh ra cho xe qua với!', 'Bàn ra tới giữa hẻm luôn…', 'Bin bin!'],
    karaoke: ['Tới lượt tui hát!', 'Mic đâu mic đâu?', 'Hát bài nữa đi!', 'Bài này tui thuộc nè!', 'Vỗ tay cái coi!'],
    ghiSo: ['Ghi sổ nha, cuối tháng trả.', 'Bữa nay cho ghi sổ nha.', 'Lãnh lương trả liền á.', 'Ghi giùm, tháng này kẹt xíu.'],
    tv: ['Vô! Vô!', 'Trời ơi sút!', 'Việt Nam vô địch!', 'Trọng tài mù hả!', 'Cụng ly cái coi!'],
    nen: ['Ăn ốc dưới nến, lãng mạn ghê.', 'Tối thui mà vui ghê.', 'Ốc trong bóng tối, hút trúng là hên.'],
    xeDao: ['Ốc xe đẩy rẻ hơn kìa…', 'Bên đầu hẻm bán rẻ hơn á.'],
    nhoOc: ['Quán ốc nghỉ mấy bữa rồi, thèm ốc quá…', 'Chừng nào quán ốc mở lại vậy?', 'Tối nào cũng ra ngó, quán vẫn đóng.'],
  },
};
