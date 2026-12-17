// Bản đồ (Chương 4, KICH-BAN-CHUONG-4.md mục Bản đồ và đi lại). Bước 1: bản đơn giản, chưa vẽ pixel.
//   Nút Bản đồ ở thanh dưới chỉ hiện khi có từ hai dãy trở lên (Props.many). Bảng liệt kê từng dãy + Nhà mình:
//   đang ở đâu, số phòng có người, sao, nút Đi tới (mất mấy giờ, js/systems/props.js travel). Bảng không dừng game.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const hoursText = h => (h === 0 ? 'đi bộ là tới' : 'mất ' + String(h).replace('.', ',') + ' giờ');
  let going = null;            // { to, until } đang chạy xe (chữ "Đang chạy qua…" một chút rồi mới tới)

  function stats(id) {
    const s = DTC.Props.of(id);
    const rooms = s.rooms.length, full = s.rooms.filter(r => r.tenant).length;
    return full + '/' + rooms + ' phòng có người · ' + s.rep.toFixed(1).replace('.', ',') + '★';
  }

  function render() {
    const card = $('map-card');
    card.innerHTML = '';
    card.appendChild(el('h2', null, 'Bản đồ 🗺️'));
    if (going) {
      card.appendChild(el('p', 'map-going', '🛵 Đang chạy qua ' + DTC.Props.title(going.to) + '…'));
      return;
    }
    const P = DTC.Props, here = DTC.Render.where === 'day' ? P.cur : null;
    const list = el('div', 'map-list');
    for (const id of P.owned) {
      const row = el('div', 'map-row' + (id === here ? ' here' : ''));
      const words = el('div', 'map-words');
      words.appendChild(el('b', null, P.title(id)));
      words.appendChild(el('span', null, stats(id)));
      row.appendChild(words);
      if (id === here) row.appendChild(el('span', 'map-here', 'Đang ở đây'));
      else if (id === P.cur) row.appendChild(btn('big-btn', 'Về dãy', () => { DTC.Sound.play('click'); close(); $('btn-back').click(); }));
      else {
        const go = btn('big-btn', 'Đi tới (' + hoursText(P.hours(id)) + ')', () => travel(id));
        go.disabled = !P.canTravel(id);
        row.appendChild(go);
      }
      list.appendChild(row);
    }
    // Nhà mình (xóm Hoa Sứ): đi như cũ
    const home = el('div', 'map-row' + (DTC.Render.where !== 'day' ? ' here' : ''));
    const hw = el('div', 'map-words');
    hw.appendChild(el('b', null, 'Nhà mình'));
    hw.appendChild(el('span', null, 'Xóm Hoa Sứ'));
    home.appendChild(hw);
    if (DTC.Render.where !== 'day') home.appendChild(el('span', 'map-here', 'Đang ở đây'));
    else home.appendChild(btn('big-btn alt', 'Về nhà', () => { DTC.Sound.play('click'); close(); $('btn-home').click(); }));
    list.appendChild(home);
    card.appendChild(list);
    if (!DTC.Game.running || DTC.state.time.waiting) card.appendChild(el('p', 'map-note', 'Xong việc đang chờ (hộp thoại, thu tiền cuối tháng) rồi mới đi được.'));
    const foot = el('div', 'map-foot');
    foot.appendChild(btn('big-btn alt', 'Đóng', () => { DTC.Sound.play('click'); close(); }));
    card.appendChild(foot);
  }

  function travel(to) {
    if (!DTC.Props.canTravel(to) || going) return;
    DTC.Sound.play('click');
    going = { to };
    render();
    setTimeout(() => {
      const ok = DTC.Props.travel(to);
      going = null;
      close();
      if (ok) DTC.UI.toast('Tới ' + DTC.Props.title(to) + ' rồi.', 2500);
    }, 900);
  }

  function open() { render(); $('map').hidden = false; }
  function close() { $('map').hidden = true; }

  DTC.module('Map', {
    init() {
      $('btn-map').addEventListener('click', () => { DTC.Sound.play('click'); open(); });
      $('map').addEventListener('click', e => { if (e.target.id === 'map' && !going) close(); });
      DTC.UI.live('map', () => { if (!going) render(); }, ['day:start', 'prop:change', 'prop:add', 'month:start']);
      // Đổi dãy: đóng bảng đang mở (bảng phòng, thẻ người thuê… là của dãy cũ), dựng lại người, tính lại khung nhìn
      DTC.on('prop:change', () => {
        DTC.UI.closePanels();
        DTC.People.rebuild();
        DTC.Render.cam = null;
        DTC.Render.resize();
      });
    },
    frame() {
      const b = $('btn-map'), on = DTC.Props.many;
      if (b.hidden === on) b.hidden = !on;
    },
    open, close,
    get isOpen() { return !$('map').hidden; },
  });
})();
