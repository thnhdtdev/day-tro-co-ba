// Màn hình đầu: bảng hiệu Dãy Trọ Cô Ba, "Sổ chủ trọ": đăng nhập Google (js/ui/cloud.js, có ô đồng ý điều khoản) hoặc chơi không đăng nhập,
// rồi Chơi tiếp (có bản lưu) / Ván mới. Dãy trọ vẫn hiện phía sau (tối lại), thời gian đứng yên. Chính sách bảo mật: privacy.html.
// Mở game bằng tham số thử nghiệm (?moi, ?seed...) thì bỏ qua màn hình này (js/dev/debug.js).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let open = false, hasSave = false, confirming = false;

  const CONSENT = 'day-tro-co-ba-consent', GUEST = 'day-tro-co-ba-guest';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  // Chữ G nhiều màu của nút "Đăng nhập bằng Google" (theo hướng dẫn nút của Google)
  const G_SVG = '<svg viewBox="0 0 48 48" width="100%" height="100%"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

  // Hình pixel nhỏ bằng SVG (mỗi chữ trong rows là một ô màu theo pal, '.' bỏ trống)
  function pix(cls, rows, pal, size) {
    const w = rows[0].length, h = rows.length;
    let r = '';
    rows.forEach((row, y) => { for (let x = 0; x < w; x++) { const c = pal[row[x]]; if (c) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'; } });
    const d = el('div', cls);
    d.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w * size + '" height="' + h * size + '" shape-rendering="crispEdges">' + r + '</svg>';
    return d;
  }
  const HAT = ['.............ww.', '............wwww', '..........rrwwww', '........rrrd.ww.', '......rrrrdd....', '.....rrrrrdd....', '....rrrrrrd.....',
    '...rrrrrrrdd....', '..rrrrrrrrrd....', '.rrrrrrrrrrdd...', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwg', '.gggggggggggggg.'];
  const HOLLY = ['.gg......gg.', 'gGGg....gGGg', 'gGGGgrrgGGGg', '.gGGrRRrGGg.', '..ggrRRrgg..', '....rrrr....'];
  // Giáng sinh (tháng 12, js/ui/title-bg.js TitleBG.xmas): mũ Noel, tuyết phủ, nhành nhựa ruồi trên bảng hiệu, nơ trên kẹp sổ
  function xmas(sign, plate) {
    sign.classList.add('xmas');
    plate.appendChild(el('div', 'ts-snowcap'));
    plate.appendChild(pix('ts-hat', HAT, { r: '#d6302a', d: '#a01f1c', w: '#ffffff', g: '#d9dee8' }, 5));
    const pal = { g: '#256b3d', G: '#3fae5f', r: '#a01f1c', R: '#ff5a4a' };
    sign.appendChild(pix('ts-holly l', HOLLY, pal, 3));
    sign.appendChild(pix('ts-holly r', HOLLY, pal, 3));
  }

  // Màn hình đầu: bảng hiệu dãy trọ + "Sổ chủ trọ" (đăng nhập Google / chơi tiếp / ván mới) + phiên bản ở góc
  function render() {
    const box = $('title-box');
    box.innerHTML = '';
    const sign = el('div', 'ts-sign');
    const plate = el('div', 'ts-plate');
    plate.appendChild(el('span', 'ts-l1', 'DÃY TRỌ'));
    plate.appendChild(el('span', 'ts-l2', 'CÔ BA'));
    sign.appendChild(plate);
    sign.appendChild(el('div', 'ts-ribbon', 'CHỦ TRỌ HẺM 47'));
    const hang = el('div', 'ts-hang'); hang.appendChild(el('span', null, 'CÒN PHÒNG'));
    sign.appendChild(hang);
    if (DTC.TitleBG && DTC.TitleBG.xmas) xmas(sign, plate);
    box.appendChild(sign);

    const card = el('div', 'ts-card');
    card.appendChild(el('div', 'ts-clip'));
    if (DTC.TitleBG && DTC.TitleBG.xmas) card.appendChild(el('div', 'ts-bow'));
    const C = DTC.Cloud, online = C && C.available;
    const head = el('div', 'ts-head');
    head.appendChild(el('b', null, 'SỔ CHỦ TRỌ'));
    head.appendChild(el('span', 'ts-chip' + (online && C.ready ? ' on' : ''), online ? (C.ready ? 'Lưu mạng sẵn sàng' : 'Đang kết nối…') : 'Lưu trong máy'));
    card.appendChild(head);
    const body = el('div', 'ts-body');
    if (online && !C.user && (C.checking || (!ls(GUEST) && !confirming))) login(body, C);
    else play(body, C);
    card.appendChild(body);
    box.appendChild(card);

    const foot = el('div', 'ts-foot');
    foot.appendChild(el('div', null, 'Phiên bản ' + DTC.CONFIG.version + ' · ' + DTC.CONFIG.versionNote));
    foot.appendChild(el('div', null, (online ? 'Lưu mạng · ' : '') + 'chơi trên máy tính & điện thoại'));
    const links = el('div', 'ts-links');
    const a = el('a', null, 'Chính sách bảo mật'); a.href = 'privacy.html'; a.target = '_blank'; a.rel = 'noopener';
    links.appendChild(a);
    links.appendChild(document.createTextNode(' · '));
    const wall = el('a', null, '💛 Mạnh thường quân'); wall.href = '#'; wall.setAttribute('role', 'button');
    wall.addEventListener('click', e => { e.preventDefault(); DTC.Sound.play('click'); DTC.Support.openWall(); });
    links.appendChild(wall);
    foot.appendChild(links);
    const sup = el('button', 'ts-support', '☕ Ủng hộ chủ trọ');
    sup.type = 'button';
    sup.addEventListener('click', () => { DTC.Sound.play('click'); DTC.Support.open(); });
    const fb = el('button', 'ts-support ts-feedback', '✉ Góp ý / báo lỗi');
    fb.type = 'button';
    fb.addEventListener('click', () => { DTC.Sound.play('click'); DTC.Feedback.open(); });
    if (DTC.Support && DTC.Support.fundBar) foot.appendChild(DTC.Support.fundBar('title'));   // Quỹ làm chương mới (data/fund.json)
    const btns = el('div', 'ts-btns');
    btns.appendChild(fb);
    btns.appendChild(sup);
    foot.appendChild(btns);
    box.appendChild(foot);
  }

  // Chưa đăng nhập: đồng ý điều khoản → Đăng nhập bằng Google, hoặc chơi không đăng nhập
  function login(body, C) {
    if (C.checking) { body.appendChild(el('p', 'ts-title', 'Đang mở sổ chủ trọ…')); body.appendChild(el('p', 'ts-sub', 'Kiểm tra tài khoản đã đăng nhập trên máy này.')); return; }
    body.appendChild(el('p', 'ts-title', 'Đăng nhập để nhận chìa khoá dãy trọ.'));
    body.appendChild(el('p', 'ts-sub', 'Ván tự lưu lên mạng: đổi máy, đổi điện thoại vẫn chơi tiếp.'));
    const ok = ls(CONSENT) === '1';
    const lab = el('label', 'ts-consent' + (ok ? ' on' : ''));
    const cb = el('input'); cb.type = 'checkbox'; cb.checked = ok;
    cb.addEventListener('change', () => { ls(CONSENT, cb.checked ? '1' : null); render(); });
    lab.appendChild(cb);
    const txt = el('span', null, 'Tôi từ đủ 16 tuổi (hoặc được cha mẹ đồng ý), đã đọc và đồng ý ');
    const a = el('a', null, 'Điều khoản & Chính sách bảo mật'); a.href = 'privacy.html'; a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', e => e.stopPropagation());
    txt.appendChild(a); txt.appendChild(document.createTextNode('.'));
    lab.appendChild(txt);
    body.appendChild(lab);
    const g = btn('ts-google' + (ok ? '' : ' off'), '', () => {
      if (!ok) { DTC.Sound.play('click'); lab.classList.remove('shake'); void lab.offsetWidth; lab.classList.add('shake'); return; }
      DTC.Sound.unlock(); C.signIn();
    });
    const ic = el('span', 'ts-g'); ic.innerHTML = G_SVG;
    g.appendChild(ic); g.appendChild(el('span', null, 'Đăng nhập bằng Google'));
    body.appendChild(g);
    body.appendChild(btn('ts-guest', 'Chơi không đăng nhập (chỉ lưu trong máy này) ›', () => { ls(GUEST, '1'); DTC.Sound.play('click'); render(); }));
  }

  // Đã đăng nhập (hoặc chơi khách): chơi tiếp / ván mới
  function play(body, C) {
    const u = C && C.available ? C.user : null;
    if (u) {
      const who = el('div', 'ts-user');
      if (u.photo) { const img = el('img'); img.src = u.photo; img.alt = ''; img.referrerPolicy = 'no-referrer'; who.appendChild(img); }
      const t = el('div');
      t.appendChild(el('b', null, 'Chào ' + u.name + '!'));
      t.appendChild(el('span', null, C.status || 'Ván tự lưu lên mạng.'));
      who.appendChild(t);
      who.appendChild(btn('link-btn', 'Đăng xuất', () => C.signOut()));
      body.appendChild(who);
    } else body.appendChild(el('p', 'ts-title', 'Cô Ba giao dãy trọ, con lo phần còn lại.'));
    // Vừa đăng nhập: chờ so ván trong máy với ván trên mạng (cloud.js), chưa cho bấm gì để khỏi đè mất ván
    if (u && C.syncing) {
      body.appendChild(el('p', 'title-ask', 'Đang xem ván trên mạng…'));
      if (C.status) body.appendChild(el('p', 'ts-sub', C.status));
      return;
    }
    if (u && C.failed) body.appendChild(btn('ts-guest', 'Thử xem lại ván trên mạng ›', () => { DTC.Sound.play('click'); C.retry(); }));
    const q = u && C.question;
    if (q) {
      body.appendChild(el('p', 'title-ask', q.title));
      for (const line of q.lines) body.appendChild(el('p', 'title-save', line));
      body.appendChild(btn('big-btn', 'Chơi ván trên mạng', () => { DTC.Sound.play('click'); C.choose('cloud'); }));
      body.appendChild(btn('big-btn alt', 'Giữ ván trên máy này', () => { DTC.Sound.play('click'); C.choose('local'); }));
      return;
    }
    if (confirming) {
      body.appendChild(el('p', 'title-ask', 'Bắt đầu ván mới thì ván đang chơi sẽ mất. Chắc chưa?'));
      body.appendChild(btn('big-btn warn', 'Ừ, chơi ván mới', () => { confirming = false; start(true); }));
      body.appendChild(btn('big-btn alt', 'Thôi, giữ ván cũ', () => { confirming = false; render(); }));
    } else if (hasSave) {
      const s = DTC.state;
      body.appendChild(el('p', 'title-save', 'Tháng ' + DTC.Clock.month + ' · ngày ' + s.time.day + ' · ' + U.money(s.money) + ' · còn nợ ' + U.moneyShort(s.debt)
        + (s.chapter && s.chapter.n >= 2 ? ' · Chương ' + s.chapter.n : s.ending ? ' · đã trả xong nợ' : '')));
      body.appendChild(btn('big-btn', 'Chơi tiếp', () => start(false)));
      body.appendChild(btn('big-btn alt', 'Ván mới', () => { confirming = true; render(); }));
    } else if (DTC.Save.broken) {
      // Có ván lưu mà không mở được (thường do trình duyệt còn giữ file cũ của game): bảo tải lại trước, chơi ván mới thì hỏi lại
      body.appendChild(el('p', 'title-ask', 'Ván lưu trên máy này chưa mở được.'));
      body.appendChild(el('p', 'title-save', 'Có thể trình duyệt còn giữ bản game cũ. Tải lại trang thử nha. Chơi ván mới thì ván đó sẽ bị thay.'));
      body.appendChild(btn('big-btn', 'Tải lại trang', () => location.reload()));
      body.appendChild(btn('big-btn alt', 'Ván mới', () => { confirming = true; render(); }));
    } else body.appendChild(btn('big-btn', 'Bắt đầu', () => start(true)));
    if (C && C.available && !u) body.appendChild(btn('ts-guest', 'Đăng nhập Google để lưu ván lên mạng ›', () => { ls(GUEST, null); render(); }));
    body.appendChild(el('p', 'title-foot', 'Có âm thanh · Phím cách: dừng · F: toàn màn hình'));
  }

  // Ván mới: chiếu đoạn mở đầu (js/ui/intro.js) trước, xong mới vào game (Cô Ba gọi sau đó)
  function start(fresh) {
    DTC.Sound.unlock();
    if (fresh && DTC.Intro) { $('title').hidden = true; DTC.Intro.play(() => go(fresh)); return; }
    go(fresh);
  }
  function go(fresh) {
    DTC.Sound.play('coba');
    close();
    if (fresh) {
      DTC.Save.clear();
      DTC.Save.enabled = true;
      DTC.Game.newGame();
    }
    DTC.Save.save();
  }

  function close() {
    open = false;
    $('title').hidden = true;
    if (DTC.TitleBG) DTC.TitleBG.stop();
    DTC.Game.release('title');
    DTC.emit('title:close');
  }

  DTC.module('Title', {
    get isOpen() { return open; },
    init() { DTC.on('cloud:change', () => { if (open) render(); }); },
    // hasSaveNow: đang mở ván đã lưu (chứ không phải ván xem trước)
    show(hasSaveNow) {
      hasSave = hasSaveNow;
      open = true;
      confirming = false;
      DTC.UI.reset();
      DTC.Game.hold('title');
      render();
      $('title').hidden = false;
      if (DTC.TitleBG) DTC.TitleBG.start();                    // nền hẻm đêm vẽ riêng (js/ui/title-bg.js)
    },
  });
})();
