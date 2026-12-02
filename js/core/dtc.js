// Gốc của game: namespace DTC, sổ đăng ký mô-đun và bus sự kiện.
// Mọi file khác chỉ gắn thêm vào DTC, không tạo biến toàn cục mới.
// File này phải nạp đầu tiên (xem thứ tự <script> trong index.html).
window.DTC = (function () {
  const listeners = {};

  const DTC = {
    data: {},        // nội dung game (thư mục data/): chỉ đọc, không lưu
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
