/* 歷史研習室 — 個人帳密驗證與前景瀏覽時間追蹤器 */
(function () {
  'use strict';

  const STORAGE_KEY = 'hl-auth-session-v1';
  const cfg = Object.assign(
    { apiUrl: '', allowStudentChangePassword: true, heartbeatIntervalSec: 45, idleTimeoutSec: 180 },
    window.HL_AUTH_CONFIG || {}
  );

  let session = null; // { token, sessionId, user: { username, name, className, role } }
  let trackerTimer = null;
  let flushTimer = null;
  let lastInteractionAt = Date.now();
  let currentSlot = null; // { module, itemId, itemTitle, seconds, ts }
  let pendingEvents = [];

  function isEnabled() {
    return Boolean(cfg.apiUrl && /^https?:\/\//i.test(cfg.apiUrl.trim()));
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const prefix = isStandalone ? 'PWA/' : '';
    if (/iPad|Macintosh.*Mobile/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return prefix + 'iPad';
    if (/iPhone|iPod/i.test(ua)) return prefix + 'iPhone';
    if (/Android/i.test(ua)) return prefix + (/Mobile/i.test(ua) ? 'Android手機' : 'Android平板');
    if (/Windows/i.test(ua)) return prefix + 'Windows電腦';
    if (/Mac OS X/i.test(ua)) return prefix + 'Mac電腦';
    if (/CrOS/i.test(ua)) return prefix + 'Chromebook';
    return prefix + '瀏覽器';
  }

  async function apiCall(action, payload) {
    if (!isEnabled()) throw new Error('AUTH_NOT_CONFIGURED');
    const body = Object.assign({ action }, payload || {});
    if (session && session.token && !body.token) {
      body.token = session.token;
    }
    // 使用 text/plain 避免 Google Apps Script 不支援 CORS OPTIONS preflight
    const res = await fetch(cfg.apiUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow'
    });
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const data = await res.json();
    if (!data || !data.ok) {
      const err = new Error((data && data.message) || '伺服器回傳錯誤');
      err.code = data && data.error ? data.error : 'API_ERROR';
      if (['INVALID_TOKEN', 'TOKEN_REVOKED', 'ACCOUNT_DISABLED', 'USER_DELETED'].includes(err.code)) {
        clearLocalSession();
      }
      throw err;
    }
    return data;
  }

  function saveLocalSession(next) {
    session = next;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function loadLocalSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token && parsed.user && parsed.user.username) return parsed;
    } catch {}
    return null;
  }

  function clearLocalSession() {
    session = null;
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
  }

  // =========================================================================
  // 捕捉目前正在瀏覽的精準模組與具體項目（腦圖／課題筆記／題目／溫習模式）
  // =========================================================================
  function getCurrentActivitySnapshot() {
    if (document.body.classList.contains('class-locked')) return null;

    // 若全螢幕腦圖燈箱開啟，優先記錄精確腦圖
    if (typeof window.hlCurrentMindMap === 'function') {
      const mm = window.hlCurrentMindMap();
      if (mm) {
        return {
          module: 'mindmaps',
          itemId: 'mm:' + mm.id,
          itemTitle: `${mm.topicCode} ${mm.topicTitle} · P${mm.part} ${mm.title}`
        };
      }
    }

    const v = typeof view === 'string' ? view : 'home';
    if (v === 'admin') return null; // 教師操作後台不記入學生學習活動

    try {
      if (v === 'detail' && typeof selected === 'string' && selected && typeof R !== 'undefined' && Array.isArray(R)) {
        const rec = R.find(x => x.id === selected);
        if (rec) {
          return {
            module: 'detail',
            itemId: 'q:' + rec.id,
            itemTitle: `${rec.year} 卷${rec.paper === 1 ? '一' : '二'} 第${rec.q}題 · ${String(rec.title || '').slice(0, 48)}`
          };
        }
      }
      if (v === 'study' && typeof studyTopicId === 'string' && studyTopicId && typeof D !== 'undefined' && D && Array.isArray(D.studyTopics)) {
        const t = D.studyTopics.find(x => x.id === studyTopicId);
        if (t) {
          const s = (typeof studySectionId === 'string' && studySectionId)
            ? t.sections.find(x => x.id === studySectionId)
            : null;
          return {
            module: 'study',
            itemId: s ? `study:${t.id}:${s.id}` : `study:${t.id}`,
            itemTitle: s ? `${t.title} · ${s.title}` : `${t.title}（總覽）`
          };
        }
      }
      if ((v === 'dbq' || v === 'essay') && typeof guideId === 'string' && guideId && typeof D !== 'undefined' && D && Array.isArray(D.guides)) {
        const g = D.guides.find(x => x.id === guideId);
        if (g) {
          return { module: v, itemId: 'guide:' + g.id, itemTitle: g.title };
        }
      }
      if (v === 'trainer' && typeof trainerId === 'string' && trainerId && typeof R !== 'undefined' && Array.isArray(R)) {
        const rec = R.find(x => x.id === trainerId);
        if (rec) {
          return { module: 'trainer', itemId: 'train:' + rec.id, itemTitle: `${rec.year} 第${rec.q}題（${typeof trainerMode === 'string' ? trainerMode : ''}）` };
        }
      }
      if (v === 'facts' && typeof factId === 'string' && factId && typeof D !== 'undefined' && D && Array.isArray(D.factCards)) {
        const c = D.factCards.find(x => x.id === factId);
        if (c) return { module: 'facts', itemId: 'fact:' + c.id, itemTitle: c.title };
      }
      if (v === 'revision') {
        const modeNames = { recall: '史實遮蓋自測', review: '我的重溫清單', sort: '歷史時序排序', bridge: '史實→解釋→扣題' };
        const m = typeof revMode === 'string' ? revMode : 'recall';
        const topicObj = (typeof D !== 'undefined' && D && Array.isArray(D.studyTopics) && typeof revTopic === 'string')
          ? D.studyTopics.find(x => x.id === revTopic)
          : null;
        return {
          module: 'revision',
          itemId: `rev:${m}:${topicObj ? topicObj.id : ''}`,
          itemTitle: `${modeNames[m] || m}${topicObj ? ' · ' + topicObj.title : ''}`
        };
      }
    } catch {}

    const defaultLabels = {
      home: '學習首頁',
      drill: '互動特訓（即時計分）',
      records: '我的作答紀錄',
      bank: '歷年題庫列表',
      trends: '命題趨勢與 2027 推算',
      dbq: '資料回應題教學目錄',
      essay: '論述題教學目錄',
      skills: '答題技巧指南',
      practice: '我的作答紀錄',
      study: '課題溫習室目錄',
      timeline: '歷史時序表',
      mindmaps: '課題腦圖總覽',
      trainer: '範文練習室',
      facts: '史實多用途卡'
    };
    return { module: v, itemId: 'view:' + v, itemTitle: defaultLabels[v] || v };
  }

  function pushCurrentSlotToQueue() {
    if (!currentSlot || currentSlot.seconds <= 0) {
      currentSlot = null;
      return;
    }
    const last = pendingEvents[pendingEvents.length - 1];
    if (last && last.module === currentSlot.module && last.itemId === currentSlot.itemId) {
      last.seconds += currentSlot.seconds;
    } else {
      pendingEvents.push({ ...currentSlot });
    }
    currentSlot = null;
  }

  function flushActivity(useBeacon) {
    pushCurrentSlotToQueue();
    if (!session || !session.token || !isEnabled() || !pendingEvents.length) return;
    if (session.user && session.user.role === 'teacher') {
      pendingEvents = [];
      return;
    }
    const batch = pendingEvents.splice(0, pendingEvents.length);
    const payload = JSON.stringify({
      action: 'heartbeat',
      token: session.token,
      events: batch
    });

    if (useBeacon && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(cfg.apiUrl.trim(), new Blob([payload], { type: 'text/plain;charset=utf-8' }));
        return;
      } catch {}
    }

    fetch(cfg.apiUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
      redirect: 'follow',
      keepalive: Boolean(useBeacon)
    }).catch(() => {
      // 網路暫斷時放回佇列等待下次上報（最多保留 30 筆）
      pendingEvents = batch.concat(pendingEvents).slice(-30);
    });
  }

  function startTracking() {
    stopTracking();
    if (!isEnabled() || !session || (session.user && session.user.role === 'teacher')) return;
    lastInteractionAt = Date.now();

    trackerTimer = setInterval(() => {
      if (document.visibilityState !== 'visible') {
        pushCurrentSlotToQueue();
        return;
      }
      const idleSec = (Date.now() - lastInteractionAt) / 1000;
      if (idleSec > cfg.idleTimeoutSec) {
        pushCurrentSlotToQueue();
        return;
      }
      const snap = getCurrentActivitySnapshot();
      if (!snap) return;

      if (!currentSlot || currentSlot.module !== snap.module || currentSlot.itemId !== snap.itemId) {
        pushCurrentSlotToQueue();
        currentSlot = {
          module: snap.module,
          itemId: snap.itemId,
          itemTitle: snap.itemTitle,
          seconds: 1,
          ts: new Date().toISOString()
        };
      } else {
        currentSlot.seconds += 1;
      }
    }, 1000);

    flushTimer = setInterval(() => flushActivity(false), Math.max(15, cfg.heartbeatIntervalSec) * 1000);
  }

  function stopTracking() {
    if (trackerTimer) { clearInterval(trackerTimer); trackerTimer = null; }
    if (flushTimer) { clearInterval(flushTimer); flushTimer = null; }
    pushCurrentSlotToQueue();
  }

  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, () => { lastInteractionAt = Date.now(); }, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushActivity(true);
    } else {
      lastInteractionAt = Date.now();
    }
  });

  window.addEventListener('pagehide', () => flushActivity(true));

  // =========================================================================
  // UI 整合：登入頁改造、頂部身分列、修改密碼彈窗、教師專屬按鈕顯示
  // =========================================================================
  function syncRoleAndBarUI() {
    const isTeacher = Boolean(session && session.user && session.user.role === 'teacher');
    document.body.classList.toggle('is-teacher', isTeacher);
    document.querySelectorAll('.teacher-only').forEach(el => {
      el.classList.toggle('hidden', !isTeacher);
    });

    const classbar = document.querySelector('.classbar');
    const barLabel = classbar ? classbar.querySelector('span') : null;
    const lockBtn = document.getElementById('classLock');
    let pwBtn = document.getElementById('changePwBtn');

    if (session && session.user) {
      const u = session.user;
      if (barLabel) {
        const badge = isTeacher
          ? `👨‍🏫 教師管理員（${u.username}）`
          : `👤 ${u.className ? u.className + ' · ' : ''}${u.name}（${u.username}）`;
        barLabel.textContent = `${badge} · 歷史研習室`;
      }
      if (lockBtn) lockBtn.textContent = '登出';

      const canChangePw = isTeacher || cfg.allowStudentChangePassword;
      if (canChangePw && lockBtn && !pwBtn) {
        pwBtn = document.createElement('button');
        pwBtn.id = 'changePwBtn';
        pwBtn.type = 'button';
        pwBtn.className = 'noprint';
        pwBtn.textContent = '更改密碼';
        pwBtn.addEventListener('click', openChangePasswordDialog);
        lockBtn.parentNode.insertBefore(pwBtn, lockBtn);
      }
    } else {
      if (barLabel) barLabel.textContent = '版本 LEARN-20261025-R5 · 學生專用版';
      if (lockBtn) lockBtn.textContent = '返回密碼頁';
      if (pwBtn) pwBtn.remove();
    }
  }

  // 修改密碼 Dialog
  const pwDialog = document.createElement('dialog');
  pwDialog.id = 'hlChangePwDialog';
  pwDialog.innerHTML = `
    <h2 style="margin-top:0">更改登入密碼</h2>
    <p class="muted small">更改後將立即生效，請妥善記住新密碼。</p>
    <form id="hlChangePwForm">
      <label for="hlOldPw">目前密碼</label>
      <input id="hlOldPw" type="password" required autocomplete="current-password">
      <label for="hlNewPw">新密碼（4 至 64 個字元）</label>
      <input id="hlNewPw" type="password" required minlength="4" maxlength="64" autocomplete="new-password">
      <label for="hlNewPw2">再次輸入新密碼</label>
      <input id="hlNewPw2" type="password" required minlength="4" maxlength="64" autocomplete="new-password">
      <p id="hlPwErr" class="gate-error" role="alert"></p>
      <div class="actions" style="justify-content:flex-end;margin-bottom:0">
        <button type="button" id="hlCancelPw">取消</button>
        <button type="submit" class="primary" id="hlSubmitPw">確認更改</button>
      </div>
    </form>
  `;
  document.body.appendChild(pwDialog);

  function openChangePasswordDialog() {
    document.getElementById('hlChangePwForm').reset();
    document.getElementById('hlPwErr').textContent = '';
    if (typeof pwDialog.showModal === 'function') pwDialog.showModal();
  }

  document.getElementById('hlCancelPw').addEventListener('click', () => pwDialog.close());
  document.getElementById('hlChangePwForm').addEventListener('submit', async e => {
    e.preventDefault();
    const oldPw = document.getElementById('hlOldPw').value;
    const newPw = document.getElementById('hlNewPw').value;
    const newPw2 = document.getElementById('hlNewPw2').value;
    const errEl = document.getElementById('hlPwErr');
    const btn = document.getElementById('hlSubmitPw');
    errEl.textContent = '';

    if (newPw !== newPw2) {
      errEl.textContent = '兩次輸入的新密碼不一致。';
      return;
    }
    btn.disabled = true;
    btn.textContent = '正在更新…';
    try {
      const res = await apiCall('change_password', { oldPassword: oldPw, newPassword: newPw });
      if (res.token && session) {
        session.token = res.token;
        saveLocalSession(session);
      }
      pwDialog.close();
      if (typeof toast === 'function') toast('密碼已成功更新！');
    } catch (err) {
      errEl.textContent = err.message || '更新密碼失敗，請再試一次。';
    } finally {
      btn.disabled = false;
      btn.textContent = '確認更改';
    }
  });

  function logout() {
    flushActivity(true);
    stopTracking();
    clearLocalSession();
    syncRoleAndBarUI();
    if (typeof view === 'string' && view === 'admin') {
      view = 'home';
    }
  }

  function upgradeLoginGate() {
    if (!isEnabled()) return;
    const form = document.getElementById('classLogin');
    if (!form || document.getElementById('accountUsername')) return;

    const gateCard = form.closest('.gatecard');
    if (gateCard) {
      const desc = gateCard.querySelector('p.muted');
      if (desc) desc.innerHTML = '讀懂題目，以證據立論。<br>請使用你的個人帳號及密碼登入學習網站。';
      const foot = gateCard.querySelector('small');
      if (foot) foot.innerHTML = '系統將記錄你的溫習時間與學習進度供老師跟進。<br>共用電腦使用後，請務必按右上角「登出」。';
    }

    const pwLabel = form.querySelector('label[for="classPassword"]');
    const pwInput = document.getElementById('classPassword');
    const submitBtn = form.querySelector('button[type="submit"]');

    const userLabel = document.createElement('label');
    userLabel.setAttribute('for', 'accountUsername');
    userLabel.textContent = '個人帳號（例如班別學號 5A01，或教師帳號）';

    const userInput = document.createElement('input');
    userInput.id = 'accountUsername';
    userInput.type = 'text';
    userInput.required = true;
    userInput.maxLength = 64;
    userInput.autocomplete = 'username';
    userInput.placeholder = '請輸入帳號（例：5A01）';

    if (pwLabel) {
      pwLabel.textContent = '個人密碼';
      form.insertBefore(userLabel, pwLabel);
      form.insertBefore(userInput, pwLabel);
    }
    if (pwInput) pwInput.placeholder = '請輸入個人密碼';
    if (submitBtn) submitBtn.textContent = '登入歷史研習室 →';

    // Capture-phase 攔截登入表單，改走 Google Apps Script 驗證＋自動解密 packed.bin
    let busy = false;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (busy) return;

      const username = userInput.value.trim();
      const password = pwInput.value;
      const errEl = document.getElementById('classError');
      if (!username) { userInput.focus(); return; }
      if (!password) { pwInput.focus(); return; }

      busy = true;
      errEl.textContent = '';
      const origText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '正在驗證帳號並解密教材…'; }

      try {
        const res = await apiCall('login', { username, password, device: detectDevice() });
        await unlockWithPassword(res.packKey);

        saveLocalSession({ token: res.token, sessionId: res.sessionId, user: res.user });
        userInput.value = '';
        pwInput.value = '';
        errEl.textContent = '';

        document.body.classList.remove('class-locked');
        syncRoleAndBarUI();
        render();
        window.scrollTo(0, 0);
        startTracking();
        window.dispatchEvent(new CustomEvent('hl-unlocked', { detail: { user: res.user } }));
      } catch (err) {
        if (err && err.badPassword) {
          errEl.textContent = '後端教材解密金鑰（PACK_PASSWORD）不正確，請通知老師檢查設定。';
        } else if (err && err.unsupported) {
          errEl.textContent = '此瀏覽器不支援安全解密，請使用最新版 Chrome、Safari 或 Edge。';
        } else {
          errEl.textContent = err && err.message ? err.message : '登入失敗，請檢查網路連線後再試。';
        }
        pwInput.value = '';
        pwInput.focus();
      } finally {
        busy = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
      }
    }, true);

    // 登出時上報殘餘瀏覽時間並清除 Session
    const lockBtn = document.getElementById('classLock');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        logout();
        setTimeout(() => {
          const uInput = document.getElementById('accountUsername');
          if (uInput) uInput.focus();
        }, 0);
      }, true);
    }
  }

  // 重新整理頁面時自動恢復同分頁內的登入狀態
  async function tryResumeSession() {
    if (!isEnabled()) return;
    const saved = loadLocalSession();
    if (!saved) return;

    const errEl = document.getElementById('classError');
    const submitBtn = document.querySelector('#classLogin button[type="submit"]');
    const origText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '正在恢復登入工作階段…'; }
    try {
      session = saved;
      const res = await apiCall('resume', { token: saved.token });
      await unlockWithPassword(res.packKey);
      saveLocalSession({ token: saved.token, sessionId: res.sessionId || saved.sessionId, user: res.user });
      document.body.classList.remove('class-locked');
      syncRoleAndBarUI();
      render();
      startTracking();
      window.dispatchEvent(new CustomEvent('hl-unlocked', { detail: { user: res.user, resumed: true } }));
    } catch {
      clearLocalSession();
      syncRoleAndBarUI();
      if (errEl) errEl.textContent = '';
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
    }
  }

  // 供外部模組（teacher-admin.js / mobile-bridge.js）存取
  window.HLAuth = {
    isEnabled,
    getSession: () => session,
    getUser: () => (session ? session.user : null),
    isTeacher: () => Boolean(session && session.user && session.user.role === 'teacher'),
    apiCall,
    openChangePasswordDialog,
    logout,
    flushActivity: () => flushActivity(false),
    syncRoleAndBarUI
  };

  upgradeLoginGate();
  syncRoleAndBarUI();
  tryResumeSession();
})();
