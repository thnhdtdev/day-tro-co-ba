// Gốc của game: namespace DTC, sổ đăng ký mô-đun và bus sự kiện.
// Mọi file khác chỉ gắn thêm vào DTC, không tạo biến toàn cục mới.
// File này phải nạp đầu tiên (xem thứ tự <script> trong index.html).
// Game lỗi lúc chạy: hiện hộp báo lỗi (thay vì màn hình đứng im) để biết lỗi gì và cách tải lại.
// Lỗi gần nhất (tối đa 5) giữ ở DTC.errors để nút Góp ý / báo lỗi gửi kèm (js/ui/feedback.js).
(function () {
  function dtcNoteError(msg, where) {
    const L = window.DTC && window.DTC.errors;
    if (!L) return;
    L.push({ msg: String(msg || '').slice(0, 300), where: String(where || '').slice(0, 200), at: Date.now() });
    if (L.length > 5) L.shift();
  }
  const BTN = 'display:block;margin-top:8px;padding:6px 12px;border:2px solid #c8553d;border-radius:6px;background:#fff;color:#3a2a22;font:700 14px sans-serif;cursor:pointer';
  function crashBox(text, missing) {
    if (document.getElementById('crash')) return;
    const box = document.createElement('div');
    box.id = 'crash';
    box.style.cssText = 'position:fixed;left:50%;top:20px;transform:translateX(-50%);z-index:99;max-width:90%;padding:12px 16px;'
      + 'background:#fff3dd;color:#3a2a22;border:2px solid #c8553d;border-radius:8px;font:14px/1.4 sans-serif;white-space:pre-wrap';
    box.textContent = text;
    const button = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = BTN; b.addEventListener('click', fn); box.appendChild(b); };
    if (missing) button('Tải lại trang', () => location.reload());
    if (window.DTC && window.DTC.Feedback) button('Báo lỗi cho chủ game', () => { box.remove(); window.DTC.Feedback.open('loi'); });
    document.body.appendChild(box);
  }
  // File script tải hỏng (mạng chập chờn, vừa đưa bản mới lên mà máy chủ chưa kịp có file → 404; GitHub Pages gửi nosniff nên
  //   trình duyệt bỏ qua lặng lẽ, file sau dùng tới mới báo lỗi). Tải lại ngay một lần bằng đường dẫn mới (khỏi dùng bản hỏng
  //   trình duyệt đã giữ), chèn đúng chỗ cũ để thứ tự file không đổi. Vẫn hỏng thì báo "tải thiếu file" + nút Tải lại trang.
  let missing = null;
  window.addEventListener('error', e => {
    const t = e.target;
    if (!t || t.tagName !== 'SCRIPT' || !t.src) return;
    const name = t.src.split('?')[0].split('/').slice(-2).join('/');
    if (document.readyState === 'loading' && !t.getAttribute('data-retry')) {
      document.write('<script data-retry="1" src="' + t.src + (t.src.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now() + '"><\/script>');
      return;
    }
    dtcNoteError('Không tải được file ' + name, 'script');
    if (!missing) missing = name;
  }, true);
  window.addEventListener('unhandledrejection', e => { const r = e.reason || {}; dtcNoteError(r.message || r, (r.stack || '').split('\n')[1]); });
  window.addEventListener('error', e => {
    if (e.target && e.target !== window) return;      // lỗi tải file: xử lý ở trên
    dtcNoteError(e.message || e, e.filename ? e.filename.split('/').slice(-2).join('/') + ':' + e.lineno + ':' + e.colno : (e.error && e.error.stack || '').split('\n')[1]);
    if (missing) {
      crashBox('Game tải thiếu file rồi 😢 (' + missing + ')\nThường do mạng chập chờn hoặc game vừa có bản mới.\n\nBấm Tải lại trang. Còn lỗi thì đợi vài phút rồi thử lại.', true);
      return;
    }
    crashBox('Game bị lỗi rồi 😢\n' + (e.message || e) + (e.filename ? '\n' + e.filename.split('/').slice(-2).join('/') + ':' + e.lineno : '')
      + '\n\nThử tải lại hẳn: Cmd + Shift + R (Windows: Ctrl + F5). Còn lỗi thì ' + (window.DTC && window.DTC.Feedback ? 'bấm Báo lỗi bên dưới.' : 'chụp hộp này gửi lại.'));
  });
})();

window.DTC = (function () {
  const listeners = {};

  const DTC = {
    data: {},        // nội dung game (thư mục data/): chỉ đọc, không lưu
    errors: [],      // lỗi gần nhất (tối đa 5), để gửi kèm khi báo lỗi
    state: null,     // ván đang chơi: MỌI THỨ CẦN LƯU nằm ở đây (xem core/state.js)
    modules: [],     // các mô-đun, theo thứ tự đăng ký (= thứ tự thẻ <script>)

    // Đăng ký một mô-đun (đồng hồ, tiền, phòng, người thuê, thanh trên...). Mô-đun là object,
    // có thể có các hàm móc sau, main.js tự gọi đúng lúc:
    //   init()            1 lần lúc mở game, sau khi mọi file đã nạp
    //   newGame(state)    ván mới: tự ghi phần trạng thái của mình vào state
    //   afterLoad(state)  vừa tải bản lưu: dựng lại đồ tạm (nhân vật đang đi...)
    //   update(dt)        mỗi bước 1/60 giây, CHỈ khi thời gian đang chạy (logic game)
    //   frame()           mỗi khung hình, kể cả lúc dừng (cập nhật giao diện HTML)
    //   tap(x, y)         người chơi bấm vào cảnh (toạ độ trong cảnh); trả về true nếu đã nhận
    // Sau khi đăng ký, gọi được bằng DTC.<tên>, ví dụ DTC.Clock.
    module(name, def) {
      if (DTC[name]) throw new Error('Trùng tên mô-đun: ' + name);
      def.name = name;
      DTC[name] = def;
      DTC.modules.push(def);
      return def;
    },

    // Gọi một hàm móc trên mọi mô-đun có hàm đó
    call(hook, ...args) {
      for (const m of DTC.modules) if (typeof m[hook] === 'function') m[hook](...args);
    },

    // ----- Bus sự kiện -----
    // Mô-đun báo tin cho nhau qua sự kiện thay vì gọi thẳng, để thêm/bớt tính năng
    // không phải sửa chỗ khác. Danh sách sự kiện: docs/CAU-TRUC.md.
    on(evt, fn) {
      (listeners[evt] = listeners[evt] || []).push(fn);
      return () => DTC.off(evt, fn);
    },
    off(evt, fn) {
      const a = listeners[evt];
      if (a) listeners[evt] = a.filter(f => f !== fn);
    },
    emit(evt, payload) {
      for (const fn of (listeners[evt] || []).slice()) {
        try { fn(payload); } catch (e) { console.error('Lỗi khi xử lý sự kiện', evt, e); }
      }
    },
  };
  return DTC;
})();
