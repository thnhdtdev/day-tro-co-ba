// Ủng hộ chủ trọ: bảng có lời cảm ơn của Cô Ba, mã VietQR (chỉ mã, không ghi số tài khoản riêng), dòng nói tiền dùng vào đâu, bảng Mạnh thường quân.
//   Mở từ màn hình đầu (nút "☕ Ủng hộ chủ trọ" dưới cùng) và Cài đặt. Không đổi quà trong game.
//   Hết chương (Chương 1: trả xong nợ · Chương 2 trở đi: chapter:end): sau cuộc gọi của Cô Ba, Cô Ba nhắn nhỏ một lần mời ủng hộ,
//   có nút Để sau. Mỗi chương chỉ hỏi một lần trên mỗi máy (localStorage ASKED), chơi thử bằng tham số thì không hỏi (thêm ?ungho để thử).
//   Cảm ơn: bảng "Mạnh thường quân hẻm 47", người ủng hộ nhắn tên qua Góp ý. Ai cũng mở xem được:
//   Danh sách tên ở data/donors.json (chủ game sửa thẳng trên GitHub, không cần phát hành bản mới; xem README mục Thêm người ủng hộ).
//   Vào game thì tải file đó (thêm ?t= cho khỏi lấy bản cũ), nhớ bản gần nhất trong máy (localStorage CACHE);
//   mở bảng lại thì tải lại (cách nhau ít nhất 1 phút). Không tải được (mở file://, mất mạng) thì dùng bản nhớ hoặc CONFIG.support.donors.
//   Support.openWall() từ màn hình đầu (dòng chữ "💛 Mạnh thường quân" dưới cùng) và Cài đặt; bảng Ủng hộ cũng có ở cuối.
//   Quỹ làm chương mới: thanh phần trăm (không ghi số tiền) ở data/fund.json { hien, chuong, canCo, daCo } (đồng; game tự tính %), tải như donors.json
//   (nhớ ở localStorage FCACHE). Support.fundBar(kind) trả khối thanh quỹ tự vẽ lại khi tải xong (lớp .sp-fund, mọi chỗ cùng cập nhật):
//   bảng Ủng hộ, bảng Mạnh thường quân, màn hình đầu ('title': bấm mở bảng Ủng hộ). Tấm bảng CẢM ƠN trong hẻm đọc Support.fund.
//   Thử: ?quy=35 (không tải file).
//   Thông tin tài khoản: CONFIG.support.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const ASKED = 'day-tro-co-ba-ungho';
  const URL_ = 'data/donors.json', CACHE = 'day-tro-co-ba-donors', REFETCH = 60000;
  const FURL = 'data/fund.json', FCACHE = 'day-tro-co-ba-fund';
  const FTEST = (/[?&]quy=(\d+)/.exec(location.search) || [])[1];
  let fetchedAt = 0, cur = 'full';     // cur: bảng đang mở kiểu nào (tải xong danh sách thì vẽ lại đúng kiểu đó)

  // Một người: 'Tên' hoặc { name, note }. Bỏ dòng hỏng, cắt chữ dài (sửa tay trên GitHub dễ gõ nhầm)
  function clean(list) {
    if (!Array.isArray(list)) return null;
    return list.map(d => (typeof d === 'string' ? { name: d } : d)).filter(d => d && typeof d.name === 'string' && d.name.trim())
      .map(d => (typeof d.note === 'string' && d.note.trim() ? { name: d.name.trim().slice(0, 40), note: d.note.trim().slice(0, 90) } : { name: d.name.trim().slice(0, 40) }));
  }
  function useList(list, from) {
    const C = DTC.CONFIG.support, x = clean(list);
    if (!x) return false;
    const changed = JSON.stringify(x) !== JSON.stringify(clean(C.donors) || []);
    C.donors = x;
    if (from === 'net') try { localStorage.setItem(CACHE, JSON.stringify(x)); } catch (e) { /* bỏ qua */ }
    if (changed) {
      DTC.emit('donors:change', { n: x.length });
      if (!$('support').hidden) render(cur);
    }
    return true;
  }
  function loadDonors(force) {
    if (!force && Date.now() - fetchedAt < REFETCH) return;
    fetchedAt = Date.now();
    if (!window.fetch || location.protocol === 'file:') return;
    const get = url => fetch(url + '?t=' + Date.now(), { cache: 'no-store' }).then(r => (r.ok ? r.json() : null));
    get(URL_).then(list => { if (list) useList(list, 'net'); })
      .catch(() => { /* mất mạng / file hỏng: giữ danh sách đang có */ });
    if (!FTEST) get(FURL).then(f => { if (f) useFund(f, 'net'); }).catch(() => { /* giữ quỹ đang có */ });
  }

  // ----- Quỹ làm chương mới (chỉ phần trăm) -----
  function cleanFund(f) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
    // Chủ game ghi số tiền (daCo / canCo, đồng), game tự quy ra phần trăm (làm tròn xuống: chỉ đủ tiền mới 100%). Ghi phanTram thẳng cũng được.
    const can = Number(f.canCo) || 0, co = Number(f.daCo) || 0;
    const raw = can > 0 && f.daCo != null ? Math.floor(co / can * 100) : Math.round(Number(f.phanTram) || 0);
    return { hien: f.hien !== false, chuong: Math.round(Number(f.chuong) || 5), phanTram: Math.max(0, Math.min(100, raw)) };
  }
  function useFund(f, from) {
    const C = DTC.CONFIG.support, x = cleanFund(f);
    if (!x) return;
    const changed = JSON.stringify(x) !== JSON.stringify(cleanFund(C.fund));
    C.fund = x;
    if (from === 'net') try { localStorage.setItem(FCACHE, JSON.stringify(x)); } catch (e) { /* bỏ qua */ }
    if (changed) { DTC.emit('fund:change', x); refreshFund(); }
  }
  // Quỹ đang hiện (null: tắt, hoặc chương đó đã ra / không có trong data/chapters.js)
  function fund() {
    const f = cleanFund(DTC.CONFIG.support.fund);
    if (!f || !f.hien) return null;
    const ch = (DTC.data.chapters || []).find(c => c.n === f.chuong);
    return ch && ch.soon ? Object.assign({ name: ch.name }, f) : null;
  }
  function fillFund(box) {
    const f = fund(), kind = box.dataset.kind;
    box.hidden = !f;
    box.innerHTML = '';
    if (!f) return;
    const full = f.phanTram >= 100;
    const top = el('div', 'sp-fund-top');
    top.appendChild(el('b', null, (kind === 'title' ? '💛 ' : '') + 'Quỹ làm Chương ' + f.chuong));
    top.appendChild(el('span', 'sp-fund-pct', f.phanTram + '%'));
    box.appendChild(top);
    box.classList.toggle('full', full);
    const bar = el('div', 'sp-fund-bar'), fill = el('i');
    fill.style.width = f.phanTram + '%';
    bar.appendChild(fill);
    box.appendChild(bar);
    box.appendChild(el('p', 'sp-fund-text', kind === 'title'
      ? (full ? 'Đủ quỹ rồi! Cảm ơn mọi người, Chương ' + f.chuong + ' đang làm gấp.' : 'Chương ' + f.chuong + ' ra chậm hơn vì kinh phí hạn hẹp (máy chủ…). Bấm để ủng hộ ›')
      : (full ? 'Đủ quỹ rồi! Cảm ơn mọi người nhiều lắm, chủ trọ đang làm gấp Chương ' + f.chuong + ' nha.'
        : 'Chương ' + f.chuong + ' sẽ ra chậm hơn các chương trước vì kinh phí hạn hẹp. Làm game có nhiều khoản phải trả hằng tháng: máy chủ, công cụ vẽ và làm game. Ai thương thì ủng hộ để duy trì game và Chương ' + f.chuong + ' ra nhanh hơn nha!')));
  }
  function refreshFund() { document.querySelectorAll('.sp-fund').forEach(fillFund); }
  // kind: 'panel' (bảng Ủng hộ / Mạnh thường quân) · 'title' (màn hình đầu: bấm mở bảng Ủng hộ)
  function fundBar(kind) {
    const box = el(kind === 'title' ? 'button' : 'div', 'sp-fund' + (kind === 'title' ? ' sp-fund-title' : ''));
    box.dataset.kind = kind || 'panel';
    if (kind === 'title') { box.type = 'button'; box.addEventListener('click', () => { DTC.Sound.play('click'); DTC.Support.open(); }); }
    fillFund(box);
    return box;
  }
  // Tên mẫu để xem bảng trông ra sao (chỉ hiện với ?ungho=mau khi CONFIG.support.donors còn trống, không bao giờ hiện cho người chơi)
  const DEMO = [
    { name: 'Minh Thư', note: 'Mong Chương 3 lắm luôn!' },
    { name: 'Khoa Nguyễn', note: 'Anh Tuấn nợ hoài mà thương ghê' },
    { name: 'bé Mèo Mập' },
    { name: 'Hoàng Long', note: 'Chủ trọ ngoài đời ghé ủng hộ' },
    { name: 'Trang Đà Lạt', note: 'Gửi lời thăm Cô Ba' },
    { name: 'Một người chơi giấu tên' },
  ];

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
    if (DTC.Feedback) tell.appendChild(btn('pill btn sp-copy sp-tell', 'Nhắn tên', () => { DTC.Sound.play('click'); close(); DTC.Feedback.open('ungho'); }));
    box.appendChild(tell);
    return box;
  }

  // mode: 'full' (mặc định: lời Cô Ba, QR, tài khoản, bảng Mạnh thường quân) · 'wall' (chỉ bảng Mạnh thường quân, có nút sang Ủng hộ)
  function render(mode) {
    cur = mode;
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
    card.appendChild(fundBar('panel'));
    if (wallOnly) {
      card.appendChild(wall(C));
      const row = el('div', 'sp-btns');
      row.appendChild(btn('big-btn', '☕ Mời cà phê', () => { DTC.Sound.play('click'); render('full'); }));
      row.appendChild(btn('big-btn alt', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
      card.appendChild(row);
      return;
    }

    // Chỉ mã QR (trong ảnh đã có tên chủ tài khoản, ngân hàng) và một dòng nói tiền dùng vào đâu
    const mid = el('div', 'sp-mid');
    const qr = el('img', 'sp-qr');
    qr.src = C.qr; qr.alt = 'Mã VietQR ủng hộ chủ trọ';
    mid.appendChild(qr);
    mid.appendChild(el('p', 'sp-note', 'Tiền ủng hộ dùng trả máy chủ, công cụ làm game, để làm chương mới và sửa lỗi cho game chạy mượt hơn. Bao nhiêu cũng quý. Tiền đi thẳng qua ngân hàng, game không giữ thông tin thanh toán nào.'));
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
      DTC.on('chapter:end', ({ chapter }) => { if (!(chapter.n === 4 && DTC.Milestone && DTC.Milestone.mark && DTC.MilestoneCut)) setTimeout(() => ask(chapter.n), 500); });
      DTC.on('milestone:done', () => setTimeout(() => ask(4), 500));   // Chương 4: hỏi sau cắt cảnh Cô Ba về + lời Cô Ba
      // Danh sách Mạnh thường quân: bản nhớ trong máy trước (có liền), rồi tải bản mới nhất trên web
      try { const c = JSON.parse(localStorage.getItem(CACHE)); if (c) useList(c, 'cache'); } catch (e) { /* bỏ qua */ }
      if (FTEST) useFund({ hien: true, chuong: (fund() || DTC.CONFIG.support.fund).chuong, phanTram: +FTEST }, 'test');
      else try { const f = JSON.parse(localStorage.getItem(FCACHE)); if (f) useFund(f, 'cache'); } catch (e) { /* bỏ qua */ }
      loadDonors(true);
    },
    open() { render('full'); $('support').hidden = false; loadDonors(); },
    // Chỉ bảng Mạnh thường quân (màn hình đầu, Cài đặt, tấm bảng gỗ trong hẻm)
    openWall() { render('wall'); $('support').hidden = false; loadDonors(); },
    get donors() { return clean(DTC.CONFIG.support.donors) || []; },
    get fund() { return fund(); },
    fundBar,
    reloadDonors: () => loadDonors(true),
    close,
    ask,
  });
})();
