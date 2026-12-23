// Âm thanh tạo bằng Web Audio (không cần file): hiệu ứng ngắn kiểu 8-bit và nhạc nền chiptune nhẹ.
// Trình duyệt chỉ cho phát tiếng sau lần chạm/bấm đầu tiên, nên unlock() gọi ở nút màn hình đầu.
// Bật/tắt nhạc nền và hiệu ứng lưu riêng trong trình duyệt.
// Điện thoại: chạm (pointerdown) chưa tính là thao tác cho phép phát tiếng (phải tới lúc nhấc tay / bấm), và iPhone tạm ngưng
//   bộ phát khi khoá máy, qua app khác ('suspended' / 'interrupted') → lần chạm, bấm, gõ phím nào cũng thử bật lại (wake).
(function () {
  const PREF = 'day-tro-co-ba-sound';
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);   // số nốt MIDI → tần số

  DTC.Sound = {
    ctx: null,
    sfxOn: true,
    musicOn: true,
    last: {},          // lần phát gần nhất của từng âm (để khỏi dồn dập)
    musicTimer: null,
    nextBeat: 0,
    beat: 0,

    init() {
      try {
        const p = JSON.parse(localStorage.getItem(PREF));
        if (p) { this.sfxOn = p.sfx !== false; this.musicOn = p.music !== false; }
      } catch (e) { /* không đọc được thì để mặc định */ }
    },

    savePrefs() {
      try { localStorage.setItem(PREF, JSON.stringify({ sfx: this.sfxOn, music: this.musicOn })); } catch (e) { /* bỏ qua */ }
    },

    // Tạo bộ phát âm khi người chơi chạm lần đầu
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.6;
        this.master.connect(this.ctx.destination);
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = this.musicOn ? 1 : 0;
        this.musicBus.connect(this.master);
      }
      this.wake();
      if (this.musicOn) this.startMusic();
    },
    // Bộ phát đang ngưng (chưa được phép, khoá máy, qua app khác, cuộc gọi) thì bật lại
    wake() {
      const c = this.ctx;
      if (!c || c.state === 'running' || c.state === 'closed') return;
      try { const r = c.resume(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* chưa được phép: lần chạm sau thử lại */ }
    },
    // iPhone / iPad: gạt nút im lặng bên hông thì tiếng web bị tắt (Cài đặt hiện dòng nhắc)
    get ios() { const n = navigator; return /iPad|iPhone|iPod/.test(n.userAgent) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1); },

    // Một nốt: dạng sóng, tần số (có thể trượt), độ dài, âm lượng, phát lúc nào
    tone(freq, dur, type = 'square', vol = 0.1, at = 0, slideTo = null, bus = null) {
      const c = this.ctx, t = c.currentTime + at;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(bus || this.master);
      o.start(t);
      o.stop(t + dur + 0.02);
    },

    play(name) {
      if (!this.ctx || !this.sfxOn || this.ctx.state !== 'running') return;
      const now = performance.now(), gap = { coin: 70, tip: 150, angry: 400, click: 40, place: 60, shutter: 120 }[name] || 0;
      if (gap && now - (this.last[name] || 0) < gap) return;
      this.last[name] = now;
      const T = (...a) => this.tone(...a);
      switch (name) {
        case 'coin': T(988, 0.06, 'square', 0.05); T(1319, 0.12, 'square', 0.05, 0.05); break;
        case 'tip': T(1319, 0.06, 'square', 0.05); T(1568, 0.06, 'square', 0.05, 0.06); T(2093, 0.14, 'square', 0.05, 0.12); break;
        case 'click': T(660, 0.03, 'square', 0.03); break;
        case 'buy': T(523, 0.07, 'square', 0.06); T(784, 0.07, 'square', 0.06, 0.07); T(1047, 0.16, 'triangle', 0.08, 0.14); break;
        case 'place': T(180, 0.08, 'triangle', 0.12, 0, 90); break;
        case 'door': T(180, 0.08, 'triangle', 0.12, 0, 90); T(240, 0.06, 'triangle', 0.08, 0.09, 120); break;   // gõ cửa cốc cốc
        case 'reload': T(1047, 0.4, 'triangle', 0.09); T(1568, 0.5, 'triangle', 0.05, 0.08); break;
        case 'angry': T(220, 0.18, 'sawtooth', 0.04, 0, 140); break;
        case 'levelup': [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.14, 'square', 0.06, i * 0.09)); break;
        case 'quest': [784, 988, 1175, 1568].forEach((f, i) => T(f, 0.12, 'triangle', 0.08, i * 0.07)); break;
        case 'event': T(880, 0.15, 'triangle', 0.08); T(660, 0.25, 'triangle', 0.08, 0.16); break;
        case 'summary': T(1568, 0.05, 'square', 0.05); T(2093, 0.3, 'triangle', 0.07, 0.05); T(196, 0.12, 'triangle', 0.08, 0); break;
        case 'coba': T(1175, 0.08, 'triangle', 0.05); T(1175, 0.08, 'triangle', 0.05, 0.14); break;      // chuông gọi video
        case 'party': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => T(f, 0.16, 'square', 0.05, i * 0.11)); break;
        case 'lose': [392, 349, 311, 262].forEach((f, i) => T(f, 0.3, 'triangle', 0.08, i * 0.25)); break;
        case 'khoan': for (let i = 0; i < 9; i++) T(70 + (i % 2) * 18, 0.05, 'sawtooth', 0.025, i * 0.06); break;   // khoan công trường metro (xa, nhỏ)
        case 'tau': for (let i = 0; i < 12; i++) T(55 + (i % 3) * 6, 0.09, 'triangle', 0.02, i * 0.11); T(660, 0.25, 'sine', 0.012, 0.05, 620); break;   // tàu metro chạy qua (xa, rì rầm)
        case 'meo': T(900, 0.12, 'triangle', 0.04, 0, 1300); T(1300, 0.18, 'triangle', 0.03, 0.12, 800); break;
      }
    },

    // ----- Nhạc nền Dãy Trọ: chiều trong hẻm, chậm và ấm. Rê thứ ngũ cung, 4 hợp âm lặp (Rê thứ – Si giáng – Đô – La),
    //       bass đánh nốt gốc, đàn rải hợp âm nhẹ, giai điệu ngân dài; mỗi vòng thứ hai đổi câu cuối cho đỡ nhàm -----
    startMusic() {
      if (!this.ctx || this.musicTimer) return;
      this.nextBeat = this.ctx.currentTime + 0.1;
      this.beat = 0;
      this.musicTimer = setInterval(() => this.schedule(), 100);
    },

    stopMusic() {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    },

    schedule() {
      const c = this.ctx, step = 60 / 80 / 2;   // nhịp 80, nốt móc đơn
      const roots = [38, 46, 48, 45];           // D2, Bb2, C3, A2
      const chords = [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]];
      const A = [74, -1, -1, 77, 79, -1, 77, 74, 70, -1, -1, 74, 72, -1, 70, -1,
                 72, -1, -1, 76, 79, -1, 77, 76, 73, -1, 76, -1, 74, -1, -1, -1];
      const B = [81, -1, 79, -1, 77, -1, 74, -1, 74, -1, 77, -1, 79, -1, 77, -1,
                 76, -1, 74, -1, 72, -1, 69, -1, 73, -1, 74, -1, -1, -1, -1, -1];
      while (this.nextBeat < c.currentTime + 0.3) {
        const at = this.nextBeat - c.currentTime, b = this.beat % 32, bar = Math.floor(b / 8);
        const melody = Math.floor(this.beat / 32) % 2 ? B : A;
        if (b % 8 === 0) this.tone(NOTE(roots[bar]), step * 6, 'triangle', 0.075, at, null, this.musicBus);
        if (b % 8 === 4) this.tone(NOTE(roots[bar] + 7), step * 3, 'triangle', 0.04, at, null, this.musicBus);
        if (b % 2 === 1) this.tone(NOTE(chords[bar][(b >> 1) % 3]), step * 1.2, 'sine', 0.02, at, null, this.musicBus);
        if (melody[b] > 0) this.tone(NOTE(melody[b]), step * 2.4, 'triangle', 0.032, at, null, this.musicBus);
        this.nextBeat += step;
        this.beat++;
      }
    },

    setMusic(on) {
      this.musicOn = on;
      this.savePrefs();
      if (this.musicBus) this.musicBus.gain.value = on ? 1 : 0;
      if (on) this.startMusic(); else this.stopMusic();
    },

    setSfx(on) {
      this.sfxOn = on;
      this.savePrefs();
    },
  };

  DTC.Sound.init();
  // Lần chạm đầu tiên vào trang: bật bộ phát âm (trình duyệt bắt buộc phải có thao tác của người chơi)
  //   pointerdown (chuột) / pointerup, touchend, click, keydown (điện thoại chỉ cho phép từ lúc nhấc tay)
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(ev, () => { const S = DTC.Sound; if (!S.ctx || S.ctx.state !== 'running') S.unlock(); }, { capture: true, passive: true });
  }
  // Quay lại trang (mở khoá máy, từ app khác về): thử bật lại liền, không được thì chờ lần chạm kế
  document.addEventListener('visibilitychange', () => { if (!document.hidden) DTC.Sound.wake(); });
})();
