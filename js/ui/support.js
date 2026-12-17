// Ủng hộ chủ trọ: bảng có lời cảm ơn của Cô Ba, mã VietQR, số tài khoản (nút chép), nội dung chuyển khoản gợi ý.
//   Mở từ màn hình đầu (nút "☕ Ủng hộ chủ trọ" dưới cùng) và Cài đặt. Không đổi quà trong game.
//   Hết chương (Chương 1: trả xong nợ · Chương 2 trở đi: chapter:end): sau cuộc gọi của Cô Ba, Cô Ba nhắn nhỏ một lần mời ủng hộ,
//   có nút Để sau. Mỗi chương chỉ hỏi một lần trên mỗi máy (localStorage ASKED), chơi thử bằng tham số thì không hỏi (thêm ?ungho để thử).
//   Cảm ơn: bảng "Mạnh thường quân hẻm 47" (CONFIG.support.donors), người ủng hộ nhắn tên qua Góp ý.
//   Thông tin tài khoản: CONFIG.support.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const ASKED = 'day-tro-co-ba-ungho';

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

  function render() {
    const C = DTC.CONFIG.support, card = $('support-card');
    card.innerHTML = '';
    const head = el('div', 'sp-head');
    const face = el('div', 'sp-face');
    try { face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'), 0.5)); } catch (e) { /* chưa có hình: bỏ qua */ }
    head.appendChild(face);
    const words = el('div');
    words.appendChild(el('h2', null, 'Ủng hộ chủ trọ ☕'));
    words.appendChild(el('p', 'sp-text', 'Game miễn phí, chơi đủ hết không cần trả gì. Nếu con thấy vui, mời chủ trọ ly cà phê để có thêm sức làm chương mới nha. Cô cảm ơn nhiều!'));
    head.appendChild(words);
    card.appendChild(head);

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

    // Bảng cảm ơn: chỉ ghi tên, không tặng gì trong game
    const wall = el('div', 'sp-wall');
    wall.appendChild(el('h3', null, 'Mạnh thường quân hẻm 47 💛'));
    const names = (C.donors || []).filter(Boolean);
    if (names.length) {
      const list = el('div', 'sp-names');
      for (const n of names) list.appendChild(el('span', 'sp-name', n));
      wall.appendChild(list);
    } else wall.appendChild(el('p', 'sp-note', 'Bảng còn trống, chờ người đầu tiên nè!'));
    const tell = el('p', 'sp-note', 'Ủng hộ xong, nhắn tên (biệt danh cũng được) cho chủ game để được ghi lên bảng này. ');
    if (DTC.Feedback) tell.appendChild(btn('pill btn sp-copy sp-tell', 'Nhắn tên', () => { DTC.Sound.play('click'); close(); DTC.Feedback.open('khac', 'Mình đã ủng hộ, ghi tên mình lên bảng Mạnh thường quân: '); }));
    wall.appendChild(tell);
    card.appendChild(wall);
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
    open() { render(); $('support').hidden = false; },
    close,
    ask,
  });
})();
