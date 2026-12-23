// Bot cân tiền quán theo khu (Bước 8D quán). Cần máy chủ thử (python3 tools/serve.py), Node + playwright-core, Chromium.
//   EXE=<chrome-headless-shell> node tools/bot/quan.js <quán> <cấp> <người> <cách> [số tháng] [tháng bắt đầu] [seed]
//   quán: quan | cafe | cantin · cấp: 0 | 2 | max | len (từ cấp 0, dư tiền thì nâng) · người: 0 | 1 (đủ người Lành nghề) | gioi (Cao thủ)
//   cách: dung (mình đứng quán suốt giờ mở cửa) | vang (mình đi chỗ khác, người làm bán giùm)
//   LAU=luoi | cham | truong | max: quán cơm có lầu ở ghép (đã sửa, trống): luoi nhận người hỏi ở, không dọn / sửa · cham nhận, dọn rác, sửa đồ mỗi ngày ·
//     truong nhận, nhờ người đầu tiên làm trưởng lầu, không tự dọn · max nâng hết đồ trên lầu, cho chia ca, trưởng lầu, dọn, sửa.
//   Người làm tính cách thường (NORM=0: để ngẫu nhiên như ván thật). In lời quán từng tháng (bán, nguyên liệu, lương, thuê… trừ tiền nâng cấp). Kết quả: KICH-BAN-QUAN.md Bước 8D.
const { chromium } = require('playwright-core');
(async () => {
  const [shop = 'quan', cap = 'max', staff = '1', mode = 'dung', months = '3', thang = '', seed = '7'] = process.argv.slice(2);
  const q = ['seed=' + seed, shop + '=' + (mode === 'vang' ? 'ngoai' : 'co')];
  if (cap !== 'len') q.push('cap' + shop + '=' + (cap === '0' ? '0' : cap));
  if (shop === 'quan' && cap === 'max') q.push('daban=3000');
  if (staff !== '0') q.push(shop + 'nguoi=' + staff);
  if (thang) q.push('thang=' + thang);
  const lau = shop === 'quan' && process.env.LAU || '';
  if (lau) q.push('oghep=trong' + (lau === 'max' ? '&caplau=max' : ''));
  q.push('gio=6', 'ngay=1');
  const b = await chromium.launch({ executablePath: process.env.EXE || undefined });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8731/?' + q.join('&'));
  await p.waitForTimeout(2500);
  await p.addScriptTag({ path: __dirname + '/pol-quan.js' });
  const r = await p.evaluate(o => QBOT.run(o), { shop, mode, months: +months, up: cap === 'len', norm: process.env.NORM !== '0', lau });
  const tr = n => (n / 1e6).toFixed(1) + 'tr';
  console.log(shop + ' cấp ' + cap + ' · người ' + staff + ' · ' + mode + (lau ? ' · lầu ' + lau : '') + ' · ' + months + ' tháng (' + (r.ms / 1000).toFixed(0) + ' giây) · ?' + q.join('&'));
  for (const x of r.months) {
    const top = Object.entries(x.by).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 7).map(([k, v]) => k + ' ' + tr(v)).join(' · ');
    console.log('  T' + x.m + ' (tháng ' + x.cal + ', ' + x.days + ' ngày) lời ' + tr(x.net) + ' = thu ' + tr(x.in) + ' chi ' + tr(x.out + x.upSpent) + (x.upSpent ? ' (nâng cấp ' + tr(x.upSpent) + ')' : '') + ' · ' + x.st + '\n     ' + top + (x.d ? '\n     ngày: ' + Object.entries(x.d).filter(([, v]) => v).map(([k, v]) => k + ' ' + Math.round(v)).join(' ') : ''));
  }
  const full = r.months.filter(x => x.days >= 28);
  if (lau) for (const x of r.months) console.log('  lầu T' + x.m + ': ' + (x.lau || []).join(' · '));
  if (lau && full.length) console.log('  ⇒ lầu lời trung bình ' + tr(full.reduce((a, x) => a + (x.lauNet || 0), 0) / full.length) + '/tháng (tiền giường − điện nước − sửa, chưa tính tiền ăn dưới quán)');
  if (full.length) console.log('  ⇒ lời trung bình ' + tr(full.reduce((a, x) => a + x.net, 0) / full.length) + '/tháng (' + full.length + ' tháng đủ)');
  console.log('  đã bán ' + r.total + ' · tiền ' + tr(r.money) + (r.rank != null ? ' · hạng ' + r.rank : '') + (r.star != null ? ' · sao ' + r.star.toFixed(2) : '') + ' · ' + r.lv);
  if (r.log.length) console.log('  ' + r.log.join('; '));
  if (errs.length || r.err.length) console.log('LỖI:', errs.concat(r.err).slice(0, 5));
  await b.close();
})();
