// Nhiều dãy trọ (Chương 4, KICH-BAN-CHUONG-4.md): hẻm 47 là dãy gốc (data/house.js), các dãy khác ghi ở đây.
//   Mỗi dãy: name (tên đầy đủ), short (tên ngắn ở thanh trên, bản đồ), roomPrefix (chữ đầu mã phòng: 'D1'…, khỏi trùng P1 của hẻm 47
//   vì ki-ốt, căn hộ, sổ… nhớ mã phòng), rep (sao lúc sang lại), built (hạng mục coi như đã xây: tầng 2 có sẵn),
//   house: phần đè lên bố cục hẻm 47 (rooms, start…; cái gì không ghi thì giống hẻm 47) + rentBase (giá hợp lý gốc một phòng thay
//   CONFIG.rent.base) + noMetro (giá không ăn theo metro hẻm 47), travel: giờ đi từ hẻm 47.
//   map: { x, y } chỗ trên Bản đồ (js/ui/map.js, bản đồ 200×120: đường lớn ngang y 50, dọc x 84, sông góc phải dưới, metro chéo giữa;
//   x, y là chân căn nhà nhỏ). homeMap: chỗ Nhà mình (xóm Hoa Sứ).
//   types: người xem phòng ở khu này (nhân với tỉ lệ thường; kiểu không ghi thì × typeOther).
//   sale: dãy đang bán lại ở Chương 4 (js/systems/branch.js, thẻ js/ui/branch-card.js): price giá sang lại, owner (chân dung
//   data/looks.js people) + ownerName, line (chủ cũ nói thật lòng), dur [thấp, cao] độ bền phòng, seed người ở sẵn { n, types, poor
//   (sinh viên nghèo cô Liên cho ở rẻ), owe (phòng đang nợ 2 tháng), dep (phần người có cọc) }, guests / season / good / hard (thẻ thông tin),
//   handover: tình huống bàn giao (data/situations.js).
//   Bước 2A: ba khu dùng tạm cảnh dãy hẻm 47 (chưa có nền riêng, Bước 2B vẽ). Trọ Xanh (tx) ở Bước 2C.
(function () {
  const X = [34, 94, 154, 214];
  const PAINT = ['#f3e3c3', '#dcead2', '#e9d9ef', '#d8e6f0', '#f1dccc', '#e4efd9', '#efe2cf', '#dde3f3'];
  // Bố cục 2 tầng × perFloor phòng, mã phòng prefix1…; tầng 2 coi như đã xây (built tang2)
  function rooms(prefix, perFloor) {
    const out = [];
    for (let f = 0; f < 2; f++) for (let i = 0; i < perFloor; i++) {
      const n = f * perFloor + i;
      out.push({ id: prefix + (n + 1), x: X[i], w: 60, floor: f, paint: PAINT[n % PAINT.length],
        requires: f ? 'tang2' : undefined, note: f ? 'Tầng 2' : 'Tầng trệt' });
    }
    return out;
  }
  const start = (list, rent) => Object.fromEntries(list.map(r => [r.id, { durability: 75, tenant: null, rent }]));
  const house = (prefix, perFloor, rentBase) => { const L = rooms(prefix, perFloor); return { rooms: L, start: start(L, rentBase), rentBase, noMetro: true }; };

  DTC.data.props = {
    home: 'hem47',
    homeMap: { x: 46, y: 34 },
    // Sang lại: vay chị Hằng tối đa loanMax, chừa keep trong túi; sang tên days ngày; đi xem mất visitHours giờ
    buy: { loanMax: 150000000, keep: 10000000, days: 3, visitHours: 2 },
    list: {
      hem47: { name: 'Hẻm 47', short: 'Hẻm 47', map: { x: 98, y: 70 } },
      dh: {
        name: 'Làng Đại Học', short: 'Làng ĐH', roomPrefix: 'D', rep: 3, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 160, y: 30 },
        types: { 'sinh-vien': 4, 'nghe-si': 1.5, streamer: 1.2 }, typeOther: 0.35,
        house: house('D', 4, 1600000),
        sale: {
          price: 200000000, owner: 'coLien', ownerName: 'Cô Liên', why: 'về hưu, qua Úc ở với con',
          line: 'Sinh viên dễ thương lắm con, mà khuya là đàn hát, mùa hè thì về quê hết trơn. Cô già rồi, chạy không nổi.',
          dur: [40, 55], seed: { n: 5, types: ['sinh-vien'], poor: 2, dep: 0.6 },
          guests: 'Sinh viên (đông nhất), nghệ sĩ, streamer',
          season: 'Nhập học tháng 8–9 đông khách · mùa thi cần yên · hè tháng 6–7 vắng',
          good: 'Đông người xem, ít khi trống lâu', hard: 'Giá thấp, hay ồn khuya, ra trường là đi',
          handover: 'c4-ban-giao-dh',
        },
      },
      kcn: {
        name: 'Khu Công Nghiệp Bến Lúa', short: 'KCN Bến Lúa', roomPrefix: 'K', rep: 3, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 26, y: 80 },
        types: { 'cong-nhan': 4, shipper: 2, 'gia-dinh': 1.5 }, typeOther: 0.35,
        house: house('K', 4, 1700000),
        sale: {
          price: 180000000, owner: 'chuTam', ownerName: 'Chú Tâm', why: 'mệt rồi, bán về quê',
          line: 'Công nhân ở lâu, ít đòi hỏi. Mà lương về ngày 10, cuối tháng là khất. Tết về quê một lượt, có đứa không lên lại.',
          dur: [35, 50], seed: { n: 6, types: ['cong-nhan'], owe: 'K3', dep: 0.7 },
          guests: 'Công nhân (đông nhất), shipper, gia đình',
          season: 'Tăng ca về khuya quanh năm · lương về ngày 10 · Tết về quê đồng loạt',
          good: 'Ở lâu, ít đòi hỏi, ít review', hard: 'Hay khất, Tết trống phòng, cắt giảm là đi hàng loạt',
          handover: 'c4-ban-giao-kcn',
        },
      },
      tt: {
        name: 'Phố Trung Tâm', short: 'Phố TT', roomPrefix: 'T', rep: 3.5, built: { tang2: true },
        travel: { hours: 3 }, map: { x: 114, y: 104 },
        types: { 'van-phong': 3, 'nuoc-ngoai': 3, 'cap-doi': 2 }, typeOther: 0.25,
        house: house('T', 3, 3500000),
        sale: {
          price: 320000000, owner: 'anhVinh', ownerName: 'Anh Vinh', why: 'đầu tư, bán lấy vốn làm chỗ khác',
          line: 'Khách ở đây trả cao mà khó tính lắm em. Thiếu máy lạnh, wifi chậm là lên mạng chê liền. Sửa gì cũng đắt.',
          dur: [60, 70], seed: { n: 3, types: ['van-phong', 'nuoc-ngoai'], dep: 1 },
          guests: 'Dân văn phòng, người nước ngoài, cặp đôi',
          season: 'Đều quanh năm · review lên xuống mạnh · sửa đồ đắt hơn',
          good: 'Một phòng bằng hai phòng nơi khác', hard: 'Sao khó giữ, sửa đắt, trống một tháng là mất to',
          handover: 'c4-ban-giao-tt',
        },
      },
    },
  };
})();
