# Cấu trúc code — Dãy Trọ Cô Ba

Đọc file này trước khi thêm tính năng. Mục tiêu: thêm gì mới thì **tạo file mới**, ít khi phải sửa file cũ.

## Thư mục

```
index.html            khung HTML + thứ tự nạp script (quan trọng)
style.css             giao diện HTML; màu chung ở :root
assets/fonts, icons   phông chữ (chép từ Tiệm Trà Sữa), icon app

data/                 NỘI DUNG game: chỉ dữ liệu, không logic
  house.js            bố cục dãy trọ, tình trạng phòng lúc đầu
  props.js            Chương 4 nhiều dãy: hẻm 47 là dãy gốc; dãy khác (name, short, roomPrefix chữ đầu mã phòng, rep, built, travel giờ đi, house: phần đè lên bố cục hẻm 47); Chương 4 Bước 2A: rentBase / noMetro (giá gốc riêng), map (chỗ trên Bản đồ), types (kiểu người xem theo khu), sale (giá sang lại, chủ cũ, người ở sẵn, thẻ thông tin, tình huống bàn giao), buy (vay tối đa, sang tên mấy ngày, đi xem mấy giờ); Bước 2C: tx Trọ Xanh (sameAlley cùng hẻm 47: đi bộ, giá như hẻm 47, visitHours 0, sale.needFlag 'giu' = flags.troXanh)
  chapters.js         4 chương V2: mở tính năng gì, mục tiêu, thưởng, Cô Ba gọi
  story.js            Cô Ba, anh Tuấn, bác Sáu
  tenant-types.js     11 kiểu người thuê (5 kiểu V2 có chapter: 2)
  traits.js           14 nét riêng (5 nét V2 có chapter: 2)
  compat.js           bảng hợp nhau giữa các kiểu
  upgrades.js         nâng cấp phòng và nâng cấp chung
  months.js           12 tháng: mùa, mưa, nhiệm vụ Cô Ba
  situations.js       tình huống (khung + 2 mẫu; Bước 6 viết đủ 16)
  life.js             cuộc đời người thuê (V2): các lần sang giai đoạn + tình huống hẹn (scheduled)
  specials.js         người đặc biệt (V2): 11 người, chương nào ghé (Chương 4 có `area` = dãy khu mới: Bảo, chị Lụa, anh Leo), các bước chuỗi chuyện + tình huống của chuỗi
  tasks.js            nhiệm vụ theo chương (V2): nhóm nhiệm vụ (chỉ số / đếm việc / giữ n tháng liền) + việc trong tháng + việc Cô Ba giao thêm (side: chain, pool; Bước 8A có việc Nhà mình)
  achieve.js          thành tựu (Bước 8C): nhóm → mục, mỗi thành tựu id / tên / lời / need / secret; điều kiện ở js/systems/achieve.js
  tips.js             chỉ dẫn đúng lúc (tips: lời Cô Ba lần đầu gặp chuyện gì) + Sổ tay chủ trọ (book: các mục, khoá theo tính năng: lock chương, lockRival, lockHome; Bước 8B có chỉ dẫn + mục Nhà mình)
                      + side: việc Cô Ba giao thêm (chain làm lần lượt, hết thì bốc pool, làm hoài không hết)
  hood.js             khu phố (V2): cô Tư (lầu nhà đầu hẻm, upper), anh Sơn (quán dưới nhà cô Tư, front), chú Bảy, mốc uy tín, việc làm ở từng nhà, việc hàng xóm nhờ, tiệc mời hẻm
  rival.js            Trọ Xanh (V2): tháng mở, danh tiếng, giành khách, nhảy trọ, chuỗi chuyện chú Hai (tình huống 'tx-…'); Chương 3 (ch3 + 4 tình huống tx-kiot / tx-review-war / tx-ca-phe / tx-sang-lai đẩy vào DTC.data.situations); Chương 4 Bước 5B `om` (Ổ Mây Co-living, chị Diễm, 3 tình huống om-…)
  milestone.js        Chương 4 Bước 6 (cột mốc năm thứ 4): broker (anh Quân hỏi mua tháng askAt / hỏi lại againAt, giá × raise, thưởng giữ / thôi), plead (người ở lâu nhất năn nỉ theo id / kiểu), specialLine
  events.js           sự kiện lớn (V2): metro (tin đồn / thi công / chạy), mở rộng đường, ngập lịch sử, mất điện (tình huống 'ev-…')
  spots.js            cho thuê chỗ trống quanh dãy (từ Chương 1): biển quảng cáo (3 bên), xe bánh mì, cột ăng-ten; giá, số tháng, ảnh hưởng người thuê, phạt chấm dứt, chuyện đi kèm
  hui.js              chơi hụi với cô Tư (từ Chương 1): tháng rủ, số phần, mức góp, hệ số hốt sớm / trễ, tỉ lệ dây chênh vênh, tin đồn, bể
  home.js             Nhà mình (KICH-BAN-NHA.md): xóm Hoa Sứ, 6 cấp nhà (tiers), khu (rooms), từng món nhiều cấp (slots: w trọng số Sang, lv[] { name, price, monthly, from, fx }; lv-may.view, tho-thantai.thanTai), hạng (ranks), Thân xóm, hàng xóm, lời bà Chín chào, khung nhìn (bounds, center); sửa nhà (repair: chữ khoá / bắt đầu / xong), sơn nhà (paint: 8 màu, đổi màu tốn changeCost), món có from (cấp nhà tối thiểu) và noise (loa); tình huống nha-sang-ten / nha-on-ao / nha-ngap; nhà phố (pho: chữ khoá, loanMin, keep, chữ bắt đầu / đang xây / xong), tiệc (party), Cô Ba về chơi (coba), tình huống nha-tan-gia / nha-coba-ve
  pets.js             thú cưng nhà mình: 19 loài mèo / chó / chim (kinds: kind, giá, cấp nhà tối thiểu tier, tiền ăn, thân lúc về, tên gợi ý, kỹ năng theo thân có fx mouse / xom / sang / contest / talk / sing / guard, hình look: màu + kiểu lông pattern, chó có ears / tail / size), chỗ từng loại (slots), câu sáo / vẹt nói (talk), tab (types), đồ dùng theo loại thú (gear.meo / gear.cho / gear.chim: bed, toy, wear 3 cấp, food 2 cấp), luật thân (bond), Sang, triệt sản, chuột, thi chim, câu khi vuốt; thỏ / rùa (kind 'nho', rùa dùng gearSet 'rua': chậu, đèn sưởi); tình huống nha-meo-cam / nha-chuot / nha-thi-chim / nha-cho-con / nha-rua
  inside.js           trong nhà nhìn từ trên xuống: plans theo cấp nhà ('cu' cấp 0–1, 'pho' cấp 2 hai tầng, 'pho3' cấp 3 ba tầng có `base: 'pho'` thì món không ghi move riêng lấy chỗ của 'pho', 'biet' cấp 4 biệt thự `base: 'pho3'`: sân 18 ô, phòng giải trí gt lầu 1, phòng gym lầu 2; 'vip' cấp 5 `base: 'biet'`: tầng hầm n 0 (under, bays ô đậu ô tô), phòng thang máy lift mỗi tầng; chuỗi base đi tới cùng), mỗi plan có floors { n, name, rooms, front, doors, windows }; phòng cầu thang (stairs 'up' / 'down' / 'both': nửa trái lên, nửa phải xuống; stairRows), sân thượng roof: true (balcony có bồn nước, pin mặt trời phía sau), tap: slot mở khi bấm nền trống, món dời phòng theo plan (move[planId]); nhà cũ 4 phòng cạnh nhau (rooms: phòng khách, phòng ngủ + góc làm việc, bếp, phòng tắm; cols, tường, sàn), ô T, rows, tường sau (wallTop, wallH), vách gap, cửa chính (front) + cửa thông giữa phòng (doors), cửa sổ (sill: chậu cây bậu cửa), chỗ đặt từng món trong phòng của nó (kind / kinds[L] floor / back / rug / wall / on (đặt trên món host) / sill, size theo cấp, def, turn xoay được), thứ tự xếp chỗ; bounds, center do inside-scene tính
  garage.js           xe nhà mình: xe máy 6 loại (moto: giá, xăng/tháng, Sang, mở từ chương ch, rush chở hàng, fancy xe xịn), xe chở hàng (cargo: ba gác, xe tải; disc giảm giá nhập, auto bé Ngân cũng giảm), phụ kiện (acc: lock, helmet, mod 2–3 cấp), biển số đẹp (plate), chạy đi lấy hàng (rush), ngập (flood), cái giá xe xịn (fancy: raise, haggle, mượn tiền), bẻ gương (mirror), thoại người thuê; tình huống nha-xe-cu / nha-bien-so / nha-xe-ngap / nha-mat-guong / nha-muon-tien; ô tô (car: giá, month xăng, sang, ch, call; Bước 7C sedan / SUV / xe Đức mở ch 3), park gửi bãi, full (hết chỗ đậu), carNews
  helpers.js          người làm nhà mình (Bước 5C, 7C): list (dì Hai giúp việc, chú Sáu làm vườn, anh Tài tài xế `car`, chú Hùng bảo vệ: look, lương, cấp nhà, giờ làm hours, câu thuê / nghỉ / nói), maid / garden / driver (tác dụng), noCar, tet, advance; tình huống nha-di-hai-tet / nha-di-hai-ung
  home-story.js       chuyện và hạng nhà mình (Bước 6): số liệu trộm / tiktok / bóng đá / thú y / chó lạc / mèo đẻ / vẹt / chú Hai, câu người thuê theo hạng (talkLines), lời bà Chín / ông Tám (rumor), cắt cảnh Siêu VIP (vipScenes), Bán bớt đồ (sell); tình huống nha-trom / nha-tiktok / nha-xem-bong / nha-thu-y / nha-lac / nha-meo-de / nha-vet-noi / nha-chu-hai
  shop.js             tiệm tạp hoá của chủ trọ: tiền mở tiệm, hàng cô Tư để lại, 6 món (giá nhập / bán, kệ chứa, khách hay mua, hạn dùng life), số khách mỗi ngày, giờ chờ, lời khách; mức giá (prices), ghi sổ (credit), mặc cả (haggle), trộm vặt (theft), người thuê vui / buồn (fans); cấp tiệm (tiers), món mở theo cấp (items.tier, cold), người trông tiệm (staff); hàng theo mùa (items.season, seasons: tháng, ngày lễ until, thêm khách cust, boost món thường, lời cô Tư; seasonRule: đặt trước, xả hàng, ế)
  kiosk.js            ki-ốt mặt bằng (V2, từ Chương 2): giá cải tạo P1, 6 loại tiệm (ai thích / ai không, giờ mở cửa), tính cách chủ tiệm, giá mặt bằng
  apts.js             căn hộ mini (Chương 3): giá gộp 25tr / tách 10tr, tối đa 2, ×1,35, 4 kiểu người xem, ngân sách, rộng rãi +2, thiếu máy lạnh / nước nóng −3, hàng xóm ×0,5, ch-chuyen / ch-tach / visa
  staff.js            người làm dãy trọ (Chương 3): anh Phát, chú Bốn, chị Út, anh Khánh (lương, giờ làm, tác dụng), tính cách, số liệu tình huống + 4 tình huống nl-…
  furnish.js          Chương 3 Bước 6: bộ nội thất (5 bộ: giá, kiểu người được hút, ×1,5 căn hộ, bán ve chai 10%, Tài sản 50%, +10% giá chịu, +1 hài lòng, gaming + wifi mesh, gaming sát vách hưu trí) + DTC.data.ads tìm khách (bảng Còn phòng, đăng nhóm, giảm giá tháng đầu, chữ bài đăng / bình luận chê)
  lines.js            thoại gốc
  lines-trend.js      thoại hot trend (thay riêng khi trend cũ)
  looks.js            ngoại hình: màu da/tóc/áo, kiểu theo nghề, ngoại hình Cô Ba, anh Tuấn, bác Sáu
  names.js            tên người thuê ngẫu nhiên

js/core/              LÕI: không biết gì về dãy trọ
  dtc.js              namespace DTC, đăng ký mô-đun, bus sự kiện
  config.js           mọi con số cân chỉnh
  util.js             số ngẫu nhiên có seed, định dạng tiền...
  state.js            tạo ván mới (DTC.state)
  save.js             lưu / tải / nâng phiên bản bản lưu
  game.js             tốc độ, dừng game theo "lý do" (chỉ hộp thoại, cuối tháng, thua, intro, hướng dẫn, chỉ dẫn; bảng thì không dừng — UI.live vẽ lại bảng đang mở)

js/systems/           LOGIC game (không vẽ, không HTML)
  clock.js            ngày → tháng, giờ, sáng tối
  economy.js          tiền, nợ, sổ thu chi; cat có nhóm nhỏ 'nha.xe' → dòng sổ { cat: 'nha', sub: 'xe' } (Bước 8A), subBreakdown, history[].nha; Chương 4: dòng sổ có `p` (dãy), propOf / breakdownProp, history[].byProp
  chapters.js         chương V2: has('tính năng'), mục tiêu, hết chương, bản lưu đầu chương
  reputation.js       danh tiếng, đánh giá
  house.js            phòng, độ bền, giá hợp lý, sát vách; House.use(id) đổi bố cục sang dãy khác (thay NỘI DUNG DTC.data.house, giữ nguyên object vì nhiều file giữ tham chiếu lúc nạp; toạ độ khung cổng / sân phơi / x phòng giữ như hẻm 47)
  props.js            Chương 4 nhiều dãy (mô-đun Props): ĐỔI CHỖ, state.rooms, tenants… luôn là dãy đang đứng, dãy kia cất ở state.props.list[id] (Props.KEYS: 17 phần riêng, có repMod); alley(id) / inAlley (hẻm 47 + Trọ Xanh), rename / renamed (state.props.names: tên tự đặt lại), add(id, { rep });
  branch.js           Chương 4 dãy thứ hai (mô-đun Branch): chỗ bán lại (forSale / status), thẻ thông tin dựng một lần (offer / facts), đi xem (visit, Props.pass giờ), sang lại + vay chị Hằng (loanAmount / buy), sang tên xong (finish: Props.add + Props.run dựng người ở sẵn), bàn giao khi mình tới ({ c4 } trong tình huống), lên giá dần / trả góp đầu tháng, mục tiêu Chương 4 (goalDay2 / goalStars / goalProfit), typeMul cho Viewing; Bước 2C Trọ Xanh: price(id) (Rival.sellPrice) / visitHours(id), người ở sẵn theo state.rival.full + người từng nhảy trọ (back, wasMine), sang tên xong Rival.sold(), bàn giao giuTen / doiTen, tiễn chú Hai (state.branch.tien, { c4: 'tien', all }), chuHaiHere
  away.js             Chương 4 Bước 3A (mô-đun Away): dãy vắng chủ chạy ngầm bằng Props.run (Props.sim = dãy đang tính, Props.standing = chỗ mình đứng): mỗi ngày người làm tính ngày công, phòng trống có người thuê (Viewing.seed + accept; có quản lý giá 95–100% theo bậc, không có ×0,4 giá 85%), hư vặt (có thợ thì sửa liền); month:end trả lương (payStaff); Rent.toSummary gọi month(): thu tiền (quản lý: người hay khất trả 70/90%; không: 60%), Happiness.monthEnd + parts "chủ trọ bỏ bê" −2, Upkeep.monthEnd → state.monthEnd.away (khối Quản lý thu ở month-end.js); hẻm 47 ↔ Trọ Xanh cùng hẻm (near) thì thu đủ; state.away.log; Bước 3B: Quản lý gọi — hàng chờ tình huống ghi prop (situations.js tag / within / fire, inst.prop chạy hệ quả trên dãy đó), Away.fire: chuyện chung hiện như thường, cùng hẻm hiện kèm tên dãy, chuyện lớn (sp- / life- / c4-, big) chờ mình tới (state.away.wait, tới dãy thì hiện, quá 7 ngày quản lý tự xử), có quản lý thì gọi (tối đa 2 cuộc / tháng / dãy, hộp khung điện thoại cls 'call'), còn lại tự xử (Staff.bestChoice anyTime / lười) + báo tin (situation:remote → log.news, toast); dãy vắng chủ bốc 1–2 tình huống / tháng (remoteOk); người quen lên quản lý dãy hai (offerCheck: c4-ngan-quan-ly bé Ngân từ Giỏi / c4-phat-qua anh Phát, { away: … }, chữ {ql:…}); Hood.effect bỏ hood / close khi dãy ngoài hẻm 47; tìm người theo dãy (js/systems/hire.js): hunts khoá 'dh:quanly' + hunt.prop, cand.prop, cands(role) chỉ dãy đang đứng, Hire.present (cảnh), Hire.employed(người quen) tính mọi dãy, take() chạy trên dãy của người đó; Bước 3C xem nhanh trên Bản đồ: Away.quick(id) (phòng, tiền phòng tháng này, quản lý, chuyện chờ, tin tháng này, đồ hư, người báo đi) / fixAll(id) sửa từ xa / keep(id, tid, how) giữ chân từ xa (chỉ khi có quản lý hoặc cùng hẻm) / alerts(id) / alertCount → map.js quick(), dấu "!" + pin alert, chấm đỏ #map-dot, Map.open(id)
  areas.js            Chương 4 Bước 4A (mô-đun Areas): luật riêng từng khu theo data/props.js list[id].rules, đọc theo Props.cur (cả khi Props.run chạy ngầm): seasons (tháng lịch) → viewMul (Viewing.trickle / batch, Away cho thuê ngầm) / priceMul (Viewing.maxPrice) / mùa thi quiet (parts: ở cạnh người ồn noisy) · askBonus (Rent.askChance) · payday (ngày 10 Khu Công Nghiệp người nợ trả đủ, mọi dãy) · swing (Reputation.recalc: Phố Trung Tâm sao lệch pivot ×1,5) · needs / needGrief (parts: thiếu máy lạnh / nước nóng / wifi) · fixMul (Upkeep.breakCost / repairPrice) · seasonText; sự kiện area:season / area:payday (toast ở map.js). Bước 4B: 15 tình huống khu (data/situations.js id dh- / kcn- / tt-, trường `area` = id dãy, `cal` tháng lịch, `must` { months, day, unless } hẹn chắc mỗi năm qua Areas.must, `dayFrom`; số liệu DTC.data.areaSits) · sitEffect { area: … } · dấu vết từng dãy state.areas[id] (Areas.mark) · dueMul (Rent.due: t.areaDue giữ phòng nửa giá / giảm vì mất việc) · wearMul (Upkeep: t.crowd ở ghép ×2) · parts thêm ở ghép / gõ cổng / gửi xe · veQue (đầu tháng 2 ai không lên lại thì dọn, mất cọc, area:news) · monthEnd bù gửi xe; Situations eligible hỏi area / cal / needEmpty số, Away.remoteOk / bound nhận tình huống khu, Away.monthFor bỏ người trả trước, deal khất
  locals.js           Chương 4 Bước 4C (mô-đun Locals, data/locals.js, state.locals): hàng xóm chính khu mới (cô Hoa dh, chú Lâm kcn, chị Trâm tt) — met (có dãy đó) / close / addClose (từ slowAbove một nửa) / perk (từ perkAt) / actions · actionState · doAction (OPS tip: mách nét riêng hoặc người chán · refer: thêm người xem) / sitEffect { local: { người: n } } / closeOf (Situations ifClose hỏi trước Hood) / priceMul (Viewing.maxPrice) / awayMul (Away.dayFor); month:start tụt thân + mách tin (local:tip) + hẹn ngày dẫn khách; day:start dẫn khách ở dãy đang đứng (local:refer). Bảng ghé js/ui/locals-panel.js (#locals, mở từ BranchScene.tap).
  milestone.js        Chương 4 Bước 6 (mô-đun Milestone, data/milestone.js, state.milestone): 6A anh Quân hỏi mua hẻm 47 — c4-moi-gioi (data/events.js list) / c4-moi-gioi-2 (month:start khi đã 'cho') / chuỗi can c4-ban-hut-coba → c4-ban-hut-nguoi (longest); ask(n) chốt giá (BigEvents.brokerPrice trên hẻm 47), offer / offerText (Profile.balance dòng Dãy trọ), sitEffect { mg: giu | ban | cho | im | coba | thoi }, text {mg:gia | gia2 | tang | lanTruoc | nanni | dacBiet}, talkKind ('khongBan' | 'huTuong', people.js ngoiCua), state.milestone.coba (điểm Cô Ba cho 6B); 6B cột mốc — check (trum / tam), judge (chapter:end Chương 4 → state.milestone.mark), outro (coba.js), nhacCheck (day:start, milestone:nhac), title (manage.js), paper (profile.js); 6C summary (bảng Tổng kết 4 năm), trackBest (sao cao nhất hẻm 47)
                      Props.go(id) đổi ngay, travel(id) mất giờ theo xe (chạy giờ game rồi đổi), of(id) phần riêng của một dãy, atHome (đứng hẻm 47), tag() tiền tố mã người xem;
                      chạy ngầm Bước 1: cuối tháng thu 60% tiền phòng dãy vắng chủ (prop:rent). Báo prop:change / prop:travel / prop:add
  contracts.js        hợp đồng 6/12 tháng: giá thấp hơn, ráng ở, bỏ ngang mất cọc, đuổi thì đền
  tenants.js          người thuê
  lines.js            chọn câu thoại (trộn thoại gốc + hot trend)
  viewing.js          người xem phòng: sinh theo mùa, đợi, mặc cả, cho thuê, tiền cọc
  utility.js          điện nước theo đồng hồ: số điện theo kiểu người + đồ trong phòng, thu giá nhà nước / giá cao
  rent.js             cuối tháng: gõ cửa thu tiền, khất / né mặt / trừ cọc, trả ngân hàng, thua khi âm 2 tháng
  neighbors.js        hàng xóm: điểm hợp nhau, quan hệ riêng từng cặp, đổi phòng, bác Sáu kể chuyện
  construction.js     xây thêm (tầng 2, tầng 3): vay / tự bỏ tiền, xin giấy, thi công, phòng mới; unlocked(key) / permitLevel / canPermit (tầng 3 cần uy tín 50); parts: thi công, tầng ngay dưới công trường, tính chất tầng 3 (data/house.js top3); viewerMul (hưu trí xem tầng 3 ×0,8); chỉ hẻm 47 xây (here), sang tháng lúc đứng dãy khác vẫn tính tiến độ hẻm 47
  upkeep.js           độ bền hao, hư vặt, người biết sửa tự sửa, sửa chữa, nâng cấp theo bậc (phòng + chung), wifi/máy giặt hằng tháng; sharedLines() (dòng có requires như Sân thượng chỉ hiện khi đã xây), Sân thượng: roofJoy / roofLove / rau lên kệ tiệm
  happiness.js        hài lòng hằng tháng, nét riêng lộ ra, báo dọn đi, dọn đi, tự chấm sao
  reviews.js          nhóm review: bài đăng, bình luận (mỗi bài là một đánh giá gấp 3)
  story.js            cốt truyện + mùa: anh Tuấn, người bí ẩn, chia tay, tạm trú, Tết, sinh viên dọn đi, mùa nóng
  situations.js       tình huống: bốc 2–4 cái mỗi tháng, áp dụng hệ quả, hạn 3 ngày; schedule() hẹn đúng người
  life.js             cuộc đời (V2): sang giai đoạn cuối tháng, ở chung, người cũ quay lại, album (t.life)
  specials.js         người đặc biệt (V2): ghé xem phòng theo chương, chuỗi chuyện riêng (t.special), việc riêng từng chuỗi (OPS). Chương 4 Bước 5A: chỉ ghé khi mình đứng đúng dãy (homeArrive hẻm 47 / dayArrive khu mới, areaAt, special:waiting → hàng xóm chính nhắn, Away.alerts / quick), chuỗi chuyện chạy ở mọi dãy (Props.run, tình huống dãy vắng chủ chờ mình tới), refs (đàn em Bảo mùa nhập học), stalls (quán cơm chị Lụa: mặt bằng month:end, parts +1), fans (blog anh Leo: typeMul)
  tasks.js            nhiệm vụ theo chương (V2): đếm việc qua sự kiện, chấm điều kiện cuối tháng, thưởng (state.tasks); Nhà mình: chỉ số sang / xom / pets, việc homeBuy / petPet / petNew / xeBuy, need home / homeSet / pet / petRoom
                      + việc giao thêm (state.tasks.side): luôn có 1 việc, xong là bốc việc mới; 30 ngày chưa làm được thì tự đổi
  hood.js             khu phố (V2): uy tín, thân, việc nhờ, ưu đãi; bấm vào nhà trong hẻm (state.hood); bấm tiệm tạp hoá của mình (house.shopLot) → shop:tap
  rival.js            Trọ Xanh (V2): mở giữa Chương 2, danh tiếng riêng, giành khách, người buồn nhảy trọ, chuỗi chuyện chú Hai (state.rival); Chương 3 (Bước 7): ch3Month mỗi đầu tháng (tiệm chú Hai dưới Trọ Xanh `kiot` / `clash`, tx-kiot, tx-ca-phe khi hoà, tx-review-war khi cạnh tranh, tx-sang-lai tháng 10 → flags.troXanh), kioskParts cho kiosk.js bizParts, text {tx:gia}, rival:news (state.rival.ch3). Chương 4 Bước 5B: ch4Month (tháng 4 omOpen → state.rival.om, X() số liệu theo chủ, owner / name / data(); typeMul cho viewing.js pickType; poach chỉ ba kiểu; omLive; đã sang lại thì rival:call), here(): chỉ tính khi đang ở hẻm 47 (monthStart chạy trong Props.run(home))
  events.js           sự kiện lớn (V2, mô-đun BigEvents): hẹn theo chương / ngẫu nhiên theo mùa, giá metro, ngập, mất điện (state.events); Chương 3: mùa metro thi công (metroWork, metroDone, metroMonth, metroStage cho cảnh, planSits hẹn 'mt-…', parts nét riêng than bụi, viewerCut / trickleMul / typeMul cho Viewing, shopMul / lunchTime cho Shop, poachMul cho Rival, worker công nhân thuê ngắn hạn, sitEffect { metro: purifier / haGia / locKhi / poach / worker / raise }; state.events.metro); metro chạy (metroRunning): typeMul văn phòng / nước ngoài ×1,5, shopMul ×1,2, kioskMul ×1,5, signMul ×1,5, underpaid (người trả thấp, mt-tang-gia), brokerPrice + text({metro:gia|tang|thap}) cho mt-moi-gioi; Chương 4: gateCut (ev-mo-duong nhận bồi thường), schedule luôn gắn tình huống cho hẻm 47 (Props.run home)
  spots.js            cho thuê chỗ trống: người hỏi thuê theo lịch, đồng ý / đòi thêm / từ chối (tình huống 'ct-…'), thu tiền cuối tháng (nhóm sổ 'chothue'), ảnh hưởng hài lòng, ăng-ten làm người xem phòng sợ (state.spots)
  home.js             Nhà mình (mô-đun Home): mua món (check / cost / refund bán ve chai 10% / buy, nhóm sổ 'nha'), điểm Sang, hạng (rank / nextRank / checkRank), Thân xóm (addXom, meet), tiền đồ dùng trừ cuối tháng (monthly), giá trị đồ (value, tab Tài sản); nối số: viewMul (Viewing), shopMul ngày vía Thần Tài (Shop.rate); cấp nhà: building / buildCheck / build (xong đầu tháng doneM, home:tier), sang tên (owned, promise; tự hẹn nha-sang-ten từ Chương 2), màu sơn (paintColor / paintCost / setPaint), loa → nha-on-ao, event:flood → nha-ngap nếu chưa nâng nền, Tết cúng ông bà (home:tet); biệt thự (Bước 7A): lô đất bên cạnh lotCheck / lotLoanAmount / buyLot / lotState / lotDaysLeft (state.home.lot, buildCheck nhà 4 cần lô đã sang tên), garage (khỏi gửi bãi ô tô), quiet (karaoke cách âm), funBonus + sitEffect 'fun' / 'pool', villaMonth (sân chơi → Thân xóm, hẹn nha-boi, state.home.poolY; Bước 7B: hồ vô cực st-boi → nha-tiec-thuong, state.home.skyM); siêu VIP: carSlots / basement / lift, skyCost, sitEffect 'sky:big' / 'sky:small' (party.sky); sitEffect { home: own / promise / sellNoise / flood / floodHalf / party:small / party:big / coba:xe / coba:taxi }; nhà phố: tierOpen, build(n, loan) vay chị Hằng (ownPart, loanAmount, canLoan), rebuilding, hẹn nha-tan-gia khi xong, nha-coba-ve tháng 4 + Tết (cobaVisit, cobaHere, cobaRoom), partyTonight, điện mặt trời giảm itemsMonthly, chữ {nha:…} (state.home)
  pets.js             thú cưng (mô-đun Pets): add / buy / rename, gearBuy (bán ve chai 10%), setFood, spay, thân mỗi ngày (dailyGain), vuốt (pet, mỗi ngày một lần), kỹ năng (skillOn, fx, mouser, talk; đầu tháng kỹ năng 'xom' +1 Thân xóm), chỗ theo loại (freeFor), tiền ăn (food, cuối tháng nhóm 'nha'), Sang (vào Home.sang); tự hẹn nha-meo-cam / nha-chuot / nha-thi-chim / nha-cho-con (Chương 2) / nha-rua (Thân xóm ≥ 60); sitEffect { pet: … }, chữ {pet:…} (state.home.pets, petDay, cat)
  garage.js           xe (mô-đun Garage): buyMoto (xe cũ bán lại 30%, xe số cũ hỏi nha-xe-cu, biển đẹp nha-bien-so), buyCargo (cần mở tiệm), accBuy (độ pô Thân xóm −2), discount(auto) cho Shop.buyOf, canRush cho Shop.rushOrder, raisePenalty (tenants.changeRent), haggleOf (viewing.offer), xăng cuối tháng (xe máy 'nha', xe chở hàng 'tiem'), Sang (vào Home.sang), người thuê trả tiền mượn dần; nghe event:flood (events.js) → nha-xe-ngap; sitEffect { xe: … }, chữ {xe:…} (state.home.xe); ô tô: nhiều xe state.home.xe.cars theo Home.carSlots (Bước 7C), buyCar (mua thêm / đổi xe rẻ nhất: carSwap) / sellCar(i) / owns / hasCar / parking / carMonthly (xăng mọi xe + gửi bãi), tính vào fancy, Sang, monthly
  helpers.js          người làm (mô-đun Helpers): hire / fire / hireCheck, hired / has (không nghỉ phép) / here (đúng giờ làm), lương theo ngày trả month:end (trừ tiền ứng), monthly; tác dụng partyMul / petBond / cobaScore / driverScore / guard / noCare / produceMul / sang cho Home, Pets, HomeStory, Garage; tài xế cần ô tô, bán hết ô tô thì tự nghỉ (nghe xe:change); tự hẹn nha-di-hai-tet / nha-di-hai-ung; sitEffect { helper: tetGift / tetPaid / tetUnpaid / advance / advanceGift } (state.home.helpers)
  home-story.js       chuyện nhà mình (mô-đun HomeStory): đầu tháng tự hẹn các tình huống Bước 6, viewMul (clip tiktok, nhân vào Home.viewMul), vetScold (Cô Ba về la vẹt), talkDay → 'story:talk', vipDay → 'story:vip', vipDone (Cô Ba ở chơi, danh hiệu titles), sellOffer / sellBest (Bán bớt đồ khi âm tiền); sitEffect { story: … }, chữ {chuyen:…} (state.home.story)
  achieve.js          thành tựu (mô-đun Achieve): RULE theo id (điều kiện ok / val ≥ need xét lại khi có chuyện; sự kiện on + match), grant (3 giây đầu khi vào ván thì lặng lẽ), has / count / total / fresh / seen / view(group) → 'ach:new' { x, quiet } (state.ach)
  hui.js              chơi hụi: cô Tư rủ ('hui-moi'), góp cuối tháng (nhóm sổ 'hui'), hốt (Nâng cấp → Kiếm thêm), tin đồn ('hui-tin-don'), bể ('hui-be'), hết dây tự hốt cuối (state.hui)
  shop.js             tiệm tạp hoá: mở tiệm, nhập hàng (sáng mai giao), sell / lost, sổ hôm nay / tháng (nhóm sổ 'tiem', gộp theo ngày); mức giá, lô hàng có hạn (lots, hư đầu ngày), biếu người thuê, ghi sổ (tab, trả khi gõ cửa cuối tháng, mất khi dọn đi), steal; Shop.parts → hài lòng; cấp tiệm (upgrade, capOf, items đang bán), người trông (hire / fire / setStaff, lương trả cuối tháng, autoOrder buổi tối); mùa (seasonOn / seasonPre / seasonLate, orderable = món nhập được kể cả đặt trước, seasonCust, clearOff xả hàng hết mùa đầu tháng, seasonNews) (state.shop)
  kiosk.js            ki-ốt mặt bằng (V2): cải tạo P1 (P1 rời state.rooms, cất trong state.kiosk.saved), người hỏi thuê, mặc cả, thu tiền mặt bằng cuối tháng, ảnh hưởng hài lòng, hết hợp đồng, đổi lại thành phòng; bước B: đầu tháng chấm tiệm đắt / ế, hẹn tình huống 'ks-…', trùng nghề hàng xóm, khách quen hỏi phòng (state.kiosk)
  apartments.js       căn hộ mini (Chương 3 Bước 4, mô-đun Apts): gộp hai phòng trống kề nhau (phòng phải rời state.rooms, cất trong apt.saved), House.layout trả khung gộp (apt: true, half), tách lại, đầu tháng xong thi công / đếm tháng trống (ch-tach) / người xin qua (ch-chuyen) / visa (ch-giay-to), parts + neighborMul cho hài lòng, sitEffect { apt } (state.apts)
  staff.js            người làm dãy trọ (Chương 3 Bước 5, mô-đun Staff): thuê / cho nghỉ, lương theo ngày (nhóm sổ nguoiLam), tính cách; anh Phát tự cho thuê (phatTick) + chọn giùm khi treo máy (bestChoice, situation-ui.js), chú Bốn sửa hư vặt (bonTick, breakMul / repairMul), chị Út (wearMul, repBonus, parts), anh Khánh (guards, nightGate, nightWatch); tự hẹn nl-tang-luong / nl-ngu-gat / nl-thuong-tet (state.staff)
  furnish.js          bộ nội thất (Chương 3 Bước 6, mô-đun Furnish): r.set / r.setPaid trong state.rooms, buy (bán bộ cũ 10%, sổ 'nangcap') / remove, likes / viewerMul (Viewing.maxPrice), parts (hài lòng), value (Tài sản), viewerLine (thẻ người xem)
  ads.js              tìm khách (Chương 3 Bước 6, mô-đun Ads): bảng Còn phòng (buySign, signUp, trickleMul), đăng nhóm (post: Viewing.addAd mỗi phòng trống, Reviews.ad, chê 2 sao khi dưới 3★; mỗi 7 ngày), giảm giá tháng đầu (togglePromo, batchMul / priceMul, viewer:accepted → t.promo, Rent.due × dueMul, tháng hai 10% t.promoGrief −3); sổ 'quangCao' (state.ads)
  profile.js          hồ sơ chủ trọ: tên chủ trọ, tên dãy trọ (bảng hiệu ở cổng), tài sản ước tính (state.profile); balance có nhà mình (Home.houseValue, Home.value, Garage.value, Garage.lent; nợ Helpers.owed); Chương 4 cộng mọi dãy bằng Props.run (dòng 'nha' hẻm 47, 'nha-<id>' dãy khác)
  quests.js           nhiệm vụ Cô Ba theo giai đoạn, thưởng 500k
  endings.js          3 kết thúc, chế độ chơi tiếp
  weather.js          mưa theo mùa
  people.js           người đi lại, ngủ, ra vào cổng, nói bong bóng (không lưu); Chương 3: lên sân thượng tầng 3 bằng thang data/house.js roofLadder (a.roof, ACTS.sanThuong, ROOF_SEATS)

js/gfx/               HÌNH
  palette.js          5 tông cho mỗi màu (lóe, sáng ấm, giữa, tối lạnh, viền)
  sprites.js          nhân vật 16×26 ghép lớp, 4 hướng, tâm trạng, chân dung 48×48
  looks.js            sinh ngoại hình ngẫu nhiên theo nghề
  upgrade-art.js      hình minh hoạ nâng cấp: icon 16×16 từng cấp + vẽ từng cấp lên cảnh
  render.js           khung nhìn: phóng theo nấc số nguyên, kéo 2 chiều trong giới hạn, lớp vẽ; ba nơi: Render.where 'day' (dãy trọ) | 'home' (nhà mình nhìn ngang) | 'trong' (trong nhà nhìn từ trên), layer(name, z, draw, place) (place 'hem': chỉ vẽ khi đứng dãy hẻm 47, Chương 4; 'xa': chỉ vẽ khi đứng dãy khác; mô-đun có `hem: true` chỉ nhận bấm ở hẻm 47), Render.go(place) nhớ khung nhìn từng nơi, báo place:change. Mô-đun có place: 'home' thì chỉ nhận bấm khi đang ở nhà (main.js); bấm trống ở nhà báo home:tap
  scene.js            trời, phố, dây điện, hẻm, 4 phòng có nội thất, mái tôn, cổng, sân phơi; DTC.Scene.gateBox() khung cổng đang vẽ (Chương 4 mở rộng đường: cổng hẻm 47 hẹp lại theo BigEvents.gateCut, cột mốc lộ giới) — vẽ gì theo cổng thì dùng hàm này
  icons.js            icon pixel cho HTML
  spots-scene.js      biển quảng cáo, cột ăng-ten trên mái, xe bánh mì ngoài hẻm (giờ bán / trùm bạt), đèn ban đêm; bấm: mở bảng Nâng cấp
  metro-scene.js      (mô-đun Metro) Chương 3: cầu cạn metro sau dãy nhà theo BigEvents.metroStage (trụ → dầm → cầu xong → tàu chạy thử / chạy thật theo lịch metro.trains, đèn tối, tiếng 'tau', người ở ban công ngước nhìn; skyTop cho render.js kéo khung nhìn lên thấy tàu), cần cẩu, rào tôn đầu hẻm, bụi, đèn công trường, công nhân mũ vàng đi ngang hẻm (workerLook dùng chung cho khách tiệm), tiếng khoan; chỉ để nhìn
  furnish-art.js      (FurnishArt + mô-đun FurnishScene) Chương 3: hình 5 bộ nội thất (draw: scene.js room() / apt() gọi, thay đồ theo kiểu người; bed: màu khung giường, ga), preview cho bảng phòng; lớp 'bang-con-phong' 10.5 bảng CÒN PHÒNG treo cổng (metro chạy thêm GẦN GA 5'), lớp 'den-gaming' 45.9 đèn LED tím xanh ban đêm
  shop-art.js         hình pixel hàng tạp hoá: hình to trong bảng nhập hàng, hình nhỏ bày trên kệ (lưới ký tự theo id món, 19 món kể cả hàng mùa)
  home-art.js         hình pixel đồ trong nhà mình theo cấp (HomeArt.draw / preview), vẽ bằng hình chữ nhật, mỗi món một ô w × h; món có thể có glow (đèn), fill (sàn trải cả phòng), strip (cửa)
  home-pho.js         nhà phố ở cảnh ngoài xóm (DTC.HomePho): mặt tiền 2 tầng (facade: cửa theo mt-cua, cửa sổ sáng theo phòng có người, ban công st-*, mái: bồn nước, pin tm-dien), công trường khi đập xây lại (site, lên dần theo tháng), tiệc tân gia ngoài hẻm (party); ô bấm BOX (boxIds: st-mai / st-nuong chỉ khi nhà 3 tầng); ảnh xem trước lv-ghe / tm-dien. Nhà 3 tầng (up() 'done' | 'build', cao thêm UP): lầu 2 sân thượng trái + phòng giặt / phòng thờ phải (upper, terrace), đang xây lầu 2 (build3), wins() khung cửa sổ cho đèn, topY() mép trên khung nhìn (render.js)
  home-villa.js       biệt thự ở cảnh ngoài xóm (DTC.HomeVilla, Bước 7A): LOT lô đất bên cạnh (lot(): tôn rào, bảng bán đất / đang sang tên / đất nhà mình), YARD / GATE / PORT / FENCE; garden() vườn, lối xe, mái che ô tô, cây, hồ bơi, sân chơi, tiểu cảnh; fence() rào trắng song sắt + cổng lớn; decorate() phủ lên mặt tiền 3 tầng của home-pho (đế đá, vách kính, sảnh cột, ban công kính, cửa sổ phòng giải trí, mái Thái + pin); site() công trường hai lô + cần cẩu; vip() siêu VIP (hồ bơi vô cực trên mái, giếng thang máy kính SHAFT, lối xuống hầm, LED, tiệc sân thượng), vipSite() đang nâng cấp; wins()
  home-scene.js       cảnh Nhà mình (place 'home'): nhà cấp 2 trở lên gọi home-pho.js (chủ trọ trong nhà thì ẩn, tối ra ban công, Cô Ba ngồi sân; bấm tầng → home:enter); trời, nhà xa, nhà Cô Ba cắt mặt trước 4 khu (HomeScene.ROOMS: phòng khách, phòng ngủ, bếp, phòng tắm; sân YARD0 tới 0), món đặt theo POS / BOX, nhà cấp 0 mốc dột / cấp 1 gác lửng + cầu thang (chủ trọ leo lên ngồi máy tính), sơn theo màu, giàn giáo khi đang sửa, cổng + bảng số, mái ngói rêu, cổng; nhà bà Chín (xôi sáng, ngồi ghế chiều), nhà anh Lộc; chủ trọ theo giờ (ngủ, nấu, đi làm 8–17:30, xem TV, ngồi máy tính); mưa, dột, đêm, đèn theo cấp đèn; viền món đang chọn, "+N Sang" bay lên; bấm món → home:slotTap, bà Chín → home:neighbor, đồ cố định → home:soon
  pet-art.js          hình thú cưng trên lưới điểm ảnh (viền tự thêm, ô có tag h/b/t/l để tô kiểu lông: sọc, trơn, tam thể, Xiêm, không lông, husky, becgie, corgi, poodle xoăn, vện): mèo 6 dáng đầu nhìn thẳng, chó 6 dáng đầu nghiêng có mõm (tai dựng / cụp, 5 kiểu đuôi, 3 cỡ), đồ đeo / áo; chim theo loài (vẹt to); lồng 3 cấp + cầu + áo lồng; ổ mèo, đồ chơi mèo, chuồng chó, đồ chơi chó; pet() chọn mèo / chó; portrait
  xe-art.js           hình xe nhìn ngang (XeArt): 6 loại xe máy + khoá, mũ treo tay lái, decal / độ (đèn gầm), biển số; ba gác máy, xe tải nhỏ; ô tô 1–4 (cũ 4 chỗ, sedan mới, SUV, xe Đức); icon cho bảng Xe
  pet-scene.js        thú cưng trong cảnh nhà mình (place 'home'): ổ + đồ chơi ở góc phòng khách / dưới bàn, mèo chọn chỗ theo giờ (cửa sổ, nóc tủ lạnh, salon, yên xe, nhà cây, ngủ ổ / chân giường chủ trọ), nhảy lên xuống; chó: chuồng + đồ chơi ngoài sân, theo chủ khi chủ ở nhà, canh cổng khi chủ vắng, tối ngủ chuồng; lồng chim 1 trước sân, lồng 2 treo trần phòng khách, chuồng thỏ / thau rùa trước phòng ngủ (rùa đi chậm), nốt nhạc sáng; bóng chữ sáo / vẹt nói (pet:say); tim khi vuốt; bấm → pet:tap
  inside-art.js       hình đồ trong nhà nhìn từ trên xuống, xéo 3/4: khối hộp có mặt trên + mặt trước, 5 tông viền theo màu; sàn 5 loại, thảm, TV (chiếu bóng đá khi mở), tủ, sofa 2 hướng (base + over để người ngồi xen giữa), bàn trà, cây, loa, bể cá (cá bơi), ghế massage, bàn thờ, Thần Tài, đồng hồ (kim chạy theo giờ game), đèn; InsideArt.draw / base / over / seat / height; hàm vẽ chung: box (bo góc, mép bắt sáng, opt grain vân gỗ / soft vải), shadow, grain, fabric, cushion (mặt nệm), knob (tay nắm), glare (lóe kính), books, pot
  inside-art-rooms.js hình đồ phòng ngủ, góc làm việc, bếp, phòng tắm nhìn từ trên (thêm vào InsideArt.ART): giường (nằm có mền phủ), tủ áo, quạt / máy lạnh (gió khi chạy), đèn ngủ, tranh, bàn làm việc + ghế, máy tính (sáng khi ngồi), tủ bếp + tủ treo + bồn rửa (top: mặt bàn cho món 'on'), bếp (lửa khi nấu), đồ bếp, tủ lạnh, máy nước, bàn ăn, lavabo + gương, chỗ tắm (vòi sen chảy), bồn cầu, máy giặt; sàn phòng tắm (wcFloor), gạch tường bếp / phòng tắm (wallFace); roomFloor(g, phòng, cấp, …) vẽ sàn từng phòng theo món pk-san / ng-san / bep-san / wc-san (phòng ghi ở data/inside.js rooms[].floor; home-art.js sanArt dùng lại cho hình xem trước + dải sàn nhìn ngang). Sửa nhà xong: sàn còn cấp 0 lên gạch men miễn phí (data/home.js repair.tiles, Home.tile)
  inside-art-more.js  hình các món thêm (chỉ có trong nhà, cảnh nhìn ngang không vẽ): kệ giày, quạt, tranh, võng / ghế treo trứng, tủ đầu giường, kệ sách, gương, kệ treo bếp, lò / máy pha, thùng rác, kệ phòng tắm, thảm chùi chân; cyl() ống tròn. Món không có hình nhìn ngang thì HomeArt.preview vẽ ảnh xem trước bằng hình nhìn từ trên (insidePreview)
  inside-art-garden.js  hình sân trước (Bước 4): nền sân yardGround, trời + tường rào yardBack, cỏ dại weeds; vườn rau, cây lớn (trái theo tháng), bồn hoa, mai (lá / nụ / hoa theo tháng và state.home.yard.lat), hồ cá (cá bơi), chỗ ngồi (seat), chuồng gà, đèn sân
  inside-art-pho.js   hình nhà phố trong nhà (Bước 5A): ban công balconyBack, cầu thang stairs / stairsWall, món lầu 1 (phòng làm việc, phòng Cô Ba, phòng thờ, ban công)
  inside-art-villa.js hình biệt thự (Bước 7A): hồ bơi v-boi, tiểu cảnh v-tieu, sân chơi v-choi, máy game gt-game, máy chiếu gt-chieu (treo tường), quầy bar gt-bar, phòng karaoke gt-karaoke, bàn bida gt-bida, máy chạy bộ gym-chay, tạ gym-ta, phòng xông hơi gym-xong
  inside-art-vip.js   hình siêu VIP (Bước 7B): tường / sàn hầm (wallFace 'ham', roomFloor 'ham'), ô đậu + ô tô nhìn từ trên (bays, carTop), dốc lên ngõ (hamRamp), giếng thang (liftWall, liftFloor), cabin tm-lift, hồ bơi vô cực st-boi, hầm rượu ham-ruou, rửa xe ham-rua
  inside-art-pho3.js  hình nhà 3 tầng (Bước 5B): cầu thang 'both' (bọc IA.stairs / stairsWall), sân thượng roofBack, mái che st-mai, góc nướng st-nuong, bàn trang điểm td-guong, kệ phụ kiện td-dao, kệ giặt giat-ke, bàn ủi giat-ui
  inside-scene.js     cảnh trong nhà (place 'trong'): nhà nhiều tầng thì vẽ một tầng (floor / floors / setFloor, bấm cầu thang đổi tầng, chủ trọ đi cầu thang, Cô Ba ngủ phòng Cô Ba); 4 phòng trên một lưới ô chung, đi qua vách chỉ ở hàng có cửa (passable), tường sau + cửa sổ theo giờ, cửa trái ra sân; chỗ đặt món (resolve: state.home.layout, đụng thì dời chỗ trống gần nhất), tìm đường trên lưới ô, món 'on' đi theo món chủ (onBox); chủ trọ làm việc theo giờ (ACT, plan: rửa mặt, tắm, nấu, ăn, máy tính, xem TV…; khuya ngủ trên giường, tắt đèn), đồ đang dùng thì chạy; mèo đi khắp nhà / nằm thảm / lên sofa / ngủ trên giường; Bố trí (InsideScene.arrange): kéo món theo ô, xanh đỏ, bấm sofa / ghế massage để xoay; bấm món → home:slotTap, bấm sàn → thẻ Sàn
  shop-scene.js       tiệm tạp hoá: mặt tiền (kệ vơi đầy theo hàng, chủ trọ đứng quầy), khách xếp hàng chờ tính tiền (bong bóng trắng có đồng xu "đ" + thanh chờ; tính xong "+13.000đ" vàng bay lên, đồng xu văng; sổ = xin ghi sổ, bong bóng chat = mặc cả → hộp hỏi ý), người thuê ghé mua rồi về phòng, trộm vặt khi đông, xe giao hàng; bấm khách = tính tiền; kệ / tủ mát / máy tính tiền / bảng hiệu đèn theo cấp, bé Ngân đứng quầy tự tính tiền; hàng mùa treo dây dưới mái hiên, lồng đèn Trung thu trên bảng hiệu (tối sáng), câu đối Tết, thùng đá mùa nóng
  kiosk-scene.js      ki-ốt ở ô P1: đang thi công, cửa cuốn dán giấy cho thuê, 6 kiểu tiệm (chủ tiệm, quầy, đồ theo loại), người hỏi thuê có "!", khách ghé mua; bấm: mở bảng Ki-ốt
  hood-scene.js       khu phố (chỉ để nhìn): mặt tiền tạp hoá / cà phê / nhà tổ trưởng, hàng xóm đứng trước nhà, bà bán xôi, xe rác, con nít, người đi ngang
  branch-scene.js     (mô-đun BranchScene) Chương 4 Bước 2B: cảnh ba khu dãy thứ hai (data/props.js scene + house.lots): back() nền xa thay phố nhà ống (scene.js city() gọi: dh giảng đường + hàng dầu, kcn xưởng răng cưa + ống khói nhả khói, tt toà kính), front() mặt tiền nhà hai bên theo L.kind (scene.js lots() gọi khi đứng dãy khác), sign chữ bảng cổng; đồ trước nhà (xe đạp, xe ôm, cây, đèn đường, xe cà phê), hàng xóm chính (scene.neighbor, bấm thì nói), người đi đường theo khu (xe đạp, nhóm công nhân + xe đưa đón giờ ca); preview(id) hình nhỏ cho thẻ dãy bán lại (chủ cũ đứng cổng, bảng SANG LẠI). Kiểu nhà trọ từng khu STYLES (dh gạch đỏ + ngói + cửa chớp xanh + lan can gỗ, kcn xi măng + diềm tôn xanh + sắt xanh + cổng lùa, tt trắng + lam gỗ + kính + sàn gỗ + LED): scene.js hỏi part(name, …) (corridor, roomFloor, window, pillar, fascia, rail, parapet, gatePillar, gateDoor, yard; true = khu đó vẽ thay) và look(name) (màu stairs, post, gate). Xe đạp mini có giỏ (bike, rider: nửa trên nhân vật + chân đạp), xe đưa đón (bus). Lớp place 'xa'. Bước 2C: STYLES.tx (Trọ Xanh sơn xanh, cửa nhôm kính, lan can inox, cổng sắt xếp, hoa giấy), mặt tiền nhaHem / nuocMia / cuoiHem, biển HẺM 47 bấm về dãy chính, chú Hai đứng cổng tới lúc tiễn; Trọ Xanh không có nền riêng (back() trả false → nền thành phố như hẻm 47). render.js thêm place 'ngo' (hẻm 47 + Trọ Xanh: cầu metro, đèn tàu)

js/audio/sound.js     âm thanh 8-bit (chép từ Tiệm Trà Sữa)
js/ui/                GIAO DIỆN HTML
  ui.js               toast, hộp thoại dùng chung
  hud.js              thanh trên, thanh dưới
  upgrade-row.js      một dòng nâng cấp trong bảng (hình, chấm cấp, nút lên cấp)
  room-panel.js       bảng phòng: độ bền, sự cố, sửa chữa, căn hộ mini, bộ nội thất (Chương 3, bấm hai lần), nâng cấp từng phòng
  shared-panel.js     bảng Nâng cấp (nút Nâng cấp): Kiếm thêm (cho thuê chỗ, ki-ốt) · xây dựng · điện nước · từng phòng · nâng cấp chung
  month-end.js        bảng đi thu tiền + tổng kết tháng, màn thua
  viewing-card.js     thẻ hồ sơ người xem phòng
  book.js             album người thuê: đang ở / đã đi / quan hệ, dòng thời gian từng người; Book.open(prop, tab), có từ hai dãy thì chọn dãy (vẽ trong Props.run)
  tenant-card.js      thẻ người thuê (bấm vào người)
  coba.js             Cô Ba gọi video: mở đầu, đầu giai đoạn, tin lớn, kết thúc
  situation-ui.js     hộp tình huống (thanh thời gian tự chọn, ô "không hỏi lại"), chip việc đang chờ
  task-card.js        khung nhiệm vụ góc trái dưới: nhiệm vụ Cô Ba theo mùa + việc giao thêm (nút Đổi việc) (Chương 1) /
                      nhóm nhiệm vụ + việc trong tháng + mục tiêu chương (xong hết nhóm thì hiện việc giao thêm)
  kiosk-panel.js      bảng Ki-ốt mặt bằng (bấm ki-ốt, hoặc Nâng cấp → Ki-ốt): cải tạo, người hỏi thuê (giá, 6/12 tháng, cho thuê / từ chối), tiệm đang thuê; cô Tư giới thiệu lần đầu
  home-panel.js       Nhà mình: nút Nhà mình / Về dãy trọ (chấm = người chờ xem phòng + khách chờ tính tiền) / Mua sắm, chuyển cảnh tối dần (#place-fade, #stage.at-home), bà Chín chào lần đầu, thẻ món #home-item, bảng Mua sắm #home-shop (tab khu, lọc mua được / lên hạng nhanh), Cô Ba gọi khi lên hạng, dòng Nhà (cấp nhà, nút Sửa nhà, đang thi công), bảng màu trong thẻ Sơn nhà, bà Chín qua coi khi sửa xong, Tết cúng ông bà; cuối tháng / ván mới / tải ván tự về dãy trọ (HomePanel.go)
  home-build.js       Nhà mình: ngăn kéo Sắm đồ dưới màn hình (nút Mua sắm mở; #stage.building ẩn thanh dưới): tab theo khu (số món, xanh = mua được), hàng thẻ cuộn ngang, bấm thẻ / bấm món trong cảnh → các cấp của món + nút Mua; Di chuyển (= Bố trí), Nhà & hạng (mở #home-shop), Xong. Mở thì tự thu nhỏ cho cả nhà nằm trên ngăn kéo (DTC.Render.pad chừa đáy, nhớ nấc cũ); InsideScene.focus dời khung nhìn tới phòng có món
  pet-panel.js        Thú cưng: nút ở thanh dưới khi ở nhà, bảng #pets (đang nuôi, nuôi thêm theo tab Mèo / Chó / Chim, rẻ tới đắt), thẻ #pet-card (tên đổi được, thân, vuốt, kỹ năng, đồ dùng, thức ăn, triệt sản); bấm con vật trong cảnh = vuốt + mở thẻ
  xe-panel.js         Xe (XePanel): nút Xe ở thanh dưới khi ở nhà / bấm xe trong sân, bảng #xe (xe đang chạy, đổi xe máy, xe chở hàng, ô tô theo chỗ đậu: Mua / Đổi / Bán từng xe, phụ kiện, cái giá xe xịn); toast người thuê thấy xe mới, tăng giá khi đi xe xịn, trả / khất tiền mượn
  helper-panel.js     Người làm (HelperPanel): nút #btn-helpers (hiện từ nhà phố), bảng #helpers (chân dung, lương, giờ làm, tác dụng, Thuê / Cho nghỉ bấm 2 lần); bấm người làm trong cảnh (helper:tap) → câu nói; helper:back → báo đi làm lại
  home-story-ui.js    chuyện nhà mình (HomeStoryUI): toast người thuê nhắc nhà mình; cắt cảnh Siêu VIP (#story-cut, #stage.cutscene, lớp vẽ 'story-cut' cảnh home, Game.hold 'vip'), hộp danh hiệu
  milestone-cut.js    Chương 4 Bước 6C (mô-đun MilestoneCut): cắt cảnh Cô Ba về hết Chương 4 trên cảnh hẻm 47 (lớp 'cotmoc-cut' place 'hem', #story-cut như Siêu VIP): xe khách, Cô Ba kéo va li tới cổng, tiệc / giấy tờ / người thuê cũ chụp hình / đi một vòng theo data/milestone.js cut; xong → bảng Tổng kết 4 năm (Milestone.summary) → CoBa.milestoneCall → 'milestone:done' (support.js hỏi ủng hộ sau đó); tắt trang giữa chừng thì game:loaded chiếu lại (state.milestone.shown)
  shop-panel.js       bảng Tiệm tạp hoá (bấm tiệm, hoặc Nâng cấp → Kiếm thêm): mở tiệm, sổ hôm nay / tháng, mùa đang có / tháng sau, cấp tiệm, người trông tiệm, giá bán, nhập hàng (hàng mùa ghi bán tới khi nào, đặt trước, ế); nút "N khách chờ" + Tính hết ở góc trái dưới
  branch-card.js      Thẻ dãy bán lại (Chương 4): chủ cũ, phòng, người ở sẵn, giá, nút Sang lại / vay chị Hằng; báo sang tên xong
  map.js              Bản đồ (Chương 4): nút Bản đồ khi Branch.mapOn (Chương 4 trở đi hoặc có từ hai dãy; nút Nhà mình ẩn); chỗ bán lại (mái xám, cờ vàng, Đi xem), dấu ! khi chủ cũ chờ bàn giao; bản đồ pixel nhìn từ trên xuống (phố, sông, đường lớn, metro có tàu chạy, nhà nhỏ từng nơi theo data/props.js `map` / `homeMap`, tên là nút HTML đè lên), bấm nơi → ô thông tin + Đi tới (Props.travel) / Về dãy / Về nhà, xe máy chạy theo đường rồi mới tới (hẻm 47 ↔ Trọ Xanh: đi thẳng); map.side 'right' ghi tên bên phải nhà; prop:change thì đóng bảng, dựng lại người, tính lại khung nhìn
  hood-panel.js       bảng Khu phố (nút Khu phố, ô uy tín trên thanh trên, bấm nhà trong hẻm): uy tín, hàng xóm, ghé từng nhà
  manage.js           bảng Quản lý dãy trọ (bấm avatar góc trái thanh trên): thẻ chủ trọ, đổi tên, bảng hiệu, ô chỉ số (ô Nhà mình), Thu chi (nhóm nhỏ Nhà mình NHA_SUB), Tài sản (mục Nhà mình bấm mở bảng); Chương 4: chọn Cả các dãy / từng dãy (view, tiles mode, dayCards, mục Theo dãy ở Thu chi, dayAssets), Manage.open(tab, prop)
  reviews-ui.js       màn hình nhóm review; Chương 3: phần Tìm khách trên đầu (open(true) khi bấm Xem phòng mà chưa ai tới), bài tìm khách của chủ trọ (p.ad) không sao
  view-ctrl.js        nút phóng to / thu nhỏ / về dãy trọ
  settings.js         cài đặt: nhạc, hiệu ứng, toàn màn hình, về màn hình đầu, chơi lại
  achieve-ui.js       khung Thành tựu mới (góc phải trên) + tab Thành tựu trong Quản lý (AchieveUI.render), huy hiệu pixel
  tips.js             chỉ dẫn đúng lúc: lần đầu gặp chuyện gì thì Cô Ba nhắn một lần (WHEN: theo sự kiện hoặc xét điều kiện), tắt được (state.tips)
  support.js          Ủng hộ chủ trọ: bảng VietQR + số tài khoản (nút chép), mở từ màn hình đầu và Cài đặt (CONFIG.support)
  handbook.js         Sổ tay chủ trọ (nút ? thanh trên): mục bên trái, nội dung bên phải; mục chưa mở thì khoá; đang ở Nhà mình thì mở vào mục Nhà mình
  tutorial.js         hướng dẫn tháng đầu (sau intro + cuộc gọi Cô Ba, ván mới; xem lại trong Cài đặt): 11 bước, che màn hình chừa ô sáng + mũi tên + lời Cô Ba, bấm đúng chỗ mới sang bước (state.tut)
  intro.js            đoạn mở đầu khi bắt đầu ván mới (xem lại trong Cài đặt): 5 cảnh vẽ pixel trên canvas riêng 256×144 (văn phòng, dọn đồ, chất đồ lên xe, chạy qua Sài Gòn có Landmark 81, vào hẻm 47), chữ thoại HTML, chạm để tua, Bỏ qua
  cloud.js            đăng nhập Google + lưu ván lên mạng (Firebase Auth + Firestore saves/{uid}): nạp thư viện trong nền khi mở trên web, gửi ván lên tối đa mỗi 2 phút / cuối tháng / khi rời trang, so giờ lưu hai bên và hỏi chơi ván nào; cấu hình ở CONFIG.firebase
  title.js            màn hình đầu: bảng hiệu, "Sổ chủ trọ" (đồng ý điều khoản → Đăng nhập bằng Google, hoặc chơi không đăng nhập), Chơi tiếp / Ván mới
js/dev/debug.js       tham số thử nghiệm, bảng xem trạng thái
js/main.js            khởi động + vòng lặp (nạp cuối cùng)
docs/                 tài liệu
tools/nhan-vat.html   xem thử mọi nhân vật: 4 hướng × 3 khung, 5 tâm trạng, chân dung
tools/do-vat.html     xem thử hình minh hoạ mọi cấp nâng cấp
tools/do-trong-nha.html  xem thử đồ trong nhà nhìn từ trên, mọi món mọi cấp, cả sàn từng phòng (?phong=ng, ?z=4, ?on bật TV / bếp / vòi sen)
tools/icon.html       icon game 32×32 (xuất ra assets/icons/)
privacy.html          Điều khoản & Chính sách bảo mật (màn hình đầu trỏ tới)
firestore.rules       quy tắc bảo mật Firestore (dán vào Firebase Console): mỗi người chỉ đọc / ghi ván của mình
tools/bot/            bot cân tiền (Bước 8D Nhà mình): bot-core.js chơi trong trang, pol-home.js chi tiêu nhà mình, run.js (Node + playwright-core) in tiền mỗi quý, tháng lên hạng / cấp nhà
tools/version.py      đổi số phiên bản (màn hình đầu), ?v= trong index.html, gộp mọi file JS thành js/game.js (web chỉ nạp file gộp) trước khi đưa lên web (docs/DEPLOY.md); `goi` chỉ gộp lại, `where N` dòng N của game.js là file nào
```

## 5 luật nhà

1. **Nội dung ở `data/`, logic ở `js/`.** Thêm kiểu người thuê, nâng cấp, tình huống, thoại: chỉ sửa `data/`. Con số cân chỉnh: chỉ sửa `js/core/config.js`.
2. **Cần lưu thì để trong `DTC.state`.** Chỉ số, chuỗi, mảng, object thường. Đồ tạm để vẽ (nhân vật đang đi tới đâu) thì để trong mô-đun, không lưu.
3. **Mỗi mô-đun một phần của state**, tự tạo trong `newGame(state)`. Không ghi vào phần của mô-đun khác; muốn đổi thì gọi hàm của mô-đun đó (ví dụ tiền luôn qua `DTC.Economy.add()`).
4. **Báo tin qua sự kiện**, không gọi chéo lung tung. Ví dụ hết tháng: Clock chỉ `emit('month:end')`, ai cần thì `on('month:end')`.
5. **Dừng game bằng lý do:** `DTC.Game.hold('ten-ly-do')` / `release('ten-ly-do')`. Game chạy khi không còn lý do nào.

Thêm: đồ chỉ để nhìn (người đi lại, mây trôi) dùng `Math.random`; logic ván chơi dùng `DTC.util.random` (có seed), để `?seed=` chơi lại y hệt.

## Thêm một tính năng mới (ví dụ: wifi)

1. Dữ liệu: thêm vào `data/upgrades.js` (đã có `wifi`).
2. Logic: tạo `js/systems/wifi.js`:
   ```js
   DTC.module('Wifi', {
     newGame(s) { s.wifi = { on: false }; },
     init() { DTC.on('month:end', () => { if (DTC.state.wifi.on) DTC.Economy.add(-300000, 'Tiền wifi'); }); },
   });
   ```
3. Thêm `'js/systems/wifi.js',` vào danh sách `FILES` trong đoạn nạp script cuối `index.html` (đúng nhóm). Máy làm game nạp từng file trong danh sách; trên web nạp file gộp `js/game.js` do tools/version.py tạo lúc phát hành.
4. Nếu người chơi đã có bản lưu cũ: tăng `DTC.Save.VERSION` và thêm hàm vào `DTC.Save.migrations` để bản cũ có `s.wifi`.
5. Vẽ thêm gì thì `DTC.Render.layer('wifi', 46, ctx => {...})`.

Không phải sửa `main.js`.

## Hàm móc của mô-đun

| Hàm | Khi nào chạy |
| --- | --- |
| `init()` | 1 lần lúc mở game, sau khi nạp mọi file |
| `newGame(state)` | ván mới, theo thứ tự file trong `FILES` (index.html) |
| `afterLoad(state)` | vừa tải bản lưu |
| `update(dt)` | mỗi bước 1/60 giây, chỉ khi game đang chạy. Đứng trong quán thì dt đã chia cho `Clock.slow` (giờ game chậm); mô-đun cảnh quán khai `realtime: true` thì nhận giây thật, đổi ra giờ game bằng `DTC.Clock.hps` |
| `frame()` | mỗi khung hình, kể cả lúc dừng (cập nhật HTML) |
| `tap(x, y)` | người chơi bấm vào cảnh; trả `true` nếu đã nhận. Mô-đun nạp sau được hỏi trước |

## Sự kiện

| Sự kiện | Dữ liệu | Ai phát |
| --- | --- | --- |
| `game:new` / `game:loaded` | state | state.js / save.js |
| `day:start` | `{ m, day }` | clock |
| `month:end` | `{ m, month }` | clock — đồng hồ đứng chờ `DTC.Clock.nextMonth()` |
| `month:start` | `{ m, month }` | clock |
| `game:end` | `{}` | clock (hết 12 tháng) |
| `money:change` | `{ amount, reason, money }` | economy |
| `debt:change` | `{ paid, debt }` | economy |
| `rep:change` | `{ rep, review }` | reputation |
| `viewer:arrive` | `{ viewer }` | viewing (người xem phòng tới) |
| `viewer:leave` | `{ viewer, reason, text, quiet }` | viewing (bỏ đi: tuChoi / boDi / hetPhong) |
| `viewer:accepted` | `{ viewer, tenant }` | viewing (đồng ý thuê) |
| `viewer:tap` | `{ id }` | people (bấm vào người xem phòng) |
| `monthEnd:open` | state.monthEnd | rent (mở / chuyển bảng cuối tháng) |
| `rent:knock` | `{ room, result }` | rent (gõ cửa xong một phòng) |
| `game:lose` | `{ reason }` | rent (âm tiền 2 tháng) / endings (hết 12 tháng còn nợ: 'het-han') |
| `game:ending` | `{ kind, rep, tenants }` | endings ('som' / 'dungHan') |
| `situation:show` | `{ inst, sit, who, auto, result }` | situations |
| `situation:result` / `situation:expired` | `{ inst, sit, who, text }` | situations |
| `quest:done` | `{ quest, reward }` | quests |
| `review:post` | `{ post }` | reviews |
| `story:tuanPaid` / `story:mystery` / `story:news` | … | story |
| `chapter:start` / `chapter:end` | `{ chapter }` / `{ chapter, ok, goals, reward, next }` | chapters |
| `contract:sign` | `{ tenant, months }` | contracts |
| `utility:rate` | `{ rate }` | utility |
| `life:change` / `life:merge` | `{ tenant, change, other }` / `{ tenant, other }` | life |
| `special:arrive` / `special:runaway` | `{ viewer }` / `{ tenants }` | specials (người đặc biệt ghé / anh Đạt bỏ trốn) |
| `profile:change` | `{}` | profile (đổi tên chủ trọ / dãy trọ) |
| `task:goal` / `task:group` / `task:month` | `{ group, goal, text }` / `{ group, reward, next }` / `{ reward }` | tasks (xong một mục / xong nhóm / đủ việc trong tháng) |
| `hood:change` / `hood:offer` / `hood:job` | `{ rep, delta, why }` / `{ from, job }` / `{ from, job, ok, text }` | hood (uy tín đổi / hàng xóm nhờ việc / xong hoặc hỏng việc nhờ) |
| `hood:fund` / `hood:warn` / `hood:refer` / `hood:tap` | `{}` / `{ from, text }` / `{ from }` / `{ id }` | hood (góp quỹ / cô Tư báo trước / anh Sơn giới thiệu khách / bấm vào nhà trong hẻm) |
| `rival:open` / `rival:teaser` / `rival:refer` / `rival:poach` / `rival:mode` | `{}` / `{ text }` / `{}` / `{ tenant }` / `{ mode }` | rival (Trọ Xanh mở / cô Tư kể trước / chú Hai giới thiệu khách / người thuê nhảy sang / đổi chế độ) |
| `kiosk:build` / `kiosk:ready` / `kiosk:arrive` / `kiosk:gone` | `{}` / `{}` / `{ app }` / `{ app, why }` | kiosk (bắt đầu cải tạo / làm xong / người hỏi thuê tới / đi) |
| `kiosk:rent` / `kiosk:pay` / `kiosk:leave` / `kiosk:revert` / `kiosk:tap` | `{ shop }` / `{ shop, amount, late }` / `{ shop, refund, quit }` / `{}` / `{ app }` | kiosk (ký thuê / trả tiền mặt bằng / dọn đi: hết hạn hoặc bỏ ngang / đổi lại thành phòng), kiosk-scene (bấm ki-ốt) |
| `kiosk:biz` / `kiosk:rival` / `kiosk:refer` / `kiosk:change` | `{ shop, biz }` / `{ shop, who }` / `{ shop }` / `{ shop, what }` | kiosk (đầu tháng: đắt / bình thường / ế · trùng nghề cô Tư / anh Sơn · khách quen hỏi phòng · tình huống đổi hợp đồng) |
| `spot:offer` / `spot:rent` / `spot:end` / `spot:pay` | `{ id }` / `{ id, cur }` / `{ id, cur, cancel }` / `{ id, amount }` | spots (có người hỏi thuê chỗ / ký / hết hạn hoặc chấm dứt / thu tiền) |
| `hui:join` / `hui:pay` / `hui:take` / `hui:bust` / `hui:end` | `{ line }` / `{ line }` / `{ line, amount, auto }` / `{ line, lost }` / `{ line }` | hui (vô dây / góp / hốt / bể / hết dây) |
| `shop:open` / `shop:order` / `shop:deliver` / `shop:sale` / `shop:lost` / `shop:day` | `{}` / `{ items, cost }` / `{ items }` / `{ amount, gain, who, miss }` / `{ why }` / `{ day }` | shop (mở tiệm / đặt hàng / xe giao / bán / khách bỏ đi / sổ hôm qua) |
| `home:buy` / `home:rank` / `home:xom` | `{ id, lv, from, slot, item, sang }` / `{ rank, index }` / `{ value, delta }` | home.js (mua món / lên hạng nhà / Thân xóm đổi) |
| `home:slotTap` / `home:neighbor` / `home:soon` / `home:tap` / `place:change` | `{ id }` / `{ id }` / `{ name }` / `{ x, y }` / `{ place, from }` | home-scene (bấm món / bà Chín, ông Tám / đồ chưa làm), main.js (bấm trống ở nhà), render.js (đổi nơi) |
| `pet:new` / `pet:change` / `pet:bond` / `pet:skill` / `pet:pet` / `pet:xom` / `pet:tap` / `pet:say` | `{ pet }` / `{ pet, slot, lv, sang }` / `{ pet, value }` / `{ pet, skill, index }` / `{ pet, text }` / `{ pet, skill }` / `{ id }` / `{ pet, text }` | pets.js (có thêm con / đổi đồ, tên / thân đổi / mở kỹ năng / vuốt / làm thân xóm đầu tháng), pet-scene (bấm con vật), pet-panel (sáo, vẹt nói) |
| `home:build` / `home:tier` / `home:owned` / `home:paint` / `home:tet` / `home:lot` / `home:roofTap` / `home:enter` / `trong:floor` | `{ to, data, borrow }` / `{ tier, data }` / `{}` / `{ id }` / `{ lv }` / `{ done, borrow }` / `{}` / `{ floor }` / `{ floor, up }` | home.js (bắt đầu sửa, xây / xong / sang tên / đổi màu sơn / tháng 1 / mua lô đất bên cạnh, sang tên lô xong), home-scene (bấm mái nhà / bấm tầng nhà phố), inside-scene (đổi tầng) |
| `xe:change` / `xe:new` / `xe:tap` / `xe:loan` / `event:flood` | `{ kind, lv, was / noise }` / `{ moto }` / `{}` / `{ loan, kind: pay / done / bad / gone }` / `{}` | garage.js (đổi xe, phụ kiện / mua xe máy mới / người mượn trả), home-scene (bấm xe), events.js (ngập) |
| `xe:car` / `helper:change` / `helper:tap` / `helper:back` / `pet:gone` | `{ car, more }` / `{ id, on }` / `{ id }` / `{ id }` / `{ pet }` | garage.js (mua / bán ô tô), helpers.js (thuê, nghỉ, tình huống / dì Hai nghỉ Tết xong), inside-scene + home-scene (bấm người làm), pets.js (hồ / bể hạ cấp, cá đi) |
| `trong:lift` | `{ floor }` | inside-scene (bấm cabin thang máy đã lắp → home-panel mở hộp chọn tầng #lift-pop) |
| `story:talk` / `story:vip` / `story:title` | `{ tenant, text }` / `{}` / `{ id, name }` | home-story.js (người thuê nhắc nhà mình / tới ngày Cô Ba về xem nhà Siêu VIP / có danh hiệu) |
| `story:caught` / `pet:contest` / `home:met` / `ach:new` | `{}` / `{ pet, win }` / `{}` / `{ x, quiet }` | home-story.js (bắt được trộm), pets.js (thi chim xong), home.js (lần đầu về nhà), achieve.js (đạt thành tựu; achieve-ui.js hiện khung, manage.js vẽ lại) |
| `shop:tap` / `shop:checkout` | `{ id, x, y }` / `{ all }` | hood.js (bấm vào tiệm) / shop-scene (tính tiền) |
| `shop:upgrade` / `shop:hire` / `shop:fire` / `shop:staff` / `shop:wage` / `shop:autoOrder` / `shop:autoFail` | `{ lvl, tier }` / `{}` / `{ paid }` / `{ k, v }` / `{ amount, days }` / `{ items, cost }` / `{ items, cost }` | shop (lên cấp tiệm / thuê, cho nghỉ, dặn bé Ngân / trả lương / tự nhập hàng, thiếu tiền) |
| `shop:season` / `shop:clear` | `{ id, s, kind: 'pre' \| 'start' \| 'late' }` / `{ list, back, loss }` | shop (sắp vào mùa, vào mùa, qua ngày lễ: cô Tư mách / hết mùa xả hàng dư cho mối) |
| `shop:price` / `shop:spoil` / `shop:give` / `shop:steal` / `shop:tabPay` / `shop:tabLost` | `{ level }` / `{ item, n, cost }` / `{ item, n }` / `{ item, n }` / `{ tenant, amount }` / `{ tenant, amount }` | shop (đổi giá / hàng hư / biếu người thuê / bị lấy trộm / trả sổ khi gõ cửa / dọn đi mất sổ) |
| `task:count` | `{ keys }` | tasks (mỗi lần đếm việc; hood.js dùng cho việc nhờ kiểu đếm) |
| `title:close` | — | title (đóng màn hình đầu) |
| `tenant:in` | `{ tenant }` | tenants |
| `tenant:out` | `{ tenant, reason, refund }` | tenants (dọn đi) |
| `tenant:price` | `{ tenant, delta }` | tenants (đổi giá thuê) |
| `tenant:evict` | `{ tenant }` | tenants (mời dọn đi) |
| `tenant:keep` | `{ tenant, how, months }` | tenants (giữ chân người đang báo dọn đi: how 'cut' / 'gift' / 'debt') |
| `metro:stage` | `{ event: 'metroThiCong' \| 'metroXong' \| 'metroChay' }` | events.js (Chương 3: khởi công / dỡ rào / tàu chạy) |
| `tenant:move` | `{ tenant, from, to }` | neighbors (đổi phòng) |
| `rel:change` | `{ a, b, from, to }` | neighbors (quan hệ một cặp đổi) |
| `trait:reveal` | `{ tenant, trait, by }` | neighbors (bác Sáu kể làm lộ nét riêng) |
| `room:break` | `{ room, kind, tenant }` | upkeep (hư vặt) |
| `room:fix` | `{ room, kind, by }` | upkeep (đã sửa; by = người thuê tự sửa) |
| `room:upgrade` | `{ room, line, level, tenant }` | upkeep |
| `shared:upgrade` | `{ line, level }` | upkeep (level 0 = ngưng wifi) |
| `build:start` / `build:stage` / `build:done` | `{ key, loan, stage }` | construction (xây tầng) |
| `room:tap` | `{ id, x, y }` | house (bấm trúng phòng) |
| `person:tap` | `{ id }` | people (bấm trúng người) |
| `person:say` | `{ id, text, kind }` | people (ai đó vừa nói) |
| `scene:tap` | `{ x, y }` | main (bấm chỗ không ai nhận) |

Thêm sự kiện mới thì ghi vào bảng này.

## Một tháng chạy thế nào

1. `month:start` → Viewing sinh 1–3 người cho mỗi phòng trống, đến rải rác mấy ngày đầu (`state.viewing`).
2. Người xem đi từ hẻm vào, đứng trước phòng, trên đầu có dấu "!". Bấm vào (hoặc nút Xem phòng) → thẻ hồ sơ. Đợi quá vài ngày thì đi.
3. Hết ngày 30: Clock đứng ở 23:50 và báo `month:end` → Rent mở bảng thu tiền (`state.monthEnd`, game giữ lý do `month`).
4. Gõ cửa từng phòng (trả / xin khất / né mặt) → `Happiness.monthEnd()` (hài lòng, nét riêng lộ, tự chấm sao, báo đi, ai tới hạn thì dọn đi) → trả ngân hàng 5 triệu → tổng kết (trả thêm nợ được) → `Rent.finish()` → `Clock.nextMonth()`.

**Hài lòng** đổi mỗi cuối tháng theo `Happiness.preview(t)`: giá so với giá hợp lý, độ bền, trần dột, kỳ vọng của kiểu người, nét riêng. Thêm yếu tố mới (hàng xóm, tình huống): thêm một dòng `out.push({ v, why })` trong `parts()` của `js/systems/happiness.js`.
Tắt game giữa chừng mở lại thì tiếp tục đúng bước (đã lưu trong state).

## Hàng xóm

- Điểm một cặp = `data/compat.js` (bảng kiểu người) + `compatTraits` (nét riêng). Thêm nét riêng ảnh hưởng hàng xóm: thêm dòng vào `compatTraits`.
- Phần hàng xóm trong hài lòng = Σ (điểm cặp + quan hệ × 0,3) × (sát vách 1 / xa 0,5), giới hạn ±8 mỗi tháng.
- Quan hệ cặp (`state.rels`) trôi dần mỗi cuối tháng theo độ hợp; ≥ 5 là tim, ≤ −5 là giận. Tình huống ở Bước 6 đổi bằng `DTC.Neighbors.addRel(a, b, d)`.
- Hiển thị cho người chơi (thẻ xem phòng) chỉ tính nét riêng **đã lộ** (`partFor(p, room, true)`), để không lộ bí mật.

## Phòng & nâng cấp

- Nâng cấp **theo bậc**: mỗi dòng (làm mát, nước nóng, wifi…) có 2–3 cấp trong `data/upgrades.js`. State: `rooms[].levels['lam-mat'] = 2`, `shared.wifi = { level, since }`.
- Kiểu người thích dòng nào: `loves` trong `data/tenant-types.js` (mỗi cấp +1 hài lòng/tháng, lên cấp +6).
- Cuối tháng: hài lòng tính trước (theo đồ hư, tiện nghi hiện tại), rồi mới hao độ bền (`Upkeep.monthEnd`), trả tiền wifi, thu tiền giặt.
- Thêm cấp / dòng mới: thêm vào `data/upgrades.js`, rồi vẽ trong `js/gfx/upgrade-art.js`: icon ở `ICON[id][cấp − 1]`, trên cảnh ở `room()` / `roofItems()` / `shared()`. Mở `tools/do-vat.html` để xem.
- Tình huống Bước 6 hỏi `DTC.Upkeep.guards('mat-xe' | 'mat-do' | 'xe-uot' | 'xe-chan')` để biết đã có nâng cấp chặn chưa.

## Tình huống

- Viết tình huống mới: thêm một mục vào `data/situations.js` (đầu file có giải thích đủ: ai liên quan, điều kiện, hạn, lựa chọn, hệ quả). Thường không cần sửa code.
- Hệ quả mới (thao tác mới): thêm vào hàm `apply()` trong `js/systems/situations.js`.
- Luật riêng của cốt truyện (anh Tuấn, người bí ẩn, Tết…): `js/systems/story.js`.

## Lớp vẽ (z)

0 trời, phố, dây điện · 10 nhà (gồm hành lang tầng trên, sân thượng, cầu thang, mặt tiền nhà trong hẻm) · 10.3 ki-ốt P1 · 10.4 biển quảng cáo, cột ăng-ten · 11 mặt nước ngập · 12 người đang ngủ · 15 khung chọn phòng · 18 xe máy · 19 mèo, hàng xóm trong hẻm · 20 người · 20.4 người hỏi thuê ki-ốt, khách mua · 21 người ngoài hẻm · 21.3 xe bánh mì · 22 lan can ban công · 23 giàn giáo · 35 nước ngập tới gối từng người · 36 mưa · 40 trời tối · 45 đèn phòng, đèn cổng, đèn tiệm · 46 đèn lồng tiệc · 50 bong bóng thoại, biểu tượng tâm trạng trên đầu, dấu "!" người xem phòng / hàng xóm nhờ việc

## Nhân vật

- Một bộ ngoại hình (`look`) là JSON lưu cùng người thuê: da, kiểu tóc + màu, kiểu áo + màu, quần, giày, phụ kiện. Xem `data/looks.js`.
- Vẽ: `DTC.Sprites.draw(ctx, look, x, y, 'down'|'up'|'left'|'right', khung 0–2, 'vui'|'binh'|'buon'|'gian'|'ngu')`. Chân dung: `DTC.Sprites.portrait(look, tâmTrạng)`.
- Thêm kiểu tóc / áo / phụ kiện: vẽ lưới ký tự trong `js/gfx/sprites.js` (HAIR, TOP_DETAIL, GEAR), rồi thêm tên vào `byType` trong `data/looks.js`. Mở `tools/nhan-vat.html` để xem.
- Thêm việc trong ngày cho người thuê: thêm hàm vào `ACTS` trong `js/systems/people.js` và trọng số vào `routine` của kiểu người.

## Khung nhìn (V2 Bước 0)

- Toạ độ cảnh cố định; `DTC.Render.view` cho biết đang nhìn chỗ nào: `left, top, right, bottom, W, H` (điểm cảnh), `s` (điểm ảnh mỗi điểm cảnh), `u` (pixel CSS mỗi điểm cảnh), `ui` (đơn vị giao diện HTML = `--u`, không đổi khi phóng).
- Phóng theo nấc số nguyên quanh mức vừa khít (`Render.zoom`, nhớ trong trình duyệt). Kéo trong `data/house.js → bounds`. Mặc định canh giữa dãy trọ, mặt hẻm ở đáy.
- Vẽ cái gì phủ cả màn hình thì dùng `view.left / top / W / H` (đừng giả định khung nhìn bắt đầu ở y = 0).
- Tầng: `data/house.js → floors` (trần, sàn, `feet` trong phòng, `walk` ngoài hành lang, `priceMul`, `requires`). Mỗi phòng có `floor`; `House.layout(id)` có sẵn `top`, `bottom`, `feet`, `walk`. Vẽ trong phòng dùng các số này, không dùng `D.ceilY / D.floorY` của tầng trệt.
- Phòng chưa xây (`requires`) không có trong `state.rooms`; `House.builtLayouts()` để vẽ / bấm; `House.addBuilt(key)` khi xây xong. Tầng cao nhất: `House.topFloor()`, mép mái: `House.roofTop()`.
- Người đi: `walk(a, zone, x, then, floor)` trong `people.js` tự ra hành lang, đi cầu thang (`data/house.js → stairs`, mỗi đoạn một tầng) khi khác tầng, rồi vào phòng. Đang trên sân thượng (`a.roof`) thì leo thang `roofLadder` xuống trước.
- Khung nhìn kéo tới `House.viewTop()` (mái tầng cao nhất, đang thi công thì đỉnh giàn giáo).
- Ai ở gần ai: `House.closeness(a, b)` → 1 sát vách · 0,7 ngay trên/dưới · 0,5 còn lại. `Neighbors.where(a, b)` cho chữ 'sát vách' / 'tầng trên' / 'tầng dưới'.
- Khung nhìn: mức vừa khít tự lùi xa khi nhà cao lên (thấy trọn từ sân thượng xuống hẻm).

## Khởi động

`main.js`: chơi thường thì hiện màn hình đầu (`DTC.Title`). Có bản lưu thì dãy trọ phía sau là ván đó; chưa có thì là ván xem trước (không lưu) và chỉ khi bấm Bắt đầu mới tạo ván thật. Có tham số thử nghiệm thì vào thẳng game.
Ván mới luôn qua `DTC.Game.newGame()` (đóng mọi bảng rồi mới tạo state).

## Thử nghiệm

Tham số thử nghiệm (`?tien`, `?full`, `?tiem`…) **chỉ chạy trên máy làm game**: localhost, 127.0.0.1, IP mạng nhà (192.168.x, 10.x: thử trên điện thoại cùng wifi), file://. Trên daytro.io.vn bỏ qua hết (người chơi không gian lận được bằng đường dẫn); tham số lạ như `?fbclid=` không làm game vào chế độ thử. Thêm tham số mới thì ghi tên vào `KEYS` trong js/dev/debug.js.

- `index.html?ngay=30&gio=23` tới ngay cuối tháng · `?moi` ván mới · `?seed=123` ván mới chơi lại y hệt · `?tien=50000000` · `?thang=5` · `?ngay=28` · `?gio=19` · `?nhanh` (thêm ×10). · `?khupho=70` (vào Chương 2, uy tín khu phố 70, hàng xóm nhờ việc ngay). · `?full` (bật hết: Chương 2, tầng 2, 200 triệu, uy tín 70, thân 60, Trọ Xanh mở, ×10; thêm tham số khác để đổi) · `?doithu` (Trọ Xanh mở, chuỗi chuyện chú Hai trong vài ngày) · `?sukien=ngap` (ngap, matdien, metrotin, thicong, metrochay, moduong). · `?kiot` (P1 thành ki-ốt trống, có người hỏi thuê) · `?kiot=banh-mi` (có sẵn tiệm: giat-say, ca-phe, banh-mi, sua-xe, tap-hoa, toc-nail) · `&ks=giam-gia` (tình huống ki-ốt hiện ngay: giam-gia, gia-han, het-han, lan-hem, phan-nan, no-don) · `&ksbiz=e` (ép tiệm ế / dat / tb). · `?ct=bien,xe,angten` (người hỏi thuê chỗ tới ngay) · `?ct=thue` (cho thuê sẵn cả ba). · `?hui` (cô Tư rủ chơi hụi ngay) · `?hui=1000000` (đã vô dây) · `?hui=be` (dây chênh vênh, tin đồn ngay). · `?tiem` (tiệm tạp hoá mở sẵn, đầy kệ) · `?tiem=het` (hết hàng) · `?tiem=dong` (khách tới liên tục) · `?tiem=hoi` (người thuê hay ghé, xin ghi sổ, mặc cả) · `?tiem=hu` (lô trứng mai hư) · `?tiem=cap3` (tiệm cấp 3, cap1–cap5) · `?tiem=nguoi` (cấp 4, bé Ngân trông, tự nhập hàng) · `?tiem&thang=2` (Trung thu, hàng mùa đầy kệ).
- Có tham số trên địa chỉ thì **không lưu** để khỏi đè ván thật.
- Phím `` ` `` bật bảng trạng thái. Console: `DTC.state`, `DTC.Clock.nextMonth()`, `DTC.Economy.add(1e6, 'thử')`.
- Phím cách: dừng / chạy.

## File sẽ thêm theo từng bước

| Bước | File mới / thay |
| --- | --- |
| 1 Nhân vật | ✅ xong |
| 2 Một tháng | ✅ xong |
| 3 Tính cách | ✅ xong |
| 4 Hàng xóm | ✅ xong |
| 5 Nâng cấp | ✅ xong |
| 6 Tình huống | ✅ xong |
| 7 Hoàn thiện | ✅ xong |

## Chương (V2)

- Tính năng mới của V2 hỏi `DTC.Chapters.has('ten')` trước khi chạy, để V1 (Chương 1) giữ nguyên. Thêm tính năng cho chương: ghi tên vào `unlocks` trong `data/chapters.js`.
- Kiểu người, nét riêng có `chapter: n` chỉ xuất hiện từ chương đó (viewing.js lọc).
- Nhiệm vụ chương (`data/tasks.js`): thêm nhóm cho chương n vào `groups[n]`. Chỉ số / việc / điều kiện mới: thêm vào `NOW` / `COUNT` / `END` trong `js/systems/tasks.js`. Việc giao thêm: thêm vào `side.chain` (làm lần lượt) hoặc `side.pool` (bốc ngẫu nhiên); điều kiện bốc mới thêm vào `NEED`.
- Khu phố (`data/hood.js`): thêm việc hàng xóm nhờ = thêm một mục vào `jobs` (kind pay / wait / count / now / quiet). Thêm việc làm ở một nhà: `actions[người]`; việc cần code riêng viết vào `OPS` trong `js/systems/hood.js`. Tình huống đổi uy tín: `{ hood: n }`, chỉ xảy ra khi có khu phố: `unlock: 'khuPho'`, khi uy tín thấp: `hoodBelow: n`.
- Cho thuê chỗ (`data/spots.js`): thêm bên hỏi thuê = thêm một mục `offers` (price, months, all / like / fear / near, scare, rep); thêm chỗ mới = thêm một mục `list` + tình huống `ct-<chỗ>` + vẽ trong js/gfx/spots-scene.js. Chữ trong tình huống `{ct:<chỗ>:ai|ben|gia|giaCao|thang|hieuUng|loi|ten}`, chân dung `face: 'ct:<chỗ>'`.
- Hụi (`data/hui.js`): số trong file; tình huống `hui-…`, chữ `{hui:hot | cuoi | gop | mat | tin | p1}`, thao tác `{ hui: 'join' | 'decline' | 'take' }` · `{ huiTrue, yes, no }`.
- Tiệm tạp hoá (`data/shop.js`): thêm món = thêm một mục `items` (buy, sell, cap, pack, pop, qty, color; `tier` mở từ cấp mấy, `cold` để tủ mát, `life` có hạn) và vẽ hình to + hình nhỏ (cao 3) cùng id trong `js/gfx/shop-art.js`; kệ vẽ 3 tầng, món chia đều các cột, món lạnh vào tủ mát (2 × 2 ô) từ cấp có `cold`. Tiền bán / nhập / lương ghi sổ nhóm `tiem`, nâng cấp tiệm nhóm `nangcap`. Kệ chứa thật = `Shop.capOf(id)` (cap × cấp; hàng mùa giữ nguyên cap). Hàng mùa: thêm `season` (id trong `seasons`), không lên kệ mà treo dưới mái hiên; mùa mới = thêm mục `seasons` (months tháng ngoài đời, until, cust, boost, say). Thử mùa bằng `?tiem&thang=2` (tháng 9: Trung thu), `thang=6` (Tết), `thang=8` (mùa nóng), `?tiem&thang=1&ngay=27` (đặt trước Trung thu).
- Người làm dãy trọ (`data/staff.js`, js/systems/staff.js, vẽ js/gfx/staff-scene.js, bảng trong Nâng cấp js/ui/shared-panel.js `staff()`): hệ khác hỏi `Staff.has(id)` (đang làm, hôm nay không nghỉ ngang) / `Staff.here(id)` (đang trong giờ làm). Upkeep hỏi `breakMul` qua `bonTick`, `repairPrice` (× `Staff.repairMul`), `wearMul`, `repBonus`, `guards(kind)`; Situations hỏi `nightGate` (tình huống `nightGate: true`) và `bestChoice` (hết hạn / treo máy); Shop.steal hỏi `nightWatch`. Tình huống `face: 'nl'` = chân dung người đang xin, chữ `{nl:…}`, thao tác `{ staff: … }`.
- Căn hộ mini (`data/apts.js`, js/systems/apartments.js): mã căn hộ là phòng trái (`P6`), phòng phải rời `state.rooms`. `House.layout(id)` trả khung gộp (giữ cùng một đối tượng, people.js so bằng ===), `House.builtLayouts()` đã gồm khung gộp, `House.label(id)` / `Apts.short(id)` cho chữ 'Căn hộ P6–7' / 'P6–7'. Người xem: `Viewing.emptyRooms('one' | 'apt')`, `Viewing.roomsFor(v)` (người xem căn hộ có `v.apt`). Hệ thống nào tự đưa người vào phòng trống (bạn dẫn tới, người đặc biệt, công nhân…) dùng `emptyRooms('one')`. Tình huống: who `'apt'` / `'apt:kiểu'`, thao tác `{ apt: 'move' | 'split' | 'cut' | 'visaRisk' }`, chữ `{canHo:ten|gia|giaMoi|giam}`. Vẽ: js/gfx/scene.js `apt()`.
- Bộ nội thất + tìm khách (`data/furnish.js`, js/systems/furnish.js + ads.js, vẽ js/gfx/furnish-art.js): `Viewing.maxPrice` × `Furnish.viewerMul` × `Ads.priceMul`; `Viewing.batch` × `Ads.batchMul(phòng)`; `Viewing.trickle` × `Ads.trickleMul(phòng)`; `Rent.due` × `Ads.dueMul(t)`; Happiness gọi `Furnish.parts` + `Ads.parts`. Bộ lưu ngay trên phòng (`r.set`), phòng rời `state.rooms` (ki-ốt, gộp căn hộ phòng phải) thì mất bộ. Nút Xem phòng: chấm vàng `.dot.hint` khi có phòng trống mà chưa ai tới (hud.js).
- Ki-ốt (`data/kiosk.js`): thêm loại tiệm = thêm một mục `shops` (like / all / near / open / rentMul) và vẽ đồ trong tiệm ở `GOODS` (js/gfx/kiosk-scene.js). Ki-ốt làm từ P1: P1 không còn trong `state.rooms` (mọi hệ thống phòng tự bỏ qua), tiền ghi sổ nhóm `matbang`. Mục tiêu "lấp đầy cả dãy" tính ki-ốt có tiệm như một phòng (`Kiosk.fillCount`). Điểm đắt / ế: `biz` trong data/kiosk.js, lý do từng phần ở `Kiosk.bizParts()`. Chuyện của tiệm: tình huống `ks-…` (`face: 'kiosk'` = chân dung chủ tiệm, chữ `{chuTiem}` `{tiem}`), thao tác `{ kiosk: 'cut' | 'raise' | 'extend' | 'leaveEnd' | 'quit' | 'sidewalk' | 'calm' | 'payDeposit' }` và `{ kioskChance: { dat, tb, e }, yes, no }`.
- Trọ Xanh (`data/rival.js`): con số giành khách, nhảy trọ, danh tiếng; bước chuỗi chuyện trong `chain` (tình huống `tx-…`). Sự kiện lớn (`data/events.js`): thêm một mục (theo chương: `chapter` + `at`; ngẫu nhiên: `random` + `season` + `chance`) và một tình huống `ev-…` có `scheduled: true`. Tình huống không có người thuê liên quan thì `face: 'chuHai'` để hiện chân dung. Chương 3: tình huống có `{ ifRep: sao, yes, no }` (situations.js), `{ rival: { kiot: 'swap' | 'keep' | 'ignore' } }`; tiệm chú Hai vẽ ở hood-scene.js `kiotFront` (dùng sign / color / open của data/kiosk.js shops).
- Người đặc biệt (`data/specials.js`): thêm người mới = thêm một mục + các tình huống `scheduled: true` của chuỗi. Việc không làm được bằng thao tác có sẵn thì viết vào `OPS` trong `js/systems/specials.js` (khoá `'id.ten'`), gọi bằng `{ sp: 'id', op: 'ten' }`.
- Vào chương mới: `Save.checkpoint()` chụp bản đầu chương (khoá `day-tro-co-ba-save-chuong`). Thua thì `Game.restartChapter()`.
- Trả ngân hàng mỗi tháng theo `Chapters.debtPerMonth`. Thanh nợ vẽ theo `state.debtPeak` (khoản lớn nhất của đợt vay đang trả).
