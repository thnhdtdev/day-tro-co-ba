// Tình huống trong tháng (KICH-BAN-V1.md, mục "Tình huống") + vài tình huống thêm (xe ướt, xe chắn lối, tất niên).
// js/systems/situations.js đọc file này: mỗi tháng bốc 2–4 cái hợp với người đang ở, rải vào các ngày.
//
// Mỗi tình huống:
//   id, title, say           tiêu đề và lời kể. {ai} = cách gọi người liên quan, {phong} = phòng của họ
//   who                      ai liên quan:
//                              'tenant:tuan'   đúng người đó          'type:cap-doi'  một người kiểu đó
//                              'trait:nuoi-meo' người có nét đó (kể cả chưa lộ)   'any' bất kỳ ai
//                              'worn' người ở phòng dột / độ bền < 50   'long' người ở lâu (từ 5 tháng, hoặc bác Sáu)
//                              'underpaid' người đang trả thấp hơn hẳn giá hợp lý (Chương 3, metro chạy)
//                              'apt' / 'apt:gia-dinh' người ở căn hộ mini (kiểu đó) (Chương 3, js/systems/apartments.js)
//                              'none' không ai cụ thể
//   fixed: { m, at }         luôn xảy ra ở tháng m (0 = tháng 8), lúc ngày at (3.5 = giữa ngày 3)
//   minM / maxM              chỉ xảy ra từ tháng thứ … tới tháng thứ …
//   season: ['mua']          chỉ vào mùa đó (data/months.js)
//   once                     cả ván chỉ một lần · oncePer: 'who' mỗi người một lần · cooldown: n tháng mới lặp lại
//   groundOnly               chỉ người ở tầng trệt (ngập nước) · unmarried: chỉ cặp chưa cưới · couple: phòng còn đủ hai người (V2)
//   scheduled                không bốc ngẫu nhiên, chỉ hiện khi được hẹn (cuộc đời: data/life.js)
//   needEmpty                cần có phòng trống · notRoomFlag: phòng người đó chưa có cờ này (vd 'cachAm')
//   skipIfGuard              bỏ qua nếu dãy đã có nâng cấp chặn ('xe-uot'…) · guard + guarded: có thì tự giải quyết đẹp
//   unlock: 'khuPho'         chỉ khi chương đã mở tính năng đó · hoodBelow: n  chỉ khi uy tín khu phố dưới n
//   roof: n                  cần tầng 3 + Sân thượng từ cấp n (Chương 3) · notType: ['huu-tri'] người liên quan không phải kiểu đó
//   minPeople: n             dãy có từ n người thuê · nightGate: chuyện gõ cổng đêm (có anh Khánh bảo vệ đêm thì không xảy ra, Chương 3)
//   deadline                 số ngày để chọn; quá hạn tự chọn lựa chọn có lazy: true
//   auto                     không có lựa chọn: xảy ra là áp dụng luôn (effects ở ngoài)
//   weight                   tỉ lệ được bốc (mặc định 1)
//   face: 'chuHai'           chân dung người ngoài dãy hiện trong hộp (data/looks.js → people), khi không có người thuê liên quan
//                            (faceOver: true thì hiện chân dung này cả khi có người thuê liên quan) · 'nl' = người làm dãy trọ đang nói tới
//   choices: [{ label, cost, effects, result, lazy }]
//
// Hệ quả (effects) — danh sách thao tác, thêm tình huống không cần viết code:
//   { money: n }                         cộng/trừ tiền
//   { happy: n, to }                     to: 'who' | 'all' | 'others' | 'neighbors' | 'type:x' | 'trait:x' | 'floor:2' (tầng 3)
//                                        | 'nhau' (người đó + tối đa 2 người thân nhất; { rel, to: 'nhau' } cho thân thêm)
//   { rel: n, to: 'pairs' | 'neighbors' } quan hệ (mọi cặp / người đó với hàng xóm)
//   { rep: n }                           đổi danh tiếng (một lần)
//   { flag: 'ten', value }               cờ cốt truyện (state.flags)
//   { evict: true } / { leaveIn: n }     người đó dọn đi cuối tháng này / báo đi cuối tháng m + n (vui lại từ stayAbove thì ở lại)
//   { leaveAt: m }                       dọn đi cuối tháng m (số tháng tuyệt đối, tháng đã qua thì cuối tháng này)
//   { rent: n }                          giá thuê người đó ±
//   { dur: n } / { durAll: n }           độ bền phòng người đó / mọi phòng
//   { fixLeak: true }                    sửa trần dột phòng người đó
//   { reveal: 'nét' } / { removeTrait }  lộ / bỏ nét riêng
//   { review: 'who' | 'good' | 'bad' }   có người đăng bài lên nhóm review
//   { deal: 'khat' | 'work' }            tiền phòng tháng này của người đó: ghi nợ / làm việc phụ thay tiền
//   { ongoing: { months, v, to, why } }  hài lòng cộng/trừ mỗi tháng trong vài tháng
//   { income: { months, amount, label } } thu thêm mỗi tháng trong vài tháng
//   { roomFlag: 'cachAm' }               gắn cờ cho phòng người đó
//   { loyal: n }                         người đó hứa ở thêm ít nhất n tháng
//   { split: 0 | 1 }                     cặp đôi chia tay: giữ người thứ nhất / thứ hai
//   { mystery: true }                    cho người bí ẩn thuê phòng trống (trả trước 6 tháng)
//   { registerCheck: true }              kiểm tra tạm trú: ai chưa đăng ký thì phạt
//   { ifHood: n, yes, no } / { ifClose: ['anhSon', 50], yes, no } / { ifRel: n, yes, no }  rẽ nhánh theo uy tín / thân / quan hệ chú Hai
//   { result: 'câu' }                    đổi câu kết quả (dùng trong nhánh yes/no)
//   { rival: { rep, rel, mode } } · { loseViewers: n }   Trọ Xanh (V2 Bước 6, js/systems/rival.js)
//   { event } · { flood } · { blackout: n, gen } · { rentAll: n }   sự kiện lớn (V2 Bước 6, js/systems/events.js)
//   { hood: n }                          uy tín khu phố ± (V2 Bước 5, chỉ tính từ Chương 2) · { close: { coTu: n } } thân với hàng xóm
//   { apt: 'move' | 'split' | 'cut' | 'visaRisk' }  căn hộ mini (Chương 3): người đó qua căn hộ trống · tách căn hộ đang hỏi
//                                        · giảm 10% · giấy tờ qua loa (tháng sau 20% dọn đi). Chữ: {canHo:ten|gia|giaMoi|giam}
//   { staff: 'raise' | 'noRaise' | 'napWarn' | 'napCut' | 'phatPlus' | 'tetHalf' | 'tetSmall' | 'tetNone' }  người làm dãy trọ
//                                        (Chương 3, data/staff.js). Chữ: {nl:ten|thang|moi|khach|phong|gia|ds|tet|bv|Bv|ql|Ql}
//   { tn: 'up' | 'noUp' | 'hoc' | 'noHoc' | 'giu' | 'noiChuyen' | 'thaDi' | 'nhanChau' | 'xemDa' }  tìm người / lên tay nghề (data/hire.js). Chữ: {tn:…}
//   { area: 'nhapHoc' | 'ghep' | 'quiet' | 'heGiu' | 'heTra' | 'ktx' | 'khat' | 'doi' | 'keys' | 'gate' | 'veQue' | 'tienXe' | 'catGiam' | 'catKhat' | 'catDi'
//            | 'pccc' | 'pcccPhat' | 'park' | 'parkGrief' | 'congTy' | 'nganNgay' }  tình huống khu (Chương 4 Bước 4B, js/systems/areas.js)
//   area / cal / must / dayFrom          tình huống khu: chỉ dãy đó · tháng lịch · hẹn chắc mỗi năm { months, day, unless } · bốc từ ngày
//   needEmpty: n                         cần từ n phòng trống (true = 1)
//   { chance: p, yes: [...], no: [...] } ngẫu nhiên
DTC.data.situations = [
  {
    id: 'tuan-no', title: 'Anh Tuấn xin khất', who: 'tenant:tuan', fixed: { m: 0, at: 1.15 }, once: true,
    say: '“Chủ trọ ơi, em nợ 2 tháng rồi. Cho em khất thêm tháng này nha, tháng sau em gửi tiền tháng, tới tháng 10 em trả đủ hết!”',
    choices: [
      { label: 'Cho khất', effects: [{ happy: 15, to: 'who' }, { flag: 'tuan', value: 'khat' }], result: 'Anh Tuấn mừng rơn: “Em hứa, tháng 10 em trả đủ!”' },
      { label: 'Trừ dần 500k mỗi tháng', effects: [{ happy: -3, to: 'who' }, { flag: 'tuan', value: 'tradan' }], result: '“Dạ, mỗi tháng em gửi thêm 500k trả nợ.”' },
      { label: 'Đuổi', effects: [{ evict: true }, { rep: -0.3 }, { flag: 'tuan', value: 'duoi' }], result: 'Anh Tuấn cúi đầu, cuối tháng dọn đi. Hàng xóm xì xào.' },
    ],
  },
  {
    id: 'meo-len', title: 'Mèo lén trong phòng {phong}', who: 'trait:nuoi-meo', oncePer: 'who', deadline: 3, weight: 2,
    say: 'Hàng xóm méc: “Phòng {phong} nuôi mèo đó chủ trọ, kêu meo meo cả đêm!”',
    choices: [
      { label: 'Cho nuôi, phụ phí 100k/tháng', effects: [{ reveal: 'nuoi-meo' }, { rent: 100000 }, { happy: 5, to: 'who' }, { happy: -10, to: 'trait:di-ung-meo' }], result: 'Mèo được ở lại. {ai} vui, ai dị ứng thì khổ.' },
      { label: 'Bắt gửi mèo đi', effects: [{ removeTrait: 'nuoi-meo' }, { happy: -20, to: 'who' }, { happy: 2, to: 'others' }], result: '{ai} buồn thiu ôm mèo đi gửi.' },
      { label: 'Lơ', lazy: true, effects: [{ reveal: 'nuoi-meo' }, { happy: -3, to: 'others' }, { happy: -8, to: 'trait:di-ung-meo' }], result: 'Mèo chạy khắp hành lang. Có người hắt xì cả đêm.' },
    ],
  },
  {
    id: 'cup-nuoc', title: 'Cúp nước 3 ngày', who: 'none', cooldown: 4,
    say: 'Phường báo cúp nước 3 ngày để sửa đường ống. Cả dãy nhốn nháo.',
    choices: [
      { label: 'Mua nước bình cho cả dãy', cost: 400000, effects: [{ money: -400000 }, { happy: 5, to: 'all' }], result: 'Cả dãy khen chủ trọ chu đáo.' },
      { label: 'Xin lỗi suông', effects: [{ happy: -8, to: 'all' }, { review: 'bad' }], result: 'Có người lên nhóm review chê dãy trọ.' },
    ],
  },
  {
    id: 'cap-doi-cai', title: 'Cãi nhau lúc nửa đêm', who: 'type:cap-doi', cooldown: 2, deadline: 3,
    say: '{ai} cãi nhau, đập đồ loảng xoảng lúc nửa đêm. Hàng xóm không ngủ được.',
    choices: [
      { label: 'Gõ cửa nhắc', effects: [{ happy: -3, to: 'who' }, { happy: 3, to: 'neighbors' }], result: 'Hai người im re. Hàng xóm cảm ơn chủ trọ.' },
      { label: 'Gọi tổ dân phố', effects: [{ happy: -15, to: 'who' }, { happy: 5, to: 'neighbors' }, { close: { chuBay: 2 } }], result: 'Im ngay lập tức. {ai} quê độ lắm.' },
      { label: 'Bịt tai ngủ', lazy: true, effects: [{ happy: -6, to: 'neighbors' }, { hood: -3 }], result: 'Cả dãy mất ngủ, hàng xóm bên kia hẻm cũng nghe. Sáng ra ai cũng cau có.' },
    ],
  },
  {
    id: 'chia-tay', title: 'Chia tay rồi!', who: 'type:cap-doi', oncePer: 'who', minStay: 2, unmarried: true, couple: true,
    say: '{ai} chia tay. Ai cũng muốn giữ phòng {phong}.',
    choices: [
      { label: 'Giữ {a}', effects: [{ split: 0 }], result: '{b} dọn đi, để lại một bài review.' },
      { label: 'Giữ {b}', effects: [{ split: 1 }], result: '{a} dọn đi, để lại một bài review.' },
      { label: 'Cho ở chung tới hết hợp đồng', effects: [{ happy: -10, to: 'who' }, { happy: -3, to: 'neighbors' }], result: 'Hai người ở chung mà không nhìn mặt nhau.' },
    ],
  },
  {
    id: 'sv-khat', title: 'Mẹ chưa gửi tiền', who: 'type:sinh-vien', cooldown: 3, weight: 2,
    say: '“Chủ trọ ơi, mẹ em chưa gửi tiền. Cho em khất tháng này nha.”',
    choices: [
      { label: 'Cho khất', effects: [{ deal: 'khat' }, { happy: 5, to: 'who' }], result: 'Cuối tháng ghi nợ cho {ai}, khỏi hỏi lại.' },
      { label: 'Đòi bằng được', effects: [{ happy: -8, to: 'who' }], result: '“Dạ… để em xoay.”' },
      { label: 'Trả bằng việc: sơn hành lang', effects: [{ deal: 'work' }, { happy: 10, to: 'who' }, { durAll: 5 }], result: '{ai} hì hục sơn hành lang. Tháng này miễn tiền phòng, cả dãy sáng sủa hơn.' },
    ],
  },
  {
    id: 'hang-online', title: 'Hàng chất kín hành lang', who: 'type:ban-online', cooldown: 3,
    say: 'Thùng hàng của {ai} chất kín hành lang, đi không lọt.',
    choices: [
      { label: 'Nhắc dọn', effects: [{ happy: -5, to: 'who' }, { happy: 2, to: 'others' }], result: '{ai} lầm bầm dọn hàng vô phòng.' },
      { label: 'Cho thuê góc làm kho 200k/tháng', effects: [{ income: { months: 6, amount: 200000, label: 'Góc kho của {ai}' } }, { happy: 5, to: 'who' }, { happy: -5, to: 'type:huu-tri' }], result: 'Có thêm 200k mỗi tháng. Người già than lối đi chật.' },
      { label: 'Lơ', lazy: true, effects: [{ ongoing: { months: 2, v: -4, to: 'others', why: 'hàng chất lối đi' } }], result: 'Hành lang thành kho. Cả dãy bực mình.' },
    ],
  },
  {
    id: 'streamer-on', title: 'La hét lúc 2 giờ sáng', who: 'type:streamer', cooldown: 2, deadline: 3, notRoomFlag: 'cachAm', weight: 2,
    say: '{ai} vừa stream vừa la hét lúc 2 giờ sáng. Cả dãy mất ngủ!',
    choices: [
      { label: 'Nhắc', effects: [{ happy: -3, to: 'who' }, { happy: 2, to: 'neighbors' }], result: '{ai} hứa nói nhỏ lại… chắc vậy.' },
      { label: 'Lắp cách âm phòng', cost: 1500000, effects: [{ money: -1500000 }, { roomFlag: 'cachAm' }, { happy: 3, to: 'neighbors' }, { happy: 3, to: 'who' }], result: 'Từ giờ phòng {phong} hét cỡ nào cũng không ai nghe.' },
      { label: 'Thu “phí ồn” 200k/tháng', effects: [{ rent: 200000 }, { happy: -10, to: 'who' }, { happy: -2, to: 'neighbors' }], result: '{ai} cay cú nhưng vẫn ở.' },
      { label: 'Kệ', lazy: true, effects: [{ happy: -6, to: 'neighbors' }, { hood: -3 }], result: 'Hàng xóm thâm quầng mắt, cả hẻm cũng nghe.' },
    ],
  },
  {
    id: 'mua-ngap', title: 'Mưa lớn, nước tràn vào phòng', who: 'any', groundOnly: true, season: ['mua'], cooldown: 2, weight: 2,
    say: 'Mưa như trút, nước tràn vào phòng {phong}, ướt hết đồ của {ai}!',
    choices: [
      { label: 'Bơm nước + đền đồ', cost: 800000, effects: [{ money: -800000 }, { happy: 10, to: 'who' }, { rep: 0.1 }, { hood: 1 }], result: '{ai} cảm động, kể khắp nơi chủ trọ có tâm.' },
      { label: 'Chỉ bơm nước', cost: 200000, effects: [{ money: -200000 }, { happy: -5, to: 'who' }, { dur: -5 }], result: 'Nước rút, đồ đạc vẫn ẩm mốc.' },
    ],
  },
  {
    id: 'tran-tham', title: 'Trần thấm, nước nhỏ giọt', who: 'worn', cooldown: 2, deadline: 3, weight: 2,
    say: 'Trần phòng {phong} thấm nước, nhỏ giọt lên giường {ai}!',
    choices: [
      { label: 'Sửa ngay', cost: 600000, effects: [{ money: -600000 }, { fixLeak: true }, { dur: 10 }, { happy: 3, to: 'who' }], result: 'Trần khô ráo, {ai} ngủ ngon.' },
      { label: 'Để cuối tháng', lazy: true, effects: [{ happy: -8, to: 'who' }, { chance: 0.4, yes: [{ review: 'bad' }] }], result: '{ai} đặt thau hứng nước, mặt hầm hầm.' },
    ],
  },
  {
    id: 'review', title: 'Có bài mới trên nhóm review', who: 'any', cooldown: 2, auto: true,
    say: '{ai} vừa đăng bài về dãy trọ lên nhóm “Review Phòng Trọ Hẻm 47”.',
    effects: [{ review: 'who' }],
  },
  {
    id: 'tam-tru', title: 'Phường kiểm tra tạm trú', who: 'none', minM: 1, cooldown: 4, auto: true,
    say: 'Công an phường đi kiểm tra đăng ký tạm trú tạm vắng.',
    effects: [{ registerCheck: true }],
  },
  {
    id: 'sinh-nhat', title: 'Sinh nhật tới 1 giờ sáng', who: 'any', cooldown: 3,
    say: '{ai} tổ chức sinh nhật tới 1 giờ sáng, mời cả dãy qua chung vui!',
    choices: [
      { label: 'Tham gia cho vui', effects: [{ happy: 5, to: 'all' }, { happy: -3, to: 'type:huu-tri' }, { rel: 1, to: 'pairs' }, { hood: -2 }], result: 'Cả dãy hát karaoke tới khuya, thân nhau hơn. Người già với hàng xóm vẫn than ồn.' },
      { label: 'Nhắc giờ giấc', effects: [{ happy: -5, to: 'who' }, { happy: 3, to: 'type:huu-tri' }], result: 'Tiệc tan sớm, {ai} hơi quê.' },
    ],
  },
  {
    id: 'mat-xe', title: 'Mất xe đạp ngoài cổng', who: 'any', cooldown: 3, guard: 'mat-xe',
    say: 'Xe đạp của {ai} để ngoài cổng bị trộm mất!',
    guarded: { effects: [{ happy: 5, to: 'who' }, { rep: 0.05 }], result: 'Camera quay được kẻ trộm, tìm lại được xe cho {ai}!' },
    choices: [
      { label: 'Đền tiền', cost: 1000000, effects: [{ money: -1000000 }, { happy: 5, to: 'who' }], result: '{ai} cảm ơn rối rít.' },
      { label: 'Không đền', effects: [{ happy: -15, to: 'who' }, { happy: -3, to: 'others' }], result: 'Cả dãy lo lắng, {ai} giận lắm.' },
    ],
  },
  {
    id: 'nguoi-bi-an', title: 'Người bí ẩn xin thuê', who: 'none', minM: 1, once: true, needEmpty: true,
    say: 'Một người đeo kính râm, khẩu trang kín mít: “Cho thuê 6 tháng. Trả tiền mặt luôn.”',
    choices: [
      { label: 'Cho thuê', effects: [{ mystery: true }], result: 'Cầm cục tiền 6 tháng trong tay… người này là ai vậy trời?' },
      { label: 'Từ chối', effects: [], result: 'Người đó lặng lẽ bỏ đi.' },
    ],
  },
  {
    id: 'giam-gia', title: 'Xin giảm giá vì lạm phát', who: 'long', minM: 3, oncePer: 'who',
    say: '{ai}: “Vật giá leo thang quá, chủ trọ bớt 100k tiền phòng được hông?”',
    choices: [
      { label: 'Giảm 100k', effects: [{ rent: -100000 }, { happy: 8, to: 'who' }, { loyal: 6 }], result: '{ai} hứa ở thêm ít nhất 6 tháng.' },
      { label: 'Giữ giá', effects: [{ happy: -6, to: 'who' }, { chance: 0.5, yes: [{ leaveIn: 1 }] }], result: '{ai} không nói gì, nhưng nhìn buồn buồn.' },
    ],
  },
  // ----- Thêm: rủi ro của shipper trong bảng người thuê (nâng cấp mái che chặn được) -----
  {
    id: 'xe-uot', title: 'Xe ướt sũng', who: 'type:shipper', season: ['mua'], cooldown: 2, skipIfGuard: 'xe-uot',
    say: 'Mưa cả đêm, xe của {ai} ướt sũng, sáng đề không nổ.',
    choices: [
      { label: 'Mua áo trùm xe tặng', cost: 150000, effects: [{ money: -150000 }, { happy: 4, to: 'who' }], result: '{ai} cảm ơn, mai làm mái che luôn đi chủ trọ!' },
      { label: 'Kệ', effects: [{ happy: -5, to: 'who' }], result: '{ai} trễ đơn cả buổi sáng.' },
    ],
  },
  {
    id: 'xe-chan', title: 'Xe chắn lối đi', who: 'type:shipper', cooldown: 3, skipIfGuard: 'xe-chan',
    say: 'Xe của {ai} chắn ngang hành lang, hàng xóm vấp té!',
    choices: [
      { label: 'Nhắc dời xe', effects: [{ happy: -3, to: 'who' }, { happy: 2, to: 'neighbors' }], result: '{ai} dời xe, lẩm bẩm không có chỗ để.' },
      { label: 'Kệ', effects: [{ happy: -5, to: 'neighbors' }, { rel: -2, to: 'neighbors' }, { hood: -2 }], result: 'Hàng xóm ghim {ai} rồi đó. Người trong hẻm đi ngang cũng lắc đầu.' },
    ],
  },
  // ----- Tết -----
  {
    id: 'tat-nien', title: 'Tất niên cả dãy', who: 'none', fixed: { m: 5, at: 22.3 }, once: true,
    say: 'Sắp Tết rồi! Người thuê rủ nhau làm bữa tất niên trước khi về quê.',
    choices: [
      { label: 'Tổ chức tất niên', cost: 1000000, effects: [{ money: -1000000 }, { happy: 8, to: 'all' }, { rel: 1, to: 'pairs' }, { hood: 3 }], result: 'Bữa tất niên vui ơi là vui, mời luôn hàng xóm trong hẻm. Ai cũng hứa ra Tết quay lại.' },
      { label: 'Lì xì mỗi người 200k', effects: [{ lixi: 200000 }, { happy: 5, to: 'all' }], result: 'Bao lì xì đỏ, ai cũng cười.' },
      { label: 'Thôi', effects: [{ happy: -3, to: 'all' }], result: 'Tết năm nay buồn hiu.' },
    ],
  },
  // ----- V2: kiểu người mới (Chương 2) -----
  {
    id: 'cn-tang-ca', title: 'Tăng ca về khuya', who: 'type:cong-nhan', cooldown: 3, deadline: 3, nightGate: true,
    say: '{ai} gõ cổng lúc 11 giờ đêm: “Chủ trọ ơi, tháng này em tăng ca hoài, cho em xin chìa khoá cổng nha?”',
    choices: [
      { label: 'Đưa chìa khoá cổng riêng', effects: [{ happy: 6, to: 'who' }, { chance: 0.3, yes: [{ happy: -2, to: 'others' }], no: [] }], result: '“Cảm ơn chủ trọ, em ra vào nhẹ nhàng lắm!”' },
      { label: 'Dậy mở cổng giùm', effects: [{ happy: 4, to: 'who' }], result: '{ai} cảm động: “Chủ trọ thức khuya vì em luôn.”' },
      { label: 'Mười giờ khoá cổng, ráng về sớm', lazy: true, effects: [{ happy: -6, to: 'who' }], result: '{ai} thở dài, đứng ngoài cổng hoài.' },
    ],
  },
  {
    id: 'gd-be-khoc', title: 'Em bé khóc đêm', who: 'type:gia-dinh', cooldown: 2, deadline: 3, notRoomFlag: 'cachAm', weight: 2,
    say: 'Hàng xóm than: “Bé phòng {phong} khóc cả đêm, tụi em ngủ không được chủ trọ ơi!”',
    choices: [
      { label: 'Dán cách âm phòng {phong}', cost: 1500000, effects: [{ money: -1500000 }, { roomFlag: 'cachAm' }, { happy: 3, to: 'neighbors' }, { happy: 3, to: 'who' }], result: 'Dán mút cách âm xong, cả dãy ngủ ngon.' },
      { label: 'Tặng cả dãy bịt tai', cost: 200000, effects: [{ money: -200000 }, { happy: 1, to: 'others' }], result: 'Ai cũng cười: “Chủ trọ chu đáo ghê.”' },
      { label: 'Con nít mà, thông cảm', lazy: true, effects: [{ happy: -3, to: 'neighbors' }, { happy: 2, to: 'who' }, { hood: -1 }], result: '{ai} cảm ơn, mà hàng xóm thì mắt thâm quầng.' },
    ],
  },
  {
    id: 'nn-giay-to', title: 'Giấy tờ tạm trú người nước ngoài', who: 'type:nuoc-ngoai', oncePer: 'who', deadline: 4,
    say: '{ai} cầm xấp giấy: “Chủ trọ ơi, phường nói tôi phải khai báo tạm trú… tôi không hiểu gì hết.”',
    choices: [
      { label: 'Chở lên phường làm giùm', cost: 300000, effects: [{ money: -300000 }, { happy: 8, to: 'who' }, { rep: 0.05 }], result: '“Cảm ơn chủ trọ! Bạn bè tôi sẽ biết chỗ này tốt lắm.”' },
      { label: 'Chỉ đường cho tự đi', effects: [{ happy: 1, to: 'who' }], result: '{ai} đi lạc hai vòng mới tới phường.' },
      { label: 'Tự lo đi', lazy: true, effects: [{ happy: -8, to: 'who' }], result: '{ai} buồn: “Giấy tờ ở đây khó quá…”' },
    ],
  },
  {
    id: 'ns-tra-tranh', title: 'Xin trả tiền phòng bằng tranh', who: 'type:nghe-si', cooldown: 4,
    say: '{ai} ôm bức tranh: “Tháng này chưa ai mua tranh… chủ trọ nhận bức này thay tiền phòng được hông?”',
    choices: [
      { label: 'Nhận tranh, treo hành lang', effects: [{ deal: 'work' }, { happy: 10, to: 'who' }, { rep: 0.05 }], result: 'Tranh treo hành lang, ai đi ngang cũng khen.' },
      { label: 'Cho khất sang tháng sau', effects: [{ deal: 'khat' }, { happy: 4, to: 'who' }], result: '“Tháng sau bán được tranh em gửi liền!”' },
      { label: 'Tiền mặt thôi em', lazy: true, effects: [{ happy: -6, to: 'who' }], result: '{ai} ôm tranh về phòng, buồn thiu.' },
    ],
  },
  // ----- V2 Bước 5: khu phố hẻm 47 (unlock: 'khuPho', từ Chương 2). { hood: n } đổi uy tín khu phố -----
  {
    id: 'hood-mec', title: 'Hàng xóm méc phường', who: 'none', unlock: 'khuPho', hoodBelow: 20, cooldown: 1, auto: true, weight: 3,
    say: 'Hàng xóm trong hẻm méc phường dãy trọ ồn ào, xả rác. Cán bộ phường xuống nhắc nhở, lập biên bản phạt 500.000đ.',
    effects: [{ money: -500000 }, { happy: -2, to: 'all' }],
  },
  {
    id: 'hood-nhau', title: 'Nhậu ồn khuya', who: 'any', unlock: 'khuPho', cooldown: 3, deadline: 3,
    say: '{ai} rủ bạn về nhậu, hát hò tới 12 giờ đêm. Nhà bên kia hẻm gõ cổng phàn nàn.',
    choices: [
      { label: 'Nhắc {ai} dẹp sớm', effects: [{ happy: -4, to: 'who' }, { happy: 2, to: 'neighbors' }], result: '{ai} lầm bầm dẹp bàn. Hẻm yên trở lại.' },
      { label: 'Qua xin lỗi, biếu hàng xóm giỏ trái cây', cost: 200000, effects: [{ money: -200000 }, { hood: 2 }], result: 'Hàng xóm nguôi giận: “Thôi, tụi nhỏ vui thì vui, lần sau nhỏ nhỏ chút.”' },
      { label: 'Kệ, nhậu thì ồn chút', lazy: true, effects: [{ happy: 2, to: 'who' }, { happy: -3, to: 'neighbors' }, { hood: -5 }], result: 'Cả hẻm mất ngủ. Sáng ra cô Tư kể chuyện này cho cả hẻm nghe.' },
    ],
  },
  {
    id: 'hood-xe-hem', title: 'Xe đậu chắn ngang hẻm', who: 'any', unlock: 'khuPho', cooldown: 3,
    say: 'Xe của bạn {ai} đậu chắn ngang hẻm, xe ba gác chở hàng cho cô Tư không vô được.',
    choices: [
      { label: 'Nhắc dời xe ngay', effects: [{ happy: -2, to: 'who' }, { close: { coTu: 2 } }], result: '{ai} chạy ra dời xe. Cô Tư cảm ơn.' },
      { label: 'Làm bảng “Không đậu xe chắn hẻm”', cost: 150000, effects: [{ money: -150000 }, { hood: 2 }], result: 'Bảng treo ngay cổng. Chú Bảy đi ngang gật gù.' },
      { label: 'Kệ', lazy: true, effects: [{ hood: -4 }, { close: { coTu: -5 } }], result: 'Xe ba gác phải lùi ra đầu hẻm. Cô Tư càm ràm cả buổi.' },
    ],
  },
  {
    id: 'hood-quyen-gop', face: 'chuBay', title: 'Chú Bảy đi quyên góp', who: 'none', unlock: 'khuPho', cooldown: 4,
    say: 'Chú Bảy cầm sổ ghé cổng: “Tổ dân phố quyên góp sửa đoạn cống đầu hẻm, mưa là ngập. Dãy trọ góp bao nhiêu tuỳ tâm nha.”',
    choices: [
      { label: 'Góp 1 triệu', cost: 1000000, effects: [{ money: -1000000 }, { hood: 8 }, { close: { chuBay: 6 } }], result: 'Chú Bảy ghi tên dãy trọ đầu sổ: “Quý hoá quá!”' },
      { label: 'Góp 300k', cost: 300000, effects: [{ money: -300000 }, { hood: 3 }, { close: { chuBay: 2 } }], result: 'Chú Bảy gật đầu ghi sổ.' },
      { label: 'Kẹt quá, để đợt sau', lazy: true, effects: [{ hood: -2 }], result: 'Chú Bảy đi qua nhà khác, mặt hơi buồn.' },
    ],
  },
  {
    id: 'hood-ngap-hem', face: 'coTu', title: 'Hẻm ngập, nhà cô Tư vô nước', who: 'none', unlock: 'khuPho', season: ['mua'], cooldown: 3,
    say: 'Mưa lớn, nước tràn vào nhà cô Tư với quán anh Sơn. Cô một mình bê đồ không xuể.',
    choices: [
      { label: 'Kêu người thuê qua phụ bê đồ', effects: [{ happy: -2, to: 'all' }, { hood: 6 }, { close: { coTu: 10 } }], result: 'Cả dãy xắn quần lội nước bê đồ. Cô Tư cảm động, kể khắp hẻm.' },
      { label: 'Cho mượn máy bơm', cost: 300000, effects: [{ money: -300000 }, { hood: 3 }, { close: { coTu: 5 } }], result: 'Máy bơm chạy ầm ầm, nước rút nhanh.' },
      { label: 'Lo phòng mình trước', lazy: true, effects: [{ close: { coTu: -3 } }], result: 'Cô Tư một mình bê đồ tới tối.' },
    ],
  },
  {
    id: 'hood-con-nit', title: 'Bóng bay vô sân', who: 'none', unlock: 'khuPho', cooldown: 4,
    say: 'Con nít trong hẻm đá banh, trái banh bay trúng chậu cây ở sân phơi, bể chậu.',
    choices: [
      { label: 'Trả banh, dặn chơi chỗ khác', effects: [{ hood: 1 }], result: 'Tụi nhỏ dạ ran rồi chạy mất. Mấy bà mẹ trong hẻm khen chủ trọ dễ tính.' },
      { label: 'Qua mách phụ huynh', effects: [{ hood: -1 }], result: 'Phụ huynh bồi thường chậu cây mà mặt không vui.' },
      { label: 'Giữ banh luôn', lazy: true, effects: [{ hood: -3 }], result: 'Tụi nhỏ đứng ngoài cổng khóc. Cả hẻm xì xào chủ trọ khó tính.' },
    ],
  },
  // ----- V2 Bước 6: Trọ Xanh và chú Hai Lúa (data/rival.js hẹn theo tháng sau khi mở) -----
  {
    id: 'tx-khai-truong', face: 'chuHai', title: 'Trọ Xanh khai trương', who: 'none', scheduled: true,
    say: 'Cuối hẻm treo băng rôn đỏ rực: “TRỌ XANH KHAI TRƯƠNG – phòng mới tinh, rẻ hơn 15%!”. Chú Hai Lúa, chủ Trọ Xanh, ghé cổng cười cười: “Làm ăn mà chủ trọ, ai rẻ người ta ở.”',
    choices: [
      { label: 'Mang giỏ trái cây qua chúc mừng', cost: 300000, effects: [{ money: -300000 }, { rival: { rel: 3 } }, { hood: 2 }], result: 'Chú Hai hơi bất ngờ: “Ờ… cảm ơn nghen.” Cả hẻm khen chủ trọ biết điều.' },
      { label: 'Giảm 100k tiền phòng cả dãy để giữ người', effects: [{ rentAll: -100000 }, { happy: 6, to: 'all' }], result: 'Người thuê mừng rỡ: “Chủ trọ chịu chơi ghê!” Ai cũng hứa ở lại.' },
      { label: 'Kệ, ai giỏi người đó thắng', lazy: true, effects: [{ rival: { rel: -1 } }], result: 'Chú Hai liếc dãy trọ một cái rồi đi về.' },
    ],
  },
  {
    id: 'tx-review-gia', title: 'Bài chê dãy trọ, nghi review giả', who: 'none', scheduled: true,
    say: 'Nhóm review có bài: “Dãy trọ này dơ, chủ trọ khó chịu, né gấp!”. Tài khoản mới lập hôm qua, chỉ đăng mỗi bài này. Người trong hẻm xì xào là người của Trọ Xanh.',
    choices: [
      { label: 'Tố lên nhóm, nhờ hàng xóm làm chứng', effects: [{ ifHood: 50,
        yes: [{ rival: { rep: -0.4, rel: -3 } }, { rep: 0.1 }, { result: 'Cô Tư, chú Bảy vô bình luận bênh dãy trọ. Cả nhóm quay ra chê Trọ Xanh chơi xấu.' }],
        no: [{ rep: -0.15 }, { rival: { rel: -3 } }, { result: 'Hàng xóm chưa ai đứng ra nói giùm. Người ta nói chủ trọ cãi cùn, bài chê còn nổi hơn. (Cần uy tín khu phố từ 50)' }] }] },
      { label: 'Im lặng, làm tốt thì người ta biết', lazy: true, effects: [{ rep: -0.1 }], result: 'Bài chê trôi dần. Mất chút tiếng, mà thôi.' },
      { label: 'Đăng bài chê lại Trọ Xanh', effects: [{ rep: -0.1 }, { rival: { rep: -0.2, rel: -5, mode: 'canh' } }, { hood: -2 }], result: 'Hai bên chửi nhau trên nhóm. Ai đọc cũng ngán cả hai. Chú Hai tuyên bố “chơi tới cùng”.' },
    ],
  },
  {
    id: 'tx-cau-khach', face: 'chuHai', title: 'Chú Hai đứng đầu hẻm câu khách', who: 'none', scheduled: true, deadline: 2,
    say: 'Người tới xem phòng dãy mình vừa vô hẻm là bị chú Hai kéo lại: “Qua bên chú coi nè, phòng mới, rẻ hơn!”',
    choices: [
      { label: 'Nhờ anh Sơn mời khách vô quán ngồi chờ', effects: [{ ifClose: ['anhSon', 50],
        yes: [{ close: { anhSon: 3 } }, { result: 'Khách ngồi quán anh Sơn, nghe anh kể dãy trọ mình tử tế, quay lại xem phòng.' }],
        no: [{ loseViewers: 1 }, { result: 'Anh Sơn chưa thân lắm, chỉ cười trừ. Mất một khách. (Cần thân anh Sơn từ 50)' }] }] },
      { label: 'Qua nói chuyện thẳng với chú Hai', effects: [{ ifRel: 0,
        yes: [{ rival: { rel: 1 } }, { result: 'Chú Hai gãi đầu: “Thôi được, chú đứng xa xa ra.”' }],
        no: [{ loseViewers: 2 }, { rival: { rel: -2 } }, { hood: -2 }, { result: 'Hai bên to tiếng giữa hẻm. Khách sợ quá bỏ đi luôn.' }] }] },
      { label: 'Kệ', lazy: true, effects: [{ loseViewers: 2 }], result: 'Mấy người xem phòng đi theo chú Hai mất.' },
    ],
  },
  {
    id: 'tx-bat-tay', face: 'chuHai', title: 'Chú Hai mời cà phê', who: 'none', scheduled: true,
    say: 'Chú Hai mời ra quán anh Sơn: “Giành khách hoài mệt quá chủ trọ. Hay mình bắt tay: bên nào hết phòng thì giới thiệu khách qua bên kia, khỏi giành nhau?”',
    choices: [
      { label: 'Bắt tay làm hoà', effects: [{ rival: { mode: 'hoa', rel: 5 } }, { hood: 3 }], result: 'Hai dãy trọ thành bạn làm ăn. Từ giờ chú Hai hết phòng là dẫn khách qua. Cả hẻm mừng.' },
      { label: 'Cạnh tranh tới cùng', effects: [{ rival: { mode: 'canh', rel: -3 } }], result: 'Chú Hai đứng dậy: “Vậy thì chơi tới cùng nha.” Từ giờ Trọ Xanh hạ giá liên tục, mà phòng cũng xuống cấp dần.' },
      { label: 'Để suy nghĩ thêm', lazy: true, effects: [], result: 'Chú Hai nhún vai: “Lúc nào nghĩ xong thì qua kiếm chú.”' },
    ],
  },
  // ----- V2 Bước 6: sự kiện lớn (data/events.js hẹn) -----
  {
    id: 'ev-metro-tin', face: 'coTu', title: 'Tin đồn metro!', who: 'none', scheduled: true, auto: true,
    say: 'Cô Tư hớt hải chạy qua: “Nghe gì chưa con? Sắp có tuyến metro làm ngay đầu đường! Giá nhà đất hẻm mình lên rồi đó!”',
    effects: [{ event: 'metroTin' }, { result: 'Giá hợp lý các phòng tăng 5%. Nghe nói năm sau metro thi công, bụi với ồn lắm.' }],
  },
  {
    id: 'ev-metro-thi-cong', title: 'Metro bắt đầu thi công', who: 'none', scheduled: true,
    say: 'Máy khoan, xe ủi rầm rầm đầu đường. Rào tôn dựng kín đầu hẻm, bụi bay vô tận trong hẻm. Thi công kéo dài nửa năm.',
    choices: [
      { label: 'Lắp kính + máy lọc không khí cả dãy', cost: 4000000, effects: [{ money: -4000000 }, { event: 'metroThiCong' }, { metro: 'purifier' }, { ongoing: { months: 6, v: -1, to: 'all', why: 'thi công metro' } }], result: 'Đóng cửa kính lại là đỡ bụi hẳn. Người thuê than ít hơn.' },
      { label: 'Nhờ chú Bảy xin ban quản lý dự án hỗ trợ', effects: [{ event: 'metroThiCong' }, { ifHood: 50,
        yes: [{ money: -1000000 }, { metro: 'purifier' }, { ongoing: { months: 6, v: -1, to: 'all', why: 'thi công metro' } }, { result: 'Chú Bảy đi xin giùm, dự án hỗ trợ 3 triệu. Mình bù thêm 1 triệu là đủ lắp kính với máy lọc cả dãy.' }],
        no: [{ ongoing: { months: 6, v: -3, to: 'all', why: 'thi công metro' } }, { result: 'Chú Bảy nói người ta chưa biết hẻm mình là ai, xin không được. Đành ráng chịu bụi. (Cần uy tín khu phố từ 50)' }] }] },
      { label: 'Ráng chịu', lazy: true, effects: [{ event: 'metroThiCong' }, { ongoing: { months: 6, v: -3, to: 'all', why: 'thi công metro' } }], result: 'Sáu tháng bụi bặm. Ai cũng ho, ai cũng than.' },
    ],
  },
  // ----- Chương 3: mùa metro thi công (js/systems/events.js hẹn, data/events.js metro). Thao tác riêng: { metro: 'purifier' | 'haGia' | 'locKhi' | 'poach' | 'worker' }
  {
    id: 'mt-cup-dien', title: 'Đào trúng cáp, cúp điện', who: 'none', scheduled: true,
    say: 'Máy xúc đầu đường đào trúng cáp điện. Cả hẻm tối thui, điện lực nói hai ngày mới nối lại.',
    choices: [
      { label: 'Thuê máy phát cho cả dãy', cost: 1500000, effects: [{ money: -1500000 }, { blackout: 2, gen: true }], result: 'Máy phát nổ giòn, dãy mình vẫn sáng đèn. Không ai than câu nào.' },
      { label: 'Ráng chịu hai ngày', lazy: true, effects: [{ blackout: 2 }, { happy: -4, to: 'all' }, { happy: -4, to: 'type:streamer' }, { happy: -4, to: 'type:van-phong' }],
        result: 'Hai ngày không điện. Mấy người làm online than trời: “Live đang hay mà sập nguồn!”',
        car: { label: 'Cho người thuê ra ô tô sạc điện thoại', effects: [{ blackout: 2 }, { happy: -2, to: 'all' }], result: 'Cả dãy xếp hàng ra ô tô sạc điện thoại. Cực mà vui, ai cũng cảm ơn.' } },
    ],
  },
  {
    id: 'mt-nut-tuong', title: 'Nứt tường phòng {phong}', who: 'any', groundOnly: true, scheduled: true,
    say: 'Máy ép cọc metro rung cả hẻm. Sáng ra {ai} chỉ vết nứt dài trên tường phòng {phong}: “Chủ trọ ơi, nhà có sập hông?”',
    choices: [
      { label: 'Tự kêu thợ sửa liền', cost: 2000000, effects: [{ money: -2000000 }, { happy: 2, to: 'who' }], result: 'Thợ trám xong trong buổi sáng, sơn lại phẳng lì, {ai} yên tâm hẳn.' },
      { label: 'Làm đơn đòi dự án bồi thường', effects: [{ ifHood: 50,
        yes: [{ money: 5000000 }, { money: -2000000 }, { result: 'Có chú Bảy ký xác nhận, dự án đền 5 triệu. Sửa hết 2 triệu, còn dư.' }],
        no: [{ dur: -15 }, { happy: -5, to: 'who' }, { money: 1000000 }, { result: 'Đơn nằm chờ cả tháng, cuối cùng dự án đền có 1 triệu. Cả tháng ở với vết nứt, {ai} ấm ức lắm. (Cần uy tín khu phố từ 50)' }] }] },
      { label: 'Kệ, nứt chút xíu thôi', lazy: true, effects: [{ dur: -15 }, { happy: -5, to: 'who' }], result: 'Vết nứt cứ dài ra. Đêm nào {ai} cũng ngó lên tường.' },
    ],
  },
  {
    id: 'mt-cong-nhan', title: 'Công nhân metro hỏi thuê ngắn hạn', who: 'none', scheduled: true,
    say: 'Anh Lực với anh Tâm, công nhân metro, hỏi thuê một phòng 3 tháng: “Tụi em trả trước luôn, giá cao hơn chút cũng được. Tụi em đi ca đêm, sáng mới về.”',
    choices: [
      { label: 'Cho thuê phòng trống (trả trước 3 tháng, giá +30%)', effects: [{ metro: 'worker' }], result: 'Hai anh dọn vô liền, đóng đủ 3 tháng tiền phòng. Hết công trình thì tự dọn đi.' },
      { label: 'Thôi, để dành khách lâu dài', lazy: true, effects: [], result: '“Dạ, phòng con để dành khách lâu dài.” Hai anh gật đầu, qua hỏi bên Trọ Xanh.' },
    ],
  },
  {
    id: 'mt-bui-phoi', title: 'Bụi bám đồ phơi', who: 'none', scheduled: true,
    say: 'Gió thổi bụi công trường bay vô sân phơi. Đồ mới giặt xong đã lấm tấm nâu. Cả dãy càm ràm.',
    choices: [
      { label: 'Mua lưới che sân phơi', cost: 800000, effects: [{ money: -800000 }, { happy: 1, to: 'all' }], result: 'Lưới xanh che kín sân phơi. Đồ khô sạch sẽ, cả dãy khen chủ trọ chu đáo.' },
      { label: 'Kệ, phơi trong phòng đi', lazy: true, effects: [{ happy: -5, to: 'trait:sach-se' }], result: 'Ai sạch sẽ thì giặt đi giặt lại, mặt nhăn như khỉ ăn ớt.' },
    ],
  },
  {
    id: 'mt-cam-duong', title: 'Phân luồng, shipper than', who: 'type:shipper', scheduled: true,
    say: 'Đầu hẻm rào kín, xe máy phải đi vòng ra tận chợ. {ai} than: “Mỗi đơn chạy thêm hai cây số, chủ trọ ơi!”',
    choices: [
      { label: 'Cho shipper gửi xe trong sân, khỏi tính tiền', effects: [{ happy: -1, to: 'all' }, { happy: 5, to: 'type:shipper' }], result: 'Shipper dắt xe vô sân, đi bộ ra đường lớn lấy hàng. Sân chật chút, người khác hơi khó chịu.' },
      { label: 'Thôi, ai cũng khổ như nhau', lazy: true, effects: [{ happy: -3, to: 'type:shipper' }], result: '{ai} thở dài, ngày nào cũng chạy vòng.' },
    ],
  },
  {
    id: 'mt-quy-hem', face: 'chuBay', title: 'Góp quỹ hẻm mùa metro', who: 'none', scheduled: true, unlock: 'khuPho',
    say: 'Chú Bảy đi từng nhà: “Bụi quá, tổ dân phố góp quỹ thuê người rửa đường mỗi tuần, làm mái che đầu hẻm. Nhà con góp bao nhiêu?”',
    choices: [
      { label: 'Góp 1 triệu', cost: 1000000, effects: [{ money: -1000000 }, { hood: 5 }], result: 'Chú Bảy ghi sổ, gật gù: “Vậy là được rồi con.”' },
      { label: 'Góp 3 triệu', cost: 3000000, effects: [{ money: -3000000 }, { hood: 10 }, { close: { coTu: 3, chuBay: 3 } }], result: 'Chú Bảy cảm động. Cô Tư nghe kể, đi khoe khắp hẻm: “Chủ trọ đó chịu chơi ghê!”' },
      { label: 'Không góp', lazy: true, effects: [{ hood: -3 }], result: 'Chú Bảy không nói gì, mà hẻm này ai cũng biết.' },
    ],
  },
  {
    id: 'mt-chu-hai-ha-gia', face: 'chuHai', title: 'Chú Hai thừa nước đục', who: 'none', scheduled: true,
    say: 'Chú Hai treo bảng mới: “TRỌ XANH CUỐI HẺM – KHÔNG BỤI – GIẢM 10%”. Người thuê bên mình nhìn qua, xì xào.',
    choices: [
      { label: 'Giảm 100k mỗi phòng tới hết mùa thi công', effects: [{ metro: 'haGia' }, { happy: 3, to: 'all' }], result: 'Người thuê mừng: “Chủ trọ biết điều ghê.” Không ai còn ngó qua Trọ Xanh.' },
      { label: 'Tặng mỗi phòng một máy lọc không khí (1tr/phòng)', effects: [{ metro: 'locKhi' }], result: 'Máy lọc chạy rì rì, phòng mát mà sạch. Người thuê khoe lên nhóm review luôn.' },
      { label: 'Kệ chú', lazy: true, effects: [{ metro: 'poach' }], result: 'Hai tháng tới ai đang buồn mà nghe chú Hai rủ là dễ qua bển lắm đó.' },
    ],
  },
  {
    id: 'mt-chu-hai-luoi', face: 'chuHai', title: 'Chú Hai rủ góp lưới che', who: 'none', scheduled: true,
    say: 'Chú Hai ghé qua: “Bụi quá con. Hai dãy mình góp tiền mua lưới che chung cho cả hẻm hông? Chú bỏ một nửa.”',
    choices: [
      { label: 'Góp 1 triệu với chú', cost: 1000000, effects: [{ money: -1000000 }, { hood: 3 }, { rival: { rel: 1 } }, { happy: 1, to: 'all' }], result: 'Lưới che giăng từ đầu hẻm tới cuối hẻm. Chú Hai cười: “Làm ăn chung vậy mới vui.”' },
      { label: 'Thôi chú, con kẹt', lazy: true, effects: [], result: 'Chú Hai gật đầu: “Ừ, để chú tự lo.”' },
    ],
  },
  {
    id: 'mt-dem-on', title: 'Đổ bê tông xuyên đêm', who: 'none', scheduled: true,
    say: 'Công trường đổ bê tông trụ cầu tới 3 giờ sáng. Xe bồn gầm rú, đèn pha rọi sáng trưng cả hẻm. Không ai ngủ được.',
    choices: [
      { label: 'Đi phản ánh với chú Bảy', effects: [{ ifHood: 40,
        yes: [{ happy: 2, to: 'all' }, { result: 'Chú Bảy lên phường nói một tiếng, công trường dời giờ đổ bê tông. Cả dãy ngủ ngon.' }],
        no: [{ happy: -3, to: 'all' }, { result: 'Chú Bảy nói chưa giúp được. Đêm nào cũng rầm rầm. (Cần uy tín khu phố từ 40)' }] }] },
      { label: 'Phát nút tai cho cả dãy', cost: 200000, effects: [{ money: -200000 }, { happy: -1, to: 'all' }], result: 'Nút tai bớt được chút. Mà ồn cỡ đó thì cũng ráng thôi.' },
      { label: 'Kệ, vài bữa là xong', lazy: true, effects: [{ happy: -3, to: 'all' }, { happy: -3, to: 'type:huu-tri' }, { happy: -3, to: 'type:gia-dinh' }], result: 'Mấy đêm liền không ai ngủ. Người già với con nít khổ nhất.' },
    ],
  },
  {
    id: 'mt-xong', face: 'chuBay', title: 'Metro dỡ rào!', who: 'none', scheduled: true,
    say: 'Sáng nay công trường dỡ rào tôn, đường mới trải nhựa phẳng lì. Cầu cạn đã nối xong, chỉ chờ ngày tàu chạy. Chú Bảy rủ cả hẻm dọn dẹp.',
    choices: [
      { label: 'Rủ cả hẻm dọn dẹp, nấu nồi chè', cost: 1000000, effects: [{ money: -1000000 }, { event: 'metroXong' }, { hood: 5 }, { happy: 3, to: 'all' }], result: 'Cả hẻm quét dọn, chiều ngồi ăn chè đậu xanh. Sáu tháng bụi bặm coi như qua.' },
      { label: 'Thôi, dọn dãy mình là được', lazy: true, effects: [{ event: 'metroXong' }], result: 'Hết bụi rồi. Người thuê thở phào.' },
    ],
  },
  {
    id: 'mt-moi-gioi', face: 'anhQuan', title: 'Môi giới hỏi mua dãy trọ', who: 'none', scheduled: true,
    say: 'Anh Quân môi giới đất ghé, đưa danh thiếp: “Metro sắp chạy, đất hẻm này lên giá từng ngày. Dãy {metro:tang} của mình bên em trả {metro:gia}, giá metro luôn đó. Chủ trọ tính sao?”',
    choices: [
      { label: 'Không bán đâu anh', effects: [{ happy: 3, to: 'all' }], result: 'Anh Quân cười: “Vậy em để danh thiếp đây.” Người thuê nghe được, mừng ra mặt: “Chủ trọ không bỏ tụi mình!”' },
      { label: 'Để em suy nghĩ', lazy: true, effects: [{ flag: 'moiGioi', value: true }], result: 'Anh Quân gật gù: “Năm sau em quay lại hỏi nữa nha. Giá còn lên nữa đó.”' },
    ],
  },
  {
    id: 'mt-tang-gia', face: 'coBa', faceOver: true, title: 'Tăng giá người cũ?', who: 'underpaid', scheduled: true,
    say: 'Cô Ba gọi: “Metro chạy rồi con, giá phòng ngoài kia lên hết. Dãy mình còn {metro:thap} đang trả thấp hơn giá mới nhiều. Con tính sao với người đang ở?”',
    choices: [
      { label: 'Tăng 10% người đang trả thấp', effects: [{ metro: 'raise' }], result: 'Mỗi tháng thu thêm được kha khá. Người bị tăng giá hơi buồn, người đang có hợp đồng thì chờ hết hạn mới tăng.' },
      { label: 'Giữ giá người cũ, người mới mới theo giá mới', effects: [{ happy: 3, to: 'all' }, { hood: 2 }, { flag: 'giuNghia', value: true }], result: 'Cô Ba cười: “Con làm chủ trọ có tâm ghê. Người ta nhớ ơn mình lâu lắm đó.”' },
      { label: 'Để con tính từng người', lazy: true, effects: [], result: 'Cô Ba dặn: “Ừ, con bấm vào từng người mà chỉnh giá nha. Đừng tăng gắt quá.”' },
    ],
  },
  {
    id: 'ev-metro-chay', title: 'Metro chạy rồi!', who: 'none', scheduled: true, auto: true,
    say: 'Tuyến metro khánh thành, ga cách hẻm năm phút đi bộ. Cả hẻm ra coi đoàn tàu chạy thử.',
    effects: [{ event: 'metroChay' }, { happy: 4, to: 'all' }, { result: 'Giá hợp lý +20% luôn. Người đi làm xa, người có tiền kéo tới hỏi phòng đông hơn.' }],
  },
  // ----- Chương 3 · Tầng 3 + sân thượng (KICH-BAN-CHUONG-3.md mục "Sân thượng") -----
  // 'nhau' = {ai} + tối đa 2 người thân với {ai} nhất (situations.js targets) · 'floor:2' = người ở tầng 3
  {
    id: 't3-nhau', title: 'Nhậu trên sân thượng', who: 'any', roof: 3, notType: ['huu-tri', 'gia-dinh'], cooldown: 3, minPeople: 3,
    say: '{ai} rủ mấy người trong dãy lên sân thượng nhậu, mở loa hát karaoke. 10 giờ đêm rồi mà còn rôm rả, mấy phòng tầng 3 nhắn than không ngủ được.',
    choices: [
      { label: 'Cho nhậu tới 11 giờ rồi dẹp', lazy: true, effects: [{ happy: 4, to: 'nhau' }, { happy: -2, to: 'floor:2' }], result: 'Cả bàn vui như Tết. Mấy phòng tầng 3 trằn trọc, sáng ra mắt thâm quầng.' },
      { label: 'Lên nhắc dẹp sớm', effects: [{ happy: -3, to: 'nhau' }], result: '{ai} lầm bầm dọn bàn: “Mới vô nhịp mà…” Tầng 3 ngủ ngon.' },
      { label: 'Nhập hội luôn, mang mồi từ tiệm', cost: 300000, effects: [{ money: -300000 }, { happy: 6, to: 'nhau' }, { rel: 1, to: 'nhau' }, { happy: -1, to: 'floor:2' }],
        result: 'Chủ trọ xách khô mực với đậu phộng lên. Cả bàn nể chủ trọ chịu chơi, 11 giờ tự dọn sạch sẽ.' },
    ],
  },
  // ----- Chương 3 Bước 4: căn hộ mini (js/systems/apartments.js) -----
  {
    id: 'ch-sinh-nhat', title: 'Sinh nhật con trong căn hộ', who: 'apt:gia-dinh', unlock: 'canHo', cooldown: 6,
    say: '{ai} làm sinh nhật cho bé trong căn hộ. Phòng khách rộng, bày được cả bàn tiệc nhỏ, bong bóng dán đầy tường. Cả nhà mời hết dãy qua ăn bánh kem.',
    choices: [
      { label: 'Góp quà, qua chung vui', cost: 300000, effects: [{ money: -300000 }, { happy: 4, to: 'who' }, { happy: 2, to: 'others' }, { rel: 1, to: 'neighbors' }],
        result: 'Chủ trọ xách bộ lego qua. Bé thổi nến, cả dãy hát chúc mừng sinh nhật rần rần. Mấy phòng bên cạnh lần đầu ngồi chung một bàn.' },
      { label: 'Nhắn chúc mừng, bận không qua', lazy: true, effects: [{ happy: -2, to: 'who' }], result: '{ai} đọc tin nhắn, cười gượng. Bàn tiệc dư hai ghế trống.' },
    ],
  },
  {
    id: 'ch-giay-to', title: 'Giấy tờ gia hạn visa', who: 'apt:nuoc-ngoai', unlock: 'canHo', cooldown: 6,
    say: '{ai} sắp gia hạn visa, cần hoá đơn tiền nhà với giấy xác nhận tạm trú, phải có tổ trưởng ký, đi dịch công chứng. Làm đủ thì mất cả buổi sáng với ít phí.',
    choices: [
      { label: 'Làm đủ, nhờ chú Bảy ký xác nhận', cost: 500000, effects: [{ money: -500000 }, { happy: 6, to: 'who' }],
        result: 'Chú Bảy ký xác nhận, hoá đơn tiền nhà đủ dấu đỏ. {ai} cảm ơn rối rít, khen chủ nhà “very professional”, hứa giới thiệu bạn bè.' },
      { label: 'Ký đại tờ giấy, phần còn lại tự lo', lazy: true, effects: [{ happy: -4, to: 'who' }, { apt: 'visaRisk' }],
        result: '{ai} tự chạy lòng vòng, thiếu một con dấu. Nếu không kịp gia hạn, tháng sau có khi phải về nước.' },
    ],
  },
  {
    id: 'ch-chuyen', title: 'Xin qua căn hộ', who: 'any', scheduled: true, still: 'Apts', unlock: 'canHo',
    say: '{ai} ở {phong} thấy chật quá, nhà sắp đông người. Thấy {canHo:ten} đang trống, {ai} hỏi qua thuê, giá {canHo:gia} mà xin bớt 10% vì là người quen.',
    choices: [
      { label: 'Cho qua, giá {canHo:giaMoi}', effects: [{ apt: 'move' }],
        result: '{ai} dọn qua căn hộ, mặt mày hớn hở. {phong} trống lại, dán giấy cho thuê.' },
      { label: 'Thôi, để căn hộ cho khách mới', lazy: true, effects: [{ happy: -3, to: 'who' }], result: '{ai} gật đầu, mà nhìn căn hộ trống hoài chắc tiếc lắm.' },
    ],
  },
  {
    id: 'ch-tach', face: 'coBa', title: 'Cô Ba hỏi chuyện căn hộ', who: 'none', scheduled: true, still: 'Apts', unlock: 'canHo',
    say: 'Cô Ba gọi: “{canHo:ten} trống hai tháng rồi con. Người tìm căn hộ kén lắm. Hay tách lại hai phòng cho dễ cho thuê, hay giảm giá chút?”',
    choices: [
      { label: 'Tách lại hai phòng', cost: 10000000, effects: [{ apt: 'split' }], result: 'Thợ vô xây lại vách. Tháng sau có lại hai phòng đơn.' },
      { label: 'Giảm 10% tới khi có người thuê', effects: [{ apt: 'cut' }], result: 'Giấy cho thuê ghi giá mới {canHo:giam}. Cô Ba: “Ừ, chịu bớt chút cho có khách.”' },
      { label: 'Cứ để vậy, chờ khách', lazy: true, effects: [], result: 'Cô Ba: “Ừ, con tính sao thì tính. Để trống là mất tiền đó nghen.”' },
    ],
  },
  {
    id: 'ev-mo-duong', face: 'chuBay', title: 'Phường mở rộng đường', who: 'none', scheduled: true,
    say: 'Phường cắm mốc mở rộng đường: cổng dãy trọ bị cắt vô 1 mét. Phường đưa bồi thường 20 triệu.',
    choices: [
      { label: 'Nhận bồi thường 20 triệu', effects: [{ money: 20000000 }, { event: 'moDuong' }], result: 'Thợ phường đập trụ cổng xây lùi vô 1 mét, bảng tên dời vô theo. Cổng nhỏ lại chút, mà có 20 triệu trong tay.' },
      { label: 'Làm đơn khiếu nại, nhờ cả hẻm ký tên', effects: [{ ifHood: 60,
        yes: [{ money: 5000000 }, { hood: 3 }, { result: 'Cả hẻm ký đơn ủng hộ. Phường dời mốc, cổng giữ nguyên, còn hỗ trợ 5 triệu sửa vỉa hè.' }],
        no: [{ money: 15000000 }, { event: 'moDuong' }, { result: 'Ít người ký đơn, khiếu nại không thành. Cổng vẫn bị cắt vô 1 mét, còn nhận bồi thường trễ, ít hơn. (Cần uy tín khu phố từ 60)' }] }] },
    ],
  },
  {
    id: 'ev-ngap', title: 'Ngập lịch sử!', who: 'none', scheduled: true,
    say: 'Mưa suốt đêm, triều cường lên. Nước ngập tới gối, tràn vô các phòng tầng trệt. Cả hẻm bì bõm, quán anh Sơn nước vô tới quầy.',
    choices: [
      { label: 'Lo người thuê xong, qua giúp cả hẻm', cost: 1500000, effects: [{ money: -1500000 }, { flood: true }, { happy: 3, to: 'all' }, { hood: 12 },
        { close: { coTu: 8, anhSon: 8, chuBay: 8 } }, { rep: 0.1 }], result: 'Chủ trọ lội nước khiêng đồ giúp từng nhà tới khuya. Cả hẻm nhớ ơn, kể mãi.' },
      { label: 'Bơm nước, kê đồ cho dãy mình', cost: 800000, effects: [{ money: -800000 }, { flood: true }, { happy: 1, to: 'all' }], result: 'Dãy mình rút nước nhanh. Hàng xóm nhìn qua, hơi buồn.' },
      { label: 'Đợi nước tự rút', lazy: true, effects: [{ flood: true }, { happy: -6, to: 'all' }, { hood: -2 }], result: 'Ba ngày nước mới rút. Đồ đạc ẩm mốc, người thuê than trời.' },
    ],
  },
  {
    id: 'ev-mat-dien', title: 'Mất điện cả tuần', who: 'none', scheduled: true,
    say: 'Trạm biến áp đầu hẻm cháy giữa mùa nóng. Điện lực báo sửa gần một tuần. Cả hẻm nóng như lò.',
    choices: [
      { label: 'Thuê máy phát điện cho cả dãy', cost: 3000000, effects: [{ money: -3000000 }, { blackout: 6, gen: true }, { happy: 4, to: 'all' }, { rep: 0.05 }], result: 'Cả hẻm tối thui, chỉ dãy mình sáng đèn. Người thuê khoe khắp nơi.' },
      { label: 'Phát mỗi phòng một quạt tích điện', cost: 1000000, effects: [{ money: -1000000 }, { blackout: 6 }, { happy: -2, to: 'all' }], result: 'Có quạt đỡ hơn chút. Tối vẫn phải thắp nến.' },
      { label: 'Ráng chịu', lazy: true, effects: [{ blackout: 6 }, { happy: -7, to: 'all' }], result: 'Một tuần nóng muốn xỉu. Có người ra quán anh Sơn ngủ nhờ.' },
    ],
  },
  // ----- Ki-ốt mặt bằng (bước B, js/systems/kiosk.js hẹn). {chuTiem} = chủ tiệm, {tiem} = tên tiệm. face: 'kiosk' = chân dung chủ tiệm.
  //   Thao tác riêng: { kiosk: 'cut' | 'raise', pct } giá mặt bằng ± · { kiosk: 'extend', months } gia hạn · { kiosk: 'quit' } tiệm bỏ ngang (mình giữ cọc)
  //   { kiosk: 'sidewalk', add } cho kê bàn ra hẻm, thu thêm · { kiosk: 'payDeposit' } trừ nợ vào cọc · { kiosk: 'calm', months } nhắc tiệm, bớt khói / ồn
  //   { kiosk: 'leaveEnd' } hết hạn thì dọn · { kioskChance: { dat, tb, e }, yes, no } rẽ nhánh theo tiệm đang đắt / bình thường / ế
  {
    id: 'ks-giam-gia', face: 'kiosk', title: '{chuTiem} xin giảm tiền mặt bằng', who: 'none', scheduled: true, deadline: 3,
    say: '“Chủ trọ ơi, mấy nay tiệm {tiem} ế quá, bán không đủ trả tiền mặt bằng. Bớt cho em chút đi, khá lên em trả lại như cũ.”',
    choices: [
      { label: 'Giảm 20%', effects: [{ kiosk: 'cut', pct: 0.2 }], result: '“Cảm ơn chủ trọ! Em ráng làm, có khách là em nhớ ơn.”' },
      { label: 'Giảm 10%', effects: [{ kiosk: 'cut', pct: 0.1 }, { kioskChance: { dat: 1, tb: 0.85, e: 0.6 },
        yes: [{ result: '“Thôi cũng được, em ráng thêm vài tháng.”' }],
        no: [{ kiosk: 'quit' }, { result: '“Bớt chút xíu vậy em cũng không trụ nổi.” Tiệm dọn đi luôn, bỏ lại tiền cọc.' }] }] },
      { label: 'Không giảm', lazy: true, effects: [{ kioskChance: { dat: 1, tb: 0.7, e: 0.35 },
        yes: [{ result: '“Dạ… vậy em ráng thêm.” Chủ tiệm buồn thấy rõ.' }],
        no: [{ kiosk: 'quit' }, { result: 'Sáng hôm sau cửa cuốn kéo xuống, dán giấy “Nghỉ bán”. Tiệm bỏ ngang, mình giữ tiền cọc.' }] }] },
    ],
  },
  {
    id: 'ks-gia-han', face: 'kiosk', title: '{chuTiem} muốn gia hạn sớm', who: 'none', scheduled: true, deadline: 3,
    say: '“Tiệm {tiem} đang đông khách quá chủ trọ ơi! Em muốn ký thêm 12 tháng luôn cho chắc, khỏi lo ai giành.”',
    choices: [
      { label: 'Gia hạn 12 tháng, giá cũ', effects: [{ kiosk: 'extend', months: 12 }], result: 'Hai bên ký thêm 12 tháng. Chủ tiệm cười tít mắt.' },
      { label: 'Gia hạn nhưng tăng giá 15%', effects: [{ kioskChance: { dat: 0.85, tb: 0.5, e: 0.2 },
        yes: [{ kiosk: 'extend', months: 12 }, { kiosk: 'raise', pct: 0.15 }, { result: '“Thôi được, tiệm đang đắt, em chịu.” Ký thêm 12 tháng, giá mới.' }],
        no: [{ result: '“Tăng vậy em hổng kham nổi. Thôi hết hợp đồng rồi tính.”' }] }] },
      { label: 'Để hết hợp đồng rồi tính', lazy: true, effects: [], result: '“Dạ, vậy gần hết hạn em hỏi lại.”' },
    ],
  },
  {
    id: 'ks-het-han', face: 'kiosk', title: 'Hợp đồng tiệm {tiem} sắp hết', who: 'none', scheduled: true, deadline: 5,
    say: '“Cuối tháng này hết hợp đồng rồi chủ trọ. Em muốn thuê tiếp, mình tính sao?”',
    choices: [
      { label: 'Gia hạn 12 tháng, giá cũ', lazy: true, effects: [{ kiosk: 'extend', months: 12 }], result: 'Ký thêm 12 tháng. Tiệm vẫn mở như cũ.' },
      { label: 'Gia hạn, tăng giá 15%', effects: [{ kioskChance: { dat: 0.9, tb: 0.55, e: 0.15 },
        yes: [{ kiosk: 'extend', months: 12 }, { kiosk: 'raise', pct: 0.15 }, { result: '“Dạ, em chịu giá mới.” Ký thêm 12 tháng.' }],
        no: [{ kiosk: 'leaveEnd' }, { result: '“Giá đó em làm không nổi. Hết tháng em dọn.”' }] }] },
      { label: 'Không gia hạn, tìm tiệm khác', effects: [{ kiosk: 'leaveEnd' }], result: '“Dạ, vậy hết tháng em dọn đi. Cảm ơn chủ trọ thời gian qua.”' },
    ],
  },
  {
    id: 'ks-lan-hem', face: 'kiosk', title: '{chuTiem} xin kê bàn ra hẻm', who: 'none', scheduled: true, deadline: 3,
    say: '“Khách đông mà tiệm chật quá. Cho em kê thêm vài bộ bàn ghế nhựa ra hẻm nha, em trả thêm 300k mỗi tháng.”',
    choices: [
      { label: 'Cho kê, thu thêm 300k', effects: [{ kiosk: 'sidewalk', add: 300000 }, { hood: -3 }, { close: { chuBay: -5 } }],
        result: 'Bàn ghế bày ra hẻm, khách ngồi kín. Chú Bảy đi ngang nhíu mày: “Lấn hẻm vậy coi chừng phường nhắc nha.”' },
      { label: 'Không cho, giữ hẻm thông thoáng', lazy: true, effects: [{ hood: 1 }], result: '“Dạ, vậy thôi em xếp gọn trong tiệm.” Chú Bảy khen chủ trọ biết điều.' },
    ],
  },
  {
    id: 'ks-phan-nan', title: '{ai} than tiệm {tiem}', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} qua gõ cửa: “Tiệm {tiem} khói với ồn quá chủ trọ ơi, sáng nào em cũng bị đánh thức!”',
    choices: [
      { label: 'Nhắc chủ tiệm làm gọn, bớt ồn', effects: [{ kioskChance: { dat: 0.5, tb: 0.75, e: 0.9 },
        yes: [{ kiosk: 'calm', months: 3 }, { happy: 3, to: 'who' }, { result: 'Chủ tiệm gật đầu, lắp thêm quạt hút khói, dời giờ mở cửa trễ chút. {ai} đỡ hơn nhiều.' }],
        no: [{ happy: 1, to: 'who' }, { result: 'Chủ tiệm ậm ừ cho qua: “Đông khách quá chị ơi, ráng chịu chút.” Đâu lại vào đấy.' }] }] },
      { label: 'Giảm 100k tiền phòng cho {ai}', effects: [{ rent: -100000 }, { happy: 6, to: 'who' }], result: '{ai} nguôi giận: “Thôi được, có bù chút cũng đỡ.”' },
      { label: 'Kệ', lazy: true, effects: [{ happy: -4, to: 'who' }], result: '{ai} đóng cửa cái rầm.' },
    ],
  },
  {
    id: 'ks-no-don', face: 'kiosk', title: '{chuTiem} xin khất tiền mặt bằng', who: 'none', scheduled: true, deadline: 3,
    say: '“Tháng trước em còn nợ, tháng này tiệm lại ế. Cho em khất thêm tháng nữa nha chủ trọ…”',
    choices: [
      { label: 'Cho khất thêm', lazy: true, effects: [], result: '“Em cảm ơn, tháng sau em trả gộp hết.”' },
      { label: 'Trừ vào tiền cọc', effects: [{ kiosk: 'payDeposit' }], result: 'Trừ nợ vào cọc. Chủ tiệm lo phải nộp lại cọc, mặt buồn hiu.' },
      { label: 'Đòi gấp, không trả thì dọn', effects: [{ kioskChance: { dat: 0.9, tb: 0.6, e: 0.35 },
        yes: [{ kiosk: 'payCash' }, { result: 'Chủ tiệm chạy vay mượn, trả đủ tiền nợ trong ngày.' }],
        no: [{ kiosk: 'quit' }, { result: '“Em hết tiền thật rồi.” Tiệm dọn đi, mình giữ cọc bù nợ.' }] }] },
    ],
  },
  // ----- Cho thuê chỗ trống quanh dãy (js/systems/spots.js hẹn). face 'ct:<chỗ>' = người tới hỏi; chữ {ct:<chỗ>:ai|ben|gia|giaCao|thang|hieuUng|loi|ten}
  //   Thao tác: { spot: '<chỗ>', op: 'accept' (mul) | 'decline' | 'night' (add) | 'torn' | 'fix' | 'cancel' } · { spotHaggle: '<chỗ>', yes, no }
  {
    id: 'ct-bien', face: 'ct:bien', title: 'Có người hỏi treo biển quảng cáo', who: 'none', scheduled: true, deadline: 3,
    say: '“Chào chủ trọ! {ct:bien:loi}.” {ct:bien:ben} trả {ct:bien:gia} một tháng, ký {ct:bien:thang} tháng. ({ct:bien:hieuUng})',
    choices: [
      { label: 'Đồng ý, {ct:bien:gia}/tháng', effects: [{ spot: 'bien', op: 'accept' }], result: 'Hai bên bắt tay. Cuối tháng tự thu tiền {ct:bien:ten}.' },
      { label: 'Đòi {ct:bien:giaCao}/tháng', effects: [{ spotHaggle: 'bien',
        yes: [{ spot: 'bien', op: 'accept', mul: 1.3 }, { result: '“Thôi được, chủ trọ khéo nói ghê.” Chốt giá cao.' }],
        no: [{ spot: 'bien', op: 'decline' }, { result: '“Giá đó bên em không chịu nổi, thôi em hỏi chỗ khác.”' }] }] },
      { label: 'Từ chối', lazy: true, effects: [{ spot: 'bien', op: 'decline', keep: true }], result: '“Dạ, vậy khi nào chủ trọ đổi ý thì gọi em.”' },
    ],
  },
  {
    id: 'ct-xe', face: 'ct:xe', title: 'Chị bán bánh mì hỏi đậu xe trước cổng', who: 'none', scheduled: true, deadline: 3,
    say: '“Chào chủ trọ! {ct:xe:loi}.” {ct:xe:ben} trả {ct:xe:gia} một tháng, ký {ct:xe:thang} tháng. ({ct:xe:hieuUng})',
    choices: [
      { label: 'Đồng ý, {ct:xe:gia}/tháng', effects: [{ spot: 'xe', op: 'accept' }], result: 'Hai bên bắt tay. Cuối tháng tự thu tiền {ct:xe:ten}.' },
      { label: 'Đòi {ct:xe:giaCao}/tháng', effects: [{ spotHaggle: 'xe',
        yes: [{ spot: 'xe', op: 'accept', mul: 1.3 }, { result: '“Thôi được, chủ trọ khéo nói ghê.” Chốt giá cao.' }],
        no: [{ spot: 'xe', op: 'decline' }, { result: '“Giá đó bên em không chịu nổi, thôi em hỏi chỗ khác.”' }] }] },
      { label: 'Từ chối', lazy: true, effects: [{ spot: 'xe', op: 'decline', keep: true }], result: '“Dạ, vậy khi nào chủ trọ đổi ý thì gọi em.”' },
    ],
  },
  {
    id: 'ct-angten', face: 'ct:angten', title: 'Nhà mạng hỏi dựng cột ăng-ten', who: 'none', scheduled: true, deadline: 3,
    say: '“Chào chủ trọ! {ct:angten:loi}.” {ct:angten:ben} trả {ct:angten:gia} một tháng, ký {ct:angten:thang} tháng. ({ct:angten:hieuUng})',
    choices: [
      { label: 'Đồng ý, {ct:angten:gia}/tháng', effects: [{ spot: 'angten', op: 'accept' }], result: 'Hai bên bắt tay. Cuối tháng tự thu tiền {ct:angten:ten}.' },
      { label: 'Đòi {ct:angten:giaCao}/tháng', effects: [{ spotHaggle: 'angten',
        yes: [{ spot: 'angten', op: 'accept', mul: 1.3 }, { result: '“Thôi được, chủ trọ khéo nói ghê.” Chốt giá cao.' }],
        no: [{ spot: 'angten', op: 'decline' }, { result: '“Giá đó bên em không chịu nổi, thôi em hỏi chỗ khác.”' }] }] },
      { label: 'Từ chối', lazy: true, effects: [{ spot: 'angten', op: 'decline', keep: true }], result: '“Dạ, vậy khi nào chủ trọ đổi ý thì gọi em.”' },
    ],
  },
  {
    id: 'ct-xe-toi', face: 'ct:xe', title: 'Chị Thắm xin bán thêm buổi tối', who: 'none', scheduled: true, deadline: 3,
    say: '“Buổi sáng bán đắt quá chủ trọ ơi. Cho chị bán thêm buổi tối, từ 5 giờ chiều tới 9 giờ, chị gửi thêm 200k mỗi tháng nha.”',
    choices: [
      { label: 'Cho bán tối, thu thêm 200k', effects: [{ spot: 'xe', op: 'night', add: 200000 }], result: 'Tối tối trước cổng có xe bánh mì, đèn sáng trưng. Phòng sát cổng than ồn thêm.' },
      { label: 'Thôi, buổi sáng thôi', lazy: true, effects: [], result: '“Dạ, vậy chị bán sáng như cũ.”' },
    ],
  },
  {
    id: 'ct-bien-rach', face: 'ct:bien', title: 'Gió làm rách biển quảng cáo', who: 'none', scheduled: true, deadline: 3,
    say: 'Đêm qua mưa giông, tấm biển quảng cáo trên mái rách một mảng, bay phần phật. Bên quảng cáo hẹn tuần sau mới cho người tới.',
    choices: [
      { label: 'Gọi thợ vá liền', cost: 300000, effects: [{ money: -300000 }, { spot: 'bien', op: 'fix' }], result: 'Thợ leo lên vá lại gọn gàng. Bên quảng cáo cảm ơn.' },
      { label: 'Kệ, đợi bên kia tới sửa', lazy: true, effects: [{ spot: 'bien', op: 'torn' }, { rep: -0.05 }, { happy: -1, to: 'all' }], result: 'Tấm biển rách bay phần phật cả tuần. Người đi ngang chỉ trỏ.' },
    ],
  },
  {
    id: 'ct-angten-don', title: '{ai} phản đối cột ăng-ten', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} cầm tờ giấy qua: “Chủ trọ ơi, cột sóng ngay trên đầu, tối nào cũng nhức đầu. Mấy người trong dãy ký tên hết rồi nè, gỡ đi được hông?”',
    choices: [
      { label: 'Gỡ cột (phạt 5 triệu)', effects: [{ spot: 'angten', op: 'cancel' }, { happy: 5, to: 'all' }], result: 'Thợ nhà mạng tới tháo cột. Cả dãy thở phào.' },
      { label: 'Giảm 100k tiền phòng cho {ai}', effects: [{ rent: -100000 }, { happy: 4, to: 'who' }], result: '{ai} lẩm bẩm: “Thôi, có bù chút cũng được.”' },
      { label: 'Giải thích là sóng không độc', effects: [{ chance: 0.5, yes: [{ happy: 2, to: 'who' }, { result: '{ai} đọc bài báo chủ trọ đưa, gật gù yên tâm hơn.' }], no: [{ happy: -3, to: 'who' }, { result: '“Nói vậy ai tin!” {ai} giận bỏ về.' }] }] },
      { label: 'Kệ', lazy: true, effects: [{ happy: -6, to: 'who' }], result: '{ai} xé tờ đơn, đóng cửa cái rầm.' },
    ],
  },
  // ----- Chơi hụi với cô Tư (js/systems/hui.js hẹn). Chữ {hui:hot | cuoi | gop | mat | tin | p1}
  //   Thao tác: { hui: 'join', size } · { hui: 'decline' } · { hui: 'take' } · { huiTrue: true, yes, no } (tin đồn thật hay bậy)
  {
    id: 'hui-moi', face: 'coTu', title: 'Cô Tư rủ chơi hụi', who: 'none', scheduled: true, deadline: 4,
    say: '“Con ơi, cô mở dây hụi 10 phần nè, mỗi tháng góp một ít. Cần tiền gấp thì hốt trước, hốt càng trễ càng lời. Góp 500k thì hốt được khoảng {hui:p1} đó!”',
    choices: [
      { label: 'Góp 500k mỗi tháng', effects: [{ hui: 'join', size: 500000 }], result: '“Được, cô ghi tên con vô sổ. Cuối tháng góp nha.”' },
      { label: 'Góp 1 triệu mỗi tháng', effects: [{ hui: 'join', size: 1000000 }], result: '“Chơi lớn ha! Cô ghi tên con vô sổ.”' },
      { label: 'Góp 2 triệu mỗi tháng', effects: [{ hui: 'join', size: 2000000 }], result: '“Trời, chủ trọ có của ăn của để rồi nha! Cô ghi liền.”' },
      { label: 'Thôi, con chưa chơi', lazy: true, effects: [{ hui: 'decline' }], result: '“Ừ, khi nào muốn thì nói cô.”' },
    ],
  },
  {
    id: 'hui-tin-don', face: 'coTu', title: 'Tin đồn trong dây hụi', who: 'none', scheduled: true, deadline: 3,
    say: 'Cô Tư ghé, nói nhỏ: “{hui:tin}” Hốt bây giờ nhận {hui:hot}, ráng đợi hốt cuối được {hui:cuoi}.',
    choices: [
      { label: 'Hốt ngay, nhận {hui:hot}', effects: [{ hui: 'take' }], result: 'Cô Tư đếm tiền đưa liền. Chắc ăn rồi, có điều nhận ít hơn.' },
      { label: 'Mua bánh qua hỏi kỹ cô Tư', cost: 200000, effects: [{ money: -200000 }, { huiTrue: true,
        yes: [{ result: 'Cô Tư thở dài: “Thiệt đó con, cô cũng đang lo. Con tính sao thì tính sớm nha.” (Muốn hốt: Nâng cấp → Kiếm thêm)' }],
        no: [{ result: 'Cô Tư cười: “Đồn bậy thôi con, người ta mới trả xong nợ hôm qua. Yên tâm đi.”' }] }] },
      { label: 'Ở lại, tin cô Tư', lazy: true, effects: [], result: '“Ừ, cô cũng mong là đồn bậy.”' },
    ],
  },
  {
    id: 'hui-be', face: 'coTu', title: 'Bể hụi!', who: 'none', scheduled: true, auto: true, effects: [],
    say: 'Cô Tư chạy qua, mặt tái mét: “Con ơi, người trong dây ôm tiền trốn rồi, dây hụi bể! Cô xin lỗi con…” Mất {hui:mat} tiền đã góp.',
  },
  {
    id: 'hui-be-hot', face: 'coTu', title: 'Dây hụi bể', who: 'none', scheduled: true, auto: true, effects: [],
    say: 'Cô Tư buồn rầu: “Dây hụi bể rồi con. Mà may con đã hốt rồi, khỏi góp tiếp.” Coi như lời được một khoản.',
  },
  // ----- Chương 4: dãy thứ hai (js/systems/branch.js). Bàn giao: chủ cũ dặn dò lúc mình tới dãy vừa sang tên -----
  {
    id: 'c4-vay', face: 'chiHang', title: 'Chị Hằng ngân hàng ghé', who: 'none', scheduled: true,
    say: 'Chị Hằng ghé ngồi uống ly cà phê: “Em nghe Cô Ba nói chuyện sang thêm dãy trọ. Bên chị cho vay tới 150 triệu, mỗi tháng trả 7,5 triệu thôi. Em ưng dãy nào thì bấm vay ở thẻ sang lại, chị lo hồ sơ liền.”',
    choices: [
      { label: 'Dạ, em đi xem dãy rồi tính', lazy: true, effects: [{ flag: 'c4Vay', value: 'ok' }], result: 'Chị Hằng cười: “Ừ, xem kỹ nha em. Rẻ quá thì coi chừng có chuyện, mắc quá thì coi chừng lỗ.”' },
      { label: 'Em ráng tự bỏ tiền, đỡ nợ', effects: [{ flag: 'c4Vay', value: 'tu' }], result: 'Chị Hằng gật gù: “Vậy cũng hay. Mà kẹt thì cứ gọi chị, hồ sơ chị để sẵn đó.”' },
    ],
  },
  {
    id: 'c4-ban-giao-dh', face: 'coLien', title: 'Cô Liên bàn giao Làng Đại Học', who: 'none', scheduled: true,
    say: 'Cô Liên đưa chùm chìa khoá, dặn nhỏ: “Có hai đứa sinh viên nghèo cô cho ở rẻ mấy năm nay. Học giỏi mà nhà khó. Con thương tụi nó giùm cô nha.”',
    choices: [
      { label: 'Dạ, con giữ giá rẻ cho hai bạn', effects: [{ c4: 'giuRe' }], result: 'Hai bạn mừng rơi nước mắt. Cô Liên nắm tay: “Cô yên tâm đi Úc rồi.” Tiếng lành đồn trong xóm trọ sinh viên.' },
      { label: 'Con lên giá từ từ trong 3 tháng', lazy: true, effects: [{ c4: 'lenDan' }], result: 'Cô Liên gật đầu: “Vậy cũng được, từ từ cho tụi nó xoay.” Mỗi tháng giá nhích lên một chút tới giá thường.' },
      { label: 'Con lên giá thường luôn', effects: [{ c4: 'lenLien' }], result: 'Cô Liên thở dài. Hai bạn buồn hẳn, ngồi tính lại tiền ăn cả tối.' },
    ],
  },
  {
    id: 'c4-ban-giao-kcn', face: 'chuTam', title: 'Chú Tâm bàn giao Khu Công Nghiệp', who: 'none', scheduled: true,
    say: 'Chú Tâm giao sổ sách, gãi đầu: “Phòng K3 nợ hai tháng rồi con. Nó bị nhà máy cho nghỉ, đang kiếm việc. Con tính sao tính, chú không nỡ đuổi.”',
    choices: [
      { label: 'Xoá nợ cho người ta làm lại', effects: [{ c4: 'xoaNo' }], result: 'Người phòng K3 cúi đầu cảm ơn mãi. Cả dãy công nhân nhìn chủ mới bằng con mắt khác hẳn.' },
      { label: 'Cho trả góp trong 3 tháng', lazy: true, effects: [{ c4: 'traGop' }], result: 'Phòng K3 hứa mỗi tháng góp một phần. Chú Tâm cười: “Vậy là phải đạo.”' },
      { label: 'Mời dọn đi, con cần người trả đủ', effects: [{ c4: 'doiDon' }], result: 'Phòng K3 lẳng lặng gom đồ. Công nhân trong dãy xì xào chủ mới khó quá.' },
    ],
  },
  {
    id: 'c4-ban-giao-tt', face: 'anhVinh', title: 'Anh Vinh bàn giao Phố Trung Tâm', who: 'none', scheduled: true,
    say: 'Anh Vinh lướt điện thoại: “Dãy này anh cho thuê qua app, review trên mạng hơi tệ. Ống nước rỉ, sơn tróc, máy lạnh kêu. Em lo sửa nha, khách phố khó lắm.”',
    choices: [
      { label: 'Sửa ngay một lượt (15 triệu)', effects: [{ c4: 'suaNgay' }], result: 'Thợ vô làm ba ngày liền. Phòng sáng sủa hẳn, người thuê chụp hình khoe lên mạng.' },
      { label: 'Sửa từ từ, hư đâu sửa đó', lazy: true, effects: [{ c4: 'suaTuTu' }], result: 'Mình hứa với người thuê sẽ sửa dần. Họ gật gù, chờ coi.' },
      { label: 'Kệ, còn ở được mà', effects: [{ c4: 'ke' }], result: 'Vài hôm sau có bài chê trên mạng: “Chủ mới cũng y chang chủ cũ.”' },
    ],
  },
  // Trọ Xanh (Bước 2C): chú Hai bàn giao, vài ngày sau cả hẻm tiễn chú về quê
  {
    id: 'c4-ban-giao-tx', face: 'chuHai', title: 'Chú Hai bàn giao Trọ Xanh', who: 'none', scheduled: true,
    say: 'Chú Hai đưa chùm chìa khoá, vỗ vai: “Sáu phòng này chú xây bằng tiền dành dụm cả đời. Chú đi rồi con giữ giùm cái tên Trọ Xanh nha.”',
    choices: [
      { label: 'Dạ, con giữ tên Trọ Xanh', lazy: true, effects: [{ c4: 'giuTen' }], result: 'Chú Hai cười híp mắt: “Vậy là chú yên tâm rồi.” Người thuê cũ nghe vậy cũng mừng, khỏi đổi địa chỉ.' },
      { label: 'Con đổi tên "Dãy Trọ Cô Ba 2"', effects: [{ c4: 'doiTen' }], result: 'Chú Hai hơi buồn mà gật đầu: “Ừ, dãy của con mà.” Bảng mới treo lên. Khách nhìn tên là biết của chủ dãy đầu hẻm.' },
    ],
  },
  {
    id: 'tx-tien-chu-hai', face: 'chuHai', title: 'Tiễn chú Hai về quê', who: 'none', scheduled: true,
    say: 'Sáng nay chú Hai xách giỏ đồ ra đầu hẻm đón xe về quê. Cô Tư, chú Bảy, anh Sơn ra đứng tiễn. Chú Hai nhìn qua mình: “Hồi đó giành khách với con, giờ nghĩ lại thấy vui. Ráng làm ăn nha con.”',
    choices: [
      { label: 'Tặng chú món quà', cost: 2000000, effects: [{ money: -2000000 }, { hood: 3 }, { c4: 'tien' }, { flag: 'haiTien', value: 'qua' }], result: 'Chú Hai cầm hộp quà, mắt đỏ hoe: “Bày đặt quá con.” Cả hẻm khen chủ trọ biết điều.' },
      { label: 'Đãi bữa cơm chia tay', cost: 5000000, effects: [{ money: -5000000 }, { hood: 5 }, { c4: 'tien', all: 3 }, { flag: 'haiTien', value: 'com' }], result: 'Tối đó cả hẻm ngồi kín vỉa hè, người thuê hai dãy góp thêm món. Chú Hai hát một bài cải lương, ai cũng vỗ tay.' },
      { label: 'Bắt tay chào chú', lazy: true, effects: [{ c4: 'tien' }], result: 'Chú Hai nắm chặt tay: “Có dịp về quê chú chơi nha.” Xe chạy, đầu hẻm vắng hẳn.' },
    ],
  },
  // Quán ốc chú Hai (KICH-BAN-QUAN-OC.md, js/systems/oc.js): tiễn chú về quê được một tháng, chú quay lại hẻm rủ mở quán ốc trước Trọ Xanh
  {
    id: 'oc-chu-hai-ve', face: 'chuHai', title: 'Chú Hai về lại hẻm', who: 'none', scheduled: true, still: 'Oc',
    say: 'Chú Hai xách cái chảo gang to tướng đứng trước cổng Trọ Xanh, cười hề hề: “Ở quê 8 giờ tối cả xóm ngủ, chú chịu hổng nổi. Trọ chú bán cho con rồi, chứ cái chảo chú chưa bán. Tối tối chú bày bàn ra vỉa hè bán ốc, con hùn với chú hông? Lời chia đôi, rảnh thì con ra phụ bưng.”{oc:hunNho}',
    choices: [
      { label: 'Hùn với chú ({oc:hun})', effects: [{ oc: 'hun' }], result: 'Chú Hai vỗ đùi: “Chốt! Chiều nay chú đi chợ mối lấy ốc.” Từ 17h, bàn ghế nhựa ra vỉa hè trước Trọ Xanh. Bấm quán ốc trên hẻm để vào phụ bán.' },
      { label: 'Cho chú thuê chỗ (2tr/tháng)', effects: [{ oc: 'thue' }], result: 'Chú Hai gật gù: “Vậy cũng được, chú tự lo hết, cuối tháng chú gửi tiền chỗ.” Chú tự bán tới 23h, mình ghé ngồi xem.' },
      { label: 'Để con tính đã', lazy: true, effects: [{ oc: 'cho' }], result: 'Chú Hai cười: “Ừ, con tính đi. Chú ở nhờ nhà cô Tư, tháng sau chú hỏi lại.”' },
    ],
  },
  // Bán dãy Bước 2 (KICH-BAN-BAN-DAY.md): mua lại Trọ Xanh, chú Hai (vẫn bán ốc trong hẻm cho chủ cũ) hỏi hùn lại từ đầu
  {
    id: 'oc-chu-hai-lai', face: 'chuHai', title: 'Chú Hai hỏi hùn lại', who: 'none', scheduled: true, still: 'Oc',
    say: 'Chú Hai khiêng cái chảo gang qua, cười hề hề: “Con mua lại Trọ Xanh hả? Chú bán cho chủ kia mấy tháng, khách quen hỏi con hoài. Giờ con về rồi, mình hùn lại từ đầu hông? Bàn ghế chú dẹp bớt, mình sắm lại từ từ. Lời chia đôi như hồi đó.”',
    choices: [
      { label: 'Hùn lại với chú ({oc:hun})', effects: [{ oc: 'hun' }], result: 'Chú Hai vỗ đùi: “Vậy mới là con chớ!” Từ 17h, bàn ghế nhựa lại ra vỉa hè trước Trọ Xanh. Bấm quán ốc trên hẻm để vào phụ bán.' },
      { label: 'Cho chú thuê chỗ (2tr/tháng)', effects: [{ oc: 'thue' }], result: 'Chú Hai gật gù: “Ừ, chú tự lo, cuối tháng chú gửi tiền chỗ.”' },
      { label: 'Để con tính đã', lazy: true, effects: [{ oc: 'cho' }], result: 'Chú Hai cười: “Ừ, con tính đi. Chú vẫn bày trước cửa, tháng sau chú hỏi lại.”' },
    ],
  },
  // Quán ốc Bước 3: người thuê hẻm 47 / Trọ Xanh xin làm thêm buổi tối (js/systems/oc-staff.js askCheck, { oc: 'lamThem' | 'khongLamThem' })
  {
    id: 'oc-lam-them', title: 'Xin làm thêm ở quán ốc', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} đứng ngó quán ốc một hồi rồi lại gần: “Chủ trọ ơi, tối nào em cũng thấy chú Hai chạy muốn hụt hơi. Quán mình thiếu người {oc:viec}, cho em phụ buổi tối nha? Trừ vô tiền phòng giùm em, chừng {oc:tien} một tháng thôi.”',
    choices: [
      { label: 'Nhận, trừ vào tiền phòng', effects: [{ oc: 'lamThem' }], result: '{ai} xắn tay áo: “Tối nay em ra liền!” Chú Hai gật gù: “Có đứa nhỏ phụ, chú đỡ biết bao nhiêu.” Lương trừ vào lời trước khi chia với chú.' },
      { label: 'Thôi, em nghỉ ngơi đi', lazy: true, effects: [{ oc: 'khongLamThem' }], result: '{ai} gãi đầu: “Dạ, vậy thôi.” Hơi buồn chút.' },
    ],
  },
  // Quán ốc Bước 4: anh Sơn (cà phê đầu hẻm) thấy tối quán vắng vì quán ốc, rủ bán chung (js/systems/oc.js sonCheck, { oc: 'sonChung' | 'sonKhong' | 'sonCho' })
  {
    id: 'oc-anh-son', face: 'anhSon', title: 'Anh Sơn qua nói chuyện', who: 'none', scheduled: true, deadline: 3,
    say: 'Anh Sơn xách ly cà phê đá qua, ngồi xuống bậc thềm: “Quán ốc bên em đông thiệt. Mà từ hồi đó tối cà phê anh vắng hoe, khách ra ăn ốc hết. Hay vầy: khách ăn ốc muốn uống nước thì kêu bên anh, anh chạy qua tận bàn; khách cà phê đói thì anh chỉ qua ăn ốc. Hai bên cùng có lời, chịu hông?”',
    choices: [
      { label: 'Bán chung với anh', effects: [{ oc: 'sonChung' }], result: 'Anh Sơn cười tít mắt: “Vậy mới là hàng xóm!” Khách cà phê qua ăn ốc thêm, khách ốc gọi nước bên anh (quán ốc bán bia, nước ít đi chút). Thân anh Sơn {oc:sonThan}, hết tụt mỗi tháng.' },
      { label: 'Thôi anh, mạnh ai nấy bán', effects: [{ oc: 'sonKhong' }], result: 'Anh Sơn gật gù, hơi buồn: “Ờ, vậy thôi.” Tháng nào quán ốc mở nhiều, anh vẫn thấy tối vắng khách.' },
      { label: 'Để em tính đã', lazy: true, effects: [{ oc: 'sonCho' }], result: 'Anh Sơn: “Ừ, tính đi, tháng sau anh hỏi lại.”' },
    ],
  },
  // ----- Quán ốc Bước 5: 12 tình huống (KICH-BAN-QUAN-OC.md mục 11). `oc: khoá` → js/systems/oc.js sitOk (chỉ khi hùn, đứng hẻm 47 / Trọ Xanh) và chọn người dính chuyện
  //   lúc xảy ra (still); chữ {oc:nguAi} {oc:banA} {oc:banB} {oc:tinhA} {oc:tinhB} {oc:bungAi}; face 'oc' = chân dung người dính chuyện. Hệ quả { oc: … } ở Oc.sitOwn, số ở data/oc.js sits.
  //   dayAt: xảy ra lúc quán vừa dọn (17h–18h30). Tối nay quán nghỉ thì thôi.
  {
    id: 'oc-mat-ngu', oc: 'matNgu', face: 'oc', still: 'Oc', cooldown: 3, dayAt: [0.61, 0.69], title: 'Bác mất ngủ vì quán ốc', who: 'none', deadline: 2,
    say: '{oc:nguAi} mặc bộ đồ ngủ sọc, cầm cây quạt nan ra tận bàn ốc: “Tối qua tui nằm đếm được 214 tiếng hút ốc rồi đó! Còn tiếng xe, tiếng cụng ly. Già rồi, ngủ không được là bệnh liền.”',
    choices: [
      { label: 'Đóng cửa 22h một tuần', effects: [{ oc: 'nguSom' }], result: 'Chú Hai gãi đầu: “Ờ, tuần này dọn sớm cho bác ngủ.” {oc:nguAi} gật gù đi vô: “Vậy mới là hàng xóm.”' },
      { label: 'Tặng bác nút bịt tai', cost: 100000, effects: [{ oc: 'nguNut' }], result: '' },
      { label: 'Mời bác dĩa nghêu', lazy: true, effects: [{ oc: 'nguNgheu' }], result: '' },
    ],
  },
  {
    id: 'oc-chung-ban', oc: 'chungBan', face: 'oc', still: 'Oc', cooldown: 3, dayAt: [0.64, 0.72], title: 'Còn đúng một bàn', who: 'none', deadline: 1,
    say: 'Quán kín bàn. {oc:banA} với {oc:banB} cùng tới một lúc, mà hai người đang không nhìn mặt nhau. Còn đúng một bàn trống. Hai người đứng hai bên, liếc nhau, chờ coi chủ trọ xếp sao.',
    choices: [
      { label: 'Cho ngồi chung luôn', effects: [{ oc: 'banChung' }], result: '' },
      { label: 'Kê thêm cái bàn nhựa', lazy: true, effects: [{ oc: 'banKe' }], result: 'Chú Hai lôi thêm cái bàn nhựa trong nhà ra, kê sát cột điện. Mỗi người một bàn, quay lưng vô nhau mà ăn. Êm chuyện.' },
      { label: 'Để chú Hai xử', effects: [{ oc: 'banThi' }], result: '' },
    ],
  },
  {
    id: 'oc-to-tinh', oc: 'toTinh', face: 'oc', still: 'Oc', cooldown: 4, dayAt: [0.61, 0.68], title: 'Tỏ tình bằng dĩa ốc', who: 'none', deadline: 2,
    say: '{oc:tinhA} lén kéo chú Hai ra sau xe đẩy, mặt đỏ lựng: “Tối nay con rủ {oc:tinhB} ra ăn ốc. Chú xếp vỏ ốc thành trái tim giùm con nha.” Chú Hai gãi đầu: “Chú xếp ra hình cái chảo, mà thôi, tấm lòng là chính.”',
    choices: [
      { label: 'Phụ một tay: bông, nến, nhạc', cost: 200000, effects: [{ oc: 'tinhGiup' }], result: '' },
      { label: 'Kệ tụi nhỏ', lazy: true, effects: [{ oc: 'tinhKe' }], result: '' },
    ],
  },
  {
    id: 'oc-karaoke', oc: 'karaoke', still: 'Oc', cooldown: 3, dayAt: [0.64, 0.72], title: 'Dàn karaoke kẹo kéo', who: 'none', deadline: 1,
    say: 'Bàn 6 là nhóm bạn mừng sinh nhật, xách theo cái loa kẹo kéo với hai cây mic: “Chú Hai ơi, cho tụi con hát vài bài nha! Tụi con gọi thêm ốc, thêm bia liền.”',
    choices: [
      { label: 'Cho hát tới 21h30', effects: [{ oc: 'karaSom' }], result: '' },
      { label: 'Cho hát thả ga', effects: [{ oc: 'karaTha' }], result: '' },
      { label: 'Không, quán chỉ có ốc được kêu thôi', lazy: true, effects: [{ oc: 'karaKhong' }], result: 'Chú Hai cười: “Quán này chỉ có ốc được kêu thôi con.” Nhóm bạn tiu nghỉu cất loa, mà vẫn gọi thêm dĩa sò.' },
    ],
  },
  {
    id: 'oc-review', oc: 'review', face: 'reviewer', still: 'Oc', cooldown: 6, dayAt: [0.62, 0.7], title: 'Reviewer ghé quán', who: 'none', deadline: 1,
    say: 'Một bạn tóc hồng dựng điện thoại lên giá, nói vô camera: “Hôm nay mình review quán ốc vỉa hè trước một dãy trọ nè cả nhà!” Chú Hai lén hỏi: “Đứa nhỏ này nổi lắm hả con?” Coi bộ nhiều người theo dõi thiệt.',
    choices: [
      { label: 'Đãi bạn một bữa', cost: 300000, effects: [{ oc: 'reviewDai' }], result: '' },
      { label: 'Tính tiền bình thường', lazy: true, effects: [{ oc: 'reviewThuong' }], result: '' },
    ],
  },
  {
    id: 'oc-dau-bung', oc: 'dauBung', face: 'oc', still: 'Oc', cooldown: 4, dayAt: [0.6, 0.66], title: 'Khách kêu đau bụng', who: 'none', deadline: 1,
    say: '{oc:bungAi} ôm bụng ra tận xe đẩy: “Tối qua ăn dĩa sò xong về nằm muốn xỉu luôn chú ơi. Chắc ốc không tươi rồi.” Mấy bàn kế bên nghe thấy, ngưng đũa.',
    choices: [
      { label: 'Xin lỗi, trả tiền thuốc', cost: 500000, lazy: true, effects: [{ oc: 'bungXinLoi' }], result: '' },
      { label: 'Cãi: “Ốc quán tui tươi mà!”', effects: [{ oc: 'bungCai' }], result: '' },
      { label: 'Nghỉ tối nay, rửa bếp, đổi mối ốc', effects: [{ oc: 'bungRua' }], result: '' },
    ],
  },
  {
    id: 'oc-ve-so', oc: 'veSo', face: 'beVeSo', still: 'Oc', once: true, dayAt: [0.66, 0.74], title: 'Đứa nhỏ bán vé số', who: 'none', deadline: 2,
    say: 'Tối nào cũng có một bé gái ôm xấp vé số ghé quán. Bán xong, bé ngồi bệt ở góc vỉa hè, mở tập ra làm bài nhờ ánh đèn quán. Chú Hai nhìn hoài, rồi quay qua hỏi nhỏ: “Hay mình nuôi nó bữa cơm tối hen con?”',
    choices: [
      { label: 'Nấu cho bé dĩa cơm mỗi tối', effects: [{ oc: 'veNuoi' }], result: 'Chú Hai đơm dĩa cơm có miếng trứng, để cạnh cuốn tập: “Ăn đi rồi học, con.” Bé ngước lên, cười. Cả hẻm biết chuyện, ai cũng quý quán.' },
      { label: 'Mua hết xấp vé số', lazy: true, effects: [{ oc: 'veMua' }], result: '' },
    ],
  },
  {
    id: 'oc-ve-so-lon', oc: 'veLon', face: 'beVeSo', still: 'Oc', scheduled: true, title: 'Bé {oc:be} xin phụ quán', who: 'none', deadline: 3,
    say: 'Bé {oc:be} giờ cao hơn chiếc xe đẩy, cột tóc gọn, đứng xoắn vạt áo: “Con lên lớp 11 rồi. Tối con phụ quán dọn bàn được không chú? Con học xong mới ra, không bỏ bài đâu.” Chú Hai quay đi, lau cái chảo hoài không xong.',
    choices: [
      { label: 'Nhận bé phụ dọn rửa', effects: [{ oc: 'veNhan' }], result: 'Bé {oc:be} đeo tạp dề xanh, dọn bàn nhanh như sóc. Khách quen ai cũng hỏi thăm: “Bé vé số hồi đó đó hả? Lớn dữ!”' },
      { label: 'Để bé lo học', lazy: true, effects: [{ oc: 'veHoc' }], result: 'Chú Hai xoa đầu bé: “Học đi con, quán có chú lo.” Bé vẫn ghé ăn cơm tối, kể chuyện trường lớp.' },
    ],
  },
  {
    id: 'oc-con-gai', oc: 'conGai', face: 'conGaiHai', still: 'Oc', scheduled: true, title: 'Con gái chú Hai lên đón', who: 'none', deadline: 3,
    say: 'Một chị mặc áo sơ mi hồng xách vali đứng trước quán: “Ba già rồi, về đi ba. Ở quê con xây cái nhà rồi, có phòng cho ba.” Chú Hai đứng im, nhìn cái chảo, nhìn bàn ghế, rồi nhìn qua mình.{oc:conGaiNote}',
    choices: [
      { label: 'Xin cho chú ở lại {oc:conGaiCan}', effects: [{ oc: 'giuChu' }], result: '' },
      { label: 'Để chú về, con giữ quán', effects: [{ oc: 'chuVe' }], result: '' },
      { label: 'Đóng quán, chú về quê', effects: [{ oc: 'dongQuan' }], result: '' },
    ],
  },
  {
    id: 'oc-dep-via-he', oc: 'dep', face: 'danPhong', still: 'Oc', cooldown: 2, dayAt: [0.62, 0.7], title: 'Phường dẹp vỉa hè', who: 'none', deadline: 1,
    say: 'Anh dân phòng dựng xe đầu hẻm, cầm cuốn biên bản đi vô: “Bàn ra tới giữa hẻm rồi nha anh. Bà con phản ánh xe cứu thương vô không lọt. Dẹp vô cho gọn giùm.”',
    choices: [
      { label: 'Dẹp vô liền, thôi lấn hẻm', effects: [{ oc: 'depVo' }], result: 'Chú Hai với mình khiêng bàn vô lề. Anh dân phòng gật đầu: “Vậy là được rồi.” Hẻm thông, xe chạy lại bình thường.' },
      { label: 'Xin khất, hứa mai dẹp', lazy: true, effects: [{ oc: 'depKhat' }], result: '' },
      { label: 'Nhờ chú Bảy nói giùm (uy tín từ 50)', effects: [{ oc: 'depBay' }], result: '' },
    ],
  },
  {
    id: 'oc-xe-dao', oc: 'xeDao', face: 'anhXeDao', still: 'Oc', cooldown: 5, dayAt: [0.6, 0.68], title: 'Xe ốc dạo giành khách', who: 'none', deadline: 2,
    say: 'Một chiếc xe đẩy ốc đậu ngay đầu hẻm, loa rao “Ốc hút 25 ngàn, 25 ngàn nè!”, rẻ hơn quán mình cả chục ngàn. Khách ngoài đi ngang, ghé đó hết. Anh bán xe trẻ, chạy tới chạy lui một mình.',
    choices: [
      { label: 'Kệ, chừng nửa tháng xe đi', lazy: true, effects: [{ oc: 'xeKe' }], result: 'Hai tuần quán vắng khách ngoài, chỉ còn người trong hẻm. Rồi một bữa xe đẩy không tới nữa.' },
      { label: 'Hạ giá theo nửa tháng', effects: [{ oc: 'xeHa' }], result: 'Chú Hai viết lại bảng giá, gạch số cũ. Khách vẫn ghé quán mình, mà hai tuần lời mỏng dính.' },
      { label: 'Mời anh vào phụ quán', effects: [{ oc: 'xeMoi' }], result: '' },
    ],
  },
  {
    id: 'oc-bong-da', oc: 'bongDa', still: 'Oc', cal: [6, 7, 12], cooldown: 5, dayAt: [0.6, 0.67], title: 'Đêm chung kết', who: 'none', deadline: 1,
    say: 'Tối nay đá chung kết. Cả hẻm nhắn nhau rủ coi chung. Cô Tư ló đầu ra: “Nhà cô có cái TV 50 inch, khiêng ra quán ốc coi cho vui nè!” Anh Sơn bên kia cũng đang kéo máy chiếu ra trước quán cà phê.',
    choices: [
      { label: 'Mượn TV cô Tư bày ra quán', effects: [{ oc: 'bongTv' }], result: 'Bàn ghế kín tới giữa hẻm, mỗi lần bóng tới khung thành cả hẻm la. Quán bán tới nửa đêm, mấy phòng muốn ngủ sớm thì than.' },
      { label: 'Thôi, tối nay bán bình thường', lazy: true, effects: [{ oc: 'bongKhong' }], result: 'Cả hẻm kéo qua trước quán anh Sơn coi máy chiếu. Quán ốc vắng hoe, chú Hai ngồi nghe tiếng la bên kia, cười hề hề.' },
    ],
  },
  {
    id: 'oc-mat-dien', oc: 'matDien', still: 'Oc', cal: [4, 5, 6, 7, 8, 9], cooldown: 4, dayAt: [0.62, 0.7], title: 'Mất điện cả hẻm', who: 'none', deadline: 1,
    say: 'Phụt một cái, cả hẻm tối thui. Điện lực nhắn: “Sự cố trạm biến áp, chừng 3 tiếng có điện lại.” Khách đang ngồi bật đèn điện thoại, ngó qua chú Hai.{oc:beNote}',
    choices: [
      { label: 'Thắp nến ăn ốc', effects: [{ oc: 'dienNen' }], result: '' },
      { label: 'Nghỉ sớm tối nay', lazy: true, effects: [{ oc: 'dienDong' }], result: '' },
    ],
  },
  // ----- Chương 4 Bước 3B: người quen lên quản lý dãy thứ hai (js/systems/away.js offerCheck) -----
  {
    id: 'c4-ngan-quan-ly', face: 'ql', title: 'Bé Ngân xin lên quản lý', who: 'none', scheduled: true,
    say: 'Tối dọn quầy xong, bé Ngân đứng xoắn vạt áo: “Anh chủ ơi, {ql:day} chưa có ai coi hén? Em trông tiệm {ql:thang} rồi, sổ sách em rành. Em muốn thử sức!”',
    choices: [
      { label: 'Cho bé qua quản lý {ql:short}', effects: [{ away: 'nganLen' }], result: 'Bé Ngân nhảy cẫng lên: “Em hứa không làm anh chủ thất vọng!” Tiệm tạp hoá giờ cần người trông mới (Tìm người làm).' },
      { label: 'Giữ bé ở tiệm', lazy: true, effects: [{ away: 'nganO' }], result: 'Bé Ngân cười: “Dạ, vậy em trông tiệm tiếp. Khi nào anh chủ cần thì kêu em nha.”' },
    ],
  },
  {
    id: 'c4-phat-qua', face: 'ql', title: 'Anh Phát xin qua dãy mới', who: 'none', scheduled: true,
    say: 'Anh Phát gãi đầu: “Bên {ql:day} không có ai coi, để em qua đó cho. Hẻm 47 giờ quen nếp rồi, anh chủ kiếm người mới coi cũng dễ.”',
    choices: [
      { label: 'Cho anh Phát qua {ql:short}', effects: [{ away: 'phatQua' }], result: 'Anh Phát xách cặp đi liền: “Có gì em gọi anh chủ nha.” Hẻm 47 giờ cần quản lý mới (Tìm người làm).' },
      { label: 'Giữ anh Phát ở hẻm 47', lazy: true, effects: [{ away: 'phatO' }], result: 'Anh Phát gật đầu: “Dạ. Vậy anh chủ nhớ kiếm người coi bên đó nha, bỏ không lâu là khách than.”' },
    ],
  },
  // ----- Quán theo khu (KICH-BAN-QUAN.md A2): dì Năm sang quán cơm ở KCN (js/systems/quan.js, { quan: … }) -----
  {
    id: 'q-di-nam', face: 'diNam', title: 'Dì Năm muốn sang quán cơm', who: 'none', scheduled: true, fixed: true,
    say: 'Dì Năm quán cơm bình dân lau tay vô tạp dề: “Con ơi, dì bán cơm ở đây 15 năm rồi, giờ lưng yếu, thằng con rước về quê. Con có muốn sang lại quán không? Dì để {quan:gia}, đủ nồi niêu bàn ghế, còn nửa bao gạo với ít rau trứng. Khách quen công nhân dì dặn ghé con hết.”',
    choices: [
      { label: 'Sang lại quán ({quan:gia})', effects: [{ quan: 'sang' }], result: 'Dì Năm nắm tay mình: “Dì giao quán cho con nha. Nhớ tối nào cũng nhập gạo, thịt, rau cho sáng mai, trưa công nhân ra là đông dữ lắm.”' },
      { label: 'Để con suy nghĩ thêm', lazy: true, effects: [{ quan: 'cho' }], result: 'Dì Năm gật gù: “Ừ, không gấp. Tháng sau dì hỏi lại nha.”' },
    ],
  },
  // Căn tin văn phòng Bước 7A: chị Trâm giới thiệu thuê căn tin sảnh toà (js/systems/cantin.js offerCheck, thân chị Trâm từ 40, mỗi tháng một lần ở Phố TT)
  {
    id: 'qv-chi-tram', face: 'chiTram', title: 'Chị Trâm rủ thuê căn tin sảnh', who: 'none', scheduled: true, fixed: true,
    say: 'Chị Trâm ghé ngang, tay cầm ly cà phê: “Ê, căn tin sảnh toà chị đang trống nè. Ban quản lý muốn người làm ăn đàng hoàng, chị nói giùm em rồi. Cọc {cantin:coc}, mỗi tháng {cantin:thue}. Có điều khách văn phòng khó tính lắm nha: chậm một chút là lên mạng chê liền. Sáng bán cà phê, trưa bán cơm, cuối tuần toà vắng hoe.”',
    choices: [
      { label: 'Thuê luôn chị ơi', cost: 30000000, effects: [{ cantin: 'thue' }], result: 'Chị Trâm cười tít: “Vậy mai em xuống nhận chìa khoá nha. Chị dặn bảo vệ rồi.” Căn tin sảnh Toà nhà Sao Mai giờ là của mình thuê.' },
      { label: 'Để em suy nghĩ thêm', lazy: true, effects: [{ cantin: 'cho' }], result: 'Chị Trâm gật: “Ừ, không gấp. Tháng sau chị hỏi lại, mà đừng để lâu, nhiều người hỏi lắm.”' },
    ],
  },
  // Sân thượng tối: căn tin lên hạng 3, chị Trâm giới thiệu ban quản lý cho thuê sân thượng (js/systems/cantin-roof.js offerCheck, mỗi tháng một lần ở Phố TT)
  {
    id: 'qv-san-thuong', face: 'chiTram', title: 'Chị Trâm rủ thuê sân thượng', who: 'none', scheduled: true, fixed: true,
    say: 'Chị Trâm kéo mình ra thang máy, bấm nút tầng thượng: “Căn tin em giờ có tiếng rồi, ban quản lý hỏi em có muốn làm luôn sân thượng không. Tối lên đây gió mát, nhìn ra Landmark, tàu metro chạy ngang. Cọc {roof:coc}, mỗi tháng {roof:thue}. Có điều sân bỏ lâu rồi, phải sửa chừng {roof:sua}, {roof:ngay} ngày mới bán được. Bán buổi tối {roof:gio}, cuối tuần dân văn phòng rủ nhau lên đông lắm.”',
    choices: [
      { label: 'Thuê, sửa luôn chị ơi', cost: 50000000, effects: [{ cantin: 'roofThue' }], result: 'Chị Trâm vỗ tay: “Vậy mai thợ lên làm. Sơn sàn, lắp lan can kính, đóng cái quầy bar, kéo dây điện.” Một tuần nữa sân thượng mở bán.' },
      { label: 'Để em tính thêm', lazy: true, effects: [{ cantin: 'roofCho' }], result: 'Chị Trâm nhún vai: “Ừ, tháng sau chị hỏi lại. Mà có quán bar cũng hỏi đó nha.”' },
    ],
  },
  // ----- Sân thượng tối Bước D (js/systems/cantin-roof.js sitOk / sitOwn, số ở data/cantin.js roof.sits): roof: loại chuyện. Rơi vào ngày nào cũng được (cả cuối tuần).
  //   Vắng chủ thì quản lý dãy Phố TT gọi. rt-leo-video do CantinRoof.leoCheck hẹn (anh Leo ở dãy Phố TT).
  {
    id: 'rt-bao-tiec', area: 'tt', cantin: true, rooftop: 'tiec', weight: 2, cooldown: 3, title: 'Công ty bao trọn sân thượng', who: 'none',
    say: 'Anh trưởng phòng nhân sự tầng 12 ghé quầy: “Tối mai công ty anh liên hoan quý, muốn bao trọn sân thượng của em, {roof:cho} chỗ ngồi kín hết, nước với đồ nhắm cứ lên đều. Anh trả trọn gói {roof:tiecTien}. Có điều sếp anh khó tính lắm, phục vụ chậm là ổng nhớ dai.” {roof:tay}',
    choices: [
      { label: 'Nhận bao trọn ({roof:tiecTien})', effects: [{ cantin: 'rtTiec' }], result: 'Anh trưởng phòng bắt tay: “Vậy tối mai 6 giờ tụi anh lên nha.” Tối mai khách lẻ lên sẽ thấy bảng “Đã có tiệc”.' },
      { label: 'Nhận, gọi thêm hai người phụ tạm', cost: 800000, effects: [{ cantin: 'rtTiecTam' }], result: 'Mình gọi hai đứa em quen làm quán nhậu tới phụ một tối. Tối mai 6 giờ công ty lên.' },
      { label: 'Thôi anh, tối mai em giữ chỗ cho khách quen', lazy: true, effects: [], result: 'Anh trưởng phòng gật đầu: “Ừ, để anh đặt nhà hàng.” Tối mai sân thượng vẫn bán như thường.' },
    ],
  },
  {
    id: 'rt-cau-hon', area: 'tt', cantin: true, rooftop: 'cauHon', weight: 2, cooldown: 4, title: 'Mượn sân thượng cầu hôn', who: 'none',
    say: 'Một anh mặc sơ mi trắng, tay run run cầm hộp nhẫn, kéo mình ra góc: “Tối nay em muốn cầu hôn bạn gái trên sân thượng của anh. Cô ấy mê đèn thành phố lắm. Anh trang trí giùm em được không? Em gửi {roof:cauHonGia}. Không trang trí thì cho em mượn cái góc thôi cũng được, em gửi {roof:cauHonNhe}.” (Hoa, nến tốn 1,2tr. Đèn dây, cây xanh càng đẹp thì càng dễ thành, dễ được quay clip.)',
    choices: [
      { label: 'Trang trí nến, hoa, cổng hoa', cost: 1200000, effects: [{ cantin: 'rtCauHon' }], result: '' },
      { label: 'Cho mượn góc, không trang trí', effects: [{ cantin: 'rtCauHonNhe' }], result: '' },
      { label: 'Tối nay đông, em xin lỗi', lazy: true, effects: [], result: 'Anh kia cười gượng: “Dạ, để em tìm chỗ khác.” Mình thấy hơi tiếc.' },
    ],
  },
  {
    id: 'rt-on', area: 'tt', cantin: true, rooftop: 'on', weight: 2, cooldown: 3, title: 'Chung cư bên cạnh phàn nàn ồn', who: 'none', deadline: 2,
    say: 'Ban quản lý chuyển lời: cư dân chung cư bên cạnh gửi đơn, nói tối nào sân thượng cũng mở loa, hát hò tới khuya, con nít không ngủ được. “Em tính sao đi, chứ họ đòi gửi lên phường đó.”',
    choices: [
      { label: 'Hứa tắt loa sau 22 giờ', effects: [{ cantin: 'rtYen' }], result: 'Mình ký giấy cam kết. Từ giờ 22 giờ là tắt loa, ca sĩ hát nhỏ lại. Khách ngồi khuya thấy hơi buồn, mà hàng xóm hết than.' },
      { label: 'Lắp vách kính cách âm phía chung cư', cost: 8000000, effects: [{ cantin: 'rtVach' }], result: 'Thợ dựng vách kính cường lực dọc lan can phía chung cư. Tiếng nhạc dội lại vào trong, bên kia gần như không nghe. Khỏi lo bị phàn nàn nữa.' },
      { label: 'Kệ, quán bar nào chẳng có nhạc', lazy: true, effects: [{ cantin: 'rtOnKe' }], result: '' },
    ],
  },
  {
    id: 'rt-bao', area: 'tt', cantin: true, rooftop: 'bao', weight: 2, cooldown: 4, title: 'Tin bão tối mai', who: 'none',
    say: 'Điện thoại báo tin: áp thấp nhiệt đới vào gần, tối mai thành phố mưa to gió giật mạnh. Ban quản lý toà nhắn nhóm: “Các đơn vị trên sân thượng chú ý ràng chặt đồ đạc, dù, bảng hiệu.” {roof:maiChe}',
    choices: [
      { label: 'Đóng tối mai, dọn đồ cất hết', effects: [{ cantin: 'rtBaoDong' }], result: 'Mình với người làm khuân bàn ghế, dù, loa vào tum thang. Tối mai sân thượng nghỉ một bữa, đồ đạc nguyên vẹn.' },
      { label: 'Ràng chặt đồ, vẫn mở', cost: 400000, effects: [{ cantin: 'rtBaoMo' }], result: 'Mua dây dù, bao cát ràng chặt dù, bảng, chậu cây. Tối mai vẫn mở, chắc khách lên ít.' },
      { label: 'Kệ, chắc không sao đâu', lazy: true, effects: [{ cantin: 'rtBaoKe' }], result: 'Mình nghĩ bão hay đổi hướng. Tối mai tính tiếp.' },
    ],
  },
  {
    id: 'rt-leo-video', title: '{ai} muốn quay vlog sân thượng', who: 'any', scheduled: true, deadline: 3,
    say: '{ai} giơ cái máy quay nhỏ: “Kênh của tôi đang làm loạt ‘Hidden rooftops of Saigon’. Sân thượng của bạn view đẹp lắm. Tối nay tôi quay được không? Khách nước ngoài xem kênh tôi nhiều đó.” {roof:leoUp}',
    choices: [
      { label: 'Mời anh quay, đãi nước cả tối', cost: 300000, effects: [{ cantin: 'rtLeoQuay' }, { happy: 4 }], result: '' },
      { label: 'Quay được, gửi em phí mặt bằng 1tr', effects: [{ cantin: 'rtLeoPhi' }, { happy: -4 }], result: '{ai} hơi khựng lại, rồi cũng chuyển khoản: “Okay… business is business.” Clip quay vội, đăng ngắn ngủn.' },
      { label: 'Thôi anh, khách ngồi ngại máy quay', lazy: true, effects: [{ happy: -2 }], result: '{ai} nhún vai cất máy: “No problem.” Tối đó anh ngồi uống một mình, nhìn tàu metro chạy ngang.' },
    ],
  },
  // Cà phê sách Bước 6A: ông Khải sang tiệm sách cũ ở Làng ĐH (js/systems/cafe.js offerCheck, mỗi tháng một lần khi mình đứng ở Làng ĐH)
  {
    id: 'qs-ong-khai', face: 'ongKhai', title: 'Ông Khải muốn sang tiệm sách', who: 'none', scheduled: true, fixed: true,
    say: 'Ông Khải tiệm sách cũ đẩy gọng kính, phủi bụi cuốn giáo trình: “Tiệm này ông giữ 30 năm, giờ sinh viên đọc điện thoại hết rồi. Con làm chủ trọ ở đây, mở cà phê cho tụi nhỏ ngồi học thì hợp. Ông để lại {cafe:gia}, có sẵn mấy cái bàn gỗ. Mà con giữ giùm ông mấy kệ sách nha, đừng bán ve chai.”',
    choices: [
      { label: 'Sang lại, giữ kệ sách cho ông ({cafe:gia})', effects: [{ cafe: 'giu' }], result: 'Ông Khải cười, vỗ vai mình: “Vậy ông yên tâm. Có góc đọc sách, tụi nhỏ ngồi yên, đọc chậm, mà quán có hồn.” Ông hẹn bữa nào rảnh ghé đọc báo.' },
      { label: 'Sang lại, dẹp kệ lấy chỗ ({cafe:gia})', effects: [{ cafe: 'dep' }], result: 'Ông Khải im một lúc rồi gật: “Ừ, buôn bán mà.” Ông chất sách lên xe ba gác chở đi. Chỗ kệ cũ kê thêm được hai bàn.' },
      { label: 'Để con suy nghĩ thêm', lazy: true, effects: [{ cafe: 'cho' }], result: 'Ông Khải gật gù: “Ừ, không gấp. Tháng sau ông hỏi lại.”' },
    ],
  },
  // Quán Bước 2C: người thuê dãy KCN xin phụ quán, lương trừ vào tiền phòng (js/systems/quan-staff.js askCheck)
  {
    id: 'q-lam-them', title: 'Xin phụ quán cơm', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} ghé quán lúc nghỉ ca: “Chủ trọ ơi, em làm ca ở xưởng xong là rảnh. Quán mình đang thiếu người {quan:viec}, cho em phụ nha? Khỏi trả tiền mặt, chủ trọ trừ vô tiền phòng giùm em, chừng {quan:tien} một tháng. Có điều bữa nào xưởng bắt tăng ca thì em chịu thua.”',
    choices: [
      { label: 'Nhận, trừ vào tiền phòng', effects: [{ quan: 'lamThem' }], result: '{ai} mừng rỡ: “Vậy mai em vô liền!” Rẻ hơn thuê người ngoài, mà ở ngay dãy, có chuyện gọi là có.' },
      { label: 'Thôi, để chủ tìm người ngoài', lazy: true, effects: [{ quan: 'khongLamThem' }], result: '{ai} cười gượng: “Dạ, vậy thôi.” Hơi buồn chút.' },
    ],
  },
  // Quán cơm Bước 3A: ngày lương mà xưởng vừa cắt giảm người (js/systems/quan.js paydayCheck, { quan: 'xoaNo' | 'thuNo' | 'doiNo' })
  {
    id: 'q-so-no', title: 'Sổ nợ quán ngày lương', who: 'none', scheduled: true, deadline: 2,
    say: 'Ngày 10 lương về, mà xưởng vừa cắt giảm người. Sổ nợ quán cơm còn {quan:so}. Mấy anh chị công nhân đứng lấp ló ngoài cửa quán, ai cũng ngại: “Chủ quán ơi, tháng này kẹt thiệt, có người mất việc rồi…”',
    choices: [
      { label: 'Xoá sổ cho anh em', effects: [{ quan: 'xoaNo' }, { happy: 3, to: 'all' }, { local: { chuLam: 4 } }], result: 'Mình xé trang sổ ngay trước mặt mọi người. Có người rưng rưng. Chuyện lan khắp xưởng: quán cơm này có tình. Hai tháng tới quán đông hẳn.' },
      { label: 'Ai trả được thì trả', lazy: true, effects: [{ quan: 'thuNo' }], result: '' },
      { label: 'Đòi cho đủ', effects: [{ quan: 'doiNo' }, { happy: -2, to: 'all' }], result: '' },
    ],
  },
  // Quán cơm Bước 3B: chuyện nảy ra ở quán (js/systems/quan.js storyCheck hẹn với hai người thuê dãy KCN: {ai} và {nguoiKia})
  {
    id: 'q-gap-nhau', title: 'Ngồi chung bàn ở quán cơm', who: 'none', scheduled: true, deadline: 2,
    say: 'Trưa đông, {ai} với {nguoiKia} phải ngồi chung bàn ở quán cơm. Nói chuyện một hồi mới biết hai người cùng quê, cùng ghiền cá kho quẹt. Cả bàn cười nói rôm rả.',
    choices: [
      { label: 'Mời hai người thêm ly trà đá', effects: [{ rel: 2, to: 'other' }, { happy: 2 }, { happy: 2, to: 'other' }], result: 'Hai người ngồi lì tới hết giờ nghỉ trưa, hẹn nhau cuối tuần về quê chung chuyến xe.' },
      { label: 'Để hai người tự nói chuyện', lazy: true, effects: [{ rel: 1, to: 'other' }], result: 'Về dãy trọ, {ai} với {nguoiKia} chào nhau thân hơn hẳn.' },
    ],
  },
  {
    id: 'q-to-tinh', title: 'Giữ giùm cái bàn cuối', who: 'none', scheduled: true, deadline: 2,
    say: '{ai} lén kéo chủ quán ra sau bếp, mặt đỏ lựng: “Trưa mai em rủ {nguoiKia} ra quán ăn. Chủ giữ giùm em cái bàn cuối cạnh cửa sổ nha. Em tính… nói thật lòng.”',
    choices: [
      { label: 'Giữ bàn, cắm thêm bình bông', cost: 100000, effects: [{ money: -100000 }, { rel: 3, to: 'other' }, { happy: 4 }, { happy: 3, to: 'other' }], result: 'Trưa hôm sau cả quán giả bộ cúi đầu ăn mà tai vểnh lên nghe. Tới lúc {nguoiKia} đỏ mặt gật đầu, cả quán vỗ tay rần rần.' },
      { label: 'Giữ bàn thôi', effects: [{ rel: 2, to: 'other' }, { happy: 2 }], result: 'Hai người ngồi bàn cuối nói chuyện tới hết giờ nghỉ trưa. Coi bộ thành rồi.' },
      { label: 'Trưa đông, không giữ bàn được', lazy: true, effects: [{ happy: -2 }], result: '{ai} xìu mặt: “Dạ… thôi để bữa khác.”' },
    ],
  },
  {
    id: 'q-gianh-ban', title: 'Giành bàn giờ trưa', who: 'none', scheduled: true, deadline: 2,
    say: 'Giờ trưa quán chật cứng. {ai} với {nguoiKia} ở hai tổ khác nhau cự nhau giành cái bàn trống cuối cùng, tiếng mỗi lúc một to, khách khác ngó qua.',
    choices: [
      { label: 'Kê thêm bàn nhựa cho cả hai', cost: 200000, effects: [{ money: -200000 }, { happy: 1 }, { happy: 1, to: 'other' }, { rel: 1, to: 'other' }], result: 'Bàn nhựa kê sát vách, hai tổ ngồi cạnh nhau. Ăn xong còn mời nhau ly trà đá.' },
      { label: 'Ai tới trước ngồi trước', effects: [{ rel: -1, to: 'other' }, { happy: 2 }, { happy: -3, to: 'other' }], result: '{ai} tới trước nên được bàn, còn {nguoiKia} bưng cơm ra vỉa hè ngồi, mặt hầm hầm.' },
      { label: 'Kệ', lazy: true, effects: [{ rel: -2, to: 'other' }, { happy: -1 }, { happy: -1, to: 'other' }], result: 'Hai người cự nhau tới lúc bể cái chén. Về dãy trọ gặp nhau cũng không thèm chào.' },
    ],
  },
  // Quán cơm Bước 4A: chuyện của quán (KICH-BAN-QUAN.md A10). area 'kcn' + quan: true = đã sang quán (đủ quanMonths tháng);
  //   bốc như tình huống khu, vắng chủ thì quản lý dãy KCN gọi. Hệ quả { quan: … } ở js/systems/quan.js sitOwn, số ở data/quan.js sits.
  {
    id: 'q-tang-ca', area: 'kcn', quan: true, title: 'Xưởng đặt suất tăng ca', who: 'none', cooldown: 2, deadline: 2,
    say: 'Tổ trưởng xưởng may chạy vô quán, mồ hôi nhễ nhại: “Chủ quán ơi, chiều nay xưởng tăng ca đột xuất, cần {quan:tangCa} suất cơm giao tận xưởng trước 5 giờ. Làm kịp không?” {quan:conNau}',
    choices: [
      { label: 'Nhận hết {quan:tangCa} suất', effects: [{ quan: 'tangCa' }], result: '' },
      { label: 'Nhận {quan:tangCaNua} suất thôi', effects: [{ quan: 'tangCaNua' }], result: '' },
      { label: 'Từ chối, bếp không kịp', lazy: true, effects: [], result: 'Tổ trưởng chép miệng đi tìm quán khác. Thôi, an toàn.' },
    ],
  },
  {
    id: 'q-gia-thit', area: 'kcn', quan: true, title: 'Giá thịt heo tăng vọt', who: 'none', cooldown: 8, deadline: 3,
    say: 'Mối thịt ở chợ đầu mối nhắn: “Tháng này heo hơi lên giá, thịt tăng 40% nha chủ quán.” Thịt kho trứng là món bán chạy nhất. Làm sao đây?',
    choices: [
      { label: 'Tăng giá phần lên {quan:giaMoi}', effects: [{ quan: 'thitGia' }], result: 'Bảng giá sửa lại. Công nhân lầm bầm: “Lương không lên mà cơm lên.” Tháng này ít khách hơn chút, mà phần nào cũng lời.' },
      { label: 'Bớt thịt, thêm trứng đậu', effects: [{ quan: 'thitBot' }], result: 'Thịt kho cắt miếng nhỏ lại, thêm trứng với đậu hũ. Khách ít chọn thịt hẳn, có người chê “thịt mỏng như lá lúa”.' },
      { label: 'Giữ giá, chịu lời mỏng một tháng', lazy: true, effects: [{ quan: 'thitChiu' }], result: 'Giá cũ, phần cũ. Lời mỗi phần mỏng lại, mà công nhân biết chuyện: “Quán này không ép tụi mình.” Khách quen ghé đều hơn.' },
    ],
  },
  {
    id: 'q-toc', area: 'kcn', quan: true, title: 'Sợi tóc trong dĩa cơm', who: 'none', cooldown: 4, deadline: 2,
    say: 'Một cô công nhân la lên: “Trời ơi có sợi tóc trong cơm nè!” Bàn bên cạnh rút điện thoại ra quay clip. Cả quán im phăng phắc nhìn về phía chủ quán.',
    choices: [
      { label: 'Xin lỗi, miễn tiền phần này', effects: [{ quan: 'tocXin' }], result: 'Mình cúi đầu xin lỗi, không lấy tiền, hứa đội mũ trùm tóc. Cô công nhân dịu lại, người quay clip cũng tắt máy. Có người còn khen chủ quán biết điều.' },
      { label: 'Đổi phần mới', lazy: true, effects: [{ quan: 'tocDoi' }], result: 'Mình bưng phần mới ra. Cô ăn xong đi, nhưng clip vẫn lên nhóm “Công nhân KCN Bến Lúa”. Tuần này khách hơi ngại.' },
      { label: 'Cãi: “Tóc của cô chớ đâu”', effects: [{ quan: 'tocCai' }, { local: { chuLam: -2 } }], result: 'Hai bên cãi tay đôi. Clip “chủ quán cãi khách” chia sẻ khắp xưởng, hai tuần liền quán vắng hoe. Chú Lâm lắc đầu.' },
    ],
  },
  {
    id: 'q-ve-sinh', area: 'kcn', quan: true, quanMonths: 1, title: 'Đoàn kiểm tra vệ sinh thực phẩm', who: 'none', cooldown: 6, deadline: 2,
    say: 'Ba người mặc áo xanh, cầm bìa hồ sơ bước vô quán: “Đoàn kiểm tra vệ sinh an toàn thực phẩm phường. Cho tụi tui xem bếp, chỗ rửa chén, tủ đựng đồ tươi.” {quan:vsThieu}',
    choices: [
      { label: 'Mời đoàn vô kiểm tra', effects: [{ quan: 'veSinh' }], result: '' },
      { label: 'Xin hoãn một tuần', lazy: true, effects: [{ quan: 'veSinhHoan' }], result: '' },
    ],
  },
  {
    id: 'q-ngat', area: 'kcn', quan: true, once: true, title: 'Cậu công nhân xỉu trước quán', who: 'none', deadline: 2,
    say: 'Trưa nắng, một cậu công nhân trẻ đứng xếp hàng bỗng xỉu ngay cửa quán. Tỉnh lại, cậu lí nhí: “Em nhịn bữa trưa cả tuần nay, để dồn tiền gửi về quê cho má mổ mắt…”',
    choices: [
      { label: 'Cho ăn miễn phí tới cuối tháng', effects: [{ quan: 'ngatAn' }, { local: { chuLam: 3 } }, { happy: 2, to: 'all' }], result: 'Mình dặn cả quán: “Cậu này ăn khỏi trả tới cuối tháng.” Cậu khóc. Chuyện lan khắp xưởng, mấy tuần sau người ta rủ nhau ra quán “ủng hộ quán có tâm”.' },
      { label: 'Cho ghi sổ dài, có tiền thì trả', effects: [{ quan: 'ngatSo' }, { local: { chuLam: 1 } }], result: 'Mình mở sổ: ăn trước, khi nào lương về rồi trả. Cậu cảm ơn rối rít. Sổ nợ quán dày thêm chút.' },
      { label: 'Gọi tổ trưởng tới đón', lazy: true, effects: [], result: 'Tổ trưởng chở cậu về phòng trọ. Chuyện người ta, mình cũng không biết làm sao hơn.' },
    ],
  },
  {
    id: 'q-mua-ngap', area: 'kcn', quan: true, cal: [6, 7, 8, 9, 10], cooldown: 2, title: 'Mưa ngập trước quán', who: 'none', deadline: 1,
    say: 'Mưa từ sáng tới trưa không dứt, nước ngập ngang bánh xe trước quán. Công nhân kẹt trong xưởng, không ai lội ra ăn trưa được. Nồi cơm vẫn bốc khói.',
    choices: [
      { label: 'Chở cơm vô xưởng bằng ba gác', effects: [{ quan: 'ngapGiao' }], result: '' },
      { label: 'Vẫn mở, ai lội ra thì bán', lazy: true, effects: [{ quan: 'ngapMo' }], result: 'Quán mở mà lèo tèo vài người lội nước ra. Hôm nay bán được nửa ngày thường.' },
      { label: 'Nghỉ một buổi', effects: [{ quan: 'ngapNghi' }], result: 'Kéo cửa cuốn, cho người làm về sớm. Đồ tươi còn trong tủ, mai bán tiếp.' },
    ],
  },
  {
    id: 'q-tet', area: 'kcn', quan: true, cal: [1], cooldown: 10, weight: 12, title: 'Tết, khu công nghiệp vắng hoe', who: 'none', deadline: 3,
    say: 'Gần Tết, xưởng cho nghỉ, công nhân xách giỏ về quê. Đường trước quán vắng tanh, chỉ còn mấy người ở lại trực xưởng hoặc không đủ tiền vé xe về.',
    choices: [
      { label: 'Đóng quán 2 tuần ăn Tết', lazy: true, effects: [{ quan: 'tetDong' }], result: 'Kéo cửa cuốn, dán giấy “Nghỉ Tết, mùng 10 mở lại”. Người làm về quê, khỏi trả lương mấy ngày nghỉ.' },
      { label: 'Mở bán cho người ở lại', effects: [{ quan: 'tetBan' }, { happy: 3, to: 'all' }, { local: { chuLam: 3 } }], result: 'Quán lèo tèo vài bàn, mà người ở lại ăn mà rưng rưng: “Tết xa nhà còn có chỗ ăn cơm nóng.” Ra Giêng họ kể cho cả xưởng nghe.' },
    ],
  },
  {
    id: 'q-sau-tet', area: 'kcn', quan: true, cal: [2], cooldown: 10, weight: 12, title: 'Sau Tết người mới lên đông', who: 'none', deadline: 3,
    say: 'Ra Giêng, xưởng tuyển thêm người, công nhân mới từ quê lên đông nghẹt. Giờ trưa khách đứng tràn ra vỉa hè chờ chỗ ngồi, có người chờ không nổi bỏ đi.',
    choices: [
      { label: 'Kê thêm bàn vỉa hè', cost: 800000, effects: [{ quan: 'sauTetBan' }], result: 'Mấy bộ bàn nhựa kê dọc vỉa hè dưới tán cây. Hai tuần liền quán đông nghẹt mà ai cũng có chỗ.' },
      { label: 'Thuê người phụ tạm 2 tuần', cost: 1200000, effects: [{ quan: 'sauTetNguoi' }], result: 'Cô em họ của dì Năm qua phụ hai tuần: múc nhanh, thu tiền giùm. Mình đi đâu thì cô vẫn đứng bán.' },
      { label: 'Kệ, ai chờ được thì chờ', lazy: true, effects: [{ quan: 'sauTetKe' }], result: 'Quán đông hơn chút, mà nhiều người chờ không nổi bỏ qua quán khác.' },
    ],
  },
  {
    id: 'q-di-nam-ve', area: 'kcn', quan: true, quanMonths: 3, once: true, face: 'diNam', title: 'Dì Năm lên thăm quán cũ', who: 'none', deadline: 3,
    say: 'Dì Năm từ quê lên, xách theo bịch xoài: “Dì nhớ quán quá con ơi! Để coi con bán sao rồi.” Dì đi một vòng, rờ cái nồi, ngó cái tủ cơm, mắt rưng rưng.',
    choices: [
      { label: 'Mời dì nấu một bữa', cost: 300000, effects: [{ quan: 'diNamNau' }, { happy: 1, to: 'all' }, { local: { chuLam: 2 } }], result: 'Dì nấu nồi cá kho tộ với canh chua y như hồi trước. Khách cũ nghe tin kéo tới, có người ăn mà khóc: “Đúng vị dì Năm rồi!” Cả tuần sau quán đông hẳn.' },
      { label: 'Biếu dì ít quà về quê', cost: 500000, cost: 500000, effects: [{ quan: 'diNamQua' }], result: 'Dì cầm quà, nắm tay mình: “Con giữ quán vậy là dì yên tâm rồi.” Dì đi khoe khắp xóm cũ, khách quen ghé thăm quán nhiều hơn.' },
      { label: 'Mời dì ly trà rồi lo bán', lazy: true, effects: [], result: 'Dì ngồi uống trà, kể chuyện quán hồi xưa một hồi rồi đón xe về.' },
    ],
  },
  // Quán cơm Bước 4B: chị Lụa (đã mở quán cơm ở cổng dãy KCN). q-lua hẹn khi mình có quán, đứng ở KCN (Quan.luaCheck, {ai} = chị Lụa);
  //   q-chi-lua khi đang cạnh tranh đủ một tháng; q-dau-bep(-lua) khi Phụ bếp người ngoài bị quán khác rủ (js/systems/quan.js luaSit, sitOk)
  {
    id: 'q-lua', title: 'Hai quán cơm một khu', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} ghé quán, tay còn mùi hành phi: “Nghe nói em sang quán dì Năm hả? Vậy là chị em mình bán cơm chung một khu rồi. Quán chị ngoài cổng nhỏ xíu, mà khách quen cũng đông… Em tính sao, nói chị nghe thử?”',
    choices: [
      { label: 'Rủ chị về làm bếp trưởng ({quan:luaLuong}/tháng{quan:luaThay})', effects: [{ quan: 'luaBep' }], result: '' },
      { label: 'Hùn với chị, chia lời 50/50{quan:luaThay}', effects: [{ quan: 'luaHun' }], result: '' },
      { label: 'Mỗi người một quán', lazy: true, effects: [{ quan: 'luaComp' }], result: 'Chị Lụa gật đầu, cười mà mắt không cười: “Ừ, buôn có bạn, bán có phường.” Quán chị ngoài cổng vẫn bán, dãy vẫn thu mặt bằng, mà khách hai quán giành nhau từng người.' },
    ],
  },
  {
    id: 'q-chi-lua', area: 'kcn', quan: true, lua: 'comp', cooldown: 6, title: 'Chị Lụa giảm giá', who: 'none', deadline: 3,
    say: 'Sáng ra, quán chị Lụa ngoài cổng treo tấm bìa: “CƠM SƯỜN, CƠM CÁ CHỈ 22K”. Trưa nay công nhân kéo qua bên đó nườm nượp, quán mình mới nửa giờ đã vắng.',
    choices: [
      { label: 'Giảm theo, còn {quan:giaCat} một tháng', effects: [{ quan: 'luaGiam' }], result: 'Bảng giá sửa lại. Khách quay về, mà phần nào cũng lời mỏng. Chị Lụa nghe tin, mặt sượng trân.' },
      { label: 'Giữ giá, nấu cho ngon hơn', lazy: true, effects: [{ quan: 'luaGiu' }], result: '' },
      { label: 'Qua nói chuyện hùn với chị', effects: [{ quan: 'luaRuHun' }], result: '' },
    ],
  },
  {
    id: 'q-dau-bep', area: 'kcn', quan: true, quanMonths: 1, needMuc: true, lua: 'far', cooldown: 6, title: 'Quán khác rủ phụ bếp', who: 'none', deadline: 3,
    say: '{quan:muc} (phụ bếp) lấp ló sau bếp: “Chủ quán ơi… quán cơm tấm đầu đường rủ em qua, trả hơn chỗ mình ba chục phần trăm. Em cũng tiếc quán mình, mà nhà em đang kẹt…”',
    choices: [
      { label: 'Tăng lương 30% giữ lại', effects: [{ quan: 'dauBepTang' }], result: '' },
      { label: 'Để đi, kiếm người mới', lazy: true, effects: [{ quan: 'dauBepDi' }], result: 'Mình bắt tay chúc may mắn. Quán cần phụ bếp mới (Người làm → tìm người).' },
    ],
  },
  {
    id: 'q-dau-bep-lua', area: 'kcn', quan: true, quanMonths: 1, needMuc: true, lua: 'near', cooldown: 6, title: 'Quán khác rủ phụ bếp', who: 'none', deadline: 3,
    say: '{quan:muc} (phụ bếp) lấp ló sau bếp: “Chủ quán ơi… quán cơm tấm đầu đường rủ em qua, trả hơn chỗ mình ba chục phần trăm. Em cũng tiếc quán mình, mà nhà em đang kẹt…”',
    choices: [
      { label: 'Tăng lương 30% giữ lại', effects: [{ quan: 'dauBepTang' }], result: '' },
      { label: 'Để đi, kiếm người mới', lazy: true, effects: [{ quan: 'dauBepDi' }], result: 'Mình bắt tay chúc may mắn. Quán cần phụ bếp mới (Người làm → tìm người).' },
      { label: 'Để đi, nhờ chị Lụa nấu tạm', effects: [{ quan: 'dauBepLua' }], result: '' },
    ],
  },
  // Quán cơm Bước 5B: quản đốc xưởng hỏi ký suất ăn hằng ngày (js/systems/quan.js dealCheck hẹn khi quán từ hạng 4, mình đứng ở KCN)
  {
    id: 'q-hop-dong-xuong', title: '{quan:xuong} hỏi ký suất ăn', who: 'none', scheduled: true, deadline: 3,
    say: '{quan:quanDoc} của {quan:xuong} ghé quán, đặt tờ hợp đồng lên bàn: “Quán em giờ có tiếng rồi. Xưởng {quan:xung} muốn đặt {quan:dealN} suất mỗi ngày, 10 giờ giao tận xưởng, {quan:dealGia} một suất, cuối tháng chuyển khoản. Ký {quan:dealThang} tháng. Giao thiếu ba lần trong tháng là xưởng cắt nha.” {quan:dealSuc}',
    choices: [
      { label: 'Ký, {quan:dealGia} một suất', effects: [{ quan: 'dealKy' }], result: '' },
      { label: 'Mặc cả lên {quan:dealMacCa}', effects: [{ quan: 'dealGia' }], result: '' },
      { label: 'Không ký', lazy: true, effects: [{ quan: 'dealKhong' }], result: '' },
    ],
  },
  // Lầu ở ghép trên quán cơm KCN (Bước 4): area 'kcn' + quan + lau: loại (js/systems/quan-lau.js sitOk / weight / still / sitEffect, số ở data/quan.js com.lau.sits).
  //   Vắng chủ thì quản lý dãy KCN gọi về như chuyện khu. Chữ {lau:…}, hệ quả { lau: … }.
  {
    id: 'lau-mat-do', area: 'kcn', quan: true, lau: 'matDo', still: 'QuanLau', face: 'lau', cooldown: 3, weight: () => DTC.QuanLau.weight('matDo'), title: 'Mất đồ trên lầu', who: 'none', deadline: 2,
    say: '{lau:matAi} chạy xuống quán, mặt tái mét: “Chủ ơi, em mất {lau:matMon} rồi! Để dưới gối, đi tắm ra là không thấy đâu.” {lau:matCua}',
    choices: [
      { label: 'Đền nửa giá ({lau:matDen})', effects: [{ lau: 'matDen' }], result: '{lau:matAi} rưng rưng cảm ơn. Cả lầu bàn tán: “Chủ này có tâm.” Ai cũng tự giác cất đồ kỹ hơn.' },
      { label: 'Lắp camera đầu cầu thang', cost: 2500000, effects: [{ lau: 'matCam' }], result: 'Thợ tới gắn cục camera nhỏ ngay đầu cầu thang, điện thoại mình xem được. Không tìm lại được món đồ, mà từ giờ ai lên xuống cũng thấy.' },
      { label: 'Khoá cửa cầu thang lúc 23h', effects: [{ lau: 'matKhoa' }], result: 'Mình dán tờ giấy “23h khoá cửa, về trễ gọi chủ”. Có người càu nhàu, mà ai cũng thấy yên tâm hơn.' },
      { label: 'Dặn mọi người tự giữ đồ', lazy: true, effects: [{ lau: 'matKe' }], result: '{lau:matAi} im lặng đi lên lầu. Mấy hôm sau cả lầu nhìn nhau nghi ngờ, không ai vui.' },
    ],
  },
  {
    id: 'lau-on-dem', area: 'kcn', quan: true, lau: 'on', still: 'QuanLau', face: 'lau', cooldown: 4, weight: () => DTC.QuanLau.weight('on'), title: 'Ca đêm không ngủ được', who: 'none', deadline: 3,
    say: '{lau:onAi} làm ca đêm, mắt thâm quầng: “Ban ngày lầu ồn quá, người nói chuyện, người mở điện thoại to. Em ngủ không được, vô ca ngủ gật bị tổ trưởng la.” {lau:onKhach}',
    choices: [
      { label: 'Dán luật giờ yên lặng 8h–16h', effects: [{ lau: 'onQuiet' }], result: 'Tờ giấy dán ngay đầu cầu thang. Ca ngày càu nhàu phải nói nhỏ, mà ca đêm ngủ ngon hẳn.' },
      { label: 'Mua nút tai, bịt mắt cho ca đêm ({lau:onNut})', effects: [{ lau: 'onNut' }], result: 'Mỗi người ca đêm một bộ nút tai, bịt mắt. Ngủ ngày êm hơn, tuy hơi ngộp.' },
      { label: 'Ráng chịu, ai cũng mệt', lazy: true, effects: [{ lau: 'onKe' }], result: '{lau:onAi} thở dài. Ca đêm trên lầu ai cũng đuối, đi làm về là cáu.' },
    ],
  },
  {
    id: 'lau-tam-tru', area: 'kcn', quan: true, lau: 'tamTru', still: 'QuanLau', weight: 1.5, title: 'Công an hỏi tạm trú', who: 'none', deadline: 3,
    say: 'Anh công an khu vực ghé quán uống ly trà đá: “Trên lầu đang ở {lau:soNguoi} người đúng không? Đăng ký tạm trú chưa em? Tuần này làm cho đủ nha, để lâu là phạt chủ nhà đó.”',
    choices: [
      { label: 'Tự đi làm giấy cho cả lầu ({lau:tamTien})', effects: [{ lau: 'tamLam' }], result: 'Mình gom căn cước cả lầu, chạy lên phường một buổi sáng. Người ở khỏi nghỉ làm, ai cũng mừng.' },
      { label: 'Nhắc từng người tự đi khai', lazy: true, effects: [{ lau: 'tamTu' }], result: 'Mỗi người xin nghỉ nửa buổi đi khai, mất tiền công, có người cằn nhằn. Mà giấy tờ đủ cả.' },
      { label: 'Kệ, chắc không sao', effects: [{ lau: 'tamKe' }], result: 'Tuần sau anh công an quay lại thật, lập biên bản. Phạt 1,5 triệu, rồi vẫn phải làm giấy cho cả lầu.' },
    ],
  },
  {
    id: 'lau-chap-dien', area: 'kcn', quan: true, lau: 'chap', still: 'QuanLau', cooldown: 3, weight: () => DTC.QuanLau.weight('chap'), title: 'Chập ổ điện trên lầu', who: 'none', deadline: 1,
    say: 'Tối qua nghe “bụp” một cái, ổ điện góc lầu chập, khói khét lẹt. {lau:chapVi} May không cháy, mà cả lầu tối thui, quạt tắt, nằm nóng tới sáng.',
    choices: [
      { label: 'Đi lại dây điện, lắp aptomat riêng', cost: 3800000, effects: [{ lau: 'chapDay' }], result: 'Thợ điện đi lại dây mới cả lầu, gắn hộp aptomat cạnh cầu thang, mỗi dãy giường một ổ riêng. Từ giờ hết lo chập.' },
      { label: 'Thay ổ cắm, sửa tạm', cost: 300000, lazy: true, effects: [{ lau: 'chapTam' }], result: 'Thay cái ổ mới, quấn lại băng keo. Có điện lại rồi, mà dây cũ vẫn là dây cũ.' },
      { label: 'Thay ổ, cấm nấu trên lầu luôn', cost: 300000, effects: [{ lau: 'chapCam' }], result: 'Nồi cơm, bếp điện dẹp hết. Cả lầu tiếc hùi hụi, mà từ giờ xuống quán ăn.' },
    ],
  },
  {
    id: 'lau-tet', area: 'kcn', quan: true, lau: 'tet', still: 'QuanLau', cal: [1], cooldown: 10, weight: 12, title: 'Tết, lầu vắng', who: 'none', deadline: 3,
    say: 'Gần Tết, {lau:tetDi} người trên lầu xách giỏ về quê, tới mùng 10 mới lên. Cả đám xúm lại hỏi: “Tháng Tết tụi em không ở, chủ tính tiền giường sao?”',
    choices: [
      { label: 'Giữ giường, tháng này thu nửa tiền', effects: [{ lau: 'tetGiu' }], result: 'Cả đám mừng rỡ: “Ra Giêng em mang bánh tét lên biếu chủ!” Lầu vắng hoe mấy tuần, tháng này thu ít mà người ở thương.' },
      { label: 'Thu đủ, ai không chịu thì trả giường', lazy: true, effects: [{ lau: 'tetDu' }], result: 'Người ráng đóng đủ, người cằn nhằn. Lầu vắng hoe tới mùng 10.' },
    ],
  },
  {
    id: 'lau-cong-ty', area: 'kcn', quan: true, lau: 'congTy', still: 'QuanLau', big: true, cooldown: 12, weight: 1.2, title: '{lau:ctTen} muốn thuê nguyên lầu', who: 'none', deadline: 3,
    say: '{lau:ctHr} bên {lau:ctTen} ghé quán: “Xưởng mới nhận đơn lớn, tuyển một đợt người ở quê lên. Bên em muốn thuê lầu {lau:ctThang} tháng, {lau:ctGia} một giường, tháng nào trả tháng đó, người của bên em thì bên em quản.” Lầu đang ở {lau:soNguoi} người, còn {lau:trong} giường trống.',
    choices: [
      { label: 'Nhận nguyên lầu, mời người đang ở dọn đi', effects: [{ lau: 'ctAll' }, { local: { chuLam: -2 } }], result: '' },
      { label: 'Chỉ cho thuê giường đang trống', effects: [{ lau: 'ctTrong' }], result: '' },
      { label: 'Thôi, giữ người đang ở', lazy: true, effects: [{ lau: 'ctKhong' }], result: 'Mình từ chối khéo. Người trên lầu nghe chuyện, ai cũng thấy chủ giữ mình.' },
    ],
  },
  // Cà phê sách Bước 6D2: chuyện của quán (KICH-BAN-QUAN.md B8). area 'dh' + cafe: true = đã sang quán (đủ cafeMonths tháng; shelf: còn giữ kệ;
  //   thi: đang mùa thi; noGen: chưa có máy phát; khaiOk: ông Khải còn ghé). Bốc như tình huống khu, vắng chủ thì quản lý dãy Làng ĐH gọi.
  //   Hệ quả { cafe: … } ở js/systems/cafe.js sitOwn, số ở data/cafe.js sits.
  {
    id: 'qs-mot-ly', area: 'dh', cafe: true, cal: [3, 4, 5, 6, 8, 9, 10, 11, 12], cooldown: 3, title: 'Sáu người, hai ly trà đá', who: 'none', deadline: 2,
    say: 'Một nhóm sáu bạn chiếm trọn bàn dài từ 8 giờ sáng, gọi đúng hai ly trà đá, cắm sạc đủ sáu cái laptop. Giờ đã xế chiều, khách khác tới đứng ngó rồi đi vì hết bàn.',
    choices: [
      { label: 'Nhắc khéo gọi thêm', effects: [{ cafe: 'motLyNhac' }], result: '' },
      { label: 'Tính tiền giờ cho nhóm này ({cafe:motLyGio})', effects: [{ cafe: 'motLyGio' }], result: 'Nhóm trưởng móc ví trả, mặt hơi xị: “Dạ… tại tụi em ôn thi.” Mấy bạn dọn đồ về, bàn dài trống cho khách mới. Tối đó trên nhóm lớp có người than quán tính toán.' },
      { label: 'Kệ, khách quen mà', lazy: true, effects: [{ cafe: 'motLyKe' }], result: 'Nhóm ngồi tới tối, bàn dài coi như mất cả ngày. Mà mấy bạn quý quán, tuần sau dắt thêm bạn tới.' },
    ],
  },
  {
    id: 'qs-cup-dien', area: 'dh', cafe: true, thi: true, noGen: true, cooldown: 4, title: 'Cúp điện đúng mùa thi', who: 'none', deadline: 1,
    say: 'Sáng nay điện lực cắt điện cả khu tới tối để sửa đường dây. Đúng mùa thi, sinh viên ôm laptop đứng trước quán hỏi: “Quán còn chỗ có điện không chị?”',
    choices: [
      { label: 'Mua máy phát', cost: 8000000, effects: [{ cafe: 'cupMay' }], result: 'Máy phát nổ giòn sau quán. Cả khu tối om, chỉ quán mình sáng đèn, wifi chạy. Sinh viên kéo nhau tới kín chỗ, có bạn ngồi ké bậc thềm. Từ giờ cúp điện khỏi lo.' },
      { label: 'Thắp nến, ai ngồi thì ngồi', lazy: true, effects: [{ cafe: 'cupNen' }], result: 'Nến cắm trong ly thuỷ tinh, nhìn cũng xinh, mà laptop hết pin là khách về. Hôm nay vắng hơn nửa.' },
      { label: 'Đóng cửa hôm nay', effects: [{ cafe: 'cupDong' }], result: 'Kéo cửa cuốn, dán giấy “Cúp điện, mai mở”. Người làm được nghỉ một ngày.' },
    ],
  },
  {
    id: 'qs-open-mic', area: 'dh', cafe: true, cafeMonths: 1, cal: [3, 4, 5, 8, 9, 10, 11], cooldown: 5, title: 'Câu lạc bộ âm nhạc xin mượn quán', who: 'none', deadline: 3,
    say: 'Mấy bạn câu lạc bộ guitar của trường ôm đàn ghé quán: “Tối thứ Bảy này cho tụi em làm đêm nhạc acoustic ở quán nha chị? Tụi em rủ cả khoa tới, ai hát cũng được.”',
    choices: [
      { label: 'Cho mượn quán miễn phí', effects: [{ cafe: 'micFree' }], result: '' },
      { label: 'Cho mượn, thu phí {cafe:micPhi}', effects: [{ cafe: 'micPhi' }], result: '' },
      { label: 'Không cho, quán để học', lazy: true, effects: [], result: 'Mấy bạn gật đầu, qua quán khác hỏi. Tối thứ Bảy quán vẫn yên tĩnh như thường.' },
    ],
  },
  {
    id: 'qs-quen-laptop', area: 'dh', cafe: true, cooldown: 8, title: 'Khách quên laptop', who: 'none', deadline: 2,
    say: 'Dọn bàn cuối ngày thấy một cái laptop còn dán đầy sticker câu lạc bộ, chủ nó về mất rồi. Vừa cất vô quầy thì có một cậu tới: “Laptop của em đó chị, đưa em.” Cậu không nhớ mật khẩu máy, ấp úng không nói được hình nền.',
    choices: [
      { label: 'Giữ lại, chờ chủ thật', lazy: true, effects: [{ cafe: 'laptopGiu' }], result: '' },
      { label: 'Chụp hình đăng nhóm trường tìm chủ', effects: [{ cafe: 'laptopDang' }], result: 'Bài đăng nổi trên nhóm “Sinh viên Làng Đại Học”. Chưa tới một tiếng, cô chủ thật chạy tới, đọc đúng mật khẩu. Ai cũng nhắc tên quán.' },
      { label: 'Đưa cho cậu kia cho xong', effects: [{ cafe: 'laptopDua' }], result: '' },
    ],
  },
  {
    id: 'qs-to-tinh', area: 'dh', cafe: true, cafeMonths: 1, cal: [2, 3, 4, 5, 8, 9, 10, 11, 12], cooldown: 6, title: 'Nhờ quán giúp tỏ tình', who: 'none', deadline: 2,
    say: 'Một cậu hay ngồi bàn đơn sát cửa sổ ghé quầy, nói nhỏ: “Chị ơi, bạn nữ hay ngồi bàn bên cạnh em đó… mai là sinh nhật bạn ấy. Chị giúp em tắt đèn, bật bài nhạc, em mang bánh ra được không?”',
    choices: [
      { label: 'Giúp, chuẩn bị nến với nhạc', cost: 200000, effects: [{ cafe: 'toTinh' }], result: 'Tối hôm sau đèn tắt, bài nhạc vang lên, cậu bưng bánh có nến ra. Bạn nữ che mặt rồi gật đầu, cả quán vỗ tay. Có người quay clip “quán cà phê se duyên”.' },
      { label: 'Từ chối khéo, quán đông khách học', lazy: true, effects: [], result: 'Cậu gãi đầu: “Dạ, vậy em hẹn bạn ra công viên.” Quán vẫn yên.' },
    ],
  },
  {
    id: 'qs-sach-quy', area: 'dh', cafe: true, cafeMonths: 2, shelf: true, khaiOk: true, once: true, face: 'ongKhai', title: 'Ông Khải tặng sách quý', who: 'none', deadline: 3,
    say: 'Ông Khải ghé quán, lấy trong túi vải ra một cuốn sách bìa da đã ngả vàng: “Bản in năm 1952, ông giữ mấy chục năm. Con giữ kệ sách cho ông, ông tặng con. Có người trả mấy triệu đó, mà ông mong con để đây cho tụi nhỏ ngắm.”',
    choices: [
      { label: 'Trưng ở quầy, có tủ kính', lazy: true, effects: [{ cafe: 'sachTrung' }], result: 'Cuốn sách nằm trong tủ kính nhỏ cạnh quầy, có tấm thiệp ông Khải viết tay. Sinh viên tới chụp hình, quán có tiếng là “quán có sách cổ”.' },
      { label: 'Bán được giá ({cafe:sachGia})', effects: [{ cafe: 'sachBan' }], result: 'Một người sưu tầm trả tiền mặt ngay. Ông Khải nghe tin, im lặng lâu lắm. Từ đó ông không ghé quán nữa.' },
    ],
  },
  {
    id: 'qs-review-tiktok', area: 'dh', cafe: true, cafeMonths: 1, cal: [3, 4, 5, 8, 9, 10, 11, 12], cooldown: 10, title: 'Quay TikTok “quán học bài chill”', who: 'none', deadline: 2,
    say: 'Một bạn mang theo đèn với chân máy, hỏi xin quay clip “Quán học bài chill ở Làng Đại Học”: quay quầy pha chế, góc sách, khách ngồi học. “Clip lên xu hướng là quán đông lắm á chị.”',
    choices: [
      { label: 'Cho quay', effects: [{ cafe: 'tiktok' }], result: '' },
      { label: 'Không cho, sợ làm phiền khách', lazy: true, effects: [], result: 'Bạn TikToker hơi tiếc, quay mặt tiền rồi đi. Khách học bài thở phào.' },
    ],
  },
  {
    id: 'qs-thi-xong', area: 'dh', cafe: true, cal: [1, 7], cooldown: 5, title: 'Thi xong, cả lớp xin làm tiệc', who: 'none', deadline: 2,
    say: 'Mùa thi vừa xong, lớp trưởng một lớp ghé quán: “Tối nay lớp em {cafe:thiXongN} đứa muốn làm tiệc xả hơi ở quán, ăn uống hát hò tới khuya. Chị cho tụi em thuê trọn quán được không?”',
    choices: [
      { label: 'Bao trọn quán ({cafe:thiXongBao})', effects: [{ cafe: 'thiBao' }], result: '' },
      { label: 'Nhận, chừa khu yên lặng cho khách học', effects: [{ cafe: 'thiChua' }], result: '' },
      { label: 'Không nhận', lazy: true, effects: [], result: 'Lớp trưởng gật đầu: “Dạ, tụi em đi karaoke vậy.” Tối đó quán vẫn yên.' },
    ],
  },
  {
    id: 'qs-co-hoa', area: 'dh', cafe: true, cafeMonths: 1, once: true, face: 'coHoa', title: 'Cô Hoa muốn gửi cơm hộp', who: 'none', deadline: 3,
    say: 'Cô Hoa cơm tấm đầu ngõ ghé quán: “Con ơi, tụi sinh viên ngồi học cả ngày, trưa đói bụng toàn chạy ra quán cô. Hay cô gửi cơm hộp bán trong quán con, bán được hộp nào cô chia con phần đó?”',
    choices: [
      { label: 'Hợp tác, chia tiền mỗi hộp', effects: [{ cafe: 'coHoaCo' }, { local: { coHoa: 5 } }], result: 'Mỗi trưa cô Hoa mang một thùng cơm hộp còn nóng qua. Sinh viên khỏi phải bỏ chỗ đi ăn, mình có thêm chút tiền. Có điều quán hơi có mùi cơm, khách đọc sách ít hơn chút.' },
      { label: 'Thôi cô, giữ quán sạch mùi', lazy: true, effects: [{ local: { coHoa: -3 } }], result: 'Cô Hoa cười: “Ừ, quán sách mà, cô hiểu.” Mà mấy bữa sau cô chào mình hơi nhạt.' },
    ],
  },
  // Căn tin văn phòng Bước 7E1: chuyện của căn tin (KICH-BAN-QUAN.md C, chưa có app giao hàng). area 'tt' + cantin: true = đã thuê căn tin
  //   (đủ cantinMonths tháng; may: cấp máy pha; noDeal: chưa có hợp đồng cơm; needRv: đủ bài review; mui: chưa có máy hút mùi, còn bán món chiên).
  //   Chỉ rơi vào ngày thường. Tiệc gấp, cúp điện không có Để sau (chuyện trong ngày). Vắng chủ thì quản lý dãy Phố TT gọi. Hệ quả { cantin: … } ở js/systems/cantin.js sitOwn, số ở data/cantin.js sits.
  {
    id: 'qv-tiec-hop', area: 'tt', cantin: true, cantinMonths: 1, cooldown: 3, title: 'Tầng 7 đặt tiệc trà gấp', who: 'none',
    say: 'Chị thư ký công ty tầng 7 chạy xuống quầy, tay cầm điện thoại: “Em ơi, 3 giờ chiều nay sếp chị họp với đối tác, đặt giùm chị 30 phần trà với bánh nha. Còn đúng 2 tiếng, kịp không em?” {cantin:tay}',
    choices: [
      { label: 'Nhận, cả quán chạy ({cantin:tiecTien})', effects: [{ cantin: 'tiecBan' }], result: '' },
      { label: 'Nhận, gọi thêm người phụ tạm', cost: 600000, effects: [{ cantin: 'tiecTam' }], result: '' },
      { label: 'Xin lỗi chị, gấp quá', lazy: true, effects: [], result: 'Chị thư ký hơi tiếc: “Ừ, vậy chị gọi bên ngoài.” Chiều đó thấy shipper tiệm bánh khác ôm hộp lên tầng 7.' },
    ],
  },
  {
    id: 'qv-hop-dong', area: 'tt', cantin: true, cantinMonths: 1, noDeal: true, cooldown: 6, title: 'Công ty muốn đặt cơm trưa cả tháng', who: 'none', deadline: 3,
    say: 'Chị trưởng phòng hành chính {cantin:firm} tầng {cantin:tang} xuống quầy: “Công ty chị muốn đặt cơm trưa {cantin:dealN} suất mỗi ngày thường, 11 giờ giao lên. Đặt đều ba tháng nên giá {cantin:dealGia} một suất thôi nha em. Cuối tháng công ty chuyển khoản.”',
    choices: [
      { label: 'Ký ba tháng', effects: [{ cantin: 'dealKy' }], result: 'Chị trưởng phòng bắt tay: “Mai 11 giờ nha em, thiếu bữa nào là nhân viên chị đói đó.” Lời mỗi suất mỏng, trưa bếp bận hơn, mà ngày thường nào cũng có tiền. Bếp phải có người: mình đứng quán, Barista hoặc Bếp.' },
      { label: 'Không ký, bếp nhỏ ôm không nổi', lazy: true, effects: [], result: 'Chị trưởng phòng gật đầu: “Ừ, để chị hỏi bên suất ăn công nghiệp.” Bếp căn tin vẫn nhẹ nhàng như cũ.' },
    ],
  },
  {
    id: 'qv-review-1sao', area: 'tt', cantin: true, needRv: true, cooldown: 4, title: 'Bài 1 sao trên nhóm toà', who: 'none', deadline: 2,
    say: 'Trên nhóm “Hội nhân viên Toà Sao Mai” có bài mới: “Căn tin dưới sảnh order ly cà phê mà đứng chờ 10 phút, trễ họp. 1 sao.” Bài có mấy chục lượt thả mặt giận, ai cũng vào hỏi “căn tin nào vậy”.',
    choices: [
      { label: 'Nhắn xin lỗi, tặng phiếu 5 ly', cost: 150000, effects: [{ cantin: 'rvXinLoi' }], result: 'Bạn kia bất ngờ, sửa bài thành 4 sao: “Chủ quán nhắn xin lỗi đàng hoàng, tặng phiếu luôn.” Bình luận đổi giọng hết, có người hẹn trưa xuống thử.' },
      { label: 'Vào giải thích giờ trưa đông', effects: [{ cantin: 'rvGiaiThich' }], result: '' },
      { label: 'Kệ, mai người ta quên', lazy: true, effects: [{ cantin: 'rvKe' }], result: 'Bài trôi xuống sau hai hôm, mà ai đọc cũng nhớ. Mấy hôm nay căn tin vắng hơn chút.' },
    ],
  },
  {
    id: 'qv-mui', area: 'tt', cantin: true, mui: true, cooldown: 4, title: 'Ban quản lý nhắc mùi đồ ăn', who: 'none', deadline: 2,
    say: 'Chị bên ban quản lý toà đi ngang quầy, khẽ che mũi: “Em ơi, mùi chiên trứng bay ra tận sảnh, công ty tầng 3 phàn nàn rồi. Toà cấm mùi đồ ăn ở sảnh nha, lần sau là chị lập biên bản.”',
    choices: [
      { label: 'Lắp máy hút mùi', cost: 15000000, effects: [{ cantin: 'muiMay' }], result: 'Thợ tới lắp máy hút mùi ngay trên chỗ chiên trứng. Sảnh thơm mùi cà phê, chị ban quản lý ghé ngửi thử, gật gù. Từ giờ hết bị nhắc.' },
      { label: 'Thôi bán bánh mì ốp la', lazy: true, effects: [{ cantin: 'muiBo' }], result: 'Dẹp chảo chiên. Buổi sáng mất món bánh mì ốp la, có khách quen hỏi hoài. Có máy hút mùi hoặc nâng cấp Bếp thì bán lại được.' },
      { label: 'Cãi: căn tin mà không mùi sao được', effects: [{ cantin: 'muiCai' }], result: '' },
    ],
  },
  {
    id: 'qv-latte', area: 'tt', cantin: true, cantinMonths: 1, may: 1, cooldown: 6, title: 'Reviewer chụp ly latte', who: 'none', deadline: 2,
    say: 'Một chị ăn mặc sành điệu ngồi bàn sát kính, chụp ly latte hình chiếc lá từ mọi góc. Có khách quen thì thầm: “Chị đó review đồ uống, trăm nghìn người theo dõi đó.”',
    choices: [
      { label: 'Mời chị ly sau, thêm cái bánh', cost: 100000, effects: [{ cantin: 'latteMoi' }], result: '' },
      { label: 'Kệ, phục vụ như mọi khách', lazy: true, effects: [{ cantin: 'latteKe' }], result: '' },
    ],
  },
  {
    id: 'qv-mat-dien-toa', area: 'tt', cantin: true, cooldown: 5, title: 'Toà bảo trì điện cả ngày', who: 'none',
    say: 'Ban quản lý dán thông báo: hôm nay bảo trì hệ thống điện cả toà tới 7 giờ tối. Thang máy chạy máy phát, còn sảnh tắt đèn, máy pha, tủ mát, bếp điện nghỉ hết.',
    choices: [
      { label: 'Bán phin, bánh mì nguội', effects: [{ cantin: 'dienBan' }], result: 'Bếp ga mini đun nước pha phin, bánh mì nguội xếp lên quầy. Khách ít hơn nửa, mà ai xuống cũng cảm ơn: “May còn chỗ có cà phê.”' },
      { label: 'Nghỉ một bữa', lazy: true, effects: [{ cantin: 'dienNghi' }], result: 'Kéo rèm, dán giấy “Toà cúp điện, mai mở lại”. Người làm được nghỉ, hôm nay không tính công.' },
    ],
  },
  // Căn tin Bước 7E2: quán chuỗi Mây Coffee (chainMonths: chuỗi về đủ bấy nhiêu tháng; barista: có barista Giỏi / Cao thủ; mua: sao từ 3,8 hoặc nâng cấp từ 4 món)
  {
    id: 'qv-barista', area: 'tt', cantin: true, chainMonths: 1, barista: true, cooldown: 6, weight: 2, title: '{cantin:chuoi} rủ barista', who: 'none', deadline: 3,
    say: 'Chị quản lý {cantin:chuoi} bên cạnh ghé quầy, đưa danh thiếp cho {cantin:bar}: “Em pha khéo quá, qua chị làm, lương {cantin:barGia} một tháng, có bảo hiểm đủ.” {cantin:Bar} ({cantin:barBac}) quay qua nhìn mình, chưa biết tính sao.',
    choices: [
      { label: 'Tăng lương lên {cantin:barGiu} để giữ', effects: [{ cantin: 'barGiu' }], result: '{cantin:Bar} cười: “Vậy em ở lại. Ở đây quen khách rồi, đi đâu cũng tiếc.”' },
      { label: 'Hứa cho đi học pha chế', cost: 3000000, effects: [{ cantin: 'barHoc' }], result: '' },
      { label: 'Để đi', lazy: true, effects: [{ cantin: 'barDi' }], result: '{cantin:Bar} cúi đầu cảm ơn rồi dọn tạp dề qua {cantin:chuoi}. Quầy pha trống, phải tìm barista mới.' },
    ],
  },
  {
    id: 'qv-chuoi-mua', area: 'tt', cantin: true, chainMonths: 3, mua: true, once: true, title: '{cantin:chuoi} hỏi mua lại căn tin', who: 'none', deadline: 3,
    say: 'Anh giám đốc vùng của {cantin:chuoi} mời mình ly cà phê bên quán họ: “Căn tin của em làm tốt, khách văn phòng nhắc hoài. Chuỗi muốn có thêm điểm bán trong toà. Em sang lại cho anh {cantin:muaGia}, ban quản lý trả em cọc, người làm anh trả lương đủ.”',
    choices: [
      { label: 'Bán ({cantin:muaGia})', effects: [{ cantin: 'muaBan' }], result: '' },
      { label: 'Không bán, căn tin là của em', lazy: true, effects: [{ cantin: 'muaKhong' }], result: 'Anh giám đốc nhún vai: “Tiếc ghê. Vậy mình cạnh tranh đàng hoàng nha.” Chiều đó bảng mua 1 tặng 1 bên kia treo to hơn thường lệ.' },
    ],
  },
  // Căn tin Bước 7E3: anh Leo (người đặc biệt dãy Phố TT) với căn tin (js/systems/cantin.js leoCheck hẹn, mình đứng ở Phố TT)
  {
    id: 'qv-leo-menu', title: '{ai} chê menu không có tiếng Anh', who: 'any', scheduled: true, deadline: 3,
    say: '{ai} cầm tờ menu căn tin lật qua lật lại: “Bạn tôi ở tầng 9 hỏi tôi ‘cơm gạo lứt’ là gì. Người nước ngoài trong toà nhiều lắm, menu không có tiếng Anh thì họ chỉ dám gọi cà phê thôi.”',
    choices: [
      { label: 'Nhờ anh viết giùm (bao cà phê một tháng)', cost: 300000, effects: [{ cantin: 'leoViet' }], result: '{ai} viết tay cả buổi tối, còn ghi chú “less sugar? just ask!”. Từ hôm sau khách nước ngoài ghé đông hơn, ai cũng khen menu dễ hiểu.' },
      { label: 'Tự dịch bằng máy', effects: [{ cantin: 'leoDich' }], result: 'Menu mới in xong, {ai} đọc tới “Broken rice with sad egg” thì cười chảy nước mắt. Khách tây cũng cười, mà vẫn gọi được món. Có người chụp đăng mạng cho vui.' },
      { label: 'Kệ, khách chỉ hình là được', lazy: true, effects: [{ cantin: 'leoKe' }], result: '{ai} nhún vai: “Okay…” rồi ghi gì đó vào sổ tay. Lần chấm điểm sau chắc mục menu thấp.' },
    ],
  },
  {
    id: 'qv-leo-cham', title: '{ai} chấm điểm căn tin', who: 'any', scheduled: true, deadline: 3,
    say: '{ai} ngồi bàn sát kính cả buổi, ghi chép kỹ rồi đưa mình xem trước bài blog “Leo’s Saigon Eats”: {cantin:leoBang}. Trung bình {cantin:leoDiem}/10. “Tôi đăng tối nay nha. Khách nước ngoài trong toà đọc blog tôi hết đó.”',
    choices: [
      { label: 'Cảm ơn anh, cứ đăng', lazy: true, effects: [{ cantin: 'leoDang' }], result: '' },
      { label: 'Nhờ anh khoan đăng, em sửa đã', effects: [{ cantin: 'leoKhoan' }], result: '{ai} hơi phật ý: “Blog tôi viết thật mà…” Nhưng cũng gật: tháng sau anh chấm lại. Sửa chỗ điểm thấp nhất đi.' },
    ],
  },
  // ----- Cà phê sách Bước 6D3: người thuê dãy Làng ĐH (js/systems/cafe.js tenantCheck / baoCheck / artCheck, { cafe: … }) -----
  {
    id: 'qs-lam-them', title: 'Xin làm thêm ở quán', who: 'none', scheduled: true, deadline: 3,
    say: '{ai} ghé quán, cầm cuốn giáo trình: “Chủ trọ ơi, em học buổi sáng, chiều tối rảnh. Quán mình đang thiếu người {cafe:viec}, cho em làm thêm nha? Trừ vô tiền phòng giùm em, chừng {cafe:tien} một tháng. Có điều mùa thi em phải ôn, hè em về quê.”',
    choices: [
      { label: 'Nhận, trừ vào tiền phòng', effects: [{ cafe: 'lamThem' }], result: '{ai} mừng rỡ: “Mai em mặc tạp dề vô liền!” Rẻ hơn thuê người ngoài, mà ở ngay dãy. Mùa thi, mùa hè thì phải lo người thay.' },
      { label: 'Thôi, em lo học đi', lazy: true, effects: [{ cafe: 'khongLamThem' }], result: '{ai} gãi đầu: “Dạ, vậy em ráng học.” Hơi buồn chút.' },
    ],
  },
  {
    id: 'qs-bao', title: '{ai} xin phụ quán', who: 'none', scheduled: true, deadline: 4,
    say: '{ai} đứng ngoài cửa quán, áo sơ mi trắng ủi thẳng: “Chủ trọ ơi, chủ trọ giúp em nhiều quá, em không biết lấy gì trả. Cho em phụ quán buổi tối nha? Lương bao nhiêu cũng được, {cafe:baoTien} thôi cũng được. Hè em không về quê, em ở lại làm.”',
    choices: [
      { label: 'Nhận em', effects: [{ cafe: 'baoNhan' }], result: '{ai} cúi đầu cảm ơn, mai tới sớm nhất quán: lau bàn, xếp sách, học thuộc thực đơn trong một buổi. Chăm thấy thương.' },
      { label: 'Quán đủ người rồi em', lazy: true, effects: [{ cafe: 'baoKhong' }], result: '{ai} cười: “Dạ, khi nào cần người chủ trọ nhớ gọi em nha.”' },
    ],
  },
  {
    id: 'qs-nghe-si', title: '{ai} muốn góp chút nghệ thuật', who: 'none', scheduled: true, deadline: 4,
    say: '{ai} ghé quán, ôm một xấp tranh và cây đàn: “Chủ trọ ơi, quán đẹp mà tường còn trống. Cho em treo mấy bức tranh bán thử, bán được quán lấy {cafe:tranhCat}. Hay em ôm đàn hát mỗi tối thứ Bảy cũng được, khỏi trả tiền, em chỉ cần có chỗ hát.”',
    choices: [
      { label: 'Treo tranh bán ở quán', effects: [{ cafe: 'tranh' }], result: 'Ba bức tranh treo trên tường sau quầy, có gắn giá. Khách vô ai cũng ngước nhìn, quán có gu hẳn.' },
      { label: 'Hát mỗi tối thứ Bảy', effects: [{ cafe: 'hat' }], result: 'Tối thứ Bảy, {ai} kê ghế đẩu ở góc cạnh quầy, ôm đàn hát. Khách nhóm kéo tới nghe, khách học bài thì hơi khó tập trung.' },
      { label: 'Quán học bài, để yên tĩnh', lazy: true, effects: [{ cafe: 'ngheKhong' }], result: '{ai} gật đầu: “Dạ, em hiểu.” Mà mặt hơi xìu.' },
    ],
  },
  // ----- Chương 4 Bước 6A: anh Quân hỏi mua dãy hẻm 47 (js/systems/milestone.js, { mg: … }). Hẻm 47 không bán được: bấm Bán thì có người can -----
  {
    id: 'c4-moi-gioi', face: 'anhQuan', title: 'Anh Quân trả giá thật', who: 'none', scheduled: true,
    say: 'Anh Quân môi giới quay lại, lần này cầm sẵn hợp đồng: “{mg:lanTruoc}Metro chạy rồi, dãy {mg:tang} trong hẻm 47 bên em trả {mg:gia}, chuyển khoản liền trong tuần. Tiền tỷ đó chủ trọ, đâu phải tiền triệu đâu. Chốt kèo không?”',
    choices: [
      { label: 'Không bán, giữ cho Cô Ba', effects: [{ mg: 'giu' }], result: 'Anh Quân lắc đầu cười, cất hợp đồng. Chiều đó cô Tư kể khắp hẻm: “Chủ trọ không bán đó nghen, giữ cho bả Ba!” Hàng xóm gật gù, người thuê mừng ra mặt.' },
      { label: 'Bán!', effects: [{ mg: 'ban' }], result: 'Anh Quân bắt tay thiệt chặt: “Chốt! Mai em đem giấy qua ký nha chủ trọ.” Tối đó điện thoại reo…' },
      { label: 'Để em suy nghĩ', lazy: true, effects: [{ mg: 'cho' }], result: 'Anh Quân để lại danh thiếp: “Ừ, ba tháng nữa em ghé hỏi lần cuối. Giá này hiếm lắm đó nha.”' },
    ],
  },
  {
    id: 'c4-moi-gioi-2', face: 'anhQuan', title: 'Anh Quân hỏi lần cuối', who: 'none', scheduled: true,
    say: 'Anh Quân ghé lần cuối: “Bên mua chịu thêm nè, {mg:gia2}. Giá này qua tháng là không còn đâu chủ trọ. Bán hay giữ, chủ nói một tiếng thôi.”',
    choices: [
      { label: 'Không bán, giữ cho Cô Ba', effects: [{ mg: 'giu' }], result: 'Anh Quân thở dài: “Thôi được, chủ trọ có tâm ghê.” Cô Tư nghe được, chiều đó cả hẻm biết. Người thuê mừng ra mặt.' },
      { label: 'Bán!', effects: [{ mg: 'ban' }], result: 'Anh Quân mừng rỡ: “Chốt! Mai em đem giấy qua ký.” Tối đó điện thoại reo…' },
      { label: 'Ậm ừ cho qua', lazy: true, effects: [{ mg: 'im' }], result: 'Anh Quân chờ hoài không thấy trả lời, nhắn: “Vậy thôi nha, bên mua lấy chỗ khác rồi.” Dãy trọ vẫn là của mình.' },
    ],
  },
  {
    id: 'c4-ban-hut-coba', face: 'coBa', faceOver: true, title: 'Cô Ba gọi video', who: 'none', scheduled: true,
    say: 'Tối, Cô Ba gọi video, mặt buồn hiu: “Cô Tư nói con tính bán dãy trọ hả con? Cô không cấm… Mà dãy đó cô gầy dựng từ hồi còn con gái. Người ta ở đó như người nhà. Con bán thiệt hả, cô buồn lắm nghen…”',
    choices: [
      { label: 'Dạ… để con nghĩ lại', effects: [{ mg: 'coba' }], result: 'Cô Ba không nói gì thêm, chỉ “ừ” một tiếng rồi cúp máy. Một lúc sau có tiếng gõ cửa…' },
    ],
  },
  {
    id: 'c4-ban-hut-nguoi', title: '{ai} gõ cửa', who: 'any', scheduled: true,
    say: '{ai} đứng ngoài cửa, mắt đỏ hoe: “{mg:nanni}”{mg:dacBiet}',
    choices: [
      { label: 'Thôi, con giữ', effects: [{ mg: 'thoi' }], result: 'Chủ trọ nhắn anh Quân: “Thôi, em giữ.” Anh Quân nhắn lại: “Tiếc ghê, có gì gọi anh.” Sáng hôm sau cả dãy thở phào, Cô Ba gửi cái sticker trái tim.' },
    ],
  },

  // ----- Bán dãy thứ hai (KICH-BAN-BAN-DAY.md Bước 3, js/systems/branch.js { c4: … }, chữ {ban:…}). Hiện thẳng, không bốc ngẫu nhiên -----
  {
    id: 'c4-ban-nan-ni', title: 'Người thuê năn nỉ', who: 'any', scheduled: true, noStaff: true,
    say: '{ai} ({phong}) nghe tin chủ tính bán dãy, chạy ra đứng chặn cửa, mắt đỏ hoe: “{ban:nanni}”',
    choices: [
      { label: 'Vẫn bán', effects: [{ c4: 'banVan' }], result: '{ai} cúi mặt: “Dạ… chủ tính vậy thì thôi.” Anh Quân hẹn ngày 1 tháng sau giao dãy. Trong tháng đổi ý thì mở Bản đồ bấm Huỷ bán.' },
      { label: 'Thôi, con giữ', lazy: true, effects: [{ c4: 'banGiu' }], result: '{ai} mừng muốn khóc, chạy đi báo cả dãy. Chủ trọ nhắn anh Quân: “Thôi, em giữ.” Anh Quân thả cái sticker cười: “Dạ, em biết mà.”' },
    ],
  },
  {
    id: 'c4-ban-tien', face: 'tien', title: '{ban:tienAi} tiễn chủ trọ', who: 'none', scheduled: true,
    say: '{ban:tienSay}',
    choices: [
      { label: '{ban:tienCam}', effects: [{ c4: 'tien2' }], result: 'Chủ trọ cầm món quà nhỏ, ngoái lại nhìn dãy trọ cũ một cái rồi đi. {ban:tienAi} đứng vẫy tới khuất đầu đường.' },
    ],
  },
  {
    id: 'c4-quan-hoi', face: 'anhQuan', title: 'Anh Quân có khách', who: 'none', scheduled: true,
    say: 'Anh Quân nhắn: “Chủ trọ ơi, em thấy {ban:day} tháng rồi lỗ {ban:lo}. Bên em có khách muốn sang lại đó, trả {ban:gia}. Anh bán không? Bán rồi qua khu khác làm lại cũng được mà.”',
    choices: [
      { label: 'Cho em xem giá', effects: [{ c4: 'quanXem' }], result: 'Anh Quân gửi liền bảng giá chi tiết.' },
      { label: 'Thôi, em giữ', lazy: true, effects: [{ c4: 'quanGiu' }], result: 'Anh Quân: “Dạ, có gì gọi em nha. Khách này còn chờ.”' },
    ],
  },

  // ----- Chương 4 Bước 4B: tình huống theo khu (js/systems/areas.js sitEffect). area = id dãy (chỉ bốc khi tính cho dãy đó, vắng chủ thì quản lý gọi),
  //   cal = tháng lịch, must = { months, day, unless } hẹn chắc mỗi năm (scheduled), dayFrom = bốc từ ngày đó (chuyện cuối tháng) -----
  {
    id: 'dh-nhap-hoc', area: 'dh', cal: [8, 9], title: 'Phụ huynh xin bớt giá', who: 'none', needEmpty: true, weight: 4, deadline: 2,
    say: 'Một chị dắt con gái tới xem phòng, tay cầm giấy báo nhập học: “Con tui đậu rồi nè! Ở đây cả 4 năm luôn, chủ trọ bớt chút đỉnh cho sinh viên nha. Học là để đổi đời mà!”',
    choices: [
      { label: 'Giảm 5%, ký hợp đồng 12 tháng', effects: [{ area: 'nhapHoc' }], result: '{nguoiMoi} dọn vào {phongMoi}, hợp đồng 12 tháng. Chị phụ huynh dúi thêm bịch cam: “Gửi chủ trọ nha!”' },
      { label: 'Giữ giá', lazy: true, effects: [{ area: 'nhapHocGia' }], result: 'Phụ huynh lắc đầu: “Để tui dắt con đi coi thêm vài chỗ.”' },
    ],
  },
  {
    id: 'dh-o-ghep', area: 'dh', title: 'Ba đứa ở ghép phòng {phong}', who: 'type:sinh-vien', oncePer: 'who', weight: 3, deadline: 3,
    say: '{ai} rủ thêm hai đứa bạn: “Chủ trọ ơi, cho ba đứa tụi em ở chung {phong} nha, tụi em góp thêm tiền phòng. Sinh viên mà, ăn mì gói cũng là một loại trải nghiệm!”',
    choices: [
      { label: 'Cho ở ba người (tiền phòng +30%)', effects: [{ area: 'ghep' }, { happy: 4, to: 'who' }], result: 'Ba đứa dọn vô, chen chúc mà vui. Phòng hao nhanh gấp đôi, hàng xóm sát vách hơi khó chịu.' },
      { label: 'Chỉ cho hai người (tiền phòng +15%)', lazy: true, effects: [{ area: 'ghep2' }, { happy: 1, to: 'who' }], result: '“Dạ, vậy một đứa ở chỗ khác.” Phòng {phong} giờ hai người.' },
    ],
  },
  {
    id: 'dh-thi', area: 'dh', cal: [12, 6], title: 'Xin giờ yên lặng mùa thi', who: 'none', minPeople: 3, cooldown: 3, weight: 4, deadline: 3,
    say: 'Mùa thi tới, mấy bạn sinh viên gõ cửa: “Chủ trọ ơi, sau 10 giờ tối cho cả dãy giữ yên lặng được không? Qua môn là được, không cần điểm cao, mà ồn vầy là rớt thiệt á!”',
    choices: [
      { label: 'Treo bảng nội quy giờ yên lặng', effects: [{ area: 'quiet' }], result: 'Bảng treo ở cầu thang. Mấy người ồn ào làu bàu, còn lại cảm ơn rối rít. Mùa thi này hết ai than ồn.' },
      { label: 'Kệ', lazy: true, effects: [], result: 'Tối nào cũng ồn. Sinh viên ôm sách ra quán cà phê ngồi.' },
    ],
  },
  {
    id: 'dh-he', area: 'dh', must: { months: [6], day: 5 }, scheduled: true, title: 'Hè về quê, xin giữ phòng', who: 'type:sinh-vien', deadline: 4,
    say: 'Hè rồi, {ai} với mấy bạn sinh viên ôm balo: “Tụi em về quê hai tháng. Chủ trọ cho giữ phòng, trả nửa giá được hông? Tháng 8 tụi em lên lại liền!”',
    choices: [
      { label: 'Cho giữ phòng nửa giá 2 tháng', lazy: true, effects: [{ area: 'heGiu' }, { happy: 4, to: 'type:sinh-vien' }], result: 'Sinh viên gửi đồ lại, khoá cửa về quê. Hai tháng ít tiền mà tháng 8 khỏi tìm người.' },
      { label: 'Không cho, trả phòng', effects: [{ area: 'heTra' }], result: 'Cuối tháng sinh viên dọn đồ về quê. Tháng 8 mùa nhập học tìm người mới.' },
    ],
  },
  {
    id: 'dh-ktx', area: 'dh', title: 'Trường mở ký túc xá mới', who: 'none', once: true, minM: 2, weight: 2, deadline: 3,
    say: 'Tin trên nhóm sinh viên: trường mở thêm ký túc xá mới, giá rẻ bèo, có máy lạnh. Hai tháng tới người xem phòng chắc thưa hẳn.',
    choices: [
      { label: 'Giảm giá tháng đầu các phòng trống', effects: [{ area: 'ktxGiam' }], result: 'Bảng GIẢM GIÁ THÁNG ĐẦU dán khắp cổng. Ký túc xá rẻ thật mà 10 giờ đóng cổng, vẫn có người ghé.' },
      { label: 'Kệ', lazy: true, effects: [{ area: 'ktx' }], result: 'Hai tháng tới người xem thưa thớt.' },
    ],
  },
  {
    id: 'kcn-khat', area: 'kcn', title: 'Xin khất tới ngày lương', who: 'none', minPeople: 3, dayFrom: 23, cooldown: 2, weight: 3, deadline: 2,
    say: 'Gần cuối tháng, mấy anh chị công nhân rủ nhau qua: “Chủ trọ ơi, ngày 10 lương mới về. Cho tụi em khất tới ngày 10 nha, lương về là trả liền, không thiếu một đồng!”',
    choices: [
      { label: 'Cho khất tới ngày 10', lazy: true, effects: [{ area: 'khat' }], result: 'Mấy người cảm ơn rối rít. Ngày 10 lương về thì trả (có người lỡ tiêu mất).' },
      { label: 'Đòi đủ cuối tháng', effects: [{ area: 'doi' }], result: 'Mấy người chạy vay mượn khắp nơi, mặt buồn hiu.' },
    ],
  },
  {
    id: 'kcn-tang-ca', area: 'kcn', title: 'Tăng ca về khuya gõ cổng', who: 'type:cong-nhan', nightGate: true, once: true, weight: 2, deadline: 3,
    say: '{ai} gãi đầu: “Xưởng bắt tăng ca tới 11 giờ đêm, về tới cổng khoá rồi, đêm nào cũng phải gõ. Tăng ca thì mệt, mà không tăng ca thì… mệt hơn, vì nghèo!”',
    choices: [
      { label: 'Làm thêm chìa khoá cổng', cost: 300000, effects: [{ money: -300000 }, { area: 'keys' }, { happy: 3, to: 'type:cong-nhan' },
        { chance: 0.15, yes: [{ money: -500000 }, { result: 'Mỗi người một chìa, hết gõ cổng. Mà có đêm ai quên khoá, mất cái xe đạp để ở sân, chủ trọ đền 500k.' }], no: [] }],
        result: 'Mỗi người một chìa, về khuya tự mở. Hết gõ cổng.' },
      { label: 'Thuê bảo vệ đêm', effects: [{ area: 'gate' }, { happy: 1, to: 'type:cong-nhan' }], result: 'Vô Tìm người làm, tuyển Bảo vệ đêm cho dãy này. Có người trực rồi thì hết gõ cổng.' },
      { label: 'Kệ', lazy: true, effects: [{ area: 'gate' }, { happy: -2, to: 'type:cong-nhan' }], result: 'Đêm nào cũng có tiếng gõ cổng. Mỗi tháng công nhân lại bực thêm.' },
    ],
  },
  {
    id: 'kcn-ve-que', area: 'kcn', must: { months: [1], day: 4 }, scheduled: true, title: 'Về quê ăn Tết', who: 'none', minPeople: 1, deadline: 5,
    say: 'Gần Tết, cả dãy xách giỏ về quê: “Chủ trọ giữ phòng giùm nha, ra Giêng tụi em lên lại!” Mà năm nào cũng có người ở quê luôn, kiếm việc gần nhà.',
    choices: [
      { label: 'Giữ phòng, có cọc là được', lazy: true, effects: [{ area: 'veQue' }], result: 'Ai cũng gửi chìa. Ra Giêng chắc vài người không lên lại (mất cọc).' },
      { label: 'Tặng mỗi người 200k tiền xe', effects: [{ area: 'tienXe' }], result: 'Ai cũng cảm động: “Chủ trọ tâm lý quá!” Ra Giêng chắc ai cũng lên lại.' },
    ],
  },
  {
    id: 'kcn-cat-giam', area: 'kcn', title: 'Xưởng cắt giảm người', who: 'type:cong-nhan', once: true, minPeople: 3, minM: 1, weight: 2, deadline: 3,
    say: '{ai} buồn so: “Xưởng cắt giảm rồi chủ trọ ơi, em với mấy người nữa mất việc. Đang chạy đi xin chỗ khác…” Ai cũng lo, có người tính về quê.',
    choices: [
      { label: 'Giảm 30% tiền phòng 2 tháng', effects: [{ area: 'catGiam' }], result: 'Mấy người rơm rớm: “Ơn này em nhớ.” Hai tháng ít tiền mà giữ được người.' },
      { label: 'Cho khất tháng này', lazy: true, effects: [{ area: 'catKhat' }], result: 'Ghi sổ nợ. Có việc mới, ngày 10 có lương thì trả.' },
      { label: 'Để họ đi', effects: [{ area: 'catDi' }], result: 'Cuối tháng mấy người dọn đi. Cả dãy buồn.' },
    ],
  },
  {
    id: 'kcn-xe-dua-don', area: 'kcn', title: 'Xe đưa đón bóp kèn lúc 5 giờ sáng', who: 'none', cooldown: 6, weight: 2, deadline: 3,
    say: 'Xe đưa đón công nhân đậu ngay trước cổng từ 5 giờ sáng, nổ máy, bóp kèn. Mấy người làm ca đêm than: “Vừa chợp mắt là nghe tin tin! Ngủ chưa đủ 3 tiếng nữa.”',
    choices: [
      { label: 'Nhờ chú Lâm nói nhà xe dời chỗ', effects: [{ ifClose: ['chuLam', 30],
        yes: [{ happy: 3, to: 'all' }, { result: 'Chú Lâm quen tài xế, nói một câu là xe dời ra đầu đường. Cả dãy ngủ ngon.' }],
        no: [{ happy: -1, to: 'all' }, { result: 'Chú Lâm chưa thân mình mấy, nói qua loa cho có. Xe vẫn đậu đó.' }] }], result: '' },
      { label: 'Kệ', lazy: true, effects: [{ happy: -2, to: 'all' }], result: 'Sáng nào cũng tin tin. Cả dãy ngáp dài.' },
    ],
  },
  {
    id: 'tt-pccc', area: 'tt', must: { months: [3], day: 8, unless: 'pccc' }, scheduled: true, title: 'Kiểm tra phòng cháy', who: 'none', deadline: 3,
    say: 'Đoàn kiểm tra phòng cháy chữa cháy tới: “Phố trung tâm mà chưa có bình chữa cháy, đèn thoát hiểm, đầu báo khói? Lắp đủ đi, không là phạt.”',
    choices: [
      { label: 'Lắp đủ bình, đèn thoát hiểm', cost: 12000000, effects: [{ money: -12000000 }, { area: 'pccc' }, { happy: 2, to: 'all' }], result: 'Bình đỏ, đèn EXIT xanh sáng choang. Người thuê thấy yên tâm hẳn.' },
      { label: 'Chịu phạt 5tr, lắp sau', lazy: true, effects: [{ money: -5000000 }, { rep: -0.2 }, { area: 'pcccPhat' }], result: 'Biên bản phạt dán ngay cổng, ai đi ngang cũng thấy. Ba tháng nữa đoàn quay lại.' },
    ],
  },
  {
    id: 'tt-gui-xe', area: 'tt', title: 'Bãi giữ xe tăng giá', who: 'none', once: true, minPeople: 2, weight: 3, deadline: 3,
    say: 'Bãi giữ xe đầu phố tăng giá, người thuê than trong nhóm chat: “Tiền gửi xe sắp bằng tiền phòng rồi! Lương thì không tăng, chỉ có giá là tăng.”',
    choices: [
      { label: 'Bù một nửa (1,5tr/tháng, 6 tháng)', effects: [{ area: 'park' }], result: 'Người thuê thả tim tin nhắn. Sáu tháng tới mỗi tháng chủ trọ bù 1,5tr tiền gửi xe.' },
      { label: 'Kệ', lazy: true, effects: [{ area: 'parkGrief' }], result: 'Người thuê than hoài. Sáu tháng tới ai cũng bực tiền gửi xe.' },
    ],
  },
  {
    id: 'tt-cong-ty', area: 'tt', title: 'Công ty xin thuê mấy phòng', who: 'none', once: true, needEmpty: 2, weight: 3, deadline: 3,
    say: 'Chị nhân sự một công ty gần đó gọi: “Bên em cần chỗ ở cho nhân viên mới. Thuê luôn mấy phòng trống, trả trước 6 tháng, chủ trọ để giá 95% được không ạ?”',
    choices: [
      { label: 'Nhận (giá 95%, trả trước 6 tháng)', effects: [{ area: 'congTy' }], result: 'Ký liền {soPhong} phòng, nhận trước {tien}. Nhân viên mới dọn vào trong tuần.' },
      { label: 'Không', lazy: true, effects: [], result: 'Chị nhân sự cảm ơn rồi gọi chỗ khác.' },
    ],
  },
  {
    id: 'tt-ngan-ngay', area: 'tt', title: 'Khách du lịch hỏi thuê một tuần', who: 'none', needEmpty: true, cooldown: 3, weight: 2, deadline: 2,
    say: 'Hai bạn khách du lịch kéo vali hỏi: “Có phòng thuê một tuần không anh? Tụi em trả cao, chỉ cần chỗ ngủ gần phố đi bộ.”',
    choices: [
      { label: 'Cho thuê 7 đêm (gấp 1,5 giá ngày)', effects: [{ area: 'nganNgay' }], result: 'Khách trả {tien}. Đêm nào cũng về khuya, kéo vali lộc cộc, hàng xóm phòng bên khó chịu.' },
      { label: 'Không', lazy: true, effects: [], result: 'Khách kéo vali đi tìm homestay.' },
    ],
  },
  {
    id: 'tt-review', area: 'tt', title: 'Review chê… thang máy', who: 'none', cooldown: 6, weight: 2, deadline: 3,
    say: 'Trên nhóm review có bài một sao: “Thang máy hư hoài, chờ muốn xỉu!” …mà dãy trọ làm gì có thang máy. Bình luận bên dưới cười rần rần.',
    choices: [
      { label: 'Trả lời nhẹ nhàng', effects: [{ rep: 0.1 }], result: 'Chủ trọ trả lời: “Dãy mình chưa có thang máy, chỉ có cầu thang giúp bạn khoẻ mỗi ngày nha.” Ai đọc cũng khen chủ trọ có duyên.' },
      { label: 'Im lặng', lazy: true, effects: [{ rep: -0.1 }], result: 'Bài nằm đó, người lạ đọc tưởng thật.' },
    ],
  },
  // ----- Chương 4 Bước 4C: hàng xóm chính khu mới nhờ việc ({ local: { người: n } } thân, js/systems/locals.js) -----
  {
    id: 'dh-hoa-gui-xe', area: 'dh', face: 'coHoa', title: 'Cô Hoa xin gửi xe cơm qua đêm', who: 'none', cooldown: 8, weight: 2, deadline: 3,
    say: 'Cô Hoa đẩy xe cơm tấm tới cổng: “Con ơi, chỗ cô hay để xe bị dẹp rồi. Cho cô gửi xe cơm trong sân dãy con qua đêm ít bữa được hông? Sáng 5 giờ cô lấy, không làm phiền ai đâu.”',
    choices: [
      { label: 'Cho gửi', effects: [{ local: { coHoa: 6 } }, { happy: -1, to: 'all' }], result: 'Sân hơi chật, sáng sớm có tiếng lạch cạch. Cô Hoa cảm ơn rối rít, bữa nào cũng dúi cho tụi nhỏ thêm miếng chả.' },
      { label: 'Cho gửi, dặn nhẹ tay', effects: [{ local: { coHoa: 4 } }], result: '“Cô biết rồi, cô đẩy nhẹ hều.” Sáng ra cô dắt xe đi êm re.' },
      { label: 'Sân chật, không cho', lazy: true, effects: [{ local: { coHoa: -3 } }], result: 'Cô Hoa gật đầu, đẩy xe đi gửi chỗ khác. Mấy bữa sau cô chào hơi nhạt.' },
    ],
  },
  {
    id: 'dh-hoa-no', area: 'dh', face: 'coHoa', faceOver: true, title: 'Sinh viên ăn thiếu cô Hoa', who: 'type:sinh-vien', cooldown: 8, weight: 2, deadline: 3,
    say: 'Cô Hoa ghé cổng, giở cuốn sổ: “{ai} bên con ăn thiếu cô 400 ngàn hai tháng rồi. Cô không đòi gắt, mà con nói giùm cô một tiếng nghen.”',
    choices: [
      { label: 'Trả giùm một nửa', cost: 200000, effects: [{ money: -200000 }, { local: { coHoa: 5 } }, { happy: 4, to: 'who' }], result: 'Cô Hoa gạch sổ một nửa. {ai} đỏ mặt cảm ơn chủ trọ, hứa có lương làm thêm là trả nốt.' },
      { label: 'Nhắc {ai} trả', effects: [{ local: { coHoa: 2 } }, { happy: -2, to: 'who' }], result: '{ai} hơi quê nhưng cuối tuần cũng ra trả cô Hoa. Cô cười: “Vậy là được rồi.”' },
      { label: 'Chuyện riêng, kệ', lazy: true, effects: [{ local: { coHoa: -3 } }], result: 'Cô Hoa thở dài, gấp sổ lại. Từ đó cô bớt ghi sổ cho sinh viên dãy mình.' },
    ],
  },
  {
    id: 'kcn-lam-xe', area: 'kcn', face: 'chuLam', title: 'Chú Lâm xin đậu xe ôm trước cổng', who: 'none', cooldown: 8, weight: 2, deadline: 3,
    say: 'Chú Lâm dắt xe tới: “Bến cũ bị dẹp rồi con. Cho chú đậu xe ôm trước cổng dãy con, chú ngồi chờ khách. Có chú ngồi đây, trộm nó cũng ngán.”',
    choices: [
      { label: 'Cho đậu, mời ly trà', effects: [{ local: { chuLam: 6 } }], result: 'Chú Lâm kê cái ghế nhựa trước cổng. Tối có chú ngồi, cả dãy thấy yên tâm.' },
      { label: 'Cho đậu, nhớ chừa lối đi', effects: [{ local: { chuLam: 4 } }], result: '“Chú biết mà, chú đậu sát vách.” Lối đi vẫn rộng.' },
      { label: 'Không cho', lazy: true, effects: [{ local: { chuLam: -3 } }], result: 'Chú Lâm dắt xe ra đầu đường. Gặp mình chú gật đầu, không nói gì.' },
    ],
  },
  {
    id: 'kcn-lam-om', area: 'kcn', face: 'chuLam', title: 'Chú Lâm đau lưng nghỉ chạy', who: 'none', cooldown: 10, weight: 2, deadline: 3,
    say: 'Mấy bữa nay không thấy chú Lâm. Công nhân trong dãy kể: “Chú đau lưng nằm nhà, không chạy xe được. Chú sống một mình à chủ trọ.”',
    choices: [
      { label: 'Mua thuốc, gửi tiền', cost: 500000, effects: [{ money: -500000 }, { local: { chuLam: 10 } }, { happy: 2, to: 'type:cong-nhan' }], result: 'Chú Lâm cầm bịch thuốc, mắt đỏ hoe: “Chú chạy xe hai chục năm, chưa chủ trọ nào ghé thăm chú.” Công nhân trong dãy kể nhau nghe.' },
      { label: 'Ghé hỏi thăm', effects: [{ local: { chuLam: 4 } }], result: 'Ngồi nói chuyện một lúc, chú Lâm vui hẳn. Tuần sau chú chạy lại.' },
      { label: 'Bận, để sau', lazy: true, effects: [{ local: { chuLam: -2 } }], result: 'Tuần sau chú Lâm chạy lại, lưng còn khòm khòm.' },
    ],
  },
  {
    id: 'tt-tram-su-kien', area: 'tt', face: 'chiTram', title: 'Chị Trâm nhờ dán bảng sự kiện', who: 'none', cooldown: 8, weight: 2, deadline: 3,
    say: 'Chị Trâm cầm tấm bảng: “Toà chị cuối tuần có ngày hội tuyển dụng. Cho chị dựng bảng trước cổng dãy em ba ngày nha. Người thuê bên em ai muốn đổi việc thì ghé luôn.”',
    choices: [
      { label: 'Cho dựng, báo người thuê', effects: [{ local: { chiTram: 6 } }, { happy: 2, to: 'type:van-phong' }], result: 'Mấy bạn văn phòng trong dãy ghé ngày hội, có bạn được mời phỏng vấn. Chị Trâm nháy mắt: “Nhờ em đó.”' },
      { label: 'Cho dựng', effects: [{ local: { chiTram: 4 } }], result: 'Bảng dựng ba ngày, người qua lại tấp nập. Chị Trâm cảm ơn.' },
      { label: 'Cổng hẹp, không cho', lazy: true, effects: [{ local: { chiTram: -3 } }], result: 'Chị Trâm dựng bảng chỗ khác, gặp mình chỉ cười xã giao.' },
    ],
  },
  {
    id: 'tt-tram-mua', area: 'tt', face: 'chiTram', title: 'Mưa lớn, nhân viên toà bên trú nhờ', who: 'none', season: ['mua'], cooldown: 6, weight: 2, deadline: 2,
    say: 'Mưa như trút lúc tan ca. Chị Trâm dẫn mấy bạn nhân viên chạy qua: “Em ơi cho tụi chị trú nhờ dưới mái hiên dãy em chút, xe để ngoài ướt hết rồi.”',
    choices: [
      { label: 'Mở cổng, pha trà nóng', cost: 100000, effects: [{ money: -100000 }, { local: { chiTram: 6 } }], result: 'Mấy bạn ngồi uống trà, ngó quanh: “Ở đây cũng được ghê ta.” Chị Trâm nói nhỏ: “Bữa nào chị giới thiệu tụi nó qua.”' },
      { label: 'Cho trú dưới mái hiên', effects: [{ local: { chiTram: 3 } }], result: 'Mưa tạnh, mọi người cảm ơn rồi về.' },
      { label: 'Đóng cổng (giờ này ai cũng mệt)', lazy: true, effects: [{ local: { chiTram: -3 } }], result: 'Chị Trâm dẫn mọi người chạy qua mái hiên tiệm bên cạnh.' },
    ],
  },
];

// Số liệu tình huống khu (Chương 4 Bước 4B, js/systems/areas.js)
DTC.data.areaSits = {
  nhapHocCut: 0.05, nhapHocTake: 0.5,   // dh-nhap-hoc: giảm 5% ký 12 tháng · giữ giá thì 50% vẫn thuê
  ghepRaise: 0.3,                       // dh-o-ghep: ba người +30% (hai người +15%)
  ktxViewers: 0.6,                      // dh-ktx: người xem ×0,6 trong 2 tháng
  veQue: 0.25, veQueGift: 0.1, tienXe: 200000,   // kcn-ve-que: ai không lên lại (giữ phòng / tặng tiền xe)
  catCut: 0.3,                          // kcn-cat-giam: giảm 30% tiền phòng 2 tháng
  pcccAgain: 3,                         // tt-pccc: chịu phạt thì mấy tháng sau đoàn quay lại
  park: 1500000, parkMonths: 6,         // tt-gui-xe: bù 1,5tr mỗi tháng, 6 tháng
  congTyPrice: 0.95,                    // tt-cong-ty: giá 95%, trả trước 6 tháng
  nganNgayMul: 1.5,                     // tt-ngan-ngay: gấp 1,5 giá ngày
};
