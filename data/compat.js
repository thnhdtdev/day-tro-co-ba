// Điểm hợp nhau giữa các kiểu người thuê (KICH-BAN-V1.md, mục "Quan hệ hàng xóm").
// Cộng vào hài lòng mỗi tháng; sát vách tính đủ, không sát vách tính một nửa (CONFIG.neighbors).
// Bảng đối xứng: DTC.data.compat[a][b] === DTC.data.compat[b][a].
DTC.data.compat = (function () {
  const ids = ['sinh-vien', 'cap-doi', 'shipper', 'ban-online', 'huu-tri', 'streamer',
    'van-phong', 'cong-nhan', 'gia-dinh', 'nuoc-ngoai', 'nghe-si'];
  const M = [
    //  SV   CĐ  Ship  Onl  Hưu  Strm   VP   CN   GĐ   NN   NS
    [   4,  -2,   2,   0,  -4,   4,    0,   2,  -2,   4,   2 ],   // Sinh viên
    [  -2,   0,   0,  -2,   2,  -6,    2,   0,   2,   2,   0 ],   // Cặp đôi
    [   2,   0,   2,   4,  -2,   0,    0,   4,   0,   0,   0 ],   // Shipper
    [   0,  -2,   4,  -2,  -4,  -2,   -2,   2,  -2,   0,  -2 ],   // Bán online
    [  -4,   2,  -2,  -4,   4,  -6,    2,   0,   4,   2,   2 ],   // Hưu trí
    [   4,  -6,   0,  -2,  -6,  -2,   -4,  -2,  -6,   0,  -4 ],   // Streamer
    [   0,   2,   0,  -2,   2,  -4,    2,   0,   2,   4,   0 ],   // Dân văn phòng (V2)
    [   2,   0,   4,   2,   0,  -2,    0,   4,   0,  -2,   0 ],   // Công nhân (V2)
    [  -2,   2,   0,  -2,   4,  -6,    2,   0,   4,   2,   0 ],   // Gia đình có con nhỏ (V2)
    [   4,   2,   0,   0,   2,   0,    4,  -2,   2,   2,   4 ],   // Người nước ngoài (V2)
    [   2,   0,   0,  -2,   2,  -4,    0,   0,   0,   4,   2 ],   // Nghệ sĩ tự do (V2)
  ];
  const out = {};
  ids.forEach((a, i) => { out[a] = {}; ids.forEach((b, j) => { out[a][b] = M[i][j]; }); });
  return out;
})();

// Nét riêng cộng thêm vào điểm hợp nhau của một cặp (js/systems/neighbors.js đọc):
//   all     cộng cho cặp người này với bất kỳ ai
//   with    cộng khi người kia có nét riêng đó
//   feeds   chỉ hàng xóm sát vách được cộng (một chiều: hay nấu ăn thì hàng xóm được ăn ké)
//   withType cộng khi người kia thuộc kiểu đó (hay nhậu: hợp công nhân)
//   mute    người này không thân ai, không ghét ai: điểm với mọi người = 0, quan hệ không trôi
DTC.data.compatTraits = {
  'than-thien': { all: 2 },
  'kho-tinh': { all: -2 },
  'nuoi-meo': { with: { 'di-ung-meo': -8 } },
  'hay-nau': { feeds: 3 },
  'hay-nhau': { all: -1, withType: { 'cong-nhan': 4 } },
  'me-cay': { withType: { 'huu-tri': 3, 'gia-dinh': 1 } },
  'hieu-khach': { all: -1 },
  'ngai-giao-tiep': { mute: true },
  'di-ca-dem': { all: -1 },          // Chương 3: về lúc 6 giờ sáng, mở cửa cạch cạch
};
