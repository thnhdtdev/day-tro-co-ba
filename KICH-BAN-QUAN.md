# Dãy Trọ Cô Ba — Kịch bản Quán theo khu (bản nháp)

Cập nhật: 21/12/2026 · Ý của người dùng: mỗi khu Chương 4 có một quán hợp khu đó, bấm vào quán thì vào trong, nhìn từ trên xuống, đặt bàn ghế, người làm nấu, thu ngân, dọn dẹp. Nối tiếp [KICH-BAN-CHUONG-4.md](KICH-BAN-CHUONG-4.md).

Mọi con số là **đề xuất**, chạy bot chỉnh sau như các chương trước.

**Đã chốt:**
- **Giờ trong quán: cách B.** Giờ game giữ nguyên (1 ngày = 20 giây). Quán không đi theo phút trong game mà theo **dòng khách**: giờ cao điểm dòng khách dày, giờ vắng thưa; ăn, ngồi, chờ tính bằng **giây thật**.
- Làm **cả ba quán**: Cơm công nhân (KCN) trước, rồi Cà phê sách (Làng Đại Học), Căn tin văn phòng (Phố Trung Tâm).
- Đề xuất mặc định cho quán cơm (người dùng chưa đổi): sang quán dì Năm 60tr · giữ cả ba đường với chị Lụa · thiếu người thì người chơi tự đứng thay · lời tối đa 10–12tr/tháng.

Còn chờ chốt: xem [mục cuối](#cần-chốt).

## Mục lục

0. [Phần chung ba quán](#0-phần-chung-ba-quán)
1. [Quán Cơm Công Nhân, KCN Bến Lúa](#a-quán-cơm-công-nhân-kcn-bến-lúa)
2. [Cà phê Sách, Làng Đại Học](#b-cà-phê-sách-làng-đại-học)
3. [Căn tin văn phòng, Phố Trung Tâm](#c-căn-tin-văn-phòng-phố-trung-tâm)
4. [So ba quán](#d-so-ba-quán)
5. [Các bước làm](#e-các-bước-làm)
6. [Cần chốt](#cần-chốt)

---

## 0. Phần chung ba quán

Ba quán dùng **chung một bộ máy**, chỉ khác luật. Làm xong quán cơm KCN thì hai quán sau phần lớn là dữ liệu và hình mới.

| Phần chung | Dùng lại |
| --- | --- |
| Cảnh trong quán nhìn từ trên xuống, kéo thả bố trí | Cảnh Vào nhà (InsideScene, Bố trí) |
| Dòng khách theo giờ (cách B) | Khách tiệm tạp hoá |
| Người làm 4 bậc, thiếu người thì người chơi tự đứng thay | Tìm người làm (Hire) |
| Thực đơn chọn mỗi ngày, nhập hàng tối trước | Nhập hàng tiệm tạp hoá |
| 5 cấp, cần bán đủ + có tiền | Cấp tiệm tạp hoá |
| Vắng chủ vẫn chạy nếu đủ người, lời ×0,8, có chuyện lớn thì quản lý gọi | Away, quản lý gọi (Chương 4) |
| Thu, chi vào sổ, sổ nợ ở tab Tài sản | Economy, Profile |

**Mỗi ván chỉ có một quán**, theo khu đã mua ở Chương 4. Mỗi quán có **một nét chơi riêng**:

| Quán | Nét chơi riêng |
| --- | --- |
| Cơm công nhân (KCN) | **Nhanh, đông**: giữ hàng chờ ngắn, ghi sổ tới ngày lương |
| Cà phê sách (Làng ĐH) | **Chỗ ngồi là tiền**: khách ngồi lâu, phải xếp chỗ khéo |
| Căn tin văn phòng (Phố TT) | **Chất lượng và tiếng tăm**: khách khó tính, đơn giao hàng, review lên xuống mạnh |

**Giữ hồn game:**
- Quán gắn với người thuê: người thuê dãy đó ăn ở quán thì vui hơn, quán ngon thì dãy đông người hỏi thuê, quán là chỗ nảy ra drama.
- Ít bấm mà có quyết định: người làm lo việc hằng ngày, người chơi bố trí, chọn món, xếp người, chỉ ra tay lúc có chuyện (bài học giữ xe, giặt đồ).
- Không thành bản sao game quán net: cái hay nằm ở người thuê và chuyện, không ở bàn ghế.
- Quán là khoản phụ, không lấn tiền phòng của cả hai dãy. Cân bằng nhẹ tay.

**Cách B, cụ thể:**
- Quán mở 6h–23h, khoảng 14 giây thật mỗi ngày. Khách vào liên tục theo mật độ của giờ đó.
- Ăn 4–6 giây, ngồi học (cà phê sách) 10–30 giây, chờ quá khoảng 8 giây thì bỏ đi.
- Ca sáng, ca đêm không phải ca riêng: chỉ là giờ mở cửa thêm (mở theo cấp) và dòng khách thưa hay dày.

---

# A. Quán Cơm Công Nhân, KCN Bến Lúa

## A1. Ý chính

- Chủ trọ có dãy ở KCN thì **sang lại quán cơm bình dân** ngay trong khu (lô `comBinhDan` đã có trên cảnh KCN).
- Bấm vào quán thì vào trong: bếp, tủ cơm kính, quầy thu ngân, bàn ghế, chỗ rửa.
- Nét riêng: **giờ trưa đông nghẹt** và **ghi sổ tới ngày lương mùng 10** (luật khu KCN đã có).

## A2. Mở quán

**Điều kiện:** đã sang lại dãy KCN và đã sở hữu đủ 1 tháng.

**Tình huống `q-di-nam` (dì Năm sang quán):**
> *"Con ơi, dì bán cơm ở đây 15 năm rồi, giờ lưng yếu, con trai rước về quê. Con có muốn sang lại quán không? Dì để 60 triệu, đủ nồi niêu bàn ghế."*

- **Sang lại 60tr:** có sẵn bàn ghế cũ, bếp gas, tủ cơm, **khách quen của dì Năm**.
- **Để suy nghĩ:** tháng sau dì hỏi lại, quá 2 lần thì dì sang cho người khác.

**Nếu đã giúp chị Lụa** (chuỗi `sp-lua`, chị đã mở quán cơm ở cổng dãy), thêm lựa chọn:
- **Rủ chị Lụa về làm bếp trưởng:** chị dẹp quán cổng, về nấu cho mình. Có bếp trưởng bậc Giỏi ngay, lương vừa.
- **Mở quán riêng, cạnh tranh với chị Lụa:** hai quán giành khách, quan hệ với chị xấu dần.
- **Hùn với chị Lụa:** chia lời 50/50, chị lo bếp, mình lo mặt bằng và người.

## A3. Trong quán

```
┌───────────────────────────────────────┐
│ BẾP: bếp gas · nồi cơm · thớt · bồn   │
├────────────┬──────────────────────────┤
│ TỦ CƠM KÍNH│  QUẦY THU NGÂN           │
├────────────┴──────────────────────────┤
│  bàn  bàn  bàn  bàn                   │  ← khu ngồi trong
│  bàn  bàn  bàn  bàn                   │
├───────────────────────────────────────┤
│  vỉa hè: bàn nhựa (mở khi có mái che) │  ← khu ngồi ngoài
└───────────────────────────────────────┘
       chỗ rửa chén · thùng rác · bình trà đá
```

- **Bố trí:** kéo bàn ghế, quạt, bình trà đá. Mỗi bàn 4 ghế.
- **Bình trà đá miễn phí:** đặt xa quá thì khách phải đi lấy, chậm.
- **Quạt:** chỗ ngồi không có quạt thì mùa nóng khách ăn vội, không quay lại.
- Chật quá thì lối đi kẹt, người làm đi chậm.

## A4. Thực đơn

**Cơm phần chọn món từ tủ kính:** cơm + 1 món mặn + 1 rau + canh.

- **Mỗi sáng chọn 4–8 món** trong tủ. Nhập nguyên liệu từ tối trước (chợ đầu mối 4 giờ sáng giao).
- **Món hết** thì khách chọn món khác, hoặc bỏ đi nếu không còn món thích.

| Nhóm | Ví dụ | Giá vốn | Ghi chú |
| --- | --- | --- | --- |
| Mặn rẻ | trứng chiên, đậu hũ sốt cà | thấp | Cuối tháng khách chọn nhiều |
| Mặn thường | thịt kho trứng, cá kho, gà xào sả | vừa | Món chính |
| Mặn ngon | sườn ram, cá chiên, thịt quay | cao | Ngày lương bán chạy |
| Rau, canh | rau muống xào, canh chua, canh bí | thấp | Thiếu thì khách chê |

**Giá một phần:** 25k / 30k / 35k (rẻ / thường / mắc).

**Ba quyết định riêng:**
1. **Cơm thêm miễn phí:** công nhân ăn nhiều, cho thêm thì khách quý quán, mình lời ít hơn.
2. **Trà đá miễn phí:** có hay không.
3. **Mang về hộp xốp hay hộp giấy:** hộp giấy đắt hơn mà sạch.

## A5. Giờ và dòng khách

| Giờ | Khách | Ghi chú |
| --- | --- | --- |
| 6–7h | Bánh mì, xôi mang đi | Mở từ cấp 3 |
| **11h–12h30** | Công nhân ra cổng | **Cao điểm**, dòng khách dày nhất |
| 17–18h | Mua mang về sau giờ tan ca | Xe đưa đón ghé ngang |
| 22–23h | Công nhân ca đêm | Mở từ cấp 4, ít khách mà khách quen |

## A6. Khách

- **Công nhân:** đông nhất, ăn nhanh, chờ lâu là bỏ đi.
- **Người thuê dãy mình:** ăn ở quán thì vui thêm, bao cơm tháng được giảm (A10).
- **Chú Lâm xe ôm và các tài xế:** ăn muộn, ngồi lâu, kể chuyện. Thân chú Lâm thì chú dẫn khách tới.
- **Quản đốc, tổ trưởng:** ít, ăn món ngon, đặt suất cho cả tổ.

Hàng chờ trước tủ cơm. Chờ quá lâu là bỏ đi và quán mất điểm tiếng. Biểu tượng trên đầu khách: 😊 vui, 😤 chờ lâu, 🤢 món dở, 💸 xin ghi sổ.

## A7. Người làm

| Vị trí | Làm gì | Thiếu thì |
| --- | --- | --- |
| **Đầu bếp** | Nấu món, giữ món ngon | Món dở, khách ít quay lại |
| **Phụ bếp / múc cơm** | Múc cơm ở tủ kính | Hàng chờ dài, người chơi phải bấm múc thay |
| **Thu ngân** | Tính tiền, ghi sổ | Người chơi bấm thu tiền như tiệm tạp hoá (có nút Thu hết) |
| **Dọn rửa** | Dọn bàn, rửa chén | Bàn bẩn không ngồi được, mất chỗ |

- 4 bậc Tập sự → Cao thủ như đã có.
- **Mệt:** làm cả tuần thì cuối tuần chậm, dễ xin nghỉ.
- **Người thuê làm thêm:** người thuê dãy KCN xin phụ quán, đổi lại giảm tiền phòng. Rẻ mà vui, nhưng nghỉ ngang khi xưởng tăng ca.
- Người chơi gần như chỉ đứng xem. Chỉ bấm khi có chuyện, hoặc tự đứng thay vị trí thiếu.

## A8. Ghi sổ tới ngày lương

- Cuối tháng công nhân hết tiền, xin **ghi sổ tới ngày 10**.
- Luật chủ đặt cho thu ngân: **cho ghi sổ tất cả** (đông, rủi ro) · **chỉ khách quen** · **không ghi sổ** (an toàn, mất khách cuối tháng).
- **Ngày 10:** phần lớn trả đủ, có người trả một nửa, có người **nghỉ việc biến mất**.
- **Xưởng cắt giảm** (`kcn-cat-giam`): sổ nợ dồn, nhiều người không trả nổi. Có lựa chọn **xoá nợ** để giữ tình nghĩa.
- **Sổ nợ quán** hiện ở tab Tài sản.

## A9. Gắn với người thuê

- **Bao cơm tháng:** người thuê dãy KCN đăng ký ăn trưa cả tháng, giảm 15%, trừ thẳng vào tiền phòng. Vui +3, ít khi bỏ đi.
- **Quán đông thì dãy đông:** quán từ 4 sao thì người xem phòng dãy KCN ×1,3 (*"ở đây có quán cơm ngon ngay dưới"*).
- **Quán là chỗ nảy chuyện:** người thuê gặp nhau ở quán và thân hơn, tỏ tình ở bàn cuối, hai tổ cãi nhau giành bàn.
- **Thoại riêng:** người thuê đi ngang quán nói câu về món hôm nay.

## A10. Tình huống

| id | Chuyện | Lựa chọn |
| --- | --- | --- |
| `q-tang-ca` | Xưởng tăng ca đột xuất, đặt 40 suất giao tận xưởng | Nhận (cả bếp chạy, thiếu người thì trễ) · nhận nửa · từ chối |
| `q-hop-dong-xuong` | Quản đốc muốn ký suất ăn hằng ngày, ép giá 22k | Ký (đều tiền, lời mỏng) · mặc cả 25k (50% họ đi chỗ khác) · không ký |
| `q-gia-thit` | Giá thịt heo tăng mạnh | Tăng giá phần · bớt thịt thêm trứng đậu · chịu lỗ một tháng |
| `q-toc` | Khách la có sợi tóc trong cơm, quay clip | Xin lỗi + miễn tiền · đổi phần · cãi (review xấu) |
| `q-ve-sinh` | Đoàn kiểm tra vệ sinh an toàn thực phẩm | Đủ chuẩn thì qua · thiếu thì phạt, sửa trong 1 tuần |
| `q-ngat` | Công nhân trẻ xỉu vì nhịn ăn tiết kiệm tiền gửi về quê | Cho ăn miễn phí · cho ghi sổ dài · gọi tổ trưởng |
| `q-chi-lua` | (Nếu cạnh tranh) chị Lụa giảm giá còn 22k | Giảm theo · giữ giá, làm ngon hơn · qua nói chuyện hùn |
| `q-dau-bep` | Đầu bếp có quán khác trả cao hơn | Tăng lương · để đi · nhờ chị Lụa nấu tạm |
| `q-mua-ngap` | Mưa ngập trước quán | Đưa cơm tận xưởng bằng xe ba gác · nghỉ một buổi |
| `q-tet` | Tết công nhân về quê, KCN vắng | Đóng quán 2 tuần · bán cho người ở lại (ít khách, khách cảm động) |
| `q-sau-tet` | Sau Tết người mới lên đông | Thêm bàn vỉa hè · thuê thêm người tạm |
| `q-di-nam-ve` | Dì Năm lên thăm quán cũ | Mời dì nấu một bữa: cả quán +, khách cũ quay lại |

## A11. Nâng cấp

| Cấp | Mở |
| --- | --- |
| 1 | Quán cũ của dì Năm: ghế nhựa, bếp gas, 4 bàn |
| 2 | Bàn inox, quạt trần, thêm 2 bàn, tủ cơm giữ nóng |
| 3 | **Mái che vỉa hè** (+4 bàn ngoài), mở sáng, nồi cơm công nghiệp |
| 4 | Bếp công nghiệp, **mở ca đêm**, **xe đẩy giao cơm vào xưởng** |
| 5 | Quạt hơi nước, bảng hiệu đèn, **hợp đồng suất ăn nhiều xưởng** |

Mỗi cấp cần bán đủ số suất và có đủ tiền, như tiệm tạp hoá.

**Người dùng thêm (21/12/2026): nhiều nâng cấp, từng món nâng riêng** (quầy, bàn ghế…), mỗi món nhiều cấp, có hình riêng từng cấp. Làm ở Bước 1B. Đề xuất (chờ người dùng xem):

| Món | Cấp | Tác dụng |
| --- | --- | --- |
| Bàn ghế | ghế nhựa + bàn inox cũ → bàn inox mới → bàn gỗ ghế đẩu → bàn gỗ có tựa | ngồi ăn nhanh / chậm, khách vui, ít dơ |
| Số bàn | 4 → 5 → 6 (+ vỉa hè khi có mái che) | thêm chỗ ngồi |
| Tủ cơm | tủ kính cũ → tủ giữ nóng → tủ inox dài 12 khay | múc nhanh hơn, thêm món |
| Quầy thu ngân | bàn gỗ + hộp tiền → máy tính tiền → máy quét mã | thu nhanh, khách chờ trả lâu hơn mới bực |
| Bếp | bếp gas 2 lò → 3 lò → bếp công nghiệp | nấu được nhiều, mở sáng / đêm |
| Nồi cơm | nồi điện → nồi công nghiệp | gạo đủ cả ngày |
| Tủ đông / kho | thùng xốp → tủ đông → kho lạnh | chứa nhiều, thịt cá để lâu hơn |
| Quạt | không → quạt đứng → quạt trần → quạt hơi nước | mùa nóng khách ăn chậm, vui |
| Bình trà đá | bình nhựa → thùng inox có vòi | khách vui |
| Chỗ rửa | thau → bồn rửa → máy rửa chén | dọn bàn nhanh |
| Bảng hiệu | bảng sơn → hộp đèn → bảng LED | khách mới ghé nhiều hơn |

## A12. Tiền

| Lúc | Lời / tháng (đã trừ lương, nguyên liệu) |
| --- | --- |
| Mới sang quán (cấp 1) | ~2–3tr |
| Cấp 3, đủ người | ~5–7tr |
| Cấp 5, có hợp đồng xưởng | ~10–12tr |

- Sang quán 60tr, mỗi cấp 10–40tr. Nâng hết khoảng 1 năm.
- Lương 4 người làm khoảng 8–12tr/tháng, là cái giá lớn nhất.
- Bot 3 kiểu: chủ siêng, chủ lười (để người làm tự chạy), chủ cho ghi sổ hết.

## A13. Việc Cô Ba giao và thành tựu

**Việc Cô Ba giao:** bán 100 suất · không ai bỏ đi vì chờ trong 1 tuần · thu đủ sổ nợ ngày 10 · nâng quán cấp 3.

**Thành tựu:** Nối nghiệp dì Năm · Cơm thêm thoải mái (bật cơm thêm 3 tháng) · Sổ nợ sạch (một ngày 10 không ai quỵt) · Bếp của chị Lụa · Nghìn suất cơm · Nuôi cả xưởng (ký hợp đồng suất ăn).

## A14. Vẽ mới

Nền quán, bếp, tủ cơm kính, quầy, bàn inox, ghế nhựa, quạt · 15–20 món trong tủ kính (khay 8×6 pixel) · dì Năm · mặt tiền quán ở lô `comBinhDan`.

---

# B. Cà phê Sách, Làng Đại Học

## B1. Ý chính

Quán nhỏ, ấm, nhiều kệ sách. Sinh viên tới học bài, ngồi cả buổi với **một ly trà đá**. Cái khó **không phải đông khách** mà là **khách ngồi lâu quá**: chỗ ngồi kín mà tiền vào ít.

## B2. Mở quán

Trên cảnh Làng Đại Học đã có lô **tiệm sách cũ** (`sachCu`).

**Tình huống `qs-ong-khai`:**
> *"Tiệm sách này ông giữ 30 năm, giờ sinh viên đọc điện thoại hết rồi. Con mở cà phê thì giữ giùm ông mấy kệ sách nha, đừng bán ve chai."*

- **Sang lại 45tr:** có sẵn 3 kệ sách cũ và vài cái bàn gỗ.
- **Hứa giữ kệ sách:** ông Khải hay ghé đọc báo, kể chuyện. Sau có tình huống tặng sách quý.
- **Dẹp kệ sách lấy chỗ:** thêm 2 bàn, ông Khải buồn, không ghé nữa.

## B3. Trong quán

```
┌──────────────────────────────────────┐
│ QUẦY PHA CHẾ        │ KỆ SÁCH · KỆ SÁCH│
├─────────────────────┴────────────────┤
│ KHU YÊN LẶNG: bàn 1 người, ổ điện    │
├──────────────────────────────────────┤
│ KHU NHÓM: bàn dài 6 người            │
├──────────────────────────────────────┤
│ GÁC XÉP: phòng học nhóm (mở cấp 3)   │
└──────────────────────────────────────┘
```

- **Khu yên lặng và khu nhóm phải tách nhau.** Nhóm ồn ngồi sát khu yên lặng thì khách học bài bực, về sớm.
- **Ổ điện:** bàn có ổ ai cũng giành. Bàn không có ổ thì khách hết pin là về.
- **Wifi:** gói thường thì giờ đông chậm, khách than. Gói mạnh thì tốn tiền tháng.
- **Kệ sách** gần khu yên lặng thì khách mượn đọc, vui thêm.

## B4. Thực đơn

- Rẻ: trà đá, nước sâm, cà phê sữa đá **15–25k**.
- Thêm: trà sữa, bánh mì que, mì ly, combo "học xuyên đêm" (cà phê + bánh).

**Bốn quyết định riêng:**
1. **Giới hạn giờ ngồi:** không giới hạn (vui, ít tiền) · 2 tiếng phải gọi thêm (tiền hơn, có khách bực) · tính tiền theo giờ ngồi.
2. **Phụ thu sạc pin:** miễn phí hay 5k.
3. **Mượn sách:** miễn phí, đặt cọc, hay bán sách cũ.
4. **Mở khuya:** tới 23h, hay mùa thi mở thâu đêm.

## B5. Khách và mùa (dùng lịch khu đã có)

| Mùa | Tháng | Quán |
| --- | --- | --- |
| **Nhập học** | 8–9 | Tân sinh viên ghé thử, đông, gọi món đắt hơn |
| **Mùa thi** | 12, 6 | **Kín chỗ cả ngày**, ngồi lâu nhất, cần khu yên lặng |
| **Hè** | 6–7 | Sinh viên về quê, vắng |
| Tết | 1–2 | Gần như đóng cửa |

**Khách:** sinh viên ôn thi, nhóm làm đồ án, người làm tự do mang laptop, cặp đôi học chung, nghệ sĩ ngồi vẽ.

## B6. Người làm

| Vị trí | Làm gì |
| --- | --- |
| **Pha chế** | Pha nước, món ngon hay dở |
| **Phục vụ** | Mang nước, nhắc khách ngồi quá giờ |
| **Thu ngân** | Tính tiền (thiếu thì người chơi bấm thay) |
| **Dọn dẹp** | Dọn bàn, xếp sách |

- **Sinh viên làm thêm:** lương ×0,6 nhưng **nghỉ mùa thi** và **nghỉ hè về quê**.
- **Bảo** (người đặc biệt Làng ĐH): đã giúp em ở chuỗi học bổng thì em xin làm thêm ở quán. Siêng, lương rẻ, rồi có ngày ra trường và đi.

## B7. Gắn với người thuê

- Người thuê dãy Làng ĐH học ở quán thì **mùa thi bớt buồn**: luật "ở cạnh người ồn thì buồn thêm" nhẹ đi một nửa.
- Quán đẹp thì mùa nhập học người xem phòng tăng thêm.
- Người thuê **là nghệ sĩ** xin treo tranh bán ở quán, hoặc hát mỗi tối thứ Bảy.

## B8. Tình huống

| id | Chuyện | Lựa chọn |
| --- | --- | --- |
| `qs-mot-ly` | Nhóm 6 người gọi 2 ly, ngồi từ sáng tới tối | Nhắc khéo · tính theo giờ · kệ (khách quen) |
| `qs-cup-dien` | Cúp điện đúng mùa thi | Mua máy phát 8tr · nến, ngồi tạm · đóng cửa |
| `qs-open-mic` | Câu lạc bộ âm nhạc xin tổ chức đêm nhạc | Cho mượn quán (đông, ồn) · thu phí · không cho |
| `qs-quen-laptop` | Khách quên laptop, có người muốn lấy | Giữ, chờ chủ · đăng lên nhóm trường |
| `qs-to-tinh` | Hai bạn hay ngồi cùng bàn, một người nhờ giúp tỏ tình | Giúp (nến, nhạc) · từ chối khéo |
| `qs-sach-quy` | Ông Khải tặng một cuốn sách xưa quý | Trưng ở quầy (quán +sao) · bán được giá |
| `qs-review-tiktok` | Một bạn quay TikTok "quán học bài chill" | Cho quay · không cho. Nổi thì mùa sau đông ×1,5 |
| `qs-thi-xong` | Hết mùa thi, cả lớp xin quán làm tiệc | Nhận (lời, ồn) · không nhận |
| `qs-co-hoa` | Cô Hoa cơm tấm muốn bán cơm hộp trong quán | Hợp tác chia tiền · không (giữ quán sạch mùi) |

## B9. Nâng cấp

| Cấp | Mở |
| --- | --- |
| 1 | Quán cũ: 4 bàn, quạt, wifi thường |
| 2 | Ổ điện mọi bàn, máy lạnh nhỏ, thêm kệ sách |
| 3 | **Gác xép phòng học nhóm** cho thuê theo giờ (nguồn tiền chính) |
| 4 | Mở thâu đêm mùa thi, wifi mạnh, ghế êm |
| 5 | Góc in ấn, máy chiếu cho nhóm thuyết trình, sân sau trồng cây |

## B10. Tiền

**Quán lời ít nhất** nhưng dễ chơi nhất.

| Lúc | Lời / tháng |
| --- | --- |
| Mới mở | ~1,5–2,5tr |
| Cấp 3 có phòng học nhóm | ~4–6tr |
| Cấp 5 | ~7–9tr |

Mùa thi lời nhiều nhất, hè gần như hoà vốn.

## B11. Việc Cô Ba giao và thành tựu

**Việc Cô Ba giao:** giữ kệ sách của ông Khải · qua một mùa thi không ai bỏ về vì ồn · cho thuê phòng học nhóm 20 lượt.

**Thành tựu:** Giữ sách cho ông Khải · Thâu đêm mùa thi · Quán học bài nổi tiếng (TikTok nổi) · Bảo phụ quán.

---

# C. Căn tin văn phòng, Phố Trung Tâm

## C1. Ý chính

Quán ở **sảnh toà văn phòng**: sáng bán cà phê mang đi, trưa bán cơm văn phòng, có **đơn giao hàng qua app**. Khách trả cao nhưng **khó tính**: chậm một chút là chê, chê là review rớt mạnh (luật khu "review lên xuống mạnh gấp 1,5" đã có). Cái khó là **giữ chất lượng đều**.

## C2. Mở quán

**Tình huống `qv-chi-tram`** (cần thân với chị Trâm từ 40):
> *"Ê, căn tin sảnh toà chị đang trống nè. Ban quản lý muốn người làm ăn đàng hoàng. Em có muốn thuê không? Chị nói giùm cho."*

- **Thuê mặt bằng:** cọc 30tr + **tiền thuê 6tr/tháng** (khác hai quán kia là mua đứt).
- **Luật ban quản lý toà:** không nấu mùi nặng (không chiên cá, không mắm), giữ sạch, phải có giấy vệ sinh an toàn thực phẩm.
- Chưa đủ thân thì chị Trâm nói *"Để chị hỏi thử"*, tháng sau hỏi lại.

## C3. Trong quán

```
┌──────────────────────────────────────┐
│ QUẦY BARISTA · MÁY PHA │ TỦ CƠM HỘP  │
├────────────────────────┴─────────────┤
│ QUẦY ORDER / THU NGÂN · KỆ ĐƠN APP   │
├──────────────────────────────────────┤
│ BÀN CAO đứng ăn nhanh · BÀN 2 NGƯỜI   │
├──────────────────────────────────────┤
│ cửa kính ra sảnh · cửa sau cho shipper│
└──────────────────────────────────────┘
```

- **Đường đi của khách và shipper không được cắt nhau.** Shipper chen qua hàng chờ thì khách bực.
- **Bàn cao** quay vòng nhanh, **bàn 2 người** khách ngồi lâu mà gọi nhiều.
- **Kệ đơn app** gần cửa sau thì shipper lấy nhanh, sao trên app cao.

## C4. Thực đơn

- **Sáng:** cà phê máy, cà phê phin, bạc xỉu, croissant, bánh mì **35–60k**.
- **Trưa:** cơm văn phòng, salad, cơm gạo lứt, mì Ý **55–85k**.
- **Chiều:** trà, bánh ngọt, **tiệc trà cho phòng họp**.

**Bốn quyết định riêng:**
1. **Cà phê máy hay phin:** máy nhanh, đều, đắt tiền máy. Phin rẻ mà chậm, khách Việt thích, khách nước ngoài lạ.
2. **Lên app giao hàng:** app ăn 20% mỗi đơn, nhưng thêm nhiều đơn. Có **sao trên app** riêng.
3. **Thẻ tích điểm:** khách quen quay lại nhiều hơn, mình giảm chút ít.
4. **Hộp đựng:** nhựa rẻ, giấy đắt. Khách văn phòng và khách nước ngoài khen hộp giấy.

## C5. Khách và giờ

| Giờ | Khách | Đặc điểm |
| --- | --- | --- |
| 7–9h | Nhân viên lên làm | **Mang đi, phải nhanh** |
| 11h30–13h | Ăn trưa | Đông nhất, gọi cơm, ngồi ăn |
| 14–16h | Tiệc trà phòng họp, đơn app | Ít khách tại chỗ, nhiều đơn |
| 17–19h | Tan làm, mua mang về | Thưa |

**Cuối tuần toà vắng, quán gần như nghỉ.**

**Khách:** nhân viên văn phòng, sếp đặt tiệc, khách nước ngoài, shipper lấy đơn, khách tới họp. Mỗi lần chậm, sai món, nguội thì có thể **viết review ngay**; làm tốt thì có thể khen.

## C6. Người làm

| Vị trí | Làm gì |
| --- | --- |
| **Barista** | Pha cà phê. Bậc cao làm latte art, khách chụp hình khen |
| **Bếp** | Nấu cơm trưa, làm salad |
| **Order / thu ngân** | Nhận món, nhận đơn app |
| **Dọn + đóng gói** | Dọn bàn, gói đơn app |

- Lương ×1,3 so với hai quán kia, nhưng người giỏi dễ tìm hơn.
- **Barista Cao thủ** dễ bị quán chuỗi **giành** nhất (dùng lại chuyện bị giành người).

## C7. Đối thủ: quán chuỗi cà phê

Lô **cà phê mới** (`caPheMoi`) trên cảnh Phố TT thành **chuỗi cà phê** (tên hư cấu, ví dụ "The Daily Brew"):
- Giá rẻ hơn 10%, mua 1 tặng 1 mỗi quý.
- Mình thắng bằng **chất lượng**, **thân với khách quen**, **cơm trưa** (họ không có).
- Một lần họ hỏi mua lại quán (`qv-chuoi-mua`).

## C8. Gắn với người thuê

- Người thuê dãy Phố TT ăn sáng ở quán thì **đỡ than thiếu tiện nghi**: luật thiếu máy lạnh, nước nóng, wifi nhẹ đi.
- Quán từ 4,5 sao trên app thì người xem phòng dãy TT tăng.
- **Anh Leo** (khó tính, nước ngoài) chấm điểm quán từng thứ. Khen thì cộng nhiều, chê thì rớt mạnh. Có thể nhờ anh viết **menu tiếng Anh**.

## C9. Tình huống

| id | Chuyện | Lựa chọn |
| --- | --- | --- |
| `qv-tiec-hop` | Công ty tầng 7 đặt tiệc trà 30 người lúc 3 giờ, báo trước 2 tiếng | Nhận (cả quán chạy) · nhận, thuê người tạm · từ chối |
| `qv-hop-dong` | Một công ty muốn đặt cơm trưa 20 suất mỗi ngày | Ký (đều tiền, ép giá) · không ký |
| `qv-review-1sao` | Khách viết 1 sao vì chờ 10 phút | Xin lỗi + tặng phiếu · giải thích · kệ |
| `qv-app-sale` | App mời chạy khuyến mãi, quán chịu 30% | Chạy (đơn ×2, lời mỏng) · không |
| `qv-mui` | Ban quản lý nhắc mùi đồ ăn bay lên sảnh | Máy hút mùi 15tr · bỏ món chiên · cãi (bị phạt) |
| `qv-barista` | Quán chuỗi rủ barista của mình qua | Tăng lương · để đi · hứa cho đi học thêm |
| `qv-latte` | Khách nổi tiếng chụp latte art đăng mạng | Mời ly sau · kệ. Nổi thì tháng sau đông |
| `qv-mat-dien-toa` | Toà bảo trì điện cả ngày | Bán phin, bánh mì nguội · nghỉ |
| `qv-chuoi-mua` | Quán chuỗi hỏi mua lại quán | Bán · không bán |
| `qv-leo-menu` | Anh Leo chê menu không có tiếng Anh | Nhờ anh viết · tự dịch (có chỗ sai, khách cười) · kệ |

## C10. Nâng cấp

| Cấp | Mở |
| --- | --- |
| 1 | Quầy nhỏ, cà phê phin, 4 bàn |
| 2 | **Máy pha cà phê**, tủ cơm hộp mát |
| 3 | **Lên app giao hàng**, kệ đơn, cửa sau cho shipper |
| 4 | Bếp nhỏ có máy hút mùi, cơm nóng, **tiệc trà phòng họp** |
| 5 | Mở rộng nửa sảnh, ghế sofa, **hợp đồng cơm trưa nhiều công ty** |

## C11. Tiền

**Quán lời nhiều nhất mà rủi ro nhất**: thuê mặt bằng cao, lương cao, review xấu là khách giảm liền.

| Lúc | Lời / tháng (đã trừ thuê 6tr) |
| --- | --- |
| Mới mở | ~1–3tr (có tháng lỗ) |
| Cấp 3 có app | ~6–8tr |
| Cấp 5 có hợp đồng | ~12–14tr |

## C12. Việc Cô Ba giao và thành tựu

**Việc Cô Ba giao:** giữ 4,5 sao trên app một tháng · nhận 5 tiệc trà phòng họp · không thua quán chuỗi trong một quý.

**Thành tựu:** Căn tin của chị Trâm · Latte art nổi tiếng · Menu anh Leo viết · Không bán cho chuỗi.

---

## D. So ba quán

| | Cơm công nhân | Cà phê sách | Căn tin văn phòng |
| --- | --- | --- | --- |
| Khu | KCN Bến Lúa | Làng Đại Học | Phố Trung Tâm |
| Có quán | Sang lại 60tr | Sang lại 45tr | Thuê 6tr/tháng + cọc 30tr |
| Cái khó | Hàng chờ, ghi sổ | Khách ngồi lâu, xếp chỗ | Khách khó tính, review |
| Cao điểm | Trưa | Mùa thi | Sáng + trưa ngày thường |
| Lúc vắng | Tết | Hè, Tết | Cuối tuần |
| Người quen | Chị Lụa, chú Lâm, dì Năm | Ông Khải, cô Hoa, Bảo | Chị Trâm, anh Leo |
| Lời tối đa | 10–12tr | 7–9tr | 12–14tr |
| Độ khó | Vừa | Dễ | Khó |

---

## E. Các bước làm

**Quán cơm KCN (làm trước, dựng bộ máy chung):**
1. Quán cơ bản: sang quán, cảnh trong quán, bàn ghế, thực đơn, dòng khách, thu tiền, giờ cao điểm.
   - **1A xong** (21/12/2026, nhánh `quan`): dì Năm hỏi sang quán (q-di-nam, 60tr), cảnh trong quán nhìn từ trên xuống, khách theo dòng giờ, mình múc / thu / dọn; **tự nhập nguyên liệu** (người dùng muốn: gạo, thịt, cá, trứng, rau; đặt hôm nay sáng mai 6 giờ giao hoặc chạy chợ mua liền +20%; thịt cá rau để 2 ngày, trứng 7, gạo không hư; có người làm thì họ nhập giùm). Chưa có người làm nên mình đứng quán quán mới mở.
   - **1B xong** (21/12/2026): 13 món, 44 cấp (data/quan.js `up`: bàn ghế, số bàn 4 → 8, tủ cơm, quầy thu ngân, bếp, nồi cơm, tủ đông, quạt / máy lạnh, trà đá, chỗ rửa, bảng hiệu, tường sàn, trang trí), mỗi cấp cần bán đủ số phần + tiền. Tác dụng gộp ở `Quan.fx`: khang trang (+% khách), khách chịu chờ múc / chờ trả tiền lâu hơn, bấm một lần múc 2–3 phần, mã QR khách tự trả, bàn dơ tự dọn, bếp + nồi nấu tối đa bao nhiêu phần một ngày (30 → 175), kho chứa nhiều + để lâu, bếp lớn mở bán từ 6h và tới 23h. Hình từng món từng cấp: js/gfx/quan-art.js (cảnh vẽ sẵn theo cấp, đổi cấp thì vẽ lại). Bảng quán có tab Nâng cấp (nút Nâng cấp ở thanh dưới; bấm một món trong quán lúc rảnh cũng mở). Bảng hiệu ngoài mặt tiền đổi theo cấp. Tài sản tính quán = 80% giá sang + nửa tiền nâng cấp. Thử `?quan&capquan=2` (=max, =0).
   - **1C xong** (21/12/2026): nút Bố trí trong quán, kéo bàn (cả 4 ghế) và **quạt đứng** (người dùng bỏ quạt trần: Quạt cấp 1 / 2 / 3 = 1 / 3 / 4 cây, cấp 3 là quạt hơi nước mát xa hơn, cấp 4 máy lạnh thì cất quạt). Bàn không chồng nhau, không lấn khu trước tủ cơm; chân quạt và mặt bàn chắn lối, mọi ghế phải còn lối đi tới (không thì báo "kẹt lối đi"); khách tự tìm lối theo bố trí. Ghế ngoài tầm quạt: tháng 4–7 khách ăn vội, chê nóng, quán bớt tới 20% khách. Lúc bố trí: vòng xanh tầm quạt, chấm xanh / đỏ từng ghế. Mở thêm bàn / quạt mà chỗ mặc định bị chiếm thì tự tìm chỗ trống gần đó. Nút Xếp như cũ. Bình trà đá chưa kéo được (gắn tường).
   - **Quán rộng thêm** (21/12/2026, người dùng muốn rộng không gian, không phải phóng to): quán rộng 264 → 408 điểm, thêm gian ăn bên phải (cột ngăn, hai cửa sổ, bảng giá). Số bàn thêm 3 cấp: 10 bàn mở gian bên phải (12tr, bán 600 phần), 12 bàn (18tr, 900), 14 bàn (26tr, 1.300). Quạt hơi nước 6 cây. Khu chừa thêm lối hàng chờ múc, hàng chờ trả tiền, lối ra cửa. Khung nhìn: máy tính thấy trọn cả quán; điện thoại thấy quanh tủ cơm, kéo ngang xem gian phải; nút − thu nhỏ thấy hết.
   - **Rác dưới sàn** (21/12/2026, ý người dùng): khách ăn xong 30% xả rác cạnh ghế (khăn giấy, ly nhựa, tăm, hộp xốp), khách mua về 12% vứt bao ni lông ở lối ra. Rác nằm lại qua ngày, tối đa 12 miếng, mỗi miếng bớt 2% khách (sàn đầy rác −24%); khách ngồi gần rác có khi chê. **Chưa có người làm thì chủ tự đi nhặt**: bấm rác (hoặc nút Nhặt rác) thì mình rời tủ cơm đi theo lối đi, nhặt gần trước xa sau rồi về; lúc đi không múc cơm, không thu tiền được (bấm Múc cơm / thu tiền thì chạy về trước, bỏ dở rác còn lại), khách vẫn tự quét mã nếu có. **Có người làm thì người làm đi nhặt** (làm ở bước người làm). Món nâng cấp mới Thùng rác: thùng nhỏ khắp quán 800k (khách xả rác còn 60%), thùng đạp chân + bảng giữ vệ sinh 3tr bán 150 phần (35%, +2% khách). Chừa thêm lối cho mình ra khỏi tủ cơm (không đặt bàn chắn).
2. Người làm + vắng chủ.
   - Chia 2A người làm trong quán · 2B vắng chủ (quán vẫn bán ×0,8 khi đủ người, người làm tự nhập nguyên liệu) · 2C người làm mệt / nghỉ, người thuê KCN làm thêm.
   - **2A xong** (21/12/2026): 3 việc, mỗi việc một người: Phụ bếp 3tr (đứng tủ cơm múc cho hàng chờ), Thu ngân 2,5tr (đứng quầy thu tiền), Dọn rửa 2tr (dọn bàn dơ, đi nhặt rác; có người dọn thì chủ khỏi rời tủ cơm). Tìm người như người làm dãy trọ (4 kênh, 4 bậc, tính cách, nét riêng mới Tay chân lanh lẹ làm nhanh ×1,25), nút Người làm ở thanh dưới trong quán; người xin việc đứng đợi trên vỉa hè trước quán, bấm vào là phỏng vấn. Người làm có mặt theo giờ mở cửa, đóng cửa mà còn khách thì làm cho xong. Lương theo ngày làm, trả cuối tháng vào sổ quán. Vẫn bấm Múc cơm / Thu tiền / Dọn bàn tay được để phụ thêm. Thử `?quan=co&quannguoi=1` (=muc,thu,don từng người · =gioi Cao thủ · =xin người xin việc đang đợi).
   - **2B xong** (21/12/2026): mình không đứng trong quán (ra cảnh KCN, qua dãy khác, về nhà) mà có Phụ bếp đi làm hôm đó + Thu ngân (hoặc mã QR khách tự trả) thì **người làm bán giùm**: khách bằng 80% lúc mình đứng, phụ bếp giỏi thì hơn (Cao thủ ~86%), thiếu người dọn mà chưa có bàn tự dọn thì ×0,85 và rác nằm lại; có người dọn thì họ nhặt rác. Không vẽ cảnh, chỉ cộng tiền, trừ kho, hết món thì khách bỏ đi. Mặt tiền quán mở cửa, sáng đèn, không còn bảng VÀO BÁN. Thiếu người thì như cũ: khách gặp cửa đóng. **Phụ bếp tự đặt hàng** mỗi tối 19 giờ cho ngày mai (đủ khách ước lúc vắng chủ + 10%), chừa lại 1tr, thiếu tiền thì báo không đặt; Tập sự đặt dư 25%; nút Tắt / Bật trong bảng quán. Bảng quán ghi thiếu ai, phần người làm bán giùm, và **ước lời / lỗ một tháng nếu để người làm bán** (quán mới chưa nâng cấp, đủ 3 người: lỗ ~1,4tr; nâng cấp 2: lời ~2,5tr; hết cấp: lời ~9tr). Phụ bếp nghỉ ngang thì báo, hôm đó vắng chủ là đóng cửa. Chỉ báo chuyện quán khi đang ở KCN. Thử `?quan=ngoai&quannguoi=1&gio=10.5` (=muc,thu không người dọn; &o=hem47 đứng ở hẻm 47).
   - **2C xong** (21/12/2026): **Mệt**: người làm quán mỗi ngày làm mệt thêm ~9% (chăm ít hơn, biếng nhiều hơn, quán hôm qua đông thì thêm), ngày nghỉ đỡ 70%. Mặc định **cả quán nghỉ chung một ngày mỗi tuần** (như quán cơm nghỉ Chủ nhật): mệt lên tới ~68% thì cuối tuần hơi chậm, nghỉ xong khoẻ lại. Mình **bỏ ngày nghỉ tuần** được (làm cả tháng, thêm ngày bán) nhưng mệt lên 100%: làm chậm tới −35%, từ 75% mỗi ngày 20% xin nghỉ ngang (vắng chủ là quán đóng), cuối tháng từ 90% thì 35% nghỉ việc luôn. Nút **Cho về nghỉ hôm nay** (không tính công, mai đỡ mệt). Ngày nghỉ tuần không tính lương; dòng ước lời / lỗ tính cả ngày nghỉ. **Người thuê làm thêm** (q-lam-them): đứng ở KCN từ ngày 5, quán còn thiếu việc, mỗi tháng 50% có một người thuê công nhân (hài lòng từ 30) xin phụ quán, Tập sự hoặc Lành nghề, lương 60% trừ vào tiền phòng (sổ ghi "Trừ tiền phòng…"), người đó vui +3 mỗi tháng; 10% mỗi ngày xưởng tăng ca không tới; mệt nhanh hơn ×1,2 (làm hai nơi); dọn đi thì thôi làm. Bảng Người làm quán có thanh mệt, ngày nghỉ, các nút. Thử `?quan=ngoai&quannguoi=1&quanmet=80` (mệt sẵn), `?quan=ngoai&quannguoi=muc,thu&lamthem` (người thuê xin phụ quán liền).
3. Ghi sổ tới ngày lương + gắn với người thuê.
   - Chia 3A ghi sổ tới ngày lương · 3B gắn với người thuê.
   - **3A xong** (22/12/2026): từ ngày 22 công nhân xin ghi sổ (5% khách, tăng dần tới 21% ngày 30), đầu tháng tới ngày 9 vẫn 18%; gần một nửa là khách quen. Mình đặt luật trong bảng quán: **Cho ghi hết** · **Chỉ khách quen** (mặc định) · **Không ghi sổ**; thu ngân và người làm bán giùm cũng theo luật đó. Không cho ghi thì một nửa ráng trả tiền mặt, một nửa bỏ đi. Khách được ghi sổ có cuốn sổ đỏ trên đầu ở quầy, thu thì nổi "Ghi sổ 30k". **Ngày 10** tự thu sổ: khách quen 85% trả đủ, 10% trả nửa; khách lạ 65% / 15%; còn lại nghỉ việc biến mất; có thông báo ở đâu cũng thấy. **Xưởng cắt giảm** (kcn-cat-giam) tháng đó hoặc tháng sau thì ngày 10 hỏi mình (q-so-no): Xoá sổ cho anh em (quán đông ×1,1 hai tháng, người thuê KCN +3, thân chú Lâm +4) · Ai trả được thì trả (thu được ít) · Đòi cho đủ (thu nhiều hơn mà quán vắng ×0,85 tháng đó, người thuê −2). Sổ nợ quán hiện ở tab Tài sản. Thử `?quan&ngay=28&ghiso=all`, `?quan=ngoai&quanso=3000000&ngay=9&gio=22`, thêm `&catgiam&quannguoi=1`.
   - **3B xong** (22/12/2026): **Bao cơm tháng**: bảng quán có nút Nhận bao cơm tháng; người thuê dãy KCN đăng ký (công nhân 60%, người khác 30%, hài lòng từ 30; liền lúc bật và đầu mỗi tháng), 11h30 quán múc sẵn phần cho họ (lấy kho, tính vào phần nấu), 26k một bữa (rẻ 15%), cuối tháng thu chung tiền phòng. Người bao cơm vui +3; quán đóng giờ trưa (mình không đứng, thiếu người làm, ngày nghỉ tuần) hay hết món thì họ nhịn, có thông báo, hụt từ 3 bữa thì buồn (−1 tới −3). **Quán đông thì dãy đông**: trung bình 7 ngày bán đủ 40 phần một ngày thì người hỏi thuê dãy KCN thêm 30% (bán ít thì thêm ít). **Chuyện ở quán** (đứng ở KCN từ ngày 6, mỗi tháng 50%, hai người thuê): ngồi chung bàn hoá ra cùng quê (q-gap-nhau), nhờ giữ bàn cuối để tỏ tình (q-to-tinh, một nam một nữ chưa vợ chồng), hai tổ giành bàn (q-gianh-ban). **Thoại**: người thuê dãy KCN đi làm về nói về món còn nhiều nhất trong tủ, người bao cơm khen tiện, hụt bữa thì than. Thử `?quan=ngoai&quannguoi=1&gio=10.6&baocom`, `?quan=ngoai&quantuan=40`, `?quan=ngoai&gio=12&chuyenquan=gap` (=totinh, =gianh).
4. Tình huống + chị Lụa.
   - Chia 4A tình huống của quán · 4B ba đường với chị Lụa (q-chi-lua, q-dau-bep nhờ chị Lụa nấu tạm).
   - **4A xong** (22/12/2026): 9 tình huống, chỉ bốc khi đã sang quán (`quan: true`, có cái cần sang đủ vài tháng), bốc như chuyện của dãy KCN, vắng chủ thì quản lý gọi / tự chọn cách an toàn. Chuyện để lại **hiệu ứng tạm** (khách ±%, giá phần, giá thịt, đóng cửa, người phụ tạm; bảng quán ghi "Đang có chuyện … còn N ngày"):
     - **Xưởng đặt suất tăng ca**: nhận 40 / nhận 20 / từ chối. Hộp ghi bếp + kho còn đủ bao nhiêu phần; chưa có Phụ bếp thì một mình múc tối đa 25. Giao đủ 40: tuần sau khách +10%; giao thiếu: −10%.
     - **Giá thịt tăng 40%** (một tháng): tăng giá phần +3k (khách −10%) · bớt thịt thêm trứng đậu (khách ít chọn thịt, −5%) · giữ giá chịu lời mỏng (khách quen +5%).
     - **Sợi tóc trong cơm**: xin lỗi miễn tiền (+3% một tuần) · đổi phần (−5% một tuần) · cãi (−20% hai tuần, chú Lâm −2).
     - **Đoàn kiểm tra vệ sinh**: cần chỗ rửa, thùng rác, tủ lạnh cấp 1 và sàn không quá 3 miếng rác. Đạt: giấy chứng nhận, khách +10% một tháng. Rớt: phạt 2tr, khách −15% tới khi sửa xong, 7 ngày chưa sửa phạt thêm 3tr. Xin hoãn một tuần được một lần (đoàn tự tới lại).
     - **Cậu công nhân xỉu vì nhịn ăn**: nuôi cơm tới cuối tháng 400k (khách +5% hai tuần, người thuê +2, chú Lâm +3) · ghi sổ dài 15 phần · gọi tổ trưởng.
     - **Mưa ngập** (tháng 6–10): chở 15 suất vô xưởng bằng ba gác 250k (tuần sau +5%) · vẫn mở (nửa khách) · nghỉ một buổi.
     - **Tết** (tháng 1): đóng 2 tuần (người làm nghỉ không tính công, bao cơm không tính hụt) · bán cho người ở lại (khách 35%, người thuê +3, chú Lâm +3, sau đó khách +10% hai tuần).
     - **Sau Tết đông** (tháng 2): kê bàn vỉa hè 800k (+35% hai tuần) · thuê người phụ tạm 1,2tr (+30%, vắng chủ vẫn bán dù thiếu Phụ bếp / Thu ngân) · kệ (+15% một tuần).
     - **Dì Năm lên thăm** (sang quán đủ 3 tháng, một lần): mời dì nấu một bữa 300k (+20% một tuần) · biếu quà 500k (+5%) · mời trà.
     - Thử `?quan=ngoai&quannguoi=1&gio=10&tinhquan=tangca` (=thit / toc / vesinh / ngat / ngap / tet / sautet / dinam).
   - **4B xong** (22/12/2026): **chị Lụa** (đã mở quán cơm ở cổng dãy KCN qua chuỗi sp-lua). Có quán mà quán chị còn ở cổng thì lúc mình đứng ở KCN chị ghé hỏi (q-lua, không chọn thì tháng sau hỏi lại):
     - **Rủ về làm bếp trưởng**: chị dẹp quán cổng (dãy hết tiền mặt bằng 1,5tr), làm Phụ bếp bậc Giỏi, lương 80% (3,35tr), khách quen của chị theo qua (+10%). Đang có phụ bếp thì người đó nhường chỗ (trả đủ lương ngày làm).
     - **Hùn 50/50**: chị dẹp quán cổng, nấu không lương, khách hai quán gộp (+15%). Cuối tháng (sau khi trả lương, không tính tiền sang quán / nâng cấp) lời thì chia chị một nửa, lỗ thì chị góp bù một nửa; bảng quán ghi lời lỗ tháng này và tháng trước.
     - **Mỗi người một quán** (cạnh tranh): quán chị vẫn bán, dãy vẫn thu mặt bằng, mà quán mình bị giành 15% khách; mỗi tháng chị giận thêm, bớt vui. Sau một tháng có thể có **q-chi-lua** (chị giảm còn 22k): giảm theo còn 25k một tháng · giữ giá (khách −20%, quán khang trang từ 15 điểm thì chỉ −5%) · qua rủ hùn (giận chưa tới 3 tháng thì chị chịu, thành hùn).
     - Chị Lụa nấu cho mình thì không bị xưởng tăng ca, không mệt bỏ việc; chị dọn đi thì thôi.
     - **Quán khác rủ phụ bếp** (q-dau-bep, phụ bếp người ngoài, sang quán đủ 1 tháng): tăng lương 30% · để đi · nhờ chị Lụa nấu tạm 14 ngày (chỉ khi quán chị còn mở và chị chưa giận quá; vắng chủ quán vẫn bán).
     - Thử `?quan=ngoai&quannguoi=1&gio=10&chilua` (chị hỏi liền) · `=bep` · `=hun` · `=comp` · `=gia` (chị giảm giá liền) · `=daubep`.
5. Nâng cấp 5 cấp + hợp đồng xưởng.
   - Nâng cấp từng món đã làm ở Bước 1B, nên "5 cấp" thành **hạng quán** tính từ những gì đã nâng. Chia 5A hạng quán + xe giao cơm · 5B hợp đồng suất ăn với xưởng.
   - **5A xong** (22/12/2026): **Hạng quán** 1–5 (Quán cũ dì Năm · Quán sạch sẽ · Quán đông khách · Quán có tiếng · Quán cơm số một KCN), lên hạng khi nâng đủ số cấp (cộng mọi món: 8 / 16 / 26 / 36) và bán đủ số phần (150 / 500 / 1.200 / 2.500). Lên hạng có thông báo và sao trong tab Nâng cấp, ghi lên hạng kế cần gì, mở gì. Món nâng cấp có thể cần hạng. **Xe giao cơm** (món mới): xe đẩy inox có dù 6tr (hạng 3, bán đủ 400 phần) giao ~15 phần, xe ba gác máy thùng giữ nóng 15tr (hạng 4, 1.000 phần) giao ~25 phần (8D hạ từ 35). 10h30 người dọn rửa đẩy xe vô cổng xưởng bán (lấy kho, tính vào phần nấu, không chiếm bàn), về lúc 12h; lúc đi giao không dọn bàn trong quán. Không có người dọn rửa hôm đó thì xe nằm nhà. Xe đậu trước mặt tiền quán trên cảnh KCN, đi giao thì vắng. Thử `?quan=ngoai&quannguoi=1&capquan=2&daban=600&gio=10.2` (hạng 3, xe ba gác), `?quan&capquan=max&daban=3000` (hạng 5).
   - **5B xong** (22/12/2026): **Hợp đồng suất ăn với xưởng**. Quán hạng 4 thì mỗi tháng (từ ngày 3, mình đứng ở KCN) quản đốc một xưởng ghé hỏi ký (tình huống q-hop-dong-xuong): Xưởng may Thành Công (chị Hoa) 30 suất, Xưởng giày Phú Mỹ (anh Tín) 25 suất; hạng 5 ký được cả hai. Hộp hỏi ghi bếp nấu tối đa bao nhiêu, nhận thêm thì còn bao nhiêu phần cho khách ăn tại quán. Ký 22k một suất · mặc cả lên 25k (50% chịu, không chịu thì xưởng đi, 3 tháng sau mới hỏi lại) · không ký (3 tháng sau hỏi lại). Hợp đồng 3 tháng, 10 giờ mỗi ngày nấu đủ suất (lấy kho, tính vào sức bếp, trước xe giao cơm), xưởng ghi nợ, cuối tháng chuyển khoản. Giao thiếu khi bếp không có người (mình không đứng quán, chưa có Phụ bếp hay người phụ tạm) hoặc hết đồ; thiếu 3 lần trong một tháng thì xưởng cắt (trả nốt tiền đã giao). Quán nghỉ (Tết, ngập…) không tính thiếu. Hết hạn thì tháng sau hỏi ký tiếp. Bảng quán có ô Hợp đồng suất ăn, dòng hôm nay ghi số suất giao; tab Tài sản có dòng Xưởng còn nợ tiền suất ăn. Thử `?quan=ngoai&quannguoi=1&hopdong&gio=8` (hỏi liền), `&hopdong=ky` (đã ký), `=thieu` (kho trống), `=hai` (hạng 5, xưởng thứ hai hỏi).

**Hai quán sau:**
6. Cà phê sách: dữ liệu, hình, luật chỗ ngồi lâu, khu yên lặng / khu nhóm, mùa.
   - Chia 6A quán cơ bản · 6B nâng cấp + kéo bố trí (khu yên lặng / khu nhóm, gác xép) · 6C người làm + vắng chủ · 6D mùa thi / nhập học / hè, luật giờ ngồi, tình huống qs-…, gắn người thuê, Bảo.
   - **6A xong** (22/12/2026): có dãy Làng ĐH đủ 1 tháng, đứng ở Làng ĐH từ ngày 4 thì **ông Khải** (tiệm sách cũ, lô sachCu) hỏi sang lại 45tr (qs-ong-khai): **giữ kệ sách cho ông** (góc đọc sách hai ghế bành, có khách tới đọc sách: ngồi yên, gọi ít) · **dẹp kệ lấy chỗ** (thêm 2 bàn đơn) · để suy nghĩ (2 lần thì ông sang cho người khác). Mặt tiền đổi thành CÀ PHÊ SÁCH, bấm vào là vào quán (nhìn từ trên xuống). Mở 7–22 giờ, chưa có người làm nên mình đứng quán quán mới mở. **Không tự nhập hàng** (khác quán cơm, cho dễ chơi): vốn mỗi ly trừ lúc bán. Thực đơn: trà đá 8k, cà phê sữa đá 20k, nước sâm 15k, trà sữa 25k, trà đào 25k; gọi thêm bánh mì que 12k, mì ly 20k. **Chỗ ngồi là tiền**: 13 bàn (19 chỗ) gồm bàn đơn sát tường / cạnh cửa sổ, 2 bàn nhóm (bàn dài 6, bàn tròn 4), 3 bàn có ổ điện. Khách: học bài (một mình, ngồi lâu, thích bàn có ổ điện; ngồi bàn không ổ thì laptop hết pin, về sớm) · nhóm 2–4 người (ngồi bàn nhóm, ồn: khách học / đọc ngồi gần thì về sớm, chê) · đọc sách · mua mang đi. Kín chỗ thì 40% mua mang đi, còn lại ngó rồi đi. Khách ngồi lâu chưa gọi thêm có dấu đồng hồ: bấm **nhắc khéo** thì 55% gọi thêm (ngồi bớt lại), còn lại bực bỏ về (trả chỗ). Ly dơ phải dọn mới có người ngồi. Mình bấm khách / nút Pha nước, Mang ra (món gọi thêm), Dọn bàn. Khoảng 15 lượt khách một ngày, đứng cả ngày thu ~350–430k, vốn ~35%. Tiền vào sổ nhóm quán (Quản lý ghi "Cà phê sách"), Tài sản tính quán 80% giá sang. Thử `?cafe` (đã sang, trong quán), `=moi` (ông Khải hỏi liền), `=ngoai` (đứng ngoài cảnh Làng ĐH), `=dep` (đã dẹp kệ), `&cafekhach=n` (thêm n lượt khách), `&ngoilau` (khách ngồi sẵn: ồn, hết pin, đồng hồ).
   - **6B xong** (22/12/2026): **Nâng cấp từng món** (10 món, 28 cấp; cần bán đủ số món + tiền, như quán cơm): Thêm bàn (cụm hai bàn đơn, bàn tròn, bàn dài: 19 → 33 chỗ) · Ổ điện (mọi bàn sát tường, rồi ổ âm ở bàn giữa quán) · Wifi (gói thường 5 laptop chạy êm; gói mạnh 10 laptop 300k/tháng; cáp quang 600k/tháng; đông laptop hơn mức thì khách học mới vào than chậm, ngồi ngắn lại) · Quạt, máy lạnh (tháng 4–7 quán nóng bớt 15% khách, khách ngồi ngắn; quạt treo tường bớt 8%; máy lạnh không bớt, điện 700k / 1,2tr mỗi tháng) · Ghế ngồi (khách gọi thêm nhiều hơn) · Quầy pha chế (thêm sinh tố bơ 30k, bạc xỉu 29k, bánh ngọt 25k) · Bảng hiệu (mặt tiền đổi màu, neon) · Trang trí · Sách (chỉ khi giữ kệ: nhiều khách đọc sách hơn) · **Gác xép** (bán đủ 400 món, 20tr: phòng học nhóm cho thuê 10k/giờ; cấp 2 hai phòng 15k/giờ; cấp 3 máy chiếu 20k/giờ, 400k/tháng). Món mới trên cảnh: cầu thang gác tường phải có bảng GÁC (ô xanh trống, cam đang thuê), máy lạnh, rèm, đèn dây, tranh, máy espresso, tủ bánh, ghế có nệm. **Nhóm làm đồ án** (4–6 người) chỉ tới khi có gác; nhóm thường 35% muốn lên gác. Nhóm lên gác thì dưới quán bớt ồn, ngồi xong xuống trả tiền phòng theo giờ (ít nhất 2 giờ) ở chân cầu thang; tới giờ đóng cửa thì xuống trả liền. **Bố trí**: giữa quán có 6 ô đặt bàn rời, bấm Bố trí rồi kéo bàn qua ô khác (ô có bàn thì hai bàn đổi chỗ; bàn có khách thì chưa dời được); chấm xanh là ghế yên lặng xa bàn nhóm, chấm đỏ là gần (khách học / đọc ngồi đó bị ồn, về sớm); nút Xếp như cũ. Nâng hết mà xếp bàn nhóm ra góc phải dưới thì khách bị ồn từ ~6 còn ~2 mỗi ngày. Bot đứng quán cả ngày: quán mới lời ~300k/ngày, nâng hết ~900k/ngày (gác ~250–300k), tiền tháng 2,2tr. Bảng quán có hai tab Quán · Nâng cấp; bấm quầy, kệ sách, cầu thang lúc rảnh cũng mở món đó. Tài sản tính quán = 80% giá sang + nửa tiền nâng cấp. Thử `?cafe&capcafe=2` (=max hết cấp), `?cafe&gacxep` (có gác, nhóm đồ án tới liền), `?cafe&thang=10` (tháng 5 nóng).
   - **6C xong** (22/12/2026): **Người làm** (bảng Tìm người làm dùng chung, nút Người làm ở thanh dưới trong quán, người xin việc đứng đợi trên vỉa hè trước quán, bấm để phỏng vấn): **Pha chế** 2,8tr (đứng quầy cạnh mình, tự pha + thu tiền người đầu hàng; khách trả tiền lúc gọi món nên gộp luôn thu ngân) · **Phục vụ** 2,2tr (đi mang món gọi thêm ra bàn; bật "nhắc khéo" ở bảng quán thì đi nhắc khách ngồi lâu; nét riêng Dễ thương: khách ít bực hơn) · **Dọn bàn** 1,8tr (đi dọn ly dơ). Người làm mặc tạp dề xanh của quán. Bậc tay nghề, tính cách, mệt, ngày nghỉ tuần, cho về nghỉ, lên bậc, xin học: như người làm quán cơm. **Vắng chủ**: có Pha chế đi làm thì quán vẫn mở, khách bằng khoảng 55% lúc mình đứng (× tay nghề pha chế); không có Dọn bàn thì ly dơ nằm lại, bớt ghế (chỉ có Phục vụ tranh thủ dọn: 85%, không ai: 60%); không có Phục vụ thì khách gọi thêm phải tự lên quầy, 35% chịu. Tính theo lượt, không vẽ cảnh: khách một mình ngồi bàn đơn (hết thì ké bàn nhóm), nhóm cần trọn bàn nhóm, gác xép trả tiền lúc thuê. Bảng quán ghi ai đang làm, thiếu ai, ước tháng nếu để người làm bán (lời trừ lương). Bot 3 ngày, quán cấp 2: mình tự làm hết ~700k/ngày, mình đứng để người làm làm ~600k, vắng chủ ~560k (trước lương ~230k/ngày cho đủ ba người); quán mới chưa nâng mà thuê đủ ba người thì lỗ, nên thuê Pha chế trước. Thử `?cafe&cafenguoi=1` (=pha,phuc,don · =gioi Cao thủ · =xin ba người xin việc đứng đợi), `?cafe=ngoai&cafenguoi=1` (vắng chủ), `&cafemet=80` (mệt sẵn).
   - **6D chia 3 phần** (22/12/2026): 6D1 mùa + luật quán · 6D2 tình huống qs-… · 6D3 người thuê, sinh viên làm thêm, Bảo.
   - **6D1 xong** (22/12/2026): **Mùa** theo lịch: nhập học tháng 8–9 (khách ×1,3, đi nhóm, gọi thêm nhiều, chọn món đắt hơn) · mùa thi tháng 12 và 6 (×1,6, ngồi lâu ×1,35, khách học bài, nhóm đồ án nhiều hơn) · hè 6–7 (×0,5; tháng 6 vừa thi vừa hè) · Tết tháng 1 (×0,2) · ra Tết tháng 2 (×0,6). Đầu tháng có tin, bảng quán ghi mùa đang có. **Luật quán** (ô Luật quán trong bảng quán): Giờ ngồi: tự do (mình bấm nhắc khéo) · 2 tiếng gọi thêm (quán tự nhắc: 62% gọi thêm, còn lại bực về; khách ×0,92) · tính tiền giờ (2k/giờ ngồi trả lúc về; khách ×0,72, ngồi ngắn ×0,75, ít gọi thêm) · Sạc pin: miễn phí / phụ thu 5k (bàn có ổ, bớt 10% khách học bài) · Mượn sách (khi giữ kệ): miễn phí (5% khách đọc làm mất cuốn, bù 60k) / đặt cọc (bớt 25% khách đọc) / bán sách cũ (25% khách đọc mua 35k, vốn 10k) · Mở khuya: 22h / 23h (điện 200k/tháng) / mùa thi thâu đêm (tới 24h tháng thi, điện 600k tháng đó; cần bán đủ 500 món). Người làm bán giùm cũng theo luật. Thử bot vắng chủ quán cấp 2, mùa thi: tự do ~0,7tr/ngày, tính tiền giờ ~0,8tr/ngày mà ít khách hơn; cả năm trung bình khách bằng ~0,94 lúc chưa có mùa. Thử `?cafe&thang=5` (tháng 12 mùa thi; =1 nhập học, =11 thi + hè, =6 Tết), `&cafeluat=ngoi:gio,sac:phi,sach:ban,khuya:thi`.
   - **6D2 xong** (22/12/2026): 9 tình huống của quán (bốc như tình huống khu, đứng ở Làng ĐH khoảng 0,5–0,8 lần mỗi tháng, đi vắng thì quản lý gọi ~0,3–0,5): `qs-mot-ly` sáu người hai ly (nhắc khéo: 60% gọi thêm 4 ly, không thì bị chê tuần này · tính giờ nhóm 120k, khách hơi ít một tuần · kệ: mất bàn hôm nay, khách quen dắt bạn tới 20 ngày) · `qs-cup-dien` chỉ mùa thi, chưa có máy phát (mua máy phát 8tr: từ đó khỏi lo, hai ngày đông ×1,4 · thắp nến: khách ×0,6 · đóng cửa một ngày) · `qs-open-mic` (miễn phí: bán 30 ly, hai tuần ×1,08 · thu phí 300k + 20 ly · không cho) · `qs-quen-laptop` (giữ chờ chủ: chủ cảm ơn 200k, khen quán · đăng nhóm trường · đưa nhầm: đền 3tr, bị chê) · `qs-to-tinh` (giúp 200k: clip se duyên, hai tuần ×1,08) · `qs-sach-quy` một lần, còn giữ kệ, ông Khải còn ghé (trưng: khách +3% luôn · bán 6tr: ông Khải không ghé nữa) · `qs-review-tiktok` (cho quay: 35% + 3% mỗi cấp nâng cấp thì nổi, cả tháng ×1,4; không nổi ×1,08 mười ngày) · `qs-thi-xong` tháng 1, 7 (bao quán 800k + 50 ly · chừa khu yên lặng: 50 ly, tối đó ồn, hai tuần ×1,05) · `qs-co-hoa` một lần (hợp tác: mỗi ngày chia tiền cơm hộp ~12% số khách × 8k, khách đọc sách ×0,9, thân cô Hoa +5 · không: thân −3). Bảng quán ghi “Đang có chuyện” và máy phát / sách cổ / cơm hộp / từng nổi TikTok. Thử `?cafe&tinhcafe=motly` (cupdien / mic / laptop / totinh / sachquy / tiktok / thixong / cohoa).
   - **6D3 xong** (22/12/2026): **Người thuê ra quán học**: sinh viên, nghệ sĩ dãy Làng ĐH; tháng nào quán có bán (từ 30 món) thì mùa thi ở cạnh người ồn chỉ buồn một nửa (−2 → −1). Trong quán, khách học / đọc một mình có khi là người thuê mình (mặt quen, chào "Chủ trọ cũng ở đây hả!"). **Quán đẹp**: mùa nhập học người xem phòng dãy Làng ĐH đông thêm tới 40% theo số cấp đã nâng. **Nghệ sĩ** (`qs-nghe-si`, đứng ở Làng ĐH từ ngày 6, mỗi tháng 50%, mỗi người hỏi một lần): treo tranh bán (ba khung tranh trên tường sau quầy, khách +2%, cuối tháng 45% bán được một bức 1,5–3tr, quán lấy 20%, người vẽ vui) · hát mỗi tối thứ Bảy (ngày 6, 13, 20, 27, 18–22 giờ: ngồi ghế đẩu góc cạnh quầy ôm đàn, khách ×1,3, nhóm ×1,4, học bài ×0,75) · không cho. Có người treo tranh rồi thì người sau đổi qua hát và ngược lại; dọn đi thì gỡ. Người treo tranh / hát vui +3 mỗi tháng. **Sinh viên làm thêm** (`qs-lam-them`, như quán cơm: từ ngày 5, quán còn việc trống, 45% mỗi tháng, hài lòng từ 30): lương 60% trừ vào tiền phòng, vui +3 mỗi tháng, **nghỉ mùa thi (tháng 12, 6) và hè về quê (tháng 6–7)**: không tới, không tính công, quán thiếu người. **Em Bảo** (`qs-bao`): đã được giúp ở chuỗi học bổng (cho trả trễ hoặc đóng tiền học lại) và quán còn việc trống thì xin phụ quán: Tập sự, chăm, lương 50% (dọn bàn 650k), hè ở lại làm, chỉ nghỉ mùa thi; ra trường thì thôi làm, để lại lời cảm ơn. Bảng quán có dòng 🎨 / 🎸 / 🎓 / 📚 / 🏠; bảng Người làm ghi sinh viên / Bảo. Thử `?cafe&cafethue=lamthem` (=sv / bao / baolam / nghesi / tranh / hat), thêm `&thang=5` xem mùa thi.
   - **Thu ngân cà phê** (22/12/2026, người dùng: giai đoạn đầu mình thao tác, về sau phải giao hết cho người làm để đi làm việc khác): thêm vị trí **Thu ngân** 2,2tr đứng máy tính tiền. Khách xếp hàng trả tiền trước (có phiếu order trên đầu, trả rồi thì đứng chờ không bỏ về), Pha chế chỉ pha cho người đã trả. Thiếu ai thì mình làm phần đó (nút góc trái ghi Thu tiền hoặc Pha nước). Đi vắng muốn quán mở cần đủ **Thu ngân + Pha chế** (như quán cơm cần Phụ bếp + Thu ngân). Nút góc trái hai quán thôi hiện việc người làm đang lo. Người dọn bàn dọn nốt ly dơ sau giờ đóng cửa.
7. Căn tin văn phòng: dữ liệu, hình, đơn app, review, cuối tuần nghỉ, quán chuỗi.
   - **Chia 5 phần** (22/12/2026): 7A căn tin cơ bản · 7B nâng cấp + kéo bố trí (máy pha, tủ cơm hộp mát, bếp hút mùi, bàn cao / bàn 2 người) · 7C người làm + vắng chủ (Barista, Bếp, Order / thu ngân, Dọn + đóng gói; lương ×1,3) · 7D app giao hàng (đơn, shipper cửa sau, sao trên app, hộp nhựa / giấy, thẻ tích điểm) · 7E tình huống qv-…, quán chuỗi (Mây Coffee), anh Leo, người thuê.
   - Ba điều còn chờ chốt (thuê mặt bằng, app giao hàng, quán chuỗi) tạm làm theo đề xuất trong kịch bản; người dùng muốn đổi thì sửa sau.
   - **7A xong** (22/12/2026, căn tin cơ bản): chị Trâm hỏi `qv-chi-tram` (có dãy Phố TT đủ 1 tháng, thân chị Trâm từ 40; chưa đủ thân thì chị nhắn "để chị hỏi thử"), thuê: cọc 30tr (trả lại khi thôi thuê, tính vào Tài sản) + 6tr/tháng trừ cuối tháng. Quán ở sảnh trái Toà nhà Sao Mai (lô toaVP), bấm bảng CĂN TIN là vào. Mở 7h–19h, **thứ Bảy, Chủ nhật toà vắng** (khách ×0,12). Ba buổi, thực đơn đổi theo buổi: **sáng** cà phê phin, bạc xỉu, bánh mì (khách mang đi, gấp) · **trưa** cơm văn phòng, cơm gạo lứt, salad (ngồi ăn) · **chiều** trà, bánh ngọt; 17h–19h cơm hộp mang về. Khách trả tiền ở quầy rồi mình làm món (như cà phê sách: thu tiền → làm). **Khó tính**: mỗi khách đếm giây từ lúc xếp hàng tới lúc nhận món; nhanh thì có khi khen 5 sao, chậm thì chê, bỏ về thì có khi 1 sao; hết chỗ mà bàn dơ thì chê bàn dơ. **Sao căn tin** riêng (bắt đầu 3,5), lên xuống mạnh (luật Phố TT ×1,5), khách theo sao (sao cao đông, sao thấp vắng). Ghế: bàn cao (đứng ăn nhanh) và bàn 2 người (ngồi lâu). Chưa có nâng cấp, người làm, app (7B–7D). Có căn tin thì xe cà phê đẩy trước toà dọn đi. Đứng bán siêng một ngày thường lời ~400k, tháng ~2–3tr sau tiền thuê.
   - **7B xong** (22/12/2026): 7 món nâng cấp (Bàn ghế · Máy pha cà phê: latte, cappuccino, đá xay · Tủ cơm hộp: cơm hộp, bánh ngọt bán cả ngày · Bếp nhỏ có máy hút mùi: mì Ý · Quầy order: POS, màn hình gọi số · Hộp đựng nhựa / giấy · Trang trí). Bàn rời kéo giữa 9 ô: bàn cao ăn nhanh; bàn 2 người, sofa ngồi lâu mà hay gọi thêm; đặt sát kính khách hay khen view, sát cửa hay chê ồn. Bán siêng: cấp 0 ~430k/ngày, nâng hết ~700k/ngày (~9tr/tháng sau thuê, chưa có app).
   - **7C xong** (22/12/2026): 4 người làm (Thu ngân 2,9tr · Barista 3,6tr · Bếp 3,6tr, mở khi có bếp · Dọn + đóng gói 2,3tr; lương ×1,3, tìm người ra người giỏi dễ hơn). Thứ Bảy, Chủ nhật toà vắng: người làm nghỉ theo toà, không tính công. Trong quán: thu ngân thu tiền, barista làm món (có Bếp thì đơn cơm, mì ra nhanh hơn), người dọn dọn bàn; việc có người lo thì nút góc dưới ẩn. Vắng chủ: đủ Thu ngân + Barista thì bán giùm (khách ~90% × tay nghề; không người dọn ×0,9, không Bếp thì trưa ít khách ăn cơm, không bán mì Ý), review theo tay nghề người làm món. Ước tháng vắng chủ, chưa có app, sau thuê 6tr: Thu ngân + Barista cấp 0 khoảng −3,6tr, nâng hết −0,9tr; đủ 4 người nâng hết −2,9tr (đóng cửa vẫn trả thuê −6tr). Căn tin lời nhờ app (7D) và hợp đồng (7E), đúng C11.
   - **7D app giao hàng tạm để sau** (người dùng 22/12/2026: "từ từ làm"). 7E chia 7E1 tình huống · 7E2 quán chuỗi Mây Coffee (`qv-barista`, `qv-chuoi-mua`) · 7E3 anh Leo (`qv-leo-menu`), người thuê. Bỏ `qv-app-sale` tới khi có app.
   - **7E1 xong** (22/12/2026, chưa có app): 6 tình huống, chỉ rơi vào ngày thường (cuối tuần toà vắng). `qv-tiec-hop` tầng 7 đặt 30 phần trà bánh (1,65tr): đủ 3 tay (mình đứng quán + người làm đi làm) thì êm, khen, tuần sau khách +10%; ít tay thì dễ trễ, công ty trả 70%, chê; cả quán chạy thì chiều đó khách thường −30%; gọi người phụ tạm 600k thì êm. Không có Để sau. `qv-hop-dong` Công ty Bảo hiểm Toàn Tâm 20 suất cơm × 40k mỗi ngày thường lúc 11 giờ, 3 tháng, trả cuối tháng (lời ~6tr/tháng); bếp phải có người (mình / Barista / Bếp), lỡ 3 bữa trong tháng là huỷ + chê; trưa khách thường thấy chậm hơn 1 giây. `qv-review-1sao` (đủ 10 bài review): phiếu xin lỗi 150k → sửa 4 sao · giải thích: nửa hiểu (3 sao), nửa cãi nhau (1 sao, khách −5% 5 ngày) · kệ: 1 sao, khách −8% 5 ngày. `qv-mui` (chưa có máy hút mùi): máy hút mùi 15tr · bỏ bánh mì ốp la (bán lại khi có máy hút mùi hoặc nâng cấp Bếp) · cãi: phạt 3tr, khách −10% 5 ngày. `qv-latte` (có máy espresso): mời ly sau 100k → nổi trên mạng 35% + 6% mỗi cấp máy pha / trang trí (tối đa 80%), tháng sau khách +30% 20 ngày; không nổi thì +10% một tuần; kệ thì 12% nổi. `qv-mat-dien-toa`: bán phin, bánh mì nguội (khách 55%, chỉ 4 món) · nghỉ (người làm không tính công). Không có Để sau.
   - **7E2 xong** (22/12/2026, quán chuỗi): quán Mây Coffee có sẵn cạnh toà (lô caPheMoi) về tay một chuỗi sau khi mình thuê căn tin 1 tháng. Rẻ hơn 10% nên giành khách sáng 14%, chiều 12%, tan làm 5%; trưa không giành (họ không có cơm). Sao căn tin từ 4,2 thì chỉ bị giành nửa. Mỗi quý (tháng lịch 1, 4, 7, 10) tuần đầu tháng chạy mua 1 tặng 1: giành sáng 30%, chiều 25% (băng rôn đỏ "1 TẶNG 1" trước quán). `qv-barista` (chuỗi về đủ 1 tháng, có barista Giỏi / Cao thủ, cách 6 tháng): chuỗi trả ×1,4 lương · tăng lương 25% để giữ · hứa cho đi học pha chế 3tr (Giỏi: 85% ở lại, tháng sau lên Cao thủ, lương theo bậc mới; Cao thủ: 60% ở lại) · để đi. `qv-chuoi-mua` (một lần, chuỗi về đủ 3 tháng, sao từ 3,8 hoặc nâng cấp từ 4 món): giá 40tr + 60% tiền nâng cấp + 20tr mỗi sao trên 3,5, ban quản lý trả cọc riêng · Bán: người làm nghỉ (trả lương ngày đã làm), hợp đồng cơm trả nốt, căn tin thành quầy Mây Coffee (bảng xanh ở sảnh), chị Trâm không hỏi thuê lại · Không bán. Tên chuỗi lấy theo bảng MÂY COFFEE đã vẽ sẵn ở Phố TT (khác Ổ Mây Co-living của chị Diễm ở hẻm 47).
   - **7E3 xong** (22/12/2026, anh Leo + người thuê): người thuê dãy Phố TT kiểu văn phòng, nước ngoài, cặp đôi, gia đình hay xuống căn tin ăn sáng khi tháng đó căn tin bán đủ 40 món: thiếu máy lạnh / nước nóng / wifi thì than một nửa (−2 → −1), sao từ 4 thì vui thêm +1; buổi sáng có khi gặp chính họ trong căn tin. Căn tin từ 4,5 sao: người xem phòng dãy TT đông hơn 25%. Anh Leo ở dãy TT đủ 1 tháng (căn tin cũng đủ 1 tháng) thì `qv-leo-menu`: Nhờ anh viết (bao cà phê 300k, khách tây +50%, Leo +5) · Tự dịch (khách tây +25%, một bài review vui “Broken rice with sad egg”) · Kệ (Leo −3). Từ tháng sau, mỗi 3 tháng `qv-leo-cham`: anh chấm 5 mục /10 (cà phê theo máy + barista Giỏi, tốc độ theo quầy + đủ thu ngân và barista, chỗ ngồi theo bàn ghế + trang trí, hộp ly, menu tiếng Anh), Cứ đăng thì bài blog nặng ×3 với sao = điểm/2 (điểm 4,4 → 2 sao, sao căn tin −0,35; điểm 9,6 → 5 sao, +0,35) · Nhờ khoan đăng (tháng sau chấm lại, Leo −3).

**Cuối:**
8. Chỉ dẫn, Sổ tay, thành tựu, bot cân tiền cả ba quán, phát hành.
   - Chia 8A việc Cô Ba giao · 8B chỉ dẫn + Sổ tay · 8C thành tựu · 8D bot cân tiền + phát hành.
   - **8A xong** (22/12/2026): có quán thì Cô Ba giao **Việc ở quán**, chạy song song nhiệm vụ chương, làm lần lượt, xong bấm Nhận:
     - Quán cơm: bán 100 phần (1,5tr) · nhập hàng 3 lần (1tr) · có 2 người làm (2tr) · 7 ngày bán liền không ai bỏ đi vì chờ (2,5tr) · ngày 10 thu sổ không ai quỵt (2tr; đang không cho ghi sổ thì để sau) · quán lên hạng 3 (3tr) · ký hợp đồng suất ăn (4tr).
     - Cà phê sách: bán 100 ly (1,5tr) · đặt một luật quán (800k) · có 2 người làm (2tr) · giữ kệ sách ông Khải 2 tháng liền (2tr; đã dẹp kệ thì bỏ) · nâng đủ 8 cấp (2,5tr) · thuê phòng học nhóm 20 lượt (3tr) · qua một mùa thi không ai bỏ về vì ồn (3tr).
     - Căn tin: bán 100 món (1,5tr) · 5 review từ 4 sao (1,5tr) · có 2 người làm (2tr) · nâng đủ 6 cấp (2,5tr) · nhận 2 tiệc trà phòng họp (2,5tr; kịch bản ghi 5 nhưng tiệc cách nhau 3 tháng) · giữ từ 4,5 sao trọn một tháng (3tr; chưa có app nên thay "4,5 sao trên app") · không thua quán chuỗi một quý: 3 tháng liền không dưới 4,2 sao (4tr; chờ chuỗi về).
     - Việc trong tháng thêm "Nâng cấp quán 1 món" khi có quán. Bảng Quản lý: tab Nhiệm vụ có mục Việc ở quán; Thu chi, Tài sản đã ghi quán từ các bước trước.
   - **8B xong** (23/12/2026): **Sổ tay** 3 mục Quán cơm KCN · Cà phê sách · Căn tin văn phòng (data/tips.js book, `lockProp` khoá tới khi có dãy ở khu đó, `lockWhy` lời khoá; đang trong quán bấm ? thì mở đúng mục quán đó). **Chỉ dẫn** 13 cái (data/tips.js + WHEN trong js/ui/tips.js): lúc dì Năm / ông Khải / chị Trâm hỏi (`quan-sang`, `cafe-sang`, `cantin-thue`), trong quán bán được 5 phần (`…-ban`), bán 80 phần mà chưa có người làm (`…-nguoi`), khách xin ghi sổ (`quan-so`), quán vào mùa (`cafe-mua`), quán chuỗi về (`cantin-chuoi`), có Việc ở quán (`viec-quan`). Thử `?quan&chidan` (=moi), `?cafe&chidan`, `?cantin&chidan`; scratchpad pw/q8b.js, q8b2.js.
   - **8C xong** (23/12/2026): mục **Quán theo khu** trong nhóm Dãy trọ (data/achieve.js sec 'quan', luật ở js/systems/achieve.js), 16 thành tựu, tổng 118. Quán cơm: Nối nghiệp dì Năm · Nghìn suất cơm · Sổ nợ sạch (một ngày lương không ai quỵt, không ai trả thiếu) · Bếp của chị Lụa (làm bếp hay hùn) · Nuôi cả xưởng (hợp đồng suất ăn) · Quán cơm số một KCN (hạng 5). Cà phê sách: Giữ sách cho ông Khải (6 tháng) · Thâu đêm mùa thi · Quán học bài nổi tiếng (clip lên xu hướng) · Bảo phụ quán · Nghìn ly. Căn tin: Căn tin của chị Trâm · Căn tin 4,5 sao · Menu anh Leo viết · Không bán cho chuỗi · Nghìn món văn phòng. Bỏ "Cơm thêm thoải mái" (chưa có cơm thêm) và "Latte art nổi tiếng" (thay bằng 4,5 sao). Mỗi ván một dãy thứ hai nên chỉ đạt được thành tựu của một quán. Thử: scratchpad pw/q8c.js, q8c2.js, q8c3.js.
   - **8D bot xong** (23/12/2026): bot quán tools/bot/quan.js + pol-quan.js (`node tools/bot/quan.js <quan|cafe|cantin> <0|2|max|len> <0|1|gioi> <dung|vang> [tháng] [tháng ván] [seed]`; người làm tính cách thường, nghỉ thì bot tìm người thay). Lời quán mỗi tháng khi nâng hết, trung bình 12 tháng: **Cơm KCN** mình đứng một mình ~10tr · đứng + đủ người ~14tr · vắng chủ Lành nghề ~12–13tr · Cao thủ ~11tr (lương cao); **Cà phê sách** đứng một mình ~21tr (cấp 0 ~13tr) · vắng chủ ~8–9tr · Cao thủ ~6–7tr; **Căn tin** đứng một mình ~13tr · vắng chủ ~2–3tr · Cao thủ ~0,7tr. Người dùng chọn: quán cơm hạ xe ba gác giao 35 → 25 phần (trước đó vắng chủ ~15–16tr); cà phê giữ (đứng quán là chơi tay, được thưởng nhiều); căn tin giữ, chờ app giao hàng 7D mới lời lúc vắng chủ. Sửa lỗi bot tìm ra: gợi ý Đủ cho ngày mai và phụ bếp tự đặt hàng giờ tính cả phần xe giao cơm, hợp đồng suất ăn, bao cơm (Quan.fixedDay), trước đó quán hay hết món giữa ngày. Lưu ý: người làm có tính cách ngẫu nhiên, gặp người biếng (×0,7) ở vị trí chính (barista căn tin, phụ bếp) thì khách chê, sao tụt, có ván lỗ.
   - **Thêm cấp nâng cấp** (23/12/2026, ý người dùng: cho người chơi tiêu nhiều tiền, càng nhiều cấp càng tốt, tác dụng tăng vừa phải; chia A cà phê món cũ · B cà phê món mới · C căn tin món cũ · D căn tin món mới). **A xong**: cà phê 28 → 43 cấp, thêm ~265tr: Ổ điện 3 sạc không dây + đèn bàn (đế sạc, đèn trên bàn có ổ) · Wifi 3 Wifi 6 (cục phát thứ hai) · Quạt, máy lạnh 4 inverter (tiền điện 1,2tr → 800k) / 5 máy lọc không khí + rèm cách nhiệt (900k) · Ghế 4 công thái học (lưới đen, chân bánh xe) / 5 bọc da bò · Quầy 4 tháp ủ cold brew (món Cold brew 35k) / 5 lò nướng (Croissant 32k) · Bảng hiệu 4 tranh vẽ (đồi, mặt trời, sách) / 5 chữ đồng + hai đèn rọi (đêm hắt sáng, branch-scene glow) · Trang trí 4 viền neon cửa sổ + bảng CHILL (chữ điểm pixText) + ảnh polaroid / 5 bể thuỷ sinh trên bậu cửa, dây trầu bà · Sách 3 truyện tranh + boardgame / 4 thư viện mini, máy đọc sách · Gác 4 phòng họp màn hình lớn 24k/giờ. Mỗi cấp mới chỉ +1% khách. Bot nâng hết: vắng chủ ~12tr (trước 8–9tr), tự đứng ~25tr. Thử `?cafe&capcafe=max`; scratchpad pw/cfup1.js (bảng hình nhỏ, phòng), cfup2.js (mặt tiền ngày / đêm), cfup3.js (trong quán), cfup4.js (bảng Nâng cấp).
- **Hạng cà phê sách** (23/12/2026, ý người dùng: mua quán xong chưa có gác, phải nâng quán lên hạng mới mở): data/cafe.js `rank` 5 hạng như quán cơm (Tiệm sách ông Khải · Quán học bài 6 cấp + 200 món · Quán quen sinh viên 14 + 600 · Quán có tiếng Làng ĐH 24 + 1.500 · Cà phê sách số một Làng ĐH 34 + 2.500); cấp có `rank`: hạng 2 espresso, máy lạnh nhỏ · hạng 3 sửa lầu trên (tầng 2) · hạng 4 phòng họp tầng 2, cold brew, tranh mặt tiền, góc chụp hình, ghế công thái học, máy lạnh inverter, sạc không dây, Wifi 6, góc truyện tranh · hạng 5 lò nướng, chữ đồng, bể thuỷ sinh, sofa da, máy lọc không khí, thư viện mini. Cafe.rank / rankInfo / rankCheck (state.cafe.rankSeen, 'cafe:rank' có toast), canUp why 'rank'; bảng Nâng cấp ô hạng; Sổ tay mục Cà phê sách. Ván cũ đã có cấp cao vẫn giữ. Thử `?cafe&capcafe=1&hangcafe=3`; scratchpad pw/cfrank.js.
- **Tầng 2 thay gác xép** (23/12/2026, người dùng: bỏ gác, làm thêm một tầng; chọn phòng nhóm + phòng họp, nút đổi tầng, mở từ hạng 3 xây vài ngày): bỏ món `gac` trong `up`, data/cafe.js `lau` (hạng 3, 40tr, 7 ngày; phòng p1, p2 có sẵn 15k/giờ, p3 mở 8tr, phòng họp `hop` 8 chỗ 30k/giờ mở 20tr từ hạng 4) + kiểu khách `hop` (Nhóm họp, needHop, chỉ khi có phòng họp); state.cafe.lau { built, until, rooms }, Cafe.lau / lauBuilt / lauBuilding / lauDaysLeft / canBuildLau / buildLau / lauCheck ('cafe:lau' start / done) / canOpenRoom / openRoom; ván cũ có gác n cấp thành tầng 2 có n + 1 phòng. js/gfx/cafe-lau-art.js (DTC.CafeLauArt: hành lang, phòng nhóm bảng trắng, phòng họp màn hình lớn, phòng chưa mở phủ bạt; chữ vẽ từng khung cho sắc); cafe-scene.js khách lên cầu thang thật, đi hành lang vào phòng, xong xuống trả tiền ở chân cầu thang, `fl` tầng đang xem (CafeScene.floor / setFloor, bấm cầu thang đổi tầng), bảng LẦU 2 ở chân cầu thang chấm từng phòng; nút #btn-cafe-lau Lên lầu / Xuống; bảng Nâng cấp ô Lầu trên (sửa, mở phòng); mặt tiền lầu 1 có lưới công trình khi đang sửa, xong thì cửa sổ sáng + bảng PHÒNG HỌC NHÓM. Vắng chủ (Lành nghề, cấp 2): không tầng 2 ~10tr/tháng trước lương, 2 phòng ~18tr, đủ 4 phòng ~22tr. Thử `?cafe&lau` (=full / xay / tren); scratchpad pw/lau1–6.js.
- **Tầng 2 Bước 2: nâng cấp từng phòng** (23/12/2026): data/cafe.js `lau.ups` 6 món (Máy lạnh 2 cấp `cool` + tiền điện · Trình chiếu phòng nhóm TV 43 → máy chiếu · Màn hình họp 75 inch → màn tương tác · Bàn ghế / Bàn ghế họp `sit` ngồi lâu, `chair` kiểu ghế · Cách âm), cấp 2 nhiều món cần hạng 4–5; fx price (cộng tiền giờ) · pull (nhóm thích hơn) · sit; `hotPull` tháng nóng không máy lạnh ×0,6, có ×1,1 / ×1,2. state.cafe.lau.up { phòng: { món: cấp } }; Cafe.roomUps / roomLv / roomFx / roomPrice / roomPull / roomSit / canRoomUp / roomUp ('cafe:upgrade' id 'room'), fx.roomPrice / gacMul / roomSit / hopPrice / hopPull / hopSit tính theo phòng, tính vào hạng quán (upMax 70), tiền tháng, Tài sản (spent). Nhóm chọn phòng pull cao nhất trước (cafe-scene.js freeRoom). Hình js/gfx/cafe-lau-art.js: mút cách âm + cửa kính, TV + bảng trắng có bánh xe, màn chiếu + máy chiếu trần (chiếu slide, vệt sáng khi có nhóm), máy lạnh vách phải + máy lọc không khí, gió lạnh khi có nhóm, đèn bàn, bàn họp gỗ óc chó, loa mic hội nghị, ghế theo cấp; upPreview hình nhỏ. Bảng Nâng cấp: mỗi phòng đã mở có các món thụt vào dưới; bấm phòng trên lầu mở thẳng tới phòng đó. Vắng chủ (cấp quán tối đa, đủ 4 phòng, Lành nghề): phòng chưa nâng ~27tr/tháng trước lương · mọi món cấp 1 (94tr) ~39tr · nâng hết (230tr) ~48tr. Thử `?cafe&lau=full&phong=1` (=max, =p1:lanh2.man1,hop:manHop2); scratchpad pw/phong1–3.js.
- **Căn tin cho ngang hai quán kia, Bước 1: hạng căn tin + thêm cấp món cũ** (23/12/2026, người dùng: "làm phần căn tin cho ngang bằng với những quán kia", trước đó dặn cho người chơi chi nhiều tiền, càng nhiều nâng cấp càng tốt, chăm chút hình pixel). data/cantin.js `rank` 5 hạng (Căn tin sảnh mới mở · Căn tin quen của toà 4 cấp + 300 món · Điểm hẹn dân văn phòng 12 + 800 + 3,8 sao · Căn tin có tiếng Phố TT 22 + 1.500 + 4 sao · Căn tin số một Phố TT 33 + 2.500 + 4,3 sao; số cấp đổi ở Bước 2); Phố TT khó tính nên cần cả sao, đã lên hạng thì giữ (state.cantin.rankTop). 7 món cũ thêm 15 cấp (16 → 31, thêm ~280tr): Bàn ghế (ghế đẩu bọc da + mặt bàn đá hạng 4 · sofa da bò + bàn trà óc chó hạng 5) · Máy pha (máy ba vòi latte art + flat white 62k hạng 3 · máy rang mini + cà phê đặc sản pha tay 75k hạng 5) · Tủ (tủ mở tự lấy hạng 2 · tủ bánh kính cong trên quầy hạng 4; fx take: khách mang đi thấy nhanh hơn, away: vắng chủ bán thêm) · Bếp (ba lò + cơm gà Hải Nam 75k hạng 3 · khè lửa, tủ hấp + bò lúc lắc 95k hạng 5) · Quầy (hai máy tự gọi món hạng 3 · quầy nhận món + thẻ rung hạng 4) · Hộp (hộp bã mía in logo 3k hạng 2 · ly sứ, khay gỗ cho khách ngồi hạng 4; box.cost theo cấp) · Trang trí (rèm kính + ổ cắm hạng 3 · đèn mây tre + chậu treo hạng 4 · vườn kính + chữ neon hạng 5). Hình mọi cấp trong js/gfx/cantin-art.js (roaster, pourOver, cakeCase, kiosk, tuOpen, rattan, hanging, terrarium; bàn ghế cấp 5–6 đọc Cantin.lv('ban'), food onTable). Bảng Nâng cấp ô hạng, toast lên hạng, việc Cô Ba ct-hang (hạng 3), Sổ tay. Bot đứng quán bán siêng: cũ nâng hết ~841k/ngày → mới ~907k. Thử `?cantin&capcantin=max` (=4 là nâng hết kiểu cũ), `&hangcantin=3`; scratchpad pw/cc1.js (chụp), cc2.js (phóng to, hình xem trước), cc3.js (luật).
- **Căn tin Bước 2: 4 món mới** (23/12/2026, 31 → 44 cấp, thêm ~102tr; nâng hết tổng ~540tr): Bảng hiệu sảnh (bảng phấn chữ A 2tr · màn hình đứng 8tr · + hộp đèn logo trên kính hạng 3 14tr · khung đồng + đèn rọi sàn hạng 5 24tr; fame 4 → 15, khen) · Nước tự phục vụ (bình + ly 1tr · cây nóng lạnh 4tr · tủ gỗ hai bình detox hạng 3 9tr; patience, waitQ) · Thẻ thành viên (giấy tích điểm 500k · thẻ nhựa hạng 2 4tr, 200k/tháng · thẻ VIP hạng 4 10tr, 300k/tháng; fame, away; `monthly` trừ cuối tháng cùng tiền thuê, Cantin.monthly) · Chỗ trả khay (kệ inox 3tr · xe đẩy + thùng phân loại 8tr · quầy gỗ bồn rửa hạng 4 15tr; fx `self` 30 / 50 / 70%: khách ngồi ăn xong tự bưng khay ra góc trái dưới, ghế không dơ (cantin-scene.js out(), TRAY); vắng chủ không người dọn đỡ ghế dơ: Cantin.awaySeatMul / awayMul). Mốc hạng thành 4 / 12 / 22 / 33 cấp. Hình js/gfx/cantin-art.js extras (waterSt, traySt, memberSign, standee, lightbox, floorSpot), chậu lưỡi hổ góc trái nhường chỗ trả khay, bấm món trong quán mở bảng (RECT the / nuoc / tra / bang); mặt tiền ngoài phố đổi theo cấp Bảng hiệu (branch-scene.js FRONTS.cantin). Bot đứng quán bán siêng nâng hết ~907k → ~1.022k/ngày. Thử `?cantin&capcantin=max`; scratchpad pw/cc4.js (phóng to từng cấp + hình xem trước), cc5.js (khách bưng khay), cc6.js (mặt tiền).
- **Sân thượng tối, Bước A: thuê + sửa + cảnh + bán cơ bản** (23/12/2026, người dùng chọn làm sân thượng tối cho căn tin, thuê theo tháng). Căn tin lên hạng 3 thì chị Trâm rủ (tình huống qv-san-thuong, mỗi tháng một lần khi mình ở Phố TT; "Để em tính" 3 lần thì ban quản lý cho quán bar khác thuê). Thuê: cọc 20tr (Tài sản, bán căn tin cho chuỗi thì trả lại) + sửa 30tr, 7 ngày; 5tr/tháng trừ cuối tháng. Mở 17h–23h, khách theo dòng (đông 18–20h), cuối tuần ×1,5, sao căn tin kéo một nửa. Ba kiểu khách: cặp đôi, nhóm tan ca, khách đi một mình; ghế dựa lan can (ngắm phố) và bàn 4 ghế; thực đơn cà phê sữa đá 39k, trà trái cây 55k, mocktail 69k, bia thủ công 79k, khoai tây chiên 49k (nhóm hay gọi chung). Cảnh: trời theo giờ (hoàng hôn → sao), phố đêm, Landmark chớp đèn chóp, tàu metro chạy ngang trên cầu, lan can kính có dây đèn, quầy bar pallet, thang máy (khách ra vào, cửa mở), bồn nước, cục nóng máy lạnh, chậu cây; đêm tối dần, quầng đèn dây / quầy / nến trên bàn. Bước A chỉ bán khi mình đứng quầy (đứng dưới thì khách lên gặp cửa đóng). Ngoài phố: nóc toà Sao Mai có lan can kính, dây đèn, dù đỏ. Bot đứng quầy siêng: lời ~600k/tối ngày thường (~13tr/tháng sau tiền thuê nếu tối nào cũng đứng). Còn: B nâng cấp từng món + kéo bố trí · C người làm + vắng chủ · D mùa mưa + tình huống.
- **Sân thượng tối, Bước B: nâng cấp từng món + kéo bố trí** (23/12/2026). data/cantin.js roof.up 9 món 28 cấp (~361tr): Bàn ghế 7 cấp (thêm gờ lan can L3 / L4, cặp ghế lười, bàn T4, sofa mây; cấp cuối gỗ teak, cần căn tin hạng 5), Sàn 4 (cỏ nhân tạo, sàn gỗ, sàn gỗ + đèn âm sàn), Đèn 4 (dây đèn, đèn lồng + nến, chữ neon SAO MAI), Cây 4, Quầy bar 4 (sinh tố bơ, tháp bia, cocktail, mở tới 24h), Loa 4 (loa bluetooth, loa cột, sân khấu: tối cuối tuần có ca sĩ, 3tr/tháng), Mái che 4 (dù cho bàn, bạt kéo nửa sau, mái kính: che mưa 35 / 65 / 95%), Bếp nướng 3 (xiên nướng, lẩu thái mini), Máy chiếu 3 (màn vải, màn LED; tối thứ Tư, thứ Bảy có trận bóng, 300k/tháng gói truyền hình). Món cần bán đủ món trên sân thượng (`need`), món xịn cần căn tin hạng 4–5 (`rank`). fx: fame (khách +%), waitQ, more (gọi thêm), snack (món chung), rain, pieces, quay, nuong, late, match, live; tiền tháng đồ (`monthly`) trừ cùng tiền thuê. Mùa mưa: tối mưa ngẫu nhiên (35% số tối tháng 5–10), không che thì người đang ngồi chạy về, khách lên ×0,15. Bố trí: 6 ô A–F, ô gần sân khấu (C, F) nhóm +, cặp đôi −; ô góc yên (D) cặp đôi +; gờ lan can cố định. Tài sản: dòng Đồ trên sân thượng (nửa giá), bán căn tin cho chuỗi thì giá mua cộng tiền đồ. Bot đứng quầy siêng (lời mỗi tối ngày thường, chưa trừ thuê): cấp 0 ~500k · cấp 1 hết (47tr) ~710k · cấp 2 hết (167tr) ~900k · nâng hết (361tr) ~1,6tr (~40tr/tháng nếu tối nào cũng đứng; cuối tuần đông quá, một mình pha không kịp, khách bỏ về). Chưa đổi số. Thử `?chuong=4&cantin&santoi&caproof=max` (=1 / =2 / =ban:3,mai:2), `&roofmua=18.3` (tối nay mưa), `&roofbong` (tối nay có trận); scratchpad pw/rb1.js (luật, kéo chuột, lưu, ván Bước A), rb6.js (bảng, điện thoại), rf2.js / rf4.js (chụp, bot) với tham số trên.
- **Sân thượng tối, Bước C: người làm + vắng chủ** (24/12/2026). Ba vị trí mới trong data/cantin.js staff.roles (`roof: true`, dùng chung CantinStaff, Hire nhóm 'cantin'): Pha chế sân thượng 'v-rbar' 4tr (đứng quầy cạnh mình, tự thu tiền + pha cho người đầu hàng), Phục vụ sân thượng 'v-rphuc' 2,6tr (đi dọn ly, đóng cửa còn bàn dơ thì dọn nốt), Đứng bếp nướng 'v-rnuong' 3,2tr (mở khi có bếp nướng; món chung + 8% × hiệu quả, cả lúc mình đứng). Mở khi sân thượng sửa xong. Làm ca tối cả cuối tuần, nghỉ thứ Hai (staff.roofOff, không đổi được), không nghỉ theo căn tin; mệt theo số món sân thượng hôm qua. Vắng chủ (roof.away): mình không đứng sân thượng (ở căn tin dưới, đi dãy khác) mà Pha chế đi làm thì bán giùm theo lượt: khách × 0,6 × (0,6 + 0,4 × tay nghề) × (không phục vụ 0,85); khách ngồi lâu hơn ×1,35 (người làm phục vụ chậm hơn), không phục vụ thì ghế giữ lâu hơn (÷0,6); không có người đứng bếp nướng thì không bán xiên, lẩu. Ước tháng trong bảng (CantinRoof.awayMonth tính cả cuối tuần, tối có trận, ca sĩ, giới hạn ghế). Bảng: tab Sân thượng có ai đang làm, vắng chủ bán được không, ước tháng; nút Sân thượng ở căn tin không còn chấm ! khi có pha chế. Bot (lời mỗi tối, chưa trừ lương, thuê; tính cả thứ Hai nghỉ): đủ 3 người cấp 0 (+ bếp nướng 1) vắng chủ ~300k (lương 8,2tr nên lỗ) · nâng hết vắng chủ ~1,18tr (~36tr/tháng − lương 8,2tr − thuê 8,3tr ≈ 19tr) · nâng hết mình đứng + đủ người ~1,5tr. Thử `?chuong=4&cantin&santoi&roofnguoi=1` (=bar,phuc,nuong / gioi / tap / xin; &roofmet=80), `&santoi=duoi` đứng căn tin dưới; scratchpad pw/rc1.js (luật, cảnh, vắng chủ, lưu), rc2.js (bot vắng chủ: `node pw/rc2.js 7 "&roofnguoi=1&caproof=max"`), rc3.js (chụp cận), rc4.js (bảng người làm, xin việc).
- **Sân thượng tối, Bước D: tình huống** (24/12/2026). Năm tình huống 'rt-…' trong data/situations.js (`area: 'tt', cantin: true, rooftop: kiểu, weight: 2`; trường `rooftop` vì `roof` đã là cấp sân thượng Chương 3), số ở data/cantin.js roof.sits, luật ở js/systems/cantin-roof.js (sitOk qua Cantin.sitOk, sitOwn qua Cantin.sitEffect; hiệu ứng tạm state.cantin.roof.mods: mod / mods / modMul / shut, open() false khi shut):
  - rt-bao-tiec (cần ≥12 chỗ): công ty tầng 12 bao trọn tối mai, trọn gói 380k × số chỗ (ít nhất 6tr), vốn 32%. Tối đó khách lẻ không lên (rate 0), khách công ty vào thẳng ghế; tay = mình đứng sân thượng ≥2,5 giây thật (2 tay) + mỗi người làm sân thượng đi làm (1) + người phụ tạm (2, 800k). Sáng hôm sau: đủ 2 tay trả đủ + khen + khách ×1,15 mười ngày; 1 tay trả 70% + chê; không ai thì không trả, bài 1 sao, mất nửa vốn.
  - rt-cau-hon: trang trí (1,2tr, thu 3,5tr): thành 55% + 10%/cấp đèn + 5%/cấp cây (tối đa 95%) → clip lên mạng khách ×1,25 mười ngày + bài khen; mượn góc không trang trí (thu 500k): 50% thành, ×1,08 năm ngày. Tối đó cổng hoa + nến ở bàn gần ô góc, đôi ngồi, hỏi, gật (tim bay, khách vỗ tay) hoặc “cho em suy nghĩ”.
  - rt-on (có loa cấp 2 hoặc máy chiếu): hứa tắt loa sau 22h (từ 22h khách ×0,85, không ca sĩ) · vách kính cách âm 8tr · kệ: 50% bị phường phạt 3tr, buộc tắt loa + khách ×0,85 bảy ngày.
  - rt-bao (tháng lịch 6–10): đóng tối mai (không mất gì ngoài một tối) · ràng đồ 400k vẫn mở (20% hư 4tr) · kệ (60% hư 8tr); mái kính thì hư ×0,2. Tối bão mưa cả tối, khách × [0,25 / 0,3 / 0,45 / 0,75] theo mái che, chớp, gió thổi lá, khăn giấy.
  - rt-leo-video (hẹn, CantinRoof.leoCheck: anh Leo ở dãy Phố TT, sân thượng nâng ≥4 cấp, 6 tháng một lần): đãi 300k → khách × (1,1 + 0,35 × cấp đã nâng / tối đa) hai tuần + bài khen của khách tây, Leo +4 · thu phí 1tr → ×1,06 bảy ngày, Leo −4 · từ chối Leo −2.
  Vắng chủ: quản lý gọi về / tự xử như mọi tình huống khu. Bảng tab Sân thượng ghi tiệc (đủ tay chưa), bão, cầu hôn, tắt loa, đang có chuyện, sắp tới; toast sáng hôm sau tiệc / bão. Vẽ (js/gfx/cantin-roof-art.js partyBanner / balloons / arch / heart / storm / bolt): băng rôn TIỆC CÔNG TY dựng trên lan can, bóng bay ở cột dây đèn, cổng hoa hồng + nến + cánh hoa, mưa bão xiên + chớp lóe. Mỗi tháng đứng Phố TT bốc được khoảng 0,4 chuyện sân thượng. Thử `?chuong=4&cantin&santoi&tinhroof=tiec` (=cauhon / on / bao / leo; =tiecdem / baodem / cauhondem: tối nay đang có); scratchpad pw/rd1.js (chụp: `node pw/rd1.js tên 18 "&tinhroof=tiecdem" 4000`), rd2.js (chụp lúc gật đầu), rd3.js (từng lựa chọn qua 2 ngày: `node pw/rd3.js tiec "" 0` = không ai lo tiệc), rd5.js (đếm bốc), rd6.js (bảng, lưu / tải, ván cũ), rd7.js (vắng chủ).
- **Sân thượng tối, phần phụ** (24/12/2026): chỉ dẫn roof-thue / roof-len / roof-mua / roof-nguoi; Sổ tay mục riêng Sân thượng tối (đứng trên sân thượng bấm ? là mở mục này); Việc ở căn tin thêm 5 việc: thuê và sửa xong sân thượng 3tr · bán 300 món trên sân thượng 2tr · có 2 người làm sân thượng 2tr · nâng sân thượng 8 cấp 3tr · lo trọn một tiệc công ty đủ tay 3tr (chưa có sân thượng thì để sau, có rồi quay lại); thành tựu Quán bar trên mây (sửa xong), Tiệc tầng 12 (tiệc đủ tay), Em đồng ý! (cầu hôn thành), Đứng vững trong bão (mở tối bão mà không hư đồ), Hidden rooftop (mời anh Leo quay), Sân thượng đẹp nhất phố (nâng hết 28 cấp); tổng thành tựu 128. Thử: scratchpad pw/rp1.js.

Mỗi bước xong là chơi thử được. Xong Bước 1–5 có thể phát hành quán cơm trước.

---

## Cần chốt

1. **Người chọn Trọ Xanh** ở Chương 4 thì sao: không có quán, hay thêm quán thứ tư (ví dụ quán bún bò / quán nhậu nhẹ trong hẻm 47)?
2. Căn tin văn phòng **thuê mặt bằng** thay vì mua đứt, được không?
3. Có làm **app giao hàng** (đơn, sao trên app) không, hay bỏ cho đơn giản?
4. **Quán chuỗi cà phê** làm đối thủ ở Phố TT, ổn không?
5. Lời tối đa **10–12tr / 7–9tr / 12–14tr** có hợp không?
6. Mỗi ván **chỉ một quán**, hay sau này (Chương 6 mua thêm dãy) mở thêm quán ở khu khác?