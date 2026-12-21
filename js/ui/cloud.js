// Đăng nhập Google + lưu ván lên mạng (Firebase Authentication + Firestore). Không bắt buộc: khách vẫn chơi, lưu trong máy như cũ.
//   - Thư viện Firebase (bản "compat", thẻ <script>) nạp trong nền khi mở bằng http(s); mở file:// thì tắt hẳn tính năng này.
//   - Đã đăng nhập: ván trong máy (localStorage) được gửi lên Firestore saves/{uid} tối đa mỗi CONFIG.cloud.uploadEverySec giây
//     (khi có lưu mới), mỗi cuối tháng và khi rời trang. Lưu cả bản đầu chương.
//   - Vừa đăng nhập / mở lại trang: so giờ lưu (state.savedAt = lần cuối ván thay đổi, save.js) hai bên. CHƯA SO XONG THÌ KHÔNG GỬI GÌ LÊN.
//       · Máy chưa có ván (máy mới) → tải ván trên mạng về (ghi vào máy, tải lại trang).
//       · Trên mạng chưa có → gửi ván trong máy lên.
//       · Trên mạng mới hơn → hỏi chơi ván nào.
//       · Trong máy mới hơn: nếu ván trong máy nối tiếp lần đồng bộ trước với đúng tài khoản này (SYNC) → gửi lên; không thì hỏi
//         (ví dụ chơi khách một ván khác rồi mới đăng nhập: không tự đè ván trên mạng).
//     Câu hỏi hiện ngay trong Sổ chủ trọ khi đang ở màn hình đầu (Cloud.pending, title.js), đang chơi thì hiện hộp.
//     Không bao giờ kẹt ở "Đang xem ván trên mạng…" (người chơi báo 21/12/2026): đọc ván quá WAIT giây không trả lời, hoặc ghi ván
//     trên mạng vào máy không được (máy hết chỗ) thì coi như so không được (failed): vẫn cho chơi ván trong máy, có nút Thử lại.
//   - Lưu trên mạng: bản lưu (chuỗi JSON), tóm tắt (tháng, ngày, tiền, chương) và giờ lưu. Không lưu email.
//   - Góp ý / báo lỗi (js/ui/feedback.js): Cloud.feedback(doc) ghi vào Firestore feedback/{id} (ai cũng gửi được, không cần đăng nhập;
//     chỉ ghi, không ai đọc được từ game — đọc ở Firebase Console). Luật: firestore.rules.
// Sự kiện: cloud:change { user } (đăng nhập / đăng xuất / vừa lưu) — màn hình đầu, Cài đặt vẽ lại.
(function () {
  const C = () => DTC.CONFIG.cloud;
  const KEY = () => DTC.CONFIG.save.key;
  const FLAG = 'day-tro-co-ba-cloud';                 // đã từng đăng nhập trên máy này (để nạp sẵn thư viện)
  const SYNC = 'day-tro-co-ba-cloud-sync';            // lần đồng bộ cuối trên máy này: { uid, at (giờ lưu của ván lúc đó) }
  const can = () => /^https?:$/.test(location.protocol) && !!DTC.CONFIG.firebase;
  let wanted = false, resolved = false, loading = null, ready = false, auth = null, db = null, user = null, dirty = false, lastUp = 0, busy = false, checked = false;
  let synced = false, pending = null, failed = false;                 // synced: đã so xong hai bên (từ đó mới gửi lên) · pending: { cloud, raw } đang chờ người chơi chọn · failed: so không được (lỗi mạng)
  const syncMark = () => { try { return JSON.parse(localStorage.getItem(SYNC)) || null; } catch (e) { return null; } };
  const setMark = at => { try { localStorage.setItem(SYNC, JSON.stringify({ uid: user.uid, at })); } catch (e) { /* bỏ qua */ } };
  const status = { text: '', at: 0 };
  const WAIT = 10;                                    // giây chờ đọc ván trên mạng, quá thì thôi (mạng chặn / chậm)
  let syncId = 0;                                     // lần so đang chạy (trả lời trễ của lần cũ thì bỏ)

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
          user = u ? { uid: u.uid, name: u.displayName || 'Chủ trọ', gname: u.displayName || '', photo: u.photoURL } : null;
          try { if (user) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch (e) { /* bỏ qua */ }
          DTC.emit('cloud:change', { user });
          if (user && !checked) { checked = true; sync(); }
          if (!user) { checked = false; synced = false; pending = null; failed = false; }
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
    if (!user || !ready || busy || !synced || !DTC.Save.enabled) return Promise.resolve(false);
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
      setMark(s.savedAt || 0);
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

  // Vừa đăng nhập: so ván trong máy với ván trên mạng (chưa xong thì upload() không gửi gì)
  // Tên chủ trọ còn mặc định thì lấy tên Google (chữ cuối, vd "Võ Thành Đạt" → "Đạt")
  function googleName(full) {
    const P = DTC.state && DTC.state.profile;
    if (!P || !full || P.name !== DTC.CONFIG.profile.name) return;
    P.name = full.split(' ').pop().slice(0, DTC.CONFIG.profile.nameMax);
    DTC.emit('profile:change', {});
  }
  function sync() {
    if (!user || DTC.Dev.testing) return;               // chơi thử bằng tham số: không đụng ván trên mạng
    synced = false; pending = null; failed = false;
    const id = ++syncId;
    DTC.emit('cloud:change', { user });
    setTimeout(() => {
      if (id !== syncId || synced || pending || failed) return;
      syncId++;                                         // trả lời tới trễ thì bỏ (người chơi có thể đã vào chơi ván trong máy)
      failed = true;
      status.text = 'Mạng chậm, chưa xem được ván trên mạng. Ván vẫn lưu trong máy, đầu tháng sau tự thử lại.';
      DTC.emit('cloud:change', { user });
    }, WAIT * 1000);
    docRef().get().then(snap => {
      if (id !== syncId) return;
      const cloud = snap.exists ? snap.data() : null, raw = localRaw();
      const mine = raw ? savedAtOf(raw) : 0, mark = syncMark();
      // Ván trong máy nối tiếp lần đồng bộ trước với tài khoản này (máy cũ chưa có dấu: từng đăng nhập trên máy này thì coi là đúng)
      const same = mark ? mark.uid === user.uid && cloud && cloud.savedAt <= mark.at + 5000 : wanted;
      if (!cloud) { done(); if (raw) upload(true); return; }
      if (!raw) { restore(cloud); return; }
      if (Math.abs(cloud.savedAt - mine) <= 5000) { setMark(mine); done(); return; }
      if (mine > cloud.savedAt && same) { done(); upload(true); return; }
      ask(cloud, raw, mine > cloud.savedAt);
    }).catch(err => {
      if (id !== syncId) return;
      // Chưa so được: vẫn cho chơi (lưu trong máy) nhưng không gửi lên; đầu tháng sau so lại
      failed = true;
      status.text = 'Chưa đọc được ván trên mạng (' + (err.code || err.message) + '). Ván vẫn lưu trong máy.';
      DTC.emit('cloud:change', { user });
    });
  }
  const done = () => { synced = true; pending = null; DTC.emit('cloud:change', { user }); };
  // Hai ván khác nhau: hỏi chơi ván nào. Đang ở màn hình đầu thì title.js hiện câu hỏi trong Sổ chủ trọ (pending), đang chơi thì hiện hộp
  function ask(cloud, raw, mineNewer) {
    pending = { cloud, raw, mineNewer };
    DTC.emit('cloud:change', { user });
    if (DTC.Title && DTC.Title.isOpen) return;
    const q = Cloud.question;
    DTC.UI.modal({
      title: q.title, text: q.lines,
      buttons: [{ label: 'Chơi ván trên mạng', onClick: () => Cloud.choose('cloud') }, { label: 'Giữ ván trên máy này', kind: 'alt', onClick: () => Cloud.choose('local') }],
    });
  }
  // Ghi ván trên mạng vào máy rồi tải lại trang
  function restore(cloud) {
    try {
      DTC.Save.enabled = false;                                 // khỏi bị lưu đè lúc đang tải lại
      localStorage.setItem(KEY(), cloud.data);
      if (cloud.chapter) localStorage.setItem(KEY() + '-chuong', cloud.chapter); else localStorage.removeItem(KEY() + '-chuong');
    } catch (e) {
      // máy hết chỗ / trình duyệt chặn lưu: thôi tải về, cho chơi ván trong máy (trước đây kẹt "Đang xem ván trên mạng…")
      DTC.Save.enabled = true;
      failed = true;
      status.text = 'Máy không còn chỗ lưu nên chưa tải được ván trên mạng về (' + (e.name || e.message) + ').';
      DTC.emit('cloud:change', { user });
      DTC.UI.toast('Không ghi được vào máy: ' + (e.name || e.message), 5000);
      return;
    }
    setMark(cloud.savedAt || 0);
    DTC.UI.toast('Đang tải ván trên mạng…', 2000);
    setTimeout(() => location.reload(), 300);
  }

  const Cloud = DTC.module('Cloud', {
    get available() { return can(); },
    // Đã đăng nhập, đang so ván hai bên (màn hình đầu hiện "Đang xem ván trên mạng…", chưa cho Chơi tiếp / Bắt đầu)
    get syncing() { return !!user && !synced && !pending && !failed && !DTC.Dev.testing; },
    get pending() { return pending; },
    get failed() { return !!user && failed; },
    // Thử so lại ván trên mạng (nút ở màn hình đầu khi so không được)
    retry() { if (user && ready) sync(); },
    // Câu hỏi chọn ván: { title, lines }
    get question() {
      if (!pending) return null;
      const { cloud, raw, mineNewer } = pending;
      return {
        title: mineNewer ? 'Ván trên máy khác ván trên mạng' : 'Có ván trên mạng mới hơn',
        lines: ['Ván trên mạng (lưu ' + timeText(cloud.savedAt) + '): ' + cloud.summary + '.',
          'Ván trên máy này (lưu ' + timeText(savedAtOf(raw)) + '): ' + summary(raw) + '.',
          'Chơi ván nào? Ván không chọn sẽ bị thay.'],
      };
    },
    // Người chơi chọn: 'cloud' (tải ván trên mạng về) / 'local' (giữ ván trong máy, gửi lên thay)
    choose(which) {
      if (!pending) return;
      const cloud = pending.cloud;
      if (which === 'cloud') { pending = null; restore(cloud); return; }
      done();
      upload(true);
    },
    get ready() { return ready; },
    // Góp ý / báo lỗi: nạp thư viện nếu chưa có rồi ghi feedback/{id}. Trả Promise
    get canSend() { return can(); },
    feedback(doc) {
      return load().then(() => db.collection('feedback').add(Object.assign({}, doc, {
        uid: user ? user.uid : null, at: window.firebase.firestore.FieldValue.serverTimestamp(),
      })));
    },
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
      DTC.on('game:new', () => { if (user) googleName(user.gname); });   // ván mới khi đang đăng nhập: vẫn lấy tên Google
      DTC.on('month:start', () => setTimeout(() => { if (user && failed) sync(); else upload(true); }, 500));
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
        googleName(r.user.displayName);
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
