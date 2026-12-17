// Nhiều dãy trọ (Chương 4, KICH-BAN-CHUONG-4.md): hẻm 47 là dãy gốc (data/house.js), các dãy khác ghi ở đây.
//   Mỗi dãy: name (tên đầy đủ), short (tên ngắn ở thanh trên, bản đồ), roomPrefix (chữ đầu mã phòng: 'D1'…, khỏi trùng P1 của hẻm 47
//   vì ki-ốt, căn hộ, sổ… nhớ mã phòng), rep (sao lúc sang lại), built (hạng mục coi như đã xây: tầng 2 có sẵn),
//   house: phần đè lên bố cục hẻm 47 (rooms, start…; cái gì không ghi thì giống hẻm 47), travel: giờ đi từ hẻm 47.
//   map: { x, y } chỗ trên Bản đồ (js/ui/map.js, bản đồ 200×120: đường lớn ngang y 50, dọc x 84, sông góc phải dưới, metro chéo giữa;
//   x, y là chân căn nhà nhỏ). homeMap: chỗ Nhà mình (xóm Hoa Sứ).
//   Bước 1 chỉ có dãy thử 'dh' (8 phòng trống, cảnh tạm giống dãy hẻm 47 không có hàng xóm). Bước 2 thêm kcn, tt, tx + giá, chủ cũ, nền riêng.
(function () {
  const ids = ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'];
  const X = [34, 94, 154, 214];
  const PAINT = ['#f3e3c3', '#dcead2', '#e9d9ef', '#d8e6f0', '#f1dccc', '#e4efd9', '#efe2cf', '#dde3f3'];

  DTC.data.props = {
    home: 'hem47',
    homeMap: { x: 46, y: 34 },
    list: {
      hem47: { name: 'Hẻm 47', short: 'Hẻm 47', map: { x: 98, y: 70 } },
      dh: {
        name: 'Làng Đại Học', short: 'Làng ĐH', roomPrefix: 'D', rep: 3, built: { tang2: true },
        travel: { hours: 3 },
        map: { x: 160, y: 30 },
        house: {
          rooms: ids.map((id, i) => ({
            id, x: X[i % 4], w: 60, floor: i < 4 ? 0 : 1, paint: PAINT[i],
            requires: i < 4 ? undefined : 'tang2', note: i < 4 ? 'Tầng trệt' : 'Tầng 2',
          })),
          start: Object.fromEntries(ids.map(id => [id, { durability: 75, tenant: null, rent: 1500000 }])),
        },
      },
    },
  };
})();
