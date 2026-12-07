/* 歷史研習室 — PWA & Capacitor Native Bridge */
(function () {
  'use strict';

  const isNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  const isStandalone = isNative || window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // 1. Register Service Worker for PWA offline caching (web/PWA mode only)
  if (!isNative && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // 2. Configure Native StatusBar (Capacitor Android/iOS)
  if (isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar) {
    const StatusBar = window.Capacitor.Plugins.StatusBar;
    StatusBar.setBackgroundColor({ color: '#102d3a' }).catch(() => {});
    StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
  }

  // 3. Inject Mobile Bottom Tab Bar & Slide-up Module Sheet
  const tabBar = document.createElement('nav');
  tabBar.id = 'mobileTabBar';
  tabBar.className = 'mobile-tabbar noprint';
  tabBar.setAttribute('aria-label', '手機快速導覽列');
  tabBar.innerHTML = `
    <button type="button" data-mtab="home">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z"/></svg>
      <span>首頁</span>
    </button>
    <button type="button" data-mtab="revision">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      <span>自主溫習</span>
    </button>
    <button type="button" data-mtab="bank">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      <span>歷年題庫</span>
    </button>
    <button type="button" data-mtab="study">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      <span>課題筆記</span>
    </button>
    <button type="button" data-mtab="more" id="mobileMoreBtn">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
      <span>全部功能</span>
    </button>
  `;
  document.body.appendChild(tabBar);

  const sheetBackdrop = document.createElement('div');
  sheetBackdrop.id = 'mobileSheetBackdrop';
  sheetBackdrop.className = 'mobile-sheet-backdrop hidden noprint';
  sheetBackdrop.innerHTML = `
    <section class="mobile-sheet" role="dialog" aria-modal="true" aria-label="全部學習功能">
      <div class="mobile-sheet-handle"></div>
      <div class="mobile-sheet-head">
        <h3>歷史研習室 · 全部功能</h3>
        <button type="button" class="mobile-sheet-close" id="closeMobileSheet">關閉</button>
      </div>
      <div class="mobile-sheet-group">核心溫習與實戰訓練</div>
      <div class="mobile-sheet-grid">
        <button type="button" data-mgo="admin" class="teacher-only hidden"><span class="mobile-sheet-badge">管</span>教師後台</button>
        <button type="button" data-mgo="revision"><span class="mobile-sheet-badge">測</span>自主溫習室</button>
        <button type="button" data-mgo="trainer"><span class="mobile-sheet-badge">練</span>範文練習室</button>
        <button type="button" data-mgo="facts"><span class="mobile-sheet-badge">用</span>史實多用途卡</button>
        <button type="button" data-mgo="timeline"><span class="mobile-sheet-badge">時</span>歷史時序表</button>
        <button type="button" data-mgo="mindmaps"><span class="mobile-sheet-badge">圖</span>課題腦圖</button>
        <button type="button" data-mgo="study"><span class="mobile-sheet-badge">新</span>課題溫習室</button>
        <button type="button" data-mgo="practice"><span class="mobile-sheet-badge">07</span>練習與回顧</button>
      </div>
      <div class="mobile-sheet-group">歷年試題與答題教學</div>
      <div class="mobile-sheet-grid">
        <button type="button" data-mgo="home"><span class="mobile-sheet-badge">01</span>學習首頁</button>
        <button type="button" data-mgo="bank"><span class="mobile-sheet-badge">02</span>歷年題庫</button>
        <button type="button" data-mgo="trends"><span class="mobile-sheet-badge">03</span>命題趨勢</button>
        <button type="button" data-mgo="dbq"><span class="mobile-sheet-badge">04</span>資料回應題教學</button>
        <button type="button" data-mgo="essay"><span class="mobile-sheet-badge">05</span>論述題教學</button>
        <button type="button" data-mgo="skills"><span class="mobile-sheet-badge">06</span>答題技巧速覽</button>
      </div>
      <div class="mobile-sheet-actions" id="mobileSheetActions"></div>
    </section>
  `;
  document.body.appendChild(sheetBackdrop);

  // iOS / Browser Install Guide Dialog
  const installDialog = document.createElement('dialog');
  installDialog.id = 'pwaInstallDialog';
  installDialog.innerHTML = `
    <h2 style="margin-top:0">安裝「歷史研習室」到手機桌面</h2>
    <p class="muted small">加入主畫面後可全螢幕開啟，並支援離線溫習。</p>
    <div class="pwa-guide-steps" id="pwaGuideSteps"></div>
    <div class="actions" style="justify-content:flex-end;margin-bottom:0">
      <button type="button" class="primary" id="closePwaDialog">知道了</button>
    </div>
  `;
  document.body.appendChild(installDialog);
  document.getElementById('closePwaDialog').addEventListener('click', () => installDialog.close());

  function closeSheet() {
    sheetBackdrop.classList.add('hidden');
  }

  function openSheet() {
    if (window.HLAuth && typeof window.HLAuth.syncRoleAndBarUI === 'function') {
      window.HLAuth.syncRoleAndBarUI();
    }
    syncMobileUI();
    sheetBackdrop.classList.remove('hidden');
  }

  document.getElementById('closeMobileSheet').addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', e => {
    if (e.target === sheetBackdrop) closeSheet();
  });

  // 4. PWA Install Prompt Handling
  let deferredInstallPrompt = null;

  function triggerInstallFlow() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.finally(() => {
        deferredInstallPrompt = null;
        renderInstallButtons();
      });
      return;
    }
    const stepsEl = document.getElementById('pwaGuideSteps');
    if (isIOS) {
      stepsEl.innerHTML = `
        <div class="pwa-guide-step"><strong>步驟 1：</strong>點擊 Safari 底部或頂部工具列的<strong>「分享」按鈕（方框向上箭頭 ⬆️）</strong>。</div>
        <div class="pwa-guide-step"><strong>步驟 2：</strong>向下滑動選單，點選<strong>「加入主畫面」（Add to Home Screen）</strong>，再按右上角「新增」即可。</div>
      `;
    } else {
      stepsEl.innerHTML = `
        <div class="pwa-guide-step"><strong>步驟 1：</strong>點擊瀏覽器右上角的<strong>選單按鈕（⋮ 或 ⋯）</strong>。</div>
        <div class="pwa-guide-step"><strong>步驟 2：</strong>選擇<strong>「安裝應用程式」</strong>或<strong>「加到主畫面」</strong>即可在桌面建立專屬圖示。</div>
      `;
    }
    if (typeof installDialog.showModal === 'function') installDialog.showModal();
  }

  function renderInstallButtons() {
    const existing = document.getElementById('topInstallBtn');
    if (isStandalone) {
      if (existing) existing.remove();
      document.getElementById('mobileSheetActions').innerHTML = '';
      return;
    }
    // Add subtle install button in classbar when running in regular browser
    const classbar = document.querySelector('.classbar');
    if (classbar && !existing) {
      const btn = document.createElement('button');
      btn.id = 'topInstallBtn';
      btn.type = 'button';
      btn.className = 'pwa-install-btn noprint';
      btn.textContent = '📲 安裝到手機桌面';
      btn.addEventListener('click', triggerInstallFlow);
      const lockBtn = document.getElementById('classLock');
      if (lockBtn) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap';
        lockBtn.parentNode.insertBefore(wrap, lockBtn);
        wrap.appendChild(btn);
        wrap.appendChild(lockBtn);
      }
    }
    const sheetActions = document.getElementById('mobileSheetActions');
    if (sheetActions) {
      sheetActions.innerHTML = `<button type="button" class="pwa-install-btn" id="sheetInstallBtn">📲 安裝 App 到主畫面（支援離線溫習）</button>`;
      document.getElementById('sheetInstallBtn').addEventListener('click', () => {
        closeSheet();
        triggerInstallFlow();
      });
    }
  }

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    renderInstallButtons();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (typeof toast === 'function') toast('已成功將「歷史研習室」安裝到主畫面！');
    const existing = document.getElementById('topInstallBtn');
    if (existing) existing.remove();
  });

  renderInstallButtons();

  // 5. Sync Mobile Tab Bar & Sheet Active States
  function getCurrentView() {
    try { return typeof view === 'string' ? view : 'home'; } catch { return 'home'; }
  }

  function syncMobileUI() {
    const cur = getCurrentView();
    const mappedTab = cur === 'detail' ? 'bank' : cur;
    const primaryTabs = new Set(['home', 'revision', 'bank', 'study']);
    tabBar.querySelectorAll('button[data-mtab]').forEach(btn => {
      const key = btn.dataset.mtab;
      if (key === 'more') {
        btn.classList.toggle('active', !primaryTabs.has(mappedTab));
      } else {
        btn.classList.toggle('active', key === mappedTab);
      }
    });
    sheetBackdrop.querySelectorAll('button[data-mgo]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mgo === mappedTab);
    });
  }

  function navigateToModule(target) {
    closeSheet();
    const navBtn = document.querySelector(`.sidebar .nav button[data-nav="${target}"]`);
    if (navBtn) {
      navBtn.click();
    } else if (typeof go === 'function') {
      go(target);
    }
    syncMobileUI();
  }

  tabBar.addEventListener('click', e => {
    const btn = e.target.closest('button[data-mtab]');
    if (!btn) return;
    const target = btn.dataset.mtab;
    if (target === 'more') {
      if (sheetBackdrop.classList.contains('hidden')) openSheet();
      else closeSheet();
      return;
    }
    navigateToModule(target);
  });

  sheetBackdrop.addEventListener('click', e => {
    const btn = e.target.closest('button[data-mgo]');
    if (!btn) return;
    navigateToModule(btn.dataset.mgo);
  });

  // Wrap global render() to keep mobile bottom tab bar in sync
  if (typeof render === 'function') {
    const originalRender = render;
    render = function () {
      const result = originalRender.apply(this, arguments);
      syncMobileUI();
      return result;
    };
  }

  // 6. Browser History & Android Hardware Back Button Navigation
  let suppressHistoryPush = false;

  function captureNavState() {
    return {
      hlApp: true,
      view: getCurrentView(),
      selected: typeof selected !== 'undefined' ? selected : null,
      guideId: typeof guideId !== 'undefined' ? guideId : null,
      studyTopicId: typeof studyTopicId !== 'undefined' ? studyTopicId : ''
    };
  }

  function pushAppHistory() {
    if (suppressHistoryPush || document.body.classList.contains('class-locked')) return;
    try {
      const next = captureNavState();
      const cur = history.state;
      if (!cur || !cur.hlApp || cur.view !== next.view || cur.selected !== next.selected || cur.guideId !== next.guideId || cur.studyTopicId !== next.studyTopicId) {
        history.pushState(next, '');
      }
    } catch {}
  }

  if (typeof go === 'function') {
    const origGo = go;
    go = function (v) {
      const res = origGo.apply(this, arguments);
      pushAppHistory();
      return res;
    };
  }

  if (typeof openQ === 'function') {
    const origOpenQ = openQ;
    openQ = function (id) {
      const res = origOpenQ.apply(this, arguments);
      pushAppHistory();
      return res;
    };
  }

  window.addEventListener('popstate', e => {
    if (document.body.classList.contains('class-locked')) return;
    if (typeof window.hlMindMapLightboxOpen === 'function' && window.hlMindMapLightboxOpen()) {
      window.hlCloseMindMapLightbox();
      return;
    }
    if (!sheetBackdrop.classList.contains('hidden')) {
      closeSheet();
      return;
    }
    const openDialog = document.querySelector('dialog[open]');
    if (openDialog) {
      openDialog.close();
      return;
    }
    if (e.state && e.state.hlApp) {
      suppressHistoryPush = true;
      try {
        if (typeof selected !== 'undefined') selected = e.state.selected;
        if (typeof guideId !== 'undefined') guideId = e.state.guideId;
        if (typeof studyTopicId !== 'undefined') studyTopicId = e.state.studyTopicId || '';
        if (typeof go === 'function') go(e.state.view || 'home');
      } finally {
        suppressHistoryPush = false;
      }
    }
  });

  // Handle PWA shortcut query param (?tab=revision|bank|study|mindmaps) once unlocked
  let handledInitialShortcut = false;
  window.addEventListener('hl-unlocked', () => {
    try { history.replaceState(captureNavState(), ''); } catch {}
    if (!handledInitialShortcut) {
      handledInitialShortcut = true;
      const tabParam = new URLSearchParams(location.search).get('tab');
      if (tabParam && ['revision', 'bank', 'study', 'mindmaps', 'trainer', 'facts', 'timeline', 'practice'].includes(tabParam)) {
        navigateToModule(tabParam);
        return;
      }
    }
    syncMobileUI();
  });

  // Android Native Hardware Back Button (Capacitor App Plugin)
  let lastBackExitAttempt = 0;
  if (isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
    window.Capacitor.Plugins.App.addListener('backButton', ({ canGoBack }) => {
      if (typeof window.hlMindMapLightboxOpen === 'function' && window.hlMindMapLightboxOpen()) {
        window.hlCloseMindMapLightbox();
        return;
      }
      if (!sheetBackdrop.classList.contains('hidden')) {
        closeSheet();
        return;
      }
      const openDialog = document.querySelector('dialog[open]');
      if (openDialog) {
        openDialog.close();
        return;
      }
      if (!document.body.classList.contains('class-locked')) {
        const cur = getCurrentView();
        if (cur === 'detail') {
          navigateToModule('bank');
          return;
        }
        if (canGoBack && history.state && history.state.hlApp && cur !== 'home') {
          history.back();
          return;
        }
        if (cur !== 'home') {
          navigateToModule('home');
          return;
        }
      }
      const now = Date.now();
      if (now - lastBackExitAttempt < 2000) {
        window.Capacitor.Plugins.App.exitApp();
      } else {
        lastBackExitAttempt = now;
        if (typeof toast === 'function') toast('再按一次返回鍵即可離開歷史研習室');
      }
    });
  }

  // 7. Native File Export / Share Bridge for Progress JSON Backup
  if (typeof download === 'function') {
    const webDownload = download;
    download = async function (name, text, type) {
      // Capacitor Native App (Android / iOS): write file to cache & open native Share/Save dialog
      if (isNative && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share) {
        try {
          const { Filesystem, Share } = window.Capacitor.Plugins;
          const written = await Filesystem.writeFile({
            path: name,
            data: text,
            directory: 'CACHE',
            encoding: 'utf8'
          });
          await Share.share({
            title: name,
            url: written.uri,
            dialogTitle: '儲存或分享學習進度備份'
          });
          if (typeof toast === 'function') toast('已開啟系統分享／儲存選單，請選擇儲存位置。');
          return;
        } catch (err) {
          if (err && /cancel|dismiss/i.test(String(err.message || err))) return;
        }
      }

      // iOS Standalone PWA fallback via Web Share API (if supported)
      if (isIOS && isStandalone && navigator.canShare && typeof File === 'function') {
        try {
          const file = new File([text], name, { type: type || 'application/json' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ title: name, files: [file] });
            return;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      return webDownload(name, text, type);
    };
  }
})();
