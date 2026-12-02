// 12 tháng của một ván, bắt đầu tháng 8 (KICH-BAN-V1.md, mục "Mục tiêu và tiến trình 12 tháng").
//   season   mùa: ảnh hưởng ai đến xem phòng, tình huống nào hay ra, trời mưa/nóng
//   rain     tỉ lệ ngày mưa (0–1)
//   quest    nhiệm vụ Cô Ba giao; id do js/systems/quests.js kiểm tra (Bước 6)
//   crowd    kiểu người hay đến xem phòng tháng đó (nhân trọng số; không ghi thì như nhau)
//   call     Cô Ba gọi đầu tháng (tháng mở đầu một giai đoạn)
DTC.data.months = [
  { month: 8,  phase: 'Về tiếp quản', season: 'mua',  rain: 0.5, crowd: { 'sinh-vien': 3 }, quest: { id: 'full-4', text: 'Cho thuê đủ 4 phòng' } },
  { month: 9,  phase: 'Mùa sinh viên', season: 'mua', rain: 0.6, crowd: { 'sinh-vien': 4 }, call: 'Tháng 9 rồi con! Sinh viên đổ về đông lắm, nhớ lắp wifi cho tụi nó nha. Mưa cũng bắt đầu rồi đó.', quest: { id: 'wifi', text: 'Lắp wifi' } },
  { month: 10, phase: 'Mùa sinh viên', season: 'mua', rain: 0.6, crowd: { 'sinh-vien': 3 }, quest: { id: 'no-leave', text: 'Qua mùa mưa không ai dọn đi' } },
  { month: 11, phase: 'Ổn định',  season: 'mat',  rain: 0.3, call: 'Mùa mưa qua rồi. Giờ lo giữ tiếng tốt nha con, người ta hay lên nhóm review coi trước khi thuê.', quest: { id: 'rep-3.5', text: 'Đạt 3,5 sao' } },
  { month: 12, phase: 'Ổn định',  season: 'mat',  rain: 0.1, quest: { id: 'rep-3.5', text: 'Đạt 3,5 sao' } },
  { month: 1,  phase: 'Tết',      season: 'tet',  rain: 0.05, call: 'Sắp Tết rồi con! Người thuê về quê ăn Tết, ai thương dãy trọ thì ra Tết quay lại. Nhớ làm bữa tất niên nha.', quest: { id: 'back-3', text: 'Giữ ít nhất 3 người quay lại sau Tết' } },
  { month: 2,  phase: 'Tết',      season: 'tet',  rain: 0.05, quest: { id: 'back-3', text: 'Giữ ít nhất 3 người quay lại sau Tết' } },
  { month: 3,  phase: 'Mùa nóng', season: 'nong', rain: 0.05, call: 'Nắng nóng tới rồi! Phòng không có quạt, máy lạnh là tụi nhỏ than dữ lắm đó con.', quest: { id: 'ac-1', text: 'Nâng cấp 1 phòng lên máy lạnh' } },
  { month: 4,  phase: 'Mùa nóng', season: 'nong', rain: 0.1, quest: { id: 'ac-1', text: 'Nâng cấp 1 phòng lên máy lạnh' } },
  { month: 5,  phase: 'Mùa nóng', season: 'nong', rain: 0.3, quest: { id: 'ac-1', text: 'Nâng cấp 1 phòng lên máy lạnh' } },
  { month: 6,  phase: 'Về đích',  season: 'mua',  rain: 0.5, crowd: { 'sinh-vien': 0.3 }, call: 'Sắp về đích rồi con ơi! Sinh viên thi xong hay dọn đi. Ráng trả hết nợ, cô về thăm con nha.', quest: { id: 'debt-0', text: 'Trả hết nợ' } },
  { month: 7,  phase: 'Về đích',  season: 'mua',  rain: 0.5, quest: { id: 'debt-0', text: 'Trả hết nợ' } },
];
