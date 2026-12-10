// Làm lại ảnh xem trước assets/og-image.png (1200×630, thẻ og:image trong index.html).
// Cách chạy: python3 tools/serve.py, rồi ở thư mục có playwright (npm i playwright):
//   node tools/og-image.js '?tiem&tang2&gio=6.5' 2500   → ghi ra og-image.png ở thư mục đang đứng, xem rồi chép vào assets/
// Lấy bảng hiệu của màn hình đầu, ghép lên cảnh trong game (cho đủ người vào mọi phòng), thêm dải chữ dưới.
const { chromium } = require('playwright');
const q = process.argv[2] || '?tiem&tang2&gio=6.5';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || undefined });
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 } });
  const t = await ctx.newPage();
  await t.goto('http://127.0.0.1:8731/'); await t.waitForTimeout(1200);
  const sign = await t.evaluate(() => document.querySelector('.ts-sign').outerHTML);
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8731/' + q); await p.waitForTimeout(1500);
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { if (DTC.UI.modalOpen) document.querySelector('#modal-buttons button').click(); }); await p.waitForTimeout(400); }
  await p.evaluate(() => { DTC.UI.modal = () => {};
    const types = DTC.data.tenantTypes.map(k => k.id); let i = 0;
    for (const r of DTC.state.rooms) if (!r.tenant && !r.kiosk) {
      const ty = types[i % types.length];
      DTC.Tenants.add({ id: 'og' + i, name: 'Khách ' + i, type: ty, age: 22 + i, room: r.id, rent: 2500000, registered: true, look: DTC.Looks.random(ty) }); i++;
    }
    DTC.People.rebuild();
  });
  await p.waitForTimeout(+(process.argv[3] || 2500));
  await p.evaluate(sign => {
    DTC.Game.hold('og');
    for (const e of document.querySelectorAll('#stage > *:not(#game), body > *:not(#app), #app > *:not(#stage)')) e.style.visibility = 'hidden';
    const w = document.createElement('div'); w.innerHTML = sign; w.id = 'og-sign';
    w.style.cssText = 'position:fixed;left:50%;top:-6px;transform:translateX(-50%) scale(.8);transform-origin:top center;z-index:999';
    document.body.appendChild(w);
    const f = document.createElement('div');
    f.innerHTML = '<span>Làm chủ dãy trọ · chọn người thuê · xử lý drama</span><b>Chơi miễn phí: daytro.io.vn</b>';
    f.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:72px;display:flex;align-items:center;justify-content:center;gap:28px;z-index:999;font:800 26px Nunito,sans-serif;color:#fff4dc;background:linear-gradient(180deg,rgba(43,29,22,.0),rgba(43,29,22,.92) 35%);text-shadow:0 2px 0 #2b1d16';
    f.querySelector('b').style.cssText = 'background:#e0a33a;color:#2b1d16;padding:6px 16px;border-radius:10px;text-shadow:none;box-shadow:0 3px 0 #8a5a1c';
    document.body.appendChild(f);
  }, sign);
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'og-image.png' });
  await b.close();
})();
