// Điểm hợp nhau giữa các kiểu người thuê (KICH-BAN-V1.md, mục "Quan hệ hàng xóm").
// Cộng vào hài lòng mỗi tháng; sát vách tính đủ, không sát vách tính một nửa (CONFIG.neighbors).
// Bảng đối xứng: DTC.data.compat[a][b] === DTC.data.compat[b][a].
DTC.data.compat = (function () {
  const ids = ['sinh-vien', 'cap-doi', 'shipper', 'ban-online', 'huu-tri', 'streamer'];
  const M = [
    //  SV   CĐ   Ship  Onl  Hưu  Stream
    [   4,  -2,   2,    0,  -4,   4 ],   // Sinh viên
    [  -2,   0,   0,   -2,   2,  -6 ],   // Cặp đôi
    [   2,   0,   2,    4,  -2,   0 ],   // Shipper
    [   0,  -2,   4,   -2,  -4,  -2 ],   // Bán online
    [  -4,   2,  -2,   -4,   4,  -6 ],   // Hưu trí
    [   4,  -6,   0,   -2,  -6,  -2 ],   // Streamer
  ];
  const out = {};
  ids.forEach((a, i) => { out[a] = {}; ids.forEach((b, j) => { out[a][b] = M[i][j]; }); });
  return out;
})();

// Nét riêng cộng thêm vào điểm hợp nhau của một cặp (js/systems/neighbors.js đọc):
//   all     cộng cho cặp người này với bất kỳ ai
//   with    cộng khi người kia có nét riêng đó
//   feeds   chỉ hàng xóm sát vách được cộng (một chiều: hay nấu ăn thì hàng xóm được ăn ké)
DTC.data.compatTraits = {
  'than-thien': { all: 2 },
  'kho-tinh': { all: -2 },
  'nuoi-meo': { with: { 'di-ung-meo': -8 } },
  'hay-nau': { feeds: 3 },
};
