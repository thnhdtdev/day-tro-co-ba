// Chuyện và hạng ở Nhà mình (KICH-BAN-NHA.md Bước 6). Logic: js/systems/home-story.js (mô-đun HomeStory), cắt cảnh Siêu VIP: js/ui/home-story-ui.js.
//   trom     trộm vô nhà: từ nhà cấp from, chance mỗi tháng; bắt được theo an ninh mt-an (catch[cấp]) + chó giữ nhà (dog) + lựa chọn (bonus)
//            + Thân xóm ≥ xom (hàng xóm trông nhà giùm) + điều khiển nhà tm-nha cấp smart;
//            mất pct tiền mặt (tối đa max), két sắt lv-ket giữ lại keep[cấp]
//   tiktok   tiktoker xin quay clip: từ hạng rank (chỉ số trong data/home.js ranks), mỗi every tháng tối đa một lần, chance;
//            cho quay nhắc tên dãy trọ: người xem phòng × view trong months tháng
//   bong     xem bóng chung kết: tháng month, TV pk-tv cấp ≥ tv
//   thuY     thú cưng biếng ăn: chance mỗi con mỗi tháng (không tính cá), tiền thú y = giá con × pct trong [min, max] (con được cho thì min)
//   lac      chó sổng ra hẻm: chance mỗi con chó mỗi tháng khi cổng mt-cong dưới cấp gate
//   meoDe    mèo cái chưa triệt sản nuôi từ sau months tháng: chance mỗi tháng, mỗi con một lần, đẻ n con
//   vet      vẹt / sáo học câu trên TV, loa: chance mỗi tháng, cách cooldown tháng
//   chuHai   chú Hai Trọ Xanh ganh: Trọ Xanh đã mở + hạng ≥ rank, chance, cách cooldown tháng
//   talk     mỗi tháng (chance) một người thuê nhắc nhà chủ trọ theo hạng (từ hạng 2); câu hot trend ở data/lines-trend.js kind 'nhaHang<i>'
//   vip      lên Siêu VIP lần đầu: hôm sau Cô Ba về tận nơi xem (cắt cảnh), ở days ngày, danh hiệu title
//   sell     âm tiền: bảng cuối tháng có nút Bán bớt đồ, món đắt nhất được pct giá
DTC.data.homeStory = {
  trom: { from: 1, chance: 0.03, catch: [0, 0.3, 0.6, 0.9, 1], dog: 0.25, xom: 40, xomBonus: 0.1, smart: 4, smartBonus: 0.1, pct: 0.1, max: 5000000, keep: [0, 0.5, 1, 1] },
  tiktok: { rank: 3, every: 12, chance: 0.3, pool: 0.6, view: 1.2, months: 2 },   // pool: có hồ bơi vô cực (st-boi, Bước 7B) thì hay hỏi hơn
  bong: { month: 12, tv: 2, cost: 500000, xomCost: 300000 },
  thuY: { chance: 0.05, pct: 0.15, min: 500000, max: 3000000 },
  lac: { chance: 0.03, gate: 2 },
  meoDe: { months: 3, chance: 0.08, n: 4 },
  vet: { chance: 0.25, cooldown: 6 },
  chuHai: { rank: 3, chance: 0.3, cooldown: 6 },
  talk: { chance: 0.5 },
  vip: { rank: 5, days: 3, title: 'Đại gia xóm Hoa Sứ' },
  sell: { pct: 0.5 },

  // Người thuê nhắc nhà chủ trọ theo hạng (chỉ số hạng 2–5). Câu hot trend thêm ở data/lines-trend.js (kind 'nhaHang2'…'nhaHang5')
  talkLines: {
    2: ['Nghe nói nhà chủ trọ ấm cúng lắm, bữa nào cho em qua chơi nha.', 'Chủ trọ mới sắm đồ hả? Thấy chở cái gì to lắm.', 'Nhà chủ trọ có mèo hông? Em mê mèo lắm.'],
    3: ['Chủ trọ làm ăn khấm khá ghê, nhà cửa đàng hoàng.', 'Bữa em đi ngang xóm Hoa Sứ, thấy nhà chủ trọ đẹp quá trời.', 'Chủ trọ giàu rồi nhớ đừng tăng giá phòng em nha.'],
    4: ['Cả xóm Hoa Sứ ai cũng biết nhà chủ trọ hết á.', 'Em kể bạn em là chủ trọ em có hồ cá koi, nó hổng tin.', 'Chủ trọ sang vậy mà vẫn tự đi thu tiền phòng, dễ thương ghê.'],
    5: ['Nhà chủ trọ như biệt thự trên phim luôn.', 'Ở trọ nhà đại gia, em thấy mình cũng sang lây.', 'Chủ trọ cho em làm ké một chân giúp việc đi!'],
  },
  // Câu bà Chín, ông Tám khi Sang chảnh, Siêu VIP (toast ngoài xóm, js/ui/home-panel.js đọc)
  rumor: {
    4: 'Bà Chín: “Cả xóm này giờ ai cũng biết nhà con có hồ cá koi, bà nói đó.”',
    5: 'Ông Tám: “Nhà con giờ là nhà đẹp nhất xóm Hoa Sứ rồi. Bữa nào cho ông qua ngồi ké.”',
  },
  // Cắt cảnh Siêu VIP (js/ui/home-story-ui.js): mỗi khung { cam: 'lot' | 'house', text }
  vipScenes: [
    { cam: 'lot', text: 'Chiều đó, một chiếc taxi dừng ở đầu xóm Hoa Sứ.' },
    { cam: 'house', text: 'Cô Ba bước xuống, kéo va li, đứng lặng trước cổng nhà mình một hồi lâu.' },
    { cam: 'house', coba: true, text: '“Đỉnh nóc, kịch trần, bay phấp phới luôn con ơi!”' },
    { cam: 'house', coba: true, text: '“Hồi đó cô để lại cho con căn nhà dột. Giờ nhìn coi… Cô Ba tự hào về con lắm.”' },
  ],
  vipDone: 'Danh hiệu mới: Đại gia xóm Hoa Sứ. Cô Ba ở chơi 3 ngày, sáng chiều ngồi sân trước khoe với cả xóm.',
  // Vẹt dạy lại câu khác (lựa chọn "Dạy lại")
  vetTeach: ['Chủ trọ đẹp trai!', 'Đóng tiền đúng hạn nha!', 'Hết nước chấm!', 'Đỉnh nóc kịch trần!'],
};

// ----- Tình huống (scheduled: js/systems/home-story.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-trom', face: 'anhLoc', title: 'Trộm vô nhà!', who: 'none', scheduled: true, deadline: 1,
    say: 'Hai giờ sáng, dưới nhà có tiếng lạch cạch, rồi tiếng ai đó lục ngăn kéo. {chuyen:camera}',
    choices: [
      { label: 'Bật đèn, la lớn “Trộm!”', effects: [{ story: 'trom', bonus: 0.1 }], result: '' },
      { label: 'Nhắn anh Lộc qua phụ', effects: [{ story: 'trom', bonus: 0.2, xomNeed: 40 }], result: '' },
      { label: 'Nằm im, sáng báo công an', lazy: true, effects: [{ story: 'trom', bonus: 0 }], result: '' },
    ],
  },
  {
    id: 'nha-tiktok', face: 'banTiktok', title: 'Tiktoker xin quay nhà', who: 'none', scheduled: true, deadline: 4,
    say: 'Một bạn trẻ cầm điện thoại gắn gậy đứng trước cổng: “Dạ em làm kênh “Nhà đẹp Sài Gòn”, nghe nói nhà anh chủ trọ đẹp nhất xóm. Cho em quay một clip nha!”',
    choices: [
      { label: 'Cho quay, nhớ nhắc tên dãy trọ', effects: [{ story: 'tiktok' }], result: 'Clip “Chủ trọ hẻm 47 ở nhà như resort” lên xu hướng. Hai tháng tới phòng trống có thêm người tới xem.' },
      { label: 'Cho quay nhà thôi', effects: [{ xom: 2 }], result: 'Clip nhà đẹp được cả xóm chia sẻ. Bà Chín khoe với ai cũng nói “nhà đó bà quen”. (Thân xóm +2)' },
      { label: 'Thôi em, anh ngại lắm', lazy: true, effects: [], result: 'Bạn tiktoker cười: “Dạ không sao, khi nào anh đổi ý thì nhắn em.”' },
    ],
  },
  {
    id: 'nha-xem-bong', face: 'anhLoc', title: 'Chung kết bóng đá!', who: 'none', scheduled: true, deadline: 3,
    say: 'Tối nay đội tuyển đá chung kết. Anh Lộc nhắn: “Nhà em có TV bự, tính coi ở đâu?” Người thuê dưới dãy trọ cũng hỏi nhau coi ở quán nào.',
    choices: [
      { label: 'Mời cả dãy qua nhà xem (mồi {chuyen:bong})', effects: [{ story: 'bong' }, { happy: 4, to: 'all' }, { happy: 4, to: 'trait:hay-nhau' }, { home: 'fun' }], result: 'Cả dãy kéo qua, cờ đỏ sao vàng phất tưng bừng. Ghi bàn là cả xóm Hoa Sứ nghe tiếng hò. (Người thuê vui +4, người hay nhậu +8){nha:vui}' },
      { label: 'Rủ hàng xóm xóm Hoa Sứ qua (mồi {chuyen:bongXom})', effects: [{ story: 'bongXom' }, { xom: 3 }], result: 'Bà Chín mang xôi, ông Tám mang trà, anh Lộc mang khô mực. Coi xong cả xóm ở lại nói chuyện tới khuya. (Thân xóm +3)' },
      { label: 'Xem một mình cho yên', lazy: true, effects: [], result: 'Nằm sofa coi một mình. Ghi bàn la một tiếng, con mèo giật mình nhảy khỏi ghế.' },
    ],
  },
  {
    id: 'nha-thu-y', face: 'baChin', title: '{chuyen:benh} biếng ăn', who: 'none', scheduled: true, deadline: 3,
    say: 'Mấy bữa nay {chuyen:benh} nằm một chỗ, chén ăn còn nguyên. Bà Chín qua coi: “Con đem đi thú y đi, để lâu không tốt đâu.”',
    choices: [
      { label: 'Đi thú y ngay ({chuyen:thuY})', effects: [{ story: 'thuY' }], result: '' },
      { label: 'Để theo dõi thêm vài bữa', lazy: true, effects: [{ story: 'thuYWait' }], result: '' },
    ],
  },
  {
    id: 'nha-lac', face: 'anhLoc', title: '{chuyen:lac} sổng ra hẻm', who: 'none', scheduled: true, deadline: 2,
    say: 'Cổng hở một chút xíu là {chuyen:lac} lách ra ngoài, chạy mất hút trong mấy con hẻm xóm Hoa Sứ.',
    choices: [
      { label: 'Tự đi tìm khắp xóm', effects: [{ story: 'lacTim' }], result: 'Đi kêu tên muốn khản cổ, cuối cùng thấy {chuyen:lac} ngồi trước tiệm tạp hoá đầu xóm. Thấy chủ là nhảy cẫng lên mừng. (Thân +5)' },
      { label: 'Nhờ anh Lộc chạy xe đi tìm', effects: [{ xom: 2 }], result: 'Anh Lộc chạy một vòng là chở {chuyen:lac} về, ngồi phía trước xe le lưỡi. “Chó em khôn lắm, đứng chờ ở ngã ba.” (Thân xóm +2)' },
      { label: 'Đăng nhóm Zalo xóm', lazy: true, effects: [{ story: 'lacZalo' }], result: 'Hai bữa sau có người dắt {chuyen:lac} về, lấm lem mà vẫn vẫy đuôi. Lần sau làm cái cổng chắc hơn nha. (Thân −5)' },
    ],
  },
  {
    id: 'nha-meo-de', face: 'baChin', title: '{chuyen:meMeo} đẻ rồi!', who: 'none', scheduled: true, deadline: 4,
    say: 'Sáng ra nghe tiếng chít chít trong thùng giấy: {chuyen:meMeo} đẻ {chuyen:soCon} bé mèo con. Bà Chín cười: “Chưa triệt sản là vậy đó con.”',
    choices: [
      { label: 'Cho người thuê nuôi', effects: [{ story: 'meoTenant' }], result: '' },
      { label: 'Giữ lại nuôi hết', effects: [{ story: 'meoKeep' }], result: '' },
      { label: 'Gửi trạm cứu hộ', lazy: true, effects: [{ story: 'meoRescue' }], result: 'Trạm cứu hộ nhận mấy bé, hứa tìm chủ tốt. Cô Ba gọi nhắc: “Đem đi triệt sản đi con, cho nó khỏe.”' },
    ],
  },
  {
    id: 'nha-vet-noi', face: 'ongTam', title: '{chuyen:vet} học nói bậy', who: 'none', scheduled: true, deadline: 4,
    say: 'Ông Tám đứng ngoài cổng cười sặc: “Con {chuyen:vet} nhà con nó hét ‘Một hai ba dô!’ y chang quán nhậu đầu xóm. Học trên TV hay học ai vậy?”',
    choices: [
      { label: 'Dạy lại câu khác', effects: [{ story: 'vetTeach' }], result: '' },
      { label: 'Để vậy cho vui', lazy: true, effects: [{ xom: 2 }, { story: 'vetKeep' }], result: 'Cả xóm đi ngang là đứng lại nghe {chuyen:vet} “dô”. Vui thì vui, mà Cô Ba nghe chắc la. (Thân xóm +2)' },
    ],
  },
  {
    id: 'nha-chu-hai', face: 'chuHai', title: 'Chú Hai nói móc', who: 'none', scheduled: true, deadline: 4,
    say: 'Chú Hai Trọ Xanh đăng nhóm Zalo khu phố: “Chủ hẻm 47 xây nhà to, {chuyen:xeChu}. Tiền đó ở đâu ra, người thuê biết hết nha.” Có người thuê đọc rồi.',
    choices: [
      { label: 'Mời chú Hai qua nhà uống trà', cost: 300000, effects: [{ nhaMoney: -300000 }, { rival: { rel: 2 } }], result: 'Chú Hai qua, đi một vòng coi nhà, uống hết bình trà. Về chú xoá bài: “Thôi, làm ăn đàng hoàng thì ai cũng được.”' },
      { label: 'Đăng giá phòng rõ ràng, không đôi co', effects: [{ happy: 2, to: 'all' }, { rival: { rel: -1 } }], result: 'Đăng bảng giá phòng, điện nước minh bạch. Người thuê thấy chủ trọ đàng hoàng. (Người thuê vui +2)' },
      { label: 'Kệ chú', lazy: true, effects: [{ loseViewers: 1 }, { rival: { rel: -1 } }], result: 'Bài của chú Hai được chia sẻ. Có người đang xem phòng đọc xong bỏ đi.' },
    ],
  },
);
