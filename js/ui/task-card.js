// Khung nhiệm vụ (góc trái dưới, trên các chip việc đang chờ).
//   Chương 1: nhiệm vụ Cô Ba theo mùa (quests.js) + việc Cô Ba giao thêm (tasks.js side, xong là có việc mới).
//   Từ Chương 2: nhóm nhiệm vụ đang làm (tasks.js) — từng mục có đếm tiến độ, mục xong gạch ngang, dòng thưởng,
//               việc trong tháng, dòng mục tiêu chương (bấm xem chi tiết). Xong hết nhóm thì hiện việc giao thêm.
//   Bình thường thu gọn một dòng; rê chuột vào thì hiện đầy đủ (CSS :hover). Bấm / chạm tiêu đề để giữ mở / thu gọn.
//   Xong việc thì không tự cộng tiền: hiện nút "Nhận …" ngay dưới tiêu đề (thu gọn vẫn thấy), bấm mới nhận thưởng.
//   Có quán theo khu (Bước 8A): thêm dòng Việc ở quán (shop-tasks.js), chạy song song nhiệm vụ chương.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let open = false;            // chạm tiêu đề (điện thoại): giữ mở
  let last = '';

  const icon = name => { const s = el('span', 'px-icon ' + name); s.setAttribute('aria-hidden', 'true'); return s; };
  const rewardText = rw => [rw.money ? U.moneyShort(rw.money) : '', rw.rep ? '+' + String(rw.rep).replace('.', ',') + '★' : ''].filter(Boolean).join(' · ');

  // Phần thưởng đang chờ bấm nhận: [{ k: 'quest' | 'side' | 'group' | 'shop', text, gift }]
  function claims(side, view, shop, shopOc) {
    const L = [], qr = DTC.Quests.ready;
    if (view && view.ready) L.push({ k: 'group', text: view.title, gift: rewardText(view.reward) });
    if (qr) L.push({ k: 'quest', text: qr.title, gift: U.moneyShort(DTC.Quests.reward) });
    if (side && side.ready) L.push({ k: 'side', text: side.text, gift: U.moneyShort(side.reward) });
    if (shop && shop.ready) L.push({ k: 'shop', text: shop.text, gift: U.moneyShort(shop.reward) });
    if (shopOc && shopOc.ready) L.push({ k: 'shopOc', text: shopOc.text, gift: U.moneyShort(shopOc.reward) });   // quán ốc chú Hai
    return L;
  }
  const CLAIM = { group: () => DTC.Tasks.claimGroup(), quest: () => DTC.Quests.claim(), side: () => DTC.Tasks.claimSide(), shop: () => DTC.ShopTasks.claim(), shopOc: () => DTC.ShopTasks.claim(false, 'oc') };

  // Bấm Nhận: cộng thưởng, tiếng đồng xu, chữ "+300k" vàng bay lên từ nút
  function claim(c, btn) {
    if (!CLAIM[c.k]()) return;
    DTC.Sound.play('coin');
    const r = btn.getBoundingClientRect(), st = $('stage').getBoundingClientRect();
    const pop = el('div', 'tk-pop', '+' + c.gift);
    pop.style.left = (r.left - st.left + r.width / 2) + 'px';
    pop.style.top = (r.top - st.top) + 'px';
    $('stage').appendChild(pop);
    setTimeout(() => pop.remove(), 1300);
  }

  // Dữ liệu cần hiện (cũng làm khoá để biết khi nào vẽ lại)
  function model() {
    const ch = DTC.Chapters.bar();
    const side = DTC.Tasks.sideView(), shop = DTC.ShopTasks.view(), shopOc = DTC.ShopTasks.view('oc');
    if (DTC.Tasks.on) { const view = DTC.Tasks.view(); return { kind: 'tasks', view, month: DTC.Tasks.monthView(), side, shop, shopOc, ch, claims: claims(side, view, shop, shopOc) }; }
    const q = DTC.Quests.current();
    return { kind: 'quest', q, side, shop, shopOc, ch, claims: claims(side, null, shop, shopOc) };
  }

  function row(done, text, show, cls) {
    const r = el('div', 'tk-row' + (done ? ' done' : '') + (cls ? ' ' + cls : ''));
    r.appendChild(el('span', 'tk-mark', done ? '✔' : '•'));
    r.appendChild(el('span', 'tk-text', text));
    if (show) r.appendChild(el('span', 'tk-num', show));
    return r;
  }

  function render(m) {
    const box = $('task-card');
    box.innerHTML = '';
    const card = el('div', 'tk-card' + (open ? ' open' : '') + (m.claims.length ? ' has-claim' : ''));
    const head = el('button', 'tk-head');
    head.type = 'button';
    head.appendChild(icon('star'));
    let body = null;

    // Việc giao thêm: một dòng + dòng thưởng
    const addSide = b => {
      if (!m.side) return;
      b.appendChild(row(m.side.ready, m.side.text, m.side.show, 'tk-side'));
      const rw = el('div', 'tk-reward', 'Việc thêm · ' + (m.side.ready ? 'chờ nhận ' : 'thưởng ') + U.moneyShort(m.side.reward) + (m.side.k ? ' · đã xong ' + m.side.k + ' việc' : ''));
      if (m.side.swap) {
        const sw = el('button', 'tk-swap', 'Đổi việc');
        sw.type = 'button';
        sw.title = 'Việc này khó làm lúc này? Đổi việc khác (mỗi ngày 1 lần)';
        sw.addEventListener('click', e => { e.stopPropagation(); DTC.Sound.play('click'); DTC.Tasks.swapSide(); });
        rw.appendChild(sw);
      }
      b.appendChild(rw);
    };

    if (m.kind === 'quest') {
      const seasonal = m.q && !m.q.done;
      if (!m.q && !m.side && !m.claims.length) { if (!m.ch) return; }
      else {
        head.appendChild(el('b', 'tk-title', 'Cô Ba giao'));
        const left = (seasonal ? 1 : 0) + (m.side && !m.side.ready ? 1 : 0);   // việc còn đang làm (xong chờ nhận thì không đếm)
        if (left) head.appendChild(el('span', 'tk-count', left + ' việc'));
        body = el('div', 'tk-body');
        if (m.q) {
          const wait = m.claims.some(c => c.k === 'quest');
          body.appendChild(row(m.q.done, m.q.title, m.q.done ? '✓' : m.q.text));
          body.appendChild(el('div', 'tk-reward', 'Nhiệm vụ mùa · ' + (wait ? 'chờ nhận 500k' : m.q.done ? 'đã nhận 500k' : 'thưởng 500k')));
        }
        addSide(body);
      }
    } else if (m.view && m.view.finished) {
      head.appendChild(el('b', 'tk-title', m.side ? 'Cô Ba giao thêm' : 'Xong hết nhiệm vụ chương!'));
      head.appendChild(el('span', 'tk-count', m.side ? (m.side.ready ? 'xong' : '1 việc') : m.view.total + '/' + m.view.total));
      body = el('div', 'tk-body');
      body.appendChild(row(true, 'Xong hết ' + m.view.total + ' nhóm nhiệm vụ chương', '✓'));
      addSide(body);
    } else if (!m.view && m.side) {
      head.appendChild(el('b', 'tk-title', 'Cô Ba giao'));
      head.appendChild(el('span', 'tk-count', m.side.ready ? 'xong' : '1 việc'));
      body = el('div', 'tk-body');
      addSide(body);
    } else if (m.view) {
      const v = m.view, left = v.goals.filter(g => !g.done).length;
      head.appendChild(el('b', 'tk-title', v.title));
      head.appendChild(el('span', 'tk-count short', (v.goals.length - left) + '/' + v.goals.length + ' mục'));   // thu gọn: bao nhiêu mục xong
      head.appendChild(el('span', 'tk-count full', v.index + '/' + v.total));                                  // mở ra: nhóm thứ mấy
      body = el('div', 'tk-body');
      for (const g of v.goals) body.appendChild(row(g.done, g.text + (g.streak && !g.done ? ' (cuối tháng tính)' : ''), g.show));
      body.appendChild(el('div', 'tk-reward', (v.ready ? 'Chờ nhận: ' : 'Thưởng: ') + rewardText(v.reward)));
    }
    // Việc ở quán: một dòng + dòng thưởng (song song nhiệm vụ chương)
    for (const sh of [m.shop, m.shopOc]) {                    // quán theo khu, quán ốc chú Hai
      if (!sh) continue;
      if (!body) body = el('div', 'tk-body');
      body.appendChild(row(sh.ready, sh.text, sh.show, 'tk-side'));
      body.appendChild(el('div', 'tk-reward', 'Việc ở ' + sh.name + ' ' + (sh.i + 1) + '/' + sh.total + ' · ' + (sh.ready ? 'chờ nhận ' : 'thưởng ') + U.moneyShort(sh.reward) + (sh.months && !sh.ready ? ' · cuối tháng tính' : '')));
    }
    const sh1 = m.shop || m.shopOc;
    if (!head.querySelector('.tk-title') && sh1) head.appendChild(el('b', 'tk-title', 'Việc ở ' + sh1.name));
    if (!head.querySelector('.tk-title') && m.ch) head.appendChild(el('b', 'tk-title', m.ch.title));
    // Bấm tiêu đề hoặc chỗ trống trên khung: giữ mở / thu gọn. Máy tính: rê chuột vào là khung mở rộng lên trên, tiêu đề chạy lên,
    // cú bấm rơi vào phần dưới, nên bấm đâu trên khung cũng được (trừ nút riêng: Nhận, Đổi việc, mục tiêu chương)
    const tip = () => { card.title = open ? 'Bấm để thu gọn' : 'Bấm để giữ mở'; };
    tip();
    card.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && b !== head) return;
      DTC.Sound.play('click'); open = !open; card.classList.toggle('open', open); tip();
    });
    card.appendChild(head);
    // Nút nhận thưởng: ngay dưới tiêu đề, thu gọn vẫn thấy
    if (m.claims.length) {
      const box2 = el('div', 'tk-claims');
      for (const c of m.claims) {
        const b = el('button', 'tk-claim');
        b.type = 'button';
        b.title = 'Xong: ' + c.text;
        b.appendChild(el('span', 'tk-claim-text', '✔ ' + c.text));
        b.appendChild(el('b', 'tk-claim-gift', 'Nhận ' + c.gift));
        b.addEventListener('click', e => { e.stopPropagation(); claim(c, b); });
        box2.appendChild(b);
      }
      card.appendChild(box2);
    }
    if (body) card.appendChild(body);

    // Việc trong tháng
    if (m.month) {
      const mo = m.month, line = el('div', 'tk-month' + (mo.paid ? ' done' : ''));
      line.appendChild(icon('book'));
      line.appendChild(el('b', null, 'Việc trong tháng'));
      line.appendChild(el('span', 'tk-num', mo.done + '/' + mo.total));
      line.appendChild(el('span', 'tk-gift', mo.paid ? '· đã nhận ' + U.moneyShort(mo.reward) : '· thưởng ' + U.moneyShort(mo.reward)));
      card.appendChild(line);
      const list = el('div', 'tk-body tk-month-list');
      for (const x of mo.items) list.appendChild(row(x.done, x.text, x.show));
      card.appendChild(list);
    }

    // Mục tiêu chương
    if (m.ch) {
      const c = el('button', 'tk-chapter' + (m.ch.done ? ' done' : ''));
      c.type = 'button';
      c.appendChild(el('b', null, (m.ch.done ? '✓ ' : '') + m.ch.title + ': '));
      c.appendChild(el('span', null, m.ch.text));
      c.addEventListener('click', () => DTC.UI.toast(m.ch.done ? m.ch.title + ': ' + m.ch.text + '.'
        : m.ch.title + ' — ' + m.ch.goals.map(g => (g.ok ? '✓ ' : '') + g.title.toLowerCase() + ' (' + g.text + ')').join(', ') + '. Đạt hết được Cô Ba thưởng ' + U.moneyShort(DTC.Chapters.data.reward) + '.', 6000));
      card.appendChild(c);
    }
    box.appendChild(card);
  }

  DTC.module('TaskCard', {
    // Bảng Quản lý (tab Nhiệm vụ) dùng chung: thưởng đang chờ nhận + bấm Nhận
    pending() { const side = DTC.Tasks.sideView(); return claims(side, DTC.Tasks.on ? DTC.Tasks.view() : null, DTC.ShopTasks.view(), DTC.ShopTasks.view('oc')); },
    claim(c, btn) { claim(c, btn); },
    rewardText,
    init() {
      DTC.on('task:goal', ({ text }) => DTC.UI.toast('✔ ' + text, 3500));
      // Xong việc: báo, chờ người chơi bấm Nhận. Nhận rồi: báo việc mới
      DTC.on('task:groupReady', ({ group, reward }) => {
        DTC.Sound.play('quest');
        DTC.UI.toast('Xong nhiệm vụ “' + group.title + '”! Bấm Nhận ' + rewardText(reward) + ' ở khung Cô Ba giao.', 5000);
      });
      DTC.on('task:group', ({ next }) => { if (next) DTC.UI.toast('Nhiệm vụ mới: ' + next.title + '.', 3500); });
      DTC.on('task:sideReady', ({ text, reward }) => {
        DTC.Sound.play('quest');
        DTC.UI.toast('✔ Xong việc Cô Ba giao: ' + text + '. Bấm Nhận ' + U.moneyShort(reward) + ' nha!', 4500);
      });
      DTC.on('task:side', ({ next }) => { if (next) DTC.UI.toast('Việc mới: ' + next.text + '.', 3500); });
      DTC.on('task:sideSwap', ({ next, auto }) => { if (next) DTC.UI.toast((auto ? 'Việc cũ lâu quá chưa làm được, Cô Ba giao việc khác: ' : 'Cô Ba giao việc khác: ') + next.text + '.', 4000); });
      DTC.on('shopTask:ready', ({ text, reward, lane }) => {
        DTC.Sound.play('quest');
        DTC.UI.toast('✔ Xong việc ở ' + (lane === 'oc' ? 'quán ốc' : 'quán') + ': ' + text + '. Bấm Nhận ' + U.moneyShort(reward) + ' ở khung Cô Ba giao nha!', 4500);
      });
      DTC.on('shopTask:claim', ({ next }) => { if (next && !next.wait && !next.ready) DTC.UI.toast('Việc mới ở ' + next.name + ': ' + next.text + '.', 3500); });
      DTC.on('task:month', ({ reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Làm đủ việc trong tháng! Thưởng ' + U.moneyShort(reward) + '.', 4500); });
      DTC.on('quest:ready', ({ quest, reward }) => {
        if (DTC.state.monthEnd) return;                // chấm cuối tháng: bảng tổng kết đã nhắc
        DTC.Sound.play('quest');
        DTC.UI.toast('Xong nhiệm vụ Cô Ba: ' + quest.title + '! Bấm Nhận ' + U.moneyShort(reward) + ' ở khung Cô Ba giao.', 4500);
      });
    },
    frame() {
      if (!DTC.state || DTC.UI.pressing) return;      // đang giữ chuột: đừng vẽ lại kẻo bấm tiêu đề / Nhận bị hụt
      const m = model(), key = JSON.stringify(m);
      if (key === last) return;
      last = key;
      render(m);
    },
  });
})();
