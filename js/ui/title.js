// Màn hình đầu: Chơi tiếp (có bản lưu) / Ván mới. Dãy trọ vẫn hiện phía sau, thời gian đứng yên.
// Mở game bằng tham số thử nghiệm (?moi, ?seed...) thì bỏ qua màn hình này (js/dev/debug.js).
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let open = false, hasSave = false, confirming = false;

  function render() {
    const box = $('title-box');
    box.innerHTML = '';
    const logo = el('div', 'title-logo');
    logo.appendChild(DTC.UI.pixelImage(DTC.Sprites.portrait(DTC.Looks.fixed('coBa'), 'vui'), 0.6));
    const h = el('h1', null);
    h.innerHTML = 'DÃY TRỌ<br>CÔ BA';
    logo.appendChild(h);
    box.appendChild(logo);
    box.appendChild(el('p', 'title-sub', 'Cô Ba giao dãy trọ, con lo phần còn lại.'));
    if (confirming) {
      box.appendChild(el('p', 'title-ask', 'Bắt đầu ván mới thì ván đang chơi sẽ mất. Chắc chưa?'));
      box.appendChild(btn('big-btn warn', 'Ừ, chơi ván mới', () => { confirming = false; start(true); }));
      box.appendChild(btn('big-btn alt', 'Thôi, giữ ván cũ', () => { confirming = false; render(); }));
    } else if (hasSave) {
      const s = DTC.state;
      box.appendChild(el('p', 'title-save', 'Tháng ' + DTC.Clock.month + ' · ngày ' + s.time.day + ' · ' + U.money(s.money) + ' · còn nợ ' + U.moneyShort(s.debt)
        + (s.chapter && s.chapter.n >= 2 ? ' · Chương ' + s.chapter.n : s.ending ? ' · đã trả xong nợ' : '')));
      box.appendChild(btn('big-btn', 'Chơi tiếp', () => start(false)));
      box.appendChild(btn('big-btn alt', 'Ván mới', () => { confirming = true; render(); }));
    } else {
      box.appendChild(btn('big-btn', 'Bắt đầu', () => start(true)));
    }
    box.appendChild(el('p', 'title-foot', 'Có âm thanh · Phím cách: dừng · F: toàn màn hình'));
    box.appendChild(el('p', 'title-ver', 'Phiên bản ' + DTC.CONFIG.version + ' · ' + DTC.CONFIG.versionNote + ' · chương sau sẽ có ở bản cập nhật'));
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
    DTC.Game.release('title');
    DTC.emit('title:close');
  }

  DTC.module('Title', {
    get isOpen() { return open; },
    // hasSaveNow: đang mở ván đã lưu (chứ không phải ván xem trước)
    show(hasSaveNow) {
      hasSave = hasSaveNow;
      open = true;
      confirming = false;
      DTC.UI.reset();
      DTC.Game.hold('title');
      render();
      $('title').hidden = false;
    },
  });
})();
