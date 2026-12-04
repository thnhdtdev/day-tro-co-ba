// Sinh ngoại hình ngẫu nhiên theo kiểu người thuê (data/looks.js).
// rnd: hàm ngẫu nhiên 0..1; mặc định dùng số ngẫu nhiên có seed của game.
(function () {
  DTC.Looks = {
    // gender: 'nam' | 'nu' (không có thì chọn ngẫu nhiên kiểu tóc của nghề)
    random(typeId, rnd = DTC.util.random, gender) {
      const L = DTC.data.looks, T = L.byType[typeId] || L.byType['sinh-vien'];
      const pick = a => a[Math.floor(rnd() * a.length)];
      const fit = list => {                                 // lọc theo giới tính, không còn gì thì giữ nguyên
        const ok = gender ? list.filter(x => L.gender[gender][x] !== false) : list;
        return ok.length ? ok : list;
      };
      const hair = pick(fit(T.hair));
      const look = {
        skin: pick(L.skin),
        hair,
        hairColor: T.greyHair ? pick(L.grey) : T.dyedHair && rnd() < 0.8 ? pick(L.dyed) : T.fairHair ? pick(L.fair) : pick(L.hair),
        top: pick(T.top),
        topColor: pick(T.topColors || L.tops),
        bottom: pick(fit(T.bottom)),
        bottomColor: pick(L.bottoms),
        shoes: pick(L.shoes),
        gear: T.gear.slice(),
        acc: pick(L.acc),
        acc2: pick(['#f2b705', '#f28bc0', '#e8c48a', '#7fc8f8']),
      };
      if (look.topColor === look.bottomColor) look.bottomColor = L.bottoms[0];
      return look;
    },

    // Ngoại hình cố định (Cô Ba, anh Tuấn, bác Sáu); trả bản sao để sửa không ảnh hưởng dữ liệu gốc
    fixed(id) {
      const l = DTC.data.looks.people[id];
      return l ? JSON.parse(JSON.stringify(l)) : null;
    },
  };
})();
