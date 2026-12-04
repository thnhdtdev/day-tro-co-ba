# Dãy Trọ Cô Ba — ghi chú cho Claude

Đây là phần tiếp nối một phiên làm việc cũ (trong thư mục `~/Desktop/tiem-tra-sua`). Đọc file này và `KICH-BAN-V1.md` trước khi làm gì.

## Người dùng

- Viết tiếng Việt, trả lời bằng tiếng Việt, câu ngắn, dễ hiểu.
- Muốn làm **từng bước một**, không làm hết một lần. Mỗi bước xong phải chơi thử được, rồi chờ họ bảo làm bước tiếp.
- Thích thoại có câu nói hot trend (để riêng ở `data/lines-trend.js`).
- Commit: **không thêm dòng `Co-Authored-By: Claude`** (không muốn Claude hiện trong Contributors trên GitHub). Message commit tiếng Anh, có emoji đầu kiểu `✨ feat:`, `📝 docs:`, `🔧 chore:`.

## Dự án

- Game web pixel làm chủ dãy trọ 4 phòng. Kịch bản đầy đủ: `KICH-BAN-V1.md` (bản gốc trên claude.ai: https://claude.ai/artifact/Dvjw3orkZfccUHF5uA34Z1).
- Tiến độ ghi trong `README.md`. Đã xong **cả 7 bước V1**. Đọc `docs/CAU-TRUC.md` trước khi thêm code. Việc tiếp theo: người dùng chơi thử, sửa theo góp ý; đưa lên web bằng GitHub Pages (repo `origin` trên GitHub, hướng dẫn trong README).
- Kịch bản V2 (4 chương, nhà nhiều tầng, người thuê có cuộc đời, khu phố, dãy thứ hai): `KICH-BAN-V2.md`, chia 10 bước (0–9). Làm trên nhánh git `v2`. Đã xong Bước 0 (khung nhìn), Bước 1 (nhà hai tầng: cầu thang, ban công, sân thượng, xây tầng 2 bằng vay hoặc tự bỏ tiền) và Bước 2 (chương: trả xong nợ V1 thì tháng sau vào Chương 2, mục tiêu + thưởng, thua thì chơi lại từ bản đầu chương; 5 kiểu người + 5 nét riêng mở từ Chương 2; hợp đồng 6/12 tháng; điện nước theo đồng hồ). Bước 3 xong (cuộc đời người thuê: data/life.js + js/systems/life.js, tình huống hẹn trước, ở chung, người cũ quay lại, album). Bước 4 xong (người đặc biệt: data/specials.js + js/systems/specials.js, 8 chuỗi chuyện; Chương 2 có Khoa, Mai, Đạt; Chương 3 Hạnh, Năm, Min-jun; Chương 4 Vy – Vân, Linh). Thử nhanh: `?chuong=2&tang2&doi`, `?tang2&dacbiet=khoa,mai`. Thêm ngoài kịch bản: icon thanh dưới, hộp tình huống tự chọn sau 20 giây + ô "không hỏi lại" (người treo máy), nhiệm vụ theo chương (data/tasks.js + js/systems/tasks.js + js/ui/task-card.js; người dùng muốn nhiều nhiệm vụ, có cái cần thời gian). Bảng Quản lý dãy trọ (js/ui/manage.js + js/systems/profile.js): mới làm tab Tổng quan; avatar chủ trọ cố định nam (people.chuTro), người dùng sẽ phát triển nhân vật sau; các tab Tài sản / Thu chi / Nhiệm vụ làm sau. Bước 5 xong (khu phố: data/hood.js + js/systems/hood.js + js/gfx/hood-scene.js + js/ui/hood-panel.js; uy tín 0–100 bắt đầu 30, từ 40 chú Bảy ký giấy xây tầng, từ 70 cô Tư báo tin + anh Sơn giới thiệu khách, dưới 20 bị méc phường; thân từng người từ 50 có ưu đãi; việc hàng xóm nhờ có dấu "!"; càng cao càng khó lên, trên 50 tự tụt mỗi tháng). Thử nhanh: `?khupho=70`. Chưa trả lời: có cho cặp cùng giới yêu nhau / cưới không. Bước 6 xong (data/rival.js + js/systems/rival.js: Trọ Xanh mở tháng thứ 6 của Chương 2 ở nhà cuối hẻm, chuỗi chú Hai tx-khai-truong → tx-review-gia → tx-cau-khach → tx-bat-tay, chế độ chua/canh/hoa; data/events.js + js/systems/events.js (mô-đun BigEvents): tin metro cuối Chương 2, ngập/mất điện ngẫu nhiên theo mùa, thi công/metro chạy/mở đường có sẵn cho Chương 3–4; tình huống rẽ nhánh ifHood/ifClose/ifRel). Chú Hai sang lại Trọ Xanh cuối Chương 3 và lựa chọn "Bán dãy trọ" khi metro chạy: để Bước 7–9. Thử nhanh: `?full`, `?doithu`, `?sukien=ngap`. Ngoài kịch bản: người dùng thấy ngồi chờ cuối tháng chán, cần cách kiếm tiền ít bấm mà có quyết định. Đã thử giữ xe + giặt đồ (bấm nhiều quá, chưa hay) rồi cất vào git stash. Đã làm **ki-ốt mặt bằng** (kịch bản V2 mục Ki-ốt, đưa lên Chương 2): bước A (data/kiosk.js + js/systems/kiosk.js + js/gfx/kiosk-scene.js + js/ui/kiosk-panel.js; P1 cải tạo thì rời state.rooms; thử `?kiot`, `?kiot=banh-mi`) và bước B (đầu tháng đắt / bình thường / ế, tình huống 'ks-…' trong data/situations.js, trùng nghề cô Tư/anh Sơn, khách quen hỏi phòng; thử `?kiot=banh-mi&ks=giam-gia&ksbiz=e`). Chương 3 kịch bản còn: metro ăn theo giá mặt bằng ×1,5, chú Hai mở ki-ốt giành khách. Người dùng muốn Chương 1 có dòng tiền ngoài tiền phòng: đã làm **cho thuê chỗ trống** (data/spots.js + js/systems/spots.js + js/gfx/spots-scene.js, phần Kiếm thêm trong bảng Nâng cấp, tình huống 'ct-…'; thử `?ct`, `?ct=thue`). Đã làm thêm **chơi hụi với cô Tư** (data/hui.js + js/systems/hui.js, tình huống 'hui-…', hốt trong Nâng cấp → Kiếm thêm; thử `?hui`, `?hui=be`). Tên miền: **daytro.io.vn** (mua ở iNET, file CNAME ở gốc repo, GitHub user thnhdtdev). Người dùng deploy bằng Pull request v2 → main trên GitHub (main có commit gộp riêng, không gộp thẳng được). Đã làm đăng nhập Google bằng Firebase (project day-6efc9; js/ui/cloud.js, màn hình đầu kiểu "Sổ chủ trọ" do người dùng muốn giống bố cục Tiệm Nét Cỏ nhưng vẽ riêng; privacy.html, firestore.rules). Bản 0.2.1. Deploy: làm theo docs/DEPLOY.md (kiểm tra → `python3 tools/version.py x.y.z "ghi chú"` → gộp v2 vào main bằng `git merge --ff-only v2`). Bản đầu đưa lên: 0.2.0 · Chương 1–2. Có thêm đoạn mở đầu js/ui/intro.js (chủ trọ nghỉ việc văn phòng, dọn đồ, chạy xe qua Landmark 81 về hẻm 47; chạy khi Bắt đầu / Ván mới, xem lại trong Cài đặt). Thêm thẻ script mới vào index.html thì chạy lại tools/version.py để có ?v=. Ý khác còn để dành: đầu tư (hùn vốn anh Sơn, hụi cô Tư, gửi tiết kiệm), cho thuê theo ngày, lịch hẹn giữa tháng. Tiếp theo: Bước 7 — Chương 3.
- Cô Ba cứu 3 triệu một lần khi âm tiền lần đầu; đã trả hết nợ thì không còn thua vì âm tiền.
- Cân bằng đã chốt khi chạy thử 12 tháng: hài lòng có "quen dần" (trên 60 tự tụt), người đang ở so giá không tính danh tiếng; anh Tuấn được cho khất thì tháng 10 trả đủ.
- Đã chốt với người dùng: 1 ngày = 20 giây (10 giây sáng tối chớp quá), đêm dịu; phòng hỏng (độ bền < 40) vẫn cho thuê nhưng giá hợp lý trừ 300k.
- Vì sao làm game này: người dùng thấy khó cạnh tranh với Tiệm Nét Cỏ (game quán net pixel làm rất kỹ) nên chọn thể loại khác hẳn: người thuê ở lại nhiều tháng, ăn nhau ở tính cách, drama, xếp ai ở cạnh ai.

## Kỹ thuật

- HTML + Canvas 2D + JavaScript thuần, script thường (không module) để mở thẳng `index.html` qua file:// là chạy. Gom mọi thứ vào `window.TTS`-kiểu namespace riêng (ví dụ `window.DTC`).
- Độ phân giải logic nhỏ, phóng theo số nguyên cho pixel sắc nét; vòng lặp bước cố định 1/60 giây, dt tối đa 0,5 giây, tốc độ ×1/×2.
- **Dùng lại code từ `~/Desktop/tiem-tra-sua`.** Lưu ý: thư mục đó giờ là game **Tiệm Photobooth** (bản trà sữa cũ nằm trên nhánh `main` của repo đó), nên tên file khác bảng trong kịch bản: hiện có `js/main.js, clock.js, customer.js, sprites.js, economy.js, events.js, upgrades.js, save.js, sound.js, pixel.js, scene.js, ui.js, util.js, config.js` và phông chữ ở `assets/fonts/`. Chép sang rồi sửa, **không sửa thư mục cũ**.
- Namespace `window.DTC`. Nội dung ở `data/`, logic ở `js/systems/`, mọi thứ cần lưu nằm trong `DTC.state`, mô-đun đăng ký bằng `DTC.module()` và báo nhau qua `DTC.on/emit`. Chi tiết và 5 luật: `docs/CAU-TRUC.md`.
- Chạy thử: `python3 tools/serve.py` (cổng 8731, không cho trình duyệt lưu tạm file) rồi mở http://127.0.0.1:8731. Cổng 5173–5175 đang có máy chủ của game khác. Dùng `python3 -m http.server` thì trình duyệt có thể lẫn file cũ/mới sau khi sửa code.

## Nhân vật (đã làm ở Bước 1: js/gfx/sprites.js, xem tools/nhan-vat.html)

Học cách làm của các game pixel kỹ như Tiệm Nét Cỏ, **không chép hình hay code của họ**:
- Giữ khung 16×26 chibi đầu to như `tiem-tra-sua/js/sprites.js`.
- 4 hướng nhìn (trái = lật phải), khung đứng và 2 khung đi.
- Viền theo màu (tông sẫm của chính màu bên trong) thay viền đen.
- 5 tông mỗi màu: lóe, sáng ngả vàng ấm, giữa, tối ngả tím lạnh, viền.
- Ghép lớp: tóc sau → người → đầu → tóc trước → mũ → kính → đồ đeo cổ/lưng/cầm tay.
- Mắt/miệng theo tâm trạng; chân dung bán thân 48×48 cho thẻ hồ sơ.
- Phụ kiện theo kiểu người thuê: xem mục "Nhân vật pixel" trong kịch bản.
