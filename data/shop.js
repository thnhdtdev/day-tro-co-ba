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
    { id: 'trung', name: 'Trứng gà',      unit: 'quả',  buy: 3000, sell: 4500,  cap: 60, pack: 10, pop: 2, qty: [4, 10], color: '#f4e4c8', dark: '#d9b98a' },
    { id: 'snack', name: 'Bánh snack',    unit: 'gói',  buy: 5000, sell: 8000,  cap: 30, pack: 6,  pop: 2, qty: [1, 3], color: '#6cc08b', dark: '#3f9b5f' },
    { id: 'giay',  name: 'Giấy vệ sinh',  unit: 'cuộn', buy: 5000, sell: 8000,  cap: 20, pack: 5,  pop: 1, qty: [1, 4], color: '#f4f1ea', dark: '#c9c2b0' },
  ],
  lines: [1, 3],             // khách mua mấy món khác nhau
  customers: { base: 3.5, perTenant: 0.5, emptyMul: 0.35, kioskMul: 0.7 },
  patience: 8,
  queue: 4,
  tenantChance: 0.35,

  // Lời khách (bong bóng)
  say: {
    hoi: ['Tính tiền giùm nha!', 'Bao nhiêu vậy chủ trọ?', 'Lấy nhiêu đây thôi.', 'Tính tiền nè!', 'Nhanh giùm, đang vội.'],
    tra: ['Cảm ơn nha!', 'Mai ghé nữa.', 'Tiệm gần nhà tiện ghê.', 'Ok, cảm ơn chủ trọ!'],
    thieu: ['Hết {mon} rồi hả? Thôi.', 'Ủa, hết {mon} hả?', 'Không có {mon} hả, tiếc ghê.'],
    het: ['Hết sạch rồi, thôi đi chỗ khác.', 'Tiệm gì hết hàng vậy trời.'],
    lau: ['Lâu quá, thôi đi.', 'Chờ hoài, bỏ đi luôn.', 'Không ai tính tiền hết.'],
    dong: ['Đông quá, thôi để mai.'],
  },
};
