// Icon pixel cho giao diện HTML (lấy cách làm từ js/pixel.js của Tiệm Trà Sữa).
// Mỗi icon là lưới ký tự, mỗi ký tự 1 pixel, '.' trong suốt. Vẽ ra ảnh nhỏ rồi gắn vào biến CSS --px-<tên>;
// CSS phóng to bằng image-rendering: pixelated. Thêm icon: thêm lưới + 1 dòng trong ICONS.
(function () {
  const INK = '#3a2a22';

  const COIN = [
    '..KKKK..',
    '.KYYYYK.',
    'KYLLYYYK',
    'KYLYYYYK',
    'KYYYYYDK',
    'KYYYYYDK',
    '.KYDDDK.',
    '..KKKK..',
  ];
  const STAR = [
    '....K....',
    '...KYK...',
    'KKKKYKKKK',
    'KYYYYYYLK',
    '.KYYYYYK.',
    '..KYYYK..',
    '.KYYKYYK.',
    '.KYK.KYK.',
    '.KK...KK.',
  ];
  const GEAR = [
    '...KK...',
    '.K.GG.K.',
    '.KGGGGK.',
    'KGGKKGGK',
    'KGGKKGGK',
    '.KGGGGK.',
    '.K.GG.K.',
    '...KK...',
  ];
  // Ngôi nhà (nợ nhà)
  const HOUSE = [
    '....KK....',
    '...KRRK...',
    '..KRRRRK..',
    '.KRRRRRRK.',
    'KKKKKKKKKK',
    '.KWWWWWWK.',
    '.KWBWKKWK.',
    '.KWWWKDWK.',
    '.KKKKKKKK.',
  ];

  // Tiệm có mái hiên sọc (khu phố)
  const SHOP = [
    '.KKKKKKKKK.',
    'KRWRWRWRWRK',
    'KRWRWRWRWRK',
    '.KKKKKKKKK.',
    '.KWWWWWWWK.',
    '.KWBBWDDWK.',
    '.KWBBWDDWK.',
    '.KWWWWDDWK.',
    '.KKKKKKKKK.',
  ];

  // Biểu tượng tâm trạng / quan hệ (7×7): vẽ trên đầu nhân vật và trong thẻ người thuê
  const FACE = [
    '.KKKKK.',
    'KYYYYYK',
    'KYEYEYK',
    'KYYYYYK',
    'KYMMMYK',
    'KYYYYYK',
    '.KKKKK.',
  ];
  const FACE_FLAT = FACE.slice(0, 4).concat(['KYYYYYK', 'KYMMMYK', '.KKKKK.']);
  const FACE_SAD = FACE.slice(0, 4).concat(['KYYMYYK', 'KYMYMYK', '.KKKKK.']);
  const FACE_HAPPY = FACE.slice(0, 4).concat(['KYMYMYK', 'KYYMYYK', '.KKKKK.']);
  const HEART = [
    '.KK.KK.',
    'KRRKRRK',
    'KRLRRRK',
    'KRRRRRK',
    '.KRRRK.',
    '..KRK..',
    '...K...',
  ];
  const ANGER = [
    '.R...R.',
    'RRR.RRR',
    '.R...R.',
    '.......',
    '.R...R.',
    'RRR.RRR',
    '.R...R.',
  ];
  const BAG = [
    '..KKK..',
    '..K.K..',
    'KKKKKKK',
    'KBBBBBK',
    'KBLLLBK',
    'KBBBBBK',
    'KKKKKKK',
  ];

  const WRENCH = [
    '.KK..KK',
    'KWWKKWK',
    'KWWWWWK',
    '.KWWWK.',
    '..KWK..',
    '..KWK..',
    '..KKK..',
  ];

  // Thanh dưới: xem phòng (chìa khoá), nâng cấp (búa), sổ người thuê (cuốn sổ), nhóm review (bong bóng chat)
  const KEY = [
    '.KKK......',
    'KYLYK.....',
    'KY.YKKKKKK',
    'KYYYYYYYYK',
    '.KKKKKYKYK',
    '.....KKKKK',
  ];
  const HAMMER = [
    '.KKKKKKK.',
    'KLLGGGGGK',
    'KGGGGGGDK',
    '.KKKBKKK.',
    '...KBK...',
    '...KBK...',
    '...KBK...',
    '...KBK...',
    '...KKK...',
  ];
  const BOOK = [
    '.KKKKKKK',
    'KDRRRRRK',
    'KDRLLLRK',
    'KDRRRRRK',
    'KDRLLRRK',
    'KDRRRRRK',
    'KDRRRRRK',
    'KDWWWWWK',
    '.KKKKKKK',
  ];
  const CHAT = [
    '.KKKKKKK.',
    'KBBBBBBBK',
    'KBWBWBWBK',
    'KBBBBBBBK',
    '.KBKKKKK.',
    '.KK......',
  ];

  // Bản đồ gấp ba tấm (nút Bản đồ, Chương 4): tấm giữa thụt xuống, ghim đỏ, con đường vàng, sông xanh, công viên xanh lá
  const MAP = [
    'KKKK.....KKKK',
    'KPGKKKKKKKBPK',
    'KGGKSRRRSKBPK',
    'KPGKSRWRSKPBK',
    'KPPKSRRRSKPBK',
    'KPPKSSRSSKPPK',
    'KYYKYYYYYKYYK',
    'KPPKSSSSSKPPK',
    'KKKKSSSSSKKKK',
    '....KKKKK....',
  ];

  const MOTO = [
    '.......KK.',
    '..KKKK..K.',
    '.KRRRRK.K.',
    'KRRRRRRKRK',
    'KRLRRRRRRK',
    'KKKKKKKKKK',
    'KWWK..KWWK',
    '.KK....KK.',
  ];

  const MAID = [
    '..KKKK..',
    '.KHHHHK.',
    '.KSSSSK.',
    '.KSESEK.',
    '..KSSK..',
    '.KAAAAK.',
    'KAWWWWAK',
    'KSWWWWSK',
    '.KWWWWK.',
    '..K..K..',
  ];

  const ICONS = {
    lam: [MAID, { K: INK, H: '#3a3036', S: '#e8b88a', E: '#2b2226', A: '#e88fa8', W: '#f4f1ea' }],
    key: [KEY, { K: '#7a5200', Y: '#f2b705', L: '#ffe27a' }],
    hammer: [HAMMER, { K: INK, G: '#9aa3ad', L: '#d7dde3', D: '#6b7480', B: '#b07a45' }],
    book: [BOOK, { K: INK, D: '#8a2f2a', R: '#c8443a', L: '#f0a070', W: '#f3e2c0' }],
    chat: [CHAT, { K: '#23507a', B: '#5bb8f0', W: '#ffffff' }],
    sua: [WRENCH, { K: '#3a2a22', W: '#ffd166' }],
    vui: [FACE_HAPPY, { K: '#2f6e3f', Y: '#7fd08f', E: '#1f3f28', M: '#1f3f28' }],
    binh: [FACE_FLAT, { K: '#8a6a10', Y: '#ffd166', E: '#5a4010', M: '#5a4010' }],
    buon: [FACE_SAD, { K: '#8a3e10', Y: '#f2a05a', E: '#5a2a10', M: '#5a2a10' }],
    tim: [HEART, { K: '#7a1f2a', R: '#e5534b', L: '#ffb3ad' }],
    xe: [MOTO, { K: INK, R: '#3a7ad0', L: '#8fc3f0', W: '#9aa3ad' }],
    map: [MAP, { K: INK, P: '#f3e2c0', S: '#d9c39a', G: '#7dbb6b', B: '#7fc8f8', R: '#e5534b', W: '#ffffff', Y: '#e8b04a' }],
    gian: [ANGER, { R: '#e5392b' }],
    vali: [BAG, { K: '#3a2a22', B: '#c8643a', L: '#f0a070' }],
    coin: [COIN, { K: '#7a5200', Y: '#f2b705', L: '#ffe27a', D: '#c98f00' }],
    star: [STAR, { K: '#9a6b00', Y: '#f2b705', L: '#ffe27a' }],
    gear: [GEAR, { K: INK, G: '#9aa3ad' }],
    house: [HOUSE, { K: INK, R: '#c8553d', W: '#f3e2c0', B: '#7fc8f8', D: '#8b5a3c' }],
    hood: [SHOP, { K: INK, R: '#e5534b', W: '#f3e2c0', B: '#7fc8f8', D: '#8b5a3c' }],
  };

  const canvases = {};
  function sprite(rows, palette) { return spriteCanvas(rows, palette).toDataURL(); }
  function spriteCanvas(rows, palette) {
    const c = document.createElement('canvas');
    c.width = rows[0].length;
    c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = palette[row[x]];
        if (!color) continue;
        g.fillStyle = color;
        g.fillRect(x, y, 1, 1);
      }
    });
    return c;
  }

  DTC.module('Icons', {
    init() {
      const root = document.documentElement.style;
      for (const [name, [rows, pal]] of Object.entries(ICONS)) {
        canvases[name] = spriteCanvas(rows, pal);
        root.setProperty('--px-' + name, 'url("' + canvases[name].toDataURL() + '")');
      }
    },
    // Canvas của icon, để vẽ thẳng lên cảnh (trên đầu nhân vật)
    canvas(name) { return canvases[name]; },
    // Thẻ HTML <span> hiện icon (dùng trong thẻ người thuê, sổ)
    html(name) { const s = document.createElement('span'); s.className = 'px-icon ico7'; s.style.backgroundImage = 'var(--px-' + name + ')'; return s; },
  });
})();
