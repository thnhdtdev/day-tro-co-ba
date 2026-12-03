// Nét riêng: mỗi người thuê bốc 1–2 nét khi sinh ra (KICH-BAN-V1.md, mục "Người thuê").
//   hidden     không hiện gợi ý trên thẻ hồ sơ, chỉ lộ ra khi có chuyện
//   hints      câu gợi ý trên thẻ hồ sơ (không nói thẳng)
//   clash      id nét không đi chung với nét này trên cùng một người
// Tác dụng (js/systems/happiness.js, js/systems/rent.js đọc các số này):
//   monthly    cộng vào hài lòng mỗi tháng
//   dropMult   hài lòng giảm nhanh gấp mấy lần
//   dirtyGripe trừ hài lòng mỗi tháng khi phòng độ bền dưới 50 (hay chê bẩn)
//   askChance  cộng thêm tỉ lệ xin khất cuối tháng · neverAsk: không bao giờ khất
//   payOnPress bị đòi bằng được thì chắc chắn trả (khất vì quên, không phải hết tiền)
//   gossip     bác Sáu kể chuyện ({ai} = cách gọi người đó) — kể xong là nét này lộ ra
// Điểm hợp nhau theo nét riêng: data/compat.js (compatTraits).
// Chưa dùng tới (Bước 5–6): biết sửa đồ tự sửa hư vặt, sạch sẽ hao phòng ít.
DTC.data.traits = [
  { id: 'nuoi-meo',  name: 'Nuôi mèo',          hints: ['Em ở với 1 bé mèo thôi ạ.', 'Cho nuôi thú cưng nhỏ hông chủ trọ?'], clash: ['di-ung-meo'], gossip: 'Bác nghe phòng {ai} kêu meo meo hoài à.' },
  { id: 'di-ung-meo', name: 'Dị ứng lông mèo',  hidden: true, hints: [], clash: ['nuoi-meo'], gossip: '{ai} hễ thấy mèo là hắt xì liền đó con.' },
  { id: 'sach-se',   name: 'Sạch sẽ',           hints: ['Em hay lau phòng mỗi ngày á.', 'Phòng sạch là em ở lâu lắm.'], dirtyGripe: 3, gossip: '{ai} ngày nào cũng lau nhà, sạch bong.' },
  { id: 'hay-quen',  name: 'Hay quên',          hints: ['Em hơi đãng trí xíu thôi.', 'Chìa khoá em làm mất hoài à.'], askChance: 0.3, payOnPress: true, gossip: '{ai} hay quên khoá cửa lắm, bác nhắc hoài.' },
  { id: 'than-thien', name: 'Thân thiện',       hints: ['Em dễ chơi lắm, ai cũng quý.', 'Em thích làm quen hàng xóm.'], monthly: 1, gossip: '{ai} gặp ai cũng chào, dễ thương ghê.' },
  { id: 'kho-tinh',  name: 'Khó tính',          hints: ['Em nói thẳng, không thích lộn xộn.', 'Hàng xóm có ồn hông chủ trọ?'], monthly: -1, dropMult: 2, gossip: '{ai} khó chịu lắm, ai ồn là méc liền.' },
  { id: 'biet-sua',  name: 'Biết sửa đồ',       hints: ['Hư gì em tự sửa được.', 'Em có bộ đồ nghề đủ hết.'], gossip: '{ai} sửa được đủ thứ, khéo tay lắm.' },
  { id: 'dung-ngay', name: 'Trả tiền đúng ngày', hints: ['Em chưa trễ tiền nhà bao giờ.', 'Mùng 1 là em đóng tiền liền.'], neverAsk: true, gossip: '{ai} đóng tiền sòng phẳng lắm con.' },
  { id: 'hay-nau',   name: 'Hay nấu ăn',        hints: ['Em nấu ăn ngon, có gì mời cả dãy.', 'Có chỗ nấu nướng hông chủ trọ?'], gossip: '{ai} nấu ăn thơm cả dãy, hay mời bác.' },
];
