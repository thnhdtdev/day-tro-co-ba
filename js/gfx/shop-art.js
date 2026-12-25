// Hình pixel hàng tạp hoá (data/shop.js items): lưới ký tự, mỗi ký tự 1 pixel, '.' trong suốt.
//   big  : hình trong bảng nhập hàng (js/ui/shop-panel.js), gắn vào biến CSS --px-hang-<món>
//   mini : hình nhỏ bày trên kệ ngoài cảnh (js/gfx/shop-scene.js), cao tối đa 3 pixel (kệ mỗi tầng cao 5)
// Viền theo màu (tông sẫm của chính món), có chấm loé sáng, như nhân vật (js/gfx/sprites.js).
(function () {
  const ART = {
    // Gói mì: bao đỏ mép răng cưa, dải vàng, ô thấy vắt mì
    mi: {
      big: [
        'K.K.K.K.K.K.K',
        'KRRRRRRRRRRRK',
        'KRLYYYYYYYYRK',
        'KRYYYYYYYYYRK',
        'KRRRRRRRRRRRK',
        'KRRWWWWWWWRRK',
        'KRWNWNWNWNWRK',
        'KRNWNWNWNWNRK',
        'KRRWWWWWWWRRK',
        'KRRRRDDDRRRRK',
        'K.K.K.K.K.K.K',
      ],
      pal: { K: '#8a2f2a', R: '#e5534b', L: '#fff4c2', Y: '#f2b705', W: '#f7e3a8', N: '#d9a441', D: '#ffd166' },
      mini: ['RRR', 'YYY', 'RWR'],
      mpal: { R: '#e5534b', Y: '#f2b705', W: '#f7e3a8' },
    },
    // Chai nước suối: nắp xanh, thân trong, nhãn xanh
    nuoc: {
      big: [
        '...CC...',
        '...CC...',
        '..KWWK..',
        '.KWLWWK.',
        'KWLWWWWK',
        'KBBBBBBK',
        'KBLBBBBK',
        'KBBBBBBK',
        'KWLWWWWK',
        'KWLWWWWK',
        'KWWWWWWK',
        '.KKKKKK.',
      ],
      pal: { C: '#2f6ea8', K: '#5b8fc8', W: '#d6eef8', L: '#ffffff', B: '#5bb8f0' },
      mini: ['.C', 'WW', 'BB'],
      mpal: { C: '#2f6ea8', W: '#d6eef8', B: '#5bb8f0' },
    },
    // Lon nước ngọt: nắp bạc, thân đỏ, sọc trắng lượn
    ngot: {
      big: [
        '.KGGGGK.',
        'KGLGGGGK',
        'KRRRRRRK',
        'KRLRRRWK',
        'KRLRRWRK',
        'KRLRWRRK',
        'KRLWRRRK',
        'KRLRRRRK',
        'KRRRRRRK',
        'KGGGGGGK',
        '.KKKKKK.',
      ],
      pal: { K: '#8a2f2a', G: '#c9ced6', L: '#ffb3ad', R: '#e5534b', W: '#ffffff' },
      mini: ['GG', 'RW', 'WR'],
      mpal: { G: '#c9ced6', R: '#e5534b', W: '#ffffff' },
    },
    // Vỉ trứng: ba quả trứng gà (vỏ nâu nhạt) nằm trong khay giấy
    trung: {
      big: [
        '..KK....KK....KK..',
        '.KLEK..KLEK..KLEK.',
        'KLEEEKKLEEEKKLEEEK',
        'KEEEEKKEEEEKKEEEEK',
        'KEEEDKKEEEDKKEEEDK',
        'KKKKKKKKKKKKKKKKKK',
        'KTTUUTTTUUTTTUUTTK',
        'KTTDTTTTDTTTTDTTTK',
        '.KKKKKKKKKKKKKKKK.',
      ],
      pal: { K: '#8a6a4a', L: '#fff1dc', E: '#f0c89a', D: '#d9a06a', T: '#c9b8a0', U: '#e2d6c2' },
      mini: ['E.E', 'TTT'],
      mpal: { E: '#f0c89a', T: '#c9b8a0' },
    },
    // Bịch bánh snack: bao xanh căng phồng, hình miếng bánh vàng cam
    snack: {
      big: [
        'K.K.K.K.K.K',
        'KGGGGGGGGGK',
        'KGLGGGGGGGK',
        'KGGYYYYYGGK',
        'KGYOOYOOYGK',
        'KGYOYOOOYGK',
        'KGGYYYYYGGK',
        'KGLGGGGGDGK',
        'KGGGGGGGGGK',
        'K.K.K.K.K.K',
      ],
      pal: { K: '#2f6e3f', G: '#6cc08b', L: '#c9f0d4', Y: '#f2b705', O: '#e8833a', D: '#3f9b5f' },
      mini: ['GGG', 'GYG', 'GGG'],
      mpal: { G: '#6cc08b', Y: '#f2b705' },
    },
    // Cuộn giấy vệ sinh: đứng, thấy lõi giấy trên đầu, có đường dập nổi
    giay: {
      big: [
        '.KKKKKK.',
        'KWWCCWWK',
        'KSWWWWSK',
        'KWLWWWSK',
        'KWLWWWSK',
        'KWLWWWSK',
        'KWLWWWSK',
        'KWLWWWSK',
        'KSSSSSSK',
        '.KKKKKK.',
      ],
      pal: { K: '#9aa3ad', W: '#f4f1ea', L: '#ffffff', C: '#b07a45', S: '#d9d3c4' },
      mini: ['WW', 'WW', 'WW'],
      mpal: { W: '#f4f1ea' },
    },
    // ----- Bước C: món mở theo cấp tiệm -----
    // Gói cà phê sữa: bao nâu mép răng cưa, hình ly cà phê bốc khói, dải vàng
    caphe: {
      big: [
        'K.K.K.K.K.K',
        'KBBBBBBBBBK',
        'KBLBBSBSBBK',
        'KBBBSBSBBBK',
        'KBBWWWWWBBK',
        'KBBWCCCWWBK',
        'KBBWWWWWWBK',
        'KBBBWWWBBBK',
        'KBYYYYYYYBK',
        'KBBBBBBBBBK',
        'K.K.K.K.K.K',
      ],
      pal: { K: '#4a2e20', B: '#8a5a3b', L: '#c9906a', S: '#e8d6c0', W: '#f4f1ea', C: '#5b3b2c', Y: '#f2b705' },
      mini: ['BB', 'WB', 'BB'],
      mpal: { B: '#8a5a3b', W: '#f4f1ea' },
    },
    // Dây dầu gội gói: ba gói tím nối nhau, đường xé giữa các gói
    daugoi: {
      big: [
        'KKKKKKKK',
        'KPPPPPPK',
        'KPLPPWPK',
        'KPPPPPPK',
        'KDDDDDDK',
        'KPPPPPPK',
        'KPLPPWPK',
        'KPPPPPPK',
        'KDDDDDDK',
        'KPPPPPPK',
        'KPLPPWPK',
        'KKKKKKKK',
      ],
      pal: { K: '#5a3f8f', P: '#b783ec', L: '#e3d0ff', W: '#ffffff', D: '#7e5bc0' },
      mini: ['PP', 'DD', 'PP'],
      mpal: { P: '#b783ec', D: '#7e5bc0' },
    },
    // Hộp sữa giấy: trắng, dải xanh, ống hút đỏ cắm xiên
    sua: {
      big: [
        '......S.',
        '.....S..',
        '.KKKKSK.',
        'KWWWWWWK',
        'KWLWWWWK',
        'KBBBBBBK',
        'KBWWBBBK',
        'KBWWWBBK',
        'KBBBBBBK',
        'KWWWWWWK',
        'KWWWWWWK',
        '.KKKKKK.',
      ],
      pal: { K: '#3d6fa8', W: '#f4f1ea', L: '#ffffff', B: '#5bb8f0', S: '#e5534b' },
      mini: ['WW', 'BB', 'WW'],
      mpal: { W: '#f4f1ea', B: '#5bb8f0' },
    },
    // Lon bia: thân xanh lá, nhãn vàng có chấm đỏ, nắp bạc
    bia: {
      big: [
        '.KGGGGK.',
        'KGLGGGGK',
        'KNNNNNNK',
        'KNLNNNNK',
        'KNLYYYNK',
        'KNLYRYNK',
        'KNLYYYNK',
        'KNLNNNNK',
        'KNNNNNNK',
        'KGGGGGGK',
        '.KKKKKK.',
      ],
      pal: { K: '#1f4f33', G: '#c9ced6', L: '#7fd08f', N: '#2f7a4c', Y: '#f2b705', R: '#e5534b' },
      mini: ['GG', 'NY', 'NN'],
      mpal: { G: '#c9ced6', N: '#2f7a4c', Y: '#f2b705' },
    },
    // Bao gạo nhỏ: bao trắng buộc miệng, nhãn xanh có bông lúa vàng
    gao: {
      big: [
        '...KKKK...',
        '....KK....',
        '..KWWWWK..',
        '.KWWWWWWK.',
        'KWLWWWWWWK',
        'KWGGGGGGWK',
        'KWGYGGYGWK',
        'KWGGGGGGWK',
        'KWWWWWWWWK',
        'KWWWWWWWSK',
        '.KKKKKKKK.',
      ],
      pal: { K: '#9a8f7a', W: '#f4f1ea', L: '#ffffff', G: '#6cc08b', Y: '#f2b705', S: '#d9d3c4' },
      mini: ['.W.', 'WGW', 'WWW'],
      mpal: { W: '#f4f1ea', G: '#6cc08b' },
    },
    // Bịch bột giặt: bao xanh dương, bong bóng trắng, nhãn đỏ
    botgiat: {
      big: [
        'K.K.K.K.K.K',
        'KBBBBBBBBBK',
        'KBLBBBBBBBK',
        'KBBWWBBBBBK',
        'KBWWWWBRRBK',
        'KBBWWBBRRBK',
        'KBBBBBBWBBK',
        'KBBBBBWWWBK',
        'KBDBBBBWBBK',
        'KBBBBBBBBBK',
        'K.K.K.K.K.K',
      ],
      pal: { K: '#1f3f6e', B: '#3d6fa8', L: '#8fc6f0', W: '#ffffff', R: '#e5534b', D: '#2f5a8f' },
      mini: ['BB', 'BW', 'BB'],
      mpal: { B: '#3d6fa8', W: '#ffffff' },
    },
    // ----- Bước D: hàng theo mùa -----
    // Áo mưa: áo trùm vàng gấp đứng, mũ trùm có lỗ mặt
    aomua: {
      big: [
        '...KKKK...',
        '..KYYYYK..',
        '.KYLDDYYK.',
        '.KYDKKDYK.',
        'KYYYDDYYYK',
        'KYLYYYYYYK',
        'KYLYYYYYYK',
        'KYYYYYYDYK',
        'KYYYYYYDYK',
        '.KKKKKKKK.',
      ],
      pal: { K: '#a87400', Y: '#f2b705', L: '#ffe08a', D: '#d99a00' },
      mini: ['.Y.', 'YYY', 'YDY'],
      mpal: { Y: '#f2b705', D: '#d99a00' },
    },
    // Bánh trung thu: bánh nướng vàng nâu, hoa văn tròn nổi
    banhtt: {
      big: [
        '..KKKKKK..',
        '.KBBBBBBK.',
        'KBLBDDBBBK',
        'KBBDBBDBBK',
        'KBLDBBDBBK',
        'KBBBDDBBBK',
        'KBBBBBBBSK',
        '.KBBBBBSK.',
        '..KKKKKK..',
      ],
      pal: { K: '#7a4a22', B: '#d9a441', L: '#f7e3a8', D: '#a8732f', S: '#b8863a' },
      mini: ['BBB', 'BDB', 'BBB'],
      mpal: { B: '#d9a441', D: '#a8732f' },
    },
    // Lồng đèn ông sao: năm cánh đỏ, giữa vàng, tua vàng, cán tre
    longden: {
      big: [
        '.....S.....',
        '.....S.....',
        '....KRK....',
        '....KRK....',
        'KKKKRLRKKKK',
        '.KRRLYLRRK.',
        '..KRRLRRK..',
        '..KRRKRRK..',
        '.KRK...KRK.',
        '.KK..Y..KK.',
        '.....Y.....',
      ],
      pal: { K: '#8a2f2a', R: '#e5534b', L: '#ffd166', Y: '#f2b705', S: '#8b5a3c' },
      mini: ['.R.', 'RYR', 'R.R'],
      mpal: { R: '#e5534b', Y: '#ffd166' },
    },
    // Bịch nước đá: bịch trong buộc túm, đá viên bên trong
    nuocda: {
      big: [
        '....KK....',
        '....KK....',
        '...KWWK...',
        '..KWWWWK..',
        '.KWCLCCWK.',
        'KWCCWCLCWK',
        'KWLCCWCCWK',
        'KWCWCCLCWK',
        'KWWCCCCWWK',
        '.KKKKKKKK.',
      ],
      pal: { K: '#7fb2c8', W: '#eef8fc', C: '#bfe3f0', L: '#ffffff' },
      mini: ['.W.', 'CWC', 'CCC'],
      mpal: { W: '#ffffff', C: '#bfe3f0' },
    },
    // Bánh chưng: vuông lá dong xanh, buộc lạt tre chữ thập
    banhchung: {
      big: [
        'KKKKKKKKKK',
        'KGGGSGGGGK',
        'KGLGSGGGGK',
        'KGGGSGGGGK',
        'KSSSSSSSSK',
        'KGGGSGGGGK',
        'KGGGSGGDGK',
        'KGGGSGGGGK',
        'KKKKKKKKKK',
      ],
      pal: { K: '#1f4f33', G: '#3f9b5f', L: '#7fd08f', S: '#e8d6a0', D: '#2f7a4c' },
      mini: ['GSG', 'SSS', 'GSG'],
      mpal: { G: '#3f9b5f', S: '#e8d6a0' },
    },
    // Hộp mứt Tết: hộp tròn đỏ, nắp vàng có hoa
    mut: {
      big: [
        '..KKKKKK..',
        '.KYYYYYYK.',
        'KYLYRRYYYK',
        'KYYRYYRYYK',
        '.KYYRRYYK.',
        'KRRRRRRRRK',
        'KRLRRRRRRK',
        'KRRRRRRRRK',
        '.KKKKKKKK.',
      ],
      pal: { K: '#8a2f2a', Y: '#f2b705', L: '#fff4c2', R: '#e5534b' },
      mini: ['YYY', 'RRR', 'RRR'],
      mpal: { Y: '#f2b705', R: '#e5534b' },
    },
    // Bao lì xì: phong bao đỏ, chữ Phúc vàng
    lixi: {
      big: [
        'KKKKKKKK',
        'KRRRRRRK',
        'KRLRRRRK',
        'KRRYYRRK',
        'KRYYYYRK',
        'KRRYYRRK',
        'KRRRRRRK',
        'KRLRRRRK',
        'KRYYYYRK',
        'KRRRRRRK',
        'KKKKKKKK',
      ],
      pal: { K: '#8a2f2a', R: '#e5534b', L: '#ffb3ad', Y: '#ffd166' },
      mini: ['RR', 'RY', 'RR'],
      mpal: { R: '#e5534b', Y: '#ffd166' },
    },
    // Nhà mình Bước 4: bó rau nhà trồng (cột dây lạt) và trứng gà ta trong rổ tre
    raunha: {
      big: [
        '..K..K.K..K..',
        '.KGK.KGK.KGK.',
        'KGLGKGLGKGLGK',
        'KGGGGGGGGGGDK',
        '.KGGGLGGGGDK.',
        '..KGGGGGGDK..',
        '...KDGGGDK...',
        '....KYYYK....',
        '....KSSSK....',
        '....KSSSK....',
        '.....KKK.....',
      ],
      pal: { K: '#2f6e3f', G: '#6cc08b', L: '#c9f0d4', D: '#3f9b5f', Y: '#d9a441', S: '#a8d8a0' },
      mini: ['GLG', 'GGG', '.Y.'],
      mpal: { G: '#6cc08b', L: '#c9f0d4', Y: '#d9a441' },
    },
    // Quán cơm (data/quan.js stock): miếng thịt ba rọi trên lá chuối, con cá nục
    thit: {
      big: [
        '............',
        '..KKKKKKKK..',
        '.KWWWWWWWWK.',
        '.KPPPPPPPPK.',
        '.KWWWWWWWWK.',
        '.KRRRRRRRRK.',
        '.KRLRRRRRRK.',
        '.KKKKKKKKKK.',
        'GGGGGGGGGGGG',
        '.GDGDGDGDGD.',
      ],
      pal: { K: '#7a2f2a', W: '#f6e2d0', P: '#e89a8a', R: '#c8574a', L: '#f2b0a0', G: '#4f9a50', D: '#2f6e3f' },
      mini: ['WWW', 'RRR'],
      mpal: { W: '#f6e2d0', R: '#c8574a' },
    },
    ca: {
      big: [
        '.............',
        '...KKKKKK..K.',
        '..KBBBBBBK.KK',
        '.KBWBBBBBBKBK',
        'KBBBBBBBBBBBK',
        '.KSSSSSSSSKBK',
        '..KSSSSSSK.KK',
        '...KKKKKK..K.',
      ],
      pal: { K: '#2f4a63', B: '#6f93b5', W: '#f4f1ea', S: '#c9d6e0' },
      mini: ['BBB', 'SSS'],
      mpal: { B: '#6f93b5', S: '#c9d6e0' },
    },
    trungta: {
      big: [
        '...KK..KK..KK...',
        '..KLEKKLEKKLEK..',
        '..KEEKKEEKKEDK..',
        '.BBBBBBBBBBBBBB.',
        'BWBWBWBWBWBWBWBB',
        'BBWBWBWBWBWBWBWB',
        '.BWBWBWBWBWBWBB.',
        '..BBBBBBBBBBBB..',
      ],
      pal: { K: '#8a6a4a', L: '#fff1dc', E: '#e8c89a', D: '#c8a070', B: '#8a5a32', W: '#c8a060' },
      mini: ['E.E', 'BBB'],
      mpal: { E: '#e8c89a', B: '#8a5a32' },
    },
  };

  function canvas(rows, pal) {
    const w = Math.max(...rows.map(r => r.length));
    const c = document.createElement('canvas');
    c.width = w; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = pal[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } });
    return c;
  }
  const minis = {}, bigs = {};

  DTC.module('ShopArt', {
    init() {
      const root = document.documentElement.style;
      for (const [id, a] of Object.entries(ART)) {
        bigs[id] = canvas(a.big, a.pal);
        root.setProperty('--px-hang-' + id, 'url("' + bigs[id].toDataURL() + '")');
        minis[id] = canvas(a.mini, a.mpal);
      }
    },
    // Thẻ <span> hình to (bảng nhập hàng)
    html(id, k = 1.1) {                                     // phóng theo số nguyên điểm ảnh (UI.pixelImage) cho sắc nét
      const s = document.createElement('span');
      s.className = 'sh-ico';
      s.setAttribute('aria-hidden', 'true');
      s.appendChild(DTC.UI.pixelImage(bigs[id], k));
      return s;
    },
    // Hình nhỏ trên kệ: canvas, rộng / cao
    mini(id) { return minis[id]; },
    has(id) { return !!ART[id]; },
  });
})();
