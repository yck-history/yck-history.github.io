/**
 * 歷史研習室（HKDSE History Lab）— 個人帳密登入、瀏覽紀錄追蹤與教師後台 API
 * 執行環境：Google Apps Script（綁定於 Google 試算表）
 *
 * 【首次設定步驟】
 * 1. 於「專案設定 → 指令碼屬性（Script Properties）」新增以下 3 個屬性：
 *    - PACK_PASSWORD          ：原有網站的班級共用密碼（用於登入成功後自動解密 data/packed.bin）
 *    - TEACHER_INIT_PASSWORD  ：預設教師帳號 teacher 的初始密碼（登入後可在後台修改）
 *    - TOKEN_SECRET           ：任意 32 字以上隨機字串（用於簽署登入憑證；若留空 setupSheets 會自動產生）
 * 2. 在編輯器上方函式選單選取 setupSheets 並按「執行」（首次執行請授予試算表權限）。
 * 3. 點選「部署 → 新增部署作業 → 類型選『網頁應用程式』」：
 *    - 執行身分：我（教師本人）
 *    - 誰可以存取：所有人（Anyone）
 * 4. 複製產生的「網頁應用程式網址（.../exec）」，填入網站的 auth-config.js 即可啟用！
 */

const SHEET_USERS = 'Users';
const SHEET_SESSIONS = 'SessionsLog';
const SHEET_ACTIVITY = 'ActivityLog';
const SHEET_QUIZ = 'QuizLog';
const SHEET_SUBS = 'Submissions';
const SHEET_ASSIGN = 'Assignments';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 小時
const MAX_HEARTBEAT_SEC = 600; // 單筆上報上限 10 分鐘，防止異常數值
const TZ = 'Asia/Hong_Kong';

const USERS_HEADERS = [
  'username', 'name', 'class_name', 'role', 'status',
  'pw_salt', 'pw_hash', 'token_version', 'created_at',
  'first_login', 'last_login', 'login_count', 'total_seconds', 'last_device', 'note'
];

const SESSIONS_HEADERS = [
  'session_id', 'username', 'name', 'class_name',
  'login_at', 'last_active_at', 'duration_sec', 'device', 'views_summary'
];

const ACTIVITY_HEADERS = [
  'timestamp', 'session_id', 'username', 'class_name',
  'module', 'item_id', 'item_title', 'duration_sec'
];

const QUIZ_HEADERS = [
  'record_id', 'timestamp', 'username', 'name', 'class_name',
  'mode', 'topic', 'score', 'total', 'pct', 'duration_sec', 'wrong_summary'
];

const SUBS_HEADERS = [
  'sub_id', 'timestamp', 'username', 'name', 'class_name',
  'question_id', 'question_title', 'word_count', 'auto_score', 'duration_sec', 'answer_text', 'auto_feedback'
];

const ASSIGN_HEADERS = [
  'assign_id', 'created_at', 'class_name', 'title',
  'mode', 'topic', 'min_pct', 'due_date', 'status', 'note', 'created_by'
];

// ============================================================================
// 一鍵初始化試算表與預設教師帳號
// ============================================================================
function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('請從 Google 試算表的「擴充功能 → Apps Script」開啟本指令碼。');
  }

  ensureSheet_(ss, SHEET_USERS, USERS_HEADERS, '#102d3a');
  ensureSheet_(ss, SHEET_SESSIONS, SESSIONS_HEADERS, '#167466');
  ensureSheet_(ss, SHEET_ACTIVITY, ACTIVITY_HEADERS, '#2c5870');
  ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');
  ensureSheet_(ss, SHEET_SUBS, SUBS_HEADERS, '#8a5205');
  ensureSheet_(ss, SHEET_ASSIGN, ASSIGN_HEADERS, '#4338ca');

  // 自動產生 TOKEN_SECRET（若尚未設定）
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN_SECRET')) {
    props.setProperty('TOKEN_SECRET', randomHex_(32));
  }

  // 若 Users 尚無任何 teacher 帳號，則自動建立預設教師帳號 "teacher"
  const usersSheet = ss.getSheetByName(SHEET_USERS);
  const rows = readTable_(usersSheet);
  const hasTeacher = rows.some(r => String(r.role).toLowerCase() === 'teacher');

  if (!hasTeacher) {
    const initPw = props.getProperty('TEACHER_INIT_PASSWORD');
    if (!initPw) {
      throw new Error('請先於「專案設定 → 指令碼屬性」設定 TEACHER_INIT_PASSWORD 後再執行 setupSheets()。');
    }
    const salt = randomHex_(16);
    const hash = hashPassword_(salt, initPw);
    const now = nowIso_();
    usersSheet.appendRow([
      'teacher', '教師管理員', 'TEACHER', 'teacher', 'active',
      salt, hash, 1, now,
      '', '', 0, 0, '', '系統初始化建立'
    ]);
  }

  if (!props.getProperty('PACK_PASSWORD')) {
    Logger.log('提醒：尚未設定指令碼屬性 PACK_PASSWORD（原有班級解密密碼），請務必補上以自動解密教材。');
  }

  Logger.log('初始化完成！已建立 Users / SessionsLog / ActivityLog 工作表。');
}

function ensureSheet_(ss, name, headers, headerColor) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    const range = sh.getRange(1, 1, 1, headers.length);
    range.setBackground(headerColor).setFontColor('#ffffff').setFontWeight('bold');
  }
  return sh;
}

// ============================================================================
// HTTP 入口（避免 CORS preflight：前端使用 text/plain 傳送 JSON）
// ============================================================================
function doGet() {
  const props = PropertiesService.getScriptProperties();
  return jsonOut_({
    ok: true,
    service: 'hkdse-history-lab-auth',
    configured: Boolean(props.getProperty('PACK_PASSWORD') && props.getProperty('TOKEN_SECRET')),
    serverTime: nowIso_()
  });
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = String(body.action || '').trim();

    switch (action) {
      case 'ping':
        return doGet();
      case 'login':
        return jsonOut_(handleLogin_(body));
      case 'resume':
        return jsonOut_(handleResume_(body));
      case 'heartbeat':
        return jsonOut_(handleHeartbeat_(body));
      case 'change_password':
        return jsonOut_(handleChangePassword_(body));
      case 'admin_list_users':
        return jsonOut_(handleAdminListUsers_(body));
      case 'admin_batch_create':
        return jsonOut_(handleAdminBatchCreate_(body));
      case 'admin_update_user':
        return jsonOut_(handleAdminUpdateUser_(body));
      case 'admin_reset_password':
        return jsonOut_(handleAdminResetPassword_(body));
      case 'admin_delete_users':
        return jsonOut_(handleAdminDeleteUsers_(body));
      case 'admin_stats':
        return jsonOut_(handleAdminStats_(body));
      case 'submit_quiz':
        return jsonOut_(handleSubmitQuiz_(body));
      case 'submit_answer':
        return jsonOut_(handleSubmitAnswer_(body));
      case 'my_records':
        return jsonOut_(handleMyRecords_(body));
      case 'admin_quiz_stats':
        return jsonOut_(handleAdminQuizStats_(body));
      case 'my_assignments':
        return jsonOut_(handleMyAssignments_(body));
      case 'admin_list_assignments':
        return jsonOut_(handleAdminListAssignments_(body));
      case 'admin_create_assignment':
        return jsonOut_(handleAdminCreateAssignment_(body));
      case 'admin_update_assignment':
        return jsonOut_(handleAdminUpdateAssignment_(body));
      default:
        return jsonOut_({ ok: false, error: 'UNKNOWN_ACTION', message: '不支援的操作類型。' });
    }
  } catch (err) {
    return jsonOut_({
      ok: false,
      error: 'SERVER_ERROR',
      message: String(err && err.message ? err.message : err)
    });
  }
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// 登入、續期、變更密碼
// ============================================================================
function handleLogin_(body) {
  const usernameInput = String(body.username || '').trim();
  const password = String(body.password || '');
  const device = truncate_(String(body.device || '未知裝置'), 80);

  if (!usernameInput || !password) {
    return { ok: false, error: 'MISSING_CREDENTIALS', message: '請輸入帳號及密碼。' };
  }

  const packKey = PropertiesService.getScriptProperties().getProperty('PACK_PASSWORD') || '';
  if (!packKey) {
    return { ok: false, error: 'MISSING_PACK_KEY', message: '系統尚未於後端設定教材解密金鑰（PACK_PASSWORD），請聯絡老師。' };
  }

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const sessionsSheet = ss.getSheetByName(SHEET_SESSIONS);
    const found = findUserRow_(usersSheet, usernameInput);

    if (!found) {
      return { ok: false, error: 'INVALID_CREDENTIALS', message: '帳號或密碼不正確，請重新輸入或向老師查詢。' };
    }

    const u = found.record;
    if (String(u.status).toLowerCase() !== 'active') {
      return { ok: false, error: 'ACCOUNT_DISABLED', message: '此帳號已被停用，請聯絡老師。' };
    }

    const expectedHash = hashPassword_(String(u.pw_salt), password);
    if (!timingSafeEqual_(expectedHash, String(u.pw_hash))) {
      return { ok: false, error: 'INVALID_CREDENTIALS', message: '帳號或密碼不正確，請重新輸入或向老師查詢。' };
    }

    const now = nowIso_();
    const sessionId = 'S' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHHmmss') + '-' + randomHex_(4);
    const loginCount = Number(u.login_count || 0) + 1;
    const firstLogin = u.first_login || now;

    // 更新 Users 登入摘要
    const rowIdx = found.rowIndex;
    usersSheet.getRange(rowIdx, colIdx_(USERS_HEADERS, 'first_login')).setValue(firstLogin);
    usersSheet.getRange(rowIdx, colIdx_(USERS_HEADERS, 'last_login')).setValue(now);
    usersSheet.getRange(rowIdx, colIdx_(USERS_HEADERS, 'login_count')).setValue(loginCount);
    usersSheet.getRange(rowIdx, colIdx_(USERS_HEADERS, 'last_device')).setValue(device);

    // 寫入 SessionsLog
    sessionsSheet.appendRow([
      sessionId, u.username, u.name, u.class_name,
      now, now, 0, device, ''
    ]);

    const token = signToken_({
      u: String(u.username),
      r: String(u.role),
      tv: Number(u.token_version || 1),
      sid: sessionId,
      exp: Date.now() + TOKEN_TTL_MS
    });

    return {
      ok: true,
      token: token,
      sessionId: sessionId,
      packKey: packKey,
      user: {
        username: String(u.username),
        name: String(u.name || u.username),
        className: String(u.class_name || ''),
        role: String(u.role || 'student')
      }
    };
  });
}

function handleResume_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;

  const packKey = PropertiesService.getScriptProperties().getProperty('PACK_PASSWORD') || '';
  if (!packKey) {
    return { ok: false, error: 'MISSING_PACK_KEY', message: '後端未設定 PACK_PASSWORD。' };
  }

  return {
    ok: true,
    sessionId: auth.payload.sid,
    packKey: packKey,
    user: {
      username: String(auth.user.username),
      name: String(auth.user.name || auth.user.username),
      className: String(auth.user.class_name || ''),
      role: String(auth.user.role || 'student')
    }
  };
}

function handleChangePassword_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;

  const oldPw = String(body.oldPassword || '');
  const newPw = String(body.newPassword || '');
  if (newPw.length < 4 || newPw.length > 64) {
    return { ok: false, error: 'WEAK_PASSWORD', message: '新密碼長度須為 4 至 64 個字元。' };
  }

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const found = findUserRow_(usersSheet, auth.user.username);
    if (!found) return { ok: false, error: 'NOT_FOUND', message: '找不到帳號。' };

    const u = found.record;
    if (!timingSafeEqual_(hashPassword_(String(u.pw_salt), oldPw), String(u.pw_hash))) {
      return { ok: false, error: 'BAD_OLD_PASSWORD', message: '目前密碼不正確。' };
    }

    const salt = randomHex_(16);
    const hash = hashPassword_(salt, newPw);
    const nextTv = Number(u.token_version || 1) + 1;

    usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'pw_salt')).setValue(salt);
    usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'pw_hash')).setValue(hash);
    usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'token_version')).setValue(nextTv);

    const newToken = signToken_({
      u: String(u.username),
      r: String(u.role),
      tv: nextTv,
      sid: auth.payload.sid,
      exp: Date.now() + TOKEN_TTL_MS
    });

    return { ok: true, token: newToken, message: '密碼已成功更新。' };
  });
}

// ============================================================================
// 學生瀏覽時間與內容追蹤（批次心跳上報）
// ============================================================================
function handleHeartbeat_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;

  const events = Array.isArray(body.events) ? body.events : [];
  if (!events.length) return { ok: true, recorded: 0 };

  const cleanEvents = [];
  let deltaSec = 0;
  for (let i = 0; i < Math.min(events.length, 40); i++) {
    const ev = events[i] || {};
    const sec = Math.max(0, Math.min(MAX_HEARTBEAT_SEC, Math.round(Number(ev.seconds || 0))));
    const mod = truncate_(String(ev.module || 'home'), 40);
    const itemId = truncate_(String(ev.itemId || ''), 80);
    const itemTitle = truncate_(String(ev.itemTitle || ''), 140);
    if (sec <= 0 && !itemId) continue;
    deltaSec += sec;
    cleanEvents.push({
      ts: ev.ts ? truncate_(String(ev.ts), 32) : nowIso_(),
      module: mod,
      itemId: itemId,
      itemTitle: itemTitle,
      seconds: sec
    });
  }

  if (!cleanEvents.length) return { ok: true, recorded: 0 };

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const actSheet = ss.getSheetByName(SHEET_ACTIVITY);
    const sessSheet = ss.getSheetByName(SHEET_SESSIONS);
    const usersSheet = ss.getSheetByName(SHEET_USERS);

    const sid = String(auth.payload.sid || '');
    const uname = String(auth.user.username);
    const cls = String(auth.user.class_name || '');
    const now = nowIso_();

    // 1. 批次寫入 ActivityLog
    const actRows = cleanEvents.map(ev => [
      ev.ts, sid, uname, cls, ev.module, ev.itemId, ev.itemTitle, ev.seconds
    ]);
    actSheet.getRange(actSheet.getLastRow() + 1, 1, actRows.length, ACTIVITY_HEADERS.length).setValues(actRows);

    // 2. 更新 SessionsLog 對應時段
    if (sid) {
      const sessData = sessSheet.getDataRange().getValues();
      for (let r = sessData.length - 1; r >= 1; r--) {
        if (String(sessData[r][0]) === sid) {
          const prevDur = Number(sessData[r][6] || 0);
          const prevSummary = String(sessData[r][8] || '');
          const mods = new Set(prevSummary ? prevSummary.split('、') : []);
          cleanEvents.forEach(ev => {
            if (ev.module) mods.add(moduleLabel_(ev.module));
          });
          sessSheet.getRange(r + 1, 6, 1, 4).setValues([[
            now,
            prevDur + deltaSec,
            sessData[r][7],
            Array.from(mods).slice(0, 12).join('、')
          ]]);
          break;
        }
      }
    }

    // 3. 累加 Users 總溫習秒數
    const found = findUserRow_(usersSheet, uname);
    if (found && deltaSec > 0) {
      const prevTotal = Number(found.record.total_seconds || 0);
      usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'total_seconds')).setValue(prevTotal + deltaSec);
    }

    return { ok: true, recorded: cleanEvents.length, addedSeconds: deltaSec };
  });
}

// ============================================================================
// 教師後台 API（嚴格驗證 role === 'teacher'）
// ============================================================================
function requireTeacher_(token) {
  const auth = verifyRequestAuth_(token);
  if (!auth.ok) return auth;
  if (String(auth.user.role).toLowerCase() !== 'teacher') {
    return { ok: false, error: 'FORBIDDEN', message: '此功能僅限教師帳號存取。' };
  }
  return auth;
}

function handleAdminListUsers_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = readTable_(ss.getSheetByName(SHEET_USERS));
  const users = rows.map(r => ({
    username: String(r.username),
    name: String(r.name || ''),
    className: String(r.class_name || ''),
    role: String(r.role || 'student'),
    status: String(r.status || 'active'),
    createdAt: String(r.created_at || ''),
    firstLogin: String(r.first_login || ''),
    lastLogin: String(r.last_login || ''),
    loginCount: Number(r.login_count || 0),
    totalSeconds: Number(r.total_seconds || 0),
    lastDevice: String(r.last_device || ''),
    note: String(r.note || '')
  }));

  return { ok: true, users: users };
}

function handleAdminBatchCreate_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const list = Array.isArray(body.users) ? body.users : [];
  if (!list.length) {
    return { ok: false, error: 'EMPTY_LIST', message: '沒有要建立的帳號資料。' };
  }
  if (list.length > 200) {
    return { ok: false, error: 'TOO_MANY', message: '單次批量建立上限為 200 個帳號。' };
  }

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const existingRows = readTable_(usersSheet);
    const existingSet = new Set(existingRows.map(r => String(r.username).trim().toLowerCase()));

    const created = [];
    const skipped = [];
    const rowsToAppend = [];
    const now = nowIso_();

    for (let i = 0; i < list.length; i++) {
      const item = list[i] || {};
      const username = String(item.username || '').trim();
      const norm = username.toLowerCase();
      const name = String(item.name || username).trim();
      const className = String(item.className || '').trim();
      const role = item.role === 'teacher' ? 'teacher' : 'student';
      const note = truncate_(String(item.note || ''), 120);

      if (!username || !/^[A-Za-z0-9._@-]{2,40}$/.test(username)) {
        skipped.push({ username: username || '(空白)', reason: '帳號格式無效（僅限英數及 . _ @ -，2–40字）' });
        continue;
      }
      if (existingSet.has(norm)) {
        skipped.push({ username: username, reason: '帳號已存在' });
        continue;
      }

      const rawPw = String(item.password || '').trim() || generateReadablePassword_(6);
      const salt = randomHex_(16);
      const hash = hashPassword_(salt, rawPw);

      existingSet.add(norm);
      rowsToAppend.push([
        username, name, className, role, 'active',
        salt, hash, 1, now,
        '', '', 0, 0, '', note
      ]);
      created.push({
        username: username,
        name: name,
        className: className,
        role: role,
        password: rawPw
      });
    }

    if (rowsToAppend.length) {
      usersSheet.getRange(usersSheet.getLastRow() + 1, 1, rowsToAppend.length, USERS_HEADERS.length).setValues(rowsToAppend);
    }

    return { ok: true, created: created, skipped: skipped };
  });
}

function handleAdminUpdateUser_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const target = String(body.username || '').trim();
  if (!target) return { ok: false, error: 'MISSING_USERNAME', message: '請指定帳號。' };

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const found = findUserRow_(usersSheet, target);
    if (!found) return { ok: false, error: 'NOT_FOUND', message: '找不到該帳號。' };

    const isSelf = String(found.record.username).toLowerCase() === String(auth.user.username).toLowerCase();
    if (isSelf && body.status === 'disabled') {
      return { ok: false, error: 'CANNOT_DISABLE_SELF', message: '不能停用目前登入中的教師帳號。' };
    }

    const r = found.rowIndex;
    if (body.name !== undefined) {
      usersSheet.getRange(r, colIdx_(USERS_HEADERS, 'name')).setValue(truncate_(String(body.name).trim(), 60));
    }
    if (body.className !== undefined) {
      usersSheet.getRange(r, colIdx_(USERS_HEADERS, 'class_name')).setValue(truncate_(String(body.className).trim(), 30));
    }
    if (body.note !== undefined) {
      usersSheet.getRange(r, colIdx_(USERS_HEADERS, 'note')).setValue(truncate_(String(body.note).trim(), 120));
    }
    if (body.status === 'active' || body.status === 'disabled') {
      usersSheet.getRange(r, colIdx_(USERS_HEADERS, 'status')).setValue(body.status);
      if (body.status === 'disabled') {
        const nextTv = Number(found.record.token_version || 1) + 1;
        usersSheet.getRange(r, colIdx_(USERS_HEADERS, 'token_version')).setValue(nextTv);
      }
    }

    return { ok: true, message: '已更新帳號資料。' };
  });
}

function handleAdminResetPassword_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const usernames = Array.isArray(body.usernames) ? body.usernames : (body.username ? [body.username] : []);
  if (!usernames.length) return { ok: false, error: 'MISSING_USERNAME', message: '請選擇要重設密碼的帳號。' };

  const customPw = String(body.customPassword || '').trim();
  if (customPw && (customPw.length < 4 || customPw.length > 64)) {
    return { ok: false, error: 'WEAK_PASSWORD', message: '自訂密碼長度須為 4 至 64 個字元。' };
  }

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const reset = [];

    for (let i = 0; i < usernames.length; i++) {
      const found = findUserRow_(usersSheet, usernames[i]);
      if (!found) continue;
      const newPw = customPw || generateReadablePassword_(6);
      const salt = randomHex_(16);
      const hash = hashPassword_(salt, newPw);
      const nextTv = Number(found.record.token_version || 1) + 1;

      usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'pw_salt')).setValue(salt);
      usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'pw_hash')).setValue(hash);
      usersSheet.getRange(found.rowIndex, colIdx_(USERS_HEADERS, 'token_version')).setValue(nextTv);

      reset.push({
        username: String(found.record.username),
        name: String(found.record.name || ''),
        className: String(found.record.class_name || ''),
        password: newPw
      });
    }

    return { ok: true, reset: reset };
  });
}

function handleAdminDeleteUsers_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const usernames = Array.isArray(body.usernames) ? body.usernames : [];
  if (!usernames.length) return { ok: false, error: 'MISSING_USERNAME', message: '請選擇要刪除的帳號。' };

  const targetSet = new Set(usernames.map(u => String(u).trim().toLowerCase()));
  const selfLower = String(auth.user.username).toLowerCase();

  return withLock_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const usersSheet = ss.getSheetByName(SHEET_USERS);
    const values = usersSheet.getDataRange().getValues();
    let deleted = 0;

    // 由下往上刪除列，避免列號位移
    for (let r = values.length - 1; r >= 1; r--) {
      const uname = String(values[r][0] || '').trim().toLowerCase();
      if (targetSet.has(uname) && uname !== selfLower) {
        usersSheet.deleteRow(r + 1);
        deleted++;
      }
    }

    return { ok: true, deleted: deleted };
  });
}

function handleAdminStats_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const days = Number(body.days || 0); // 0 = 全部；1 / 7 / 30 = 近 N 日
  const classFilter = String(body.className || '').trim();
  const userFilter = String(body.username || '').trim().toLowerCase();
  const cutoffMs = days > 0 ? (Date.now() - days * 86400 * 1000) : 0;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const allUsers = readTable_(ss.getSheetByName(SHEET_USERS));
  const allSessions = readTable_(ss.getSheetByName(SHEET_SESSIONS));
  const allActivities = readTable_(ss.getSheetByName(SHEET_ACTIVITY));

  const students = allUsers.filter(u => String(u.role || 'student').toLowerCase() !== 'teacher');
  const classes = Array.from(new Set(students.map(u => String(u.class_name || '')).filter(Boolean))).sort();

  const filteredStudents = students.filter(u => {
    if (classFilter && String(u.class_name || '') !== classFilter) return false;
    if (userFilter && String(u.username || '').toLowerCase() !== userFilter) return false;
    return true;
  });
  const studentSet = new Set(filteredStudents.map(u => String(u.username).toLowerCase()));

  const sessions = allSessions.filter(s => {
    const uname = String(s.username || '').toLowerCase();
    if (!studentSet.has(uname)) return false;
    if (cutoffMs && parseTimeMs_(s.login_at) < cutoffMs) return false;
    return true;
  });

  const activities = allActivities.filter(a => {
    const uname = String(a.username || '').toLowerCase();
    if (!studentSet.has(uname)) return false;
    if (cutoffMs && parseTimeMs_(a.timestamp) < cutoffMs) return false;
    return true;
  });

  // 統計各模組停留秒數 & 每位學生在該時段內數據
  const moduleSeconds = {};
  const perStudent = {};
  filteredStudents.forEach(u => {
    const key = String(u.username).toLowerCase();
    perStudent[key] = {
      username: String(u.username),
      name: String(u.name || ''),
      className: String(u.class_name || ''),
      status: String(u.status || 'active'),
      firstLogin: String(u.first_login || ''),
      lastLogin: String(u.last_login || ''),
      lastDevice: String(u.last_device || ''),
      totalLoginCount: Number(u.login_count || 0),
      totalAllTimeSeconds: Number(u.total_seconds || 0),
      rangeLoginCount: 0,
      rangeSeconds: 0,
      topModules: {}
    };
  });

  sessions.forEach(s => {
    const st = perStudent[String(s.username).toLowerCase()];
    if (st) st.rangeLoginCount++;
  });

  activities.forEach(a => {
    const sec = Number(a.duration_sec || 0);
    const mod = String(a.module || 'home');
    moduleSeconds[mod] = (moduleSeconds[mod] || 0) + sec;
    const st = perStudent[String(a.username).toLowerCase()];
    if (st) {
      st.rangeSeconds += sec;
      st.topModules[mod] = (st.topModules[mod] || 0) + sec;
    }
  });

  const studentRows = Object.values(perStudent).map(st => {
    const topMod = Object.entries(st.topModules).sort((a, b) => b[1] - a[1])[0];
    return {
      username: st.username,
      name: st.name,
      className: st.className,
      status: st.status,
      firstLogin: st.firstLogin,
      lastLogin: st.lastLogin,
      lastDevice: st.lastDevice,
      loginCount: days > 0 ? st.rangeLoginCount : st.totalLoginCount,
      seconds: days > 0 ? st.rangeSeconds : Math.max(st.rangeSeconds, st.totalAllTimeSeconds),
      topModule: topMod ? topMod[0] : ''
    };
  }).sort((a, b) => b.seconds - a.seconds || b.loginCount - a.loginCount);

  const activeStudentsCount = studentRows.filter(r => r.loginCount > 0 || r.seconds > 0).length;
  const totalRangeSeconds = studentRows.reduce((acc, r) => acc + r.seconds, 0);

  // 回傳最近 150 筆時段與最近 300 筆瀏覽明細（依時間新到舊）
  const recentSessions = sessions.slice(-150).reverse().map(s => ({
    sessionId: String(s.session_id),
    username: String(s.username),
    name: String(s.name || ''),
    className: String(s.class_name || ''),
    loginAt: String(s.login_at || ''),
    lastActiveAt: String(s.last_active_at || ''),
    durationSec: Number(s.duration_sec || 0),
    device: String(s.device || ''),
    viewsSummary: String(s.views_summary || '')
  }));

  const recentActivities = activities.slice(-300).reverse().map(a => ({
    timestamp: String(a.timestamp || ''),
    sessionId: String(a.session_id || ''),
    username: String(a.username || ''),
    className: String(a.class_name || ''),
    module: String(a.module || ''),
    itemId: String(a.item_id || ''),
    itemTitle: String(a.item_title || ''),
    durationSec: Number(a.duration_sec || 0)
  }));

  return {
    ok: true,
    classes: classes,
    kpi: {
      totalStudents: filteredStudents.length,
      activeStudents: activeStudentsCount,
      totalSessions: sessions.length,
      totalSeconds: totalRangeSeconds,
      totalEvents: activities.length
    },
    moduleSeconds: moduleSeconds,
    students: studentRows,
    recentSessions: recentSessions,
    recentActivities: recentActivities
  };
}

// ============================================================================
// 安全與輔助工具函式
// ============================================================================
function verifyRequestAuth_(token) {
  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'NO_TOKEN', message: '尚未登入或憑證已失效，請重新登入。' };
  }
  const payload = verifyToken_(token);
  if (!payload) {
    return { ok: false, error: 'INVALID_TOKEN', message: '登入憑證無效或已過期，請重新登入。' };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const found = findUserRow_(ss.getSheetByName(SHEET_USERS), payload.u);
  if (!found) {
    return { ok: false, error: 'USER_DELETED', message: '此帳號已不存在，請聯絡老師。' };
  }
  const u = found.record;
  if (String(u.status).toLowerCase() !== 'active') {
    return { ok: false, error: 'ACCOUNT_DISABLED', message: '此帳號已被停用。' };
  }
  if (Number(u.token_version || 1) !== Number(payload.tv || 0)) {
    return { ok: false, error: 'TOKEN_REVOKED', message: '密碼已被更新或帳號狀態變更，請重新登入。' };
  }

  return { ok: true, payload: payload, user: u };
}

function hashPassword_(salt, password) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + password,
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(digest);
}

function signToken_(payloadObj) {
  const secret = PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET') || '';
  if (!secret) throw new Error('TOKEN_SECRET 未設定，請先執行 setupSheets()。');
  const payloadB64 = Utilities.base64EncodeWebSafe(JSON.stringify(payloadObj)).replace(/=+$/, '');
  const sigBytes = Utilities.computeHmacSha256Signature(payloadB64, secret);
  const sigB64 = Utilities.base64EncodeWebSafe(sigBytes).replace(/=+$/, '');
  return payloadB64 + '.' + sigB64;
}

function verifyToken_(token) {
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const secret = PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET') || '';
  if (!secret) return null;
  const expectedSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(parts[0], secret)
  ).replace(/=+$/, '');
  if (!timingSafeEqual_(parts[1], expectedSig)) return null;
  try {
    const jsonStr = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString('UTF-8');
    const payload = JSON.parse(jsonStr);
    if (!payload || !payload.u || !payload.exp || Date.now() > Number(payload.exp)) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

function timingSafeEqual_(a, b) {
  a = String(a || '');
  b = String(b || '');
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function randomHex_(bytesLen) {
  let out = '';
  while (out.length < bytesLen * 2) {
    out += Utilities.getUuid().replace(/-/g, '');
  }
  return out.slice(0, bytesLen * 2);
}

function generateReadablePassword_(len) {
  // 排除易混淆字元（0/O、1/I/l）
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

function bytesToHex_(bytes) {
  return bytes.map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}

function readTable_(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(h => String(h).trim());
  const out = [];
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    if (!row[0] && row[0] !== 0) continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c];
    }
    out.push(obj);
  }
  return out;
}

function findUserRow_(usersSheet, username) {
  const norm = String(username || '').trim().toLowerCase();
  const values = usersSheet.getDataRange().getValues();
  if (values.length < 2) return null;
  const headers = values[0].map(h => String(h).trim());
  for (let r = 1; r < values.length; r++) {
    if (String(values[r][0] || '').trim().toLowerCase() === norm) {
      const rec = {};
      for (let c = 0; c < headers.length; c++) rec[headers[c]] = values[r][c];
      return { rowIndex: r + 1, record: rec };
    }
  }
  return null;
}

function colIdx_(headers, name) {
  const idx = headers.indexOf(name);
  if (idx < 0) throw new Error('找不到欄位：' + name);
  return idx + 1;
}

function nowIso_() {
  return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ss'+08:00'");
}

function parseTimeMs_(v) {
  if (!v) return 0;
  if (v instanceof Date) return v.getTime();
  const t = Date.parse(String(v));
  return isNaN(t) ? 0 : t;
}

function truncate_(s, max) {
  return s.length > max ? s.slice(0, max) : s;
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// 自動計分測驗紀錄（QuizLog）與題庫作答提交（Submissions）
// ============================================================================
function handleSubmitQuiz_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;
  const u = auth.user;

  const mode = truncate_(String(body.mode || '').trim(), 40);
  const topic = truncate_(String(body.topic || 'all').trim(), 40);
  const score = Math.max(0, Math.min(100, Number(body.score || 0)));
  const total = Math.max(1, Math.min(100, Number(body.total || 1)));
  const pct = Math.round((score / total) * 100);
  const durationSec = Math.max(0, Math.min(7200, Math.round(Number(body.durationSec || 0))));
  const wrongSummary = truncate_(String(body.wrongSummary || '').trim(), 600);
  const now = nowIso_();
  const recId = 'qz_' + randomHex_(8);

  withLock_(function () {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');
    sh.appendRow([
      recId, now, u.username, u.name || '', u.class_name || '',
      mode, topic, score, total, pct, durationSec, wrongSummary
    ]);
  });

  return { ok: true, recordId: recId, timestamp: now, pct: pct };
}

function handleSubmitAnswer_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;
  const u = auth.user;

  const questionId = truncate_(String(body.questionId || '').trim(), 60);
  const questionTitle = truncate_(String(body.questionTitle || '').trim(), 160);
  const answerText = truncate_(String(body.answerText || '').trim(), 12000);
  if (!questionId || !answerText) {
    return { ok: false, error: 'EMPTY_ANSWER', message: '請先輸入作答內容再提交。' };
  }
  const wordCount = Math.max(0, Math.round(Number(body.wordCount || answerText.replace(/\s+/g, '').length)));
  const autoScore = Math.max(0, Math.min(100, Math.round(Number(body.autoScore || 0))));
  const durationSec = Math.max(0, Math.min(10800, Math.round(Number(body.durationSec || 0))));
  const autoFeedback = truncate_(String(body.autoFeedback || '').trim(), 500);
  const now = nowIso_();
  const subId = 'sub_' + randomHex_(8);

  withLock_(function () {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ensureSheet_(ss, SHEET_SUBS, SUBS_HEADERS, '#8a5205');
    sh.appendRow([
      subId, now, u.username, u.name || '', u.class_name || '',
      questionId, questionTitle, wordCount, autoScore, durationSec, answerText, autoFeedback
    ]);
  });

  return { ok: true, subId: subId, timestamp: now };
}

function handleMyRecords_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;
  const uname = String(auth.user.username || '').trim().toLowerCase();

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const qSheet = ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');
  const sSheet = ensureSheet_(ss, SHEET_SUBS, SUBS_HEADERS, '#8a5205');

  const quizzes = readTable_(qSheet)
    .filter(r => String(r.username || '').trim().toLowerCase() === uname)
    .map(r => ({
      recordId: r.record_id,
      timestamp: r.timestamp,
      mode: r.mode,
      topic: r.topic,
      score: Number(r.score || 0),
      total: Number(r.total || 0),
      pct: Number(r.pct || 0),
      durationSec: Number(r.duration_sec || 0),
      wrongSummary: String(r.wrong_summary || '')
    }))
    .reverse()
    .slice(0, 100);

  const submissions = readTable_(sSheet)
    .filter(r => String(r.username || '').trim().toLowerCase() === uname)
    .map(r => ({
      subId: r.sub_id,
      timestamp: r.timestamp,
      questionId: r.question_id,
      questionTitle: r.question_title,
      wordCount: Number(r.word_count || 0),
      autoScore: Number(r.auto_score || 0),
      durationSec: Number(r.duration_sec || 0),
      answerText: String(r.answer_text || ''),
      autoFeedback: String(r.auto_feedback || '')
    }))
    .reverse()
    .slice(0, 60);

  return { ok: true, quizzes: quizzes, submissions: submissions };
}

function handleAdminQuizStats_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const days = Math.max(1, Math.min(365, Number(body.days || 30)));
  const classFilter = String(body.className || '').trim();
  const userFilter = String(body.username || '').trim().toLowerCase();
  const cutoff = Date.now() - days * 86400000;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const qSheet = ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');
  const sSheet = ensureSheet_(ss, SHEET_SUBS, SUBS_HEADERS, '#8a5205');
  const users = readTable_(ss.getSheetByName(SHEET_USERS));

  const filterRow = function (r) {
    const t = parseTimeMs_(r.timestamp);
    if (t && t < cutoff) return false;
    if (classFilter && String(r.class_name || '') !== classFilter) return false;
    if (userFilter && String(r.username || '').toLowerCase() !== userFilter) return false;
    return true;
  };

  const quizzes = readTable_(qSheet).filter(filterRow);
  const submissions = readTable_(sSheet).filter(filterRow);

  const perUser = {};
  const topicAgg = {};
  let pctSum = 0;

  quizzes.forEach(function (r) {
    const un = String(r.username || '');
    const pct = Number(r.pct || 0);
    pctSum += pct;
    if (!perUser[un]) {
      perUser[un] = {
        username: un,
        name: r.name || '',
        className: r.class_name || '',
        quizCount: 0,
        pctTotal: 0,
        subCount: 0,
        lastActive: r.timestamp || '',
        topicPcts: {}
      };
    }
    const u = perUser[un];
    u.quizCount += 1;
    u.pctTotal += pct;
    if (parseTimeMs_(r.timestamp) > parseTimeMs_(u.lastActive)) u.lastActive = r.timestamp;
    const tp = String(r.topic || 'all');
    if (!u.topicPcts[tp]) u.topicPcts[tp] = { sum: 0, cnt: 0 };
    u.topicPcts[tp].sum += pct;
    u.topicPcts[tp].cnt += 1;

    if (!topicAgg[tp]) topicAgg[tp] = { topic: tp, count: 0, pctSum: 0 };
    topicAgg[tp].count += 1;
    topicAgg[tp].pctSum += pct;
  });

  submissions.forEach(function (r) {
    const un = String(r.username || '');
    if (!perUser[un]) {
      perUser[un] = {
        username: un,
        name: r.name || '',
        className: r.class_name || '',
        quizCount: 0,
        pctTotal: 0,
        subCount: 0,
        lastActive: r.timestamp || '',
        topicPcts: {}
      };
    }
    perUser[un].subCount += 1;
    if (parseTimeMs_(r.timestamp) > parseTimeMs_(perUser[un].lastActive)) {
      perUser[un].lastActive = r.timestamp;
    }
  });

  const studentRows = Object.keys(perUser).map(function (k) {
    const u = perUser[k];
    let weakestTopic = '';
    let weakestAvg = 101;
    Object.keys(u.topicPcts).forEach(function (tp) {
      if (tp === 'all') return;
      const avg = Math.round(u.topicPcts[tp].sum / u.topicPcts[tp].cnt);
      if (avg < weakestAvg) {
        weakestAvg = avg;
        weakestTopic = tp;
      }
    });
    return {
      username: u.username,
      name: u.name,
      className: u.className,
      quizCount: u.quizCount,
      avgPct: u.quizCount ? Math.round(u.pctTotal / u.quizCount) : null,
      subCount: u.subCount,
      weakestTopic: weakestTopic ? (weakestTopic + ' (' + weakestAvg + '%)') : '—',
      lastActive: u.lastActive
    };
  }).sort(function (a, b) {
    return (b.quizCount + b.subCount) - (a.quizCount + a.subCount);
  });

  const classes = Array.from(new Set(users.filter(u => String(u.role) !== 'teacher' && u.class_name).map(u => String(u.class_name)))).sort();

  return {
    ok: true,
    summary: {
      totalQuizzes: quizzes.length,
      avgPct: quizzes.length ? Math.round(pctSum / quizzes.length) : 0,
      totalSubmissions: submissions.length,
      activeStudents: Object.keys(perUser).length
    },
    classes: classes,
    topics: Object.keys(topicAgg).map(k => ({
      topic: k,
      count: topicAgg[k].count,
      avgPct: Math.round(topicAgg[k].pctSum / topicAgg[k].count)
    })).sort((a, b) => a.avgPct - b.avgPct),
    students: studentRows,
    recentQuizzes: quizzes.slice(-80).reverse().map(r => ({
      recordId: r.record_id,
      timestamp: r.timestamp,
      username: r.username,
      name: r.name,
      className: r.class_name,
      mode: r.mode,
      topic: r.topic,
      score: Number(r.score || 0),
      total: Number(r.total || 0),
      pct: Number(r.pct || 0),
      durationSec: Number(r.duration_sec || 0),
      wrongSummary: String(r.wrong_summary || '')
    })),
    recentSubmissions: submissions.slice(-60).reverse().map(r => ({
      subId: r.sub_id,
      timestamp: r.timestamp,
      username: r.username,
      name: r.name,
      className: r.class_name,
      questionId: r.question_id,
      questionTitle: r.question_title,
      wordCount: Number(r.word_count || 0),
      autoScore: Number(r.auto_score || 0),
      durationSec: Number(r.duration_sec || 0),
      answerText: String(r.answer_text || ''),
      autoFeedback: String(r.auto_feedback || '')
    }))
  };
}

// ============================================================================
// 教師功課任務派發與自動點名核對（Assignments × QuizLog）
// ============================================================================
function matchAssignmentAttempt_(assignRow, quizRow) {
  if (String(quizRow.mode || '') !== String(assignRow.mode || '')) return false;
  const aTopic = String(assignRow.topic || 'all');
  if (aTopic !== 'all' && String(quizRow.topic || '') !== aTopic) return false;
  const createdMs = parseTimeMs_(assignRow.created_at);
  const quizMs = parseTimeMs_(quizRow.timestamp);
  if (createdMs && quizMs && quizMs < createdMs - 60000) return false;
  return true;
}

function handleMyAssignments_(body) {
  const auth = verifyRequestAuth_(body.token);
  if (!auth.ok) return auth;
  const u = auth.user;
  const uname = String(u.username || '').trim().toLowerCase();
  const uClass = String(u.class_name || '').trim();

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const aSheet = ensureSheet_(ss, SHEET_ASSIGN, ASSIGN_HEADERS, '#4338ca');
  const qSheet = ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');

  const myQuizzes = readTable_(qSheet).filter(r => String(r.username || '').trim().toLowerCase() === uname);
  const assigns = readTable_(aSheet).filter(a => {
    if (String(a.status || 'active').toLowerCase() !== 'active') return false;
    const c = String(a.class_name || 'ALL').trim();
    return c === 'ALL' || c === '' || c === uClass || String(u.role || '').toLowerCase() === 'teacher';
  });

  const out = assigns.reverse().map(a => {
    const minPct = Number(a.min_pct || 70);
    const hits = myQuizzes.filter(q => matchAssignmentAttempt_(a, q));
    let bestPct = null;
    let lastAt = '';
    hits.forEach(h => {
      const p = Number(h.pct || 0);
      if (bestPct === null || p > bestPct) bestPct = p;
      if (parseTimeMs_(h.timestamp) > parseTimeMs_(lastAt)) lastAt = h.timestamp;
    });
    return {
      assignId: a.assign_id,
      createdAt: a.created_at,
      className: a.class_name || 'ALL',
      title: a.title,
      mode: a.mode,
      topic: a.topic || 'all',
      minPct: minPct,
      dueDate: String(a.due_date || ''),
      note: String(a.note || ''),
      attempts: hits.length,
      bestPct: bestPct,
      passed: bestPct !== null && bestPct >= minPct,
      lastAttemptAt: lastAt
    };
  });

  return { ok: true, assignments: out };
}

function handleAdminCreateAssignment_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const className = truncate_(String(body.className || 'ALL').trim() || 'ALL', 40);
  const title = truncate_(String(body.title || '').trim(), 120);
  const mode = truncate_(String(body.mode || 'facts').trim(), 40);
  const topic = truncate_(String(body.topic || 'all').trim(), 40);
  const minPct = Math.max(0, Math.min(100, Math.round(Number(body.minPct || 70))));
  const dueDate = truncate_(String(body.dueDate || '').trim(), 20);
  const note = truncate_(String(body.note || '').trim(), 300);

  if (!title) {
    return { ok: false, error: 'MISSING_TITLE', message: '請填寫功課任務名稱。' };
  }

  const now = nowIso_();
  const assignId = 'asg_' + randomHex_(6);

  withLock_(function () {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ensureSheet_(ss, SHEET_ASSIGN, ASSIGN_HEADERS, '#4338ca');
    sh.appendRow([
      assignId, now, className, title, mode, topic, minPct, dueDate, 'active', note, auth.user.username || 'teacher'
    ]);
  });

  return { ok: true, assignId: assignId, createdAt: now };
}

function handleAdminUpdateAssignment_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const assignId = String(body.assignId || '').trim();
  if (!assignId) return { ok: false, error: 'MISSING_ID', message: '缺少任務編號。' };

  return withLock_(function () {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ensureSheet_(ss, SHEET_ASSIGN, ASSIGN_HEADERS, '#4338ca');
    const values = sh.getDataRange().getValues();
    if (values.length < 2) return { ok: false, error: 'NOT_FOUND', message: '找不到該任務。' };
    const headers = values[0].map(h => String(h).trim());
    const statusCol = colIdx_(headers, 'status');

    for (let r = 1; r < values.length; r++) {
      if (String(values[r][0]).trim() === assignId) {
        if (body.delete === true) {
          sh.deleteRow(r + 1);
          return { ok: true, deleted: true };
        }
        const nextStatus = String(body.status || 'closed').trim();
        sh.getRange(r + 1, statusCol).setValue(nextStatus);
        return { ok: true, status: nextStatus };
      }
    }
    return { ok: false, error: 'NOT_FOUND', message: '找不到該任務。' };
  });
}

function handleAdminListAssignments_(body) {
  const auth = requireTeacher_(body.token);
  if (!auth.ok) return auth;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const aSheet = ensureSheet_(ss, SHEET_ASSIGN, ASSIGN_HEADERS, '#4338ca');
  const qSheet = ensureSheet_(ss, SHEET_QUIZ, QUIZ_HEADERS, '#145d4d');
  const uSheet = ss.getSheetByName(SHEET_USERS);

  const assigns = readTable_(aSheet);
  const quizzes = readTable_(qSheet);
  const students = readTable_(uSheet).filter(u =>
    String(u.role || '').toLowerCase() !== 'teacher' &&
    String(u.status || 'active').toLowerCase() === 'active'
  );

  const classes = Array.from(new Set(students.map(u => String(u.class_name || '').trim()).filter(Boolean))).sort();

  const out = assigns.reverse().map(a => {
    const targetClass = String(a.class_name || 'ALL').trim();
    const minPct = Number(a.min_pct || 70);
    const targetStudents = students.filter(s => targetClass === 'ALL' || !targetClass || String(s.class_name || '').trim() === targetClass);

    const passedList = [];
    const triedNotPassedList = [];
    const missingList = [];

    targetStudents.forEach(s => {
      const un = String(s.username || '').trim().toLowerCase();
      const hits = quizzes.filter(q => String(q.username || '').trim().toLowerCase() === un && matchAssignmentAttempt_(a, q));
      const label = { username: s.username, name: s.name || s.username, className: s.class_name || '' };
      if (!hits.length) {
        missingList.push(label);
      } else {
        const bestPct = Math.max.apply(null, hits.map(h => Number(h.pct || 0)));
        label.bestPct = bestPct;
        label.attempts = hits.length;
        if (bestPct >= minPct) passedList.push(label);
        else triedNotPassedList.push(label);
      }
    });

    const total = targetStudents.length;
    return {
      assignId: a.assign_id,
      createdAt: a.created_at,
      className: targetClass || 'ALL',
      title: a.title,
      mode: a.mode,
      topic: a.topic || 'all',
      minPct: minPct,
      dueDate: String(a.due_date || ''),
      status: String(a.status || 'active'),
      note: String(a.note || ''),
      totalStudents: total,
      passedCount: passedList.length,
      triedNotPassedCount: triedNotPassedList.length,
      missingCount: missingList.length,
      passRate: total ? Math.round((passedList.length / total) * 100) : 0,
      passedList: passedList,
      triedNotPassedList: triedNotPassedList,
      missingList: missingList
    };
  });

  return { ok: true, classes: classes, assignments: out };
}

function moduleLabel_(m) {
  const map = {
    home: '學習首頁',
    drill: '互動特訓',
    records: '我的作答紀錄',
    revision: '自主溫習室',
    trainer: '範文練習室',
    facts: '史實多用途卡',
    timeline: '歷史時序表',
    mindmaps: '課題腦圖',
    study: '課題溫習室',
    bank: '歷年題庫',
    detail: '歷年試題研習',
    trends: '命題趨勢',
    dbq: '資料回應題教學',
    essay: '論述題教學',
    skills: '答題技巧指南',
    practice: '我的作答紀錄',
    admin: '教師後台'
  };
  return map[m] || m;
}
