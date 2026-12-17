// Ủng hộ chủ trọ: bảng có lời cảm ơn của Cô Ba, mã VietQR, số tài khoản (nút chép), nội dung chuyển khoản gợi ý.
//   Mở từ màn hình đầu (nút "☕ Ủng hộ chủ trọ" dưới cùng) và Cài đặt. Không đổi quà trong game.
//   Hết chương (Chương 1: trả xong nợ · Chương 2 trở đi: chapter:end): sau cuộc gọi của Cô Ba, Cô Ba nhắn nhỏ một lần mời ủng hộ,
//   có nút Để sau. Mỗi chương chỉ hỏi một lần trên mỗi máy (localStorage ASKED), chơi thử bằng tham số thì không hỏi (thêm ?ungho để thử).
//   Cảm ơn: bảng "Mạnh thường quân hẻm 47" (CONFIG.support.donors), người ủng hộ nhắn tên qua Góp ý. Ai cũng mở xem được:
//   Support.openWall() từ màn hình đầu (dòng chữ "💛 Mạnh thường quân" dưới cùng) và Cài đặt; bảng Ủng hộ cũng có ở cuối.
//   Thông tin tài khoản: CONFIG.support.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const ASKED = 'day-tro-co-ba-ungho';
  // Tên mẫu để xem bảng trông ra sao (chỉ hiện với ?ungho=mau khi CONFIG.support.donors còn trống, không bao giờ hiện cho người chơi)
  const DEMO = [
    { name: 'Minh Thư', note: 'Mong Chương 3 lắm luôn!' },
    { name: 'Khoa Nguyễn', note: 'Anh Tuấn nợ hoài mà thương ghê' },
    { name: 'bé Mèo Mập' },
    { name: 'Hoàng Long', note: 'Chủ trọ ngoài đời ghé ủng hộ' },
    { name: 'Trang Đà Lạt', note: 'Gửi lời thăm Cô Ba' },
    { name: 'Một người chơi giấu tên' },
  ];

  function copy(text, done) {
    const ok = () => { DTC.Sound.play('coin'); done(); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(ok, () => fallback(text) && ok()); return; }
    if (fallback(text)) ok();
  }
  function fallback(text) {                                   // file:// hoặc trình duyệt cũ
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }

  // Bảng cảm ơn "Mạnh thường quân hẻm 47": bảng gỗ, mỗi người một tờ giấy ghim. Chỉ ghi tên (và lời nhắn nếu có), không tặng gì trong game.
  function wall(C) {
    const demo = !(C.donors || []).length && /[?&]ungho=mau\b/.test(location.search);
    const names = demo ? DEMO : (C.donors || []).filter(Boolean).map(d => typeof d === 'string' ? { name: d } : d);
    const box = el('div', 'sp-wall');
    const plate = el('div', 'sp-plate');
    plate.appendChild(el('span', null, 'MẠNH THƯỜNG QUÂN HẺM 47'));
    box.appendChild(plate);
    box.appendChild(el('p', 'sp-wall-sub', names.length
      ? names.length + ' ly cà phê đã tới tay chủ trọ. Cô Ba cảm ơn từng người!' + (demo ? ' (tên mẫu, chỉ hiện khi thử)' : '')
      : 'Bảng còn trống, chờ người đầu tiên nè!'));
    if (names.length) {
      const list = el('div', 'sp-notes');
      names.forEach((d, i) => {
        const n = el('div', 'sp-paper c' + (i % 4));
        n.appendChild(el('b', null, '☕ ' + d.name));
        if (d.note) n.appendChild(el('span', null, d.note));
        list.appendChild(n);
      });
      box.appendChild(list);
    }
    const tell = el('p', 'sp-note sp-wall-tell', 'Ủng hộ xong, nhắn tên (biệt danh cũng được) để được ghim lên bảng. ');
    if (DTC.Feedback) tell.appendChild(btn('pill btn sp-copy sp-tell', 'Nhắn tên', () => { DTC.Sound.play('click'); close(); DTC.Feedback.open('khac', 'Mình đã ủng hộ, ghi tên mình lên bảng Mạnh thường quân: '); }));
    box.appendChild(tell);
    return box;
  }

  // mode: 'full' (mặc định: lời Cô Ba, QR, tài khoản, bảng Mạnh thường quân) · 'wall' (chỉ bảng Mạnh thường quân, có nút sang Ủng hộ)
  function render(mode) {
    const C = DTC.CONFIG.support, card = $('support-card'), wallOnly = mode === 'wall';
    card.innerHTML = '';
    card.scrollTop = 0;
    const head = el('div', 'sp-head');
    const face = el('div', 'sp-face');
    try { face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'), 0.5)); } catch (e) { /* chưa có hình: bỏ qua */ }
    head.appendChild(face);
    const words = el('div');
    words.appendChild(el('h2', null, wallOnly ? 'Mạnh thường quân hẻm 47 💛' : 'Ủng hộ chủ trọ ☕'));
    const any = (C.donors || []).length || /[?&]ungho=mau\b/.test(location.search);
    words.appendChild(el('p', 'sp-text', wallOnly
      ? (any ? 'Mấy người này đã mời chủ trọ ly cà phê để game có thêm chương mới. Cô Ba ghim tên lên bảng cảm ơn nè!'
        : 'Ai mời chủ trọ ly cà phê để game có thêm chương mới thì Cô Ba ghim tên lên bảng này cảm ơn nha!')
      : 'Game miễn phí, chơi đủ hết không cần trả gì. Nếu con thấy vui, mời chủ trọ ly cà phê để có thêm sức làm chương mới nha. Cô cảm ơn nhiều!'));
    head.appendChild(words);
    card.appendChild(head);
    if (wallOnly) {
      card.appendChild(wall(C));
      const row = el('div', 'sp-btns');
      row.appendChild(btn('big-btn', '☕ Mời cà phê', () => { DTC.Sound.play('click'); render('full'); }));
      row.appendChild(btn('big-btn alt', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
      card.appendChild(row);
      return;
    }

    const mid = el('div', 'sp-mid');
    const qr = el('img', 'sp-qr');
    qr.src = C.qr; qr.alt = 'Mã VietQR chuyển khoản ' + C.bank + ' ' + C.account;
    mid.appendChild(qr);
    const info = el('div', 'sp-info');
    info.appendChild(el('p', 'sp-how', 'Mở app ngân hàng hoặc ví (Momo, ZaloPay…) → Quét mã QR. Hoặc chuyển khoản theo số tài khoản:'));
    const line = (label, value, canCopy) => {
      const r = el('div', 'sp-row');
      r.appendChild(el('span', 'sp-lbl', label));
      r.appendChild(el('b', 'sp-val', value));
      if (canCopy) {
        const b = btn('pill btn sp-copy', 'Chép', () => copy(value, () => { b.textContent = 'Đã chép ✓'; setTimeout(() => { b.textContent = 'Chép'; }, 1800); }));
        r.appendChild(b);
      }
      info.appendChild(r);
    };
    line('Ngân hàng', C.bank);
    line('Chủ tài khoản', C.name);
    line('Số tài khoản', C.account, true);
    line('Nội dung', C.note, true);
    info.appendChild(el('p', 'sp-note', 'Tiền ủng hộ dùng để làm chương mới và sửa lỗi cho game chạy mượt hơn. Bao nhiêu cũng quý. Tiền đi thẳng qua ngân hàng, game không giữ thông tin thanh toán nào.'));
    mid.appendChild(info);
    card.appendChild(mid);

    card.appendChild(wall(C));
    card.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
  }

  function close() { $('support').hidden = true; }

  // ----- Cô Ba nhắn nhỏ khi hết chương -----
  const asked = () => { try { return JSON.parse(localStorage.getItem(ASKED)) || {}; } catch (e) { return {}; } };
  function ask(n) {
    const dev = DTC.Dev && DTC.Dev.testing, force = /[?&]ungho\b/.test(location.search);
    if ((dev && !force) || (!force && asked()[n])) return;
    try { const a = asked(); a[n] = Date.now(); localStorage.setItem(ASKED, JSON.stringify(a)); } catch (e) { /* bỏ qua */ }
    const soon = DTC.data.chapters.find(c => c.soon), next = soon ? 'Chương ' + soon.n : 'chương mới';
    DTC.UI.modal({
      face: DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'),
      title: 'Cô Ba nhắn nhỏ ☕',
      text: [
        n === 1 ? 'Con giỏi quá trời! Trả xong nợ cho cô rồi đó.' : 'Con giỏi quá trời! Qua được Chương ' + n + ' rồi đó.',
        'À mà người làm ra cái dãy trọ này cũng đang ráng làm ' + next + '. Tiền ủng hộ để làm ' + next + ' với sửa lỗi cho game chạy mượt hơn.',
        'Thương thì ghé mời chủ trọ ly cà phê nha con. Không có cũng không sao, game vẫn miễn phí đủ hết!',
      ],
      buttons: [
        { label: '☕ Mời cà phê', onClick: () => DTC.Support.open() },
        { label: 'Để sau', kind: 'alt' },
      ],
    });
  }

  DTC.module('Support', {
    init() {
      $('support').addEventListener('click', e => { if (e.target.id === 'support') close(); });
      // Sau cuộc gọi hết chương của Cô Ba (coba.js hẹn 400 ms; hộp xếp hàng nên hiện sau khi đóng cuộc gọi)
      DTC.on('game:ending', () => setTimeout(() => ask(1), 500));
      DTC.on('chapter:end', ({ chapter }) => setTimeout(() => ask(chapter.n), 500));
    },
    open() { render('full'); $('support').hidden = false; },
    // Chỉ bảng Mạnh thường quân (màn hình đầu, Cài đặt)
    openWall() { render('wall'); $('support').hidden = false; },
    close,
    ask,
  });
})();
