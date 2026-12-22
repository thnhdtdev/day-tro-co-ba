// Nhân vật pixel chibi 16×26, vẽ bằng code, ghép từng lớp.
//   - 4 hướng: down (nhìn thẳng), up (quay lưng), right, left (= lật right)
//   - 3 khung: 0 đứng, 1 và 2 bước chân
//   - Tâm trạng đổi mắt/miệng: vui, binh, buon, gian, ngu
//   - Viền theo màu: mỗi lớp tự có viền bằng tông sẫm nhất của màu chính nó (không dùng viền đen)
//   - 5 tông mỗi màu (js/gfx/palette.js)
//   - Thứ tự lớp: đồ sau lưng → tóc sau → chân → người → áo → tay → đầu → mặt → tóc trước → mũ → kính → đồ cầm/đeo
// Canvas thật rộng 20×30 (thêm lề cho viền, búi tóc, mũ). Gốc vẽ: giữa hai bàn chân.
//
// Cách đọc các lưới bên dưới: mỗi ký tự là 1 điểm, '.' là trống. Ký tự → [chất liệu, tông] ở bảng LEGEND.
// Mỗi phần có dạng { x, y, rows } (y tính theo khung 16×26, có thể âm) hoặc { px: [[x, y, kýTự], ...] }.
// ring: viền quanh phần đó — mặc định chỉ vẽ ra chỗ trống; 'over' vẽ đè lên lớp dưới; false không viền.
(function () {
  const PX = 2, PY = 4, CW = 20, CH = 30;

  const LEGEND = {
    S: ['skin', 2], L: ['skin', 1], s: ['skin', 3], l: ['skin', 0], 1: ['skin', 4],
    H: ['hair', 2], h: ['hair', 1], d: ['hair', 3], w: ['hair', 0],
    T: ['top', 2], U: ['top', 1], t: ['top', 3], u: ['top', 0], 3: ['top', 4],
    P: ['bottom', 2], p: ['bottom', 3], 4: ['bottom', 4],
    K: ['shoes', 2], k: ['shoes', 3],
    E: ['eye', 2], W: ['white', 2], M: ['mouth', 2], B: ['blush', 2], R: ['tear', 2], r: ['ribbon', 2],
    A: ['acc', 2], Z: ['acc', 1], a: ['acc', 3], Y: ['acc', 0],
    C: ['acc2', 2], V: ['acc2', 1], c: ['acc2', 3],
    G: ['frame', 2], X: ['dark', 2], x: ['screen', 2],
  };
  // Màu cố định của vài chất liệu (còn lại lấy từ look)
  const FIXED = {
    eye: '#2a1f2d', white: '#ffffff', mouth: '#a8483c', blush: '#f2958a', tear: '#7fc8f8',
    ribbon: '#e5534b', frame: '#c09a5c', dark: '#2f3442', screen: '#8fd3ff',
  };
  // Áo dài tay / quần dài: F, f (cẳng tay) và J, j (cẳng chân) đổi thành vải hay da
  const LONG_TOPS = { khoac: 1, 'ba-ba': 1, len: 1, 'dong-phuc': 1 };

  // ================= ĐẦU =================
  const HEAD = { y: 1, rows: [
    '....SSSSSSSS....',
    '...SSSSSSSSSS...',
    '..SSSSSSSSSSSS..',
    '..SSSSSSSSSSSS..',
    '..LSSSSSSSSSSs..',
    '..LSSSSSSSSSSs..',
    '..LSSSSSSSSSSs..',
    '..SSSSSSSSSSSs..',
    '..SSSSSSSSSSSs..',
    '..sSSSSSSSSSSs..',
    '...ssSSSSSSss...',
  ] };

  // Mặt theo tâm trạng: [x, y, ký tự]
  const FACE = {
    down: {
      binh: [[4, 7, 'E'], [5, 7, 'W'], [10, 7, 'E'], [11, 7, 'W'], [4, 8, 'E'], [5, 8, 'E'], [10, 8, 'E'], [11, 8, 'E'],
        [3, 9, 'B'], [4, 9, 'B'], [11, 9, 'B'], [12, 9, 'B'], [7, 10, 'M'], [8, 10, 'M']],
      vui: [[3, 8, 'E'], [4, 7, 'E'], [5, 8, 'E'], [10, 8, 'E'], [11, 7, 'E'], [12, 8, 'E'],
        [3, 9, 'B'], [4, 9, 'B'], [11, 9, 'B'], [12, 9, 'B'], [6, 9, 'M'], [9, 9, 'M'], [7, 10, 'M'], [8, 10, 'M']],
      buon: [[5, 6, 'E'], [10, 6, 'E'], [4, 8, 'E'], [5, 8, 'E'], [10, 8, 'E'], [11, 8, 'E'], [4, 9, 'E'], [5, 9, 'E'], [10, 9, 'E'], [11, 9, 'E'],
        [4, 10, 'R'], [7, 10, 'M'], [8, 10, 'M'], [6, 11, 'M'], [9, 11, 'M']],
      gian: [[4, 7, 'E'], [4, 8, 'E'], [5, 8, 'E'], [11, 7, 'E'], [10, 8, 'E'], [11, 8, 'E'],
        [3, 9, 'B'], [4, 9, 'B'], [11, 9, 'B'], [12, 9, 'B'], [6, 10, 'M'], [7, 10, 'M'], [8, 10, 'M'], [9, 10, 'M']],
      ngu: [[4, 8, 'E'], [5, 8, 'E'], [10, 8, 'E'], [11, 8, 'E'], [3, 9, 'B'], [4, 9, 'B'], [11, 9, 'B'], [12, 9, 'B'], [7, 10, 'M']],
    },
    right: {
      binh: [[10, 7, 'E'], [11, 7, 'W'], [10, 8, 'E'], [11, 8, 'E'], [11, 9, 'B'], [12, 9, 'B'], [12, 10, 'M'], [7, 7, 's'], [7, 8, 's']],
      vui: [[10, 8, 'E'], [11, 7, 'E'], [12, 8, 'E'], [11, 9, 'B'], [12, 9, 'B'], [11, 10, 'M'], [12, 10, 'M'], [7, 7, 's'], [7, 8, 's']],
      buon: [[10, 6, 'E'], [10, 8, 'E'], [11, 8, 'E'], [10, 9, 'E'], [11, 9, 'E'], [11, 10, 'M'], [12, 11, 'M'], [7, 7, 's'], [7, 8, 's']],
      gian: [[11, 7, 'E'], [10, 8, 'E'], [11, 8, 'E'], [11, 9, 'B'], [12, 9, 'B'], [11, 10, 'M'], [12, 10, 'M'], [7, 7, 's'], [7, 8, 's']],
      ngu: [[10, 8, 'E'], [11, 8, 'E'], [11, 9, 'B'], [12, 9, 'B'], [12, 10, 'M'], [7, 7, 's'], [7, 8, 's']],
    },
  };

  // ================= NGƯỜI =================
  const TORSO = {
    down: { y: 13, rows: [
      '...TTTTssTTTT...',
      '..UTTTTTTTTTTt..',
      '..UTTTTTTTTTTt..',
      '..F3TTTTTTTT3f..',
      '..F3TTTTTTTT3f..',
      '..S3tttttttt3s..',
      '....PPPPPPPP....',
      '....PPPPPPPP....',
    ] },
    up: { y: 13, rows: [
      '...TTTTTTTTTT...',
      '..UTTTTTTTTTTt..',
      '..UTTTTTTTTTTt..',
      '..F3TTTTTTTT3f..',
      '..F3TTTTTTTT3f..',
      '..S3tttttttt3s..',
      '....PPPPPPPP....',
      '....PPPPPPPP....',
    ] },
    right: { y: 13, rows: [
      '.....TTTTTT.....',
      '....UTTTTTTt....',
      '....UTTTTTTt....',
      '....TTTTTTTt....',
      '....TTTTTTTt....',
      '....tttttttt....',
      '.....PPPPPP.....',
      '.....PPPPPP.....',
    ] },
  };

  // Tay nhìn nghiêng (che lên người nên có viền đè)
  const ARM_SIDE = [
    { y: 14, ring: 'over', rows: ['.......UT.......', '.......TT.......', '.......FF.......', '.......FF.......', '.......SS.......'] },
    { y: 14, ring: 'over', rows: ['.......UT.......', '.......TT.......', '........FF......', '........FF......', '.........SS.....'] },
    { y: 14, ring: 'over', rows: ['.......UT.......', '.......TT.......', '......FF........', '......FF........', '.....SS.........'] },
  ];

  const LEGS_FRONT = [
    { y: 21, rows: ['....PPP..PPP....', '....JJJ..JJJ....', '....jJJ..jJJ....', '....KKK..KKK....'] },
    { y: 21, rows: ['....PPP..PPP....', '....JJJ..JJJ....', '....KKK..JJJ....', '.........KKK....'] },
    { y: 21, rows: ['....PPP..PPP....', '....JJJ..JJJ....', '....JJJ..KKK....', '....KKK.........'] },
  ];
  const LEGS_SIDE = [
    { y: 21, rows: ['......PPPP......', '......JJJJ......', '......JJJJ......', '......KKKKK.....'] },
    { y: 21, rows: ['.....PPPPP......', '....jJJ.JJJ.....', '...jJJ...JJJ....', '..kKK....KKKK...'] },
    { y: 21, rows: ['.....PPPPP......', '....JJJ.jJJ.....', '...JJJ...jJJ....', '..KKK....kKKK...'] },
  ];
  const LEGS = { down: LEGS_FRONT, up: LEGS_FRONT, right: LEGS_SIDE };

  // Váy che phần trên chân
  const SKIRT = {
    down: { y: 19, rows: ['....PPPPPPPP....', '...PPPPPPPPPP...', '...pPPPPPPPPp...'] },
    up: { y: 19, rows: ['....PPPPPPPP....', '...PPPPPPPPPP...', '...pPPPPPPPPp...'] },
    right: { y: 19, rows: ['.....PPPPPP.....', '....PPPPPPPP....', '....pPPPPPPp....'] },
  };

  // Hoạ tiết áo (chỉ mặt trước; vạt áo bà ba cả 3 hướng)
  const TOP_DETAIL = {
    'so-mi': { down: [{ ring: false, px: [[5, 13, 'W'], [6, 13, 'W'], [9, 13, 'W'], [10, 13, 'W'], [7, 15, 'u'], [7, 17, 'u']] }] },
    khoac: { down: [{ ring: false, px: [[4, 13, 'U'], [5, 13, 'U'], [10, 13, 'U'], [11, 13, 'U'], [8, 14, 't'], [8, 15, 't'], [8, 16, 't'], [8, 17, 't']] }] },
    'ba-ba': {
      down: [{ ring: false, px: [[7, 14, 'u'], [7, 16, 'u'], [4, 17, 't'], [5, 17, 't'], [10, 17, 't'], [11, 17, 't']] }, { y: 19, rows: ['....TTTTTTTT....'] }],
      up: [{ y: 19, rows: ['....TTTTTTTT....'] }],
      right: [{ y: 19, rows: ['.....TTTTTT.....'] }],
    },
    len: { down: [{ ring: false, px: [[6, 13, 'T'], [7, 13, 'T'], [8, 13, 'T'], [9, 13, 'T'],
      [4, 15, 'U'], [6, 15, 'U'], [8, 15, 'U'], [10, 15, 'U'], [5, 17, 't'], [7, 17, 't'], [9, 17, 't']] }] },
    doi: { down: [{ ring: false, px: [[6, 15, 'W'], [8, 15, 'W'], [6, 16, 'W'], [7, 16, 'W'], [8, 16, 'W'], [7, 17, 'W']] }] },
    'dong-phuc': { down: [{ ring: false, px: [[5, 13, 'U'], [6, 13, 'U'], [9, 13, 'U'], [10, 13, 'U'], [7, 14, 't'], [7, 16, 't'], [10, 15, 'W'], [11, 15, 'W']] }] },
  };

  // ================= TÓC =================
  // Mỗi kiểu: theo hướng, under = sau đầu/người, over = trên đầu; mỗi cái là danh sách phần.
  const NGAN_DOWN = { y: 1, rows: [
    '....HHHHHHHH....',
    '...HhhHHHHHHH...',
    '..HhhHHHHHHHHd..',
    '..HHHHHHHHHHHd..',
    '..HHdHHdHHHdHd..',
    '..Hd........dH..',
    '..H..........H..',
    '..d..........d..',
  ] };
  const NGAN_UP = { y: 1, rows: [
    '....HHHHHHHH....',
    '...HhhHHHHHHH...',
    '..HhhHHHHHHHHd..',
    '..HhHHHHHHHHHd..',
    '..HHHHHHHHHHHd..',
    '..HHHHHHHHHHHd..',
    '..HHHHHHHHHHHd..',
    '..HHHHHHHHHHdd..',
    '..dHHdHHHdHHdd..',
    '..dd.d.dd.d.dd..',
  ] };
  const NGAN_RIGHT = { y: 1, rows: [
    '....HHHHHHHH....',
    '...HhhHHHHHHH...',
    '..HhhHHHHHHHHH..',
    '..HHHHHHHHHHHHH.',
    '..HHHHHHHHHdHdd.',
    '..HHHHHHd.......',
    '..HHHHH.........',
    '..HHHHH.........',
    '..dHHHd.........',
    '...ddd..........',
  ] };

  const HAIR = {
    ngan: { down: { over: [NGAN_DOWN] }, up: { over: [NGAN_UP] }, right: { over: [NGAN_RIGHT] } },

    dai: {
      down: {
        under: [{ y: 3, rows: Array(13).fill('.dHHHHHHHHHHHHd.').concat(['.dd..........dd.']) }],
        over: [{ y: 1, rows: [
          '....HHHHHHHH....',
          '...HhhHHHHHHH...',
          '..HhhHHHHHHHHd..',
          '..HhHHHHHHHHHd..',
          '..HHHdHHdHHHHd..',
          '..HH........dH..',
          '..H..........H..',
          '..H..........d..',
          '..H..........d..',
          '..d..........d..',
          '..d..........d..',
        ] }],
      },
      up: { over: [{ y: 1, rows: NGAN_UP.rows.slice(0, 9).concat([
        '..HHHHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '...HHHHHHHHHd...',
        '...dHHdHHdHHd...',
        '....d.dd.dd.d...',
      ]) }] },
      right: { over: [{ y: 1, rows: NGAN_RIGHT.rows.slice(0, 6).concat([
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHd.........',
        '..HHHHd.........',
        '..dHHHd.........',
        '..dHHd..........',
        '..dHHd..........',
        '...dd...........',
      ]) }] },
    },

    buoc: {
      down: { over: [{ y: 1, rows: NGAN_DOWN.rows.slice(0, 5).concat(['..Hd........dH..']) }] },
      up: { over: [NGAN_UP, { y: 5, ring: 'over', rows: ['.......rr.......', '.......Hd.......', '.......Hd.......', '.......Hd.......', '.......Hd.......', '.......dd.......', '........d.......'] }] },
      right: { over: [NGAN_RIGHT, { x: 0, y: 4, ring: 'over', rows: ['.rr', 'Hd.', 'Hd.', 'Hd.', 'dd.', 'd..'] }] },
    },

    xu: {
      down: { over: [{ y: -1, rows: [
        '....w..w..w.....',
        '...HH.HH.HH.H...',
        '...HHHHHHHHHHH..',
        '..HhhHHHHHHHHH..',
        '..HhhHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '..HHdHdHHdHdHd..',
        '..Hd........dH..',
        '..d..........d..',
      ] }] },
      up: { over: [{ y: -1, rows: ['....w..w..w.....', '...HH.HH.HH.H...'] }, NGAN_UP] },
      right: { over: [{ y: -1, rows: ['.....w..w..w....', '....HH.HH.HH....'] }, NGAN_RIGHT, { px: [[14, 4, 'w']], ring: false }] },
    },

    bui: {
      down: {
        under: [{ x: 5, y: -2, rows: ['.hHd.', 'hHHHd', 'dHHdd'] }],
        over: [{ y: 1, rows: [
          '....HHHHHHHH....',
          '...HhhHHdHHHH...',
          '..HhhHHHdHHHHd..',
          '..HhHHHHHHHHHd..',
          '..HHHHd..dHHHd..',
          '..HHd......dHH..',
          '..Hd........dH..',
          '..d..........d..',
        ] }],
      },
      up: { over: [NGAN_UP, { x: 5, y: 2, ring: 'over', rows: ['.hHd.', 'hHHHd', 'HHHHd', 'dHHdd', '.ddd.'] }] },
      right: { over: [NGAN_RIGHT, { x: 1, y: 0, ring: 'over', rows: ['.hd.', 'hHHd', 'dHdd', '.dd.'] }] },
    },

    hoi: {
      down: { over: [{ ring: false, px: [[5, 2, 'l'], [6, 2, 'l'], [4, 3, 'l']] }, { y: 4, rows: [
        '..HH........HH..',
        '..HH........dH..',
        '..Hd........dH..',
        '..d..........d..',
      ] }] },
      up: { over: [{ ring: false, px: [[5, 2, 'l'], [6, 2, 'l']] }, { y: 4, rows: [
        '..HH........HH..',
        '..HHHHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '..HHHHHHHHHHHd..',
        '..dHHHHHHHHHdd..',
        '...dddddddddd...',
      ] }] },
      right: { over: [{ ring: false, px: [[6, 2, 'l'], [7, 2, 'l'], [5, 3, 'l']] }, { y: 4, rows: [
        '..HHH...........',
        '..HHHH..........',
        '..HHHHH.........',
        '..HHHHH.........',
        '..HHHHH.........',
        '..dHHHd.........',
        '...ddd..........',
      ] }] },
    },
  };

  // ================= PHỤ KIỆN =================
  // Theo hướng: danh sách phần, mỗi phần có layer: behind | body | hat | face | top
  const HELMET_DOME = [
    '....ZZAAAAAA....',
    '...ZYZAAAAAAA...',
    '..ZZAAAAAAAAaa..',
    '..ZAAAAAAAAAAa..',
    '..AAAAAAAAAAAa..',
  ];
  const GEAR = {
    'ba-lo': {
      down: [{ layer: 'body', ring: false, x: 4, y: 13, rows: ['a......a', 'A......A', 'A......A', 'a......a'] }],
      up: [{ layer: 'body', ring: 'over', x: 3, y: 13, rows: ['ZAAAAAAAAa', 'ZAAAAAAAAa', 'ZAaaaaaaAa', 'ZAAAAAAAAa', 'ZAAAAAAAAa', 'aaaaaaaaaa'] }],
      right: [{ layer: 'behind', x: 1, y: 13, rows: ['.ZA', 'ZAA', 'ZAa', 'ZAa', 'AAa', 'aa.'] }],
    },
    'tai-nghe-day': {
      down: [{ layer: 'face', ring: false, px: [[2, 8, 'W'], [13, 8, 'W'], [5, 13, 'W'], [5, 14, 'W'], [6, 15, 'W'], [6, 16, 'W']] }],
      up: [{ layer: 'face', ring: false, px: [[2, 8, 'W'], [13, 8, 'W']] }],
      right: [{ layer: 'face', ring: false, px: [[7, 8, 'W'], [8, 13, 'W'], [9, 14, 'W'], [9, 15, 'W']] }],
    },
    'mu-bao-hiem': {
      down: [{ layer: 'hat', ring: 'over', y: 0, rows: HELMET_DOME.concat(['.aaaaaaaaaaaaaa.']) },
        { layer: 'hat', ring: false, px: [[2, 6, 'X'], [2, 7, 'X'], [2, 8, 'X'], [3, 9, 'X'], [13, 6, 'X'], [13, 7, 'X'], [13, 8, 'X'], [12, 9, 'X']] }],
      up: [{ layer: 'hat', ring: 'over', y: 0, rows: HELMET_DOME.concat(['.aaaaaaaaaaaaaa.']) }],
      right: [{ layer: 'hat', ring: 'over', y: 0, rows: HELMET_DOME.slice(0, 4).concat(['..AAAAAAAAAAAAa.', '..aaaaaaaaaaaaaa']) },
        { layer: 'hat', ring: false, px: [[8, 6, 'X'], [8, 7, 'X'], [9, 8, 'X'], [9, 9, 'X']] }],
    },
    'tui-hang': {
      down: [{ layer: 'top', x: 12, y: 18, rows: ['.c.c', 'CCCC', 'VCCC', 'VCCc', 'CCCc'] }],
      up: [{ layer: 'top', x: 0, y: 18, rows: ['c.c.', 'CCCC', 'VCCC', 'VCCc', 'CCCc'] }],
      right: [{ layer: 'top', x: 6, y: 19, rows: ['CCCC', 'VCCc', 'VCCc'] }],
    },
    'dien-thoai': {
      down: [{ layer: 'top', x: 1, y: 15, rows: ['XX', 'xX', 'xX'] }],
      up: [],
      right: [{ layer: 'top', x: 9, y: 16, rows: ['XX', 'xX'] }],
    },
    'kinh-lao': {
      down: [{ layer: 'face', ring: false, x: 3, y: 6, rows: ['GGGG..GGGG', 'G..GGGG..G', 'G..G..G..G', 'GGGG..GGGG'] }],
      up: [{ layer: 'face', ring: false, px: [[2, 7, 'G'], [13, 7, 'G']] }],
      right: [{ layer: 'face', ring: false, x: 7, y: 6, rows: ['..GGGG', 'GGG..G', '..G..G', '..GGGG'] }],
    },
    'tai-nghe-chup': {
      down: [{ layer: 'hat', ring: false, y: 0, rows: ['....AAAAAAAA....', '...A........A...', '..A..........A..', '..A..........A..', '..a..........a..'] },
        { layer: 'hat', ring: 'over', y: 5, rows: ['.ZAA........AAa.', '.ZAA........AAa.', '.ZAA........AAa.', '.aaa........aaa.'] }],
      up: [{ layer: 'hat', ring: false, y: 0, rows: ['....AAAAAAAA....', '...A........A...', '..A..........A..', '..A..........A..', '..a..........a..'] },
        { layer: 'hat', ring: 'over', y: 5, rows: ['.ZAA........AAa.', '.ZAA........AAa.', '.ZAA........AAa.', '.aaa........aaa.'] }],
      right: [{ layer: 'hat', ring: false, y: 0, rows: ['......AAA.......', '.......A........', '.......A........', '.......A........', '.......A........'] },
        { layer: 'hat', ring: 'over', y: 5, rows: ['......ZAAa......', '......ZAAa......', '......ZAAa......', '......aaaa......'] }],
    },
    // ----- V2 -----
    'ca-vat': {                                   // dân văn phòng: cà vạt
      down: [{ layer: 'top', ring: false, px: [[7, 13, 'A'], [8, 13, 'a'], [7, 14, 'A'], [8, 14, 'a'], [7, 15, 'A'], [8, 15, 'a'], [7, 16, 'a']] }],
      up: [],
      right: [{ layer: 'top', ring: false, px: [[10, 13, 'A'], [10, 14, 'a'], [10, 15, 'a']] }],
    },
    'cap-tap': {                                  // cặp táp xách tay
      down: [{ layer: 'top', x: 12, y: 18, rows: ['.XX.', 'XXXX', 'XGXX', 'XXXX'] }],
      up: [{ layer: 'top', x: 0, y: 18, rows: ['.XX.', 'XXXX', 'XXGX', 'XXXX'] }],
      right: [{ layer: 'top', x: 6, y: 19, rows: ['XXXX', 'XGXX', 'XXXX'] }],
    },
    'khau-trang': {                               // công nhân: khẩu trang
      down: [{ layer: 'face', ring: false, px: [[3, 8, 'W'], [12, 8, 'W']] },
        { layer: 'face', ring: false, x: 4, y: 9, rows: ['WWWWWWWW', 'WWWWWWWW', '.WWWWWW.'] }],
      up: [{ layer: 'face', ring: false, px: [[2, 8, 'W'], [13, 8, 'W']] }],
      right: [{ layer: 'face', ring: false, px: [[7, 8, 'W'], [8, 9, 'W']] },
        { layer: 'face', ring: false, x: 9, y: 9, rows: ['WWWWW', 'WWWWW', 'WWWW.'] }],
    },
    'dia-em-be': {                                // gia đình: địu em bé trước ngực
      down: [{ layer: 'top', ring: false, px: [[3, 13, 'A'], [12, 13, 'A']] },
        { layer: 'top', ring: 'over', x: 4, y: 13, rows: ['..HHHH..', '.ASSSSA.', '.AEssEA.', '.ASSSSA.', 'AAAAAAAA', '.aAAAAa.'] }],
      up: [{ layer: 'top', ring: false, px: [[5, 14, 'A'], [6, 15, 'A'], [7, 16, 'A'], [8, 16, 'A'], [9, 15, 'A'], [10, 14, 'A']] }],
      right: [{ layer: 'top', ring: 'over', x: 10, y: 13, rows: ['.HHH.', 'ASSSA', 'ASSSA', 'AAAAA', '.aaa.'] }],
    },
    'may-anh': {                                  // người nước ngoài: máy ảnh đeo cổ
      down: [{ layer: 'top', ring: false, px: [[5, 13, 'X'], [10, 13, 'X'], [5, 14, 'X'], [10, 14, 'X']] },
        { layer: 'top', ring: false, x: 6, y: 15, rows: ['XXXX', 'XxGX', 'XXXX'] }],
      up: [{ layer: 'top', ring: false, px: [[5, 13, 'X'], [10, 13, 'X']] }],
      right: [{ layer: 'top', ring: false, px: [[9, 13, 'X'], [10, 14, 'X']] }, { layer: 'top', ring: false, x: 10, y: 15, rows: ['XX', 'xX'] }],
    },
    'tap-de': {                                   // người làm quán cà phê: tạp dề (màu acc)
      down: [{ layer: 'top', ring: false, x: 5, y: 13, rows: ['.AAAA.', 'AAAAAA', 'AAAAAA', 'AZaaZA', 'AAAAAA', 'aaaaaa'] }],
      up: [{ layer: 'top', ring: false, px: [[6, 16, 'a'], [7, 16, 'A'], [8, 16, 'A'], [9, 16, 'a'], [7, 17, 'a'], [8, 17, 'a']] }],
      right: [{ layer: 'top', ring: false, x: 10, y: 14, rows: ['A', 'A', 'A', 'A', 'a'] }],
    },
    'mu-beret': {                                 // nghệ sĩ: mũ nồi lệch
      down: [{ layer: 'hat', ring: 'over', y: -1, rows: ['........Y.......', '....ZAAAAAAAA...', '...ZAAAAAAAAAAa.', '...aaaaaaaaaaa..'] }],
      up: [{ layer: 'hat', ring: 'over', y: -1, rows: ['.......Y........', '...AAAAAAAAZ....', '.aAAAAAAAAAAZ...', '..aaaaaaaaaaa...'] }],
      right: [{ layer: 'hat', ring: 'over', y: -1, rows: ['.......Y........', '...ZAAAAAAA.....', '..ZAAAAAAAAAa...', '..aaaaaaaaaa....'] }],
    },
  };

  // ================= GHÉP LỚP =================
  const newGrid = () => Array.from({ length: CH }, () => new Array(CW).fill(null));

  function resolve(ch, look) {
    if (ch === 'F') return LONG_TOPS[look.top] ? 'T' : 'S';
    if (ch === 'f') return LONG_TOPS[look.top] ? 't' : 's';
    if (ch === 'J') return look.bottom === 'dai' ? 'P' : 'S';
    if (ch === 'j') return look.bottom === 'dai' ? 'p' : 's';
    return ch;
  }

  // Đóng một phần vào lưới. noRing: bỏ mọi viền (dùng khi vẽ chân dung).
  function stamp(grid, part, look, noRing) {
    const cells = [];
    const x0 = part.x || 0, y0 = part.y || 0;
    if (part.rows) part.rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) if (row[c] !== '.') cells.push([x0 + c, y0 + r, row[c]]);
    });
    if (part.px) for (const p of part.px) cells.push(p);
    const own = new Set(cells.map(([x, y]) => x + ',' + y));
    const ring = part.ring === undefined ? true : part.ring;

    if (ring && !noRing) {
      for (const [x, y, ch] of cells) {
        const m = LEGEND[resolve(ch, look)];
        if (!m) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (own.has(nx + ',' + ny)) continue;
          const gx = nx + PX, gy = ny + PY;
          if (gx < 0 || gy < 0 || gx >= CW || gy >= CH) continue;
          const cur = grid[gy][gx];
          if (!cur || cur.ring || ring === 'over') grid[gy][gx] = { m: m[0], t: 4, ring: true };
        }
      }
    }
    for (const [x, y, ch] of cells) {
      const m = LEGEND[resolve(ch, look)];
      const gx = x + PX, gy = y + PY;
      if (!m || gx < 0 || gy < 0 || gx >= CW || gy >= CH) continue;
      grid[gy][gx] = { m: m[0], t: m[1] };
    }
  }

  function compose(look, dir, frame, mood, hide, noRing) {
    const D = dir === 'left' ? 'right' : dir;
    const grid = newGrid();
    const put = parts => { for (const p of parts || []) stamp(grid, p, look, noRing); };
    const hair = (HAIR[look.hair] || HAIR.ngan)[D];
    const gear = layer => {
      const out = [];
      for (const id of look.gear || []) {
        if (hide && hide.includes(id)) continue;
        for (const p of (GEAR[id] && GEAR[id][D]) || []) if (p.layer === layer) out.push(p);
      }
      return out;
    };

    put(gear('behind'));
    put(hair.under);
    put([LEGS[D][frame]]);
    if (look.bottom === 'vay') put([SKIRT[D]]);
    put([TORSO[D]]);
    put(TOP_DETAIL[look.top] && TOP_DETAIL[look.top][D]);
    put(gear('body'));
    if (D === 'right') put([ARM_SIDE[frame]]);
    put([HEAD]);
    if (D !== 'up') put([{ ring: false, px: FACE[D][mood] || FACE[D].binh }]);
    put(hair.over);
    put(gear('hat'));
    put(gear('face'));
    put(gear('top'));
    return grid;
  }

  function colorOf(look, m) {
    if (FIXED[m]) return FIXED[m];
    switch (m) {
      case 'skin': return look.skin;
      case 'hair': return look.hairColor;
      case 'top': return look.topColor;
      case 'bottom': return look.bottomColor;
      case 'shoes': return look.shoes || '#3a2a22';
      case 'acc': return look.acc || '#e5534b';
      case 'acc2': return look.acc2 || '#f2b705';
    }
    return '#ff00ff';
  }

  function paint(grid, look, scale, flip) {
    const h = grid.length, w = grid[0].length;
    const cv = document.createElement('canvas');
    cv.width = w * scale;
    cv.height = h * scale;
    const g = cv.getContext('2d');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = grid[y][x];
      if (!c) continue;
      g.fillStyle = DTC.Palette.ramp(colorOf(look, c.m))[c.t];
      g.fillRect((flip ? w - 1 - x : x) * scale, y * scale, scale, scale);
    }
    return cv;
  }

  // Chân dung bán thân 48×48: cùng lưới nhân vật nhìn thẳng, phóng ×2 rồi viền lại 1 điểm
  // cho mảnh, và kẻ vạch tối giữa các mảng màu khác nhau (tóc/da, áo/da).
  const NO_LINE = { eye: 1, white: 1, mouth: 1, blush: 1, tear: 1, frame: 1, screen: 1 };
  function portraitGrid(look, mood) {
    const src = compose(look, 'down', 0, mood, null, true);
    const top = 0, rows = 24;                          // khung dọc từ mép trên (búi tóc, mũ) tới thắt lưng
    const big = Array.from({ length: rows * 2 }, () => new Array(48).fill(null));
    const ox = 4;
    for (let y = 0; y < rows; y++) for (let x = 0; x < CW; x++) {
      const c = src[top + y][x];
      if (!c) continue;
      for (let k = 0; k < 4; k++) big[y * 2 + (k >> 1)][ox + x * 2 + (k & 1)] = { m: c.m, t: c.t };
    }
    // Vạch giữa hai mảng chất liệu khác nhau: tô tối ô phía dưới / bên phải
    const H = big.length;
    for (let y = 0; y < H; y++) for (let x = 0; x < 48; x++) {
      const c = big[y][x];
      if (!c || NO_LINE[c.m]) continue;
      const up = y > 0 && big[y - 1][x], left = x > 0 && big[y][x - 1];
      if ((up && up.m !== c.m && !NO_LINE[up.m]) || (left && left.m !== c.m && !NO_LINE[left.m])) {
        if (c.t < 3) big[y][x] = { m: c.m, t: 3 };
      }
    }
    // Viền ngoài 1 điểm theo màu ô bên trong
    const ring = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < 48; x++) {
      if (big[y][x]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = big[y + dy] && big[y + dy][x + dx];
        if (n && y + dy < H - 1) { ring.push([x, y, n.m]); break; }
      }
    }
    for (const [x, y, m] of ring) big[y][x] = { m, t: 4 };
    return big;
  }

  // ================= BỘ NHỚ ĐỆM =================
  const cache = new Map();
  const ids = new WeakMap();
  const keys = new Map();
  function lookId(look) {
    let id = ids.get(look);
    if (!id) {
      const k = JSON.stringify(look);
      id = keys.get(k);
      if (!id) { id = keys.size + 1; keys.set(k, id); }
      ids.set(look, id);
    }
    return id;
  }

  DTC.Sprites = {
    W: CW, H: CH,
    ox: PX + 8, oy: PY + 25,     // điểm gốc trong canvas (giữa chân, dưới đế giày)
    DIRS: ['down', 'up', 'left', 'right'],
    MOODS: ['vui', 'binh', 'buon', 'gian', 'ngu'],
    hairs: Object.keys(HAIR),
    gears: Object.keys(GEAR),

    // Canvas một khung hình. hide: danh sách phụ kiện tạm cất (ví dụ mũ bảo hiểm khi ở nhà)
    get(look, dir = 'down', frame = 0, mood = 'binh', hide = null) {
      const key = lookId(look) + dir + frame + mood + (hide ? hide.join() : '');
      let cv = cache.get(key);
      if (!cv) {
        cv = paint(compose(look, dir, frame, mood, hide), look, 1, dir === 'left');
        cache.set(key, cv);
        if (cache.size > 3000) cache.delete(cache.keys().next().value);
      }
      return cv;
    },

    // Vẽ nhân vật với gốc (giữa chân) tại x, y
    draw(ctx, look, x, y, dir, frame, mood, hide) {
      ctx.drawImage(this.get(look, dir, frame, mood, hide), Math.round(x) - this.ox, Math.round(y) - this.oy);
    },

    // Chân dung 48×48 (canvas). scale > 1 để ra ảnh to sẵn.
    portrait(look, mood = 'binh', scale = 1) {
      const key = 'p' + lookId(look) + mood + scale;
      let cv = cache.get(key);
      if (!cv) { cv = paint(portraitGrid(look, mood), look, scale, false); cache.set(key, cv); }
      return cv;
    },
  };
})();
