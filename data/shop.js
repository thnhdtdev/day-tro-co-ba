// Tiệm tạp hoá của chủ trọ (nhà sát cổng, data/house.js shopLot). Cô Tư nghỉ bán, sang lại tiệm.
// Logic: js/systems/shop.js · khách, quầy, kệ hàng: js/gfx/shop-scene.js · bảng: js/ui/shop-panel.js
//   openCost  tiền dọn tiệm, sơn lại, mua cân (một lần) · gift: hàng cô Tư để lại lúc sang tiệm
//   open      giờ mở cửa · lastIn: sau giờ này không còn khách mới
//   items     món bán: buy giá nhập, sell giá bán, cap kệ chứa tối đa, pack nhập mỗi lần bấm +, pop khách hay mua (trọng số),
//             qty khách mua mấy cái mỗi lần
//   customers khách mỗi ngày = base + perTenant × số người thuê; kệ trống nhiều thì ít khách (emptyMul khi hết sạch);
//             kioskMul: ki-ốt P1 cũng mở tạp hoá thì bị giành khách
//   patience  khách đứng chờ ở quầy bao lâu (giây game, 1 ngày = 20 giây) rồi bỏ đi · queue: đứng chờ tối đa mấy người
//   tenantChance  khách là người thuê đang đi ngoài (ghé mua rồi về phòng)
// Bước B (buôn bán có chuyện):
//   prices    mức giá cả tiệm: mul nhân giá bán, cust nhân số khách, haggle tỉ lệ khách mặc cả
//   life      món có hạn dùng (ngày): để quá thì hư, bỏ đi · credit: người thuê xin ghi sổ, cuối tháng trả cùng tiền phòng
//   haggle    mặc cả: bớt bao nhiêu, không bớt thì bao nhiêu phần khách vẫn mua, gap khách nghỉ giữa hai lần mặc cả · theft: đông khách chờ lâu thì có người lén lấy hàng
//   fans      người thuê vui / buồn cuối tháng vì tiệm (Happiness.parts)
// Bước C (nâng cấp, mở món, thuê người trông):
//   items.tier  món mở từ cấp mấy (không ghi = có sẵn) · cold: món để tủ mát (từ cấp có cold thì khách hay mua hơn)
//   tiers     cấp tiệm 1–5 (cân lại 17/12/2026: tiệm lời hơn tiền phòng nên cấp 3–5 ít khách hơn, cấp 4–5 nâng đắt hơn): cost tiền nâng (nhóm sổ nangcap), need đã bán cho bao nhiêu khách (state.shop.total.n),
//             cap nhân kệ chứa, cust nhân số khách, cold nhân độ hay mua món lạnh, queue / patience đứng chờ, auto: người trông tự nhập hàng được
//   staff     người trông tiệm: thuê được từ cấp from, lương gốc wage mỗi tháng bậc Lành nghề (tính theo ngày làm, trả cuối tháng),
//             tìm người ở bảng Người làm (data/hire.js); bé Ngân là người quen ★ tới trước. speed / theft chia cho hiệu quả (bậc × tính cách).
//             speed giây tính tiền một khách, theft nhân tỉ lệ trộm, restockAt món dưới mức này (phần kệ) thì tự đặt hàng lúc restockHour, chừa lại keep trong túi
// Bước D (hàng theo mùa):
//   items.season  món chỉ bán trong mùa đó (seasons) · không ghi = bán quanh năm
//   items.home    hàng nhà trồng (Nhà mình, sân vườn): không nhập được, mỗi sáng tự có, chỉ bày khi còn hàng
//   seasons   months tháng ngoài đời (1–12) · until: tháng cuối của mùa, qua ngày này thì ế (khách mua ít, nhân seasonRule.late)
//             cust thêm khách mỗi ngày khi kệ còn hàng mùa · boost nhân độ hay mua món thường trong mùa · say: cô Tư mách lúc sắp vào mùa
//   seasonRule  pre: mấy ngày cuối tháng trước được đặt hàng trước (hàng giao tới, vào mùa mới bán)
//               clear: hết mùa còn dư thì xả cho mối, thu lại phần này của giá nhập · late: qua ngày lễ khách mua bằng phần này
DTC.data.shop = {
  openCost: 800000,
  gift: { mi: 20, nuoc: 12, ngot: 12, trung: 30, snack: 10, giay: 8 },
  open: [6, 22],
  lastIn: 21.5,
  deliverAt: 6,              // đặt hàng hôm nay: sáng mai 6 giờ xe giao
  items: [
    { id: 'mi',    name: 'Mì gói',        unit: 'gói',  buy: 4000, sell: 6000,  cap: 40, pack: 10, pop: 4, qty: [1, 4], color: '#f2b705', dark: '#c98f00' },
    { id: 'nuoc',  name: 'Nước suối',     unit: 'chai', buy: 4000, sell: 7000,  cap: 30, pack: 6,  pop: 3, qty: [1, 3], cold: true, color: '#bfe3f0', dark: '#5bb8f0' },
    { id: 'ngot',  name: 'Nước ngọt',     unit: 'lon',  buy: 8000, sell: 12000, cap: 30, pack: 6,  pop: 3, qty: [1, 3], cold: true, color: '#e5534b', dark: '#a8322b' },
    { id: 'trung', name: 'Trứng gà',      unit: 'quả',  buy: 3000, sell: 4500,  cap: 60, pack: 10, pop: 2, qty: [4, 10], life: 6, color: '#f4e4c8', dark: '#d9b98a' },
    { id: 'snack', name: 'Bánh snack',    unit: 'gói',  buy: 5000, sell: 8000,  cap: 30, pack: 6,  pop: 2, qty: [1, 3], color: '#6cc08b', dark: '#3f9b5f' },
    { id: 'giay',  name: 'Giấy vệ sinh',  unit: 'cuộn', buy: 5000, sell: 8000,  cap: 20, pack: 5,  pop: 1, qty: [1, 4], color: '#f4f1ea', dark: '#c9c2b0' },
    { id: 'caphe', name: 'Cà phê gói',    unit: 'gói',  buy: 3000, sell: 5000,  cap: 40, pack: 10, pop: 3, qty: [1, 5], tier: 2, color: '#8a5a3b', dark: '#5b3b2c' },
    { id: 'daugoi',name: 'Dầu gội gói',   unit: 'gói',  buy: 2000, sell: 3500,  cap: 50, pack: 10, pop: 2, qty: [2, 6], tier: 2, color: '#b783ec', dark: '#7e5bc0' },
    { id: 'sua',   name: 'Sữa hộp',       unit: 'hộp',  buy: 6000, sell: 9000,  cap: 30, pack: 6,  pop: 3, qty: [1, 4], tier: 3, cold: true, life: 10, color: '#f4f1ea', dark: '#5bb8f0' },
    { id: 'bia',   name: 'Bia lon',       unit: 'lon',  buy: 12000, sell: 17000, cap: 36, pack: 6, pop: 3, qty: [2, 6], tier: 3, cold: true, color: '#2f7a4c', dark: '#f2b705' },
    { id: 'gao',   name: 'Gạo',           unit: 'ký',   buy: 18000, sell: 24000, cap: 20, pack: 5, pop: 1.5, qty: [1, 3], tier: 4, color: '#f4f1ea', dark: '#6cc08b' },
    { id: 'botgiat', name: 'Bột giặt',    unit: 'bịch', buy: 22000, sell: 30000, cap: 12, pack: 4, pop: 1, qty: [1, 1], tier: 4, color: '#3d6fa8', dark: '#5bb8f0' },
    // Bước D: hàng theo mùa
    { id: 'aomua',   name: 'Áo mưa',      unit: 'cái',  buy: 12000, sell: 20000, cap: 12, pack: 4, pop: 1.5, qty: [1, 1], season: 'mua', color: '#f2b705', dark: '#c98f00' },
    { id: 'banhtt',  name: 'Bánh trung thu', unit: 'cái', buy: 35000, sell: 55000, cap: 16, pack: 4, pop: 1.5, qty: [1, 2], season: 'trungthu', color: '#d9a441', dark: '#8a5a3b' },
    { id: 'longden', name: 'Lồng đèn',    unit: 'cái',  buy: 20000, sell: 35000, cap: 12, pack: 4, pop: 1.2, qty: [1, 2], season: 'trungthu', color: '#e5534b', dark: '#f2b705' },
    { id: 'nuocda',  name: 'Nước đá',     unit: 'bịch', buy: 2000,  sell: 4000,  cap: 30, pack: 10, pop: 4, qty: [1, 3], season: 'nong', color: '#d6eef8', dark: '#8fc6dc' },
    { id: 'banhchung', name: 'Bánh chưng', unit: 'đòn', buy: 60000, sell: 90000, cap: 10, pack: 2, pop: 0.8, qty: [1, 1], season: 'tet', life: 10, color: '#3f9b5f', dark: '#2f6e3f' },
    { id: 'mut',     name: 'Mứt Tết',     unit: 'hộp',  buy: 45000, sell: 70000, cap: 12, pack: 4, pop: 0.8, qty: [1, 2], season: 'tet', color: '#e5534b', dark: '#f2b705' },
    { id: 'lixi',    name: 'Bao lì xì',   unit: 'xấp',  buy: 8000,  sell: 15000, cap: 20, pack: 5, pop: 1.5, qty: [1, 3], season: 'tet', color: '#e5534b', dark: '#ffd166' },
    // Nhà mình Bước 4: hàng nhà trồng (home = món vườn cho ra). Không nhập được, không tốn tiền: mỗi sáng tự lên kệ (js/systems/home.js harvest),
    //   chỉ bày khi còn hàng, chỗ bày cố định (cap). Có hạn dùng như trứng.
    { id: 'raunha',  name: 'Rau nhà trồng', unit: 'bó', buy: 0, sell: 8000, cap: 24, pack: 1, pop: 2, qty: [1, 2], life: 3, home: 'v-rau', color: '#6cc08b', dark: '#3f9b5f' },
    { id: 'trungta', name: 'Trứng gà ta', unit: 'quả', buy: 0, sell: 6000, cap: 30, pack: 1, pop: 1.5, qty: [2, 6], life: 8, home: 'v-ga', color: '#e8c89a', dark: '#b08a5a' },
  ],
  lines: [1, 3],             // khách mua mấy món khác nhau
  customers: { base: 5, perTenant: 0.5, emptyMul: 0.35, kioskMul: 0.7, awayMul: 0.8 },   // awayMul: Chương 4 chủ đứng dãy xa, người trông bán một mình
  patience: 8,
  queue: 4,
  tenantChance: 0.35,

  prices: {
    re:    { name: 'Bán rẻ',   mul: 0.9, cust: 1.3, haggle: 0,    text: 'Đông khách, người thuê khen, lời mỗi món ít' },
    thuong:{ name: 'Giá chợ',  mul: 1,   cust: 1,   haggle: 0.05, text: 'Như mọi tiệm trong xóm' },
    mac:   { name: 'Bán mắc',  mul: 1.2, cust: 0.7, haggle: 0.15, text: 'Lời mỗi món nhiều, ít khách, hay bị mặc cả, người thuê than' },
  },
  credit: { chance: 0.22, owed: 0.45, tuan: 0.7, max: 300000, joy: 2, grief: 2, payLate: 0.5 },
  haggle: { cut: 0.1, keep: 0.55, gap: 6 },   // gap: mặc cả xong thì ít nhất 6 khách sau không ai mặc cả (tối đa 1 / 7 khách)
  theft: { crowd: 3, perSec: 0.015, max: 3 },
  fans: { buys: 3, miss: 2 },          // mua từ 3 lần / tháng: "tiệm dưới nhà tiện" +1 · hỏi hụt từ 2 lần: "tiệm hay hết hàng" −1

  // Bước C: cấp tiệm (cấp 1 = lúc mới mở)
  tiers: [
    { name: 'Tiệm cô Tư để lại', cap: 1, cust: 1,
      text: 'Kệ gỗ cũ, sáu món cơ bản.' },
    { name: 'Đóng kệ mới', cost: 2500000, need: 60, cap: 1.5, cust: 1.4,
      text: 'Kệ sắt cao tới trần: chứa nhiều hàng hơn, bày thêm cà phê gói, dầu gội gói. Thuê được người trông tiệm.' },
    { name: 'Tủ mát', cost: 5000000, need: 180, cap: 1.5, cust: 1.7, cold: 1.6,
      text: 'Tủ mát đứng: nước lạnh bán chạy hơn hẳn, bán thêm sữa hộp, bia lon.' },
    { name: 'Máy tính tiền', cost: 20000000, need: 350, cap: 2, cust: 1.95, cold: 1.6, queue: 5, patience: 1.3, auto: true,
      text: 'Máy tính tiền, quầy rộng: khách chịu chờ lâu hơn, thêm chỗ đứng chờ, bán thêm gạo, bột giặt. Người trông tiệm tự nhập hàng được.' },
    { name: 'Bảng hiệu đèn', cost: 40000000, need: 600, cap: 2.5, cust: 2.2, cold: 1.6, queue: 5, patience: 1.3, auto: true,
      text: 'Bảng hiệu đèn sáng cả hẻm: người ngoài đường thấy, ghé đông hơn nhiều.' },
  ],
  staff: {
    call: 'bé Ngân', name: 'Ngân', look: 'beNgan', role: 'Cháu cô Tư · 18 tuổi', self: 'con', gender: 'nu', age: 18,   // người quen ★ của vị trí Trông tiệm (data/hire.js)
    note: 'Cháu cô Tư, mới học xong lớp 12.',
    say: 'Dạ con mới học xong lớp 12, đang kiếm việc làm thêm. Cô Tư nói anh cần người trông tiệm, con trông được hết, tính tiền nhanh lắm!',
    from: 2, wage: 2500000, speed: 0.6, theft: 0.25, restockAt: 0.35, restockHour: 21, keep: 1000000,
  },

  // Bước D: mùa bán hàng (tháng ngoài đời, xem data/months.js)
  seasons: {
    mua:      { name: 'Mùa mưa',  months: [6, 7, 8, 9, 10], cust: 1, boost: { mi: 1.3 },
                say: 'Mưa rồi con. Nhập ít áo mưa, người ta chạy xe ngang ướt nhẹp là ghé mua liền. Trời mưa ai cũng thèm mì gói nữa.' },
    trungthu: { name: 'Trung thu', months: [9], until: 20, cust: 1.5,
                say: 'Sắp Trung thu rồi con! Nhập bánh với lồng đèn đi, con nít trong hẻm mê lắm. Mà qua ngày Rằm ít bữa là ế đó, đừng nhập dư.' },
    nong:     { name: 'Mùa nóng', months: [3, 4, 5], cust: 2, boost: { nuoc: 1.4, ngot: 1.4, bia: 1.4 },
                say: 'Nắng quá con ơi! Nhập nước đá, nước ngọt cho nhiều, mùa này bán chạy như tôm tươi.' },
    tet:      { name: 'Tết', months: [12, 1], cust: 1.5,
                say: 'Gần Tết rồi con! Nhập bánh chưng, mứt, bao lì xì. Bánh chưng để được mười ngày thôi, nhập vừa vừa.' },
  },
  seasonRule: { pre: 5, clear: 0.5, late: 0.2 },

  // Lời khách (bong bóng)
  say: {
    hoi: ['Tính tiền giùm nha!', 'Bao nhiêu vậy chủ trọ?', 'Lấy nhiêu đây thôi.', 'Tính tiền nè!', 'Nhanh giùm, đang vội.'],
    tra: ['Cảm ơn nha!', 'Mai ghé nữa.', 'Tiệm gần nhà tiện ghê.', 'Ok, cảm ơn chủ trọ!'],
    thieu: ['Hết {mon} rồi hả? Thôi.', 'Ủa, hết {mon} hả?', 'Không có {mon} hả, tiếc ghê.'],
    het: ['Hết sạch rồi, thôi đi chỗ khác.', 'Tiệm gì hết hàng vậy trời.'],
    lau: ['Lâu quá, thôi đi.', 'Chờ hoài, bỏ đi luôn.', 'Không ai tính tiền hết.'],
    dong: ['Đông quá, thôi để mai.'],
    so: ['Ghi sổ giùm em nha!', 'Cuối tháng em trả nha.', 'Ghi sổ nha chủ trọ!'],
    bot: ['Bớt chút đi chủ trọ!', 'Mắc quá, bớt nha!', 'Bớt cho em miếng!'],
    chuon: ['(lén bỏ túi rồi chuồn)', '(nhét vội vô túi áo)'],
  },
};
