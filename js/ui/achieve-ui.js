// Thành tựu trên giao diện (Bước 8C): khung "Thành tựu mới" trượt vào góc phải trên (bấm → Quản lý, tab Thành tựu)
//   + nội dung tab Thành tựu trong bảng Quản lý (manage.js gọi AchieveUI.render). Huy hiệu vẽ pixel bằng canvas nhỏ (medal).
//   Đạt lặng lẽ (vừa tải ván, tham số thử) thì không hiện khung, chỉ có chữ "Mới" trong bảng.
(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const D = () => DTC.data.achieve;

  // ----- Huy hiệu 13×15: dải ruy băng + đồng tiền tròn, giữa có ngôi sao (chưa đạt: xám, ẩn: dấu ?) -----
  const MEDAL = [
    '..rr.....bb..',
    '..rRr...bBb..',
    '...rRr.bBb...',
    '....rRbBb....',
    '.....rbb.....',
    '....ooooo....',
    '..ooYYYYYoo..',
    '.oYYyyyyyYYo.',
    '.oYyyysyyyYo.',
    'oYyyysssyyyYo',
    'oYysssssssyYo',
    'oYyyysssyyyYo',
    '.oYyysysyyYo.',
    '..oYYyyyYYo..',
    '...ooooooo...',
  ];
  const ASK = [[5, 7], [6, 7], [7, 7], [7, 8], [6, 9], [6, 10], [6, 12]];   // dấu ? cho thành tựu ẩn
  const PAL = {
    got: { r: '#c8463a', R: '#e8705a', b: '#3d6fb0', B: '#6a9ad6', o: '#8a5a12', Y: '#f6d36a', y: '#e8a93a', s: '#fff4c2' },
    no: { r: '#a39686', R: '#bcb0a0', b: '#a39686', B: '#bcb0a0', o: '#8a7d6e', Y: '#d8cfc2', y: '#c4b9aa', s: '#e8e1d6' },
  };
  const cache = {};
  function medal(kind) {
    if (cache[kind]) return cache[kind];
    const c = document.createElement('canvas');
    c.width = 13; c.height = 15;
    const g = c.getContext('2d'), P = PAL[kind === 'got' ? 'got' : 'no'];
    MEDAL.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = kind === 'ask' && ch === 's' ? P.y : P[ch];
      g.fillRect(x, y, 1, 1);
    }));
    if (kind === 'ask') { g.fillStyle = '#7a6d5e'; for (const [x, y] of ASK) g.fillRect(x - 1, y - 1, 1, 1); }
    return (cache[kind] = c);
  }

  // ----- Khung "Thành tựu mới" -----
  const queue = [];
  let root = null, showing = false, timer = 0;
  function build() {
    root = el('button', 'ach-pop');
    root.type = 'button';
    root.hidden = true;
    root.addEventListener('click', () => {
      DTC.Sound.play('click');
      hide();
      DTC.UI.closePanels();
      DTC.Manage.open('thanhtuu');
    });
    $('toasts').parentNode.appendChild(root);
  }
  const blocked = () => (DTC.Title && DTC.Title.isOpen) || (DTC.Intro && DTC.Intro.playing) || (DTC.Tutorial && DTC.Tutorial.active)
    || DTC.Game.holds.has('vip');
  function next() {
    if (showing || !queue.length || blocked()) return;
    if (!root) build();
    const many = queue.length > 2 ? queue.splice(0) : [queue.shift()];   // dồn nhiều quá thì gộp một khung
    const x = many[0];
    root.innerHTML = '';
    const face = el('span', 'ach-pop-face');
    face.appendChild(DTC.UI.pixelImage(medal('got'), 0.9));
    root.appendChild(face);
    const mid = el('span', 'ach-pop-mid');
    mid.appendChild(el('b', 'ach-pop-head', '🏆 ' + D().pop));
    mid.appendChild(el('span', 'ach-pop-name', many.length > 1 ? many.length + ' thành tựu: ' + many.map(y => y.name).join(', ') : x.name));
    if (many.length === 1) mid.appendChild(el('span', 'ach-pop-text', x.text));
    root.appendChild(mid);
    root.hidden = false;
    root.classList.remove('out');
    showing = true;
    DTC.Sound.play('quest');
    clearTimeout(timer);
    timer = setTimeout(hide, 5000);
  }
  function hide() {
    clearTimeout(timer);
    if (!root || root.hidden) { showing = false; return; }
    root.classList.add('out');
    timer = setTimeout(() => { root.hidden = true; showing = false; next(); }, 220);
  }

  // ----- Tab Thành tựu trong bảng Quản lý -----
  let hl = new Set();          // thành tựu mới (tô sáng) trong lần mở bảng này
  function render(card) {
    const A = DTC.Achieve;
    for (const id of A.fresh) hl.add(id);
    A.seen();
    const n = A.count, all = A.total;
    const sum = el('div', 'ach-sum');
    sum.appendChild(el('b', null, 'Đã đạt ' + n + '/' + all + ' thành tựu'));
    const bar = el('div', 'ts-dur good'), fill = el('i');
    fill.style.width = Math.round(n / all * 100) + '%';
    bar.appendChild(fill);
    sum.appendChild(bar);
    if (!n) sum.appendChild(el('div', 'tc-note', D().empty));
    card.appendChild(sum);

    for (const g of D().groups) {
      const items = A.view(g.id);
      for (const sec of g.secs) {
        const L = items.filter(v => v.x.sec === sec.id);
        if (!L.length) continue;
        const box = el('div', 'nv-box'), h = el('div', 'nv-head');
        h.appendChild(el('b', null, (D().groups.length > 1 ? g.name + ' · ' : '') + sec.name));
        h.appendChild(el('span', null, L.filter(v => v.got).length + '/' + L.length));
        box.appendChild(h);
        const grid = el('div', 'ach-grid');
        for (const v of L) grid.appendChild(item(v));
        box.appendChild(grid);
        card.appendChild(box);
      }
    }
  }
  function item(v) {
    const ask = v.x.secret && !v.got;
    const r = el('div', 'ach-item' + (v.got ? ' got' : '') + (hl.has(v.x.id) ? ' fresh' : ''));
    const face = el('div', 'ach-face');
    face.appendChild(DTC.UI.pixelImage(medal(v.got ? 'got' : ask ? 'ask' : 'no'), 0.6));
    r.appendChild(face);
    const mid = el('div', 'ach-mid');
    const top = el('div', 'ach-name', ask ? '???' : v.x.name);
    if (hl.has(v.x.id)) top.appendChild(el('span', 'ach-new', 'Mới'));
    mid.appendChild(top);
    mid.appendChild(el('div', 'ach-text', ask ? 'Thành tựu ẩn. Cứ chơi rồi sẽ biết.' : v.x.text));
    if (v.got) mid.appendChild(el('div', 'ach-when', 'Đạt ' + DTC.Clock.label(v.m)));
    else if (v.need && v.val != null) {
      const p = el('div', 'ach-prog'), b = el('div', 'ts-dur'), f = el('i');
      f.style.width = Math.round(v.val / v.need * 100) + '%';
      b.appendChild(f);
      p.appendChild(b);
      const num = n => v.x.money ? DTC.util.moneyShort(n) : n;                 // money: true (data/achieve.js) → 32,6tr/100tr
      p.appendChild(el('span', null, num(v.val) + '/' + num(v.need)));
      mid.appendChild(p);
    }
    r.appendChild(mid);
    return r;
  }

  DTC.module('AchieveUI', {
    init() {
      DTC.on('ach:new', e => { if (!e.quiet) queue.push(e.x); });           // hiện ở frame(): đạt cùng lúc thì gộp
      DTC.on('game:new', () => { queue.length = 0; hide(); });
    },
    frame() { if (!showing && queue.length) next(); },
    render,
    reset() { hl = new Set(); },
    medal,
  });
})();
