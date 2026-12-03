// Nhân vật cố định của cốt truyện: Cô Ba và 2 người thuê có sẵn lúc đầu game.
// Người thuê ngẫu nhiên sinh từ data/tenant-types.js + data/traits.js (Bước 2–3).
// Ngoại hình pixel ở data/looks.js (mục people), cùng id.
DTC.data.story = {
  coBa: {
    name: 'Cô Ba',
    about: 'Chủ cũ, lên Đà Lạt dưỡng già. Giọng miền Nam, thương người, hơi nhiều chuyện.',
  },

  // Người thuê có sẵn. Cùng dạng với người thuê ngẫu nhiên, thêm vài trường cốt truyện.
  // Nét riêng của họ đã lộ sẵn (Cô Ba kể).
  tenants: [
    {
      id: 'tuan', name: 'Tuấn', call: 'anh Tuấn', gender: 'nam', type: 'shipper', age: 27,
      room: 'P2', rent: 1600000, owedMonths: 2, traits: ['than-thien'], happy: 50,
      about: 'Nợ 2 tháng tiền phòng. Giữ lại thì tháng 3 trả đủ, thành người thuê tốt nhất dãy.',
    },
    {
      id: 'bac-sau', name: 'Sáu', call: 'bác Sáu', gender: 'nam', type: 'huu-tri', age: 68,
      room: 'P4', rent: 1200000, owedMonths: 0, traits: ['dung-ngay', 'biet-sua'], happy: 72,
      about: 'Quen Cô Ba 10 năm, "tai mắt" của dãy. Tăng giá bác thì Cô Ba gọi điện ngay.',
    },
  ],
};
