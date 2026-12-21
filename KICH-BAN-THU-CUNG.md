# Kịch bản thú cưng — Bước A: Gửi nuôi, đón về, cho đi + bảng mới

Nhánh git: `thu-cung` (tách từ main 0.6.1, 21/12/2026).

## Vì sao

Người chơi muốn **đổi thú cưng, nuôi con khác**. Hiện tại không có cách nào cho một con rời nhà: nhà cũ nuôi tối đa 2 con (nhà phố 3, nhà 3 tầng 4, biệt thự 6, siêu VIP 8), mỗi loại tối đa 2 con. Đủ chỗ rồi là kẹt mãi, không thử được loài khác.

Học ý từ Tiệm Nét Cỏ (không chép hình, chữ, bố cục của họ): họ cho **sở hữu nhiều con, chỉ vài con ở ngoài**, còn lại cất đó, gọi vào lúc nào cũng được; bảng thú cưng dạng **lưới thẻ + khung chi tiết**. Không học gacha, cấp sao, tiến hoá, tiền riêng (cá khô).

Game mình kể theo kiểu đời sống, nên "cất đi" thành **gửi bà Chín nuôi giùm**: bà thương thú vật (bà từng cho con rùa), nhà ở cùng xóm Hoa Sứ.

Bước B (cuối file): Sổ thú cưng (B1), đồ đeo theo mùa (B2), con nhỏ lớn lên (B3).

## Điều cần chốt (mình đề xuất, bạn sửa nếu muốn)

1. **Gửi nuôi ở nhà bà Chín**, tối đa **6 con**, mở ngay từ lúc có thú cưng đầu tiên (không cần Thân xóm).
2. **Phí gửi mỗi tháng = tiền ăn con đó + 100k** công trông (mèo ta 300k, chó Golden 900k, yến phụng 150k). Không trả tiền ăn ở nhà cho con đang gửi.
3. **Thân khi gửi:** mỗi tháng tụt 2, không xuống dưới 20. Ghé thăm bà Chín thì vuốt được (mỗi con mỗi ngày một lần, +3 thân).
4. **Cá (koi, cá rồng) không gửi được** (bà không có hồ), chỉ cho đi.
5. **Cho đi**: mất hẳn, không lấy tiền (game không bán thú cưng). Cho người hợp loài: mèo, thỏ, rùa → bà Chín; chó → anh Lộc; chim → ông Tám; cá → chùa đầu xóm thả hồ. Được Thân xóm +1. Đồ dùng của con đó bán ve chai 10% như đồ nhà.
6. **Mèo cam hẻm** (con theo về, không mua được) cho đi vẫn được nhưng hỏi lại hai lần, câu buồn hơn; cho rồi thì không quay lại nữa.
7. Một thành tựu mới (nhóm Nhà mình, mục thú cưng): **"Bà Chín giữ giùm"**: gửi nuôi lần đầu. Tổng 97 → 98.

## Luật

**Gửi nuôi**
- Bấm **Gửi bà Chín** ở khung chi tiết một con (con đang ở nhà, không phải cá, bà còn chỗ).
- Con đó rời nhà liền: không còn trong cảnh nhà, nhường chỗ ở nhà (mua / nhận nuôi con khác được).
- Đồ dùng (nệm, đồ chơi, đồ đeo, hạt cao cấp) đi theo con, giữ nguyên cấp. Về nhà là có lại.
- Đang gửi thì: không tính Sang, không có kỹ năng (bắt chuột, Thân xóm, thi chim…), không có trong tình huống thú cưng (đi lạc, thú y, mèo đẻ…), không tính tiền ăn ở nhà.
- Cuối tháng trả phí gửi (sổ Nhà mình · thú cưng, dòng "Gửi bà Chín nuôi"). Tụt thân như điều 3.
- Gửi quá 3 tháng mà chưa ghé lần nào: bà Chín nhắn (chỉ hiện chữ, không cần chọn): "Con {tên} nhớ con lắm, rảnh ghé thăm nó nghen."

**Đón về**
- Bấm **Đón về** ở thẻ con đang gửi. Cần nhà còn chỗ và loài đó còn chỗ (như lúc mua).
- Không đủ chỗ thì nút mờ, ghi rõ: "Nhà hết chỗ (3/3): gửi bớt một con hoặc nâng cấp nhà".
- Về liền, xuất hiện trong nhà từ lúc đó.

**Ghé thăm**
- Thẻ con đang gửi có nút **Vuốt (ghé bà Chín)**: mỗi con mỗi ngày một lần, +3 thân. Không cần đi đâu, chỉ là một cú bấm.

**Cho đi**
- Nút **Cho đi** (chữ nhỏ, màu nhạt, ở cuối khung chi tiết) → hộp hỏi: "Cho {tên} cho {người nhận}? Cho rồi là không lấy lại được." · **Cho** / **Thôi**.
- Thân từ 60: câu hỏi buồn hơn ("Nó quen hơi con rồi đó…").
- Cho xong: toast "{Người nhận} nhận nuôi {tên}. Thỉnh thoảng con ghé thăm nó nghen." · Thân xóm +1 · đồ dùng trả 10%.
- Con đang gửi bà Chín cũng cho đi được (cho luôn bà Chín hay người khác theo loài như điều 5).

## Bảng thú cưng mới

Nút Thú cưng ở thanh dưới mở bảng **#pets** đổi thành hai tab:

**Tab "Của nhà (n)"** — n = ở nhà + đang gửi.
- Dòng trên: "Ở nhà 2/3 chỗ · Gửi bà Chín 1/6 · Tiền ăn + phí gửi 850k/tháng".
- **Bên trái: lưới thẻ** từng con: chân dung, tên, loài, thanh thân nhỏ, mặt cười / buồn theo thân (từ 50 cười), nhãn **Ở nhà** (xanh) hoặc **Gửi bà Chín** (vàng). Con đang ở nhà xếp trước. Thẻ đang chọn viền đậm.
- **Bên phải: khung chi tiết** con đang chọn: chân dung to, tên (đổi được), loài, ngày về, thanh thân, Vuốt, kỹ năng (đang có tác dụng / khoá), đồ dùng 3 cấp, thức ăn, triệt sản, tiền ăn, Sang. Đây là nội dung thẻ #pet-card hiện tại chuyển vào. Dưới cùng: **Gửi bà Chín** / **Đón về** và **Cho đi**.
- Điện thoại (khung hẹp): lưới ở trên (cuộn ngang được nếu nhiều), khung chi tiết ở dưới.
- Chưa có con nào: chữ "Chưa nuôi con nào" + nút sang tab Nuôi thêm.

**Tab "Nuôi thêm"** — giữ như bảng hiện tại (Mèo / Chó / Chim / Thỏ, rùa / Cá, rẻ tới đắt, mua hoặc chờ mèo cam). Hết chỗ thì dòng ghi thêm "Gửi bớt một con cho bà Chín là có chỗ".

**Bấm con vật trong cảnh nhà**: vẫn vuốt + mở thẻ #pet-card như cũ (thẻ nhỏ nổi), có thêm nút Gửi bà Chín / Cho đi.

**Ngoài xóm Hoa Sứ** (cảnh nhìn ngang): sân nhà bà Chín vẽ thêm các con đang gửi (mèo nằm hiên, chó buộc gốc cây, lồng chim treo mái hiên), tối đa 3 con cho đỡ rối.

## Kỹ thuật

| Phần | File | Ghi chú |
| --- | --- | --- |
| Dữ liệu | `data/pets.js` | `foster: { max: 6, fee: 100000, bondDrop: 2, bondFloor: 20, visit: 3, remindAfter: 3 }`, `giveTo: { meo: 'baChin', nho: 'baChin', cho: 'anhLoc', chim: 'ongTam', ca: 'chua' }`, câu thoại hỏi / cảm ơn. |
| Logic | `js/systems/pets.js` | `state.home.petAway = []` (cùng dạng con ở nhà, thêm `at`: tháng gửi, `seen`: lần ghé gần nhất). **`Pets.list` vẫn chỉ là con ở nhà** để Sang, kỹ năng, cảnh, tình huống, nhiệm vụ không phải sửa. Thêm `away`, `all`, `canFoster(p)`, `foster(p)`, `canBring(p)`, `bring(p)`, `canGive(p)`, `give(p)`, `visit(p)`, `fee`. Tháng: phí gửi, tụt thân, nhắc ghé. Sự kiện `pet:foster`, `pet:bring`, `pet:give`. |
| Bảng | `js/ui/pet-panel.js` | Tab Của nhà (lưới + chi tiết, tách `detail(box, p)` dùng chung cho #pet-card), tab Nuôi thêm. CSS tiền tố `pt-` cuối style.css. Bảng không dừng game (DTC.UI.live). |
| Cảnh | `js/gfx/home-scene.js` hoặc `pet-scene.js` | Thú đang gửi ở sân nhà bà Chín (tối đa 3). |
| Thành tựu | `data/achieve.js` + `js/systems/achieve.js` | `ba-chin` (gửi lần đầu, on `pet:foster`). `than-100` tính cả con đang gửi. |
| Sổ tay | `data/tips.js` | Mục Thú cưng thêm 2 dòng (gửi / đón / cho đi). |
| Tài sản | `js/systems/profile.js` | Không đổi (thú cưng không tính tiền tài sản). Thu chi: phí gửi vào nhóm Nhà mình · thú cưng. |
| Bản lưu | `js/core/save.js` | Không tăng số bản lưu: `Pets.fix` thêm `petAway = []` cho ván cũ. |
| Thử nhanh | `js/dev/debug.js` | `?thu=meo,anh&guinuoi=anh` (gửi sẵn mèo Anh), `?guinuoi=nhac` (đã gửi 3 tháng, bà Chín nhắn), `?guinuoi=day` (nhà hết chỗ, bà đang giữ 2 con). |

## Đã làm (21/12/2026)

Người dùng duyệt hết 7 điều. **Bước A xong.**
- Dữ liệu ở `data/pets.js`: `foster`, `give` (`to`, `who`, câu hỏi / cảm ơn), `fosterLines`.
- `Pets.away` / `all` / `find` / `canFoster` / `foster` / `canBring` / `bring` / `visit` / `giveTo` / `giveAsk` / `give` / `fee` / `feeOf`.
- Bảng: hai tab "Của nhà" / "Nuôi thêm". Lưới thẻ + khung chi tiết (`detail()` dùng chung cho #pet-card).
- Tab Thú cưng ở Quản lý tính cả con đang gửi và phí gửi.
- Cảnh xóm Hoa Sứ: `fostered()` trong home-scene.js.
- Thử nhanh: `?guinuoi=anh` (gửi sẵn mèo Anh), `=nhac`, `=day`, hoặc nhiều con một lúc như `?guinuoi=cho,tho,vet`.
- Scratchpad: pw/gn1.js (luật), gn2.js (bấm bảng, chụp máy tính + điện thoại), gn3.js (chụp nhà bà Chín), gn4.js (mèo cam không theo về lần hai).
- Rà lại 21/12/2026: mèo cam đang gửi hoặc đã cho đi vẫn có thể theo về lần nữa (máy chỉ xét con ở nhà) → `Pets.owns(kind)` tính cả con đang gửi, cho mèo cam đi thì ghi `state.home.cat.gone`.
- Khác kịch bản một chút: trên điện thoại lưới thẻ xuống dòng (không cuộn ngang), dễ bấm hơn.

## Không làm ở Bước A

- Gacha, mở hộp ngẫu nhiên, cấp sao, tiến hoá, tiền riêng cho thú cưng.
- Bán thú cưng lấy tiền.
- Sổ thú cưng, đồ đeo theo mùa, lớn lên (Bước B).
- Thú cưng ra dãy trọ (vẫn chỉ ở Nhà mình).

---

# Bước B: Sổ thú cưng, đồ đeo theo mùa, con nhỏ lớn lên

Người dùng bảo "làm bước B" (21/12/2026). Chia ba bước nhỏ như các bước trước. Mỗi bước chơi thử được, xong thì chờ bảo làm tiếp. Các con số dưới đây mình tự chọn, bạn sửa nếu muốn.

## B1. Sổ thú cưng

Vì sao: có gửi nuôi / cho đi rồi thì người chơi đổi con được. Sổ cho họ một mục tiêu: nuôi thử đủ loài, nuôi thân từng loài.

- Bảng Thú cưng thêm tab thứ ba **"Sổ (n/23)"**.
- Lưới 23 loài (7 mèo, 8 chó, 4 chim, thỏ, rùa, cá koi, cá rồng), chia nhóm Mèo / Chó / Chim / Thỏ, rùa / Cá.
  - Loài **đã từng nuôi**: chân dung, tên loài, sao.
  - Loài **chưa nuôi**: bóng đen, tên "???", một dòng gợi ý cách có (giá ở tab Nuôi thêm, cần nhà cấp mấy, mèo cam chờ theo về, rùa bà Chín cho khi Thân xóm từ 60, cá cần hồ / bể).
- **Sao mỗi loài** (tính theo con thân nhất từng nuôi của loài đó, kể cả con đã cho đi): ★ đã nuôi · ★★ thân 50 · ★★★ thân 100.
- Bấm một loài: khung chi tiết. Đã nuôi thì có lời giới thiệu, kỹ năng (đã mở / chưa), tên các con từng nuôi (tối đa 4 tên gần nhất), lần đầu nuôi (tháng · năm). Chưa nuôi thì chỉ có gợi ý.
- Dòng trên cùng: "Đã nuôi 7/23 loài · 12/69 sao".
- **Không thưởng tiền.** Thêm 3 thành tựu nhóm Nhà mình, mục thú cưng: **Sổ dày dần** (5 loài), **Nhà thú cưng** (10 loài), **Đủ cả sổ** (23 loài). Tổng 98 → 101.
- Lưu: `state.home.petBook = { loài: { m: tháng đầu nuôi, top: thân cao nhất, names: [...] } }`. Ván cũ: ghi sổ từ những con đang có (ở nhà + đang gửi). Con đã mất trước bản này thì không có trong sổ.

**B1 xong (21/12/2026).** `Pets.note / book / bookCount / stars / starsTotal / bookHint`, tab Sổ trong pet-panel.js, `data/pets.js` book (gợi ý mèo cam, rùa), 3 thành tựu so-5 / so-10 / so-du. Thử `?sothu` (7 loài đủ mức sao), `?sothu=du` (đủ 23 loài), `?sothu=0` (sổ trống). Scratchpad pw/gn5.js.

## B2. Đồ đeo theo mùa (để sau, chưa làm)

- Mỗi mùa một món rẻ (100–300k) mua cho từng con. Có món thì con vật mặc món đó trên cảnh và trên chân dung, nhưng chỉ trong mùa đó. Mua một lần, năm sau tới mùa tự mặc lại.
- Mùa theo tháng ngoài đời: Tết (tháng 1–2: áo dài đỏ / khăn đỏ), mùa mưa (6–10: áo mưa vàng), Trung thu (9: lồng đèn ngậm / đeo), Noel (12: mũ ông già Noel).
- Trong mùa mà đang mặc: Sang +1 mỗi con, thân +1 mỗi ngày đầu mùa. Sổ thú cưng có mục "Tủ đồ" ghi món đã có.

**B2 xong (21/12/2026).** Giữ đúng ý trên, chốt thêm:
- Áo mưa tháng 6–10 (gồm cả tháng 9). Con có cả lồng đèn lẫn áo mưa thì tháng 9 ngậm lồng đèn; con chỉ có áo mưa thì vẫn mặc áo mưa.
- Đầu mùa thân +3 một lần mỗi mùa (vào mùa lúc đầu tháng, hoặc mua giữa mùa thì mặc liền).
- Chim: Câu đối đỏ treo lồng / Lồng đèn nhỏ treo cạnh lồng / Nơ đỏ trên nóc lồng / Áo lồng ni lông.
- Cho đi thì đồ mùa trả 10% như đồ dùng. Con đang gửi bà Chín vẫn mặc (thấy ở sân bà Chín) nhưng không tính Sang.
- Thêm thành tựu **Bốn mùa thay đồ** (một con có đủ 4 món). Tổng 101 → 102.
- Thử: `?thu=meo,cho,tho,chim&dothu=noel` (=tet / trungthu / mua; thêm &trong xem trong nhà). Scratchpad pw/gn6.js, gn7.js.

## B3. Con nhỏ lớn lên (để sau, chưa làm)

- Mua / nhận nuôi thì là **con nhỏ** 2 tháng đầu: hình nhỏ hơn, chạy lăng xăng, thân lên nhanh hơn (×1,5), chưa mở kỹ năng thân 50.
- Mèo cam, chó con anh Lộc, mèo con (mèo đẻ) luôn bắt đầu là con nhỏ.
- Lớn rồi: bà Chín / người thuê khen một câu, sổ ghi "lớn lên tháng …".
- Chim, cá, rùa không có con nhỏ (mua về là lớn).

**B3 xong (21/12/2026).** Giữ đúng ý trên, chốt thêm:
- Con nhỏ chưa có kỹ năng nào (cả thân 50 lẫn 100); lớn rồi thì kỹ năng đủ thân mở liền, có thông báo.
- Đứng một chỗ ngắn bằng nửa con lớn (chạy lăng xăng trong cảnh nhìn ngang).
- Mèo con, chó con giữ đầu to, thân nhỏ; thỏ con thân nhỏ, tai ngắn. Đồ đeo, đồ theo mùa vẫn mặc được.
- Con đang gửi bà Chín vẫn lớn, bà nhắn "lớn rồi nghen con".
- Mèo mẹ đang là con nhỏ thì không đẻ.
- Thử: `?thu=meo,corgi,tho&connho` (con nhỏ), `?thu=meo:60,corgi&connho=lon` (lớn liền). `?thu=` không có `&connho` thì cho con lớn như trước. Scratchpad pw/gn8.js, gn8z.js.
