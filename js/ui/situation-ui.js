// Giao diện tình huống:
//   - Hộp tình huống: chân dung người liên quan, lời kể, 2–4 lựa chọn (+ "Để sau" nếu có hạn). Game dừng khi mở.
//   - Chip "việc đang chờ" (tình huống để sau) góc trái dưới, đếm ngày còn lại; bấm để mở lại.
//   - Thanh nhiệm vụ Cô Ba ngay trên các chip.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  function show(inst, auto, autoResult) {
    const info = DTC.Situations.info(inst), x = info.sit, who = info.who;
    DTC.Sound.play('event');
    const face = who ? DTC.Sprites.portrait(who.look, 'buon') : null;
    if (auto) {
      DTC.UI.modal({
        face, title: info.title, text: [info.say].concat(autoResult ? [autoResult] : []),
        buttons: x.id === 'review'
          ? [{ label: 'Xem nhóm review', onClick: () => DTC.ReviewsUI.open() }, { label: 'Ok', kind: 'alt' }]
          : [{ label: 'Ok' }],
      });
      return;
    }
    const buttons = x.choices.map((c, i) => ({
      label: DTC.Situations.label(x, c, who, info.other),
      kind: c.lazy ? 'alt' : i === 0 ? '' : 'alt',
      onClick: () => done(inst, i),
    }));
    if (inst.due != null) {
      const left = inst.due - DTC.state.time.day;
      buttons.push({ label: 'Để sau (còn ' + Math.max(0, left) + ' ngày)', kind: 'alt later', onClick: () => { DTC.Situations.later(inst); renderChips(); } });
    }
    DTC.UI.modal({ face, title: info.title, text: [info.say], buttons });
  }

  function done(inst, i) {
    const text = DTC.Situations.choose(inst, i);
    renderChips();
    if (text) DTC.UI.toast(text, 4200);
  }

  // ----- Chip việc đang chờ + thanh nhiệm vụ -----
  let lastChips = '';
  function renderChips() {
    const box = $('notices'), list = DTC.Situations.pending(), q = DTC.Quests.current(), day = DTC.state.time.day;
    const ch = DTC.Chapters.bar();
    const key = list.map(p => p.key + ':' + (p.due - day)).join() + '|' + (q ? q.id + q.text + q.done : '') + '|' + (ch ? ch.text : '');
    if (key === lastChips) return;
    lastChips = key;
    box.innerHTML = '';
    if (q) {
      const bar = el('button', 'quest' + (q.done ? ' done' : ''));
      bar.type = 'button';
      bar.appendChild(el('b', null, q.done ? '✓ ' : 'Cô Ba giao: '));
      bar.appendChild(el('span', null, q.title + ' · ' + (q.done ? 'xong, đã nhận thưởng' : q.text)));
      bar.addEventListener('click', () => DTC.UI.toast('Nhiệm vụ Cô Ba: ' + q.title + '. Làm xong được thưởng 500k.'));
      box.appendChild(bar);
    }
    // Mục tiêu chương (V2)
    if (ch && !q) {
      const bar = el('button', 'quest' + (ch.done ? ' done' : ''));
      bar.type = 'button';
      bar.appendChild(el('b', null, (ch.done ? '✓ ' : '') + ch.title + ': '));
      bar.appendChild(el('span', null, ch.text));
      bar.addEventListener('click', () => DTC.UI.toast(ch.done ? ch.title + ': ' + ch.text + '.'
        : ch.title + ' — ' + ch.goals.map(g => (g.ok ? '✓ ' : '') + g.title.toLowerCase() + ' (' + g.text + ')').join(', ') + '. Đạt hết được Cô Ba thưởng ' + U.moneyShort(DTC.Chapters.data.reward) + '.', 6000));
      box.appendChild(bar);
    }
    for (const p of list) {
      const info = DTC.Situations.info(p), left = p.due - day;
      const chip = el('button', 'chip-sit' + (left <= 1 ? ' urgent' : ''));
      chip.type = 'button';
      chip.appendChild(el('b', null, '! '));
      chip.appendChild(el('span', null, info.title + ' · ' + (left <= 0 ? 'hôm nay hết hạn' : 'còn ' + left + ' ngày')));
      chip.addEventListener('click', () => { DTC.Sound.play('click'); DTC.state.sit.pending = DTC.state.sit.pending.filter(x => x.key !== p.key); show(p); lastChips = ''; });
      box.appendChild(chip);
    }
  }

  DTC.module('SituationUI', {
    init() {
      DTC.on('situation:show', ({ inst, auto, result }) => show(inst, auto, result));
      DTC.on('situation:result', ({ who, text, good }) => {
        const quote = text && text.match(/“([^”]+)”/);           // nhân vật chỉ nói phần trong ngoặc kép
        if (who && quote) DTC.People.say(who.id, quote[1], good ? 'vui' : 'than');
        if (good && text) DTC.UI.toast(text, 4200);
      });
      DTC.on('situation:expired', ({ sit, text }) => DTC.UI.toast('Quá hạn “' + sit.title.replace(/\{.*?\}/g, '').trim() + '”: ' + text, 5000));
      DTC.on('quest:done', ({ quest, reward }) => { DTC.Sound.play('quest'); DTC.UI.toast('Xong nhiệm vụ Cô Ba: ' + quest.title + '! Cô gửi thưởng ' + U.moneyShort(reward) + '.', 4500); lastChips = ''; });
    },
    frame() { renderChips(); },
  });
})();
