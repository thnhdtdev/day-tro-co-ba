# Đưa bản mới lên web

Game chạy trên GitHub Pages từ nhánh `main`. Làm game trên nhánh `v2`, xong một đợt thì kiểm tra rồi gộp vào `main`.

## 1. Kiểm tra trước khi đưa lên

Chạy máy chủ thử: `python3 tools/serve.py`, mở http://127.0.0.1:8731 **không có `?`** (chơi như người chơi thật, có lưu).

- [ ] **Ván mới tới đầu Chương 2** trên máy tính: bấm ×2, chơi qua vài tháng, trả nợ. Tiền có eo hẹp quá / dư quá không?
- [ ] **Điện thoại** (DevTools chế độ điện thoại, hoặc điện thoại thật cùng wifi: http://<IP máy>:8731): thanh dưới, các bảng, bấm người, kéo khung nhìn.
- [ ] **Lưu / tải**: tắt trang giữa tháng, mở lại → Chơi tiếp đúng chỗ. Tắt lúc đang ở bảng thu tiền cuối tháng → mở lại vẫn ở bảng đó, không thu hai lần.
- [ ] **Bản lưu cũ**: nếu máy còn bản lưu từ bản trước, mở lại phải chơi tiếp được (không bị mất ván).
- [ ] **Kiếm thêm**: tháng 9 có người hỏi treo biển, cô Tư rủ hụi; Chương 2 có ki-ốt.
- [ ] Bảng **Console** (F12) không có chữ đỏ.

Thử nhanh từng phần bằng tham số (không lưu): xem `README.md` và `docs/CAU-TRUC.md` mục "Thử nghiệm".

## 2. Đổi số phiên bản

```
python3 tools/version.py 0.2.0 "Chương 1–2"
```

Đổi số ở màn hình đầu và gắn `?v=0.2.0` vào mọi file JS / CSS trong `index.html`, để trình duyệt người chơi tải file mới (không lẫn file cũ còn giữ với file mới). **Lần nào đưa lên cũng tăng số**: sửa nhỏ tăng số cuối (0.2.1), thêm chương tăng số giữa (0.3.0).

Commit: `🔖 chore: release 0.2.0`

## 3. Gộp vào `main` và đẩy lên

```
git checkout main
git merge --ff-only v2
git push origin main
git checkout v2
```

`--ff-only`: chỉ gộp thẳng khi `main` không có gì riêng (an toàn, không tạo commit gộp). Nếu báo lỗi là `main` có commit mà `v2` chưa có: hỏi lại trước khi gộp.

Đợi 1–2 phút, mở `https://<tên-tài-khoản>.github.io/day-tro-co-ba/`. Lần đầu bật Pages: repo → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, thư mục `/ (root)` → Save.

## 4. Sau khi lên

- [ ] Mở link trên điện thoại, chơi thử 1–2 phút.
- [ ] Nếu thấy lạ (chữ cũ, lỗi): tải lại trang. Vẫn lỗi thì kiểm tra đã chạy bước 2 chưa.
- [ ] Ghi lại góp ý của người chơi để làm đợt sau.
