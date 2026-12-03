// Khung nhiệm vụ (góc trái dưới, trên các chip việc đang chờ).
//   Chương 1: nhiệm vụ Cô Ba theo tháng (quests.js).
//   Từ Chương 2: nhóm nhiệm vụ đang làm (tasks.js) — từng mục có đếm tiến độ, mục xong gạch ngang, dòng thưởng;
//               "Việc trong tháng" (bấm để mở / đóng); dòng mục tiêu chương (bấm xem chi tiết).
//   Bấm tiêu đề: thu gọn / mở ra (nhớ trong trình duyệt). Điện thoại mặc định thu gọn.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const KEY = 'day-tro-co-ba-nhiem-vu';
  const pref = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  if (pref.small == null) pref.small = window.innerWidth < 600;
  const savePref = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) { /* trình duyệt chặn lưu: thôi */ } };
  let last = '';

  const icon = name => { const s = el('span', 'px-icon ' + name); s.setAttribute('aria-hidden', 'true'); return s; };
  const rewardText = rw => [rw.money ? U.moneyShort(rw.money) : '', rw.rep ? '+' + String(rw.rep).replace('.', ',') + '★' : ''].filter(Boolean).join(' · ');

  // Dữ liệu cần hiện (cũng làm khoá để biết khi nào vẽ lại)
  function model() {
    const ch = DTC.Chapters.bar();
    if (DTC.Tasks.on) return { kind: 'tasks', view: DTC.Tasks.view(), month: DTC.Tasks.monthView(), ch };
    const q = DTC.Quests.current();
    return { kind: 'quest', q, ch };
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
    const card = el('div', 'tk-card' + (pref.small ? ' small' : ''));
    const head = el('button', 'tk-head');
    head.type = 'button';
    head.appendChild(icon('star'));
    let body = null;

    if (m.kind === 'quest') {
      if (!m.q) { if (!m.ch) return; }
      else {
        head.appendChild(el('b', 'tk-title', m.q.done ? 'Xong nhiệm vụ Cô Ba' : 'Cô Ba giao'));
        body = el('div', 'tk-body');
        body.appendChild(row(m.q.done, m.q.title, m.q.done ? '✓' : m.q.text));
        body.appendChild(el('div', 'tk-reward', m.q.done ? 'Đã nhận thưởng 500k' : 'Thưởng: 500k'));
      }
    } else if (m.view && m.view.finished) {
      head.appendChild(el('b', 'tk-title', 'Xong hết nhiệm vụ chương!'));
      head.appendChild(el('span', 'tk-count', m.view.total + '/' + m.view.total));
    } else if (m.view) {
      const v = m.view, left = v.goals.filter(g => !g.done).length;
      head.appendChild(el('b', 'tk-title', v.title));
      head.appendChild(el('span', 'tk-count', pref.small ? (v.goals.length - left) + '/' + v.goals.length + ' mục' : v.index + '/' + v.total));
      body = el('div', 'tk-body');
      for (const g of v.goals) body.appendChild(row(g.done, g.text + (g.streak && !g.done ? ' (cuối tháng tính)' : ''), g.show));
      body.appendChild(el('div', 'tk-reward', 'Thưởng: ' + rewardText(v.reward)));
    }
    if (!head.querySelector('.tk-title') && m.ch) head.appendChild(el('b', 'tk-title', m.ch.title));
    head.addEventListener('click', () => { DTC.Sound.play('click'); pref.small = !pref.small; savePref(); last = ''; });
    card.appendChild(head);
    if (body && !pref.small) card.appendChild(body);

    // Việc trong tháng
    if (m.month && !pref.small) {
      const mo = m.month, line = el('button', 'tk-month' + (mo.paid ? ' done' : ''));
      line.type = 'button';
      line.appendChild(icon('book'));
      line.appendChild(el('b', null, 'Việc trong tháng'));
      line.appendChild(el('span', 'tk-num', mo.done + '/' + mo.total));
      line.appendChild(el('span', 'tk-gift', mo.paid ? '· đã nhận ' + U.moneyShort(mo.reward) : '· thưởng ' + U.moneyShort(mo.reward)));
      line.addEventListener('click', () => { DTC.Sound.play('click'); pref.month = !pref.month; savePref(); last = ''; });
      card.appendChild(line);
      if (pref.month) {
        const list = el('div', 'tk-body tk-month-list');
        for (const x of mo.items) list.appendChild(row(x.done, x.text, x.show));
        card.appendChild(list);
      }
    }

    // Mục tiêu chương
    if (m.ch && !pref.small) {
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
      DTC.on('task:month', ({ reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Làm đủ việc trong tháng! Thưởng ' + U.moneyShort(reward) + '.', 4500); });
      DTC.on('quest:done', ({ quest, reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Xong nhiệm vụ Cô Ba: ' + quest.title + '! Cô gửi thưởng ' + U.moneyShort(reward) + '.', 4500); });
    },
    frame() {
      if (!DTC.state) return;
      const m = model(), key = JSON.stringify(m) + pref.small + pref.month;
      if (key === last) return;
      last = key;
      render(m);
    },
  });
})();
