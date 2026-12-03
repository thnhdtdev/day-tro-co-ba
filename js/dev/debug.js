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
//   ?chuong=2            vào thẳng Chương 2 (coi như đã trả xong nợ V1): kiểu người mới, hợp đồng, điện nước
//   ?doi                 cuộc đời người thuê chạy nhanh ×8 (ra trường, yêu, cưới, có con… hay xảy ra)
//   ?dacbiet=khoa        người đặc biệt tới xem phòng ngay (nhiều người: ?dacbiet=khoa,mai,dat), chuỗi chuyện mỗi bước cách 1 tháng
//                        id: khoa, mai, dat, hanh, nam, minjun, vyvan, linh (data/specials.js). Cần có phòng trống (thêm &tang2)
// Phím ` (dưới Esc): bật/tắt bảng xem trạng thái. Trong Console gõ DTC.state để xem hết.
(function () {
  const q = new URLSearchParams(location.search);
  const num = k => (q.has(k) && q.get(k) !== '' ? Number(q.get(k)) : null);

  DTC.Dev = {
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
      chuong: num('chuong'),
      doi: q.has('doi'),
      dacbiet: q.has('dacbiet') ? (q.get('dacbiet') || '').split(',').filter(Boolean) : null,
    },
    get testing() { return [...q.keys()].length > 0; },

    // main.js gọi sau khi đã có ván (mới hoặc tải)
    apply() {
      const p = this.params, s = DTC.state, T = DTC.CONFIG.time;
      if (this.testing) DTC.Save.enabled = false;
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
      if (p.tang2 && !s.built.tang2) { DTC.House.addBuilt('tang2', { durability: 100, rent: 1700000 }); DTC.Viewing.batch(['P5', 'P6', 'P7', 'P8']); }
      if (p.dacbiet) {
        DTC.Specials.fast = true;
        if (s.chapter.n < 2) DTC.Chapters.jump(2);
        for (const id of p.dacbiet) { const d = DTC.Specials.data(id); if (d) DTC.Specials.arrive(d); }
      }
      if (p.gio !== null || p.ngay !== null || p.tang2 || p.chuong || p.dacbiet) DTC.People.rebuild();   // đổi giờ: đặt lại người cho đúng (đang ngủ hay thức)
    },
  };

  DTC.module('DevPanel', {
    init() {
      const el = document.getElementById('debug');
      window.addEventListener('keydown', e => { if (e.key === '`' && !/INPUT|TEXTAREA/.test(e.target.tagName)) el.hidden = !el.hidden; });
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
