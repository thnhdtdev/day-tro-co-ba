// Ngoại hình nhân vật pixel. Một bộ ngoại hình (look) là object JSON, lưu cùng người thuê:
//   { skin, hair, hairColor, top, topColor, bottom, bottomColor, shoes, gear: [...], acc, acc2 }
//   hair    kiểu tóc: ngan, dai, buoc, xu, bui, hoi           (vẽ ở js/gfx/sprites.js)
//   top     kiểu áo: thun, so-mi, khoac, ba-ba, len, doi
//   bottom  dai (quần dài), short, vay
//   gear    phụ kiện: ba-lo, tai-nghe-day, mu-bao-hiem, tui-hang, dien-thoai, kinh-lao, tai-nghe-chup
//   acc     màu phụ kiện chính (ba lô, mũ bảo hiểm, tai nghe); acc2 màu phụ (túi hàng)
// Thêm kiểu tóc / áo / phụ kiện mới: vẽ trong sprites.js rồi thêm tên vào byType ở đây.
DTC.data.looks = {
  skin: ['#f6d5b8', '#efc39f', '#e2ad84', '#cf9668', '#b57a52'],
  hair: ['#2e2630', '#2e2630', '#4a3230', '#5b3b2c', '#8a5a3b'],
  grey: ['#c9c6cf', '#a9a5b0', '#e2e0e6'],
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
  },

  // Nhân vật cố định
  people: {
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
    'bac-sau': {
      skin: '#e2ad84', hair: 'hoi', hairColor: '#c9c6cf', top: 'so-mi', topColor: '#d9cba8',
      bottom: 'dai', bottomColor: '#6b5a4a', shoes: '#5a4636', gear: ['kinh-lao'],
    },
  },
};
