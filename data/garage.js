// Xe của chủ trọ ở Nhà mình (KICH-BAN-NHA.md mục Xe, Bước 2). Không dùng tên hãng thật.
//   moto    xe máy: id, name, price, month (xăng, bảo dưỡng mỗi tháng), sang, ch (mở từ chương; 3 = xong Chương 2 chơi tiếp),
//           rush (chở hàng được: nút "Chạy đi lấy liền" ở bảng nhập hàng), fancy (xe xịn: cái giá của xe xịn), note
//           Xe số cũ có sẵn từ đoạn mở đầu, không tính tiền xăng (như trước giờ). Đổi xe thì xe cũ bán lại resell (30%);
//           riêng xe số cũ thì hỏi (tình huống nha-xe-cu): bán 1tr hoặc giữ làm kỷ niệm (+3 Sang).
//   cargo   xe chở hàng cho tiệm tạp hoá: disc (giá nhập giảm), auto (bé Ngân tự nhập cũng được giảm), cần đã mở tiệm
//   acc     phụ kiện: lock (khoá: từ cấp 2 không bị bẻ gương), helmet (mũ: hình chủ trọ đội mũ khi dắt xe), mod (dán / độ xe:
//           theo xe, đổi xe là mất; độ pô thì ông Tám than ồn, Thân xóm −2). Mỗi cấp +sang. Bán lại đồ cũ 10% như đồ trong nhà.
//   plate   biển số đẹp: mua xe mới thì chance có tình huống nha-bien-so (mỗi xe một lần)
//   rush    "Chạy đi lấy liền": hàng về sau hours giờ, tốn fuel tiền xăng, chỉ từ giờ from tới giờ to
//   flood   ngập lịch sử: xe số cũ chance chết máy (nha-xe-ngap), sửa fix
//   fancy   cái giá của xe xịn: tăng giá phòng thì người bị tăng −raise vui thêm; khách Dân văn phòng / Người nước ngoài
//           tin hơn, mặc cả ít (haggle: muốn bớt còn 5% thay vì 10%); nha-muon-tien mỗi tháng chance (nghỉ cooldown tháng)
DTC.data.garage = {
  moto: [
    { id: 'so-cu', name: 'Xe số cũ đời 2005', price: 0, month: 0, sang: 0, ch: 1, note: 'Chiếc xe chạy từ hồi đi làm văn phòng. Đề hoài không nổ, phải đạp.' },
    { id: 'so-moi', name: 'Xe số mới', price: 18000000, month: 150000, sang: 5, ch: 1, note: 'Bền, ăn ít xăng. Chở hàng thì không nổi.' },
    { id: 'tay-ga', name: 'Xe tay ga phổ thông', price: 35000000, month: 200000, sang: 10, ch: 1, rush: true, note: 'Có sàn để chân chở được thùng hàng: chạy đi lấy hàng liền được.' },
    { id: 'ga-cao-cap', name: 'Xe ga “quốc dân” cao cấp', price: 95000000, month: 250000, sang: 25, ch: 2, rush: true, fancy: true, note: 'Xe ga xịn nhất hẻm. Người thuê thấy là biết chủ có điều kiện.' },
    { id: 'dien', name: 'Xe máy điện cao cấp', price: 60000000, month: 80000, sang: 15, ch: 2, rush: true, fancy: true, note: 'Chạy êm, sạc ở nhà, tiền điện rẻ hơn tiền xăng.' },
    { id: 'pkl', name: 'Mô tô phân khối lớn', price: 250000000, month: 500000, sang: 45, ch: 3, rush: true, fancy: true, note: 'Nổ máy là cả xóm biết. Mở khi xong Chương 2.' },
  ],
  resell: 0.3,
  old: { sell: 1000000, keepSang: 3 },
  cargo: [
    { id: 'khong', name: 'Chưa có', price: 0, month: 0, sang: 0, disc: 0 },
    { id: 'ba-gac', name: 'Xe ba gác máy', price: 25000000, month: 200000, sang: 2, ch: 1, disc: 0.06, note: 'Tự chạy lên chợ đầu mối: giá nhập hàng −6%, vẫn giao sáng mai.' },
    { id: 'xe-tai', name: 'Xe tải nhỏ 1 tấn', price: 180000000, month: 600000, sang: 5, ch: 2, disc: 0.1, auto: true, note: 'Giá nhập hàng −10%, bé Ngân tự nhập cũng được giảm.' },
  ],
  // Ô tô (Bước 5C): hẻm xóm Hoa Sứ nhỏ, ô tô không vào được nên gửi bãi đầu xóm (park mỗi tháng) tới khi có gara (biệt thự, Bước 7A: Home.garage).
  //   Bước 7C: xe 2–4 mở khi xong Chương 2 (ch 3). Chỗ đậu theo nhà (Home.carSlots): bãi đầu xóm 1, biệt thự 2, hầm siêu VIP 4.
  //   call: tên gọi trong câu. Còn chỗ thì mua thêm; hết chỗ thì đổi (bán lại xe rẻ nhất). Bán lại resell như xe máy. Có ô tô thì tính là xe xịn (fancy).
  car: [
    { id: 'khong', name: 'Chưa có', price: 0, month: 0, sang: 0 },
    { id: 'cu-4', name: 'Ô tô cũ 4 chỗ', call: 'ô tô cũ', price: 150000000, month: 1000000, sang: 30, ch: 2, note: 'Xe đời cũ, máy còn êm. Cô Ba về thì lái ra sân bay đón, người thuê ốm thì chở đi viện.' },
    { id: 'sedan', name: 'Sedan mới', call: 'chiếc sedan trắng', price: 400000000, month: 1500000, sang: 60, ch: 3, note: 'Trắng ngọc trai, máy êm ru. Chạy ra đầu hẻm là mấy cô bán rau ngoái nhìn.' },
    { id: 'suv', name: 'SUV 7 chỗ', call: 'chiếc SUV', price: 700000000, month: 2000000, sang: 90, ch: 3, note: 'Gầm cao lội nước ngập ầm ầm, chở cả dãy trọ đi Vũng Tàu cũng vừa.' },
    { id: 'duc', name: 'Xe Đức hạng sang', call: 'chiếc xe Đức', price: 1500000000, month: 3000000, sang: 140, ch: 3, note: 'Xanh đêm, ghế da, đóng cửa nghe “cạch” một cái. Đậu đâu cũng có người chụp hình.' },
  ],
  park: 1500000,                       // gửi bãi đầu xóm mỗi tháng
  full: 'Hết chỗ đậu',                 // hết chỗ mà xe mới rẻ hơn xe rẻ nhất đang có
  carNews: ['Ủa chủ trọ mua ô tô luôn rồi hả? Đỉnh nóc kịch trần!', 'Bữa nào chủ trọ chở tụi em đi Vũng Tàu nha.', 'Chủ có ô tô rồi, chắc không tăng giá phòng nữa đâu ha… ha?'],
  acc: {
    lock: { name: 'Khoá xe', lv: [{ name: 'Không có' }, { name: 'Khoá đĩa', price: 300000 }, { name: 'Khoá chống trộm có còi', price: 1500000 }, { name: 'Định vị GPS', price: 3000000 }],
      sang: 1, note: 'Từ khoá có còi thì đậu đầu xóm không ai dám bẻ gương.' },
    helmet: { name: 'Mũ bảo hiểm', lv: [{ name: 'Mũ cũ tróc sơn' }, { name: 'Mũ mới', price: 300000 }, { name: 'Mũ fullface', price: 2000000 }],
      sang: 1, note: 'Dắt xe ra vô là thấy chủ trọ đội mũ.' },
    mod: { name: 'Dán / độ xe', lv: [{ name: 'Để zin' }, { name: 'Dán decal', price: 500000 }, { name: 'Độ đèn, độ pô', price: 5000000 }],
      sang: 2, perBike: true, noise: -2, note: 'Theo xe, đổi xe là mất. Độ pô thì ông Tám than ồn (Thân xóm −2).' },
  },
  helmetColor: [null, '#f2b705', '#2b2b33'],
  plate: {
    chance: 0.35,
    kinds: [
      { name: 'Biển số tiến', text: '59-X1 123.45', sang: 5, sell: [5000000, 8000000] },
      { name: 'Biển lộc phát', text: '59-X1 686.86', sang: 10, sell: [8000000, 14000000] },
      { name: 'Biển tứ quý', text: '59-X1 799.99', sang: 15, sell: [12000000, 20000000] },
    ],
    auction: { price: 40000000, sang: 25, name: 'Biển ngũ quý', text: '59-X1 888.88' },
  },
  rush: { hours: 2, fuel: 20000, from: 5, to: 20 },
  flood: { chance: 0.5, fix: 150000 },
  fancy: { raise: 3, haggle: 0.95, types: ['van-phong', 'nuoc-ngoai'], loanChance: 0.15, cooldown: 3, loan: [3000000, 10000000], payMonths: 3, badChance: 0.15 },
  // Bị bẻ gương: xe máy chở hàng được (cấp tay ga trở lên), khoá dưới cấp 2, mỗi tháng
  mirror: { chance: 0.04, fix: 300000 },
  // Người thuê thấy xe mới (thoại, có câu hot trend)
  newBike: ['Ủa alo, chủ trọ lên đời xe rồi kìa. Nhà có điều kiện ghê.', 'Xe mới bóng loáng luôn, chủ trọ flex nhẹ hả?', 'Chủ trọ chạy xe này đi thu tiền phòng là hết khất nha.'],
  carRaise: ['Chủ đi ô tô mà tăng phòng em 200k… còn cái nịt.', 'Ô tô chủ trọ một tháng đổ xăng bằng tiền phòng em luôn đó.'],   // có ô tô (Bước 6)
  fancyRaise: ['Chủ đi xe xịn vậy mà còn tăng giá em…', 'Xe chủ trọ đẹp ghê, tiền phòng em cũng đẹp theo luôn ha.', 'Chủ đi xe tiền tỷ mà tăng phòng em… còn cái nịt.'],
};

// ----- Tình huống xe (scheduled: js/systems/garage.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-xe-cu', face: 'coBa', title: 'Còn chiếc xe số cũ?', who: 'none', scheduled: true, deadline: 2,
    say: 'Xe mới về tới sân. Chiếc xe số cũ đời 2005 đứng bên cạnh, tróc sơn, cũ mèm. Nó chở chủ trọ từ hồi đi làm văn phòng, chở cả đống đồ dọn về hẻm 47.',
    choices: [
      { label: 'Giữ làm kỷ niệm', effects: [{ xe: 'keepOld' }], result: 'Phủ bạt, dựng sau hè. Cô Ba nghe kể thì cảm động: “Con giữ đồ cũ vậy là có tình lắm.” (+3 Sang)' },
      { label: 'Bán ve chai được 1 triệu', lazy: true, effects: [{ xe: 'sellOld' }], result: 'Ông mua ve chai dắt đi, còn quay lại nói: “Xe này máy còn ngon lắm nha.”' },
    ],
  },
  {
    id: 'nha-bien-so', face: 'anhLoc', title: 'Bốc được biển đẹp!', who: 'none', scheduled: true, deadline: 3,
    say: 'Đi đăng ký xe mới, chủ trọ bốc được {xe:bien} ({xe:so}). Anh Lộc nhà bên coi xong la lên: “Biển này có người trả {xe:gia} đó, bán không?”',
    choices: [
      { label: 'Giữ biển, đẹp vậy mà', effects: [{ xe: 'plateKeep' }], result: 'Biển {xe:so} gắn lên xe. Ai đi ngang cũng ngó. (+{xe:sang} Sang)' },
      { label: 'Bán lại biển ({xe:gia})', lazy: true, effects: [{ xe: 'plateSell' }], result: 'Bán được giá. Xe đeo biển thường, chạy cũng vậy thôi.' },
      { label: 'Đấu giá luôn biển ngũ quý', cost: 40000000, effects: [{ xe: 'plateAuction' }], result: 'Trả giá tới 40 triệu, ẵm biển 59-X1 888.88. Cả xóm Hoa Sứ đồn ầm. (+25 Sang)' },
    ],
  },
  {
    id: 'nha-xe-ngap', face: 'baChin', title: 'Xe số cũ chết máy', who: 'none', scheduled: true, deadline: 2,
    say: 'Nước ngập tới bô, xe số cũ chết máy giữa đường. Đạp mấy chục cái vẫn không nổ. Bà Chín đứng trên thềm kêu: “Đẩy ra tiệm ông Năm đầu xóm đi con.”',
    choices: [
      { label: 'Đẩy xe đi sửa', cost: 150000, effects: [{ nhaMoney: -150000 }], result: 'Ông Năm tháo bugi, xả nước, thay nhớt. Xe nổ giòn. Đổi xe tay ga thì đỡ khổ vụ này.' },
      { label: 'Tự tháo bugi phơi khô', lazy: true, effects: [], result: 'Phơi tới chiều, đạp thêm hai chục cái mới nổ. Mai đi làm trễ, mồ hôi ướt áo.' },
    ],
  },
  {
    id: 'nha-mat-guong', face: 'anhLoc', title: 'Bị bẻ gương xe', who: 'none', scheduled: true, deadline: 3,
    say: 'Gửi xe đầu xóm uống cà phê, ra thì gương xe bị bẻ mất một bên. Anh Lộc lắc đầu: “Dạo này tụi nó bẻ gương xe xịn hoài.”',
    choices: [
      { label: 'Mua gương mới', cost: 300000, effects: [{ nhaMoney: -300000 }], result: 'Gắn gương mới. Lần sau đậu chỗ có người coi.' },
      { label: 'Mua gương + khoá chống trộm có còi', cost: 1800000, effects: [{ nhaMoney: -300000 }, { xe: 'lock2' }], result: 'Khoá có còi, đụng nhẹ là hú. Từ giờ hết lo bẻ gương.' },
    ],
  },
  {
    id: 'nha-muon-tien', title: '{ai} hỏi mượn tiền', who: 'any', scheduled: true, deadline: 3,
    say: '{ai} gõ cửa, ngập ngừng: “Dạo này em kẹt quá… thấy chủ trọ đi xe xịn, chắc dư dả. Cho em mượn {xe:muon} được không? Em trả dần trong 3 tháng.”',
    choices: [
      { label: 'Cho mượn {xe:muon}, trả dần 3 tháng', effects: [{ xe: 'lend' }, { happy: 5, to: 'who' }], result: '{ai} cảm ơn rối rít. Mỗi cuối tháng trả {xe:gop}. (Có người không trả nổi nha.)' },
      { label: 'Cho luôn {xe:muon}, khỏi trả', effects: [{ xe: 'give' }, { happy: 15, to: 'who' }], result: '{ai} rưng rưng: “Ơn này em nhớ hoài.”' },
      { label: 'Từ chối khéo', lazy: true, effects: [{ happy: -5, to: 'who' }], result: '“Dạ… em hiểu mà.” {ai} cười gượng rồi về phòng.' },
    ],
  },
);
