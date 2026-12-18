# Dãy Trọ Cô Ba — Kịch bản Chương 3: Metro về hẻm

Cập nhật: 16/12/2026 · Nối tiếp [KICH-BAN-V2.md](KICH-BAN-V2.md) (mục "Cấu trúc 4 chương", Bước 7) · Nhánh git `chuong-3`.

Mọi giá là **giá trong game**, nắn theo tiền phòng khoảng 1,5–2tr. Con số chỉnh lại bằng bot ở bước cuối. Tên, chuyện, tình huống và luật là phần chốt kỹ để khỏi sửa nhiều lần.

## Mục lục

1. [Tổng quan](#tổng-quan)
2. [Vào Chương 3](#vào-chương-3)
3. [Lịch 12 tháng](#lịch-12-tháng)
4. [Metro](#metro)
5. [Tầng 3 và sân thượng](#tầng-3-và-sân-thượng)
6. [Căn hộ mini](#căn-hộ-mini)
7. [Người làm cho dãy trọ](#người-làm-cho-dãy-trọ)
8. [Nội thất theo bộ](#nội-thất-theo-bộ)
9. [Tìm khách (quảng cáo)](#tìm-khách-quảng-cáo)
10. [Chú Hai và Trọ Xanh](#chú-hai-và-trọ-xanh)
11. [Người thuê trong Chương 3](#người-thuê-trong-chương-3)
12. [Danh sách tình huống](#danh-sách-tình-huống)
13. [Nối với các phần đã có](#nối-với-các-phần-đã-có)
14. [Tiền và cân bằng](#tiền-và-cân-bằng)
15. [Giao diện](#giao-diện)
16. [Kỹ thuật](#kỹ-thuật)
17. [Các bước làm](#các-bước-làm)
18. [Cần người dùng chốt](#cần-người-dùng-chốt)
19. [Ngoài phạm vi](#ngoài-phạm-vi)

## Tổng quan

**Năm thứ 3 làm chủ trọ.** Cuối Chương 2, cô Tư đã kể tin đồn metro. Đầu Chương 3, tin đồn thành thật: **công trường metro mở ngay đầu đường**. Sáu tháng bụi, ồn, cúp điện, khách thưa. Cuối năm metro chạy, ga cách hẻm năm phút đi bộ: hẻm 47 thành chỗ đắt giá.

Chương này là **chịu khổ nửa đầu, hái quả nửa sau**:

- **Tháng 0–5 (thi công):** giữ chân người thuê, đỡ cho tiệm và ki-ốt, đừng để chú Hai câu mất khách.
- **Tháng 6–10 (mở rộng):** hết bụi, tiền đầu tư dồn vào tầng 3, căn hộ mini, nội thất theo bộ, người làm.
- **Tháng 11 (metro chạy):** giá phòng +20%, khách có tiền kéo tới. Người chơi chọn tăng giá người cũ hay giữ nghĩa.

**Câu hỏi lớn người chơi tự trả lời:** xây tầng 3 ngay lúc metro đang đào (người thuê khổ gấp đôi nhưng tầng 3 xong kịp đón metro), hay chờ hết bụi mới xây (êm hơn nhưng trễ)?

**Cái mới mở ra:**

| Phần | Tóm tắt |
| --- | --- |
| Metro | 6 tháng thi công với 8 tình huống, metro chạy cuối chương, môi giới hỏi mua |
| Tầng 3 + sân thượng | 4 phòng P9–P12, 120tr, view đẹp mà nóng, hưu trí ngại leo |
| Căn hộ mini | Gộp 2 phòng trống kề nhau, 4,5–7tr/tháng, chỉ vài kiểu người thuê |
| Người làm cho dãy trọ | Quản lý, thợ sửa quen, cô dọn vệ sinh, bảo vệ đêm |
| Nội thất theo bộ | 5 bộ, mỗi phòng một bộ, mỗi bộ hút một nhóm người |
| Tìm khách | Treo bảng, đăng nhóm review, giảm giá tháng đầu |
| Chú Hai | Mở ki-ốt giành khách, cuối chương muốn sang lại Trọ Xanh |

**Giữ tinh thần game:**
- Ít bấm mà có quyết định. Người làm và quảng cáo để **bớt bấm**, không thêm việc.
- Thoại miền Nam, có câu hot trend (để riêng ở `data/lines-trend.js`).
- Mỗi cái lợi có cái giá: căn hộ ít drama mà trống một tháng là mất to; người làm đỡ việc mà lương ăn vào lời.

## Vào Chương 3

### Ai vào, khi nào

- **Đang ở Chương 2:** hết 12 tháng, chấm mục tiêu như cũ, tháng sau vào Chương 3.
- **Đã qua Chương 2, đang chơi tiếp tự do** (bản trước báo "Chương 3 sẽ có ở bản sau"): **đầu tháng kế tiếp sau khi cập nhật bản mới** thì vào Chương 3 luôn. Tháng đó là tháng 0 của Chương 3. Người chơi đang ở tháng 31 (người báo lỗi hôm nay) sẽ vào Chương 3 ở tháng 32.
- **Chương 1:** như cũ.
- Vào chương thì chụp **bản đầu chương** như Chương 2 (thua thì chơi lại từ đây).

### Cô Ba gọi (intro)

> Con ơi! Năm thứ ba rồi đó. Cô ở Đà Lạt coi tin thấy metro làm ngay đầu đường mình luôn!
>
> Sáu tháng tới bụi với ồn dữ lắm. Người thuê sẽ than, khách xem phòng cũng thưa. Con ráng giữ chân người ta nha, ai đi lúc này khó kiếm người thay.
>
> Mà qua được thì sướng: metro chạy rồi là hẻm mình hết bị chê xa. Giá phòng lên, người có tiền kéo tới.
>
> Chị Hằng nói ngân hàng cho vay xây tầng 3 đó. Tầng trên cùng view đẹp mà nóng, con tính kỹ nha. Xây lúc metro đang đào thì người ta khổ gấp đôi.
>
> Năm nay: xây xong tầng 3, giữ người qua mùa metro, đừng thua chú Hai, giữ từ 4 sao. Được hết cô thưởng 15 triệu!

### Mục tiêu chương (thưởng 15tr khi đạt hết)

| id | Mục tiêu | Cách tính |
| --- | --- | --- |
| `tang3` | Xây xong tầng 3 | `state.built.tang3` |
| `quaMetro` | Giữ người qua mùa metro | Trong 6 tháng thi công, **không quá 2 người** dọn đi vì buồn (dọn đi do hài lòng thấp hoặc nhảy sang Trọ Xanh; bị mời đi, về quê, cuộc đời thì không tính) |
| `troXanh` | Không thua Trọ Xanh | Cuối chương danh tiếng mình cao hơn Trọ Xanh, **hoặc** đã bắt tay làm ăn với chú Hai |
| `rep4` | Giữ từ 4 sao | Danh tiếng cuối chương ≥ 4 |

Thanh mục tiêu chương hiện như Chương 2. Mục `quaMetro` hiện "Đã đi 1/2 người" trong lúc thi công, hết thi công thì chốt đạt hay không.

### Cô Ba gọi hết chương (outro)

- **Đạt hết:** "Metro chạy, tầng 3 sáng đèn, chú Hai cũng phải nể. Con giỏi quá trời! Cô gửi con 15 triệu nè." · "Năm sau cô tính chuyện lớn hơn nữa…" (mở màn Chương 4).
- **Chưa đạt:** "Năm nay cực quá ha con. Bụi bặm, ồn ào, mà con vẫn giữ được dãy trọ. Năm sau metro chạy rồi, mình gỡ lại."

### Mở tính năng (unlocks)

`tang3` · `canHo` · `nguoiLamDay` · `boNoiThat` · `timKhach`. Mỗi bước làm xong thì thêm unlock của bước đó, để làm dở vẫn chơi được.

## Lịch 12 tháng

Tháng tính từ 0 (tháng vào chương). "Hẹn" là tình huống có ngày cố định; "ngẫu nhiên" là rải trong khoảng tháng đó, mỗi cái một lần.

| Tháng | Chuyện chính | Ghi chú |
| --- | --- | --- |
| 0 | Cô Ba gọi · ngày 4 **metro khởi công** (`ev-metro-thi-cong`, đã có) · chị Hằng mời vay tầng 3 | Rào chắn, cần cẩu, trụ cầu cạn đầu tiên hiện trên cảnh |
| 1 | Tình huống thi công (ngẫu nhiên) · chú Bảy nhắc góp quỹ hẻm | |
| 2 | Tình huống thi công · **công nhân metro hỏi thuê ngắn hạn** | |
| 3 | Tình huống thi công · chú Hai "Trọ Xanh không bụi" | |
| 4 | Tình huống thi công · **chú Hai mở ki-ốt** (nếu mình có ki-ốt) | |
| 5 | Tình huống thi công · tháng cuối bụi | |
| 6 | Ngày 3 **dỡ rào** (`mt-xong`): dọn hẻm, nồi chè | Chốt mục tiêu `quaMetro` · cầu cạn xong, chưa có tàu |
| 7 | Người đặc biệt (đã có) · nóng: tầng 3 than nóng nếu đã xây | |
| 8 | Tìm khách: Trọ Xanh treo băng rôn "GẦN GA METRO" | |
| 9 | **Môi giới đất** hỏi mua dãy trọ lần đầu (chỉ hỏi, chưa bán được) | Tàu chạy thử trên cầu cạn |
| 10 | Ngày 12 **chú Hai muốn sang lại Trọ Xanh** | Mở màn Chương 4 |
| 11 | Ngày 5 **metro chạy** (`ev-metro-chay`, đã có) · hỏi tăng giá người cũ · tổng kết | Tàu chạy thật phía sau dãy |

Người đặc biệt Chương 3 (Hạnh, Năm, Min-jun) đã làm ở Bước 4, giữ lịch như cũ.

## Metro

### Thi công (tháng 0–5)

**Tình huống mở đầu** `ev-metro-thi-cong` (đã có, giữ nguyên, thêm 1 lựa chọn):

| Lựa chọn | Tiền | Hiệu ứng 6 tháng |
| --- | --- | --- |
| Lắp kính + máy lọc không khí cả dãy | −4tr | Cả dãy −1 hài lòng/tháng |
| **Mới:** Nhờ chú Bảy xin ban quản lý dự án hỗ trợ (cần uy tín khu phố từ 50) | −1tr (dự án hỗ trợ 3tr) | Như lắp kính. Dưới 50: không xin được, tự bỏ 4tr hoặc ráng chịu |
| Ráng chịu | 0 | Cả dãy −3/tháng |

**Ảnh hưởng suốt 6 tháng:**
- Người xem phòng: mỗi đợt đầu tháng mỗi phòng trống bớt 1 người (còn ít nhất 1), người xem rải rác giữa tháng ×0,6. Thoại người xem: "Đường đào tùm lum, kiếm muốn xỉu."
- Ki-ốt: ế (đã có, `thiCong −1,2`).
- Tiệm tạp hoá: khách vãng lai ×0,8, **nhưng** công nhân metro ghé mua nước, thuốc lá, mì gói buổi trưa 11–13 giờ: thêm 2–4 khách mỗi ngày (món nước, mì, cà phê lon). Bù lại gần đủ nếu tiệm đủ hàng.
- Trọ Xanh cũng khổ: danh tiếng base −0,2 trong 6 tháng. Nhà chú ở cuối hẻm, xa công trường hơn nên khổ ít hơn mình.
- Người có nét riêng *sạch sẽ*, *khó tính*: thêm −1/tháng (game chưa có nét *ngủ sớm*, dùng *khó tính* thay).

**Cảnh:**
- Rào tôn sọc xanh trắng đầu hẻm, bảng "CÔNG TRÌNH METRO – XIN LỖI VÌ SỰ BẤT TIỆN".
- Cần cẩu vàng xa xa phía sau dãy nhà, cần quay chậm.
- Trụ cầu cạn metro mọc dần phía sau dãy nhà (xem mục **Tuyến metro trên cảnh**).
- Bụi: hạt nâu nhạt bay ngang hẻm ban ngày.
- Tối: đèn công trường cam nhấp nháy.
- Công nhân mũ vàng đi ngang hẻm, ghé tiệm tạp hoá.
- Âm thanh: tiếng khoan nhỏ, lâu lâu một lần (có nút tắt chung như các âm khác).

**8 tình huống thi công** (tiền tố `mt-`). Mỗi cái một lần, rải tháng 1–5, mỗi tháng tối đa 2 cái:

1. **mt-cup-dien** · Đào trúng cáp, cúp điện 2 ngày.
   - Thuê máy phát 1,5tr: không ai than.
   - Chịu: cả dãy −4, streamer, dân văn phòng −8 ("Live đang hay mà sập nguồn!").
   - Có ô tô *(biến thể)*: cho người thuê sạc điện thoại trên xe: cả dãy −2.
2. **mt-nut-tuong** · Rung chấn làm nứt tường một phòng tầng trệt (độ bền −15).
   - Tự sửa 2tr: độ bền về như cũ.
   - Làm đơn đòi bồi thường: cần uy tín khu phố từ 50 thì nhận 5tr và tự sửa; dưới 50 thì chờ cả tháng, nhận 1tr, người ở phòng đó −5.
   - Kệ: độ bền −15, người ở phòng đó −5.
3. **mt-cong-nhan** · Anh Lực và anh Tâm, công nhân metro, hỏi thuê **ngắn hạn 3 tháng**, trả trước, giá hợp lý +30%. Đi ca đêm nên về khuya.
   - Cho thuê phòng trống: vào ở luôn, hợp đồng 3 tháng tự hết, có nét riêng *đi ca đêm* (phòng sát vách −1/tháng).
   - Thôi: "Dạ, phòng con để dành khách lâu dài."
   - Không có phòng trống thì không hiện.
4. **mt-bui-phoi** · Bụi bám đồ phơi, cả dãy càm ràm.
   - Mua lưới che sân phơi 800k: cả dãy +1.
   - Kệ: người *sạch sẽ* −5.
5. **mt-cam-duong** · Phân luồng, xe máy phải đi vòng xa, shipper than.
   - Cho shipper gửi xe trong sân không tính tiền: shipper +4, sân chật nên người khác −1.
   - Thôi: shipper −3.
6. **mt-quy-hem** · Chú Bảy kêu góp quỹ rửa đường, làm mái che đầu hẻm.
   - Góp 1tr: uy tín +5.
   - Góp 3tr: uy tín +10, cô Tư khen một câu.
   - Không góp: uy tín −3.
7. **mt-chu-hai-ha-gia** · Chú Hai thừa nước đục: "Trọ Xanh cuối hẻm, không bụi!", hạ giá 10% câu khách.
   - Giảm 100k cả dãy trong mùa thi công: cả dãy +3, mất khoảng 100k × số phòng mỗi tháng.
   - Tặng mỗi phòng máy lọc không khí (1tr/phòng): người thuê +5.
   - Kệ: 2 tháng tới tỉ lệ nhảy trọ sang Trọ Xanh ×2.
   - Đã bắt tay chú Hai *(biến thể)*: thay bằng chú Hai rủ góp tiền mua lưới che chung cho cả hẻm (1tr, uy tín +3, quan hệ chú Hai +1).
8. **mt-dem-on** · Công trường đổ bê tông xuyên đêm.
   - Đi phản ánh với chú Bảy: cần uy tín từ 40, công trường dời giờ, cả dãy +2.
   - Phát nút tai cho cả dãy (200k): cả dãy −1.
   - Kệ: cả dãy −3, hưu trí và gia đình có con nhỏ −6.

**Hết thi công** · **mt-xong** (tháng 6, ngày 3): rào dỡ, đường mới trải nhựa.
- Rủ cả hẻm dọn dẹp + nấu nồi chè (1tr): uy tín +5, cả dãy +3.
- Thôi.

### Metro chạy (tháng 11)

`ev-metro-chay` (đã có): giá hợp lý +20% vĩnh viễn (`priceMul.metroChay`), người xem chịu chi ×1,1, cả dãy +4.

**Thêm:**
- **Người đi metro:** người xem phòng là dân văn phòng và người nước ngoài ×1,5.
- **Ki-ốt:** giá mặt bằng ×1,5 (đã có trong công thức mặt bằng), tiệm đắt khách.
- **Tiệm tạp hoá:** khách vãng lai ×1,2.
- **Chỗ trống cho thuê:** chỗ treo biển quảng cáo giá ×1,5 ("gần ga").

**mt-tang-gia** · Hẹn ngày 8 tháng 11, chỉ hiện khi có người đang ở trả thấp hơn giá hợp lý mới quá 10%. *"Metro chạy rồi, giá ngoài kia lên hết. Con tính sao với người đang ở?"*
- **Tăng 10% cả dãy** (người đang có hợp đồng thì chưa tăng): thêm tiền mỗi tháng, người bị tăng −6.
- **Giữ giá người cũ, chỉ người mới theo giá mới:** cả dãy +3, uy tín +2, Cô Ba khen "có tâm".
- **Để con tính từng người:** không làm gì, tự chỉnh ở thẻ người thuê như bình thường.

**mt-moi-gioi** · Hẹn tháng 9. Anh Quân môi giới đất tới hỏi mua dãy trọ "giá metro": 2,5 tỷ, tăng theo số tầng.
- Ở Chương 3 **chưa bán được**. Kết thúc *Bán dãy trọ* để tới Bước 9 / Chương 4.
- **Không bán đâu anh:** cả dãy +3 ("Chủ trọ không bỏ tụi mình").
- **Để em suy nghĩ:** ghi cờ `flags.moiGioi`. Chương 4 anh Quân quay lại, lúc đó bán được.

### Tuyến metro trên cảnh (cả chương)

Người chơi thấy metro lớn dần ngay trên cảnh dãy trọ, không chỉ đọc tin. Tuyến là **cầu cạn chạy ngang phía sau dãy nhà**, cao hơn mái nhà 2 tầng, vẽ ở lớp nền (sau trời, trước nhà). Nhà cao lên (tầng 3, sân thượng) thì che bớt một đoạn, cho thấy nhà đứng trước tuyến.

**Theo tháng của chương:**

| Tháng | Trên cảnh |
| --- | --- |
| Trước Chương 3 | Trống. Không vẽ gì. |
| 0–1 | Cần cẩu, 1–2 trụ bê tông xám mới đổ, có giàn thép. |
| 2–3 | Thêm trụ, cách đều nhau khắp ngang cảnh. Tối có đèn cam trên đỉnh trụ. |
| 4–5 | Dầm cầu (thanh bê tông dài) nối các trụ. Công nhân nhỏ xíu đi trên dầm. |
| 6–8 | Dỡ cần cẩu. Cầu cạn xong, có lan can, đường ray, cột điện kéo dây trên cao. Chưa có tàu. |
| 9–10 | **Tàu chạy thử**: 2 chuyến mỗi ngày (9 giờ 30, 15 giờ), ban ngày, chạy chậm, không có người, kính tối. |
| 11 trở đi | **Tàu chạy thật**, ở lại mãi sang Chương 4. |

**Tàu chạy thật:**
- Tàu 3 toa, thân trắng có sọc màu (tự vẽ, không chép hình tàu thật), chạy ngang từ trái qua phải hoặc ngược lại, khoảng 3–4 giây qua hết cảnh.
- Lịch: 10 chuyến mỗi ngày từ 6 giờ tới 22 giờ 30, dày hơn giờ đi làm / tan làm (6, 7 rưỡi, 9, 11, 13 rưỡi, 16, 17 rưỡi, 19, 21, 22 rưỡi), chiều đi xen kẽ. Khuya không có tàu.
  (Lúc làm Bước 2 đổi: 1 giờ trong game chỉ khoảng 1 giây thật, "mỗi giờ một chuyến" thì tàu chạy liên tục. Số chuyến nằm ở `data/events.js` metro.trains.)
- Ban ngày thấy bóng người trong cửa sổ. Tối cửa sổ sáng vàng, đèn đầu tàu trắng, đèn đuôi đỏ.
- Âm thanh: tiếng tàu lướt nhỏ, nhẹ hơn tiếng khoan (nút tắt chung như các âm khác).
- Lúc tàu qua, người thuê đang đứng ban công / sân thượng đôi khi ngước nhìn (bong bóng nhỏ "Ga gần quá trời!"). Chỉ để vui, không cộng trừ gì.
- Ở cảnh Nhà mình (xóm Hoa Sứ) và khu phố: không vẽ tuyến, tuyến chỉ chạy sau dãy trọ.

**Ga:** không vẽ ga trên cảnh (ga ở xa, ngoài khung). Băng rôn Trọ Xanh "GẦN GA METRO" và thoại người xem nói tới ga là đủ.

**Hình chỉ để nhìn**, không bấm được. Bấm vào tàu không làm gì, để khỏi nuốt cú chạm vào phòng phía trước.

## Tầng 3 và sân thượng

### Xây

| | Tầng 2 (đã có) | **Tầng 3** |
| --- | --- | --- |
| Giá | 100tr | **120tr** |
| Cần | Chương 2, uy tín khu phố từ 40 | Chương 3, đã có tầng 2, **uy tín từ 50** (chú Bảy khó hơn: "Ba tầng rồi đó nha, phải coi kỹ") |
| Giấy phép | 1 tháng | 1 tháng |
| Thi công | 2 tháng | 2 tháng |
| Vay chị Hằng | 100tr, trả 5tr/tháng | **120tr, trả 6tr/tháng** (`debtPerMonth` Chương 3) |
| Tiền phòng mới | 1,7tr | **1,8tr** |

- Vay đủ, vay một phần, hoặc tự bỏ hết, giống tầng 2.
- **Lúc thi công:** cả dãy −3/tháng, hưu trí và cặp đôi −6, **tầng 2 thêm −2** (ngay dưới công trường). Nếu trùng lúc metro đang thi công thì cộng dồn. Bảng xây hiện cảnh báo: "Metro đang đào: xây lúc này người thuê khổ gấp đôi."
- Công trường: giàn giáo + lưới xanh trên mái tầng 2, bảng "ĐANG XÂY TẦNG 3", như lúc xây tầng 2.

### Tính chất tầng 3

| | Hiệu ứng |
| --- | --- |
| Giá hợp lý | ×1,05 so với tầng trệt (thấp hơn tầng 2 ×1,1 vì leo xa, nóng) |
| View đẹp | Cặp đôi, nghệ sĩ, streamer ở tầng 3: +1/tháng |
| Nóng mùa hè (tháng 4–7) | Phòng không có máy lạnh: −2/tháng ("Nóng như cái lò bánh mì") |
| Leo cầu thang | Hưu trí ở tầng 3: −2/tháng. Người xem hưu trí chịu giá ×0,8 và hay chê: "Lên tầng 3 hả? Thôi con ơi, gối tui hổng chịu nổi." |
| Hàng xóm | Luật V2 sẵn có: cùng tầng ×1, ngay trên / dưới ×0,7, còn lại ×0,5 |

### Sân thượng

- Dây phơi, bồn nước dời lên mái tầng 3. Sân phơi tầng trệt vẫn còn, giờ là chỗ để xe.
- **Nâng cấp mới "Sân thượng"** (dòng mới trong Nâng cấp, mở khi có tầng 3):

| Cấp | Giá | Hiệu ứng |
| --- | --- | --- |
| Ghế nhựa + dây đèn | 1,5tr | Chiều tối người thuê lên ngồi hóng gió (vẽ); cả dãy +1/tháng |
| Vườn rau sân thượng | 3tr | Danh tiếng +0,2; hưu trí +2/tháng; rau biếu người thuê như vườn nhà mình |
| Mái che + bàn dài | 4tr | Mở tình huống "nhậu sân thượng" và "tiệc sinh nhật"; danh tiếng +0,3 |

- **t3-nhau** · Ngẫu nhiên khi có mái che: nhóm người thuê nhậu trên sân thượng tới khuya.
  - Cho nhậu tới 11 giờ: mấy người nhậu +4, phòng tầng 3 −2.
  - Dẹp sớm: mấy người nhậu −3.
  - Nhập hội luôn (mang mồi từ tiệm, 300k): mấy người nhậu +6, thân thêm.

- **Lúc làm Bước 3 đổi:** người thuê lên sân thượng từ 15 giờ (ban ngày thỉnh thoảng), không chỉ 19–22 giờ. Một ngày trong game chỉ 20 giây, người tầng trệt leo tới mái mất ~4 giây (gần 4 giờ trong game), chờ 19 giờ thì chưa tới nơi đã tới giờ ngủ. Lên mái bằng thang sắt sát vách phải P12. Mái che cấp 3 tính danh tiếng gộp +0,5 (cấp 2 +0,2, thêm +0,3). Vườn rau: mỗi sáng 1 bó rau lên kệ tiệm (nếu tiệm mở). Nhóm nhậu: người rủ + 2 người thân nhất, không rủ hưu trí / gia đình có con nhỏ. "Tiệc sinh nhật" trên sân thượng để Bước 4 (`ch-sinh-nhat`).

## Căn hộ mini

### Gộp, tách

- Mở Chương 3, trong bảng phòng: nút **"Gộp với P…"** khi phòng này và phòng kề bên **cùng tầng đều trống**.
- Không gộp P1 khi P1 đang là ki-ốt. Cả dãy **tối đa 2 căn hộ**.
- **Gộp: 25tr, 1 tháng thi công.** Hai phòng đóng cửa, có thợ ra vào, phòng hai bên −1 (ồn).
- **Tách lại: 10tr, 1 tháng.**
- Gộp xong thì nâng cấp mỗi loại lấy cấp cao hơn của hai phòng (không mất tiền đã đầu tư). Tách thì cả hai phòng giữ cấp đó.
- Tên trên cảnh và trong bảng: **"Căn hộ P6–7"**. Mã phòng là phòng bên trái (P6); P7 rời `state.rooms` giống P1 khi làm ki-ốt.

### Giá và người thuê

- **Giá hợp lý = (giá hợp lý phòng A + phòng B) × 1,35.** Ví dụ tầng 2 là khoảng 4,5–5tr, sau metro khoảng 5,5–6tr, nâng cấp tối đa tới khoảng 7tr.
- **Chỉ 4 kiểu người thuê căn hộ:** gia đình có con nhỏ, người nước ngoài, dân văn phòng (đang thăng chức hoặc ngân sách cao), cặp đôi sắp cưới hay mới cưới.
- Mỗi đợt đầu tháng căn hộ trống có 1–2 người xem, ngân sách 4–7tr. Ít người nhưng mỗi người đáng tiền.
- Người đang ở phòng đơn mà lên giai đoạn mới (cưới, có con, thăng chức) có thể xin **chuyển qua căn hộ trống**: tình huống `ch-chuyen`, đồng ý thì phòng cũ trống, tiền thuê theo giá căn hộ trừ 10% vì "người quen".

### Ở căn hộ

- Tính là **1 hộ** (1 người thuê có thể là cả nhà, `people: 2–4` để vẽ).
- **Ít drama:** ảnh hưởng hàng xóm tác động lên hộ này ×0,5.
- **Rộng rãi:** +2 hài lòng/tháng.
- **Đòi hỏi cao:** thiếu máy lạnh hay nước nóng thì −3/tháng mỗi món.
- Trống một tháng là mất 4–7tr. Trống 2 tháng liền thì Cô Ba gợi ý tách lại.
- **Lúc làm Bước 4 đổi:** chưa vẽ 2–4 người cho một hộ; căn hộ vẽ phòng khách (sofa, TV, cây) bên trái, phòng ngủ bên phải, vách giữa có cửa thông, đồ riêng theo kiểu người (đồ chơi + xe đẩy, vali, bàn laptop, khung ảnh đôi). Giá = giá một phòng (theo cấp nâng cấp chung của căn hộ) × 2 × 1,35. Đổi phòng ở thẻ người thuê chỉ qua phòng đơn; vào căn hộ thì qua `ch-chuyen`, chỉ người có tiền (4 kiểu người căn hộ hoặc vừa thăng chức) mới xin. Người bạn dẫn tới, người đặc biệt, người cũ quay lại, công nhân metro, người bí ẩn chỉ vào phòng đơn. Ki-ốt không làm được khi P1 đang là một nửa căn hộ. Lúc thi công gộp / tách: phòng sát bên và ngay trên / dưới −1.

### Tình huống căn hộ

- **ch-sinh-nhat** · Gia đình căn hộ làm sinh nhật bé, mời cả dãy. Góp quà 300k: cả dãy +2, hộ căn hộ +4. Không đi: hộ căn hộ −2.
- **ch-giay-to** · Người nước ngoài cần hoá đơn tiền nhà và xác nhận tạm trú để gia hạn visa. Làm đủ giấy (500k, chú Bảy ký): +6. Làm qua loa: −4, 20% tháng sau dọn đi.
- **ch-chuyen** · Người đang ở xin chuyển qua căn hộ trống (xem trên).
- **ch-tach** · Căn hộ trống 2 tháng: Cô Ba gọi gợi ý tách lại 10tr hoặc giảm giá 10% cho dễ cho thuê.

### Hình

Tường giữa hai phòng thông: một cửa chính, cửa sổ đôi. Trong: bên trái phòng khách (sofa, TV), bên phải phòng ngủ. Gia đình có thêm đồ chơi con nít, người nước ngoài có vali. Bảng nhỏ "CĂN HỘ" trên cửa.

## Người làm cho dãy trọ

### Thuê

- Mở Chương 3. Trong bảng **Nâng cấp** thêm phần **"Người làm"** (giống bé Ngân ở tiệm, dì Hai ở nhà mình).
- Lương tính theo ngày đã làm, trả cuối tháng, nhóm sổ mới `nguoiLam`.
- Cho nghỉ: bấm 2 lần, trả ngày đã làm.

| Người | Tuổi | Lương/tháng | Giờ làm | Tác dụng |
| --- | --- | --- | --- | --- |
| **Anh Phát**, quản lý (từng quản lý toà nhà văn phòng) | 34 | 4tr | 8–17 | **Người xem phòng đợi quá nửa ngày mà chủ chưa bấm**: anh Phát tự cho thuê ở giá hợp lý, có cọc, không hợp đồng (khỏi mất khách). **Tình huống nhỏ treo máy** (chỉ một người thuê, tiền ≤ 1tr) tự chọn phương án tốt nhất thay vì lười. Chương 4: bắt buộc ở dãy chủ trọ không đứng. |
| **Chú Bốn**, thợ sửa quen | 52 | 1,5tr | 7–11, 14–17 | **Hư vặt tự sửa trong ngày**, rẻ hơn 30%, không cần bấm. Sửa lớn (độ bền) rẻ hơn 20%. Nếu ông Năm (người đặc biệt) đang ở và đã xong chuỗi chuyện: ông Năm làm thay, lương 800k ("Tui thương chủ trọ"). |
| **Chị Út**, dọn vệ sinh | 45 | 2tr | 7–10 | Độ bền mọi phòng hao chậm 30%; người *sạch sẽ* +2/tháng; danh tiếng +0,1. Sáng quét hành lang, lau cầu thang (vẽ). |
| **Anh Khánh**, bảo vệ đêm (xuất ngũ) | 28 | 3tr | 21–6 | Chặn mất xe, mất đồ (như camera + khoá vân tay, ai có rồi thì chỉ còn lợi thứ hai); người về khuya khỏi gõ cổng (bỏ các tình huống gõ cổng đêm); trộm vặt tiệm tạp hoá ban đêm không còn. Ngồi ghế nhựa cạnh cổng, đèn pin. |

Thuê đủ 4 người: **10,5tr/tháng.**

### Tính cách (bốc lúc thuê, hiện trên thẻ)

| Tính | Tỉ lệ | Hiệu ứng |
| --- | --- | --- |
| Chăm chỉ | 30% | Tác dụng ×1,2 |
| Bình thường | 45% | — |
| Làm biếng | 25% | Tác dụng ×0,7; có ngày nghỉ không báo (mỗi tháng 10%) |

### Chuyện người làm

- **nl-tang-luong** · Ai làm đủ 6 tháng có 40% xin tăng 10%.
  - Đồng ý: người đó thành *chăm chỉ* nếu đang bình thường.
  - Từ chối: 30% nghỉ luôn cuối tháng.
- **nl-ngu-gat** · Có anh Khánh *làm biếng*: bắt gặp ngủ gật lúc 2 giờ sáng.
  - Nhắc nhở: hết làm biếng 3 tháng.
  - Trừ 3 ngày lương: 50% hết làm biếng, 50% nghỉ.
  - Cho qua: không gì.
- **nl-phat-re** · Anh Phát cho người xem thuê rẻ hơn giá chủ muốn (vì giá hợp lý thấp). Chỉ là chuyện kể, có nút "Dặn anh Phát": từ nay anh tự cho thuê ở giá hợp lý +5%.
- **nl-thuong-tet** · Tháng 1 (Tết): thưởng mỗi người nửa tháng lương (người làm +, uy tín +2) / thưởng 500k / không thưởng (20% mỗi người nghỉ sau Tết).
- **Lúc làm Bước 5 đổi:** làm mô-đun riêng `Staff` (data/staff.js, js/systems/staff.js, js/gfx/staff-scene.js), không gộp vào người làm Nhà mình (data/helpers.js) vì hai bên lưu khác chỗ, tác dụng khác hẳn. Anh Phát: người xem chịu không tới giá hợp lý mà vẫn từ 90% thì anh chốt giá người đó chịu, dưới nữa thì thôi; mỗi người xem anh tiếp một lần; không tiếp người đặc biệt (để chủ trọ tự gặp). Chú Bốn: mỗi 1,5 giờ trong game sửa một món hư vặt (làm biếng 3 giờ), không sửa trần dột. Anh Khánh làm biếng: chặn được 70% lần, 1–4 giờ sáng thấy ngủ gật trên cảnh. Thưởng Tết nửa tháng lương: người làm biếng thành bình thường. Chưa làm phần Chương 4 của anh Phát.

## Nội thất theo bộ

- Mở Chương 3. Trong bảng phòng: mục **"Bộ nội thất"**, mỗi phòng (hay căn hộ) **một bộ**.
- Đổi bộ thì bộ cũ bán ve chai 10%.
- **Giữ nguyên** dòng Nâng cấp "Nội thất" cũ (Sơn mới, Giường nệm + tủ, Trang trí xinh). Bộ nội thất là lớp thêm, không thay thế.
- Căn hộ: giá bộ ×1,5.

| Bộ | Giá | Hút | Hình |
| --- | --- | --- | --- |
| Tối giản | 2tr | Dân văn phòng, người nước ngoài | Giường gỗ sáng, kệ trắng, chậu cây nhỏ |
| Vintage gỗ | 3tr | Nghệ sĩ, cặp đôi, hưu trí | Gỗ nâu, radio cũ, đèn vàng, tranh khung gỗ |
| Dễ thương pastel | 2,5tr | Sinh viên, cặp đôi | Hồng mint, gấu bông, đèn dây |
| Gaming | 4tr | Streamer | Ghế gaming, 2 màn hình, đèn LED tím xanh (ban đêm sáng ra cửa sổ) |
| Gia đình | 3,5tr | Gia đình có con nhỏ | Giường lớn + cũi em bé, thảm chơi, bàn ăn nhỏ |

**Hiệu ứng:**
- Người xem thuộc nhóm được hút: **chịu giá +10%**. Thẻ người xem ghi "Mê bộ Vintage của phòng này!".
- Người ở thuộc nhóm được hút: **+1 hài lòng/tháng**.
- Gaming + wifi mesh cả dãy: streamer thêm +1.
- Gaming: hưu trí ở phòng sát vách −1/tháng ("Đèn chớp chớp như vũ trường").

## Tìm khách (quảng cáo)

- Mở Chương 3. Trong bảng **Nhóm review** thêm phần **"Tìm khách"**.
- Khi có phòng trống, nút Xem phòng hiện chấm nhắc nhẹ "Có thể tìm khách".

| Cách | Giá | Tác dụng | Rủi ro |
| --- | --- | --- | --- |
| **Treo bảng "CÒN PHÒNG"** ở cổng | 300k lần đầu | Người xem rải rác giữa tháng ×1,5. Tự gỡ khi kín phòng, treo lại miễn phí. | Không |
| **Đăng nhóm review** | 500k, mỗi tuần một lần | 3 ngày tới mỗi phòng trống +1 người xem; từ 4 sao thêm +1 | Dưới 3 sao: 30% có người vào bình luận chê (một review 2 sao) |
| **Giảm giá tháng đầu** (bật từng phòng) | Mất 30% tiền tháng đầu | Người xem phòng đó ×2, chốt dễ hơn (giá tối đa người xem chịu +5%) | Người vào ở tháng 2 trả đủ: 10% than "tưởng rẻ" (−3) |

- Sau metro chạy: bảng tự thêm dòng "Gần ga metro 5 phút", người xem rải rác ×1,2, không tốn tiền.
- Trọ Xanh cũng treo băng rôn to (vẽ trên cảnh): "TRỌ XANH – PHÒNG MỚI – GẦN GA".
- **Lúc làm Bước 6 đổi / thêm:** bộ nội thất là mô-đun `Furnish` (data/furnish.js, js/systems/furnish.js, hình js/gfx/furnish-art.js), tìm khách là mô-đun `Ads` (js/systems/ads.js, số liệu chung file data/furnish.js). Bộ kê bên phải giường, thay đồ theo kiểu người thuê; phòng trống có bộ thì có giường trải sẵn; căn hộ kê ở nửa phòng ngủ. Người xem hợp gu: +10% nhân sau mức ngân sách (mê thì chịu vượt ngân sách chút). Hưu trí chỉ than đèn chớp khi phòng Gaming sát vách có người ở. Bộ nằm trên phòng: phòng thành ki-ốt hoặc là phòng phải khi gộp căn hộ thì mất bộ. Đăng nhóm review hiện thành bài của chủ trọ trong nhóm (không sao, không tính danh tiếng); mỗi phòng tối đa 3 người đang hẹn, phòng trống nào cũng đủ 3 thì nút đăng ghi "Đủ người hẹn" (khỏi mất tiền oan). Giảm giá tháng đầu: bật cho phòng trống, người thuê kế tiếp dùng xong thì tự tắt. Bấm Xem phòng khi chưa ai tới (có phòng trống) thì mở thẳng phần Tìm khách. Băng rôn Trọ Xanh hiện từ tháng 8 Chương 3 (thay bảng giá nhỏ trước cổng).

## Chú Hai và Trọ Xanh

Chế độ (`chua` / `canh` / `hoa`) giữ từ Chương 2.

### Chú Hai mở ki-ốt (tháng 4)

- **tx-kiot** · Chỉ khi mình có ki-ốt đang có tiệm và chưa bắt tay chú Hai. Chú Hai mở tiệm **cùng loại** ở tầng trệt Trọ Xanh.
  - Tiệm của mình: thêm `rival −0,4` vào chuyện buôn bán (đã có).
  - Chủ tiệm của mình than: "Ổng mở y chang tiệm tui, chủ nhà tính sao?"
  - Lựa chọn:
    - **Qua nói chuyện với chú Hai:** quan hệ ≥ 2 thì chú đổi loại tiệm, hết giành khách. Thấp hơn thì chú cười trừ, quan hệ −1.
    - **Giảm 10% tiền mặt bằng giữ chân tiệm:** tiệm mình +1 buôn bán.
    - **Kệ:** 2 tháng sau 30% tiệm mình xin dọn.
- **Đã bắt tay:** chú Hai mở loại **khác** và giới thiệu khách qua tiệm mình (`biz +0,3`).

### Chế độ cạnh tranh trong Chương 3

- **`canh`:** tháng 8 chú treo băng rôn "GẦN GA METRO". Thêm **tx-review-war**: nhóm review có bài chê dãy mình. Lựa chọn:
  - Tố lên nhóm (cần từ 4 sao thì thắng, danh tiếng +0,1; thua thì −0,1).
  - Đăng bài đáp lễ chê Trọ Xanh (Trọ Xanh −0,2, quan hệ −3, uy tín khu phố −3).
  - Im lặng.
- **`hoa`:** hai bên giới thiệu khách cho nhau như cũ. Thêm 1 tình huống vui: **tx-ca-phe**, chú Hai rủ cà phê kể chuyện hồi trẻ (quan hệ +1, mở thoại về con cái chú ở quê, gài chuyện sang lại).

### Chú Hai muốn sang lại Trọ Xanh (tháng 10)

**tx-sang-lai** · "Con cái chú ở quê kêu về hoài. Chú già rồi, tính sang lại Trọ Xanh. Con có muốn hông?"

- Giá: **180tr**; đã bắt tay thì **160tr** ("Giá người nhà").
- Ở Chương 3 **chưa mua**, chỉ trả lời:
  - **Con tính mua, chú chờ con tới đầu năm:** ghi `flags.troXanh = 'giu'`. Chương 4 có lựa chọn "Sang lại Trọ Xanh" bên cạnh ba khu khác, gần nhà, quen hẻm.
  - **Thôi chú bán người khác đi:** Chương 4 Trọ Xanh có chủ mới (đối thủ mới hoặc bạn mới, để Chương 4).
- Chế độ `canh` mà quan hệ ≤ −6: chú không hỏi mình, bán thẳng cho người khác (cô Tư kể lại).
- **Lúc làm Bước 7 đổi / thêm:** chú Hai mở tiệm dưới Trọ Xanh ở tháng 4 **dù mình có ki-ốt hay không** (vẽ trên cảnh, phòng trái tầng trệt Trọ Xanh thành tiệm có bảng tên, mái hiên, quầy; tối đóng cửa cuốn); chỉ khi trùng nghề tiệm ki-ốt mình (chưa bắt tay) mới có `tx-kiot`. "Qua nói chuyện" cần quan hệ từ 2 (thêm +1 nếu được). "Giảm 10% giữ chân": tiệm mình +1 điểm buôn bán trong 3 tháng. "Kệ": 2 tháng sau nếu còn trùng nghề thì 30% tiệm xin dọn hết tháng đó (trả cọc như hết hạn). Sau này tiệm ki-ốt mình đổi người mà trùng nghề chú Hai thì vẫn −0,4, không hỏi lại. `tx-review-war`: bài chê hiện trên nhóm review lúc tình huống mở ra nhưng không tự trừ danh tiếng (lựa chọn quyết định); tố lên nhóm thắng thì Trọ Xanh −0,2. `tx-ca-phe` thêm lựa chọn "Bao chú ly cà phê muối" (50k). `tx-sang-lai`: lựa chọn tự chọn khi treo máy là "chú chờ con tới đầu năm" (giữ đường cho Chương 4). Chế độ `chua` (chưa bắt tay cũng chưa tuyên chiến) thì không có `tx-review-war` hay `tx-ca-phe`. Bảng Khu phố ghi tiệm chú Hai và chuyện sang lại.

## Người thuê trong Chương 3

- **Không thêm kiểu người mới.** 11 kiểu đã đủ, thành tựu "Đủ mặt anh tài" vẫn đúng.
- **Tỉ lệ người xem theo metro:**
  - Thi công: công nhân ×1,5, gia đình có con nhỏ ×0,6 ("Bụi vậy con nhỏ sao chịu").
  - Metro chạy: dân văn phòng, người nước ngoài ×1,5.
- **2 nét riêng mới** (mở Chương 3):
  - *Đi ca đêm*: về 6 giờ sáng, ngủ ban ngày; phòng sát vách −1/tháng; không than thi công ban ngày. Công nhân metro có sẵn.
  - *Dị ứng bụi*: mùa thi công thêm −2/tháng; có máy lọc không khí thì không sao.
- **Người đặc biệt** (đã có) nối thêm chuyện Chương 3:
  - Ông Năm làm thợ sửa quen (xem Người làm).
  - Cô Hạnh dạy kèm con nhà căn hộ: hộ căn hộ +2/tháng, cô Hạnh +2.
  - Min-jun mê sân thượng: có ghế sân thượng thì +2/tháng, mở thoại Min-jun dạy cả dãy nấu tokbokki.

## Danh sách tình huống

| id | Khi nào | Mục |
| --- | --- | --- |
| `ev-metro-thi-cong` | T0 ngày 4 (đã có, thêm lựa chọn) | Metro |
| `mt-cup-dien`, `mt-nut-tuong`, `mt-cong-nhan`, `mt-bui-phoi`, `mt-cam-duong`, `mt-quy-hem`, `mt-chu-hai-ha-gia`, `mt-dem-on` | Ngẫu nhiên T1–5 | Metro |
| `mt-xong` | T6 ngày 3 | Metro |
| `mt-moi-gioi` | T9 | Metro |
| `ev-metro-chay` | T11 ngày 5 (đã có) | Metro |
| `mt-tang-gia` | T11 ngày 8 | Metro |
| `t3-nhau` | Ngẫu nhiên, có mái che sân thượng | Tầng 3 |
| `ch-sinh-nhat`, `ch-giay-to`, `ch-chuyen`, `ch-tach` | Theo điều kiện | Căn hộ |
| `nl-tang-luong`, `nl-ngu-gat`, `nl-phat-re`, `nl-thuong-tet` | Theo điều kiện | Người làm |
| `tx-kiot` | T4 | Chú Hai |
| `tx-review-war` | `canh`, T7–9 | Chú Hai |
| `tx-ca-phe` | `hoa`, T5–8 | Chú Hai |
| `tx-sang-lai` | T10 ngày 12 | Chú Hai |

Tổng cộng **26 tình huống mới**, 2 tình huống cũ sửa thêm.

**Luật chung cho tình huống mới:**
- Có lựa chọn `lazy` (tự chọn sau 20 giây khi treo máy).
- Có anh Phát quản lý thì tình huống nhỏ chọn phương án tốt thay vì lười.
- Thoại mỗi tình huống có 1–2 câu hot trend, để riêng ở `data/lines-trend.js` khi là câu nói của người thuê.

## Nối với các phần đã có

| Phần | Chương 3 thêm |
| --- | --- |
| **Nhà mình** | Thu nhập tăng giúp đi nhanh hơn tới biệt thự (người dùng chốt: Chương 3–4 tăng thu nhập thay vì hạ giá xây). Không đổi luật nhà mình. |
| **Tiệm tạp hoá** | Công nhân metro mua trưa (thi công), metro chạy khách vãng lai ×1,2. |
| **Ki-ốt** | Đã có thi công ế, metro ×1,5. Thêm chú Hai mở ki-ốt. |
| **Cho thuê chỗ** | Biển quảng cáo gần ga ×1,5 sau metro. |
| **Việc Cô Ba giao** | Nhóm nhiệm vụ Chương 3 (như Chương 2): "Qua 3 tháng thi công không ai dọn đi", "Xây tầng 3", "Gộp căn hộ đầu tiên", "Thuê người làm đầu tiên", "Đổi bộ nội thất cho 3 phòng", "Treo bảng còn phòng"; việc giao thêm (pool) có thêm việc Chương 3. |
| **Thành tựu** | Nhóm Dãy trọ thêm khoảng 8 cái: *Qua mùa bụi*, *Ba tầng lầu*, *Căn hộ đầu tiên*, *Đủ đội* (4 người làm), *Đủ 5 bộ nội thất*, *Gần ga 5 phút* (metro chạy), *Giữ nghĩa* (giữ giá người cũ), *Chương 3 trọn vẹn*. |
| **Chỉ dẫn + Sổ tay** | Chỉ dẫn: `metro`, `tang3`, `can-ho`, `nguoi-lam-day`, `bo-noi-that`, `tim-khach`. Sổ tay mục mới: Metro, Tầng 3, Căn hộ, Người làm dãy trọ, Nội thất theo bộ, Tìm khách. |
| **Quản lý** | Tài sản: tầng 3, căn hộ (giá gộp), bộ nội thất (50% giá). Thu chi: nhóm `nguoiLam` (lương người làm dãy) và `quangCao`. |

## Tiền và cân bằng

**Đang có** (bot Bước 8D, không nâng cấp phòng): sau khi có tầng 2, Chương 2 mỗi tháng dư khoảng 25tr.

**Mục tiêu Chương 3:**

| Lúc | Dư mỗi tháng (người chơi bình thường) |
| --- | --- |
| Thi công metro (T0–5) | 18–22tr (ít khách, sửa đồ, máy lọc) |
| Tầng 3 xong, trả nợ 6tr | 25–28tr |
| Có 1–2 căn hộ, 2–3 người làm | 26–30tr (lương ăn bớt) |
| Metro chạy (cuối chương) | **32–40tr** |

**Chi lớn trong chương:**
- Tầng 3: 120tr (vay được).
- Căn hộ: 25tr × tối đa 2.
- Bộ nội thất: khoảng 3tr × 12 phòng = 36tr.
- Người làm: tới 10,5tr/tháng.
- Tình huống metro: khoảng 5–10tr.

**Bot kiểm tra ở bước cuối** (thêm kiểu `ch3` vào tools/bot/run.js):
- Không âm tiền trong mùa thi công nếu chơi bình thường.
- Bot lười (không làm gì) vẫn sống được, chỉ trượt mục tiêu.
- Cuối chương người đầu tư hết dư 32–40tr/tháng.
- Mục tiêu `quaMetro` đạt được nếu có máy lọc / giảm giá; không làm gì thì dễ trượt.

## Giao diện

- **Thanh mục tiêu chương:** 4 mục, `quaMetro` có đếm "1/2 người".
- **Bảng Nâng cấp:**
  - phần Xây dựng có Tầng 3;
  - dòng nâng cấp mới Sân thượng;
  - phần mới **Người làm** (4 thẻ người, giống thẻ bé Ngân).
- **Bảng phòng:**
  - mục **Bộ nội thất** (5 ô có ảnh nhỏ, giá);
  - nút **Gộp với P…** / **Tách căn hộ**.
- **Thẻ người xem:** dòng "Mê bộ … của phòng này!" và "Đang giảm giá tháng đầu".
- **Nhóm review:** phần **Tìm khách**.
- **Khu phố → Chuyện lớn trong hẻm:** thanh "Metro thi công: tháng 3/6", sau đó "Metro đã chạy".
- **Khung nhìn:** nhà 3 tầng cao thêm khoảng 63 điểm. `Render.resize` đã tự tính theo `House.roofTop`, cần thử lại trên điện thoại dọc 390×844 và ngang.

## Kỹ thuật

| Phần | File | Ghi chú |
| --- | --- | --- |
| Chương | `data/chapters.js` (n 3: goals, reward 15tr, intro / outro, unlocks, bỏ `soon`) · `js/systems/chapters.js` | Ván đã có `done[2]` mà đang đứng ở Chương 2 (vì Chương 3 từng là `soon`): `monthStart` thấy chương sau đã có thì `begin(3)`. Mục tiêu mới: `tang3`, `quaMetro` (đếm qua `tenant:out` có `reason` khongHaiLong / troXanh trong khoảng tháng thi công, lưu `state.chapter.metroLost`), `troXanh`, `rep4`. |
| Metro | `data/events.js`, `data/situations.js` ('mt-…'), `js/systems/events.js` | `BigEvents.metroWork` (đang thi công) cho viewing / shop / rival / happiness hỏi. Tình huống ngẫu nhiên lấy từ một danh sách `metroSits`, mỗi tháng tối đa 2. |
| Tuyến metro trên cảnh | `js/gfx/metro-scene.js` (mới, lớp vẽ nền place 'day', sau trời trước nhà), `BigEvents.metroStage()` trả 0 không có · 1 trụ · 2 thêm trụ · 3 dầm · 4 xong · 5 chạy thử · 6 chạy thật (tính từ tháng trong chương, ván đã qua Chương 3 luôn là 6) | Lịch tàu tính từ giờ trong game, không lưu gì thêm. Không có `tap`. Âm `metro` trong sound.js. Bong bóng ngước nhìn: người đang ở ban công / sân thượng, tối đa 1 người mỗi chuyến. |
| Tầng 3 | `data/house.js` (floors[2], rooms P9–P12, stairs 1→2, build `tang3`, `hood: 50`), `js/systems/construction.js`, `js/gfx/scene.js` (mái + sân thượng lên tầng trên cùng) | Hàm vẽ mái đang tính theo tầng trên cùng đã xây; kiểm tra người đi cầu thang 2 đoạn (`people.js` walk). |
| Căn hộ | `js/systems/apartments.js` (mới), `state.apts = { P6: { with: 'P7', stage: 'build' \| 'done' \| 'split', untilM } }` | Theo cách ki-ốt rời P1: phòng phải rời `state.rooms`. `House.layout(id)` trả khung gộp (w cộng hai phòng). Viewing: căn hộ chỉ sinh người xem kiểu cho phép. |
| Người làm dãy | `data/helpers.js` thêm nhóm `day` (place 'day'), `js/systems/helpers.js` dùng chung, `js/ui/helper-panel.js` | Lương nhóm sổ `nguoiLam`. Anh Phát móc vào `Viewing.update` (người xem đợi lâu) và `Situations` (chọn lựa chọn tốt). |
| Bộ nội thất | `data/upgrades.js` thêm `sets`, `state.rooms[i].set`, vẽ trong `js/gfx/scene.js` | `Viewing.maxPrice` nhân 1,1 khi kiểu người khớp bộ. |
| Tìm khách | `js/systems/ads.js` (mới), `state.ads = { sign, postUntil, firstCut: { P3: true } }`, `js/ui/reviews-ui.js` | `Viewing.trickle` nhân hệ số; `batch` cộng người khi đang có bài đăng. |
| Lưu game | `js/core/save.js` | Bản lưu v25, hàm nâng: thêm `apts`, `ads`, `set`, `chapter.metroLost`. |
| Thử nhanh | `js/dev/debug.js` | `?chuong=3`, `?metro=thicong` / `chay`, `?metro=tru` / `dam` / `xong` / `chaythu` (giai đoạn tuyến trên cảnh), `?tang3`, `?tang3=xay`, `?canho`, `?canho=P6`, `?nguoilamday`, `?bonoithat`, `?timkhach`, `?chuhai=kiot` / `sanglai` |

## Các bước làm

Mỗi bước xong là chơi thử được, rồi chờ người dùng bảo làm bước tiếp.

0. ✅ **Kịch bản** (file này).
1. ✅ **Mở Chương 3 + metro thi công.** Dữ liệu chương, vào chương cho cả ván đã qua Chương 2, mục tiêu, 8 tình huống thi công + `mt-xong`, cảnh công trường (rào, cần cẩu, bụi, công nhân), tuyến metro trên cảnh giai đoạn trụ → dầm → xong, ảnh hưởng người xem / tiệm / Trọ Xanh, 2 nét riêng mới, công nhân thuê ngắn hạn.
2. ✅ **Metro chạy.** Tàu chạy thử rồi chạy thật trên cảnh (lịch tàu, đèn tối, tiếng tàu, người thuê ngước nhìn), `mt-tang-gia`, `mt-moi-gioi`, người đi metro, tiệm / chỗ trống ăn theo, tổng kết chương.
3. ✅ **Tầng 3 + sân thượng.** Xây, vay 120tr, tính chất tầng 3, dời dây phơi + bồn nước lên trên, nâng cấp Sân thượng, `t3-nhau`.
4. ✅ **Căn hộ mini.** Gộp / tách, người xem riêng, giá, 4 tình huống căn hộ, hình.
5. ✅ **Người làm cho dãy trọ.** 4 người, tính cách, 4 tình huống, vẽ đi làm trong cảnh.
6. ✅ **Nội thất theo bộ + Tìm khách.** 5 bộ có hình, 3 cách tìm khách, băng rôn Trọ Xanh.
7. ✅ **Chú Hai.** `tx-kiot`, `tx-review-war`, `tx-ca-phe`, `tx-sang-lai`.
8. **Hoàn thiện Chương 3.** Thành tựu, việc Cô Ba giao, chỉ dẫn, Sổ tay, Tài sản / Thu chi, bot cân tiền, phát hành.
   Chia 4 phần như Nhà mình: **8A** Tài sản / Thu chi + việc Cô Ba giao · **8B** chỉ dẫn + Sổ tay · **8C** thành tựu · **8D** bot cân tiền + phát hành.
   - ✅ **8A:** 7 nhóm nhiệm vụ Chương 3 (data/tasks.js groups[3]: Qua mùa bụi · Có người phụ một tay · Lên tầng 3 · Lấp tầng mới · Căn hộ mini · Đủ đội · Dãy trọ gần ga), việc trong tháng + việc giao thêm Chương 3 (đăng nhóm, kê bộ nội thất, thuê người làm, chuyện metro); Tổng kết tháng tách dòng Người làm dãy trọ, Tìm khách, Nhà mình (trước gộp vào Thu chi khác); tab Tài sản thêm ô Căn hộ mini, Người làm dãy trọ, Bộ nội thất, Tìm khách, từng phòng ghi căn hộ + bộ nội thất.
   - ✅ **8B:** chỉ dẫn `chuong-3`, `metro`, `metro-chay`, `tang3`, `can-ho`, `nguoi-lam-day`, `bo-noi-that` (lần đầu bấm phòng), `tim-khach` (data/tips.js + WHEN trong js/ui/tips.js); Sổ tay 6 mục mới khoá theo tính năng (Metro, Tầng 3 & sân thượng, Căn hộ mini, Người làm dãy trọ, Bộ nội thất, Tìm khách), mục khoá ghi đúng chương mở; thêm dòng Chương 3 vào Mục tiêu, Việc Cô Ba giao, Kiếm thêm, Trọ Xanh; mở Sổ tay từ chỉ dẫn thì danh sách cuộn tới đúng mục.
   - ✅ **8C:** nhóm Dãy trọ thêm mục **Metro về hẻm** 10 thành tựu (data/achieve.js sec 'ga', luật ở js/systems/achieve.js DAY): Qua mùa bụi (metro thi công xong mà `chapter.metroLost` = 0), Ba tầng lầu, Cả dãy sáng đèn (3 tầng kín phòng), Chill trên sân thượng (sân thượng cấp 3), Căn hộ đầu tiên (có người ở căn hộ), Đủ đội (4 người làm), Phòng nào gu nấy (cùng lúc 5 bộ khác nhau), Gần ga 5 phút, Giữ nghĩa (flag giuNghia), Chương 3 trọn vẹn. Tổng 81.
   - ✅ **8D (bot cân tiền, 17/12/2026):** tools/bot/run.js kiểu `ch3luoi` / `ch3` / `ch3dautu` (chơi từ Chương 1, Chương 1–2 không nâng cấp phòng, để dành xây tầng 2; in từng tháng Chương 3: tiền, nợ, dư, người thuê, số người bỏ đi mùa metro, sao, mục tiêu). Chạy 38–40 tháng, seed 11 và 23. Kết quả: vào Chương 3 có ~180–240tr, 8 người thuê, tiệm cấp 5. Mùa thi công dư 17–27tr (lười) / −20…+30tr (đầu tư, tháng mua sắm); tầng 3 xong dư 20–30tr; metro chạy dư 24–41tr (`ch3`), 21–50tr (`ch3dautu`, trừ 10,5tr lương). Không ván nào âm tiền. Bot lười sống khoẻ nhưng trượt tầng 3, 4 sao, có ván trượt quaMetro (4 người bỏ đi); bot chọn kiểu lười trong tình huống nên quaMetro sát nút (2 người). Đạt hết mục tiêu 2/4 ván bot chăm. Không đổi số nào. **Chạy lại sau khi cân tiệm 0.4.8** (bot vay chị Hằng xây tầng 2 đầu Chương 2): vào Chương 3 có ~120–170tr, 7–8 người thuê, nợ 40tr; tiệm ~8,5tr/tháng, tiền phòng 11–13tr (lười) / 16–18tr (chăm); dư trung bình cả chương lười 15–16tr, thường 12–14tr, đầu tư 2–4tr (đang mua sắm, lương 4 người ~9tr), cuối chương 10–28tr/tháng; không ván nào âm tiền; bot chăm 3/4 ván đạt hết mục tiêu (ván còn lại chỉ trượt 4 sao). Không còn tới mốc 32–40tr/tháng lúc metro chạy, mà người dùng dặn đừng làm khó nên chưa đổi. Lưu ý chung (có từ trước, chờ góp ý người chơi): Chương 2 dư nhiều nên tiền để dành rất lớn (bot lười cuối Chương 3 ~540tr).

## Cần người dùng chốt

Mặc định là cách ghi trong file này. Người dùng muốn khác thì sửa ở đây trước khi làm bước đó.

1. **Ván đã qua Chương 2** vào Chương 3 ngay đầu tháng kế sau khi cập nhật (không hỏi).
2. **4 mục tiêu chương:** tầng 3, qua mùa metro (≤ 2 người bỏ đi), không thua Trọ Xanh, từ 4 sao. Thưởng 15tr.
3. **Bán dãy trọ** chưa có ở Chương 3, để kết thúc lớn (Chương 4 / Bước 9).
4. **Căn hộ tối đa 2**, gộp 25tr, tách 10tr.
5. **Tên người làm:** anh Phát, chú Bốn, chị Út, anh Khánh.
6. **Tìm khách** đặt trong bảng Nhóm review.
7. **Tầng 3 cần uy tín khu phố từ 50** (tầng 2 là 40).

## Ngoài phạm vi

- Dãy trọ thứ hai, bản đồ, mua Trọ Xanh thật sự (Chương 4).
- Kết thúc lớn, Bán dãy trọ, độ khó, lễ trong năm (Bước 9).
- Mở rộng đường (`ev-mo-duong`, đã có sẵn cho Chương 4).
