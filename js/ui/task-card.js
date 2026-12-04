// Khung nhiệm vụ (góc trái dưới, trên các chip việc đang chờ).
//   Chương 1: nhiệm vụ Cô Ba theo mùa (quests.js) + việc Cô Ba giao thêm (tasks.js side, xong là có việc mới).
//   Từ Chương 2: nhóm nhiệm vụ đang làm (tasks.js) — từng mục có đếm tiến độ, mục xong gạch ngang, dòng thưởng,
//               việc trong tháng, dòng mục tiêu chương (bấm xem chi tiết). Xong hết nhóm thì hiện việc giao thêm.
//   Bình thường thu gọn một dòng; rê chuột vào thì hiện đầy đủ (CSS :hover). Điện thoại: chạm tiêu đề để mở / đóng.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let open = false;            // chạm tiêu đề (điện thoại): giữ mở
  let last = '';

  const icon = name => { const s = el('span', 'px-icon ' + name); s.setAttribute('aria-hidden', 'true'); return s; };
  const rewardText = rw => [rw.money ? U.moneyShort(rw.money) : '', rw.rep ? '+' + String(rw.rep).replace('.', ',') + '★' : ''].filter(Boolean).join(' · ');

  // Dữ liệu cần hiện (cũng làm khoá để biết khi nào vẽ lại)
  function model() {
    const ch = DTC.Chapters.bar();
    const side = DTC.Tasks.sideView();
    if (DTC.Tasks.on) return { kind: 'tasks', view: DTC.Tasks.view(), month: DTC.Tasks.monthView(), side, ch };
    const q = DTC.Quests.current();
    return { kind: 'quest', q, side, ch };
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
    const card = el('div', 'tk-card' + (open ? ' open' : ''));
    const head = el('button', 'tk-head');
    head.type = 'button';
    head.appendChild(icon('star'));
    let body = null;

    // Việc giao thêm: một dòng + dòng thưởng
    const addSide = b => {
      if (!m.side) return;
      b.appendChild(row(false, m.side.text, m.side.show, 'tk-side'));
      const rw = el('div', 'tk-reward', 'Việc thêm · thưởng ' + U.moneyShort(m.side.reward) + (m.side.k ? ' · đã xong ' + m.side.k + ' việc' : ''));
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
      if (!m.q && !m.side) { if (!m.ch) return; }
      else {
        head.appendChild(el('b', 'tk-title', 'Cô Ba giao'));
        const left = (seasonal ? 1 : 0) + (m.side ? 1 : 0);
        if (left) head.appendChild(el('span', 'tk-count', left + ' việc'));
        body = el('div', 'tk-body');
        if (m.q) {
          body.appendChild(row(m.q.done, m.q.title, m.q.done ? '✓' : m.q.text));
          body.appendChild(el('div', 'tk-reward', m.q.done ? 'Nhiệm vụ mùa · đã nhận 500k' : 'Nhiệm vụ mùa · thưởng 500k'));
        }
        addSide(body);
      }
    } else if (m.view && m.view.finished) {
      head.appendChild(el('b', 'tk-title', m.side ? 'Cô Ba giao thêm' : 'Xong hết nhiệm vụ chương!'));
      head.appendChild(el('span', 'tk-count', m.side ? '1 việc' : m.view.total + '/' + m.view.total));
      body = el('div', 'tk-body');
      body.appendChild(row(true, 'Xong hết ' + m.view.total + ' nhóm nhiệm vụ chương', '✓'));
      addSide(body);
    } else if (!m.view && m.side) {
      head.appendChild(el('b', 'tk-title', 'Cô Ba giao'));
      head.appendChild(el('span', 'tk-count', '1 việc'));
      body = el('div', 'tk-body');
      addSide(body);
    } else if (m.view) {
      const v = m.view, left = v.goals.filter(g => !g.done).length;
      head.appendChild(el('b', 'tk-title', v.title));
      head.appendChild(el('span', 'tk-count short', (v.goals.length - left) + '/' + v.goals.length + ' mục'));   // thu gọn: bao nhiêu mục xong
      head.appendChild(el('span', 'tk-count full', v.index + '/' + v.total));                                  // mở ra: nhóm thứ mấy
      body = el('div', 'tk-body');
      for (const g of v.goals) body.appendChild(row(g.done, g.text + (g.streak && !g.done ? ' (cuối tháng tính)' : ''), g.show));
      body.appendChild(el('div', 'tk-reward', 'Thưởng: ' + rewardText(v.reward)));
    }
    if (!head.querySelector('.tk-title') && m.ch) head.appendChild(el('b', 'tk-title', m.ch.title));
    head.addEventListener('click', () => { DTC.Sound.play('click'); open = !open; card.classList.toggle('open', open); });
    card.appendChild(head);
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
    init() {
      DTC.on('task:goal', ({ text }) => DTC.UI.toast('✔ ' + text, 3500));
      DTC.on('task:group', ({ group, reward, next }) => {
        DTC.Sound.play('quest');
        DTC.UI.toast('Xong nhiệm vụ “' + group.title + '”! Cô Ba thưởng ' + rewardText(reward) + '.' + (next ? ' Nhiệm vụ mới: ' + next.title + '.' : ''), 5500);
      });
      DTC.on('task:side', ({ text, reward, next }) => {
        DTC.Sound.play('quest');
        DTC.UI.toast('✔ Xong việc Cô Ba giao: ' + text + '. Thưởng ' + U.moneyShort(reward) + '.' + (next ? ' Việc mới: ' + next.text + '.' : ''), 5000);
      });
      DTC.on('task:sideSwap', ({ next, auto }) => { if (next) DTC.UI.toast((auto ? 'Việc cũ lâu quá chưa làm được, Cô Ba giao việc khác: ' : 'Cô Ba giao việc khác: ') + next.text + '.', 4000); });
      DTC.on('task:month', ({ reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Làm đủ việc trong tháng! Thưởng ' + U.moneyShort(reward) + '.', 4500); });
      DTC.on('quest:done', ({ quest, reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Xong nhiệm vụ Cô Ba: ' + quest.title + '! Cô gửi thưởng ' + U.moneyShort(reward) + '.', 4500); });
    },
    frame() {
      if (!DTC.state) return;
      const m = model(), key = JSON.stringify(m);
      if (key === last) return;
      last = key;
      render(m);
    },
  });
})();
