// Công cụ thử nghiệm. Không ảnh hưởng người chơi thường.
// Tham số trên địa chỉ (mở game có tham số thì KHÔNG lưu đè bản lưu thật):
//   ?moi                 ván mới
//   ?seed=123            ván mới với hạt giống cố định (chơi lại y hệt)
//   ?tien=50000000       đặt số tiền
//   ?thang=5             nhảy tới tháng thứ 5 của ván (1 = tháng 8)
//   ?ngay=28             nhảy tới ngày trong tháng
//   ?gio=19              nhảy tới giờ (6–24)
//   ?nhanh               thêm tốc độ ×10
//   ?xaytang             mở xây tầng ngay (không cần trả xong nợ)
//   ?tang2               có sẵn tầng 2 (4 phòng trống)
//   ?tang3               Chương 3, có sẵn tầng 2 + tầng 3 (8 phòng trống) · ?tang3=xay đang thi công tầng 3 (giàn giáo)
//                        ?tang3=giay đang xin giấy · ?tang3=mo đủ điều kiện xây (uy tín 50, có tầng 2), chưa xây
//   ?canho               Chương 3, có tầng 2, căn hộ P6–7 trống (đủ máy lạnh + nước nóng) · ?canho=xay đang đục tường
//                        ?canho=o có nhà gia đình ở · =sinhnhat / =giayto: có người ở + tình huống ch-sinh-nhat / ch-giay-to liền
//                        =chuyen: căn hộ trống + người ở phòng đơn đã cưới, hẹn ch-chuyen · =tach: trống 2 tháng, Cô Ba hỏi ch-tach
//   ?nguoilamday         Chương 3, thuê đủ 4 người làm dãy trọ (người quen: anh Phát, chú Bốn, chị Út, anh Khánh) · =quanly,tho (hoặc tên cũ phat,bon): chỉ mấy vị trí đó
//                        =tangluong / =ngugat / =phatre / =tet: có đủ người + tình huống nl-… hiện liền · =bieng: ai cũng làm biếng
//   ?bonoithat          Chương 3, có tầng 2: P1–P8 mỗi phòng một bộ nội thất (P5–P8 trống), thêm &tang3 thì P9 bộ Đông Dương
//                        =toi-gian / vintage / pastel / gaming / gia-dinh / tien-loi / livestream / cay-xanh / dong-duong: mọi phòng cùng bộ đó · =streamer: P4 bộ gaming có streamer ở, P3 hưu trí sát vách
//   ?timkhach           Chương 3, có tầng 2 (P5–P8 trống), đủ tiền tìm khách · =bang đã treo bảng "CÒN PHÒNG" · =ga bảng + metro chạy
//                        =giam P5, P6 đang giảm giá tháng đầu · =tram danh tiếng 2,5 (đăng bài dễ bị chê) · =troxanh băng rôn Trọ Xanh (tháng 8)
//   ?chuhai             Chương 3 Bước 7, Trọ Xanh đã mở: =kiot tiệm ki-ốt bánh mì + tx-kiot liền · =hoa đã bắt tay, chú Hai mở tiệm khác (chỉ khách)
//                        =review cạnh tranh, tx-review-war liền · =caphe đã bắt tay, tx-ca-phe liền · =sang tx-sang-lai liền (=sanghoa: giá người nhà)
//                        =ban cạnh tranh + ghét nhau (quan hệ −7): tháng 10 chú bán thẳng người khác (cô Tư kể)
//   ?santhuong=3         có tầng 3 + Sân thượng cấp 1–3 (tối 19–21 giờ người thuê lên ngồi; =3 có tình huống nhậu t3-nhau liền)
//   ?chuong=2            vào thẳng Chương 2 (coi như đã trả xong nợ V1): kiểu người mới, hợp đồng, điện nước
//   ?doi                 cuộc đời người thuê chạy nhanh ×8 (ra trường, yêu, cưới, có con… hay xảy ra)
//   ?dacbiet=khoa        người đặc biệt tới xem phòng ngay (nhiều người: ?dacbiet=khoa,mai,dat), chuỗi chuyện mỗi bước cách 1 tháng
//                        Chương 4 Bước 5A: ?dacbiet=bao (dh) / lua (kcn) / leo (tt): có dãy khu đó, đứng ở đó, người đó tới xem liền
//                        (&o=hem47: đứng hẻm 47, hàng xóm chính nhắn, Bản đồ có dấu !)
//                        id: khoa, mai, dat, hanh, nam, minjun, vyvan, linh (data/specials.js). Cần có phòng trống (thêm &tang2)
//   ?khupho=70           vào Chương 2, uy tín khu phố = 70; hàng xóm nhờ việc ngay (không có số: giữ 30)
//   ?doithu              Trọ Xanh mở ngay, chuỗi chuyện chú Hai hẹn hết trong vài ngày (khai trương, review giả, câu khách, bắt tay)
//   ?sukien=ngap         sự kiện lớn xảy ra ngay: ngap · matdien · metrotin · thicong · metrochay · moduong
//                        · =conghep: Chương 4, đã nhận bồi thường mở rộng đường, cổng hẻm 47 hẹp sẵn
//   ?metro               Chương 3, metro đang thi công (bỏ qua hộp khởi công). ?metro=khoicong: hộp khởi công hiện ngay
//                        ?metro=tru / dam / xong / chaythu / chay: tuyến metro trên cảnh tới giai đoạn đó · ?metro=mt: 8 tình huống thi công hẹn liền
//                        ?metro=moigioi: anh Quân môi giới hỏi mua liền · ?metro=tanggia: metro chạy + Cô Ba hỏi tăng giá người trả thấp liền
//                        (kết hợp &tang2: nhà 2 tầng như người chơi thật; ?chuong=3: vào Chương 3 từ đầu)
//   ?day2=dh             Chương 4 Bước 1: có dãy thứ hai (data/props.js), đứng ở đó · &o=hem47 đứng hẻm 47 · &nguoi2=3 dãy hai có sẵn 3 người thuê
//   ?bando               có dãy thứ hai + mở Bản đồ (js/ui/map.js)
//   ?chuong=4            vào Chương 4: Bản đồ có ba chỗ bán lại, ngày 3 chị Hằng mời vay (Bước 2A, js/systems/branch.js)
//   ?banday=kcn          Bán dãy (KICH-BAN-BAN-DAY.md): Chương 4, đã có dãy thứ hai (dh / kcn / tt / tx), bàn giao xong, giữ đủ 6 tháng, đứng hẻm 47
//                        (=kcn:moi mới giữ 2 tháng · =kcn:hen đã hẹn bán, tới đầu tháng sau giao · =kcn:vay sang lại có vay chị Hằng)
//   ?sangten=dh          Chương 4, đã ký sang lại (dh / kcn / tt), còn 1 ngày là xong · ?bangiao=dh đã có dãy, đứng ở đó, chủ cũ bàn giao liền
//                        =tx Trọ Xanh (chú Hai giữ chờ, 4 phòng có người; &nhay: một người thuê hẻm 47 từng nhảy qua Trọ Xanh, gặp lại)
//                        · ?bangiao=tx&tienhai: bàn giao xong (giữ tên), tiễn chú Hai liền · ?xemtx: Chương 4, Trọ Xanh còn bán (bấm nhà cuối hẻm)
//   ?quanlygoi           Chương 4 Bước 3B: có Làng Đại Học 4 người, anh Phát quản lý bên đó, mình đứng hẻm 47, chút nữa anh Phát gọi
//                        · =tu: hết lượt gọi tháng này, anh Phát tự xử · =khong: không ai quản lý, chỉ báo tin · =cho: chuyện lớn chờ mình tới
//                        · =ngan: bé Ngân (Giỏi) xin lên quản lý Làng Đại Học · =phat: anh Phát (hẻm 47) xin chuyển qua · =tuyen: tìm người ở Làng Đại Học
//   ?khu=dh-o-ghep       Chương 4 Bước 4B: có dãy của khu đó (dh / kcn / tt) 5 người thuê, đứng ở đó, tình huống khu hiện liền
//   ?cotmoc=trum         Chương 4 Bước 6B: có Làng Đại Học 4 người, hết chương liền, Cô Ba về xét cột mốc (=trum ông trùm · =tre hết nợ trễ, không thành ông trùm · =tam có tâm · =ca đạt cả hai
//                        · =nam4 năm thứ tư · =nhac tháng 9, Cô Ba gọi nhắc liền)
//   ?moigioi             Chương 4 Bước 6A: anh Quân hỏi mua dãy hẻm 47 hiện liền (=ban: đã bấm Bán, Cô Ba gọi liền · =lai: đã "Để em suy nghĩ", hỏi lần cuối liền)
//   ?omay                Chương 4 Bước 5B: Ổ Mây Co-living mở ở Trọ Xanh, chị Diễm đứng trước (=hoa đã hợp tác · =khai / live / hoptac tình huống chị Diễm hiện liền
//                        · =cho: chú Hai giữ chờ mình, qua tháng sau là Ổ Mây mở · =goi: đã sang lại Trọ Xanh, chú Hai gọi từ quê)
//   ?cantin              Căn tin văn phòng (Bước 7A): có dãy Phố TT, đã thuê căn tin, đứng trong quán trưa ngày thường (=moi chị Trâm hỏi thuê liền · =chuathan chị nhắn chưa đủ thân · =ngoai đứng ngoài)
//                        &cantinkhach=6: khách tới liền chừng đó lượt · &cantinsao=4.5: sao căn tin sẵn · &bandoi: bàn nào cũng dơ
//                        &capcantin=2: mọi món nâng cấp lên cấp 2 (=max hết cấp), đã bán đủ món để mở (Bước 7B) · &hangcantin=3: đủ món, đủ sao cho hạng 3
//                        &cantinnguoi=thu,bar,bep,don: nhận sẵn người làm căn tin (=1 cả bốn · =gioi cả bốn Cao thủ · =tap cả bốn Tập sự · =xin người xin làm đợi ngoài cửa kính);
//                          có bếp thì tự nâng bếp cấp 1 · &cantinmet=80: mệt sẵn (Bước 7C)
//                        &chuoi: Mây Coffee đã là quán chuỗi (Bước 7E2; =km đang tuần mua 1 tặng 1) · &tinhcantin=barista (tự có barista Giỏi) | mua (sao 4,2) | leo (anh Leo ở dãy, hỏi menu) | leocham (chấm điểm) ·
//                        &viecquan=qc-so | 4: việc ở quán (Bước 8A) bắt đầu từ việc đó (các việc trước coi như đã nhận) ·
//                        &santoi: sân thượng tối đã sửa xong, đứng trên sân thượng 18h (=hoi chị Trâm hỏi thuê liền · =xay đang sửa · =duoi đứng trong căn tin); &cantinkhach=n khách lên liền
//                        &tinhroof=tiec | cauhon | on | bao | leo: tình huống sân thượng hiện liền (Bước D) · =tiecdem / baodem / cauhondem: tối nay đang có tiệc / bão / cầu hôn
//                        &roofnguoi=bar,phuc,nuong | 1 | gioi | tap | xin: người làm sân thượng (Bước C; &roofmet=80 mệt sẵn) · &caproof=max | 2 | ban:3,mai:2: cấp đồ sân thượng (Bước B) · &roofmua=18.3: tối nay mưa từ giờ đó · &roofbong: tối nay có trận bóng
//   ?quanoc              Quán ốc chú Hai (KICH-BAN-QUAN-OC.md Bước 1A): Chương 4, đã sang lại Trọ Xanh, hùn với chú, đứng trong cảnh vỉa hè 18h30
//                        (=hoi chú Hai về hỏi liền · =thue cho chú thuê chỗ, đứng trong cảnh xem · =ngoai đứng hẻm 47 lúc 19h · =tx đứng ở Trọ Xanh 19h · =khuya bán tới 24h, 22h30)
//                        &ockhach=5: khách tới liền chừng đó nhóm · &ocvo=10: vỏ ốc dưới đất sẵn
//                        &capoc=max | 2 | bat:3,bep:2: cấp nâng quán ốc (Bước 1B) · &ocban=4000: số dĩa đã bán (hạng quán) · &ocmua: tối nay mưa · &ocnguoi=3: người thuê tới chờ xếp chỗ
//                        Bước 2: &ocnhap=it|vua|nhieu · &ococ=5 (=12:cu ốc để lâu) · &ocmenu=bap,ngheu · &thang=n mùa (tháng ván, xem Clock.month)
//                        Bước 3: &ocnguoilam=ban,don,nuong,bep (=1 cả bốn · =gioi Cao thủ · =tap Tập sự · =xin bốn người xin việc đợi trên vỉa hè; đứng lò cần &capoc có lò)
//                        · &chumet=80 chú Hai mệt sẵn · &chunghi tối nay chú nghỉ · &oclamthem người thuê hẻm 47 xin làm thêm (oc-lam-them)
//                        Bước 4: &ocluat=lan:ra,so:ai,nhac:karaoke luật quán · &ocso=n mỗi người thuê hai dãy ghi sổ n đồng (+ khách quen n)
//                        · &ocson anh Sơn qua rủ bán chung (oc-anh-son) · &ocnghi=3 quán nghỉ 3 tối liền (sáng mai người thuê nhắc)
//                        Bước 5: &tinhoc=matngu | chungban | totinh | karaoke | review | daubung | veso | velon | congai (=congaimet chú mệt, quán lỗ) | dep | xedao | bongda | matdien
//                        tình huống quán ốc hiện liền (tự dựng hoàn cảnh: người già, hai người ghét nhau, hai người độc thân…) · &ocveso có bé vé số ăn cơm sẵn (=khen có giấy khen) · &chuve chú Hai đã về quê
//                        &viecoc=oc-hoa | 5: Bước 6, bỏ qua các việc quán ốc (Cô Ba giao) đứng trước việc đó
//                        &tinhcantin=tiec | hopdong | review | mui | latte | matdien: tình huống căn tin hiện liền (Bước 7E1; latte tự có máy pha) · =hd: đang có hợp đồng cơm trưa
//   ?cafe                Cà phê sách (Bước 6A): có dãy Làng ĐH, đã sang quán (giữ kệ sách), đứng trong quán chiều (=moi ông Khải hỏi sang · =ngoai đứng ngoài · =dep đã dẹp kệ)
//                        &cafekhach=8: khách tới liền chừng đó lượt · &ngoilau: có sẵn khách ngồi lâu (dấu đồng hồ), một khách gọi thêm, một bàn dơ, nhóm ồn cạnh bàn học
//                        &capcafe=2: mọi món nâng cấp lên cấp 2 (=max hết cấp), đã bán đủ món để mở (Bước 6B) · &hangcafe=3: đã bán đủ món cho hạng 3 · &lau: tầng 2 xong (=full mở hết phòng, nhóm đồ án + nhóm họp tới · =xay đang sửa, mai xong · =tren nhóm đồ án tới, xem tầng 2) · &gacxep: như &lau, nhóm đồ án tới liền · &phong=1 (cùng &lau): mọi phòng mọi món cấp 1 (=max hết, =p1:lanh2.man1,hop:manHop2 từng món)
//                        &cafenguoi=thu,pha,phuc,don: nhận sẵn người làm cà phê sách (=1 cả bốn · =gioi cả bốn Cao thủ · =xin bốn người xin làm đợi trước quán) · &cafemet=80: mệt sẵn (Bước 6C)
//                        &cafeluat=ngoi:gio,sac:phi,sach:ban,khuya:thi: đặt sẵn luật quán (Bước 6D1; khuya:thi tự cho đủ món). Mùa: &thang=1 (tháng 8 nhập học), =5 (12 thi), =11 (6 thi + hè), =6 (Tết)
//                        &tinhcafe=motly | cupdien | mic | laptop | totinh | sachquy | tiktok | thixong | cohoa: tình huống quán hiện liền (Bước 6D2; cupdien tự về tháng 12)
//                        &cafethue=lamthem (sinh viên xin làm thêm liền) | sv (sinh viên đang làm dọn bàn) | bao (em Bảo xin phụ quán) | baolam (Bảo đang làm)
//                        | nghesi (nghệ sĩ hỏi treo tranh / hát) | tranh (đã treo tranh) | hat (đã có người hát; tự về ngày 6, 18 giờ) (Bước 6D3)
//   ?quan                Quán theo khu: có dãy KCN, đã sang quán cơm, đứng trong quán gần trưa (=moi dì Năm hỏi sang · =ngoai đứng ngoài · =het kho trống)
//                        &capquan=2: mọi món trong quán lên cấp 2 (=max hết cấp), bán sẵn 1500 phần · &capquan=0 cấp đầu
//                        &daban=3000: quán đã bán chừng đó phần (hạng quán, Bước 5A: ?quan&capquan=max&daban=3000 là hạng 5)
//                        &oghep: lầu ở ghép đã sửa, có 3 người ở (=xay đang sửa · =trong chưa ai · =hoi 2 người hỏi ở trước cửa · =chiaca cho chia ca, kín giường, 2 cặp lệch ca · =len lên lầu luôn; thêm &caplau=max | 1 | giuong:3,mat:2 cấp đồ trên lầu; &laurac=6 rác; &lauhu=voi,den,quat đồ hư; &lauluat=nau:cho,khach:cho,cua:khoa; &truonglau=sieng|luoi; &tinhlau=matdo | on | tamtru | chap | tet | congty: tình huống lầu hiện liền (Bước 4))
//                        &rac=6: trong quán có sẵn 6 miếng rác dưới sàn (thử đi nhặt)
//                        &quannguoi=muc,thu,don: nhận sẵn người làm quán (=1 cả ba · =gioi cả ba Cao thủ · =xin ba người xin làm đang đợi ngoài cửa)
//                        &quanmet=80: người làm quán mệt sẵn · &lamthem: người thuê công nhân dãy KCN xin phụ quán liền (cần việc còn trống)
//                        &quanso=3000000: sổ nợ quán có sẵn chừng đó (nửa khách quen) · &catgiam: xưởng vừa cắt giảm tháng này (ngày lương hỏi q-so-no)
//                        &ghiso=all | quen | khong: luật ghi sổ. Thử ngày lương: ?quan&quanso=3000000&ngay=9&gio=20 (sáng mai ngày 10 thu sổ)
//                        &baocom: bật bao cơm tháng, mọi người thuê dãy KCN đăng ký · &quantuan=40: tuần qua bán trung bình 40 phần / ngày
//                        &chuyenquan=gap | totinh | gianh: chút nữa có chuyện ở quán (cần 2 người thuê, totinh cần một nam một nữ chưa vợ chồng)
//                        &tinhquan=tangca | thit | toc | vesinh | ngat | ngap | tet | sautet | dinam: tình huống của quán hiện liền (Bước 4A)
//                        &hopdong: Bước 5B, quán hạng 4 (nâng gần hết, bán 1300 phần), quản đốc xưởng hỏi ký liền (q-hop-dong-xuong) · =ky: đã ký Xưởng may 30 suất · =thieu: đã ký, kho trống (10 giờ giao thiếu) · =hai: hạng 5, ký sẵn một xưởng, xưởng thứ hai hỏi
//                        &chilua: Bước 4B, người thuê đầu dãy KCN thành chị Lụa có quán cơm ở cổng, chị hỏi liền (q-lua) · =bep / =hun: chị đã về nấu
//                        · =comp: đang cạnh tranh · =gia: cạnh tranh, chị giảm giá liền (q-chi-lua) · =daubep: quán khác rủ phụ bếp, nhờ chị nấu tạm được (cần &quannguoi)
//   &than=60             Chương 4 Bước 4C: thân hàng xóm chính khu đó (cô Hoa / chú Lâm / chị Trâm), đi với ?day2= hoặc ?khu=
//                        (ví dụ ?day2=tt&nguoi2=2&than=60 rồi bấm chị Trâm trước toà văn phòng; ?khu=kcn-lam-om; ?day2=dh&nguoi2=2&than=60&thang=1 mùa nhập học)
//                        (&o=hem47: đứng hẻm 47 thì không quản lý báo tin, &ql: có quản lý bên đó gọi về · &nguoi2=n số người)
//                        · =xem: Bước 3C, mở Bản đồ xem nhanh Làng Đại Học (có quản lý, đồ hư, người báo đi, chuyện chờ, tin) · =xembo: như vậy mà không có quản lý
//   ?kiot                vào Chương 2, P1 thành ki-ốt trống, người hỏi thuê tới ngay · ?kiot=banh-mi: có sẵn tiệm (giat-say, ca-phe, banh-mi, sua-xe, tap-hoa, toc-nail)
//   ?kiot=banh-mi&ks=giam-gia   có tiệm và tình huống ki-ốt hiện ngay (giam-gia, gia-han, het-han, lan-hem, phan-nan, no-don; nhiều cái: ks=lan-hem,phan-nan)
//                        &ksbiz=e   ép tiệm đang ế / dat (đắt) / tb
//   ?ct=bien,xe,angten   người hỏi thuê chỗ trống tới ngay (biển quảng cáo / xe bánh mì / cột ăng-ten) · ?ct=thue: cho thuê sẵn cả ba (biển app vay)
//   ?hui                 cô Tư rủ chơi hụi ngay · ?hui=1000000: đã vô dây góp 1tr · ?hui=be: đã vô dây chênh vênh, tin đồn tới ngay
//   ?tuyen               tìm người làm: tiệm cấp 2, người xin trông tiệm tới liền (bé Ngân + 3 người bậc khác nhau) · =3: vào Chương 3, mỗi vị trí
//                        dãy trọ thêm người quen + một người Cao thủ · =tim: tiệm cấp 2, chưa ai tới (thử kênh tìm người)
//                        tình huống (Chương 3, người trông tiệm): =lenbac (lên tay nghề) · =hoc (Tập sự xin tiền học) · =gianh (chú Hai rủ, Trọ Xanh
//                        cạnh tranh) · =chau (nhờ người quen, chú Bảy dắt cháu tới) · =buon (người trông bị bớt lương đang buồn)
//   ?tiem                tiệm tạp hoá đã mở, đầy kệ · ?tiem=het: đã mở, hết sạch hàng · ?tiem=dong: khách tới liên tục (thử Tính hết)
//                        ?tiem=hoi: nhiều khách xin ghi sổ / mặc cả · ?tiem=hu: trứng mai hư
//                        ?tiem=cap3: tiệm cấp 3 (cap1–cap5) · ?tiem=nguoi: cấp 4, bé Ngân trông tiệm, tự nhập hàng
//                        hàng mùa: ?tiem&thang=2 (Trung thu) · thang=6 (Tết) · thang=8 (mùa nóng) · ?tiem&thang=1&ngay=27 (đặt trước)
//   ?nha                 về Nhà mình ngay, có 50 triệu (bà Chín qua chào lần đầu) · ?nha=2: đồ trong nhà sẵn cấp 2 (0–4, cấp nhà chưa cho thì giữ cấp cao nhất được), không chào
//   ?sothu              Thú cưng Bước B1: Sổ thú cưng ghi sẵn 7 loài đủ mức sao (về Nhà mình, mở bảng tab Sổ) · =du đủ 23 loài ★★★ · =0 sổ trống
//   ?connho             Thú cưng Bước B3: con trong ?thu= là con nhỏ (mặc định ?thu cho con lớn) · =lon đủ 2 tháng, lớn liền (có câu khen)
//                        ví dụ ?thu=meo,cho,tho,corgi&connho · ?thu=meo:60,cho&connho=lon · thêm &trong xem trong nhà
//   ?dothu=tet          Thú cưng Bước B2: nhảy tới tháng của mùa đó, mọi con đang có mặc món mùa đó (tet / trungthu / noel / mua; về Nhà mình)
//                        ví dụ ?thu=meo,cho,tho,chim&dothu=noel · =mua&gio=10 · thêm &trong xem trong nhà
//   ?guinuoi=anh        Thú cưng Bước A: gửi bà Chín sẵn (mã như ?thu, nhiều con cách dấu phẩy; về Nhà mình) · =nhac gửi mèo cam 3 tháng chưa ghé, sang tháng bà nhắn
//                       · =day nhà cũ hết chỗ (mèo cam + chó ta ở nhà), bà đang giữ mèo Anh + chào mào
//   ?thu=meo,anh,chim    có sẵn thú cưng (mèo cam, mèo Anh, chào mào), về Nhà mình · ?thu=meo:60 đặt thân · ?thu=hoi: mèo cam theo về ngay
//                        tên tắt cho (chó ta), corgi, vet (vẹt xám), hoặc mã loài trong data/pets.js: ?thu=cho-husky,meo-xiem,sao-noi:60
//   ?xe=3                xe máy loại 3 (0–5, data/garage.js), về Nhà mình · thêm ,bagac / ,tai (xe chở hàng) · ,do (đủ phụ kiện)
//                        ,ngap · ,bien · ,cu · ,guong · ,muon: tình huống xe ngay (chết máy, biển đẹp, xe số cũ, bẻ gương, hỏi mượn tiền)
//                        ,oto: có ô tô cũ 4 chỗ gửi bãi đầu xóm (Bước 5C) · ,cobaoto: thêm Cô Ba gọi về chơi ngay (thử lái ô tô đón)
//   ?nguoilam            nhà phố + thuê dì Hai, chú Sáu (Bước 5C) · ?nguoilam=hai / =sau chỉ một người · =tet: dì Hai xin về quê ăn Tết ngay
//                        · =ung: dì Hai xin ứng lương ngay · kết hợp ?trong, ?vuon, ?gio=8 (giờ làm) · cá koi / cá rồng: ?thu=ca-koi,ca-rong
//   ?xe7c                ô tô 2–4 + tài xế + bảo vệ (Bước 7C): đủ ô tô theo chỗ đậu (bãi 1, biệt thự 2, siêu VIP 4), thuê anh Tài,
//                        chú Hùng (nếu biệt thự) · =mua: chưa có ô tô, 3 tỷ để thử mua · =vien: thêm "em bé chào đời" (anh Tài chở)
//                        · =trom: trộm vô nhà ngay · =coba: Cô Ba gọi về chơi ngay. Dùng kèm ?bietthu / ?sieuvip, ?gio=21 (bảo vệ), ?trong
//   ?thanhtuu            thành tựu (Bước 8C): về Nhà mình, 4,5 giây sau đạt "Nhà lên xu hướng" (hiện khung Thành tựu mới)
//                        · =nhieu: đạt 4 cái một lúc (khung gộp). Mở Quản lý → Thành tựu để xem. Kết hợp ?nhapho=3&thu=meo,cho,chim…
//   ?chuyen=trom         chuyện nhà mình (Bước 6) xảy ra ngay: trom (trộm; thêm ,camera / ,ket / ,cho để có an ninh, két, chó giữ nhà)
//                        · tiktok · bong (chung kết, tự có TV cấp 2) · thuy (thú biếng ăn, tự có mèo) · lac (chó sổng, tự có chó)
//                        · meode (mèo đẻ, tự có mèo cái) · vet (vẹt nói bậy, tự có vẹt + TV) · chuhai (chú Hai nói móc, mở Trọ Xanh)
//                        · talk (người thuê nhắc nhà mình) · vip (cắt cảnh Siêu VIP) · ban (âm tiền, thử nút Bán bớt đồ cuối tháng)
//                        ?thu=chuot: chuột cắn dây điện ngay · ?thu=thichim: ông Tám rủ thi chim ngay (tự có chào mào)
//                        ?thu=tho,rua (thỏ, rùa) · ?thu=chocon: anh Lộc cho chó con ngay · ?thu=ruahoi: bà Chín cho rùa ngay
//   ?trong               vào trong nhà (nhìn từ trên xuống, bản thử phòng khách), kết hợp ?nha=3, ?suanha, ?thu=meo
//   ?suanha              nhà đã sang tên + sửa xong (cấp 1, có gác lửng), về Nhà mình · ?suanha=dang: đang sửa (xong đầu tháng sau)
//                        ?suanha=ten: Cô Ba sang tên ngay · ?suanha=on: hàng xóm than ồn ngay · ?suanha=ngap: nước vô nhà ngay
//                        kết hợp ?nha=3 để có đồ cấp 3 (đồ gắn vào nhà chỉ mua được từ nhà cấp 1)
//   ?vuon                sân vườn (Bước 4), vào trong nhà: rau cấp 1, xoài, lu cá, chuồng gà · ?vuon=2: các món đó cấp 2
//                        ?vuon=rau:2,mai:2,ngoi:2,hoa:3 tự chọn món:cấp (rau cay hoa mai ho ngoi ga den loi; bỏ qua cấp nhà, số chỗ)
//                        thêm ,trai (cây ra trái, hỏi liền) · ,trom (con nít hái trộm xoài) · ,lat (lặt lá mai) · ,tet (mai lặt đúng ngày, báo Tết nở)
//                        kết hợp ?tiem (rau trứng lên kệ), ?thang=12 / thang=1 (tháng Chạp / Tết: xem mai), ?gio=20 (đèn sân), ?suanha (sân lát gạch)
//   ?nhapho              nhà phố 2 tầng đã xây xong (Bước 5), về Nhà mình · ?nhapho=dang: đang đập xây lại (xong đầu tháng sau)
//                        ?nhapho=xay: nhà cấp 1, mở nút Xây / Vay chị Hằng (kết hợp ?chuong=2), 120 triệu · ?nhapho=tangia: hỏi tiệc tân gia ngay
//                        ?nhapho=coba: Cô Ba gọi về chơi ngay · ?nhapho=o: Cô Ba đang ở nhà (3 ngày) · kết hợp ?trong, ?nha=2, ?gio=20
//                        Nhà 3 tầng (Bước 5B): ?nhapho=3 đã xây xong · ?nhapho=xay3: nhà phố 2 tầng, đã hết Chương 2, 200 triệu
//                        · ?nhapho=dang3: đang xây lầu 2 (xong đầu tháng sau) · ?nhapho=tangia3: nhà 3 tầng, hỏi tiệc tân gia ngay
//   ?bietthu             biệt thự sân vườn đã xây xong (Bước 7A), có hồ bơi, sân chơi, phòng giải trí, gym · ?bietthu=lo: nhà 3 tầng, 1,2 tỷ, mua lô đất
//                        ?bietthu=sang: lô đang sang tên (xong sau 1 ngày) · ?bietthu=xay: đã có lô, 700 triệu, mở nút Xây biệt thự
//                        ?bietthu=dang: đang xây biệt thự (cần cẩu) · ?bietthu=boi: hỏi mời cả dãy qua bơi ngay · ?bietthu=tangia: tiệc tân gia
//                        kết hợp ?trong (vào nhà), ?gio=20 (đèn, phòng giải trí sáng màu)
//   ?sieuvip             biệt thự siêu VIP xong (Bước 7B): hồ bơi vô cực, thang máy, tầng hầm · ?sieuvip=xay: biệt thự, 900 triệu, mở nút nâng cấp
//                        ?sieuvip=dang: đang nâng cấp (máy đào, giàn giáo) · ?sieuvip=tiec: hỏi tiệc hồ bơi sân thượng · ?sieuvip=tangia
//                        ?sieuvip=gieng: chưa lắp thang máy (giếng trống), đồ ít · kết hợp ?trong, ?xe=oto (ô tô dưới hầm), ?gio=19
//   ?huongdan            chạy hướng dẫn tháng đầu ngay (ván mới)
//   ?chidan              bật chỉ dẫn đúng lúc (chơi thử bằng tham số thì mặc định tắt), ví dụ ?chidan&gio=6.1
//   ?full                bật hết để thử: Chương 2, tầng 2, 200 triệu, uy tín khu phố 70, thân 60 với cả hẻm, Trọ Xanh mở, có thêm ×10, 9 giờ sáng
//                        (ghi thêm tham số khác để đổi, ví dụ ?full&khupho=30&tien=5000000)
// Phím ` (dưới Esc): bật/tắt bảng xem trạng thái. Trong Console gõ DTC.state để xem hết.
// CHỈ chạy trên máy làm game (localhost, 127.0.0.1, IP mạng nhà 192.168.x / 10.x để thử trên điện thoại, file://).
// Trên web (daytro.io.vn) bỏ qua hết tham số: người chơi gõ ?tien=... không có tác dụng; link có ?fbclid=... vẫn chơi bình thường.
(function () {
  const host = location.hostname;
  const DEV = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '' || /^(192\.168|10)\./.test(host);
  const all = new URLSearchParams(DEV ? location.search : '');
  // Chỉ giữ tham số thử nghiệm của game (tham số lạ như fbclid, utm_… không tính là đang thử)
  const KEYS = ['moi', 'seed', 'tien', 'thang', 'ngay', 'gio', 'nhanh', 'xaytang', 'tang2', 'chuong', 'doi', 'dacbiet', 'khupho', 'full', 'doithu',
    'sukien', 'kiot', 'huongdan', 'chidan', 'hui', 'tiem', 'ct', 'ks', 'ksbiz', 'nha', 'thu', 'xe', 'suanha', 'trong', 'vuon', 'nhapho', 'nguoilam', 'chuyen', 'bietthu', 'sieuvip', 'xe7c', 'thanhtuu', 'metro', 'tang3', 'santhuong', 'canho', 'nguoilamday', 'bonoithat', 'timkhach', 'chuhai', 'tuyen', 'day2', 'o', 'nguoi2', 'bando', 'sangten', 'bangiao', 'nhay', 'tienhai', 'xemtx', 'quanlygoi', 'khu', 'ql', 'than', 'omay', 'moigioi', 'cotmoc', 'guinuoi', 'sothu', 'dothu', 'connho', 'quan', 'capquan', 'rac', 'quannguoi', 'quanmet', 'lamthem', 'quanso', 'catgiam', 'ghiso', 'baocom', 'quantuan', 'chuyenquan', 'tinhquan', 'chilua', 'oghep', 'caplau', 'laurac', 'lauhu', 'lauluat', 'truonglau', 'tinhlau', 'daban', 'hopdong', 'cafe', 'cafekhach', 'ngoilau', 'capcafe', 'hangcafe', 'gacxep', 'lau', 'phong', 'cafenguoi', 'cafemet', 'cafeluat', 'tinhcafe', 'cafethue', 'cantin', 'cantinkhach', 'cantinsao', 'bandoi', 'capcantin', 'hangcantin', 'cantinnguoi', 'tinhcantin', 'chuoi', 'cantinmet', 'viecquan', 'santoi', 'caproof', 'roofmua', 'roofbong', 'roofnguoi', 'roofmet', 'tinhroof', 'banday', 'quanoc', 'ockhach', 'ocvo', 'capoc', 'ocban', 'ocmua', 'ocnguoi', 'ococ', 'ocnhap', 'ocmenu', 'ocnguoilam', 'chumet', 'chunghi', 'oclamthem', 'ocluat', 'ocso', 'ocson', 'ocnghi', 'tinhoc', 'ocveso', 'chuve', 'viecoc'];
  const q = new URLSearchParams();
  for (const [k, v] of all) if (KEYS.includes(k)) q.append(k, v);
  const num = k => (q.has(k) && q.get(k) !== '' ? Number(q.get(k)) : null);

  DTC.Dev = {
    dev: DEV,
    params: {
      moi: q.has('moi') || q.has('seed'),
      seed: num('seed'),
      tien: num('tien'),
      thang: num('thang'),
      ngay: num('ngay'),
      gio: num('gio'),
      nhanh: q.has('nhanh'),
      xaytang: q.has('xaytang'),
      tang2: q.has('tang2'),
      tang3: q.has('tang3') ? q.get('tang3') || 'xong' : null,
      santhuong: q.has('santhuong') ? Number(q.get('santhuong') || 1) : null,
      canho: q.has('canho') ? q.get('canho') || 'xong' : null,
      nguoilamday: q.has('nguoilamday') ? q.get('nguoilamday') || 'all' : null,
      bonoithat: q.has('bonoithat') ? q.get('bonoithat') || 'all' : null,
      timkhach: q.has('timkhach') ? q.get('timkhach') || 'co' : null,
      chuhai: q.has('chuhai') ? q.get('chuhai') || 'kiot' : null,
      tuyen: q.has('tuyen') ? q.get('tuyen') || 'tiem' : null,
      chuong: num('chuong'),
      doi: q.has('doi'),
      dacbiet: q.has('dacbiet') ? (q.get('dacbiet') || '').split(',').filter(Boolean) : null,
      khupho: q.has('khupho') ? (q.get('khupho') === '' ? -1 : Number(q.get('khupho'))) : null,
      full: q.has('full'),
      doithu: q.has('doithu'),
      sukien: q.get('sukien'),
      metro: q.has('metro') ? q.get('metro') || 'thicong' : null,
      kiot: q.has('kiot') ? q.get('kiot') || '' : null,
      huongdan: q.has('huongdan'),
      chidan: q.has('chidan'),
      hui: q.has('hui') ? q.get('hui') || '' : null,
      tiem: q.has('tiem') ? q.get('tiem') || '' : null,
      ct: q.has('ct') ? (q.get('ct') || 'bien,xe,angten').split(',').filter(Boolean) : null,
      ks: q.has('ks') ? (q.get('ks') || '').split(',').filter(Boolean) : null,
      ksbiz: q.get('ksbiz'),
      nha: q.has('nha') ? q.get('nha') || '' : null,
      thu: q.has('thu') ? (q.get('thu') || 'meo').split(',').filter(Boolean) : null,
      connho: q.has('connho') ? q.get('connho') || '' : null,
      dothu: q.has('dothu') ? q.get('dothu') || 'tet' : null,
      sothu: q.has('sothu') ? q.get('sothu') || '7' : null,
      guinuoi: q.has('guinuoi') ? (q.get('guinuoi') || 'meo').split(',').filter(Boolean) : null,
      xe: q.has('xe') ? (q.get('xe') || '2').split(',').filter(Boolean) : null,
      suanha: q.has('suanha') ? q.get('suanha') || '' : null,
      trong: q.has('trong'),
      vuon: q.has('vuon') ? (q.get('vuon') || '').split(',').filter(Boolean) : null,
      nhapho: q.has('nhapho') ? q.get('nhapho') || '' : null,
      nguoilam: q.has('nguoilam') ? q.get('nguoilam') || '' : null,
      xe7c: q.has('xe7c') ? q.get('xe7c') || '' : null,
      bietthu: q.has('bietthu') ? q.get('bietthu') || '' : null,
      sieuvip: q.has('sieuvip') ? q.get('sieuvip') || '' : null,
      thanhtuu: q.has('thanhtuu') ? q.get('thanhtuu') || '' : null,
      chuyen: q.has('chuyen') ? (q.get('chuyen') || 'trom').split(',').filter(Boolean) : null,
      day2: q.has('day2') ? q.get('day2') || 'dh' : null,
      quan: q.has('quan') ? q.get('quan') || 'co' : null,
      cafe: q.has('cafe') ? q.get('cafe') || 'co' : null,
      cantin: q.has('cantin') ? q.get('cantin') || 'co' : null,
      cantinkhach: num('cantinkhach'),
      cantinsao: num('cantinsao'),
      hangcantin: q.has('hangcantin') ? +q.get('hangcantin') || 3 : null,
      capcantin: q.has('capcantin') ? (q.get('capcantin') === 'max' ? 99 : +q.get('capcantin') || 1) : null,
      bandoi: q.has('bandoi'),
      cafekhach: num('cafekhach'),
      capcafe: q.has('capcafe') ? (q.get('capcafe') === 'max' ? 99 : +q.get('capcafe') || 1) : null,
      hangcafe: q.has('hangcafe') ? +q.get('hangcafe') || 3 : null,
      gacxep: q.has('gacxep'),
      lau: q.has('lau') ? q.get('lau') || '1' : null,
      phong: q.has('phong') ? q.get('phong') || '1' : null,
      cafenguoi: q.has('cafenguoi') ? q.get('cafenguoi') || '1' : null,
      cantinnguoi: q.has('cantinnguoi') ? q.get('cantinnguoi') || '1' : null,
      cantinmet: q.has('cantinmet') ? +(q.get('cantinmet') || 80) : null,
      tinhcantin: q.get('tinhcantin'),
      santoi: q.has('santoi') ? q.get('santoi') || 'co' : null,
      tinhroof: q.get('tinhroof'),
      quanoc: q.has('quanoc') ? q.get('quanoc') || 'co' : null, ockhach: num('ockhach'), ocvo: num('ocvo'), capoc: q.has('capoc') ? q.get('capoc') || 'max' : null, ocban: num('ocban'), ocmua: q.has('ocmua'), ocnguoi: num('ocnguoi'), ococ: q.get('ococ'), ocnhap: q.get('ocnhap'), ocmenu: q.get('ocmenu'),
      ocnguoilam: q.has('ocnguoilam') ? q.get('ocnguoilam') || '1' : null, chumet: q.has('chumet') ? +(q.get('chumet') || 80) : null, chunghi: q.has('chunghi'), oclamthem: q.has('oclamthem'),
      ocluat: q.get('ocluat'), ocso: num('ocso'), ocson: q.has('ocson'), ocnghi: num('ocnghi'), tinhoc: q.get('tinhoc'), viecoc: q.get('viecoc'), ocveso: q.has('ocveso') ? q.get('ocveso') || '1' : null, chuve: q.has('chuve'),
      caproof: q.has('caproof') ? q.get('caproof') || 'max' : null,
      roofmua: q.has('roofmua') ? q.get('roofmua') || '18.3' : null,
      roofbong: q.has('roofbong'),
      roofnguoi: q.has('roofnguoi') ? q.get('roofnguoi') || '1' : null,
      roofmet: num('roofmet'),
      chuoi: q.has('chuoi') ? q.get('chuoi') || '1' : null,
      viecquan: q.get('viecquan'),
      cafemet: q.has('cafemet') ? +(q.get('cafemet') || 80) : null,
      cafeluat: q.get('cafeluat'),
      tinhcafe: q.get('tinhcafe'),
      cafethue: q.get('cafethue'),
      ngoilau: q.has('ngoilau'),
      capquan: q.has('capquan') ? q.get('capquan') || 'max' : null,
      rac: q.has('rac') ? q.get('rac') || '6' : null,
      quannguoi: q.has('quannguoi') ? q.get('quannguoi') || '1' : null,
      quanmet: q.has('quanmet') ? +(q.get('quanmet') || 80) : null,
      lamthem: q.has('lamthem'),
      quanso: q.has('quanso') ? +(q.get('quanso') || 3000000) : null,
      catgiam: q.has('catgiam'),
      ghiso: q.get('ghiso'),
      baocom: q.has('baocom'),
      quantuan: q.has('quantuan') ? +(q.get('quantuan') || 40) : null,
      chuyenquan: q.get('chuyenquan'),
      tinhquan: q.get('tinhquan'),
      chilua: q.has('chilua') ? q.get('chilua') || 'hoi' : null,
      daban: num('daban'),
      oghep: q.has('oghep') ? q.get('oghep') || 'co' : null,
      caplau: q.get('caplau'),
      laurac: q.get('laurac'), lauhu: q.get('lauhu'), lauluat: q.get('lauluat'), truonglau: q.has('truonglau') ? q.get('truonglau') || '1' : null, tinhlau: q.get('tinhlau'),
      hopdong: q.has('hopdong') ? q.get('hopdong') || 'hoi' : null,
      o: q.get('o'),
      nguoi2: num('nguoi2'),
      bando: q.has('bando'),
      sangten: q.has('sangten') ? q.get('sangten') || 'dh' : null,
      banday: q.has('banday') ? q.get('banday') || 'dh' : null,
      nhay: q.has('nhay'), tienhai: q.has('tienhai'), xemtx: q.has('xemtx'),
      quanlygoi: q.has('quanlygoi') ? q.get('quanlygoi') || 'goi' : null,
      khu: q.get('khu'), ql: q.has('ql'), omay: q.has('omay') ? q.get('omay') || 'mo' : null, moigioi: q.has('moigioi') ? q.get('moigioi') || 'hoi' : null, cotmoc: q.has('cotmoc') ? q.get('cotmoc') || 'trum' : null, than: q.has('than') ? Number(q.get('than')) : null,
      bangiao: q.has('bangiao') ? q.get('bangiao') || 'dh' : null,
    },
    get testing() { return [...q.keys()].length > 0; },

    // main.js gọi sau khi đã có ván (mới hoặc tải)
    apply() {
      const p = this.params, s = DTC.state, T = DTC.CONFIG.time;
      if (this.testing) DTC.Save.enabled = false;
      if (p.full) {                                   // bật hết (tham số ghi riêng thì giữ của bạn)
        if (p.chuong === null) p.chuong = 2;
        if (p.tien === null) p.tien = 200000000;
        if (p.khupho === null) p.khupho = 70;
        if (p.gio === null) p.gio = 9;
        p.tang2 = true; p.nhanh = true;
        if (!p.doithu) p.moTroXanh = true;
      }
      if (p.quanlygoi) {                              // Chương 4 Bước 3B: dãy hai Làng Đại Học có người, mình đứng hẻm 47
        if (!p.day2) p.day2 = 'dh';
        if (!p.nguoi2) p.nguoi2 = 4;
        if (!p.o) p.o = p.quanlygoi === 'tuyen' ? p.day2 : 'hem47';
        if (p.quanlygoi === 'ngan' && p.tiem === null) p.tiem = 'nguoi';
      }
      if (p.khu) {                                    // Chương 4 Bước 4B: tình huống khu
        const x = DTC.data.situations.find(y => y.id === p.khu);
        if (x && x.area) { p.day2 = x.area; if (!p.nguoi2) p.nguoi2 = 5; }
      }
      if (p.quan) {                                   // quán theo khu (KICH-BAN-QUAN.md): có dãy KCN, đứng ở KCN
        p.day2 = 'kcn'; if (!p.nguoi2) p.nguoi2 = 6; p.chuong = 4;
        if (p.gio === null) p.gio = p.quan === 'moi' ? 9 : 10.8;
        if (p.ngay === null && p.quan === 'moi') p.ngay = 5;
      }
      if (p.cantin) {                                 // căn tin văn phòng (Bước 7A): có dãy Phố TT, đứng ở Phố TT, ngày thường
        p.day2 = 'tt'; if (!p.nguoi2) p.nguoi2 = 4; p.chuong = 4;
        if (p.gio === null) p.gio = p.cantin === 'moi' || p.cantin === 'chuathan' ? 9 : p.santoi && p.santoi !== 'hoi' && p.santoi !== 'xay' ? 18 : 11.4;
        if (p.chuoi === 'km') { if (p.thang === null) p.thang = 9; if (p.ngay === null) p.ngay = 3; }   // tháng 9 của ván = tháng 4 lịch
        if (p.ngay === null) p.ngay = p.cantin === 'moi' || p.cantin === 'chuathan' ? 5 : 8;
      }
      if (p.quanoc) {                                 // quán ốc chú Hai: có Trọ Xanh (cùng hẻm), đứng hẻm 47 (=tx đứng Trọ Xanh)
        p.day2 = 'tx'; if (!p.nguoi2) p.nguoi2 = 4; p.chuong = 4; if (!p.o && p.quanoc !== 'tx') p.o = 'hem47';
        if (p.gio === null) p.gio = p.quanoc === 'hoi' ? 9 : p.quanoc === 'khuya' ? 22.5 : p.quanoc === 'co' || p.quanoc === 'thue' ? 18.5 : 19;
        if (p.ngay === null) p.ngay = 6;
      }
      if (p.cafe) {                                   // cà phê sách (Bước 6A): có dãy Làng ĐH, đứng ở Làng ĐH
        p.day2 = 'dh'; if (!p.nguoi2) p.nguoi2 = 5; p.chuong = 4;
        if (p.gio === null) p.gio = p.cafe === 'moi' ? 9 : 14;
        if (p.ngay === null && p.cafe === 'moi') p.ngay = 5;
        if (p.cafethue === 'hat') { if (p.ngay === null) p.ngay = 6; if (p.gio === null || p.gio === 14) p.gio = 18.3; }
        if (p.cafethue && p.ngay === null) p.ngay = 7;
      }
      if (p.cotmoc) { if (!p.day2) p.day2 = 'dh'; if (!p.nguoi2) p.nguoi2 = 4; if (!p.o) p.o = 'hem47'; p.chuong = 4; }
      const spArea = (p.dacbiet || []).map(id => DTC.Specials.data(id)).filter(d => d && d.area);   // Chương 4 Bước 5A: người đặc biệt theo khu
      if (spArea.length) { if (!p.day2) p.day2 = spArea[0].area; if (!p.nguoi2) p.nguoi2 = 2; }
      if (p.banday) { const [id, v] = String(p.banday).split(':'); p.bandayId = id || 'dh'; p.bandayV = v || ''; p.chuong = 4; }
      if ((p.sangten || p.bangiao || p.xemtx || p.quanlygoi || p.khu || spArea.length || p.omay || p.moigioi) && !p.chuong) p.chuong = 4;
      if (p.tien !== null) s.money = p.tien;
      if (p.thang !== null) s.time.m = DTC.util.clamp(p.thang - 1, 0, T.months - 1);
      if (p.ngay !== null) s.time.day = DTC.util.clamp(p.ngay, 1, T.daysPerMonth);
      if (p.gio !== null) s.time.t = DTC.util.clamp((p.gio - T.dayFrom) / (T.dayTo - T.dayFrom), 0, 0.999);
      if (p.nhanh) T.speeds.push(10);
      if (p.xaytang) s.flags.xayTang = true;
      if (p.doi) DTC.Life.boost = 8;
      if (p.chuong >= 2 && s.chapter.n < p.chuong) {
        DTC.Chapters.jump(p.chuong);
        s.viewing.list = s.viewing.list.filter(v => v.arrived);         // người xem mới theo kiểu người của chương
        DTC.Viewing.batch();
      }
      if (p.santhuong && !p.tang3) p.tang3 = 'xong';
      if (p.canho && s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); p.tang2 = true; }
      if (p.canho) p.tang2 = true;
      if (p.tuyen && p.tuyen !== 'tiem' && p.tuyen !== 'tim' && s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); }
      if (p.tuyen && p.tiem === null) p.tiem = 'cap2';
      if (p.nguoilamday && s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); }
      if ((p.bonoithat || p.timkhach) && s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); }
      if (p.bonoithat || p.timkhach) p.tang2 = true;
      if (p.timkhach === 'ga') p.metro = 'chay';
      if (p.timkhach === 'troxanh') { p.metro = p.metro || 'chaythu'; p.moTroXanh = true; }
      if (p.chuhai) {
        if (s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); }
        p.moTroXanh = true;
        if (p.chuhai === 'kiot' || p.chuhai === 'hoa') p.kiot = p.kiot || 'banh-mi';
      }
      if (p.tang3) {                                  // Chương 3: tầng 3 (có tầng 2 trước)
        if (s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); }
        p.tang2 = true;
        if (s.hood && s.hood.rep < 50) s.hood.rep = 50;
      }
      if (p.tang2 && !s.built.tang2) { DTC.House.addBuilt('tang2', { durability: 100, rent: 1700000 }); DTC.Viewing.batch(['P5', 'P6', 'P7', 'P8']); }
      if (p.tang3 === 'xong' && !s.built.tang3) { DTC.House.addBuilt('tang3', { durability: 100, rent: 1800000 }); DTC.Viewing.batch(['P9', 'P10', 'P11', 'P12']); }
      if (p.tang3 === 'xay' || p.tang3 === 'giay') s.construction = { key: 'tang3', stage: p.tang3 === 'xay' ? 'thiCong' : 'giayPhep', untilM: s.time.m + (p.tang3 === 'xay' ? 2 : 1), loan: false };
      if (p.canho) {                                  // căn hộ mini P6–7
        const at = () => DTC.state.time.day + DTC.state.time.t + 0.05;
        for (const id of ['P6', 'P7']) { const r = DTC.House.get(id); if (r.tenant) DTC.Tenants.remove(r.tenant, 'debug'); }
        s.money = Math.max(s.money, 60000000);
        DTC.Apts.merge('P6', 'P7');
        const x = DTC.Apts.get('P6'), r6 = DTC.House.get('P6');
        r6.levels['lam-mat'] = 2; r6.levels['nuoc-nong'] = 1;
        if (p.canho !== 'xay') { x.stage = 'done'; DTC.Viewing.batch(['P6']); }
        const live = type => {                        // cho một người kiểu type ở căn hộ
          s.viewing.list = s.viewing.list.filter(v => v.room !== 'P6');
          DTC.Viewing.batch(['P6']);
          const v = s.viewing.list.find(o => o.room === 'P6');
          v.type = type; v.look = DTC.Looks.random(type, Math.random, v.gender);
          if (type === 'gia-dinh') v.call = 'nhà ' + (v.gender === 'nam' ? 'anh ' : 'chị ') + v.name;
          if (type === 'nuoc-ngoai') { v.name = 'Tom'; v.call = 'anh Tom'; }
          return DTC.Viewing.accept(v, 'P6', DTC.House.fairPrice('P6'), true, 0);
        };
        if (p.canho === 'o' || p.canho === 'sinhnhat') { const t = live('gia-dinh'); if (p.canho === 'sinhnhat') setTimeout(() => DTC.Situations.schedule('ch-sinh-nhat', t.id, null, at()), 200); }
        if (p.canho === 'giayto') { const t = live('nuoc-ngoai'); setTimeout(() => DTC.Situations.schedule('ch-giay-to', t.id, null, at()), 200); }
        if (p.canho === 'chuyen') {
          const t = DTC.Tenants.list().find(o => !DTC.Apts.get(o.room) && o.id !== 'bac-sau') ;
          if (t) { t.married = true; t.stage = { id: 'thangChuc', from: s.time.m }; setTimeout(() => DTC.Situations.schedule('ch-chuyen', t.id, null, at()), 200); }
        }
        if (p.canho === 'tach') { x.idle = 2; s.apts.tach = 'P6'; setTimeout(() => DTC.Situations.schedule('ch-tach', null, null, at()), 200); }
      }
      if (p.nguoilamday) {                            // người làm dãy trọ (Chương 3 Bước 5)
        const v = p.nguoilamday, at = () => DTC.state.time.day + DTC.state.time.t + 0.05;
        const OLD = { phat: 'quanly', bon: 'tho', ut: 'don', khanh: 'baove' }, want = /^[a-z,]+$/.test(v) ? v.split(',').map(id => OLD[id] || id) : [];
        const ids = want.length && want.every(id => DTC.Staff.info(id)) ? want : ['quanly', 'tho', 'don', 'baove'];
        for (const id of ids) DTC.Staff.hire(id);
        if (v === 'bieng') for (const id of ids) s.staff.list[id].mood = 'bieng';
        const sched = id => setTimeout(() => DTC.Situations.schedule(id, null, null, at()), 200);
        if (v === 'tangluong') { s.staff.list.quanly.since = s.time.m - 6; s.staff.ask = 'quanly'; sched('nl-tang-luong'); }
        if (v === 'ngugat') { s.staff.list.baove.mood = 'bieng'; sched('nl-ngu-gat'); }
        if (v === 'phatre') { s.staff.re = { khach: 'chị Lan', phong: 'P3', gia: 1800000 }; s.staff.reDone = true; sched('nl-phat-re'); }
        if (v === 'tet') sched('nl-thuong-tet');
      }
      if (p.bonoithat) {                              // bộ nội thất (Chương 3 Bước 6)
        const v = p.bonoithat, F = DTC.Furnish, one = DTC.data.furnish.sets.find(x => x.id === v);
        const plan = one ? {} : { P1: 'toi-gian', P2: 'vintage', P3: 'pastel', P4: 'gaming', P5: 'gia-dinh', P6: 'tien-loi', P7: 'livestream', P8: 'cay-xanh', P9: 'dong-duong' };
        if (one) for (const r of s.rooms) plan[r.id] = v;
        if (v === 'streamer') {                       // P4 streamer ở phòng gaming, P3 bác hưu trí sát vách
          for (const [id, type] of [['P4', 'streamer'], ['P3', 'huu-tri']]) {
            const r = DTC.House.get(id); if (!r) continue;
            if (r.tenant) DTC.Tenants.remove(r.tenant, 'debug');
            s.viewing.list = s.viewing.list.filter(o => o.room !== id);
            DTC.Viewing.batch([id]);
            const o = s.viewing.list.find(x => x.room === id);
            if (!o) continue;
            o.type = type; o.look = DTC.Looks.random(type, Math.random, o.gender);
            if (type === 'huu-tri') o.call = 'bác ' + o.name;
            DTC.Viewing.accept(o, id, DTC.House.fairPrice(id), true, 0);
          }
          s.shared.wifi = { level: 3, since: s.time.m };
        }
        s.money = Math.max(s.money, 80000000);
        for (const [id, set] of Object.entries(plan)) if (DTC.House.get(id)) F.buy(id, set);
      }
      if (p.timkhach) {                               // tìm khách (Chương 3 Bước 6)
        const v = p.timkhach;
        s.money = Math.max(s.money, 10000000);
        if (v === 'bang' || v === 'ga') DTC.Ads.buySign();
        if (v === 'giam') { DTC.Ads.togglePromo('P5'); DTC.Ads.togglePromo('P6'); }
        if (v === 'tram') s.rep = 2.5;
      }
      if (p.santhuong) {
        s.shared['san-thuong'] = { level: Math.min(3, p.santhuong), since: s.time.m };
        DTC.Reputation.recalc();
        if (p.santhuong >= 3) {                       // đủ người cho tình huống nhậu: hẹn liền
          setTimeout(() => {
            const host = DTC.Tenants.list().find(t => !['huu-tri', 'gia-dinh'].includes(t.type));
            if (host) DTC.Situations.schedule('t3-nhau', host.id, null, DTC.state.time.day + DTC.state.time.t + 0.05);
          }, 200);
        }
      }
      if (p.dacbiet) {
        DTC.Specials.fast = true;
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        for (const id of p.dacbiet) { const d = DTC.Specials.data(id); if (d && !d.area) DTC.Specials.arrive(d); }
      }
      if (p.khupho !== null) {
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        DTC.Hood.start();
        if (p.khupho >= 0) s.hood.rep = p.khupho;
        s.hood.met = true;
        for (const pl of DTC.Hood.places()) { s.hood.next[pl.id] = 0; if (p.full) s.hood.close[pl.id] = 60; }
        DTC.Hood.day();
      }
      if (p.doithu || p.moTroXanh) {
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        DTC.Rival.fast = !!p.doithu;
        DTC.Rival.openNow();
        if (p.timkhach === 'troxanh') s.rival.openM -= 10;   // qua 2 tháng khai trương: thấy băng rôn "GẦN GA"
      }
      if (p.omay) {                                   // Chương 4 Bước 5B: Ổ Mây mở ở Trọ Xanh (=hoa đã hợp tác · =khai / live / hoptac tình huống chị Diễm hiện liền · =cho: chú Hai giữ chờ mình, đầu tháng sau Ổ Mây mở · =goi: đã sang lại Trọ Xanh, chú Hai gọi)
        const R = DTC.Rival, r = s.rival, v = p.omay;
        if (v === 'goi') { r.open = false; r.sold = true; r.soldM = s.time.m - 1; DTC.data.rival.om.haiCall.chance = 1; setTimeout(() => R.ch4Month(), 900); }
        else if (v === 'cho') { R.openNow(); s.flags.troXanh = 'giu'; s.chapter.startM = s.time.m - DTC.data.rival.om.openAt + 1; }
        else {
          R.openNow();
          R.omOpen();
          if (v === 'hoa') r.mode = 'hoa';
          const sid = { khai: 'om-khai-truong', live: 'om-livestream', hoptac: 'om-hop-tac' }[v];
          s.sit.queue = s.sit.queue.filter(q => !/^tx-/.test(q.id) && !(sid && /^om-/.test(q.id)));
          if (sid) DTC.Situations.schedule(sid, null, null, s.time.day + s.time.t + 0.05);
          if (v !== 'mo') r.openM -= 3;                     // qua khai trương: khỏi băng rôn
        }
      }
      if (p.moigioi) {                                // Chương 4 Bước 6A: anh Quân hỏi mua (=ban Cô Ba gọi liền · =lai hỏi lần cuối liền)
        const M = DTC.Milestone, v = p.moigioi, at = s.time.day + s.time.t + 0.05;
        s.events.done['c4-moi-gioi'] = s.time.m;
        s.sit.queue = s.sit.queue.filter(q => !/^c4-(vay|moi-gioi)/.test(q.id));
        if (v === 'ban') { M.ask(1); M.answer('ban'); DTC.Situations.schedule('c4-ban-hut-coba', null, null, at); }
        else if (v === 'lai') { M.ask(1); M.answer('cho'); DTC.Situations.schedule('c4-moi-gioi-2', null, null, at); }
        else DTC.Situations.schedule('c4-moi-gioi', null, null, at);
      }
      if (p.metro) {                                  // Chương 3: metro thi công / tuyến trên cảnh
        if (s.chapter.n < 3) { DTC.Chapters.jump(3); s.viewing.list = s.viewing.list.filter(v => v.arrived); DTC.Viewing.batch(); }
        const ev = s.events, back = { thicong: 0, mt: 1, khoicong: 0, tru: 2, dam: 4, xong: 6, chaythu: 9, moigioi: 9, chay: 11, tanggia: 11 }[p.metro] || 0;
        s.chapter.startM = s.time.m - back;
        ev.done['metro-thi-cong'] = s.chapter.startM;
        if (p.metro === 'khoicong') DTC.Situations.schedule('ev-metro-thi-cong', null, null, s.time.day + s.time.t + 0.05);
        else {
          DTC.state.sit.queue = DTC.state.sit.queue.filter(x => x.id !== 'ev-metro-thi-cong');
          if (back < 6) DTC.BigEvents.effect({ event: 'metroThiCong' });
          else { ev.done['metro-xong'] = s.time.m; DTC.BigEvents.effect({ event: 'metroXong' }); }
        }
        if (p.metro === 'mt') DTC.BigEvents.planSits(1, true);
        if (back >= 11) { ev.done['metro-chay'] = s.time.m; DTC.BigEvents.effect({ event: 'metroChay' }); }
        const now = s.time.day + s.time.t + 0.05;
        if (p.metro === 'moigioi') { ev.done['metro-moi-gioi'] = s.time.m; DTC.Situations.schedule('mt-moi-gioi', null, null, now); }
        if (p.metro === 'tanggia') {                   // người ở lâu trả giá cũ: hạ giá một người cho chắc có người trả thấp
          ev.done['metro-tang-gia'] = s.time.m;
          const t = DTC.Tenants.list().find(x => !DTC.Contracts.active(x) && x.leavingAt == null);
          if (t && !DTC.BigEvents.underpaid(t)) t.rent = Math.round(DTC.House.fairPrice(t.room, true) * 0.75 / 10000) * 10000;
          if (t) DTC.Situations.schedule('mt-tang-gia', t.id, null, now);
        }
      }
      if (p.sukien) {
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        const id = { ngap: 'ev-ngap', matdien: 'ev-mat-dien', metrotin: 'ev-metro-tin', thicong: 'ev-metro-thi-cong', metrochay: 'ev-metro-chay', moduong: 'ev-mo-duong' }[p.sukien];
        if (id) DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.05);
        if (p.sukien === 'conghep') {
          if (s.chapter.n < 4) DTC.Chapters.jump(4);
          DTC.BigEvents.effect({ event: 'moDuong' });
        }
      }
      if (p.kiot !== null) {                          // ki-ốt mặt bằng: cải tạo xong, có người hỏi thuê (hoặc có sẵn tiệm)
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        const K = DTC.Kiosk, k = s.kiosk, t0 = s.time.day + s.time.t;
        k.met = true;
        if (k.stage === 'none' && !(DTC.House.get(DTC.data.kiosk.room) || {}).tenant) { s.money += DTC.data.kiosk.cost; K.build(); }
        if (k.stage === 'build') { k.stage = 'empty'; k.apps = []; }
        const type = DTC.data.kiosk.shops.find(x => x.id === p.kiot);
        if (type && k.stage === 'empty') {
          const a = K.makeApp(t0);
          Object.assign(a, { type: type.id, intro: DTC.data.kiosk.intro[type.id], look: DTC.Looks.random(DTC.data.kiosk.ownerLook[type.id], DTC.util.random, a.gender) });
          K.accept(a, K.fair(), 12);
        } else if (k.stage === 'empty') { K.batch(); k.apps.forEach((a, i) => { a.arrive = t0 + 0.05 + i * 0.3; }); }
        if (k.shop) {
          if (p.ksbiz) k.shop.biz = p.ksbiz;
          if ((p.ks || []).includes('no-don')) k.shop.owed = k.shop.rent;
          (p.ks || []).forEach((id, i) => {
            const bad = DTC.Tenants.list().filter(t => K.effect(k.shop.type, k.shop.trait, t).some(x => x.v < 0));
            const who = id === 'phan-nan' ? (bad[0] || DTC.Tenants.list()[0] || {}).id : null;
            DTC.Situations.schedule('ks-' + id, who || null, null, t0 + 0.05 + i * 0.15);
          });
        }
      }
      if (p.chuhai) {                                 // chú Hai Chương 3 (Bước 7)
        const v = p.chuhai, r = s.rival, now = () => DTC.state.time.day + DTC.state.time.t + 0.05;
        r.openM = s.time.m - 12; r.ch3 = {};
        for (const c of DTC.data.rival.chain) r.chain[c.sit] = r.openM;          // chuỗi Chương 2 coi như xong
        s.sit.queue = s.sit.queue.filter(x => !/^tx-/.test(x.id));
        r.mode = ['hoa', 'caphe', 'sanghoa'].includes(v) ? 'hoa' : ['review', 'ban'].includes(v) ? 'canh' : 'chua';
        if (r.mode === 'hoa') r.rel = 5;
        if (v === 'ban') r.rel = -7;
        const back = { kiot: 4, hoa: 4, review: 9, caphe: 8, sang: 10, sanghoa: 10, ban: 10 }[v] || 4;
        s.chapter.startM = s.time.m - back;
        if (v === 'kiot') { r.ch3.kiot = { type: s.kiosk.shop ? s.kiosk.shop.type : 'banh-mi', m: s.time.m }; setTimeout(() => DTC.Situations.schedule('tx-kiot', null, null, now()), 200); }
        else if (v === 'hoa' || v === 'ban') DTC.Rival.ch3Month();
        else {
          r.ch3.kiot = { type: 'toc-nail', m: s.time.m - 3 };
          const id = { review: 'tx-review-war', caphe: 'tx-ca-phe', sang: 'tx-sang-lai', sanghoa: 'tx-sang-lai' }[v];
          if (id) { r.ch3[{ review: 'war', caphe: 'caPhe' }[v] || 'sang'] = s.time.m; setTimeout(() => DTC.Situations.schedule(id, null, null, now()), 200); }
        }
      }
      if (p.ct) {                                     // cho thuê chỗ trống: người hỏi tới ngay, hoặc thuê sẵn
        const SP = DTC.Spots, t0 = s.time.day + s.time.t;
        if (p.ct.includes('thue')) {
          for (const d of DTC.data.spots.list) {
            const k = d.id === 'bien' ? d.offers.find(o => o.id === 'co-lien') : d.offers[0];
            s.spots[d.id].offer = { kind: k.id, price: k.price, look: SP.makeLook(k) };
            SP.accept(d.id);
          }
        } else p.ct.forEach((id, i) => {
          const d = SP.def(id), x = s.spots[id];
          if (!d || x.cur) return;
          const k = DTC.util.pick(d.offers);
          x.offer = { kind: k.id, price: k.price, look: SP.makeLook(k) };
          x.next = s.time.m;
          DTC.Situations.schedule('ct-' + id, null, null, t0 + 0.05 + i * 0.15);
        });
      }
      if (p.hui !== null) {                           // chơi hụi: cô Tư rủ ngay / đã vô dây / tin đồn ngay
        const Hu = DTC.Hui, t0 = s.time.day + s.time.t;
        if (p.hui === '') { s.hui.next = 999; DTC.Situations.schedule('hui-moi', null, null, t0 + 0.05); }
        else {
          Hu.join(p.hui === 'be' ? 500000 : Number(p.hui) || 500000);
          if (p.hui === 'be') { const l = s.hui.line; l.risk = true; l.rumored = true; s.hui.rumorText = DTC.data.hui.rumors[0]; l.paid = 3; DTC.Situations.schedule('hui-tin-don', null, null, t0 + 0.05); }
        }
      }
      if (p.tiem !== null) {                          // tiệm tạp hoá: mở sẵn, đầy kệ / hết hàng / khách đông
        s.shop.open = true;
        s.shop.stock = {}; s.shop.lots = {};
        const lv = /^cap([1-5])$/.exec(p.tiem);                  // ?tiem=cap3: tiệm cấp 3 · ?tiem=nguoi: cấp 4 + bé Ngân trông, tự nhập hàng
        if (lv) s.shop.lvl = +lv[1];
        if (p.tiem === 'nguoi') { s.shop.lvl = 4; s.shop.total.n = 400; DTC.Shop.hire(); }
        if (p.tiem === 'cap1' || p.tiem === '') s.shop.total.n = 70;   // đủ khách nâng cấp 2
        if (p.tiem !== 'het') for (const x of DTC.Shop.items) DTC.Shop.add(x.id, DTC.Shop.capOf(x.id));
        if (p.tiem === 'dong') DTC.data.shop.customers.base = 14;
        if (p.tiem === 'hoi') { const D = DTC.data.shop; D.customers.base = 10; D.tenantChance = 0.9; D.credit.chance = 1; D.prices.thuong.haggle = 0.5; }
        if (p.tuyen) {                                // tìm người làm (KICH-BAN-TUYEN-NGUOI.md): người xin việc tới liền
          if (s.shop.lvl < 2) s.shop.lvl = 2;
          const H = DTC.Hire, m = s.time.m, at = () => s.time.day + s.time.t + 0.05, one = ['lenbac', 'hoc', 'gianh', 'chau', 'buon'].includes(p.tuyen);
          if (one) setTimeout(() => {
            const put = t => { const c = H.debugAdd('tiem', t); H.take(c.pid, null, p.tuyen === 'buon'); return DTC.Shop.staff; };
            if (p.tuyen === 'lenbac') { const x = put(1); x.since = x.lvM = m - 6; H.ask('tn-len-bac', { role: 'tiem' }, at()); }
            if (p.tuyen === 'hoc') { const x = put(0); x.since = x.lvM = m - 2; H.ask('tn-hoc-nghe', { role: 'tiem' }, at()); }
            if (p.tuyen === 'gianh') { const x = put(2); x.since = m - 7; Object.assign(s.rival, { open: true, openM: m - 6, mode: 'canh' }); x.poached = true; H.ask('tn-bi-gianh', { role: 'tiem' }, at()); }
            if (p.tuyen === 'chau') { s.hood.rep = Math.max(s.hood.rep, 60); DTC.data.hire.refer.chance = 1; s.hire.met.ngan = true; H.startHunt('tiem', 'quen'); s.hire.hunts.tiem.at = [H.now() + 0.05]; }
            if (p.tuyen === 'buon') { const x = put(1); x.sourUntil = m + 6; }
          }, 300);
          if (p.tuyen !== 'tim' && !one) setTimeout(() => {
            for (const id of DTC.Hire.openRoles) {
              DTC.Hire.debugArrive(id);
              for (const t of id === 'tiem' ? [0, 2, 3] : [3]) DTC.Hire.debugAdd(id, t);
            }
          }, 300);
        }
        if (p.tiem === 'hu') { const l = s.shop.lots.trung; if (l && l[0]) l[0].d -= DTC.data.shop.items.find(x => x.id === 'trung').life - 1; }
      }
      if (p.xe) {                                     // xe: có sẵn xe / tình huống ngay
        const X = s.home.xe, t0 = s.time.day + s.time.t + 0.05;
        s.home.met = true;
        if (p.nha === null) p.nha = '';
        for (const x of p.xe) {
          if (/^\d$/.test(x)) X.moto = Math.min(Number(x), DTC.data.garage.moto.length - 1);
          if (x === 'bagac' || x === 'tai') { X.cargo = x === 'bagac' ? 1 : 2; if (!s.shop.open) DTC.Shop.open(); }
          if (x === 'do') X.acc = { lock: 3, helmet: 2, mod: 2 };
          if (x === 'oto' || x === 'cobaoto') { X.car = 1; X.cars = [1]; }
          if (x === 'cobaoto') { s.home.tier = Math.max(2, s.home.tier); DTC.Home.tile(s.home); s.home.cobaM = s.time.m; DTC.Situations.schedule('nha-coba-ve', null, null, t0); }
          if (x === 'ngap') DTC.Situations.schedule('nha-xe-ngap', null, null, t0);
          if (x === 'bien') { X.platePending = { k: 1, price: 10000000 }; DTC.Situations.schedule('nha-bien-so', null, null, t0); }
          if (x === 'cu') DTC.Situations.schedule('nha-xe-cu', null, null, t0);
          if (x === 'guong') DTC.Situations.schedule('nha-mat-guong', null, null, t0);
          if (x === 'muon') { const L = DTC.Tenants.list(); X.ask = 5000000; if (L.length) DTC.Situations.schedule('nha-muon-tien', L[0].id, null, t0); }
        }
      }
      if (p.thu) {                                    // thú cưng: có sẵn / tình huống ngay
        const P = DTC.Pets, h = s.home, t0 = s.time.day + s.time.t + 0.05, ids = { meo: 'meo-cam', anh: 'meo-anh', chim: 'chao-mao', cho: 'cho-ta', corgi: 'cho-corgi', vet: 'vet-xam' };
        h.met = true;
        if (p.nha === null) p.nha = '';
        for (const x of p.thu) {
          const [k, b] = x.split(':');
          const id = ids[k] || (DTC.data.pets.kinds[k] ? k : null);
          if (id && !P.has(id)) { const pet = P.add(id); if (b) pet.bond = Number(b); if (pet.gear.bed === 0) pet.gear.bed = 1; if (p.connho === null) pet.baby = false; }
          if (k === 'hoi') { h.cat.next = 999; DTC.Situations.schedule('nha-meo-cam', null, null, t0); }
          if (k === 'chuot') DTC.Situations.schedule('nha-chuot', null, null, t0);
          if (k === 'chocon') { h.cat.puppy = s.time.m; DTC.Situations.schedule('nha-cho-con', null, null, t0); }
          if (k === 'ruahoi') { h.cat.rua = 999; DTC.Situations.schedule('nha-rua', null, null, t0); }
          if (k === 'thichim') { if (!P.bird) P.add('chao-mao'); P.bird.since = -1; if (b) P.bird.bond = Number(b); DTC.Situations.schedule('nha-thi-chim', null, null, t0); }
        }
      }
      if (p.guinuoi) {                                // Thú cưng Bước A: gửi bà Chín nuôi sẵn
        const P = DTC.Pets, h = s.home, ids = { meo: 'meo-cam', anh: 'meo-anh', chim: 'chao-mao', cho: 'cho-ta', corgi: 'cho-corgi', vet: 'vet-xam', tho: 'tho' };
        h.met = true;
        if (p.nha === null) p.nha = '';
        const v = p.guinuoi[0], send = (id, back) => { const pet = P.list.find(x => x.kind === id) || P.add(id); pet.baby = false; if (pet.gear.bed === 0) pet.gear.bed = 1; pet.bond = 55; P.foster(pet); if (back) { pet.at = s.time.m - back; pet.seen = pet.at; } return pet; };
        if (v === 'nhac') send('meo-cam', 3);
        else if (v === 'day') { for (const id of ['meo-anh', 'chao-mao']) send(id); for (const id of ['meo-cam', 'cho-ta']) if (!P.has(id)) { const x = P.add(id); x.gear.bed = 1; } }
        else for (const k of p.guinuoi) { const id = ids[k] || (DTC.data.pets.kinds[k] ? k : null); if (id) send(id); }
      }
      if (p.connho === 'lon') {                       // Thú cưng Bước B3: con nhỏ tới tháng lớn
        const P = DTC.Pets;
        for (const q of P.all) if (q.baby) q.since = s.time.m - DTC.data.pets.baby.months;
        setTimeout(() => P.growCheck(), 1500);
      }
      if (p.dothu !== null) {                         // Thú cưng Bước B2: mặc đồ theo mùa
        const P = DTC.Pets, h = s.home, w = P.outfit(p.dothu) || P.outfit('tet');
        h.met = true;
        if (p.nha === null) p.nha = '';
        s.time.m = (w.months[0] - DTC.CONFIG.time.startMonth + 12) % 12;
        for (const q of P.all) if (P.outfitOk(q) && !P.outfitsOf(q).includes(w.id)) { q.outfit = P.outfitsOf(q).concat(w.id); P.note(q, h); }
      }
      if (p.sothu !== null) {                         // Thú cưng Bước B1: Sổ thú cưng ghi sẵn
        const P = DTC.Pets, h = s.home, ids = Object.keys(DTC.data.pets.kinds);
        h.met = true;
        if (p.nha === null) p.nha = '';
        h.petBook = {};
        for (const q of h.pets.concat(h.petAway)) P.note(q, h);
        const pick = p.sothu === 'du' ? ids.map(id => [id, 100]) : p.sothu === '0' ? []
          : [['meo-cam', 100], ['meo-ta', 55], ['cho-ta', 30], ['cho-corgi', 100], ['yen-phung', 60], ['tho', 20], ['ca-koi', 100]];
        for (const [id, top] of pick) {
          const k = DTC.data.pets.kinds[id];
          h.petBook[id] = { m: Math.max(0, s.time.m - 5), top, names: k.names.slice(0, 2) };
        }
        setTimeout(() => DTC.PetPanel && DTC.PetPanel.openList('so'), 600);
      }
      if (p.suanha !== null) {                        // sang tên, sửa nhà
        const h = s.home, t0 = s.time.day + s.time.t + 0.05, v = p.suanha;
        h.met = true; h.askTen = true;
        if (p.nha === null) p.nha = '';
        if (v === 'ten') { h.owned = false; DTC.Situations.schedule('nha-sang-ten', null, null, t0); }
        else { h.owned = true; if (v === 'dang') h.build = { to: 1, doneM: s.time.m + 1 }; else if (v === '' ) h.tier = 1; }
        if (v === 'on') { h.tier = 1; h.lv['pk-loa'] = 1; DTC.Situations.schedule('nha-on-ao', null, null, t0); }
        if (v === 'ngap') { h.flood = 3000000; DTC.Situations.schedule('nha-ngap', null, null, t0); }
        if (h.tier >= 1) DTC.Home.tile(h);
      }
      if (p.vuon) {                                   // sân vườn: có sẵn món, tình huống ngay
        const h = s.home, t0 = s.time.day + s.time.t + 0.05, v = p.vuon, Hm = DTC.Home;
        const names = { rau: 'v-rau', cay: 'v-cay', hoa: 'v-hoa', mai: 'v-mai', ho: 'v-ho', ngoi: 'v-ngoi', ga: 'v-ga', den: 'v-den', loi: 'v-loi' };
        h.met = true; p.trong = true;
        const set = (id, L) => { const k = Math.min(L, Hm.slot(id).lv.length - 1); if (k > 0) h.lv[id] = k; else delete h.lv[id]; };
        const L0 = Number(v.find(x => /^\d$/.test(x)) || 1);
        if (!v.some(x => x.includes(':'))) { set('v-rau', L0); set('v-cay', Math.max(2, L0)); set('v-ho', L0); set('v-ga', L0); }
        for (const x of v) { const [k, n] = x.split(':'); if (names[k] && n != null) set(names[k], Number(n)); }
        Hm.harvest();
        if (v.includes('trai')) { h.yard.fruit = { id: 'xoai', name: 'xoài', sell: 1500000 }; DTC.Situations.schedule('nha-hai-trai', null, null, t0); }
        if (v.includes('trom')) DTC.Situations.schedule('nha-hai-trom', null, null, t0);
        if (v.includes('lat')) { if (Hm.level('v-mai') < 2) set('v-mai', 2); DTC.Situations.schedule('nha-lat-la', null, null, t0); }
        if (v.includes('tet')) { if (Hm.level('v-mai') < 1) set('v-mai', 2); h.yard.lat = 'dung'; setTimeout(() => DTC.emit('home:mai', { lv: Hm.level('v-mai'), lat: 'dung', good: true }), 1200); }
      }
      if (p.nhapho !== null) {                        // nhà phố 2 tầng (Bước 5)
        const h = s.home, t0 = s.time.day + s.time.t + 0.05, v = p.nhapho;
        h.met = true; h.askTen = true; h.owned = true;
        if (p.nha === null) p.nha = '';
        if (v === 'xay') {
          h.tier = 1;
          if (s.chapter.n >= 2) s.chapter.startM = Math.min(s.chapter.startM, s.time.m - 5);
          if (p.tien === null) { s.money = 120000000; p.tien = 'x'; }
        } else if (v === 'dang') { h.tier = 1; h.build = { to: 2, doneM: s.time.m + 1 }; }
        else if (v === 'xay3') {
          h.tier = 2; s.chapter.done[2] = s.chapter.done[2] || { ok: true, goals: [] };
          if (p.tien === null) { s.money = 200000000; p.tien = 'x'; }
        } else if (v === 'dang3') { h.tier = 2; h.build = { to: 3, doneM: s.time.m + 1 }; }
        else if (v === '3' || v === 'tangia3') h.tier = 3;
        else h.tier = 2;
        DTC.Home.tile(h);
        if (v === 'tangia' || v === 'tangia3') DTC.Situations.schedule('nha-tan-gia', null, null, t0);
        if (v === 'coba') { h.cobaM = s.time.m; DTC.Situations.schedule('nha-coba-ve', null, null, t0); }
        if (v === 'o') { h.coba = { from: DTC.Home.today, to: DTC.Home.today + 3, m: s.time.m }; h.cobaM = s.time.m; }
      }
      if (p.bietthu !== null) {                       // biệt thự sân vườn (Bước 7A)
        const h = s.home, t0 = s.time.day + s.time.t + 0.05, v = p.bietthu, Hm = DTC.Home;
        h.met = true; h.askTen = true; h.owned = true;
        if (p.nha === null) p.nha = '';
        s.chapter.done[2] = s.chapter.done[2] || { ok: true, goals: [] };
        if (v === 'lo') { h.tier = 3; h.lot = null; if (p.tien === null) { s.money = 1200000000; p.tien = 'x'; } }
        else if (v === 'sang') { h.tier = 3; h.lot = { at: Hm.today + 1, done: false }; }
        else if (v === 'xay') { h.tier = 3; h.lot = { at: Hm.today, done: true }; if (p.tien === null) { s.money = 700000000; p.tien = 'x'; } }
        else if (v === 'dang') { h.tier = 3; h.lot = { at: Hm.today, done: true }; h.build = { to: 4, doneM: s.time.m + 1 }; }
        else {
          h.tier = 4; h.lot = { at: Hm.today, done: true };
          if (p.nha === '') p.nha = '3';
          if (p.tien === null) { s.money = 200000000; p.tien = 'x'; }
        }
        Hm.tile(h);
        if (h.tier >= 4) p.biet = [['v-boi', 2], ['v-choi', 2], ['v-tieu', 2], ['gt-game', 2], ['gt-karaoke', 2], ['gt-bida', 2], ['gt-bar', 1], ['gt-chieu', 1], ['gym-chay', 2], ['gym-ta', 2], ['gym-xong', 1]];
        if (v === 'boi' || v === 'tangia') DTC.Situations.schedule(v === 'boi' ? 'nha-boi' : 'nha-tan-gia', null, null, t0);
      }
      if (p.sieuvip !== null) {                       // biệt thự siêu VIP (Bước 7B)
        const h = s.home, t0 = s.time.day + s.time.t + 0.05, v = p.sieuvip, Hm = DTC.Home;
        h.met = true; h.askTen = true; h.owned = true; h.lot = { at: Hm.today, done: true };
        if (p.nha === null) p.nha = '';
        s.chapter.done[2] = s.chapter.done[2] || { ok: true, goals: [] };
        if (v === 'xay') { h.tier = 4; if (p.tien === null) { s.money = 900000000; p.tien = 'x'; } }
        else if (v === 'dang') { h.tier = 4; h.build = { to: 5, doneM: s.time.m + 1 }; }
        else { h.tier = 5; if (p.nha === '' && v !== 'gieng') p.nha = '3'; if (p.tien === null) { s.money = 300000000; p.tien = 'x'; } }
        Hm.tile(h);
        const base = [['v-boi', 2], ['v-choi', 2], ['v-tieu', 2], ['gt-game', 2], ['gt-karaoke', 2], ['gt-bida', 2], ['gt-bar', 1], ['gt-chieu', 2], ['gym-chay', 2], ['gym-ta', 2], ['gym-xong', 1]];
        p.biet = h.tier >= 5 ? base.concat([['gt-chieu', 3], ['gym-xong', 2], ['st-boi', 1], ['ham-san', 1], ['ham-ruou', 2], ['ham-rua', 2]], v === 'gieng' ? [] : [['tm-lift', 1]]) : base;
        if (v === 'tiec' || v === 'tangia') DTC.Situations.schedule(v === 'tiec' ? 'nha-tiec-thuong' : 'nha-tan-gia', null, null, t0);
      }
      if (p.nguoilam !== null) {                      // người làm (Bước 5C)
        const h = s.home, v = p.nguoilam, t0 = s.time.day + s.time.t + 0.05;
        h.met = true; h.askTen = true; h.owned = true;
        if (h.tier < 2) { h.tier = 2; DTC.Home.tile(h); }
        if (p.nha === null) p.nha = '';
        if (v !== 'sau') DTC.Helpers.hire('giup-viec');
        if (v !== 'hai' && v !== 'tet' && v !== 'ung') DTC.Helpers.hire('lam-vuon');
        if (v === 'tet') DTC.Situations.schedule('nha-di-hai-tet', null, null, t0);
        if (v === 'ung') { const x = h.helpers['giup-viec']; x.ask = 3000000; DTC.Situations.schedule('nha-di-hai-ung', null, null, t0); }
      }
      if (p.xe7c !== null) {                          // ô tô 2–4, tài xế, bảo vệ (Bước 7C)
        const h = s.home, v = p.xe7c, t0 = s.time.day + s.time.t + 0.05, X = h.xe, Sch = (id, who) => DTC.Situations.schedule(id, who || null, null, t0);
        h.met = true; h.askTen = true; h.owned = true;
        if (h.tier < 2) { h.tier = 2; DTC.Home.tile(h); }
        if (p.nha === null) p.nha = '';
        s.chapter.done[2] = s.chapter.done[2] || { ok: true, goals: [] };
        if (v === 'mua') { X.cars = []; X.car = 0; if (p.tien === null || p.tien === 'x') { s.money = Math.max(s.money, 3000000000); p.tien = 'x'; } }
        else {
          X.cars = h.tier >= 5 ? [1, 2, 3, 4] : h.tier >= 4 ? [2, 4] : [4];
          X.car = X.cars[X.cars.length - 1];
          DTC.Helpers.hire('tai-xe');
          if (h.tier >= 4) DTC.Helpers.hire('bao-ve');
        }
        if (v === 'vien') { const L = DTC.Tenants.list(); if (L.length) Sch('life-co-con', L[0].id); }
        if (v === 'trom') Sch('nha-trom');
        if (v === 'coba') { h.cobaM = s.time.m; Sch('nha-coba-ve'); }
      }
      if (p.chuyen) {                                 // chuyện nhà mình (Bước 6)
        const h = s.home, v = p.chuyen, t0 = s.time.day + s.time.t + 0.05, P = DTC.Pets, Sch = id => DTC.Situations.schedule(id, null, null, t0);
        h.met = true; h.askTen = true; h.owned = true;
        if (h.tier < 1) { h.tier = 1; DTC.Home.tile(h); }
        if (p.nha === null) p.nha = '';
        const st = h.story, has = x => v.includes(x);
        if (has('camera')) h.lv['mt-an'] = 3;
        if (has('ket')) h.lv['lv-ket'] = 2;
        if (has('cho') || has('lac')) { const d = P.dogs[0] || P.add('cho-ta'); d.bond = Math.max(d.bond, 60); }
        if (has('trom')) Sch('nha-trom');
        if (has('tiktok')) Sch('nha-tiktok');
        if (has('bong')) { h.lv['pk-tv'] = Math.max(2, h.lv['pk-tv'] || 0); Sch('nha-xem-bong'); }
        if (has('thuy')) { const c = P.list[0] || P.add('meo-ta'); st.sick = { id: c.id, cost: 500000 }; Sch('nha-thu-y'); }
        if (has('lac')) { st.lost = P.dogs[0].id; Sch('nha-lac'); }
        if (has('meode')) { const c = P.cats.find(x => x.female && !x.fixed) || P.add('meo-ta'); c.female = true; c.fixed = false; c.litter = true; st.mom = c.id; Sch('nha-meo-de'); }
        if (has('vet')) { if (!P.has('vet-xam')) P.add('vet-xam'); h.lv['pk-tv'] = Math.max(1, h.lv['pk-tv'] || 0); Sch('nha-vet-noi'); }
        if (has('chuhai')) { const r = s.rival; if (r) { r.open = true; r.openM = s.time.m; } Sch('nha-chu-hai'); }
        if (has('talk')) st.talkDay = s.time.day + 1;
        if (has('vip')) setTimeout(() => DTC.emit('story:vip', {}), 1500);
        if (has('ban')) { s.money = -2000000; p.tien = 'x'; }
      }
      if (p.thanhtuu !== null) {                      // thành tựu (Bước 8C)
        const v = p.thanhtuu;
        if (p.nha === null) p.nha = '';
        setTimeout(() => {
          DTC.Achieve.check();                        // những gì đã đạt sẵn: ghi lặng lẽ
          for (const id of v === 'nhieu' ? ['tiktok', 'xem-bong', 'bat-trom', 'mai-tet'] : ['tiktok']) DTC.Achieve.grant(id);
        }, 4500);
      }
      if (p.trong && p.nha === null) p.nha = '';
      if (p.nha !== null) {                           // Nhà mình: về nhà ngay, có tiền mua sắm
        if (p.tien === null) s.money = 50000000;
        if (p.tien === 'x') p.tien = null;
        if (p.nha !== '') {
          const L = Number(p.nha) || 0, h = s.home;
          h.met = true;
          for (const x of DTC.data.home.slots) {
            let k = Math.min(L, x.lv.length - 1);
            while (k > 0 && (x.lv[k].from || 0) > h.tier) k--;
            if (k > 0) h.lv[x.id] = k; else delete h.lv[x.id];
          }
        }
        if (p.biet) for (const [id, k] of p.biet) if ((s.home.lv[id] || 0) < k) s.home.lv[id] = k;
        if (p.nha !== '' || p.biet) s.home.rank = DTC.Home.rankIndex;
        setTimeout(() => DTC.HomePanel.go(p.trong ? 'trong' : 'home', true), 300);
      }
      if (p.huongdan) setTimeout(() => DTC.Tutorial.start(), 600);
      const tx = p.xemtx || p.sangten === 'tx' || p.bangiao === 'tx' || p.bandayId === 'tx';
      if (tx) {                                       // Chương 4 Bước 2C: chú Hai giữ Trọ Xanh chờ mình (đã bắt tay, chuỗi chuyện cũ coi như xong)
        Object.assign(s.rival, { open: true, openM: s.time.m - 20, planM: s.time.m - 20, rep: 3.6, full: 4, mode: 'hoa', rel: 3 });
        for (const c of DTC.data.rival.chain) s.rival.chain[c.sit] = s.time.m - 10;
        s.flags.troXanh = 'giu';
        if (p.nhay) { const t = DTC.Tenants.list()[0]; if (t) { DTC.Tenants.remove(t.id, 'troXanh'); s.rival.poached = (s.rival.poached || 0) + 1; DTC.People.rebuild(); } }
      }
      if (p.sangten || p.bangiao) {                   // Chương 4 Bước 2A: đã ký sang lại (còn 1 ngày) / đã có dãy, đứng ở đó chờ bàn giao
        const id = p.sangten || p.bangiao, B = DTC.Branch, price = B.price(id);
        if (s.money < price) s.money = price + 20000000;
        B.offer(id); s.branch.seen[id] = true;
        B.buy(id, false);
        s.branch.buy.at = s.time.m * 30 + s.time.day + (p.bangiao ? 0 : 1);
        if (p.bangiao && p.tienhai) {                    // bàn giao xong (giữ tên), tiễn chú Hai liền
          B.finish(); DTC.Props.go(id); DTC.People.rebuild();
          s.branch.hand.done = true; s.branch.tien = { due: s.time.m * 30 + s.time.day, sched: false, done: false }; B.tick();
        } else if (p.bangiao) { B.finish(); s.branch.hand.due = s.time.m * 30 + s.time.day; DTC.Props.go(id); DTC.People.rebuild(); B.tick(); }
      }
      if (p.bandayId) {                               // Bán dãy: đã có dãy thứ hai, bàn giao xong, giữ đủ 6 tháng (:moi 2 tháng · :hen đã hẹn bán · :vay có vay)
        const id = p.bandayId, B = DTC.Branch, price = B.price(id);
        if (s.money < price + 20000000) s.money = price + 20000000;
        B.offer(id); s.branch.seen[id] = true;
        B.buy(id, p.bandayV === 'vay');
        s.branch.buy.at = s.time.m * 30 + s.time.day;
        B.finish();
        s.branch.hand.done = true;
        if (id === 'tx') s.branch.tien = { due: 0, sched: false, done: true };
        s.branch.since = s.time.m - (p.bandayV === 'moi' ? 2 : DTC.data.props.sell.minMonths);
        if (p.bandayV === 'hen') B.sell(id);
        if (DTC.Props.cur !== (p.o || DTC.Props.home)) DTC.Props.go(p.o || DTC.Props.home);
        DTC.People.rebuild();
      }
      if (p.day2 || p.bando) {                        // Chương 4 Bước 1: có dãy thứ hai (data/props.js), đứng ở dãy đó (&o=hem47: đứng hẻm 47)
        const id = p.day2 || 'dh';
        DTC.Props.add(id);
        DTC.Props.go(id);
        if (p.nguoi2) {                               // dãy hai có sẵn vài người thuê (thử chạy ngầm, đi qua lại)
          const rooms = s.rooms.filter(r => !r.tenant).slice(0, p.nguoi2).map(r => r.id);
          DTC.Viewing.batch(rooms);
          for (const v of s.viewing.list.slice()) if (v.room && rooms.includes(v.room) && !DTC.House.get(v.room).tenant) DTC.Viewing.accept(v, v.room, DTC.House.fairPrice(v.room), true);
          s.viewing.list = [];
        }
        if (p.o && p.o !== id) DTC.Props.go(p.o);
        DTC.People.rebuild();
        if (p.bando) setTimeout(() => DTC.Map.open(), 600);
      }
      if (p.quanoc) {                                 // ?quanoc (=hoi / thue / ngoai / tx / khuya): đã sang lại Trọ Xanh, tiễn chú Hai
        const x = s.oc, v = p.quanoc;
        s.flags.troXanh = 'giu';
        if (!DTC.Rival.mine) DTC.Rival.sold();
        if (!s.branch.tien) s.branch.tien = {};
        s.branch.tien.done = true;
        x.farewellM = s.time.m - 1;
        if (s.money < 40000000) s.money = 40000000;
        if (v === 'hoi') { x.called = true; x.callM = s.time.m - 1; setTimeout(() => DTC.Oc.offerCheck(), 500); }
        else {
          DTC.Oc.start(v === 'thue' ? 'thue' : 'hun');
          x.hinted = true;
          if (v === 'khuya') x.close = 24;
          if (p.capoc) {                              // &capoc=max | 2 | bat:3,bep:2 · cấp nâng quán ốc
            const U = {}; DTC.data.oc.up.forEach(it => { U[it.id] = it; });
            Object.keys(U).forEach(id => {
              const top = U[id].levels.length - 1;
              if (p.capoc === 'max') x.up[id] = top;
              else if (/^\d+$/.test(p.capoc)) x.up[id] = Math.min(top, +p.capoc);
            });
            if (!/^(max|\d+)$/.test(p.capoc)) p.capoc.split(',').forEach(kv => { const [k, n] = kv.split(':'); if (U[k]) x.up[k] = Math.min(U[k].levels.length - 1, +n || 0); });
            if (p.ocban === null) x.total.n = Math.max(x.total.n || 0, p.capoc === 'max' ? 9000 : 2000);
          }
          if (p.ocban !== null) x.total.n = p.ocban;
          if (p.ocmua) { s.weather.rain = true; }
          DTC.Oc.rankCheck(true);
          // Bước 2: &ocnhap=it | vua | nhieu mức nhập · &ococ=5 còn 5 dĩa ốc trong thau (=12:cu ốc để lâu, sáng mai chết) · &ocmenu=bap,ngheu thực đơn tự chọn
          if (p.ocnhap) x.buy = p.ocnhap;
          if (p.ocmenu) x.menu = p.ocmenu.split(',');
          if (p.ococ != null) { const [n, cu] = p.ococ.split(':'), d = s.time.m * DTC.CONFIG.time.daysPerMonth + s.time.day; x.lots = +n ? [{ n: +n, d: cu ? d - DTC.Oc.alive + 1 : d }] : []; }
          else { x.lots = []; DTC.Oc.restock(true); }
          if (p.ocnguoilam && DTC.Oc.hun) {             // Bước 3: nhận sẵn người làm quán ốc
            const H = DTC.Hire, w = p.ocnguoilam, all = ['1', 'gioi', 'tap', 'xin'].includes(w), ids = all ? ['ban', 'don', 'nuong', 'bep'] : w.split(',');
            for (const id of ids) { if (!DTC.OcStaff.roleOpen('o-' + id)) continue; const c = H.debugAdd('o-' + id, w === 'gioi' ? 3 : w === 'tap' ? 0 : 1); if (w !== 'xin') H.take(c.pid); }
          }
          if (p.chumet != null) x.tired = p.chumet;
          if (p.ocluat) p.ocluat.split(',').forEach(kv => { const [k, v] = kv.split(':'); if (x.rules[k] != null) x.rules[k] = v; });   // Bước 4
          if (p.ocso) { for (const r of DTC.Oc.alleyTenants()) x.tab[r.prop + ':' + r.id] = p.ocso; x.tabOut = p.ocso; }
          if (p.ocnghi) { x.closedRun = p.ocnghi - 1; x.reminded = false; x.chuOff = s.time.m * DTC.CONFIG.time.daysPerMonth + s.time.day; }
          if (p.ocson) { x.since = s.time.m - 3; setTimeout(() => { x.sonAskM = null; DTC.Situations.schedule('oc-anh-son', null, null, s.time.day + s.time.t + 0.02); }, 400); }
          if (p.chunghi) x.chuOff = s.time.m * DTC.CONFIG.time.daysPerMonth + s.time.day;
          if (p.ocveso) x.veSo = { from: s.time.m - (p.ocveso === 'khen' ? 5 : 1), khen: p.ocveso === 'khen', lon: null };   // Bước 5
          if (p.chuve) { x.chuGone = true; x.conGai = 've'; }
          if (p.tinhoc) setTimeout(() => {                // &tinhoc=…: dựng hoàn cảnh rồi cho tình huống hiện liền
            const O = DTC.Oc, m = s.time.m, v = p.tinhoc, L = O.alleyTenants();
            const id = 'oc-' + ({ matngu: 'mat-ngu', chungban: 'chung-ban', totinh: 'to-tinh', daubung: 'dau-bung', veso: 've-so', velon: 've-so-lon', congai: 'con-gai', congaimet: 'con-gai', dep: 'dep-via-he', xedao: 'xe-dao', bongda: 'bong-da', matdien: 'mat-dien' }[v] || v);
            if (v === 'matngu') { if (x.rules.nhac !== 'karaoke') x.close = 24; if (!L.some(r => O.data.oldTypes.includes(r.t.type)) && L[0]) L[0].t.type = 'huu-tri'; }
            if (v === 'chungban' && L.length >= 2) { const a = L[0], b = L.find(r => r.prop !== a.prop) || L[1]; O.relRaw(a, b, -12); }
            if (v === 'totinh' && L.length >= 2) {
              const sg = r => !r.t.married && !r.t.name.includes(' và ') && !['gia-dinh', 'huu-tri', 'cap-doi'].includes(r.t.type);
              let a = L.find(sg), b = a && L.find(r => r !== a && sg(r) && r.t.gender !== a.t.gender);
              if (a && !b) { b = L.find(r => r !== a && sg(r)); if (b) b.t.gender = a.t.gender === 'nam' ? 'nu' : 'nam'; }
              if (a && b) O.relRaw(a, b, 3 - O.relPeek(a, b));
            }
            if (v === 'karaoke') { x.rankSeen = Math.max(2, x.rankSeen || 1); if (x.rules.nhac === 'karaoke') x.rules.nhac = 'bolero'; x.karaOk = false; }
            if (v === 'review' || v === 'veso') x.since = Math.min(x.since, m - 2);
            if (v === 'velon') { x.veSo = { from: m - 8, khen: true, lon: 'hoi' }; }
            if (v === 'congai' || v === 'congaimet') {
              x.since = m - 6; x.conGaiM = m;
              x.last = Object.assign({}, x.last || {}, { net: v === 'congai' ? 6000000 : -500000, days: 25 });
              if (v === 'congaimet') { x.tired = 82; x.tiredHist = [78, 80, 81]; } else { x.tired = 25; x.tiredHist = [22, 26, 24]; }
            }
            if (v === 'dep') { x.rules.lan = 'ra'; x.mon.lan = Math.max(x.mon.lan, 6); }
            DTC.Situations.schedule(id, null, null, 0); const qq = s.sit.queue.find(o => o.id === id); if (qq) qq.at = s.time.day + s.time.t; s.sit.queue.sort((a, b) => a.at - b.at);   // giờ quán ốc chậm 8 lần: cho hiện liền
          }, 600);
          if (p.oclamthem) setTimeout(() => {
            const W = DTC.data.oc.staff.tenant, t = DTC.Tenants.list().find(t => W.types.includes(t.type)) || DTC.Tenants.list()[0];
            if (!t) return;
            x.staff.ask = { tid: t.id, prop: DTC.Props.cur, role: DTC.OcStaff.emptyRole || 'o-ban', tier: 1 };
            DTC.Situations.schedule('oc-lam-them', t.id, null, s.time.day + s.time.t + 0.02);
          }, 400);
          if (v === 'co' || v === 'thue' || v === 'khuya') setTimeout(() => { DTC.OcPanel.go('oc', true); if (p.ockhach) DTC.OcScene.rush(p.ockhach); if (p.ocvo) DTC.OcScene.litter(p.ocvo);
            if (p.ocnguoi) {                              // &ocnguoi=3: chừng đó người thuê hai dãy tới đứng chờ chỗ liền (Bước 1C)
              const L = []; for (const id of DTC.Props.owned.filter(x => DTC.Props.alley(x))) DTC.Props.run(id, () => DTC.Tenants.list().forEach(t => L.push([id, t.id])));
              L.slice(0, p.ocnguoi).forEach(([id, tid], i) => setTimeout(() => DTC.OcScene.tenantCome(id, tid), i * 400));
            }
          }, 300);
        }
      }
      if (p.cantin) {                                 // =moi chị Trâm hỏi thuê liền · =chuathan chị nhắn chưa đủ thân · =co đã thuê, đứng trong quán · =ngoai đứng ngoài
        const C = DTC.Cantin, x = s.cantin;
        x.seenSince.tt = s.time.m - 1;
        if (p.cantinsao != null) x.star = p.cantinsao;
        if (p.cantin === 'moi' || p.cantin === 'chuathan') {
          if (s.money < 60000000) s.money = 60000000;
          s.locals.close.chiTram = p.cantin === 'moi' ? 45 : 25;
          x.askedM = null; x.hintM = null; setTimeout(() => C.offerCheck(), 500);
        } else {
          s.money = Math.max(s.money, 60000000);
          C.rentStart();
          x.hinted = true;
          if (p.cantinsao != null) x.star = p.cantinsao;
          if (p.capcantin != null) {                  // nâng cấp sẵn (Bước 7B): đã bán đủ món cho cấp đó
            let need = 0;
            let star = 0;
            for (const it of C.data.up) { const n = Math.min(p.capcantin, it.levels.length - 1); x.up[it.id] = n; for (const l of it.levels.slice(1, n + 1)) { const R = l.rank ? C.data.rank[l.rank - 1] : null; need = Math.max(need, l.need || 0, R ? R.n : 0); star = Math.max(star, R ? R.star || 0 : 0); } }
            x.total.n = Math.max(x.total.n, need);
            if (p.cantinsao == null && x.star < star) x.star = star;   // cấp cần hạng có sao: cho sao đủ
          }
          if (p.hangcantin) { const R = C.data.rank[Math.min(5, +p.hangcantin) - 1]; x.total.n = Math.max(x.total.n, R.n); if (p.cantinsao == null && x.star < (R.star || 0)) x.star = R.star; }   // &hangcantin=3: đủ món, đủ sao cho hạng 3 (còn phải nâng đủ cấp)
          C.rankCheck(true);
          if (p.cantinnguoi) {                        // &cantinnguoi=thu,bar,bep,don (Lành nghề) · =1 cả bốn · =gioi Cao thủ · =tap Tập sự · =xin người xin làm đợi
            const H = DTC.Hire, v = p.cantinnguoi, all = ['1', 'xin', 'gioi', 'tap'].includes(v), ids = all ? ['thu', 'bar', 'bep', 'don'] : v.split(',');
            if (ids.includes('bep') && !C.lv('bep')) { x.up.bep = 1; x.total.n = Math.max(x.total.n, C.upItem('bep').levels[1].need || 0); }
            for (const id of ids) { const c = H.debugAdd('v-' + id, v === 'gioi' ? 3 : v === 'tap' ? 0 : 1); if (c && v !== 'xin') H.take(c.pid); }
          }
          if (p.cantinmet != null) for (const w of Object.values(x.staff.list)) w.tired = p.cantinmet;
          if (p.chuoi) x.chain = s.time.m - 2;           // &chuoi: Mây Coffee đã về tay chuỗi (Bước 7E2) · =km đang tuần mua 1 tặng 1 (tháng 4 lịch, ngày 3)
          if (p.tinhcantin) {                         // &tinhcantin=tiec: tình huống căn tin hiện liền (Bước 7E1) · =hd đang có hợp đồng cơm trưa
            x.since = Math.min(x.since, s.time.m - 3);
            x.total.rv = Math.max(x.total.rv, 12);
            if (p.tinhcantin === 'latte' && !C.lv('may')) { x.up.may = 1; x.total.n = Math.max(x.total.n, C.upItem('may').levels[1].need || 0); }
            if (p.tinhcantin === 'barista' || p.tinhcantin === 'mua') x.chain = s.time.m - 4;
            if (p.tinhcantin === 'barista' && !(x.staff.list['v-bar'] && x.staff.list['v-bar'].tier >= 2)) {
              if (x.staff.list['v-bar']) DTC.CantinStaff.fire('v-bar');
              const c = DTC.Hire.debugAdd('v-bar', 2); if (c) DTC.Hire.take(c.pid);
            }
            if (p.tinhcantin === 'mua') x.star = Math.max(x.star, 4.2);
            if (p.tinhcantin === 'hd') C.sitOwn({ cantin: 'dealKy' }, null, null);
            else if (p.tinhcantin === 'leo' || p.tinhcantin === 'leocham') setTimeout(() => {   // anh Leo đã ở dãy Phố TT (Bước 7E3)
              let t = DTC.Tenants.list().find(o => o.special && o.special.id === 'leo');
              if (!t) { const v = DTC.Viewing.addSpecial(DTC.Specials.data('leo')); if (v) { DTC.Viewing.accept(v, v.room, DTC.House.fairPrice(v.room), true); t = DTC.Tenants.list().find(o => o.special && o.special.id === 'leo'); } }
              if (t) t.since = s.time.m - 2;
              if (p.tinhcantin === 'leocham') Object.assign(x.leo, { askM: s.time.m - 1, menu: x.leo.menu || 'ke', chamM: null });
              C.leoCheck();
            }, 700);
            if (p.tinhcantin !== 'hd' && p.tinhcantin !== 'leo' && p.tinhcantin !== 'leocham') {
              const id = { barista: 'qv-barista', mua: 'qv-chuoi-mua', tiec: 'qv-tiec-hop', hopdong: 'qv-hop-dong', review: 'qv-review-1sao', mui: 'qv-mui', latte: 'qv-latte', matdien: 'qv-mat-dien-toa' }[p.tinhcantin] || p.tinhcantin;
              setTimeout(() => DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.03), 900);
            }
          }
          if (p.santoi) {                             // sân thượng tối: căn tin hạng 3, đã thuê sân thượng (=hoi chưa thuê, chị Trâm hỏi · =xay đang sửa)
            const R3 = C.data.rank[2];
            if (C.upCount < R3.up) { for (const it of C.data.up) x.up[it.id] = Math.max(x.up[it.id] || 0, 1); x.up.ban = Math.max(x.up.ban, 2); }   // đủ cấp cho hạng 3
            x.total.n = Math.max(x.total.n, R3.n, 1000); x.star = Math.max(x.star, R3.star || 0);
            C.rankCheck(true);
            const RF = DTC.CantinRoof, r = RF.st;
            if (p.santoi === 'hoi') { r.askedM = null; s.money = Math.max(s.money, 80000000); setTimeout(() => RF.offerCheck(), 500); }
            else {
              s.money = Math.max(s.money, 80000000); RF.rent();
              if (p.santoi !== 'xay') { r.built = true; r.until = null; r.hinted = true; }
            }
            if (p.caproof) {                          // &caproof=max | 2 | ban:3,mai:2: cấp đồ sân thượng (Bước B)
              r.total.n = Math.max(r.total.n, 3000);
              for (const it of RF.data.up) {
                const max = it.levels.length - 1;
                if (p.caproof === 'max') r.up[it.id] = max;
                else if (/^\d+$/.test(p.caproof)) r.up[it.id] = Math.min(max, +p.caproof);
              }
              if (!/^(max|\d+)$/.test(p.caproof)) for (const kv of p.caproof.split(',')) { const [k2, v] = kv.split(':'); const it = RF.data.up.find(u => u.id === k2); if (it) r.up[k2] = Math.min(it.levels.length - 1, +v || 0); }
            }
            if (p.roofmua) {                          // &roofmua=18.3: tối nay mưa từ giờ đó (2 tiếng)
              const f = Number(p.roofmua) || 18.3;
              r.rain = { d: RF.dayNo, from: f, to: f + 2 };
            }
            if (p.roofbong) { while (!RF.data.match.days.includes(s.time.day % 7)) s.time.day++; }   // &roofbong: tối nay có trận bóng
            if (p.roofnguoi && r.built) {             // &roofnguoi=bar,phuc,nuong (Lành nghề) · =1 cả ba · =gioi Cao thủ · =tap Tập sự · =xin người xin làm đợi (Bước C)
              const H = DTC.Hire, v = p.roofnguoi, all = ['1', 'xin', 'gioi', 'tap'].includes(v), ids = all ? ['bar', 'phuc', 'nuong'] : v.split(',');
              if (ids.includes('nuong') && !RF.lv('nuong')) { r.up.nuong = 1; r.total.n = Math.max(r.total.n, 200); }
              if (s.time.day % 7 === C.data.staff.roofOff) s.time.day++;                       // khỏi rơi vào thứ Hai người làm nghỉ
              for (const id of ids) { const c = H.debugAdd('v-r' + id, v === 'gioi' ? 3 : v === 'tap' ? 0 : 1); if (c && v !== 'xin') H.take(c.pid); }
              if (p.roofmet != null) for (const w of Object.values(x.staff.list)) if (w.roof) w.tired = p.roofmet;
            }
            if (p.tinhroof && r.built) {              // &tinhroof=tiec | cauhon | on | bao | leo (Bước D) · =tiecdem / baodem / cauhondem: tối nay đang có chuyện
              const v = p.tinhroof, d0 = RF.dayNo;
              r.since = Math.min(r.since, s.time.m - 2);
              if (v === 'on' && RF.lv('loa') < 2 && !RF.lv('chieu')) r.up.loa = 2;
              if (v === 'tiecdem') { r.party = { d: d0, pay: RF.partyPay, cost: Math.round(RF.partyPay * 0.32 / 10000) * 10000, temp: 0 }; r.mods = [{ id: 'tiec', name: 'Công ty bao trọn', from: d0, until: d0, party: true, rate: 0 }]; }
              else if (v === 'baodem') { r.storm = { d: d0, p: 0.6, hurt: 8000000 }; r.mods = [{ id: 'bao', name: 'Bão', from: d0, until: d0, storm: true, rate: 0.25 / RF.rainMulFor(RF.lv('mai')) }]; RF.rollRain(); }
              else if (v === 'cauhondem') r.cauHon = d0;
              else if (v === 'leo') setTimeout(() => {
                let t = DTC.Tenants.list().find(o => o.special && o.special.id === 'leo');
                if (!t) { const vv = DTC.Viewing.addSpecial(DTC.Specials.data('leo')); if (vv) { DTC.Viewing.accept(vv, vv.room, DTC.House.fairPrice(vv.room), true); t = DTC.Tenants.list().find(o => o.special && o.special.id === 'leo'); } }
                if (t) t.since = s.time.m - 2;
                for (const it of RF.data.up) if (RF.upCount < RF.data.sits.leo.minUp) r.up[it.id] = Math.max(r.up[it.id] || 0, 1);
                r.leoM = null;
                RF.leoCheck();
              }, 700);
              else {
                const id = { tiec: 'rt-bao-tiec', cauhon: 'rt-cau-hon', on: 'rt-on', bao: 'rt-bao' }[v] || v;
                setTimeout(() => DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.03), 900);
              }
            }
          }
          if (p.cantin !== 'ngoai') setTimeout(() => {
            DTC.CantinPanel.go('cantin', true);
            if (p.santoi && p.santoi !== 'hoi' && p.santoi !== 'xay' && p.santoi !== 'duoi') setTimeout(() => { DTC.CantinRoofScene.setOn(true); if (p.cantinkhach) DTC.CantinRoofScene.rush(p.cantinkhach); }, 150);
            if (p.bandoi) setTimeout(() => DTC.CantinScene.dirtyAll(), 200);
            if (p.cantinkhach) setTimeout(() => DTC.CantinScene.rush(p.cantinkhach), 200);
          }, 300);
        }
      }
      if (p.viecquan) setTimeout(() => {             // &viecquan=qc-so (mã việc) | 4 (việc thứ mấy): bỏ qua các việc ở quán trước đó (Bước 8A)
        const ST = DTC.ShopTasks, st = s.shopTasks;
        ST.sync();
        const L = ST.list, i = /^\d+$/.test(p.viecquan) ? +p.viecquan - 1 : L.findIndex(x => x.id === p.viecquan);
        if (i < 0) return;
        st.done = L.slice(0, i).map(x => x.id); st.k = i; st.cur = null;
        ST.sync();
      }, 1200);
      if (p.viecoc) setTimeout(() => {               // &viecoc=oc-hoa (mã việc) | 5 (việc thứ mấy): bỏ qua các việc quán ốc trước đó (quán ốc Bước 6)
        const ST = DTC.ShopTasks, st = s.shopTasks.oc;
        ST.sync();
        const L = ST.listOf('oc'), i = /^\d+$/.test(p.viecoc) ? +p.viecoc - 1 : L.findIndex(x => x.id === p.viecoc);
        if (i < 0) return;
        st.done = L.slice(0, i).map(x => x.id); st.k = i; st.cur = null;
        ST.sync();
      }, 1200);
      if (p.cafe) {                                   // =moi ông Khải hỏi sang liền · =co đã sang, đứng trong quán · =ngoai đứng ngoài · =dep đã dẹp kệ
        const C = DTC.Cafe, x = s.cafe;
        x.seenSince.dh = s.time.m - 1;
        if (p.cafe === 'moi') { if (s.money < 60000000) s.money = 60000000; x.askedM = null; setTimeout(() => C.offerCheck(), 500); }
        else {
          s.money = Math.max(s.money, 60000000);
          C.buy(p.cafe !== 'dep');
          x.hinted = true;
          if (p.capcafe != null) {                    // nâng cấp sẵn (Bước 6B): đã bán đủ món cho cấp đó
            let need = 0;
            for (const it of C.data.up) { const n = Math.min(p.capcafe, it.levels.length - 1); x.up[it.id] = n; for (const l of it.levels.slice(1, n + 1)) need = Math.max(need, l.need || 0, l.rank ? C.data.rank[l.rank - 1].n : 0); }
            x.total.n = Math.max(x.total.n, need);
          }
          if (p.hangcafe) { const R = C.data.rank[Math.min(5, +p.hangcafe) - 1]; x.total.n = Math.max(x.total.n, R.n); }   // &hangcafe=3: đã bán đủ món cho hạng 3 (còn phải nâng đủ cấp)
          C.rankCheck(true);
          if (p.gacxep && !p.lau) p.lau = '1';
          if (p.lau) {                                // &lau: tầng 2 xong (2 phòng) · =full mở hết phòng · =xay đang sửa, mai xong · =tren đứng ở tầng 2
            const v = p.lau, Lr = C.data.lau.rooms;
            x.lau = v === 'xay' ? { built: false, until: DTC.state.time.m * DTC.CONFIG.time.daysPerMonth + DTC.state.time.day + 1, rooms: [] }
              : { built: true, until: null, rooms: Lr.filter(r => r.free || v === 'full').map(r => r.id) };
            if (v !== 'xay') x.total.n = Math.max(x.total.n, C.data.rank[2].n);
            x.lau.up = {};
            if (p.phong && v !== 'xay') for (const id of x.lau.rooms) {   // &phong=1: mọi phòng mọi món cấp 1 · =max hết cấp · =p1:lanh2.man1,hop:manHop2 từng món
              const r = Lr.find(o => o.id === id), u = x.lau.up[id] = {};
              for (const it of C.data.lau.ups.filter(o => o.kinds.includes(r.kind))) u[it.id] = p.phong === 'max' ? it.levels.length - 1 : /^\d$/.test(p.phong) ? Math.min(+p.phong, it.levels.length - 1) : 0;
              if (!/^(max|\d)$/.test(p.phong)) for (const part of p.phong.split(',')) { const [rid, rest] = part.split(':'); if (rid === id && rest) for (const m of rest.split('.')) { const mm = m.match(/^([a-zA-Z]+)(\d)$/); if (mm) u[mm[1]] = +mm[2]; } }
            }
          }
          if (p.cafenguoi) {                          // &cafenguoi=pha,phuc,don: nhận sẵn người làm (Lành nghề) · =1 cả ba · =xin ba người xin làm đợi trước quán · =gioi Cao thủ
            const H = DTC.Hire, v = p.cafenguoi, ids = v === 'xin' || v === 'gioi' || v === '1' ? ['thu', 'pha', 'phuc', 'don'] : v.split(',');
            for (const id of ids) { const c = H.debugAdd('c-' + id, v === 'gioi' ? 3 : 1); if (v !== 'xin') H.take(c.pid); }
          }
          if (p.cafemet != null) for (const w of Object.values(x.staff.list)) w.tired = p.cafemet;   // &cafemet=80: người làm quán mệt sẵn
          if (p.cafeluat) for (const kv of p.cafeluat.split(',')) {   // &cafeluat=ngoi:gio,…: luật quán (Bước 6D1)
            const [kk, v] = kv.split(':');
            if (!C.data.rules[kk] || !C.data.rules[kk].opts[v]) continue;
            const o = C.data.rules[kk].opts[v];
            if (o.need) x.total.n = Math.max(x.total.n, o.need);
            x.rules[kk] = v;
          }
          if (p.tinhcafe) {                             // &tinhcafe=motly: tình huống quán hiện liền (Bước 6D2)
            const id = { motly: 'qs-mot-ly', cupdien: 'qs-cup-dien', mic: 'qs-open-mic', laptop: 'qs-quen-laptop', totinh: 'qs-to-tinh', sachquy: 'qs-sach-quy', tiktok: 'qs-review-tiktok', thixong: 'qs-thi-xong', cohoa: 'qs-co-hoa' }[p.tinhcafe] || p.tinhcafe;
            x.since = Math.min(x.since, s.time.m - 3);
            setTimeout(() => DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.03), 900);
          }
          if (p.cafethue) {                             // &cafethue=…: người thuê dãy Làng ĐH với quán (Bước 6D3)
            const v = p.cafethue, CS = DTC.CafeStaff, P = DTC.Props;
            const addT = (type, extra) => P.run('dh', () => {
              const room = DTC.Viewing.emptyRooms('one')[0];
              if (!room) return null;
              const vw = DTC.Viewing.seed(room, type); s.viewing.list.push(vw);
              const t = DTC.Viewing.accept(vw, room, DTC.House.fairPrice(room), 0, 0);
              if (t && extra) Object.assign(t, extra);
              return t;
            });
            if (v === 'lamthem' || v === 'sv') {
              const t = addT('sinh-vien', { happy: 70 });
              if (t && v === 'sv') P.run('dh', () => CS.hire('c-don', CS.tenantPerson(t, 'c-don', 1)));
              else if (t) setTimeout(() => { x.staff.ask = { tid: t.id, role: CS.emptyRole || 'c-don', tier: 1 }; DTC.Situations.schedule('qs-lam-them', t.id, null, s.time.day + s.time.t + 0.03); }, 900);
            } else if (v === 'bao' || v === 'baolam') {
              const B = DTC.Specials.data('bao');
              const t = addT('sinh-vien', { name: B.name, call: B.call, gender: B.gender, age: B.age, happy: 75, look: Object.assign({}, B.look),
                special: { id: 'bao', step: 2, at: s.time.m + 2, tries: 0, f: { tin: true }, done: false } });
              if (t && v === 'baolam') { P.run('dh', () => CS.hire('c-don', CS.tenantPerson(t, 'c-don', C.data.tenant.bao.tier, true))); x.staff.bao = 'lam'; }
              else if (t) setTimeout(() => CS.askCheck(), 900);
            } else {
              const t = addT('nghe-si', { happy: 70 });
              if (t && (v === 'tranh' || v === 'hat')) x.art.push({ tid: t.id, kind: v, call: t.call, look: JSON.parse(JSON.stringify(t.look)), from: s.time.m, sold: v === 'tranh' ? 1 : 0, got: v === 'tranh' ? 400000 : 0 });
              else if (t) setTimeout(() => { x.artM = null; x.artAsked = {}; x.artAsk = t.id; DTC.Situations.schedule('qs-nghe-si', t.id, null, s.time.day + s.time.t + 0.03); }, 900);
            }
          }
          if (p.cafe !== 'ngoai') setTimeout(() => {
            DTC.CafePanel.go('cafe', true);
            if (p.cafekhach) setTimeout(() => DTC.CafeScene.rush(p.cafekhach), 200);
            if (p.gacxep) setTimeout(() => { const S = DTC.CafeScene; S.rushKind('doan'); S.serveAll(); }, 300);
            if (p.lau === 'tren' || p.lau === 'full') setTimeout(() => { const S = DTC.CafeScene; S.rushKind('doan'); if (p.lau === 'full') S.rushKind('hop'); S.serveAll(); if (p.lau === 'tren') S.setFloor(1); }, 300);
            if (p.ngoilau) setTimeout(() => {
              const S = DTC.CafeScene;
              const a = S.forceSit('hoc', 'T1', { sit: 60, sat: 20 }); S.forceSit('hoc', 'L2', { sit: 60, sat: 4 });
              const b = S.forceSit('doc', C.shelf ? 'D1' : 'K1', { sit: 60, sat: 10, moreAt: 10.2 });
              S.forceSit('hoc', 'L4', { sit: 60, sat: 3 });
              const g = [S.forceSit('nhom', 'N2', { sit: 60, sat: 2 }), S.forceSit('nhom', 'N2', { sit: 60, sat: 2, lead: false })];
              g[0].grp = g; g[1].grp = g;
              const s3 = S.people.find(o => o.seat && o.seat.t.id === 'T3'); if (!s3) { const q = S.forceSit('hoc', 'T3'); q.seat.who = null; q.seat.dirty = true; S.people.splice(S.people.indexOf(q), 1); }
              if (a) a.item = 'traDa'; if (b) b.item = 'nuocSam';
            }, 300);
          }, 300);
        }
      }
      if (p.quan) {                                   // =moi dì Năm hỏi sang quán liền · =co đã sang, đứng trong quán (gần trưa) · =ngoai đã sang, đứng ngoài · =het kho trống · =day kho đầy
        const Q = DTC.Quan, x = s.quan;
        x.seenSince.kcn = s.time.m - 1;
        if (p.quan === 'moi') { if (s.money < 80000000) s.money = 80000000; x.askedM = null; setTimeout(() => Q.offerCheck(), 500); }
        else {
          s.money = Math.max(s.money, 80000000);
          Q.buy();
          if (p.quan === 'het') x.stock = {};
          if (p.quan === 'co' || p.quan === 'day' || p.quan === 'ngoai') for (const id of Q.items) { const n = Math.min(Q.item(id).max, 40) - Q.have(id); if (n > 0) Q.add(id, n); }
          if (p.capquan) {                              // &capquan=2: mọi món lên cấp 2 (=max hết cấp), bán sẵn 1500 phần
            const n = p.capquan === 'max' ? 99 : +p.capquan || 0;
            for (const it of Q.ups) x.up[it.id] = Math.min(n, it.levels.length - 1);
            x.total.n = Math.max(x.total.n, n ? 1500 : 0);
          }
          if (p.daban != null) x.total.n = p.daban;
          if (p.hopdong) {                              // &hopdong: Bước 5B, quán đủ hạng (4, =hai thì 5)
            const top = p.hopdong === 'hai';
            for (const it of Q.ups) x.up[it.id] = Math.max(x.up[it.id] || 0, it.levels.length - (top ? 1 : 2));
            x.total.n = Math.max(x.total.n, top ? 2600 : 1300);
          }
          Q.rankCheck(true);
          if (p.hopdong) {
            const v = p.hopdong;
            if (v === 'ky' || v === 'thieu' || v === 'hai') Q.dealSign('may', Q.data.deal.price);
            if (v === 'thieu') x.stock = {};
            x.dealAskM = null; s.time.day = Math.max(s.time.day, Q.data.deal.day);
            if (v === 'hoi' || v === 'hai') setTimeout(() => Q.dealCheck(), 800);
          }
          if (p.quan !== 'ngoai') setTimeout(() => DTC.QuanPanel.go('quan', true), 300);
          if (p.rac) setTimeout(() => DTC.QuanScene.litter(+p.rac || 6), 900);
          if (p.oghep) {                                // &oghep: lầu ở ghép (js/systems/quan-lau.js)
            const L = DTC.QuanLau, l = L.st, v = p.oghep;
            if (v === 'xay') l.until = s.time.m * 30 + s.time.day + 3;
            else {
              l.built = true;
              if (p.caplau) {                           // &caplau=max | n (mọi món cấp n) | giuong:3,mat:2
                l.up = l.up || {};
                for (const it of DTC.data.quan.com.lau.up) l.up[it.id] = 0;
                for (const it of DTC.data.quan.com.lau.up) {
                  const m = it.levels.length - 1, kv = p.caplau.split(',').map(x => x.split(':')).find(x => x[0] === it.id);
                  l.up[it.id] = p.caplau === 'max' ? m : kv ? Math.min(m, +kv[1]) : /^\d+$/.test(p.caplau) ? Math.min(m, +p.caplau) : 0;
                }
              }
              const add = (shift, bed) => { const a = L.make(); a.shift = shift; a.splitOk = true; Object.assign(a, { bed, since: s.time.m * 30 + 1, happy: 60 }); l.people.push(a); return a; };
              if (v === 'chiaca') { l.split = true; for (let b = 0; b < L.beds; b++) add(b % 3 ? 'ngay' : 'dem', b); add('dem', 1); add('ngay', 3); }
              else if (v !== 'trong') { add('ngay', 0); add('dem', 1); add('ngay', 2); }
              if (v === 'hoi') for (let i = 0; i < 2; i++) { const a = L.make(); a.until = (s.time.m * 30 + s.time.day) * 24 + 30; l.asks.push(a); }
              if (v === 'len') setTimeout(() => DTC.QuanLauScene.setOn(true), 700);
              if (p.laurac) L.addRac(+p.laurac || 6);   // &laurac=6: rác có sẵn
              if (p.lauhu) for (const kk of p.lauhu.split(',')) l.jobs.fix[kk] = s.time.m * 30 + s.time.day - 4;   // &lauhu=voi,den,quat: đồ hư 4 ngày
              if (p.lauluat) for (const kv of p.lauluat.split(',')) { const [kk, vv] = kv.split(':'); L.setRule(kk, vv); }   // &lauluat=nau:cho,khach:cho,cua:khoa
              if (p.truonglau && l.people.length) { const t = l.people[0]; if (p.truonglau !== '1') t.careK = p.truonglau; L.setTruong(t.id); }   // &truonglau (=sieng / thuong / luoi)
              if (p.tinhlau) {                          // &tinhlau=matdo: tình huống lầu hiện liền (công ty: tự cho quán hạng 4)
                const id = 'lau-' + ({ matdo: 'mat-do', on: 'on-dem', tamtru: 'tam-tru', chap: 'chap-dien', congty: 'cong-ty' }[p.tinhlau] || p.tinhlau);
                if (id === 'lau-cong-ty') { x.total.n = Math.max(x.total.n || 0, 5000); for (const it of Q.ups) x.up[it.id] = it.levels.length - 1; if (L.fx.bunks < 4) l.up.giuong = 1; }
                setTimeout(() => DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.03), 800);
              }
            }
          }   // &rac=6: sàn có sẵn 6 miếng rác
          if (p.quannguoi) {                            // &quannguoi=muc,thu,don: nhận sẵn người làm (Lành nghề) · =xin: mỗi việc một người xin làm đang đợi · =gioi: Cao thủ
            const H = DTC.Hire, v = p.quannguoi, ids = v === 'xin' || v === 'gioi' || v === '1' ? ['muc', 'thu', 'don'] : v.split(',');
            for (const k of ids) { const c = H.debugAdd('q-' + k, v === 'gioi' ? 3 : 1); if (v !== 'xin') H.take(c.pid); }
          }
          if (p.quanmet != null) for (const w of Object.values(x.staff.list)) w.tired = p.quanmet;   // &quanmet=80: người làm quán mệt sẵn
          if (p.quanso) { const pr = Q.data.price, n = Math.round(p.quanso / pr), a = Math.round(n / 2); x.tab = { quen: a * pr, la: (n - a) * pr, n }; }   // &quanso: sổ nợ có sẵn
          if (p.catgiam) { s.areas = s.areas || {}; const a = s.areas[Q.data.prop] = s.areas[Q.data.prop] || { again: {}, done: {} }; a.cutM = s.time.m; }   // &catgiam: xưởng vừa cắt giảm
          if (p.ghiso) x.tabRule = p.ghiso;
          if (p.baocom) { const P = DTC.data.quan.com.plan, j = P.join, mh = P.minHappy; P.join = { other: 1 }; P.minHappy = 0; Q.setPlan(true); P.join = j; P.minHappy = mh; }   // &baocom: ai cũng đăng ký
          if (p.quantuan != null) x.week = [p.quantuan, p.quantuan, p.quantuan, p.quantuan, p.quantuan, p.quantuan, p.quantuan];
          if (p.chuyenquan) {                           // &chuyenquan=gap | totinh | gianh: hẹn chuyện ở quán liền
            const id = { gap: 'q-gap-nhau', totinh: 'q-to-tinh', gianh: 'q-gianh-ban' }[p.chuyenquan] || 'q-gap-nhau';
            setTimeout(() => {
              const T = DTC.Tenants.list(), N = DTC.Neighbors;
              let a = T[0], b = T[1];
              if (id === 'q-to-tinh') { a = T.find(t => t.gender === 'nam') || a; b = T.find(t => t.gender && t.gender !== a.gender) || b; }
              if (a && b && a !== b) DTC.Situations.schedule(id, a.id, b.id, s.time.day + s.time.t + 0.03);
            }, 800);
          }
          if (p.tinhquan) {                             // &tinhquan=tangca: tình huống quán hiện liền
            const id = { tangca: 'q-tang-ca', thit: 'q-gia-thit', toc: 'q-toc', vesinh: 'q-ve-sinh', ngat: 'q-ngat', ngap: 'q-mua-ngap', tet: 'q-tet', sautet: 'q-sau-tet', dinam: 'q-di-nam-ve' }[p.tinhquan] || p.tinhquan;
            setTimeout(() => DTC.Situations.schedule(id, null, null, s.time.day + s.time.t + 0.03), 800);
          }
          if (p.chilua) {                               // &chilua: Bước 4B chị Lụa
            setTimeout(() => {
              const t = DTC.Tenants.list()[0], v = p.chilua, m = s.time.m;
              if (!t) return;
              Object.assign(t, { name: 'Lụa', call: 'chị Lụa', gender: 'nu' });
              s.specials.stalls = s.specials.stalls.filter(x => x.id !== 'luaCom').concat({ id: 'luaCom', prop: Q.data.prop, who: t.id, from: m, free: 0 });
              x.lua = null; x.luaAskM = null;
              if (v === 'bep' || v === 'hun') Q.luaJoin(v, t);
              else if (v === 'comp' || v === 'gia') { x.lua = { path: 'comp', tid: t.id, m: m - 1, feud: 1, last: null }; if (v === 'gia') DTC.Situations.schedule('q-chi-lua', null, null, s.time.day + s.time.t + 0.03); }
              else if (v === 'daubep') DTC.Situations.schedule('q-dau-bep-lua', null, null, s.time.day + s.time.t + 0.03);
              else Q.luaCheck();
              DTC.People.rebuild();
            }, 800);
          }
          if (p.lamthem) { x.staff.askM = null; setTimeout(() => { DTC.data.quan.com.staff.tenant.ask = 1; DTC.data.quan.com.staff.tenant.day = 1; DTC.QuanStaff.askCheck(); }, 700); }   // &lamthem: người thuê KCN xin phụ quán liền
        }
      }
      if (p.cotmoc) {                                 // Chương 4 Bước 6B: xét cột mốc năm thứ 4
        const v = p.cotmoc, id = p.day2, P = DTC.Props, two = P.of(id);
        s.branch.own = id;
        if (v === 'nhac') { s.chapter.startM = s.time.m - DTC.data.milestone.nhac.at; s.time.day = Math.max(s.time.day, DTC.data.milestone.nhac.day); setTimeout(() => DTC.Milestone.nhacCheck(), 900); }
        else {
          const home = P.of(P.home);
          const rep = (o, n) => { o.reviews = Array.from({ length: 12 }, () => ({ m: s.time.m, stars: n, weight: 1 })); o.repMod = 0; o.rep = n; };   // sao bền (game tính lại từ đánh giá)
          if (v === 'trum' || v === 'ca') { s.debt = 0; s.milestone.freeEarly = true; rep(home, v === 'ca' ? 4.6 : 4.2); rep(two, 4.1); }
          else if (v === 'tre') { s.debt = 0; s.milestone.freeEarly = false; rep(home, 4.2); rep(two, 4.1); }   // hết nợ mà trễ: không thành Ông trùm
          else if (v === 'tam') { rep(home, 4.6); rep(two, 3.4); }
          else { rep(home, 3.6); rep(two, 3.2); }
          if (v === 'ca') s.milestone.broker.answer = 'giu';
          s.chapter.startM = s.time.m - 12;
          setTimeout(() => DTC.Chapters.monthStart(), 900);
        }
      }
      if (p.quanlygoi) {
        const v = p.quanlygoi, id = p.day2, P = DTC.Props, A = s.away, day = s.time.m * T.daysPerMonth + s.time.day;
        Object.assign(s.branch, { own: id, hand: { id, due: day, sched: true, done: true } });
        if (v === 'goi' || v === 'tu' || v === 'cho' || v === 'xem') P.run(id, () => DTC.Staff.hire('quanly'));
        if (v === 'xem' || v === 'xembo') {           // Bước 3C: dãy hai có đủ chuyện để xem nhanh trên Bản đồ
          P.run(id, () => {
            const L = DTC.Tenants.list(), rooms = s.rooms.filter(r => r.tenant);
            if (rooms[0]) rooms[0].broken.push('quat');
            if (rooms[1]) { rooms[1].broken.push('bong-den'); rooms[1].leak = true; }
            if (L[0]) Object.assign(L[0], { leavingAt: s.time.m, happy: 22, owedAmount: 1500000, owedMonths: 1 });
            if (L[1]) L[1].happy = 30;
          });
          const lg = DTC.Away.log(id);
          lg.in.push({ call: 'em Thảo', room: 'D5', rent: 1500000 });
          lg.news.push({ title: 'Sinh nhật tới 1 giờ sáng', choice: 'Tham gia cho vui', by: v === 'xem' ? 'anh Phát' : null });
          A.wait.push({ key: 999, id: 'sinh-nhat', who: null, other: null, prop: id, at: day - 2 });
          setTimeout(() => DTC.Map.open(id), 600);
        }
        if (v === 'phat') P.run(P.home, () => DTC.Staff.hire('quanly'));
        if (v === 'ngan') { const st = DTC.Shop.staff; if (st) Object.assign(st, { tier: 2, since: s.time.m - 6 }); }
        if (v === 'ngan' || v === 'phat') { A.seen = { [id]: day - 5 }; setTimeout(() => DTC.Away.offerCheck(), 300); }
        if (v === 'tu') A.calls = { m: s.time.m, n: { [id]: 2 } };
        if (v === 'goi' || v === 'tu' || v === 'khong') P.run(id, () => DTC.Situations.schedule('sinh-nhat', null, null, s.time.day + s.time.t + 0.05));
        if (v === 'cho') {                            // chuyện lớn (đánh dấu big tạm cho thử): chờ mình tới
          DTC.data.situations.find(x => x.id === 'sinh-nhat').big = true;
          P.run(id, () => DTC.Situations.schedule('sinh-nhat', null, null, s.time.day + s.time.t + 0.05));
        }
      }
      if (p.khu && p.day2) {
        const id = p.day2, P = DTC.Props, day = s.time.m * T.daysPerMonth + s.time.day;
        Object.assign(s.branch, { own: id, hand: { id, due: day, sched: true, done: true } });
        if (p.ql) P.run(id, () => DTC.Staff.hire('quanly'));
        P.run(id, () => {
          const x = DTC.data.situations.find(y => y.id === p.khu);
          if (/type:sinh-vien/.test(x.who)) { const t = DTC.Tenants.list()[0]; if (t) t.type = 'sinh-vien'; }   // chắc có người đúng kiểu
          if (/type:cong-nhan/.test(x.who) || p.khu === 'kcn-cat-giam') for (const t of DTC.Tenants.list().slice(0, 3)) t.type = 'cong-nhan';
          DTC.Situations.schedule(p.khu, null, null, s.time.day + s.time.t + 0.05);
        });
      }
      for (const d of spArea) {                       // tới hạn ghé: đứng ở dãy đó thì tới liền, không thì hàng xóm nhắn + dấu ! trên Bản đồ
        s.specials.areaAt[d.area] = s.time.m;
        if (DTC.Props.cur === d.area) DTC.Specials.arrive(d);
        else if (DTC.Props.has(d.area)) { s.specials.told[d.id] = true; setTimeout(() => DTC.emit('special:waiting', { id: d.id, prop: d.area }), 800); }
      }
      if (p.than !== null && p.day2) {                // Chương 4 Bước 4C: thân hàng xóm chính khu đó
        const id = DTC.Locals.of(p.day2);
        if (id) s.locals.close[id] = p.than;
      }
      if (p.gio !== null || p.ngay !== null || p.tang2 || p.tang3 || p.chuong || p.dacbiet || p.canho) DTC.People.rebuild();   // đổi giờ: đặt lại người cho đúng (đang ngủ hay thức)
    },
  };

  DTC.module('DevPanel', {
    init() {
      const el = document.getElementById('debug');
      if (DEV) window.addEventListener('keydown', e => { if (e.key === '`' && !/INPUT|TEXTAREA/.test(e.target.tagName)) el.hidden = !el.hidden; });   // bảng trạng thái: chỉ máy làm game
      this.el = el;
    },
    frame() {
      if (this.el.hidden) return;
      const s = DTC.state;
      this.el.textContent = [
        'seed ' + s.seed + (DTC.Save.enabled ? '' : '  (không lưu)'),
        'tháng ' + DTC.Clock.month + ' (thứ ' + (s.time.m + 1) + ')  ngày ' + s.time.day + '  ' + DTC.Clock.clockText,
        'chạy: ' + (DTC.Game.running ? 'có' : 'dừng vì ' + [...DTC.Game.holds].join(', ')),
        'tiền ' + DTC.util.money(s.money) + '  nợ ' + DTC.util.money(s.debt) + '  sao ' + s.rep.toFixed(2),
        ...s.rooms.map(r => r.id + ': ' + (r.tenant || 'trống') + '  bền ' + r.durability + '  ' + DTC.util.money(r.rent)),
        'mô-đun: ' + DTC.modules.map(m => m.name).join(', '),
      ].join('\n');
    },
  });
})();
