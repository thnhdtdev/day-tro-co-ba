# Dãy Trọ Cô Ba — Kịch bản Quán ốc đêm chú Hai

Cập nhật: 24/12/2026 · Ý của người dùng: ba quán theo khu ([KICH-BAN-QUAN.md](KICH-BAN-QUAN.md)) chỉ mở được khi có dãy ở khu đó, nên người chỉ sang lại **Trọ Xanh** cũng cần có gì đó cho mình. Nối tiếp [KICH-BAN-CHUONG-4.md](KICH-BAN-CHUONG-4.md).

- **Bản đủ, ngang ba quán kia** (người dùng chọn 24/12/2026, bỏ bản gọn):
  - Có cảnh vỉa hè để vào đứng bán, giờ game chậm như trong quán.
  - Nâng cấp nhiều món, có hạng quán, kéo bố trí.
  - Có người làm, vắng chủ vẫn bán, có luật quán, có mùa.
  - Có tình huống, việc Cô Ba giao, chỉ dẫn, Sổ tay, thành tựu.
- **Điểm riêng của quán ốc: ai ngồi cạnh ai.** Người thuê hai dãy gặp nhau ở bàn ốc. Ngồi chung thì thân lên hoặc ghét thêm. Đây là chất của cả game (xếp ai ở cạnh ai), đem ra ngoài vỉa hè.
- **Ra sau ba quán theo khu**, thành một bản cập nhật riêng.
- Chưa viết code. Mọi con số là **ước lượng**, chạy bot chỉnh sau.

Người dùng đã chốt hết: xem [mục cuối](#đã-chốt).

## 1. Mở đầu

**Cần có:** đã sang lại Trọ Xanh, chú Hai đã về quê được 1 tháng (sau `tx-tien-chu-hai`).

Chú Hai gọi: *"Ở quê buồn quá con ơi. 8 giờ tối cả xóm ngủ hết, chú ngồi nói chuyện với con gà."*

Ba ngày sau, chú đứng trước Trọ Xanh, một tay xách giỏ, một tay cầm chảo: *"Trọ chú bán cho con rồi, chứ cái chảo chú chưa bán. Mở quán ốc hông?"*

| Chọn | Kết quả |
|---|---|
| **Hùn với chú** (15tr) | Chú đứng bếp, không lấy lương, lời chia đôi. Mình được vào đứng bán, nâng cấp, thuê người |
| **Cho chú thuê chỗ** | Khỏi bỏ vốn, thu 2tr/tháng, chú tự quyết giờ giấc, thực đơn. Mình chỉ vào ngồi xem, không bán, không nâng cấp |
| **Để con tính** | Chú ở nhờ nhà cô Tư, tháng sau hỏi lại |

- Lúc tiễn chú mà từng **tặng quà hoặc đãi cơm** thì phần hùn còn 10tr: *"Hồi đó con tiễn chú đàng hoàng, chú nhớ."*
  - Cần thêm dấu riêng: hiện cả ba lựa chọn ở `tx-tien-chu-hai` chỉ ghi chung `{ c4: 'tien' }`. Ván cũ không biết đã chọn gì thì tính 15tr.
- Đang cho thuê chỗ mà muốn đổi qua hùn: mở bảng quán, bấm **Rủ chú hùn** (15tr). Chú đồng ý nếu quán không bị phạt dẹp tháng này.

## 2. Ngoài hẻm (cảnh dãy trọ)

- 17h: chú Hai kéo bàn ghế nhựa ra trước Trọ Xanh, bật đèn dây, khói bếp bay lên.
- Người thuê **cả hai dãy** đi ngang thì ghé vào. Thấy được cả ở cảnh hẻm 47 lẫn cảnh Trọ Xanh.
- Đông nhất 19h–21h. Trời mưa mà chưa có bạt thì khách chạy vô mái hiên.
- Tới giờ đóng cửa: chú xếp ghế, quét vỏ ốc, tắt đèn.
- **Bấm vào quán thì vào cảnh vỉa hè.** Mình đi dãy khác thì quán vẫn chạy (mục 9).

## 3. Cảnh vỉa hè (vào đứng bán)

Nhìn từ trên xuống như ba quán kia. Bên trái là bếp chú Hai, giữa là bàn trên vỉa hè. Phía sau là mặt tiền Trọ Xanh, phía trước là lòng hẻm có xe máy chạy ngang.

- **Giờ chậm:** đứng trong cảnh lúc quán mở thì giờ game chậm 8 lần (`data/oc.js slow`; ba quán kia chậm 2 lần vì mở cả ngày, quán ốc chỉ mở buổi tối). Mở 17h–22h là khoảng 11 giây thật ngoài hẻm, khoảng 44 giây trong cảnh. Dọn hàng xong thì giờ chạy như thường.
- **Khách đi theo nhóm** 1–6 người, ngồi lâu, hay gọi thêm (như cà phê sách). Có hai loại:
  - Người thuê hai dãy: có tên, mặc đúng đồ, nói câu riêng.
  - Khách ngoài: shipper, công nhân, dân văn phòng, nhóm sinh viên.
- **Chú Hai nấu.** Mình làm 4 việc, mỗi việc là một chip như ba quán kia:
  - **Bưng ốc:** dĩa ra bàn. Để lâu thì khách bực.
  - **Tính tiền:** khách vẫy tay gọi tính tiền.
  - **Dọn bàn:** vỏ ốc chất trên bàn. Chưa dọn thì nhóm sau không ngồi.
  - **Quét vỏ:** vỏ rơi xuống đất (như rác ở quán cơm). Nhiều quá thì khách chê dơ, trơn té.
- **Hết bàn:** khách đứng chờ bên lề. Chờ lâu thì bỏ đi. Có luật lấn hẻm (mục 8) thì kê thêm ghế ra lòng hẻm.
- **Mưa:** hạt mưa rơi trên cảnh. Bàn ngoài bạt thì khách bưng dĩa chạy vô.
- **Chú Hai nói chuyện:** lúc rảnh chú kể chuyện xưa, hát vài câu cải lương, nhắc chuyện Trọ Xanh hồi trước.

## 4. Ai ngồi cạnh ai

Đây là phần không quán nào có.

- Người thuê tới quán thì **tự tìm bàn có người mình thân**. Không có thì ngồi bàn trống.
- **Mình được xếp chỗ.** Bấm người thuê đang đứng chờ, rồi bấm một bàn:
  - Ngồi chung với người **thân**: hai người +1 vui, quan hệ +1.
  - Ngồi chung với người **bình thường**: 50% quen thêm (quan hệ +1), 50% không có gì.
  - Ngồi chung với người **ghét**: 30% làm hoà (quan hệ +3), 70% cãi nhau (quan hệ −2, bàn bên cạnh bực).
- **Quan hệ khác dãy:**
  - Game hiện lưu quan hệ từng dãy riêng (`state.rels` đổi chỗ theo dãy, Props.KEYS).
  - Người hẻm 47 với người Trọ Xanh cần chỗ lưu mới: `state.oc.rels`, cùng thang −10..+10.
  - Lúc đầu tính theo độ hợp kiểu người (data/compat.js).
  - Chỉ dùng ở quán ốc và chuyện ở quán ốc. Không vào phần "hàng xóm" của hài lòng.
- **Cùng dãy:** dùng thẳng `Neighbors.rel` / `shift`, nên ăn chung ốc cũng làm đổi chuyện hàng xóm trong dãy.
- Một tháng **mỗi cặp đổi tối đa ±3** ở quán ốc, khỏi bị xếp hoài để ép làm hoà.
- **Thẻ người thuê** có dòng nhỏ: "Hay ăn ốc với …".

## 5. Giờ đóng cửa

Một tối ngắn, nên giờ đóng cửa **chọn một lần rồi để đó**. Muốn đổi thì mở bảng quán.

| Giờ đóng | Phần lời của mình (hùn, chưa nâng cấp, vắng chủ) | Đổi lại |
|---|---|---|
| **22h** | ~3tr/tháng | Không ai than |
| **23h** | ~4,5tr/tháng | Người già, nhà có con nhỏ −2 vui |
| **24h** | ~6tr/tháng | Cả hai dãy −2, người già −4, uy tín khu phố −4 |

- Hợp với quán khuya: shipper, streamer, công nhân ca đêm **+2 vui**.
- Mở tới 24h liền 2 tháng thì chú Bảy sang nhắc. Lì thêm tháng nữa thì quán phải nghỉ 5 đêm.
- Mở tới 24h làm **chú Hai mệt** (mục 9).

Ăn nhau ở chỗ **ai đang ở trong dãy**: toàn người trẻ thì mở khuya, có bác Sáu thì đóng sớm.

## 6. Thực đơn và nhập ốc

### Thực đơn

- Bàn có **3 chỗ món** lúc đầu. Nâng **Bếp** thì thêm chỗ: 3 → 4 → 5 → 6.
- Chọn món trong bảng quán. Không chọn gì thì giữ thực đơn cũ.
- Món nào trúng gu người thuê thì tối đó họ khen ngay trên đầu.
- Món có dấu ★ là món mở theo nâng cấp.

| Món | Mở khi | Được gì |
|---|---|---|
| Ốc hút xào dừa | có sẵn | Lúc nào cũng bán đều |
| Bắp xào, trứng cút | có sẵn | Rẻ, sinh viên mê |
| Nghêu hấp sả | có sẵn | Đêm mưa bán chạy |
| Sò huyết rang me | Bếp cấp 1 | Lời nhiều, giá nhập lên xuống |
| Hột vịt lộn | Bếp cấp 1 | Kéo khách sau 22h |
| Ốc len, càng ghẹ | Bể ốc cấp 2 | Đắt, cần dân văn phòng, người nước ngoài |
| ★ Sò điệp nướng mỡ hành | Lò nướng cấp 1 | Bán chạy nhất khi có lò |
| ★ Ốc móng tay xào bơ tỏi | Lò nướng cấp 2 | Nhóm đông gọi nhiều |
| ★ Lẩu ốc | Bếp cấp 4 | Nhóm 4–6 người gọi, ngồi lâu, đêm mưa ×2 |
| ★ Bia, nước ngọt | Thùng đá cấp 1 | Vốn rẻ, ai cũng gọi thêm. Tiệm tạp hoá mình bán sỉ thì tiệm lời thêm |

### Nhập ốc

- **Nhẹ, không cầm từng ký.**
- 4 giờ sáng chú Hai chạy chợ đầu mối. Mình chỉ chọn **mức nhập: ít / vừa / nhiều**. Chọn một lần, ngày nào cũng vậy.
- Ốc sống để trong thau. Qua 2 ngày chưa bán thì chết một phần, bỏ đi. **Bể sục khí** giữ lâu hơn.
- Hết ốc giữa tối thì món đó tắt, khách hỏi rồi bỏ về.
- Giá chợ lên xuống:
  - Gió chướng tháng 12–1: ốc đắt +25%.
  - Tết: chợ nghỉ 3 ngày.
  - Mùa mưa: nghêu rẻ.
- Bảng quán có gợi ý: *"Tối qua hết ốc lúc 20h, mai nhập nhiều?"*

## 7. Nâng cấp

Ý người dùng: chi càng nhiều nâng cấp càng tốt. **10 món, 35 cấp, tổng chừng 300tr.** Giá dưới đây là ước lượng.

| Món | Các cấp | Tác dụng |
|---|---|---|
| **Bàn ghế** | ghế nhựa đỏ 4 bàn → thêm bàn 6 → bàn inox 8 → bàn inox có ô dù 10 → bàn gỗ dài + ghế đôn 12 | Thêm chỗ, ngồi êm thì gọi thêm |
| **Bạt che** | tấm bạt xanh → bạt kéo → mái hiên kéo tay → nhà bạt khung sắt → mái tôn sáng có máng xối | Đêm mưa: chưa có thì mất nửa khách, cấp cuối không mất ai |
| **Bếp** | bếp than → bếp ga đôi → bếp ga ba + kệ inox → hút khói → bếp công nghiệp | Ra món nhanh, thêm chỗ món. Có hút khói thì tầng trên hết than hôi |
| **Bể ốc** | thau nhựa → thau có vòi nước → bể kính → bể sục khí → dãy bể có đèn, khách chỉ con nào lấy con đó | Ốc chết ít, mở món đắt, khách thích nhìn |
| **Đèn** | bóng tròn treo dây → dây đèn vàng → đèn lồng → bảng neon "ỐC CHÚ HAI" | Kéo khách từ xa, đèn neon tăng hạng |
| **Thùng đá** | thùng xốp → thùng đá inox → tủ bia đứng | Mở bia, nước ngọt. Mùa nóng khách ×1,2 |
| **Lò nướng** | lò than nhỏ → lò nướng đôi → lò nướng có hút khói | Mở món nướng. Cần người đứng lò khi đông |
| **Chén chấm** | muối tiêu chanh → muối ớt xanh → nước chấm "bí truyền" chú Hai | Khen nhiều hơn, khách quen quay lại |
| **Loa** | radio cũ → loa bolero → loa kéo (mở luật karaoke) | Vui hơn, nhưng ồn hơn (mục 8) |
| **Xe đẩy** | không → xe đẩy bán đầu hẻm 17–19h | Bán thêm trước giờ đông, kéo khách vào hẻm |

- Món tốn tiền tháng: tủ bia (điện), bể sục khí (điện), loa kéo (điện).
- Món xịn cần **hạng quán** (mục 8). Ví dụ: bếp công nghiệp cần hạng 4, dãy bể có đèn cần hạng 4, mái tôn sáng cần hạng 3.
- Bấm vào món trên cảnh lúc rảnh thì mở bảng nâng cấp món đó (như ba quán kia).
- **Ai trả tiền nâng cấp:** **mình trả hết** (đã chốt). Lời chia đôi tính sau khi trừ nguyên liệu, lương người làm, tiền điện. Không trừ tiền nâng cấp, như chị Lụa ở quán cơm.

## 8. Hạng quán, kéo bố trí, luật quán

### Hạng quán (5 hạng)

Cần **tổng cấp nâng cấp + số dĩa đã bán**. Đã lên hạng thì giữ.

| Hạng | Tên | Gợi ý điều kiện |
|---|---|---|
| 1 | Quán cóc | lúc mở |
| 2 | Quán quen trong hẻm | 6 cấp, 400 dĩa |
| 3 | Ốc ngon xóm này | 14 cấp, 1.500 dĩa |
| 4 | Có tên trên nhóm ăn uống | 22 cấp, 4.000 dĩa |
| 5 | Ốc chú Hai lên báo | 30 cấp, 8.000 dĩa |

Lên hạng: khách ngoài tới đông hơn, mở món nâng cấp xịn, có bài cô Tư kể *"Nghe nói quán ốc trước Trọ Xanh lên báo kìa."*

### Kéo bố trí

- Nút **Bố trí** như ba quán kia. Kéo bàn trên vỉa hè, có ô chừa lối đi vào Trọ Xanh.
- Bàn sát bếp: món ra nhanh, nhưng khói (chưa có hút khói thì khách −).
- Bàn sát lòng hẻm: thoáng, nhưng xe máy chạy ngang, bụi.
- Bàn dưới đèn: khách mê chụp hình.
- Kéo bàn ra lòng hẻm: chỉ được khi luật **Lấn hẻm** bật.

### Luật quán

| Luật | Lựa chọn | Đổi lại |
|---|---|---|
| **Lấn hẻm** | gọn trong vỉa hè · kê ra lòng hẻm | Thêm 2–4 bàn. Xe máy than, phường dễ tới dẹp (tình huống `oc-dep-via-he`). Cổng hẻm đã hẹp vì mở đường thì nặng gấp đôi |
| **Ghi sổ** | không · người thuê được ghi · ai cũng ghi | Người thuê ghi sổ trả lúc gõ cửa cuối tháng (như tạp hoá). Khách ngoài ghi thì có người quỵt |
| **Nhạc** | tắt · bolero nhỏ · karaoke | Karaoke mở sau tình huống `oc-karaoke`. Càng to càng đông, càng nhiều người than |

## 9. Người làm, vắng chủ, chú Hai mệt

### Người làm

Dùng chung bảng Tìm người làm (bậc Tập sự → Cao thủ, nét riêng), tiền tố `o-`. Mỗi việc mình làm đều giao được cho người làm.

| Vị trí | Lương | Làm gì |
|---|---|---|
| Chạy bàn `o-ban` | 2,5tr | Bưng ốc, tính tiền |
| Dọn rửa `o-don` | 2tr | Dọn bàn, quét vỏ, rửa dĩa |
| Đứng lò `o-nuong` | 2,8tr | Cần lò nướng. Thiếu thì món nướng ra chậm |
| Phụ bếp `o-bep` | 3tr | Chỉ cần khi chú Hai về quê (tình huống 8) hoặc nghỉ mệt |

- Người thuê hai dãy xin **làm thêm** chạy bàn, trừ vào tiền phòng (như quán cơm, cà phê sách).
- **Bé bán vé số** (tình huống 7) lớn lên thì xin vào phụ dọn. Lương thấp, chăm, cả hẻm thương.

### Vắng chủ

- Chú Hai luôn nấu. Mình không đứng thì quán bán ×0,7.
- Có chạy bàn: ×0,85. Đủ chạy bàn + dọn rửa: ×0,9.
- Thiếu người dọn thì vỏ ốc đọng, khách giảm dần trong tối.
- Mức nhập ốc chú tự làm theo lựa chọn sẵn.

### Chú Hai mệt

- Chú có **thanh mệt**:
  - Đóng 22h: hồi lại.
  - 23h: lên chậm.
  - 24h: lên nhanh.
  - Đông khách mà thiếu người phụ: lên thêm.
- **Mệt cao:** chú nấu chậm, có đêm xin nghỉ. Nghỉ mà không có phụ bếp thì quán đóng đêm đó.
- Bảng quán có nút **Cho chú nghỉ một đêm**.
- Thanh mệt dùng cho tình huống 8: chú mệt mấy tháng gần đây thì khó giữ chú ở lại.

## 10. Mùa

| Mùa | Tháng | Ảnh hưởng |
|---|---|---|
| Mùa mưa | 5–10 | Nghêu hấp, lẩu ốc ×1,5. Chưa có bạt thì mất khách |
| Mùa nóng | 3–5 | Bia, nước ngọt ×1,5. Có thùng đá thì khách ×1,2 |
| Gió chướng | 12–1 | Ốc đắt +25% |
| Tết | 1 | Chợ nghỉ 3 ngày. Chú Hai muốn về quê ăn Tết: cho về thì quán nghỉ một tuần hoặc giao phụ bếp |
| Hè | 6–7 | Sinh viên về quê, khách hẻm thưa, khách ngoài đông |

## 11. Tình huống

### Tám tình huống cũ

**1. Bác Sáu mất ngủ** (`oc-mat-ngu`)
Bác mặc đồ ngủ ra tận bàn ốc: *"Tui đếm được 214 tiếng hút ốc rồi đó!"* (Bác Sáu đã dọn đi thì chọn một người hưu trí khác.)
- Đóng sớm một tuần: bác +4
- Tặng bác nút bịt tai 100k: 50% bác cười, 50% bác giận thêm
- Mời bác dĩa nghêu: bác ngồi luôn tới khuya, tuần sau thành khách quen

**2. Hai người ghét nhau, còn đúng một bàn** (`oc-chung-ban`)
- Cho ngồi chung: 50% làm hoà, 50% cãi lớn, cả quán quay phim
- Kê thêm bàn: êm chuyện
- Để chú Hai xử: chú bắt hai đứa thi hút ốc, ai thua trả tiền

**3. Tỏ tình bằng dĩa ốc** (`oc-to-tinh`)
Một người thuê nhờ chú xếp vỏ ốc thành trái tim. *"Chú xếp ra hình cái chảo, mà thôi, tấm lòng là chính."*
- Phụ một tay 200k: dễ thành đôi hơn
- Kệ tụi nhỏ

**4. Dàn karaoke kẹo kéo** (`oc-karaoke`)
Bàn 6 muốn hát.
- Cho hát tới 21h30: +500k, dãy −1
- Cho hát thả ga: +1,2tr, dãy −4, chú Bảy sang
- Không: *"Quán này chỉ có ốc được kêu thôi."*
- Chọn cho hát (một trong hai) thì luật **Nhạc** có thêm "karaoke".

**5. Reviewer ghé quán** (`oc-review`)
*"Ốc ngon xỉu ngang xỉu dọc, mà chủ quán nhìn như sắp đòi tiền nhà."*
- Đãi 300k: khách +30% nửa tháng
- Tính tiền bình thường: tuỳ bếp cấp mấy, vỏ ốc dưới đất nhiều hay ít mà khen hay chê

**6. Khách đau bụng** (`oc-dau-bung`)
Dễ xảy ra hơn khi ốc để quá ngày mà chưa có bể sục khí.
- Xin lỗi, trả tiền thuốc 500k: giữ khách
- Cãi: 40% bị bóc phốt, khách −30% một tháng
- Đóng một đêm rửa bếp: mất tiền đêm đó, sau đó khách yên tâm

**7. Khuya có đứa nhỏ bán vé số** (`oc-ve-so`)
Bé ngồi góc quán làm bài tập nhờ ánh đèn.
- Để chú Hai nấu cho dĩa cơm mỗi tối: 300k/tháng, cả hẻm quý, uy tín +4. Vài tháng sau bé khoe giấy khen, chú Hai quay mặt đi lau chảo hoài không xong. Lớn thêm thì bé xin vào phụ quán (mục 9)
- Mua hết vé số một bữa

**8. Con gái chú Hai lên đón** (`oc-con-gai`, một lần, sau khi mở quán 6 tháng)
*"Ba già rồi, về đi ba."* Chú nhìn quán, nhìn mình.
- **Xin cho chú ở lại:** cần quán đang lời và chú không mệt (thanh mệt mấy tháng gần đây thấp). Con gái ăn thử dĩa ốc rồi gật đầu
- **Để chú về, mình giữ quán:** nhận hết phần lời, phải có phụ bếp `o-bep` 3tr/tháng, khách −15%
- **Đóng quán:** chú để lại cái chảo, treo trước Trọ Xanh

### Bốn tình huống mới

**9. Phường dẹp vỉa hè** (`oc-dep-via-he`)
Chỉ khi luật Lấn hẻm đang bật. Anh dân phòng cầm biên bản: *"Bàn ra tới giữa hẻm rồi nha anh."*
- Dẹp vô liền, tắt luật Lấn hẻm: không sao
- Xin khất, hứa mai dẹp: 50% bỏ qua, 50% phạt 1,5tr
- Nhờ chú Bảy nói giùm (uy tín khu phố từ 50): bỏ qua lần này, chú Bảy −2 thân

**10. Xe ốc dạo giành khách** (`oc-xe-dao`)
Một xe ốc đẩy đậu ngay đầu hẻm, bán rẻ hơn 20%.
- Kệ: khách ngoài −20% hai tuần, rồi xe tự đi
- Hạ giá theo: giữ khách, lời mỏng hai tuần
- Mời anh bán xe vào làm chạy bàn: mất xe đối thủ, có thêm người (bậc Tập sự)

**11. Đêm bóng đá** (`oc-bong-da`)
Cả hẻm rủ coi chung trận chung kết.
- Mượn TV nhà cô Tư bày ra quán: khách ×2 đêm đó, ồn tới khuya, dãy −1
- Không: quán vắng, mọi người tụ qua nhà anh Sơn

**12. Mất điện cả hẻm** (`oc-mat-dien`)
- Thắp nến ăn ốc: ai đang ngồi ở lại, khách khen "lãng mạn", 20% có cặp đôi thành
- Đóng sớm: mất tiền tối đó
- Có bể sục khí thì ốc chết một phần nếu mất điện lâu

## 12. Nối vào phần đang có

- **Tạp hoá:** quán ốc mở thì nước ngọt, trà đá ở tiệm mình bán thêm 10%. Có thùng đá thì quán lấy bia, nước ngọt từ tiệm mình, tiệm có thêm khách sỉ.
- **Anh Sơn:** tối quán cà phê vắng bớt, thân anh tụt 1 mỗi tháng. Có một lần chọn bán chung: ốc bên này, nước bên kia.
- **Tìm khách:** quán đông thì người trẻ tới xem phòng cả hai dãy nhiều hơn, người già ít hơn.
- **Người thuê:** ăn tối ở quán thì +vui theo món trúng gu. Người hay ăn ốc mà quán đóng lâu thì nhắc.
- **Cuộc gọi hỏi thăm của chú Hai** (`rival:call`): chú đã lên lại thì hết gọi từ quê.
- **Tài sản / Thu chi:**
  - Dòng Quán ốc trong sổ 'quan' với prop 'tx'.
  - Tài sản tính nửa tiền nâng cấp (như ba quán kia) và sổ ghi nợ ốc.

## 13. Việc Cô Ba giao (7 việc, chuỗi riêng như ba quán kia)

Chạy song song với việc của quán theo khu (khung Cô Ba giao có hai dòng). Thứ tự đã làm:

1. Mở quán ốc với chú Hai (hùn) · 1,5tr
2. Bán 300 dĩa · 2tr
3. Thuê đủ chạy bàn + dọn rửa · 2tr
4. Nâng 8 cấp · 2,5tr
5. Xếp hai người ghét nhau ngồi chung mà làm hoà · 3tr
6. Trọn một tháng quán mở (từ 5 tối) mà không ai than ồn · 2,5tr
7. Lên hạng 3 · 3tr

## 14. Chỉ dẫn, Sổ tay

- **Chỉ dẫn:**
  - `oc-mo`: lần đầu có quán, bấm vào quán để đứng bán.
  - `oc-gio`: nhắc chọn giờ đóng cửa.
  - `oc-vo`: vỏ ốc dưới đất nhiều.
  - `oc-ngoi`: lần đầu có người thuê đứng chờ chỗ, chỉ cách xếp ngồi chung.
  - `oc-het`: hết ốc giữa tối.
  - `oc-nguoi`: bán 150 dĩa mà chưa có người làm.
- **Sổ tay:** mục riêng **Quán ốc chú Hai**. Đứng trong cảnh quán ốc bấm ? thì mở mục này.

## 15. Thành tựu (10 cái)

- **Ốc đảo:** mở quán ốc
- **Không ai mất ngủ:** 3 tháng liền có lời mà không ai than ồn
- **Cái chảo chưa bán:** giữ được chú Hai ở lại
- **Hoà giải viên:** hai người ghét nhau làm hoà ở bàn ốc
- **Lên báo:** quán ốc hạng 5
- **Núi vỏ ốc:** bán 5.000 dĩa
- **Bể ốc phát sáng:** nâng hết mọi món
- **Ăn ốc dưới nến:** chọn thắp nến khi mất điện
- **Giấy khen của bé:** nuôi cơm bé vé số tới lúc bé khoe giấy khen
- **Bàn ốc hai dãy:** một tối có người hẻm 47 và người Trọ Xanh ngồi chung 3 bàn

## 16. Các bước

Mỗi bước chơi thử được, xong chờ người dùng bảo làm bước tiếp.

| Bước | Làm gì |
|---|---|
| **1A** ✅ | Chú Hai quay lại, hùn / cho thuê, quán ngoài hẻm (bàn ghế, đèn, khói), cảnh vỉa hè, đứng bán: bưng ốc, tính tiền, dọn bàn, quét vỏ. Giờ đóng cửa, chia lời, sổ tiền |
| **1B** ✅ | Nâng cấp 10 món, 35 cấp, tổng 330tr, hình từng cấp; hạng quán 5 bậc (tổng cấp + dĩa đã bán: 6 / 400 · 14 / 1500 · 22 / 4000 · 30 / 8000, khách ×1,06 / 1,12 / 1,2 / 1,3). Làm sớm một phần Bước 2 vì gắn với món nâng: bếp / bể / lò mở 7 món mới (lẩu chỉ nhóm từ 3 người, mỗi bàn một nồi), thùng đá mở bia nước ngọt, đêm mưa chưa có bạt mất nửa khách, tháng nóng có tủ bia khách ×1,15–1,25, xe đẩy đầu hẻm 17–19h. Tiền điện mỗi tháng trừ vào lời trước khi chia. Bếp chưa có chụp hút (hoặc có lò mà chưa hút khói lò) thì người thuê Trọ Xanh −1. Cho thuê: chú tự nâng món rẻ nhất mỗi 3 tháng. Ước trên giấy (đứng bán cả tối, 25 tối): cấp 0 lời ~16tr/tháng trước khi chia, cấp 2 ~41tr, nâng hết ~72tr; chú bán một mình ×0,7. Số này cao, để Bước 6 chạy bot chỉnh |
| **1C** ✅ | Kéo bố trí: 12 ô hai hàng, chừa lối vô cổng Trọ Xanh, ô có nhãn BẾP (khách chờ món được lâu hơn, bếp chưa hút khói thì 35% bị khói) · HẺM (mùa nóng ngồi lâu gọi thêm, chưa có mái tôn thì 22% chê bụi) · ĐÈN (Đèn từ cấp 1: 25–40% chụp hình khoe, tiếng quán lên). Ai ngồi cạnh ai: người thuê hai dãy tới một mình (22% lượt khách), đứng chờ chỗ 5 giây có dấu ?, bấm người rồi bấm bàn (bàn trống hoặc bàn toàn người thuê còn ghế; lúc chọn bàn có dấu ♥ / • / ✖); không ai xếp thì tự ngồi với người thân, không có thì bàn trống. Quan hệ: cùng dãy dùng hàng xóm, khác dãy lưu riêng (lần đầu theo độ hợp × 0,8, tối đa ±6), ±3 mỗi cặp mỗi tháng; thân ngồi chung +1 vui mỗi người (tối đa +2 / tháng). Thẻ người thuê có dòng “Hay ăn ốc với …”. **Hạ lời** (người dùng bảo): vốn món lên ~62–66% giá, bia vốn 14k, hạng quán ×1,04–1,18, chú bán một mình tối đa 2,2 lượt / giờ. Phần mình khi chú bán một mình, đóng 22h: chưa nâng ~3,6tr/tháng, cấp 2 ~8,5tr, nâng hết ~11tr; đứng bán cả tối lời trước khi chia ~10tr → ~41tr |
| **2** ✅ | Thực đơn: Bếp cho 3 / 4 / 5 / 5 / 6 món một tối, chú Hai tự chọn (món kéo khách nhiều trước) hoặc mình bật / tắt trong tab Thực đơn; món mới mở mà còn chỗ thì tự vào. Mỗi món kéo thêm 1–3% khách (6 món xịn ~14%), hột vịt lộn sau 22h thêm 10%. Người thuê có món mê theo kiểu người (sinh viên bắp, hột vịt; cặp đôi sò điệp, móng tay…): ngồi xuống gặp món mê thì gọi món đó, khen, vui +1 một lần mỗi tháng. Nhập ốc: chọn mức Ít / Vừa / Nhiều (3 / 5 / 7 dĩa mỗi bàn), 4h sáng chú nhập cho thau đủ mức, bán lô cũ trước; ốc dư qua đêm chết 10% (Bể ốc nâng: 8 / 6 / 4 / 2%), để quá 2 ngày chết 40% (sục khí sống 3 ngày, dãy bể 4), mỗi dĩa chết mất 26k. Hết ốc: món ốc ngưng, nhóm mới 60% bỏ về ("Hết ốc rồi hả chú?"), tờ giấy HẾT ỐC dán trên xe đẩy, bảng ghi giờ hết và gợi ý mai nhập nhiều. Thau / bể đầy vơi theo ốc còn, con yếu nổi mặt nước. Mùa (tháng lịch): nóng 3–5 bia ×1,5 · mưa 5–10 nghêu, lẩu ×1,5, nghêu rẻ 15% · hè 6–7 người thuê ít ra ăn ×0,5, khách ngoài ×1,08 · gió chướng 12–1 ốc đắt 25% · Tết chợ nghỉ ngày 1–3. Đêm mưa: nghêu, lẩu ×2; bàn không che kịp (1 − Bạt che) thì khách ăn vội về sớm. Cho thuê thì chú tự lo hết, không có thau. Bot 60 tối tháng thường, phần mình khi chú bán một mình (mức Vừa): cấp 0 ~2,5tr · 1 ~4,8tr · 2 ~6,8tr · 3 ~8,2tr · nâng hết ~10,7tr (trước Bước 2: 3,6 / 6,0 / 8,5 / 9,4 / 11,2tr); đứng bán cả tối mức Vừa: 3,5 / 6,9 / 11,9 / 14,7 / 21,2tr. Mức Ít mà đứng bán thì gần như tối nào cũng hết ốc, mất 15–35% lời; mức Nhiều chết ốc thêm 0,5–2 dĩa mỗi sáng |
| **3** ✅ | Người làm (bảng Tìm người làm dùng chung, nhóm quán ốc, chỉ khi hùn): chạy bàn 2,5tr tự bưng ốc, tính tiền (bàn giơ tay lâu thì tính trước) · dọn rửa 2tr tự dọn bàn, quét vỏ (dọn nốt sau giờ đóng) · đứng lò 2,8tr (cần lò) nướng sò điệp, móng tay riêng; chưa có thì chú nướng chậm ×1,3 · phụ bếp 3tr đứng chảo thứ hai, chú nghỉ thì đứng thay. Ba người đứng bếp sau xe đẩy, mỗi chỗ nhận một mẻ rồi nấu. Người làm có mệt, ngày nghỉ tuần, nghỉ ngang, Tập sự → Cao thủ như các quán kia. Lương trả cuối tháng theo ngày làm, trừ vào lời trước khi chia đôi (mình chịu nửa). Người thuê hẻm 47 / Trọ Xanh xin làm thêm chạy bàn, dọn rửa (oc-lam-them, lương ×0,6 trừ tiền phòng, vui +2). Người xin việc đứng đợi cuối vỉa hè, bấm vào phỏng vấn; nút Người làm ở thanh dưới có chấm đỏ. Có người làm thì nút góc trái chỉ hiện khi họ làm không xuể. Vắng chủ: chú một mình ×0,7, không ai dọn thì vỏ đọng, khách vãn dần (tới −15% cuối tối); chạy bàn ×0,85, thêm dọn rửa ×0,9; mỗi người nâng trần khách chú kham (2,2 + chạy bàn 0,8 + dọn 0,3 + phụ bếp 0,6 + đứng lò 0,5 lượt / giờ, chia cho chú mệt chậm); chú nghỉ mà có phụ bếp ×0,85. Chú Hai mệt 0–100 (bắt đầu 20): đóng 22h −8 mỗi ngày, 23h +2, 24h +5, đông hơn 10 bàn mà ít người phụ thêm tới +3, tối nghỉ −30. Từ 60% xào chậm (tới ×1,4), từ 75% mỗi sáng 30% xin nghỉ (không có phụ bếp thì quán đóng đêm đó, bảng TỐI NAY CHÚ HAI NGHỈ). Bảng quán có thanh mệt, mệt trung bình 3 tháng (state.oc.tiredHist, cho tình huống chú về quê), nút Cho chú nghỉ tối nay / tối mai. Bot 60 tối tháng thường, mức Vừa, phần mình khi vắng chủ sau lương: cấp 0 không người 1,8tr (thuê người lỗ) · cấp 2: không 6,7 · chạy bàn 7,3 · + dọn 8,0 · đủ bốn 5,5tr · cấp 3: 7,3 / 9,2 / 9,5 / 8,4 · nâng hết: 9,4 / 11,6 / 13,1 / 13,3tr. Phụ bếp, đứng lò đáng tiền khi mình đứng bán, mở khuya, chú hay mệt |
| **4** ✅ | Luật quán (chỉ khi hùn; cho thuê thì chú tự lo: gọn, không ghi sổ, bolero), ô Luật quán trong tab Quán. **Bàn ghế**: gọn trên vỉa hè · kê ra lòng hẻm thêm 2–4 bàn (theo cấp Bàn ghế) dưới hẻm, có nón cam hai đầu, đèn sạc trên bàn; khách ×1,04, vắng chủ ×(1 + 0,03 mỗi bàn) và chú kham thêm 0,25 lượt mỗi bàn; xe máy dồn xuống mép dưới, chạy chậm, 35% chiếc bóp kèn than (tiếng quán −0,15); người thuê hai dãy −1, uy tín khu phố −1 mỗi tháng (cổng hẻm đã hẹp thì gấp đôi), đếm tháng lấn hẻm liền cho phường dẹp ở Bước 5. **Ghi sổ**: không · người thuê (40% bàn người thuê xin ghi; người thuê ra ăn ×1,25; ai ghi trong tháng vui +1; cuối tháng thu trước khi chia lời; dọn đi giữa tháng 30% quỵt) · ai cũng ghi (thêm 12% bàn khách ngoài ghi, cuối tháng thu 85%, khách ×1,08). Cảnh: nổi “Ghi sổ 80k” + cuốn sổ đỏ. Tab Tài sản dòng Sổ nợ quán ốc. **Nhạc**: tắt (loa không có tác dụng) · bolero nhỏ (mặc định, người già +1) · karaoke (cần Loa cấp 3; khách ×1,12, gọi thêm +5%, người thuê −2, người già −3, người trẻ 0, uy tín khu phố −2 mỗi tháng; khách thay nhau hát, nốt nhạc bay). Hài lòng / uy tín chỉ tính tháng mở từ 5 tối. **Tạp hoá**: quán mở thì nước suối, nước ngọt ở tiệm bán ×1,1; có Thùng đá bán bia thì quán lấy sỉ ở tiệm, tiệm lời 2k mỗi lon. **Anh Sơn**: tháng mở từ 10 tối thì thân −1; hùn được 2 tháng anh hỏi bán chung (oc-anh-son: chung thân +6, hết tụt, khách ×1,05, bia nước của quán ×0,85 · thôi thân −2 · để tính tháng sau hỏi lại). **Tìm khách**: tháng có mở từ 3 tối thì người xem phòng hai dãy trong hẻm: người trẻ ×(1 + 0,04 × hạng quán), người lớn tuổi ×(1 − 0,025 × hạng), karaoke thêm ×0,85. **Nghỉ lâu**: quán đóng 3 tối liền thì người thuê hay ăn nhắc. Bot 60 tối, vắng chủ có chạy bàn + dọn rửa, phần mình sau lương: cấp 2 gốc 8,0tr · lấn hẻm 9,7 · ai cũng ghi 7,0 · tắt nhạc 7,6 · nâng hết gốc 13,4 · lấn hẻm 16,6 · ai cũng ghi 12,2 · karaoke 14,0 · cả ba 17,7tr. Ai cũng ghi chỉ đáng khi mình đứng bán hoặc quán còn kham thêm khách (vắng chủ thì chú đã kín sức, thêm khách không bán thêm được mà vẫn bị quỵt) |
| **5** ✅ | 13 tình huống (`oc-…` trong data/situations.js, trường `oc`, số ở data/oc.js `sits`; chỉ khi hùn, chỉ bốc khi đứng hẻm 47 hoặc Trọ Xanh, trung bình ~0,5 chuyện quán ốc mỗi tháng; quán nghỉ tối đó thì thôi, trừ hai chuyện hẹn). **Bác mất ngủ** (người già, dọn từ 23h hoặc karaoke): đóng 22h một tuần, tạm tắt karaoke (+4) · nút bịt tai 100k (50%: +3, không thì −3 "phải chịu hả?") · mời dĩa nghêu (+2, 60% thành khách quen: không than ồn, +1). **Hai người ghét nhau, còn một bàn**: ngồi chung (50% làm hoà +3 quan hệ, vui; không thì cãi −2, tiếng quán −3) · kê thêm bàn nhựa · để chú Hai xử (70%: thi ăn ốc, bán 6 dĩa, +2 quan hệ; không thì bực −1). **Tỏ tình bằng dĩa ốc** (hai người độc thân khác giới có quan hệ ≥ 2): phụ 200k (80% nhận lời, +4 quan hệ, +4 vui) · kệ (50%; hụt thì buồn −2). **Karaoke kẹo kéo** (quán hạng 2, chưa có karaoke): tới 21h30 +500k, hẻm −1 · thả ga +1,2tr, hẻm −4, uy tín −2 · không. Cho hát thì luật Nhạc mở Karaoke dù chưa có Loa cấp 3; tối đó có loa kẹo kéo trong quán. **Reviewer** (quán mở từ 1 tháng): đãi 300k → clip khen 15 ngày khách ×1,3 · tính tiền thường: 20% + 8% mỗi cấp bếp + 5% mỗi cấp chấm (tối đa 85%) clip khen ×1,2 10 ngày, không thì chê ×0,85, tiếng quán ±5. **Khách đau bụng** (còn ốc để lâu mà Bể dưới cấp 3 thì dễ xảy ra gấp 3): xin lỗi + 500k tiền thuốc (uy tín −2) · cãi (40% bóc phốt: khách ×0,7 30 ngày, tiếng quán −10) · nghỉ tối nay rửa bếp, đổi mối (yên tâm ×1,1 7 ngày, tiếng quán +3). **Bé vé số** (một lần): nấu cơm mỗi tối (300k/tháng trừ vào lời, uy tín +4, 4 tháng có giấy khen dán xe đẩy, 8 tháng bé xin phụ quán: nhận làm dọn rửa / chạy bàn Tập sự lương ×0,7 · để bé học) · mua hết xấp 200k (6% trúng an ủi 2tr). Bé ngồi học trên ghế xanh cạnh tủ bia. **Con gái chú Hai lên đón** (hùn từ 6 tháng, ngày 8): xin cho chú ở lại (chỉ được khi tháng trước có lời và chú mệt dưới 50%, không thì "tháng sau con lên coi lại") · để chú về, mình giữ quán (hết chia lời, phụ bếp đứng chảo, chưa có thì quán nghỉ, khách ×0,85) · đóng quán (trả hết người làm, thu sổ, chảo gang treo trước Trọ Xanh). **Phường dẹp vỉa hè** (lấn hẻm từ 5 tối): dẹp vô · khất (50% phạt 1,5tr) · nhờ chú Bảy (uy tín từ 50, thân −2). **Xe ốc dạo** đậu dưới lòng hẻm bên phải: kệ (khách ×0,8 14 ngày) · hạ giá ×0,85 14 ngày · mời anh Tú vào chạy bàn / dọn rửa (Tập sự; quán đủ người thì anh đẩy xe đi chỗ khác). **Đêm chung kết** (tháng 6, 7, 12): mượn TV cô Tư (khách ×2, quán kham ×1,6, mở tới 24h, hẻm −1, cô Tư +2) · thôi (khách ×0,5). **Cúp điện** (tháng 4–9): thắp nến (khách ×0,7 ngồi lâu ×1,3, 20% một cặp thành đôi +3, vui +3; cả quán tối, nến trong lon bia, bóng đèn tắt; có Bể từ cấp 3 thì máy sục tắt, 30% ốc trong bể chết) · nghỉ sớm. Bảng quán: 📌 Đang có chuyện (còn mấy đêm), ⏳ Sắp tới, dòng bé vé số, chú về quê, khách quen. Thử `?quanoc&tinhoc=matngu` (chungban / totinh / karaoke / review / daubung / veso / velon / congai / congaimet / dep / xedao / bongda / matdien), `&ocveso` (=khen), `&chuve`; scratchpad pw/oc23.js (từng lựa chọn: `node pw/oc23.js matngu,dep`, `NG=bep` còn chỗ trống), oc23b.js (đếm bốc), oc23c.js (chụp: `node pw/oc23c.js matdien:0:gio=20.5`), oc23e.js (chảo treo), oc23f.js (bảng, lưu, ván cũ) |
| **6** ✅ | Việc Cô Ba giao: js/systems/shop-tasks.js thêm làn thứ hai 'oc' (state.shopTasks.oc; view / claim / all / nameOf nhận làn), data/tasks.js `shops.oc` 7 việc (thứ tự ở mục 13), khung Cô Ba giao và tab Nhiệm vụ có cả hai làn; tháng êm tính ở Oc.monthEnd (`quiet`: hùn, mở từ 5 tối, Oc.noisy() rỗng). 6 chỉ dẫn oc-mo / oc-gio / oc-vo / oc-ngoi / oc-het / oc-nguoi; Sổ tay mục Quán ốc chú Hai (khoá tới khi có Trọ Xanh; đứng trong quán bấm ? là mở). 10 thành tựu mục 'oc', tổng 138. Bot (vắng chủ, có chạy bàn + dọn rửa, phần mình sau lương): cấp 0 ~1,7tr/tháng, cấp 2 ~7–10tr, nâng hết ~12–17tr; đứng bán cả tháng nâng hết ~22tr. Ngang quán cơm, căn tin nên không đổi số. Thử `?quanoc=ngoai&viecoc=oc-hoa` (mã việc hoặc số), `&chidan` |

## Đã chốt

24/12/2026:

1. Hùn với chú Hai thì **chia đôi lời**, chú không lấy lương.
2. **Giữ** cách **cho chú thuê chỗ** (2tr/tháng, chú tự quyết giờ giấc) cho người chơi muốn nhàn.
3. Tình huống 8: **người chơi chọn** cho chú ở lại hay về quê thật. Chú về thì không quay lại nữa.
4. **Làm đủ như ba quán kia**: có cảnh vỉa hè đứng bán, nâng cấp nhiều, người làm, luật, mùa, phần phụ. Bỏ bản gọn.
5. **Mình trả hết tiền nâng cấp.** Lời chia đôi không trừ tiền nâng cấp, giống quán chị Lụa.
6. **Cho chú thuê chỗ** thì mình vào cảnh ngồi xem, không bán, không nâng cấp. Chú tự nâng dần một món mỗi 3 tháng.
7. **Ngồi chung ở quán ốc có đổi quan hệ trong dãy**, tối đa ±3 mỗi cặp mỗi tháng. Quan hệ khác dãy chỉ dùng ở quán ốc.
