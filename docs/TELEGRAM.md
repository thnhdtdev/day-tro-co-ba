# Báo góp ý qua Telegram

Người chơi bấm **Gửi** ở Góp ý / báo lỗi thì góp ý được lưu vào Firestore (`feedback/{id}`) như cũ. Có một đoạn script nhỏ trên **Google Apps Script** (miễn phí, không cần gắn thẻ, không đổi gì ở Firebase). Mỗi phút script hỏi Firestore xem có góp ý mới không, có thì nhắn vào Telegram của bạn. Tin tới trễ tối đa khoảng 1 phút (Apps Script không hẹn giờ ngắn hơn 1 phút được).

Tin nhắn gồm: loại (🐞 Báo lỗi / 💡 Góp ý / 💬 Khác / ☕ Đã ủng hộ), lời người chơi, liên hệ, bản game, chương, tháng, máy, tiền, lỗi gần nhất, và đường dẫn mở thẳng góp ý đó trong Firestore. Góp ý gửi từ máy thử (không phải daytro.io.vn) thì có ghi "(máy thử)".

- Code: `tools/telegram/gop-y.gs` và `tools/telegram/appsscript.json`. Code này để trong repo cho dễ sửa, nhưng thật sự chạy trên script.google.com.
- Token bot và mã chat chỉ nằm trong cài đặt của script, không nằm trong code nên không lộ.
- Không có địa chỉ nào công khai cho người ngoài gọi vào, nên không ai spam được.

## Làm một lần

### 1. Tạo bot Telegram

1. Trong Telegram, tìm **@BotFather**, bấm Start.
2. Gõ `/newbot`, đặt tên hiển thị (ví dụ: Dãy Trọ Cô Ba Góp Ý), rồi đặt tên đăng nhập kết thúc bằng `bot` (ví dụ: `daytro_gopy_bot`).
3. BotFather gửi lại một dòng **token** dạng `123456789:AA...`. Giữ kín, đừng dán lên GitHub hay gửi cho ai.

### 2. Lấy mã chat của bạn

1. Mở bot vừa tạo, bấm **Start**, nhắn một câu bất kỳ (ví dụ: `hi`).
2. Mở trình duyệt, vào địa chỉ dưới đây. Thay `<token>` bằng token thật: chữ `bot` dính liền token, không có dấu cách, bỏ luôn dấu `<` `>`.
   `https://api.telegram.org/bot<token>/getUpdates`
3. Tìm đoạn `"chat":{"id":` rồi chép con số ngay sau (ví dụ `987654321`). Đó là **mã chat**.

- Báo `404 Not Found`: token trong đường dẫn sai. Thử `https://api.telegram.org/bot<token>/getMe`: đúng thì thấy `"ok": true` kèm tên bot.
- Ra `"result": []`: chưa nhắn bot. Nhắn một câu rồi tải lại trang.
- Muốn nhận trong một nhóm: thêm bot vào nhóm, nhắn một câu trong nhóm, rồi làm lại bước 2. Mã chat nhóm là số âm, ví dụ `-100...`.

### 3. Tạo script

Dùng **đúng tài khoản Google đang quản lý Firebase day-6efc9**. Tài khoản khác không đọc được Firestore.

1. Vào [script.google.com](https://script.google.com) → **New project** (Dự án mới). Đặt tên, ví dụ: Góp ý Dãy Trọ.
2. Bấm biểu tượng bánh răng **Project Settings** → tick **Show "appsscript.json" manifest file in editor**.
3. Vẫn ở Project Settings, kéo xuống **Script Properties** → **Add script property**, thêm hai dòng:
   - `TELEGRAM_TOKEN` = token ở bước 1
   - `TELEGRAM_CHAT` = mã chat ở bước 2

   Bấm **Save script properties**.
4. Về **Editor** (biểu tượng `< >`):
   - Mở `appsscript.json`, xoá hết, dán nội dung file `tools/telegram/appsscript.json`.
   - Mở `Code.gs`, xoá hết, dán nội dung file `tools/telegram/gop-y.gs`.
   - Bấm 💾 Save.

### 4. Chạy cài đặt

1. Ở thanh trên, chọn hàm **caiDat** → bấm **Run**.
2. Google hỏi cấp quyền: **Review permissions** → chọn tài khoản → nếu hiện "Google hasn't verified this app" thì bấm **Advanced** → **Go to … (unsafe)** → **Allow**. Đây là script của chính bạn nên an toàn. Script xin ba quyền: đọc Firestore, gọi Telegram, hẹn giờ.
3. Chạy xong thì Telegram nhận tin "✅ Đã nối Telegram với góp ý Dãy Trọ Cô Ba".

Từ giờ mỗi phút script tự kiểm tra. Góp ý cũ (trước lúc cài) không báo lại.

### 5. Thử

Firebase Console → Firestore → collection **feedback** → **Add document** (Auto-ID). Thêm các trường:

- `kind` kiểu string = `y`
- `text` kiểu string = `thử thông báo`
- `at` kiểu **timestamp** = giờ hiện tại

Bấm Save. Trong vòng 1 phút điện thoại có tin nhắn. Muốn nhanh thì vào script, chọn hàm **kiemTra** → Run. Thử xong thì xoá tài liệu đó.

Không gửi góp ý thật từ localhost. Muốn thử bằng game thì gửi từ daytro.io.vn.

## Khi có trục trặc

| Hiện tượng | Cách xử lý |
| --- | --- |
| Chạy `caiDat` báo `Chưa điền TELEGRAM_TOKEN…` | Thêm lại hai dòng trong Script Properties (bước 3.3), đúng tên viết hoa. |
| Báo `Không nhắn được Telegram` | Token hoặc mã chat sai, hoặc chưa bấm Start với bot. Xem dòng lỗi trong **Executions** (Nhật ký thực thi). |
| Báo `Firestore trả lỗi 403` | Đang dùng tài khoản Google không quản lý Firebase day-6efc9. Đổi tài khoản, hoặc thêm tài khoản này vào project (Firebase Console → Project settings → Users and permissions). |
| Báo `Firestore trả lỗi 400` / `404` | Gửi dòng lỗi cho Claude xem. |
| Lâu không thấy tin | Vào **Triggers** (biểu tượng đồng hồ) xem có hẹn giờ `kiemTra` chưa, và vào **Executions** xem có lỗi không. Chạy lại `caiDat` cũng được (không tạo trùng). |

## Sau này

- **Sửa cách soạn tin:** sửa hàm `soanTin` trong `tools/telegram/gop-y.gs`, rồi dán lại vào Code.gs. Chạy `thuSoanTin` để xem thử tin trong Nhật ký.
- **Đổi bot hoặc nơi nhận:** sửa Script Properties. Không cần đụng code.
- **Đổi nhịp kiểm tra:** sửa `EVERY` (1, 5, 10, 15 hoặc 30 phút), rồi chạy lại `caiDat`.
- **Tắt báo:** chạy hàm `tatBao`.
- **Chi phí:** miễn phí. Mỗi ngày khoảng 1.440 lần hỏi Firestore (mức miễn phí là 50.000 lượt đọc một ngày) và khoảng 1.440 lần chạy script, mỗi lần chừng 1 giây (tài khoản thường được chạy hẹn giờ 90 phút một ngày).
- **Phát hành game** không ảnh hưởng script này. Script chạy riêng trên Google.
