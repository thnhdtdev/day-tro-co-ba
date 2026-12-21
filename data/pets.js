// Thú cưng ở Nhà mình (KICH-BAN-NHA.md mục Thú cưng). Người dùng muốn mua được đủ loại, từ rẻ tới đắt (10/12/2026):
// mèo ta → mèo tây, chó ta → chó tây, chim nhỏ → vẹt. Riêng mèo cam hẻm không bán, nhận nuôi qua tình huống nha-meo-cam.
//   kinds   loài: name, kind ('meo' | 'cho' | 'chim'), price (0 = không bán), food (tiền ăn/tháng), tier (cấp nhà tối thiểu),
//           bond (thân lúc mới về), female (luôn là con cái), names (tên gợi ý), note (một câu giới thiệu),
//           skills [{ at, name, text, fx, v, cap }]: fx 'mouse' bắt chuột · 'sang' +v Sang · 'xom' Thân xóm +1 mỗi tháng tới cap
//                 · 'sing' chim hót sáng · 'contest' thi chim dễ thắng · 'talk' bấm vào thì nói · 'guard' / 'party' chỉ chữ (bước sau)
//           look: màu (fur / light / dark lông, mark sọc, belly / bellyDark bụng, line viền, eye mắt, nose mũi chó)
//                 pattern: tabby sọc · solid trơn · calico tam thể · point Xiêm (pt: [sáng, giữa, tối]) · bald không lông
//                          · mask husky · saddle becgie (x: [sáng, giữa, tối] lưng đen) · blaze corgi · curly poodle · brindle vện
//                 chó: ears 'up' | 'flop', tail 'curl' | 'down' | 'feather' | 'stub' | 'pom', size 's' | 'm' | 'l', legs (số hàng chân)
//                 fat100: thân 100 thì béo tròn · fluffy: lúc nào cũng tròn (lông dài)
//                 chim: crest (màu mào, null = không mào), cheek (má), beak (mỏ), tail (lông đuôi), big (vẹt to)
//   gear    đồ dùng mỗi con, theo loại thú: bed (chỗ ngủ, cấp 1 bắt buộc mới tăng thân), toy, wear: 3 cấp; food: 2 cấp
//   bond    thân mỗi ngày: base khi có chỗ ngủ, mỗi cấp đồ dùng thêm perGear, hạt cao cấp thêm premium; vuốt +pet mỗi ngày
//   Sang    mỗi con +each, mỗi cấp đồ dùng +1 (kể cả hạt cao cấp), kỹ năng fx 'sang'
// Tình huống 'nha-…' về thú cưng ở cuối file (đẩy vào DTC.data.situations).
const MOUSE = { at: 50, name: 'Bắt chuột', text: 'Nhà hết chuột cắn dây điện.', fx: 'mouse' };
const GUARD = { at: 50, name: 'Giữ nhà', text: 'Có người lạ là sủa: có trộm dễ bắt hơn (+25%).', fx: 'guard' };
DTC.data.pets = {
  kinds: {
    // ----- Mèo -----
    'meo-cam': {
      name: 'Mèo cam hẻm', kind: 'meo', price: 0, food: 200000, tier: 0, bond: 10,
      note: 'Bé mèo hoang trong xóm Hoa Sứ, hay nằm trên yên xe. Không bán, chờ nó theo về.',
      names: ['Mướp', 'Cam', 'Bông', 'Mỡ', 'Su', 'Bơ', 'Lu', 'Nghệ'],
      skills: [MOUSE, { at: 100, name: 'Béo tròn', text: '+5 Sang (ai thấy cũng muốn ôm).', fx: 'sang', v: 5 }],
      look: { pattern: 'tabby', fat100: true, fur: '#ec9a45', light: '#f8bd6c', dark: '#cc7430', mark: '#c2622a', belly: '#fde6c2', bellyDark: '#efc996', line: '#7e3f1a', eye: '#3a2a1e' },
    },
    'meo-ta': {
      name: 'Mèo ta mướp', kind: 'meo', price: 300000, food: 200000, tier: 0, bond: 15,
      note: 'Mèo ta lông mướp xám nâu, khoẻ, lanh, bắt chuột giỏi. Mua ở chợ chim cuối tuần.',
      names: ['Mướp', 'Mun Xám', 'Tiêu', 'Sóc', 'Bin', 'Cò'],
      skills: [MOUSE, { at: 100, name: 'Mèo xóm', text: 'Đi chơi khắp xóm, con nít ai cũng biết: Thân xóm +1 mỗi tháng (tới 60).', fx: 'xom', cap: 60 }],
      look: { pattern: 'tabby', fur: '#9a8a74', light: '#b9aa90', dark: '#7a6b58', mark: '#4e4236', belly: '#ece2cf', bellyDark: '#d4c6ad', line: '#3e3428', eye: '#3a5a2a' },
    },
    'meo-tam-the': {
      name: 'Mèo tam thể', kind: 'meo', price: 500000, food: 200000, tier: 0, bond: 15, female: true,
      note: 'Ba màu trắng, cam, đen. Người xưa nói mèo tam thể đem lộc vô nhà.',
      names: ['Tam', 'Lộc', 'Bé Ba', 'Kẹo', 'Mận', 'Na'],
      skills: [MOUSE, { at: 100, name: 'Mèo lộc', text: 'Đem lộc vô nhà: +4 Sang.', fx: 'sang', v: 4 }],
      look: { pattern: 'calico', fur: '#f2ede4', light: '#ffffff', dark: '#d8cfc0', mark: '#d8cfc0', belly: '#ffffff', bellyDark: '#e6dfd2', line: '#5a4636', eye: '#4a6a2a',
        orange: ['#f6b46a', '#e8913a', '#c8702a'], black: ['#5a5058', '#3a3340', '#2a2430'] },
    },
    'meo-xiem': {
      name: 'Mèo Xiêm', kind: 'meo', price: 4000000, food: 250000, tier: 0, bond: 20,
      note: 'Mèo tây mặt nạ nâu, mắt xanh, hay “nói chuyện” với chủ.',
      names: ['Xiêm', 'Mocha', 'Sữa', 'Cà Phê', 'Bông Gòn', 'Su Su'],
      skills: [MOUSE, { at: 100, name: 'Lanh lợi', text: 'Ai tới nhà cũng khen: +6 Sang.', fx: 'sang', v: 6 }],
      look: { pattern: 'point', fur: '#f1e4cc', light: '#fbf3e2', dark: '#dccaa8', mark: '#dccaa8', belly: '#fbf5ea', bellyDark: '#e8dcc4', line: '#4a3426', eye: '#3a7ad0',
        pt: ['#8a6448', '#6a4a34', '#4e3424'] },
    },
    'meo-anh': {
      name: 'Mèo Anh lông ngắn', kind: 'meo', price: 8000000, food: 300000, tier: 0, bond: 20,
      note: 'Mèo xám xanh mặt tròn, hiền, lười. Mua ở tiệm thú cưng.',
      names: ['Xám', 'Mochi', 'Khói', 'Bé Bự', 'Tròn', 'Bạc'],
      skills: [MOUSE, { at: 100, name: 'Mèo tiếp khách', text: '+6 Sang. Tiệc ở nhà mỗi khách +1 vui (tiệc có ở bước sau).', fx: 'sang', v: 6 }],
      look: { pattern: 'solid', fluffy: true, fur: '#8e9aac', light: '#b0bccc', dark: '#717d90', mark: '#7a8698', belly: '#c4ccd8', bellyDark: '#a9b3c2', line: '#454d5e', eye: '#d98a2b' },
    },
    'meo-ba-tu': {
      name: 'Mèo Ba Tư', kind: 'meo', price: 12000000, food: 400000, tier: 0, bond: 15,
      note: 'Lông trắng dài, mặt tịt, chỉ thích nằm. Không bắt chuột đâu.',
      names: ['Tuyết', 'Bông', 'Công Chúa', 'Mây', 'Kem', 'Mỹ Nhân'],
      skills: [{ at: 50, name: 'Ngồi kiểng', text: 'Nằm đâu đẹp đó: +5 Sang.', fx: 'sang', v: 5 }, { at: 100, name: 'Hoa hậu xóm', text: '+10 Sang.', fx: 'sang', v: 10 }],
      look: { pattern: 'solid', fluffy: true, fur: '#f4f1ec', light: '#ffffff', dark: '#dcd6cc', mark: '#dcd6cc', belly: '#ffffff', bellyDark: '#ebe6dc', line: '#7a6e68', eye: '#c96a2a' },
    },
    'meo-ai-cap': {
      name: 'Mèo Ai Cập không lông', kind: 'meo', price: 25000000, food: 400000, tier: 0, bond: 20,
      note: 'Không có lông, da hồng nhăn nheo, mùa lạnh phải mặc áo. Dân chơi mèo mới nuôi.',
      names: ['Pharaoh', 'Hồng', 'Nhăn', 'Sphinx', 'Đậu', 'Bé Hói'],
      skills: [MOUSE, { at: 100, name: 'Dân chơi', text: 'Cả xóm kéo qua coi: +15 Sang.', fx: 'sang', v: 15 }],
      look: { pattern: 'bald', fur: '#e8b8a8', light: '#f6d2c4', dark: '#cc9686', mark: '#cc9686', belly: '#f3cbbd', bellyDark: '#dfae9e', line: '#7a4a42', eye: '#4a9a4a' },
    },
    // ----- Chó -----
    'cho-ta': {
      name: 'Chó ta vàng', kind: 'cho', price: 500000, food: 300000, tier: 0, bond: 15,
      note: 'Chó cỏ lông vàng, khôn, trung thành, ăn gì cũng được.',
      names: ['Vàng', 'Lu', 'Mực Vàng', 'Ki', 'Bi', 'Phốc'],
      skills: [GUARD, { at: 100, name: 'Đi dạo xóm', text: 'Chiều dắt đi một vòng xóm: Thân xóm +1 mỗi tháng (tới 60).', fx: 'xom', cap: 60 }],
      look: { ears: 'up', tail: 'curl', size: 'm', pattern: 'solid', fur: '#d8a24e', light: '#eec478', dark: '#b07c34', mark: '#b07c34', belly: '#f6e2b6', bellyDark: '#e2c88e', line: '#6a4420', eye: '#2b2433', nose: '#2b2433' },
    },
    'cho-muc': {
      name: 'Chó mực', kind: 'cho', price: 500000, food: 300000, tier: 0, bond: 15,
      note: 'Chó ta đen tuyền. Ông bà nói chó mực giữ nhà, đem may.',
      names: ['Mực', 'Mun', 'Đen', 'Than', 'Bóng Đêm', 'Sô'],
      skills: [GUARD, { at: 100, name: 'Chó mực giữ của', text: '+4 Sang.', fx: 'sang', v: 4 }],
      look: { ears: 'up', tail: 'curl', size: 'm', pattern: 'solid', fur: '#3e3a44', light: '#5a5662', dark: '#2a2630', mark: '#2a2630', belly: '#4e4a56', bellyDark: '#3e3a44', line: '#1a1820', eye: '#e8c45a', nose: '#14121a' },
    },
    'cho-van': {
      name: 'Chó vện', kind: 'cho', price: 700000, food: 300000, tier: 0, bond: 15,
      note: 'Chó ta lông vằn như cọp, dữ với người lạ, hiền với chủ.',
      names: ['Vện', 'Cọp', 'Hổ', 'Vằn', 'Ken', 'Rex'],
      skills: [GUARD, { at: 100, name: 'Hổ con', text: 'Trộm nhìn là sợ: +3 Sang.', fx: 'sang', v: 3 }],
      look: { ears: 'up', tail: 'down', size: 'm', pattern: 'brindle', fur: '#a8784a', light: '#c4945e', dark: '#84582e', mark: '#4a3424', belly: '#e8d2ac', bellyDark: '#d0b688', line: '#3a2618', eye: '#2b2433', nose: '#2b2433' },
    },
    'cho-poodle': {
      name: 'Chó Poodle', kind: 'cho', price: 5000000, food: 400000, tier: 0, bond: 20,
      note: 'Lông xoăn màu nâu đỏ, nhỏ xíu, đi đâu cũng có người khen cưng.',
      names: ['Bông', 'Xù', 'Mochi', 'Kem', 'Lucky', 'Bé Mập'],
      skills: [{ at: 50, name: 'Cưng xỉu', text: 'Con nít trong xóm hay ghé chơi: Thân xóm +1 mỗi tháng (tới 70).', fx: 'xom', cap: 70 }, { at: 100, name: 'Cún kiểng', text: '+6 Sang.', fx: 'sang', v: 6 }],
      look: { ears: 'flop', tail: 'pom', size: 's', pattern: 'curly', fur: '#c4703e', light: '#de8e58', dark: '#a0542a', mark: '#a0542a', belly: '#d88a56', bellyDark: '#b86a3a', line: '#5a2c14', eye: '#2b2433', nose: '#2b2433' },
    },
    'cho-corgi': {
      name: 'Chó Corgi', kind: 'cho', price: 15000000, food: 500000, tier: 0, bond: 20,
      note: 'Chân ngắn, mông tròn, tai to. Đi lạch bạch cả xóm cười.',
      names: ['Mông', 'Bánh Mì', 'Corgi', 'Lạch Bạch', 'Bơ', 'Tôm'],
      skills: [{ at: 50, name: 'Dắt dạo xóm', text: 'Ai cũng ra nựng: Thân xóm +1 mỗi tháng (tới 70).', fx: 'xom', cap: 70 }, { at: 100, name: 'Ngôi sao xóm', text: '+8 Sang. Tiệc ở nhà mỗi khách +1 vui (bước sau).', fx: 'sang', v: 8 }],
      look: { ears: 'up', tail: 'stub', size: 's', legs: 1, w: 12, pattern: 'blaze', fur: '#e0903e', light: '#f2ae5e', dark: '#bc7028', mark: '#bc7028', belly: '#fbf3e6', bellyDark: '#e8dcc8', line: '#6a3a18', eye: '#2b2433', nose: '#2b2433' },
    },
    'cho-husky': {
      name: 'Chó Husky', kind: 'cho', price: 18000000, food: 700000, tier: 1, bond: 15,
      note: 'Sói tuyết mắt xanh, ngáo ngơ, hay hú. Chó to, cần nhà sửa lại cho rộng.',
      names: ['Ngáo', 'Sói', 'Bông Tuyết', 'Max', 'Alaska', 'Lu'],
      skills: [{ at: 50, name: 'Ngáo', text: 'Hàng xóm coi nó làm trò: Thân xóm +1 mỗi tháng (tới 70).', fx: 'xom', cap: 70 }, { at: 100, name: 'Sói tuyết', text: '+10 Sang.', fx: 'sang', v: 10 }],
      look: { ears: 'up', tail: 'curl', size: 'l', pattern: 'mask', fur: '#7c8494', light: '#98a0ae', dark: '#5e6674', mark: '#5e6674', belly: '#f2f2f4', bellyDark: '#d8dade', line: '#323844', eye: '#5ab0ec', nose: '#2b2433' },
    },
    'cho-golden': {
      name: 'Chó Golden', kind: 'cho', price: 22000000, food: 800000, tier: 1, bond: 25,
      note: 'Lông vàng óng, hiền nhất hệ mặt trời, ai cũng thương. Chó to, cần nhà sửa lại.',
      names: ['Vàng', 'Mật Ong', 'Sunny', 'Lúa', 'Bơ', 'Goldie'],
      skills: [{ at: 50, name: 'Ai cũng thương', text: 'Thân xóm +1 mỗi tháng (tới 80).', fx: 'xom', cap: 80 }, { at: 100, name: 'Chó vàng nhà giàu', text: '+12 Sang.', fx: 'sang', v: 12 }],
      look: { ears: 'flop', tail: 'feather', size: 'l', pattern: 'solid', fur: '#e2ac5a', light: '#f4c87e', dark: '#c08a3a', mark: '#c08a3a', belly: '#f6d89c', bellyDark: '#e8c27a', line: '#6e4a1e', eye: '#2b2433', nose: '#2b2433' },
    },
    'cho-becgie': {
      name: 'Chó Becgie', kind: 'cho', price: 12000000, food: 800000, tier: 2, bond: 15,
      note: 'Chó nghiệp vụ lưng đen, giữ nhà số một. Cần nhà phố có sân.',
      names: ['Rex', 'Ki', 'Lucky', 'Cảnh Sát', 'Bin', 'Ben'],
      skills: [GUARD, { at: 100, name: 'Chó nghiệp vụ', text: '+8 Sang, trộm không dám bén mảng.', fx: 'sang', v: 8 }],
      look: { ears: 'up', tail: 'down', size: 'l', pattern: 'saddle', fur: '#c88a4a', light: '#dea466', dark: '#a46a30', mark: '#a46a30', belly: '#e2b47a', bellyDark: '#c8945a', line: '#3a2414', eye: '#2b2433', nose: '#1a1418',
        x: ['#4a4048', '#2e2830', '#1e1a20'] },
    },
    // ----- Chim -----
    'yen-phung': {
      name: 'Yến phụng', kind: 'chim', price: 200000, food: 50000, tier: 0, bond: 10,
      note: 'Chim nhỏ xanh lá đuôi dài, kêu ríu rít cả ngày. Mua kèm lồng tre.',
      names: ['Xanh', 'Ríu Rít', 'Chíp', 'Lá', 'Kiwi', 'Bé Nhỏ'],
      skills: [{ at: 50, name: 'Ríu rít', text: 'Sáng nào cũng kêu ríu rít.', fx: 'sing' }, { at: 100, name: 'Chim cảnh', text: '+3 Sang.', fx: 'sang', v: 3 }],
      look: { fur: '#6cc04a', belly: '#c6ec5a', line: '#2e5a24', crest: null, cheek: '#3a6ad0', beak: '#e8c45a', tail: '#3a7ad0', head: '#f2e65a' },
    },
    'chao-mao': {
      name: 'Chim chào mào', kind: 'chim', price: 1500000, food: 100000, tier: 0, bond: 10,
      note: 'Mua kèm lồng tre. Sáng hót, chiều ông Tám hay rủ ra quán cà phê chim.',
      names: ['Mào Đỏ', 'Tí', 'Hót Hay', 'Sáo Nhỏ', 'Đỏ Đít', 'Ca Sĩ'],
      skills: [{ at: 50, name: 'Hót sáng', text: 'Sáng nào cũng hót, cả xóm nghe.', fx: 'sing' }, { at: 100, name: 'Chim lửa', text: 'Đi thi với ông Tám dễ thắng hơn nhiều.', fx: 'contest' }],
      look: { fur: '#7a5a42', belly: '#efe6d6', line: '#3a2a22', crest: '#2b2226', cheek: '#e5534b', beak: '#3a3340', tail: '#e5534b', head: '#4a3a32' },
    },
    'sao-noi': {
      name: 'Sáo nói', kind: 'chim', price: 3000000, food: 150000, tier: 0, bond: 10,
      note: 'Sáo đen mỏ vàng, dạy lâu thì biết nói vài câu.',
      names: ['Sáo', 'Mỏ Vàng', 'Nói Nhiều', 'Đen', 'Lém', 'Tèo'],
      skills: [{ at: 50, name: 'Biết nói', text: 'Bấm vào lồng là nó nói một câu.', fx: 'talk' }, { at: 100, name: 'Sáo lém', text: 'Nói chuyện với hàng xóm: Thân xóm +1 mỗi tháng (tới 60).', fx: 'xom', cap: 60 }],
      look: { fur: '#2e2a34', belly: '#4a4652', line: '#141218', crest: '#2e2a34', cheek: '#f2c94c', beak: '#f2b705', tail: '#2e2a34', head: '#2e2a34' },
    },
    'vet-xam': {
      name: 'Vẹt xám', kind: 'chim', price: 20000000, food: 200000, tier: 0, bond: 15,
      note: 'Vẹt xám đuôi đỏ, khôn như con nít 5 tuổi, nói được cả câu dài.',
      names: ['Vẹt', 'Giáo Sư', 'Mỏ Cong', 'Xám', 'Nói Hoài', 'Ông Cụ'],
      skills: [{ at: 50, name: 'Biết nói', text: 'Bấm vào lồng là nó nói một câu (câu hot trend).', fx: 'talk' }, { at: 100, name: 'Vẹt tiếp khách', text: '+10 Sang. Tiệc ở nhà mỗi khách +1 vui (bước sau).', fx: 'sang', v: 10 }],
      look: { big: true, fur: '#8e949e', belly: '#a8aeb8', line: '#3a3e48', crest: null, cheek: '#f4f4f4', beak: '#2b2b33', tail: '#d9443c', head: '#a8aeb8' },
    },
    // ----- Thỏ, rùa (Bước 3): ở góc sân trước nhà, chuồng thỏ bên trái, chậu rùa bên phải -----
    'tho': {
      name: 'Thỏ', kind: 'nho', price: 1000000, food: 100000, tier: 0, bond: 15,
      note: 'Thỏ trắng tai dài, mũi nhóp nhép. Con nít trong xóm mê lắm.',
      names: ['Bông', 'Tuyết', 'Mochi', 'Cà Rốt', 'Bánh Bao', 'Sữa'],
      skills: [{ at: 50, name: 'Bạn con nít', text: 'Con nít trong xóm ghé chơi với thỏ: Thân xóm +1 mỗi tháng (tới 70).', fx: 'xom', cap: 70 },
        { at: 100, name: 'Thỏ mập', text: '+3 Sang.', fx: 'sang', v: 3 }],
      look: { fur: '#f4f1ea', light: '#ffffff', dark: '#d8d2c4', line: '#7a6a62', ear: '#f2b8c0', eye: '#c8443a', nose: '#e88a9a' },
    },
    'rua': {
      name: 'Rùa', kind: 'nho', price: 0, food: 0, tier: 0, bond: 30, gearSet: 'rua',
      note: 'Bà Chín nuôi mấy chục năm, cho khi Thân xóm từ 60. Không bán.',
      names: ['Cụ Rùa', 'Thọ', 'Chậm', 'Ông Già', 'Lì Xì', 'Đá'],
      skills: [{ at: 50, name: 'Sống lâu', text: 'Không làm gì hết, chỉ sống lâu. “Rùa ơi, mày bao nhiêu tuổi rồi?”', fx: 'none' },
        { at: 100, name: 'Rùa thọ', text: 'Nuôi rùa thọ là điềm lành: +4 Sang.', fx: 'sang', v: 4 }],
      look: { shell: '#7a8a4a', light: '#9aab5e', dark: '#5a6a34', skin: '#a8a070', line: '#3a3a22', eye: '#1a1418' },
    },
    // ----- Cá (Bước 5C): koi ở hồ ngoài sân (v-ho cấp 3), cá rồng ở bể phòng khách (pk-ca cấp 3). need: món nhà cần có -----
    'ca-koi': {
      name: 'Cá koi (đàn 5 con)', kind: 'ca', price: 10000000, food: 300000, tier: 2, bond: 20, need: { id: 'v-ho', lv: 3, name: 'hồ koi có lọc' },
      note: 'Koi Nhật trắng đỏ, bơi lững lờ trong hồ ngoài sân. Người ta nói nuôi koi là hút tài lộc.',
      names: ['Đàn Koi', 'Cá Chép Nhật', 'Lộc Phát', 'Đàn Đỏ', 'Hồng Phúc', 'Koi Nhà'],
      skills: [{ at: 50, name: 'Phong thuỷ', text: 'Bà Chín nói: “Hồ có koi là tiền vô như nước.” +5 Sang.', fx: 'sang', v: 5 },
        { at: 100, name: 'Hàng xóm ghé ngắm', text: 'Hồ koi lớn có thác nước (cấp 4) thì hàng xóm ghé ngắm: Thân xóm +1 mỗi tháng (tới 80).', fx: 'xom', cap: 80, need: { id: 'v-ho', lv: 4 } }],
      look: { body: '#f8f4ec', spot: '#e8502a', spot2: '#2b2226', fin: '#f0a080' },
    },
    'ca-rong': {
      name: 'Cá rồng đỏ', kind: 'ca', price: 60000000, food: 400000, tier: 3, bond: 15, need: { id: 'pk-ca', lv: 3, name: 'bể cá lớn âm tường' },
      note: 'Cá rồng huyết long vảy đỏ ánh kim, bơi một mình trong bể lớn phòng khách. Dân chơi mới nuôi.',
      names: ['Huyết Long', 'Rồng Đỏ', 'Kim Long', 'Đại Ca', 'Hoả Long', 'Phát Tài'],
      skills: [{ at: 50, name: 'Dân chơi', text: 'Khách tới nhà ai cũng ngó bể cá: +15 Sang.', fx: 'sang', v: 15 },
        { at: 100, name: 'Rồng vàng lên', text: 'Vảy đỏ rực như lửa, đỉnh nóc kịch trần: +10 Sang.', fx: 'sang', v: 10 }],
      look: { body: '#d84a3a', light: '#f8a080', dark: '#8a2a22', fin: '#e8702a' },
    },
  },
  // Chỗ trong nhà cũ cho từng loại (2 góc mèo, 2 chuồng chó ngoài sân, 2 lồng chim). Nhà mới ở bước sau thì thêm chỗ.
  slots: { meo: { n: 2, word: 'con mèo' }, cho: { n: 2, word: 'con chó' }, chim: { n: 2, word: 'lồng chim' }, nho: { n: 2, word: 'thỏ / rùa' }, ca: { n: 2, word: 'hồ / bể cá' } },
  // Thứ tự tab trong bảng Thú cưng
  types: [{ id: 'meo', name: 'Mèo' }, { id: 'cho', name: 'Chó' }, { id: 'chim', name: 'Chim' }, { id: 'nho', name: 'Thỏ, rùa' }, { id: 'ca', name: 'Cá' }],
  // Câu sáo / vẹt nói khi bấm (kỹ năng 'talk'), có câu hot trend
  talk: ['Chào chủ trọ!', 'Đóng tiền phòng chưa?', 'Alo alo!', 'Ét o ét!', 'Khum!', 'Một hai ba dô!', 'Đỉnh nóc kịch trần!', 'Cô Ba ơi!', 'Ăn cơm chưa?', 'Còn cái nịt!'],

  gear: {
    meo: {
      bed: { name: 'Chỗ ngủ', lv: [{ name: 'Ngủ ké đống quần áo' }, { name: 'Nệm vải', price: 200000 }, { name: 'Ổ nệm có mái', price: 1500000 }, { name: 'Nhà gỗ cho mèo', price: 6000000 }] },
      toy: { name: 'Đồ chơi', lv: [{ name: 'Không có' }, { name: 'Cần câu mèo', price: 100000 }, { name: 'Cây cào móng', price: 800000 }, { name: 'Nhà cây mèo 5 tầng', price: 3000000 }] },
      wear: { name: 'Đồ đeo', lv: [{ name: 'Không có' }, { name: 'Vòng cổ chuông', price: 100000 }, { name: 'Áo len nhỏ', price: 500000 }, { name: 'Vòng có thẻ tên khắc', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cơm trộn cá' }, { name: 'Hạt cao cấp', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    cho: {
      bed: { name: 'Chỗ ngủ', lv: [{ name: 'Nằm đất' }, { name: 'Ổ nệm', price: 300000 }, { name: 'Chuồng gỗ', price: 2000000 }, { name: 'Nhà gỗ mái ngói', price: 7000000 }] },
      toy: { name: 'Đồ chơi', lv: [{ name: 'Không có' }, { name: 'Bóng cao su', price: 100000 }, { name: 'Xương gặm', price: 500000 }, { name: 'Bộ kéo co + bóng ném', price: 2500000 }] },
      wear: { name: 'Đồ đeo', lv: [{ name: 'Không có' }, { name: 'Vòng cổ da', price: 150000 }, { name: 'Áo thun nhỏ', price: 500000 }, { name: 'Vòng có thẻ tên khắc', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cơm trộn' }, { name: 'Hạt cao cấp', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    chim: {
      bed: { name: 'Lồng', lv: [{ name: 'Không có' }, { name: 'Lồng tre', price: 200000 }, { name: 'Lồng gỗ đẹp', price: 1500000 }, { name: 'Lồng chạm khắc', price: 6000000 }] },
      toy: { name: 'Cầu đậu', lv: [{ name: 'Một thanh tre' }, { name: 'Cầu đậu gỗ', price: 100000 }, { name: 'Cầu xích đu + gương', price: 800000 }, { name: 'Cầu tắm + cầu gỗ quý', price: 3000000 }] },
      wear: { name: 'Áo lồng', lv: [{ name: 'Không có' }, { name: 'Áo lồng vải', price: 100000 }, { name: 'Áo lồng thêu', price: 500000 }, { name: 'Áo lồng gấm', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cám chim' }, { name: 'Cám trứng + sâu', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    nho: {
      bed: { name: 'Chuồng', lv: [{ name: 'Thùng giấy' }, { name: 'Chuồng lưới', price: 200000 }, { name: 'Chuồng gỗ hai tầng', price: 1000000 }, { name: 'Nhà gỗ có sân cỏ', price: 4000000 }] },
      toy: { name: 'Đồ chơi', lv: [{ name: 'Không có' }, { name: 'Ống chui', price: 100000 }, { name: 'Cầu gỗ để nhảy', price: 600000 }, { name: 'Vườn cỏ mini', price: 2000000 }] },
      wear: { name: 'Đồ đeo', lv: [{ name: 'Không có' }, { name: 'Nơ cổ', price: 100000 }, { name: 'Áo nhỏ', price: 400000 }, { name: 'Vòng có thẻ tên khắc', price: 1500000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Rau cải' }, { name: 'Cỏ khô + hạt', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    // cá (koi, cá rồng): hồ / bể đã có lọc nên chỗ ở bắt đầu từ cấp 1
    ca: {
      bed: { name: 'Lọc nước', lv: [{ name: 'Không có' }, { name: 'Lọc có sẵn', price: 0 }, { name: 'Lọc vi sinh', price: 3000000 }, { name: 'Lọc tràn + đèn UV', price: 10000000 }] },
      toy: { name: 'Trang trí', lv: [{ name: 'Không có' }, { name: 'Đá cuội', price: 300000 }, { name: 'Cây thuỷ sinh, lũa', price: 2000000 }, { name: 'Đèn LED đổi màu', price: 6000000 }] },
      wear: { name: 'Chăm sóc', lv: [{ name: 'Không có' }, { name: 'Muối, men vi sinh', price: 200000 }, { name: 'Máy sục oxy', price: 1500000 }, { name: 'Bác sĩ cá tới khám', price: 5000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Cám cá' }, { name: 'Cám tăng màu', price: 0, note: 'Tiền ăn × 2, thân +1 mỗi ngày' }] },
    },
    // rùa dùng bộ riêng (kinds.rua.gearSet)
    rua: {
      bed: { name: 'Chỗ ở', lv: [{ name: 'Thau nhựa' }, { name: 'Bể kính', price: 300000 }, { name: 'Bể có đảo phơi nắng', price: 1500000 }, { name: 'Hồ đá mini', price: 5000000 }] },
      toy: { name: 'Trang trí', lv: [{ name: 'Không có' }, { name: 'Đá cuội', price: 50000 }, { name: 'Cây thuỷ sinh', price: 400000 }, { name: 'Lâu đài mini', price: 1500000 }] },
      wear: { name: 'Đèn', lv: [{ name: 'Không có' }, { name: 'Đèn sưởi', price: 200000 }, { name: 'Đèn UV', price: 800000 }, { name: 'Đèn UV + máy lọc', price: 2000000 }] },
      food: { name: 'Thức ăn', lv: [{ name: 'Rau, cơm' }, { name: 'Cám rùa + tôm khô', price: 0, note: 'Thân +1 mỗi ngày' }] },
    },
  },
  gearSlots: ['bed', 'toy', 'wear', 'food'],

  bond: { base: 2, perGear: 0.5, premium: 1, pet: 5, max: 100 },
  sang: { each: 5 },
  spay: 1000000,                       // triệt sản (mèo, chó cái)
  mouse: { chance: 0.15 },             // mỗi tháng nhà cũ bị chuột cắn dây điện (chưa có mèo thân ≥ 50)
  contest: { every: 3, cost: 50000, base: 0.2, perBond: 0.006, win: 4, lose: 1 },   // thi chim với ông Tám: mỗi quý

  // Gửi bà Chín nuôi giùm (KICH-BAN-THU-CUNG.md Bước A): tối đa max con, phí mỗi tháng = tiền ăn + fee, thân tụt bondDrop / tháng
  //   (không dưới bondFloor), vuốt từ xa +visit mỗi ngày, gửi remindAfter tháng chưa ghé thì bà nhắn. Cá không gửi được.
  foster: { max: 6, fee: 100000, bondDrop: 2, bondFloor: 20, visit: 3, remindAfter: 3, no: ['ca'] },
  // Cho đi: người nhận theo loài (không lấy tiền; Thân xóm +xom; đồ dùng bán ve chai như đồ nhà)
  give: {
    xom: 1,
    to: { meo: 'baChin', nho: 'baChin', cho: 'anhLoc', chim: 'ongTam', ca: 'chua' },
    who: { baChin: 'bà Chín', anhLoc: 'anh Lộc', ongTam: 'ông Tám', chua: 'chùa đầu xóm' },
    ask: 'Cho {ten} cho {ai}? Cho rồi là không lấy lại được.',
    askCa: 'Đem {ten} lên thả hồ ở chùa đầu xóm? Thả rồi là không lấy lại được.',
    askClose: '{ten} quen hơi con rồi đó, thân tới {than}. Cho {ai} thiệt hả?',
    askCam: 'Bé mèo cam tự theo về nhà mình đó con. Cho {ai} rồi là nó không về nữa đâu. Chắc chưa?',
    done: '{Ai} nhận nuôi {ten}. Thỉnh thoảng con ghé thăm nó nghen. (Thân xóm +1)',
    doneCa: 'Thả {ten} xuống hồ chùa, sư thầy cảm ơn. (Thân xóm +1)',
  },
  fosterLines: {
    send: 'Bà Chín ôm {ten} qua nhà: “Để bà nuôi cho, lúc nào rảnh qua thăm nó nghen.”',
    bring: 'Bà Chín dắt {ten} trả về: “Nó nhớ nhà quá trời!”',
    visit: ['{ten} nghe tiếng mình là chạy ra liền.', '{ten} nằm phơi nắng trước hiên nhà bà Chín, thấy mình là dụi đầu.', 'Bà Chín khoe: “{ten} ăn khoẻ lắm!”'],
    remind: 'Bà Chín nhắn: “{ten} nhớ con lắm, rảnh ghé thăm nó nghen.”',
  },

  // Sổ thú cưng (Bước B1): gợi ý cách có loài chưa nuôi (không ghi thì tự ghép giá + cấp nhà + đồ cần), sao theo thân cao nhất từng có
  book: {
    hint: {
      'meo-cam': 'Không bán. Bé mèo hoang hay nằm trên yên xe trong xóm, một bữa nó theo về.',
      'rua': 'Không bán. Thân xóm từ 60 thì bà Chín có quà cho.',
    },
    stars: ['Chưa nuôi', 'Đã nuôi', 'Thân 50', 'Thân 100'],
  },

  // Con nhỏ (Bước B3): mèo, chó, thỏ mới về là con nhỏ months tháng: hình nhỏ, chạy lăng xăng (busy: nhân thời gian đứng một chỗ),
  //   thân mỗi ngày × gain, chưa có kỹ năng (lớn rồi mới mở). Đủ tháng thì lớn (đầu tháng), có câu khen. Chim, cá, rùa mua về là lớn.
  baby: { months: 2, gain: 1.5, busy: 0.5, types: ['meo', 'cho'], kinds: ['tho'],
    grow: {
      meo: ['{ten} lớn bộn rồi, bà Chín đi ngang khen: “Bữa mới đem về bé xíu à!”', '{ten} hết là mèo con rồi, giờ nhảy lên nóc tủ ngon ơ.'],
      cho: ['{ten} lớn phổng, sủa ra dáng chó giữ nhà rồi nha.', 'Anh Lộc đi ngang: “Ủa con chó nhỏ xíu bữa hổm đó hả? Lớn dữ!”'],
      nho: ['{ten} lớn rồi, tai dài thòng, nhảy tưng tưng cả sân.'],
    },
    away: 'Bà Chín nhắn: “{ten} lớn rồi nghen con, ghé coi nó nè!”',
  },

  // Đồ theo mùa (Bước B2): mua một lần cho từng con, tới mùa thì tự mặc (năm sau cũng vậy). months: tháng ngoài đời (Clock.month).
  //   Mèo, chó, thỏ mặc trên người; chim thì trang trí lồng (bird). Rùa, cá không có.
  //   Đang mặc trong mùa: Sang +sang mỗi con; đầu mùa mặc lên thì thân +bond (một lần mỗi mùa).
  //   Tháng trùng mùa (Trung thu tháng 9 nằm trong mùa mưa): con có cả hai thì mặc món đứng trước trong danh sách.
  seasonWear: {
    sang: 1, bond: 3,
    no: ['rua', 'ca'],
    list: [
      { id: 'tet', name: 'Khăn đỏ Tết', bird: 'Câu đối đỏ treo lồng', months: [1, 2], price: 200000, season: 'Tết',
        on: '{ten} quàng khăn đỏ đón Tết, ai đi ngang cũng lì xì một câu khen.' },
      { id: 'trungthu', name: 'Lồng đèn Trung thu', bird: 'Lồng đèn nhỏ treo cạnh lồng', months: [9], price: 100000, season: 'Trung thu',
        on: '{ten} ngậm cái lồng đèn ông sao, con nít trong xóm chạy theo coi.' },
      { id: 'noel', name: 'Mũ Noel', bird: 'Nơ đỏ trên nóc lồng', months: [12], price: 150000, season: 'Noel',
        on: '{ten} đội mũ Noel, chụp hình đăng lên ai cũng thả tim.' },
      { id: 'mua', name: 'Áo mưa vàng', bird: 'Áo lồng ni lông', months: [6, 7, 8, 9, 10], price: 150000, season: 'mùa mưa',
        on: '{ten} mặc áo mưa vàng đi lon ton ngoài mưa, khỏi ướt lông.' },
    ],
  },

  // Lời khi vuốt / chơi (bấm vào thú cưng trong cảnh), {ten} = tên
  petLines: {
    meo: ['{ten} rên rừ rừ, lăn ra cho gãi bụng.', '{ten} cọ đầu vô tay, đuôi dựng đứng.', '{ten} vờn cần câu tới mệt.', '{ten} nằm ngửa, chân co chân duỗi.', '{ten} cắn yêu một cái rồi bỏ chạy.'],
    cho: ['{ten} vẫy đuôi tít mù, liếm tay liếm mặt.', '{ten} lăn ra cho gãi bụng.', '{ten} chạy đi lụm bóng về.', '{ten} nhảy chồm lên, mừng như mấy năm không gặp.', '{ten} gác cằm lên chân, nhìn chủ đắm đuối.'],
    nho: ['{ten} nhóp nhép mũi, gặm cọng rau.', '{ten} nhảy tưng tưng một vòng.', '{ten} nằm im cho vuốt lưng.', '{ten} dựng tai nghe ngóng.'],
    rua: ['{ten} thò đầu ra nhìn rồi rụt vô.', '“Rùa ơi, mày bao nhiêu tuổi rồi?” {ten} không trả lời.', '{ten} bò được… hai bước.', '{ten} phơi nắng, mắt lim dim.'],
    ca: ['{ten} trồi lên đớp mồi, nước văng lách tách.', '{ten} bơi lại gần tay, há miệng chờ ăn.', '{ten} quẫy đuôi một cái, vảy lấp lánh.', 'Rải nắm cám, {ten} tranh nhau đớp.'],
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
    id: 'nha-cho-con', face: 'anhLoc', title: 'Anh Lộc cho chó con', who: 'none', scheduled: true, deadline: 4,
    say: 'Anh Lộc ôm một bé chó vàng tròn vo qua cổng: “Con Vàng nhà anh đẻ bầy năm đứa, nuôi không xuể. Em nuôi giùm anh một đứa nha, chó ta giữ nhà giỏi lắm.”',
    choices: [
      { label: 'Nhận nuôi', effects: [{ pet: 'adopt', kind: 'cho-ta', ok: 'Bé chó được đặt tên {pet:moi} (đổi tên trong thẻ thú cưng). Anh Lộc mừng: “Có gì qua anh xin thuốc tẩy giun nha!” (Thân xóm +2) Mua cho nó cái ổ thì nó mới chịu thân.',
        full: 'Nhà chật rồi, anh Lộc đem cho nhà khác. “Không sao, lần sau Vàng đẻ anh để dành.”' }, { xom: 2 }], result: '' },
      { label: 'Thôi anh, em bận quá', lazy: true, effects: [], result: 'Anh Lộc gật đầu: “Ừ, để anh hỏi nhà khác.”' },
    ],
  },
  {
    id: 'nha-rua', face: 'baChin', title: 'Bà Chín cho con rùa', who: 'none', scheduled: true, deadline: 4,
    say: 'Bà Chín bưng thau nước qua, trong có con rùa mai rêu xanh: “Con rùa này bà nuôi từ hồi Cô Ba còn ở đây đó. Bà già rồi, con nuôi giùm bà. Nó ăn rau, ăn cơm, dễ lắm.”',
    choices: [
      { label: 'Dạ, con nuôi cho', effects: [{ pet: 'adopt', kind: 'rua', ok: 'Bà Chín cười: “Nó tên {pet:moi} đó, bà gọi quen rồi.” Rùa ở góc sân trước nhà. (Thân xóm +2)',
        full: 'Nhà chật rồi, bà Chín cười: “Thôi để bà nuôi, chừng nào trống chỗ bà đem qua.”' }, { xom: 2 }], result: '' },
      { label: 'Bà nuôi đi, con qua thăm', lazy: true, effects: [{ pet: 'ruaLater' }], result: 'Bà Chín gật gù: “Ừ, chừng nào con muốn thì nói bà.”' },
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
