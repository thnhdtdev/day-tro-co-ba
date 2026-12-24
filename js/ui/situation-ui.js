// Giao diện tình huống:
//   - Hộp tình huống: chân dung người liên quan, lời kể, 2–4 lựa chọn (+ "Để sau" nếu có hạn). Game dừng khi mở.
//   - Chip "việc đang chờ" (tình huống để sau) góc trái dưới, đếm ngày còn lại; bấm để mở lại.
//   - Khung nhiệm vụ ngay trên các chip: js/ui/task-card.js.
(function () {
  const $ = id => document.getElementById(id);
  const U = DTC.util;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  // "Không hỏi lại": lần chơi này (tới khi tải lại trang, không lưu) tình huống đó tự chọn như lần trước. { id tình huống: số thứ tự lựa chọn }
  const remember = {};

  // Chương 4: chuyện của dãy khác (inst.prop) dựng hộp trên dữ liệu dãy đó (chữ, người, lựa chọn đúng dãy)
  function show(inst, auto, autoResult, fromChip) { return DTC.Situations.within(inst, () => show0(inst, auto, autoResult, fromChip)); }
  function show0(inst, auto, autoResult, fromChip) {
    const info = DTC.Situations.info(inst), x = info.sit, who = info.who;
    if (!auto && !fromChip && remember[x.id] != null) return replay(inst, x, remember[x.id]);
    DTC.Sound.play('event');
    const look = x.face === 'lau' ? DTC.QuanLau.faceLook(x.id) : x.face === 'oc' ? DTC.Oc.faceLook(x.id) : x.face === 'ql' ? DTC.Away.offerLook : x.face === 'tien' ? DTC.Branch.tienLook : x.face === 'tn' ? DTC.Hire.subjectLook : x.face === 'nl' || (x.face && x.face.startsWith('nl:')) ? DTC.Staff.face(x.face) : x.face === 'kiosk' ? DTC.Kiosk.ownerLook : x.face && x.face.startsWith('ct:') ? DTC.Spots.look(x.face.slice(3)) : x.face ? DTC.Looks.fixed(x.face) : null;   // face: người ngoài dãy (chú Hai, cô Tư…), 'kiosk' = chủ tiệm ki-ốt
    let face = look && (!who || x.faceOver || x.face === 'kiosk' || x.face.startsWith('ct:')) ? DTC.Sprites.portrait(look, 'binh') : who ? DTC.Sprites.portrait(who.look, 'buon') : null;
    // Quản lý gọi từ dãy vắng chủ: chân dung quản lý, tiêu đề "📞 Anh Phát gọi từ …" · cùng hẻm: tiêu đề ghi tên dãy
    let title = info.title, text = [info.say], call = null;
    if (inst.call && !auto) {
      const mgr = DTC.Away.manager(inst.prop);
      if (mgr && mgr.look) face = DTC.Sprites.portrait(mgr.look, 'binh');
      title = '📞 ' + cap(inst.call) + ' gọi từ ' + DTC.Props.title(inst.prop);
      text = ['Chuyện: ' + info.title + '.', info.say];
      call = true;
    } else if (inst.prop && inst.prop !== DTC.Props.standing) title = info.title + ' (' + DTC.Props.short(inst.prop) + ')';
    if (auto) {
      DTC.UI.modal({
        face, title, text: text.concat(autoResult ? [autoResult] : []),
        buttons: x.id === 'review'
          ? [{ label: 'Xem nhóm review', onClick: () => DTC.ReviewsUI.open() }, { label: 'Ok', kind: 'alt' }]
          : [{ label: 'Ok' }],
      });
      return;
    }
    const keep = (checked, i) => { if (checked) remember[x.id] = i; };
    const buttons = x.choices.map((c, i) => ({
      label: DTC.Situations.label(x, c, who, info.other),
      kind: c.lazy ? 'alt' : i === 0 ? '' : 'alt',
      onClick: checked => { keep(checked, i); done(inst, i); },
    }));
    if (inst.due != null) {
      const left = inst.due - DTC.state.time.day;
      buttons.push({ label: 'Để sau (còn ' + Math.max(0, left) + ' ngày)', kind: 'alt later', onClick: checked => { keep(checked, -1); DTC.Situations.later(inst); renderChips(); laterHint(x, who, info.other); } });
    }
    DTC.UI.modal({ face, title, text, buttons, cls: call ? 'call' : null, auto: { sec: DTC.CONFIG.situations.autoSec, index: autoIndex(x, inst) },
      check: x.once || x.fixed || /^(sp|tx|ev|ks|ct|hui|oc|c4)-/.test(x.id) ? null : { label: 'Không hỏi lại (lần chơi này tự chọn như vậy)' } });   // chuyện chỉ xảy ra một lần: khỏi hỏi
  }

  // Đã chọn "không hỏi lại": không hiện hộp, chọn luôn như lần trước (-1 = để sau: vào danh sách việc chờ)
  function replay(inst, x, i) {
    if (i === -1 && inst.due != null) { DTC.Situations.later(inst); renderChips(); return; }
    if (i < 0 || i >= x.choices.length) i = Math.max(0, x.choices.findIndex(c => c.lazy));
    const text = DTC.Situations.choose(inst, i);
    renderChips();
    DTC.UI.toast('Tự chọn “' + DTC.Situations.label(x, x.choices[i], null).replace(/ \(.*\)$/, '') + '”' + (text ? ': ' + text : ''), 4500);
  }

  // Treo máy không chọn: có hạn thì "Để sau" (tới hạn tự chọn lười), không thì lựa chọn lười, không có thì lựa chọn rẻ nhất
  // (bằng giá nhau thì lấy lựa chọn đầu: thường là cách nhẹ nhàng, không phải "Đuổi")
  function autoIndex(x, inst) {
    const phat = DTC.Staff.bestChoice(x, inst);                  // Chương 3: quản lý có mặt thì chọn giùm chuyện nhỏ
    if (phat != null) return phat;
    if (inst.due != null) return x.choices.length;
    const lazy = x.choices.findIndex(c => c.lazy);
    if (lazy >= 0) return lazy;
    let best = 0;
    x.choices.forEach((c, i) => { if ((c.cost || 0) < (x.choices[best].cost || 0)) best = i; });
    return best;
  }

  function done(inst, i) {
    const text = DTC.Situations.choose(inst, i);
    renderChips();
    if (text) DTC.UI.toast(text, 4200);
  }

  // ----- Chip việc đang chờ (khung nhiệm vụ: js/ui/task-card.js) -----
  let lastChips = '';
  function renderChips() {
    const box = $('chips'), list = DTC.Situations.pending(), day = DTC.state.time.day;
    const key = list.map(p => p.key + ':' + (p.due - day)).join();
    if (key === lastChips) return;
    lastChips = key;
    box.innerHTML = '';
    for (const p of list) {
      const info = DTC.Situations.info(p), left = p.due - day;
      const chip = el('button', 'chip-sit' + (left <= 1 ? ' urgent' : ''));
      chip.type = 'button';
      chip.appendChild(el('b', null, '! '));
      chip.appendChild(el('span', null, info.title + ' · ' + (left <= 0 ? 'hôm nay hết hạn' : 'còn ' + left + ' ngày')));
      chip.addEventListener('click', () => { DTC.Sound.play('click'); reopen(p); });
      box.appendChild(chip);
    }
  }
  // Mở lại việc để sau (chip, hoặc nút "Trả lời ngay" ở bảng Kiếm thêm)
  function reopen(p) {
    if (!DTC.Situations.pending().some(q => q.key === p.key)) return false;
    DTC.Situations.reopen(p); show(p, false, null, true); lastChips = '';
    return true;
  }
  // Bấm "Để sau" lần đầu (mỗi lần mở trang): nhắc việc nằm ở đâu, quá hạn thì sao
  let laterTold = false;
  function laterHint(x, who, other) {
    if (laterTold) return;
    laterTold = true;
    const lazy = x.choices.find(c => c.lazy);
    DTC.UI.toast('Đã để sau. Bấm thẻ ! ở góc trái dưới để trả lời' + (lazy ? '; quá hạn thì tự chọn “' + DTC.Situations.label(x, lazy, who, other).replace(/ \(.*\)$/, '') + '”.' : '.'), 5500);
  }

  DTC.module('SituationUI', {
    reopen,
    init() {
      DTC.on('situation:show', ({ inst, auto, result }) => show(inst, auto, result));
      DTC.on('situation:result', ({ who, text, good }) => {
        const quote = text && text.match(/“([^”]+)”/);           // nhân vật chỉ nói phần trong ngoặc kép
        if (who && quote) DTC.People.say(who.id, quote[1], good ? 'vui' : 'than');
        if (good && text) DTC.UI.toast(text, 4200);
      });
      DTC.on('situation:expired', ({ sit, text }) => DTC.UI.toast('Quá hạn “' + sit.title.replace(/\{.*?\}/g, '').trim() + '”: ' + text, 5000));
    },
    frame() { renderChips(); },
  });
})();
