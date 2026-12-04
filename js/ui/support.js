// Ủng hộ chủ trọ: bảng có lời cảm ơn của Cô Ba, mã VietQR, số tài khoản (nút chép), nội dung chuyển khoản gợi ý.
//   Mở từ màn hình đầu (nút "☕ Ủng hộ chủ trọ" dưới cùng) và Cài đặt. Không bật lên giữa lúc chơi, không đổi quà trong game.
//   Thông tin tài khoản: CONFIG.support.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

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
    info.appendChild(el('p', 'sp-note', 'Ủng hộ bao nhiêu cũng quý. Tiền đi thẳng qua ngân hàng, game không giữ thông tin thanh toán nào.'));
    mid.appendChild(info);
    card.appendChild(mid);
    card.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
  }

  function close() { $('support').hidden = true; DTC.Game.release('support'); }

  DTC.module('Support', {
    init() { $('support').addEventListener('click', e => { if (e.target.id === 'support') close(); }); },
    open() { render(); $('support').hidden = false; DTC.Game.hold('support'); },
    close,
  });
})();
