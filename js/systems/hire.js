// Tìm người làm (KICH-BAN-TUYEN-NGUOI.md). Số liệu: data/hire.js. Bảng: js/ui/hire-panel.js.
//   Vị trí: 'tiem' (người trông tiệm tạp hoá, js/systems/shop.js giữ ở state.shop.staff) và 4 vị trí dãy trọ Chương 3 (js/systems/staff.js).
//   Bấm Tìm người, chọn kênh (tốn tiền tuỳ kênh) → vài ngày sau người xin việc tới, đợi 2 ngày. Gặp: Nhận / Trả giá / Cho về.
//   Người quen ★ (bé Ngân, anh Phát, chú Bốn, chị Út, anh Khánh) tới trước lần đầu tìm người cho vị trí của họ; sau đó thỉnh thoảng quay lại.
//   Thợ sửa: ông Năm đang ở trọ và đã dạy sửa đồ thì tới xin làm trước.
// Người (person): { pid, role, name, call, self (xưng), gender, age, look, tier (0–3), mood, trait, wage, known, nam, intro, vibe, sour }
// state.hire = { seq, hunts: { vị trí: { ch, at: [lúc tới] } }, cands: [người + { arrive, leaveAt, ch }], met: { người quen: true } }
// Sự kiện: hire:change · hire:arrive { cand } · hire:leave { cand } · hire:take { cand, role, sour }
(function () {
  const U = DTC.util;
  const D = () => DTC.data.hire;
  const S = () => DTC.state.hire;
  const now = () => DTC.state.time.day + DTC.state.time.t;
  const r50k = n => Math.round(n / 50000) * 50000;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function pickW(list, ws) {
    const sum = ws.reduce((a, b) => a + b, 0);
    let r = U.random() * sum;
    for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  DTC.module('Hire', {
    newGame(s) { s.hire = { seq: 1, hunts: {}, cands: [], met: {} }; },
    afterLoad(s) {
      if (!s.hire) this.newGame(s);
      // Ván cũ: người đang làm là người quen thì coi như đã gặp
      const met = s.hire.met;
      if (s.shop && s.shop.staff) met.ngan = true;
      if (s.staff) for (const x of Object.values(s.staff.list)) if (x.known) met[x.known] = true;
    },
    init() {
      DTC.on('tenant:out', ({ tenant }) => {             // ông Năm dọn đi: thôi xin làm
        if (!this.ready || !tenant.special || tenant.special.id !== 'nam') return;
        const n = S().cands.length;
        S().cands = S().cands.filter(c => !c.nam);
        if (S().cands.length !== n) DTC.emit('hire:change', {});
      });
    },
    get ready() { return !!(DTC.state && DTC.state.hire); },

    // ----- Vị trí -----
    role(id) { return D().roles.find(r => r.id === id); },
    roleName(id) { return (this.role(id) || {}).name || id; },
    // Mở chưa: trông tiệm khi tiệm đủ cấp; dãy trọ từ Chương 3
    open(id) { return id === 'tiem' ? !!DTC.Shop.canHire : DTC.Staff.on && !!DTC.Staff.info(id); },
    get openRoles() { return D().roles.filter(r => this.open(r.id)).map(r => r.id); },
    // Người đang làm ở vị trí
    worker(id) { return id === 'tiem' ? DTC.Shop.staff : DTC.Staff.get(id); },
    baseWage(id) { return id === 'tiem' ? DTC.data.shop.staff.wage : DTC.Staff.info(id).wage; },
    tier(n) { return D().tiers[Math.max(0, Math.min(D().tiers.length - 1, n | 0))]; },
    eff(n) { return n == null ? 1 : this.tier(n).eff; },
    stars(n) { return '★'.repeat(this.tier(n).star); },
    trait(id) { return D().traits.find(t => t.id === id) || null; },
    mood(id) { return DTC.data.staff.moods.find(m => m.id === id) || DTC.data.staff.moods[1]; },
    say(p, text) { return text.replace(/\{toi\}/g, p.self).replace(/\{Toi\}/g, cap(p.self)).replace(/\{Ten\}/g, cap(p.call)).replace(/\{ten\}/g, p.call); },

    // ----- Sinh người -----
    // Người quen ★ của vị trí (bậc Lành nghề, tính cách bốc ngẫu nhiên)
    knownPerson(role) {
      const r = this.role(role), k = r.known, x = role === 'tiem' ? DTC.data.shop.staff : DTC.data.staff.known[k];
      return {
        pid: 'k-' + k, role, name: x.name, call: x.call, self: x.self, gender: x.gender, age: x.age, look: DTC.Looks.fixed(x.look),
        tier: 1, mood: this.rollMood(), trait: null, wage: this.baseWage(role), known: k, nam: false,
        intro: role === 'tiem' ? x.say : x.intro, note: x.note, vibe: null, sour: false,
      };
    },
    // Ông Năm (người đặc biệt đang ở trọ): xin làm thợ sửa, lương rẻ, chăm chỉ
    namPerson() {
      const t = DTC.Tenants.list().find(o => o.special && o.special.id === 'nam');
      return {
        pid: 'k-nam', role: 'tho', name: 'Năm', call: 'ông Năm', self: 'tui', gender: 'nam', age: t ? t.age : 68,
        look: t ? JSON.parse(JSON.stringify(t.look)) : DTC.Looks.fixed('chuBon'), tier: 1, mood: 'cham', trait: null,
        wage: DTC.data.staff.tho.namWage, known: 'nam', nam: true, intro: DTC.data.staff.nam.intro, note: DTC.data.staff.nam.note, vibe: null, sour: false,
      };
    },
    rollMood() { const M = DTC.data.staff.moods; return pickW(M, M.map(m => m.w)).id; },
    rollTier(ch) {
      const c = D().channels.find(x => x.id === ch) || D().channels[0], odds = c.odds.slice();
      if (c.nhomRep && DTC.state.rep >= c.nhomRep) { const m = Math.min(5, odds[0]); odds[0] -= m; odds[2] += m; }
      return pickW([0, 1, 2, 3], odds);
    },
    // Người lạ: tên, tuổi, cách gọi theo tuổi, ngoại hình theo vị trí, bậc, tính cách, nét riêng, lương đòi
    make(role, tier) {
      const r = this.role(role), N = DTC.data.names, gender = U.chance(0.5) ? 'nam' : 'nu';
      const used = new Set([...DTC.Tenants.list().map(t => t.name), ...S().cands.map(c => c.name)]);
      for (const id of D().roles.map(x => x.id)) { const w = this.worker(id); if (w && w.name) used.add(w.name); }
      const pool = N[gender].filter(n => !used.has(n) && n !== 'Ngân');
      const name = U.pick(pool.length ? pool : N[gender]);
      const age = U.int(r.ages[0], r.ages[1]);
      const pre = age < 22 ? 'bé' : age < 40 ? (gender === 'nam' ? 'anh' : 'chị') : age < 56 ? (gender === 'nam' ? 'chú' : 'cô') : (gender === 'nam' ? 'ông' : 'bà');
      const self = pre === 'bé' || pre === 'anh' || pre === 'chị' ? 'em' : pre === 'chú' || pre === 'cô' ? pre : 'tui';
      const look = DTC.Looks.random(r.type, U.random, gender);
      look.gear = r.gear.slice();
      if (age >= 56 || (age >= 48 && U.chance(0.5))) look.hairColor = U.pick(DTC.data.looks.grey);
      const T = this.tier(tier), mood = this.rollMood();
      const traits = D().traits.filter(t => t.roles === 'all' || t.roles.includes(role));
      const trait = traits.length && U.chance(T.trait) ? U.pick(traits).id : null;
      const V = D().vibes, vibe = U.chance(V.mo) ? U.pick(V.khoDoan) : U.pick(V[mood]);
      const p = { pid: 'p' + S().seq++, role, name, call: pre + ' ' + name, self, gender, age, look, tier, mood, trait,
        wage: r50k(this.baseWage(role) * T.wage * (0.95 + U.random() * 0.1)), known: null, nam: false, intro: '', note: '', vibe, sour: false };
      const said = new Set(S().cands.map(c => c.introKey)), lines = D().intro[role].filter(x => !said.has(x));
      p.introKey = U.pick(lines.length ? lines : D().intro[role]);
      p.intro = this.say(p, p.introKey);
      return p;
    },

    // ----- Kênh tìm -----
    channel(id) { return D().channels.find(c => c.id === id); },
    hunt(role) { return this.ready ? S().hunts[role] || null : null; },
    cands(role) { return this.ready ? S().cands.filter(c => !role || c.role === role) : []; },
    get waiting() { return this.cands().length; },
    // Số người kênh này đem tới (nhờ người quen: uy tín khu phố cao thì thêm 1)
    count(ch) { const c = this.channel(ch); return c.n + (c.quenHood && DTC.Hood.on && DTC.Hood.rep >= c.quenHood ? 1 : 0); },
    huntCheck(role, ch) {
      const c = this.channel(ch);
      if (!c || !this.open(role)) return { ok: false, why: 'Chưa mở' };
      if (this.hunt(role)) return { ok: false, why: 'Đang tìm' };
      if (c.ch && DTC.state.chapter.n < c.ch) return { ok: false, why: 'Mở từ Chương ' + c.ch, lock: true };
      if (DTC.state.money < c.cost) return { ok: false, why: 'Thiếu tiền' };
      return { ok: true };
    },
    startHunt(role, ch) {
      const ok = this.huntCheck(role, ch);
      if (!ok.ok) return ok;
      const c = this.channel(ch), n0 = now(), at = [];
      if (c.cost) DTC.Economy.add(-c.cost, 'Tìm người ' + this.roleName(role).toLowerCase() + ': ' + c.name.toLowerCase(), role === 'tiem' ? 'tiem' : 'nguoiLam');
      for (let i = 0; i < this.count(ch); i++) {
        // Tới ban ngày: ngày thứ mấy theo kênh, giờ trong khoảng sáng tới chiều
        let d = Math.floor(n0 + c.days[0] + U.random() * (c.days[1] - c.days[0])), t = d + 0.1 + U.random() * 0.5;
        if (ch === 'trungtam') t = Math.floor(n0) + 1 + 0.12 + i * 0.08;
        while (t <= n0) t += 1;
        at.push(t);
      }
      at.sort((a, b) => a - b);
      S().hunts[role] = { ch, at };
      DTC.emit('hire:change', { role });
      return { ok: true };
    },

    // ----- Người xin việc tới / về -----
    update() {
      if (!this.ready) return;
      const st = S(), n = now();
      for (const [role, h] of Object.entries(st.hunts)) {
        while (h.at.length && h.at[0] <= n) { h.at.shift(); this.arrive(role, h.ch); }
        if (!h.at.length) { delete st.hunts[role]; DTC.emit('hire:change', { role }); }
      }
      const gone = st.cands.filter(c => c.leaveAt <= n);
      if (gone.length) {
        st.cands = st.cands.filter(c => c.leaveAt > n);
        for (const c of gone) DTC.emit('hire:leave', { cand: c });
        DTC.emit('hire:change', {});
      }
    },
    arrive(role, ch) {
      if (!this.open(role)) return null;
      const st = S(), r = this.role(role), w = this.worker(role);
      const busy = k => (w && w.known === k) || st.cands.some(c => c.known === k);
      let p = null;
      if (role === 'tho' && DTC.Staff.namHere() && !st.met.nam && !busy('nam')) p = this.namPerson();
      else if (!st.met[r.known] && !busy(r.known)) p = this.knownPerson(role);
      else if (st.met[r.known] && !busy(r.known) && U.chance(0.2)) p = this.knownPerson(role);   // người quen thỉnh thoảng quay lại
      else p = this.make(role, this.rollTier(ch));
      if (p.known) st.met[p.known] = true;
      const n = now(), c = Object.assign(p, { arrive: n, leaveAt: n + D().wait, ch });
      st.cands.push(c);
      DTC.emit('hire:arrive', { cand: c });
      DTC.emit('hire:change', { role });
      return c;
    },

    // ----- Gặp: nhận / trả giá / cho về -----
    cand(pid) { return this.ready ? S().cands.find(c => c.pid === pid) || null : null; },
    drop(pid) { S().cands = S().cands.filter(c => c.pid !== pid); DTC.emit('hire:change', {}); },
    takeCheck(c) {
      if (!c || !this.open(c.role)) return { ok: false, why: 'Chưa mở vị trí này' };
      return { ok: true };
    },
    // Nhận người (có người cũ thì người cũ nghỉ, nhận lương những ngày đã làm)
    take(pid, wage, sour) {
      const c = this.cand(pid), ok = this.takeCheck(c);
      if (!ok.ok) return ok;
      const p = Object.assign({}, c, { wage: wage || c.wage, sour: !!sour });
      for (const k of ['arrive', 'leaveAt', 'ch', 'vibe', 'introKey']) delete p[k];
      if (this.worker(c.role)) {
        if (c.role === 'tiem') DTC.Shop.fire(); else DTC.Staff.fire(c.role);
      }
      const res = c.role === 'tiem' ? { ok: DTC.Shop.hire(p) } : DTC.Staff.hire(c.role, p);
      if (!res.ok) return res;
      this.drop(pid);
      DTC.emit('hire:take', { cand: c, role: c.role, sour: !!sour });
      return { ok: true, person: p };
    },
    // Trả giá −10%: chịu (vui) · không chịu mà vẫn làm (hơi buồn) · bỏ về
    haggle(pid) {
      const c = this.cand(pid), H = D().haggle;
      if (!c) return { ok: false };
      const wage = r50k(c.wage * (1 - H.pct));
      if (U.chance(H.yes)) return Object.assign(this.take(pid, wage, false), { result: 'yes', wage });
      if (U.chance(H.stay)) return Object.assign(this.take(pid, wage, true), { result: 'sour', wage });
      this.drop(pid);
      DTC.emit('hire:leave', { cand: c, haggle: true });
      return { ok: true, result: 'leave' };
    },
    dismiss(pid) { const c = this.cand(pid); if (c) this.drop(pid); return !!c; },

    // Thử nhanh: người xin việc tới liền (không qua kênh)
    debugArrive(role, ch) { return this.arrive(role, ch || 'nhom'); },
    debugAdd(role, tier) {
      const n = now(), c = Object.assign(this.make(role, tier), { arrive: n, leaveAt: n + D().wait, ch: 'nhom' });
      S().cands.push(c);
      DTC.emit('hire:change', { role });
      return c;
    },
  });
})();
