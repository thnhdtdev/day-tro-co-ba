// Thú cưng ở Nhà mình (KICH-BAN-NHA.md mục Thú cưng). Bước 1: mèo cam hẻm (nhận nuôi qua tình huống nha-meo-cam),
// mèo Anh lông ngắn, chim chào mào. Các loài khác (chó, thỏ, rùa, vẹt, cá) để bước sau.
//   kinds   loài: name, kind ('meo' | 'chim'), price (0 = không mua được, chỉ nhận nuôi), food (tiền ăn/tháng),
//           tier (cấp nhà tối thiểu), bond (thân lúc mới về), names (tên gợi ý), skills [{ at, name, text }],
//           note (một câu giới thiệu), body (màu: lông, sọc / đốm, bụng, viền)
//   gear    đồ dùng mỗi con, theo loại thú: bed (chỗ ngủ, cấp 1 bắt buộc mới tăng thân), toy, wear: 3 cấp; food: 2 cấp
//   bond    thân mỗi ngày: base khi có chỗ ngủ, mỗi cấp đồ dùng thêm perGear, hạt cao cấp thêm premium; vuốt +pet mỗi ngày
//   Sang    mỗi con +each, mỗi cấp đồ dùng +1 (kể cả hạt cao cấp); mèo cam thân 100 +fat (mèo béo tròn)
// Tình huống 'nha-…' về thú cưng ở cuối file (đẩy vào DTC.data.situations).
DTC.data.pets = {
  kinds: {
    'meo-cam': {
      name: 'Mèo cam hẻm', kind: 'meo', price: 0, food: 200000, tier: 0, bond: 10,
      note: 'Bé mèo hoang trong xóm Hoa Sứ, hay nằm trên yên xe. Không mua được, chờ nó theo về.',
      names: ['Mướp', 'Cam', 'Bông', 'Mỡ', 'Su', 'Bơ', 'Lu', 'Nghệ'],
      skills: [
        { at: 50, name: 'Bắt chuột', text: 'Nhà hết chuột cắn dây điện.' },
        { at: 100, name: 'Béo tròn', text: '+5 Sang (ai thấy cũng muốn ôm).' },
      ],
      body: { fur: '#e8913a', mark: '#c06a24', belly: '#f6d9b0', line: '#8a4a1c' },
    },
    'meo-anh': {
      name: 'Mèo Anh lông ngắn', kind: 'meo', price: 8000000, food: 300000, tier: 0, bond: 20,
      note: 'Mèo xám xanh mặt tròn, hiền, lười. Mua ở tiệm thú cưng ngoài chợ.',
      names: ['Xám', 'Mochi', 'Khói', 'Bé Bự', 'Tròn', 'Bạc'],
      skills: [
        { at: 50, name: 'Bắt chuột', text: 'Nhà hết chuột cắn dây điện (lười nhưng vẫn bắt).' },
        { at: 100, name: 'Mèo tiếp khách', text: 'Tiệc ở nhà: mỗi khách +1 vui (có khi làm tiệc ở bước sau).' },
      ],
      body: { fur: '#8f9aab', mark: '#76808f', belly: '#b9c2cf', line: '#4f5766' },
    },
    'chao-mao': {
      name: 'Chim chào mào', kind: 'chim', price: 1500000, food: 100000, tier: 0, bond: 10,
      note: 'Mua kèm lồng tre. Sáng hót, chiều ông Tám hay rủ ra quán cà phê chim.',
      names: ['Mào Đỏ', 'Tí', 'Hót Hay', 'Sáo Nhỏ', 'Đỏ Đít', 'Ca Sĩ'],
      skills: [
        { at: 50, name: 'Hót sáng', text: 'Sáng nào cũng hót, cả xóm nghe.' },
        { at: 100, name: 'Chim lửa', text: 'Đi thi với ông Tám dễ thắng hơn nhiều.' },
      ],
      body: { fur: '#7a5a42', mark: '#2b2226', belly: '#efe6d6', line: '#3a2a22' },
    },
  },

  gear: {
    meo: {
      bed: { name: 'Chỗ ngủ', lv: [{ name: 'Ngủ ké đống quần áo' }, { name: 'Nệm vải', price: 200000 }, { name: 'Ổ nệm có mái', price: 1500000 }, { name: 'Nhà gỗ cho mèo', price: 6000000 }] },
      toy: { name: 'Đồ chơi', lv: [{ name: 'Không có' }, { name: 'Cần câu mèo', price: 100000 }, { name: 'Cây cào móng', price: 800000 }, { name: 'Nhà cây mèo 5 tầng', price: 3000000 }] },
      wear: { name: 'Đồ đeo', lv: [{ name: 'Không có' }, { name: 'Vòng cổ chuông', price: 100000 }, { name: 'Áo len nhỏ', price: 500000 }, { name: 'Vòng có thẻ tên khắc', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cơm trộn cá' }, { name: 'Hạt cao cấp', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    chim: {
      bed: { name: 'Lồng', lv: [{ name: 'Không có' }, { name: 'Lồng tre', price: 200000 }, { name: 'Lồng gỗ đẹp', price: 1500000 }, { name: 'Lồng chạm khắc', price: 6000000 }] },
      toy: { name: 'Cầu đậu', lv: [{ name: 'Một thanh tre' }, { name: 'Cầu đậu gỗ', price: 100000 }, { name: 'Cầu xích đu + gương', price: 800000 }, { name: 'Cầu tắm + cầu gỗ quý', price: 3000000 }] },
      wear: { name: 'Áo lồng', lv: [{ name: 'Không có' }, { name: 'Áo lồng vải', price: 100000 }, { name: 'Áo lồng thêu', price: 500000 }, { name: 'Áo lồng gấm', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cám chim' }, { name: 'Cám trứng + sâu', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
  },
  gearSlots: ['bed', 'toy', 'wear', 'food'],

  bond: { base: 2, perGear: 0.5, premium: 1, pet: 5, max: 100 },
  sang: { each: 5, fat: 5 },
  spay: 1000000,                       // triệt sản (chỉ mèo cái)
  mouse: { chance: 0.15 },             // mỗi tháng nhà cũ bị chuột cắn dây điện (chưa có mèo thân ≥ 50)
  contest: { every: 3, cost: 50000, base: 0.2, perBond: 0.006, win: 4, lose: 1 },   // thi chim với ông Tám: mỗi quý

  // Lời khi vuốt / chơi (bấm vào thú cưng trong cảnh), {ten} = tên
  petLines: {
    meo: ['{ten} rên rừ rừ, lăn ra cho gãi bụng.', '{ten} cọ đầu vô tay, đuôi dựng đứng.', '{ten} vờn cần câu tới mệt.', '{ten} nằm ngửa, chân co chân duỗi.', '{ten} cắn yêu một cái rồi bỏ chạy.'],
    chim: ['{ten} chuyền cầu, hót một tràng.', '{ten} xù lông, nghiêng đầu nhìn.', '{ten} ăn hết nửa trái chuối.', '{ten} tắm nước văng tung toé.'],
  },
};

// ----- Tình huống thú cưng (scheduled: js/systems/pets.js tự hẹn) -----
DTC.data.situations.push(
  {
    id: 'nha-meo-cam', face: 'baChin', title: 'Bé mèo cam theo về', who: 'none', scheduled: true, deadline: 4,
    say: 'Mấy bữa nay có bé mèo cam hoang cứ nằm trên yên xe, chiều về là theo chủ trọ vô nhà. Bà Chín cười: “Nó chọn con rồi đó. Hồi Cô Ba còn ở, nó hay qua xin cơm lắm.”',
    choices: [
      { label: 'Nhận nuôi luôn', effects: [{ pet: 'adopt', kind: 'meo-cam' }, { xom: 2 }], result: '' },
      { label: 'Cho ăn thôi, không nuôi', lazy: true, effects: [{ pet: 'later' }], result: 'Mèo ăn xong ngồi liếm chân rồi đi. Chắc vài tháng nữa nó lại tới.' },
    ],
  },
  {
    id: 'nha-chuot', face: 'baChin', title: 'Chuột cắn dây điện', who: 'none', scheduled: true, deadline: 3,
    say: 'Tối qua nhà mình cúp điện cái phụt. Bà Chín qua coi: “Chuột cắn dây điện trong bếp rồi con. Nhà để không lâu, chuột làm ổ hết.”',
    choices: [
      { label: 'Gọi thợ điện tới sửa, bịt lỗ', cost: 500000, effects: [{ nhaMoney: -500000 }], result: 'Thợ đi lại dây, bịt mấy lỗ chuột. Yên được một thời gian.' },
      { label: 'Tự nối dây, đặt bẫy', cost: 50000, effects: [{ nhaMoney: -50000 }, { pet: 'trap' }], result: 'Bẫy được một con. Nhưng chắc còn ổ, coi chừng tháng sau.' },
      { label: 'Nuôi mèo đi con (Cô Ba nói)', lazy: true, effects: [{ nhaMoney: -100000 }, { pet: 'wantCat' }], result: 'Cô Ba nghe kể: “Nhà cũ là phải có mèo con ơi.” Nối tạm dây hết 100k. {pet:goiY}' },
    ],
  },
  {
    id: 'nha-thi-chim', face: 'ongTam', title: 'Ông Tám rủ thi chim', who: 'none', scheduled: true, deadline: 4,
    say: 'Ông Tám xách lồng chào mào ghé cổng: “Chủ nhật này quán cà phê đầu xóm có hội thi chim. Đem con {pet:chim} ra cho nó lấy le chơi!”',
    choices: [
      { label: 'Đi thi (cà phê 50k)', cost: 50000, effects: [{ nhaMoney: -50000 }, { pet: 'contest' }], result: '' },
      { label: 'Thôi, để bữa khác', lazy: true, effects: [], result: 'Ông Tám gật gù: “Ừ, nuôi cho nó lửa thêm rồi đi.”' },
    ],
  },
);
