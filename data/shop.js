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
DTC.data.shop = {
  openCost: 800000,
  gift: { mi: 20, nuoc: 12, ngot: 12, trung: 30, snack: 10, giay: 8 },
  open: [6, 22],
  lastIn: 21.5,
  deliverAt: 6,              // đặt hàng hôm nay: sáng mai 6 giờ xe giao
  items: [
    { id: 'mi',    name: 'Mì gói',        unit: 'gói',  buy: 4000, sell: 6000,  cap: 40, pack: 10, pop: 4, qty: [1, 4], color: '#f2b705', dark: '#c98f00' },
    { id: 'nuoc',  name: 'Nước suối',     unit: 'chai', buy: 4000, sell: 7000,  cap: 30, pack: 6,  pop: 3, qty: [1, 3], color: '#bfe3f0', dark: '#5bb8f0' },
    { id: 'ngot',  name: 'Nước ngọt',     unit: 'lon',  buy: 8000, sell: 12000, cap: 30, pack: 6,  pop: 3, qty: [1, 3], color: '#e5534b', dark: '#a8322b' },
    { id: 'trung', name: 'Trứng gà',      unit: 'quả',  buy: 3000, sell: 4500,  cap: 60, pack: 10, pop: 2, qty: [4, 10], life: 6, color: '#f4e4c8', dark: '#d9b98a' },
    { id: 'snack', name: 'Bánh snack',    unit: 'gói',  buy: 5000, sell: 8000,  cap: 30, pack: 6,  pop: 2, qty: [1, 3], color: '#6cc08b', dark: '#3f9b5f' },
    { id: 'giay',  name: 'Giấy vệ sinh',  unit: 'cuộn', buy: 5000, sell: 8000,  cap: 20, pack: 5,  pop: 1, qty: [1, 4], color: '#f4f1ea', dark: '#c9c2b0' },
  ],
  lines: [1, 3],             // khách mua mấy món khác nhau
  customers: { base: 3.5, perTenant: 0.5, emptyMul: 0.35, kioskMul: 0.7 },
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
