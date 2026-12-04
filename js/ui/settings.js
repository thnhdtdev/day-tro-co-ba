// Cài đặt (nút bánh răng trên thanh trên): nhạc, hiệu ứng, toàn màn hình, lưu và về màn hình đầu, chơi lại.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  let confirming = false;

  function toggleFull() {
    const d = document;
    if (!d.fullscreenElement) (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => {})).call(d.documentElement);
    else (d.exitFullscreen || d.webkitExitFullscreen || (() => {})).call(d);
  }

  function render() {
    const card = $('settings-card'), S = DTC.Sound;
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Cài đặt'));
    const row = (label, value, fn) => {
      const b = btn('set-row', '', fn);
      b.appendChild(el('span', null, label));
      b.appendChild(el('b', value === 'Bật' ? 'on' : '', value));
      card.appendChild(b);
    };
    row('Nhạc nền', S.musicOn ? 'Bật' : 'Tắt', () => { S.unlock(); S.setMusic(!S.musicOn); render(); });
    row('Hiệu ứng âm thanh', S.sfxOn ? 'Bật' : 'Tắt', () => { S.unlock(); S.setSfx(!S.sfxOn); S.play('click'); render(); });
    row('Toàn màn hình', 'Phím F', toggleFull);
    row('Đoạn mở đầu', 'Xem lại', () => { close(); DTC.Game.hold('intro'); DTC.Intro.play(() => DTC.Game.release('intro')); });
    const t = DTC.Save.lastSaved ? new Date(Date.now() - (performance.now() - DTC.Save.lastSaved)) : null;
    card.appendChild(el('p', 'rp-note', !DTC.Save.enabled ? 'Đang chơi thử: không lưu.' : t ? 'Tự lưu lúc ' + t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '. Đóng trình duyệt mở lại vẫn chơi tiếp được.' : 'Game tự lưu mỗi vài giây.'));
    if (confirming) {
      card.appendChild(el('p', 'title-ask', 'Chơi lại từ đầu thì ván này mất hết. Chắc chưa?'));
      card.appendChild(btn('big-btn warn', 'Ừ, chơi lại', () => { confirming = false; close(); DTC.Save.clear(); DTC.Save.enabled = true; DTC.Game.newGame(); DTC.Save.save(); }));
      card.appendChild(btn('big-btn alt', 'Thôi', () => { confirming = false; render(); }));
    } else {
      card.appendChild(btn('big-btn alt', 'Lưu và về màn hình đầu', () => { DTC.Save.save(); close(); DTC.Title.show(DTC.Save.has()); }));
      card.appendChild(btn('big-btn warn', 'Chơi lại từ đầu', () => { confirming = true; render(); }));
      card.appendChild(btn('big-btn', 'Chơi tiếp', close));
    }
  }

  function close() { confirming = false; $('settings').hidden = true; DTC.Game.release('settings'); }

  DTC.module('Settings', {
    init() {
      $('btn-settings').addEventListener('click', () => { DTC.Sound.play('click'); this.open(); });
      window.addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey) toggleFull(); });
    },
    open() { render(); $('settings').hidden = false; DTC.Game.hold('settings'); },
  });
})();
