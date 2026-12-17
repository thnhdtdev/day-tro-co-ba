// Góp ý / báo lỗi: người chơi gõ vài dòng, game gửi kèm hoàn cảnh (bản game, chương, tháng, tiền, loại máy, lỗi gần nhất)
// và (tuỳ chọn) ván đang chơi để dễ tìm lỗi. Không gửi email, không gửi tên Google.
//   Lưu vào Firestore feedback/{id} qua DTC.Cloud.feedback (không cần đăng nhập). Chủ game đọc ở Firebase Console → Firestore → feedback.
//   Mở từ: Cài đặt, chân màn hình đầu, Sổ tay, hộp "Game bị lỗi" (js/core/dtc.js). Bảng không dừng game.
//   Chống gửi dồn: mỗi máy một lần mỗi 60 giây (localStorage).
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  const KINDS = [
    { id: 'loi', label: '🐞 Báo lỗi', hint: 'Lỗi gì, lúc đang làm gì? Ví dụ: bấm Nhập hàng thì bảng đứng im, tiền không trừ.' },
    { id: 'y', label: '💡 Góp ý', hint: 'Chỗ nào khó hiểu, chán, dễ quá hay khó quá? Muốn có thêm gì?' },
    { id: 'khac', label: '💬 Khác', hint: 'Muốn nhắn gì cho chủ game cũng được.' },
    // Đã ủng hộ: người chơi nhắn tên để ghim lên bảng Mạnh thường quân (js/ui/support.js). Chủ game lọc kind = 'ungho' trong Firestore.
    { id: 'ungho', label: '☕ Đã ủng hộ', hint: 'Tên (biệt danh cũng được) muốn ghim lên bảng Mạnh thường quân, thêm lời nhắn ngắn nếu muốn. Ghi giờ chuyển khoản (ví dụ: 8 giờ tối 17/12) để chủ game dò cho nhanh.' },
  ];
  const MAX = 1000, WAIT = 60000, LAST = 'day-tro-co-ba-feedback-at', SAVE_MAX = 850000;   // SAVE_MAX: byte (Firestore tối đa 1 MiB một tài liệu)
  let kind = 'y', text = '', contact = '', withSave = false, sending = false, sent = false, err = '';

  const device = () => { const u = navigator.userAgent; return /iPhone|iPad|iPod/.test(u) ? 'iPhone / iPad' : /Android/.test(u) ? 'Android' : 'máy tính'; };
  const lastAt = () => { try { return +localStorage.getItem(LAST) || 0; } catch (e) { return 0; } };
  const saveRaw = () => { try { return localStorage.getItem(DTC.CONFIG.save.key) || ''; } catch (e) { return ''; } };
  const inGame = () => !!DTC.state && !(DTC.Title && DTC.Title.isOpen);
  // Ván gửi kèm: đang chơi thì đúng ván đang mở; ở màn hình đầu thì bản lưu trong máy (kể cả bản không mở được)
  const gameRaw = () => { if (inGame()) { try { return JSON.stringify(DTC.state); } catch (e) { /* lấy bản lưu */ } } return saveRaw(); };
  const bytes = t => (window.Blob ? new Blob([t]).size : t.length * 3);

  // Hoàn cảnh gửi kèm (không có thông tin cá nhân)
  function context() {
    const s = DTC.state, c = { v: DTC.CONFIG.version, host: location.hostname || 'file', test: !!(DTC.Dev && DTC.Dev.testing) };
    if (s) {
      Object.assign(c, {
        ch: s.chapter && s.chapter.n, m: s.time.m, month: DTC.Clock.label(s.time.m), day: s.time.day,
        money: s.money, debt: s.debt, rep: Math.round(s.rep * 10) / 10,
        tenants: DTC.Tenants.list().length + '/' + s.rooms.length, shop: s.shop && s.shop.open ? s.shop.lvl : 0,
        title: !inGame(), saved: !!saveRaw(), broken: !!DTC.Save.broken,
      });
    }
    Object.assign(c, {
      device: device(), ua: navigator.userAgent.slice(0, 220), screen: innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1),
      lang: navigator.language, touch: 'ontouchstart' in window, errors: DTC.errors.slice(-5),
    });
    return c;
  }
  // Một dòng cho người chơi biết game gửi kèm gì
  function contextText() {
    const s = DTC.state, parts = ['bản ' + DTC.CONFIG.version];
    if (inGame()) parts.push('Chương ' + s.chapter.n + ', ' + DTC.Clock.label(s.time.m).replace(/^T(\d+) · năm (\d+)$/, 'tháng $1 năm $2') + ', ngày ' + s.time.day);
    parts.push(device());
    if (DTC.errors.length) parts.push(DTC.errors.length + ' lỗi gần nhất');
    return 'Gửi kèm: ' + parts.join(' · ') + '. Không gửi email hay tên Google.';
  }

  const hasGame = () => inGame() || !!saveRaw();

  function send() {
    const t = text.trim();
    if (!t || sending) return;
    const wait = WAIT - (Date.now() - lastAt());
    if (wait > 0) { err = 'Vừa gửi xong, chờ ' + Math.ceil(wait / 1000) + ' giây nữa rồi gửi tiếp nha.'; render(); return; }
    const raw = withSave && hasGame() ? gameRaw() : '';
    const doc = {
      kind, text: t.slice(0, MAX), contact: contact.trim().slice(0, 100), v: String(DTC.CONFIG.version),
      ctx: JSON.stringify(context()).slice(0, 4800), save: bytes(raw) <= SAVE_MAX ? raw : '',
    };
    sending = true; err = ''; render();
    DTC.Cloud.feedback(doc).then(() => {
      try { localStorage.setItem(LAST, String(Date.now())); } catch (e) { /* bỏ qua */ }
      sending = false; sent = true; text = ''; contact = '';
      DTC.Sound.play('coin');
      render();
    }, e => {
      sending = false;
      err = 'Gửi chưa được (mạng yếu hay bị chặn?). Thử lại sau chút nha.';
      DTC.errors.push({ msg: 'feedback: ' + String(e && (e.code || e.message) || e).slice(0, 200), where: '', at: Date.now() });
      render();
    });
  }

  function render() {
    const card = $('feedback-card');
    card.innerHTML = '';
    const head = el('div', 'fb-head');
    const face = el('div', 'fb-face');
    try { face.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), sent ? 'vui' : 'binh'), 0.4)); } catch (e) { /* chưa có hình */ }
    head.appendChild(face);
    const words = el('div');
    const ungho = kind === 'ungho';
    words.appendChild(el('h2', null, sent ? 'Cô nhận được rồi!' : ungho ? 'Nhắn tên lên bảng ☕' : 'Góp ý / báo lỗi'));
    words.appendChild(el('p', 'fb-text', sent
      ? (ungho ? 'Cảm ơn con đã mời chủ trọ ly cà phê! Chủ game dò xong là ghim tên con lên bảng Mạnh thường quân ở bản sau nha.'
        : 'Cảm ơn con nha! Chủ game đọc hết từng tin, có lỗi là sửa liền ở bản sau.')
      : ungho ? 'Cảm ơn con đã mời chủ trọ ly cà phê! Ghi tên muốn ghim lên bảng Mạnh thường quân nha. Chỉ ghi đúng tên con chọn, không ghi số tiền.'
        : 'Con thấy chỗ nào lỗi, khó hiểu hay muốn thêm gì thì nhắn cô. Game còn mới, góp ý của con giúp game hay hơn nhiều lắm!'));
    head.appendChild(words);
    card.appendChild(head);

    if (sent) {
      const row = el('div', 'fb-actions');
      row.appendChild(btn('big-btn', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
      row.appendChild(btn('big-btn alt', 'Gửi thêm', () => { DTC.Sound.play('click'); sent = false; render(); }));
      card.appendChild(row);
      return;
    }

    const kinds = el('div', 'fb-kinds');
    for (const k of KINDS) {
      kinds.appendChild(btn('fb-kind' + (kind === k.id ? ' on' : ''), k.label, () => {
        if (kind === k.id) return;
        DTC.Sound.play('click'); kind = k.id; withSave = kind === 'loi'; render();
      }));
    }
    card.appendChild(kinds);

    const area = el('textarea', 'fb-area');
    area.maxLength = MAX; area.rows = 5; area.value = text;
    area.placeholder = KINDS.find(k => k.id === kind).hint;
    const count = el('div', 'fb-count', text.length + '/' + MAX);
    const go = btn('big-btn fb-send', sending ? 'Đang gửi…' : 'Gửi cho chủ game', send);
    go.disabled = sending || !text.trim() || !DTC.Cloud.canSend;
    area.addEventListener('input', () => { text = area.value; count.textContent = text.length + '/' + MAX; go.disabled = sending || !text.trim() || !DTC.Cloud.canSend; });
    area.addEventListener('keydown', e => e.stopPropagation());     // gõ chữ không bấm nhầm phím tắt
    card.appendChild(area);
    card.appendChild(count);

    const who = el('input', 'fb-contact');
    who.type = 'text'; who.maxLength = 100; who.value = contact;
    who.placeholder = 'Facebook / Zalo / email nếu muốn được trả lời (không bắt buộc)';
    who.addEventListener('input', () => { contact = who.value; });
    who.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') send(); });
    card.appendChild(who);

    if (hasGame() && kind !== 'ungho') {                          // chưa có ván nào (màn hình đầu, máy mới): khỏi hỏi · nhắn tên ủng hộ: khỏi gửi ván
      const opt = el('label', 'fb-opt');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = withSave;
      cb.addEventListener('change', () => { withSave = cb.checked; });
      opt.appendChild(cb);
      opt.appendChild(el('span', null, 'Gửi kèm ván đang chơi (giúp tìm lỗi nhanh hơn)'));
      card.appendChild(opt);
    }
    card.appendChild(el('p', 'fb-note', contextText()));
    if (!DTC.Cloud.canSend) card.appendChild(el('p', 'fb-err', 'Chỉ gửi được khi chơi trên web (daytro.io.vn).'));
    if (err) card.appendChild(el('p', 'fb-err', err));

    const row = el('div', 'fb-actions');
    row.appendChild(go);
    row.appendChild(btn('big-btn alt', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(row);
    if (!text) setTimeout(() => { if (!$('feedback').hidden && document.activeElement !== who) area.focus(); }, 0);
  }

  function close() { $('feedback').hidden = true; }

  DTC.module('Feedback', {
    init() { $('feedback').addEventListener('click', e => { if (e.target.id === 'feedback') close(); }); },
    // kind: 'loi' | 'y' | 'khac' | 'ungho' (mặc định góp ý). Báo lỗi thì tick sẵn gửi kèm ván. pre: chữ điền sẵn (bảng Ủng hộ: nhắn tên)
    open(k, pre) {
      kind = KINDS.some(x => x.id === k) ? k : 'y';
      if (pre && !text.trim()) text = pre;
      withSave = kind === 'loi'; sent = false; err = '';
      render();
      $('feedback').hidden = false;
    },
    close,
    get isOpen() { return !$('feedback').hidden; },
  });
})();
