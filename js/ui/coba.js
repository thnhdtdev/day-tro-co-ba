// Cô Ba gọi video từ Đà Lạt. Ván mới: gọi chào và giới thiệu dãy trọ.
// Bước 6 thêm: mẹo, kể chuyện cũ, nhận xét cuối tháng, giao nhiệm vụ.
(function () {
  DTC.module('CoBa', {
    init() {
      DTC.on('game:new', () => setTimeout(() => !(DTC.Title && DTC.Title.isOpen) && this.call('Cô Ba gọi video', [
        'Alo con! Cô Ba nè, Đà Lạt lạnh ghê.',
        'Dãy trọ cô giao con nha. Anh Tuấn phòng 2 đang nợ 2 tháng, bác Sáu phòng 4 ở với cô mười năm rồi.',
        'Phòng 1 với phòng 3 còn trống. Ráng lên nghen con!',
      ], 'Dạ, con biết rồi'), 400));   // chờ khung hình co giãn xong

      // Đầu giai đoạn mới: Cô Ba gọi, giao nhiệm vụ, cho một mẹo
      DTC.on('month:start', () => {
        const md = DTC.Clock.monthData;
        if (!md.call || DTC.state.ending) return;
        setTimeout(() => this.call('Cô Ba gọi video · tháng ' + DTC.Clock.month, [md.call,
          'Nhiệm vụ của cô: ' + md.quest.text.toLowerCase() + '. Làm được cô gửi thưởng!',
          DTC.Lines.pick(['coBa'], DTC.util.chance(0.5) ? 'meo' : 'chuyenCu')], 'Dạ, con nhớ rồi'), 300);
      });
      DTC.on('story:tuanPaid', ({ amount }) => setTimeout(() => this.call('Anh Tuấn trả đủ nợ!', [
        'Anh Tuấn gửi đủ ' + DTC.util.money(amount) + ', còn hứa từ nay đóng tiền đúng ngày.',
        'Cô nói rồi mà, thằng Tuấn tốt bụng lắm. Con giữ nó lại là đúng đó!'], 'Dạ'), 200));
      DTC.on('story:mystery', ({ tenant, celeb }) => setTimeout(() => this.call(celeb ? 'Lộ mặt: ngôi sao trốn fan!' : 'Lộ mặt: trốn nợ!', celeb
        ? ['Con ơi! Khách bí ẩn phòng ' + tenant.room + ' là ' + tenant.call + ' đó, trốn fan về đây ở!', 'Giờ fan kéo tới chụp hình dãy trọ mình, nổi tiếng luôn rồi!']
        : ['Chủ nợ kéo tới đập cửa phòng ' + tenant.room + '! Khách bí ẩn trốn nợ, ôm đồ chạy mất rồi.', 'Thôi, may là tiền 6 tháng con cầm rồi. Mà tiếng xấu thì đồn xa lắm…'],
      'Trời đất…'), 300));
      DTC.on('story:loan', ({ amount }) => setTimeout(() => this.call('Cô Ba gửi tiền', ['Con ơi, cô nghe nói tháng này con kẹt tiền.',
        'Cô gửi con ' + DTC.util.money(amount) + ' nè. Chỉ lần này thôi nha, lần sau âm tiền hai tháng liền là ngân hàng siết nhà đó.'], 'Dạ, con cảm ơn cô'), 300));
      DTC.on('story:news', ({ news }) => setTimeout(() => this.call('Tin trong dãy', news, 'Dạ'), 600));
      DTC.on('game:ending', ({ kind, rep, tenants }) => setTimeout(() => {
        DTC.Sound.play('party');
        const good = rep >= 3 && tenants > 0;
        if (kind === 'som') this.call('Cô Ba về thăm!', ['Con trả hết nợ sớm rồi! Cô bắt xe từ Đà Lạt về liền nè.',
          'Tối nay mở tiệc cả dãy, cô bao! Đèn lồng giăng đầy hành lang luôn.',
          good ? 'Dãy trọ đông vui, tiếng tốt. Cô giao hẳn cho con đó nha.' : 'Nợ thì hết rồi, giờ lo cho người thuê vui hơn nữa nha con.',
          'Tháng sau cô gọi bàn chuyện năm mới nha. Có chuyện lớn lắm!'], 'Mở tiệc thôi!');
        else this.call('Trả xong nợ!', ['Đúng hạn luôn, con giỏi lắm! Cô mừng muốn khóc.',
          good ? 'Dãy trọ vẫn đông người, tiếng tốt. Cô yên tâm rồi.' : 'Nợ hết rồi, ráng giữ người thuê thêm nha con.',
          'Tháng sau cô gọi bàn chuyện năm mới nha. Có chuyện lớn lắm!'], 'Chơi tiếp');
      }, 400));

      // Chương (V2): vào chương mới thì Cô Ba gọi giới thiệu (chờ màn hình đầu đóng nếu đang mở)
      const intro = () => {
        const c = DTC.state && DTC.state.chapter;
        if (!c || c.intro || (DTC.Title && DTC.Title.isOpen)) return;
        const d = DTC.Chapters.data;
        if (!d.intro) { c.intro = true; return; }
        c.intro = true;
        this.call('Cô Ba gọi · Chương ' + d.n + ': ' + d.name, d.intro.concat([DTC.Lines.pick(['coBa'], 'meo2')]), 'Dạ, con làm liền!');
      };
      DTC.on('chapter:start', () => setTimeout(intro, 700));
      DTC.on('title:close', () => setTimeout(intro, 500));
      DTC.on('game:loaded', () => setTimeout(intro, 600));
      DTC.on('chapter:end', ({ chapter, ok, goals, reward, next }) => setTimeout(() => {
        DTC.Sound.play(ok ? 'party' : 'summary');
        const list = goals.map(g => (g.ok ? '✓ ' : '✗ ') + g.title + ' (' + g.text + ')').join(' · ');
        if (chapter.n === 4 && DTC.Milestone.mark) return;          // Chương 4: cắt cảnh Cô Ba về (js/ui/milestone-cut.js) rồi mới nói (milestoneCall)
        this.call('Hết Chương ' + chapter.n + ': ' + chapter.name, (ok ? chapter.outroGood : chapter.outroBad).concat([list],
          next && next.soon ? ['Chương ' + next.n + ' (' + next.name + ') sẽ có ở bản sau. Giờ con cứ làm chủ trọ tiếp, không giới hạn nha!'] : []),
        ok ? 'Cảm ơn cô!' : 'Dạ, con sẽ cố');
      }, 400));

      // Chương 4 Bước 6B: hai tháng trước khi về, Cô Ba gọi nhắc
      DTC.on('milestone:nhac', ({ lines }) => setTimeout(() => this.call('Cô Ba gọi', lines, 'Dạ, con chờ cô về'), 400));

      // Xây dựng
      DTC.on('build:start', ({ key, loan }) => DTC.UI.toast('Đã nộp hồ sơ xin phép xây ' + DTC.data.house.builds[key].name.toLowerCase() + (loan ? '. Khoản vay cộng vào nợ.' : '.'), 4500));
      DTC.on('build:stage', () => DTC.Render.resize());           // giàn giáo cao hơn mái: tính lại mức vừa khít
      DTC.on('build:stage', ({ key }) => setTimeout(() => this.call('Bắt đầu thi công!', [key === 'tang3' ? 'Chú Bảy ký giấy rồi con. Thợ dựng giàn giáo trên mái tầng 2 sáng nay, tầng 2 ồn nhất đó.' : 'Giấy phép có rồi con. Thợ dựng giàn giáo sáng nay.',
        'Hai tháng này cả dãy sẽ ồn với bụi, người già với cặp đôi than nhiều nhất. Ráng chiều tụi nó chút nha.'], 'Dạ'), 300));
      DTC.on('build:done', ({ key }) => {
        DTC.Render.resize();                     // nhà cao lên: tính lại mức vừa khít
        DTC.Viewing.batch(DTC.data.house.rooms.filter(r => r.requires === key).map(r => r.id));
        DTC.Sound.play('party');
        setTimeout(() => (key === 'tang3'
          ? this.call('Tầng 3 xong rồi!', ['Ba tầng lầu rồi con ơi! Bốn phòng mới, đứng trên đó thấy cả cầu metro.',
            'Dây phơi với bồn nước dời lên sân thượng mới. Con sắm ghế, trồng rau trên đó thì cả dãy mê lắm (Nâng cấp → Chung cả dãy → Sân thượng).',
            'Tầng 3 hè nóng, người già ngại leo, con tính giá cho khéo nha.'], 'Mở cửa đón khách!')
          : this.call('Tầng 2 xong rồi!', ['Đẹp quá con ơi! Bốn phòng mới tinh, có ban công với sân thượng phơi đồ.',
            'Người ta tới xem phòng liền nè. Tầng trên giá cao hơn chút mà không lo ngập.'], 'Mở cửa đón khách!')), 400);
      });

      // Người đặc biệt (V2 Bước 4)
      DTC.on('viewer:arrive', ({ viewer }) => {
        if (viewer.special) { DTC.Sound.play('event'); DTC.UI.toast('★ Người đặc biệt tới xem phòng: ' + viewer.call + '. Chỉ ghé một lần thôi!', 5000); }
      });
      DTC.on('special:runaway', ({ tenants }) => setTimeout(() => this.call('Phòng trống trơn!', [
        'Con ơi, sáng nay hàng xóm thấy ' + tenants.map(x => x.call + ' (' + x.room + ')').join(' với ') + ' ôm máy tính đi từ 4 giờ sáng.',
        'Gọi vốn thất bại nên bỏ trốn rồi. Tiền cọc thì mình giữ lại, phòng trống thì đón khách mới thôi con.',
      ], 'Dạ…'), 400));

      // Tăng giá bác Sáu: Cô Ba gọi liền
      DTC.on('tenant:price', ({ tenant, delta }) => {
        if (tenant.id !== 'bac-sau' || delta <= 0) return;
        tenant.happy = Math.max(0, tenant.happy - 7);
        setTimeout(() => this.call('Cô Ba gọi gấp', [
          'Alo con! Bác Sáu mới gọi cô nè.',
          'Con tăng giá bác hả? Bác ở với cô mười năm, chưa trễ tiền ngày nào đó con.',
          'Thôi con tính sao thì tính, mà nhớ giữ tình làng nghĩa xóm nha.',
        ], 'Dạ, con biết rồi'), 900);
      });
    },

    // Hết Chương 4: sau cắt cảnh + Tổng kết 4 năm, Cô Ba nói theo cột mốc (end = dữ liệu chapter:end). Xong thì 'milestone:done'
    milestoneCall(end) {
      const { goals, ok, reward, next } = end, mk = DTC.Milestone.mark, x = DTC.data.milestone.marks.find(z => z.id === mk.id);
      const list = goals.map(g => (g.ok ? '✓ ' : '✗ ') + g.title + ' (' + g.text + ')').join(' · ');
      DTC.Sound.play(ok ? 'party' : 'summary');
      DTC.UI.modal({
        face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
        title: 'Cột mốc năm thứ 4: ' + x.name,
        text: DTC.Milestone.outro().concat([list + (ok ? ' · Cô thưởng ' + DTC.util.moneyShort(reward) + '!' : '')],
          mk.paper ? ['📜 Giấy tờ dãy trọ hẻm 47 giờ đứng tên con.'] : [], x.title ? ['🏅 Danh hiệu mới: ' + x.title + '.'] : [],
          next && next.soon ? ['Chương ' + next.n + ' (' + next.name + ') sẽ có ở bản sau. Giờ con cứ làm chủ trọ tiếp, không giới hạn nha!'] : []),
        buttons: [{ label: 'Cảm ơn cô!', onClick: () => DTC.emit('milestone:done', { mark: mk }) }],
      });
    },

    call(title, text, ok) {
      DTC.Sound.play('coba');
      DTC.UI.modal({
        face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
        title, text,
        buttons: [{ label: ok || 'Dạ' }],
      });
    },
  });
})();
