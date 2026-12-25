// Ngoại hình nhân vật pixel. Một bộ ngoại hình (look) là object JSON, lưu cùng người thuê:
//   { skin, hair, hairColor, top, topColor, bottom, bottomColor, shoes, gear: [...], acc, acc2 }
//   hair    kiểu tóc: ngan, dai, buoc, xu, bui, hoi           (vẽ ở js/gfx/sprites.js)
//   top     kiểu áo: thun, so-mi, khoac, ba-ba, len, doi, dong-phuc (đồng phục công nhân)
//   bottom  dai (quần dài), short, vay
//   gear    phụ kiện: ba-lo, tai-nghe-day, mu-bao-hiem, tui-hang, dien-thoai, kinh-lao, tai-nghe-chup,
//           ca-vat, cap-tap, khau-trang, dia-em-be, may-anh, mu-beret (V2)
//   acc     màu phụ kiện chính (ba lô, mũ bảo hiểm, tai nghe); acc2 màu phụ (túi hàng)
// Thêm kiểu tóc / áo / phụ kiện mới: vẽ trong sprites.js rồi thêm tên vào byType ở đây.
DTC.data.looks = {
  skin: ['#f6d5b8', '#efc39f', '#e2ad84', '#cf9668', '#b57a52'],
  hair: ['#2e2630', '#2e2630', '#4a3230', '#5b3b2c', '#8a5a3b'],
  grey: ['#c9c6cf', '#a9a5b0', '#e2e0e6'],
  fair: ['#e8c86a', '#d9a441', '#b5651d', '#8a5a3b', '#c94f2c', '#2e2630'],   // người nước ngoài
  dyed: ['#ef7fb8', '#7e8cf2', '#b783ec', '#5fd0c0', '#f0a050'],
  tops: ['#e5534b', '#f2b705', '#5bb8f0', '#6cc08b', '#f28bc0', '#9b7fe0', '#f4f1ea', '#3d4a66', '#e8833a', '#4fa3a5'],
  bottoms: ['#3d4a66', '#2f3a4f', '#6b5a4a', '#8a8f99', '#4a6fa5', '#2b2b33'],
  shoes: ['#3a2a22', '#f0efe9', '#d94c3d', '#2f3a4f'],
  acc: ['#e5534b', '#2f7a4c', '#3d6fa8', '#f2b705', '#2b2b33', '#9b7fe0'],

  // Kiểu tóc / quần không hợp giới tính nào (false = bỏ khi sinh ngẫu nhiên)
  gender: {
    nam: { dai: false, buoc: false, bui: false, vay: false },
    nu: { hoi: false, xu: false },
  },

  // Kiểu người thuê → các lựa chọn ngoại hình (KICH-BAN-V1.md, mục "Nhân vật pixel")
  byType: {
    'sinh-vien':  { hair: ['ngan', 'dai', 'buoc'], top: ['thun', 'so-mi'], bottom: ['dai', 'short', 'vay'], gear: ['ba-lo', 'tai-nghe-day'] },
    'cap-doi':    { hair: ['ngan', 'dai', 'buoc'], top: ['doi'], bottom: ['dai', 'short', 'vay'], gear: [] },
    shipper:      { hair: ['ngan', 'xu'], top: ['khoac'], bottom: ['dai'], gear: ['mu-bao-hiem'] },
    'ban-online': { hair: ['dai', 'buoc', 'ngan'], top: ['thun', 'so-mi'], bottom: ['vay', 'dai'], gear: ['tui-hang', 'dien-thoai'] },
    'huu-tri':    { hair: ['hoi', 'ngan', 'bui'], top: ['ba-ba', 'so-mi'], bottom: ['dai'], gear: ['kinh-lao'], greyHair: true },
    streamer:     { hair: ['xu', 'ngan', 'dai'], top: ['thun', 'khoac'], bottom: ['short', 'dai'], gear: ['tai-nghe-chup'], dyedHair: true },
    // V2. topColors: chỉ chọn màu áo trong danh sách này · fairHair: tóc màu người nước ngoài
    'van-phong':  { hair: ['ngan', 'buoc', 'dai'], top: ['so-mi'], bottom: ['dai', 'vay'], gear: ['ca-vat', 'cap-tap'], topColors: ['#f4f1ea', '#5bb8f0', '#f4f1ea', '#9b7fe0'] },
    'cong-nhan':  { hair: ['ngan', 'buoc', 'xu'], top: ['dong-phuc'], bottom: ['dai'], gear: ['khau-trang'], topColors: ['#4a6fa5', '#3d6fa8', '#8a8f99', '#4fa3a5'] },
    'gia-dinh':   { hair: ['ngan', 'buoc', 'dai'], top: ['thun', 'so-mi'], bottom: ['dai', 'vay'], gear: ['dia-em-be'] },
    'nuoc-ngoai': { hair: ['ngan', 'dai', 'buoc', 'xu'], top: ['thun', 'so-mi'], bottom: ['short', 'dai', 'vay'], gear: ['may-anh'], fairHair: true },
    'nghe-si':    { hair: ['dai', 'xu', 'buoc', 'ngan'], top: ['len', 'thun'], bottom: ['dai', 'vay'], gear: ['mu-beret'] },
  },

  // Nhân vật cố định
  people: {
    // Quán ốc Bước 5 (tình huống oc-…): con gái chú Hai, bé bán vé số, anh xe ốc dạo, anh dân phòng, reviewer
    conGaiHai: {
      skin: '#e2ad84', hair: 'buoc', hairColor: '#3a2a26', top: 'so-mi', topColor: '#d98fa8',
      bottom: 'dai', bottomColor: '#3d4a66', shoes: '#f0efe9', gear: ['dien-thoai'],
    },
    beVeSo: {
      skin: '#cf9668', hair: 'buoc', hairColor: '#2e2630', top: 'thun', topColor: '#f4f1ea',
      bottom: 'short', bottomColor: '#3d6fa8', shoes: '#d94c3d', gear: ['ba-lo'], acc: '#e8833a',
    },
    anhXeDao: {
      skin: '#b57a52', hair: 'ngan', hairColor: '#2e2630', top: 'thun', topColor: '#e8833a',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#3a2a22', gear: ['mu-bao-hiem'], acc: '#f2b705',
    },
    danPhong: {
      skin: '#c48a5e', hair: 'ngan', hairColor: '#1f1a22', top: 'dong-phuc', topColor: '#5f7a3e',
      bottom: 'dai', bottomColor: '#3a4a2a', shoes: '#1f1a22', gear: ['cap-tap'],
    },
    reviewer: {
      skin: '#f6d5b8', hair: 'xu', hairColor: '#ef7fb8', top: 'khoac', topColor: '#2b2b33',
      bottom: 'short', bottomColor: '#f4f1ea', shoes: '#f0efe9', gear: ['dien-thoai'],
    },
    coBa: {
      skin: '#efc39f', hair: 'bui', hairColor: '#d6d3dc', top: 'len', topColor: '#b0444f',
      bottom: 'dai', bottomColor: '#4a3f4f', shoes: '#3a2a22', gear: [],
    },
    tuan: {
      skin: '#cf9668', hair: 'ngan', hairColor: '#2e2630', top: 'khoac', topColor: '#3f9b5f',
      bottom: 'dai', bottomColor: '#3d4a66', shoes: '#3a2a22', gear: ['mu-bao-hiem'], acc: '#f2b705',
    },
    chiHang: {
      skin: '#efc39f', hair: 'buoc', hairColor: '#2e2630', top: 'so-mi', topColor: '#3d4a66',
      bottom: 'vay', bottomColor: '#2f3a4f', shoes: '#2b2b33', gear: [],
    },
    // Chủ trọ (người chơi): V1 cố định một nhân vật nam, sau này cho tự ghép
    chuTro: {
      skin: '#efc39f', hair: 'ngan', hairColor: '#2e2630', top: 'thun', topColor: '#4fa3a5',
      bottom: 'dai', bottomColor: '#3d4a66', shoes: '#f0efe9', gear: [],
    },
    'bac-sau': {
      skin: '#e2ad84', hair: 'hoi', hairColor: '#c9c6cf', top: 'so-mi', topColor: '#d9cba8',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#5a4636', gear: ['kinh-lao'],
    },
    // V2 Bước 5: hàng xóm trong hẻm (data/hood.js) và người đi ngoài hẻm
    coTu: {
      skin: '#e2ad84', hair: 'bui', hairColor: '#4a3230', top: 'ba-ba', topColor: '#9b7fe0',
      bottom: 'dai', bottomColor: '#2b2b33', shoes: '#d94c3d', gear: [],
    },
    anhSon: {
      skin: '#cf9668', hair: 'xu', hairColor: '#2e2630', top: 'thun', topColor: '#2b2b33',
      bottom: 'short', bottomColor: '#6b5a4a', shoes: '#f0efe9', gear: [],
    },
    chuBay: {
      skin: '#e2ad84', hair: 'hoi', hairColor: '#a9a5b0', top: 'so-mi', topColor: '#f4f1ea',
      bottom: 'dai', bottomColor: '#3d4a66', shoes: '#3a2a22', gear: ['kinh-lao'],
    },
    chuHai: {
      skin: '#cf9668', hair: 'ngan', hairColor: '#a9a5b0', top: 'so-mi', topColor: '#3f9b5f',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#3a2a22', gear: ['dien-thoai'],
    },
    // Bé Ngân, cháu cô Tư: người trông tiệm tạp hoá (data/shop.js staff)
    beNgan: {
      skin: '#efc39f', hair: 'buoc', hairColor: '#2e2630', top: 'thun', topColor: '#f28bc0',
      bottom: 'dai', bottomColor: '#4a6fa5', shoes: '#f0efe9', gear: [],
    },
    baXoi: {
      skin: '#cf9668', hair: 'bui', hairColor: '#c9c6cf', top: 'ba-ba', topColor: '#6cc08b',
      bottom: 'dai', bottomColor: '#2b2b33', shoes: '#3a2a22', gear: [],
    },
    // Nhà mình (data/home.js): hàng xóm xóm Hoa Sứ
    baChin: {
      skin: '#e2ad84', hair: 'bui', hairColor: '#e4e1ea', top: 'ba-ba', topColor: '#d9715e',
      bottom: 'dai', bottomColor: '#3a3340', shoes: '#5a4636', gear: [],
    },
    anhLoc: {
      skin: '#cf9668', hair: 'ngan', hairColor: '#2e2630', top: 'khoac', topColor: '#2f9e57',
      bottom: 'dai', bottomColor: '#2f3a4f', shoes: '#2b2b33', gear: [], acc: '#2f9e57',
    },
    ongTam: {
      skin: '#e2ad84', hair: 'hoi', hairColor: '#f4f1ea', top: 'so-mi', topColor: '#c9d6e8',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#3a2a22', gear: ['kinh-lao'],
    },
    // Bạn tiktoker xin quay nhà (Bước 6, nha-tiktok)
    banTiktok: {
      skin: '#e8b48c', hair: 'buoc', hairColor: '#6a3a5a', top: 'khoac', topColor: '#f2c94c',
      bottom: 'dai', bottomColor: '#3a3a5a', shoes: '#f4f1ea', gear: ['dien-thoai'],
    },
    // Người làm ở Nhà mình (Bước 5C, data/helpers.js)
    diHai: {
      skin: '#cf9668', hair: 'bui', hairColor: '#3a3036', top: 'ba-ba', topColor: '#e88fa8',
      bottom: 'dai', bottomColor: '#4a3a4a', shoes: '#6b5a4a', gear: [],
    },
    chuSau: {
      skin: '#b57a52', hair: 'ngan', hairColor: '#5a5058', top: 'so-mi', topColor: '#7aa05a',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#3a2a22', gear: [],
    },
    // Bước 7C: tài xế (áo sơ mi trắng, cà vạt), bảo vệ (đồng phục xanh)
    anhTai: {
      skin: '#d9a072', hair: 'ngan', hairColor: '#1f1a22', top: 'so-mi', topColor: '#f4f1ea',
      bottom: 'dai', bottomColor: '#2a2a33', shoes: '#1f1a22', gear: ['ca-vat'],
    },
    // Chương 4: chủ cũ ba dãy bán lại (data/props.js sale.owner)
    coLien: {      // cô Liên, giáo viên về hưu, tóc bạc búi, áo len
      skin: '#efc39f', hair: 'bui', hairColor: '#cfcad6', top: 'len', topColor: '#7fa36b',
      bottom: 'dai', bottomColor: '#4a3f4f', shoes: '#5a4636', gear: ['kinh-lao'],
    },
    chuTam: {      // chú Tâm, gầy, áo sơ mi bạc màu
      skin: '#c48a5e', hair: 'hoi', hairColor: '#8a8290', top: 'so-mi', topColor: '#a8b8a0',
      bottom: 'dai', bottomColor: '#4a4a52', shoes: '#3a2a22', gear: [],
    },
    anhVinh: {     // anh Vinh, nhà đầu tư trẻ, áo khoác, điện thoại
      skin: '#e2ad84', hair: 'ngan', hairColor: '#2a2226', top: 'khoac', topColor: '#2f3a4f',
      bottom: 'dai', bottomColor: '#2a2a33', shoes: '#f0efe9', gear: ['dien-thoai'], acc: '#c8643a',
    },
    // Quán theo khu (KICH-BAN-QUAN.md): dì Năm bán cơm bình dân ở KCN 15 năm, sang quán cho mình (q-di-nam)
    diNam: {
      skin: '#c48a5e', hair: 'bui', hairColor: '#9c96a4', top: 'ba-ba', topColor: '#6f8fb8',
      bottom: 'dai', bottomColor: '#3a3340', shoes: '#5a4636', gear: [],
    },
    // Cà phê sách (Bước 6A): ông Khải tiệm sách cũ Làng ĐH 30 năm, sang lại cho mình (qs-ong-khai)
    ongKhai: {
      skin: '#d4a07a', hair: 'ngan', hairColor: '#e8e4dc', top: 'so-mi', topColor: '#c9b98a',
      bottom: 'dai', bottomColor: '#5a4a3a', shoes: '#3a2a22', gear: ['kinh-lao'],
    },
    // Anh Quân môi giới đất (Chương 3, mt-moi-gioi): sơ mi trắng, kính, điện thoại
    // Chương 4 Bước 2B: hàng xóm chính ba khu (data/props.js scene.neighbor)
    coHoa: {       // cô Hoa bán cơm tấm đầu ngõ Làng Đại Học
      skin: '#cf9668', hair: 'bui', hairColor: '#3a2a2a', top: 'ba-ba', topColor: '#f2a65a',
      bottom: 'dai', bottomColor: '#3a3340', shoes: '#c8443a', gear: [],
    },
    chuLam: {      // chú Lâm xe ôm KCN Bến Lúa, áo khoác, mũ bảo hiểm
      skin: '#b57a52', hair: 'ngan', hairColor: '#5a5058', top: 'khoac', topColor: '#3f6b9b',
      bottom: 'dai', bottomColor: '#4a4a52', shoes: '#3a2a22', gear: ['mu-bao-hiem'], acc: '#e5534b',
    },
    chiTram: {     // chị Trâm quản lý toà văn phòng Phố Trung Tâm
      skin: '#efc39f', hair: 'dai', hairColor: '#2a2226', top: 'khoac', topColor: '#2f3a4f',
      bottom: 'dai', bottomColor: '#2a2a33', shoes: '#1f1a22', gear: ['dien-thoai'],
    },
    chiDiem: {     // chị Diễm quản lý Ổ Mây Co-living (Chương 4 Bước 5B): áo sơ mi trắng, chân váy, cầm điện thoại livestream
      skin: '#f6d5b8', hair: 'dai', hairColor: '#8a5a3b', top: 'so-mi', topColor: '#f4f1ea',
      bottom: 'vay', bottomColor: '#b79fd8', shoes: '#f0efe9', gear: ['dien-thoai'],
    },
    anhQuan: {
      skin: '#e2ad84', hair: 'ngan', hairColor: '#1f1a22', top: 'so-mi', topColor: '#f4f1ea',
      bottom: 'dai', bottomColor: '#2a2a33', shoes: '#1f1a22', gear: ['kinh-lao', 'dien-thoai'],
    },
    chuHung: {
      skin: '#c48a5e', hair: 'ngan', hairColor: '#4a4248', top: 'dong-phuc', topColor: '#3f5a8a',
      bottom: 'dai', bottomColor: '#2f3a4f', shoes: '#2b2b33', gear: [],
    },
    // Người làm dãy trọ (Chương 3 Bước 5, data/staff.js)
    anhPhat: {
      skin: '#e2ad84', hair: 'ngan', hairColor: '#2a2226', top: 'so-mi', topColor: '#bcd6ee',
      bottom: 'dai', bottomColor: '#3a3f52', shoes: '#1f1a22', gear: ['ca-vat', 'dien-thoai'], acc: '#3d6fa8',
    },
    chuBon: {
      skin: '#b57a52', hair: 'ngan', hairColor: '#6a6266', top: 'thun', topColor: '#8a7a5a',
      bottom: 'dai', bottomColor: '#4a4a52', shoes: '#3a2a22', gear: [],
    },
    chiUt: {
      skin: '#cf9668', hair: 'bui', hairColor: '#2e2630', top: 'ba-ba', topColor: '#9fd0b0',
      bottom: 'dai', bottomColor: '#3f4a5a', shoes: '#6b5a4a', gear: ['khau-trang'],
    },
    anhKhanh: {
      skin: '#c48a5e', hair: 'ngan', hairColor: '#1f1a22', top: 'dong-phuc', topColor: '#4f6a3a',
      bottom: 'dai', bottomColor: '#2f3a2a', shoes: '#1f1a22', gear: [],
    },
    xeRac: {
      skin: '#b57a52', hair: 'ngan', hairColor: '#2e2630', top: 'dong-phuc', topColor: '#e8833a',
      bottom: 'dai', bottomColor: '#2f3a4f', shoes: '#3a2a22', gear: ['khau-trang'],
    },
  },
};
