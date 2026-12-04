// Chơi hụi với cô Tư (có từ Chương 1). js/systems/hui.js đọc file này.
// Dây hụi n phần: mỗi cuối tháng góp `size`. Hốt (lấy cục tiền) lúc nào cũng được, mỗi dây một lần:
//   nhận = n × size × hệ số tháng hốt (hốt tháng đầu chịu lỗ, hốt tháng cuối được lời). Hốt rồi vẫn góp tiếp tới hết dây.
//   Hết dây mà chưa hốt: tự hốt tháng cuối (lời nhất).
// Bể hụi: dây "chênh vênh" (risk) có tin đồn trước vài tháng, sau tin đồn mỗi đầu tháng có thể bể.
//   Chưa hốt thì mất hết tiền đã góp; đã hốt thì khỏi góp tiếp (coi như lời). Dây "chắc" thỉnh thoảng cũng có tin đồn (đồn bậy).
DTC.data.hui = {
  host: 'coTu',
  firstM: 1,                    // tháng thứ mấy của ván cô Tư rủ lần đầu (0 = tháng 8)
  inviteDay: [10, 18],          // rủ vào khoảng ngày này
  parts: 10,                    // dây 10 phần = 10 tháng
  sizes: [500000, 1000000, 2000000],
  mul: [0.8, 1.15],             // hệ số nhận khi hốt tháng 1 … tháng cuối (tăng đều)
  shaky: 0.4,                   // tỉ lệ dây chênh vênh (dây sau một lần bể: shakyAfterBust)
  shakyAfterBust: 0.2,
  rumorAt: [3, 6],              // tin đồn vào tháng thứ mấy của dây
  falseRumor: 0.3,              // dây chắc mà vẫn có tin đồn bậy
  bust: 0.35,                   // sau tin đồn, mỗi đầu tháng dây chênh vênh có thể bể
  askCost: 200000,              // mua bánh qua hỏi kỹ cô Tư: biết đồn thật hay bậy
  againAfter: [1, 3],           // hết dây / từ chối / bể: mấy tháng sau cô Tư rủ dây mới
  rumors: [
    'Nghe đồn chị Bích trong dây hụi nợ nần dữ lắm, mấy bữa nay không thấy mặt.',
    'Nghe nói anh Lộc trong dây hụi mới thua đá gà, nợ chồng nợ.',
    'Người ta xì xào cô Thu trong dây hụi tính bán nhà về quê.',
  ],
};
