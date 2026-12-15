/* 歷史研習室 — 個人化學習首頁儀表板 ＋ 老師每週功課任務卡 ＋ 全站一鍵搜尋（Ctrl+K） */
(function () {
  'use strict';

  const MODE_LABELS = {
    facts: '史實快閃配對',
    explain: '敘事→解釋辨析',
    evidence: '選材對題判別',
    dbq_trap: 'DBQ 推論陷阱快測',
    sort: '年代先後排序',
    cartoon: '歷史漫畫指圖特訓'
  };

  const TOPIC_LABELS = {
    all: '綜合全部課題',
    hk: '香港',
    china: '中國現代化',
    japan: '日本現代化',
    wars: '兩次世界大戰',
    peace: '戰後衝突與和平',
    europe: '歐洲經濟統合',
    cooperation: '社會及文化國際協作'
  };

  const MM_INDEX = [
    { id: '01-p1', topic: '01', title: '香港史 P1 · 政治行政轉變與華人地位' },
    { id: '01-p2', topic: '01', title: '香港史 P2 · 經濟轉型都市化與人口互動' },
    { id: '01-p3', topic: '01', title: '香港史 P3 · 中外文化共存共融與本地承傳' },
    { id: '01-p4', topic: '01', title: '香港史 P4 · 中港關係亞太角色與中國因素' },
    { id: '02-p1', topic: '02', title: '中國現代化 P1 · 晚清改革辛亥與五四比較' },
    { id: '02-p2', topic: '02', title: '中國現代化 P2 · 南京十年成效與中共勝因' },
    { id: '02-p3', topic: '02', title: '中國現代化 P3 · 毛時代政制與現代化成敗' },
    { id: '02-p4', topic: '02', title: '中國現代化 P4 · 鄧時代改革開放外交與領袖比較' },
    { id: '03-p1', topic: '03', title: '日本現代化 P1 · 廿世紀初現代化與軍國主義興起' },
    { id: '03-p2', topic: '03', title: '日本現代化 P2 · 戰後政經復甦經濟奇蹟與泡沫爆破' },
    { id: '03-p3', topic: '03', title: '日本現代化 P3 · 戰後社會轉變與對亞洲關係' },
    { id: '04-p1', topic: '04', title: '兩次世界大戰 P1 · 一戰成因與主因推論' },
    { id: '04-p2', topic: '04', title: '兩次世界大戰 P2 · 戰間期與二戰爆發因果' },
    { id: '04-p3', topic: '04', title: '兩次世界大戰 P3 · 集體安全與維和成效' },
    { id: '04-p4', topic: '04', title: '兩次世界大戰 P4 · 戰後秩序與兩戰歷史意義' },
    { id: '05-p1', topic: '05', title: '戰後衝突與和平 P1 · 冷戰起源與演變階段' },
    { id: '05-p2', topic: '05', title: '戰後衝突與和平 P2 · 冷戰危機緩和與結束原因' },
    { id: '05-p3', topic: '05', title: '戰後衝突與和平 P3 · 以阿衝突與中東和平努力' },
    { id: '05-p4', topic: '05', title: '戰後衝突與和平 P4 · 南非種族隔離與巴爾幹衝突' },
    { id: '06-p1', topic: '06', title: '歐洲經濟統合 P1 · 戰後東西歐重建與統合起源' },
    { id: '06-p2', topic: '06', title: '歐洲經濟統合 P2 · 歐共體演進馬城條約與歐元' },
    { id: '06-p3', topic: '06', title: '歐洲經濟統合 P3 · 統合意義困難與經互會比較' },
    { id: '07-p1', topic: '07', title: '社會文化國際協作 P1 · 人口資源與糧食協作' },
    { id: '07-p2', topic: '07', title: '社會文化國際協作 P2 · 環境保育與可持續發展' },
    { id: '07-p3', topic: '07', title: '社會文化國際協作 P3 · 醫療衞生與科技國際協作' }
  ];

  let myAssignments = null;
  let assignLoading = false;

  function safeEsc(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function loadMyAssignments(force) {
    if (!window.HLAuth || !window.HLAuth.isEnabled() || !window.HLAuth.getSession()) return;
    if (assignLoading && !force) return;
    assignLoading = true;
    try {
      const res = await window.HLAuth.apiCall('my_assignments', {});
      myAssignments = res.assignments || [];
    } catch {
      myAssignments = [];
    } finally {
      assignLoading = false;
      if (typeof view === 'string' && view === 'home' && typeof render === 'function') render();
    }
  }

  // =========================================================================
  // 1) 全站一鍵搜尋（Ctrl+K / 頂部按鈕）
  // =========================================================================
  const searchBackdrop = document.createElement('div');
  searchBackdrop.id = 'hpSearchBackdrop';
  searchBackdrop.className = 'hp-search-backdrop hidden noprint';
  searchBackdrop.innerHTML = `
    <div class="hp-search-modal" role="dialog" aria-modal="true" aria-label="全站搜尋">
      <div class="hp-search-bar">
        <span style="font-size:18px">🔍</span>
        <input id="hpGlobalSearchInput" type="search" placeholder="全站搜尋筆記、264項時序、25張腦圖、280題歷屆試題（如：馬城條約、彭定康、冷戰）…" autocomplete="off">
        <button type="button" id="hpCloseSearch">關閉 (Esc)</button>
      </div>
      <div class="hp-search-results" id="hpGlobalSearchResults"></div>
    </div>
  `;
  document.body.appendChild(searchBackdrop);

  function injectTopSearchButton() {
    const topline = document.querySelector('.topline');
    if (!topline || document.getElementById('hpOpenSearchBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'hpOpenSearchBtn';
    btn.type = 'button';
    btn.className = 'hp-top-search-btn noprint';
    btn.innerHTML = '🔍 全站搜尋 <kbd>Ctrl+K</kbd>';
    btn.addEventListener('click', openGlobalSearch);
    topline.appendChild(btn);
  }

  function renderGlobalSearchResults(rawQuery) {
    const box = document.getElementById('hpGlobalSearchResults');
    if (!box) return;
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) {
      box.innerHTML = `<div class="small muted" style="padding:12px 4px">
        <p style="margin-top:0">輸入任何關鍵字，即時同步檢索全站四大核心資料庫：</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${['2027 趨勢', '改革開放', '彭定康', '慕尼黑', '古巴導彈', '馬城條約', '曼德拉', '廉政公署', '九一八'].map(w =>
            `<button type="button" class="dp-chip" data-hp-quickq="${w}">${w}</button>`
          ).join('')}
        </div>
      </div>`;
      return;
    }

    const html = [];

    // 0. 命題趨勢與 2027 推算快捷入口
    if (/趨勢|2027|預測|推算|空窗|題型|考制|史料|輪動|熱門/.test(q)) {
      html.push(`<div class="hp-sr-group"><h4>📊 15 屆命題趨勢與 2027 推算（2012–2026 官方原卷核實）</h4>
        <button class="hp-sr-item" data-hp-go-trends="forecast">
          <div><b>🎯 2027 HKDSE 歷史科趨勢推算與 S/A/B 備考清單</b><small>卷一 4 題位 ＋ 卷二 7 題位空窗訊號分析</small></div><span>→</span>
        </button>
        <button class="hp-sr-item" data-hp-go-trends="topics">
          <div><b>🔥 15 屆歷年課題熱力表 ＋ 22 項細分專題空窗雷達</b><small>點擊任何格子直達官方原卷與考場精簡版範文</small></div><span>→</span>
        </button>
        <button class="hp-sr-item" data-hp-go-trends="qtypes">
          <div><b>🧩 題型與史料類型趨勢（全 15 屆 vs 近 5 屆）</b><small>卷一 10 大題型、卷二 9 大題型、年表地圖暴升至 50%</small></div><span>→</span>
        </button>
      </div>`);
    }

    // 1. 課題筆記
    if (typeof D !== 'undefined' && D && Array.isArray(D.studyTopics)) {
      const hits = [];
      for (const t of D.studyTopics) {
        for (const s of t.sections || []) {
          if ((t.title + ' ' + s.title + ' ' + (s.search || '')).toLowerCase().includes(q)) {
            hits.push({ topic: t.id, topicTitle: t.title, section: s.id, sectionTitle: s.title });
            if (hits.length >= 6) break;
          }
        }
        if (hits.length >= 6) break;
      }
      if (hits.length) {
        html.push(`<div class="hp-sr-group"><h4>📘 課題溫習筆記（顯示前 ${hits.length} 項）</h4>${hits.map(h =>
          `<button class="hp-sr-item" data-hp-go-study="${safeEsc(h.topic)}" data-hp-go-sec="${safeEsc(h.section)}">
            <div><b>${safeEsc(h.topicTitle)} · ${safeEsc(h.sectionTitle)}</b><small>直達該章節校本筆記</small></div><span>→</span>
          </button>`).join('')}</div>`);
      }
    }

    // 2. 課題腦圖
    const mmHits = MM_INDEX.filter(m => m.title.toLowerCase().includes(q)).slice(0, 4);
    if (mmHits.length) {
      html.push(`<div class="hp-sr-group"><h4>🧠 課題腦圖（${mmHits.length} 張相符）</h4>${mmHits.map(m =>
        `<button class="hp-sr-item" data-hp-go-mm="${safeEsc(m.id)}" data-hp-go-mmt="${safeEsc(m.topic)}">
          <div><b>${safeEsc(m.title)}</b><small>開啟高清加密腦圖</small></div><span>→</span>
        </button>`).join('')}</div>`);
    }

    // 3. 歷史時序表
    if (typeof D !== 'undefined' && D && Array.isArray(D.timeline)) {
      const tlHits = D.timeline.filter(e =>
        [e.date, e.title, e.impact || '', e.excerpt || ''].join(' ').toLowerCase().includes(q)
      ).slice(0, 6);
      if (tlHits.length) {
        html.push(`<div class="hp-sr-group"><h4>📅 歷史時序表（顯示前 ${tlHits.length} 項）</h4>${tlHits.map(e =>
          `<button class="hp-sr-item" data-hp-go-tl="${safeEsc(rawQuery.trim())}">
            <div><b>${safeEsc(e.date)} · ${safeEsc(e.title)}</b><small>${safeEsc((e.impact || '').slice(0, 58))}</small></div><span>→</span>
          </button>`).join('')}</div>`);
      }
    }

    // 4. 歷年試題
    if (typeof R !== 'undefined' && Array.isArray(R)) {
      const qHits = R.filter(r =>
        [r.year, r.title, (r.topics || []).join(' '), r.guide || ''].join(' ').toLowerCase().includes(q)
      ).slice(0, 6);
      if (qHits.length) {
        html.push(`<div class="hp-sr-group"><h4>📝 歷年試題與考場精簡版範文（顯示前 ${qHits.length} 題）</h4>${qHits.map(r =>
          `<button class="hp-sr-item" data-hp-go-q="${safeEsc(r.id)}">
            <div><b>${r.year} 卷${r.paper === 1 ? '一' : '二'} 第 ${safeEsc(r.q)} 題</b><small>${safeEsc(String(r.title || '').slice(0, 64))}</small></div><span>→</span>
          </button>`).join('')}</div>`);
      }
    }

    // 5. 歷史漫畫動畫室
    if (window.HLCartoons && typeof window.HLCartoons.getAll === 'function') {
      const cHits = window.HLCartoons.getAll().filter(c =>
        [c.year, c.zhTitle, c.enTitle, c.artist, c.themeTag, c.summary, (c.timelineMatch || []).join(' ')].join(' ').toLowerCase().includes(q)
      ).slice(0, 5);
      if (cHits.length) {
        html.push(`<div class="hp-sr-group"><h4>🎞️ 歷史漫畫動畫室（${cHits.length} 幅相符）</h4>${cHits.map(c =>
          `<button class="hp-sr-item" data-hp-go-cartoon="${safeEsc(c.id)}">
            <div><b>${safeEsc(c.year)} · ${safeEsc(c.zhTitle)}</b><small>原畫拆層微動畫 ＋ 指圖自動評分特訓</small></div><span>→</span>
          </button>`).join('')}</div>`);
      }
    }

    box.innerHTML = html.length ? html.join('') : '<div class="empty">找不到相符內容，建議改用更簡短的史實關鍵字（如年份、人物或條約名）。</div>';
  }

  function openGlobalSearch() {
    if (document.body.classList.contains('class-locked')) return;
    searchBackdrop.classList.remove('hidden');
    const inp = document.getElementById('hpGlobalSearchInput');
    if (inp) {
      inp.value = '';
      renderGlobalSearchResults('');
      setTimeout(() => inp.focus(), 20);
    }
  }

  function closeGlobalSearch() {
    searchBackdrop.classList.add('hidden');
  }

  document.getElementById('hpCloseSearch').addEventListener('click', closeGlobalSearch);
  searchBackdrop.addEventListener('click', e => { if (e.target === searchBackdrop) closeGlobalSearch(); });
  document.getElementById('hpGlobalSearchInput').addEventListener('input', e => renderGlobalSearchResults(e.target.value));

  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchBackdrop.classList.contains('hidden')) openGlobalSearch();
      else closeGlobalSearch();
    } else if (e.key === 'Escape' && !searchBackdrop.classList.contains('hidden')) {
      closeGlobalSearch();
    }
  });

  // =========================================================================
  // 2) 清爽個人化「學習首頁儀表板」
  // =========================================================================
  function renderDashboardHome() {
    if (myAssignments === null && !assignLoading && window.HLAuth && window.HLAuth.isEnabled() && window.HLAuth.getSession()) {
      setTimeout(() => loadMyAssignments(false), 0);
    }

    const sess = window.HLAuth && window.HLAuth.getSession ? window.HLAuth.getSession() : null;
    const uName = sess && sess.user ? `${sess.user.className ? sess.user.className + ' ' : ''}${sess.user.name || sess.user.username}` : '同學';
    const isTeacher = window.HLAuth && window.HLAuth.isTeacher && window.HLAuth.isTeacher();

    const drillStats = (window.HLDrill && typeof window.HLDrill.getSummary === 'function')
      ? window.HLDrill.getSummary()
      : { quizCount: 0, avgPct: null, wrongCount: 0, weakestTopic: null, subCount: 0 };

    const draftedIds = (typeof user !== 'undefined' && user && user.drafts)
      ? Object.keys(user.drafts).filter(k => (user.drafts[k] || '').trim().length > 0)
      : [];
    const lastDraftRec = draftedIds.length && typeof R !== 'undefined' ? R.find(x => x.id === draftedIds[draftedIds.length - 1]) : null;

    const ITEM_ICONS = { drill: '⚡', cartoon: '🎞️', study: '📘', mindmap: '🧠', question: '✍️', guide: '🎯', timeline: '📅', url: '🔗' };
    const ITEM_BTN_LABELS = {
      drill: it => it.done ? '再練刷新高分' : '開始特訓 →',
      cartoon: it => it.done ? '重溫漫畫特訓' : '開啟漫畫微動畫 →',
      study: it => it.done ? '重溫筆記' : '前往溫習 →',
      mindmap: it => it.done ? '重看腦圖' : '開啟腦圖 →',
      question: it => it.done ? '檢視題目' : (it.requireSubmit === false ? '檢視範文 →' : '前往作答 →'),
      guide: it => it.done ? '重溫技巧' : '閱讀技巧 →',
      timeline: it => it.done ? '重看時序' : '開啟時序 →',
      url: it => it.done ? '再次開啟 ↗' : '開啟資源 ↗'
    };

    const assigns = Array.isArray(myAssignments) ? myAssignments : [];
    const pendingAsgs = assigns.filter(a => !a.passed);

    const assignBlock = assigns.length ? `
      <section class="hp-assign-box">
        <div class="hp-assign-head">
          <h2>📌 老師本週指派任務（${pendingAsgs.length ? `尚有 ${pendingAsgs.length} 份待完成` : '全部已完成 ✓'}）</h2>
          ${isTeacher ? '<button type="button" data-nav="admin">前往教師後台管理任務 →</button>' : '<button type="button" data-hp-refresh-asg="1">🔄 重新檢查進度</button>'}
        </div>
        <div class="hp-assign-list">
          ${assigns.map(a => {
            const items = Array.isArray(a.items) && a.items.length
              ? a.items
              : [{
                  id: 'legacy', type: 'drill', mode: a.mode, topic: a.topic || 'all', minPct: a.minPct || 70,
                  label: `${MODE_LABELS[a.mode] || a.mode}（${TOPIC_LABELS[a.topic] || a.topic || '綜合'}）`,
                  done: Boolean(a.passed),
                  statusText: a.passed ? `已達標（最高 ${a.bestPct}%）` : a.attempts ? `最高 ${a.bestPct}%（需達 ${a.minPct}%）` : `待完成（需達 ${a.minPct}%）`
                }];
            const doneCnt = a.doneCount != null ? a.doneCount : items.filter(x => x.done).length;
            const totCnt = a.totalItems != null ? a.totalItems : items.length;
            return `
            <div class="hp-assign-item ${a.passed ? 'done' : ''}">
              <div class="hp-assign-top">
                <div class="hp-assign-info">
                  <div style="display:flex;flex-wrap:wrap;gap:6px">
                    <span class="tag ${a.passed ? 'teal' : 'gold'}">${a.passed ? `✓ 全部完成（${doneCnt}/${totCnt}）` : `進度 ${doneCnt} / ${totCnt} 項`}</span>
                    ${a.dueDate ? `<span class="tag">截止：${safeEsc(a.dueDate)}</span>` : ''}
                  </div>
                  <h3>${safeEsc(a.title)}</h3>
                  ${a.note ? `<small class="muted">${safeEsc(a.note)}</small>` : ''}
                </div>
              </div>
              <div class="hp-pack-list">
                ${items.map((it, idx) => {
                  const icon = ITEM_ICONS[it.type] || '📌';
                  const btnLabel = (ITEM_BTN_LABELS[it.type] || (() => '前往 →'))(it);
                  const fallbackLabel = it.type === 'drill'
                    ? `${MODE_LABELS[it.mode] || it.mode}（${TOPIC_LABELS[it.topic] || it.topic || '綜合'}）`
                    : (it.label || '任務項目');
                  return `<div class="hp-pack-row ${it.done ? 'done' : ''}">
                    <div class="hp-pack-left">
                      <span class="hp-pack-check">${it.done ? '✓' : idx + 1}</span>
                      <div class="hp-pack-meta">
                        <b>${icon} ${safeEsc(it.label || fallbackLabel)}</b>
                        <small>${safeEsc(it.statusText || (it.done ? '已完成' : '待完成'))}</small>
                      </div>
                    </div>
                    <button type="button" class="${it.done ? '' : 'primary'}" style="padding:6px 12px;font-size:12.5px" data-hp-open-asg="${safeEsc(a.assignId)}" data-hp-open-idx="${idx}">${btnLabel}</button>
                  </div>`;
                }).join('')}
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>
    ` : '';

    return `
      <section class="hp-welcome">
        <div>
          <span class="tag gold">HKDSE HISTORY LAB · 今日溫習儀表板</span>
          <h1>歡迎回來，${safeEsc(uName)}</h1>
          <p>先用 2 分鐘即時計分特訓鞏固史實與因果解釋，再對照 800–1,000 字考場精簡版範文實戰演練。</p>
          <div class="hp-welcome-actions">
            <button class="hp-cta" data-hp-launch-mode="facts" data-hp-launch-topic="all">⚡ 立即開始 2 分鐘快測 →</button>
            <button class="hp-ghost" data-hp-open-search="1">🔍 全站搜尋（Ctrl+K）</button>
            ${isTeacher ? '<button class="hp-ghost" data-nav="admin">🛠️ 進入教師後台</button>' : '<button class="hp-ghost" data-nav="records">📊 查看我的作答紀錄</button>'}
          </div>
        </div>
      </section>

      ${assignBlock}

      <div class="hp-dash-grid">
        <article class="hp-dash-card ${drillStats.wrongCount > 0 ? 'warn' : ''}">
          <div>
            <span class="tag ${drillStats.wrongCount > 0 ? 'gold' : 'teal'}">📕 個人錯題重溫簿</span>
            <div class="hp-dash-num" style="margin:8px 0 4px">${drillStats.wrongCount} 題</div>
            <p class="small muted" style="margin:0">${drillStats.wrongCount > 0 ? '答錯過的題目會自動收集在此，重測答對即自動清零！' : '目前沒有待清零的錯題，繼續保持！'}</p>
          </div>
          ${drillStats.wrongCount > 0
            ? '<button class="primary" data-hp-wrong-retry="1">🔥 專攻錯題清零 →</button>'
            : '<button data-nav="drill">前往 5 大特訓模式 →</button>'}
        </article>

        <article class="hp-dash-card">
          <div>
            <span class="tag teal">🎯 個人強弱項診斷</span>
            <div class="hp-dash-num" style="margin:8px 0 4px">${drillStats.weakestTopic ? safeEsc(TOPIC_LABELS[drillStats.weakestTopic.topic] || drillStats.weakestTopic.topic) : (drillStats.quizCount ? drillStats.avgPct + '%' : '待測')}</div>
            <p class="small muted" style="margin:0">${drillStats.weakestTopic
              ? `目前最需加強課題（平均 ${drillStats.weakestTopic.avg}%），建議優先重溫筆記並再刷一輪！`
              : `已完成 ${drillStats.quizCount} 次自動特訓 · ${drillStats.subCount} 篇題庫作答。`}</p>
          </div>
          ${drillStats.weakestTopic
            ? `<button class="primary" data-hp-launch-mode="explain" data-hp-launch-topic="${safeEsc(drillStats.weakestTopic.topic)}">針對弱項補底特訓 →</button>`
            : '<button data-nav="records">查看詳細成績報表 →</button>'}
        </article>

        <article class="hp-dash-card">
          <div>
            <span class="tag">✍️ 實戰寫作進度</span>
            <div class="hp-dash-num" style="margin:8px 0 4px">${drillStats.subCount} 篇</div>
            <p class="small muted" style="margin:0">${lastDraftRec ? `最近草稿：${lastDraftRec.year} 卷${lastDraftRec.paper === 1 ? '一' : '二'} Q${lastDraftRec.q}` : '每題附 800–1,000 字考場精簡版範文與自動結構體檢。'}</p>
          </div>
          ${lastDraftRec
            ? `<button class="primary" data-open="${safeEsc(lastDraftRec.id)}">繼續上次草稿 →</button>`
            : '<button data-nav="bank">挑選歷年試題演練 →</button>'}
        </article>
      </div>

      <div class="sectionHead"><h2>核心溫習與實戰入口</h2></div>
      <div class="hp-core-grid">
        <button class="hp-core-card" data-nav="study">
          <div><span class="tag teal">01 · 校本筆記</span><h3>課題溫習室（7 大課題）</h3><p>完整涵蓋校本 26-27 筆記、比較表與文內遮蓋自測，直連相關歷年試題。</p></div>
          <span>→</span>
        </button>
        <button class="hp-core-card" data-nav="mindmaps">
          <div><span class="tag teal">02 · 視覺結構</span><h3>課題腦圖（全套 25 張）</h3><p>全套加密高清課題腦圖，支援手勢縮放與全螢幕快速重溫知識脈絡。</p></div>
          <span>→</span>
        </button>
        <button class="hp-core-card" data-nav="timeline">
          <div><span class="tag teal">03 · 時序對照</span><h3>歷史時序表（264 項史實）</h3><p>支援「東亞 ↔ 世界並排對照」、★ 核心轉捩點篩選與關聯歷屆題直連。</p></div>
          <span>→</span>
        </button>
        <button class="hp-core-card" data-nav="drill">
          <div><span class="tag gold">04 · 即時計分</span><h3>互動特訓中心（5 大模式）</h3><p>史實快閃、敘事→解釋、選材判別、DBQ 陷阱快測與年代排序，提交即出分。</p></div>
          <span>→</span>
        </button>
        <button class="hp-core-card" data-nav="cartoons">
          <div><span class="tag gold">05 · 真圖＋原創版畫</span><h3>🎞️ 歷史漫畫動畫室（24 幅微動畫）</h3><p>16 幅公有領域真圖＋8 幅常考專題原創復古版畫，涵蓋兩戰、冷戰、歐洲統合及中港日，附 72 題指圖特訓。</p></div>
          <span>→</span>
        </button>
        <button class="hp-core-card" data-nav="trends">
          <div><span class="tag gold">06 · 15 屆官方原卷核實</span><h3>📊 命題趨勢與 2027 推算</h3><p>2012–2026 共 165 道原卷分類、22 項細分專題空窗雷達、題型／史料演變與 2027 備考清單。</p></div>
          <span>→</span>
        </button>
      </div>
    `;
  }

  // Hook into render() for home view & inject top search button
  if (typeof render === 'function') {
    const prevRender = render;
    render = function () {
      injectTopSearchButton();
      if (typeof view === 'string' && view === 'home') {
        document.querySelectorAll('[data-nav]').forEach(b => b.classList.toggle('active', b.dataset.nav === 'home'));
        const appEl = document.getElementById('app');
        if (appEl) appEl.innerHTML = renderDashboardHome();
      } else {
        prevRender();
      }
    };
  }

  // Event delegation for search & dashboard shortcuts
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;

    if (d.hpOpenSearch) { openGlobalSearch(); return; }
    if (d.hpQuickq) {
      const inp = document.getElementById('hpGlobalSearchInput');
      if (inp) { inp.value = d.hpQuickq; renderGlobalSearchResults(d.hpQuickq); inp.focus(); }
      return;
    }
    if (d.hpGoTrends) {
      closeGlobalSearch();
      if (window.HLTrends && typeof window.HLTrends.open === 'function') {
        window.HLTrends.open(d.hpGoTrends);
      } else if (typeof go === 'function') {
        go('trends');
      }
      return;
    }
    if (d.hpGoStudy) {
      closeGlobalSearch();
      if (typeof studyTopicId !== 'undefined') { studyTopicId = d.hpGoStudy; studySectionId = d.hpGoSec || ''; }
      if (typeof go === 'function') go('study');
      return;
    }
    if (d.hpGoMm) {
      closeGlobalSearch();
      if (typeof go === 'function') go('mindmaps');
      setTimeout(() => {
        const cardBtn = document.querySelector(`[data-mm-open="${d.hpGoMm}"]`);
        if (cardBtn) cardBtn.click();
      }, 60);
      return;
    }
    if (d.hpGoCartoon) {
      closeGlobalSearch();
      if (window.HLCartoons && typeof window.HLCartoons.open === 'function') {
        window.HLCartoons.open(d.hpGoCartoon, false);
      } else if (typeof go === 'function') {
        go('cartoons');
      }
      return;
    }
    if (d.hpGoTl) {
      closeGlobalSearch();
      if (typeof timeFilter !== 'undefined') {
        timeFilter = { topic: '', category: '', start: '', end: '', q: d.hpGoTl };
      }
      if (typeof go === 'function') go('timeline');
      return;
    }
    if (d.hpGoQ) {
      closeGlobalSearch();
      if (typeof openQ === 'function') openQ(d.hpGoQ);
      return;
    }
    if (d.hpLaunchMode) {
      if (window.HLDrill && typeof window.HLDrill.launch === 'function') {
        window.HLDrill.launch(d.hpLaunchMode, d.hpLaunchTopic || 'all');
      } else if (typeof go === 'function') {
        go('drill');
      }
      return;
    }
    if (d.hpWrongRetry) {
      if (window.HLDrill && typeof window.HLDrill.launchWrongBank === 'function') {
        window.HLDrill.launchWrongBank();
      } else if (typeof go === 'function') {
        go('drill');
      }
      return;
    }
    if (d.hpOpenAsg) {
      const a = (Array.isArray(myAssignments) ? myAssignments : []).find(x => x.assignId === d.hpOpenAsg);
      if (!a) return;
      const items = Array.isArray(a.items) && a.items.length
        ? a.items
        : [{ id: 'legacy', type: 'drill', mode: a.mode, topic: a.topic || 'all', minPct: a.minPct || 70 }];
      const it = items[Number(d.hpOpenIdx || 0)];
      if (!it) return;

      const recordItemDone = () => {
        if (!it.done) {
          it.done = true;
          it.statusText = it.type === 'url' ? '已開啟檢視' : '已溫習完成';
          if (Array.isArray(a.items)) {
            a.doneCount = a.items.filter(x => x.done).length;
            a.passed = a.items.length > 0 && a.doneCount === a.items.length;
          }
        }
        if (window.HLAuth && window.HLAuth.isEnabled() && window.HLAuth.getSession()) {
          window.HLAuth.apiCall('complete_assign_item', {
            assignId: a.assignId,
            itemId: it.id || ('it_' + d.hpOpenIdx),
            itemType: it.type,
            detail: String(it.label || '').slice(0, 120)
          }).catch(() => {});
        }
      };

      if (it.type === 'drill') {
        if (window.HLDrill && typeof window.HLDrill.launch === 'function') {
          window.HLDrill.launch(it.mode || 'facts', it.topic || 'all');
        } else if (typeof go === 'function') go('drill');
      } else if (it.type === 'cartoon') {
        recordItemDone();
        if (window.HLCartoons && typeof window.HLCartoons.open === 'function' && it.cartoonId) {
          window.HLCartoons.open(it.cartoonId, false);
        } else if (typeof go === 'function') go('cartoons');
      } else if (it.type === 'study') {
        recordItemDone();
        if (typeof studyTopicId !== 'undefined') {
          studyTopicId = it.topicId || '';
          studySectionId = it.sectionId || '';
        }
        if (typeof go === 'function') go('study');
      } else if (it.type === 'mindmap') {
        recordItemDone();
        if (typeof go === 'function') go('mindmaps');
        if (it.mapId) {
          setTimeout(() => {
            const cardBtn = document.querySelector(`[data-mm-open="${it.mapId}"]`);
            if (cardBtn) cardBtn.click();
          }, 80);
        }
      } else if (it.type === 'timeline') {
        recordItemDone();
        if (typeof timeFilter !== 'undefined') {
          timeFilter = { topic: it.topic || '', category: '', start: '', end: '', q: it.query || '' };
        }
        if (typeof go === 'function') go('timeline');
      } else if (it.type === 'guide') {
        recordItemDone();
        if (typeof guideId !== 'undefined') {
          guideId = it.guideId || null;
          guideAll = false;
        }
        if (typeof go === 'function') go(Number(it.paper) === 2 ? 'essay' : 'dbq');
      } else if (it.type === 'question') {
        if (it.requireSubmit === false) recordItemDone();
        if (typeof openQ === 'function' && it.questionId) {
          openQ(it.questionId);
          if (typeof detailTab !== 'undefined') {
            detailTab = it.requireSubmit === false ? 'analysis' : 'write';
            if (typeof render === 'function') render();
          }
        }
      } else if (it.type === 'url') {
        if (/^https?:\/\//i.test(String(it.url || ''))) {
          recordItemDone();
          window.open(it.url, '_blank', 'noopener,noreferrer');
          if (typeof render === 'function') render();
        }
      }
      return;
    }
    if (d.hpRefreshAsg) {
      loadMyAssignments(true);
      return;
    }
  });

  window.HLHub = {
    refreshAssignments: () => loadMyAssignments(true),
    openSearch: openGlobalSearch
  };

  window.addEventListener('hl-unlocked', () => { myAssignments = null; injectTopSearchButton(); });
  window.addEventListener('hl-locked', () => { myAssignments = null; closeGlobalSearch(); });
})();
