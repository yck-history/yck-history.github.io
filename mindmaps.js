/* 歷史研習室 — 課題腦圖模組（AES-256-GCM 加密圖檔即時解密 + 全套 7 大課題 25 張 + 全螢幕縮放檢視器） */
(function () {
  'use strict';

  const MM_TOPICS = [
    {
      key: '01',
      code: '課題 1',
      title: '香港史',
      match: /香港/,
      fallbackIndex: 0,
      maps: [
        { id: '01-p1', part: 1, title: '政治行政轉變與華人地位', full: './mindmaps/01-p1.enc', thumb: './mindmaps/thumbs/01-p1.enc' },
        { id: '01-p2', part: 2, title: '經濟轉型都市化與人口互動', full: './mindmaps/01-p2.enc', thumb: './mindmaps/thumbs/01-p2.enc' },
        { id: '01-p3', part: 3, title: '中外文化共存共融與本地承傳', full: './mindmaps/01-p3.enc', thumb: './mindmaps/thumbs/01-p3.enc' },
        { id: '01-p4', part: 4, title: '中港關係亞太角色與中國因素推論', full: './mindmaps/01-p4.enc', thumb: './mindmaps/thumbs/01-p4.enc' }
      ]
    },
    {
      key: '02',
      code: '課題 2',
      title: '中國現代化',
      match: /中國/,
      fallbackIndex: 1,
      maps: [
        { id: '02-p1', part: 1, title: '晚清改革辛亥與五四比較', full: './mindmaps/02-p1.enc', thumb: './mindmaps/thumbs/02-p1.enc' },
        { id: '02-p2', part: 2, title: '南京十年成效與中共勝因推論', full: './mindmaps/02-p2.enc', thumb: './mindmaps/thumbs/02-p2.enc' },
        { id: '02-p3', part: 3, title: '毛時代政制與現代化成敗分析', full: './mindmaps/02-p3.enc', thumb: './mindmaps/thumbs/02-p3.enc' },
        { id: '02-p4', part: 4, title: '鄧時代改革開放外交與領袖比較', full: './mindmaps/02-p4.enc', thumb: './mindmaps/thumbs/02-p4.enc' }
      ]
    },
    {
      key: '03',
      code: '課題 3',
      title: '日本現代化',
      match: /日本/,
      fallbackIndex: 2,
      maps: [
        { id: '03-p1', part: 1, title: '廿世紀初現代化與軍國主義興起', full: './mindmaps/03-p1.enc', thumb: './mindmaps/thumbs/03-p1.enc' },
        { id: '03-p2', part: 2, title: '戰後政經復甦經濟奇蹟與泡沫爆破', full: './mindmaps/03-p2.enc', thumb: './mindmaps/thumbs/03-p2.enc' },
        { id: '03-p3', part: 3, title: '戰後社會轉變與日本對亞洲關係', full: './mindmaps/03-p3.enc', thumb: './mindmaps/thumbs/03-p3.enc' }
      ]
    },
    {
      key: '04',
      code: '課題 4.1',
      title: '兩次世界大戰',
      match: /兩次世界大戰|世界大戰|兩次大戰/,
      fallbackIndex: 3,
      maps: [
        { id: '04-p1', part: 1, title: '一戰成因與主因推論', full: './mindmaps/04-p1.enc', thumb: './mindmaps/thumbs/04-p1.enc' },
        { id: '04-p2', part: 2, title: '戰間期與二戰爆發因果', full: './mindmaps/04-p2.enc', thumb: './mindmaps/thumbs/04-p2.enc' },
        { id: '04-p3', part: 3, title: '集體安全與維和成效分析', full: './mindmaps/04-p3.enc', thumb: './mindmaps/thumbs/04-p3.enc' },
        { id: '04-p4', part: 4, title: '戰後秩序與兩戰歷史意義', full: './mindmaps/04-p4.enc', thumb: './mindmaps/thumbs/04-p4.enc' }
      ]
    },
    {
      key: '05',
      code: '課題 4.2',
      title: '冷戰',
      match: /冷戰/,
      fallbackIndex: 4,
      maps: [
        { id: '05-p1', part: 1, title: '冷戰起源與五大階段演變', full: './mindmaps/05-p1.enc', thumb: './mindmaps/thumbs/05-p1.enc' },
        { id: '05-p2', part: 2, title: '緩和結束主因與核戰恐懼推論', full: './mindmaps/05-p2.enc', thumb: './mindmaps/thumbs/05-p2.enc' },
        { id: '05-p3', part: 3, title: '以阿種族隔離與巴爾幹衝突分析', full: './mindmaps/05-p3.enc', thumb: './mindmaps/thumbs/05-p3.enc' },
        { id: '05-p4', part: 4, title: '聯合國維和成效與跨課題整合', full: './mindmaps/05-p4.enc', thumb: './mindmaps/thumbs/05-p4.enc' }
      ]
    },
    {
      key: '06',
      code: '課題 5.1',
      title: '歐洲經濟統合',
      match: /歐洲|歐盟|統合/,
      fallbackIndex: 5,
      maps: [
        { id: '06-p1', part: 1, title: '戰後東西歐重建與美蘇角色', full: './mindmaps/06-p1.enc', thumb: './mindmaps/thumbs/06-p1.enc' },
        { id: '06-p2', part: 2, title: '西歐統合與東歐經互會演進', full: './mindmaps/06-p2.enc', thumb: './mindmaps/thumbs/06-p2.enc' },
        { id: '06-p3', part: 3, title: '統合主因推論意義與疑歐困難', full: './mindmaps/06-p3.enc', thumb: './mindmaps/thumbs/06-p3.enc' }
      ]
    },
    {
      key: '07',
      code: '課題 5.2',
      title: '社會及文化國際協作',
      match: /社會|文化|國際協作|協作/,
      fallbackIndex: 6,
      maps: [
        { id: '07-p1', part: 1, title: '人口資源環境與科技醫療成效', full: './mindmaps/07-p1.enc', thumb: './mindmaps/thumbs/07-p1.enc' },
        { id: '07-p2', part: 2, title: '人權文化遺產與國際組織角色', full: './mindmaps/07-p2.enc', thumb: './mindmaps/thumbs/07-p2.enc' },
        { id: '07-p3', part: 3, title: '協作障礙主因推論與聯合國評估', full: './mindmaps/07-p3.enc', thumb: './mindmaps/thumbs/07-p3.enc' }
      ]
    }
  ];

  const ALL_MAPS = MM_TOPICS.flatMap(t =>
    t.maps.map(m => ({
      ...m,
      topicKey: t.key,
      topicCode: t.code,
      topicTitle: t.title,
      totalInTopic: t.maps.length
    }))
  );

  // =========================================================
  // AES-256-GCM 加密圖檔即時解密與記憶體 Blob URL 快取
  // =========================================================
  const blobUrlCache = new Map();
  const inflightCache = new Map();
  const BLANK_SVG = 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 226"%3E%3Crect width="320" height="226" fill="%23eef4f1"/%3E%3C/svg%3E';

  function loadDecryptedUrl(encPath, aadStr) {
    if (blobUrlCache.has(encPath)) return Promise.resolve(blobUrlCache.get(encPath));
    if (inflightCache.has(encPath)) return inflightCache.get(encPath);

    const p = (async () => {
      if (typeof window.hlDecryptMedia !== 'function') throw new Error('NO_DECRYPTOR');
      const res = await fetch(encPath);
      if (!res.ok) throw new Error('FETCH_' + res.status);
      const buf = await res.arrayBuffer();
      const plain = await window.hlDecryptMedia(buf, aadStr);
      const url = URL.createObjectURL(new Blob([plain], { type: 'image/webp' }));
      blobUrlCache.set(encPath, url);
      return url;
    })().finally(() => {
      inflightCache.delete(encPath);
    });

    inflightCache.set(encPath, p);
    return p;
  }

  function revokeAllBlobUrls() {
    for (const url of blobUrlCache.values()) {
      try { URL.revokeObjectURL(url); } catch {}
    }
    blobUrlCache.clear();
    inflightCache.clear();
  }

  window.addEventListener('hl-locked', revokeAllBlobUrls);

  let thumbObserver = null;
  function hydrateEncryptedThumbs() {
    const imgs = document.querySelectorAll('img[data-mm-enc]');
    if (!imgs.length) return;

    const loadImg = img => {
      const path = img.dataset.mmEnc;
      const aad = img.dataset.mmAad;
      if (!path || img.dataset.mmLoaded === '1') return;
      img.dataset.mmLoaded = '1';
      loadDecryptedUrl(path, aad)
        .then(url => { img.src = url; })
        .catch(() => { img.dataset.mmLoaded = ''; });
    };

    if ('IntersectionObserver' in window) {
      if (thumbObserver) thumbObserver.disconnect();
      thumbObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            thumbObserver.unobserve(entry.target);
            loadImg(entry.target);
          }
        });
      }, { rootMargin: '250px' });
      imgs.forEach(img => {
        if (blobUrlCache.has(img.dataset.mmEnc)) {
          img.src = blobUrlCache.get(img.dataset.mmEnc);
          img.dataset.mmLoaded = '1';
        } else {
          thumbObserver.observe(img);
        }
      });
    } else {
      imgs.forEach(loadImg);
    }
  }

  let mmTopicFilter = '';
  let mmQuery = '';

  function safeEsc(s) {
    return typeof esc === 'function'
      ? esc(s)
      : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function findStudyTopicForMindMap(mmTopic) {
    if (typeof D === 'undefined' || !D || !Array.isArray(D.studyTopics)) return null;
    const byName = D.studyTopics.find(t => mmTopic.match.test(t.title || ''));
    if (byName) return byName;
    return D.studyTopics[mmTopic.fallbackIndex] || null;
  }

  function findMindMapTopicForStudyTopic(studyTopic) {
    if (!studyTopic) return null;
    return MM_TOPICS.find(t => t.match.test(studyTopic.title || '')) || null;
  }

  function filteredMaps() {
    const q = mmQuery.trim().toLowerCase();
    return ALL_MAPS.filter(m => {
      if (mmTopicFilter && m.topicKey !== mmTopicFilter) return false;
      if (!q) return true;
      return `${m.topicCode} ${m.topicTitle} P${m.part} ${m.title}`.toLowerCase().includes(q);
    });
  }

  function renderMindMapCard(m) {
    const studyTopic = findStudyTopicForMindMap(MM_TOPICS.find(t => t.key === m.topicKey));
    const aad = `hkdse-history-lab-mm-v1:thumb:${m.id}`;
    const cached = blobUrlCache.get(m.thumb);
    return `
      <article class="mm-card">
        <button type="button" class="mm-thumb-btn" data-mm-open="${safeEsc(m.id)}" aria-label="放大檢視：${safeEsc(m.topicTitle)} P${m.part} ${safeEsc(m.title)}">
          <img src="${cached || BLANK_SVG}" data-mm-enc="${safeEsc(m.thumb)}" data-mm-aad="${safeEsc(aad)}" alt="${safeEsc(m.topicTitle)} P${m.part} ${safeEsc(m.title)}" decoding="async">
          <span class="mm-thumb-badge">${safeEsc(m.topicCode)} · P${m.part}/${m.totalInTopic}</span>
          <span class="mm-thumb-hint">🔍 放大檢視</span>
        </button>
        <div class="mm-card-body">
          <h3>${safeEsc(m.title)}</h3>
          <div class="mm-card-actions">
            <button type="button" class="primary" data-mm-open="${safeEsc(m.id)}">全螢幕檢視</button>
            ${studyTopic ? `<button type="button" data-study-topic="${safeEsc(studyTopic.id)}">對應課題筆記 →</button>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function mindmapsPage() {
    const list = filteredMaps();
    const visibleTopics = MM_TOPICS.filter(t => list.some(m => m.topicKey === t.key));

    const topicButtons = [
      `<button type="button" data-mm-topic="all" class="${!mmTopicFilter ? 'active' : ''}">全部課題<span>${ALL_MAPS.length}</span></button>`,
      ...MM_TOPICS.map(t => `<button type="button" data-mm-topic="${t.key}" class="${mmTopicFilter === t.key ? 'active' : ''}">${safeEsc(t.title)}<span>${t.maps.length}</span></button>`)
    ].join('');

    const sectionsHtml = visibleTopics.length
      ? visibleTopics.map(t => {
          const maps = list.filter(m => m.topicKey === t.key);
          const studyTopic = findStudyTopicForMindMap(t);
          return `
            <section class="mm-topic-section">
              <div class="mm-topic-head">
                <h2><span class="mm-code">${safeEsc(t.code)}</span>${safeEsc(t.title)} <small class="muted">（${maps.length} 張）</small></h2>
                ${studyTopic ? `<button type="button" data-study-topic="${safeEsc(studyTopic.id)}">前往本課題文字筆記 →</button>` : ''}
              </div>
              <div class="mm-grid">${maps.map(renderMindMapCard).join('')}</div>
            </section>
          `;
        }).join('')
      : '<div class="empty">沒有符合條件的腦圖，請清除關鍵字或切換課題。</div>';

    const pageTitle = typeof title === 'function'
      ? title('課題溫習腦圖', '一圖總覽核心脈絡、高頻考點與奪星推論；所有腦圖均採加密保護，只供本校同學登入溫習。')
      : '<h1>課題溫習腦圖</h1>';

    return (
      pageTitle +
      `<section class="mm-hero">
        <div>
          <span class="tag teal">全套 ${MM_TOPICS.length} 大課題 · 加密保護特大字版</span>
          <h2>先看全景架構，再落筆扣題論證。</h2>
          <p>收錄全套 ${ALL_MAPS.length} 張 HKDSE 歷史科溫習腦圖，涵蓋香港史、中國、日本、兩次大戰、冷戰、歐洲統合及社會文化協作。點擊圖片即可開啟全螢幕檢視，支援放大縮小、拖曳移動、左右切換與列印。</p>
        </div>
        <div class="mm-hero-stat">
          <b>${ALL_MAPS.length}</b>
          <small>張加密高清腦圖 · ${MM_TOPICS.length} 大課題</small>
        </div>
      </section>
      <div class="mm-filter-bar noprint">
        <div class="mm-topic-pills" role="group" aria-label="按課題篩選腦圖">${topicButtons}</div>
        <div class="mm-search-row">
          <label class="sr" for="mmSearch">搜尋腦圖標題或課題</label>
          <input id="mmSearch" value="${safeEsc(mmQuery)}" placeholder="搜尋腦圖關鍵字，例如：五四、冷戰、集體安全、中港關係…">
          <button type="button" data-mm-reset="1">重設</button>
        </div>
      </div>
      <div class="resulthead">
        <b>顯示 ${list.length} / ${ALL_MAPS.length} 張腦圖</b>
        <small class="muted">點擊圖片放大 · 支援雙指縮放與鍵盤 ← → 切換 · 只供本校課堂溫習，請勿外傳</small>
      </div>
      ${sectionsHtml}`
    );
  }

  // Hook into global render(), studyHome(), topicStudy(), home()
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      if (typeof view === 'string' && view === 'mindmaps') {
        document.querySelectorAll('[data-nav]').forEach(b =>
          b.classList.toggle('active', b.dataset.nav === 'mindmaps')
        );
        const app = document.getElementById('app');
        if (app) app.innerHTML = mindmapsPage();
      } else {
        prevRender.apply(this, arguments);
      }
      hydrateEncryptedThumbs();
    };
  }

  if (typeof studyHome === 'function') {
    const prevStudyHome = studyHome;
    studyHome = function () {
      return (
        `<div class="actions noprint" style="margin-bottom:10px">` +
        `<button type="button" class="primary" data-mm-go-topic="all">瀏覽全套 ${ALL_MAPS.length} 張課題腦圖 →</button>` +
        `</div>` +
        prevStudyHome.apply(this, arguments)
      );
    };
  }

  if (typeof topicStudy === 'function') {
    const prevTopicStudy = topicStudy;
    topicStudy = function () {
      const html = prevTopicStudy.apply(this, arguments);
      if (typeof D === 'undefined' || !D || !Array.isArray(D.studyTopics)) return html;
      const st = D.studyTopics.find(t => t.id === studyTopicId);
      const mmTopic = findMindMapTopicForStudyTopic(st);
      if (!mmTopic) return html;

      const panel = `
        <section class="mm-study-panel noprint" aria-label="本課題溫習腦圖">
          <div class="mm-study-panel-head">
            <h3>🗺️ 本課題溫習腦圖（${safeEsc(mmTopic.code)} · ${mmTopic.maps.length} 張）</h3>
            <button type="button" data-mm-go-topic="${mmTopic.key}">開啟腦圖專頁 →</button>
          </div>
          <div class="mm-study-strip">
            ${mmTopic.maps.map(m => {
              const aad = `hkdse-history-lab-mm-v1:thumb:${m.id}`;
              const cached = blobUrlCache.get(m.thumb);
              return `
                <button type="button" class="mm-mini-card" data-mm-open="${safeEsc(m.id)}" data-mm-scope="${mmTopic.key}">
                  <img src="${cached || BLANK_SVG}" data-mm-enc="${safeEsc(m.thumb)}" data-mm-aad="${safeEsc(aad)}" alt="${safeEsc(m.title)}" decoding="async">
                  <span><small>P${m.part}/${mmTopic.maps.length}</small>${safeEsc(m.title)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </section>
      `;

      const anchor = '<div class="study-layout">';
      if (html.includes(anchor)) {
        return html.replace(anchor, panel + anchor);
      }
      return panel + html;
    };
  }

  if (typeof home === 'function') {
    const prevHome = home;
    home = function () {
      const base = prevHome.apply(this, arguments);
      const card = `
        <section class="mm-home-card noprint">
          <div>
            <span class="tag teal">全套 ${ALL_MAPS.length} 張加密高清腦圖</span>
            <h3>課題溫習腦圖總覽</h3>
            <p>涵蓋七大課題完整脈絡與奪星推論，支援全螢幕縮放與離線閱讀。</p>
          </div>
          <button type="button" class="primary" data-mm-go-topic="all">開啟課題腦圖 →</button>
        </section>
      `;
      const marker = '<section class="hero">';
      if (base.includes(marker)) {
        return base.replace(marker, card + marker);
      }
      return card + base;
    };
  }

  // =========================================================
  // Interactive Fullscreen Zoom & Pan Lightbox + Student Watermark
  // =========================================================
  const lightbox = document.createElement('div');
  lightbox.id = 'mmLightbox';
  lightbox.className = 'mm-lightbox hidden';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', '課題腦圖全螢幕檢視');
  lightbox.innerHTML = `
    <div class="mm-lb-top">
      <div class="mm-lb-meta">
        <strong id="mmLbTitle"></strong>
        <small id="mmLbSub"></small>
      </div>
      <div class="mm-lb-tools">
        <button type="button" id="mmZoomOut" aria-label="縮小">－</button>
        <span class="mm-lb-zoom-readout" id="mmZoomLabel">100%</span>
        <button type="button" id="mmZoomIn" aria-label="放大">＋</button>
        <button type="button" id="mmZoomReset">適合畫面</button>
        <button type="button" id="mmPrintBtn">列印</button>
        <button type="button" id="mmOpenRaw">新分頁</button>
        <button type="button" class="mm-lb-close" id="mmLbClose">✕ 關閉</button>
      </div>
    </div>
    <div class="mm-lb-stage" id="mmLbStage">
      <button type="button" class="mm-lb-nav mm-lb-prev" id="mmLbPrev" aria-label="上一張腦圖">‹</button>
      <img id="mmLbImg" alt="" draggable="false">
      <div class="mm-lb-watermark" id="mmLbWatermark" aria-hidden="true"></div>
      <button type="button" class="mm-lb-nav mm-lb-next" id="mmLbNext" aria-label="下一張腦圖">›</button>
      <div class="mm-lb-loading hidden" id="mmLbLoading">正在安全解密高清原圖…</div>
    </div>
    <div class="mm-lb-foot">
      <span id="mmLbCounter"></span>
      <span>滑鼠滾輪／雙擊／雙指捏合縮放 · 放大後可拖曳移動 · 只供本校溫習，請勿外傳</span>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbTitle = document.getElementById('mmLbTitle');
  const lbSub = document.getElementById('mmLbSub');
  const lbImg = document.getElementById('mmLbImg');
  const lbStage = document.getElementById('mmLbStage');
  const lbLoading = document.getElementById('mmLbLoading');
  const lbCounter = document.getElementById('mmLbCounter');
  const lbZoomLabel = document.getElementById('mmZoomLabel');
  const lbPrev = document.getElementById('mmLbPrev');
  const lbNext = document.getElementById('mmLbNext');
  const lbOpenRaw = document.getElementById('mmOpenRaw');
  const lbWatermark = document.getElementById('mmLbWatermark');

  let lbList = ALL_MAPS;
  let lbIndex = 0;
  let currentFullBlobUrl = '';
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let isOpen = false;
  let lastTapTime = 0;

  function updateWatermark() {
    const u = window.HLAuth && typeof window.HLAuth.getUser === 'function' ? window.HLAuth.getUser() : null;
    if (u && u.username) {
      const stamp = `YCK HISTORY · ${u.username}`;
      lbWatermark.textContent = Array(12).fill(stamp).join('　　　');
    } else {
      lbWatermark.textContent = 'YCK HISTORY · 僅供本校課堂溫習';
    }
  }

  function applyTransform() {
    lbImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    lbZoomLabel.textContent = Math.round(scale * 100) + '%';
  }

  function resetTransform() {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  }

  function setZoom(nextScale) {
    const clamped = Math.max(1, Math.min(4.5, nextScale));
    if (clamped === 1) {
      tx = 0;
      ty = 0;
    } else {
      const ratio = clamped / scale;
      tx *= ratio;
      ty *= ratio;
    }
    scale = clamped;
    applyTransform();
  }

  function preloadAdjacent() {
    [lbIndex - 1, lbIndex + 1].forEach(i => {
      if (i >= 0 && i < lbList.length) {
        const adj = lbList[i];
        loadDecryptedUrl(adj.full, `hkdse-history-lab-mm-v1:full:${adj.id}`).catch(() => {});
      }
    });
  }

  function renderLightboxSlide() {
    const item = lbList[lbIndex];
    if (!item) return;
    resetTransform();
    updateWatermark();
    currentFullBlobUrl = '';
    lbTitle.textContent = `${item.topicCode} ${item.topicTitle} · P${item.part} ${item.title}`;
    lbSub.textContent = '加密高清腦圖（點擊「適合畫面」重置縮放）';
    lbCounter.textContent = `第 ${lbIndex + 1} / ${lbList.length} 張`;
    lbPrev.disabled = lbIndex <= 0;
    lbNext.disabled = lbIndex >= lbList.length - 1;

    lbImg.alt = `${item.topicTitle} ${item.title}`;
    lbImg.src = blobUrlCache.get(item.thumb) || BLANK_SVG;
    lbLoading.classList.remove('hidden');

    const fullAad = `hkdse-history-lab-mm-v1:full:${item.id}`;
    loadDecryptedUrl(item.full, fullAad)
      .then(url => {
        if (lbList[lbIndex] && lbList[lbIndex].id === item.id) {
          currentFullBlobUrl = url;
          lbImg.src = url;
          lbLoading.classList.add('hidden');
        }
      })
      .catch(() => {
        lbLoading.classList.add('hidden');
      });
    preloadAdjacent();
  }

  function openLightbox(mapId, scopeTopicKey) {
    if (scopeTopicKey) {
      lbList = ALL_MAPS.filter(m => m.topicKey === scopeTopicKey);
    } else if (typeof view === 'string' && view === 'mindmaps') {
      const cur = filteredMaps();
      lbList = cur.length ? cur : ALL_MAPS;
    } else {
      lbList = ALL_MAPS;
    }
    lbIndex = Math.max(0, lbList.findIndex(m => m.id === mapId));
    isOpen = true;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderLightboxSlide();
    document.getElementById('mmLbClose').focus();
  }

  function closeLightbox() {
    if (!isOpen) return;
    isOpen = false;
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
    document.body.classList.remove('printing-mindmap');
  }

  window.hlMindMapLightboxOpen = () => isOpen;
  window.hlCloseMindMapLightbox = closeLightbox;
  window.hlCurrentMindMap = () => (isOpen ? (lbList[lbIndex] || null) : null);

  document.getElementById('mmLbClose').addEventListener('click', closeLightbox);
  document.getElementById('mmZoomIn').addEventListener('click', () => setZoom(scale + 0.5));
  document.getElementById('mmZoomOut').addEventListener('click', () => setZoom(scale - 0.5));
  document.getElementById('mmZoomReset').addEventListener('click', resetTransform);
  lbOpenRaw.addEventListener('click', () => {
    if (currentFullBlobUrl) window.open(currentFullBlobUrl, '_blank', 'noopener');
  });
  lbPrev.addEventListener('click', () => {
    if (lbIndex > 0) {
      lbIndex--;
      renderLightboxSlide();
    }
  });
  lbNext.addEventListener('click', () => {
    if (lbIndex < lbList.length - 1) {
      lbIndex++;
      renderLightboxSlide();
    }
  });

  document.getElementById('mmPrintBtn').addEventListener('click', () => {
    document.body.classList.add('printing-mindmap');
    const cleanup = () => document.body.classList.remove('printing-mindmap');
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(cleanup, 3000);
    window.print();
  });

  lbStage.addEventListener('wheel', e => {
    if (!isOpen) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    setZoom(scale + delta);
  }, { passive: false });

  lbStage.addEventListener('dblclick', e => {
    if (e.target.closest('button')) return;
    if (scale > 1.05) resetTransform();
    else setZoom(2.2);
  });

  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startTx = 0;
  let startTy = 0;

  lbStage.addEventListener('mousedown', e => {
    if (e.target.closest('button') || scale <= 1) return;
    e.preventDefault();
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startTx = tx;
    startTy = ty;
    lbStage.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    tx = startTx + (e.clientX - dragStartX);
    ty = startTy + (e.clientY - dragStartY);
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    lbStage.classList.remove('is-dragging');
  });

  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchMoved = false;

  function touchDist(touches) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  lbStage.addEventListener('touchstart', e => {
    if (e.target.closest('button')) return;
    touchMoved = false;
    if (e.touches.length === 2) {
      pinchStartDist = touchDist(e.touches);
      pinchStartScale = scale;
      dragging = false;
    } else if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      startTx = tx;
      startTy = ty;
      dragging = scale > 1;
    }
  }, { passive: true });

  lbStage.addEventListener('touchmove', e => {
    if (!isOpen) return;
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      touchMoved = true;
      const dist = touchDist(e.touches);
      setZoom(pinchStartScale * (dist / pinchStartDist));
    } else if (e.touches.length === 1) {
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      if (Math.hypot(dx, dy) > 8) touchMoved = true;
      if (dragging && scale > 1) {
        e.preventDefault();
        tx = startTx + dx;
        ty = startTy + dy;
        applyTransform();
      }
    }
  }, { passive: false });

  lbStage.addEventListener('touchend', e => {
    if (e.target.closest('button')) return;
    if (e.touches.length === 0) {
      dragging = false;
      pinchStartDist = 0;
      if (!touchMoved && e.changedTouches.length === 1) {
        const now = Date.now();
        if (now - lastTapTime < 280) {
          if (scale > 1.05) resetTransform();
          else setZoom(2.2);
          lastTapTime = 0;
        } else {
          lastTapTime = now;
        }
      } else if (scale <= 1.05 && e.changedTouches.length === 1) {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0 && lbIndex < lbList.length - 1) {
            lbIndex++;
            renderLightboxSlide();
          } else if (dx > 0 && lbIndex > 0) {
            lbIndex--;
            renderLightboxSlide();
          }
        }
      }
    }
  }, { passive: true });

  window.addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft' && lbIndex > 0) {
      e.preventDefault();
      lbIndex--;
      renderLightboxSlide();
    } else if (e.key === 'ArrowRight' && lbIndex < lbList.length - 1) {
      e.preventDefault();
      lbIndex++;
      renderLightboxSlide();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom(scale + 0.5);
    } else if (e.key === '-') {
      e.preventDefault();
      setZoom(scale - 0.5);
    } else if (e.key === '0') {
      e.preventDefault();
      resetTransform();
    }
  });

  const classLockBtn = document.getElementById('classLock');
  if (classLockBtn) {
    classLockBtn.addEventListener('click', closeLightbox);
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const d = btn.dataset;
    if (d.mmOpen) {
      openLightbox(d.mmOpen, d.mmScope || '');
      return;
    }
    if (d.mmTopic) {
      mmTopicFilter = d.mmTopic === 'all' ? '' : d.mmTopic;
      if (typeof render === 'function') render();
      return;
    }
    if (d.mmReset) {
      mmTopicFilter = '';
      mmQuery = '';
      if (typeof render === 'function') render();
      return;
    }
    if (d.mmGoTopic) {
      mmTopicFilter = d.mmGoTopic === 'all' ? '' : d.mmGoTopic;
      mmQuery = '';
      if (typeof go === 'function') go('mindmaps');
    }
  });

  let mmSearchTimer;
  document.addEventListener('input', e => {
    if (e.target.id !== 'mmSearch') return;
    const val = e.target.value;
    const pos = e.target.selectionStart;
    clearTimeout(mmSearchTimer);
    mmSearchTimer = setTimeout(() => {
      mmQuery = val;
      if (typeof render === 'function') render();
      const input = document.getElementById('mmSearch');
      if (input) {
        input.focus();
        input.setSelectionRange(pos, pos);
      }
    }, 180);
  });
})();
