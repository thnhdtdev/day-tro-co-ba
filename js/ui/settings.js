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
    if (S.ios) card.appendChild(el('p', 'rp-note', '🔇 iPhone, iPad: gạt nút im lặng bên hông (thấy vạch cam) thì game không có tiếng. Gạt lại rồi chạm vào game một cái là nghe.'));
    row('Toàn màn hình', 'Phím F', toggleFull);
    // Tài khoản Google, lưu ván lên mạng (js/ui/cloud.js)
    const C = DTC.Cloud;
    if (C && C.available) {
      card.appendChild(el('div', 'tcard-h', 'Tài khoản'));
      if (C.user) {
        card.appendChild(el('p', 'rp-note', '☁ Đã đăng nhập: ' + C.user.name + '. Ván tự lưu lên mạng vài phút một lần, mỗi cuối tháng và khi rời trang.' + (C.status ? ' ' + C.status + '.' : '')));
        row('Lưu lên mạng ngay', '☁', () => C.saveNow());
        row('Đăng xuất', '›', () => { C.signOut(); close(); });
        row('Xoá ván trên mạng', '✕', () => { close(); DTC.UI.modal({ title: 'Xoá ván trên mạng?', text: ['Ván trong máy này vẫn còn. Chỉ xoá bản đã lưu trên mạng.'], buttons: [{ label: 'Xoá', kind: 'warn', onClick: () => C.deleteCloud() }, { label: 'Thôi', kind: 'alt' }] }); });
      } else {
        card.appendChild(el('p', 'rp-note', 'Đăng nhập Google để lưu ván lên mạng: đổi máy, đổi điện thoại vẫn chơi tiếp. Chỉ lưu tên và bản lưu ván, không lưu email.'));
        row('Đăng nhập Google', '›', () => C.signIn());
      }
      card.appendChild(el('div', 'tcard-h', 'Khác'));
    }
    row('Hướng dẫn chơi', 'Xem lại', () => { close(); DTC.Tutorial.start(); });
    row('Chỉ dẫn của Cô Ba', DTC.Tips.off ? 'Tắt' : 'Bật', () => { DTC.Tips.setOff(!DTC.Tips.off); render(); });
    row('Sổ tay chủ trọ', 'Mở', () => { close(); DTC.Handbook.open(); });
    row('Góp ý / báo lỗi', '✉', () => { close(); DTC.Feedback.open(); });
    row('Ủng hộ chủ trọ', '☕', () => { close(); DTC.Support.open(); });
    row('Mạnh thường quân hẻm 47', '💛', () => { close(); DTC.Support.openWall(); });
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

  function close() { confirming = false; $('settings').hidden = true; }

  DTC.module('Settings', {
    init() {
      $('settings').addEventListener('click', e => { if (e.target.id === 'settings') close(); });   // bấm ra ngoài: đóng
      $('btn-settings').addEventListener('click', () => { DTC.Sound.play('click'); this.open(); });
      DTC.on('cloud:change', () => { if (!$('settings').hidden) render(); });
      window.addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !DTC.UI.typing(e)) toggleFull(); });
    },
    open() { render(); $('settings').hidden = false; },
  });
})();
