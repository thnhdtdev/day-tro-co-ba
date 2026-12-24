// Quán ốc đêm chú Hai trước Trọ Xanh (KICH-BAN-QUAN-OC.md). js/systems/oc.js đọc file này. Mọi con số là đề xuất, chạy bot chỉnh sau.
//   Bước 1A: chú Hai về lại hẻm (đã sang lại Trọ Xanh, tiễn chú được 1 tháng), hỏi hùn (chia đôi lời, mình đứng phụ được) hay cho thuê chỗ (2tr/tháng);
//   bàn ghế ra vỉa hè từ 17h, giờ đóng cửa 22 / 23 / 24h (khuya thì lời mà người thuê hai dãy than), cảnh vỉa hè (place 'oc'):
//   chú Hai nấu, mình bưng ốc, tính tiền, dọn bàn, quét vỏ. Mình không đứng thì chú bán một mình (× away.mul).
//   Cách B như ba quán kia: giờ game giữ nguyên, khách theo dòng; ngồi, ăn, chờ tính bằng giây thật. Trong cảnh quán giờ game chậm `slow` lần.
DTC.data.oc = {
  name: 'Quán ốc chú Hai', short: 'Quán ốc', prop: 'tx',
  // Cảnh vỉa hè (js/gfx/oc-scene.js). Toạ độ cảnh, đơn vị điểm game. Mặt tiền Trọ Xanh trên cùng, vỉa hè giữa, lòng hẻm dưới.
  bounds: { x0: 0, x1: 288, top: -16, bottom: 214 },
  center: 144, narrow: 236, focus: 120,
  narrowTall: 176, focusTall: 108,
  slow: 8,                           // trong cảnh lúc quán mở: giờ game chậm 8 lần (17h–22h ≈ 44 giây thật, giờ cao điểm kín bàn; ba quán kia chậm 2)

  // Mở đầu: đã sang lại Trọ Xanh + tiễn chú Hai (tx-tien-chu-hai) được afterMonths tháng → ngày callDay chú gọi, comeDays ngày sau chú tới hỏi (oc-chu-hai-ve)
  //   "Để con tính": tháng sau hỏi lại. Lúc tiễn có tặng quà / đãi cơm (flags.haiTien) thì phần hùn còn hunNho.
  offer: { afterMonths: 1, callDay: 3, comeDays: 3 },
  hun: 15000000, hunNho: 10000000,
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
  // Thực đơn Bước 1A: 3 món có sẵn (Bước 2 thêm món, chọn món mỗi tháng). price giá dĩa, cost vốn ốc + gia vị + gas, like theo kiểu khách, color vẽ dĩa
  menu: {
    ocHut: { name: 'Ốc hút xào dừa', price: 50000, cost: 22000, like: { nhau: 0.4, sv: 0.3, cap: 0.3, mot: 0.4 }, color: '#c8743a', shell: '#8a5a3a' },
    bap:   { name: 'Bắp xào', price: 25000, cost: 8000, like: { nhau: 0.15, sv: 0.45, cap: 0.3, mot: 0.2 }, color: '#f2c84a', shell: '#e8d8a0' },
    ngheu: { name: 'Nghêu hấp sả', price: 55000, cost: 24000, like: { nhau: 0.45, sv: 0.25, cap: 0.4, mot: 0.4 }, color: '#e8dcc0', shell: '#d8c8a8' },
  },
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
  away: { mul: 0.7 },
  // Bàn ghế nhựa trên vỉa hè (Bước 1C mới kéo bố trí). Mỗi bàn 4 ghế đẩu: trái, phải, sau (ngồi quay mặt xuống), trước (quay lưng)
  tables: [
    { id: 'T1', x: 118, y: 84 }, { id: 'T2', x: 176, y: 84 }, { id: 'T3', x: 234, y: 84 },
    { id: 'T4', x: 146, y: 134 }, { id: 'T5', x: 206, y: 134 },
  ],
  seats: [[-15, 3, 'right'], [15, 3, 'left'], [-5, -9, 'down'], [6, 13, 'up']],
  // Chỗ trong cảnh
  spot: { bep: [44, 84], chu: [40, 72], ready: [62, 88], me: [76, 100], wait: [[22, 160], [34, 166], [258, 160], [270, 166]], laneY: 112, laneY2: 160, enterL: -12, enterR: 300, roadY: 186 },
  // Ngoài hẻm (cảnh dãy trọ): hẻm 47 trước lô Trọ Xanh (house lot 3) · cảnh Trọ Xanh: trên mặt hẻm cạnh cổng
  outside: { hem: { x: 482, w: 106 }, tx: { x: 40, w: 120 } },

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
    chuPhu: ['Để chú bưng cho, con lo bàn kia.', 'Chú tính tiền giùm rồi nha.', 'Bàn này chú dọn rồi.'],
  },
};
