// Hình thú cưng ở Nhà mình (vẽ bằng code, cùng kiểu viền theo màu như người). Màu và kiểu lông theo loài (data/pets.js kinds.look).
// Mèo và chó dựng trên lưới điểm ảnh: đầu nhìn thẳng (chibi đầu to) trên thân nhìn ngang, 4 tông lông, viền tự thêm quanh hình.
// Kiểu lông: tabby sọc · solid trơn · calico tam thể (mảng theo tên) · point Xiêm · bald không lông · mask husky · saddle becgie
//            · blaze corgi · curly poodle · brindle vện. Mèo béo (fluffy / fat100) thì nở thân. Áo (wear 2) có một sọc trắng.
//   DTC.PetArt.cat(g, p, x, y, pose, dir, t)   mèo · pose: stand, walk0, walk1, sit, loaf, sleep
//   DTC.PetArt.dog(g, p, x, y, pose, dir, t)   chó · pose: stand, walk0, walk1, sit, lie, sleep
//   DTC.PetArt.pet(g, p, x, y, pose, dir, t)   mèo hoặc chó theo loài (loaf ↔ lie)
//     x = giữa, y = mặt đất (chân chạm y)
//   DTC.PetArt.bird(g, p, x, y, t, hop)        chim, chân chạm y (vẹt to gấp rưỡi)
//   DTC.PetArt.cage(g, p, x, y, t, covered)    lồng 13 × 16 góc trên trái (x, y), có chim bên trong
//   DTC.PetArt.bed(g, L, x, y) / toy(g, L, x, y, small)          ổ mèo / đồ chơi mèo, góc dưới trái (x, y = mặt sàn)
//   DTC.PetArt.kennel(g, L, x, y) / dogToy(g, L, x, y)           chỗ ngủ chó (16 rộng) / đồ chơi chó, góc dưới trái
//   DTC.PetArt.portrait(p) → canvas cho thẻ thú cưng
// Con nhỏ (Bước B3, p.baby): mèo con / chó con giữ đầu to, thân nhỏ, chân ngắn; thỏ con thân nhỏ, tai ngắn.
// Đồ theo mùa (Bước B2, Pets.wearing(p)): mèo / chó vẽ thêm lên lưới (mũ Noel trên đầu, khăn đỏ Tết ở cổ, lồng đèn Trung thu ngậm
//   dưới mũi, áo mưa vàng tô vùng áo); thỏ vẽ khối riêng; chim trang trí lồng (câu đối đỏ, nơ, lồng đèn, áo ni lông).
(function () {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const NOSE = '#e57f95', PINK = '#f2a7b5', BLUSH = '#f4a3a3', TONGUE = '#e86a86';
  const KIND = (p) => DTC.data.pets.kinds[p.kind];
  // món theo mùa đang mặc ('' = không): hỏi Pets (đúng tháng ngoài đời), con giả trong bảng mua thì không có
  const SEASON = (p) => (p && p.outfit && p.outfit.length && DTC.Pets && DTC.state) ? ((DTC.Pets.wearing(p) || {}).id || '') : '';
  const DRESS = { R: '#d9443c', r: '#a8302a', w: '#f6f3ea', Y: '#f2c230', y: '#c89a1a', L: '#ffd866', k: '#6a4a2a' };
  // màu vòng cổ / áo theo món mùa (đè lên đồ đeo thường)
  const DRESS_W = { tet: { c: '#d9443c', g: '#f2c94c' }, mua: { c: '#f2c230', g: '#c89a1a', S: '#f2c230', s: '#f8dc6a', SD: '#c89a1a' } };
  // thêm phần vẽ món mùa vào dáng P (lưới nhìn sang phải): tìm đầu (tag 'h') để đặt mũ, khăn, lồng đèn
  function dress(P, id) {
    const hp = P.parts.find(x => x && x[2] === 'h');
    if (!hp) return;
    const hx = hp[0], hy = hp[1], rows = hp.slice(3);
    if (id === 'noel') P.parts.push([hx + 1, hy - 3, 'x', '...w.', '..RR.', '.RRR.', 'wwwww']);
    if (id === 'tet') {
      const last = rows[rows.length - 1], ci = last.indexOf('c');
      if (ci >= 0) P.parts.push([hx + ci, hy + rows.length - 1, 'x', 'R', 'R', 'r']);
    }
    if (id === 'trungthu') {
      const nr = rows.findIndex(r => r.includes('N')), nc = nr >= 0 ? rows[nr].indexOf('N') : 3;
      P.parts.push([hx + nc, hy + Math.max(0, nr) + 1, 'x', 'k.', 'RR', 'LL', 'RR']);
    }
  }
  // đồ đeo theo cấp: c vòng cổ, g chuông / thẻ; S, s, SD áo (cấp 2) màu áo, sọc, áo tối
  const WEAR = {
    meo: [null, { c: '#d9443c', g: '#f5cf3f' }, { c: '#c8443a', g: '#c8443a', S: '#d9534f', s: '#f4f1ea', SD: '#a8362f' }, { c: '#6c2f86', g: '#f0c03e' }],
    cho: [null, { c: '#8a4a2a', g: '#e2b54a' }, { c: '#3a7ad0', g: '#3a7ad0', S: '#4a8ae0', s: '#f4f1ea', SD: '#2e5ea8' }, { c: '#c8443a', g: '#f0c03e' }],
  };

  // ---------- Lưới chung ----------
  // Ký tự: H lông sáng · F lông · D lông tối · M sọc · B bụng / mõm · b bụng tối · P lòng tai · E mắt · e mắt nhắm · N mũi
  //        K má hồng · T lưỡi · c vòng cổ · g chuông / thẻ tên · '.' trống. Viền 'o' (màu line) tự thêm quanh hình.
  // Mỗi phần: [x, y, tag, hàng…], tag: h đầu · b thân · t đuôi · l chân. Ô nhớ toạ độ trong phần (lx, ly) để tô kiểu lông.
  function build(P, fat) {
    const cells = new Map();
    for (const [px, py, tag, ...rows] of P.parts) rows.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch !== '.') cells.set((px + i) + ',' + (py + j), { ch, tag, lx: i, ly: j, pw: r.length, ph: rows.length });
    }));
    let list = [...cells].map(([k, c]) => {
      const [x, y] = k.split(',').map(Number);
      let sw = 0;
      if (P.sweater && c.tag !== 'h') { const [sx, sy, w, h] = P.sweater; if (x >= sx && x < sx + w && y >= sy && y < sy + h) sw = y === sy + 1 ? 2 : 1; }
      return Object.assign({ x, y, sw }, c);
    });
    if (fat && P.fat) {                         // béo: nhân đôi một cột (giãn ngang) và một hàng (giãn dọc, phần trên dời lên) ở thân
      const [fc, fr] = P.fat;
      list = list.flatMap(c => c.x > fc ? [Object.assign(c, { x: c.x + 1 })] : c.x === fc ? [c, Object.assign({}, c, { x: fc + 1 })] : [c]);
      list = list.flatMap(c => c.y < fr ? [Object.assign(c, { y: c.y - 1 })] : c.y === fr ? [c, Object.assign({}, c, { y: fr - 1 })] : [c]);
    }
    const map = new Map(list.map(c => [c.x + ',' + c.y, c]));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of map.values()) { x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y); }
    const out = [];
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      if (map.has(x + ',' + y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => map.has((x + dx) + ',' + (y + dy)))) out.push({ x, y, ch: 'o' });
    }
    return { cells: [...map.values(), ...out], x0: x0 - 1, y0: y0 - 1, w: x1 - x0 + 3, h: y1 - y0 + 3, foot: y1 + 2, mid: Math.round((x0 + x1) / 2) };
  }

  // tông theo ký tự: 0 sáng, 1 giữa, 2 tối
  const TONE = { H: 0, F: 1, B: 1, K: 1, D: 2, M: 2, b: 2 };
  const seedOf = (s) => [...(s || '')].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);

  // Màu một ô theo kiểu lông
  function colorOf(c, L, type, W, seed) {
    let ch = c.ch;
    if (ch === 'o') return L.line;
    if (c.tag === 'x' && DRESS[ch]) return DRESS[ch];
    if ((ch === 'c' || ch === 'g') && !W) ch = type === 'cho' ? 'F' : 'B';
    if (W && W.S && c.sw && 'HFDMBb'.includes(ch)) return c.sw === 2 ? W.s : ch === 'D' ? W.SD : W.S;
    const base = {
      H: L.light, F: L.fur, D: L.dark, M: L.mark, B: L.belly, b: L.bellyDark, P: PINK, E: L.eye, e: L.line,
      N: L.nose || NOSE, K: BLUSH, T: TONGUE, c: W && W.c, g: W && W.g,
    };
    const fur = 'HFDM'.includes(ch), t = TONE[ch], belly = ch === 'B' || ch === 'b';
    const B = (tone) => tone === 0 ? L.belly : tone === 1 ? L.belly : L.bellyDark;
    switch (L.pattern) {
      case 'calico':
        if (fur) {
          const k = ((Math.floor((c.x + 9) / 3) * 7 + Math.floor((c.y + 9) / 3) * 13 + seed) % 5);
          if (k === 1 || k === 2) return L.orange[t];
          if (k === 4) return L.black[t];
          return [L.light, L.fur, L.dark][t];
        }
        break;
      case 'point': {
        const face = c.tag === 'h' && (c.ly <= 1 ? ch === 'F' : c.ly >= 3 && c.lx >= 1 && c.lx <= c.pw - 2 && 'HFBb'.includes(ch));
        if (c.tag === 't' || c.tag === 'l' || face) return L.pt[TONE[ch] ?? 1];
        if (ch === 'M') return L.dark;
        break;
      }
      case 'mask':
        if (c.tag === 'l' && (fur || belly)) return B(t);
        if (c.tag === 'h' && fur && ((c.ly >= 3 && c.lx >= 1) || (c.ly === 2 && c.lx === 4))) return B(t);
        if (c.tag === 'b' && fur && c.ly >= c.ph - 2) return B(t);
        if (c.tag === 't' && ch === 'H') return L.belly;
        break;
      case 'saddle':
        if (c.tag === 'b' && fur && c.ly <= c.ph - 3) return L.x[t];
        if (c.tag === 't' && fur) return L.x[t];
        if (c.tag === 'h' && ((c.ly <= 1 && ch === 'F') || (c.ly >= 4 && belly))) return L.x[t];
        break;
      case 'blaze':
        if (c.tag === 'h' && fur && ((c.lx === 4 && c.ly >= 2 && c.ly <= 3) || (c.ly >= 4 && c.lx >= 3))) return B(t);
        if (c.tag === 'l' && fur) return B(t);
        if (c.tag === 'b' && fur && (c.ly === c.ph - 1 || (c.lx >= c.pw - 2 && c.ly >= 1))) return B(t);
        break;
      case 'curly':
        if (fur) return (c.x + c.y) % 2 ? (t === 2 ? L.fur : L.light) : (t === 2 ? L.dark : L.fur);
        break;
      case 'brindle':
        if (fur && (c.tag === 'b' || c.tag === 't') && ch !== 'H' && (c.x * 2 + c.y) % 4 === 0) return L.mark;
        break;
    }
    return base[ch] || L.fur;
  }

  const cache = new Map();
  function sprite(p, type, poseName, wag, dir) {
    const K = KIND(p), L = K.look, wear = (p.gear && p.gear.wear) || 0;
    const baby = p.baby ? 1 : 0;
    const fat = !baby && type === 'meo' && (L.fluffy || (L.fat100 && p.bond >= 100)) ? 1 : 0;
    const seed = L.pattern === 'calico' ? seedOf(p.name) : 0;
    const sw = SEASON(p);
    const key = [p.kind, wear, fat, poseName, wag ? 1 : 0, dir, seed, sw, baby].join('|');
    let s = cache.get(key);
    if (s) return s;
    const P = type === 'cho' ? dogPose(L, poseName, wag, baby) : catPose(poseName, wag, baby);
    if (sw) dress(P, sw);
    let W = WEAR[type][wear];
    if (DRESS_W[sw]) W = Object.assign({}, W || {}, DRESS_W[sw]);
    const G = build(P, fat);
    const cv = document.createElement('canvas');
    cv.width = G.w; cv.height = G.h;
    const g = cv.getContext('2d');
    for (const c of G.cells) {
      const x = dir > 0 ? c.x - G.x0 : G.w - 1 - (c.x - G.x0);
      g.fillStyle = colorOf(c, L, type, W, seed); g.fillRect(x, c.y - G.y0, 1, 1);
    }
    const ox = dir > 0 ? G.mid - G.x0 : G.w - 1 - (G.mid - G.x0);
    s = { cv, ox, oy: G.foot - G.y0 };
    cache.set(key, s);
    return s;
  }
  const put = (g, s, x, y) => g.drawImage(s.cv, Math.round(x) - s.ox, Math.round(y) - s.oy);

  // ---------- Mèo: nhìn sang phải ----------
  const HEAD = ['F.....F', 'FP...PF', 'HHMHMHF', 'HEHHHEF', 'KBBNBBK', '.BcgcB.'];
  const HEAD_SLEEP = ['F.....F', 'FP...PF', 'HHMHMHF', 'HHHHHHF', 'HeBNBeF', '.BBBBB.'];
  // chân: [x chân xa (tối), x chân gần (sáng)] cho chân sau và chân trước; đứng thì hai chân sát nhau như một chân dày có bóng
  const LEGS = { stand: [[1, 2], [7, 8]], walk0: [[0, 3], [9, 6]], walk1: [[2, 1], [7, 8]] };
  // Thân, đuôi, chân từng dáng (vẽ trước, đầu vẽ đè lên); sweater: vùng áo [x, y, w, h]; fat: [cột, hàng] nhân đôi khi béo
  // Mèo con (Bước B3): đầu giữ nguyên, thân nhỏ 3–4 hàng, chân một hàng, không béo
  const KLEGS = { stand: [[1, 2], [4, 5]], walk0: [[0, 3], [6, 4]], walk1: [[2, 1], [4, 5]] };
  function kittenPose(name, tail) {
    if (name === 'sit') return {
      parts: [
        [0, 5, 'b', '.HMHBB', 'HFMFBB', 'FFMFBB', 'DDDbFB'],
        tail ? [-2, 6, 't', 'M.', '.F'] : [-2, 7, 't', 'MF'],
        [0, 0, 'h', ...HEAD],
      ],
      sweater: [0, 6, 4, 2],
    };
    if (name === 'loaf' || name === 'lie') return {
      parts: [
        [0, 4, 'b', '.HHMHH..', 'FFMFFFF.', 'DDDDDBB.'],
        tail ? [-2, 4, 't', 'M.', '.F'] : [-2, 5, 't', 'MF'],
        [4, 1, 'h', ...HEAD],
      ],
      sweater: [1, 4, 3, 2],
    };
    if (name === 'sleep') return {
      parts: [
        [0, 3, 'b', '.HHMHH.', 'FFMFFFF', 'DDDDDDD'],
        [1, 6, 't', 'MFMF'],
        [3, 0, 'h', ...HEAD_SLEEP],
      ],
      sweater: [0, 3, 3, 2],
    };
    const parts = [
      [0, 5, 'b', '.HHMHH.', 'FFMFFFF', '.DbBbD.'],
      tail ? [-1, 3, 't', 'M', 'F'] : [-1, 4, 't', 'F', 'M'],
    ];
    for (const [far, near] of KLEGS[name] || KLEGS.stand) { parts.push([far, 8, 'l', 'D']); parts.push([near, 8, 'l', 'F']); }
    parts.push([3, 0, 'h', ...HEAD]);
    return { parts, sweater: [0, 5, 4, 2] };
  }
  function catPose(name, tail, baby) {
    if (baby) return kittenPose(name, tail);
    if (name === 'sit') return {
      parts: [
        [0, 5, 'b', '..HHHHH.', '.HHMHHBB', 'HFMFFHBB', 'HFFMFFBB', 'FFMFFFBB', 'DFFFFFbB', 'DDDDDBFB'],
        tail ? [-3, 9, 't', 'M..', 'F..', '.FF'] : [-3, 10, 't', 'MF.', '.FF'],
        [1, 0, 'h', ...HEAD],
      ],
      sweater: [0, 6, 6, 4], fat: [0, 8],
    };
    if (name === 'loaf' || name === 'lie') return {
      parts: [
        [0, 5, 'b', '.HHMHMHH...', 'HHHMHMHMH..', 'FFMFMFFFFFF', 'DDDDDDDBBBD'],
        tail ? [-4, 6, 't', 'M...', '.FFF'] : [-4, 7, 't', 'MFFF'],
        [7, 2, 'h', ...HEAD],
      ],
      sweater: [2, 5, 6, 3], fat: [4, 8],
    };
    if (name === 'sleep') return {
      parts: [
        [0, 4, 'b', '.HHMHMHHH.', 'HHHMHMHMHH', 'FFMFMFFFFF', 'DDDDDDDDDD'],
        [1, 7, 't', 'MFMFMF'],
        [5, 1, 'h', ...HEAD_SLEEP],
      ],
      sweater: [1, 4, 5, 3], fat: [3, 7],
    };
    const legs = LEGS[name] || LEGS.stand;
    const parts = [
      [0, 6, 'b', '.HHMHMHH...', 'HHHMHMHMH..', 'FFMFMFFMFF.', 'DFFFFFFFFD.', '.DbBBBBbD..'],
      tail ? [-2, 2, 't', '.M', 'F.', 'F.', 'M.', '.F'] : [-2, 2, 't', 'F.', 'M.', 'F.', 'M.', '.F'],
    ];
    for (const [far, near] of legs) { parts.push([far, 11, 'l', 'D', 'D']); parts.push([near, 11, 'l', 'F', 'F']); }
    parts.push([7, 1, 'h', ...HEAD]);
    return { parts, sweater: [1, 6, 7, 4], fat: [4, 8] };
  }

  // ---------- Chó: nhìn sang phải ----------
  // Đầu nghiêng 3/4 (khác mèo nhìn thẳng): mõm nhô ra trước, mũi đen ở đầu mõm, lưỡi thè; hàng cuối là cổ (đeo vòng).
  // Tai dựng (chó ta, husky, corgi, becgie) hoặc tai cụp rủ bên má (poodle, golden).
  const DOG_HEAD = {
    up: ['.F...F...', '.FP..FP..', '.HHHHHH..', 'HHEHHEH..', 'HFFFFBBBN', '.FFFFbT..', '..cgc....'],
    flop: ['..HHHH...', '.HHHHHH..', 'DDHEHHEH.', 'DDHHHHBBN', 'DDFFFBBB.', '.D.FFbT..', '...cgc...'],
  };
  const sleepy = (rows) => rows.map(r => r.replace(/E/g, 'e').replace(/T/g, 'b'));
  const SIZE = { s: [9, 4, 2], m: [11, 5, 3], l: [13, 6, 4] };
  // thân nằm ngang w × h: lưng sáng, dưới tối, bụng ở hàng cuối
  function dogBody(w, h) {
    const rows = ['.' + 'H'.repeat(w - 2) + '.'];
    for (let j = 1; j < h - 2; j++) rows.push('F'.repeat(w));
    rows.push('D' + 'F'.repeat(w - 2) + 'D');
    rows.push('.D' + 'B'.repeat(w - 4) + 'D.');
    return rows;
  }
  // thân ngồi sw × sh: hông bên trái, ngực bên phải, chân trước thẳng ở góc phải dưới
  function dogSitBody(sw, sh) {
    const rows = ['..' + 'H'.repeat(sw - 3) + '.', '.' + 'H'.repeat(sw - 3) + 'BB'];
    for (let j = 2; j < sh - 2; j++) rows.push('F'.repeat(sw - 2) + 'BB');
    rows.push('D' + 'F'.repeat(sw - 3) + 'bB');
    rows.push('D'.repeat(sw - 3) + 'BFB');
    return rows;
  }
  function dogTail(style, at, by, h, wag, gy, sitH) {
    if (style === 'stub') return at === 'stand' ? [-1, by + 1, 't', 'H'] : at === 'sit' ? null : [-1, gy - 1, 't', 'H'];
    if (at === 'stand') return {
      curl: wag ? [-1, by - 3, 't', '.HH.', 'H..F', '.FF.'] : [-2, by - 3, 't', '.HH.', 'H..F', '.FF.'],
      down: wag ? [-3, by + 1, 't', '.FF', 'F..', 'D..'] : [-2, by + 1, 't', '.F', 'F.', 'F.', 'D.'],
      feather: wag ? [-4, by, 't', 'H...', '.FFF', '..DD'] : [-4, by + 1, 't', '.FFF', 'HDD.', 'H...'],
      pom: wag ? [-3, by - 3, 't', 'HH.', 'HF.', '..F'] : [-2, by - 3, 't', 'HH', 'HF', '.F'],
    }[style];
    if (at === 'sit') {
      const y = by + sitH - 1;
      return {
        curl: [-2, y - 3, 't', '.HH', 'H.F', '.FF'],
        down: wag ? [-3, y - 1, 't', 'F..', '.FF'] : [-3, y, 't', 'FFF'],
        feather: wag ? [-4, y - 1, 't', 'H...', '.FFF'] : [-4, y, 't', 'HFFF'],
        pom: [-2, y - 1, 't', 'HH', 'HF'],
      }[style];
    }
    return {                                          // nằm: đuôi trên sàn
      curl: [-2, gy - 2, 't', '.HH', 'FF.'],
      down: wag ? [-4, gy - 1, 't', 'F...', '.FFF'] : [-4, gy, 't', 'FFFF'],
      feather: wag ? [-4, gy - 1, 't', 'H...', '.FFF'] : [-4, gy, 't', 'HFFF'],
      pom: [-2, gy - 1, 't', 'HH', 'HF'],
    }[style];
  }
  function dogPose(L, name, wag, baby) {
    const S = baby ? [8, 3, 2] : SIZE[L.size] || SIZE.m, w = baby ? S[0] : L.w || S[0], h = S[1], lh = baby ? 2 : L.legs || S[2];   // chó con: thân 8 × 3, chân 2
    const HD = DOG_HEAD[L.ears] || DOG_HEAD.up, hr = HD.length, by = hr - 1, style = L.tail || 'curl';
    const parts = [];
    const add = (p) => { if (p) parts.push(p); };
    if (name === 'sit') {
      const sw = Math.round(w * 0.6) + 1, sh = h + lh;
      parts.push([0, by, 'b', ...dogSitBody(sw, sh)]);
      add(dogTail(style, 'sit', by, h, wag, 0, sh));
      parts.push([sw - 6, 0, 'h', ...HD]);   // đầu nhô ra trước ngực
      return { parts, sweater: [0, by + 1, sw - 2, Math.min(4, sh - 3)] };
    }
    if (name === 'lie' || name === 'loaf' || name === 'sleep') {
      const top = by + lh, gy = top + h - 1;
      parts.push([0, top, 'b', ...dogBody(w, h)]);
      add(dogTail(style, 'lie', by, h, wag, gy));
      if (name === 'sleep') parts.push([w - 6, lh + 2, 'h', ...sleepy(HD)]);
      else { parts.push([w - 2, gy, 'l', 'FFHH']); parts.push([w - 5, lh, 'h', ...HD]); }
      return { parts, sweater: [1, top, w - 4, h - 1] };
    }
    parts.push([0, by, 'b', ...dogBody(w, h)]);
    add(dogTail(style, 'stand', by, h, wag));
    const legs = {
      stand: [[1, 2], [w - 4, w - 3]],
      walk0: [[0, 3], [w - 2, w - 5]],
      walk1: [[2, 1], [w - 4, w - 3]],
    }[name] || [[1, 2], [w - 4, w - 3]];
    for (const [far, near] of legs) { parts.push([far, by + h, 'l', ...Array(lh).fill('D')]); parts.push([near, by + h, 'l', ...Array(lh).fill('F')]); }
    parts.push([w - (baby ? 4 : 5), 0, 'h', ...HD]);              // chó con: đầu nhô ra trước cho thấy thân
    return { parts, sweater: [1, by, w - 4, h - 1] };
  }

  function cat(g, p, x, y, pose, dir, t) {
    const tail = (pose === 'sit' || pose === 'loaf' || pose === 'stand') ? Math.floor((t || 0) * 1.3) % 4 === 0 : pose === 'walk1';
    put(g, sprite(p, 'meo', pose, tail, dir > 0 ? 1 : -1), x, y);
  }
  function dog(g, p, x, y, pose, dir, t) {
    if (pose === 'loaf') pose = 'lie';
    const wag = pose === 'sleep' ? false : pose === 'walk1' || Math.floor((t || 0) * (pose === 'lie' ? 1.5 : 4)) % 2 === 0;
    put(g, sprite(p, 'cho', pose, wag, dir > 0 ? 1 : -1), x, y);
  }
  function pet(g, p, x, y, pose, dir, t) {
    const k = KIND(p).kind;
    if (k === 'cho') dog(g, p, x, y, pose, dir, t);
    else if (k === 'nho') (p.kind === 'rua' ? turtle : rabbit)(g, p, x, y, pose, dir, t);
    else cat(g, p, x, y, pose === 'lie' ? 'loaf' : pose, dir, t);
  }
  // ---------- Thỏ, rùa (Bước 3): khối chữ nhật có viền màu, như chim ----------
  const RWEAR = [null, { bow: '#e5534b' }, { coat: '#5b8fd0', coatD: '#3f6fae' }, { tag: '#f2c94c' }];
  function rabbit(g, p, x, y, pose, dir, t) {
    const L = KIND(p).look, W = RWEAR[(p.gear && p.gear.wear) || 0];
    x = Math.round(x); y = Math.round(y);
    const hop = pose === 'walk1' ? 2 : 0, low = pose === 'loaf' || pose === 'sleep' || pose === 'lie';
    y -= hop;
    const twitch = Math.floor((t || 0) * 3) % 5 === 0;
    const b = p.baby ? 1 : 0, bx = -5 + 2 * b, bw = 8 - 2 * b, bh = 5 - b;   // thỏ con (Bước B3): thân nhỏ, đầu thấp xuống 1, tai ngắn
    const parts = [
      [bx - 1, -bh, 2, 2, L.light, 1],                                // đuôi bông
      [bx, -bh, bw, bh, L.fur, 1], [bx, -1, bw, 1, L.dark],           // thân
      [bx, -bh + 1, 3 - b, bh - 1, L.light],                          // đùi sau
      [2, -8 + b + (low ? 2 : 0), 4, 4, L.fur, 1],                    // đầu
    ];
    if (low) parts.push([-1, -7 + b, 4, 1, L.fur, 1], [-1, -7 + b, 3, 1, L.ear]);   // tai cụp ra sau
    else {
      const ey = -13 + 3 * b, el = 5 - 2 * b, tw = twitch ? 1 : 0;
      parts.push([2, ey, 1, el, L.fur, 1], [4, ey + tw, 1, el, L.fur, 1], [2, ey + 1, 1, el - 2, L.ear], [4, ey + 1 + tw, 1, el - 2, L.ear]);
    }
    const hy = (low ? 2 : 0) + b;
    parts.push([pose === 'sleep' ? 4 : 4, -7 + hy, 1, 1, pose === 'sleep' ? L.line : L.eye], [5, -5 + hy, 1, 1, L.nose], [3, -5 + hy, 1, 1, L.light]);
    if (!low) parts.push([2, -1 + hop, 1, 1 + 0, L.dark], [-3 + b, 0, 3 - b, 1, L.dark]);
    if (W && W.coat) parts.push([bx + 1, -bh, bw - 2, 3 - b, W.coat], [bx + 1, -bh + 2 - b, bw - 2, 1, W.coatD]);
    if (W && W.bow) parts.push([1, -4 + hy, 2, 1, W.bow], [0, -5 + hy, 1, 1, W.bow], [3, -5 + hy, 1, 1, W.bow]);
    if (W && W.tag) parts.push([1, -4 + hy, 2, 1, '#e5534b'], [1, -3 + hy, 1, 1, W.tag]);
    const sw = SEASON(p);                                             // đồ theo mùa
    if (sw === 'noel') parts.push([2, -9 + hy, 4, 1, DRESS.w, 1], [3, -11 + hy, 2, 2, DRESS.R, 1], [4, -12 + hy, 1, 1, DRESS.w]);
    if (sw === 'tet') parts.push([1, -4 + hy, 3, 1, DRESS.R], [1, -3 + hy, 1, 2, DRESS.R]);
    if (sw === 'trungthu') parts.push([6, -4 + hy, 1, 1, DRESS.k], [6, -3 + hy, 2, 2, DRESS.R, 1], [6, -2 + hy, 2, 1, DRESS.L]);
    if (sw === 'mua') parts.push([bx + 1, -bh, bw - 2, 3 - b, DRESS.Y], [bx + 1, -bh + 2 - b, bw - 2, 1, DRESS.y], [2, -9 + hy, 4, 1, DRESS.Y]);
    shape(g, x, y, dir, parts, L.line);
  }
  function turtle(g, p, x, y, pose, dir, t) {
    const L = KIND(p).look;
    x = Math.round(x); y = Math.round(y);
    const hide = pose === 'sleep', step = pose === 'walk1' ? 1 : 0;
    const parts = [
      [-6, -2, 2, 1, L.skin, 1],                                      // đuôi
      [-4 + step, -1, 2, 1, L.skin, 1], [2 - step, -1, 2, 1, L.skin, 1],   // chân
      [-4, -5, 8, 4, L.shell, 1], [-3, -6, 6, 1, L.shell, 1], [-3, -5, 6, 1, L.light],
      [-2, -4, 1, 1, L.dark], [1, -4, 1, 1, L.dark], [-1, -3, 2, 1, L.dark], [-4, -2, 8, 1, L.dark],
    ];
    if (!hide) parts.push([4, -4, 3, 2, L.skin, 1], [6, -4, 1, 1, L.eye]);
    shape(g, x, y, dir, parts, L.line);
  }

  // ---------- Chim ----------
  // Vẽ danh sách hình chữ nhật [dx, dy, w, h, màu, viền?] quanh (x, y), dir = 1 nhìn phải, -1 nhìn trái (lật).
  function shape(g, x, y, dir, parts, line) {
    const at = (dx, dy, w, h, c) => R(g, dir > 0 ? x + dx : x - dx - w, y + dy, w, h, c);
    for (const p of parts) if (p[5] && p[4]) at(p[0] - 1, p[1] - 1, p[2] + 2, p[3] + 2, line);
    for (const p of parts) if (p[4]) at(p[0], p[1], p[2], p[3], p[4]);
  }
  const FEET = '#5b5866', EYE = '#1a1418';
  function bird(g, p, x, y, t, hop) {
    const L = KIND(p).look, dir = Math.floor((t || 0) * 0.5) % 3 === 0 ? -1 : 1, up = hop ? 1 : 0;
    x = Math.round(x); y = Math.round(y) - up;
    if (L.big) {                                                 // vẹt: to, đuôi đỏ, mặt trắng, mỏ cong
      shape(g, x, y, dir, [
        [-5, -3, 2, 2, L.tail, 1],
        [-3, -7, 5, 6, L.fur, 1], [0, -10, 4, 4, L.head, 1],
        [-2, -6, 3, 3, L.line], [-2, -6, 3, 1, L.fur],
        [-1, -2, 3, 1, L.belly], [2, -9, 2, 2, L.cheek], [3, -9, 1, 1, EYE],
        [4, -8, 1, 2, L.beak], [4, -9, 1, 1, L.beak],
        [-1, 0, 1, 1, FEET], [1, 0, 1, 1, FEET],
      ], L.line);
      return;
    }
    shape(g, x, y, dir, [
      [-4, -3, 3, 1, L.tail, 1],
      [-2, -4, 4, 3, L.fur, 1], [0, -6, 3, 3, L.head, 1], L.crest ? [1, -8, 1, 2, L.crest, 1] : null,
      [-1, -2, 3, 1, L.belly], [2, -5, 1, 1, EYE], [3, -4, 1, 1, L.beak], [1, -4, 1, 1, L.cheek], [-3, -2, 1, 1, L.tail],
      [-1, 0, 1, 1, FEET], [1, 0, 1, 1, FEET],
    ].filter(Boolean), L.line);
  }
  const CAGE = [null, { bar: '#c9a25a', dark: '#9a7838' }, { bar: '#8a5a3a', dark: '#5c3820' }, { bar: '#a0603a', dark: '#5c3820', gold: '#e2b54a' }];
  const COVER = [null, { c: '#4a6fa5', d: '#3a5784' }, { c: '#a8362f', d: '#7e2822', e: '#f2c94c' }, { c: '#7a3a8a', d: '#5a2a68', e: '#e2b54a' }];
  function cage(g, p, x, y, t, covered) {
    const L = Math.max(1, p.gear.bed), C = CAGE[L], toy = p.gear.toy, big = KIND(p).look.big;
    R(g, x + 6, y, 1, 2, '#5b5866');                                         // móc
    if (covered && p.gear.wear) {
      const V = COVER[p.gear.wear];
      R(g, x + 1, y + 2, 11, 2, V.c); R(g, x, y + 4, 13, 12, V.c); R(g, x, y + 15, 13, 1, V.d);
      for (let i = 1; i < 13; i += 3) R(g, x + i, y + 5, 1, 10, V.d);
      if (V.e) { R(g, x + 3, y + 8, 1, 1, V.e); R(g, x + 9, y + 10, 1, 1, V.e); R(g, x + 6, y + 6, 1, 1, V.e); }
      return;
    }
    R(g, x + 3, y + 2, 7, 1, C.bar); R(g, x + 1, y + 3, 11, 1, C.bar);         // mái vòm
    for (let i = 1; i < 12; i += 2) R(g, x + i, y + 4, 1, 10, C.bar);         // nan lồng
    R(g, x, y + 14, 13, 2, C.dark); R(g, x, y + 14, 13, 1, C.bar);           // đế
    if (C.gold) { R(g, x + 1, y + 3, 11, 1, C.gold); R(g, x, y + 14, 13, 1, C.gold); R(g, x + 6, y + 2, 1, 1, C.gold); }
    const perch = toy >= 1 ? '#a46b43' : '#c9b27a', py = big ? 13 : 10;      // cầu đậu (vẹt to đậu thấp)
    if (toy >= 2 && !big) { R(g, x + 3, y + 5, 1, 5, '#6d727c'); R(g, x + 9, y + 5, 1, 5, '#6d727c'); R(g, x + 3, y + 10, 7, 1, perch); R(g, x + 10, y + 5, 1, 2, '#bfe6f4'); }
    else R(g, x + 2, y + py, 9, 1, perch);
    if (toy >= 3) { R(g, x + 2, y + 12, 3, 2, '#8fd3ff'); R(g, x + 8, y + 7, 3, 1, '#c48a58'); }
    R(g, x + 9, y + 12, 2, 2, '#e8c45a');                                    // cóng thức ăn
    const hop = Math.floor(t * 3) % 7 === 0;
    bird(g, p, x + 6, y + py, t, hop);
    cageDress(g, SEASON(p), x, y);
  }
  // chim: món theo mùa là đồ trang trí lồng
  function cageDress(g, sw, x, y) {
    if (sw === 'tet') { R(g, x - 2, y + 4, 2, 8, DRESS.R); R(g, x - 2, y + 6, 2, 1, '#f2c94c'); R(g, x - 2, y + 9, 2, 1, '#f2c94c'); R(g, x - 1, y + 3, 1, 1, DRESS.k); }
    if (sw === 'noel') { R(g, x + 3, y + 1, 3, 2, DRESS.R); R(g, x + 7, y + 1, 3, 2, DRESS.R); R(g, x + 6, y + 1, 1, 2, DRESS.r); R(g, x + 5, y + 3, 1, 2, DRESS.R); R(g, x + 7, y + 3, 1, 2, DRESS.R); }
    if (sw === 'trungthu') { R(g, x + 13, y + 3, 1, 2, DRESS.k); R(g, x + 12, y + 5, 3, 3, DRESS.R); R(g, x + 13, y + 6, 1, 1, DRESS.L); R(g, x + 13, y + 8, 1, 1, '#f2c94c'); }
    if (sw === 'mua') {
      g.fillStyle = 'rgba(210, 235, 250, 0.38)'; g.fillRect(x, y + 2, 13, 14);
      R(g, x, y + 2, 13, 1, 'rgba(240, 250, 255, 0.7)'); R(g, x + 2, y + 4, 1, 9, 'rgba(255, 255, 255, 0.55)');
    }
  }

  // ---------- Ổ và đồ chơi của mèo ----------
  function bed(g, L, x, y) {
    if (L === 0) {                                                          // đống quần áo
      R(g, x, y - 3, 10, 3, '#6d8fc0'); R(g, x + 2, y - 4, 6, 1, '#e5534b'); R(g, x + 1, y - 3, 3, 1, '#f2b705'); R(g, x + 6, y - 2, 4, 1, '#4f9e6a');
    } else if (L === 1) {
      R(g, x, y - 3, 11, 3, '#5bb8f0'); R(g, x, y - 3, 11, 1, '#8fd3ff'); R(g, x + 2, y - 2, 7, 1, '#d4ecf8');
    } else if (L === 2) {
      R(g, x, y - 6, 11, 6, '#e59ab8'); R(g, x + 1, y - 7, 9, 1, '#f2c4d2'); R(g, x + 3, y - 8, 5, 1, '#f2c4d2');
      R(g, x + 3, y - 5, 5, 5, '#6b3f4f'); R(g, x + 2, y - 1, 7, 1, '#f6f3ea');
    } else {
      R(g, x, y - 8, 12, 8, '#c48a58'); R(g, x, y - 8, 12, 1, '#d8b07a');
      R(g, x - 1, y - 10, 14, 2, '#8a5a3a'); R(g, x + 1, y - 11, 10, 1, '#8a5a3a'); R(g, x + 3, y - 12, 6, 1, '#a46b43');
      R(g, x + 4, y - 6, 4, 6, '#4a3a32'); R(g, x + 5, y - 7, 2, 1, '#4a3a32'); R(g, x + 9, y - 6, 2, 2, '#f2c94c');
    }
  }
  function toy(g, L, x, y, small) {
    if (L <= 0) return;
    if (L === 1) {                                                          // cần câu mèo dựng tường
      for (let k = 0; k < 9; k++) R(g, x + Math.floor(k / 3), y - 1 - k, 1, 1, '#c9a25a');
      R(g, x + 3, y - 10, 1, 4, '#9aa0aa'); R(g, x + 3, y - 6, 2, 2, '#e5534b'); R(g, x + 4, y - 7, 1, 1, '#f2b705');
    } else if (L === 2 || small) {                                          // cây cào móng
      R(g, x, y - 1, 7, 1, '#a46b43'); R(g, x + 2, y - 10, 3, 9, '#d8c49a');
      for (let k = 0; k < 9; k += 2) R(g, x + 2, y - 10 + k, 3, 1, '#bfa877');
      R(g, x + 1, y - 11, 5, 1, '#a46b43'); R(g, x + 3, y - 13, 1, 2, '#e5534b');
    } else {                                                                // nhà cây mèo 5 tầng
      R(g, x + 5, y - 30, 3, 30, '#d8c49a'); for (let k = 0; k < 30; k += 2) R(g, x + 5, y - 30 + k, 3, 1, '#bfa877');
      for (const [dy, w, dx] of [[-1, 13, 0], [-8, 9, 0], [-15, 9, 4], [-22, 9, 0], [-29, 11, 1]]) { R(g, x + dx, y + dy, w, 2, '#a46b43'); R(g, x + dx, y + dy, w, 1, '#c48a58'); }
      R(g, x + 1, y - 13, 5, 5, '#c48a58'); R(g, x + 2, y - 12, 3, 4, '#4a3a32');
      R(g, x + 10, y - 21, 1, 4, '#9aa0aa'); R(g, x + 10, y - 17, 2, 2, '#e5534b');
    }
  }

  // ---------- Chỗ ngủ và đồ chơi của chó (ngoài sân) ----------
  function kennel(g, L, x, y) {
    if (L === 1) {                                                          // ổ nệm tròn
      R(g, x + 1, y - 4, 14, 4, '#a0603a'); R(g, x, y - 3, 16, 3, '#a0603a'); R(g, x + 1, y - 4, 14, 1, '#c48a58');
      R(g, x + 3, y - 3, 10, 2, '#e8c49a'); R(g, x + 3, y - 3, 10, 1, '#f4dcb8');
    } else if (L === 2) {                                                   // chuồng gỗ
      R(g, x + 1, y - 12, 14, 12, '#a46b43'); for (let k = 1; k < 12; k += 3) R(g, x + 1, y - 12 + k, 14, 1, '#8a5a3a');
      R(g, x, y - 14, 16, 2, '#7a4a2a'); R(g, x + 2, y - 15, 12, 1, '#7a4a2a'); R(g, x + 5, y - 16, 6, 1, '#7a4a2a');
      R(g, x + 5, y - 9, 6, 9, '#3a2a22'); R(g, x + 6, y - 10, 4, 1, '#3a2a22');
    } else if (L === 3) {                                                   // nhà gỗ mái ngói, bảng tên
      R(g, x + 1, y - 13, 14, 13, '#e8d2a6'); for (let k = 2; k < 13; k += 3) R(g, x + 1, y - 13 + k, 14, 1, '#d8bf8e');
      for (let k = 0; k < 4; k++) { R(g, x - 1 + k * 2, y - 15 - k * 2, 18 - k * 4, 2, k % 2 ? '#b8453a' : '#c9563f'); }
      R(g, x + 7, y - 23, 2, 2, '#b8453a');
      R(g, x + 5, y - 9, 6, 9, '#3a2a22'); R(g, x + 6, y - 10, 4, 1, '#3a2a22');
      R(g, x + 5, y - 12, 6, 2, '#f2c94c'); R(g, x + 6, y - 11, 4, 1, '#a07a2a');
      R(g, x, y - 1, 16, 1, '#a0603a');
    }
  }
  function dogToy(g, L, x, y) {
    if (L <= 0) return;
    R(g, x, y - 3, 3, 3, '#e5534b'); R(g, x, y - 3, 1, 1, '#f8a29c');       // bóng cao su
    if (L >= 2) { R(g, x + 5, y - 2, 6, 1, '#f4f1ea'); R(g, x + 4, y - 3, 2, 1, '#f4f1ea'); R(g, x + 4, y - 1, 2, 1, '#f4f1ea'); R(g, x + 10, y - 3, 2, 1, '#f4f1ea'); R(g, x + 10, y - 1, 2, 1, '#f4f1ea'); R(g, x + 5, y - 1, 6, 1, '#d8d2c4'); }
    if (L >= 3) {                                                           // cuộn dây kéo co + bóng ném vàng
      R(g, x + 12, y - 2, 4, 2, '#3a7ad0'); R(g, x + 12, y - 2, 1, 1, '#f4f1ea'); R(g, x + 14, y - 1, 1, 1, '#f4f1ea'); R(g, x + 11, y - 2, 1, 2, '#e5534b');
      R(g, x + 1, y - 6, 3, 3, '#d8e24a'); R(g, x + 1, y - 5, 3, 1, '#f4f1ea');
    }
  }

  // Chuồng thỏ (đáy ô ở y, rộng 16) / chỗ ở rùa theo cấp
  function hutch(g, L, x, y, rua) {
    if (rua) {
      if (L === 0) { R(g, x + 1, y - 4, 14, 4, '#e5534b'); R(g, x, y - 5, 16, 1, '#f07a6a'); R(g, x + 2, y - 4, 12, 1, '#8fc3d6'); }
      else if (L === 1) { R(g, x, y - 8, 16, 8, '#cfeaf4'); R(g, x, y - 8, 16, 1, '#ffffff'); R(g, x, y - 4, 16, 4, '#7fb8dc'); R(g, x, y - 1, 16, 1, '#c9b27a'); R(g, x, y - 8, 1, 8, '#9fb8c4'); R(g, x + 15, y - 8, 1, 8, '#9fb8c4'); }
      else if (L === 2) { R(g, x, y - 9, 16, 9, '#cfeaf4'); R(g, x, y - 9, 16, 1, '#ffffff'); R(g, x, y - 4, 16, 4, '#5bb8f0'); R(g, x + 9, y - 6, 6, 3, '#a59577'); R(g, x + 9, y - 6, 6, 1, '#c4b594'); R(g, x, y - 9, 1, 9, '#9fb8c4'); R(g, x + 15, y - 9, 1, 9, '#9fb8c4'); R(g, x + 2, y - 3, 1, 2, '#4f9e6a'); }
      else { R(g, x - 1, y - 5, 18, 5, '#8a8f99'); for (let i = 0; i < 18; i += 3) R(g, x - 1 + i, y - 6, 3, 2, i % 6 ? '#a9b0ba' : '#7d8290'); R(g, x + 1, y - 4, 14, 3, '#5bb8f0'); R(g, x + 3, y - 4, 3, 1, '#bfe6f4'); R(g, x + 12, y - 9, 1, 4, '#4f9e6a'); R(g, x + 13, y - 8, 2, 1, '#6cc08b'); }
      return;
    }
    if (L === 0) { R(g, x + 2, y - 8, 12, 8, '#c79a5b'); R(g, x + 2, y - 8, 12, 1, '#e0b878'); R(g, x + 5, y - 5, 6, 3, '#8a6a3a'); }
    else if (L === 1) { R(g, x, y - 10, 16, 10, '#c9ced6'); for (let i = 1; i < 16; i += 2) R(g, x + i, y - 9, 1, 8, '#eef0f2'); R(g, x, y - 1, 16, 1, '#8a8f99'); R(g, x, y - 10, 16, 1, '#8a8f99'); }
    else if (L === 2) {
      R(g, x, y - 16, 16, 16, '#a46b43'); R(g, x - 1, y - 17, 18, 2, '#7d4f30');
      R(g, x + 1, y - 14, 8, 6, '#c9ced6'); for (let i = 2; i < 9; i += 2) R(g, x + i, y - 14, 1, 6, '#eef0f2');
      R(g, x + 1, y - 6, 14, 5, '#3a2a22'); R(g, x + 10, y - 14, 4, 6, '#d8c49a');
    } else {
      R(g, x - 3, y - 2, 22, 2, '#6cc08b'); for (let i = -2; i < 19; i += 2) R(g, x + i, y - 3, 1, 1, '#4f9e6a');
      R(g, x, y - 13, 16, 11, '#e8d2a6'); for (let k = 0; k < 3; k++) R(g, x - 1 + k * 2, y - 15 - k * 2, 18 - k * 4, 2, k % 2 ? '#b8453a' : '#c9563f');
      R(g, x + 6, y - 9, 5, 7, '#3a2a22'); R(g, x + 6, y - 10, 5, 1, '#3a2a22'); R(g, x + 2, y - 11, 3, 3, '#8fd3ff');
    }
  }
  function hutchToy(g, L, x, y, rua) {
    if (L <= 0) return;
    if (rua) {
      R(g, x, y - 2, 3, 2, '#9aa0aa'); R(g, x + 2, y - 1, 2, 1, '#c9ced6');
      if (L >= 2) { R(g, x - 2, y - 5, 1, 4, '#4f9e6a'); R(g, x - 3, y - 4, 1, 2, '#6cc08b'); }
      if (L >= 3) { R(g, x + 4, y - 6, 5, 6, '#d8b07a'); R(g, x + 4, y - 7, 1, 1, '#d8b07a'); R(g, x + 8, y - 7, 1, 1, '#d8b07a'); R(g, x + 6, y - 3, 1, 3, '#5c3820'); }
      return;
    }
    if (L === 1) { R(g, x, y - 4, 7, 4, '#d9715e'); R(g, x + 1, y - 3, 5, 2, '#7a3a2e'); }
    else if (L === 2) { R(g, x, y - 5, 8, 1, '#c48a58'); R(g, x, y - 4, 1, 4, '#8a5a3a'); R(g, x + 7, y - 4, 1, 4, '#8a5a3a'); }
    else { R(g, x - 2, y - 2, 12, 2, '#6cc08b'); for (let i = -1; i < 10; i += 2) R(g, x + i, y - 4 + (i % 4 ? 1 : 0), 1, 2, '#4f9e6a'); R(g, x + 3, y - 3, 1, 1, '#e8833a'); }
  }
  function lamp(g, L, x, y) {                                             // đèn sưởi cho rùa (đồ "Đèn")
    if (L <= 0) return;
    R(g, x + 7, y - 16, 1, 5, '#5b5866'); R(g, x + 5, y - 11, 5, 2, L >= 2 ? '#7c6fd6' : '#e8833a');
    g.fillStyle = L >= 2 ? 'rgba(180, 160, 255, 0.25)' : 'rgba(255, 190, 90, 0.25)'; g.fillRect(x + 3, y - 9, 9, 6);
    if (L >= 3) { R(g, x + 13, y - 6, 3, 4, '#3a3e48'); R(g, x + 14, y - 5, 1, 1, '#5cff7a'); }
  }

  // ---------- Cá (Bước 5C): chân dung trong nước ----------
  function fishPortrait(g, p) {
    const L = KIND(p).look;
    R(g, 0, 0, 24, 22, '#3f7fa8'); R(g, 0, 0, 24, 3, '#5f9fc8'); R(g, 0, 18, 24, 4, '#2f6a8a');
    for (let i = 0; i < 4; i++) R(g, 3 + i * 6, 19 + (i % 2), 3, 1, '#4a8a5a');
    if (p.kind === 'ca-rong') {                                            // cá rồng: thân dài dẹp, vảy to, râu
      R(g, 3, 9, 17, 5, L.body); R(g, 4, 8, 14, 1, L.light); R(g, 3, 13, 17, 1, L.dark);
      for (let x = 5; x < 18; x += 3) R(g, x, 10, 1, 3, L.dark);
      R(g, 20, 10, 2, 3, L.body); R(g, 21, 11, 1, 1, '#1a1418'); R(g, 22, 13, 1, 2, L.light);   // đầu, mắt, râu
      R(g, 0, 8, 3, 7, L.fin); R(g, 9, 6, 6, 2, L.fin); R(g, 9, 14, 6, 2, L.fin);
      return;
    }
    const koi = (x, y, k) => { R(g, x, y, 7, 3, L.body); R(g, x + 1 + k, y, 3, 2, L.spot); R(g, x + 7, y + 1, 1, 1, '#1a1418'); R(g, x - 2, y, 2, 3, L.fin); if (k) R(g, x + 4, y + 2, 2, 1, L.spot2); };
    koi(6, 5, 0); koi(13, 10, 1); koi(4, 13, 2);
  }

  DTC.PetArt = {
    cat, dog, pet, bird, cage, bed, toy, kennel, dogToy, hutch, hutchToy, lamp,
    // ổ cao bao nhiêu (để đặt mèo nằm lên trên ổ)
    bedTop: [3, 3, 0, 0],
    portrait(p) {
      const c = document.createElement('canvas');
      const kind = KIND(p).kind;
      c.width = 24; c.height = 22;
      const g = c.getContext('2d');
      g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, 24, 22);
      g.fillStyle = '#d6c4a0'; g.fillRect(0, 19, 24, 3);
      if (kind === 'ca') fishPortrait(g, p);
      else if (kind === 'nho') pet(g, p, 12, 19, 'sit', 1, 0);
      else if (kind === 'meo') cat(g, p, 11, 19, 'sit', 1, 0);
      else if (kind === 'cho') dog(g, p, 11, 20, 'sit', 1, 0.3);
      else cage(g, p, 5, 3, 0, false);
      return c;
    },
  };
})();
