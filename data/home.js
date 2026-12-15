// Nhà mình (KICH-BAN-NHA.md): nhà của chủ trọ ở xóm Hoa Sứ, cảnh riêng, không liên quan cảnh dãy trọ.
// Chương 1 ở nhà cũ của Cô Ba (chưa sang tên: chỉ sắm đồ để rời). Bước 0: cảnh nhà cũ + 13 món đầu. Bước 3: phòng khách, bếp đủ,
// phòng tắm, mặt tiền, bàn thờ; đầu Chương 2 Cô Ba sang tên (nha-sang-ten), sửa nhà 40tr (cấp 1, 1 tháng, vẫn ở trong nhà, có gác lửng).
// Bước 4: sân vườn (món v-*, sân trước ở cảnh trong nhà; yard: số chỗ, tiền chăm, trái theo mùa, mai Tết; tình huống nha-hai-trai / nha-hai-trom / nha-lat-la).
//   tiers   6 cấp nhà (cấp 0–1 xây được; cấp 2 trở lên để sẵn số cho bước sau, bảng hiện "sắp có")
//   rooms   các khu trong nhà, thứ tự = thứ tự tab trong bảng Mua sắm
//   slots   từng món: id, room, name, w (trọng số Sang: 1 nhỏ, 2 vừa, 3 lớn), lv[0..4]:
//             { name, price, monthly (tiền mỗi tháng), from (cấp nhà thấp nhất), fx (chữ tác dụng, hiện ở thẻ món) }
//           lv[0] là đồ có sẵn / chỗ trống (không mua). Điểm Sang của món = w × cấp đang có.
//   ranks   6 hạng nhà theo điểm Sang (min), lời Cô Ba khi lên hạng, Thân xóm cộng thêm
//   xom     Thân xóm (hàng xóm xóm Hoa Sứ): bắt đầu, tối đa
//   resell  lên cấp thì đồ cũ bán ve chai lấy lại bao nhiêu phần giá
//   worth   giá trị căn nhà ở tab Tài sản (Bước 8A): base nhà cũ + đất khi đã sang tên, cộng tiền xây các cấp đã xây / đang xây
//           (build × giá) và lô đất mua thêm; chưa sang tên thì là nhà của Cô Ba, không tính
DTC.data.home = {
  place: 'Xóm Hoa Sứ',
  resell: 0.1,
  worth: { base: 200000000, build: 1 },

  // Khung nhìn cảnh nhà mình (js/gfx/render.js khi Render.where = 'home'): giới hạn kéo, tâm mặc định
  bounds: { x0: -254, x1: 422, top: 20, bottom: 200 },             // Bước 7A: rộng thêm lô đất trống bên trái
  center: 150,

  tiers: [
    { name: 'Nhà cũ của Cô Ba', note: 'Nhà cấp 4 xuống cấp: mái dột, tường mốc, sân đầy cỏ dại. Ở không tốn tiền.', price: 0, sang: 0, pets: 2 },
    { name: 'Nhà cấp 4 sửa lại', note: 'Chống dột, nâng mái, lát gạch, sơn lại, làm thêm gác lửng (góc làm việc dời lên gác).', price: 40000000, months: 1, sang: 50, pets: 3, ready: true },
    { name: 'Nhà phố 2 tầng', note: 'Đập nhà cấp 4 xây lại: tầng trệt phòng khách, bếp, phòng tắm; lầu 1 phòng ngủ, phòng làm việc riêng, phòng Cô Ba, phòng thờ, ban công. Sân trước rộng hơn (6 chỗ). Xây 3 tháng, ở tạm nhà bà Chín.',
      price: 280000000, months: 3, sang: 150, pets: 3, ready: true, open: { ch: 2, m: 5 }, rebuild: true },
    { name: 'Nhà phố 3 tầng + sân thượng', note: 'Xây thêm lầu 2 trên nhà phố: sân thượng (vườn rau, mái che, góc nướng), phòng giặt, phòng thờ dời lên tầng trên cùng; lầu 1 thêm phòng thay đồ. Xây 2 tháng, vẫn ở trong nhà.',
      price: 180000000, months: 2, sang: 250, pets: 4, ready: true, open: { done: 2 } },
    { name: 'Biệt thự sân vườn', note: 'Mua lô đất trống bên cạnh rồi đập nhà phố, xây gộp hai lô: vườn lớn (hồ bơi, sân chơi, tiểu cảnh), mái che đậu ô tô (khỏi gửi bãi), bếp đảo; lầu 1 thêm phòng giải trí, lầu 2 phòng gym. Xây 4 tháng, ở tạm nhà bà Chín.',
      price: 600000000, lot: 400000000, lotDays: 3, months: 4, sang: 400, pets: 6, ready: true, rebuild: true },
    { name: 'Biệt thự siêu VIP', note: 'Hoàn thiện cao cấp, không đập nhà: đào tầng hầm đậu 4 ô tô (dốc xuống hầm thay mái che), lắp giếng thang máy kính từ hầm lên sân thượng, chống thấm sân thượng để làm hồ bơi vô cực; phòng giải trí làm được rạp phim, phòng gym làm được xông hơi ướt. Thi công 3 tháng, vẫn ở trong nhà.',
      price: 800000000, months: 3, sang: 600, pets: 8, ready: true },
  ],

  rooms: [
    { id: 'pk', name: 'Phòng khách' },
    { id: 'ng', name: 'Phòng ngủ' },
    { id: 'bep', name: 'Bếp' },
    { id: 'wc', name: 'Phòng tắm' },
    { id: 'lv', name: 'Làm việc' },
    { id: 'tho', name: 'Thờ cúng' },
    { id: 'pcb', name: 'Phòng Cô Ba' },
    { id: 'st', name: 'Ban công, sân thượng' },
    { id: 'td', name: 'Phòng thay đồ' },
    { id: 'giat', name: 'Phòng giặt' },
    { id: 'gt', name: 'Giải trí' },
    { id: 'gym', name: 'Gym, thư giãn' },
    { id: 'tm', name: 'Nhà thông minh' },
    { id: 'ham', name: 'Tầng hầm' },
    { id: 'mt', name: 'Mặt tiền' },
    { id: 'v', name: 'Sân vườn' },
  ],
  // Sửa nhà (cấp 1): Cô Ba sang tên rồi mới sửa được. Xong thì bà Chín qua coi.
  repair: {
    lockOwn: 'Nhà còn đứng tên Cô Ba. Trả xong nợ Chương 1 thì cô sang tên, lúc đó mới sửa được.',
    start: 'Thợ dựng giàn giáo, che bạt. Sửa nhà 1 tháng, vẫn ở trong nhà được. Đồ gắn vào nhà (sàn, tủ bếp, phòng tắm, cổng, cửa, sơn) mua được khi sửa xong.',
    done: 'Bà Chín qua coi: “Trời đất, nhà Cô Ba giờ mới vầy nè! Hết dột, sàn sạch bong, còn có cái gác lửng nữa. Cô Ba mà thấy chắc khóc.”',
    soon: 'Cấp này chưa có.',
    tiles: ['pk-san', 'ng-san', 'bep-san', 'wc-san'],   // sửa xong thì sàn còn cấp 0 được lát gạch men (cấp 1) miễn phí
  },
  // Nhà phố (Bước 5): đập xây lại (cấp 2), không xin giấy phép. Đang xây thì ở tạm nhà bà Chín, đồ đạc gửi bà (giữ nguyên cấp).
  //   Vay chị Hằng ngân hàng phần còn thiếu (cộng vào nợ, trả mỗi tháng như nợ cũ), tự bỏ ít nhất loanMin giá nhà.
  pho: {
    lockCh: 'Mở từ tháng thứ 6 của Chương 2.',
    lockDone: 'Mở khi hết Chương 2 (chơi tiếp).',
    loanMin: 0.3,
    keep: 20000000,                  // vay thì chừa lại 20tr tiền mặt (nếu còn dư sau phần tự bỏ)
    start: 'Thợ tới đập nhà cũ, đổ móng. Xây 3 tháng: đồ đạc gửi bà Chín (giữ nguyên, xây xong chuyển về), mình ở tạm gác nhà bà. Không cần xin giấy phép.',
    stay: 'Nhà đang xây. Đồ đạc gửi bên bà Chín, xây xong mới vào được.',
    done: 'Nhà phố hai tầng xây xong! Bà Chín đứng trước cổng ngước lên: “Trời ơi, cao ráo đẹp đẽ quá! Cô Ba mà thấy chắc mừng rơi nước mắt.” Đồ đạc chuyển về đúng chỗ, phòng mới có chỗ trống chờ sắm.',
    rooms: 'Lầu 1 có phòng làm việc riêng (bàn, máy tính dời lên), phòng thờ (bàn thờ dời lên), phòng Cô Ba, ban công. Sân trước rộng 6 chỗ. Bấm “Lên lầu” trong nhà để xem tầng trên.',
  },
  // Nhà 3 tầng (Bước 5B): xây thêm lầu 2 trên nhà phố, vẫn ở trong nhà (giàn giáo trên mái)
  pho3: {
    start: 'Thợ dựng giàn giáo trên sân thượng, đổ thêm sàn lầu 2. Xây 2 tháng, vẫn ở trong nhà được (hơi ồn).',
    done: 'Nhà ba tầng xong! Ông Tám đứng dưới hẻm ngước lên: “Cao nhất xóm Hoa Sứ rồi đó nghen. Bữa nào cho ông lên sân thượng ngồi uống trà ngắm trời.”',
    rooms: 'Lầu 2 có sân thượng (vườn rau dời lên, mái che, góc nướng), phòng giặt (máy giặt dời lên) và phòng thờ (bàn thờ dời lên tầng trên cùng). Lầu 1 thêm phòng thay đồ (tủ đồ dời qua). Sân trước 8 chỗ.',
  },
  // Biệt thự sân vườn (Bước 7A): mua lô đất trống bên trái sân (ngoài xóm thấy rào tôn, bảng CHÍNH CHỦ BÁN ĐẤT), sang tên lotDays ngày,
  //   rồi đập nhà phố xây gộp hai lô (rebuild: ở tạm nhà bà Chín). Có gara (mái che đậu ô tô trong vườn): ô tô khỏi gửi bãi đầu xóm.
  biet: {
    lotName: 'Lô đất trống bên cạnh',
    lotNote: 'Lô đất trống sát sân nhà mình, cỏ mọc ngang đầu gối. Chủ đất ở Mỹ, nhờ bà Chín coi giùm, bán lại cho người trong xóm.',
    lotBuy: 'Ký giấy mua lô đất. Bà Chín làm chứng: “Đất này để không mười mấy năm, giờ về tay con là bà mừng.” Sang tên mất {n} ngày.',
    lotWait: 'Đang sang tên lô đất bên cạnh (còn {n} ngày).',
    lotDone: 'Giấy tờ lô đất bên cạnh sang tên xong! Giờ xây gộp hai lô thành biệt thự được rồi.',
    lotNeed: 'Mua lô đất bên cạnh trước (bấm Mua lô đất).',
    lotLoan: 'Mua lô đất bên cạnh hết {gia}. Chủ trọ bỏ ra {tu}, ngân hàng cho vay {vay}.',
    start: 'Thợ tới đập nhà phố, san lấp lô bên cạnh, đổ móng biệt thự. Xây 4 tháng: đồ đạc gửi bà Chín (giữ nguyên), mình ở tạm nhà bà. Không cần xin giấy phép.',
    done: 'Biệt thự xây xong! Cả xóm Hoa Sứ kéo ra đứng coi. Ông Tám chống gậy: “Nhà này mà ở xóm mình hả trời. Bữa nào cho ông vô coi hồ bơi.” Bà Chín rưng rưng: “Cô Ba mà thấy chắc không tin nổi.”',
    rooms: 'Vườn lớn trước nhà: đặt được hồ bơi, sân chơi, tiểu cảnh, cây bonsai… không giới hạn chỗ. Ô tô đậu dưới mái che trong vườn, khỏi gửi bãi. Bếp làm được bếp đảo. Lầu 1 thêm phòng giải trí (game, karaoke, bida, máy chiếu, quầy bar), lầu 2 thêm phòng gym & thư giãn.',
    sign: 'CHÍNH CHỦ BÁN ĐẤT',
    phone: '09xx.xxx.xxx',
  },
  // Biệt thự siêu VIP (Bước 7B): chữ khi xây, xong
  vip: {
    start: 'Thợ tới đào tầng hầm dưới vườn, khoan giếng thang máy, chống thấm sân thượng. Thi công 3 tháng, ồn một chút mà vẫn ở trong nhà được. Không cần xin giấy phép.',
    done: 'Nâng cấp siêu VIP xong! Xe đổ dốc xuống hầm, bấm thang máy kính một cái là lên sân thượng. Ông Tám đứng ngoài cổng lắc đầu: “Đời ông chưa thấy nhà ai trong hẻm có thang máy.” Anh Lộc: “Bữa nào cho em lên sân thượng ngó cái hồ bơi nha anh.”',
    rooms: 'Tầng hầm đậu được 4 ô tô (xe đậu dưới hầm, vườn trước thoáng hẳn), có sàn hầm, hầm rượu, góc rửa xe. Sân thượng làm được hồ bơi vô cực. Lắp được thang máy kính (bấm thang máy trong nhà để chọn tầng). Phòng giải trí làm được rạp mini, gym làm được xông hơi ướt + bồn ngâm đá.',
    lift: 'Thang máy',
    noLift: 'Giếng thang máy để trống. Mua thang máy kính (Nhà thông minh) để đi thẳng lên xuống các tầng.',
    sign: 'ĐANG NÂNG CẤP SIÊU VIP',
  },
  // Tiệc hồ bơi vô cực trên sân thượng (nha-tiec-thuong): có st-boi, mỗi skyEvery tháng, skyChance mỗi tháng (tháng 3–9)
  sky: { months: [3, 4, 5, 6, 7, 8, 9], chance: 0.35, every: 4, big: 8000000, small: 3000000, happyBig: 6, happySmall: 4, xom: 4 },
  // Phòng giải trí (gt, Bước 7A): mỗi món từ cấp 2 thêm vui cho khách tới tiệc ở nhà (tối đa funMax), Streamer / Sinh viên vui gấp đôi.
  //   Karaoke cách âm (gt-karaoke cấp 2+): hết bị hàng xóm than ồn (nha-on-ao).
  fun: { per: 2, max: 6, from: 2, double: ['streamer', 'sinh-vien'] },
  // Hồ bơi (v-boi cấp 2+): hè (tháng 4–6) trời nóng quá, mỗi năm một lần (nha-boi). Sân chơi (v-choi): con nít trong xóm qua chơi, Thân xóm +1 mỗi tháng tới 80.
  pool: { months: [4, 5, 6], chance: 0.5, water: 300000, happy: 4 },
  play: { xom: 1, max: 80 },
  // Tiệc tân gia (nha-tan-gia, xong nhà cấp 2–5): tiệc lớn tốn big + seat cho mỗi chỗ ngồi hơn 4 (theo bàn ăn bep-an: seats[cấp])
  party: { small: 2000000, big: 6000000, seat: 500000, seats: [4, 4, 6, 8, 12], grill: 4 },   // grill: góc nướng sân thượng (st-nuong) thêm chỗ
  // Cô Ba về chơi (nha-coba-ve): có phòng Cô Ba (nhà cấp 2 trở lên), tháng 4 và Tết (tháng 1), ở 3 ngày.
  //   Điểm vui = tổng cấp đồ phòng Cô Ba + nấu ngon (bếp nấu ≥ 3, đồ bếp ≥ 2) + ghế massage ≥ 2 + cấp nhà. Tết lì xì 200k × tổng cấp phòng Cô Ba, tối đa 1,6tr.
  coba: { months: [4, 1], days: 3, lixi: 200000, lixiMax: 1600000, taxi: 300000, carLixi: 500000 },   // carLixi: có ô tô đón thì Tết lì xì thêm
  // Sơn nhà (mt-son cấp 2): chọn màu, đổi màu sau tốn changeCost
  paint: {
    changeCost: 1000000,
    colors: [
      { id: 'kem', name: 'Kem', c: '#efe0bd' }, { id: 'vang', name: 'Vàng chanh', c: '#f2d675' }, { id: 'hong', name: 'Hồng phấn', c: '#f0c4c8' },
      { id: 'xanh', name: 'Xanh ngọc', c: '#a9d8c8' }, { id: 'duong', name: 'Xanh dương', c: '#a9c4e8' }, { id: 'tim', name: 'Tím nhạt', c: '#cdbbe6' },
      { id: 'cam', name: 'Cam đất', c: '#e2a77a' }, { id: 'xam', name: 'Xám hiện đại', c: '#b9bcc4' },
    ],
  },

  slots: [
    // ----- Phòng khách -----
    { id: 'pk-ghe', room: 'pk', name: 'Sofa', w: 3, lv: [
      { name: 'Bộ salon gỗ mọt Cô Ba để lại' },
      { name: 'Sofa băng nỉ', price: 3000000 },
      { name: 'Sofa nỉ góc chữ L', price: 10000000 },
      { name: 'Sofa da thật', price: 30000000 },
      { name: 'Sofa da Ý chỉnh điện', price: 90000000, from: 4 },
    ] },
    { id: 'pk-tv', room: 'pk', name: 'TV', w: 2, lv: [
      { name: 'TV "đít bự" Cô Ba để lại' },
      { name: 'TV 32 inch', price: 3000000 },
      { name: 'TV thông minh 55 inch', price: 10000000, fx: 'Mùa bóng đá mời người thuê qua xem chung (chuyện có ở bước sau).' },
      { name: 'TV 75 inch + loa thanh', price: 35000000, fx: 'Mùa bóng đá mời người thuê qua xem chung, vui hơn nữa (bước sau).' },
    ] },
    { id: 'pk-ban', room: 'pk', name: 'Bàn trà', w: 2, lv: [
      { name: 'Thùng gỗ đóng hàng' },
      { name: 'Bàn kính', price: 800000 },
      { name: 'Bàn gỗ me tây nguyên tấm', price: 8000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
      { name: 'Bàn đá + bộ trà', price: 20000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
      { name: 'Bàn gỗ hương + bộ ấm đất nung quý', price: 60000000, fx: 'Ông Tám mê trà: ông ghé nhà là thân hơn (bước sau).' },
    ] },
    { id: 'pk-tu', room: 'pk', name: 'Tủ trưng bày', w: 2, lv: [
      { name: 'Kệ trống' },
      { name: 'Kệ gỗ', price: 1000000 },
      { name: 'Tủ kính trưng rượu', price: 6000000 },
      { name: 'Tủ đồ cổ', price: 25000000 },
      { name: 'Tủ rượu vang giữ nhiệt + bình gốm cổ', price: 70000000, from: 4 },
    ] },
    { id: 'pk-den', room: 'pk', name: 'Đèn phòng khách', w: 2, lv: [
      { name: 'Bóng tuýp' },
      { name: 'Đèn ốp trần', price: 500000 },
      { name: 'Đèn led âm trần', price: 3000000 },
      { name: 'Đèn chùm pha lê', price: 15000000 },
      { name: 'Đèn chùm pha lê lớn 3 tầng', price: 50000000, from: 4 },
    ] },
    { id: 'pk-san', room: 'pk', name: 'Sàn', w: 3, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men', price: 3000000, from: 1 },
      { name: 'Sàn gỗ công nghiệp', price: 10000000, from: 1 },
      { name: 'Sàn gỗ tự nhiên', price: 30000000, from: 1 },
      { name: 'Đá cẩm thạch nguyên tấm', price: 80000000, from: 4 },
    ] },
    { id: 'pk-cay', room: 'pk', name: 'Cây trong nhà', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Chậu trầu bà', price: 100000 },
      { name: 'Kim tiền + lưỡi hổ', price: 800000 },
      { name: 'Cây phát tài lớn', price: 5000000 },
      { name: 'Bonsai cổ thụ', price: 40000000 },
    ] },
    { id: 'pk-tham', room: 'pk', name: 'Thảm', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thảm nhựa', price: 200000 },
      { name: 'Thảm lông', price: 2000000 },
      { name: 'Thảm len dệt máy', price: 8000000 },
      { name: 'Thảm Ba Tư dệt tay', price: 45000000 },
    ] },
    { id: 'pk-dongho', room: 'pk', name: 'Đồng hồ', w: 1, lv: [
      { name: 'Đồng hồ treo tường hết pin' },
      { name: 'Đồng hồ mới', price: 200000 },
      { name: 'Đồng hồ quả lắc', price: 4000000 },
      { name: 'Đồng hồ cây gỗ', price: 20000000 },
    ] },
    { id: 'pk-loa', room: 'pk', name: 'Âm thanh', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Loa kéo', price: 2000000, fx: 'Hát hò vui, mà mỗi tháng 30% hàng xóm qua phàn nàn ồn.' },
      { name: 'Dàn karaoke gia đình', price: 12000000, fx: 'Tiếng hay hơn, hàng xóm ít than (10% mỗi tháng).' },
      { name: 'Dàn âm thanh cao cấp', price: 45000000, fx: 'Nghe nhạc như đi xem hoà nhạc. Hàng xóm ít than (10% mỗi tháng).' },
    ], noise: [0, 0.3, 0.1, 0.1] },
    { id: 'pk-ca', room: 'pk', name: 'Bể cá', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Bể cá bảy màu', price: 500000 },
      { name: 'Bể thuỷ sinh', price: 4000000 },
      { name: 'Bể cá lớn âm tường', price: 20000000 },
    ] },
    { id: 'pk-massage', room: 'pk', name: 'Ghế massage', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Gối massage', price: 500000 },
      { name: 'Ghế massage', price: 15000000, fx: 'Cô Ba lớn tuổi, về chơi thấy ghế massage là khen hoài.' },
      { name: 'Ghế massage không trọng lực', price: 60000000, fx: 'Cô Ba lớn tuổi, về chơi thấy ghế massage là khen hoài.' },
    ] },
    // món thêm (14/12/2026, người dùng muốn đồ đa dạng hơn): chỉ thấy khi Vào nhà (nhìn từ trên), cảnh nhìn ngang không vẽ
    { id: 'pk-ke-giay', room: 'pk', name: 'Kệ giày', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ giày nhựa', price: 150000, fx: 'Dép giày hết vứt lung tung ngoài cửa.' },
      { name: 'Tủ giày gỗ', price: 1200000 },
      { name: 'Tủ giày cánh lật có gương', price: 5000000, fx: 'Ra khỏi nhà soi gương một cái cho chỉnh tề.' },
      { name: 'Tủ giày thông minh khử mùi', price: 15000000, from: 1 },
    ] },
    { id: 'pk-quat', room: 'pk', name: 'Quạt phòng khách', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Quạt đứng', price: 400000, monthly: 15000 },
      { name: 'Quạt hơi nước', price: 2500000, monthly: 30000, fx: 'Trưa nắng ngồi phòng khách vẫn mát.' },
      { name: 'Quạt không cánh lọc không khí', price: 12000000, monthly: 40000, fx: 'Mát, sạch bụi, chạy êm ru.' },
    ] },
    { id: 'pk-tranh', room: 'pk', name: 'Tranh phòng khách', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Tranh thêu chữ Phúc', price: 300000 },
      { name: 'Tranh phong cảnh in canvas', price: 1500000 },
      { name: 'Tranh sơn dầu phố cổ', price: 8000000 },
      { name: 'Bộ ba tranh sơn mài khảm trai', price: 35000000, fx: 'Khách tới nhà ai cũng đứng ngắm.' },
    ] },
    { id: 'pk-vong', room: 'pk', name: 'Võng, ghế thư giãn', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Võng xếp', price: 350000, fx: 'Trưa nằm võng đong đưa, ngủ một giấc ngon lành.' },
      { name: 'Võng gỗ khung cong', price: 3000000, fx: 'Trưa nằm võng đong đưa, ngủ một giấc ngon lành.' },
      { name: 'Ghế treo trứng mây', price: 12000000, fx: 'Ngồi đọc sách, nhìn ra cửa, ai đi ngang cũng khen.' },
    ] },
    // ----- Phòng ngủ -----
    { id: 'ng-san', room: 'ng', name: 'Sàn', w: 2, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men', price: 2000000, from: 1 },
      { name: 'Sàn gỗ công nghiệp', price: 6000000, from: 1 },
      { name: 'Sàn gỗ tự nhiên', price: 18000000, from: 1 },
      { name: 'Thảm lông cừu trải kín', price: 45000000, from: 3, fx: 'Đi chân trần êm ru, mèo nằm lăn ra ngủ.' },
    ] },
    { id: 'ng-giuong', room: 'ng', name: 'Giường', w: 3, lv: [
      { name: 'Chiếu trải sàn' },
      { name: 'Nệm bông ép', price: 800000 },
      { name: 'Giường gỗ + nệm lò xo', price: 4000000 },
      { name: 'Giường gỗ sồi lớn + nệm cao su', price: 15000000 },
      { name: 'Giường thông minh chỉnh điện, có màn che', price: 45000000, from: 3 },
    ] },
    { id: 'ng-mat', room: 'ng', name: 'Làm mát', w: 2, lv: [
      { name: 'Quạt bàn cũ kêu cót két' },
      { name: 'Quạt đứng', price: 500000, monthly: 20000 },
      { name: 'Máy lạnh 1 ngựa', price: 8000000, monthly: 250000, fx: 'Mùa nóng ngủ ngon, Cô Ba hỏi "nóng hông con" thì khỏi than.' },
      { name: 'Máy lạnh tiết kiệm điện 2 chiều', price: 15000000, monthly: 180000, fx: 'Mát mà tốn điện ít hơn máy lạnh thường.' },
      { name: 'Điều hoà âm trần + lọc không khí', price: 40000000, monthly: 350000, from: 2 },
    ] },
    { id: 'ng-tu', room: 'ng', name: 'Tủ đồ', w: 2, lv: [
      { name: 'Đinh đóng tường treo móc' },
      { name: 'Tủ vải khung sắt', price: 300000 },
      { name: 'Tủ gỗ 3 cánh', price: 5000000 },
      { name: 'Tủ âm tường cửa kính lùa', price: 14000000, from: 1 },
      { name: 'Phòng thay đồ đèn led', price: 50000000, from: 3 },
    ] },
    { id: 'ng-den', room: 'ng', name: 'Đèn', w: 1, lv: [
      { name: 'Bóng tròn treo dây' },
      { name: 'Đèn tuýp', price: 150000 },
      { name: 'Đèn trần + đèn ngủ', price: 1500000 },
      { name: 'Đèn led đổi màu', price: 5000000 },
      { name: 'Đèn chùm pha lê nhỏ', price: 20000000 },
    ] },
    { id: 'ng-tranh', room: 'ng', name: 'Trang trí tường', w: 2, lv: [
      { name: 'Lịch tờ năm ngoái' },
      { name: 'Poster phim', price: 100000 },
      { name: 'Tranh canvas', price: 1000000 },
      { name: 'Tranh sơn mài', price: 8000000 },
      { name: 'Tranh sơn dầu của hoạ sĩ có tiếng', price: 60000000 },
    ] },
    { id: 'ng-dau', room: 'ng', name: 'Tủ đầu giường', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Ghế nhựa kê đầu giường', price: 50000 },
      { name: 'Tủ đầu giường gỗ + đèn ngủ', price: 800000 },
      { name: 'Tủ đầu giường sạc không dây', price: 3500000 },
    ] },
    { id: 'ng-sach', room: 'ng', name: 'Kệ sách', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ sách nhựa', price: 200000 },
      { name: 'Kệ sách gỗ', price: 1500000 },
      { name: 'Tủ sách cửa kính', price: 6000000 },
      { name: 'Tủ sách gỗ óc chó + đèn đọc', price: 20000000, fx: 'Tối nằm đọc sách, quên luôn điện thoại.' },
    ] },
    { id: 'ng-guong', room: 'ng', name: 'Gương soi', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Gương soi toàn thân', price: 300000 },
      { name: 'Gương khung gỗ đứng', price: 1500000 },
      { name: 'Gương đèn led cảm ứng', price: 5000000 },
    ] },
    // ----- Bếp -----
    { id: 'bep-san', room: 'bep', name: 'Sàn', w: 2, lv: [
      { name: 'Gạch bông cũ bể góc' },
      { name: 'Gạch men chống trơn', price: 2000000, from: 1 },
      { name: 'Gạch giả gỗ', price: 5000000, from: 1 },
      { name: 'Gạch bông mới hoa văn', price: 12000000, from: 1 },
      { name: 'Đá granite đen bóng', price: 35000000, from: 3 },
    ] },
    { id: 'bep-nau', room: 'bep', name: 'Bếp nấu', w: 2, lv: [
      { name: 'Bếp cồn' },
      { name: 'Bếp ga mini', price: 300000 },
      { name: 'Bếp ga đôi', price: 2000000 },
      { name: 'Bếp từ đôi', price: 9000000 },
      { name: 'Bếp từ 4 vùng âm + máy hút mùi kính', price: 35000000, from: 2 },
    ] },
    { id: 'bep-do', room: 'bep', name: 'Đồ bếp nhỏ', w: 2, lv: [
      { name: 'Nồi nhôm móp' },
      { name: 'Nồi cơm điện + ấm siêu tốc', price: 600000 },
      { name: 'Lò vi sóng + nồi chiên không dầu', price: 4000000 },
      { name: 'Máy rửa chén + máy nấu tự động', price: 18000000 },
      { name: 'Bộ nồi Đức + máy pha cà phê', price: 40000000 },
    ] },
    { id: 'bep-lanh', room: 'bep', name: 'Tủ lạnh', w: 2, lv: [
      { name: 'Thùng xốp đựng đá' },
      { name: 'Tủ lạnh mini 90 lít', price: 2500000, monthly: 60000 },
      { name: 'Tủ lạnh 2 cửa', price: 8000000, monthly: 80000 },
      { name: 'Tủ lạnh lớn 2 cánh dọc', price: 22000000, monthly: 120000, from: 1 },
      { name: 'Tủ lạnh 4 cửa có màn hình', price: 55000000, monthly: 150000, from: 2 },
    ] },
    { id: 'bep-tu', room: 'bep', name: 'Tủ bếp', w: 3, lv: [
      { name: 'Kệ sắt V lỗ' },
      { name: 'Tủ bếp nhựa', price: 2000000, from: 1 },
      { name: 'Tủ bếp gỗ công nghiệp', price: 12000000, from: 1 },
      { name: 'Tủ gỗ sồi mặt đá', price: 35000000, from: 1 },
      { name: 'Bếp đảo đá cẩm thạch', price: 90000000, from: 4 },
    ] },
    { id: 'bep-an', room: 'bep', name: 'Bàn ăn', w: 2, lv: [
      { name: 'Bàn nhựa đỏ ghế đẩu', fx: 'Tiệc ở nhà mời được 4 người (tiệc có ở bước sau).' },
      { name: 'Bàn gỗ xếp 4 ghế', price: 1500000, fx: 'Tiệc ở nhà mời được 4 người (bước sau).' },
      { name: 'Bàn gỗ 6 ghế', price: 7000000, fx: 'Tiệc ở nhà mời được 6 người (bước sau).' },
      { name: 'Bàn mặt đá 6 ghế bọc da', price: 20000000, fx: 'Tiệc ở nhà mời được 8 người (bước sau).' },
      { name: 'Bàn 10 ghế + đèn chùm', price: 60000000, from: 4, fx: 'Tiệc ở nhà ngồi được 12 người.' },
    ] },
    { id: 'bep-nuoc', room: 'bep', name: 'Nước uống', w: 1, lv: [
      { name: 'Bình 20 lít úp ngược' },
      { name: 'Bình lọc gốm', price: 500000 },
      { name: 'Máy lọc nước', price: 5000000 },
      { name: 'Máy lọc nóng lạnh ion kiềm', price: 15000000 },
    ] },
    { id: 'bep-ke', room: 'bep', name: 'Kệ treo bếp', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thanh inox treo vá, sạn', price: 300000 },
      { name: 'Kệ gỗ treo + hũ gia vị', price: 1200000 },
      { name: 'Tủ treo kính có đèn', price: 5000000, from: 1 },
    ] },
    { id: 'bep-lo', room: 'bep', name: 'Lò nướng, máy pha', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Lò nướng mini', price: 900000 },
      { name: 'Lò nướng + máy xay sinh tố', price: 4000000 },
      { name: 'Máy pha cà phê espresso', price: 15000000, fx: 'Sáng nào cũng có ly cà phê như ngoài tiệm.' },
      { name: 'Tủ lò hấp nướng âm tường', price: 40000000, from: 1 },
    ] },
    { id: 'bep-rac', room: 'bep', name: 'Thùng rác', w: 1, lv: [
      { name: 'Thùng sơn cũ làm thùng rác' },
      { name: 'Thùng rác đạp chân', price: 150000 },
      { name: 'Thùng rác phân loại hai ngăn', price: 700000, fx: 'Ve chai để riêng, cuối tháng bán lấy tiền uống trà.' },
      { name: 'Thùng rác cảm ứng tự đóng', price: 2000000 },
    ] },
    // ----- Phòng tắm -----
    { id: 'wc-san', room: 'wc', name: 'Sàn', w: 1, lv: [
      { name: 'Xi măng loang' },
      { name: 'Gạch mosaic', price: 1500000, from: 1 },
      { name: 'Gạch nhám chống trơn', price: 4000000, from: 1 },
      { name: 'Đá cuội tự nhiên', price: 12000000, from: 1 },
      { name: 'Đá cẩm thạch sưởi sàn', price: 35000000, monthly: 100000, from: 3, fx: 'Sáng mùa lạnh bước vô phòng tắm ấm chân.' },
    ] },
    { id: 'wc-tam', room: 'wc', name: 'Chỗ tắm', w: 2, lv: [
      { name: 'Thau + gáo múc' },
      { name: 'Vòi sen + bình nóng lạnh', price: 2500000, monthly: 80000, from: 1 },
      { name: 'Sen cây nóng lạnh', price: 6000000, monthly: 80000, from: 1 },
      { name: 'Bồn tắm nằm', price: 20000000, monthly: 150000, from: 2 },
      { name: 'Bồn tắm sục massage', price: 60000000, monthly: 250000, from: 4 },
    ] },
    { id: 'wc-bon', room: 'wc', name: 'Bồn cầu', w: 1, lv: [
      { name: 'Xí xổm' },
      { name: 'Bồn cầu thường', price: 1500000, from: 1 },
      { name: 'Bồn cầu liền khối', price: 5000000, from: 1 },
      { name: 'Bồn cầu thông minh tự rửa', price: 18000000, from: 1 },
      { name: 'Bồn cầu tự mở nắp, nắp sưởi ấm', price: 35000000, from: 1, fx: 'Cô Ba về chơi chắc giật mình (bước sau).' },
    ] },
    { id: 'wc-lav', room: 'wc', name: 'Lavabo gương', w: 1, lv: [
      { name: 'Lavabo nứt' },
      { name: 'Lavabo mới', price: 800000, from: 1 },
      { name: 'Tủ lavabo', price: 4000000, from: 1 },
      { name: 'Gương led cảm ứng', price: 10000000, from: 1 },
      { name: 'Lavabo đá đôi', price: 25000000, from: 4 },
    ] },
    { id: 'wc-giat', room: 'wc', name: 'Máy giặt', w: 1, lv: [
      { name: 'Giặt tay' },
      { name: 'Máy giặt cửa trên', price: 4000000, monthly: 60000 },
      { name: 'Máy giặt cửa ngang', price: 10000000, monthly: 50000 },
      { name: 'Máy giặt + máy sấy', price: 25000000, monthly: 120000, from: 3 },
    ] },
    { id: 'wc-ke', room: 'wc', name: 'Kệ phòng tắm', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ nhựa dán tường', price: 80000 },
      { name: 'Kệ inox góc hai tầng', price: 500000 },
      { name: 'Tủ gương âm tường có đèn', price: 4000000, from: 1 },
    ] },
    { id: 'wc-tham', room: 'wc', name: 'Thảm chùi chân', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Thảm vải', price: 50000 },
      { name: 'Thảm silicon chống trơn', price: 300000 },
      { name: 'Thảm gỗ tre', price: 1200000 },
    ] },
    // ----- Góc làm việc -----
    { id: 'lv-may', room: 'lv', name: 'Máy tính', w: 2, lv: [
      { name: 'Laptop cũ thời đi làm văn phòng' },
      { name: 'Laptop mới', price: 12000000, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 10%.' },
      { name: 'Máy bàn + 2 màn hình', price: 25000000, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 20%.' },
      { name: 'Dàn 3 màn hình + máy in', price: 45000000, from: 2, fx: 'Đăng tin cho thuê online: phòng trống có người xem nhiều hơn 30%.' },
    ], view: [1, 1.1, 1.2, 1.3] },
    { id: 'lv-ban', room: 'lv', name: 'Bàn làm việc', w: 2, lv: [
      { name: 'Bàn gấp chân sắt' },
      { name: 'Bàn gỗ', price: 1500000 },
      { name: 'Bàn nâng hạ điện', price: 8000000 },
      { name: 'Bàn giám đốc gỗ nguyên khối', price: 35000000, from: 2 },
    ] },
    // Bước 5: món phòng làm việc riêng (nhà phố). Két sắt mua được từ nhà cũ (để ở phòng ngủ).
    { id: 'lv-ghe', room: 'lv', name: 'Ghế làm việc', w: 1, lv: [
      { name: 'Ghế theo bàn' },
      { name: 'Ghế xoay văn phòng', price: 1000000, from: 2 },
      { name: 'Ghế công thái học', price: 6000000, from: 2, fx: 'Ngồi máy tính cả ngày không mỏi lưng.' },
      { name: 'Ghế da giám đốc', price: 25000000, from: 2 },
    ] },
    { id: 'lv-sach', room: 'lv', name: 'Tủ sách', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ gỗ', price: 800000, from: 2 },
      { name: 'Tủ sách kính', price: 5000000, from: 2 },
      { name: 'Thư viện cả bức tường', price: 30000000, from: 4 },
    ] },
    { id: 'lv-ket', room: 'lv', name: 'Két sắt', w: 1, lv: [
      { name: 'Hộp thiếc bánh quy' },
      { name: 'Két nhỏ', price: 2000000, fx: 'Có trộm thì giữ được nửa tiền.' },
      { name: 'Két chống cháy', price: 8000000, fx: 'Có trộm thì giữ được hết tiền.' },
      { name: 'Két vân tay âm tường', price: 20000000, from: 2, fx: 'Có trộm thì giữ được hết tiền.' },
    ] },
    // ----- Thờ cúng -----
    { id: 'tho-ongba', room: 'tho', name: 'Bàn thờ ông bà', w: 2, lv: [
      { name: 'Bàn thờ cũ của Cô Ba' },
      { name: 'Bàn thờ gỗ', price: 2000000, fx: 'Tết cúng ông bà đàng hoàng.' },
      { name: 'Tủ thờ chạm trổ', price: 10000000, fx: 'Tết cúng ông bà, Cô Ba gọi về vui lắm.' },
      { name: 'Phòng thờ gỗ gõ đỏ', price: 40000000, from: 2, fx: 'Tết cúng ông bà, Cô Ba gọi về vui lắm.' },
    ] },
    { id: 'tho-thantai', room: 'tho', name: 'Thần Tài – Ông Địa', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Trang thờ gỗ', price: 500000, fx: 'Ngày vía Thần Tài (mùng 10 tháng Giêng): tiệm tạp hoá thêm 20% khách.' },
      { name: 'Trang thờ đá có đèn', price: 3000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 35% khách.' },
      { name: 'Tượng mạ vàng', price: 15000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 50% khách.' },
      { name: 'Tượng mạ vàng lớn, khung chạm rồng', price: 50000000, fx: 'Ngày vía Thần Tài: tiệm tạp hoá thêm 60% khách.' },
    ], thanTai: [0, 0.2, 0.35, 0.5, 0.6] },
    { id: 'tho-hoanh', room: 'tho', name: 'Hoành phi câu đối', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Câu đối giấy đỏ', price: 200000 },
      { name: 'Hoành phi câu đối gỗ', price: 6000000, from: 2 },
      { name: 'Hoành phi sơn son thếp vàng', price: 25000000, from: 2 },
    ] },
    { id: 'tho-don', room: 'tho', name: 'Bình hoa, đôn', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Bình hoa cúc', price: 150000 },
      { name: 'Đôn gỗ + chậu quất', price: 2000000 },
      { name: 'Đôn gỗ cẩm + lọ lộc bình', price: 15000000, from: 2 },
    ] },
    // ----- Phòng Cô Ba (Bước 5, nhà phố): có phòng thì Cô Ba về chơi tháng 4 và Tết (nha-coba-ve). pcb: true = tính vào điểm phòng Cô Ba -----
    { id: 'pcb-giuong', room: 'pcb', name: 'Giường Cô Ba', w: 2, pcb: true, lv: [
      { name: 'Nệm cuộn' },
      { name: 'Giường gỗ', price: 4000000, from: 2 },
      { name: 'Giường gỗ + nệm cao su', price: 12000000, from: 2 },
      { name: 'Giường gỗ cổ + màn the', price: 30000000, from: 2 },
    ] },
    { id: 'pcb-mat', room: 'pcb', name: 'Làm mát phòng Cô Ba', w: 1, pcb: true, lv: [
      { name: 'Quạt trần' },
      { name: 'Máy lạnh', price: 8000000, from: 2, fx: 'Chỉ bật khi Cô Ba về, không tốn điện hằng tháng.' },
      { name: 'Máy lạnh tiết kiệm điện', price: 15000000, from: 2, fx: 'Chạy êm, Cô Ba ngủ ngon.' },
    ] },
    { id: 'pcb-trang', room: 'pcb', name: 'Trang trí phòng Cô Ba', w: 1, pcb: true, lv: [
      { name: 'Chưa có' },
      { name: 'Ảnh Cô Ba hồi trẻ đóng khung', price: 300000, from: 2, fx: 'Cô Ba thấy chắc khóc.' },
      { name: 'Chậu lan', price: 3000000, from: 2 },
      { name: 'Bình gốm + tranh thêu', price: 15000000, from: 2 },
    ] },
    { id: 'pcb-tu', room: 'pcb', name: 'Tủ áo Cô Ba', w: 1, pcb: true, lv: [
      { name: 'Chưa có' },
      { name: 'Tủ vải', price: 400000, from: 2 },
      { name: 'Tủ gỗ hai cánh', price: 4000000, from: 2 },
      { name: 'Tủ gỗ cổ chạm hoa', price: 15000000, from: 2 },
    ] },
    // ----- Ban công (Bước 5, lầu 1 nhà phố) -----
    { id: 'st-phoi', room: 'st', name: 'Phơi đồ', w: 1, lv: [
      { name: 'Dây phơi' },
      { name: 'Giàn phơi inox', price: 600000, from: 2 },
      { name: 'Giàn phơi điện, tự kéo vô khi mưa', price: 4000000, from: 2, fx: 'Trời mưa đồ phơi tự kéo vô, khỏi chạy.' },
    ] },
    { id: 'st-ngoi', room: 'st', name: 'Chỗ ngồi ban công', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Bàn ghế nhựa cà phê', price: 600000, from: 2, fx: 'Tối chủ trọ ra ban công ngồi hóng gió.' },
      { name: 'Bộ bàn ghế mây', price: 5000000, from: 2, fx: 'Tối chủ trọ ra ban công ngồi hóng gió.' },
      { name: 'Sofa ngoài trời + dù', price: 20000000, from: 2, fx: 'Tối chủ trọ ra ban công ngồi hóng gió.' },
    ] },
    { id: 'st-cay', room: 'st', name: 'Cây ban công', w: 1, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Chậu hoa giấy rủ ban công', price: 300000, from: 2 },
      { name: 'Bồn cây + dây leo', price: 2000000, from: 2 },
      { name: 'Vườn đứng tưới tự động', price: 10000000, from: 2 },
    ] },
    // ----- Sân thượng (Bước 5B, nhà 3 tầng) -----
    { id: 'st-mai', room: 'st', name: 'Mái che sân thượng', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Bạt che', price: 1500000, from: 3, fx: 'Trưa nắng vẫn ra sân thượng được.' },
      { name: 'Giàn gỗ có dây leo', price: 10000000, from: 3, fx: 'Chiều mát rượi, ông Tám hay qua ngồi.' },
      { name: 'Mái kính lùa tự động', price: 40000000, from: 3, fx: 'Mưa tự đóng, nắng tự mở.' },
    ] },
    { id: 'st-nuong', room: 'st', name: 'Góc nướng', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Lò nướng than', price: 800000, from: 3, fx: 'Tiệc ở nhà thêm 4 chỗ (lên sân thượng nướng).' },
      { name: 'Bếp nướng gas', price: 6000000, from: 3, fx: 'Tiệc ở nhà thêm 4 chỗ (lên sân thượng nướng).' },
      { name: 'Quầy bar nướng ngoài trời', price: 25000000, from: 3, fx: 'Tiệc ở nhà thêm 4 chỗ. Tối thứ bảy chủ trọ lên sân thượng nướng.' },
    ] },
    { id: 'st-boi', room: 'st', name: 'Hồ bơi vô cực', w: 3, lv: [
      { name: 'Chưa có' },
      { name: 'Hồ bơi vô cực trên sân thượng', price: 300000000, monthly: 1500000, from: 5, fx: 'Món đắt nhất nhà. Mùa nắng có tiệc hồ bơi trên sân thượng; tiktoker hay xin quay nhà hơn.' },
    ] },
    // ----- Phòng thay đồ (lầu 1, nhà 3 tầng): tủ đồ (ng-tu) dời qua -----
    { id: 'td-guong', room: 'td', name: 'Bàn trang điểm', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Gương đứng + ghế đẩu', price: 800000, from: 3 },
      { name: 'Bàn trang điểm gương đèn', price: 6000000, from: 3 },
      { name: 'Bàn trang điểm gỗ, gương cảm ứng', price: 18000000, from: 3 },
    ] },
    { id: 'td-dao', room: 'td', name: 'Kệ phụ kiện', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ treo túi, nón', price: 1500000, from: 3 },
      { name: 'Tủ kính đồng hồ, túi', price: 12000000, from: 3 },
      { name: 'Đảo phụ kiện kính có đèn', price: 35000000, from: 3 },
    ] },
    // ----- Phòng giặt (lầu 2, nhà 3 tầng): máy giặt (wc-giat) dời lên -----
    { id: 'giat-ke', room: 'giat', name: 'Kệ đồ giặt', w: 1, lv: [
      { name: 'Rổ nhựa' },
      { name: 'Kệ inox 3 tầng', price: 500000, from: 3 },
      { name: 'Tủ âm có bàn gấp đồ', price: 7000000, from: 3 },
    ] },
    { id: 'giat-ui', room: 'giat', name: 'Ủi đồ', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Bàn ủi + cầu là', price: 400000, from: 3 },
      { name: 'Bàn ủi hơi nước đứng', price: 3000000, from: 3 },
      { name: 'Tủ hấp quần áo', price: 20000000, monthly: 50000, from: 3, fx: 'Đồ treo vô tự thẳng thơm, khỏi ủi.' },
    ] },
    // ----- Nhà thông minh (Bước 5): điện mặt trời giảm tiền điện đồ trong nhà (solar) -----
    // ----- Phòng giải trí (Bước 7A, biệt thự lầu 1). fun: món từ cấp 2 thêm vui cho khách tiệc (data fun) · quiet: hết bị than ồn -----
    { id: 'gt-game', room: 'gt', name: 'Chơi game', w: 2, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Máy chơi game cầm tay', price: 8000000, from: 4 },
      { name: 'Máy chơi game + TV riêng', price: 20000000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4).' },
      { name: 'Dàn máy tính chơi game', price: 45000000, monthly: 200000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4).' },
      { name: 'Ghế lái giả lập đua xe', price: 90000000, monthly: 250000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4). Ai ngồi thử cũng la hét.' },
    ] },
    { id: 'gt-karaoke', room: 'gt', name: 'Karaoke', w: 3, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Micro không dây', price: 3000000, from: 4, fx: 'Hát với loa phòng khách. Hát khuya là hàng xóm than như loa kéo.' },
      { name: 'Phòng cách âm', price: 60000000, from: 4, fx: 'Hát tới sáng không ai nghe: hết bị hàng xóm than ồn. Tiệc ở nhà: khách +2 vui.' },
      { name: 'Phòng cách âm + đèn sân khấu', price: 120000000, monthly: 200000, from: 4, fx: 'Hết bị than ồn. Tiệc ở nhà: khách +2 vui, đèn quay như phòng trà.' },
    ] },
    { id: 'gt-bida', room: 'gt', name: 'Bida', w: 2, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Bàn bida mini', price: 5000000, from: 4 },
      { name: 'Bàn bida lỗ', price: 30000000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4).' },
      { name: 'Bàn bida thi đấu', price: 90000000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui. Anh Lộc qua đánh tới khuya.' },
    ] },
    { id: 'gt-chieu', room: 'gt', name: 'Máy chiếu, rạp phim', w: 3, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Máy chiếu + màn kéo', price: 15000000, from: 4 },
      { name: 'Máy chiếu laser + màn 120 inch', price: 60000000, monthly: 150000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4).' },
      { name: 'Rạp mini 8 ghế da, âm thanh vòm', price: 150000000, monthly: 300000, from: 5, fx: 'Tiệc ở nhà: khách +2 vui. Xem chung kết như ngoài rạp.' },
    ] },
    { id: 'gt-bar', room: 'gt', name: 'Quầy bar', w: 2, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ rượu', price: 5000000, from: 4 },
      { name: 'Quầy bar gỗ', price: 30000000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui (Streamer, Sinh viên +4).' },
      { name: 'Quầy bar đá + tủ lạnh rượu', price: 80000000, monthly: 200000, from: 4, fx: 'Tiệc ở nhà: khách +2 vui. Người Hay nhậu mê luôn.' },
    ] },
    // ----- Gym và thư giãn (Bước 7A, biệt thự lầu 2): chỉ có Sang + sáng chủ trọ tập thể dục -----
    { id: 'gym-chay', room: 'gym', name: 'Máy chạy bộ', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Xe đạp tập', price: 3000000, from: 4, fx: 'Sáng sớm chủ trọ đạp vài vòng.' },
      { name: 'Máy chạy bộ', price: 12000000, monthly: 50000, from: 4, fx: 'Sáng sớm chủ trọ chạy bộ.' },
      { name: 'Máy chạy bộ màn hình lớn', price: 40000000, monthly: 80000, from: 4, fx: 'Vừa chạy vừa coi phim, chạy hoài không chán.' },
    ] },
    { id: 'gym-ta', room: 'gym', name: 'Tạ', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Tạ tay', price: 500000, from: 4 },
      { name: 'Giàn tạ đa năng', price: 15000000, from: 4 },
      { name: 'Phòng gym riêng có gương', price: 50000000, from: 4, fx: 'Tập xong đứng trước gương ngắm cơ bắp.' },
    ] },
    { id: 'gym-xong', room: 'gym', name: 'Xông hơi', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Phòng xông hơi khô', price: 40000000, monthly: 300000, from: 4, fx: 'Tối xông hơi cho đã mệt.' },
      { name: 'Xông hơi khô + ướt + bồn ngâm đá', price: 100000000, monthly: 500000, from: 5, fx: 'Như spa năm sao, Cô Ba về là mê.' },
    ] },
    { id: 'tm-nha', room: 'tm', name: 'Điều khiển nhà', w: 2, lv: [
      { name: 'Chưa có' },
      { name: 'Loa trợ lý giọng nói', price: 1500000, from: 2, fx: '“Ê loa, mở nhạc!” Chỉ cho vui.' },
      { name: 'Công tắc, đèn bật tắt bằng điện thoại', price: 10000000, from: 2 },
      { name: 'Cả nhà tự động theo giờ', price: 30000000, from: 2, fx: 'Sáng tự kéo rèm, tối tự bật đèn.' },
      { name: 'Cả nhà + rèm + cổng + camera một ứng dụng', price: 80000000, from: 2, fx: 'Đêm cổng tự đóng, khoá kỹ: có trộm dễ bắt hơn (+10%).' },
    ] },
    { id: 'tm-dien', room: 'tm', name: 'Điện mặt trời', w: 2, solar: [0, 0.4, 0.8], lv: [
      { name: 'Chưa có' },
      { name: 'Pin mặt trời mái nhà', price: 40000000, from: 2, fx: 'Tiền điện đồ trong nhà mỗi tháng giảm 40%.' },
      { name: 'Pin + bình trữ điện', price: 90000000, from: 2, fx: 'Tiền điện đồ trong nhà mỗi tháng giảm 80%. Cúp điện nhà mình vẫn có điện.' },
    ] },
    { id: 'tm-lift', room: 'tm', name: 'Thang máy', w: 3, lv: [
      { name: 'Giếng thang để trống' },
      { name: 'Thang máy kính gia đình', price: 400000000, monthly: 300000, from: 5, fx: 'Bấm thang máy trong nhà để đi thẳng tầng nào cũng được. Cô Ba về chơi khỏi leo cầu thang, vui hơn.' },
    ] },
    // ----- Tầng hầm (Bước 7B, biệt thự siêu VIP): đậu 4 ô tô -----
    { id: 'ham-san', room: 'ham', name: 'Sàn hầm', w: 1, lv: [
      { name: 'Bê tông trơn' },
      { name: 'Sơn epoxy xanh', price: 15000000, from: 5, fx: 'Sàn bóng, xe chạy không kêu két két.' },
      { name: 'Đá mài + đèn LED âm sàn', price: 50000000, from: 5, fx: 'Hầm sáng như sảnh khách sạn.' },
    ] },
    { id: 'ham-ruou', room: 'ham', name: 'Hầm rượu', w: 2, fun: true, lv: [
      { name: 'Chưa có' },
      { name: 'Kệ rượu gỗ', price: 20000000, from: 5 },
      { name: 'Tủ rượu kính giữ nhiệt', price: 80000000, monthly: 200000, from: 5, fx: 'Tiệc ở nhà sang hẳn: khách +2 vui.' },
    ] },
    { id: 'ham-rua', room: 'ham', name: 'Góc rửa xe', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Vòi xịt + xô', price: 2000000, from: 5, fx: 'Chủ nhật tự rửa xe.' },
      { name: 'Máy rửa xe áp lực + kệ đồ', price: 12000000, from: 5, fx: 'Xe lúc nào cũng bóng loáng.' },
    ] },
    // ----- Mặt tiền -----
    { id: 'mt-an', room: 'mt', name: 'An ninh', w: 2, lv: [
      { name: 'Ổ khoá thường' },
      { name: 'Khoá chống cắt', price: 500000, fx: 'Có trộm thì 30% bắt được.' },
      { name: 'Camera 2 mắt', price: 3000000, fx: 'Có trộm thì 60% bắt được.' },
      { name: 'Camera 8 mắt + chuông cửa có hình', price: 12000000, fx: 'Có trộm thì 90% bắt được.' },
      { name: 'Hệ thống báo động', price: 20000000, fx: 'Có trộm thì bắt được hết.' },
    ] },
    { id: 'mt-cong', room: 'mt', name: 'Cổng', w: 2, lv: [
      { name: 'Cổng sắt rỉ' },
      { name: 'Cổng sắt sơn mới', price: 2000000, from: 1 },
      { name: 'Cổng xếp inox', price: 6000000, from: 1 },
      { name: 'Cổng nhôm đúc hoa văn', price: 25000000, from: 1 },
      { name: 'Cổng tự động điều khiển từ xa', price: 60000000, from: 4 },
    ] },
    { id: 'mt-son', room: 'mt', name: 'Sơn nhà', w: 2, lv: [
      { name: 'Tường mốc' },
      { name: 'Sơn nước', price: 3000000, from: 1 },
      { name: 'Sơn chống thấm, chọn màu', price: 8000000, from: 1, fx: 'Chọn màu nhà (8 màu). Đổi màu sau tốn 1tr.' },
      { name: 'Ốp đá mặt tiền', price: 40000000, from: 1, fx: 'Giữ màu sơn đã chọn, chân tường ốp đá.' },
    ] },
    { id: 'mt-cua', room: 'mt', name: 'Cửa chính', w: 2, lv: [
      { name: 'Cửa sắt kéo' },
      { name: 'Cửa nhôm kính', price: 5000000, from: 1 },
      { name: 'Cửa gỗ lim', price: 20000000, from: 1 },
      { name: 'Cửa khoá vân tay', price: 35000000, from: 1 },
    ] },
    { id: 'mt-so', room: 'mt', name: 'Bảng số nhà', w: 1, lv: [
      { name: 'Số viết sơn' },
      { name: 'Bảng mica', price: 100000 },
      { name: 'Đèn cổng + bảng số', price: 1000000 },
      { name: 'Bảng số đồng khắc + đèn trụ', price: 8000000 },
    ] },
    { id: 'mt-hien', room: 'mt', name: 'Mái hiên', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Mái tôn', price: 2000000, from: 1 },
      { name: 'Bạt xếp tự động', price: 8000000, from: 1 },
      { name: 'Mái kính cường lực', price: 20000000, from: 1 },
    ] },
    { id: 'mt-nen', room: 'mt', name: 'Nâng nền', w: 1, lv: [
      { name: 'Nền thấp', fx: 'Ngập lịch sử là nước vô nhà: mất 2–5tr dọn dẹp.' },
      { name: 'Nâng nền 30 phân', price: 15000000, from: 1, fx: 'Ngập lịch sử nước không vô nhà.' },
    ] },
    // ----- Cây cối -----
    { id: 'v-chau', room: 'v', name: 'Chậu cửa sổ', w: 1, lv: [
      { name: 'Lon sữa bò trồng hành' },
      { name: 'Rau thơm (húng, quế)', price: 100000 },
      { name: 'Sen đá, xương rồng', price: 500000 },
      { name: 'Lan hồ điệp', price: 3000000 },
    ] },
    // ----- Sân vườn (Bước 4): sân trước nhà, nhìn từ trên xuống ở cảnh trong nhà (data/inside.js phòng 'san') -----
    //   spot: chiếm một chỗ trong sân (yard.spots theo cấp nhà) · care: tốn tiền chăm vườn mỗi tháng (yard.care)
    //   veg / egg: mỗi ngày bao nhiêu bó rau / trứng gà ta cho tiệm tạp hoá (theo cấp) · months: chỉ mua được tháng đó (thuê mai Tết)
    { id: 'v-rau', room: 'v', name: 'Vườn rau', w: 2, spot: true, roof: 3, care: true, veg: [0, 3, 6, 12], lv: [
      { name: 'Chưa có' },
      { name: 'Thùng xốp rau muống, cải', price: 300000, fx: 'Mỗi sáng 3 bó rau nhà trồng lên kệ tiệm tạp hoá, không tốn tiền nhập.' },
      { name: 'Luống rau tưới nhỏ giọt', price: 3000000, fx: 'Mỗi sáng 6 bó rau cho tiệm.' },
      { name: 'Nhà kính trồng rau thuỷ canh', price: 15000000, from: 3, fx: 'Mỗi sáng 12 bó rau cho tiệm (trên sân thượng).' },
    ] },
    { id: 'v-cay', room: 'v', name: 'Cây lớn', w: 3, spot: true, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Cây chuối', price: 200000, fx: 'Lá to che mát góc sân.' },
      { name: 'Cây xoài', price: 2000000, fx: 'Tháng 4 xoài chín: biếu, bán hay để ăn. Cổng thấp thì con nít hay leo hái trộm.' },
      { name: 'Xoài + mít + vú sữa', price: 8000000, from: 2, fx: 'Xoài tháng 4, mít tháng 6, vú sữa dịp Tết.' },
      { name: 'Cây sanh cổ thụ dáng bonsai', price: 80000000, from: 4, fx: 'Không ra trái, mà ai đi ngang cũng dừng lại ngắm.' },
    ] },
    { id: 'v-hoa', room: 'v', name: 'Bồn hoa', w: 2, spot: true, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Hoa mười giờ', price: 200000, fx: 'Nở mỗi sáng, trưa là khép.' },
      { name: 'Hoa giấy leo giàn', price: 1500000 },
      { name: 'Hồng leo + cúc', price: 6000000 },
      { name: 'Vườn hoa kiểu Anh', price: 30000000, from: 4 },
    ] },
    { id: 'v-mai', room: 'v', name: 'Mai vàng', w: 2, spot: true, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Thuê chậu mai Tết', price: 1000000, months: [12, 1], rent: true, fx: 'Chỉ thuê tháng Chạp và tháng Giêng. Luôn nở đúng Tết. Qua Tết trả chậu.' },
      { name: 'Chậu mai vàng của mình', price: 8000000, fx: 'Rằm tháng Chạp nhớ lặt lá thì Tết nở đẹp: cả xóm qua chụp hình.' },
      { name: 'Gốc mai cổ thụ', price: 50000000, from: 2, fx: 'Lặt lá đúng ngày thì Tết nở vàng cả sân.' },
    ] },
    { id: 'v-ho', room: 'v', name: 'Hồ cá', w: 3, spot: true, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Lu nước nuôi cá bảy màu', price: 300000 },
      { name: 'Hồ xi măng cá vàng', price: 5000000 },
      { name: 'Hồ koi có lọc tuần hoàn', price: 25000000, from: 2, fx: 'Thả cá koi được (mục Thú cưng).' },
      { name: 'Hồ koi lớn + thác nước', price: 120000000, from: 4 },
    ] },
    { id: 'v-ngoi', room: 'v', name: 'Chỗ ngồi', w: 2, spot: true, lv: [
      { name: 'Chưa có' },
      { name: 'Ghế đá', price: 800000, fx: 'Chiều chủ trọ ra ngồi hóng mát.' },
      { name: 'Xích đu sắt', price: 3000000 },
      { name: 'Chòi gỗ', price: 12000000, from: 2 },
      { name: 'Nhà kính uống trà', price: 50000000, from: 4 },
    ] },
    { id: 'v-ga', room: 'v', name: 'Chuồng gà', w: 1, spot: true, egg: [0, 2, 7], lv: [
      { name: 'Chưa có' },
      { name: 'Chuồng tre 3 gà mái', price: 500000, monthly: 60000, fx: 'Mỗi sáng 2 trứng gà ta lên kệ tiệm tạp hoá.' },
      { name: 'Chuồng lưới 10 gà mái', price: 3000000, monthly: 150000, fx: 'Mỗi sáng 7 trứng gà ta cho tiệm.' },
    ] },
    { id: 'v-den', room: 'v', name: 'Đèn sân', w: 1, lv: [
      { name: 'Chưa có' },
      { name: 'Đèn dây', price: 200000, from: 2 },
      { name: 'Đèn năng lượng mặt trời', price: 1500000, from: 2 },
      { name: 'Đèn trụ + đèn hắt lên cây', price: 8000000, from: 2 },
    ] },
    { id: 'v-loi', room: 'v', name: 'Nền sân', w: 2, lv: [
      { name: 'Sân đất' },
      { name: 'Lát gạch', price: 2000000, from: 2 },
      { name: 'Cỏ nhung + đá bước', price: 6000000, from: 2 },
      { name: 'Cỏ Nhật + sỏi trắng + đá tảng', price: 20000000, from: 4 },
    ] },
    // ----- Vườn lớn biệt thự (Bước 7A, từ nhà 4) -----
    { id: 'v-tieu', room: 'v', name: 'Tiểu cảnh', w: 2, spot: true, care: true, lv: [
      { name: 'Chưa có' },
      { name: 'Hòn non bộ nhỏ', price: 2000000, from: 4 },
      { name: 'Tiểu cảnh kiểu Nhật', price: 10000000, from: 4, fx: 'Đèn đá, sỏi cào, cây tùng. Ngồi nhìn là thấy nhẹ đầu.' },
      { name: 'Thác nước đá', price: 40000000, monthly: 100000, from: 4, fx: 'Nước chảy róc rách cả ngày.' },
    ] },
    { id: 'v-choi', room: 'v', name: 'Sân chơi', w: 2, spot: true, play: true, lv: [
      { name: 'Chưa có' },
      { name: 'Xích đu + cầu tuột', price: 5000000, from: 4, fx: 'Con nít trong xóm qua chơi: Thân xóm +1 mỗi tháng (tới 80).' },
      { name: 'Sân chơi có nhà banh', price: 20000000, from: 4, fx: 'Con nít cả xóm qua chơi: Thân xóm +1 mỗi tháng (tới 80).' },
    ] },
    { id: 'v-boi', room: 'v', name: 'Hồ bơi', w: 3, spot: true, pool: true, lv: [
      { name: 'Chưa có' },
      { name: 'Hồ phao bơm hơi', price: 1000000, from: 4, fx: 'Hè nóng ngâm mình cho đỡ. Xì hơi là xẹp.' },
      { name: 'Hồ bơi đúc sẵn', price: 150000000, monthly: 800000, from: 4, fx: 'Hè (tháng 4–6) trời nóng: mời người thuê qua bơi (+4 vui mỗi người).' },
      { name: 'Hồ bơi ốp đá có đèn', price: 300000000, monthly: 1200000, from: 4, fx: 'Hè mời người thuê qua bơi. Tối đèn hồ xanh lung linh.' },
    ] },
  ],

  // Hạng nhà theo điểm Sang. Mốc chỉnh bằng bot (Bước 8D): Gọn gàng đầu Chương 1, Ấm cúng cuối Chương 1 (dành ~30% tiền dư cho nhà),
  //   Khá giả cuối Chương 2 (đã sửa nhà), Sang chảnh khi có nhà 3 tầng, Siêu VIP cần biệt thự siêu VIP.
  ranks: [
    { min: 0, name: 'Tạm bợ' },
    { min: 25, name: 'Gọn gàng', coba: 'Bà Chín kể con sắm đồ mới rồi hả? Nhà cô hồi đó ngủ chiếu mười năm đó. Ở cho đàng hoàng nha con.' },
    { min: 70, name: 'Ấm cúng', xom: 3, coba: 'Nghe nói nhà cô giờ ấm cúng ghê. Cô mừng, có dịp cô về coi.' },
    { min: 160, name: 'Khá giả', xom: 3, coba: 'Con làm ăn được rồi đó. Nhưng nhớ: có tiền thì để dành, đừng khoe quá người ta mượn hoài.' },
    { min: 420, name: 'Sang chảnh', xom: 5, coba: 'Bà Chín nói cả xóm Hoa Sứ ai cũng biết nhà con rồi. Cô nở mày nở mặt ghê!' },
    { min: 750, name: 'Siêu VIP', xom: 5, coba: 'Đỉnh nóc, kịch trần, bay phấp phới luôn con ơi! Cô về tận nơi coi mới được.' },
  ],

  xom: { start: 20, max: 100, hello: 5 },
  // Sân vườn (Bước 4): số chỗ trong sân theo cấp nhà (món spot), tiền chăm mỗi món care mỗi tháng (nước, phân),
  //   giỏ rau trứng khi chưa mở tiệm tạp hoá giữ tối đa basketDays ngày; trái theo mùa (cây v-cay cấp from–to, tháng month,
  //   bán cho bà Chín được sell [thấp, cao]); mai Tết: lặt lá ngày latDay tháng Chạp
  yard: {
    spots: [4, 4, 6, 8, 99, 99],
    care: 50000,
    basketDays: 3,
    fruit: [
      { id: 'xoai', name: 'xoài', month: 4, from: 2, to: 3, sell: [1000000, 2000000], steal: true },
      { id: 'mit', name: 'mít', month: 6, from: 3, to: 3, sell: [1500000, 3000000] },
      { id: 'vusua', name: 'vú sữa', month: 1, from: 3, to: 3, sell: [1000000, 2500000] },
    ],
    stealChance: 0.6,
    latDay: 15,
    full: 'Sân hết chỗ rồi ({n}/{n}). Dẹp bớt món khác (bấm món đó → Dẹp bỏ) hoặc chờ xây nhà phố (sân rộng hơn).',
  },
  // Thân xóm mở gì (bảng Mua sắm hiện đủ, cái chưa có ghi "bước sau"). Cách lên Thân xóm ở bước này: mời uống trà lần đầu,
  // lên hạng nhà, nhận nuôi mèo cam, thi chim với ông Tám.
  xomPerks: [
    { at: 40, name: 'Trông nhà giùm', text: 'Hàng xóm để mắt nhà mình, có trộm dễ bắt hơn (+10%).' },
    { at: 60, name: 'Xôi sáng', text: 'Bà Chín để dành gói xôi mỗi sáng, cho con rùa (rùa có ở bước sau).' },
    { at: 80, name: 'Tết cả xóm qua chúc', text: 'Mùng 1 cả xóm Hoa Sứ qua chúc Tết nhà mình.' },
  ],
  xomHow: 'Lên Thân xóm: mời cả xóm uống trà lần đầu, nhà lên hạng, nhận nuôi mèo cam, đem chim đi thi với ông Tám.',

  // Hàng xóm xóm Hoa Sứ (ngoại hình: data/looks.js)
  neighbors: {
    baChin: { name: 'Bà Chín', call: 'bà Chín', note: 'Hàng xóm sát vách, bạn thân Cô Ba từ hồi trẻ. Bán xôi buổi sáng.' },
    anhLoc: { name: 'Anh Lộc', call: 'anh Lộc', note: 'Chạy xe công nghệ, có con chó ta hay đẻ.' },
    ongTam: { name: 'Ông Tám', call: 'ông Tám', note: 'Về hưu, mê chim chào mào, mê uống trà.' },
  },
  // Lần đầu về nhà (bấm Nhà mình lần đầu): bà Chín qua chào, kể lời Cô Ba dặn
  hello: {
    title: 'Bà Chín hàng xóm',
    text: 'Con là cháu Cô Ba hả? Cô Ba gọi dặn bà rồi: con ở nhà cũ của cô nha, phòng trọ bên hẻm 47 để cho thuê hết mà trả nợ. '
      + 'Nhà để không lâu, dột với mốc dữ lắm. Thiếu gì qua bà. À, anh Lộc với ông Tám xóm này cũng muốn qua chào con nè.',
    yes: 'Mời cả xóm vô uống trà',
    no: 'Dạ, con chào bà',
    yesToast: 'Cả xóm qua uống trà, nói chuyện rôm rả. Thân xóm +5.',
  },
};

// ----- Tình huống nhà mình (scheduled: js/systems/home.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-sang-ten', face: 'coBa', title: 'Cô Ba sang tên nhà', who: 'none', scheduled: true, deadline: 5,
    say: 'Anh shipper đưa tới một bì thư dày, giấy tờ nhà đóng dấu đỏ. Cô Ba gọi video: “Con trả hết nợ cho cô rồi, cô tin con. Căn nhà bên xóm Hoa Sứ giờ là của con. Muốn sửa, muốn đập xây gì thì làm.”',
    choices: [
      { label: 'Con cảm ơn cô nhiều lắm', effects: [{ home: 'own' }, { xom: 2 }], result: 'Cô Ba cười: “Cảm ơn gì, cô cháu mà.” Nhà giờ đứng tên mình: sửa nhà được rồi (bảng Mua sắm, mục Nhà). Bà Chín nghe tin qua chúc mừng (Thân xóm +2).' },
      { label: 'Hứa sửa nhà đẹp cho cô về ở chơi', effects: [{ home: 'promise' }, { xom: 2 }], result: 'Cô Ba rưng rưng: “Vậy cô chờ đó nha. Chừa cho cô một phòng.” Nhà giờ đứng tên mình: sửa nhà được rồi. Sau này xây nhà phố thì có phòng Cô Ba. (Thân xóm +2)' },
    ],
  },
  {
    id: 'nha-on-ao', face: 'ongTam', title: 'Hàng xóm than ồn', who: 'none', scheduled: true, deadline: 3,
    say: 'Tối qua mở loa hát tới khuya. Sáng nay ông Tám đứng ngoài cổng: “Con ơi, hát thì hát, mà mười giờ rồi là tắt cho ông ngủ với. Chim ông cũng giật mình không hót luôn.”',
    choices: [
      { label: 'Xin lỗi, biếu ông hộp trà', cost: 300000, effects: [{ nhaMoney: -300000 }], result: 'Ông Tám cầm hộp trà cười khà khà: “Ừ, thôi, trẻ mà, vui chút cũng được.”' },
      { label: 'Mặc kệ, nhà mình mà', lazy: true, effects: [{ xom: -3 }], result: 'Ông Tám lắc đầu bỏ về. Bà Chín nghe kể cũng không vui. (Thân xóm −3)' },
      { label: 'Bán luôn cái loa', effects: [{ home: 'sellNoise' }], result: '' },
    ],
  },
  {
    id: 'nha-hai-trai', face: 'baChin', title: 'Cây ra trái sai', who: 'none', scheduled: true, deadline: 4,
    say: 'Cây {nha:trai} ngoài sân năm nay ra trái sai trĩu cành, chín thơm cả góc sân. Bà Chín đứng ngoài rào ngó vô: “Trời, {nha:trai} nhà con năm nay được mùa quá ta!”',
    choices: [
      { label: 'Hái biếu cả dãy trọ', effects: [{ happy: 3, to: 'all' }], result: 'Mỗi phòng một bịch {nha:trai} nhà trồng. Người thuê nhắn cảm ơn rần rần trong nhóm Zalo. (Ai cũng +3 hài lòng)' },
      { label: 'Chia cả xóm Hoa Sứ', effects: [{ xom: 4 }], result: 'Nhà nào trong xóm cũng có phần. Ông Tám đem qua hộp trà đáp lễ. (Thân xóm +4)' },
      { label: 'Bán cho bà Chín ({nha:traiTien})', effects: [{ home: 'fruitSell' }], result: 'Bà Chín gom hết ra chợ bán giùm, tối đem qua đưa con {nha:traiTien}.' },
      { label: 'Để nhà ăn dần', lazy: true, effects: [], result: 'Sáng {nha:trai}, trưa {nha:trai}, tối sinh tố {nha:trai}. Ăn tới ngán luôn.' },
    ],
  },
  {
    id: 'nha-hai-trom', face: 'baChin', title: 'Con nít hái trộm xoài', who: 'none', scheduled: true, deadline: 3,
    say: 'Trưa nắng, mấy đứa nhỏ trong xóm leo cổng vô hái trộm xoài nhà mình, gãy luôn một cành. Thấy chủ nhà bước ra, tụi nó đứng khựng, tay còn ôm trái.',
    choices: [
      { label: 'La một trận', lazy: true, effects: [{ xom: -2 }], result: 'Tụi nhỏ chạy mất dép. Tối đó mẹ tụi nó qua nói qua nói lại. (Thân xóm −2)' },
      { label: 'Mời vô hái luôn', effects: [{ xom: 3 }, { home: 'fruitGone' }], result: 'Cả đám reo lên, leo hái sạch cây. Mùa xoài năm nay coi như hết, mà cả xóm khen nhà mình dễ thương. (Thân xóm +3)' },
      { label: 'Làm cổng xếp inox ({nha:cong})', effects: [{ home: 'gate' }], result: '' },
    ],
  },
  {
    id: 'nha-lat-la', face: 'ongTam', title: 'Lặt lá mai', who: 'none', scheduled: true, deadline: 3,
    say: 'Rằm tháng Chạp. Ông Tám ghé ngang, vạch lá chậu mai nhà mình coi nụ: “Nụ cỡ hạt tiêu rồi đó con. Ông chơi mai bốn chục năm: lặt đúng hôm nay là mùng 1 nở bung. Để tuần sau mới lặt là nở qua Tết. Còn tưới phân kích là nở trước Tết, tới mùng 1 rụng hết.”',
    choices: [
      { label: 'Lặt lá hôm nay', effects: [{ home: 'mai:dung' }], result: 'Lặt sạch lá, tưới nước đều. Cành mai trơ ra toàn nụ xanh nhỏ xíu. Chờ Tết coi sao.' },
      { label: 'Để tuần sau rảnh rồi lặt', lazy: true, effects: [{ home: 'mai:tre' }], result: 'Tuần sau mới lặt. Ông Tám lắc đầu: “Coi chừng nở trễ đó con.”' },
      { label: 'Lặt luôn, tưới thêm phân kích nụ', effects: [{ home: 'mai:som' }], result: 'Lặt lá xong còn tưới phân kích. Mấy hôm sau nụ lớn nhanh thấy rõ.' },
    ],
  },
  {
    id: 'nha-tan-gia', face: 'baChin', title: 'Tiệc tân gia', who: 'none', scheduled: true, deadline: 5,
    say: 'Nhà mới xây xong, bà Chín qua nhắc: “Nhà mới là phải làm tân gia nghe con, mời bà con lối xóm qua cho có không khí. Bàn ăn (với góc nướng sân thượng, nếu có) ngồi được {nha:cho} người.”',
    choices: [
      { label: 'Tiệc nhỏ, mời người thuê qua ({nha:tiecNho})', effects: [{ home: 'party:small' }, { happy: 3, to: 'all' }, { home: 'fun' }], result: 'Tối đó cả dãy trọ kéo qua nhà mới, ăn uống, chụp hình rần rần. (Người thuê +3 hài lòng){nha:vui}' },
      { label: 'Tiệc lớn, mời người thuê + cả xóm ({nha:tiecLon})', effects: [{ home: 'party:big' }, { happy: 5, to: 'all' }, { xom: 8 }, { home: 'fun' }], result: 'Bàn ghế bày ra tới sân, bà Chín nấu xôi gà, ông Tám đem trà, anh Lộc chở thêm đá. Vui tới khuya! (Người thuê +5 hài lòng, Thân xóm +8){nha:vui}' },
      { label: 'Thôi khỏi, tốn kém', lazy: true, effects: [], result: 'Cô Ba gọi: “Nhà mới mà không làm tân gia hả con? Thôi, tuỳ con, mà cô thấy hơi tiếc.”' },
    ],
  },
  {
    id: 'nha-coba-ve', face: 'coBa', title: 'Cô Ba về chơi', who: 'none', scheduled: true, deadline: 4,
    say: 'Cô Ba gọi: “Con ơi, {nha:dip} cô về Sài Gòn chơi ba bữa, ở phòng con chừa cho cô nha. Chiều mai máy bay đáp Tân Sơn Nhất.”',
    choices: [
      { label: 'Chạy xe máy ra sân bay đón cô', effects: [{ home: 'coba:xe' }], result: '',
        car: { label: 'Lái ô tô ra sân bay đón cô', effects: [{ home: 'coba:car' }] } },
      { label: 'Đặt xe đón cô ({nha:taxi})', lazy: true, effects: [{ home: 'coba:taxi' }], result: '' },
    ],
  },
  {
    id: 'nha-boi', face: 'anhLoc', title: 'Trời nóng quá', who: 'none', scheduled: true, deadline: 4,
    say: 'Nắng cháy da, trưa ba mươi bảy độ. Anh Lộc chạy xe về ngang cổng, mồ hôi nhễ nhại, ngó vô hồ bơi nhà mình: “Trời ơi nhìn hồ nước mà thèm. Nóng vầy mà được nhảy xuống một cái…”',
    choices: [
      { label: 'Mời cả dãy trọ qua bơi ({nha:nuocHo})', effects: [{ home: 'pool' }, { happy: 4, to: 'all' }, { home: 'fun' }], result: 'Chiều đó cả dãy trọ kéo qua, phao vịt, phao cá mập đủ kiểu, chụp hình đăng nhóm Zalo rần rần. (Người thuê +4 hài lòng){nha:vui}' },
      { label: 'Rủ con nít trong xóm qua tắm', effects: [{ xom: 3 }], result: 'Tụi nhỏ trong xóm la hét cả buổi chiều, phụ huynh đứng ngoài rào cười. Bà Chín: “Nhà con giờ thành công viên nước của xóm rồi.” (Thân xóm +3)' },
      { label: 'Bơi một mình cho đã', lazy: true, effects: [], result: 'Nằm phao giữa hồ, nhâm nhi ly nước dừa. Anh Lộc đứng ngoài cổng nhìn một hồi rồi chạy đi.' },
    ],
  },
  {
    id: 'nha-tiec-thuong', face: 'anhLoc', title: 'Tiệc hồ bơi sân thượng', who: 'none', scheduled: true, deadline: 4,
    say: 'Chiều cuối tuần trời trong veo, hoàng hôn đỏ rực sau dãy cao ốc. Hồ bơi vô cực trên sân thượng soi nguyên bầu trời, nhìn như nước tràn ra tới chân trời. Anh Lộc nhắn: “Anh ơi tối nay mở tiệc trên sân thượng đi, em vác loa qua!”',
    choices: [
      { label: 'Tiệc lớn: người thuê + cả xóm ({nha:skyLon})', effects: [{ home: 'sky:big' }, { happy: 6, to: 'all' }, { xom: 4 }, { home: 'fun' }], result: 'Tối đó sân thượng sáng đèn dây, nhạc xập xình, người thuê với hàng xóm vừa bơi vừa nướng đồ tới khuya. Ông Tám ngồi ghế nằm ngó xuống hẻm: “Đứng trên này thấy cả Sài Gòn.” (Người thuê +6 hài lòng, Thân xóm +4){nha:vui}' },
      { label: 'Tiệc nhỏ, mời người thuê ({nha:skyNho})', effects: [{ home: 'sky:small' }, { happy: 4, to: 'all' }, { home: 'fun' }], result: 'Người thuê lên sân thượng bơi, chụp hình hoàng hôn đăng nhóm Zalo, ai cũng khen chủ trọ chịu chơi. (Người thuê +4 hài lòng){nha:vui}' },
      { label: 'Tối nay ngồi một mình ngắm hoàng hôn', lazy: true, effects: [], result: 'Thả chân xuống hồ, ngó đèn thành phố lên dần. Yên tĩnh mà cũng hơi trống.' },
    ],
  },
  {
    id: 'nha-ngap', face: 'baChin', title: 'Nước vô nhà', who: 'none', scheduled: true, deadline: 3,
    say: 'Mưa lớn, triều cường, nước tràn qua ngạch cửa vô nhà mình. Bà Chín xắn quần đứng trước cửa: “Nhà con nền thấp quá, lần nào ngập cũng vô hết đó.” Dọn dẹp, sửa vặt chắc hết {nha:ngap}.',
    choices: [
      { label: 'Gọi người tới dọn, sửa ({nha:ngap})', effects: [{ home: 'flood' }], result: 'Thợ tới hút nước, lau sàn, sửa ổ điện. Chiều là ở lại được. Nâng nền thì lần sau khỏi lo.' },
      { label: 'Tự dọn, bà Chín qua phụ (tốn nửa)', lazy: true, effects: [{ home: 'floodHalf' }, { xom: 1 }], result: 'Hai bà cháu dọn tới tối, mệt rã. Bà Chín: “Có chuyện là bà qua liền.” (Thân xóm +1) Nâng nền thì lần sau khỏi lo.' },
    ],
  },
);
