// Báo góp ý Dãy Trọ Cô Ba qua Telegram — chạy trên Google Apps Script (script.google.com), miễn phí, không cần Firebase Blaze.
// Cách cài: docs/TELEGRAM.md. Dán cả file này vào Code.gs, file appsscript.json bên cạnh vào appsscript.json.
//   Cứ EVERY phút, kiemTra() hỏi Firestore (project day-6efc9, collection feedback) có góp ý nào mới hơn mốc LAST không,
//   có thì nhắn Telegram từng cái rồi dời mốc. Nhắn lỗi thì giữ mốc, lần sau gửi lại.
//   Token bot và mã chat để ở Project Settings → Script Properties (TELEGRAM_TOKEN, TELEGRAM_CHAT), không ghi trong code.
//   Quyền đọc Firestore: dùng chính tài khoản Google chạy script (phải là chủ / người quản lý project Firebase).

const PROJECT = 'day-6efc9';
const EVERY = 1;                    // phút (Apps Script cho 1, 5, 10, 15, 30); 1 phút ≈ 1.440 lần / ngày, vẫn trong mức miễn phí
const KIND = { loi: '🐞 Báo lỗi', y: '💡 Góp ý', khac: '💬 Khác', ungho: '☕ Đã ủng hộ' };
const FIELDS = ['kind', 'text', 'contact', 'v', 'ctx', 'uid', 'at'];   // không lấy 'save' (ván gửi kèm, có thể nặng gần 1 MB)

// ----- Chạy một lần sau khi dán code: hẹn giờ, đặt mốc (góp ý cũ không báo lại), nhắn thử -----
function caiDat() {
  for (const t of ScriptApp.getProjectTriggers()) if (t.getHandlerFunction() === 'kiemTra') ScriptApp.deleteTrigger(t);
  ScriptApp.newTrigger('kiemTra').timeBased().everyMinutes(EVERY).create();
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('LAST')) p.setProperty('LAST', new Date().toISOString());
  hoiFirestore(p.getProperty('LAST'));            // thử quyền đọc Firestore luôn: sai thì báo lỗi ngay lúc cài
  const ok = guiTelegram('✅ Đã nối Telegram với góp ý Dãy Trọ Cô Ba.\nCó góp ý mới là báo ở đây (trễ tối đa ' + EVERY + ' phút).');
  if (!ok) throw new Error('Không nhắn được Telegram: xem lại TELEGRAM_TOKEN, TELEGRAM_CHAT và đã bấm Start với bot chưa.');
}

// Tắt báo (xoá hẹn giờ)
function tatBao() {
  for (const t of ScriptApp.getProjectTriggers()) if (t.getHandlerFunction() === 'kiemTra') ScriptApp.deleteTrigger(t);
}

// ----- Mỗi EVERY phút -----
function kiemTra() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;                // lần trước chưa chạy xong
  try {
    const p = PropertiesService.getScriptProperties();
    const last = p.getProperty('LAST') || new Date().toISOString();
    for (const doc of hoiFirestore(last)) {
      const f = doc.fields || {}, at = f.at && f.at.timestampValue;
      if (!at) continue;
      if (!guiTelegram(soanTin(thuong(f), doc.name.split('/').pop()))) break;   // nhắn lỗi: giữ mốc, lần sau thử lại
      p.setProperty('LAST', at);
    }
  } finally {
    lock.releaseLock();
  }
}

// Góp ý mới hơn mốc last (tối đa 20 cái một lần, cũ trước)
function hoiFirestore(last) {
  const url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents:runQuery';
  const body = {
    structuredQuery: {
      select: { fields: FIELDS.map(x => ({ fieldPath: x })) },
      from: [{ collectionId: 'feedback' }],
      where: { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN', value: { timestampValue: last } } },
      orderBy: [{ field: { fieldPath: 'at' }, direction: 'ASCENDING' }],
      limit: 20,
    },
  };
  const res = UrlFetchApp.fetch(url, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
  });
  if (res.getResponseCode() !== 200) throw new Error('Firestore trả lỗi ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 500));
  return JSON.parse(res.getContentText()).filter(r => r.document).map(r => r.document);
}

function guiTelegram(text) {
  const p = PropertiesService.getScriptProperties(), token = p.getProperty('TELEGRAM_TOKEN'), chat = p.getProperty('TELEGRAM_CHAT');
  if (!token || !chat) throw new Error('Chưa điền TELEGRAM_TOKEN / TELEGRAM_CHAT trong Script Properties.');
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token.trim() + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat.trim(), text: text.slice(0, 4000), disable_web_page_preview: true }),
  });
  if (res.getResponseCode() !== 200) { console.error('Telegram trả lỗi ' + res.getResponseCode() + ': ' + res.getContentText()); return false; }
  return true;
}

// ----- Soạn tin -----
// Giá trị kiểu Firestore ({ stringValue: … }) → giá trị thường
function thuong(fields) {
  const v = x => {
    if (!x) return null;
    if ('stringValue' in x) return x.stringValue;
    if ('integerValue' in x) return Number(x.integerValue);
    if ('doubleValue' in x) return x.doubleValue;
    if ('booleanValue' in x) return x.booleanValue;
    if ('timestampValue' in x) return x.timestampValue;
    if ('mapValue' in x) return thuong(x.mapValue.fields || {});
    if ('arrayValue' in x) return (x.arrayValue.values || []).map(v);
    return null;
  };
  const o = {};
  for (const k in fields) o[k] = v(fields[k]);
  return o;
}

function soanTin(d, id) {
  let c = {};
  try { c = JSON.parse(d.ctx || '{}'); } catch (e) { /* ctx hỏng: bỏ qua */ }
  const tr = n => (typeof n === 'number' ? String(Math.round(n / 100000) / 10).replace('.', ',') + 'tr' : '?');
  const test = c.test || (c.host && c.host !== 'daytro.io.vn' && c.host !== 'www.daytro.io.vn');
  const L = [];
  L.push((KIND[d.kind] || '💬 ' + (d.kind || 'Góp ý')) + ' mới' + (test ? ' (máy thử: ' + (c.host || '?') + ')' : ''));
  L.push('');
  L.push(String(d.text || '(trống)').slice(0, 1500));
  L.push('');
  if (d.contact) L.push('📮 Liên hệ: ' + d.contact);
  const where = [];
  if (d.v || c.v) where.push('Bản ' + (d.v || c.v));
  if (c.ch) where.push('Chương ' + c.ch);
  if (c.month) where.push(c.month + (c.day ? ' ngày ' + c.day : ''));
  if (c.device) where.push(c.device);
  if (where.length) L.push('🎮 ' + where.join(' · '));
  if (c.money != null) L.push('💰 ' + tr(c.money) + (c.debt ? ' · nợ ' + tr(c.debt) : '') + (c.tenants ? ' · ' + c.tenants + ' phòng có người' : '') + (c.rep ? ' · ' + String(c.rep).replace('.', ',') + '★' : ''));
  if (c.title) L.push('📒 Gửi từ màn hình đầu');
  const errs = Array.isArray(c.errors) ? c.errors : [];
  if (errs.length) {
    const e = errs[errs.length - 1];
    L.push('⚠️ Lỗi gần nhất' + (errs.length > 1 ? ' (có ' + errs.length + ' lỗi)' : '') + ': ' + String(e.msg || e).slice(0, 300) + (e.where ? ' @ ' + String(e.where).slice(0, 160) : ''));
  }
  if (d.uid) L.push('👤 Đã đăng nhập Google');
  L.push('');
  L.push('Mở trong Firestore: https://console.firebase.google.com/project/' + PROJECT + '/firestore/databases/-default-/data/~2Ffeedback~2F' + id);
  return L.join('\n');
}

// Thử soạn tin (không cần Firestore): chạy hàm này, xem ở Nhật ký thực thi
function thuSoanTin() {
  console.log(soanTin({ kind: 'loi', text: 'bấm Đổi phòng không thấy gì', v: '0.5.0',
    ctx: JSON.stringify({ host: 'daytro.io.vn', ch: 3, month: 'Tháng 8', day: 3, money: 204800000, tenants: '8/9', rep: 3.6, device: 'iPhone / iPad' }) }, 'thu'));
}
