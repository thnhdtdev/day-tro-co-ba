# Dãy Trọ Cô Ba — Kịch bản Nhà mình

Cập nhật: 10/12/2026 · Nối tiếp [KICH-BAN-V2.md](KICH-BAN-V2.md) · Ý tưởng của người dùng: kinh doanh trọ có tiền thì nâng cấp nhà của chủ trọ (nhà, xe, sân vườn, thú cưng…) lên tới siêu VIP, mở ra một khung nhìn mới.

Mọi giá trong file này là **giá trong game** (đã nắn theo tiền phòng ~1,5–2tr), không phải giá thật. Con số chỉnh bằng bot ở bước cuối; tên món và cấp là phần đã chốt kỹ để khỏi sửa nhiều lần.

## Mục lục

1. [Tổng quan](#tổng-quan)
2. [Luật chung](#luật-chung)
3. [Nhà: 6 cấp](#nhà-6-cấp)
4. [Đồ trong nhà: từng món, từng cấp](#đồ-trong-nhà-từng-món-từng-cấp)
5. [Mặt tiền và an ninh](#mặt-tiền-và-an-ninh)
6. [Sân vườn](#sân-vườn)
7. [Thú cưng](#thú-cưng)
8. [Xe](#xe)
9. [Người làm](#người-làm)
10. [Điểm Sang và hạng nhà](#điểm-sang-và-hạng-nhà)
11. [Tình huống ở nhà mình](#tình-huống-ở-nhà-mình)
12. [Nối với các phần đã có](#nối-với-các-phần-đã-có)
13. [Giao diện](#giao-diện)
14. [Kỹ thuật](#kỹ-thuật)
15. [Các bước làm](#các-bước-làm)
16. [Ngoài phạm vi](#ngoài-phạm-vi)

## Tổng quan

Hiện tiền dư không có chỗ tiêu: cuối Chương 1 bot dư khoảng 52 triệu, Chương 2 còn dư nhiều hơn. **Nhà mình** cho người chơi một mục tiêu lâu dài, nhìn thấy được: từ căn nhà cũ dột nát Cô Ba để lại đi lên biệt thự siêu VIP.

- **Khung nhìn mới "Nhà mình":** cảnh riêng ở **khu khác**, không dính gì tới cảnh dãy trọ. Bấm nút ở thanh dưới để qua lại. Game vẫn chạy khi đang ở nhà mình.
- **Năm phần nâng cấp:**
  1. **Nhà:** 6 cấp, từ nhà cũ của Cô Ba tới biệt thự siêu VIP.
  2. **Đồ trong nhà:** từng món, mỗi món 3–4 cấp.
  3. **Sân vườn:** cây, rau, hoa, hồ cá, chuồng gà, hồ bơi.
  4. **Thú cưng:** mèo, chó, chim, cá, gà.
  5. **Xe:** xe máy, xe chở hàng, ô tô, phụ kiện, biển số đẹp.
- **Điểm Sang:** cộng từ mọi thứ ở trên, chia 6 hạng từ *Tạm bợ* tới *Siêu VIP*. Lên hạng thì có thoại, chuyện mới và ảnh hưởng nhẹ tới lối chơi.
- **Giữ tinh thần game:**
  - Ít bấm mà có quyết định. Người dùng đã thấy giữ xe và giặt đồ bấm nhiều quá nên chán.
  - Thoại miền Nam có hot trend.
  - Mua đồ xịn có giá phải trả, ví dụ người thuê nghĩ "chủ giàu mà còn tăng giá".

**Câu chuyện:**
- Nhà mình ở **xóm Hoa Sứ**: một hẻm nhỏ ở khu khác, cách dãy trọ 10 phút chạy xe. Tên là tên bịa.
- **Ở nhà cũ của Cô Ba** (người dùng chốt 10/12/2026):
  - Cô Ba lên Đà Lạt, giao dãy trọ cho cháu, và cho ở luôn **căn nhà cấp 4 cũ của cô** ở xóm Hoa Sứ. Ở không tốn tiền.
  - Nhà xuống cấp: mái dột, tường mốc, sân đầy cỏ dại. Đồ cũ của cô để lại: TV đít bự, quạt kêu cót két, bàn thờ, bộ salon gỗ mọt.
  - Vì sao không ở luôn một phòng trong dãy trọ: phòng nào cũng phải cho thuê để trả nợ, mà nhà cô thì bỏ không. Cô Ba nói câu này trong đoạn đầu, khỏi ai thắc mắc.
- **Chương 1:** nhà vẫn là của Cô Ba. Cô cho sắm sửa thoải mái ("Con muốn sắm gì thì sắm, nhà để không cũng uổng"), nhưng **chưa được sửa hay đập xây**.
- **Trả xong nợ Chương 1** (vào Chương 2): **Cô Ba sang tên căn nhà cho cháu** (tình huống **nha-sang-ten**). Từ đây mới là "nhà của mình": sửa lại, đập xây nhà phố, rồi gộp luôn lô bên cạnh thành biệt thự.
- **Nhà mình là cảnh riêng, không liên quan tới cảnh dãy trọ** (người dùng chốt 10/12/2026):
  - Không có gì của nhà mình hiện ở hẻm 47: không xe đậu trước tiệm, không thú cưng đi qua dãy trọ.
  - Không có gì của dãy trọ hiện ở xóm Hoa Sứ, trừ khi có người được mời qua chơi (tiệc, Cô Ba về).
  - Xóm Hoa Sứ có hàng xóm riêng và chỉ số riêng **Thân xóm** (0–100, bắt đầu 20), tách hẳn với uy tín khu phố hẻm 47.
- **Hàng xóm xóm Hoa Sứ:**
  - **Bà Chín:** hàng xóm sát vách, bạn thân của Cô Ba từ hồi trẻ, bán xôi sáng. Hay mách chuyện, thương chủ trọ như con, hay báo tin cho Cô Ba.
  - **Anh Lộc:** chạy xe công nghệ, có con chó ta hay đẻ.
  - **Ông Tám:** về hưu, mê chim chào mào, mê uống trà.
- **Thân xóm làm được gì:**
  - Từ 40: hàng xóm trông nhà giùm, bắt trộm thêm +20%.
  - Từ 60: bà Chín biếu xôi sáng, chỉ là thoại; bà cho con rùa.
  - Từ 80: Tết cả xóm qua chúc, có thoại riêng.
  - Thân xóm không tự tụt, chỉ giảm khi ồn ào hay la con nít.

## Luật chung

1. **Mua thẳng cấp nào cũng được**, miễn đủ tiền và đủ cấp nhà, không phải mua lần lượt từng cấp. Lên cấp thì đồ cũ tự **bán ve chai** lấy lại 10% giá. Nếu có người thuê là sinh viên, công nhân hay gia đình có con nhỏ, Cô Ba gợi ý **cho đồ cũ**: người nhận +8 hài lòng, không lấy tiền. Chỉ một hộp hỏi, có ô "Không hỏi lại".
2. **Đồ không hư.** Nhà mình là phần thưởng, không thêm việc sửa như phòng trọ. Chỉ một vài tình huống (ngập, trộm) làm mất tiền, không làm mất món.
3. **Tiền hằng tháng:** món nào tốn điện, nước, thức ăn hay lương thì ghi rõ tiền mỗi tháng trước khi mua. Tiền này trừ ở bảng cuối tháng, nhóm sổ mới **'nha'**. Bảng mua luôn hiện "Mỗi tháng nhà mình tốn: …".
4. **Giao hàng:**
   - Đồ nhỏ và vừa: anh shipper giao trong ngày, vẽ người mang thùng vào nhà.
   - Đồ lớn (cấp nhà, hồ bơi, thang máy): thi công theo tháng, có giàn giáo, như xây tầng 2.
5. **Mở theo cấp nhà và chương:** mỗi món ghi "từ nhà …". Chương chỉ chặn cấp nhà và xe, không chặn từng món.
6. **Không làm thua game:**
   - Đồ trong nhà và xe **không bị ngân hàng siết**.
   - Khi âm tiền, bảng cuối tháng có thêm nút **"Bán bớt đồ"**: bán món đắt nhất được 50% giá. Chỉ cứu khi ít tiền, không ép.
7. **Thú cưng không chết trong game.** Thú cưng có thể ốm hay đi lạc, rồi luôn về.
8. **Không dùng tên hãng thật** (xe, điện thoại, TV…). Gọi theo loại, có biệt danh vui, ví dụ "xe ga quốc dân", "xe Đức".

## Nhà: 6 cấp

| Cấp | Tên | Ở đâu | Giá | Thi công | Mở từ | Sang gốc | Thú cưng tối đa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | **Nhà cũ của Cô Ba** | Nhà cấp 4 xuống cấp, xóm Hoa Sứ, sân trước nhỏ | có sẵn, ở không tốn tiền | — | Chương 1 | 0 | 2 |
| 1 | **Nhà cấp 4 sửa lại** | Cùng căn nhà, đã sang tên: chống dột, lát gạch, sơn lại, làm thêm gác lửng | 40tr | 1 tháng (vẫn ở trong nhà) | Chương 2 (sau khi sang tên) | 50 | 3 |
| 2 | **Nhà phố 2 tầng** | Đập nhà cấp 4 xây lại | 280tr | 3 tháng | Chương 2, tháng 6 | 150 | 3 |
| 3 | **Nhà phố 3 tầng + sân thượng** | Xây thêm tầng trên nhà phố | 180tr | 2 tháng | Chương 3 * | 250 | 4 |
| 4 | **Biệt thự sân vườn** | Mua lô bên cạnh (400tr) rồi xây gộp hai lô (600tr) | 1 tỷ | 4 tháng (mua lô bên cạnh thì sang tên 3 ngày) | Chương 4 * | 400 | 6 |
| 5 | **Biệt thự siêu VIP** | Hoàn thiện cao cấp: hầm xe, thang máy, hồ bơi vô cực trên sân thượng | 800tr | 3 tháng | Chương 4 * | 600 | 8 |

\* Chương 3–4 đang tạm ngưng: trong lúc chưa có thì cấp 3 mở khi **hết Chương 2 (chơi tiếp)**, cấp 4–5 mở khi đủ tiền. Có chương rồi thì đổi về đúng bảng.

**Nhà của mình thì không cần xin giấy phép xây dựng** (người dùng chốt 10/12/2026): bấm Xây là thi công liền, không qua chú Bảy, không cần uy tín khu phố. Khác với xây tầng cho dãy trọ (vẫn xin giấy như cũ).

**Khi đang thi công:**
- Sửa nhà (cấp 1) thì vẫn ở trong nhà.
- Đập xây lại (cấp 2 trở lên) thì chủ trọ ở tạm nhà bà Chín. Đồ đạc gửi bà, giữ nguyên cấp, chuyển về nhà mới khi xong.
- Món nào nhà mới có chỗ thì đặt lại đúng chỗ. Nhà mới có thêm phòng thì hiện chỗ trống "cấp 0".

**Tiệc tân gia:**
- Xong mỗi cấp nhà từ 2 tới 5 thì hiện tình huống **nha-tan-gia**. Sửa nhà (cấp 1) thì không, chỉ có thoại.

**Mỗi cấp nhà có những khu nào** (chi tiết món ở mục sau):

| Khu | 0 Nhà Cô Ba | 1 Sửa lại | 2 Phố 2T | 3 Phố 3T | 4 Biệt thự | 5 Siêu VIP |
| --- | --- | --- | --- | --- | --- | --- |
| Phòng ngủ (ng) | ✓ | ✓ | ✓ | ✓ + phòng thay đồ | ✓ | ✓ |
| Bếp (bep) | ✓ (bếp cũ) | ✓ | ✓ | ✓ | ✓ + bếp đảo | ✓ |
| Góc làm việc (lv) | góc bàn | góc trên gác lửng | phòng riêng | ✓ | ✓ | ✓ |
| Phòng khách (pk) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Phòng tắm (wc) | ✓ (cũ) | ✓ | ✓ | ✓ + phòng giặt | ✓ | ✓ |
| Phòng thờ (tho) | bàn thờ ở phòng khách | bàn thờ ở phòng khách | phòng riêng | ✓ | ✓ | ✓ |
| Phòng Cô Ba (pcb) | — | — | ✓ | ✓ | ✓ | ✓ |
| Ban công / sân thượng (st) | — | — | ban công | sân thượng | ✓ | ✓ + hồ bơi vô cực |
| Phòng giải trí (gt) | — | — | — | — | ✓ | ✓ + rạp phim |
| Phòng gym & thư giãn (gym) | — | — | — | — | ✓ | ✓ + xông hơi |
| Nhà thông minh (tm) | — | — | ✓ | ✓ | ✓ | ✓ |
| Mặt tiền (mt) | ✓ (chỉ an ninh) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Sân vườn (v) | sân trước nhỏ | sân trước nhỏ | sân trước | + vườn sân thượng | vườn lớn | ✓ |
| Gara | xe máy trước sân | xe máy trước sân | gara xe máy | gara xe máy | gara 2 ô tô | hầm 4 ô tô |

## Đồ trong nhà: từng món, từng cấp

Cách đọc bảng:
- **Cấp 0** là đồ có sẵn hoặc chỗ trống, không tốn tiền. **Cấp 1–4** là đồ mua.
- **w** là trọng số Sang: 1 món nhỏ, 2 món vừa, 3 món lớn. Điểm Sang của món = w × cấp.
- **Từ** là cấp nhà thấp nhất để đặt được món. Một số cấp cao cần nhà cao hơn, ghi trong ngoặc.
  - **Từ 0:** đồ để rời, sắm được ngay Chương 1 trong nhà cũ của Cô Ba.
  - **Từ 1:** đồ gắn vào nhà (sàn, tủ bếp, phòng tắm, cổng, cửa, sơn): phải chờ Cô Ba sang tên và sửa nhà xong.
- **/th** là tiền mỗi tháng (điện, nước, thức ăn…).

### Phòng ngủ (ng)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ng-giuong Giường | Chiếu trải sàn | Nệm bông ép · 800k | Giường gỗ + nệm lò xo · 4tr | Giường gỗ sồi lớn + nệm cao su · 15tr | Giường thông minh chỉnh điện, có màn che · 45tr (nhà 3) | 3 | 0 |
| ng-mat Làm mát | Quạt bàn cũ kêu cót két | Quạt đứng · 500k · +20k/th | Máy lạnh 1 ngựa · 8tr · +250k/th | Máy lạnh tiết kiệm điện 2 chiều · 15tr · +180k/th | Điều hoà âm trần + lọc không khí · 40tr · +350k/th (nhà 2) | 2 | 0 |
| ng-tu Tủ đồ | Đinh đóng tường treo móc | Tủ vải khung sắt · 300k | Tủ gỗ 3 cánh · 5tr | Tủ âm tường cửa kính lùa · 14tr (nhà 1) | Phòng thay đồ đèn led · 50tr (nhà 3) | 2 | 0 |
| ng-den Đèn | Bóng tròn treo dây | Đèn tuýp · 150k | Đèn trần + đèn ngủ · 1,5tr | Đèn led đổi màu · 5tr | Đèn chùm pha lê nhỏ · 20tr | 1 | 0 |
| ng-tranh Trang trí tường | Lịch tờ năm ngoái | Poster phim · 100k | Tranh canvas · 1tr | Tranh sơn mài · 8tr | Tranh sơn dầu của hoạ sĩ có tiếng · 60tr | 2 | 0 |
| ng-rem Rèm cửa | Báo dán cửa sổ | Rèm vải · 400k | Rèm hai lớp cản nắng · 2,5tr | Rèm cầu vồng · 6tr | Rèm điện, ra lệnh bằng giọng nói · 18tr (nhà 2) | 1 | 0 |
| ng-tab Đầu giường | Thùng mì úp ngược | Tab nhựa · 400k | Cặp tab gỗ · 2tr | Tab gỗ có sạc không dây · 5tr | Tab da + đèn đọc sách · 15tr | 1 | 0 |

Tác dụng:
- ng-mat cấp 2 trở lên: mùa nóng (tháng 3–5) chủ trọ "ngủ ngon". Chỉ có thoại; Cô Ba hỏi "Nóng hông con?" thì trả lời khác.

### Bếp (bep)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| bep-nau Bếp nấu | Bếp cồn | Bếp ga mini · 300k | Bếp ga đôi · 2tr | Bếp từ đôi · 9tr | Bếp từ 4 vùng âm + máy hút mùi kính · 35tr (nhà 2) | 2 | 0 |
| bep-do Đồ bếp nhỏ | Nồi nhôm móp | Nồi cơm điện + ấm siêu tốc · 600k | Lò vi sóng + nồi chiên không dầu · 4tr | Máy rửa chén + máy nấu tự động · 18tr | Bộ nồi Đức + máy pha cà phê · 40tr | 2 | 0 |
| bep-lanh Tủ lạnh | Thùng xốp đựng đá | Tủ lạnh mini 90 lít · 2,5tr · +60k/th | Tủ lạnh 2 cửa · 8tr · +80k/th | Tủ lạnh lớn 2 cánh dọc · 22tr · +120k/th (nhà 1) | Tủ lạnh 4 cửa có màn hình · 55tr · +150k/th (nhà 2) | 2 | 0 |
| bep-tu Tủ bếp | Kệ sắt V lỗ | Tủ bếp nhựa · 2tr | Tủ bếp gỗ công nghiệp · 12tr | Tủ gỗ sồi mặt đá · 35tr | Bếp đảo đá cẩm thạch · 90tr (nhà 4) | 3 | 1 |
| bep-an Bàn ăn | Bàn nhựa đỏ ghế đẩu | Bàn gỗ xếp 4 ghế · 1,5tr | Bàn gỗ 6 ghế · 7tr | Bàn mặt đá 6 ghế bọc da · 20tr | Bàn 10 ghế + đèn chùm · 60tr (nhà 4) | 2 | 0 |
| bep-nuoc Nước uống | Bình 20 lít úp ngược | Bình lọc gốm · 500k | Máy lọc nước · 5tr | Máy lọc nóng lạnh ion kiềm · 15tr | — | 1 | 0 |

Tác dụng:
- **bep-an:** quyết định **số khách mời được** trong tiệc tân gia và tiệc ở nhà. Cấp 0–1: 4 người, cấp 2: 6, cấp 3: 8, cấp 4: 12. Tiệc đông thì vui nhiều hơn (mục Tình huống).
- **bep-nau** cấp 3+ và **bep-do** cấp 2+ gộp lại thành "nấu ăn ngon": Cô Ba về chơi vui hơn, và có chuyện người thuê *Hay nấu ăn* qua nấu chung.

### Góc làm việc (lv)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lv-may Máy tính | Laptop cũ thời đi làm văn phòng | Laptop mới · 12tr | Máy bàn + 2 màn hình · 25tr | Dàn 3 màn hình + máy in · 45tr (nhà 2) | — | 2 | 0 |
| lv-ban Bàn làm việc | Bàn gấp chân sắt | Bàn gỗ · 1,5tr | Bàn nâng hạ điện · 8tr | Bàn giám đốc gỗ nguyên khối · 35tr (nhà 2) | — | 2 | 0 |
| lv-ghe Ghế | Ghế nhựa | Ghế xoay văn phòng · 1tr | Ghế công thái học · 6tr | Ghế da giám đốc · 25tr | — | 1 | 2 |
| lv-sach Kệ sách | — | Kệ gỗ · 800k | Tủ sách kính · 5tr | Thư viện cả bức tường · 30tr (nhà 4) | — | 1 | 2 |
| lv-ket Két sắt | Hộp thiếc bánh quy | Két nhỏ · 2tr | Két chống cháy · 8tr | Két vân tay âm tường · 20tr | — | 1 | 0 |

Tác dụng:
- **lv-may: đăng tin cho thuê online.** Người xem phòng đến nhiều hơn: cấp 1 +10%, cấp 2 +20%, cấp 3 +30%.
  - Chỉ tính khi có phòng trống. Gắn vào hệ số sinh người xem ở `viewing.js`.
  - Đây là tác dụng lối chơi rõ nhất của góc làm việc, mở từ Chương 1.
- **lv-ket:** trộm đột nhập (nha-trom) không lấy được tiền. Cấp 1 giữ được 50%, cấp 2 giữ 100%.

### Phòng khách (pk)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pk-ghe Sofa | Bộ salon gỗ mọt Cô Ba để lại | Sofa băng nỉ · 3tr | Sofa nỉ góc chữ L · 10tr | Sofa da thật · 30tr | Sofa da Ý chỉnh điện · 90tr (nhà 4) | 3 | 0 |
| pk-tv TV | TV "đít bự" Cô Ba để lại | TV 32 inch · 3tr | TV thông minh 55 inch · 10tr | TV 75 inch + loa thanh · 35tr | — (rạp phim ở phòng giải trí) | 2 | 0 |
| pk-ban Bàn trà | Thùng gỗ đóng hàng | Bàn kính · 800k | Bàn gỗ me tây nguyên tấm · 8tr | Bàn đá + bộ trà · 20tr | Bàn gỗ hương + bộ ấm đất nung quý · 60tr | 2 | 0 |
| pk-tu Tủ trưng bày | Kệ trống | Kệ gỗ · 1tr | Tủ kính trưng rượu · 6tr | Tủ đồ cổ · 25tr | Tủ rượu vang giữ nhiệt + bình gốm cổ · 70tr (nhà 4) | 2 | 0 |
| pk-den Đèn | Bóng tuýp | Đèn ốp trần · 500k | Đèn led âm trần · 3tr | Đèn chùm pha lê · 15tr | Đèn chùm pha lê lớn 3 tầng · 50tr (nhà 4) | 2 | 0 |
| pk-san Sàn | Gạch bông cũ bể góc | Gạch men · 3tr | Sàn gỗ công nghiệp · 10tr | Sàn gỗ tự nhiên · 30tr | Đá cẩm thạch nguyên tấm · 80tr (nhà 4) | 3 | 1 |
| pk-cay Cây trong nhà | — | Chậu trầu bà · 100k | Kim tiền + lưỡi hổ · 800k | Cây phát tài lớn · 5tr | Bonsai cổ thụ · 40tr | 1 | 0 |
| pk-tham Thảm | — | Thảm nhựa · 200k | Thảm lông · 2tr | Thảm len dệt máy · 8tr | Thảm Ba Tư dệt tay · 45tr | 1 | 0 |
| pk-dongho Đồng hồ | Đồng hồ treo tường hết pin | Đồng hồ mới · 200k | Đồng hồ quả lắc · 4tr | Đồng hồ cây gỗ · 20tr | — | 1 | 0 |
| pk-loa Âm thanh | — | Loa kéo · 2tr | Dàn karaoke gia đình · 12tr | Dàn âm thanh cao cấp · 45tr | — | 2 | 0 |
| pk-ca Bể cá trong nhà | — | Bể cá bảy màu · 500k | Bể thuỷ sinh · 4tr | Bể cá lớn âm tường · 20tr | — | 1 | 0 |
| pk-massage Ghế massage | — | Gối massage · 500k | Ghế massage · 15tr | Ghế massage cao cấp không trọng lực · 60tr | — | 2 | 0 |

Tác dụng:
- **pk-tv:**
  - Mùa bóng đá (tháng 12, giải Đông Nam Á) mở tình huống **nha-xem-bong**: mời người thuê sang xem chung.
  - TV càng lớn thì càng vui; cần cấp 2 trở lên.
- **pk-ban:** ông Tám thích uống trà. Cấp 2 trở lên thì mỗi lần ông ghé nhà (tình huống) được Thân xóm +2.
- **pk-loa: con dao hai lưỡi.**
  - Tiệc ở nhà vui hơn: loa kéo +2, karaoke +4, dàn cao cấp +5 cho mỗi khách.
  - Loa kéo (cấp 1) mỗi tháng có 30% bị hàng xóm xóm Hoa Sứ phàn nàn (**nha-on-ao**): Thân xóm −3.
  - Cấp 2 trở lên giảm còn 10%. Có phòng karaoke cách âm (gt-karaoke) thì hết.
- **pk-massage:** chỉ có thoại và Sang. Cô Ba về chơi mà nhà có ghế massage thì Cô Ba khen (Cô Ba lớn tuổi).

### Phòng thờ (tho)

Ở nhà cấp 1 thì bàn thờ đặt ở phòng khách. Từ nhà phố (cấp 2) có phòng thờ riêng trên tầng cao nhất.

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tho-ongba Bàn thờ ông bà | Bàn thờ cũ của Cô Ba | Bàn thờ gỗ · 2tr | Tủ thờ chạm trổ · 10tr | Phòng thờ gỗ gõ đỏ · 40tr (nhà 2) | — | 2 | 0 |
| tho-thantai Thần Tài – Ông Địa | — | Trang thờ gỗ · 500k | Trang thờ đá có đèn · 3tr | Tượng mạ vàng · 15tr | Tượng mạ vàng lớn, khung chạm rồng · 50tr | 2 | 0 |

Tác dụng:
- **tho-thantai:**
  - Ngày vía Thần Tài, mùng 10 tháng Giêng (tháng 1 trong game, ngày 10): tiệm tạp hoá được thêm khách. Cấp 1: +20% khách ngày đó, cấp 4: +60%.
  - Ngoài ra không có may mắn nào khác. Thoại đùa: "Không biết có thiêng không, mà hôm nay tiệm đông thiệt."
  - Đặt được từ Chương 1, đúng kiểu dân buôn bán.
- **tho-ongba:** Tết (tháng 1) có tình huống cúng ông bà. Chỉ có thoại; Cô Ba vui khi bàn thờ từ cấp 2.

### Phòng tắm (wc)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wc-tam Chỗ tắm | Thau + gáo múc | Vòi sen + bình nóng lạnh · 2,5tr · +80k/th | Sen cây nóng lạnh · 6tr · +80k/th | Bồn tắm nằm · 20tr · +150k/th (nhà 2) | Bồn tắm sục massage · 60tr · +250k/th (nhà 4) | 2 | 1 |
| wc-bon Bồn cầu | Xí xổm | Bồn cầu thường · 1,5tr | Bồn cầu liền khối · 5tr | Bồn cầu thông minh tự rửa · 18tr | Bồn cầu tự mở nắp, nắp sưởi ấm · 35tr | 1 | 1 |
| wc-lav Lavabo gương | Lavabo nứt | Lavabo mới · 800k | Tủ lavabo · 4tr | Gương led cảm ứng · 10tr | Lavabo đá đôi · 25tr (nhà 4) | 1 | 1 |
| wc-giat Máy giặt | Giặt tay | Máy giặt cửa trên · 4tr · +60k/th | Máy giặt cửa ngang · 10tr · +50k/th | Máy giặt + máy sấy · 25tr · +120k/th (nhà 3, phòng giặt) | — | 1 | 0 |

Tác dụng:
- Chỉ có Sang và thoại. **wc-bon cấp 4** có câu đùa riêng khi Cô Ba ghé.

### Phòng Cô Ba (pcb) — từ nhà 2

Phòng cho khách, chủ yếu cho Cô Ba về chơi.

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | w |
| --- | --- | --- | --- | --- | --- |
| pcb-giuong Giường | Nệm cuộn | Giường gỗ · 4tr | Giường gỗ + nệm cao su · 12tr | Giường gỗ cổ + màn the · 30tr | 2 |
| pcb-mat Làm mát | Quạt trần | Máy lạnh · 8tr | Máy lạnh tiết kiệm điện · 15tr | — | 1 |
| pcb-trang Trang trí | — | Ảnh Cô Ba hồi trẻ đóng khung · 300k | Chậu lan · 3tr | Bình gốm + tranh thêu · 15tr | 1 |

Tác dụng:
- Có phòng Cô Ba thì **Cô Ba về chơi 2 lần mỗi năm**, ở lại 3 ngày (tình huống **nha-coba-ve**).
- Tổng cấp phòng Cô Ba (0–8) quyết định Cô Ba vui cỡ nào. **Tết Cô Ba lì xì** thêm 200k × tổng cấp, tối đa 1,6tr.
- Đây là tiền thật, nhỏ, đủ để có cớ trang trí phòng Cô Ba.

### Ban công / sân thượng (st)

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| st-phoi Phơi đồ | Dây phơi | Giàn phơi inox · 600k | Giàn phơi điện, tự kéo vô khi mưa · 4tr | — | — | 1 | 2 |
| st-ngoi Chỗ ngồi | — | Bàn ghế nhựa cà phê · 600k | Bộ bàn ghế mây · 5tr | Sofa ngoài trời + dù · 20tr | — | 2 | 2 |
| st-mai Mái che | — | Bạt che · 1,5tr | Giàn gỗ có dây leo · 10tr | Mái kính lùa tự động · 40tr | — | 2 | 3 |
| st-boi Hồ bơi vô cực | — | — | — | — | Hồ bơi vô cực trên sân thượng · 300tr · +1,5tr/th | 3 | 5 |

Tác dụng:
- **st-phoi cấp 2:** ngày mưa có câu "Đồ phơi tự kéo vô rồi, khỏi chạy". Chỉ là thoại.
- **st-boi:** món đắt nhất trong nhà. Mở tình huống **nha-tiktok** (mục Tình huống).

### Phòng giải trí (gt) — từ nhà 4

| Món | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w |
| --- | --- | --- | --- | --- | --- |
| gt-game Chơi game | Máy chơi game cầm tay · 8tr | Máy chơi game + TV riêng · 20tr | Dàn máy tính chơi game · 45tr | Ghế lái giả lập đua xe · 90tr | 2 |
| gt-karaoke Phòng karaoke | Micro không dây · 3tr | Phòng cách âm · 60tr | Phòng cách âm + đèn sân khấu · 120tr | — | 3 |
| gt-bida Bida | Bàn bida mini · 5tr | Bàn bida lỗ · 30tr | Bàn bida thi đấu · 90tr | — | 2 |
| gt-chieu Rạp phim | Máy chiếu + màn kéo · 15tr | Máy chiếu laser + màn 120 inch · 60tr | Rạp mini 8 ghế da, âm thanh vòm · 150tr (nhà 5) | — | 3 |
| gt-bar Quầy bar | Kệ rượu · 5tr | Quầy bar gỗ · 30tr | Quầy bar đá + tủ lạnh rượu · 80tr | — | 2 |

Tác dụng:
- **gt-karaoke** cấp 2 trở lên: hết bị phàn nàn vì ồn.
- Tiệc ở nhà thêm +2 vui cho mỗi khách, mỗi món giải trí từ cấp 2 trở lên (tối đa +6).
- Người thuê kiểu *Streamer* và *Sinh viên* được mời thì vui gấp đôi.

### Gym và thư giãn (gym) — từ nhà 4

| Món | Cấp 1 | Cấp 2 | Cấp 3 | w |
| --- | --- | --- | --- | --- |
| gym-chay Máy chạy bộ | Xe đạp tập · 3tr | Máy chạy bộ · 12tr | Máy chạy bộ cao cấp màn hình lớn · 40tr | 2 |
| gym-ta Tạ | Tạ tay · 500k | Giàn tạ đa năng · 15tr | Phòng gym riêng có gương · 50tr | 2 |
| gym-xong Xông hơi | — | Phòng xông hơi khô · 40tr | Xông hơi khô + ướt + bồn ngâm đá · 100tr (nhà 5) | 2 |

Tác dụng:
- Chỉ có Sang, thoại, và hình chủ trọ tập thể dục buổi sáng trong cảnh.

### Nhà thông minh (tm) — từ nhà 2

| Món | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w |
| --- | --- | --- | --- | --- | --- |
| tm-nha Điều khiển nhà | Loa trợ lý giọng nói · 1,5tr | Công tắc, đèn bật tắt bằng điện thoại · 10tr | Cả nhà tự động theo giờ · 30tr | Cả nhà + rèm + cổng + camera một ứng dụng · 80tr | 2 |
| tm-dien Điện mặt trời | — | Pin mặt trời mái nhà · 40tr | Pin + bình trữ điện · 90tr | — | 2 |
| tm-lift Thang máy | — | — | — | Thang máy kính gia đình · 400tr (nhà 5) | 3 |

Tác dụng:
- **tm-dien:** giảm tiền điện nhà mình mỗi tháng 40% (cấp 2) hoặc 80% (cấp 3). Ngày mất điện (sự kiện) thì nhà mình vẫn có điện.
- **tm-nha cấp 4:** mỗi đêm cổng tự đóng. Cộng với an ninh, coi như **khoá kỹ**.

## Mặt tiền và an ninh

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mt-cong Cổng | Cổng sắt rỉ | Cổng sắt sơn mới · 2tr | Cổng xếp inox · 6tr | Cổng nhôm đúc hoa văn · 25tr | Cổng tự động điều khiển từ xa · 60tr (nhà 4) | 2 | 1 |
| mt-son Sơn nhà | Tường mốc | Sơn nước · 3tr | Sơn chống thấm, chọn màu · 8tr | Ốp đá mặt tiền · 40tr | — | 2 | 1 |
| mt-cua Cửa chính | Cửa sắt kéo | Cửa nhôm kính · 5tr | Cửa gỗ lim · 20tr | Cửa khoá vân tay · 35tr | — | 2 | 1 |
| mt-an An ninh | Ổ khoá thường | Khoá chống cắt · 500k | Camera 2 mắt · 3tr | Camera 8 mắt + chuông cửa có hình · 12tr | Báo động + bảo vệ (xem Người làm) · 20tr | 2 | 0 |
| mt-so Bảng số nhà | Số viết sơn | Bảng mica · 100k | Đèn cổng + bảng số · 1tr | Bảng số đồng khắc + đèn trụ · 8tr | — | 1 | 0 |
| mt-hien Mái hiên | — | Mái tôn · 2tr | Bạt xếp tự động · 8tr | Mái kính cường lực · 20tr | — | 1 | 1 |
| mt-nen Nâng nền | Nền thấp | Nâng nền 30 phân · 15tr | — | — | — | 1 | 1 |

Tác dụng:
- **mt-son cấp 2:** chọn màu nhà, 8 màu giống `paint` của phòng trọ. Đổi màu sau đó tốn 1tr. Một lần bấm chọn, không phải tô.
- **mt-an:**
  - Khả năng bắt được trộm đột nhập (**nha-trom**): cấp 0: 0%, cấp 1: 30%, cấp 2: 60%, cấp 3: 90%, cấp 4: 100%.
  - Bắt được thì Thân xóm +3. Chó giữ nhà cộng thêm (mục Thú cưng).
- **mt-nen:** ngập lịch sử (sự kiện `ngap`) không làm hư đồ tầng trệt. Chưa nâng nền thì mỗi lần ngập mất 2–5tr dọn dẹp, sửa vặt.

## Sân vườn

Sân càng rộng thì càng nhiều chỗ:
- **Nhà 0–1:** sân trước nhỏ, 4 chỗ. Lúc đầu đầy cỏ dại.
- **Nhà 2:** sân trước, 6 chỗ.
- **Nhà 3:** thêm vườn sân thượng, 8 chỗ.
- **Nhà 4–5:** vườn lớn, đủ mọi món.

| Món | Cấp 0 | Cấp 1 | Cấp 2 | Cấp 3 | Cấp 4 | w | Từ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| v-chau Chậu cửa sổ | Lon sữa bò trồng hành | Rau thơm (húng, quế) · 100k | Sen đá, xương rồng · 500k | Lan hồ điệp · 3tr | — | 1 | 0 |
| v-rau Vườn rau | — | Thùng xốp rau muống, cải · 300k | Luống rau tưới nhỏ giọt · 3tr | Nhà kính trồng rau thuỷ canh · 15tr (nhà 3, sân thượng) | — | 2 | 0 |
| v-cay Cây lớn | — | Cây chuối · 200k | Cây xoài · 2tr | Xoài + mít + vú sữa · 8tr (nhà 2) | Cây sanh cổ thụ dáng bonsai · 80tr (nhà 4) | 3 | 0 |
| v-hoa Bồn hoa | — | Hoa mười giờ · 200k | Hoa giấy leo cổng · 1,5tr | Hồng leo + cúc · 6tr | Vườn hoa kiểu Anh · 30tr (nhà 4) | 2 | 0 |
| v-mai Mai vàng | — | Thuê chậu mai Tết · 1tr (chỉ tháng 12–1) | Chậu mai vàng của mình · 8tr | Gốc mai cổ thụ · 50tr (nhà 2) | — | 2 | 0 |
| v-ho Hồ cá | — | Lu nước nuôi cá bảy màu · 300k | Hồ xi măng cá vàng · 5tr | Hồ koi có lọc tuần hoàn · 25tr (nhà 2) | Hồ koi lớn + thác nước · 120tr (nhà 4) | 3 | 0 |
| v-ngoi Chỗ ngồi | — | Ghế đá · 800k | Xích đu sắt · 3tr | Chòi gỗ · 12tr (nhà 2) | Nhà kính uống trà · 50tr (nhà 4) | 2 | 0 |
| v-den Đèn sân | — | Đèn dây · 200k | Đèn năng lượng mặt trời · 1,5tr | Đèn trụ + đèn hắt lên cây · 8tr | — | 1 | 2 |
| v-loi Nền sân | Đất trống | Lát gạch · 2tr | Cỏ nhung + đá bước · 6tr | Cỏ Nhật + sỏi trắng + đá tảng · 20tr (nhà 4) | — | 2 | 2 |
| v-tieu Tiểu cảnh | — | Hòn non bộ nhỏ · 2tr | Tiểu cảnh kiểu Nhật · 10tr | Thác nước đá · 40tr | — | 2 | 4 |
| v-ga Chuồng gà | — | Chuồng tre 3 gà mái · 500k · +60k/th | Chuồng lưới 10 gà mái · 3tr · +150k/th | — | — | 1 | 0 |
| v-nuong Chỗ nướng | — | Lò than · 1tr | Bếp nướng ga ngoài trời · 8tr | Bếp nướng + quầy bar · 30tr | — | 2 | 3 |
| v-choi Sân chơi | — | Xích đu + cầu tuột · 5tr | Sân chơi có nhà banh · 20tr | — | — | 2 | 4 |
| v-boi Hồ bơi | — | Hồ phao bơm hơi · 1tr | Hồ bơi đúc sẵn · 150tr · +800k/th | Hồ bơi ốp đá có đèn · 300tr · +1,2tr/th | — | 3 | 4 |

Tác dụng (cây cho ra đồ, không cần bấm, tự có theo mùa):
- **v-chau, v-rau, v-ga: đồ nhà trồng cho tiệm tạp hoá.**
  - Rau và trứng gà nhà được thêm vào kệ như **món riêng**, không tốn giá nhập: "Rau nhà trồng", "Trứng gà ta".
  - Mỗi ngày có sẵn: v-rau cấp 1: 3 bó, cấp 2: 6, cấp 3: 12. v-ga cấp 1: 2 trứng, cấp 2: 7.
  - Hàng hư theo `life` như trứng hiện có. Không mở tiệm thì biếu người thuê được (giống `Shop.give`).
- **v-cay: trái theo mùa.**
  - Xoài tháng 4–5, mít tháng 6, vú sữa Tết.
  - Đầu mùa có tình huống **nha-hai-trai**: biếu người thuê (+3 vui mỗi người, chỉ là chữ, không có cảnh), biếu cả xóm (Thân xóm +4), bán cho bà Chín (+1–3tr), hoặc ăn một mình.
  - Có xoài mà sân không có rào thì có thêm **nha-hai-trom** (con nít trong xóm hái trộm).
- **v-mai:**
  - Cấp 2–3: tháng 12 ngày 15 có tình huống **nha-lat-la** (lặt lá mai). Chọn ngày lặt: sớm, đúng hay trễ.
  - Lặt đúng thì Tết mai nở: Thân xóm +5, Cô Ba khen, cả xóm qua chụp hình. Sớm hay trễ thì mai nở lệch, chỉ có thoại.
  - Cấp 1 (thuê chậu) luôn nở, không có tình huống.
- **v-ho cấp 3–4:** đặt cá koi được (Thú cưng). Ngập lịch sử mà chưa nâng nền thì cá trôi, phải mua lại cá koi.
- **v-choi:** con nít trong xóm sang chơi. Thân xóm +1 mỗi tháng (tối đa tới 80).
- **v-boi cấp 2+:** tình huống hè **nha-boi**. Mời người thuê sang bơi: +4 vui mỗi người, tốn 300k tiền nước.

Tiền chăm vườn:
- Mỗi tháng tốn 50k × số món vườn có cấp ≥ 1 (nước, phân).
- Có người làm vườn (mục Người làm) thì khỏi tốn tiền này, và mỗi món vườn được thêm +1 Sang.

## Thú cưng

Thú cưng có **tên** (người chơi đặt, có gợi ý), **độ thân 0–100**, **đồ dùng riêng**, và **tiền ăn mỗi tháng**.

**Ít bấm:**
- Độ thân tự tăng 2 mỗi ngày nếu đồ dùng đủ cấp 1.
- Ở khung Nhà mình, **bấm vào thú cưng** để vuốt / chơi: +5 thân, mỗi con một lần mỗi ngày, có tim bay lên.
- Thân 50 mở kỹ năng, thân 100 mở kỹ năng mạnh.

| Loài | Lấy ở đâu | Giá | Tiền ăn/th | Cần nhà | Kỹ năng (thân 50 / thân 100) |
| --- | --- | --- | --- | --- | --- |
| **Mèo cam hẻm** | Nhận nuôi miễn phí (tình huống **nha-meo-cam**, Chương 1, tháng thứ 2) | 0 | 200k | 0 | Bắt chuột: hết tình huống chuột cắn dây điện trong nhà (**nha-chuot**) / +5 Sang (mèo béo tròn) |
| Mèo Anh lông ngắn | Mua ở tiệm thú cưng | 8tr | 300k | 0 | Như mèo cam / tiệc ở nhà: mỗi khách +1 vui (ai cũng muốn ôm mèo) |
| **Chó ta** | Anh Lộc cho chó con (tình huống **nha-cho-con**, Chương 2) | 0 | 300k | 0 | Giữ nhà: bắt trộm +40% / +60% |
| Corgi | Mua | 15tr | 500k | 0 | Dắt dạo xóm buổi chiều: Thân xóm +1 mỗi tháng (tối đa 70) / tiệc ở nhà: mỗi khách +1 vui |
| Chó becgie | Mua | 12tr | 800k | 2 | Giữ nhà +60% / +80%. Sủa đêm: 10% mỗi tháng hàng xóm phàn nàn |
| Chim chào mào | Mua + lồng | 1,5tr | 100k | 0 | Hót sáng: chỉ có thoại / thi chim với ông Tám (**nha-thi-chim**) |
| Vẹt xám | Mua | 20tr | 200k | 0 | Chào khách tới nhà: tiệc ở nhà mỗi khách +1 vui / học câu nói (**nha-vet-noi**) |
| Cá koi (đàn 5 con) | Mua, cần v-ho cấp 3 | 10tr | 300k | 2 | Chỉ Sang + thoại phong thuỷ / cấp 4 hồ: hàng xóm ghé ngắm, Thân xóm +1 mỗi tháng |
| Cá rồng đỏ | Mua, cần pk-ca cấp 3 | 60tr | 400k | 3 | Chỉ Sang (+15) và thoại "dân chơi" |
| Thỏ | Mua | 1tr | 100k | 0 | Con nít trong xóm ghé chơi: Thân xóm +1 mỗi tháng |
| Rùa | Bà Chín cho (khi Thân xóm ≥ 60) | 0 | 0 | 0 | Không làm gì, sống lâu. Thoại "Rùa ơi, mày bao nhiêu tuổi rồi?" |

Gà không tính vào số thú cưng tối đa (thuộc vườn, món v-ga).

**Đồ dùng của thú cưng** (mỗi con một bộ, mỗi món 3 cấp):

| Món | Cấp 1 | Cấp 2 | Cấp 3 |
| --- | --- | --- | --- |
| Chỗ ngủ (nệm, chuồng, lồng, bể) | 200k | 1,5tr | 6tr (nhà gỗ, lồng chạm, bể lớn) |
| Đồ chơi (cần câu mèo, bóng, cây cào móng, cầu cho chim) | 100k | 800k | 3tr (nhà cây mèo 5 tầng, đường chạy) |
| Đồ đeo (vòng cổ, áo, khăn) | 100k | 500k | 2tr (vòng có thẻ tên khắc) |
| Thức ăn | thường | hạt cao cấp (tiền ăn × 2, thân +1 mỗi ngày) | — |

Tác dụng:
- Mỗi cấp đồ dùng: +1 Sang, +0,5 thân mỗi ngày.
- **Chỗ ngủ cấp 1 là bắt buộc** để nuôi. Chưa có chỗ ngủ thì mèo ngủ ké trên đống quần áo, mỗi ngày không tăng thân.

**Thú cưng chỉ ở nhà mình**, không bao giờ ra cảnh dãy trọ:
- **Mèo:** đi lại trong nhà, nằm cửa sổ, nằm trên yên xe trước sân. Chỉ vẽ, không cần bấm.
- **Chó:** 17 giờ chủ trọ dắt chó đi một vòng xóm Hoa Sứ, trong cảnh nhà mình. Có hình, không cần bấm.

**Chuyện thú cưng** (tình huống, mục sau):
- `nha-thu-y`: thú cưng ốm.
- `nha-lac`: chó sổng ra hẻm.
- `nha-meo-de`: mèo cái chưa triệt sản thì đẻ.
- `nha-thi-chim`: thi chim.
- `nha-vet-noi`: vẹt nói.
- **Triệt sản** 1tr, làm ở thẻ thú cưng: mèo không đẻ, Cô Ba khen "nuôi có trách nhiệm".

## Xe

Hai dòng xe, sở hữu cùng lúc được: **xe máy** (đi hằng ngày) và **ô tô**. Thêm một **xe chở hàng** cho tiệm.

Lên đời thì xe cũ tự bán lại 30% giá. Riêng xe số cũ trong đoạn mở đầu thì **hỏi**:
- Bán lại 1tr, hoặc
- Giữ làm kỷ niệm: để trong gara, +3 Sang, Cô Ba cảm động.

### Xe máy

| Cấp | Xe | Giá | Tiền/th (xăng, bảo dưỡng) | Mở từ | Sang |
| --- | --- | --- | --- | --- | --- |
| 0 | Xe số cũ đời 2005 (chiếc trong đoạn mở đầu) | có sẵn | 150k | — | 0 |
| 1 | Xe số mới | 18tr | 150k | Chương 1 | 5 |
| 2 | Xe tay ga phổ thông | 35tr | 200k | Chương 1 | 10 |
| 3 | Xe ga "quốc dân" cao cấp | 95tr | 250k | Chương 2 | 25 |
| 4 | Mô tô phân khối lớn | 250tr | 500k | Chương 3 * | 45 |
| 4b | Xe máy điện cao cấp (thay cho mô tô, tuỳ chọn) | 60tr | 80k | Chương 2 | 15 |

### Xe chở hàng (cho tiệm tạp hoá)

| Cấp | Xe | Giá | Tiền/th | Tác dụng |
| --- | --- | --- | --- | --- |
| 1 | Xe ba gác máy | 25tr | 200k | Nhập hàng ở chợ đầu mối: giá nhập −6%, vẫn giao sáng mai |
| 2 | Xe tải nhỏ 1 tấn | 180tr | 600k | Giá nhập −10%; bé Ngân tự nhập (từ cấp tiệm 4) cũng được giảm |

### Ô tô

Hẻm xóm Hoa Sứ nhỏ, ô tô không vào được:
- Phải **gửi bãi đầu xóm 1,5tr/tháng**.
- Tới khi có gara ô tô (nhà 4: gộp hai lô thì mở được lối xe vào).

| Cấp | Xe | Giá | Tiền/th | Mở từ | Sang |
| --- | --- | --- | --- | --- | --- |
| 1 | Ô tô cũ 4 chỗ | 150tr | 1tr | Chương 2 | 30 |
| 2 | Sedan mới | 400tr | 1,5tr | Chương 3 * | 60 |
| 3 | SUV 7 chỗ | 700tr | 2tr | Chương 4 * | 90 |
| 4 | "Xe Đức" hạng sang | 1,5 tỷ | 3tr | Chương 4 * | 140 |

\* Như bảng nhà: trong lúc chưa có Chương 3–4 thì mở khi hết Chương 2 (chơi tiếp).

### Phụ kiện xe

| Món | Cấp 1 | Cấp 2 | Cấp 3 | Tác dụng |
| --- | --- | --- | --- | --- |
| Khoá xe | Khoá đĩa · 300k | Khoá chống trộm có còi · 1,5tr | Định vị GPS · 3tr | Tình huống **nha-mat-guong** không xảy ra từ cấp 2 |
| Mũ bảo hiểm | Mũ mới · 300k | Mũ fullface · 2tr | — | Thoại + hình chủ trọ đội mũ trong cảnh |
| Dán / độ xe | Dán decal · 500k | Độ đèn, độ pô · 5tr | — | Độ pô: ông Tám than ồn, Thân xóm −2 |
| Biển số đẹp | — | — | Đấu giá (**nha-bien-so**) · 5–40tr | +5 đến +25 Sang tuỳ biển; thoại khen |

Tác dụng của xe máy và ô tô lên lối chơi:
- **Nhập hàng nhanh.** Từ xe máy cấp 2, bảng nhập hàng có thêm nút **"Chạy đi lấy liền"**: hàng về sau 2 giờ trong game, tốn 20k xăng. Xe số thì không được, "xe này chở không nổi".
- **Ngày mưa ngập.** Xe số cũ (cấp 0) có 50% chết máy: tình huống nhỏ "đẩy xe đi sửa" 150k. Xe cấp 1 trở lên thì không.
- **Ô tô:**
  - Cô Ba về chơi: chủ trọ ra sân bay đón, Cô Ba +vui, lì xì Tết +500k.
  - Người thuê sinh con hay ốm nặng (chuyện trong `data/life.js`): có thêm lựa chọn **"Chở đi viện"**, +10 vui. Chỉ là một lựa chọn trong hộp, không có cảnh.
- **Cái giá của xe xịn** (xe máy cấp 3+ hoặc có ô tô):
  - Tăng giá phòng thì người bị tăng −3 vui thêm: "Chủ đi xe xịn vậy mà còn tăng giá em".
  - Có tình huống **nha-muon-tien**.
  - Người xem phòng kiểu *Dân văn phòng* và *Người nước ngoài* tin chủ trọ hơn: mặc cả ít hơn 10%.
- Xe chỉ hiện ở **cảnh nhà mình**: xe máy đậu trước sân (tối dắt vào), ô tô ở bãi đầu xóm (mép cảnh) hoặc trong gara. Ban ngày chủ trọ đi làm ở dãy trọ thì xe máy vắng.

## Người làm

Mở từ nhà 2, trừ bảo vệ (nhà 4). Thuê / cho nghỉ trong bảng Nhà mình. Lương trả cuối tháng theo ngày làm, giống bé Ngân.

| Người | Lương/th | Từ nhà | Làm gì |
| --- | --- | --- | --- |
| Cô giúp việc (dì Hai) | 5tr | 2 | Nấu cơm: tiệc ở nhà rẻ hơn 30%. Thú cưng tự +1 thân mỗi ngày. Cô Ba về chơi +vui |
| Người làm vườn (theo buổi) | 2tr | 2 | Khỏi tốn tiền chăm vườn. Mỗi món vườn +1 Sang. Trái và rau +30% |
| Tài xế | 8tr | ô tô | Ô tô khỏi tốn tiền gửi bãi (tài xế đậu xa). "Chở đi viện" không cần chủ trọ rảnh. Cô Ba về chơi +vui |
| Bảo vệ | 7tr | 4 | Bắt trộm 100%. Ban đêm đứng ở cổng biệt thự |

Người làm có tên, mặt và thoại riêng, vẽ bằng `data/looks.js` như bé Ngân.

## Điểm Sang và hạng nhà

**Sang** = gốc của cấp nhà + Σ (w × cấp) mọi món trong nhà, mặt tiền, vườn + Sang xe + thú cưng (mỗi con +5, cộng đồ dùng) + biển số + người làm vườn.

| Hạng | Sang | Tên trong game | Khi lên hạng |
| --- | --- | --- | --- |
| 1 | 0–24 | **Tạm bợ** | — |
| 2 | 25–69 | **Gọn gàng** | Cô Ba gọi: "Nghe nói con mua nệm rồi hả, đỡ đau lưng chưa?" |
| 3 | 70–159 | **Ấm cúng** | Thân xóm +3; người thuê bắt đầu hỏi thăm nhà mình (chỉ thoại) |
| 4 | 160–419 | **Khá giả** | Thân xóm +3; mở **nha-muon-tien**, **nha-tiktok** (bản nhỏ) |
| 5 | 420–749 | **Sang chảnh** | Thân xóm +5; bà Chín đồn khắp xóm |
| 6 | 750+ | **Siêu VIP** | Thân xóm +5; thành tựu "Đại gia xóm Hoa Sứ"; Cô Ba về tận nơi xem, có đoạn cắt cảnh ngắn |

Mốc đã chỉnh bằng bot ở Bước 8D (số cũ 50 / 150 / 300 / 550 / 900 quá xa: ở nhà cũ phải 150tr tiền đồ mới lên Ấm cúng). Mục tiêu:
- Hạng 3 vào khoảng cuối Chương 1 hoặc đầu Chương 2.
- Hạng 4 cuối Chương 2.
- Hạng 6 chỉ khi chơi tiếp lâu.

**Mỗi lần mua một món làm Sang tăng:**
- Bong bóng "+N Sang" bay lên ở cảnh.
- Thanh hạng trong bảng Nhà mình nhích lên. Món mua mà lên hạng thì có tiếng chuông riêng.

## Tình huống ở nhà mình

Dùng lại bộ máy tình huống (`js/systems/situations.js`), id bắt đầu bằng `nha-`. Dữ liệu ở `data/home.js` (phần `situations`), như cách `specials.js` để tình huống riêng. Mỗi tình huống có 2–3 lựa chọn, không lựa chọn nào đúng tuyệt đối.

| Id | Khi nào | Chuyện | Lựa chọn → kết quả |
| --- | --- | --- | --- |
| nha-meo-cam | Chương 1, tháng thứ 2, ngày ngẫu nhiên | Bé mèo cam hoang trong xóm hay nằm trên yên xe, cứ theo chủ trọ vô nhà | Nhận nuôi (đặt tên) / Cho ăn thôi, không nuôi (mèo vẫn lảng vảng, hỏi lại sau 2 tháng) |
| nha-tan-gia | Xong cấp nhà 2–5 | Làm tiệc tân gia | Tiệc nhỏ trong nhà: 2tr, mời người thuê qua chơi (+3 vui) / Tiệc lớn mời người thuê + cả xóm: 6tr + 500k mỗi chỗ ngồi thêm, mọi người +5, Thân xóm +8 / Thôi khỏi: Cô Ba trách nhẹ |
| nha-muon-tien | Hạng 4+, 15% mỗi tháng | Người thuê (thường là người đang khó: mất việc, sắp sinh) hỏi mượn 3–10tr | Cho mượn (trả dần 3 tháng, 15% không trả) / Cho luôn: +15 vui / Từ chối khéo: −5 vui |
| nha-tiktok | Hạng 4+, 1 lần mỗi năm | Bạn tiktoker xin quay clip "nhà chủ trọ" | Cho quay, nhắc tên dãy trọ: người xem phòng +20% trong 2 tháng / Cho quay nhà thôi: Thân xóm +2 / Không cho |
| nha-trom | 3% mỗi tháng, từ nhà 1 | Trộm đột nhập ban đêm | Theo tỉ lệ an ninh + chó: bắt được (Thân xóm +3) hoặc mất 10% tiền mặt (tối đa 5tr), két sắt giữ lại |
| nha-on-ao | Loa kéo / chó sủa / gà trống, theo tỉ lệ ở từng món | Hàng xóm xóm Hoa Sứ phàn nàn | Xin lỗi + biếu quà 300k / Mặc kệ: Thân xóm −3 / Bán món gây ồn |
| nha-xem-bong | Tháng 12, có pk-tv cấp 2+ | Đội tuyển đá chung kết | Mời cả dãy sang xem, tốn 500k mồi: mỗi người +4 vui, người *Hay nhậu* +8 / Xem một mình |
| nha-hai-trai | Đầu mùa trái (xoài, mít, vú sữa) | Cây ra trái sai | Biếu người thuê / Biếu cả xóm / Bán cho bà Chín / Để ăn |
| nha-hai-trom | Có cây ăn trái + không có cổng cấp 2 | Con nít trong xóm hái trộm xoài | La: Thân xóm −2 / Mời vô hái luôn: Thân xóm +3, mất mùa xoài / Làm rào: mua mt-cong |
| nha-lat-la | Ngày 15 tháng 12, có v-mai cấp 2+ | Lặt lá mai | Lặt hôm nay (đúng) / Để tuần sau (trễ) / Lặt luôn từ đầu tháng (sớm). Gợi ý của ông Tám có trong câu hỏi |
| nha-coba-ve | Có phòng Cô Ba, 2 lần mỗi năm (tháng 4 và Tết) | Cô Ba về chơi 3 ngày | Đón ở sân bay (có ô tô) / Đón bằng xe máy / Nhờ xe ôm. Cô Ba đi xem dãy trọ, khen chê. Kết quả theo phòng Cô Ba + bếp + nhà |
| nha-thu-y | 5% mỗi tháng mỗi con | Thú cưng biếng ăn | Đi thú y ngay: 500k–3tr / Để theo dõi: thân −10, 50% tự khỏi, không thì hỏi lại |
| nha-lac | 3% mỗi tháng mỗi chó, cổng dưới cấp 2 | Chó sổng ra hẻm | Đi tìm (mất nửa ngày, chỉ là chữ) / Nhờ anh Lộc chạy xe tìm: Thân xóm +2 / Đăng nhóm Zalo xóm: chó về sau 2 ngày |
| nha-meo-de | Mèo cái chưa triệt sản, 1 lần | Mèo đẻ 4 con | Cho người thuê nuôi (người *Nuôi mèo* +10 vui, nhưng người dị ứng…) / Giữ hết (cần đủ chỗ) / Gửi trạm cứu hộ |
| nha-thi-chim | Có chào mào, mỗi quý | Ông Tám rủ đi cà phê chim, thi hót | Đi thi (theo thân chim: thắng thì Thân xóm +4) / Không đi |
| nha-vet-noi | Có vẹt + có loa kéo hoặc TV | Vẹt học câu trên TV, câu nhậu của hàng xóm | Dạy lại câu khác (thoại hot trend) / Để vậy: hàng xóm cười, Thân xóm +2, mà Cô Ba nghe thì la |
| nha-bien-so | Mua xe mới, 1 lần mỗi xe | Bốc được biển đẹp, có người hỏi mua | Giữ (+Sang) / Bán lại biển 5–20tr / Đấu giá biển ngũ quý (từ 40tr) |
| nha-mat-guong | Xe máy cấp 2+, khoá dưới cấp 2, 4% mỗi tháng | Bị bẻ gương xe đậu đầu xóm | Mua gương 300k / Gắn camera |
| nha-cho-con | Chương 2 | Chó nhà anh Lộc đẻ, anh cho một con | Nhận / Không nhận |
| nha-boi | Hè (tháng 4–6), có hồ bơi | Trời nóng quá | Mời người thuê sang bơi / Bơi một mình |
| nha-chuot | 4% mỗi tháng, chưa có mèo thân ≥ 50 | Chuột cắn dây điện trong bếp | Gọi thợ 300k–1tr / Tự đặt bẫy 50k: 50% lại bị tháng sau / Nuôi mèo đi con (Cô Ba nói) |
| nha-ngap | Sự kiện ngập lịch sử, nhà chưa nâng nền | Nước vô nhà | Dọn dẹp 2–5tr; hồ cá trôi cá; xe số cũ chết máy |
| nha-hang-xom | Chương 1, ngày 2 | Lần đầu về nhà Cô Ba, bà Chín dẫn anh Lộc và ông Tám qua làm quen | Mời vô uống trà: Thân xóm +5 / Chào qua loa |
| nha-sang-ten | Đầu Chương 2 (trả xong nợ), sau cuộc gọi Cô Ba | Cô Ba gửi giấy tờ: "Nhà này giờ là của con." | Cảm ơn cô (mở sửa nhà, đập xây) / Hứa sửa nhà đẹp cho cô về ở chơi (thoại khác, mở luôn phòng Cô Ba khi có nhà 2) |

**Thoại mẫu** (để riêng câu hot trend vào `data/lines-trend.js` như luật cũ):
- Cô Ba khi lên hạng *Gọn gàng*: "Bà Chín kể con sắm nệm mới rồi hả? Nhà cô hồi đó ngủ chiếu mười năm."
- Người thuê thấy xe ga mới: "Ủa alo, chủ trọ lên đời xe rồi kìa. Nhà có điều kiện ghê." *(trend)*
- Người thuê khi bị tăng giá mà chủ có ô tô: "Chủ đi ô tô mà tăng phòng em 200k… còn cái nịt." *(trend)*
- Bà Chín khi hạng *Sang chảnh*: "Cả xóm này giờ ai cũng biết nhà con có hồ cá koi, bà nói đó."
- Hạng *Siêu VIP*: "Đỉnh nóc, kịch trần, bay phấp phới luôn con ơi!" *(trend, Cô Ba nói)*
- Vẹt (nha-vet-noi): "Một hai ba dô!", "Ét o ét!", "Khum!" *(trend)*

## Nối với các phần đã có

| Phần đã có | Nhà mình nối vào thế nào |
| --- | --- |
| `economy.js` | Nhóm sổ mới **'nha'** (mua đồ, xây nhà, tiền tháng). Tab **Thu chi** tự hiện dòng "Nhà mình" theo `Economy.source`. |
| `profile.js` `balance()` | Thêm vào **Đang có**: nhà mình (đất giữ giá, xây giữ 70%), xe (mất 15% mỗi năm), đồ đạc (30% giá mua), thú cưng (không tính). Nợ vay mua nhà vào **Đang nợ**. Tab **Tài sản** thêm phần "Nhà mình". |
| `manage.js` | Tổng quan thêm ô **Nhà mình**: hạng + Sang, bấm thì sang khung Nhà mình. |
| `shop.js` | Chỉ có con số, không có cảnh: rau và trứng nhà trồng chở ra tiệm (món riêng không giá nhập); ba gác và xe tải giảm giá nhập; xe ga "chạy đi lấy liền"; Thần Tài ngày vía. |
| `viewing.js` | Chỉ có con số: lv-may (đăng tin online) tăng số người xem phòng; nha-tiktok tăng tạm; xe xịn làm khách văn phòng / nước ngoài ít mặc cả. |
| `happiness.js`, `tenants.js` | Cho đồ cũ; mời người thuê qua tiệc (họ hiện ở cảnh nhà mình lúc tiệc rồi về); tăng giá khi chủ đi xe xịn −3. Thú cưng không ảnh hưởng người thuê. |
| `hood.js` | **Không nối.** Uy tín khu phố hẻm 47 không đổi vì nhà mình. Xóm Hoa Sứ có Thân xóm riêng, tính trong `js/systems/home.js`. |
| `events.js` | Ngập lịch sử là ngập cả thành phố → nha-ngap. Metro, mở đường là chuyện của hẻm 47, **không** đụng tới nhà mình. Xóm Hoa Sứ có ngày mất điện riêng (dùng pin mặt trời). |
| `life.js` | Ô tô: "Chở đi viện" khi sinh con, ốm. |
| `construction.js` | Dùng lại cách thi công theo tháng / giàn giáo cho cấp nhà 2–5 (bỏ phần xin giấy). |
| `tasks.js` (việc Cô Ba giao) | Pool thêm việc: mua nệm, nhận nuôi mèo, trồng rau, lên đời xe, làm tiệc tân gia, đặt bàn thờ Thần Tài… |
| `tips.js` | Chỉ dẫn lần đầu: mở Nhà mình, mua món đầu, thú cưng, xe, Sang. Sổ tay thêm mục "Nhà mình". |
| `chapters.js` | `has('nha')` từ Chương 1; cấp nhà và xe khoá theo chương như bảng trên. |
| `month-end.js` | Dòng tiền nhà mình trong bảng cuối tháng; nút **Bán bớt đồ** khi âm tiền. |
| `save.js` | Tăng `VERSION`, nâng bản lưu: thêm `state.home` mặc định (nhà cũ Cô Ba, chưa sang tên, đồ cấp 0, xe số cũ). |
| `intro.js` | Xe trong đoạn mở đầu chính là xe cấp 0. Thêm một câu Cô Ba: "Con ở nhà cũ của cô bên xóm Hoa Sứ nha, phòng trọ để cho thuê trả nợ." |

## Giao diện

**Vào Nhà mình:**
- Thanh dưới thêm nút **Nhà mình** (icon ngôi nhà pixel trong `js/gfx/icons.js`).
- Bấm thì chuyển cảnh: màn hình tối nhanh, xe chủ trọ chạy ngang 0,6 giây, rồi hiện nhà mình.
- Bấm lại hoặc bấm "Về dãy trọ" thì quay về, nhớ vị trí khung nhìn hai bên.

**Trong Nhà mình:**
- Thanh trên giữ nguyên (tiền, giờ, nợ). Thêm **hạng + thanh Sang** ở chỗ uy tín khu phố.
- Thanh dưới đổi thành: **Về dãy trọ** · **Mua sắm** · **Thú cưng** · **Xe** · **Người làm** (từ nhà 2) · Cài đặt.
- Game **không dừng**. Dãy trọ có chuyện (người xem phòng tới, tình huống, khách tiệm chờ) thì hiện chip ở góc: "Có người xem phòng · Về". Tình huống vẫn bật hộp như thường.

**Cảnh nhà mình:**
- Kiểu nhà búp bê như dãy trọ: thấy bên trong, cắt mặt trước.
- Chủ trọ đi lại theo giờ: sáng tập thể dục / tưới cây, trưa ở góc làm việc, tối xem TV, khuya ngủ. Ngày chủ trọ ở dãy trọ thì đi vắng, chỉ có thú cưng và người làm.
- Từng món vẽ đúng cấp. Món đang trống (cấp 0) vẽ cái cũ hoặc chỗ trống mờ.

**Bấm vào một món trong cảnh → thẻ món:**
- Tên, cấp đang có, hình nhỏ cấp đang có.
- Danh sách các cấp cao hơn, mỗi cấp có: hình xem trước, giá, tiền mỗi tháng, tác dụng, +Sang. Cấp chưa đủ nhà thì khoá, ghi "Cần nhà phố".
- Nút **Mua**. Một bấm là xong; không đủ tiền thì nút xám, ghi còn thiếu bao nhiêu.

**Bảng Mua sắm** (danh mục cả nhà):
- Tab theo khu: Phòng ngủ, Bếp, Làm việc, Phòng khách, Phòng thờ, Phòng tắm, Phòng Cô Ba, Ban công, Giải trí, Gym, Nhà thông minh, Mặt tiền, Sân vườn.
- Lọc: **Mua được ngay** · **Rẻ nhất để lên hạng** (gợi ý 3 món nhiều Sang nhất trên mỗi đồng) · **Có tác dụng** (món ảnh hưởng lối chơi).
- Đầu bảng: tiền đang có, tiền nhà mình mỗi tháng, hạng + thanh Sang.
- Bảng không dừng game (`DTC.UI.live`), như mọi bảng khác.

**Bảng Nhà** (bấm vào mặt tiền hoặc nút trong Mua sắm):
- Cấp nhà hiện tại, cấp sau: giá, cần gì (chương), thời gian thi công.
- Nút Xây / Mua; lựa chọn vay chị Hằng nếu có.

**Thẻ thú cưng:**
- Chân dung, tên (bấm để đổi), độ thân, kỹ năng (đã mở / thân bao nhiêu thì mở).
- Đồ dùng 4 món với nút nâng; nút giữ mèo trong nhà; nút triệt sản.

**Thẻ xe:**
- Xe đang đi, các xe lên đời được, phụ kiện, biển số, tiền mỗi tháng.

**Điện thoại dọc:**
- Cảnh nhà mình cũng dùng `liftUi` / `fill` như dãy trọ.
- Thẻ món và bảng Mua sắm hiện dạng tấm kéo từ dưới lên.

## Kỹ thuật

**File mới** (theo 5 luật trong `docs/CAU-TRUC.md`):

```
data/home.js          cấp nhà (tiers), khu (rooms), món (slots: id, room, w, from, lv[{ name, price, monthly, from, fx }]),
                      vườn, mặt tiền, người làm, mốc hạng, tình huống 'nha-…', thoại
data/pets.js          loài, giá, tiền ăn, cần nhà, kỹ năng theo thân, đồ dùng, tên gợi ý
data/cars.js          xe máy, xe chở hàng, ô tô, phụ kiện, biển số
js/systems/home.js    mua / bán / cấp nhà / thi công / tiền tháng / Sang / hạng / tác dụng (fx) / tình huống hẹn
js/systems/pets.js    thú cưng: thân mỗi ngày, kỹ năng, chuyện thú cưng
js/systems/cars.js    xe: lên đời, phụ kiện, nhập hàng nhanh, gửi bãi, tác dụng
js/gfx/home-scene.js  vẽ cảnh nhà mình theo cấp nhà; chủ trọ, thú cưng, người làm đi lại
js/gfx/home-art.js    vẽ từng món theo cấp (code, không dùng ảnh); xem trước cho thẻ món
js/gfx/pet-sprites.js hình thú cưng (khung đứng, 2 khung đi, nằm), cùng kiểu viền màu như người
js/ui/home-panel.js   bảng Mua sắm, thẻ món, bảng Nhà
js/ui/pet-card.js     thẻ thú cưng
js/ui/car-card.js     thẻ xe
```

**Lưu** (`state.home`):

```js
state.home = {
  tier: 0,                       // cấp nhà 0–5
  owned: false,                  // Cô Ba sang tên chưa (đầu Chương 2); chưa thì không sửa / đập xây được
  build: null,                   // { to, doneM } khi đang thi công
  lv: { 'ng-giuong': 1, ... },   // cấp từng món (không có = 0)
  color: null,                   // màu sơn nhà (mt-son cấp 2)
  pets: [{ id, kind, name, bond, female, fixed, keepIn, gear: { bed, toy, wear, food }, since }],
  bike: 0, cargo: 0, car: 0,     // cấp xe máy / xe chở hàng / ô tô
  carParts: { lock, helmet, mod, plate },
  oldBike: 'kept' | 'sold' | null,
  staff: { giupViec: false, lamVuon: false, taiXe: false, baoVe: false },
  loan: null,                    // vay mua nhà chị Hằng
  rank: 1, sangBest: 0,          // hạng cao nhất đã lên (thưởng lên hạng một lần)
  petDay: {},                    // ngày cuối đã vuốt từng con
  log: [],                       // món đã mua (album "nhà mình qua các năm")
};
```

**Khung nhìn thứ hai:**
- `DTC.View.place = 'day' | 'home'`. Render gọi scene theo place; camera và bounds riêng cho từng place.
- Logic dãy trọ (người đi, tiệm, khách) **vẫn chạy** khi đang ở nhà mình, chỉ không vẽ.
- **Phải kiểm tra trước:** `people.js`, `shop-scene.js` có chỗ nào cập nhật nằm trong hàm vẽ không. Có thì tách ra trước khi làm Bước 0.

**Vẽ món:**
- Khoảng 60 món × 3–4 cấp ≈ 200 hình nhỏ. Vẽ bằng code trong `home-art.js`, chia theo khu, làm dần theo bước.
- Cấp cao dùng lại hình cấp thấp và thêm chi tiết (to hơn, viền vàng, đèn), để đỡ công.

**Không thêm biến toàn cục.** Đăng ký `DTC.module('Home' | 'Pets' | 'Cars')`, báo nhau bằng sự kiện:
- `home:buy`, `home:tier`, `home:rank`
- `pet:new`, `pet:bond`
- `car:buy`

**Hiệu năng:** cảnh nhà mình chỉ vẽ khi đang xem. Không thêm gì vào cảnh dãy trọ (`scene.js` không đổi).

**Thử nhanh** (thêm vào `js/dev/debug.js`):
- `?nha` (mở nhà mình, tiền nhiều)
- `?nha=3` (cấp nhà 3, đồ ngẫu nhiên)
- `?nha=5&full` (siêu VIP đầy đủ)
- `?thu=meo,cho` (có sẵn thú cưng)
- `?xe=3` (xe máy cấp 3)
- `?sang=600` (đặt điểm Sang)

## Các bước làm

Mỗi bước xong chơi thử được, rồi chờ người dùng bảo làm tiếp.

0. **Khung nhìn Nhà mình + nhà cũ Cô Ba.**
   - Nút Nhà mình ở thanh dưới, chuyển cảnh qua lại, logic dãy trọ vẫn chạy.
   - Cảnh xóm Hoa Sứ, cả căn nhà cũ của Cô Ba vẽ đồ cấp 0 (dột, mốc, cỏ dại). Chủ trọ ngủ / ngồi máy tính theo giờ. Bà Chín bán xôi trước cửa nhà bên cạnh buổi sáng.
   - Bước này nâng được 13 món: giường, làm mát, tủ, đèn, tranh, bếp nấu, đồ bếp, tủ lạnh, máy tính, bàn làm việc, chậu cây (v-chau), Thần Tài, an ninh. Các món khác hiện cấp 0, bấm vào ghi "sắp có".
   - nha-hang-xom, câu Cô Ba giải thích vì sao ở nhà cô.
   - Thẻ món, bảng Mua sắm bản đầu, Sang + hạng 1–3, nhóm sổ 'nha', tác dụng lv-may (người xem phòng).
   - Thử `?nha`.
1. **Mèo cam + thú cưng cơ bản.**
   - nha-meo-cam, thẻ thú cưng, vuốt, thân, đồ dùng, kỹ năng mèo (chuột, quầy).
   - Chào mào. Thân xóm bản đầu.
2. **Xe.**
   - Xe máy 0–4, ba gác, phụ kiện, biển số.
   - Xe đậu ở nhà mình; "chạy đi lấy liền"; ngập chết máy.
   - Cái giá của xe xịn (tăng giá −3, nha-muon-tien bản đầu).
3. **Phòng khách, phòng tắm, mặt tiền + sang tên + sửa nhà (nhà 1).**
   - Mọi món phòng khách, bếp đủ, phòng tắm, mặt tiền, bàn thờ.
   - nha-sang-ten đầu Chương 2, sửa nhà 40tr, gác lửng.
   - Chó ta (nha-cho-con), thỏ, rùa.
4. **Sân vườn.**
   - Toàn bộ món vườn tới nhà 1–2, rau / trứng vào tiệm, trái theo mùa, mai Tết.
   - Hồ cá, koi.
   - nha-hai-trai, nha-hai-trom, nha-lat-la.
5. **Nhà phố 2–3 tầng (nhà 2, 3).**
   - Thi công (không xin giấy), ở tạm nhà bà Chín; tiệc tân gia; vay chị Hằng nếu muốn.
   - Phòng thờ riêng, phòng làm việc, phòng Cô Ba (nha-coba-ve), ban công, sân thượng, nhà thông minh, điện mặt trời.
   - Chó becgie, corgi, vẹt.
   - Người làm (giúp việc, làm vườn). Ô tô cấp 1 + gửi bãi.
6. **Chuyện và hạng.**
   - Đủ tình huống còn lại, hạng 4–6, thoại theo hạng (kèm hot trend).
   - Chú Hai ganh, nha-tiktok, nha-xem-bong, nha-trom đầy đủ, Bán bớt đồ khi âm tiền.
7. **Biệt thự (nhà 4, 5).**
   - Gộp lô, vườn lớn, hồ bơi, giải trí, gym, thang máy, hồ bơi vô cực, hầm xe.
   - Ô tô 2–4, tài xế, bảo vệ.
8. **Hoàn thiện.**
   - Tab Tài sản / Thu chi đủ phần nhà mình; việc Cô Ba giao về nhà; chỉ dẫn + Sổ tay.
   - Thành tựu.
   - **Chạy bot cân tiền:** Chương 1 tiêu được khoảng 30% tiền dư nếu muốn; hạng 3 cuối Chương 1; nhà 1 giữa Chương 2; siêu VIP chỉ khi chơi tiếp lâu.

## Ngoài phạm vi

- Tự kéo thả, xoay, đặt món tự do trong nhà: chỉ có chỗ đặt cố định, như "nội thất theo bộ" của V2.
- Chủ trọ lấy vợ / chồng, có con, sống chung: chờ người dùng phát triển nhân vật chủ trọ. Đã chừa: phòng ngủ đôi, phòng trẻ em có thể thêm như khu mới.
- Tủ đồ quần áo của chủ trọ: đổi trang phục trên avatar. Nên làm cùng lúc phát triển nhân vật.
- Thăm nhà người chơi khác, khoe nhà lên mạng.
- Bán nhà mình, mua nhà ở khu khác. Chương 4 có dãy thứ hai, nhà mình vẫn ở xóm Hoa Sứ.

## Đã chốt với người dùng (10/12/2026)

Người dùng đọc kịch bản thấy ổn, sửa một điều: nhà của mình không cần xin giấy phép xây dựng.

1. **Vị trí:** cảnh riêng ở xóm Hoa Sứ (khu khác). Ở **nhà cũ của Cô Ba**; trả xong nợ Chương 1 thì Cô Ba sang tên, từ đó mới sửa và xây lại. (Lúc đầu định ở nhờ gác xép nhà bà Chín, người dùng thấy chủ dãy trọ mà ở nhờ gác thì không hợp lý nên đổi.)
2. **Ảnh hưởng lối chơi:** có, nhưng nhẹ, kèm cái giá phải trả (xe xịn mà tăng giá phòng thì người thuê giận hơn).
3. **Mở từ Chương 1:** nhà cũ Cô Ba (sắm đồ được, chưa sửa nhà), mèo cam, xe đến tay ga. Sửa nhà, xây lại từ Chương 2.
4. **Không dùng tên hãng thật** cho xe, TV, đồ điện.
5. **Xây nhà mình không xin giấy phép**, không cần uy tín khu phố.
6. **Nhà mình là cảnh riêng, không liên quan tới cảnh dãy trọ:** không vẽ gì của nhà mình ở hẻm 47, thú cưng và xe chỉ ở nhà mình, uy tín khu phố không đổi vì nhà mình. Chỉ còn vài con số nối qua (đăng tin, nhập hàng, Thần Tài, rau trứng, xe xịn khi tăng giá, mời người thuê qua tiệc).
7. **Giữ hết các con số nối qua dãy trọ** (người dùng chốt "giữ hết"): máy tính đăng tin → thêm người xem phòng, xe nhập hàng, vía Thần Tài → tiệm đông khách, rau / trứng nhà trồng cho tiệm, xe xịn khi tăng giá phòng, mời người thuê qua tiệc.

## Đã làm

- **Bước 0** (10/12/2026, nhánh `nha-minh`): data/home.js, js/systems/home.js, js/gfx/home-art.js (13 món, mỗi món 4–5 cấp), js/gfx/home-scene.js (xóm Hoa Sứ: nhà Cô Ba, nhà bà Chín bán xôi, nhà anh Lộc; chủ trọ đi theo giờ), js/ui/home-panel.js (nút Nhà mình, chuyển cảnh, bà Chín chào, thẻ món, bảng Mua sắm, Cô Ba gọi khi lên hạng). Render.where + Render.go(place): mỗi nơi lớp vẽ, khung nhìn riêng; main.js chỉ hỏi mô-đun cùng nơi khi bấm. Bản lưu v24 (state.home). Nối số: máy tính → người xem phòng (Home.viewMul), Thần Tài → khách tiệm ngày vía (Home.shopMul). Đồ cố định (salon, TV, bàn thờ, kệ bếp) bấm vào báo "sắp có". Thử `?nha`, `?nha=2`.
- **Bước 1** (10/12/2026): data/pets.js (mèo cam hẻm, mèo Anh, chào mào; đồ dùng 3 cấp theo loại thú; tình huống nha-meo-cam, nha-chuot, nha-thi-chim), js/systems/pets.js (thân mỗi ngày, vuốt mỗi ngày một lần, kỹ năng theo thân, tiền ăn cuối tháng nhóm 'nha', Sang, triệt sản, tự hẹn tình huống), js/gfx/pet-art.js (mèo 6 dáng viền theo màu, mèo cam thân 100 béo ra, chim, lồng + áo lồng, ổ, đồ chơi), js/gfx/pet-scene.js (mèo đi lại: cửa sổ, nóc tủ lạnh, salon cạnh chủ trọ, yên xe, nhà cây, ngủ ké chân giường; lồng chim treo trước sân, sáng hót), js/ui/pet-panel.js (nút Thú cưng, bảng, thẻ). Ông Tám xách lồng chim đi ngang 16–17 giờ, về 18:30–19:30. Thân xóm bản đầu: mốc 40 / 60 / 80 hiện trong Mua sắm, bà Chín biếu xôi sáng khi Thân xóm ≥ 60 (chỉ thoại). Chuột: 15% mỗi tháng (nhà cũ nhiều chuột, số trong kịch bản là 4%), đặt bẫy thì chắc chắn bị lại tháng sau. Thử `?thu=meo,anh,chim`, `?thu=meo:100`, `?thu=hoi`, `?thu=chuot`, `?thu=thichim:80`.
  - Thêm cùng ngày (người dùng muốn thú cưng phải mua, từ rẻ tới đắt): mèo vẽ lại đẹp hơn (lưới điểm ảnh, đầu nhìn thẳng); 19 loài: mèo ta mướp 300k, tam thể 500k, mèo cam (chỉ nhận nuôi), Xiêm 4tr, Anh 8tr, Ba Tư 12tr, Ai Cập không lông 25tr · chó ta vàng / chó mực 500k, vện 700k, Poodle 5tr, Corgi 15tr, Becgie 12tr (nhà phố), Husky 18tr / Golden 22tr (nhà sửa) · yến phụng 200k, chào mào 1,5tr, sáo nói 3tr, vẹt xám 20tr. Kỹ năng có fx: bắt chuột, giữ nhà (chữ), Thân xóm +1 mỗi tháng tới mức trần, Sang, hót, thi chim, biết nói (bấm lồng thì nói câu hot trend). Chó: chuồng ngoài sân (nằm đất / ổ nệm / chuồng gỗ / nhà gỗ mái ngói), theo chủ khi chủ ở nhà, canh cổng khi chủ vắng; đồ chơi chó; chó cái triệt sản được. Nhà cũ có 2 chỗ mỗi loại (2 góc mèo, 2 chuồng, 2 lồng: trước sân và treo trần phòng khách). Thử `?thu=cho,cho-golden,sao-noi:60`, `?thu=cho-husky:70,cho-corgi,meo-ta`.
- **Bước 2** (10/12/2026): data/garage.js, js/systems/garage.js, js/gfx/xe-art.js, js/ui/xe-panel.js (nút Xe). Xe máy 0–4 + xe điện (4b), xe ba gác / xe tải nhỏ (cần mở tiệm), phụ kiện khoá / mũ / dán-độ (mỗi cấp +Sang: khoá 1, mũ 1, độ 2; độ pô Thân xóm −2), biển số đẹp 35% khi mua xe mới (nha-bien-so: giữ / bán 5–20tr / đấu giá ngũ quý 40tr). Xe số cũ: không tính xăng (như trước giờ, cho Chương 1 khỏi đổi cân bằng); đổi xe thì hỏi nha-xe-cu (giữ +3 Sang, phủ bạt sau hè, không vẽ; hoặc bán 1tr). Xe đậu trong sân khi chủ trọ ở nhà, xe chở hàng đậu đầu xóm (mép trái); chủ trọ đội mũ khi đi ngang sân. "Chạy đi lấy liền" (Shop.rushOrder): món đang bán, 5–20 giờ, về sau 2 giờ, 20k xăng. Ngập lịch sử (events.js emit event:flood): xe số cũ 50% chết máy (nha-xe-ngap 150k). Cái giá xe xịn (xe ga cao cấp, xe điện, mô tô): tăng giá phòng −3 vui thêm + câu hot trend, nha-muon-tien 15% mỗi tháng (nghỉ 3 tháng; 3–10tr; cho mượn trả dần 3 tháng, 15% khất luôn; cho luôn +15 vui; từ chối −5), Dân văn phòng / Người nước ngoài mặc cả chỉ bớt 5% (thay vì 10%). Thêm nha-mat-guong (xe tay ga trở lên, khoá dưới cấp 2, 4% mỗi tháng). Ô tô để Bước 5 như kịch bản. Thử `?xe=3,bagac,do`, `?xe=bien`, `?xe=cu`, `?xe=muon`, `?xe=ngap`, `?xe=guong`.
- **Bước 3** (14/12/2026): bố cục nhà mới 4 khu (phòng khách, phòng ngủ, bếp, phòng tắm) + sân trước; 26 món mới (data/home.js, hình ở js/gfx/home-art.js): phòng khách pk-ghe / pk-tv / pk-ban / pk-tu / pk-den / pk-san / pk-cay / pk-tham / pk-dongho / pk-loa / pk-ca / pk-massage, bếp bep-tu / bep-an / bep-nuoc, phòng tắm wc-tam / wc-bon / wc-lav / wc-giat, bàn thờ tho-ongba (tháng 1 cúng ông bà), mặt tiền mt-cong / mt-son (cấp 2 chọn 8 màu, đổi màu 1tr) / mt-cua / mt-so / mt-hien / mt-nen. Đồ gắn vào nhà (sàn, tủ bếp, phòng tắm, cổng, cửa, sơn, mái hiên, nâng nền) có `from: 1`: chỉ mua khi nhà cấp 1. nha-sang-ten: từ Chương 2 Cô Ba gọi, cả hai lựa chọn đều sang tên + 2 Thân xóm; "Hứa sửa nhà đẹp cho cô về ở chơi" ghi `promise` (để nhà phố sau này có phòng Cô Ba). Sửa nhà 40tr, 1 tháng (Home.build; vẫn ở trong nhà, giàn giáo che bạt, bảng ĐANG SỬA NHÀ), xong đầu tháng sau bà Chín qua coi: hết dột / mốc, lát gạch, ô gió, gạch men phòng tắm, sân gạch đỏ, gác lửng trên phòng ngủ có cầu thang (máy tính + bàn dời lên gác). nha-on-ao: có loa thì mỗi tháng có thể bị ông Tám than (biếu trà 300k / mặc kệ −3 Thân xóm / bán loa hoàn 30%). nha-ngap: ngập lịch sử mà chưa nâng nền thì nước vô nhà 2–5tr (gọi thợ đủ tiền / tự dọn nửa tiền, bà Chín qua phụ +1 Thân xóm). Thú: anh Lộc cho chó ta con (nha-cho-con, từ Chương 2), thỏ 1tr mua ở tab Thỏ, rùa; bà Chín cho rùa (nha-rua, Thân xóm ≥ 60; rùa không có giới tính, không triệt sản, đi chậm); chuồng thỏ / thau rùa 4 cấp + đồ chơi + đèn sưởi rùa, đặt trước phòng ngủ. Khung nhìn bounds −132…422. Thử `?suanha`, `?suanha&nha=3&thu=tho,rua`, `?suanha=dang`, `?suanha=ten`, `?suanha=on`, `?suanha=ngap`, `?thu=chocon`, `?thu=ruahoi`.
- **Bản thử trong nhà nhìn từ trên xuống** (14/12/2026, người dùng chọn hướng B: ngoài xóm vẫn nhìn ngang, vào trong nhà nhìn từ trên; làm thử phòng khách trước, chưa chốt): data/inside.js, js/gfx/inside-art.js, js/gfx/inside-scene.js, place 'trong'. Nút Vào nhà / Ra sân / Bố trí. 14 món phòng khách + bàn thờ + Thần Tài vẽ lại nhìn từ trên, đủ cấp; kéo đồ theo ô, sofa / ghế massage xoay lên xuống, chỗ lưu ở state.home.layout. Chủ trọ thức thì ở phòng khách (ngày trong game chỉ 20 giây nên không chạy theo lịch ngoài xóm), ngồi sofa thì TV mở; mèo đi lại, lên sofa, ngủ thảm. Thử `?trong`, `?trong&suanha&nha=3&thu=meo,anh&gio=17`.
- **Trong nhà đủ 4 phòng** (14/12/2026, người dùng duyệt bản thử phòng khách): phòng khách → phòng ngủ (cả góc làm việc) → bếp → phòng tắm nằm cạnh nhau, mỗi phòng một ô cửa thông; kéo đồ chỉ trong phòng của món. Món phòng ngủ, góc làm việc, bếp, phòng tắm vẽ lại nhìn từ trên ở js/gfx/inside-art-rooms.js, đủ cấp; bếp nấu, đồ bếp, máy tính đặt trên tủ bếp / bàn làm việc, dời theo. Chủ trọ làm việc nhà theo giờ (sáng rửa mặt, tắm; ngày ngồi máy tính; chiều nấu, ăn; tối xem TV; khuya ngủ), mèo ngủ trên giường. Sau bước này: vẽ lại đồ chi tiết, đẹp hơn (người dùng dặn).
- **Vẽ lại đồ trong nhà** (14/12/2026): khối hộp bo góc, mép bắt sáng, bóng ngả phải; vân gỗ, vải lấm tấm, nệm từng miếng, tay nắm, lóe kính; thêm đồ nhỏ (gối ôm, sách, ly, chén cơm, đĩa rau cá, thớt, ống đũa, xà bông, cuộn giấy, nồi đang nấu có hơi). Hình từng cấp khớp tên món (thùng xốp đựng đá, bếp cồn, lò vi sóng + nồi chiên, máy rửa chén + máy nấu…). Xem hết ở tools/do-trong-nha.html. Thử `?trong&nha=1&thu=meo&gio=23`, `?trong&suanha&nha=4&gio=18`.
- **Sàn từng phòng** (14/12/2026, người dùng muốn mua thêm sàn): ngoài pk-san có thêm ng-san (Gạch bông cũ → Gạch men 2tr → Sàn gỗ công nghiệp 6tr → Sàn gỗ tự nhiên 18tr → Thảm lông cừu trải kín 45tr, nhà 3), bep-san (→ Gạch men chống trơn 2tr → Gạch giả gỗ 5tr → Gạch bông mới hoa văn 12tr → Đá granite đen bóng 35tr, nhà 3), wc-san (Xi măng loang → Gạch mosaic 1,5tr → Gạch nhám chống trơn 4tr → Đá cuội 12tr → Đá cẩm thạch sưởi sàn 35tr + 100k/tháng, nhà 3); Sang ×2 / ×2 / ×1; từ cấp 1 cần nhà cấp 1. Sửa nhà xong thì sàn nào còn cấp 0 (cả phòng khách) lên gạch men miễn phí. Bấm sàn trong nhà mở thẻ món. Xem ở tools/do-trong-nha.html.
- **Ngăn kéo Sắm đồ** (14/12/2026, người dùng gửi ảnh bảng xây dựng của game quán net, thấy kiểu đó dễ nhìn; làm cách riêng, không chép): nút Mua sắm ở nhà giờ mở ngăn kéo dưới màn hình (js/ui/home-build.js), vừa nhìn nhà vừa mua: tab theo khu, hàng thẻ hình to + giá + Sang, bấm thẻ ra các cấp để mua thẳng; trong nhà có nút Di chuyển kéo đồ. Mở ngăn kéo thì tự thu nhỏ cho thấy cả nhà, đóng thì trả lại. Bảng đầy đủ cũ (hạng nhà, sửa / xây nhà, Thân xóm) mở bằng nút Nhà & hạng.
- **Thêm 12 món** (14/12/2026, người dùng muốn đồ dùng đa dạng hơn; chỉ thấy khi Vào nhà, cảnh nhìn ngang không vẽ; hình ở js/gfx/inside-art-more.js): phòng khách pk-ke-giay (kệ nhựa 150k → tủ thông minh khử mùi 15tr), pk-quat (quạt đứng 400k → quạt không cánh 12tr), pk-tranh (chữ Phúc 300k → bộ ba sơn mài khảm trai 35tr), pk-vong (võng xếp 350k → ghế treo trứng mây 12tr); phòng ngủ ng-dau (ghế nhựa 50k → tủ sạc không dây 3,5tr), ng-sach (kệ nhựa 200k → tủ gỗ óc chó + đèn đọc 20tr), ng-guong (300k → gương led 5tr); bếp bep-ke (thanh inox 300k → tủ treo kính có đèn 5tr), bep-lo (lò mini 900k → tủ lò âm tường 40tr), bep-rac (thùng sơn cũ → thùng cảm ứng 2tr); phòng tắm wc-ke (kệ dán 80k → tủ gương có đèn 4tr), wc-tham (thảm vải 50k → thảm gỗ tre 1,2tr). Phòng rộng thêm cho đủ chỗ: phòng khách 14 ô, phòng ngủ 9, bếp 9, phòng tắm 6.
- **Bước 4: Sân vườn** (14/12/2026): sân trước làm thành khu đầu tiên của cảnh Vào nhà (nhìn từ trên, phòng 'san' 8 × 7 ô bên trái phòng khách: trời + tường rào phía sau, cổng ở rào trái ra ngõ, cửa chính giữa sân và phòng khách); cảnh nhìn ngang ngoài xóm giữ nguyên (sân nhìn ngang quá hẹp). Nhà cũ: sân đất, cỏ dại mọc ở ô trống; sửa nhà xong: lối đi gạch tàu, rào sơn mới. 10 món (data/home.js, hình js/gfx/inside-art-garden.js, đủ cấp như bảng trên; cấp cần nhà 2–4 vẫn có hình): v-rau, v-cay, v-hoa, v-mai, v-ho, v-ngoi (chủ trọ ra ngồi chiều), v-ga (gà mổ thóc), v-den (đèn dây / năng lượng mặt trời treo rào, đèn trụ; tối thì sáng), v-loi (nền sân; bấm nền sân mở thẻ). Sân 4 chỗ ở nhà 0–1 (`yard.spots`; rau, cây, hoa, mai, hồ, chỗ ngồi, chuồng gà mỗi món một chỗ), hết chỗ thì khoá; thêm nút **Dẹp bỏ** (bấm hai lần, bán ve chai 10%) để đổi món. Tiền chăm 50k mỗi món cây / hồ cuối tháng. Rau, trứng: món riêng 'raunha' (8k/bó, để 3 ngày) và 'trungta' (6k/quả, để 8 ngày) trong data/shop.js, mỗi sáng tự lên kệ (rổ tre trước tiệm), không nhập được, lời trọn; chưa mở tiệm thì vào giỏ (tối đa 3 ngày), biếu cả dãy từ thẻ món (vui một lần mỗi 3 ngày); mở tiệm thì giỏ lên kệ. Bảng tiệm có mục Hàng nhà trồng. Trái: xoài tháng 4 (cây cấp 2–3), mít tháng 6 và vú sữa Tết (cấp 3): nha-hai-trai (biếu dãy +3 vui / chia xóm +4 Thân xóm / bán bà Chín 1–3tr / để ăn); xoài mà cổng dưới cấp 2 thì 60% có nha-hai-trom trước đó (la −2 / mời hái +3 mà mất mùa / làm cổng xếp inox, nhà chưa sửa thì không làm được). Mai: thuê chậu 1tr chỉ tháng 12–1, luôn nở, đầu tháng 2 trả chậu; chậu của mình rằm tháng Chạp có nha-lat-la (đúng / trễ / sớm), Tết nở đúng thì Thân xóm +5 + Cô Ba khen; hình mai đổi theo tháng (lá xanh, lặt xong còn nụ, Tết nở vàng có bao lì xì). Cá koi (Thú cưng, cần hồ cấp 3 = nhà 2) để Bước 5 cùng nhà phố. Thử `?vuon`, `?vuon=2&tiem`, `?vuon=rau:3,cay:3,hoa:4,mai:3,ho:4,ngoi:4,ga:2,den:3,loi:3&suanha`, `?vuon=trai`, `?vuon=trom&suanha`, `?vuon=lat`, `?vuon=tet&thang=6`, xem hình ở tools/do-trong-nha.html?phong=san&thang=1.
- **Bước 5A: Nhà phố 2 tầng** (14/12/2026; chia Bước 5 thành 5A nhà phố 2 tầng · 5B nhà 3 tầng + sân thượng · 5C người làm, ô tô, cá koi): cấp nhà 2 mở từ tháng thứ 6 Chương 2 (`tiers[2].open`), 280tr, 3 tháng, đập xây lại (`rebuild`): đồ gửi bà Chín giữ nguyên cấp, không vào nhà được, cảnh ngoài xóm thành công trường lên dần theo tháng (cột → sàn lầu + tường gạch → lầu 1, giàn giáo, lưới xanh, bảng ĐANG XÂY NHÀ). Thiếu tiền thì nút **Vay chị Hằng**: tự bỏ ít nhất 30%, chừa lại 20tr tiền mặt nếu dư, phần còn lại cộng vào nợ ngân hàng (trả 5tr/tháng như nợ cũ). Xây xong: bà Chín qua coi + hẹn **nha-tan-gia** (tiệc nhỏ 2tr người thuê +3 / tiệc lớn 6tr + 500k mỗi chỗ ngồi thêm theo bàn ăn, người thuê +5, Thân xóm +8 / thôi khỏi); tối hôm tiệc bày bàn, dây đèn ngoài hẻm. Cảnh ngoài xóm nhà phố vẽ mặt tiền 2 tầng (js/gfx/home-pho.js): sơn theo mt-son, cửa chính nhìn thẳng theo mt-cua, cửa sổ sáng đèn phòng có người, ô gió phòng thờ đỏ ban đêm, ban công (giàn phơi, chỗ ngồi, cây), bồn nước, pin mặt trời; chủ trọ ở trong không thấy, tối 20–21 giờ ra ban công ngồi (có st-ngoi); bấm tầng trệt / lầu 1 vào đúng tầng, bấm mái mở mục Nhà. Trong nhà 2 tầng (data/inside.js `plans`: 'cu' cấp 0–1, 'pho' cấp 2–5): tầng trệt sân 10 ô, phòng khách 12, cầu thang, bếp, phòng tắm; lầu 1 ban công, phòng ngủ, cầu thang, phòng làm việc (bàn, máy tính dời lên), phòng Cô Ba, phòng thờ (bàn thờ ông bà dời lên); nút **Lên lầu / Xuống** ở thanh dưới hoặc bấm cầu thang; chủ trọ đi cầu thang đổi tầng. Món mới (data/home.js, hình js/gfx/inside-art-pho.js): lv-ghe, lv-sach, lv-ket, tho-hoanh, tho-don, pcb-giuong / pcb-mat / pcb-trang / pcb-tu, st-phoi / st-ngoi / st-cay, tm-nha, tm-dien (pin mặt trời giảm 40% / 80% tiền điện đồ dùng). **Cô Ba về chơi** (nha-coba-ve, tháng 4 và Tết khi đã có nhà phố): đón xe máy hoặc đặt xe 300k, ở 3 ngày (ngủ giường phòng Cô Ba, ban ngày ngồi sân, tối ra ban công), lời khen theo phòng Cô Ba + bếp + ghế massage + cấp nhà, Thân xóm +2, Tết lì xì 200k × tổng cấp phòng Cô Ba (tối đa 1,6tr). Thú cưng ở nhà phố: mèo ở hiên, ban công, yên xe; lồng chim thứ hai treo ban công. Thử `?nhapho`, `?nhapho&nha=2&gio=20`, `?nhapho&trong`, `?chuong=2&nhapho=xay`, `?nhapho=dang`, `?nhapho=tangia&ngay=3`, `?nhapho=coba&ngay=3`, `?nhapho=o`.
- **Bước 5B: Nhà phố 3 tầng + sân thượng** (14/12/2026): cấp nhà 3 mở khi hết Chương 2 (`tiers[3].open: { done: 2 }`), 180tr, 2 tháng, **không đập nhà**: vẫn vào nhà được, cảnh ngoài xóm thấy công trường trên mái (cột, tường gạch lầu 2, giàn giáo, lưới xanh, bảng ĐANG XÂY LẦU). Vay chị Hằng được từ nhà phố trở lên (`Home.canLoan(n)`: n ≥ 2). Xong: thông báo `pho3.done / rooms`, lại hẹn tân gia. Trong nhà (data/inside.js plan 'pho3', `base: 'pho'` dùng lại chỗ món của 'pho'): lầu 1 thêm **phòng thay đồ** (tủ đồ ng-tu dời qua), cầu thang lầu 1 `stairs: 'both'` (bấm nửa trái lên, nửa phải xuống); lầu 2 **sân thượng** (`roof: true`, nền là bồn nước + pin mặt trời; vườn rau v-rau dời lên, không chiếm chỗ sân nữa: slot `roof: 3`, `Home.inYard`), **phòng giặt** (máy giặt dời lên), cầu thang, **phòng thờ** (dời lên tầng trên cùng). Sân trước 8 chỗ. Món mới (hình js/gfx/inside-art-pho3.js): st-mai mái che (bạt / giàn gỗ dây leo / mái kính lùa, mưa tự đóng), st-nuong góc nướng (lò than / bếp gas / quầy bar; tiệc thêm 4 chỗ `party.grill`), td-guong bàn trang điểm, td-dao kệ phụ kiện, giat-ke kệ giặt, giat-ui bàn ủi / tủ hấp. Nút Lên lầu đi lần lượt 1 → 2 → 3, ở tầng trên cùng thành Xuống trệt. Ngoài xóm (home-pho.js `up()`, `UP` = 50): lầu 2 trái sân thượng lộ thiên (lan can, mái che, góc nướng có khói buổi tối, thùng rau), phải phòng giặt + phòng thờ (ô gió đỏ), bồn nước / pin mặt trời (5 tấm) / ăng-ten dời lên mái lầu 2; chỗ ô gió cũ ở lầu 1 thành cửa sổ phòng thay đồ; khung nhìn cao thêm (render.js hỏi `HomePho.topY()`); bấm lầu 2 vào tầng 3; tối 19–20:30 ngày chẵn chủ trọ lên sân thượng nướng (có st-nuong). Thử `?nhapho=3`, `?nhapho=3&trong`, `?chuong=2&nhapho=xay3&tien=80000000`, `?nhapho=dang3`, `?nhapho=tangia3&ngay=3`.
- **Bước 5C: Người làm, ô tô, cá koi** (14/12/2026): **người làm** (data/helpers.js, js/systems/helpers.js, js/ui/helper-panel.js; nút Người làm ở thanh dưới từ nhà phố): dì Hai giúp việc 5tr/tháng (7–17 giờ; tiệc ở nhà ×0,7, thú cưng +1 thân mỗi ngày, Cô Ba về chơi +2 điểm và có câu dì Hai nấu), chú Sáu làm vườn 2tr/tháng (6–9 và 15:30–17:30; Home.care = 0, mỗi món vườn +1 Sang, rau / trứng / trái ×1,3). Lương trả cuối tháng theo số ngày làm như bé Ngân; Cho nghỉ (bấm 2 lần) trả ngày đã làm trừ tiền ứng. Tình huống nha-di-hai-tet (tháng 1: cho nghỉ 5 ngày có lương + lì xì 1tr (Thân xóm +2) / có lương / không lương) và nha-di-hai-ung (có dì Hai từ 2 tháng, 12% mỗi tháng, cách 6 tháng: ứng 2–4tr trừ dần 2 tháng / cho luôn (Thân xóm +1) / từ chối). Trong nhà họ đi làm theo giờ: dì Hai nấu bếp, quét nhà (cầm chổi), giặt, ủi, lau kệ, tưới cây; chú Sáu cầm bình tưới đi chăm từng món vườn / sân thượng; bấm vào thì nói một câu. Ngoài xóm chú Sáu đứng tưới ở sân trước. **Ô tô** (data/garage.js `car`, Garage.buyCar / sellCar / hasCar / carMonthly): ô tô cũ 4 chỗ 150tr mở Chương 2, xăng 1tr + gửi bãi 1,5tr/tháng, +30 Sang, tính là xe xịn (cái giá xe xịn); sedan / SUV / xe Đức để bước biệt thự. Bãi xe đầu xóm (home-scene.js `lot`, bên trái nhà hàng xóm, mái tôn, bảng BÃI XE), bấm xe mở bảng Xe. Lựa chọn tình huống có `car: {…}` thay nhãn / hiệu ứng khi có ô tô (situations.js `variant`): nha-coba-ve 'Lái ô tô ra sân bay đón cô' (+2 điểm, Tết lì xì thêm 500k), sp-mai-om chở bé đi viện (không tốn tiền, vui hơn), life-co-con mừng bé. **Cá** (data/pets.js kind 'ca', tab Cá): cá koi đàn 5 con 10tr (cần hồ cá v-ho cấp 3; thân 50 +5 Sang, thân 100 hàng xóm ghé ngắm khi hồ cấp 4), cá rồng đỏ 60tr (cần pk-ca cấp 3, nhà 3 tầng; +15 / +10 Sang); không vuốt, bấm Xem → Cho cá ăn; hạ cấp hồ / bể thì cá đi (pet:gone). Hồ ngoài sân có koi thì vẽ koi, bể phòng khách cấp 3 có cá rồng bơi. Tài xế, bảo vệ, ô tô 2–4 để Bước 7 biệt thự. Thử `?nguoilam`, `?nguoilam=hai`, `?nguoilam=sau`, `?nguoilam=tet&ngay=3`, `?nguoilam=ung&ngay=3`, `?xe=oto`, `?xe=oto,cobaoto&ngay=3`, `?thu=ca-koi,ca-rong&nhapho=3&nha=3&trong`.
- **Thú cưng trong cảnh Vào nhà** (14/12/2026, người dùng muốn thú cưng đi cả trong nhà lẫn ngoài sân): js/gfx/inside-scene.js giờ có đủ chó, thỏ, rùa (chỉ ở tầng có sân), mèo ở mọi tầng. Chó theo chủ, canh cổng, lòng vòng sân, tối nằm cổng (thân ≥ 60 và chủ ngủ thì nằm cạnh giường); thỏ nhảy quanh sân, có lúc vô nhà; rùa bò chậm gần chỗ cũ, tối rụt cổ; mèo ban ngày hay ra sân phơi nắng. Lồng chim treo trên rào sân sát vách nhà (tối trùm áo lồng nếu có). Bấm con nào cũng vuốt / mở thẻ. Thử `?suanha&nha=3&trong&thu=meo,cho-corgi,tho,rua,chao-mao`, `?nhapho=3&trong&thu=cho-golden,cho-ta,tho,vet-xam`.
- **Bước 6: Chuyện và hạng** (14/12/2026): data/home-story.js + js/systems/home-story.js (mô-đun HomeStory, state.home.story) + js/ui/home-story-ui.js. Tình huống (chữ {chuyen:…}, hệ quả { story: … }): **nha-trom** (từ nhà 1, 3%/tháng; bắt được = an ninh mt-an 0 / 30 / 60 / 90 / 100% + chó có kỹ năng Giữ nhà 25% + Thân xóm ≥ 40 thêm 10% + tm-nha cấp 4 thêm 10% + lựa chọn: la lớn 10%, nhắn anh Lộc 20% (Thân xóm < 40 thì anh ngủ quên), nằm im 0; bắt được Thân xóm +3; không thì mất 10% tiền mặt tối đa 5tr, két lv-ket cấp 1 giữ nửa, cấp 2+ giữ hết), **nha-tiktok** (hạng Khá giả, mỗi năm tối đa một lần, 30%: nhắc tên dãy trọ → Home.viewMul × 1,2 trong 2 tháng / quay nhà thôi Thân xóm +2 / không), **nha-xem-bong** (tháng 12, pk-tv cấp 2+: mời cả dãy 500k vui +4, Hay nhậu +8 / rủ xóm 300k Thân xóm +3 / xem một mình), **nha-thu-y** (5% mỗi con không phải cá: thú y 15% giá con trong 500k–3tr, thân +5 / để theo dõi thân −10, 50% khỏi, không thì tháng sau hỏi lại), **nha-lac** (chó, cổng dưới cấp 2, 3%: tự tìm thân +5 / nhờ anh Lộc Thân xóm +2 / Zalo thân −5), **nha-meo-de** (mèo cái chưa triệt sản từ 3 tháng, 8%, mỗi con một lần, 4 con: cho người thuê (Nuôi mèo +10, Dị ứng −5) / giữ hết theo chỗ trống, cùng loài mẹ / trạm cứu hộ), **nha-vet-noi** (sáo / vẹt biết nói + TV hoặc loa, 25%, cách 6 tháng: dạy lại câu khác / để vậy Thân xóm +2 mà Cô Ba về chơi sẽ la, Home.cobaVisit hỏi HomeStory.vetScold), **nha-chu-hai** (Trọ Xanh mở + hạng Khá giả, 30%, cách 6 tháng: mời trà 300k quan hệ +2 / đăng giá rõ ràng người thuê +2 / kệ: mất 1 người xem phòng). Người thuê nhắc nhà mình theo hạng (50% mỗi tháng từ hạng Ấm cúng, 'story:talk' toast; câu trend ở data/lines-trend.js kind 'nhaHang2'–'nhaHang5'); hộp lên hạng thêm lời bà Chín (Sang chảnh), ông Tám (Siêu VIP). Lên **Siêu VIP** lần đầu: hôm sau cắt cảnh trong game (về cảnh Nhà mình, Game.hold 'vip', hai vạch đen + chữ, khung nhìn lướt từ bãi xe qua nhà, taxi đỗ, Cô Ba kéo va li tới cổng; chạm sang khung, Bỏ qua), xong Cô Ba ở chơi 3 ngày + danh hiệu **Đại gia xóm Hoa Sứ** (hiện trong Nhà & hạng). Âm tiền: bảng cuối tháng có nút **Bán bớt đồ** (món đắt nhất, 50% giá). Ô tô mà tăng giá phòng: câu carRaise. Hồ bơi (nha-boi) để Bước 7. Thử `?chuyen=trom`, `?chuyen=trom,camera,ket,cho`, `?chuyen=tiktok`, `?chuyen=bong`, `?chuyen=thuy`, `?chuyen=lac`, `?chuyen=meode`, `?chuyen=vet`, `?chuyen=chuhai`, `?chuyen=vip&nhapho=3&gio=16`, `?chuyen=ban&nha=3` (âm tiền, tới cuối tháng thấy nút Bán bớt đồ).
- **Bước 7A: Biệt thự sân vườn** (15/12/2026). Bước 7 chia ba: 7A biệt thự sân vườn (nhà 4) · 7B biệt thự siêu VIP (nhà 5: thang máy, hồ bơi vô cực, hầm xe, rạp phim) · 7C ô tô 2–4, tài xế, bảo vệ. **Lô đất** trống giữa nhà anh Lộc và sân nhà mình (nhà anh Lộc, bãi xe, đường ông Tám dời trái): tôn rào, cỏ dại, bảng CHÍNH CHỦ BÁN ĐẤT; nhà 3 tầng xong thì Mua lô đất 400tr (vay chị Hằng được), sang tên 3 ngày (bảng ĐANG SANG TÊN, state.home.lot { at, done }, 'home:lot'), xong mới mở nút Xây biệt thự 600tr, 4 tháng, đập nhà (ở tạm nhà bà Chín); công trường hai lô, cần cẩu tháp, container, bảng ĐANG XÂY BIỆT THỰ. Ngoài xóm (js/gfx/home-villa.js, DTC.HomeVilla): mặt tiền 3 tầng sơn kem + đế đá, vách kính phòng khách, sảnh cột, ban công kính, cửa sổ phòng giải trí đổi màu 19–23 giờ, mái Thái lầu 2 + pin; vườn: cỏ, lối xe, mái che đậu ô tô (Home.garage: hết phí gửi bãi), cây, hồ bơi, sân chơi, tiểu cảnh; rào trắng song sắt, cổng lớn có đèn. Trong nhà plan 'biet' (`base: 'pho3'`, itemOf đi theo chuỗi base): sân 18 ô; lầu 1 thêm phòng giải trí 13 ô; lầu 2 thêm phòng gym 10 ô (js/gfx/inside-art-villa.js). 11 món mới (data/home.js, `from: 4`, cấp cao nhất một số món `from: 5`): v-boi hồ bơi (150tr / 300tr, nước 800k–1,2tr/tháng), v-choi sân chơi (Thân xóm +1 mỗi tháng tới 80), v-tieu tiểu cảnh, gt-game, gt-karaoke (cấp 2+ cách âm: hết nha-on-ao), gt-bida, gt-chieu (treo tường), gt-bar, gym-chay, gym-ta, gym-xong. Phòng giải trí: mỗi món `fun` +2 vui (tối đa +6, streamer / sinh viên ×2) cộng vào tiệc tân gia, xem bóng đá, mời bơi ({ home: 'fun' }, chữ {nha:vui}). **nha-boi** (v-boi cấp 2+, tháng 4–6, 50% mỗi tháng, mỗi mùa hè một lần, poolY): mời cả dãy 300k vui +4 (+ phòng giải trí) / rủ con nít Thân xóm +3 / bơi một mình. Chủ trọ sáng chạy bộ, nâng tạ; tối chơi game, bida, quầy bar. Thử `?bietthu`, `?bietthu&trong&gio=19`, `?bietthu=lo`, `?bietthu=sang`, `?bietthu=xay`, `?bietthu=dang`, `?bietthu=boi&ngay=4`, `?bietthu=tangia&ngay=3`.
- **Bước 7B: Biệt thự siêu VIP** (15/12/2026). tiers[5] mở khi có biệt thự (chưa có Chương 4), 800tr, 3 tháng, không đập nhà (vẫn ở trong), vay chị Hằng được. Ngoài xóm (home-villa.js `vip`, `vipSite`): lối xuống tầng hầm thay mái che (cửa cuốn, bảng HẦM XE; ô tô không vẽ ngoài nữa), giếng thang máy kính giữa mặt tiền (SHAFT x 196–212, cabin chạy lên xuống dừng từng tầng), hồ bơi vô cực thay lan can sân thượng (nước tràn mép), đèn LED viền tầng ban đêm, tiệc sân thượng (party.sky: dây đèn, khách); đang nâng cấp: máy đào trong vườn, giàn giáo quanh giếng thang, bảng ĐANG NÂNG CẤP SIÊU VIP. Trong nhà plan 'vip' (`base: 'biet'`): tầng hầm n 0 (`under`: dốc lên ngõ bên trái; `bays`: 4 ô đậu, ô tô đang có đậu ô 1, Bước 7C thêm `state.home.xe.cars`), mỗi tầng thêm phòng 'lift' 2 cột cạnh cầu thang (giếng trống có ván che; món tm-lift `fixed` không kéo; bấm cabin hoặc nút Thang máy → hộp chọn tầng #lift-pop, không dừng game), tầng trệt cầu thang hai chiều (xuống hầm), nút đổi tầng không có thang: trệt → lầu → … → hầm → trệt. Món mới (from 5): st-boi hồ bơi vô cực 300tr +1,5tr/tháng, tm-lift thang máy kính 400tr (Cô Ba về +2 điểm, có câu riêng), ham-san sàn hầm (bê tông · epoxy 15tr · đá mài LED 50tr), ham-ruou hầm rượu (kệ gỗ 20tr · tủ kính 80tr, `fun`), ham-rua góc rửa xe. Hình js/gfx/inside-art-vip.js. Home.carSlots (biệt thự 2, siêu VIP 4), Home.basement, Home.lift. Hồ vô cực: nha-boi cũng hỏi; **nha-tiec-thuong** (tháng 3–9, 35%, cách 4 tháng, state.home.skyM): tiệc lớn 8tr vui +6, Thân xóm +4 / tiệc nhỏ 3tr vui +4 (đều + phòng giải trí) / ngồi một mình; nha-tiktok 60% thay 30%. Thử `?sieuvip`, `?sieuvip&trong&xe=oto&gio=21`, `?sieuvip=gieng&trong`, `?sieuvip=xay`, `?sieuvip=dang`, `?sieuvip=tiec&ngay=4`, `?sieuvip=tangia&ngay=3`.
- **Bước 7C: Ô tô 2–4, tài xế, bảo vệ** (15/12/2026). data/garage.js car: bỏ `soon`, sedan / SUV / xe Đức mở khi xong Chương 2 (ch 3), thêm `call` (tên gọi trong câu), `full` 'Hết chỗ đậu'. Nhiều ô tô: `state.home.xe.cars` (tăng dần, ván cũ tự chuyển từ `car`), `car` = xe tốt nhất; chỗ đậu Home.carSlots (bãi 1, biệt thự 2, siêu VIP 4). Garage.carSwap / carCheck / buyCar (còn chỗ: mua thêm; hết chỗ: đổi, bán lại xe rẻ nhất 30%, xe mới rẻ hơn xe đó thì 'Hết chỗ đậu') / sellCar(i) / owns / cars / parking (chưa có gara và không có tài xế) / carMonthly (cộng xăng mọi xe); Sang cộng mọi xe. Hình (js/gfx/xe-art.js): sedan trắng ngọc mui vuốt, SUV đen thân cao 3 hàng kính + giá nóc, xe Đức xanh đêm capo dài, nẹp mạ, mâm căm; dưới hầm dùng màu CAR_C sẵn có. Ngoài xóm: bãi đầu xóm xe dài lùi trái; biệt thự xe thứ hai đậu lùi sau. Bảng Xe: mục "Ô tô (n/chỗ đậu)", mỗi xe Mua / Đổi (ghi xe bị bán) / Bán; mua thêm xe không có câu người thuê. Người làm (data/helpers.js): **anh Tài tài xế** 8tr (look anhTai, `car: true` cần ô tô, giờ 6:30–18): Garage.parking = false, lựa chọn có `car.hospital` (life-co-con, sp-mai-om) thêm "(anh Tài lái)" +4 vui (situations.js variant, data.helpers.driver), Cô Ba về +2 (Helpers.driverScore) và câu riêng; bán chiếc cuối thì tự nghỉ (helpers.js nghe xe:change). **Chú Hùng bảo vệ** 7tr (look chuHung, nhà 4, giờ 18–6): Helpers.guard → nha-trom bắt được hết, câu riêng. Trong nhà (inside-scene HACT / HZONE): anh Tài lau xe dưới hầm (chỉ ở tầng hầm), chú Hùng đi tuần sân trước, đèn pin ban đêm; ngoài xóm: anh Tài đứng cạnh ô tô (bãi / mái che) cầm khăn, chú Hùng đứng cạnh cổng biệt thự rọi đèn pin. Bảng Người làm: ca đêm ghi 18:00–6:00. Thử `?xe7c`, `?xe7c&bietthu&gio=21`, `?xe7c&sieuvip&trong`, `?chuong=2&xe7c=mua&bietthu`, `?xe7c=vien&ngay=3`, `?xe7c=trom&bietthu`, `?xe7c=coba&bietthu&ngay=3`.
- **Bước 8A: Quản lý phần nhà mình + việc Cô Ba giao** (15/12/2026). Bước 8 chia: 8A Tài sản / Thu chi / việc Cô Ba giao về nhà · 8B chỉ dẫn + Sổ tay · 8C thành tựu · 8D chạy bot cân tiền. Sổ thu chi: Economy.add nhận cat 'nha.xxx' (dòng sổ có `sub`), các khoản nhà mình gắn nhóm: xay (cấp nhà, lô đất), do (sắm / bán đồ, sơn, bán bớt đồ), xe, thu (thú cưng, thú y), nguoi (lương, lì xì, ứng dì Hai), song (điện nước đồ dùng, chăm vườn, bán trái), vui (tiệc, Cô Ba, trộm, xem bóng, ngập); cuối tháng history ghi `nha` (Economy.subBreakdown). Tab Thu chi: dưới dòng Nhà mình hiện từng nhóm. Tài sản (Profile.balance): Nhà mình ở xóm Hoa Sứ = Home.houseValue (data.home.worth: nhà cũ + đất 200tr khi đã sang tên + giá các cấp đã / đang xây + lô đất), đồ đạc (như cũ), Xe cộ = Garage.value (bán lại 30% xe máy, xe chở hàng, mọi ô tô + biển đẹp giá thấp nhất), Người thuê đang mượn = Garage.lent; đang nợ thêm Lương người làm tháng này = Helpers.owed (tiền vay chị Hằng vẫn nằm trong nợ ngân hàng). Mục Nhà mình 8 ô: Căn nhà, Hạng nhà (còn bao nhiêu Sang lên hạng), Đồ trong nhà (n/99 món), Xe, Thú cưng, Người làm, Tiền nhà mỗi tháng (đồ dùng / xe / thú / người làm), Thân xóm; bấm mở bảng. Tổng quan: ô Nhà mình. Việc Cô Ba giao (data/tasks.js side): chain thêm nha-sam-1, nha-vuot; pool thêm p-nha-sam, p-nha-sang, p-nha-xom, p-nha-vuot, p-nha-thu, p-nha-xe (tasks.js: NOW sang / xom / pets, COUNT home:buy / pet:pet / pet:new / xe:change / xe:car, NEED home / homeSet / pet / petRoom). Thử `?nhapho=3&xe=3,oto&thu=meo,cho&nguoilam` rồi bấm avatar.
- **Bước 8B: chỉ dẫn + Sổ tay** (15/12/2026). Chỉ dẫn mới (data/tips.js tips, js/ui/tips.js WHEN, chỉ nhắn khi đang ở nhà / trong nhà, trừ xe và sang tên): nha-minh (lần đầu về nhà), nha-trong (lần đầu Vào nhà: Bố trí kéo đồ, đổi tầng), nha-sang-ten (home:owned), nha-pho (nhà cấp 1 mà đủ điều kiện xây nhà phố), nha-lo-dat (nhà 3 tầng mà mua được lô đất), nha-thu (có thú cưng đầu tiên), nha-xe (xe:change mua xe máy / ô tô), nha-nguoi (từ nhà phố mà chưa thuê ai). Sổ tay thêm 5 mục `lockHome` (khoá tới khi state.home.met): nha-minh, nha-xay, nha-thu, nha-xe, nha-nguoi, nằm sau Thời gian; mục Nhiệm vụ thêm dòng việc Cô Ba giao về nhà. Đang ở nhà / trong nhà mà mở Sổ tay (nút ?) thì vào mục Nhà mình. Thử `?nha&chidan`, `?nhapho=3&chidan`, `?nhapho&thu=meo&chidan`.
- **Bước 8C: thành tựu** (15/12/2026). data/achieve.js (groups → secs, list { id, group, sec, name, text, need, secret }; nhóm 'nha' 38 cái: nhà cửa 11, hạng nhà 5, đồ đạc + sân vườn 5, xóm Hoa Sứ 5, thú cưng 6 (vet-hu ẩn), xe 4, người làm 2) + js/systems/achieve.js (mô-đun Achieve, state.ach = { got: { id: tháng }, fresh }): RULE kiểu điều kiện { ok } / { val, need } xét lại khi có chuyện (day:start, home:*, pet:*, xe:*, helper:change, situation:result, place:change, home:met mới thêm) · kiểu sự kiện { on, match }: home:build không vay (tu-xay), home:mai good, story:caught (mới, home-story.js bắt trộm), pet:contest win (mới, pets.js), situation:result theo id + lựa chọn (tân gia, tiktok, xem bóng, mèo đẻ giữ hết, vẹt nói bậy). 3 giây đầu khi vào ván (ván mới, tải bản lưu, tham số thử) ghi lặng lẽ. js/ui/achieve-ui.js: khung Thành tựu mới (góc phải trên, đạt cùng lúc > 2 cái thì gộp, bấm → Quản lý tab Thành tựu), huy hiệu pixel vẽ canvas (vàng / xám / dấu ?), tab Thành tựu (manage.js; tab có số đỏ khi có cái mới chưa xem), ô Thành tựu ở Tổng quan, nút 🏆 trong Nhà & hạng; Sổ tay mục Nhà mình thêm một dòng. Không thưởng tiền. Nhóm dãy trọ (KICH-BAN-V2 mục 6) thêm sau vào cùng hệ thống. Thử `?thanhtuu`, `?thanhtuu=nhieu`.
- **Bước 8D: chạy bot cân tiền** (15/12/2026). Bot mới tools/bot/ (bot-core.js chơi trong trang: tự trả lời tình huống theo nút tự chọn, thu tiền cho khất, nhận người xem ở giá tối đa có cọc, sửa đồ hư, mở tiệm + nhập đầy kệ + Tính hết mỗi giờ, nâng tiệm, Chương 2 tự xây tầng 2 khi đủ 105tr; pol-home.js chi cho nhà một phần tiền dư, mua món / thú / đồ thú / xe máy có Sang trên giá tốt nhất, để dành xây cấp nhà; run.js in tiền mỗi quý + tháng lên hạng / cấp nhà). Đo được (không nâng cấp phòng): cuối Chương 1 dư ~65–70tr, Chương 2 sau khi có tầng 2 mỗi tháng dư ~25tr (tháng 24 ~230tr, tháng 36 ~530tr, tháng 60 ~1,1 tỷ); bot nâng cấp phòng hết tiền dư thì tới tháng 24 chỉ còn ~10–17tr. Đường Sang theo tiền đồ rất dốc (nhà cũ: 8tr → 50 Sang, 18tr → 72, 150tr → 150) nên **hạ mốc hạng: 0 / 25 / 70 / 160 / 420 / 750** (data/home.js ranks). Kết quả 3 ván (seed 11, 22, 33), người mê nhà (Chương 1 30%, Chương 2 50%, sau 90%): Gọn gàng tháng 4–5, Ấm cúng tháng 10–11, sửa nhà tháng 21–23 (xây tầng 2 trước, tháng 16), Khá giả tháng 22–23, nhà phố tháng 32–33, nhà 3 tầng tháng 42–44, Sang chảnh tháng 44–46, lô đất tháng 62–65; người dành 30% chỉ mua đồ: Gọn gàng tháng 4–5, Ấm cúng tháng 10–11, Khá giả tháng 32–34. Không ván nào âm tiền; tiền nhà mỗi tháng (đồ dùng, thú) 0,3–1tr. Giữ nguyên giá xây (người dùng chốt 15/12/2026: Chương 3–4 sẽ tăng thu nhập, siêu VIP là phần thưởng chơi lâu; đừng hạ giá lô / biệt thự / siêu VIP): với thu nhập hiện tại người mê nhà tới biệt thự khoảng tháng 90, siêu VIP khoảng tháng 125. Lưu ý chưa sửa: thuê đủ 4 người làm (22tr/tháng) + 4 ô tô (~7,5tr) gần bằng thu nhập ~25tr/tháng; nâng cấp phòng hoàn vốn chậm (chuyện cân bằng dãy trọ, để sau). Chạy: `EXE=… node tools/bot/run.js 11 72 menha` (kiểu day / nangphong / nha30 / menha).
