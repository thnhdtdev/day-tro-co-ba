// Chạy bot cân tiền (Bước 8D Nhà mình). Cần: máy chủ thử đang chạy (python3 tools/serve.py), Node + playwright-core, Chromium.
//   EXE=<đường dẫn chrome-headless-shell> node tools/bot/run.js [seed] [số tháng] [kiểu]
//   kiểu: day (chỉ lo dãy trọ, không đụng nhà) · nha30 (dành 30% tiền dư cho nhà, không để dành xây) · menha (Chương 1 30%, Chương 2 50%,
//         sau đó 90%, để dành xây cấp nhà) · nangphong (lo dãy trọ, dư bao nhiêu nâng cấp phòng bấy nhiêu)
//         vay2 (như ch3luoi mà vay chị Hằng xây tầng 2 ngay đầu Chương 2) · cuối mỗi ván in lời lỗ theo nguồn mỗi tháng từng chương
//         (các kiểu ch3… đều vay chị Hằng xây tầng 2 đầu Chương 2 như người chơi thường làm, từ khi tiệm 0.4.8 lời ít hơn)
//         Chương 3 (Bước 8D, chạy ~40 tháng cho hết Chương 3): ch3luoi (không đụng tính năng mới, không nâng cấp phòng) ·
//         ch3 (vay xây tầng 3, 1 căn hộ, chú Bốn + chị Út, tìm khách, bộ nội thất hợp gu) · ch3dautu (tự bỏ tiền tầng 3, 2 căn hộ, đủ 4 người làm)
//         Tìm người làm (Bước 4): tiemgioi / tiemre / tiemcu (Chương 1–2, người chơi không đứng quầy, người trông tiệm giỏi nhất / rẻ nhất / bé Ngân) ·
//         ch3re (như ch3tuyen mà nhận người lương thấp nhất) · ch3tuyen (như ch3dautu mà tìm người qua đăng nhóm, nhận người bậc cao nhất, cho lên bậc) · ch3trungtam (qua trung tâm)
//   In tiền mỗi quý, tháng lên từng hạng nhà / cấp nhà, số tháng âm tiền. Bot chơi trong trang: tools/bot/bot-core.js, chi tiêu nhà: pol-home.js.
const { chromium } = require('playwright-core');
(async () => {
  const [seed = '11', months = '72', kind = 'menha'] = process.argv.slice(2);
  const KIND = {
    day: { roomUp: false },
    nangphong: { roomUp: true },
    nha30: { roomUp: false, home: true, FRAC: [0.3, 0.3, 0.3], SAVE: 0 },
    menha: { roomUp: false, home: true, FRAC: [0.3, 0.5, 0.9], SAVE: 1 },
    ch3luoi: { roomUp: false, opts: { tang2: 'vay' } },
    vay2: { roomUp: false, opts: { tang2: 'vay' } },
    ch3: { roomUp: false, opts: { tang2: 'vay', tang3: 'vay', canho: 1, staff: ['tho', 'don'], ads: true, sets: true } },
    ch3dautu: { roomUp: false, opts: { tang2: 'vay', tang3: 'tien', canho: 2, staff: ['quanly', 'tho', 'don', 'baove'], ads: true, sets: true } },
    ch3tuyen: { roomUp: false, opts: { tang2: 'vay', tang3: 'tien', canho: 2, staff: ['quanly', 'tho', 'don', 'baove'], ads: true, sets: true, hire: 'nhom', tnUp: true } },
    ch3re: { roomUp: false, opts: { tang2: 'vay', tang3: 'tien', canho: 2, staff: ['quanly', 'tho', 'don', 'baove'], ads: true, sets: true, hire: 'nhom', pick: 'cheap', tnUp: true } },
    tiemgioi: { roomUp: false, opts: { tang2: 'vay', staff: true, hire: 'nhom', lazyShop: true } },
    tiemre: { roomUp: false, opts: { tang2: 'vay', staff: true, hire: 'nhom', pick: 'cheap', lazyShop: true } },
    tiemcu: { roomUp: false, opts: { tang2: 'vay', staff: true, lazyShop: true } },
    ch3trungtam: { roomUp: false, opts: { tang2: 'vay', tang3: 'tien', canho: 2, staff: ['quanly', 'tho', 'don', 'baove'], ads: true, sets: true, hire: 'trungtam', tnUp: true } },
  }[kind];
  if (!KIND) { console.log('Kiểu không có: ' + kind); process.exit(1); }
  const b = await chromium.launch({ executablePath: process.env.EXE || undefined });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 700 } })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8731/?seed=' + seed);
  await p.waitForTimeout(1500);
  await p.addScriptTag({ path: __dirname + '/bot-core.js' });
  if (KIND.home) {
    await p.evaluate(k => { window.FRAC = k.FRAC; window.SAVE = k.SAVE; }, KIND);
    await p.addScriptTag({ path: __dirname + '/pol-home.js' });
  }
  const r = await p.evaluate(([m, k]) => BOT.run(Object.assign({ months: +m }, window.POLICY || {}, { roomUp: k.roomUp }, k.opts || {})), [months, KIND]);
  const tr = n => (n / 1e6).toFixed(0) + 'tr';
  console.log('Ván seed ' + seed + ', ' + months + ' tháng, kiểu ' + kind + ' (' + (r.ms / 1000).toFixed(1) + ' giây)' + (r.lost ? ' · THUA: ' + r.lost : ''));
  for (const x of r.months) if (x.m % 3 === 0) console.log('  T' + x.m + ' · Chương ' + x.ch + ' · tiền ' + tr(x.money) + (x.debt ? ' · nợ ' + tr(x.debt) : '') + ' · người thuê ' + x.tenants + ' · tiệm cấp ' + x.shop + ' · Sang ' + x.sang + ' · hạng ' + x.rank + ' · nhà cấp ' + x.tier);
  const first = {};
  for (const x of r.months) { for (let i = 1; i <= x.rank; i++) if (first['hạng ' + i] == null) first['hạng ' + i] = x.m; if (first['nhà ' + x.tier] == null) first['nhà ' + x.tier] = x.m; }
  console.log('Lên lần đầu (tháng): ' + JSON.stringify(first));
  // Chương 3: từng tháng (dư = thu + chi của tháng), mục tiêu chương
  const c3 = r.months.filter(x => x.ch === 3);
  if (c3.length) {
    console.log('Chương 3 (T là tháng trong chương):');
    for (const x of c3) console.log('  T' + x.k3 + ' · tiền ' + tr(x.money) + (x.debt ? ' · nợ ' + tr(x.debt) : '') + ' · dư ' + tr(x.net) + ' · người thuê ' + x.tenants + ' · bỏ đi mùa metro ' + x.metroLost + ' · sao ' + x.rep.toFixed(1) + (x.staff ? ' · người làm ' + x.staff : '') + (x.sets ? ' · bộ ' + x.sets : ''));
    console.log('Mục tiêu Chương 3: ' + JSON.stringify(r.ch3done || r.ch3goals));
  }
  // Lời lỗ theo nguồn (history[].by: { nguồn: [thu, chi] }), trung bình mỗi tháng của từng chương
  const NAME = { phong: 'tiền phòng', diennuoc: 'điện nước', matbang: 'ki-ốt', chothue: 'cho thuê chỗ', tiem: 'tiệm tạp hoá', hui: 'hụi', coc: 'cọc',
    sua: 'sửa chữa', nangcap: 'nâng cấp', nguoiLam: 'người làm dãy', quangCao: 'tìm khách', tinhhuong: 'tình huống', nha: 'nhà mình', no: 'trả nợ', khac: 'khác', coba: 'Cô Ba thưởng' };
  for (const ch of [1, 2, 3]) {
    const L = r.months.filter(x => x.ch === ch && x.by);
    if (!L.length) continue;
    const sum = {};
    for (const x of L) for (const [k, v] of Object.entries(x.by)) sum[k] = (sum[k] || 0) + v[0] + v[1];
    const avg = Object.entries(sum).map(([k, v]) => [k, v / L.length]).filter(([, v]) => Math.abs(v) >= 5e4).sort((a, b) => b[1] - a[1]);
    const tot = avg.reduce((a, [, v]) => a + v, 0);
    console.log('Chương ' + ch + ' (' + L.length + ' tháng) mỗi tháng: ' + avg.map(([k, v]) => (NAME[k] || k) + ' ' + (v >= 0 ? '+' : '') + (v / 1e6).toFixed(1) + 'tr').join(' · ') + ' = dư ' + (tot / 1e6).toFixed(1) + 'tr');
  }
  console.log('Tháng âm tiền: ' + r.months.filter(x => x.money < 0).length + ' · việc lớn: ' + (r.log.join('; ') || 'không'));
  if (errs.length || r.err.length) console.log('LỖI:', errs.concat(r.err).slice(0, 5));
  await b.close();
})();
