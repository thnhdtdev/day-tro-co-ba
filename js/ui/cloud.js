// Đăng nhập Google + lưu ván lên mạng (Firebase Authentication + Firestore). Không bắt buộc: khách vẫn chơi, lưu trong máy như cũ.
//   - Thư viện Firebase (bản "compat", thẻ <script>) nạp trong nền khi mở bằng http(s); mở file:// thì tắt hẳn tính năng này.
//   - Đã đăng nhập: ván trong máy (localStorage) được gửi lên Firestore saves/{uid} tối đa mỗi CONFIG.cloud.uploadEverySec giây
//     (khi có lưu mới), mỗi cuối tháng và khi rời trang. Lưu cả bản đầu chương.
//   - Vừa đăng nhập / mở lại trang: so giờ lưu (state.savedAt) hai bên. Trên mạng mới hơn → hỏi chơi ván nào; chọn ván trên mạng thì
//     ghi đè vào máy rồi tải lại trang. Trong máy mới hơn (hoặc trên mạng chưa có) → gửi lên.
//   - Lưu trên mạng: bản lưu (chuỗi JSON), tóm tắt (tháng, ngày, tiền, chương) và giờ lưu. Không lưu email.
// Sự kiện: cloud:change { user } (đăng nhập / đăng xuất / vừa lưu) — màn hình đầu, Cài đặt vẽ lại.
(function () {
  const C = () => DTC.CONFIG.cloud;
  const KEY = () => DTC.CONFIG.save.key;
  const FLAG = 'day-tro-co-ba-cloud';                 // đã từng đăng nhập trên máy này (để nạp sẵn thư viện)
  const can = () => /^https?:$/.test(location.protocol) && !!DTC.CONFIG.firebase;
  let wanted = false, resolved = false, loading = null, ready = false, auth = null, db = null, user = null, dirty = false, lastUp = 0, busy = false, checked = false;
  const status = { text: '', at: 0 };

  function script(src) {
    return new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Không tải được ' + src)); document.head.appendChild(s); });
  }
  // Nạp thư viện Firebase (một lần)
  function load() {
    if (!can()) return Promise.reject(new Error('Chỉ đăng nhập được khi mở game trên web.'));
    if (loading) return loading;
    const base = 'https://www.gstatic.com/firebasejs/' + C().sdk + '/';
    loading = script(base + 'firebase-app-compat.js')
      .then(() => Promise.all([script(base + 'firebase-auth-compat.js'), script(base + 'firebase-firestore-compat.js')]))
      .then(() => {
        const app = window.firebase.initializeApp(DTC.CONFIG.firebase);
        auth = app.auth(); db = app.firestore();
        ready = true;
        DTC.emit('cloud:change', { user });
        auth.onAuthStateChanged(u => {
          resolved = true;
          user = u ? { uid: u.uid, name: u.displayName || 'Chủ trọ', photo: u.photoURL } : null;
          try { if (user) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch (e) { /* bỏ qua */ }
          DTC.emit('cloud:change', { user });
          if (user && !checked) { checked = true; sync(); }
          if (!user) checked = false;
        });
      });
    loading.catch(() => { loading = null; });
    return loading;
  }

  const docRef = () => db.collection('saves').doc(user.uid);
  const localRaw = () => { try { return localStorage.getItem(KEY()); } catch (e) { return null; } };
  const savedAtOf = raw => { try { return (JSON.parse(raw) || {}).savedAt || 0; } catch (e) { return 0; } };
  // Tóm tắt một bản lưu để hiện trong hộp hỏi: "Tháng 10 · ngày 12 · 5.200.000đ · Chương 1"
  function summary(raw) {
    try {
      const s = JSON.parse(raw), U = DTC.util;
      return 'Tháng ' + DTC.Clock.monthOf(s.time.m) + ' · ngày ' + s.time.day + ' · ' + U.money(s.money) + ' · Chương ' + ((s.chapter && s.chapter.n) || 1);
    } catch (e) { return 'không đọc được'; }
  }
  const timeText = ms => ms ? new Date(ms).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : 'không rõ giờ';

  // Gửi ván trong máy lên mạng
  function upload(force) {
    if (!user || !ready || busy || !DTC.Save.enabled) return Promise.resolve(false);
    const raw = localRaw();
    if (!raw || (!dirty && !force)) return Promise.resolve(false);
    busy = true; dirty = false;
    let chapter = null;
    try { chapter = localStorage.getItem(KEY() + '-chuong'); } catch (e) { /* bỏ qua */ }
    const s = JSON.parse(raw);
    return docRef().set({
      data: raw, chapter: chapter || null, savedAt: s.savedAt || Date.now(), v: s.v,
      summary: summary(raw), name: user.name, updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
    }).then(() => {
      lastUp = performance.now(); busy = false;
      status.text = 'Đã lưu lên mạng lúc ' + timeText(Date.now()); status.at = Date.now();
      DTC.emit('cloud:change', { user });
      return true;
    }).catch(err => {
      busy = false; dirty = true;
      status.text = 'Chưa lưu lên mạng được: ' + (err.code || err.message); status.at = Date.now();
      DTC.emit('cloud:change', { user });
      return false;
    });
  }

  // Vừa đăng nhập: so ván trong máy với ván trên mạng
  function sync() {
    if (!user || !DTC.Save.enabled) return;
    docRef().get().then(snap => {
      const cloud = snap.exists ? snap.data() : null, raw = localRaw();
      const mine = raw ? savedAtOf(raw) : 0;
      if (!cloud) { if (raw) upload(true); return; }
      if (!raw) { restore(cloud); return; }
      if (cloud.savedAt > mine + 5000) ask(cloud, raw);
      else if (mine > cloud.savedAt + 5000) upload(true);
    }).catch(err => { status.text = 'Không đọc được ván trên mạng: ' + (err.code || err.message); DTC.emit('cloud:change', { user }); });
  }
  function ask(cloud, raw) {
    DTC.UI.modal({
      title: 'Có ván trên mạng mới hơn',
      text: ['Ván trên mạng (lưu ' + timeText(cloud.savedAt) + '): ' + cloud.summary + '.',
        'Ván trên máy này (lưu ' + timeText(savedAtOf(raw)) + '): ' + summary(raw) + '.',
        'Chơi ván nào? Ván không chọn sẽ bị thay.'],
      buttons: [{ label: 'Chơi ván trên mạng', onClick: () => restore(cloud) }, { label: 'Giữ ván trên máy này', kind: 'alt', onClick: () => upload(true) }],
    });
  }
  // Ghi ván trên mạng vào máy rồi tải lại trang
  function restore(cloud) {
    try {
      DTC.Save.enabled = false;                                 // khỏi bị lưu đè lúc đang tải lại
      localStorage.setItem(KEY(), cloud.data);
      if (cloud.chapter) localStorage.setItem(KEY() + '-chuong', cloud.chapter); else localStorage.removeItem(KEY() + '-chuong');
    } catch (e) { DTC.UI.toast('Không ghi được vào máy: ' + e.message); return; }
    DTC.UI.toast('Đang tải ván trên mạng…', 2000);
    setTimeout(() => location.reload(), 300);
  }

  DTC.module('Cloud', {
    get available() { return can(); },
    get ready() { return ready; },
    get user() { return user; },
    get status() { return status.text; },
    // Máy này từng đăng nhập, đang chờ Firebase cho biết còn đăng nhập không (màn hình đầu hiện "Đang mở sổ…")
    get checking() { return can() && wanted && !resolved; },

    init() {
      if (!can()) return;
      try { wanted = localStorage.getItem(FLAG) === '1'; } catch (e) { /* bỏ qua */ }
      setTimeout(() => { if (!resolved) { resolved = true; DTC.emit('cloud:change', { user }); } }, 6000);   // mạng chậm: thôi chờ
      setTimeout(() => load().catch(() => {}), wanted ? 0 : 1500);   // nạp sẵn để bấm đăng nhập là mở được cửa sổ Google ngay
      DTC.on('save:done', () => { dirty = true; });
      DTC.on('month:start', () => setTimeout(() => upload(true), 500));
      document.addEventListener('visibilitychange', () => { if (document.hidden) upload(); });
    },
    frame() {
      if (user && dirty && performance.now() - lastUp > C().uploadEverySec * 1000) upload();
    },

    // Bấm "Đăng nhập Google" (gọi trong sự kiện bấm để trình duyệt cho mở cửa sổ)
    signIn() {
      if (!can()) { DTC.UI.toast('Mở game trên web (daytro.io.vn) mới đăng nhập được.', 4000); return; }
      if (!ready) { DTC.UI.toast('Đang tải phần đăng nhập, bấm lại sau vài giây nha.', 3000); load().catch(e => DTC.UI.toast(e.message, 4000)); return; }
      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      auth.signInWithPopup(provider).then(r => {
        DTC.UI.toast('Xin chào ' + (r.user.displayName || 'chủ trọ') + '! Ván sẽ tự lưu lên mạng.', 4000);
        const P = DTC.state && DTC.state.profile;                     // tên chủ trọ còn mặc định thì lấy tên Google
        if (P && P.name === DTC.CONFIG.profile.name && r.user.displayName) { P.name = r.user.displayName.split(' ').pop().slice(0, DTC.CONFIG.profile.nameMax); DTC.emit('profile:change', {}); }
      }).catch(err => {
        if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') return;
        if (err.code === 'auth/popup-blocked') { DTC.UI.toast('Trình duyệt chặn cửa sổ đăng nhập. Cho phép cửa sổ bật lên rồi bấm lại nha.', 5000); return; }
        if (err.code === 'auth/unauthorized-domain') { DTC.UI.toast('Tên miền này chưa được phép đăng nhập (Firebase → Authorized domains).', 6000); return; }
        DTC.UI.toast('Đăng nhập chưa được: ' + (err.code || err.message), 5000);
      });
    },
    signOut() {
      if (!auth) return;
      upload(true).finally(() => auth.signOut().then(() => DTC.UI.toast('Đã đăng xuất. Ván vẫn lưu trong máy này.', 3500)));
    },
    saveNow() {
      DTC.Save.save();
      upload(true).then(ok => DTC.UI.toast(ok ? 'Đã lưu lên mạng.' : status.text || 'Chưa lưu được.', 3000));
    },
    // Xoá ván trên mạng (ván trong máy giữ nguyên)
    deleteCloud() {
      if (!user) return;
      docRef().delete().then(() => { status.text = 'Đã xoá ván trên mạng.'; DTC.emit('cloud:change', { user }); DTC.UI.toast('Đã xoá ván trên mạng. Ván trong máy vẫn còn.', 4000); })
        .catch(err => DTC.UI.toast('Chưa xoá được: ' + (err.code || err.message), 4000));
    },
  });
})();
