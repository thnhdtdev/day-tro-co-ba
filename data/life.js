// Cuộc đời người thuê (V2, mở ở Chương 2; KICH-BAN-V2.md mục "Vòng đời"). js/systems/life.js đọc file này.
// Mỗi cuối tháng, mỗi người có thể "sang giai đoạn" (ra trường, thăng chức, mất việc, yêu, cưới, có con, về quê…).
// Đổi xong thì tháng sau hiện một tình huống để chủ trọ phản ứng (các tình huống cuối file, có scheduled: true).
//
// changes: mỗi lần đổi
//   from        kiểu người được đổi (mảng)        chance   xác suất mỗi tháng     minStay  ở ít nhất bao nhiêu tháng
//   pair        hai người độc thân đang thân nhau (quan hệ ≥ relAt) → yêu nhau
//   notMarried / needMarried    chỉ cặp chưa cưới / đã cưới (marriedFor: cưới được ít nhất bao nhiêu tháng)
//   couple      phòng còn đủ hai người (chưa chia tay)
//   noFixed     không áp dụng cho người cố định (bác Sáu, anh Tuấn)
//   Đổi ngay cuối tháng:
//     become    đổi kiểu người (ngoại hình đổi theo)      stage   giai đoạn mới (stages bên dưới), months: kéo dài [a, b] tháng
//     marry     thành vợ chồng      happy   cộng hài lòng      leave   cuối tháng sau dọn đi (không đổi ý được)
//   news        câu kể trong bảng tổng kết · mark: dòng ghi vào album · sit: tình huống tháng sau
// stages: chữ hiện trên thẻ người thuê, {n} = số tháng
DTC.data.life = {
  stages: {
    moiRaTruong: 'Mới ra trường, đi làm được {n} tháng',
    thangChuc: 'Mới thăng chức được {n} tháng',
    matViec: 'Đang thất nghiệp ({n} tháng)',
    moiCuoi: 'Mới cưới được {n} tháng',
    coEmBe: 'Có em bé được {n} tháng',
  },
  changes: [
    { id: 'ra-truong', from: ['sinh-vien'], minStay: 6, chance: 0.04, become: 'van-phong', stage: 'moiRaTruong',
      news: '{ai} ra trường, đi làm văn phòng rồi!', mark: 'Ra trường, đi làm văn phòng', sit: 'life-ra-truong' },
    { id: 've-que', from: ['sinh-vien'], minStay: 2, chance: 0.02, leave: true,
      news: '{ai} báo cuối tháng sau về quê.', mark: 'Báo về quê', sit: 'life-ve-que' },
    { id: 'thang-chuc', from: ['van-phong'], minStay: 3, chance: 0.03, stage: 'thangChuc', happy: 5,
      news: '{ai} được thăng chức, lương tăng 30%!', mark: 'Được thăng chức', sit: 'life-thang-chuc' },
    { id: 'mat-viec', from: ['van-phong', 'cong-nhan'], minStay: 2, chance: 0.02, stage: 'matViec', months: [1, 3], happy: -8,
      news: '{ai} mất việc rồi…', mark: 'Mất việc', sit: 'life-mat-viec' },
    { id: 'yeu-nhau', pair: true, relAt: 8, chance: 0.1,
      news: '{ai} với {nguoiKia} thương nhau rồi!', mark: 'Yêu {nguoiKia}', sit: 'life-yeu-nhau' },
    { id: 'cuoi', from: ['cap-doi'], minStay: 6, chance: 0.03, couple: true, notMarried: true, marry: true, stage: 'moiCuoi',
      news: '{ai} sắp cưới!', mark: 'Cưới nhau', sit: 'life-cuoi' },
    { id: 'co-con', from: ['cap-doi'], needMarried: true, marriedFor: 3, chance: 0.03, couple: true, become: 'gia-dinh', stage: 'coEmBe',
      news: 'Nhà {ai} có em bé rồi!', mark: 'Có em bé', sit: 'life-co-con' },
    { id: 'con-don', from: ['huu-tri'], minStay: 12, chance: 0.015, leave: true, noFixed: true,
      news: 'Con của {ai} lên đón về quê ở với cháu.', mark: 'Con cái đón về', sit: 'life-con-don' },
  ],
};

// Tình huống tháng sau khi đổi giai đoạn (chỉ hiện khi life.js hẹn, không bốc ngẫu nhiên).
// {nguoiKia}: người thứ hai (yêu nhau). Thao tác mới: merge (dọn về ở chung), helped (giúp lúc khó),
// rentCut (giảm giá tạm, có việc lại thì trả về), party (đèn lồng cả tháng), contract (ký hợp đồng n tháng)
DTC.data.situations.push(
  {
    id: 'life-ra-truong', title: '{ai} ra trường!', who: 'any', scheduled: true,
    say: '{ai} khoe bằng tốt nghiệp: “Em ra trường rồi chủ trọ ơi! Giờ đi làm văn phòng, lương khá hơn rồi.”',
    choices: [
      { label: 'Tặng quà mừng', cost: 300000, effects: [{ money: -300000 }, { happy: 6, to: 'who' }, { rel: 1, to: 'neighbors' }], result: '“Cảm ơn chủ trọ! Em ở đây dài dài luôn.”' },
      { label: 'Mời ký hợp đồng 12 tháng', effects: [{ contract: 12 }, { happy: 2, to: 'who' }], result: 'Có việc ổn định, {ai} ký luôn 12 tháng.' },
      { label: 'Nhân tiện tăng giá 200k', lazy: true, effects: [{ rent: 200000 }, { happy: -3, to: 'who' }], result: '“Dạ… lương mới mà, cũng được.”' },
    ],
  },
  {
    id: 'life-ve-que', title: '{ai} về quê', who: 'any', scheduled: true,
    say: '{ai} báo: “Ba má em kêu về quê phụ việc nhà. Cuối tháng này em dọn nha chủ trọ.”',
    choices: [
      { label: 'Tiễn, tặng quà', cost: 200000, effects: [{ money: -200000 }, { happy: 12, to: 'who' }], result: 'Hai bên bịn rịn. {ai} hứa có dịp lên thành phố sẽ ghé.' },
      { label: 'Chúc em may mắn', lazy: true, effects: [{ happy: 2, to: 'who' }], result: '“Dạ, em cảm ơn chủ trọ.”' },
    ],
  },
  {
    id: 'life-thang-chuc', title: '{ai} thăng chức', who: 'any', scheduled: true,
    say: '{ai} cười tươi: “Em lên trưởng nhóm rồi! Giờ em muốn ở chỗ xịn xịn chút, có máy lạnh càng tốt.”',
    choices: [
      { label: 'Mời ký hợp đồng 12 tháng', effects: [{ contract: 12 }, { happy: 3, to: 'who' }], result: '{ai} ký luôn: “Ở đây quen rồi, khỏi đi đâu.”' },
      { label: 'Tăng giá 300k', effects: [{ rent: 300000 }, { happy: -2, to: 'who' }], result: '“Lương lên thì tiền nhà lên, hợp lý.”' },
      { label: 'Chúc mừng', lazy: true, effects: [{ happy: 2, to: 'who' }], result: '“Cảm ơn chủ trọ!”' },
    ],
  },
  {
    id: 'life-mat-viec', title: '{ai} mất việc', who: 'any', scheduled: true,
    say: '{ai} buồn thiu: “Công ty cắt giảm, em mất việc rồi chủ trọ ơi… Mấy tháng này chắc kẹt tiền nhà.”',
    choices: [
      { label: 'Cho khất tới khi có việc', effects: [{ helped: true }, { happy: 8, to: 'who' }], result: '“Em nhớ ơn chủ trọ lắm. Có việc là em trả đủ!”' },
      { label: 'Giảm 300k mấy tháng này', effects: [{ helped: true }, { rentCut: 300000 }, { happy: 6, to: 'who' }], result: '{ai} rưng rưng: “Chủ trọ tốt quá…”' },
      { label: 'Tiền nhà vẫn phải đủ', lazy: true, effects: [{ happy: -8, to: 'who' }], result: '{ai} lặng lẽ đi tìm việc, không nói gì thêm.' },
    ],
  },
  {
    id: 'life-yeu-nhau', title: 'Hai phòng thương nhau', who: 'any', scheduled: true,
    say: '{ai} với {nguoiKia} thương nhau rồi! Hai người xin dọn về ở chung phòng {phong}.',
    choices: [
      { label: 'Cho ở chung, thêm 300k/tháng', effects: [{ merge: 300000 }], result: 'Phòng {phong} giờ là tổ ấm của hai người. Phòng kia trống, đón khách mới.' },
      { label: 'Cho ở chung, giữ giá', effects: [{ merge: 0 }, { happy: 6, to: 'who' }], result: '“Chủ trọ có tâm quá!” Phòng kia trống, đón khách mới.' },
      { label: 'Ai ở phòng nấy', lazy: true, effects: [{ happy: -4, to: 'who' }, { happy: -4, to: 'other' }], result: 'Hai người vẫn qua lại suốt, mà hơi buồn.' },
    ],
  },
  {
    id: 'life-cuoi', title: 'Đám cưới trong dãy!', who: 'any', scheduled: true,
    say: '{ai} cưới nhau rồi! Hai đứa mời cả dãy đi ăn cưới, còn xin mượn sân làm tiệc nhỏ.',
    choices: [
      { label: 'Mừng cưới, mở tiệc ở sân', cost: 500000, effects: [{ money: -500000 }, { party: true }, { happy: 8, to: 'who' }, { happy: 3, to: 'others' }, { rel: 1, to: 'pairs' }, { rep: 0.1 }], result: 'Đèn lồng giăng đầy, cả hẻm tới ăn cưới. Vui ơi là vui!' },
      { label: 'Mừng cưới', cost: 200000, effects: [{ money: -200000 }, { happy: 4, to: 'who' }], result: '“Cảm ơn chủ trọ nha!”' },
      { label: 'Bận, không đi được', lazy: true, effects: [{ happy: -3, to: 'who' }], result: 'Hai vợ chồng hơi buồn.' },
    ],
  },
  {
    id: 'life-co-con', title: 'Em bé chào đời', who: 'any', scheduled: true,
    say: '{ai} có em bé rồi! Cả dãy kéo tới xem mặt bé. Mà từ giờ chắc đêm có tiếng khóc…',
    choices: [
      { label: 'Mừng bé', cost: 300000, effects: [{ money: -300000 }, { happy: 6, to: 'who' }, { rel: 1, to: 'neighbors' }], result: '“Bé nhà em có chủ trọ thương rồi!”',
        car: { hospital: true, label: 'Mừng bé + lái ô tô đón mẹ con từ viện về', effects: [{ money: -300000 }, { happy: 16, to: 'who' }, { rel: 1, to: 'neighbors' }], result: 'Ô tô đậu đầu hẻm, cả dãy ra đón mẹ con về. “Bé nhà em có chủ trọ thương rồi!” (Chở đi viện: +10 vui)' } },
      { label: 'Nhắc giữ yên lặng ban đêm', effects: [{ happy: -3, to: 'who' }, { happy: 1, to: 'neighbors' }], result: '“Dạ… tụi em ráng dỗ bé.”' },
      { label: 'Chúc mừng', lazy: true, effects: [{ happy: 2, to: 'who' }], result: 'Cả dãy thay nhau bế bé.' },
    ],
  },
  {
    id: 'life-con-don', title: '{ai} về với con cháu', who: 'any', scheduled: true,
    say: 'Con của {ai} lên đón về quê ở với cháu. Cuối tháng này bác dọn đi.',
    choices: [
      { label: 'Làm tiệc chia tay', cost: 500000, effects: [{ money: -500000 }, { happy: 12, to: 'who' }, { happy: 2, to: 'others' }, { rel: 1, to: 'pairs' }], result: 'Bác cảm động: “Ở đây như nhà mình vậy đó con.”' },
      { label: 'Tiễn bác', lazy: true, effects: [{ happy: 4, to: 'who' }], result: '“Ở lại mạnh giỏi nha con.”' },
    ],
  },
);
