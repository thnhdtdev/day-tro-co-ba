# Đưa bản mới lên web

Game chạy trên GitHub Pages từ nhánh `main`. Làm game trên nhánh `v2`, xong một đợt thì kiểm tra rồi gộp vào `main`.

**Từ 25/12/2026 web chạy trên Cloudflare Pages** (project `day-tro-co-ba`, tên miền daytro.io.vn đã chuyển DNS sang Cloudflare), lấy code từ `main`. Cài đặt build: Build command `bash tools/web.sh`, Build output directory `dist`. `tools/web.sh` chỉ chép file game cần vào `dist/` (bỏ kịch bản `*.md`, `docs/`, `tools/`, `firestore.rules`…) để người chơi không mở được kịch bản. Thêm file mới mà web cần thì nhớ nó không nằm trong mấy chỗ bị bỏ. Thử trên máy: `bash tools/web.sh` rồi `cd dist && python3 -m http.server 8742`. Cloudflare báo "disconnected from your Git account" thì merge xong web không tự cập nhật: gọi deploy hook (Settings → Build → Deploy hooks) để build bản mới nhất của `main`.

## 1. Kiểm tra trước khi đưa lên

Chạy máy chủ thử: `python3 tools/serve.py`, mở http://127.0.0.1:8731 **không có `?`** (chơi như người chơi thật, có lưu).

- [ ] **Ván mới tới đầu Chương 2** trên máy tính: bấm ×2, chơi qua vài tháng, trả nợ. Tiền có eo hẹp quá / dư quá không?
- [ ] **Điện thoại** (DevTools chế độ điện thoại, hoặc điện thoại thật cùng wifi: http://<IP máy>:8731): thanh dưới, các bảng, bấm người, kéo khung nhìn.
- [ ] **Lưu / tải**: tắt trang giữa tháng, mở lại → Chơi tiếp đúng chỗ. Tắt lúc đang ở bảng thu tiền cuối tháng → mở lại vẫn ở bảng đó, không thu hai lần.
- [ ] **Bản lưu cũ**: nếu máy còn bản lưu từ bản trước, mở lại phải chơi tiếp được (không bị mất ván).
- [ ] **Kiếm thêm**: tháng 9 có người hỏi treo biển, cô Tư rủ hụi; Chương 2 có ki-ốt.
- [ ] Bảng **Console** (F12) không có chữ đỏ.

Thử nhanh từng phần bằng tham số (không lưu, chỉ chạy trên máy mình, trên web bị bỏ qua): xem `README.md` và `docs/CAU-TRUC.md` mục "Thử nghiệm".

## 2. Đổi số phiên bản

```
python3 tools/version.py 0.2.0 "Chương 1–2"
```

Đổi số ở màn hình đầu, đổi `var V` trong đoạn nạp script cuối `index.html` và `?v=0.2.0` ở file CSS, để trình duyệt người chơi tải file mới (không lẫn file cũ còn giữ với file mới). Đồng thời **gộp mọi file JS thành `js/game.js`** (+ `js/game.js.map`): trên daytro.io.vn game chỉ nạp file gộp này (xin ~150 file một lúc thì GitHub Pages từ chối bớt, 503). Đừng sửa tay `js/game.js`. Thử file gộp trên máy: `python3 tools/version.py goi` rồi mở `http://127.0.0.1:8731/?goi`. Người chơi gửi lỗi kiểu `js/game.js:12345` thì `python3 tools/version.py where 12345` ra file gốc, dòng gốc. **Lần nào đưa lên cũng tăng số**: sửa nhỏ tăng số cuối (0.2.1), thêm chương tăng số giữa (0.3.0).

Commit (nhớ thêm `js/game.js`, `js/game.js.map`): `🔖 chore: release 0.2.0`

## 3. Gộp vào `main` và đẩy lên

Cách đang dùng: đẩy `v2` lên rồi mở **Pull request `v2` → `main`** trên GitHub, bấm Merge.

```
git push origin v2
```

→ GitHub → **Pull requests → New** → base `main`, compare `v2` → Create → **Merge pull request**.

Đợi 1–2 phút, mở **https://daytro.io.vn**. Lúc GitHub đang thay file (khoảng 10 phút sau khi Merge) máy người chơi có thể tải thiếu file mới (404); js/core/dtc.js tự tải lại file hỏng một lần, vẫn hỏng thì báo "tải thiếu file". Nên **đợi chừng 10 phút rồi mới đăng link** quảng bá (tên miền riêng, file `CNAME` ở gốc repo). Lần đầu bật Pages: repo → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, thư mục `/ (root)` → Save.

## Tên miền daytro.io.vn (mua ở iNET)

- DNS ở iNET: 4 bản ghi **A** cho `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; bản ghi **CNAME** `www` → `thnhdtdev.github.io.` (xoá bản ghi A / CNAME mặc định của `@` và `www` nếu có).
- File `CNAME` ở gốc repo ghi `daytro.io.vn` (GitHub Pages đọc file này). Đừng xoá.
- GitHub → Settings → Pages: ô Custom domain hiện `daytro.io.vn`, DNS check xanh → tick **Enforce HTTPS**.
- Firebase → Authentication → Settings → Authorized domains: thêm `daytro.io.vn` và `www.daytro.io.vn`.

## Đăng nhập Google (Firebase, project `day-6efc9`)

- Cấu hình ở `js/core/config.js` → `firebase` (công khai được). Thư viện Firebase nạp từ gstatic, bản ở `CONFIG.cloud.sdk`.
- Trang đăng nhập đặt ngay trên tên miền game: thư mục `__/auth/` (handler.html, handler.js, experiments.js, iframe.html, iframe.js chép từ `https://day-6efc9.firebaseapp.com/__/auth/…`), file `.nojekyll` ở gốc (không có thì GitHub Pages bỏ qua thư mục bắt đầu bằng `_`), `authDomain: 'daytro.io.vn'` trong config.js. Để `firebaseapp.com` thì Cốc Cốc / Chrome trên iPhone, trình duyệt trong app báo "missing initial state". Google Cloud Console → project day-6efc9 → APIs & Services → Credentials → Web client (auto created by Google Service) → Authorized redirect URIs phải có `https://daytro.io.vn/__/auth/handler` và `https://www.daytro.io.vn/__/auth/handler`.
- Authentication → Sign-in method: **Google** bật. Authorized domains: `daytro.io.vn`, `www.daytro.io.vn`, `localhost`, `127.0.0.1` (thử trên máy).
- Firestore Database (Singapore `asia-southeast1`) → **Rules**: dán nội dung file `firestore.rules` → Publish.
- Đăng nhập chỉ chạy trên https (web) hoặc localhost; mở `file://` thì nút đăng nhập không hiện.
- `privacy.html`: điều khoản + bảo mật (email liên hệ đã điền). Sửa trang thì đổi ngày cập nhật ở đầu trang.

## 4. Sau khi lên

- [ ] Mở link trên điện thoại, chơi thử 1–2 phút.
- [ ] Nếu thấy lạ (chữ cũ, lỗi): tải lại trang. Vẫn lỗi thì kiểm tra đã chạy bước 2 chưa.
- [ ] Ghi lại góp ý của người chơi để làm đợt sau.
